/* Control Forestal MX · Geoportal de capas de polígonos (v3.45)
   - Consulta en campo para todos los roles; configuración solo administrador/root.
   - Capas PostGIS/Supabase (editables desde QGIS), Ellipsis Drive (vectorial) y
     capa local del sistema "Predios importados" (KML/SHP/GeoJSON).
   - Actualización automática cada pocos segundos + caché offline en localStorage.
   - No usa dependencias externas: Leaflet ya está incluido en la app. */
(function () {
  'use strict';

  const LS_KEY = 'rodal.geoportal.v1';
  const BASE_KEY = 'rodal.geoportal.base';
  const REFRESH_MS = 4000;
  const ELLIPSIS_REFRESH_MS = 30000;
  const DEFAULT_LAYER_NAME = 'Predios importados';
  const ELLIPSIS_API = 'https://api.ellipsis-drive.com/v3';
  const WMS_INEGI = 'https://gaia.inegi.org.mx/NLB/tunnel/wms/wms61';
  const WMS_SEMARNAT = 'https://app.semarnat.gob.mx/geoserver/ows';
  const WMS_CONAFOR = 'https://idefor.cnf.gob.mx/geoserver/wms';

  /* Catálogo de servicios WMS públicos verificados (GetMap EPSG:4326).
     Se agregan desde Mapa → Geoportal → Catálogo WMS; solo el administrador
     los instala en el espacio y el resto de roles los consulta. */
  const WMS_CATALOG = [
    { key: 'inegi-usv-vii', fuente: 'INEGI', nombre: 'INEGI · Uso de suelo y vegetación Serie VII', descripcion: 'Cobertura nacional de uso del suelo y vegetación Serie VII (INEGI).', url: WMS_INEGI, layers: 'c783', color: '#15803d', orden: 30 },
    { key: 'inegi-mge', fuente: 'INEGI', nombre: 'INEGI · Marco Geoestadístico Nacional', descripcion: 'Marco Geoestadístico Nacional: límites estatales, municipales, localidades y AGEB.', url: WMS_INEGI, layers: 'MGE', color: '#475569', orden: 31 },
    { key: 'inegi-municipios', fuente: 'INEGI', nombre: 'INEGI · Áreas geoestadísticas municipales', descripcion: 'Límites de áreas geoestadísticas municipales (INEGI).', url: WMS_INEGI, layers: 'c101', color: '#7c3aed', orden: 32 },
    { key: 'inegi-localidades-urbanas', fuente: 'INEGI', nombre: 'INEGI · Localidades urbanas', descripcion: 'Localidades urbanas del Marco Geoestadístico (INEGI).', url: WMS_INEGI, layers: 'c102', color: '#d97706', orden: 33 },
    { key: 'inegi-cuencas', fuente: 'INEGI', nombre: 'INEGI · Cuencas hidrológicas', descripcion: 'Cuencas hidrológicas de México (INEGI).', url: WMS_INEGI, layers: 'c402', color: '#0284c7', orden: 34 },
    { key: 'inegi-corrientes-agua', fuente: 'INEGI', nombre: 'INEGI · Corrientes de agua', descripcion: 'Ríos, arroyos y corrientes de agua (INEGI).', url: WMS_INEGI, layers: 'c310', color: '#0ea5e9', orden: 35 },
    { key: 'inegi-cuerpos-agua', fuente: 'INEGI', nombre: 'INEGI · Cuerpos de agua', descripcion: 'Lagos, presas y cuerpos de agua (INEGI).', url: WMS_INEGI, layers: 'c311', color: '#0369a1', orden: 36 },
    { key: 'inegi-anp', fuente: 'INEGI', nombre: 'INEGI · Áreas naturales y culturales', descripcion: 'Áreas naturales y culturales (INEGI).', url: WMS_INEGI, layers: 'c354', color: '#16a34a', orden: 37 },
    { key: 'semarnat-zf-produccion', fuente: 'SEMARNAT', nombre: 'SEMARNAT · Zonificación forestal (producción)', descripcion: 'Zonificación forestal: categoría de producción (SEMARNAT / DGPEE).', url: WMS_SEMARNAT, layers: 'DGPEE_Forestal:Zonificación forestal producción', color: '#15803d', orden: 40 },
    { key: 'semarnat-zf-conservacion', fuente: 'SEMARNAT', nombre: 'SEMARNAT · Zonificación forestal (conservación)', descripcion: 'Zonificación forestal: categoría de conservación (SEMARNAT / DGPEE).', url: WMS_SEMARNAT, layers: 'DGPEE_Forestal:Zonificacion forestal conservación', color: '#166534', orden: 41 },
    { key: 'semarnat-zf-restauracion', fuente: 'SEMARNAT', nombre: 'SEMARNAT · Zonificación forestal (restauración)', descripcion: 'Zonificación forestal: categoría de restauración (SEMARNAT / DGPEE).', url: WMS_SEMARNAT, layers: 'DGPEE_Forestal:Zonificación forestal restauración', color: '#65a30d', orden: 42 },
    { key: 'semarnat-usv-2026', fuente: 'SEMARNAT', nombre: 'SEMARNAT · Uso del suelo y vegetación 2026', descripcion: 'Uso del suelo y vegetación 2026 (GeoServer SEMARNAT).', url: WMS_SEMARNAT, layers: 'US:veg2026', color: '#4d7c0f', orden: 43 },
    { key: 'semarnat-usv-vii', fuente: 'SEMARNAT', nombre: 'SEMARNAT · Uso del suelo y vegetación Serie VII 2018', descripcion: 'Uso del suelo y vegetación Serie VII (INEGI 2018) publicado por SEMARNAT.', url: WMS_SEMARNAT, layers: 'US:serie_vii_inegi_2018', color: '#6b7280', orden: 44 },
    { key: 'semarnat-anp-federal', fuente: 'SEMARNAT', nombre: 'SEMARNAT · Áreas Naturales Protegidas federales', descripcion: 'Áreas Naturales Protegidas federales (poligonal, 2023).', url: WMS_SEMARNAT, layers: 'DGPEE_Biodiversidad_Ecosistemas:anp186_itrf08_19012023', color: '#059669', orden: 45 },
    { key: 'semarnat-ecorregiones', fuente: 'SEMARNAT', nombre: 'SEMARNAT · Ecorregiones terrestres nivel IV', descripcion: 'Ecorregiones terrestres nivel IV (SEMARNAT / CONABIO).', url: WMS_SEMARNAT, layers: 'MF:ecoregionestniv', color: '#a16207', orden: 46 },
    { key: 'semarnat-regiones-prioritarias', fuente: 'SEMARNAT', nombre: 'SEMARNAT · Regiones terrestres prioritarias', descripcion: 'Regiones terrestres prioritarias para la conservación.', url: WMS_SEMARNAT, layers: 'DGPEE_Biodiversidad_Ecosistemas:Regiones terrestres prioritarias', color: '#be123c', orden: 47 },
    { key: 'semarnat-erosion-hidrica', fuente: 'SEMARNAT', nombre: 'SEMARNAT · Erosión hídrica', descripcion: 'Erosión hídrica del suelo (SEMARNAT / DGPEE).', url: WMS_SEMARNAT, layers: 'DGPEE_Suelos:Erosión hídrica', color: '#b45309', orden: 48 },
    { key: 'semarnat-municipios-2024', fuente: 'SEMARNAT', nombre: 'SEMARNAT · Límite municipal 2024', descripcion: 'Marco geográfico municipal 2024 publicado por SEMARNAT.', url: WMS_SEMARNAT, layers: 'MAB:mgi2024municipios', color: '#64748b', orden: 49 },
    { key: 'conafor-incendios-2025', fuente: 'CONAFOR', nombre: 'CONAFOR · Polígonos de incendios forestales 2025', descripcion: 'Concentrado Nacional de Polígonos de Incendios Forestales 2025 (IDEFor CONAFOR).', url: WMS_CONAFOR, layers: 'geonode:poligonos_aq_2025', color: '#dc2626', orden: 60, nota: 'IDEFor CONAFOR puede estar en mantenimiento; verifica el servicio antes de usarlo en campo.' },
    { key: 'conafor-zonas-criticas', fuente: 'CONAFOR', nombre: 'CONAFOR · Zonas críticas de deforestación 2001–2024', descripcion: 'Zonas críticas (hotspots) de deforestación 2001–2024 (CONAFOR).', url: WMS_CONAFOR, layers: 'geonode:hotspots_def_2001_2024_wgs84', color: '#ea580c', orden: 61, nota: 'IDEFor CONAFOR puede estar en mantenimiento.' },
    { key: 'conafor-formaciones', fuente: 'CONAFOR', nombre: 'CONAFOR · Formaciones forestales Ciclo III (2015–2020)', descripcion: 'Formaciones forestales para el Inventario Nacional Forestal y de Suelos (CONAFOR).', url: WMS_CONAFOR, layers: 'geonode:gsmin003mxnal2020', color: '#15803d', orden: 62, nota: 'IDEFor CONAFOR puede estar en mantenimiento.' },
    { key: 'conafor-volumen', fuente: 'CONAFOR', nombre: 'CONAFOR · Volumen maderable INFyS 2009–2014', descripcion: 'Volumen maderable del Inventario Nacional Forestal y de Suelos (CONAFOR).', url: WMS_CONAFOR, layers: 'geonode:pred_daso_a_vol_ha_tot_qr_reclass', color: '#7c3aed', orden: 63, nota: 'IDEFor CONAFOR puede estar en mantenimiento.' },
    { key: 'conafor-carbono', fuente: 'CONAFOR', nombre: 'CONAFOR · Carbono aéreo INFyS 2009–2014', descripcion: 'Carbono aéreo del Inventario Nacional Forestal y de Suelos (CONAFOR).', url: WMS_CONAFOR, layers: 'geonode:pred_daso_a_co2_ha_aerea__reclass', color: '#0f766e', orden: 64, nota: 'IDEFor CONAFOR puede estar en mantenimiento.' }
  ];

  const ui = { panelOpen: true, hidden: {}, baseId: '' };
  const st = {
    map: null, baseLayer: null, baseId: '',
    layers: [], features: new Map(),
    groups: new Map(), featureSig: '', panelSig: '', layerSig: '',
    timer: null, loading: false, queued: false, fitted: false,
    lastLoadedAt: 0, cloudError: '', pushesTried: {}, wmsErrors: {}, pushing: false
  };

  function newUuid() {
    try { if (window.crypto && typeof crypto.randomUUID === 'function') return crypto.randomUUID(); } catch (e) {}
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }
  function isUuid(v) {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(v || ''));
  }
  function jsonHash(v) {
    try {
      const s = JSON.stringify(v || null);
      if (typeof hashStr === 'function') return hashStr(s);
      let h = 0;
      for (let i = 0; i < s.length; i++) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
      return String(h);
    } catch (e) { return String(Date.now()); }
  }
  function geoErrorText(e) {
    try { if (typeof cloudErrorText === 'function') return cloudErrorText(e); } catch (err) {}
    return String(e && e.message ? e.message : e || 'Error de conexión');
  }
  function spaceKey() {
    try { if (typeof currentSpaceKey === 'function') return currentSpaceKey(); } catch (e) {}
    return 'local|principal';
  }
  function readCache() {
    try {
      const c = JSON.parse(localStorage.getItem(LS_KEY) || '{}');
      return c && typeof c === 'object' ? c : {};
    } catch (e) { return {}; }
  }
  function writeCache(c) {
    try { localStorage.setItem(LS_KEY, JSON.stringify(c)); } catch (e) {
      console.warn('Geoportal: no se pudo guardar caché local', e && e.name ? e.name : e);
    }
  }
  function getLocal() {
    const cache = readCache();
    const key = spaceKey();
    if (!cache[key] || typeof cache[key] !== 'object') {
      /* Migración local-first: si se importaron predios antes de iniciar sesión
         en Supabase, la capa local Predios importados pasa al espacio activo. */
      const legacy = key !== 'local|principal' ? cache['local|principal'] : null;
      if (legacy && Array.isArray(legacy.capas) && legacy.capas.some((c) => c && c._local) &&
          Object.keys(legacy.features || {}).some((k) => Array.isArray(legacy.features[k]) && legacy.features[k].length)) {
        try { cache[key] = JSON.parse(JSON.stringify(legacy)); } catch (e) {
          cache[key] = { capas: [], features: {}, featuresUpdatedAt: {}, defaultId: '', lastPushedHash: '' };
        }
      } else {
        cache[key] = { capas: [], features: {}, featuresUpdatedAt: {}, defaultId: '', lastPushedHash: '' };
      }
    }
    const loc = cache[key];
    if (!Array.isArray(loc.capas)) loc.capas = [];
    if (!loc.features || typeof loc.features !== 'object') loc.features = {};
    if (!loc.featuresUpdatedAt || typeof loc.featuresUpdatedAt !== 'object') loc.featuresUpdatedAt = {};
    return { cache, loc, key };
  }
  function saveLocal(loc, cache) {
    const c = cache || readCache();
    const key = spaceKey();
    delete loc._cache;
    c[key] = loc;
    writeCache(c);
  }

  function normalizeStyle(e) {
    e = e && typeof e === 'object' ? e : {};
    const color = /^#[0-9a-f]{3,8}$/i.test(String(e.color || '')) ? String(e.color) : '#2f7d4f';
    const fo = Number(e.fillOpacity);
    return {
      color,
      fillOpacity: Number.isFinite(fo) ? Math.max(0.04, Math.min(0.75, fo)) : 0.18,
      weight: Number.isFinite(Number(e.weight)) ? Math.max(1, Math.min(5, Number(e.weight))) : 2.4
    };
  }
  function providerLabel(proveedor) {
    return proveedor === 'ellipsis' ? 'Ellipsis Drive' : proveedor === 'wms' ? 'WMS' : proveedor === 'local' ? 'Local' : 'PostGIS · QGIS';
  }
  function cleanWmsUrl(url) {
    return String(url || '').trim().replace(/[?&]+$/, '');
  }
  function normalizeLayer(c) {
    c = c && typeof c === 'object' ? c : {};
    const proveedor = ['postgis', 'ellipsis', 'local', 'wms'].includes(c.proveedor) ? c.proveedor : 'postgis';
    let origen = c.origen && typeof c.origen === 'object' ? c.origen : {};
    if (typeof c.origen === 'string') { try { origen = JSON.parse(c.origen) || {}; } catch (e) { origen = {}; } }
    origen = Object.assign({}, origen);
    if (proveedor === 'wms') {
      origen.url = cleanWmsUrl(origen.url);
      origen.layers = String(origen.layers || '').trim();
      origen.version = origen.version === '1.3.0' ? '1.3.0' : '1.1.1';
      origen.format = String(origen.format || 'image/png').trim() || 'image/png';
      origen.styles = String(origen.styles || '').trim();
      origen.attribution = String(origen.attribution || '').trim();
      origen.fuente = String(origen.fuente || '').trim();
      origen.transparent = origen.transparent !== false;
    }
    const id = String(c.id || '');
    const orden = Number(c.orden);
    return {
      id,
      nombre: String(c.nombre || 'Capa'),
      descripcion: String(c.descripcion || ''),
      proveedor,
      origen: Object.assign({}, origen),
      estilo: normalizeStyle(c.estilo),
      orden: Number.isFinite(orden) ? orden : 100,
      activa: c.activa !== false,
      descargable: c.descargable !== false,
      sistema: c.sistema === true,
      _local: c._local === true,
      _pending: c._pending === true,
      created_at: c.created_at || '',
      updated_at: c.updated_at || ''
    };
  }
  function polygonGeom(g) {
    return g && (g.type === 'Polygon' || g.type === 'MultiPolygon') ? g : null;
  }
  function normalizeFeature(f, idx) {
    if (!f || typeof f !== 'object') return null;
    const geom = polygonGeom(f.geometry || (f.feature && f.feature.geometry));
    if (!geom) return null;
    const props = Object.assign({}, (f.properties || f.props || {}));
    if (f.id != null && props._id == null) props._id = String(f.id);
    const nombre = String(props.nombre || props.name || props.NOMBRE || props.rodal || props._id || ('Polígono ' + (idx + 1)));
    if (!props.nombre) props.nombre = nombre;
    return { type: 'Feature', id: String(f.id || props._id || newUuid()), geometry: geom, properties: props };
  }
  function normalizeFeatures(arr) {
    if (!Array.isArray(arr)) return [];
    const out = [];
    for (let i = 0; i < arr.length; i++) {
      const f = normalizeFeature(arr[i], i);
      if (f) out.push(f);
    }
    return out;
  }
  function normalizeCollection(body) {
    let arr = [];
    if (Array.isArray(body)) arr = body;
    else if (body && Array.isArray(body.features)) arr = body.features;
    else if (body && body.data && Array.isArray(body.data.features)) arr = body.data.features;
    else if (body && body.result && Array.isArray(body.result.features)) arr = body.result.features;
    else if (body && body.data && Array.isArray(body.data)) arr = body.data;
    return normalizeFeatures(arr);
  }
  function featureKey(f) {
    const p = (f && f.properties) || {};
    if (p.predio_id && p.rodal) return 'imp|' + p.predio_id + '|' + (p.tipo || 'rodal') + '|' + p.rodal;
    if (p.tipo === 'predio' && p.predio_id) return 'imp|' + p.predio_id + '|predio';
    return 'id|' + String(f && f.id || p._id || '');
  }

  /* ------------------------- capa local Predios importados ------------------------- */
  function ensureDefaultLocal() {
    const { cache, loc } = getLocal();
    if (!loc.defaultId) loc.defaultId = newUuid();
    let layer = loc.capas.find((c) => String(c.id) === String(loc.defaultId));
    if (!layer) {
      layer = {
        id: loc.defaultId, nombre: DEFAULT_LAYER_NAME,
        descripcion: 'Polígonos de predios y rodales importados desde KML, SHP o GeoJSON.',
        proveedor: 'local', origen: { local: 'predios-importados' },
        estilo: { color: '#0f766e', fillOpacity: 0.2, weight: 2.4 },
        orden: 10, activa: true, descargable: true, sistema: true, _local: true,
        created_at: nowISO(), updated_at: nowISO()
      };
      loc.capas.unshift(layer);
    } else {
      layer._local = true;
      layer.sistema = true;
      if (!layer.proveedor) layer.proveedor = 'local';
    }
    if (!Array.isArray(loc.features[layer.id])) loc.features[layer.id] = [];
    saveLocal(loc, cache);
    return { cache, loc, layer };
  }

  function loadedFeature(p, r, geom) {
    const pnombre = String(p && p.nombre || 'Predio');
    const numero = String(r && (r.numero || r.nombre) || '');
    const props = {
      nombre: pnombre + (numero ? ' · Rodal ' + numero : ' · Predio'),
      predio: pnombre, predio_id: String(p && p.id || ''),
      rodal: numero, anualidad: num(r && r.anualidad) || num(p && p.anualidad) || '',
      superficie_ha: num(r && r.superficieHa) || round(areaHa(geom), 2),
      tipo: r ? 'rodal' : 'predio', origen: 'cargado', importado_en: nowISO()
    };
    return { type: 'Feature', id: newUuid(), geometry: geom, properties: props };
  }
  function registerImport(predio, features, opts) {
    if (!predio || !Array.isArray(features) || !features.length) return null;
    try {
      const { cache, loc, layer } = ensureDefaultLocal();
      layer.activa = true;
      delete ui.hidden[layer.id];
      const byKey = new Map();
      const existing = normalizeFeatures(loc.features[layer.id]);
      existing.forEach((f) => byKey.set(featureKey(f), f));
      let added = 0;
      features.forEach((f, idx) => {
        const geom = polygonGeom(f && (f.geometria || f.geometry));
        if (!geom) return;
        const numero = String((f && (f.numero || f.nombre)) || (idx + 1));
        const props = {
          nombre: String(predio.nombre || 'Predio') + ' · Rodal ' + numero,
          predio: String(predio.nombre || ''), predio_id: String(predio.id || ''),
          rodal: numero, anualidad: num(f && f.anualidad) || num(predio.anualidad) || '',
          superficie_ha: num(f && f.superficieHa) || round(areaHa(geom), 2),
          tipo: 'rodal', origen: 'importado', importado_en: nowISO()
        };
        const feat = { type: 'Feature', id: newUuid(), geometry: geom, properties: props };
        byKey.set(featureKey(feat), feat);
        added++;
      });
      const pg = polygonGeom(predio.geometria);
      if (pg) {
        const props = {
          nombre: String(predio.nombre || 'Predio') + ' · Predio',
          predio: String(predio.nombre || ''), predio_id: String(predio.id || ''),
          tipo: 'predio', origen: 'importado', importado_en: nowISO()
        };
        const feat = { type: 'Feature', id: newUuid(), geometry: pg, properties: props };
        byKey.set(featureKey(feat), feat);
      }
      const list = Array.from(byKey.values());
      loc.features[layer.id] = list;
      loc.featuresUpdatedAt[layer.id] = Date.now();
      layer.updated_at = nowISO();
      saveLocal(loc, cache);
      const sig = jsonHash(list);
      st.features.set(layer.id, { features: list, status: 'ok', updatedAt: Date.now(), sig });
      if (opts && opts.push !== false) {
        setTimeout(() => { pushDefaultLayerToCloud(true).catch(() => {}); }, 0);
      }
      if (route && route.name === 'mapa' && ui && ui.mapTab === 'geoportal') {
        syncData(false).catch(() => {});
      }
      return { layer, count: added };
    } catch (e) {
      console.warn('Geoportal: no se pudo registrar la importación', e);
      return null;
    }
  }

  function importLoadedPredios(opts) {
    if (typeof isAdminRole === 'function' && !isAdminRole()) {
      try { toast('Solo un administrador puede importar los predios cargados al geoportal'); } catch (e) {}
      return { ok: false, error: 'SIN_PERMISO' };
    }
    const list = typeof visiblePredios === 'function' ? visiblePredios() : ((typeof db !== 'undefined' && db && Array.isArray(db.predios)) ? db.predios : []);
    const { cache, loc, layer } = ensureDefaultLocal();
    layer.activa = true;
    delete ui.hidden[layer.id];
    const byKey = new Map();
    normalizeFeatures(loc.features[layer.id]).forEach((f) => byKey.set(featureKey(f), f));
    let predios = 0, rodales = 0, prediosConGeom = 0;
    (list || []).forEach((p) => {
      if (!p) return;
      let has = false;
      const pg = polygonGeom(p.geometria);
      if (pg) {
        const pf = loadedFeature(p, null, pg);
        byKey.set(featureKey(pf), pf);
        has = true; predios++;
      }
      const rs = Array.isArray(p.rodales) ? p.rodales : [];
      rs.forEach((r) => {
        const rg = polygonGeom(r && r.geometria);
        if (!rg) return;
        const rf = loadedFeature(p, r, rg);
        byKey.set(featureKey(rf), rf);
        has = true; rodales++;
      });
      if (has) prediosConGeom++;
    });
    const features = Array.from(byKey.values());
    loc.features[layer.id] = features;
    loc.featuresUpdatedAt[layer.id] = Date.now();
    layer.updated_at = nowISO();
    saveLocal(loc, cache);
    const sig = jsonHash(features);
    st.features.set(layer.id, { features, status: 'ok', updatedAt: Date.now(), sig });
    if (st.map) {
      st.layers = currentLayers();
      renderAll();
      const bb = L.latLngBounds([]);
      features.forEach((f) => { try { const b = L.geoJSON(f).getBounds(); if (b && b.isValid()) bb.extend(b); } catch (e) {} });
      if (bb.isValid()) { try { st.map.fitBounds(bb.pad(0.12), { maxZoom: 17, animate: false }); st.fitted = true; } catch (e) {} }
      else if (!st.fitted) fitVisible(true);
      updateStatusDom();
    }
    if ((!opts || opts.push !== false) && canPushDefault()) {
      setTimeout(() => { pushDefaultLayerToCloud(true).catch(() => {}); }, 0);
    }
    return { ok: true, predios: prediosConGeom, rodales, features: features.length, layer };
  }

  function canCloud() {
    try { return typeof cloudReady === 'function' && cloudReady() && typeof cloudSignedIn === 'function' && cloudSignedIn() && navigator.onLine; } catch (e) { return false; }
  }
  function canPushDefault() {
    try { return canCloud() && typeof isAdminRole === 'function' && isAdminRole(); } catch (e) { return false; }
  }
  function cloudArgs(extra) {
    return Object.assign({
      p_workspace: (typeof cloudCfg !== 'undefined' && cloudCfg.workspace) || 'principal',
      p_owner: (typeof cloudCfg !== 'undefined' && cloudCfg.ownerId) || null
    }, extra || {});
  }

  async function fetchCloudCapas() {
    if (!canCloud()) return false;
    const res = await cloudRpc('rodal_geo_capas_listar', cloudArgs());
    if (!res || res.ok !== true) {
      const err = new Error((res && res.message) || 'No se pudieron leer las capas del geoportal');
      err.code = 'GEOPORTAL';
      throw err;
    }
    const remote = Array.isArray(res.capas) ? res.capas : [];
    const { cache, loc } = getLocal();
    const keepLocal = loc.capas.filter((c) => c._local === true || c._pending === true);
    const byId = new Map();
    keepLocal.forEach((c) => byId.set(String(c.id), normalizeLayer(c)));
    remote.forEach((c) => {
      const l = normalizeLayer(c);
      if (byId.has(l.id) && byId.get(l.id)._local) {
        const localDef = byId.get(l.id);
        l._local = true;
        l.sistema = l.sistema || localDef.sistema;
      }
      byId.set(l.id, l);
    });
    loc.capas = Array.from(byId.values());
    saveLocal(loc, cache);
    st.cloudError = '';
    return true;
  }

  async function pushDefaultLayerToCloud(force) {
    if (!canPushDefault()) return false;
    const { cache, loc, layer } = ensureDefaultLocal();
    const features = normalizeFeatures(loc.features[layer.id]);
    if (!features.length) return false;
    const sig = jsonHash(features);
    if (!force && loc.lastPushedHash === sig && !layer._pending) return false;
    if (st.pushesTried[sig] && !force) return false;
    st.pushesTried[sig] = Date.now();
    st.pushing = true;
    let targetId = layer.id;
    try {
      const list = await cloudRpc('rodal_geo_capas_listar', cloudArgs());
      const remote = Array.isArray(list && list.capas) ? list.capas : [];
      const existing = remote.find((c) => c && c.sistema === true && (c.proveedor === 'local' || (c.origen && c.origen.local === 'predios-importados')));
      if (existing && String(existing.id) !== String(layer.id)) {
        const oldId = layer.id;
        targetId = String(existing.id);
        /* Quitar la copia remota con el mismo id para no dejar dos "Predios importados". */
        loc.capas = loc.capas.filter((c) => String(c.id) !== targetId);
        layer.id = targetId;
        loc.defaultId = targetId;
        loc.features[targetId] = features;
        delete loc.features[oldId];
        loc.featuresUpdatedAt[targetId] = Date.now();
        delete loc.featuresUpdatedAt[oldId];
        const oldLayer = loc.capas.find((c) => String(c.id) === String(oldId));
        if (oldLayer && oldLayer !== layer) loc.capas = loc.capas.filter((c) => String(c.id) !== String(oldId));
      }
      layer._local = true;
      layer.sistema = true;
      layer._pending = false;
      layer.updated_at = nowISO();
      const saved = await cloudRpc('rodal_geo_capas_guardar', cloudArgs({ p_capa: cleanLayerForRpc(layer) }));
      if (saved && saved.ok && saved.capa && saved.capa.id) {
        layer.id = String(saved.capa.id);
        if (loc.defaultId !== layer.id) {
          const oldId = loc.defaultId;
          loc.defaultId = layer.id;
          loc.features[layer.id] = features;
          if (oldId !== layer.id) delete loc.features[oldId];
        }
      }
      await cloudRpc('rodal_geo_poligonos_reemplazar', cloudArgs({ p_capa_id: layer.id, p_features: features }));
      loc.lastPushedHash = sig;
      layer._pending = false;
      saveLocal(loc, cache);
      if (targetId !== layer.id) { try { st.features.delete(targetId); } catch (err) {} }
      st.features.set(layer.id, { features, status: 'ok', updatedAt: Date.now(), sig });
      if (st.layers.length) {
        st.layers = currentLayers();
        if (st.map) renderAll(); else refreshPanel(true);
      }
      return true;
    } catch (e) {
      layer._pending = true;
      saveLocal(loc, cache);
      if (st.map) { st.layers = currentLayers(); renderAll(); }
      return false;
    } finally {
      st.pushing = false;
      if (st.queued) { st.queued = false; setTimeout(() => { syncData(false).catch(() => {}); }, 50); }
    }
  }

  function currentLayers() {
    const { loc } = getLocal();
    return loc.capas.map(normalizeLayer).filter((l) => !!l.id).sort((a, b) => (a.orden - b.orden) || a.nombre.localeCompare(b.nombre, 'es'));
  }
  function layerVisible(layer) {
    if (!layer || layer.activa === false) return false;
    return !ui.hidden[layer.id];
  }
  function visibleLayers() {
    const admin = typeof isAdminRole === 'function' && isAdminRole();
    return st.layers.filter((l) => (admin || l.activa !== false) && layerVisible(l));
  }
  function panelLayers() {
    const admin = typeof isAdminRole === 'function' && isAdminRole();
    return st.layers.filter((l) => admin || l.activa !== false);
  }
  function cachedFeatures(layerId) {
    const { loc } = getLocal();
    return normalizeFeatures(loc.features[layerId]);
  }
  function featureState(layerId) {
    return st.features.get(layerId) || { features: cachedFeatures(layerId), status: 'cache', updatedAt: 0, sig: '' };
  }

  function extractEllipsisTimestamp(meta, pathId) {
    if (!meta || typeof meta !== 'object') return '';
    const keys = ['timestampId', 'activeTimestampId', 'activeTimestamp', 'defaultTimestampId', 'defaultTimestamp', 'currentTimestampId', 'timestamp'];
    for (const k of keys) {
      const v = meta[k];
      if (typeof v === 'string' && v && v !== pathId) return v;
      if (v && typeof v === 'object' && typeof v.id === 'string') return v.id;
    }
    if (Array.isArray(meta.timestamps)) {
      const active = meta.timestamps.find((t) => t && (t.active === true || t.isActive === true));
      const t = active || meta.timestamps[0];
      if (typeof t === 'string') return t;
      if (t && (t.id || t.timestampId)) return String(t.id || t.timestampId);
    }
    if (meta.data) return extractEllipsisTimestamp(meta.data, pathId);
    return '';
  }
  async function fetchJson(url, headers) {
    const res = await fetch(url, { headers: headers || {} });
    if (!res.ok) {
      let body = '';
      try { body = await res.text(); } catch (e) {}
      throw new Error('HTTP ' + res.status + (body ? ' · ' + body.slice(0, 120) : ''));
    }
    return res.json();
  }
  async function fetchEllipsisFeatures(layer) {
    const o = layer.origen || {};
    const headers = {};
    if (o.token) headers.Authorization = 'Bearer ' + String(o.token).trim();
    let url = String(o.url || '').trim();
    if (!url) {
      const pathId = String(o.pathId || '').trim();
      if (!pathId) throw new Error('Falta el Layer ID (pathId) de Ellipsis Drive');
      const apiBase = String(o.apiBase || ELLIPSIS_API).replace(/\/+$/, '');
      let timestampId = String(o.timestampId || '').trim();
      if (!timestampId) {
        const meta = await fetchJson(apiBase + '/path/' + encodeURIComponent(pathId), headers);
        timestampId = extractEllipsisTimestamp(meta, pathId);
      }
      if (!timestampId) throw new Error('Falta timestampId de la capa Ellipsis Drive');
      const qs = new URLSearchParams({ returnType: 'all', pageSize: '3000', zipTheResponse: 'false', applyStyle: 'false' });
      if (o.style) qs.set('style', String(o.style));
      url = apiBase + '/path/' + encodeURIComponent(pathId) + '/vector/timestamp/' + encodeURIComponent(timestampId) + '/listFeatures?' + qs.toString();
    }
    const body = await fetchJson(url, headers);
    return normalizeCollection(body);
  }

  async function refreshLayerFeatures(layer, force, cloudOk) {
    if (layer.proveedor === 'wms') return;
    const prev = st.features.get(layer.id) || { features: cachedFeatures(layer.id), status: 'cache', updatedAt: 0, sig: '' };
    if (layer.proveedor === 'local') {
      const features = cachedFeatures(layer.id);
      st.features.set(layer.id, { features, status: 'ok', updatedAt: Date.now(), sig: jsonHash(features) });
      return;
    }
    if (layer.proveedor === 'postgis') {
      if (canCloud() && isUuid(layer.id)) {
        try {
          const res = await cloudRpc('rodal_geo_poligonos_listar', cloudArgs({ p_capa_id: layer.id }));
          const features = normalizeCollection(res && res.features ? { features: res.features } : res);
          const sig = jsonHash(features);
          const ts = Date.now();
          const { cache, loc } = getLocal();
          if (loc.features[layer.id] === undefined || jsonHash(loc.features[layer.id]) !== sig) {
            loc.features[layer.id] = features;
            loc.featuresUpdatedAt[layer.id] = ts;
            saveLocal(loc, cache);
          }
          st.features.set(layer.id, { features, status: 'ok', updatedAt: ts, sig });
          return;
        } catch (e) {
          const features = cachedFeatures(layer.id);
          st.features.set(layer.id, { features, status: features.length ? 'cache' : 'error', updatedAt: prev.updatedAt || 0, sig: jsonHash(features), error: geoErrorText(e) });
          return;
        }
      }
      const features = cachedFeatures(layer.id);
      st.features.set(layer.id, { features, status: features.length ? 'cache' : 'offline', updatedAt: prev.updatedAt || 0, sig: jsonHash(features), error: features.length ? '' : 'Sin conexión con Supabase' });
      return;
    }
    if (layer.proveedor === 'ellipsis') {
      const lastTry = st.features.get(layer.id) && st.features.get(layer.id).lastTry || 0;
      if (navigator.onLine && (force || Date.now() - lastTry >= ELLIPSIS_REFRESH_MS)) {
        try {
          const features = await fetchEllipsisFeatures(layer);
          const sig = jsonHash(features);
          const ts = Date.now();
          const { cache, loc } = getLocal();
          loc.features[layer.id] = features;
          loc.featuresUpdatedAt[layer.id] = ts;
          saveLocal(loc, cache);
          st.features.set(layer.id, { features, status: 'ok', updatedAt: ts, sig, lastTry: ts });
          return;
        } catch (e) {
          const features = cachedFeatures(layer.id);
          st.features.set(layer.id, { features, status: features.length ? 'cache' : 'error', updatedAt: prev.updatedAt || 0, sig: jsonHash(features), error: geoErrorText(e), lastTry: Date.now() });
          return;
        }
      }
      const features = cachedFeatures(layer.id);
      const recentOk = prev && prev.status === 'ok' && prev.lastTry && (Date.now() - prev.lastTry < ELLIPSIS_REFRESH_MS);
      st.features.set(layer.id, { features, status: recentOk ? 'ok' : (features.length ? 'cache' : 'offline'), updatedAt: prev.updatedAt || 0, sig: jsonHash(features), error: navigator.onLine || recentOk ? '' : 'Sin conexión · caché local', lastTry: prev.lastTry || 0 });
    }
  }

  async function refreshLayerById(layerId, force) {
    const layer = currentLayers().find((l) => String(l.id) === String(layerId));
    if (!layer) return null;
    await refreshLayerFeatures(layer, force !== false, canCloud());
    if (st.map) renderAll();
    return featureState(layerId);
  }

  async function syncData(force) {
    if (st.loading || st.pushing) { if (force) st.queued = true; return; }
    st.loading = true;
    updateStatusDom();
    try {
      let cloudOk = false;
      if (canCloud()) {
        try { cloudOk = await fetchCloudCapas(); } catch (e) { st.cloudError = geoErrorText(e); cloudOk = false; }
      } else {
        st.cloudError = '';
      }
      // conservar features en memoria/caché y refrescar todas las capas conocidas
      st.layers = currentLayers();
      const list = st.layers.slice();
      await Promise.all(list.map((layer) => refreshLayerFeatures(layer, !!force, cloudOk)));
      st.lastLoadedAt = Date.now();
      st.loading = false;
      renderAll();
      if (!st.fitted) { fitVisible(true); }
      if (canPushDefault()) pushDefaultLayerToCloud(false).catch(() => {});
    } catch (e) {
      st.loading = false;
      st.cloudError = geoErrorText(e);
      renderAll();
    } finally {
      st.loading = false;
      updateStatusDom();
      if (st.queued) { st.queued = false; setTimeout(() => syncData(false).catch(() => {}), 50); }
    }
  }

  /* ---------------------------------- mapa ---------------------------------- */
  function basePreference() {
    try { return localStorage.getItem(BASE_KEY) || ''; } catch (e) { return ''; }
  }
  function setBase(id, initial) {
    if (!st.map || typeof BASES === 'undefined' || !BASES[id]) return;
    const key = BASES[id] ? id : 'sat';
    const base = BASES[key];
    if (st.baseLayer) { try { st.map.removeLayer(st.baseLayer); } catch (e) {} }
    const opts = { maxZoom: base.maxZoom, attribution: base.attribution };
    if (base.subdomains) opts.subdomains = base.subdomains;
    st.baseLayer = L.tileLayer(base.url, opts).addTo(st.map);
    st.baseId = key;
    ui.baseId = key;
    try { localStorage.setItem(BASE_KEY, key); } catch (e) {}
    if (!initial) {
      $$('[data-action="geoportal-base"]').forEach((b) => b.classList.toggle('on', b.dataset.base === key));
      toast('Capa base: ' + base.nombre);
    }
  }
  function styleFor(layer) {
    const e = normalizeStyle(layer.estilo);
    return { color: e.color, weight: e.weight, opacity: 0.95, fillColor: e.color, fillOpacity: e.fillOpacity };
  }
  function propRowsHTML(props, layerName) {
    const skip = { _id: 1 };
    const rows = [];
    Object.keys(props || {}).forEach((k) => {
      if (skip[k]) return;
      const v = props[k];
      if (v == null || v === '') return;
      const txt = typeof v === 'object' ? JSON.stringify(v) : String(v);
      if (txt.length > 140) return;
      rows.push('<div class="pop-row"><span>' + esc(k.replace(/_/g, ' ')) + '</span><b>' + esc(txt) + '</b></div>');
    });
    return '<div class="map-pop geo-pop"><div class="pop-kicker">' + esc(layerName || 'Geoportal') + '</div>' +
      '<h3>' + esc(props && (props.nombre || props.name || 'Polígono')) + '</h3>' + rows.slice(0, 12).join('') + '</div>';
  }
  function bindFeaturePopup(layer, feature, lyr) {
    const props = feature.properties || {};
    const title = String(props.nombre || props.name || 'Polígono');
    lyr.bindTooltip(title, { sticky: true, direction: 'top', className: 'rodal-tip' });
    lyr.bindPopup(propRowsHTML(props, layer.nombre), { maxWidth: 320, minWidth: 210, className: 'rodal-pop geo-pop-wrap', autoPan: true });
  }
  function addWmsLayer(layer) {
    const o = layer.origen || {};
    if (!o.url || !o.layers) return null;
    try {
      const opts = {
        layers: o.layers,
        styles: o.styles || '',
        format: o.format || 'image/png',
        version: o.version === '1.3.0' ? '1.3.0' : '1.1.1',
        transparent: o.transparent !== false,
        attribution: o.attribution || o.fuente || '',
        opacity: 1,
        maxZoom: 19,
        crs: L.CRS.EPSG4326
      };
      const tl = L.tileLayer.wms(cleanWmsUrl(o.url), opts);
      tl.on('tileerror', () => {
        if (!st.wmsErrors[layer.id]) {
          st.wmsErrors[layer.id] = true;
          setTimeout(() => { if (st.map) { refreshPanel(true); updateStatusDom(); } }, 250);
        }
      });
      tl.on('tileload', () => {
        if (st.wmsErrors[layer.id]) { delete st.wmsErrors[layer.id]; refreshPanel(true); updateStatusDom(); }
      });
      tl.addTo(st.map);
      return tl;
    } catch (e) {
      st.wmsErrors[layer.id] = true;
      console.warn('Geoportal: no se pudo crear la capa WMS', layer.nombre, e);
      return null;
    }
  }
  function renderLayers(force) {
    if (!st.map) return;
    const list = visibleLayers().slice().sort((a, b) => {
      const aw = a.proveedor === 'wms' ? 0 : 1, bw = b.proveedor === 'wms' ? 0 : 1;
      if (aw !== bw) return aw - bw;
      return (Number(a.orden) || 100) - (Number(b.orden) || 100);
    });
    const sigParts = list.map((l) => {
      if (l.proveedor === 'wms') {
        return 'wms:' + l.id + ':' + (l.origen.url || '') + ':' + (l.origen.layers || '') + ':' + (l.origen.version || '') + ':' + normalizeStyle(l.estilo).color;
      }
      return l.id + ':' + normalizeStyle(l.estilo).color + ':' + normalizeStyle(l.estilo).fillOpacity + ':' + (featureState(l.id).sig || '');
    });
    const sig = sigParts.join('|');
    if (!force && sig === st.featureSig) return;
    st.featureSig = sig;
    for (const [, group] of st.groups) { try { st.map.removeLayer(group); } catch (e) {} }
    st.groups.clear();
    list.forEach((layer) => {
      if (layer.proveedor === 'wms') {
        const wl = addWmsLayer(layer);
        if (wl) st.groups.set(layer.id, wl);
        return;
      }
      const fs = featureState(layer.id);
      const features = fs.features || [];
      if (!features.length) return;
      try {
        const group = L.geoJSON({ type: 'FeatureCollection', features }, {
          style: () => styleFor(layer),
          onEachFeature: (f, lyr) => bindFeaturePopup(layer, f, lyr)
        });
        group.addTo(st.map);
        st.groups.set(layer.id, group);
      } catch (e) { console.warn('Geoportal: no se pudo dibujar la capa', layer.nombre, e); }
    });
  }
  function visibleBounds() {
    const bounds = L.latLngBounds([]);
    visibleLayers().forEach((layer) => {
      const fs = featureState(layer.id);
      (fs.features || []).forEach((f) => {
        try { L.geoJSON(f).getBounds && bounds.extend(L.geoJSON(f).getBounds()); } catch (e) {}
      });
    });
    return bounds;
  }
  function fitVisible(silent) {
    if (!st.map) return;
    const bounds = visibleBounds();
    if (bounds && bounds.isValid()) {
      try { st.map.fitBounds(bounds.pad(0.12), { maxZoom: 17, animate: false }); st.fitted = true; } catch (e) {}
    } else if (!silent) {
      try { st.map.setView([23.6345, -102.5528], 5); } catch (e) {}
    }
  }
  function updateMapDom() {
    if (!st.map) return;
    setTimeout(() => { try { st.map.invalidateSize(); } catch (e) {} }, 80);
  }
  function mount() {
    const el = $('#geoportal-map');
    if (!el) return;
    if (!window.L || typeof L.map !== 'function') {
      el.innerHTML = '<div class="map-error">No se pudo cargar el motor de mapas.</div>';
      return;
    }
    if (st.map) { try { st.map.remove(); } catch (e) {} st.map = null; }
    st.groups.clear();
    st.featureSig = '';
    st.baseLayer = null;
    st.fitted = false;
    let map;
    try {
      map = L.map(el, { zoomControl: false, attributionControl: true, minZoom: 4, maxZoom: 19, zoomSnap: 0.5, preferCanvas: false });
    } catch (e) {
      el.innerHTML = '<div class="map-error">No se pudo cargar el motor de mapas.</div>';
      return;
    }
    st.map = map;
    L.control.zoom({ position: 'bottomright' }).addTo(map);
    L.control.scale({ position: 'bottomleft', imperial: false, maxWidth: 100 }).addTo(map);
    setBase(ui.baseId || basePreference() || 'sat', true);
    try { map.setView([23.6345, -102.5528], 5); } catch (e) {}
    // cargar capas locales/caché de inmediato y luego sincronizar
    st.layers = currentLayers();
    renderAll();
    updateMapDom();
    syncData(true).catch(() => {});
    if (st.timer) clearInterval(st.timer);
    st.timer = setInterval(() => {
      if (st.map && !document.hidden) syncData(false).catch(() => {});
    }, REFRESH_MS);
    setTimeout(() => { try { map.invalidateSize(); } catch (e) {} }, 160);
  }
  function destroy() {
    if (st.timer) { clearInterval(st.timer); st.timer = null; }
    st.groups.clear();
    if (st.map) { try { st.map.remove(); } catch (e) {} }
    st.map = null; st.baseLayer = null; st.featureSig = ''; st.fitted = false;
  }

  /* ---------------------------------- UI ------------------------------------ */
  function layerCountText(layer) {
    if (layer.proveedor === 'wms') return 'Capa WMS';
    const fs = featureState(layer.id);
    return (fs.features || []).length + ' polígono' + ((fs.features || []).length === 1 ? '' : 's');
  }
  function statusText(layer) {
    if (layer.activa === false) return 'Inactiva';
    if (layer.proveedor === 'wms') {
      const src = layer.origen && layer.origen.fuente ? layer.origen.fuente + ' · ' : '';
      if (!navigator.onLine) return src + 'requiere conexión';
      if (st.wmsErrors && st.wmsErrors[layer.id]) return src + 'sin respuesta WMS';
      return src + 'WMS en línea';
    }
    const fs = featureState(layer.id);
    if (fs.status === 'error') return fs.error ? 'Error: ' + fs.error : 'Error de carga';
    if (fs.status === 'cache') return 'Caché local' + (fs.error ? ' · ' + fs.error : '');
    if (fs.status === 'offline') return fs.error || 'Sin conexión';
    return providerLabel(layer.proveedor);
  }
  function baseButtonsHTML() {
    if (typeof BASES === 'undefined') return '';
    const cur = st.baseId || ui.baseId || basePreference() || 'sat';
    return Object.keys(BASES).map((id) => {
      const b = BASES[id];
      return '<button type="button" class="geoportal-base-btn' + (id === cur ? ' on' : '') + '" data-action="geoportal-base" data-base="' + esc(id) + '">' + esc(b.nombre) + '</button>';
    }).join('');
  }
  function panelHTML() {
    const admin = typeof isAdminRole === 'function' && isAdminRole();
    const layers = panelLayers();
    const rows = layers.map((layer) => {
      const isWms = layer.proveedor === 'wms';
      const fs = featureState(layer.id);
      const visible = layerVisible(layer);
      const style = normalizeStyle(layer.estilo);
      const err = isWms ? (!navigator.onLine || !!(st.wmsErrors && st.wmsErrors[layer.id])) : (fs.status === 'error' || fs.status === 'cache' || fs.status === 'offline');
      const errMsg = isWms ? statusText(layer) : fs.error;
      return '<div class="geo-layer-row' + (visible ? ' on' : '') + (layer.activa === false ? ' inactive' : '') + '" data-geo-layer="' + esc(layer.id) + '">' +
        '<button type="button" class="geo-layer-toggle" data-action="geoportal-layer-toggle" data-id="' + esc(layer.id) + '" aria-pressed="' + visible + '"' + (layer.activa === false ? ' disabled' : '') + ' title="' + esc(layer.descripcion || layer.nombre) + '">' +
          '<span class="geo-layer-color" style="background:' + esc(style.color) + '"></span>' +
          '<span class="geo-layer-body"><b>' + esc(layer.nombre) + '</b>' +
            '<small>' + esc(layerCountText(layer)) + ' · ' + esc(statusText(layer)) + '</small>' +
            (err && errMsg && (isWms || fs.status !== 'cache') ? '<small class="geo-layer-err">' + esc(errMsg) + '</small>' : '') +
          '</span>' +
          '<span class="geo-layer-eye">' + (layer.activa === false ? 'Inactiva' : visible ? 'Visible' : 'Oculta') + '</span>' +
        '</button>' +
        '<div class="geo-layer-actions">' +
          (layer.descargable ? '<button type="button" class="geo-icon-btn" data-action="geoportal-layer-download" data-id="' + esc(layer.id) + '" title="Descargar GeoJSON" aria-label="Descargar ' + esc(layer.nombre) + '">' + ICON.down + '</button>' : '') +
          (admin ? '<button type="button" class="geo-icon-btn" data-action="geoportal-layer-edit" data-id="' + esc(layer.id) + '" title="Configurar capa" aria-label="Configurar ' + esc(layer.nombre) + '">' + ICON.edit + '</button>' +
            (layer.sistema ? '' : '<button type="button" class="geo-icon-btn danger" data-action="geoportal-layer-del" data-id="' + esc(layer.id) + '" title="Eliminar capa" aria-label="Eliminar ' + esc(layer.nombre) + '">' + ICON.trash + '</button>') : '') +
        '</div>' +
      '</div>';
    }).join('');
    return '<div class="geo-panel-head"><div><b>Capas del geoportal</b><span>' + layers.length + ' capa' + (layers.length === 1 ? '' : 's') + '</span></div></div>' +
      (admin ? '<div class="geo-panel-tools">' +
        '<button type="button" class="btn small" data-action="geoportal-import-loaded" title="Importar predios y rodales ya cargados en la app">' + ICON.up + ' Importar predios</button>' +
        '<button type="button" class="btn small" data-action="geoportal-wms-catalog" title="Agregar capas WMS públicas de INEGI, SEMARNAT y CONAFOR">' + ICON.layers + ' Catálogo WMS</button>' +
        '<button type="button" class="btn small primary" data-action="geoportal-layer-add">' + ICON.plus + ' Nueva capa</button>' +
      '</div>' : '') +
      (rows || '<div class="geo-empty"><b>Sin capas configuradas</b><p>' + (admin ? 'Agrega capas del <b>Catálogo WMS</b>, crea una capa PostGIS o Ellipsis Drive, o importa tus predios cargados en <b>Predios importados</b>.' : 'El administrador aún no ha configurado capas para este espacio.') + '</p></div>') +
      '<p class="geo-panel-foot">' + (admin ? 'Solo administradores configuran capas; todos los roles consultan y descargan las permitidas. ' : 'Consulta y descarga las capas permitidas. ') +
        'Las capas WMS se muestran al agregarlas; puedes ocultarlas o volver a mostrarlas en la lista. Actualización automática cada ' + (REFRESH_MS / 1000) + ' s.</p>';
  }
  function updateStatusDom() {
    const el = $('#geoportal-status');
    if (!el) return;
    const layers = panelLayers();
    const vis = visibleLayers().length;
    let msg = layers.length + ' capa' + (layers.length === 1 ? '' : 's') + ' · ' + vis + ' visible' + (vis === 1 ? '' : 's');
    if (st.loading) msg = 'Actualizando capas…';
    else if (st.cloudError) msg += ' · sin conexión con Supabase';
    else if (st.lastLoadedAt) {
      const d = new Date(st.lastLoadedAt);
      msg += ' · actualizado ' + d.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    }
    if (typeof cloudSignedIn === 'function' && !cloudSignedIn()) msg += ' · sesión local';
    el.textContent = msg;
    const c = $('#geoportal-count');
    if (c) c.textContent = String(layers.length);
  }
  function refreshPanel(force) {
    const panel = $('#geoportal-panel');
    if (!panel) return;
    const html = panelHTML();
    if (force || html !== st.panelSig) {
      st.panelSig = html;
      panel.innerHTML = html;
    }
    const btn = $('[data-action="geoportal-panel-toggle"]');
    if (btn) btn.setAttribute('aria-expanded', ui.panelOpen ? 'true' : 'false');
    panel.classList.toggle('open', ui.panelOpen);
    updateStatusDom();
  }
  function renderAll() {
    renderLayers(false);
    refreshPanel(false);
  }
  function html() {
    const admin = typeof isAdminRole === 'function' && isAdminRole();
    return '<div class="map-shell geoportal-shell">' +
      '<div id="geoportal-map" class="map-canvas geoportal-map" aria-label="Geoportal de capas de polígonos"></div>' +
      '<div class="geoportal-topbar">' +
        '<button type="button" class="geoportal-layers-toggle" data-action="geoportal-panel-toggle" aria-expanded="' + (ui.panelOpen ? 'true' : 'false') + '" aria-controls="geoportal-panel">' +
          ICON.layers + ' Capas <span id="geoportal-count">0</span></button>' +
        '<div class="geoportal-bases" role="group" aria-label="Capa base del geoportal">' + baseButtonsHTML() + '</div>' +
        '<div class="geoportal-head-actions">' +
          '<button type="button" class="geoportal-icon-btn" data-action="geoportal-recenter" title="Ver todas las capas" aria-label="Ver todas las capas">' + ICON.target + '</button>' +
          '<button type="button" class="geoportal-icon-btn" data-action="geoportal-refresh" title="Actualizar capas" aria-label="Actualizar capas">' + ICON.undo + '</button>' +
          (admin ? '<button type="button" class="geoportal-icon-btn" data-action="geoportal-layer-add" title="Nueva capa" aria-label="Nueva capa">' + ICON.plus + '</button>' : '') +
        '</div>' +
      '</div>' +
      '<div class="geoportal-status" id="geoportal-status" role="status" aria-live="polite"></div>' +
      '<aside class="geoportal-panel' + (ui.panelOpen ? ' open' : '') + '" id="geoportal-panel" aria-label="Capas del geoportal">' + panelHTML() + '</aside>' +
    '</div>';
  }

  /* ------------------------------ catálogo WMS ------------------------------ */
  function wmsEntryExists(entry) {
    return currentLayers().some((c) => {
      if (c.proveedor !== 'wms') return false;
      const l = normalizeLayer(c);
      return l.origen.url === cleanWmsUrl(entry.url) && l.origen.layers === String(entry.layers || '').trim();
    });
  }
  function layerFromWmsEntry(entry) {
    return normalizeLayer({
      id: newUuid(),
      nombre: entry.nombre,
      descripcion: entry.descripcion + (entry.nota ? ' · ' + entry.nota : ''),
      proveedor: 'wms',
      origen: {
        url: cleanWmsUrl(entry.url), layers: entry.layers, version: '1.1.1',
        format: 'image/png', styles: '', transparent: true,
        attribution: entry.fuente || 'WMS', fuente: entry.fuente || '',
        nota: entry.nota || ''
      },
      estilo: { color: entry.color || '#2563eb', fillOpacity: 0.12, weight: 2 },
      orden: entry.orden || 100, activa: true, descargable: false, sistema: false
    });
  }
  function openWmsCatalog() {
    if (typeof isAdminRole !== 'function' || !isAdminRole()) { toast('Solo un administrador puede agregar capas WMS'); return; }
    const rows = WMS_CATALOG.map((entry, idx) => {
      const exists = wmsEntryExists(entry);
      const badge = entry.fuente === 'INEGI' ? 'in' : entry.fuente === 'SEMARNAT' ? 'se' : 'co';
      return '<label class="geo-wms-row' + (exists ? ' added' : '') + '">' +
        '<input type="checkbox" data-geo-wms-key="' + esc(entry.key) + '"' + (exists ? ' disabled' : ' checked') + '>' +
        '<span class="geo-wms-badge ' + badge + '">' + esc(entry.fuente) + '</span>' +
        '<span class="geo-wms-body"><b>' + esc(entry.nombre) + '</b>' +
          '<small>' + esc(entry.descripcion) + '</small>' +
          '<code>' + esc(entry.layers) + '</code>' +
          (entry.nota ? '<small class="geo-wms-note">' + esc(entry.nota) + '</small>' : '') +
          (exists ? '<small class="geo-wms-added">Ya agregada en este espacio</small>' : '') +
        '</span>' +
      '</label>';
    }).join('');
    openSheet(
      sheetHead('Catálogo WMS', 'Capas públicas de INEGI, SEMARNAT y CONAFOR (WMS OGC, EPSG:4326)') +
      '<p class="micro-help" style="text-align:left;margin:0 0 8px">Las capas WMS se visualizan en línea sobre el mapa; requieren conexión y no se descargan como GeoJSON. Se agregan <b>activas y visibles por defecto</b>; puedes ocultarlas con el interruptor de cada capa.</p>' +
      '<div class="geo-wms-list">' + rows + '</div>' +
      '<div class="sheet-actions">' +
        '<button type="button" class="btn" data-action="close-sheet">Cancelar</button>' +
        '<button type="button" class="btn primary" data-action="geoportal-wms-add-selected">' + ICON.plus + ' Agregar seleccionadas</button>' +
      '</div>'
    );
  }
  async function addWmsCatalogSelected() {
    if (typeof isAdminRole !== 'function' || !isAdminRole()) { toast('Solo un administrador puede agregar capas WMS'); return; }
    const keys = Array.from(document.querySelectorAll('[data-geo-wms-key]:checked')).map((el) => el.dataset.geoWmsKey);
    if (!keys.length) { toast('Selecciona al menos una capa WMS'); return; }
    const { cache, loc } = getLocal();
    const added = [];
    keys.forEach((key) => {
      const entry = WMS_CATALOG.find((e) => e.key === key);
      if (!entry || wmsEntryExists(entry)) return;
      const layer = layerFromWmsEntry(entry);
      layer._pending = !canCloud();
      loc.capas.push(layer);
      added.push(layer);
    });
    if (!added.length) { toast('Las capas seleccionadas ya están agregadas'); return; }
    saveLocal(loc, cache);
    closeSheet();
    st.layers = currentLayers();
    renderAll();
    updateStatusDom();
    toast(added.length + ' capa' + (added.length === 1 ? '' : 's') + ' WMS agregada' + (added.length === 1 ? '' : 's') + ' · visibles');
    if (canCloud()) {
      let failed = 0;
      for (const l of added) {
        try {
          const res = await cloudRpc('rodal_geo_capas_guardar', cloudArgs({ p_capa: cleanLayerForRpc(l) }));
          if (res && res.ok && res.capa && res.capa.id) l.id = String(res.capa.id);
          l._pending = false;
        } catch (e) { l._pending = true; failed++; }
      }
      const { cache: c2, loc: loc2 } = getLocal();
      added.forEach((l) => {
        const i = loc2.capas.findIndex((x) => String(x.id) === String(l.id) || (x.proveedor === 'wms' && x.origen && x.origen.layers === l.origen.layers && x.origen.url === l.origen.url));
        if (i >= 0) loc2.capas[i] = l; else loc2.capas.push(l);
      });
      saveLocal(loc2, c2);
      st.layers = currentLayers();
      renderAll();
      if (failed) toast('Algunas capas WMS quedaron locales; no se pudieron publicar en Supabase');
      syncData(false).catch(() => {});
    }
  }

  /* ------------------------------ formulario capa --------------------------- */
  function openLayerForm(layer) {
    if (typeof isAdminRole !== 'function' || !isAdminRole()) { toast('Solo un administrador puede configurar capas del geoportal'); return; }
    const isEdit = !!layer;
    const l = layer ? normalizeLayer(layer) : { id: newUuid(), nombre: '', descripcion: '', proveedor: 'postgis', origen: {}, estilo: { color: '#2f7d4f', fillOpacity: 0.18, weight: 2.4 }, orden: 100, activa: true, descargable: true, sistema: false };
    const isSystem = l.sistema && l.proveedor === 'local';
    const o = l.origen || {};
    const stl = normalizeStyle(l.estilo);
    const anCfg = (o && o.analisis && typeof o.analisis === 'object') ? o.analisis : {};
    const anChecked = typeof anCfg.activo === 'boolean' ? anCfg.activo === true : (l.proveedor === 'ellipsis' || !isEdit);
    const anField = String(anCfg.campo || '');
    const providerField = isSystem
      ? '<input type="hidden" name="geo_proveedor" value="local"><div class="geo-provider-note"><b>Capa del sistema · Local</b><span>Se llena con la importación de KML, SHP o GeoJSON como <b>Predios importados</b>.</span></div>'
      : '<label class="field"><span>Proveedor de la capa</span><select name="geo_proveedor" id="geoportal-capa-proveedor">' +
          '<option value="postgis"' + (l.proveedor === 'postgis' ? ' selected' : '') + '>PostGIS / Supabase · editable en QGIS</option>' +
          '<option value="ellipsis"' + (l.proveedor === 'ellipsis' ? ' selected' : '') + '>Ellipsis Drive · vectorial (polígonos)</option>' +
          '<option value="wms"' + (l.proveedor === 'wms' ? ' selected' : '') + '>WMS · servicio OGC (INEGI, SEMARNAT, CONAFOR…)</option>' +
        '</select></label>' +
        '<div class="geo-provider-note" data-geo-fields="postgis"' + (l.proveedor === 'postgis' ? '' : ' hidden') + '><b>PostGIS en Supabase</b><span>Los polígonos se editan directo en la tabla <code>rodal_geo_poligonos</code> con QGIS (o se llenan al importar <b>Predios importados</b>). La app lee la capa y se actualiza en segundos.</span></div>' +
        '<div class="geo-provider-box" data-geo-fields="ellipsis"' + (l.proveedor === 'ellipsis' ? '' : ' hidden') + '>' +
          '<label class="field"><span>Layer ID (pathId) de Ellipsis Drive</span><input name="geo_ellipsis_path" value="' + esc(o.pathId || '') + '" placeholder="ej. 16bb1dc3-0e0c-49a8-80fb-7a77740abe1e"></label>' +
          '<label class="field"><span>Timestamp ID (opcional)</span><input name="geo_ellipsis_ts" value="' + esc(o.timestampId || '') + '" placeholder="se detecta desde la capa si se deja vacío"></label>' +
          '<label class="field"><span>Token de acceso Ellipsis Drive (opcional)</span><input name="geo_ellipsis_token" type="password" autocomplete="off" value="' + esc(o.token || '') + '" placeholder="Bearer token para capas privadas o con enlace"></label>' +
          '<label class="field"><span>URL GeoJSON directa (opcional)</span><input name="geo_ellipsis_url" value="' + esc(o.url || '') + '" placeholder="https://… (reemplaza la consulta por API si la tienes)"></label>' +
          '<p class="micro-help" style="text-align:left;margin:4px 0 0">Ellipsis Drive es un servicio de archivos geográficos (vector/raster) tipo Google Drive. Se consulta por API v3 con <code>pathId</code>, <code>timestampId</code> y token; la app pide polígonos GeoJSON y los guarda en caché para uso sin conexión. Solo se muestran capas de polígonos en esta versión.</p>' +
        '</div>' +
        '<div class="geo-provider-box" data-geo-fields="wms"' + (l.proveedor === 'wms' ? '' : ' hidden') + '>' +
          '<label class="field"><span>URL del servicio WMS</span><input name="geo_wms_url" value="' + esc(o.url || '') + '" placeholder="https://app.semarnat.gob.mx/geoserver/ows"></label>' +
          '<label class="field"><span>Capas (layer / layers)</span><input name="geo_wms_layers" value="' + esc(o.layers || '') + '" placeholder="c783 o DGPEE_Forestal:Zonificación forestal producción"></label>' +
          '<div class="geo-form-grid">' +
            '<label class="field"><span>Versión WMS</span><select name="geo_wms_version"><option value="1.1.1"' + (o.version !== '1.3.0' ? ' selected' : '') + '>1.1.1</option><option value="1.3.0"' + (o.version === '1.3.0' ? ' selected' : '') + '>1.3.0</option></select></label>' +
            '<label class="field"><span>Fuente</span><input name="geo_wms_fuente" value="' + esc(o.fuente || '') + '" placeholder="INEGI, SEMARNAT, CONAFOR"></label>' +
            '<label class="field"><span>Estilos (opcional)</span><input name="geo_wms_styles" value="' + esc(o.styles || '') + '" placeholder="default"></label>' +
          '</div>' +
          '<label class="field"><span>Atribución (opcional)</span><input name="geo_wms_attribution" value="' + esc(o.attribution || '') + '" placeholder="Fuente de la cartografía"></label>' +
          '<p class="micro-help" style="text-align:left;margin:4px 0 0">Las capas WMS se visualizan en línea (requieren conexión) y se solicitan en EPSG:4326 al servidor; no se guardan como GeoJSON ni se pueden descargar. Para capas prediseñadas usa <b>Catálogo WMS</b> en el panel de capas.</p>' +
        '</div>';
    openSheet(
      sheetHead(isEdit ? 'Configurar capa' : 'Nueva capa del geoportal', 'Capas de polígonos · solo administrador') +
      '<form class="geo-layer-form" data-form="geoportal-capa" data-id="' + esc(l.id) + '" data-sistema="' + (isSystem ? '1' : '0') + '" autocomplete="off">' +
        '<label class="field"><span>Nombre de la capa</span><input name="geo_nombre" required maxlength="90" value="' + esc(l.nombre) + '" placeholder="Ej. Predios importados"></label>' +
        '<label class="field"><span>Descripción</span><textarea name="geo_desc" rows="2" maxlength="240">' + esc(l.descripcion) + '</textarea></label>' +
        providerField +
        '<div class="geo-analysis-box" id="geo-analysis-box"' + ((l.proveedor === 'ellipsis' || l.proveedor === 'postgis') ? '' : ' hidden') + '>' +
          '<label class="geo-check"><input name="geo_analisis" type="checkbox"' + (anChecked ? ' checked' : '') + '><span>Usar esta capa para el <b>resumen de uso del suelo y vegetación por predio</b></span></label>' +
          '<label class="field"><span>Atributo de uso/vegetación (opcional)</span><input name="geo_analisis_campo" value="' + esc(anField) + '" placeholder="ej. USV, DESCRIP o USV; DESCRIP"></label>' +
          '<p class="micro-help" style="text-align:left;margin:4px 0 0">Al activarlo, la app recorta esta capa con el polígono de cada predio y muestra la superficie por categoría en la ficha del predio. Si dejas el atributo vacío se detecta automáticamente (funciona con capas vectoriales de Ellipsis Drive o PostGIS).</p>' +
        '</div>' +
        '<div class="geo-form-grid">' +
          '<label class="field"><span>Color</span><input name="geo_color" type="color" value="' + esc(stl.color) + '"></label>' +
          '<label class="field"><span>Relleno</span><input name="geo_fill" type="number" min="0.05" max="0.75" step="0.01" value="' + esc(stl.fillOpacity) + '"></label>' +
          '<label class="field"><span>Orden</span><input name="geo_orden" type="number" min="0" max="9999" step="1" value="' + esc(l.orden) + '"></label>' +
        '</div>' +
        '<div class="geo-form-checks">' +
          '<label class="geo-check"><input name="geo_activa" type="checkbox"' + (l.activa ? ' checked' : '') + '><span>Activa (visible para los usuarios)</span></label>' +
          '<label class="geo-check"><input name="geo_descargable" type="checkbox"' + (l.descargable ? ' checked' : '') + '><span>Permitir descargar GeoJSON</span></label>' +
        '</div>' +
        '<p class="micro-help" style="text-align:left;margin:6px 0 0">' + (isSystem ? 'La capa <b>Predios importados</b> es del sistema: no se elimina y su proveedor es local.' : l.proveedor === 'wms' ? 'Las capas WMS son de solo visualización en línea; no se descargan como GeoJSON.' : 'Los polígonos se editan en PostGIS con QGIS o directamente en Ellipsis Drive; la app solo consulta y descarga.') + '</p>' +
        '<div class="sheet-actions">' +
          '<button type="button" class="btn" data-action="close-sheet">Cancelar</button>' +
          '<button type="submit" class="btn primary">' + ICON.check + ' Guardar capa</button>' +
        '</div>' +
      '</form>'
    );
    syncLayerFormFields();
  }
  function syncLayerFormFields() {
    const form = document.querySelector('form[data-form="geoportal-capa"]');
    if (!form) return;
    const sel = form.querySelector('#geoportal-capa-proveedor');
    const prov = sel ? sel.value : 'local';
    form.querySelectorAll('[data-geo-fields]').forEach((el) => { el.hidden = el.dataset.geoFields !== prov; });
    const anBox = form.querySelector('#geo-analysis-box');
    if (anBox) anBox.hidden = !(prov === 'ellipsis' || prov === 'postgis');
    const dl = form.querySelector('input[name="geo_descargable"]');
    if (dl) {
      if (prov === 'wms') { dl.checked = false; dl.disabled = true; }
      else dl.disabled = false;
    }
  }
  function cleanLayerForRpc(layer) {
    const l = normalizeLayer(layer);
    return {
      id: l.id, nombre: l.nombre, descripcion: l.descripcion, proveedor: l.proveedor,
      origen: l.origen, estilo: l.estilo, orden: l.orden, activa: l.activa,
      descargable: l.descargable, sistema: l.sistema
    };
  }
  function readLayerForm(form) {
    const fd = new FormData(form);
    const existing = currentLayers().find((c) => c.id === form.dataset.id) || null;
    const isSys = form.dataset.sistema === '1' || (existing && existing.sistema);
    const id = String(form.dataset.id || '') || newUuid();
    const prov = isSys ? 'local' : String(fd.get('geo_proveedor') || 'postgis');
    const nombre = String(fd.get('geo_nombre') || '').trim();
    if (!nombre) { toast('Escribe el nombre de la capa'); return null; }
    const origen = prov === 'local' ? { local: 'predios-importados' } : prov === 'ellipsis' ? {} : {};
    if (prov === 'wms') {
      const url = cleanWmsUrl(fd.get('geo_wms_url'));
      const layers = String(fd.get('geo_wms_layers') || '').trim();
      if (!/^https?:\/\//i.test(url)) { toast('Escribe la URL http(s) del servicio WMS'); return null; }
      if (!layers) { toast('Escribe la capa o capas WMS (por ejemplo c783)'); return null; }
      origen.url = url;
      origen.layers = layers;
      origen.version = String(fd.get('geo_wms_version') || '1.1.1') === '1.3.0' ? '1.3.0' : '1.1.1';
      origen.format = 'image/png';
      origen.styles = String(fd.get('geo_wms_styles') || '').trim();
      origen.transparent = true;
      origen.fuente = String(fd.get('geo_wms_fuente') || '').trim();
      origen.attribution = String(fd.get('geo_wms_attribution') || origen.fuente || '').trim();
    }
    if (prov === 'ellipsis') {
      const pathId = String(fd.get('geo_ellipsis_path') || '').trim();
      const ts = String(fd.get('geo_ellipsis_ts') || '').trim();
      const token = String(fd.get('geo_ellipsis_token') || '').trim();
      const url = String(fd.get('geo_ellipsis_url') || '').trim();
      if (!pathId && !url) { toast('Escribe el Layer ID (pathId) o una URL GeoJSON de Ellipsis Drive'); return null; }
      if (pathId) origen.pathId = pathId;
      if (ts) origen.timestampId = ts;
      if (token) origen.token = token;
      if (url) origen.url = url;
      origen.apiBase = ELLIPSIS_API;
    }
    if (prov === 'ellipsis' || prov === 'postgis') {
      origen.analisis = {
        activo: fd.get('geo_analisis') === 'on',
        campo: String(fd.get('geo_analisis_campo') || '').trim()
      };
    } else {
      delete origen.analisis;
    }
    const color = String(fd.get('geo_color') || '#2f7d4f');
    const fill = num(fd.get('geo_fill'));
    const orden = Math.max(0, Math.min(9999, Math.round(num(fd.get('geo_orden')) || 100)));
    return normalizeLayer({
      id, nombre, descripcion: String(fd.get('geo_desc') || '').trim(),
      proveedor: prov, origen,
      estilo: { color, fillOpacity: Number.isFinite(fill) ? fill : 0.18, weight: 2.4 },
      orden, activa: fd.get('geo_activa') === 'on', descargable: prov === 'wms' ? false : fd.get('geo_descargable') === 'on',
      sistema: !!isSys, _local: !!isSys, _pending: false,
      created_at: existing && existing.created_at || nowISO(),
      updated_at: nowISO()
    });
  }
  async function saveLayerForm(form) {
    if (typeof isAdminRole !== 'function' || !isAdminRole()) { toast('Solo un administrador puede configurar capas del geoportal'); return; }
    const layer = readLayerForm(form);
    if (!layer) return;
    const isNew = !currentLayers().some((c) => c.id === layer.id);
    const { cache, loc } = getLocal();
    const idx = loc.capas.findIndex((c) => String(c.id) === String(layer.id));
    const stored = Object.assign({}, layer);
    if (idx >= 0) loc.capas[idx] = stored; else loc.capas.push(stored);
    saveLocal(loc, cache);
    closeSheet();
    st.layers = currentLayers();
    if (layer.proveedor !== 'ellipsis' && layer.proveedor !== 'local') st.features.delete(layer.id);
    renderAll();
    updateStatusDom();
    const cloud = canCloud();
    if (!cloud) {
      stored._pending = true; saveLocal(loc, cache);
      toast(isNew ? 'Capa guardada localmente · inicia sesión en Supabase para publicarla' : 'Capa actualizada localmente');
      return;
    }
    try {
      const res = await cloudRpc('rodal_geo_capas_guardar', cloudArgs({ p_capa: cleanLayerForRpc(layer) }));
      const savedId = res && res.capa && res.capa.id ? String(res.capa.id) : layer.id;
      const l2 = currentLayers().find((c) => String(c.id) === String(layer.id)) || layer;
      l2.id = savedId; l2._pending = false; l2.updated_at = nowISO();
      const { cache: c2, loc: loc2 } = getLocal();
      const i2 = loc2.capas.findIndex((c) => String(c.id) === String(layer.id) || String(c.id) === String(savedId));
      if (i2 >= 0) loc2.capas[i2] = l2; else loc2.capas.push(l2);
      if (savedId !== layer.id) {
        loc2.features[savedId] = loc2.features[layer.id] || [];
        delete loc2.features[layer.id];
        loc2.defaultId = loc2.defaultId === layer.id ? savedId : loc2.defaultId;
      }
      saveLocal(loc2, c2);
      st.layers = currentLayers();
      renderAll();
      toast(isNew ? 'Capa creada en Supabase' : 'Capa actualizada en Supabase');
      if (layer.sistema && layer.proveedor === 'local') {
        const cur = currentLayers().find((c) => c.id === savedId || c.id === layer.id);
        if (cur) cur.id = savedId;
        pushDefaultLayerToCloud(true).catch(() => {});
      }
      syncData(true).catch(() => {});
    } catch (e) {
      stored._pending = true; saveLocal(loc, cache);
      toast('Capa guardada localmente; no se pudo publicar: ' + geoErrorText(e));
    }
  }

  async function deleteLayer(id) {
    if (typeof isAdminRole !== 'function' || !isAdminRole()) { toast('Solo un administrador puede configurar capas del geoportal'); return; }
    const layer = currentLayers().find((c) => c.id === id);
    if (!layer) return;
    if (layer.sistema) { toast('La capa Predios importados es del sistema y no se puede eliminar'); return; }
    const { cache, loc } = getLocal();
    loc.capas = loc.capas.filter((c) => String(c.id) !== String(id));
    delete loc.features[id]; delete loc.featuresUpdatedAt[id];
    saveLocal(loc, cache);
    st.features.delete(id);
    st.groups.delete(id);
    st.layers = currentLayers();
    if (typeof closeSheet === 'function') closeSheet();
    renderAll();
    if (canCloud()) {
      try {
        await cloudRpc('rodal_geo_capa_eliminar', cloudArgs({ p_id: id }));
        toast('Capa eliminada');
      } catch (e) {
        toast('Capa eliminada localmente; no se pudo eliminar en Supabase: ' + geoErrorText(e));
      }
    } else toast('Capa eliminada localmente');
    syncData(true).catch(() => {});
  }

  async function downloadLayer(id) {
    const layer = currentLayers().find((c) => c.id === id);
    if (!layer) return;
    if (layer.proveedor === 'wms') { toast('Las capas WMS son de visualización en línea y no tienen descarga GeoJSON'); return; }
    const admin = typeof isAdminRole === 'function' && isAdminRole();
    if (!layer.descargable && !admin) { toast('Esta capa no está habilitada para descarga'); return; }
    let fs = featureState(id);
    if (!fs.features || !fs.features.length) {
      await refreshLayerFeatures(layer, true, true);
      fs = featureState(id);
    }
    if (!fs.features || !fs.features.length) { toast('La capa no tiene polígonos para descargar'); return; }
    const fc = { type: 'FeatureCollection', name: layer.nombre, features: fs.features };
    const fname = (typeof slug === 'function' ? slug(layer.nombre) : layer.id) + '.geojson';
    download(fname, JSON.stringify(fc, null, 2), 'application/geo+json;charset=utf-8');
    toast('GeoJSON descargado · ' + fs.features.length + ' polígono(s)');
  }

  function ownsAction(action) {
    return typeof action === 'string' && action.indexOf('geoportal-') === 0;
  }
  async function onAction(action, el) {
    const id = el && el.dataset ? el.dataset.id : '';
    if (action === 'geoportal-panel-toggle') {
      ui.panelOpen = !ui.panelOpen;
      refreshPanel(true);
      updateMapDom();
      return;
    }
    if (action === 'geoportal-refresh') {
      toast('Actualizando capas…');
      await syncData(true);
      return;
    }
    if (action === 'geoportal-recenter') {
      fitVisible(false);
      return;
    }
    if (action === 'geoportal-base') {
      setBase(el.dataset.base || 'sat', false);
      return;
    }
    if (action === 'geoportal-layer-toggle') {
      const layer = currentLayers().find((c) => c.id === id);
      if (!layer || layer.activa === false) return;
      ui.hidden[id] = !ui.hidden[id];
      renderLayers(true);
      refreshPanel(true);
      return;
    }
    if (action === 'geoportal-layer-download') { await downloadLayer(id); return; }
    if (action === 'geoportal-import-loaded') {
      if (typeof isAdminRole !== 'function' || !isAdminRole()) { toast('Solo un administrador puede importar los predios cargados al geoportal'); return; }
      const res = importLoadedPredios({ push: true });
      if (res && res.ok) toast(res.predios + ' predio(s) y ' + res.rodales + ' rodal(es) en Predios importados · ' + res.features + ' polígonos');
      else if (res && res.error) toast('No se pudieron importar los predios');
      return;
    }
    if (action === 'geoportal-wms-catalog') { openWmsCatalog(); return; }
    if (action === 'geoportal-wms-add-selected') { await addWmsCatalogSelected(); return; }
    if (action === 'geoportal-layer-add') {
      if (typeof isAdminRole !== 'function' || !isAdminRole()) { toast('Solo un administrador puede configurar capas del geoportal'); return; }
      openLayerForm(null);
      return;
    }
    if (action === 'geoportal-layer-edit') {
      if (typeof isAdminRole !== 'function' || !isAdminRole()) { toast('Solo un administrador puede configurar capas del geoportal'); return; }
      const layer = currentLayers().find((c) => c.id === id);
      if (layer) openLayerForm(layer);
      return;
    }
    if (action === 'geoportal-layer-del') {
      if (typeof isAdminRole !== 'function' || !isAdminRole()) { toast('Solo un administrador puede configurar capas del geoportal'); return; }
      const layer = currentLayers().find((c) => c.id === id);
      if (!layer) return;
      if (layer.sistema) { toast('La capa Predios importados es del sistema y no se puede eliminar'); return; }
      confirmSheet({
        title: 'Eliminar capa',
        body: 'Se eliminará la capa <strong>' + esc(layer.nombre) + '</strong> y sus polígonos del geoportal. Si es PostGIS también se eliminarán en Supabase.',
        label: 'Eliminar capa', action: 'geoportal-layer-del-confirm', id: layer.id, danger: true
      });
      return;
    }
    if (action === 'geoportal-layer-del-confirm') { await deleteLayer(id); return; }
  }
  function onSubmit(form, data) {
    if (!form || form.dataset.form !== 'geoportal-capa') return false;
    saveLayerForm(form).catch((e) => toast('No se pudo guardar la capa: ' + geoErrorText(e)));
    return true;
  }

  // UI reactiva de proveedor y refresco al volver a la pestaña
  document.addEventListener('change', (e) => {
    const t = e.target;
    if (t && t.id === 'geoportal-capa-proveedor') syncLayerFormFields();
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && st.map && route && route.name === 'mapa' && ui && ui.mapTab === 'geoportal') {
      syncData(false).catch(() => {});
    }
  });

  window.GEOPORTAL = {
    html, mount, destroy, ownsAction, onAction, onSubmit,
    registerImport,
    refresh: (force) => syncData(force !== false),
    recompute: () => renderAll(),
    openLayerForm,
    layerCount: () => currentLayers().length,
    importLoadedPredios,
    openWmsCatalog,
    addWmsCatalogSelected,
    WMS_CATALOG,
    visibleLayers,
    currentLayers,
    featureState,
    readLayerForm,
    saveLayerForm,
    deleteLayer,
    fetchEllipsisFeatures,
    refreshLayer: refreshLayerById,
    normalizeCollection,
    extractEllipsisTimestamp,
    ui: () => ui,
    state: () => st,
    _internal: { getLocal, ensureDefaultLocal, refreshPanel, renderLayers, fitVisible, updateStatusDom, pushDefaultLayerToCloud }
  };
})();
