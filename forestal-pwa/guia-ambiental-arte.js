/* Esquemas SVG de apoyo para la Guía ambiental (Restauración, Agua y Pastoreo).
   Se dibujan sin conexión y con recursos propios; se cargan antes de app.js. */
(function () {
  const C = {
    ink: '#173528', green: '#1f4e3d', accent: '#2f7d4f', soft: '#eef5ef',
    gold: '#b08d3c', goldSoft: '#fbf3df', line: '#d5ddd5', white: '#ffffff',
    muted: '#5e6f64', danger: '#b3261e', dangerSoft: '#fbeceb', blue: '#2f5f8f',
    blueSoft: '#eaf1f8', leaf: '#3b8a5c', leafLight: '#a9d3b8', dry: '#a9743a',
    gray: '#9aa7a0', soil: '#d8c3a5', soilDark: '#b89b74', water: '#3f8fc4',
    waterSoft: '#dbeef8', sky: '#eef5ef', rock: '#9aa7a0', rockDark: '#75837b',
    cow: '#6f4d2d', cowLight: '#8a623c'
  };
  const x = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const t = (px, py, str, size = 14, weight = 500, fill = C.ink, anchor = 'start') =>
    `<text x="${px}" y="${py}" font-family="Segoe UI, Arial, sans-serif" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}">${x(str)}</text>`;
  const rect = (px, py, w, h, fill = C.white, stroke = C.line, sw = 2, rx = 14) =>
    `<rect x="${px}" y="${py}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
  const circ = (cx, cy, r, fill = C.accent, stroke = 'none', sw = 0) =>
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
  const line = (x1, y1, x2, y2, stroke = C.muted, sw = 3, dash = '') =>
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
  const path = (d, stroke = C.ink, sw = 3, fill = 'none', extra = '') =>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
  const arrow = (x1, y1, x2, y2, color = C.green, sw = 4, dash = '') => {
    const a = Math.atan2(y2 - y1, x2 - x1), s = 10;
    const p1 = `${x2},${y2}`;
    const p2 = `${x2 - s * Math.cos(a - 0.45)},${y2 - s * Math.sin(a - 0.45)}`;
    const p3 = `${x2 - s * Math.cos(a + 0.45)},${y2 - s * Math.sin(a + 0.45)}`;
    return line(x1, y1, x2, y2, color, sw, dash) + `<polygon points="${p1} ${p2} ${p3}" fill="${color}"/>`;
  };
  const svg = (w, h, body, label, bg = '#f5f8f4') =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${x(label)}" preserveAspectRatio="xMidYMid meet">` +
    `<rect width="${w}" height="${h}" fill="${bg}"/>${body}</svg>`;
  const pine = (cx, baseY, s = 1, fill = C.leaf, trunk = C.bark || C.cow) =>
    `<g transform="translate(${cx},${baseY}) scale(${s})">` +
      `<rect x="-3" y="-28" width="6" height="28" rx="2" fill="${trunk}"/>` +
      `<path d="M0 -70 L22 -32 L10 -32 L26 -8 L-26 -8 L-10 -32 L-22 -32 Z" fill="${fill}"/>` +
    `</g>`;
  const bush = (cx, baseY, s = 1, fill = C.leafLight) =>
    `<g transform="translate(${cx},${baseY}) scale(${s})">` +
      `<ellipse cx="0" cy="-11" rx="16" ry="12" fill="${fill}"/>` +
      `<ellipse cx="-10" cy="-6" rx="10" ry="8" fill="${fill}" opacity=".9"/>` +
      `<ellipse cx="10" cy="-6" rx="10" ry="8" fill="${fill}" opacity=".9"/>` +
    `</g>`;
  const seedling = (cx, y, s = 1, fill = C.leaf) =>
    `<g transform="translate(${cx},${y}) scale(${s})">` +
      line(0, 0, 0, -18, C.accent, 3) +
      `<path d="M0 -12 C-12 -18 -15 -26 -13 -30 C-5 -28 -1 -20 0 -12Z" fill="${fill}"/>` +
      `<path d="M0 -16 C12 -22 16 -30 13 -34 C5 -32 1 -23 0 -16Z" fill="${fill}"/>` +
    `</g>`;
  const cow = (cx, cy, s = 1, fill = C.cow) =>
    `<g transform="translate(${cx},${cy}) scale(${s})">` +
      `<ellipse cx="0" cy="0" rx="26" ry="13" fill="${fill}"/>` +
      `<path d="M-20 8 L-22 24 M-8 10 L-8 25 M12 10 L12 25 M22 6 L24 22" stroke="${fill}" stroke-width="5" stroke-linecap="round"/>` +
      `<ellipse cx="25" cy="-10" rx="11" ry="8" fill="${fill}"/>` +
      `<path d="M30 -16 q8 -5 10 1 M22 -16 q-5 -6 -9 -1" fill="none" stroke="${fill}" stroke-width="3" stroke-linecap="round"/>` +
      `<path d="M-28 -3 q-10 -5 -11 3" fill="none" stroke="${fill}" stroke-width="4" stroke-linecap="round"/>` +
    `</g>`;
  const fence = (x1, y, x2, posts = 5, h = 26, color = C.cow) => {
    let s = line(x1, y - h + 9, x2, y - h + 9, color, 2.5) + line(x1, y - 8, x2, y - 8, color, 2.5);
    for (let i = 0; i < posts; i++) {
      const px = x1 + (x2 - x1) * (i / (posts - 1));
      s += line(px, y, px, y - h, color, 3.5);
    }
    return s;
  };
  const drop = (cx, cy, s = 1, fill = C.water) =>
    `<path transform="translate(${cx},${cy}) scale(${s})" d="M0 -18 C12 -2 14 6 8 12 C3 18 -6 18 -10 11 C-15 3 -10 -5 0 -18Z" fill="${fill}"/>`;
  const tag = (b, px, py, text, n, color = C.green, w = 26) => {
    b += circ(px, py, 14, color);
    b += t(px, py + 5, String(n), 14, 750, C.white, 'middle');
    b += t(px + 20, py + 5, text, 14, 650, C.ink);
  };
  const label = (b, px, py, text, size = 13, fill = C.ink, anchor = 'start', weight = 600) => {
    b += t(px, py, text, size, weight, fill, anchor);
  };
  const callout = (b, px, py, text, tx, ty, color = C.green, size = 13, anchor = 'start') =>
    line(px, py, tx, ty, color, 2.2, '4 4') +
    circ(px, py, 5, color) +
    t(tx + (anchor === 'end' ? -6 : 6), ty + 4, text, size, 650, C.ink, anchor);

  /* ============================================================
     1. RUTA DE RESTAURACIÓN (4 enfoques)
     ============================================================ */
  const restRuta = (function () {
    const w = 920, h = 390;
    let b = '';
    const cards = [
      ['1', 'Protege', 'Regeneración natural asistida', C.green, C.soft, 'Retira la causa: ganado, fuego, tala o pisoteo. Cerca, libera y monitorea.'],
      ['2', 'Rehabilita', 'Obras + especies nativas', C.gold, C.goldSoft, 'Suelo, agua y planta: zanjas, terrazas, bordos, barreras y enriquecimiento.'],
      ['3', 'Cárcavas', 'Aguas arriba → talud → presas', C.blue, C.blueSoft, 'Primero controla el escurrimiento; luego estabiliza taludes y coloca presas.'],
      ['4', 'Remedía', 'Sitios contaminados', C.danger, C.dangerSoft, 'Contén, delimita, estudia el daño y aplica la remediación con autoridad.']
    ];
    const cw = 210, gap = 16, x0 = 16, y0 = 34;
    cards.forEach((c, i) => {
      const cx = x0 + i * (cw + gap);
      b += rect(cx, y0, cw, 322, C.white, C.line, 2, 18);
      b += `<path d="M${cx + 18} ${y0} H${cx + cw - 18} Q${cx + cw} ${y0} ${cx + cw} ${y0 + 18} V${y0 + 50} H${cx} V${y0 + 18} Q${cx} ${y0} ${cx + 18} ${y0} Z" fill="${c[3]}"/>`;
      b += circ(cx + 28, y0 + 25, 14, '#ffffff');
      b += t(cx + 28, y0 + 30, c[0], 15, 800, c[3], 'middle');
      b += t(cx + 50, y0 + 31, c[1], 18, 800, '#ffffff');
      b += t(cx + 16, y0 + 78, c[2], 13, 750, c[3]);
      // mini escena
      const sy = y0 + 94, sh = 116;
      b += rect(cx + 14, sy, cw - 28, sh, c[4], c[4], 1, 12);
      const sx = cx + 14, sw = cw - 28;
      if (i === 0) {
        b += path(`M${sx + 8} ${sy + sh - 18} Q${sx + sw * .45} ${sy + 38} ${sx + sw - 8} ${sy + sh - 18} L${sx + sw - 8} ${sy + sh - 8} H${sx + 8} Z`, C.accent, 2, C.leafLight);
        b += pine(sx + 48, sy + 82, .62, C.leaf);
        b += pine(sx + 122, sy + 74, .75, C.leaf);
        b += seedling(sx + 85, sy + 92, .8);
        b += fence(sx + 20, sy + 100, sx + 160, 5, 22);
      } else if (i === 1) {
        b += path(`M${sx + 8} ${sy + sh - 12} L${sx + sw - 8} ${sy + 50} L${sx + sw - 8} ${sy + sh - 12} Z`, C.accent, 2, C.leafLight);
        for (let k = 0; k < 3; k++) {
          const yy = sy + 86 - k * 22, xx = sx + 28 + k * 26;
          b += path(`M${xx} ${yy} q20 -8 42 0`, C.gold, 4);
          b += seedling(xx + 18, yy - 2, .55);
        }
        b += pine(sx + 145, sy + 75, .58, C.leaf);
      } else if (i === 2) {
        b += path(`M${sx + 8} ${sy + 40} Q${sx + sw * .45} ${sy + 44} ${sx + sw * .55} ${sy + 78} Q${sx + sw * .62} ${sy + 98} ${sx + sw - 8} ${sy + 100} L${sx + sw - 8} ${sy + sh - 8} H${sx + 8} Z`, C.accent, 2, C.leafLight);
        b += path(`M${sx + 60} ${sy + 50} Q${sx + 92} ${sy + 80} ${sx + 120} ${sy + 100} L${sx + 150} ${sy + 100} Q${sx + 115} ${sy + 66} ${sx + 82} ${sy + 44} Z`, C.dry, 3, C.soilDark);
        for (let k = 0; k < 3; k++) {
          const px = sx + 86 + k * 20, py = sy + 71 + k * 10;
          b += rect(px, py, 5, 18, C.rock, C.rockDark, 1, 2);
        }
        b += seedling(sx + 35, sy + 85, .65);
      } else {
        b += path(`M${sx + 8} ${sy + sh - 24} Q${sx + sw * .5} ${sy + 52} ${sx + sw - 8} ${sy + sh - 24} L${sx + sw - 8} ${sy + sh - 8} H${sx + 8} Z`, C.danger, 2, C.dangerSoft);
        b += circ(sx + 76, sy + 84, 16, C.rock, C.rockDark, 2);
        b += circ(sx + 104, sy + 76, 10, C.rock, C.rockDark, 2);
        b += path(`M${sx + 112} ${sy + 48} l8 0 l-4 -12 Z`, C.danger, 2, C.danger);
        b += line(sx + 112, sy + 50, sx + 112, sy + 70, C.danger, 3);
        b += t(sx + 130, sy + 62, '!', 18, 800, C.danger, 'middle');
        b += seedling(sx + 48, sy + 98, .6);
      }
      const lines = c[5].match(/.{1,27}(\s|$)/g) || [c[5]];
      lines.forEach((ln, j) => {
        b += t(cx + 16, y0 + 238 + j * 19, ln.trim(), 12, 500, C.muted);
      });
      if (i < 3) b += arrow(cx + cw + 2, y0 + 152, cx + cw + gap - 2, y0 + 152, C.gold, 3);
    });
    b += rect(16, 366, 888, 18, C.deep || C.green, C.green, 0, 9);
    return svg(w, h, b, 'Ruta de restauración: proteger, rehabilitar, controlar cárcavas y remediar sitios contaminados');
  })();

  /* ============================================================
     2. DIAGNÓSTICO DE CAMPO: señales de erosión
     ============================================================ */
  const restDiagnostico = (function () {
    const w = 920, h = 360;
    let b = '';
    // cielo y ladera
    b += rect(12, 12, 896, 336, C.white, C.line, 2, 18);
    b += rect(13, 13, 894, 318, C.sky, C.sky, 0, 17);
    b += path('M12 300 Q240 160 470 210 Q650 250 780 200 L908 188 V330 H12 Z', C.accent, 2, C.soft);
    b += path('M12 328 Q240 218 470 248 Q650 282 780 244 L908 232 V348 H12 Z', C.soilDark, 2, C.soil);
    // bosque arriba
    b += pine(96, 208, .8, C.leaf);
    b += pine(142, 190, .9, C.leaf);
    b += pine(190, 196, .72, C.leaf);
    b += bush(236, 200, .7);
    // parche desnudo con costra
    b += path('M280 196 Q330 180 372 204 Q340 228 294 222 Z', C.dry, 2, C.dry);
    b += line(300, 202, 326, 200, C.white, 2, '4 3');
    b += line(312, 212, 344, 210, C.white, 2, '4 3');
    // pedestal y raíces
    b += path('M410 224 L418 184 L448 184 L456 228 Z', C.soilDark, 2, C.soil);
    b += pine(433, 184, .62, C.leaf);
    b += path('M418 190 q-12 10 -16 20 M448 192 q12 10 14 20 M428 194 q-5 12 -6 22', C.bark || C.cow, 2.5);
    // surcos
    for (let k = 0; k < 4; k++) b += path(`M500 ${206 + k * 11} q50 7 96 3`, C.dry, 2.5);
    // cárcava
    b += path('M590 224 Q628 248 650 284 Q672 314 730 316 L790 318 Q748 300 720 278 Q690 250 660 220 Z', C.soilDark, 2.5, C.soil);
    b += path('M606 236 Q646 262 672 294 Q700 318 754 320', C.accent, 2, 'none', 'stroke-dasharray="7 5"');
    b += pine(570, 232, .55, C.leaf);
    // arroyo con sedimento
    b += path('M768 314 Q820 286 900 294 V330 Q824 324 768 326 Z', C.water, 2, C.waterSoft);
    b += path('M800 306 q30 -6 60 0 q-20 16 -60 8 Z', C.dry, 0, C.dry);
    b += bush(844, 292, .55);
    // etiquetas
    b += callout(b, 330, 190, 'Suelo desnudo / costras', 282, 116, C.dry, 13);
    b += callout(b, 432, 196, 'Pedestal y raíces desnudas', 408, 84, C.cow, 13);
    b += callout(b, 650, 276, 'Surcos y cárcava activa', 588, 146, C.dry, 13);
    b += callout(b, 824, 302, 'Sedimento en el arroyo', 704, 188, C.blue, 13);
    b += callout(b, 134, 176, 'Cobertura y regeneración', 86, 52, C.green, 13);
    b += t(30, 344, 'Recorre de la parte alta a la baja y registra foto, coordenada y rumbo de la pendiente.', 13, 600, C.ink);
    return svg(w, h, b, 'Diagnóstico de campo: suelo desnudo, pedestales, surcos, cárcava, sedimento y cobertura');
  })();

  /* ============================================================
     3. OBRAS EN LADERA (4 prácticas)
     ============================================================ */
  const restLadera = (function () {
    const w = 920, h = 400;
    let b = '';
    const panels = [
      ['Zanja bordo', 'Pendiente <25%', C.green],
      ['Zanja trinchera', 'Pendiente <30%', C.gold],
      ['Terrazas individuales', 'Suelo ≥10 cm', C.blue],
      ['Barreras vivas', 'Pendiente 5–25%', C.accent]
    ];
    panels.forEach((p, i) => {
      const px = 14 + i * 226, pw = 214, py = 22, ph = 350;
      b += rect(px, py, pw, ph, C.white, C.line, 2, 18);
      b += rect(px, py, pw, 58, p[2], p[2], 0, 16);
      b += t(px + 14, py + 25, p[0], 16, 800, C.white);
      b += t(px + 14, py + 45, p[1], 12, 600, '#ffffff');
      const gx = px + 12, gy = py + 78, gw = pw - 24, gh = 190;
      b += rect(gx, gy, gw, gh, C.soft, C.soft, 1, 10);
      // pendiente base
      b += path(`M${gx + 6} ${gy + 132} L${gx + gw - 6} ${gy + 44} L${gx + gw - 6} ${gy + gh - 8} L${gx + 6} ${gy + gh - 8} Z`, C.accent, 2, C.leafLight);
      if (i === 0) {
        // zanja y bordo
        const sx = gx + 78, sy = gy + 97;
        b += path(`M${sx - 28} ${sy + 34} L${sx - 28} ${sy} L${sx - 10} ${sy} L${sx - 10} ${sy + 30} L${sx + 22} ${sy + 30} L${sx + 22} ${sy} L${sx + 38} ${sy} L${sx + 38} ${sy + 34} Z`, C.gold, 2.5, C.waterSoft);
        b += path(`M${sx + 38} ${sy + 31} Q${sx + 50} ${sy + 8} ${sx + 68} ${sy + 6} L${sx + 68} ${sy + 43} L${sx + 38} ${sy + 43} Z`, C.gold, 2.5, C.goldSoft);
        b += line(sx + 62, sy + 2, sx + 62, sy + 52, C.cow, 2.5);
        b += line(sx + 48, sy + 15, sx + 74, sy + 15, C.cow, 2);
        b += line(sx + 48, sy + 30, sx + 74, sy + 30, C.cow, 2);
        b += t(sx - 22, sy - 8, '40 cm', 11, 700, C.green, 'middle');
        b += t(sx - 4, sy + 54, '40 cm', 11, 700, C.green, 'middle');
        b += t(sx + 76, sy + 24, 'bordo ≥20 cm', 11, 700, C.gold, 'middle');
        b += t(gx + gw / 2, gy + gh - 22, 'curvas a nivel + diques', 11, 650, C.ink, 'middle');
      } else if (i === 1) {
        for (let r = 0; r < 3; r++) {
          for (let c = 0; c < 3; c++) {
            const sx = gx + 28 + c * 58 + (r % 2 ? 24 : 0);
            const sy = gy + 115 - r * 30 - c * 8;
            b += rect(sx, sy, 26, 16, C.waterSoft, C.gold, 2, 3);
            b += path(`M${sx + 3} ${sy + 12} q10 -10 20 0`, C.gold, 2);
          }
        }
        b += t(gx + gw / 2, gy + gh - 22, '40×40 cm · 2 m · tresbolillo', 10.5, 650, C.ink, 'middle');
      } else if (i === 2) {
        for (let r = 0; r < 2; r++) {
          for (let c = 0; c < 3; c++) {
            const sx = gx + 36 + c * 58 + (r % 2 ? 22 : 0);
            const sy = gy + 100 - r * 38 - c * 8;
            b += `<ellipse cx="${sx}" cy="${sy}" rx="22" ry="9" fill="${C.goldSoft}" stroke="${C.gold}" stroke-width="2.5"/>`;
            b += seedling(sx, sy - 2, .48);
          }
        }
        b += t(gx + gw / 2, gy + gh - 22, 'Ø ≥1 m · corte 10 cm', 11, 650, C.ink, 'middle');
      } else {
        for (let r = 0; r < 2; r++) {
          for (let c = 0; c < 8; c++) {
            const sx = gx + 28 + c * 18 + (r % 2 ? 9 : 0);
            const sy = gy + 106 - r * 40 - c * 5;
            b += bush(sx, sy, .42, C.leaf);
          }
        }
        b += line(gx + 24, gy + 138, gx + gw - 24, gy + 98, C.accent, 2, '4 4');
        b += t(gx + gw / 2, gy + gh - 22, 'plantas densas · cabecera', 11, 650, C.ink, 'middle');
      }
      const tx = px + 16, ty = py + 292;
      b += t(tx, ty, 'Medida clave', 12, 750, p[2]);
      const tips = i === 0 ? ['Bordo aguas abajo separado', 'Dique cada 4–5 m', 'Captación ≈0.16 m³/m'] :
        i === 1 ? ['Fondo a nivel y tabique 2 m', 'Bordo separado ≥20 cm', 'Plantar en lluvias'] :
        i === 2 ? ['Tresbolillo según densidad', 'Bordo compactado aguas abajo', 'Estabilizar talud'] :
        ['Surco 10 cm × 15 cm', 'Especies locales adaptadas', 'Aporcar y mantener'];
      tips.forEach((tx2, j) => { b += t(tx, ty + 20 + j * 17, '• ' + tx2, 11.5, 500, C.muted); });
    });
    return svg(w, h, b, 'Obras de conservación de suelos en laderas: zanja bordo, zanja trinchera, terrazas individuales y barreras vivas');
  })();

  /* ============================================================
     4. CÁRCAVAS: cabeceo, zanja interceptora y presas
     ============================================================ */
  const restCarcava = (function () {
    const w = 920, h = 420;
    let b = '';
    b += rect(12, 12, 896, 396, C.white, C.line, 2, 18);
    b += rect(13, 13, 894, 370, '#f5f8f4', '#f5f8f4', 0, 17);
    // perfil longitudinal
    b += path('M24 110 Q190 104 330 150 Q470 196 610 232 Q740 266 896 280 V380 H24 Z', C.accent, 2, C.leafLight);
    b += path('M330 150 Q470 196 610 232 Q740 266 896 280 L896 326 Q734 308 598 268 Q464 226 326 182 Z', C.soilDark, 2.5, C.soil);
    // cabecera y cárcava
    b += path('M318 146 Q346 156 372 178 Q430 204 520 226 Q620 250 710 282 Q800 306 896 312 L896 342 Q790 332 700 310 Q600 278 506 254 Q414 232 356 204 Q326 184 306 166 Z', C.soilDark, 2.5, C.soil);
    b += path('M318 160 Q390 202 500 236 Q612 268 720 298 Q812 322 892 332', C.water, 3, 'none', 'stroke-dasharray="8 6"');
    // cabeceo piedra
    for (let k = 0; k < 14; k++) {
      const px = 319 - (k % 4) * 10 + Math.floor(k / 4) * 11;
      const py = 142 + Math.floor(k / 4) * 13 + (k % 2) * 4;
      b += `<ellipse cx="${px}" cy="${py}" rx="9" ry="6" fill="${C.rock}" stroke="${C.rockDark}" stroke-width="1.5"/>`;
    }
    // zanja interceptora aguas arriba
    b += path('M160 120 Q220 146 290 170', C.blue, 5, 'none');
    b += arrow(220, 137, 286, 166, C.blue, 3);
    b += t(142, 103, 'Zanja interceptora', 12.5, 750, C.blue);
    b += line(176, 110, 208, 132, C.blue, 2, '4 4');
    // presas a lo largo
    const dams = [[390, 206, 44, C.gold], [530, 242, 54, C.dry], [680, 278, 64, C.rockDark]];
    dams.forEach((d, i) => {
      const dx = d[0], dy = d[1], dw = d[2];
      b += path(`M${dx - dw / 2} ${dy - 6} L${dx - dw / 3} ${dy - 44} L${dx + dw / 3} ${dy - 44} L${dx + dw / 2} ${dy - 6} Z`, C.ink, 2.5, d[3]);
      b += rect(dx - dw / 2 - 4, dy - 10, dw + 8, 9, C.rockDark, C.rockDark, 1, 3);
      b += rect(dx + dw / 3 - 2, dy - 34, dw / 3 + 2, 7, C.waterSoft, C.blue, 1.5, 2);
      b += t(dx, dy + 16, 'Presa ' + (i + 1), 12, 700, C.ink, 'middle');
    });
    b += arrow(456, 206, 506, 216, C.gold, 3, '6 5');
    b += t(482, 192, 'E = H / P', 14, 800, C.gold, 'middle');
    b += t(482, 208, 'cabeza-pie', 11, 600, C.muted, 'middle');
    // taludes y vegetación
    b += pine(86, 118, .85, C.leaf);
    b += pine(132, 118, .62, C.leaf);
    b += pine(760, 104, .72, C.leaf);
    b += pine(820, 100, .55, C.leaf);
    b += fence(700, 138, 880, 6, 26);
    // llamadas
    b += callout(b, 305, 158, 'Cabeceo con piedra', 146, 50, C.gold, 13);
    b += callout(b, 530, 198, 'Vertedor central', 596, 116, C.blue, 12.5);
    b += callout(b, 540, 252, 'Delantal aguas abajo', 642, 190, C.rockDark, 12.5);
    b += callout(b, 760, 302, 'Empotrar ≥ 1/4 H', 742, 352, C.cow, 12.5);
    b += callout(b, 812, 132, 'Excluir ganado', 776, 60, C.green, 12.5);
    b += t(30, 396, 'Orden: controlar el escurrimiento (cabecera) → estabilizar taludes → presas de arriba hacia abajo.', 13, 600, C.ink);
    return svg(w, h, b, 'Control de cárcavas: zanja interceptora, cabeceo con piedra, presas con vertedor y delantal, separación E = H / P');
  })();

  /* ============================================================
     5. SELECCIÓN DE PRESAS
     ============================================================ */
  const restPresas = (function () {
    const w = 920, h = 330;
    let b = '';
    const items = [
      ['Ramas', '≤1 m', 'cárcava angosta', C.gold, 'ramas'],
      ['Morillos', 'hasta 3 m', 'madera muerta', C.dry, 'logs'],
      ['Malla', '1.5 m', 'portátil', C.blue, 'mesh'],
      ['Piedra', '0.8–2.5 m', 'pendiente ≤35%', C.rockDark, 'stone'],
      ['Llantas', '≤1.5 m', 'cauce intermitente', C.cow, 'tire'],
      ['Gaviones', '>2 m', 'mampostería o ingeniería', C.green, 'heavy']
    ];
    items.forEach((it, i) => {
      const cw = 140, gap = 8, cx = 12 + i * (cw + gap), y = 22;
      b += rect(cx, y, cw, 286, C.white, C.line, 2, 16);
      b += rect(cx, y, cw, 46, it[3], it[3], 0, 15);
      b += t(cx + cw / 2, y + 20, it[0], 12.5, 800, C.white, 'middle');
      b += t(cx + cw / 2, y + 37, it[1], 12, 700, '#ffffff', 'middle');
      const sx = cx + 18, sy = y + 58, sw = cw - 36, sh = 118;
      b += rect(sx, sy, sw, sh, C.soft, C.soft, 1, 10);
      // canal de cárcava
      b += path(`M${sx + 8} ${sy + 26} Q${sx + sw / 2} ${sy + 48} ${sx + sw - 8} ${sy + 26} L${sx + sw - 8} ${sy + sh - 8} H${sx + 8} Z`, C.accent, 1.5, C.leafLight);
      if (it[4] === 'ramas') {
        for (let k = 0; k < 5; k++) b += line(sx + 24 + k * 12, sy + 86, sx + 30 + k * 12, sy + 48, C.gold, 3);
        b += line(sx + 18, sy + 68, sx + 102, sy + 68, C.cow, 3);
      } else if (it[4] === 'logs') {
        for (let k = 0; k < 3; k++) b += rect(sx + 20, sy + 52 + k * 15, 88, 9, C.dry, C.ink, 1.5, 3);
        b += line(sx + 32, sy + 44, sx + 32, sy + 100, C.cow, 4);
        b += line(sx + 96, sy + 44, sx + 96, sy + 100, C.cow, 4);
      } else if (it[4] === 'mesh') {
        b += rect(sx + 22, sy + 48, 84, 50, C.white, C.blue, 2, 3);
        for (let k = 0; k < 4; k++) b += line(sx + 22, sy + 60 + k * 10, sx + 106, sy + 60 + k * 10, C.blue, 1.5);
        for (let k = 0; k < 5; k++) b += line(sx + 36 + k * 14, sy + 48, sx + 36 + k * 14, sy + 98, C.blue, 1.5);
        b += line(sx + 28, sy + 40, sx + 104, sy + 106, C.blue, 2);
      } else if (it[4] === 'stone') {
        for (let k = 0; k < 15; k++) {
          const rx = sx + 28 + (k % 5) * 18 + (Math.floor(k / 5) % 2 ? 8 : 0);
          const ry = sy + 48 + Math.floor(k / 5) * 16;
          b += `<ellipse cx="${rx}" cy="${ry}" rx="10" ry="7" fill="${C.rock}" stroke="${C.rockDark}" stroke-width="1.5"/>`;
        }
      } else if (it[4] === 'tire') {
        for (let k = 0; k < 3; k++) {
          const ty = sy + 54 + k * 15;
          b += `<ellipse cx="${sx + sw / 2}" cy="${ty}" rx="30" ry="9" fill="none" stroke="${C.cow}" stroke-width="5"/>`;
        }
      } else {
        for (let k = 0; k < 3; k++) b += rect(sx + 24 + k * 26, sy + 52 + k * 14, 76, 12, C.rock, C.ink, 1.5, 2);
        b += rect(sx + 34, sy + 42, 56, 16, C.rockDark, C.ink, 1.5, 2);
      }
      // texto
      const lines = it[2].match(/.{1,18}(\s|$)/g) || [it[2]];
      lines.forEach((ln, j) => b += t(cx + cw / 2, y + 204 + j * 16, ln.trim(), 11, 600, C.muted, 'middle'));
      b += t(cx + cw / 2, y + 254, /Gaviones/.test(it[0]) ? 'requiere ingeniería' : 'obra temporal', 10.5, 700, it[3], 'middle');
    });
    b += rect(12, 318, 896, 0, C.green, C.green, 0, 0);
    return svg(w, h, b, 'Selección de presas para cárcavas: ramas, morillos, malla, piedra acomodada, llantas, gaviones y mampostería');
  })();

  /* ============================================================
     6. MANANTIAL: cuenca, recarga y captación
     ============================================================ */
  const aguaManantial = (function () {
    const w = 920, h = 440;
    let b = '';
    b += rect(12, 12, 896, 416, C.white, C.line, 2, 18);
    b += rect(13, 13, 894, 392, '#f2f8fb', '#f2f8fb', 0, 17);
    // nubes y lluvia
    b += `<ellipse cx="150" cy="66" rx="58" ry="22" fill="#ffffff" stroke="${C.line}" stroke-width="2"/>`;
    b += `<ellipse cx="196" cy="58" rx="44" ry="18" fill="#ffffff" stroke="${C.line}" stroke-width="2"/>`;
    for (let k = 0; k < 9; k++) b += line(110 + k * 18, 92 + (k % 2) * 6, 104 + k * 18, 112 + (k % 2) * 6, C.blue, 2.5, '3 4');
    // montaña y bosque
    b += path('M12 268 Q130 150 260 188 Q360 156 450 220 Q540 250 620 264 L620 326 H12 Z', C.accent, 2, C.soft);
    b += pine(90, 240, .9, C.leaf);
    b += pine(140, 224, .78, C.leaf);
    b += pine(196, 212, .95, C.leaf);
    b += pine(252, 206, .72, C.leaf);
    b += pine(306, 214, .86, C.leaf);
    b += pine(364, 204, .72, C.leaf);
    b += pine(420, 230, .9, C.leaf);
    // suelo y acuífero
    b += path('M12 292 Q180 246 350 274 Q520 296 690 288 L908 300 V348 H12 Z', C.soilDark, 2, C.soil);
    b += path('M12 330 Q200 306 380 328 Q560 344 740 330 L908 338 V366 H12 Z', C.blue, 2, C.waterSoft);
    // flechas de infiltración
    for (let k = 0; k < 5; k++) b += arrow(120 + k * 82, 258, 120 + k * 82, 312, C.blue, 3, '4 4');
    b += t(340, 349, 'Acuífero · recarga', 13, 750, C.blue, 'middle');
    // zona de protección y manantial
    b += path('M640 300 Q700 288 760 300 L760 330 Q700 318 640 330 Z', C.leafLight, 2, C.leafLight);
    b += fence(612, 310, 788, 8, 30);
    b += circ(700, 306, 12, C.water, C.blue, 2);
    b += path('M700 306 Q712 298 726 302 L766 306', C.blue, 4);
    b += rect(766, 294, 56, 36, C.white, C.green, 2.5, 5);
    b += rect(772, 300, 44, 22, C.waterSoft, C.blue, 1.5, 3);
    b += line(792, 294, 792, 330, C.blue, 2);
    // comunidad / tanque
    b += rect(842, 334, 42, 28, C.white, C.line, 2, 4);
    b += path('M834 334 L863 316 L892 334 Z', C.green, 2, C.green);
    b += arrow(822, 312, 842, 330, C.blue, 3);
    // labels
    b += callout(b, 150, 226, 'Bosque y suelo cubierto', 42, 96, C.green, 13);
    b += t(468, 280, 'Infiltración', 12.5, 700, C.blue);
    b += callout(b, 700, 296, 'Zona de protección', 632, 228, C.green, 13);
    b += callout(b, 794, 322, 'Caja de captación', 764, 374, C.ink, 12.5);
    b += callout(b, 700, 306, 'Monitoreo de caudal y calidad', 540, 86, C.blue, 12.5);
    b += arrow(640, 110, 590, 140, C.blue, 3);
    b += t(24, 422, 'Aguas arriba: el problema casi siempre está en la cuenca, no solo en el punto donde brota el agua.', 13, 600, C.ink);
    return svg(w, h, b, 'Cuenca de un manantial: bosque, infiltración, acuífero, zona de protección, caja de captación y monitoreo');
  })();

  /* ============================================================
     7. CAJA DE CAPTACIÓN DE MANANTIAL
     ============================================================ */
  const aguaCaptacion = (function () {
    const w = 920, h = 360;
    let b = '';
    b += rect(12, 12, 896, 336, C.white, C.line, 2, 18);
    b += rect(13, 13, 894, 310, '#f7faf7', '#f7faf7', 0, 17);
    // suelo
    b += rect(80, 220, 640, 86, C.soil, C.soilDark, 2, 8);
    b += path('M80 220 Q180 200 300 212 Q430 226 560 206 Q650 198 720 220 Z', C.leafLight, 2, C.leafLight);
    // caja captación
    b += rect(350, 128, 230, 126, C.white, C.ink, 4, 8);
    b += rect(366, 144, 198, 94, C.waterSoft, C.blue, 2.5, 5);
    b += rect(350, 112, 230, 18, C.green, C.ink, 2.5, 5);
    b += rect(430, 116, 70, 10, C.gold, C.green, 2, 3);
    b += t(465, 124, 'Tapa', 10, 750, C.white, 'middle');
    // grava / filtro izquierda
    for (let k = 0; k < 16; k++) {
      const px = 232 + (k % 4) * 22 + (Math.floor(k / 4) % 2 ? 8 : 0);
      const py = 200 + Math.floor(k / 4) * 17;
      b += circ(px, py, 9, C.rock, C.rockDark, 1.5);
    }
    b += t(286, 292, 'Filtro de grava', 12, 700, C.cow, 'middle');
    // manantial / afloramiento
    b += circ(140, 228, 12, C.water, C.blue, 2);
    b += arrow(176, 228, 340, 202, C.blue, 4);
    b += t(128, 208, 'Manantial', 12.5, 750, C.blue, 'middle');
    // salida
    b += line(598, 190, 730, 190, C.blue, 8);
    b += rect(650, 174, 16, 32, C.gold, C.ink, 2, 4);
    b += arrow(684, 190, 724, 190, C.blue, 4);
    b += t(696, 174, 'Salida', 12, 700, C.blue, 'middle');
    // rebose
    b += line(580, 154, 772, 154, C.blue, 5);
    b += arrow(772, 154, 804, 154, C.blue, 4);
    b += t(724, 140, 'Rebose', 12, 700, C.blue, 'middle');
    // desagüe
    b += line(465, 238, 465, 300, C.blue, 5);
    b += arrow(465, 300, 500, 300, C.blue, 4);
    b += t(502, 316, 'Desagüe de limpieza', 12, 700, C.blue, 'middle');
    // cerco
    b += fence(70, 260, 330, 6, 30);
    b += fence(600, 244, 880, 8, 30);
    // labels
    b += callout(b, 520, 120, 'Tapa sanitaria', 620, 76, C.green, 12.5);
    b += callout(b, 380, 186, 'Muros y piso impermeables', 92, 92, C.ink, 12.5);
    b += callout(b, 470, 252, 'Limpieza y cloro', 574, 266, C.blue, 12.5);
    b += callout(b, 210, 172, 'Sin acceso de ganado', 64, 48, C.green, 12.5);
    b += t(24, 340, 'La caja debe estar cerrada, limpia, con tapa, filtro si aplica, rebose y desagüe que no retornen al nacimiento.', 12.5, 600, C.ink);
    return svg(w, h, b, 'Caja de captación de manantial: tapa, filtro de grava, salida, rebose, desagüe de limpieza y cerco');
  })();

  /* ============================================================
     8. SEÑALES DE ALERTA EN EL AGUA
     ============================================================ */
  const aguaSenales = (function () {
    const w = 920, h = 360;
    let b = '';
    const cards = [
      ['Turbidez tras lluvia', 'Erosión aguas arriba: suelo desnudo, caminos o cárcavas.', C.dry, 'sed'],
      ['Color verdoso / algas', 'Nutrientes por estiércol, fertilizantes o aguas residuales.', C.leaf, 'algae'],
      ['Olor a drenaje / espuma', 'Descarga residual o residuos domésticos/pecuarios. Suspende consumo.', C.danger, 'sewer'],
      ['Película iridiscente', 'Derrame de combustible o aceite. Contén y reporta; no consumas.', C.cow, 'fuel']
    ];
    cards.forEach((c, i) => {
      const px = 14 + (i % 2) * 450, py = 20 + Math.floor(i / 2) * 166, pw = 442, ph = 154;
      b += rect(px, py, pw, ph, C.white, C.line, 2, 16);
      b += rect(px + 12, py + 14, 118, 124, C.soft, C.soft, 1, 12);
      const cx = px + 71, cy = py + 78;
      if (c[3] === 'sed') {
        b += path(`M${cx - 24} ${cy - 44} L${cx - 16} ${cy + 34} H${cx + 16} L${cx + 24} ${cy - 44} Z`, C.blue, 2.5, C.waterSoft);
        b += rect(cx - 21, cy + 2, 42, 30, C.dry, C.dry, 0, 0);
        for (let k = 0; k < 7; k++) b += circ(cx - 14 + k * 5, cy + 6 + (k % 3) * 7, 2.2, C.dry);
      } else if (c[3] === 'algae') {
        b += path(`M${cx - 30} ${cy - 30} H${cx + 30} V${cy + 28} Q${cx} ${cy + 42} ${cx - 30} ${cy + 28} Z`, C.blue, 2.5, '#cfe6d4');
        for (let k = 0; k < 4; k++) b += path(`M${cx - 22 + k * 11} ${cy + 4} q8 10 0 20 q-8 10 0 18`, C.leaf, 3);
        b += circ(cx, cy - 24, 4, C.leaf);
      } else if (c[3] === 'sewer') {
        b += path(`M${cx - 24} ${cy - 40} L${cx - 12} ${cy + 8} Q${cx} ${cy + 24} ${cx + 12} ${cy + 8} L${cx + 24} ${cy - 40} Z`, C.blue, 2.5, '#f3e9e7');
        b += path(`M${cx - 16} ${cy - 10} q8 -8 16 0 q8 8 16 0`, C.danger, 3);
        b += tv(cx, cy + 34, '!', C.danger);
      } else {
        b += path(`M${cx - 28} ${cy - 8} Q${cx} ${cy - 32} ${cx + 28} ${cy - 8} V${cy + 22} Q${cx} ${cy + 40} ${cx - 28} ${cy + 22} Z`, C.blue, 2.5, '#eef7fb');
        b += path(`M${cx - 22} ${cy + 2} q12 -10 22 0 q10 10 22 0`, C.gold, 4);
        b += path(`M${cx - 18} ${cy + 12} q10 -8 20 0 q10 8 18 0`, C.danger, 3);
        b += drop(cx, cy - 34, .65, C.cow);
      }
      b += t(px + 148, py + 34, c[0], 16, 750, c[2]);
      const ws = c[1].match(/.{1,31}(\s|$)/g) || [c[1]];
      ws.forEach((ln, j) => b += t(px + 148, py + 62 + j * 20, ln.trim(), 13, 500, C.muted));
      b += rect(px + 148, py + 112, 270, 26, C.soft, C.soft, 0, 13);
      b += t(px + 160, py + 130, ['Revisa la cuenca y protege la captación', 'Controla el aporte y analiza nutrientes', 'No consumas sin tratamiento; reporta', 'Contén el derrame y retira suelo afectado'][i], 11.5, 650, C.ink);
    });
    b += t(16, 348, 'Ante olor, color o sabor anormal: suspende el consumo y solicita análisis de laboratorio (NOM-127-SSA1-2021).', 12.5, 600, C.ink);
    return svg(w, h, b, 'Señales de alerta en el agua: turbidez, algas, olor a drenaje y película de combustible');
    function tv(px, py, s, fill) { return t(px, py, s, 24, 800, fill, 'middle'); }
  })();

  /* ============================================================
     9. PASTOREO: REGENERACIÓN
     ============================================================ */
  const pastoreoRegeneracion = (function () {
    const w = 920, h = 360;
    let b = '';
    b += rect(12, 12, 440, 336, C.white, C.line, 2, 18);
    b += rect(468, 12, 440, 336, C.white, C.line, 2, 18);
    b += rect(13, 13, 438, 50, C.danger, C.danger, 0, 17);
    b += rect(469, 13, 438, 50, C.green, C.green, 0, 17);
    b += t(28, 44, 'Sin manejo: el brinzal no escapa', 16, 800, C.white);
    b += t(484, 44, 'Con descanso y exclusión', 16, 800, C.white);
    // panel izquierdo
    b += rect(26, 76, 412, 214, C.dangerSoft, C.dangerSoft, 1, 12);
    b += path('M26 258 Q130 232 250 250 Q360 264 438 248 V290 H26 Z', C.dry, 2, C.soil);
    for (let k = 0; k < 3; k++) b += path(`M60 ${210 + k * 18} q70 10 150 2 q50 -4 90 4`, C.cow, 2, 'none', 'stroke-dasharray="8 6"');
    b += pine(334, 224, .8, C.leaf);
    b += pine(382, 214, .62, C.leaf);
    b += cow(170, 214, 1.05, C.cow);
    b += seedling(246, 238, .8);
    b += line(246, 212, 246, 226, C.danger, 3, '4 3');
    b += t(150, 118, 'Ramoneo repetido', 14, 750, C.danger);
    b += t(150, 138, 'yemas y brinzales cortados', 12, 600, C.muted);
    b += t(64, 276, 'Suelo compactado • senderos • surcos', 12.5, 650, C.cow);
    // panel derecho
    b += rect(482, 76, 412, 214, C.soft, C.soft, 1, 12);
    b += path('M482 254 Q600 228 720 244 Q830 258 894 242 V290 H482 Z', C.accent, 2, C.leafLight);
    for (let k = 0; k < 4; k++) b += pine(560 + k * 58, 224 - (k % 2) * 8, .72 + (k % 3) * .08, C.leaf);
    for (let k = 0; k < 7; k++) b += bush(516 + k * 42, 254 - (k % 2) * 6, .42, C.leaf);
    b += fence(796, 240, 894, 5, 28);
    b += cow(838, 212, .75, C.cow);
    b += seedling(700, 256, .72);
    b += t(500, 118, 'Brinzal sano y cobertura', 14, 750, C.green);
    b += t(500, 138, 'el ganado entra cuando ya hay altura', 12, 600, C.muted);
    b += t(500, 274, 'Deja al menos 50% de cobertura protectora', 12.5, 650, C.green);
    // flecha central
    b += arrow(448, 178, 470, 178, C.gold, 4);
    b += t(16, 344, 'El problema no es el ganado en sí: es la carga, la época y el acceso sin control.', 13, 600, C.ink);
    return svg(w, h, b, 'Pastoreo en bosque templado: sin manejo el brinzal es ramoneado; con descanso y exclusión la regeneración escapa');
  })();

  /* ============================================================
     10. PASTOREO: CARGA Y MEDICIÓN
     ============================================================ */
  const pastoreoCarga = (function () {
    const w = 920, h = 360;
    let b = '';
    const panels = [
      ['Carga equilibrada', 'deja ≥50% de cobertura', C.green, C.soft],
      ['Sobrecarga', 'suelo desnudo >30–40%', C.danger, C.dangerSoft],
      ['Mide y ajusta', 'UGM/ha = Σ UGM ÷ ha', C.gold, C.goldSoft]
    ];
    panels.forEach((p, i) => {
      const px = 14 + i * 300, pw = 286, py = 22, ph = 302;
      b += rect(px, py, pw, ph, C.white, C.line, 2, 18);
      b += rect(px, py, pw, 50, p[2], p[2], 0, 16);
      b += t(px + 14, py + 23, p[0], 15.5, 800, C.white);
      b += t(px + 14, py + 42, p[1], 12, 600, '#ffffff');
      b += rect(px + 12, py + 64, pw - 24, 184, p[4], p[4], 1, 12);
      const gx = px + 20, gy = py + 72, gw = pw - 40;
      if (i === 0) {
        b += path(`M${gx} ${gy + 122} Q${gx + gw * .5} ${gy + 104} ${gx + gw} ${gy + 112} V${gy + 168} H${gx} Z`, C.accent, 2, C.leafLight);
        for (let k = 0; k < 13; k++) b += line(gx + 10 + k * 19, gy + 160, gx + 12 + k * 19, gy + 126 - (k % 3) * 4, C.leaf, 2.5);
        b += cow(gx + 70, gy + 108, .72, C.cow);
        b += seedling(gx + 180, gy + 132, .62);
        b += pine(gx + 224, gy + 112, .62, C.leaf);
      } else if (i === 1) {
        b += path(`M${gx} ${gy + 126} Q${gx + gw * .5} ${gy + 92} ${gx + gw} ${gy + 120} V${gy + 168} H${gx} Z`, C.dry, 2, C.soil);
        for (let k = 0; k < 5; k++) b += path(`M${gx + 22 + k * 20} ${gy + 146} q36 -10 70 0 q36 10 66 -2`, C.cow, 2, 'none', 'stroke-dasharray="7 5"');
        b += cow(gx + 62, gy + 104, .62, C.cow);
        b += cow(gx + 150, gy + 98, .62, C.cow);
        b += cow(gx + 232, gy + 110, .58, C.cow);
        b += seedling(gx + 112, gy + 136, .42);
        b += seed2(gx + 206, gy + 142);
      } else {
        // cuadrante 1 m2
        b += rect(gx + 26, gy + 16, 98, 98, C.white, C.gold, 3, 4);
        for (let k = 0; k < 9; k++) b += line(gx + 34 + k * 10, gy + 102, gx + 38 + k * 9, gy + 62 + (k % 2) * 8, C.leaf, 2.5);
        b += seedling(gx + 84, gy + 90, .55);
        b += t(gx + 75, gy + 132, 'cuadrante 1 m²', 12, 700, C.gold, 'middle');
        b += t(gx + 148, gy + 42, 'UGM/ha =', 13.5, 800, C.ink);
        b += t(gx + 148, gy + 70, 'Σ UGM', 15, 800, C.gold);
        b += line(gx + 148, gy + 80, gx + 236, gy + 80, C.ink, 2);
        b += t(gx + 192, gy + 102, 'hectáreas', 12, 700, C.ink, 'middle');
        b += t(gx + 148, gy + 136, 'Forraje: deja', 11.5, 650, C.muted);
        b += t(gx + 148, gy + 154, '40–50% sin consumir', 11.5, 750, C.green);
      }
      b += t(px + 16, py + 278, i === 2 ? 'Repite en transectos y compara' : (i === 0 ? 'Carga según forraje, no número fijo' : 'Reduce carga, rota y da descanso'), 12.5, 650, C.ink);
    });
    b += t(16, 344, '1 UGM ≈ vaca adulta de 450–500 kg; caballo 1.1–1.25; borrego o cabra 0.10–0.15.', 13, 600, C.ink);
    return svg(w, h, b, 'Carga animal: equilibrio con cobertura, sobrecarga con suelo desnudo y medición de UGM por hectárea');
    function seed2(px, py) { return t(px, py, '×', 24, 800, C.danger, 'middle'); }
  })();

  /* ============================================================
     11. PASTOREO: ROTACIÓN Y EXCLUSIÓN
     ============================================================ */
  const pastoreoRotacion = (function () {
    const w = 920, h = 360;
    let b = '';
    b += rect(12, 12, 896, 336, C.white, C.line, 2, 18);
    b += rect(13, 13, 894, 310, '#f5f8f4', '#f5f8f4', 0, 17);
    // potreros alrededor
    const pads = [
      [540, 80, 'Potrero 1', 'pastoreo', C.goldSoft, C.gold],
      [760, 110, 'Potrero 2', 'descanso', C.soft, C.green],
      [760, 232, 'Potrero 3', 'pastoreo', C.goldSoft, C.gold],
      [520, 250, 'Potrero 4', 'descanso', C.soft, C.green],
      [310, 210, 'Potrero 5', 'recuperación', C.soft, C.green]
    ];
    pads.forEach((p) => {
      const cx = p[0], cy = p[1];
      b += `<ellipse cx="${cx}" cy="${cy}" rx="96" ry="62" fill="${p[4]}" stroke="${p[5]}" stroke-width="3" stroke-dasharray="${p[3] === 'pastoreo' ? '' : '8 6'}"/>`;
      b += t(cx, cy - 8, p[2], 13, 750, p[5], 'middle');
      b += t(cx, cy + 12, p[3], 12, 600, C.muted, 'middle');
      if (p[3] === 'pastoreo') b += cow(cx + 6, cy + 34, .48, C.cow);
      if (p[3] === 'descanso' || p[3] === 'recuperación') {
        b += seedling(cx - 22, cy + 38, .58);
        b += seedling(cx + 16, cy + 40, .5);
      }
    });
    // flechas de rotación
    b += arrow(642, 94, 688, 118, C.gold, 3);
    b += arrow(858, 160, 858, 190, C.gold, 3);
    b += arrow(650, 252, 704, 224, C.gold, 3);
    b += arrow(416, 220, 470, 216, C.gold, 3);
    // centro: bebederos y manantial
    b += `<ellipse cx="188" cy="112" rx="58" ry="34" fill="${C.waterSoft}" stroke="${C.blue}" stroke-width="2.5"/>`;
    b += t(188, 107, 'Manantial', 12, 750, C.blue, 'middle');
    b += t(188, 125, 'cercado', 11, 600, C.blue, 'middle');
    b += fence(132, 146, 244, 6, 24);
    b += rect(150, 36, 78, 34, C.white, C.line, 2, 6);
    b += t(189, 58, 'Bebedero', 11.5, 700, C.ink, 'middle');
    b += arrow(190, 72, 190, 94, C.blue, 2.5);
    b += t(120, 290, 'Fuera del cauce y del manantial', 12.5, 700, C.blue);
    // cerco vivo / camino
    b += fence(300, 320, 520, 9, 26);
    b += t(520, 334, 'Cerco o cerco vivo perimetral', 12, 600, C.muted);
    // leyenda
    b += rect(292, 36, 220, 80, C.white, C.line, 2, 12);
    b += t(308, 60, 'Rotación', 14, 750, C.gold);
    b += t(308, 82, 'Entra → pastorea → sale', 12, 600, C.muted);
    b += t(308, 100, '→ descansa y se recupera', 12, 600, C.muted);
    b += t(16, 344, 'Pastoreo rotado: periodos cortos, descanso suficiente y zonas sensibles siempre excluidas.', 13, 600, C.ink);
    return svg(w, h, b, 'Pastoreo rotado: potreros en pastoreo y descanso, manantial cercado, bebedero fuera del cauce y cerco perimetral');
  })();

  window.GUIA_AMBIENTAL_ARTE = {
    restRuta: restRuta,
    restDiagnostico: restDiagnostico,
    restLadera: restLadera,
    restCarcava: restCarcava,
    restPresas: restPresas,
    aguaManantial: aguaManantial,
    aguaCaptacion: aguaCaptacion,
    aguaSenales: aguaSenales,
    pastoreoRegeneracion: pastoreoRegeneracion,
    pastoreoCarga: pastoreoCarga,
    pastoreoRotacion: pastoreoRotacion
  };
})();
