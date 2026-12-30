/* Caminos OpenStreetMap para ruteo sin conexión (offline).
 *
 * Descarga previa (Overpass API) de las vías de comunicación alrededor de un
 * predio y las guarda en IndexedDB. En campo, sin internet, la app calcula la
 * ruta por esos caminos con Dijkstra en el dispositivo (sin línea recta).
 *
 * API: window.RUTAS_OFFLINE
 *   downloadPredio(predio, opts) -> resumen { id, nombre, downloadedAt, nodesCount, edgesCount, bytes, bbox }
 *   getStatuses() / getStatus(id) / deletePredio(id)
 *   routeOffline(predioId, start, end) -> { pts, distance, duration, source, offline, ... } | null
 *   bboxForPredio(predio, padDeg) / parseOverpass(osm, predio, bbox) / buildQuery(bbox)
 */
(function () {
  'use strict';
  const DB_NAME = 'rodal-rutas-offline';
  const DB_VER = 1;
  const STORE = 'predios';
  const LS_FALLBACK = 'rodal.rutas.caminos.v1';
  const OVERPASS = [
    'https://overpass-api.de/api/interpreter',
    'https://overpass.kumi.systems/api/interpreter'
  ];
  const ROAD_RE = '^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|service|track|path|footway|cycleway|bridleway)$';
  const SPEEDS = {
    motorway: 90, trunk: 80, primary: 70, secondary: 60, tertiary: 50,
    unclassified: 40, residential: 30, service: 20, track: 20,
    path: 12, footway: 12, cycleway: 14, bridleway: 12
  };
  const graphs = new Map(); // predioId -> { rec, adj }

  function toRad(d) { return d * Math.PI / 180; }
  function hav(lat1, lng1, lat2, lng2) {
    const R = 6371000;
    const dLat = toRad(lat2 - lat1), dLng = toRad(lng2 - lng1);
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.min(1, Math.sqrt(a)));
  }
  function round6(v) { return Math.round(Number(v) * 1e6) / 1e6; }
  function normKey(s) { return String(s || '').trim(); }

  /* ---------------- IndexedDB (con respaldo localStorage) ---------------- */
  function idbOpen() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) { reject(new Error('IndexedDB no disponible')); return; }
      let req;
      try { req = indexedDB.open(DB_NAME, DB_VER); } catch (e) { reject(e); return; }
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: 'id' });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error('No se pudo abrir IndexedDB'));
    });
  }
  function idbTx(mode, fn) {
    return idbOpen().then((db) => new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, mode);
      const store = tx.objectStore(STORE);
      let out;
      try { out = fn(store); } catch (e) { reject(e); return; }
      tx.oncomplete = () => { try { db.close(); } catch (e) {} resolve(out); };
      tx.onerror = () => { try { db.close(); } catch (e) {} reject(tx.error || new Error('Error en IndexedDB')); };
    }));
  }
  function lsAll() {
    try {
      const v = JSON.parse(localStorage.getItem(LS_FALLBACK) || '{}');
      return v && typeof v === 'object' && !Array.isArray(v) ? v : {};
    } catch (e) { return {}; }
  }
  function putRecord(rec) {
    return idbTx('readwrite', (store) => {
      const req = store.put(rec);
      return new Promise((res, rej) => { req.onsuccess = () => res(rec); req.onerror = () => rej(req.error); });
    }).catch(() => {
      const all = lsAll();
      all[rec.id] = rec;
      localStorage.setItem(LS_FALLBACK, JSON.stringify(all));
      return rec;
    });
  }
  function getRecord(id) {
    return idbTx('readonly', (store) => {
      const req = store.get(id);
      return new Promise((res, rej) => { req.onsuccess = () => res(req.result || null); req.onerror = () => rej(req.error); });
    }).catch(() => lsAll()[id] || null);
  }
  function getAllRecords() {
    return idbTx('readonly', (store) => {
      const req = store.getAll();
      return new Promise((res, rej) => { req.onsuccess = () => res(req.result || []); req.onerror = () => rej(req.error); });
    }).catch(() => Object.values(lsAll()));
  }
  function delRecord(id) {
    return idbTx('readwrite', (store) => {
      const req = store.delete(id);
      return new Promise((res, rej) => { req.onsuccess = () => res(true); req.onerror = () => rej(req.error); });
    }).catch(() => {
      const all = lsAll();
      delete all[id];
      localStorage.setItem(LS_FALLBACK, JSON.stringify(all));
      return true;
    });
  }

  /* ---------------- geometría y descarga Overpass ---------------- */
  function collectCoords(geom, acc, bbox) {
    if (!geom) return;
    if (Array.isArray(geom)) {
      if (geom.length >= 2 && typeof geom[0] === 'number' && typeof geom[1] === 'number') {
        const lng = Number(geom[0]), lat = Number(geom[1]);
        if (isFinite(lat) && isFinite(lng)) {
          if (lat < bbox[0]) bbox[0] = lat; if (lng < bbox[1]) bbox[1] = lng;
          if (lat > bbox[2]) bbox[2] = lat; if (lng > bbox[3]) bbox[3] = lng;
          acc.found = true;
        }
        return;
      }
      for (const x of geom) collectCoords(x, acc, bbox);
      return;
    }
    if (typeof geom === 'object') {
      if (geom.type === 'Feature') { collectCoords(geom.geometry, acc, bbox); return; }
      if (geom.type === 'FeatureCollection') { for (const f of geom.features || []) collectCoords(f, acc, bbox); return; }
      if (geom.coordinates) collectCoords(geom.coordinates, acc, bbox);
    }
  }
  function bboxForPredio(predio, padDeg) {
    if (!predio) return null;
    const pad = padDeg == null ? 0.035 : Math.max(0, Number(padDeg) || 0);
    const acc = { found: false };
    const bbox = [90, 180, -90, -180];
    collectCoords(predio.geometria, acc, bbox);
    for (const r of predio.rodales || []) collectCoords(r.geometria, acc, bbox);
    if (!acc.found || bbox[0] > bbox[2] || bbox[1] > bbox[3]) return null;
    const midLat = (bbox[0] + bbox[2]) / 2;
    const padLng = pad / Math.max(0.25, Math.cos(toRad(midLat)));
    return [
      round6(Math.max(-90, bbox[0] - pad)),
      round6(Math.max(-180, bbox[1] - padLng)),
      round6(Math.min(90, bbox[2] + pad)),
      round6(Math.min(180, bbox[3] + padLng))
    ];
  }
  function buildQuery(bbox) {
    const s = bbox[0].toFixed(6), w = bbox[1].toFixed(6), n = bbox[2].toFixed(6), e = bbox[3].toFixed(6);
    return '[out:json][timeout:60];(' +
      'way["highway"~"' + ROAD_RE + '"](' + s + ',' + w + ',' + n + ',' + e + ');' +
      ');(._;>;);out body;';
  }
  async function fetchOverpass(bbox) {
    const query = buildQuery(bbox);
    let lastErr = null;
    for (const endpoint of OVERPASS) {
      const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timer = ctrl ? setTimeout(() => { try { ctrl.abort(); } catch (e) {} }, 60000) : null;
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8', Accept: 'application/json' },
          body: 'data=' + encodeURIComponent(query),
          signal: ctrl ? ctrl.signal : undefined
        });
        if (timer) clearTimeout(timer);
        if (!res.ok) throw new Error('Overpass HTTP ' + res.status);
        const body = await res.json();
        if (!body || !Array.isArray(body.elements)) throw new Error('Respuesta de caminos inválida');
        return body;
      } catch (e) {
        if (timer) clearTimeout(timer);
        lastErr = e;
      }
    }
    throw lastErr || new Error('No se pudieron descargar los caminos');
  }
  function parseOverpass(osm, predio, bbox) {
    const rawNodes = new Map();
    const ways = [];
    for (const el of (osm && osm.elements) || []) {
      if (el.type === 'node' && isFinite(el.lat) && isFinite(el.lon)) rawNodes.set(el.id, { lat: Number(el.lat), lng: Number(el.lon) });
      else if (el.type === 'way' && Array.isArray(el.nodes) && el.nodes.length >= 2) ways.push(el);
    }
    const index = new Map();
    const nodes = [];
    const edges = [];
    function nodeIdx(id) {
      if (index.has(id)) return index.get(id);
      const n = rawNodes.get(id);
      if (!n) return -1;
      const i = nodes.length;
      index.set(id, i);
      nodes.push([round6(n.lat), round6(n.lng)]);
      return i;
    }
    for (const way of ways) {
      const hw = String((way.tags && way.tags.highway) || '').toLowerCase();
      if (!SPEEDS[hw]) continue;
      const one = String((way.tags && way.tags.oneway) || '').toLowerCase();
      let prev = -1;
      for (const nid of way.nodes) {
        const cur = nodeIdx(nid);
        if (cur < 0) { prev = -1; continue; }
        if (prev >= 0 && prev !== cur) {
          const a = nodes[prev], b = nodes[cur];
          const len = Math.max(1, Math.round(hav(a[0], a[1], b[0], b[1])));
          if (one === '-1') edges.push([cur, prev, len, SPEEDS[hw]]);
          else if (one === 'yes' || one === '1' || one === 'true') edges.push([prev, cur, len, SPEEDS[hw]]);
          else { edges.push([prev, cur, len, SPEEDS[hw]]); edges.push([cur, prev, len, SPEEDS[hw]]); }
        }
        prev = cur;
      }
    }
    if (!nodes.length || !edges.length) throw new Error('No se encontraron caminos OSM en el área del predio');
    const rec = {
      version: 1, id: predio.id, nombre: predio.nombre || predio.id,
      downloadedAt: new Date().toISOString(), bbox: bbox,
      nodes: nodes, edges: edges, nodesCount: nodes.length,
      edgesCount: Math.round(edges.length / 2), directedEdges: edges.length,
      waysCount: ways.length, source: 'OpenStreetMap/Overpass'
    };
    rec.bytes = JSON.stringify(rec).length;
    return rec;
  }
  async function downloadPredio(predio, opts) {
    opts = opts || {};
    if (!predio || !predio.id) throw new Error('Predio no válido');
    const bbox = bboxForPredio(predio, opts.padDeg);
    if (!bbox) throw new Error('El predio no tiene geometría para descargar caminos');
    const osm = await fetchOverpass(bbox);
    const rec = parseOverpass(osm, predio, bbox);
    await putRecord(rec);
    graphs.delete(predio.id);
    return summary(rec);
  }
  function summary(rec) {
    if (!rec) return null;
    return {
      id: rec.id, nombre: rec.nombre || rec.id, downloadedAt: rec.downloadedAt,
      nodesCount: rec.nodesCount || (rec.nodes || []).length,
      edgesCount: rec.edgesCount || Math.round((rec.edges || []).length / 2),
      waysCount: rec.waysCount || 0, bytes: rec.bytes || JSON.stringify(rec).length,
      bbox: rec.bbox || null, source: rec.source || 'OpenStreetMap/Overpass'
    };
  }
  async function getStatuses() {
    const records = await getAllRecords();
    const out = {};
    for (const rec of records) if (rec && rec.id) out[rec.id] = summary(rec);
    return out;
  }
  async function getStatus(id) {
    const rec = await getRecord(id);
    return rec ? summary(rec) : null;
  }
  async function deletePredio(id) {
    await delRecord(id);
    graphs.delete(id);
    return true;
  }

  /* ---------------- ruteo local con Dijkstra ---------------- */
  function buildAdj(rec) {
    const n = (rec.nodes || []).length;
    const adj = Array.from({ length: n }, () => []);
    for (const e of rec.edges || []) {
      const a = e[0], b = e[1], len = Number(e[2]) || 0, spd = Number(e[3]) || 20;
      if (a == null || b == null || a < 0 || b < 0 || a >= n || b >= n) continue;
      const sec = len / Math.max(1, spd / 3.6);
      adj[a].push([b, len, sec]);
    }
    return adj;
  }
  async function loadGraph(predioId) {
    if (graphs.has(predioId)) return graphs.get(predioId);
    const rec = await getRecord(predioId);
    if (!rec || !Array.isArray(rec.nodes) || !rec.nodes.length || !Array.isArray(rec.edges) || !rec.edges.length) return null;
    const g = { rec: rec, adj: buildAdj(rec) };
    graphs.set(predioId, g);
    return g;
  }
  function nearestNode(nodes, lat, lng, maxMeters) {
    let best = -1, bestD = Infinity;
    for (let i = 0; i < nodes.length; i++) {
      const d = hav(lat, lng, nodes[i][0], nodes[i][1]);
      if (d < bestD) { bestD = d; best = i; }
    }
    if (best < 0 || (maxMeters && bestD > maxMeters)) return null;
    return { idx: best, dist: bestD };
  }
  function dijkstra(adj, startIdx, endIdx) {
    const n = adj.length;
    const dist = new Float64Array(n); dist.fill(Infinity);
    const prev = new Int32Array(n); prev.fill(-1);
    const prevLen = new Float64Array(n);
    const prevSec = new Float64Array(n);
    // Heap mínimo simple (pares [dist, nodo]).
    const heap = [];
    function hpush(item) {
      heap.push(item);
      let i = heap.length - 1;
      while (i > 0) {
        const p = (i - 1) >> 1;
        if (heap[p][0] <= heap[i][0]) break;
        const t = heap[p]; heap[p] = heap[i]; heap[i] = t; i = p;
      }
    }
    function hpop() {
      const top = heap[0];
      const last = heap.pop();
      if (heap.length) {
        heap[0] = last;
        let i = 0;
        for (;;) {
          const l = i * 2 + 1, r = l + 1;
          let m = i;
          if (l < heap.length && heap[l][0] < heap[m][0]) m = l;
          if (r < heap.length && heap[r][0] < heap[m][0]) m = r;
          if (m === i) break;
          const t = heap[m]; heap[m] = heap[i]; heap[i] = t; i = m;
        }
      }
      return top;
    }
    dist[startIdx] = 0;
    hpush([0, startIdx]);
    while (heap.length) {
      const cur = hpop();
      const d = cur[0], u = cur[1];
      if (d > dist[u]) continue;
      if (u === endIdx) break;
      const list = adj[u];
      for (let k = 0; k < list.length; k++) {
        const v = list[k][0], nd = d + list[k][2];
        if (nd < dist[v]) {
          dist[v] = nd; prev[v] = u; prevLen[v] = list[k][1]; prevSec[v] = list[k][2];
          hpush([nd, v]);
        }
      }
    }
    if (!isFinite(dist[endIdx])) return null;
    const path = [];
    let cur = endIdx, guard = 0;
    while (cur >= 0 && guard++ <= n + 2) { path.push(cur); if (cur === startIdx) break; cur = prev[cur]; }
    if (path[path.length - 1] !== startIdx) return null;
    path.reverse();
    let len = 0, sec = 0;
    for (let i = 1; i < path.length; i++) {
      len += prevLen[path[i]]; sec += prevSec[path[i]];
    }
    return { path: path, distance: len, duration: sec };
  }
  async function routeOffline(predioId, start, end) {
    if (!predioId || !start || !end) return null;
    if (!isFinite(Number(start.lat)) || !isFinite(Number(start.lng)) || !isFinite(Number(end.lat)) || !isFinite(Number(end.lng))) return null;
    const g = await loadGraph(predioId);
    if (!g) return null;
    const sLat = Number(start.lat), sLng = Number(start.lng), eLat = Number(end.lat), eLng = Number(end.lng);
    const ns = nearestNode(g.rec.nodes, sLat, sLng, 30000);
    const ne = nearestNode(g.rec.nodes, eLat, eLng, 30000);
    if (!ns || !ne) return null;
    let pathPts = [];
    let routeLen = 0, routeSec = 0;
    if (ns.idx === ne.idx) {
      pathPts = [g.rec.nodes[ns.idx]];
    } else {
      const res = dijkstra(g.adj, ns.idx, ne.idx);
      if (!res) return null;
      pathPts = res.path.map((i) => g.rec.nodes[i]);
      routeLen = res.distance; routeSec = res.duration;
    }
    const connStart = ns.dist, connEnd = ne.dist;
    const connLen = connStart + connEnd;
    const connSec = connLen / (5 / 3.6); // aproximación a pie para el tramo fuera del camino
    const pts = [[sLat, sLng]];
    for (const p of pathPts) {
      const last = pts[pts.length - 1];
      if (Math.abs(last[0] - p[0]) > 1e-8 || Math.abs(last[1] - p[1]) > 1e-8) pts.push([p[0], p[1]]);
    }
    const lastP = pts[pts.length - 1];
    if (Math.abs(lastP[0] - eLat) > 1e-8 || Math.abs(lastP[1] - eLng) > 1e-8) pts.push([eLat, eLng]);
    if (pts.length < 2) return null;
    const distance = Math.max(1, Math.round(routeLen + connLen));
    const duration = Math.max(1, Math.round(routeSec + connSec));
    return {
      pts: pts, distance: distance, duration: duration,
      source: 'Caminos OSM sin conexión', offline: true,
      nodesCount: g.rec.nodesCount, edgesCount: g.rec.edgesCount,
      downloadedAt: g.rec.downloadedAt, straight: hav(sLat, sLng, eLat, eLng)
    };
  }

  window.RUTAS_OFFLINE = {
    downloadPredio, getStatuses, getStatus, deletePredio,
    routeOffline, bboxForPredio, buildQuery, parseOverpass,
    DB_NAME, OVERPASS
  };
})();
