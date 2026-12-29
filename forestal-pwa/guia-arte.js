/* Ilustraciones y diagramas de apoyo para la Guía de campo (offline).
   Se cargan antes de app.js y se precachean en el service worker. */
(function () {
  const C = {
    ink: '#173528', green: '#1f4e3d', accent: '#2f7d4f', soft: '#eef5ef',
    gold: '#b08d3c', goldSoft: '#fbf3df', line: '#d5ddd5', white: '#ffffff',
    muted: '#5e6f64', danger: '#b3261e', dangerSoft: '#fbeceb', blue: '#2f5f8f',
    blueSoft: '#eaf1f8', bark: '#7a5a3a', leaf: '#3b8a5c', leafLight: '#a9d3b8',
    dry: '#a9743a', gray: '#9aa7a0'
  };
  const x = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const t = (px, py, str, size = 20, weight = 600, fill = C.ink, anchor = 'start', extra = '') =>
    `<text x="${px}" y="${py}" font-family="Segoe UI, Arial, sans-serif" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" ${extra}>${x(str)}</text>`;
  const rect = (px, py, w, h, fill = C.white, stroke = C.line, sw = 2, rx = 18) =>
    `<rect x="${px}" y="${py}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
  const circ = (cx, cy, r, fill = C.accent, stroke = 'none', sw = 0) =>
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
  const line = (x1, y1, x2, y2, stroke = C.muted, sw = 3, dash = '') =>
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
  const path = (d, stroke = C.ink, sw = 3, fill = 'none', extra = '') =>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
  const badge = (px, py, n, fill = C.green) =>
    circ(px, py, 18, fill) + t(px, py + 7, String(n), 20, 800, '#fff', 'middle');
  const arrow = (x1, y1, x2, y2, color = C.green, sw = 4) => {
    const a = Math.atan2(y2 - y1, x2 - x1), s = 11;
    const p1 = `${x2},${y2}`, p2 = `${x2 - s * Math.cos(a - 0.5)},${y2 - s * Math.sin(a - 0.5)}`, p3 = `${x2 - s * Math.cos(a + 0.5)},${y2 - s * Math.sin(a + 0.5)}`;
    return line(x1, y1, x2, y2, color, sw) + `<polygon points="${p1} ${p2} ${p3}" fill="${color}"/>`;
  };
  const svg = (w, h, body, label, bg = '#f5f8f4') =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${x(label)}" preserveAspectRatio="xMidYMid meet">` +
    `<rect width="${w}" height="${h}" fill="${bg}"/>${body}</svg>`;

  const u = (n) => { window.GUIA_ARTE = window.GUIA_ARTE || {}; window.GUIA_ARTE[n] = null; };

  /* ---------- ilustraciones reutilizables ---------- */
  const deer = (cx, cy, s = 1, fill = C.bark) => {
    const d = `<g transform="translate(${cx},${cy}) scale(${s})" fill="${fill}">` +
      `<ellipse cx="0" cy="4" rx="28" ry="14"/>` +
      `<path d="M18 -2 C28 -4 34 -10 34 -18 L27 -20 C26 -12 22 -8 16 -8Z"/>` +
      `<path d="M29 -18 l-4 -14 m4 14 l6 -13 m-8 4 l-7 -8 m11 6 l7 -8" fill="none" stroke="${fill}" stroke-width="4" stroke-linecap="round"/>` +
      `<path d="M-18 12 l-5 26 m10 -24 l4 24 m12 -24 l2 25 m8 -27 l-2 25" fill="none" stroke="${fill}" stroke-width="5" stroke-linecap="round"/>` +
      `<path d="M-26 0 q-12 -6 -15 3" fill="none" stroke="${fill}" stroke-width="4" stroke-linecap="round"/>` +
      `</g>`;
    return d;
  };
  const bird = (cx, cy, s = 1, fill = C.green) => {
    return `<g transform="translate(${cx},${cy}) scale(${s})">` +
      `<ellipse cx="0" cy="4" rx="24" ry="13" fill="${fill}"/>` +
      `<circle cx="22" cy="-8" r="10" fill="${fill}"/>` +
      `<polygon points="31,-8 44,-5 31,-1" fill="${C.gold}"/>` +
      `<path d="M-8 0 q-22 -22 -36 -8 q16 3 26 18" fill="${fill}" opacity=".8"/>` +
      `<path d="M-4 16 l-3 12 m12 -12 l2 12" stroke="${C.gold}" stroke-width="3" stroke-linecap="round"/>` +
      `</g>`;
  };
  const footprint = (cx, cy, s = 1, fill = C.gold) => {
    const pad = (dx, dy, r, rot) => `<ellipse cx="${dx}" cy="${dy}" rx="${r}" ry="${r * 1.35}" transform="rotate(${rot} ${dx} ${dy})" fill="${fill}"/>`;
    return `<g transform="translate(${cx},${cy}) scale(${s})">` +
      `<ellipse cx="0" cy="13" rx="24" ry="19" fill="${fill}"/>` +
      pad(-24, -18, 8, -22) + pad(-9, -30, 8, -8) + pad(8, -31, 8, 6) + pad(24, -19, 8, 22) +
      `</g>`;
  };
  const tree = (cx, by, h = 1, leaf = C.leaf, bark = C.bark, mode = 'full') => {
    const th = 42 * h, tw = 10 * h;
    let out = `<rect x="${cx - tw / 2}" y="${by - th}" width="${tw}" height="${th}" rx="3" fill="${bark}"/>`;
    const blobs = [
      [-22, -th - 14, 20], [20, -th - 16, 22], [0, -th - 38, 24], [0, -th - 62, 17]
    ];
    if (mode === 'full') {
      blobs.forEach(([dx, dy, r]) => { out += circ(cx + dx * h, by + dy * h, r * h, leaf); });
    } else if (mode === 'half') {
      [[-16, -th - 18, 18], [8, -th - 30, 18], [-2, -th - 52, 13]].forEach(([dx, dy, r]) => { out += circ(cx + dx * h, by + dy * h, r * h, leaf); });
      out += line(cx, by - th, cx + 22 * h, by - th - 42 * h, bark, 4) + line(cx, by - th - 10 * h, cx - 20 * h, by - th - 28 * h, bark, 4);
    } else if (mode === 'sparse') {
      out += line(cx, by - th, cx + 24 * h, by - th - 38 * h, bark, 4) +
        line(cx, by - th, cx - 22 * h, by - th - 32 * h, bark, 4) +
        line(cx, by - th - 14 * h, cx + 8 * h, by - th - 52 * h, bark, 3);
      [[-20, -th - 34, 9], [18, -th - 42, 8], [2, -th - 58, 7]].forEach(([dx, dy, r]) => { out += circ(cx + dx * h, by + dy * h, r * h, C.dry); });
    } else {
      out += line(cx, by - th, cx + 24 * h, by - th - 36 * h, C.gray, 3) +
        line(cx, by - th, cx - 24 * h, by - th - 30 * h, C.gray, 3) +
        line(cx, by - th - 10 * h, cx + 4 * h, by - th - 55 * h, C.gray, 3);
    }
    return out;
  };
  const camera = (cx, cy, s = 1, color = C.green) => `<g transform="translate(${cx},${cy}) scale(${s})" fill="none" stroke="${color}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><rect x="-28" y="-18" width="56" height="40" rx="8"/><path d="M-16 -18 l5 -10 h22 l5 10"/><circle cx="0" cy="2" r="10"/></g>`;
  const pin = (cx, cy, s = 1, color = C.danger) => `<g transform="translate(${cx},${cy}) scale(${s})"><path d="M0 28 C-4 12 -24 2 -24 -16 A24 24 0 1 1 24 -16 C24 2 4 12 0 28Z" fill="${color}"/><circle cx="0" cy="-16" r="8" fill="#fff"/></g>`;

  /* ============================================================
     GUÍA GENERAL · flujo de trabajo
     ============================================================ */
  window.GUIA_ARTE = {
    flujo: (function () {
      const w = 900, h = 220;
      const items = [
        ['1', 'Predio', 'Datos y oficio', 'doc'],
        ['2', 'Rodal', 'Polígono y cupo', 'map'],
        ['3', 'Marqueo', 'Árbol o libreta', 'tree'],
        ['4', 'Resumen', 'Control y avance', 'chart'],
        ['5', 'Informe', 'MRV y respaldo', 'report']
      ];
      let b = '';
      items.forEach((it, i) => {
        const px = 20 + i * 178;
        b += rect(px, 34, 152, 152, C.white, C.line, 2, 18);
        b += badge(px + 28, 62, it[0]);
        const ic = px + 76, iy = 118;
        if (it[3] === 'doc') b += rect(ic - 20, iy - 26, 40, 50, C.soft, C.accent, 3, 6) + line(ic - 10, iy - 12, ic + 10, iy - 12, C.accent, 3) + line(ic - 10, iy, ic + 10, iy, C.accent, 3) + line(ic - 10, iy + 12, ic + 4, iy + 12, C.accent, 3);
        if (it[3] === 'map') b += `<polygon points="${ic - 24},${iy - 18} ${ic + 18},${iy - 26} ${ic + 26},${iy + 16} ${ic - 18},${iy + 24}" fill="${C.goldSoft}" stroke="${C.gold}" stroke-width="3"/>` + line(ic - 8, iy - 22, ic - 4, iy + 21, C.gold, 2, '5 4') + line(ic + 8, iy - 24, ic + 12, iy + 19, C.gold, 2, '5 4');
        if (it[3] === 'tree') b += tree(ic, iy + 24, 0.78);
        if (it[3] === 'chart') {
          b += line(ic - 24, iy + 22, ic + 26, iy + 22, C.muted, 3);
          b += rect(ic - 20, iy + 2, 10, 20, C.accent, C.accent, 0, 3) + rect(ic - 5, iy - 12, 10, 34, C.gold, C.gold, 0, 3) + rect(ic + 10, iy - 24, 10, 46, C.accent, C.accent, 0, 3);
        }
        if (it[3] === 'report') b += rect(ic - 22, iy - 28, 44, 56, C.soft, C.green, 3, 6) + line(ic - 12, iy - 14, ic + 12, iy - 14, C.green, 3) + line(ic - 12, iy - 2, ic + 12, iy - 2, C.green, 3) + line(ic - 12, iy + 10, ic + 6, iy + 10, C.gold, 3);
        b += t(px + 76, 164, it[1], 21, 750, C.ink, 'middle') + t(px + 76, 184, it[2], 14, 500, C.muted, 'middle');
        if (i < items.length - 1) b += arrow(px + 154, 110, px + 174, 110, C.gold, 4);
      });
      return svg(w, h, b, 'Flujo de trabajo: predio, rodal, marqueo, resumen e informe');
    })(),

    /* ============================================================
       FAUNA · avistamiento vs indicio
       ============================================================ */
    faunaTipos: (function () {
      const w = 760, h = 300;
      let b = '';
      b += rect(20, 20, 342, 260, C.white, C.accent, 3, 22);
      b += rect(40, 40, 146, 42, C.accent, C.accent, 0, 12) + t(113, 68, 'Avistamiento', 20, 750, '#fff', 'middle');
      b += bird(126, 152, 1.1, C.green) + deer(258, 158, 0.82, C.bark);
      b += t(46, 218, 'Viste al animal vivo', 21, 750, C.ink);
      b += t(46, 246, 'Anota cantidad, sexo y edad si se distingue', 15, 500, C.muted);

      b += rect(398, 20, 342, 260, C.white, C.gold, 3, 22);
      b += rect(418, 40, 118, 42, C.gold, C.gold, 0, 12) + t(477, 68, 'Indicio', 20, 750, '#fff', 'middle');
      b += footprint(486, 166, 1.15, C.gold);
      b += `<g transform="translate(598,166)">` +
        `<ellipse cx="-18" cy="6" rx="15" ry="10" fill="${C.bark}"/><ellipse cx="12" cy="-6" rx="18" ry="11" fill="${C.bark}"/><ellipse cx="34" cy="14" rx="12" ry="8" fill="${C.bark}"/>` +
        `<path d="M88 -22 q20 -18 42 -6 q-14 4 -22 18 q-14 -12 -20 -12Z" fill="${C.blue}" stroke="${C.blue}" stroke-width="2"/>` +
        `</g>`;
      b += t(424, 218, 'No viste al animal', 21, 750, C.ink);
      b += t(424, 246, 'Huella, rasgo, restos, piel o heces', 15, 500, C.muted);
      return svg(w, h, b, 'Comparación entre avistamiento e indicio de fauna');
    })(),

    /* ============================================================
       FAUNA · tipos de indicio
       ============================================================ */
    faunaIndicios: (function () {
      const w = 760, h = 492;
      const items = [
        ['Huella', 'Pisada en barro, arena o nieve', 'huella'],
        ['Rasgo y signo', 'Rasguños, madriguera, nido', 'rasgo'],
        ['Restos', 'Huesos, plumas, pelo, asta', 'restos'],
        ['Piel o exuvia', 'Muda de piel de reptil', 'piel'],
        ['Heces', 'Excremento fresco o seco', 'heces'],
        ['Otro', 'Descríbelo en la nota', 'otro']
      ];
      let b = '';
      items.forEach((it, i) => {
        const col = i % 2, row = Math.floor(i / 2);
        const px = 16 + col * 370, py = 16 + row * 158;
        b += rect(px, py, 354, 144, C.white, C.line, 2, 18);
        const ix = px + 68, iy = py + 72;
        b += circ(ix, iy, 42, C.goldSoft);
        if (it[2] === 'huella') b += footprint(ix, iy - 2, 0.7, C.gold);
        if (it[2] === 'rasgo') {
          b += line(ix - 18, iy + 38, ix - 14, iy - 40, C.bark, 12) +
            path(`M${ix - 12} ${iy - 22} l24 -8 M${ix - 11} ${iy - 2} l26 -8 M${ix - 10} ${iy + 18} l24 -8`, C.gold, 4);
        }
        if (it[2] === 'restos') {
          b += path(`M${ix - 30} ${iy + 18} C${ix - 34} ${iy - 8} ${ix - 4} ${iy - 22} ${ix + 12} ${iy - 34}`, C.bark, 9) +
            path(`M${ix + 10} ${iy - 32} l22 -6 M${ix + 8} ${iy + 18} q26 -22 34 -38`, C.bark, 6) +
            path(`M${ix - 28} ${iy + 36} q26 -12 44 -28`, C.blue, 4);
        }
        if (it[2] === 'piel') {
          b += path(`M${ix - 34} ${iy + 30} q8 -24 22 -30 q-4 -18 14 -24 q8 -4 18 2 q-16 10 -18 28 q-12 6 -16 24 q-2 12 -20 0Z`, C.dry, 4, C.goldSoft) +
            path(`M${ix - 20} ${iy + 10} l10 4 m-4 -16 l12 4 m4 -16 l10 4`, C.gold, 2);
        }
        if (it[2] === 'heces') {
          b += `<ellipse cx="${ix - 20}" cy="${iy + 16}" rx="17" ry="12" fill="${C.bark}"/><ellipse cx="${ix + 8}" cy="${iy + 22}" rx="18" ry="12" fill="${C.bark}"/><ellipse cx="${ix + 26}" cy="${iy + 2}" rx="14" ry="10" fill="${C.bark}"/><ellipse cx="${ix - 14}" cy="${iy - 12}" rx="13" ry="9" fill="${C.gold}"/>`;
        }
        if (it[2] === 'otro') {
          b += circ(ix, iy, 28, C.green) + t(ix, iy + 11, '?', 38, 800, '#fff', 'middle');
        }
        b += t(px + 124, py + 62, it[0], 23, 750, C.ink) + t(px + 124, py + 96, it[1], 15, 500, C.muted);
      });
      return svg(w, h, b, 'Tipos de indicio de fauna: huella, rasgo y signo, restos, piel o exuvia, heces, otro');
    })(),

    /* ============================================================
       FAUNA · formulario anotado
       ============================================================ */
    faunaForm: (function () {
      const w = 820, h = 470;
      let b = '';
      const px = 290, py = 18, pw = 240, ph = 434;
      b += rect(px, py, pw, ph, C.white, C.green, 4, 28);
      b += rect(px + 14, py + 14, pw - 28, 48, C.soft, C.soft, 0, 12);
      b += t(px + pw / 2, py + 45, 'Nuevo registro de fauna', 17, 750, C.green, 'middle');
      const rows = [
        ['Predio y rodal', 80, C.goldSoft, C.gold],
        ['Grupo · Tipo', 140, C.soft, C.accent],
        ['Especie', 196, C.soft, C.accent],
        ['Cantidad · Sexo · Edad', 252, C.soft, C.accent],
        ['Fecha · Hora', 308, C.soft, C.accent],
        ['Nota', 356, C.soft, C.accent]
      ];
      rows.forEach(([lab, dy, fill, stroke]) => {
        b += rect(px + 16, py + dy, pw - 32, 42, fill, stroke, 2, 10);
        b += t(px + 28, py + dy + 27, lab, 14, 650, C.ink);
      });
      b += rect(px + 16, py + 398, 100, 0, C.soft, C.soft, 0, 0);
      b += t(px + 16, py + 412, 'GPS y foto → Guardar', 13, 650, C.muted);

      const callout = (cx, cy, n, title, sub, side) => {
        let s = badge(cx, cy, n);
        s += t(cx + (side === 'left' ? 26 : -26), cy - 2, title, 20, 750, C.ink, side === 'left' ? 'start' : 'end');
        s += t(cx + (side === 'left' ? 26 : -26), cy + 22, sub, 14, 500, C.muted, side === 'left' ? 'start' : 'end');
        return s;
      };
      b += callout(25, 94, 1, 'Elige predio y rodal', 'El rodal es la unidad', 'left');
      b += line(235, 96, px + 8, 116, C.gold, 3, '5 5');
      b += callout(25, 178, 2, 'Grupo y tipo', 'Ave, mamífero o reptil', 'left');
      b += line(248, 180, px + 8, 186, C.gold, 3, '5 5');
      b += callout(25, 262, 3, 'Especie y datos', 'Cantidad, sexo, edad, fecha', 'left');
      b += line(265, 264, px + 8, 240, C.gold, 3, '5 5');

      b += callout(w - 25, 94, 4, 'GPS opcional', 'Ambas coordenadas o ninguna', 'right');
      b += line(w - 252, 96, px + pw - 8, 96, C.gold, 3, '5 5');
      b += pin(px + pw + 16, 128, 0.62, C.danger);
      b += callout(w - 25, 206, 5, 'Foto de evidencia', 'Captura, revisa y guarda', 'right');
      b += line(w - 262, 208, px + pw - 8, 302, C.gold, 3, '5 5');
      b += camera(px + pw + 24, 252, 0.55, C.green);
      b += callout(w - 25, 322, 6, 'Guarda y revisa', 'Miniatura, edición y CSV', 'right');
      b += line(w - 255, 324, px + pw - 8, 372, C.gold, 3, '5 5');
      return svg(w, h, b, 'Formulario de fauna anotado con los pasos de llenado');
    })(),

    /* ============================================================
       FAUNA · fotografía correcta
       ============================================================ */
    faunaFoto: (function () {
      const w = 760, h = 300;
      let b = '';
      b += rect(20, 20, 344, 260, C.white, C.accent, 3, 22);
      b += rect(40, 40, 138, 38, C.accent, C.accent, 0, 11) + t(109, 66, 'Correcto', 19, 750, '#fff', 'middle');
      b += footprint(166, 178, 1.25, C.gold);
      b += `<g transform="translate(272,96)"><rect x="0" y="0" width="56" height="136" rx="8" fill="${C.goldSoft}" stroke="${C.gold}" stroke-width="2"/>` +
        Array.from({ length: 8 }, (_, i) => line(8 + (i % 2) * 12, 10 + i * 14, 28 + (i % 2) * 12, 10 + i * 14, C.gold, 2)).join('') + `</g>`;
      b += t(42, 248, 'Motivo completo, nítido y con escala', 17, 700, C.ink);

      b += rect(396, 20, 344, 260, C.white, C.gold, 3, 22);
      b += rect(416, 40, 108, 38, C.gold, C.gold, 0, 11) + t(470, 66, 'Evitar', 19, 750, '#fff', 'middle');
      b += `<g transform="translate(570,176)" opacity=".55">` +
        `<ellipse cx="0" cy="10" rx="48" ry="34" fill="${C.gray}"/>` +
        `<ellipse cx="-34" cy="-24" rx="20" ry="16" fill="${C.gray}"/><ellipse cx="20" cy="-34" rx="22" ry="15" fill="${C.gray}"/><ellipse cx="44" cy="20" rx="18" ry="12" fill="${C.gray}"/>` +
        `</g>` + line(510, 100, 660, 252, C.danger, 3, '8 8') + line(660, 100, 510, 252, C.danger, 3, '8 8');
      b += t(420, 248, 'Borroso, cortado o sin referencia', 17, 700, C.ink);
      return svg(w, h, b, 'Fotografía de evidencia: correcto con motivo completo y escala, evitar borroso o sin escala');
    })(),

    /* ============================================================
       SANIDAD · metodologías CONAFOR
       ============================================================ */
    sanidadMetodos: (function () {
      const w = 820, h = 430;
      const cards = [
        ['Muestreo dirigido', 'Buscas árboles con síntomas', 16, 16],
        ['Muestreo sistemático', 'Red o transecto predefinido', 416, 16],
        ['Transecto lineal', 'Línea y puntos fijos', 16, 220],
        ['Parcelas circulares', 'Radio conocido en metros', 416, 220]
      ];
      let b = '';
      cards.forEach((c, i) => {
        const [title, sub, px, py] = c;
        b += rect(px, py, 388, 190, C.white, C.line, 2, 20);
        b += t(px + 16, py + 32, title, 22, 750, C.ink);
        b += t(px + 16, py + 58, sub, 16, 500, C.muted);
        if (i === 0) {
          b += tree(px + 84, py + 158, 0.72, C.leaf) + tree(px + 166, py + 158, 0.86, C.gold) + tree(px + 254, py + 158, 0.72, C.leaf);
          b += circ(px + 166, py + 112, 48, 'none', C.gold, 3);
          b += line(px + 132, py + 76, px + 200, py + 148, C.gold, 5) + line(px + 200, py + 76, px + 132, py + 148, C.gold, 5);
        }
        if (i === 1) {
          b += line(px + 40, py + 96, px + 350, py + 96, C.gold, 3, '7 5') + line(px + 40, py + 132, px + 350, py + 132, C.gold, 3, '7 5') + line(px + 40, py + 168, px + 350, py + 168, C.gold, 3, '7 5');
          for (let k = 0; k < 5; k++) for (let r = 0; r < 3; r++) {
            const cx = px + 74 + k * 62, cy = py + 96 + r * 36;
            b += circ(cx, cy, 10, (k + r) % 4 === 0 ? C.gold : C.accent);
          }
        }
        if (i === 2) {
          b += line(px + 32, py + 164, px + 352, py + 92, C.gold, 4);
          for (let k = 0; k < 6; k++) {
            const cx = px + 56 + k * 52, cy = py + 153 - k * 12;
            b += circ(cx, cy, 13, C.soft, C.green, 3) + tree(cx, cy - 2, 0.28, C.leaf);
          }
        }
        if (i === 3) {
          const p1 = [px + 118, py + 136], p2 = [px + 278, py + 136];
          b += circ(p1[0], p1[1], 46, 'none', C.gold, 4) + circ(p2[0], p2[1], 46, 'none', C.gold, 4);
          b += tree(p1[0] - 12, p1[1] + 18, 0.38, C.leaf) + tree(p1[0] + 18, p1[1] + 10, 0.34, C.leaf) + tree(p2[0] + 2, p2[1] + 16, 0.4, C.gold);
          b += line(p1[0], p1[1], p1[0] + 32, p1[1] - 32, C.gold, 3) + t(p1[0] + 36, p1[1] - 34, 'r', 18, 750, C.gold);
        }
      });
      return svg(w, h, b, 'Metodologías CONAFOR: muestreo dirigido, sistemático, transecto lineal y parcelas circulares');
    })(),

    /* ============================================================
       SANIDAD · cálculo de incidencia
       ============================================================ */
    sanidadIncidencia: (function () {
      const w = 760, h = 370;
      let b = '';
      b += rect(20, 20, 396, 330, C.white, C.line, 2, 22);
      b += t(40, 54, 'Árboles evaluados', 22, 750, C.ink);
      const total = 50, affected = 12;
      for (let r = 0; r < 5; r++) {
        for (let k = 0; k < 10; k++) {
          const idx = r * 10 + k;
          const cx = 58 + k * 35, cy = 96 + r * 44;
          const hit = idx < affected;
          b += circ(cx, cy, 12, hit ? C.gold : C.leaf);
          if (hit) b += circ(cx, cy, 5, '#fff');
        }
      }
      b += circ(52, 322, 8, C.leaf) + t(68, 328, 'Sano (38)', 16, 600, C.muted);
      b += circ(188, 322, 8, C.gold) + t(204, 328, 'Afectado (12)', 16, 600, C.ink);

      b += rect(444, 20, 296, 330, C.white, C.gold, 3, 22);
      b += t(592, 66, 'Incidencia', 24, 800, C.green, 'middle');
      b += t(592, 116, 'afectados ÷ evaluados × 100', 19, 650, C.ink, 'middle');
      b += rect(470, 142, 244, 78, C.goldSoft, C.gold, 2, 16);
      b += t(592, 192, '12 ÷ 50 × 100', 25, 800, C.gold, 'middle');
      b += t(592, 268, '= 24 %', 42, 800, C.green, 'middle');
      b += t(592, 310, 'Incidencia del rodal', 17, 600, C.muted, 'middle');
      return svg(w, h, b, 'Cálculo de incidencia: 50 árboles evaluados, 12 afectados, 24 por ciento');
    })(),

    /* ============================================================
       SANIDAD · escala de severidad
       ============================================================ */
    sanidadSeveridad: (function () {
      const w = 820, h = 310;
      const cards = [
        ['Leve', 'Síntomas iniciales', C.leaf, 'full'],
        ['Moderada', 'Copa parcialmente afectada', C.gold, 'half'],
        ['Severa', 'Defoliación importante', C.dry, 'sparse'],
        ['Muy severa', 'Árbol seco o muerto', C.gray, 'dead']
      ];
      let b = '';
      cards.forEach((c, i) => {
        const px = 16 + i * 196, py = 16;
        b += rect(px, py, 184, 278, C.white, i === 0 ? C.accent : i === 3 ? C.danger : C.line, 3, 20);
        b += tree(px + 92, py + 190, 1.18, c[2], c[2] === C.gray ? C.gray : C.bark, c[3]);
        b += t(px + 92, py + 228, c[0], 22, 800, i === 3 ? C.danger : C.ink, 'middle');
        b += t(px + 92, py + 254, c[1], 13, 500, C.muted, 'middle');
      });
      return svg(w, h, b, 'Escala de severidad: leve, moderada, severa y muy severa');
    })(),

    /* ============================================================
       SANIDAD · signos y síntomas
       ============================================================ */
    sanidadSignos: (function () {
      const w = 820, h = 470;
      const items = [
        ['Defoliación', 'defoliacion'],
        ['Clorosis', 'clorosis'],
        ['Necrosis', 'necrosis'],
        ['Cancros', 'cancros'],
        ['Exudados', 'exudados'],
        ['Galerías', 'galerias'],
        ['Muerte apical', 'apical'],
        ['Muérdago', 'muerdago']
      ];
      let b = '';
      items.forEach((it, i) => {
        const col = i % 4, row = Math.floor(i / 4);
        const px = 14 + col * 200, py = 14 + row * 222;
        b += rect(px, py, 184, 206, C.white, C.line, 2, 18);
        const ix = px + 92, iy = py + 94;
        b += circ(ix, iy, 58, C.soft);
        if (it[1] === 'defoliacion') {
          b += line(ix - 34, iy + 20, ix + 30, iy - 26, C.bark, 5);
          [[-26, 18, 11], [-8, 4, 11], [12, -10, 10]].forEach(([dx, dy, r]) => { b += circ(ix + dx, iy + dy, r, C.leaf); });
          b += line(ix + 12, iy - 44, ix + 38, iy - 36, C.gold, 3) + line(ix + 32, iy + 6, ix + 48, iy + 22, C.gold, 3);
        }
        if (it[1] === 'clorosis') {
          b += path(`M${ix - 36} ${iy + 34} C${ix - 38} ${iy - 8} ${ix - 8} ${iy - 32} ${ix + 34} ${iy - 38} C${ix + 34} ${iy + 2} ${ix + 6} ${iy + 38} ${ix - 36} ${iy + 34}Z`, C.gold, 4, '#f2d36f');
          b += line(ix - 30, iy + 28, ix + 28, iy - 30, C.gold, 3);
        }
        if (it[1] === 'necrosis') {
          b += path(`M${ix - 34} ${iy + 32} C${ix - 38} ${iy - 6} ${ix - 8} ${iy - 34} ${ix + 34} ${iy - 38} C${ix + 34} ${iy + 2} ${ix + 6} ${iy + 34} ${ix - 34} ${iy + 32}Z`, C.bark, 4, C.goldSoft);
          b += `<ellipse cx="${ix + 6}" cy="${iy - 2}" rx="20" ry="16" fill="${C.bark}"/><circle cx="${ix - 12}" cy="${iy + 16}" r="8" fill="${C.bark}"/>`;
        }
        if (it[1] === 'cancros') {
          b += rect(ix - 13, iy - 52, 26, 108, C.bark, C.bark, 0, 8);
          b += `<ellipse cx="${ix + 4}" cy="${iy - 6}" rx="15" ry="22" fill="${C.ink}" opacity=".7"/><ellipse cx="${ix - 2}" cy="${iy + 24}" rx="10" ry="12" fill="${C.ink}" opacity=".5"/>`;
        }
        if (it[1] === 'exudados') {
          b += rect(ix - 13, iy - 52, 26, 108, C.bark, C.bark, 0, 8);
          b += path(`M${ix - 2} ${iy - 12} q14 14 4 30 q-10 10 -16 0 q-8 -14 12 -30Z`, '#fff', 3, C.goldSoft);
          b += circ(ix + 2, iy + 42, 9, C.goldSoft, C.gold, 3);
        }
        if (it[1] === 'galerias') {
          b += rect(ix - 48, iy - 34, 96, 74, C.bark, C.bark, 0, 10);
          b += path(`M${ix - 36} ${iy + 16} q18 -26 30 0 q12 22 34 -4 M${ix - 30} ${iy - 12} q24 -10 26 8 q2 16 28 4`, C.goldSoft, 5);
          b += circ(ix - 22, iy + 12, 5, C.ink) + circ(ix + 12, iy - 10, 5, C.ink) + circ(ix + 30, iy + 12, 4, C.ink);
        }
        if (it[1] === 'apical') {
          b += rect(ix - 7, iy + 6, 14, 52, C.bark, C.bark, 0, 4);
          b += line(ix, iy + 10, ix, iy - 48, C.gray, 4) + line(ix, iy - 12, ix - 24, iy - 30, C.gray, 4) + line(ix, iy - 26, ix + 22, iy - 42, C.gray, 4);
          b += path(`M${ix - 18} ${iy - 28} l12 8 l8 -12 l12 10 l8 -8`, C.danger, 4);
        }
        if (it[1] === 'muerdago') {
          b += line(ix - 42, iy + 28, ix + 36, iy - 28, C.bark, 8);
          [[-18, 8, 17], [10, -12, 19], [26, 6, 13], [-2, 22, 12]].forEach(([dx, dy, r]) => { b += circ(ix + dx, iy + dy, r, C.gold); });
          b += circ(ix + 10, iy - 12, 8, '#fff', C.gold, 2);
        }
        b += t(px + 92, py + 178, it[0], 20, 750, C.ink, 'middle');
      });
      return svg(w, h, b, 'Signos y síntomas de sanidad forestal: defoliación, clorosis, necrosis, cancros, exudados, galerías, muerte apical y muérdago');
    })(),

    /* ============================================================
       SANIDAD · fotografías de evidencia
       ============================================================ */
    sanidadFoto: (function () {
      const w = 760, h = 300;
      let b = '';
      const panels = [
        ['1. Plano general', 'Árbol o mancha afectada', 20],
        ['2. Acercamiento', 'Signo, daño o agente', 270],
        ['3. Referencia', 'Escala o tamaño', 520]
      ];
      panels.forEach((p, i) => {
        const px = p[2];
        b += rect(px, 20, 220, 250, C.white, C.line, 2, 20);
        b += t(px + 16, 50, p[0], 19, 750, C.ink);
        b += t(px + 16, 72, p[1], 13, 500, C.muted);
      });
      b += tree(112, 218, 1.05, C.gold, C.bark, 'half');
      b += circ(112, 168, 40, 'none', C.gold, 3, '') + line(112, 132, 112, 146, C.gold, 3);
      b += circleG();
      // panel 2: hoja/mancha
      b += path(`M322 204 C310 138 352 104 392 112 C404 158 388 204 356 220Z`, C.bark, 4, C.goldSoft);
      b += circ(356, 168, 12, C.bark) + circ(378, 152, 8, C.bark) + line(330, 204, 388, 168, C.bark, 3);
      b += circ(448, 124, 16, 'none', C.gold, 3) + line(460, 136, 476, 150, C.gold, 4);
      // panel 3: regla/mano
      b += rect(594, 108, 56, 130, C.goldSoft, C.gold, 2, 8);
      for (let i = 0; i < 8; i++) b += line(602 + (i % 2) * 12, 122 + i * 14, 626 + (i % 2) * 12, 122 + i * 14, C.gold, 2);
      b += path(`M690 154 q-24 -8 -38 10 q-8 22 8 34 q18 6 34 -8`, C.bark, 10);
      return svg(w, h, b, 'Fotografías de evidencia de sanidad forestal: plano general, acercamiento y referencia de escala');
      function circleG() { return ''; }
    })()
  };
})();
