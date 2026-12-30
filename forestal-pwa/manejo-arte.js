/* Esquemas SVG de tratamientos silvícolas para la Guía de campo (offline).
   Se cargan antes de app.js y se precachean en sw.js.
   Cada dibujo muestra árboles a dejar (✓ verde), árboles a marcar/cortar (✗ roja)
   y tocones cuando corresponde. */
(function () {
  const C = {
    ink: '#173528', green: '#2f7d4f', dark: '#1f4e3d', leaf: '#4c9a6c', leaf2: '#3b8a5c',
    bark: '#8a623c', barkDark: '#6f4d2d', dry: '#a9743a', gray: '#9aa7a0', grayDark: '#75837b',
    red: '#b3261e', redSoft: '#fbeceb', gold: '#b08d3c', goldSoft: '#fbf3df',
    bg: '#f5f8f4', line: '#d5ddd5', white: '#ffffff', soft: '#e8f1e9'
  };
  const x = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  function svg(body, label) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 190" role="img" aria-label="' + x(label) + '" preserveAspectRatio="xMidYMid meet">' +
      '<rect width="360" height="190" fill="' + C.bg + '"/>' + body + '</svg>';
  }
  function txt(px, py, str, size = 12, weight = 700, fill = C.ink, anchor = 'start') {
    return '<text x="' + px + '" y="' + py + '" font-family="Segoe UI, Arial, sans-serif" font-size="' + size + '" font-weight="' + weight + '" fill="' + fill + '" text-anchor="' + anchor + '">' + x(str) + '</text>';
  }
  function ground(y = 164) {
    let s = '<line x1="14" y1="' + y + '" x2="346" y2="' + y + '" stroke="' + C.line + '" stroke-width="3" stroke-linecap="round"/>';
    for (let i = 0; i < 9; i++) {
      const gx = 26 + i * 39;
      s += '<path d="M' + gx + ' ' + y + ' l-4 -7 M' + gx + ' ' + y + ' l3 -8" stroke="' + C.leaf + '" stroke-width="2" stroke-linecap="round" opacity=".55"/>';
    }
    return s;
  }
  function tag(text, color) {
    return '<rect x="12" y="10" width="' + Math.max(74, text.length * 7.1 + 16) + '" height="22" rx="11" fill="' + (color || C.soft) + '"/>' +
      txt(22, 25, text, 11.5, 800, C.ink);
  }
  function pine(cx, base, h, color, stroke) {
    const w = Math.max(18, h * 0.5);
    const col = color || C.leaf;
    const st = stroke || C.dark;
    const top = base - h;
    const trunkW = Math.max(3, h * 0.065);
    return '<rect x="' + (cx - trunkW / 2) + '" y="' + (base - h * 0.18) + '" width="' + trunkW + '" height="' + (h * 0.18) + '" rx="1.5" fill="' + C.bark + '"/>' +
      '<path d="M' + cx + ' ' + top + ' L' + (cx - w * 0.48) + ' ' + (top + h * 0.36) + ' L' + (cx - w * 0.28) + ' ' + (top + h * 0.36) +
      ' L' + (cx - w * 0.52) + ' ' + (top + h * 0.66) + ' L' + (cx - w * 0.3) + ' ' + (top + h * 0.66) +
      ' L' + (cx - w * 0.56) + ' ' + (top + h * 0.94) + ' L' + (cx + w * 0.56) + ' ' + (top + h * 0.94) +
      ' L' + (cx + w * 0.3) + ' ' + (top + h * 0.66) + ' L' + (cx + w * 0.52) + ' ' + (top + h * 0.66) +
      ' L' + (cx + w * 0.28) + ' ' + (top + h * 0.36) + ' L' + (cx + w * 0.48) + ' ' + (top + h * 0.36) + ' Z" fill="' + col + '" stroke="' + st + '" stroke-width="1.8" stroke-linejoin="round"/>';
  }
  function roundTree(cx, base, h, color, stroke) {
    const col = color || C.leaf2;
    const st = stroke || C.dark;
    const trunkW = Math.max(4, h * 0.07);
    const r = Math.max(11, h * 0.23);
    const cy = base - h * 0.68;
    return '<rect x="' + (cx - trunkW / 2) + '" y="' + (base - h * 0.42) + '" width="' + trunkW + '" height="' + (h * 0.42) + '" rx="2" fill="' + C.bark + '"/>' +
      '<circle cx="' + (cx - r * 0.55) + '" cy="' + (cy + r * 0.15) + '" r="' + (r * 0.82) + '" fill="' + col + '" stroke="' + st + '" stroke-width="1.6"/>' +
      '<circle cx="' + (cx + r * 0.55) + '" cy="' + (cy + r * 0.1) + '" r="' + (r * 0.86) + '" fill="' + col + '" stroke="' + st + '" stroke-width="1.6"/>' +
      '<circle cx="' + cx + '" cy="' + (cy - r * 0.5) + '" r="' + r + '" fill="' + col + '" stroke="' + st + '" stroke-width="1.6"/>';
  }
  function markX(cx, cy, size = 14) {
    return '<g stroke="' + C.red + '" stroke-width="4.5" stroke-linecap="round">' +
      '<line x1="' + (cx - size) + '" y1="' + (cy - size) + '" x2="' + (cx + size) + '" y2="' + (cy + size) + '"/>' +
      '<line x1="' + (cx + size) + '" y1="' + (cy - size) + '" x2="' + (cx - size) + '" y2="' + (cy + size) + '"/>' +
      '</g>';
  }
  function keep(cx, cy, r = 9) {
    return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + C.green + '" stroke="#fff" stroke-width="2"/>' +
      '<path d="M' + (cx - r * 0.45) + ' ' + cy + ' l' + (r * 0.32) + ' ' + (r * 0.36) + ' l' + (r * 0.62) + ' -' + (r * 0.78) + '" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>';
  }
  function stump(cx, base, size = 1) {
    const w = 12 * size, h = 9 * size;
    return '<rect x="' + (cx - w / 2) + '" y="' + (base - h) + '" width="' + w + '" height="' + h + '" rx="2" fill="' + C.bark + '"/>' +
      '<ellipse cx="' + cx + '" cy="' + (base - h) + '" rx="' + (w / 2) + '" ry="' + (2.6 * size) + '" fill="' + C.goldSoft + '" stroke="' + C.barkDark + '" stroke-width="1.4"/>';
  }
  function legend(y = 178) {
    return '<g>' +
      '<line x1="18" y1="' + (y - 4) + '" x2="30" y2="' + (y - 4) + '" stroke="' + C.red + '" stroke-width="3" stroke-linecap="round"/>' +
      '<line x1="18" y1="' + (y + 4) + '" x2="30" y2="' + (y - 10) + '" stroke="' + C.red + '" stroke-width="3" stroke-linecap="round"/>' +
      txt(36, y + 1, 'marcar / cortar', 9.5, 600, C.red) +
      '<circle cx="154" cy="' + (y - 4) + '" r="7" fill="' + C.green + '"/>' +
      '<path d="M150 ' + (y - 4) + ' l3 3 l6 -6" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
      txt(166, y + 1, 'dejar', 9.5, 600, C.dark) +
      '<g transform="translate(220,' + (y - 10) + ')">' + stump(0, 10, 0.8) + '</g>' +
      txt(230, y + 1, 'cortado', 9.5, 600, C.muted) +
      '</g>';
  }
  const muted = '#5e6f64';
  C.muted = muted;

  function tiny(x0, base, h, color) {
    return pine(x0, base, h, color || '#6ab58a', C.green);
  }

  const ARTE = {};

  ARTE.seleccion = svg(
    tag('Corta de selección') +
    ground() +
    // bosque irregular: distintos tamaños
    pine(48, 164, 78, C.leaf) +
    keep(48, 62) +
    pine(116, 164, 112, C.leaf, C.dark) +
    markX(116, 92) +
    roundTree(178, 164, 86, C.leaf2) +
    keep(178, 56) +
    pine(238, 164, 104, C.dry, C.barkDark) +
    markX(238, 84) +
    pine(298, 164, 68, C.leaf) +
    keep(298, 78) +
    tiny(326, 164, 34) +
    keep(326, 140, 7) +
    '<path d="M22 140 q14 -12 28 0" fill="none" stroke="' + C.gray + '" stroke-width="2" opacity=".55"/>' +
    legend(),
    'Esquema de corta de selección: bosque irregular con árboles marcados para cortar y los mejores dominantes dejados en pie'
  );

  ARTE.regeneracion_arboles_padres = svg(
    tag('Corta de regeneración · árboles padres') +
    ground() +
    pine(52, 164, 104, C.leaf, C.dark) +
    markX(52, 82) +
    pine(112, 164, 116, C.leaf, C.dark) +
    markX(112, 76) +
    pine(176, 164, 126, C.leaf, C.dark) +
    keep(176, 48) + // árbol padre
    '<circle cx="158" cy="62" r="2.3" fill="' + C.gold + '"/><circle cx="196" cy="58" r="2.3" fill="' + C.gold + '"/>' +
    '<circle cx="176" cy="72" r="2.1" fill="' + C.gold + '"/><circle cx="164" cy="82" r="2" fill="' + C.gold + '"/>' +
    pine(242, 164, 112, C.leaf, C.dark) +
    markX(242, 82) +
    pine(300, 164, 118, C.leaf, C.dark) +
    keep(300, 54) + // segundo padre
    '<circle cx="284" cy="68" r="2.2" fill="' + C.gold + '"/>' +
    // regeneración
    tiny(74, 164, 34) + tiny(140, 164, 28) + tiny(206, 164, 36) + tiny(268, 164, 30) +
    keep(74, 142, 7) + keep(140, 148, 7) + keep(206, 140, 7) + keep(268, 146, 7) +
    legend(),
    'Esquema de corta de regeneración con árboles padres: se corta el dosel maduro y se dejan árboles semilleros sanos y distribuidos'
  );

  ARTE.liberacion_preaclareo = svg(
    tag('Liberación con preaclareo') +
    ground() +
    pine(78, 164, 106, C.gray, C.grayDark) +
    markX(78, 88) +
    pine(222, 164, 112, C.dry, C.barkDark) +
    markX(222, 84) +
    // brinzales liberados
    tiny(40, 164, 46) + keep(40, 128, 7) +
    tiny(116, 164, 52) + keep(116, 122, 7) +
    tiny(158, 164, 42) + keep(158, 132, 7) +
    tiny(200, 164, 48) + keep(200, 126, 7) +
    tiny(270, 164, 54) + keep(270, 120, 7) +
    tiny(314, 164, 40) + keep(314, 134, 7) +
    // flechas de liberación
    '<path d="M92 148 l22 0 M108 143 l6 5 l-6 5" fill="none" stroke="' + C.green + '" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="M236 148 l-20 0 M222 143 l-6 5 l6 5" fill="none" stroke="' + C.green + '" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' +
    legend(),
    'Esquema de corta de liberación con preaclareo: se retiran árboles padres que compiten y se liberan los brinzales'
  );

  function aclareo(etapa, n, alturas, marcados, label) {
    let body = tag('Aclareo ' + etapa) + ground();
    const start = 36, step = 288 / (n - 1);
    for (let i = 0; i < n; i++) {
      const cx = start + i * step;
      const h = alturas[i];
      const cut = marcados.includes(i);
      const color = cut ? C.dry : C.leaf;
      body += pine(cx, 164, h, color, cut ? C.barkDark : C.dark);
      if (cut) body += markX(cx, 164 - h * 0.62, 11);
      else body += keep(cx, 164 - h - 1, 8);
    }
    return svg(body + legend(), label);
  }
  ARTE.aclareo_1 = aclareo('1.º', 8, [48, 62, 44, 70, 50, 58, 46, 66], [1, 2, 6],
    'Esquema de primer aclareo: se retiran árboles suprimidos e intermedios malos y se dejan los dominantes sanos');
  ARTE.aclareo_2 = aclareo('2.º', 7, [66, 82, 62, 88, 70, 80, 64], [0, 2, 6],
    'Esquema de segundo aclareo: se regula la densidad por lo bajo y se favorecen los árboles de futura cosecha');
  ARTE.aclareo_3 = aclareo('3.º', 6, [86, 104, 88, 108, 92, 100], [1, 4],
    'Esquema de tercer aclareo: se retiran suprimidos y dominantes dañados o mal formados');
  ARTE.aclareo_4 = aclareo('4.º', 5, [108, 126, 116, 132, 110], [3],
    'Esquema de cuarto aclareo: última corta intermedia antes de la corta de regeneración');

  ARTE.saneamiento = svg(
    tag('Corta de saneamiento') +
    ground() +
    pine(54, 164, 100, C.leaf, C.dark) +
    keep(54, 56) +
    pine(124, 164, 112, C.gray, C.grayDark) +
    markX(124, 92) +
    // árbol con síntomas (manchas)
    pine(196, 164, 104, C.dry, C.barkDark) +
    '<circle cx="186" cy="108" r="5" fill="' + C.barkDark + '"/><circle cx="206" cy="94" r="4.5" fill="' + C.barkDark + '"/><circle cx="198" cy="120" r="4" fill="' + C.barkDark + '"/>' +
    markX(196, 88) +
    pine(268, 164, 108, C.leaf, C.dark) +
    keep(268, 50) +
    pine(322, 164, 72, C.leaf, C.dark) +
    keep(322, 86) +
    legend(),
    'Esquema de corta de saneamiento: se retiran árboles muertos, plagados o dañados y se deja el arbolado sano'
  );

  ARTE.matarrasa = svg(
    tag('Corta a matarrasa (corta total)', C.goldSoft) +
    ground() +
    // Franja de corta total con tocones
    '<rect x="34" y="118" width="292" height="46" rx="8" fill="#fff7e8" stroke="' + C.gold + '" stroke-width="1.6" stroke-dasharray="6 5"/>' +
    stump(66, 162, 1.2) + stump(116, 162, 1.0) + stump(166, 162, 1.15) + stump(216, 162, 1.0) + stump(266, 162, 1.2) + stump(310, 162, 0.95) +
    // renovación incipiente
    tiny(90, 164, 22) + tiny(190, 164, 20) + tiny(242, 164, 24) +
    // árboles fuera de la unidad (borde)
    pine(22, 164, 84, C.leaf, C.dark) +
    keep(22, 74, 7) +
    pine(342, 164, 78, C.leaf, C.dark) +
    keep(342, 80, 7) +
    legend(),
    'Esquema de corta a matarrasa: corta total en la unidad con tocones y renovación; se respetan bordes y áreas de protección'
  );

  ARTE.no_corta = svg(
    tag('No corta · conservación', C.soft) +
    ground() +
    pine(56, 164, 106, C.leaf, C.dark) + keep(56, 52) +
    roundTree(122, 164, 100, C.leaf2) + keep(122, 58) +
    pine(190, 164, 122, C.leaf, C.dark) + keep(190, 36) +
    pine(256, 164, 92, C.leaf, C.dark) + keep(256, 66) +
    tiny(306, 164, 40) + keep(306, 120, 7) +
    '<path d="M12 102 C60 68 116 120 160 82 C204 46 260 108 348 70" fill="none" stroke="' + C.gold + '" stroke-width="3" stroke-dasharray="7 6" opacity=".8"/>' +
    legend(),
    'Esquema de no corta o conservación: arbolado sin marcar y regeneración protegida'
  );

  ARTE.otro = svg(
    tag('Otro tratamiento / según plan', C.goldSoft) +
    ground() +
    pine(76, 164, 102, C.leaf, C.dark) + keep(76, 56) +
    pine(160, 164, 112, C.leaf, C.dark) +
    '<circle cx="160" cy="92" r="30" fill="none" stroke="' + C.gold + '" stroke-width="3" stroke-dasharray="6 5"/>' +
    txt(160, 99, '?', 28, 800, C.gold, 'middle') +
    roundTree(242, 164, 92, C.leaf2) + keep(242, 64) +
    tiny(310, 164, 44) + keep(310, 116, 7) +
    legend(),
    'Esquema de otro tratamiento: sigue la prescripción del programa de manejo y del responsable técnico'
  );

  function numBadge(cx, cy, n, fill) {
    return '<circle cx="' + cx + '" cy="' + cy + '" r="10" fill="' + (fill || C.dark) + '" stroke="#fff" stroke-width="2"/>' +
      txt(cx, cy + 4, String(n), 11, 800, '#fff', 'middle');
  }

  /* ---- Selección: ilustraciones adicionales ---- */
  ARTE.seleccion_semaforo = svg(
    tag('Selección · semáforo de decisión') +
    // Columna MARCAR
    '<rect x="8" y="40" width="108" height="144" rx="10" fill="#fff" stroke="' + C.red + '" stroke-width="2"/>' +
    '<rect x="8" y="40" width="108" height="24" rx="10" fill="' + C.redSoft + '"/>' +
    txt(62, 56, 'MARCAR / CORTAR', 9.5, 800, C.red, 'middle') +
    pine(30, 94, 40, C.dry, C.barkDark) + markX(30, 70, 7) + txt(54, 86, 'maduro', 8.6, 600, C.ink) +
    pine(30, 130, 40, C.dry, C.barkDark) + markX(30, 108, 7) + txt(54, 122, 'mal formado', 8.6, 600, C.ink) +
    pine(30, 168, 38, C.gray, C.grayDark) + markX(30, 146, 7) + txt(54, 158, 'suprimido', 8.6, 600, C.ink) +
    // Columna DEJAR
    '<rect x="124" y="40" width="108" height="144" rx="10" fill="#fff" stroke="' + C.green + '" stroke-width="2"/>' +
    '<rect x="124" y="40" width="108" height="24" rx="10" fill="' + C.soft + '"/>' +
    txt(178, 56, 'DEJAR', 9.5, 800, C.dark, 'middle') +
    pine(146, 94, 44, C.leaf, C.dark) + keep(146, 68, 7) + txt(166, 86, 'dominante sano', 8.4, 600, C.ink) +
    pine(146, 130, 46, C.leaf, C.dark) + keep(146, 104, 7) +
    '<circle cx="139" cy="98" r="1.8" fill="' + C.gold + '"/><circle cx="153" cy="98" r="1.8" fill="' + C.gold + '"/>' +
    txt(166, 122, 'semillero', 8.6, 600, C.ink) +
    pine(146, 168, 36, C.leaf, C.dark) + keep(146, 150, 7) + txt(166, 158, 'futura cosecha', 8.4, 600, C.ink) +
    // Columna NO MARCAR
    '<rect x="240" y="40" width="112" height="144" rx="10" fill="#fff" stroke="' + C.gold + '" stroke-width="2"/>' +
    '<rect x="240" y="40" width="112" height="24" rx="10" fill="' + C.goldSoft + '"/>' +
    txt(296, 56, 'NO MARCAR', 9.5, 800, C.gold, 'middle') +
    pine(268, 110, 48, C.leaf, C.dark) +
    '<circle cx="268" cy="88" r="25" fill="none" stroke="' + C.gold + '" stroke-width="2.4" stroke-dasharray="5 4"/>' +
    txt(292, 86, 'protección', 8.4, 600, C.ink) +
    '<path d="M256 80 l24 16 M280 80 l-24 16" stroke="' + C.gold + '" stroke-width="2.6" stroke-linecap="round"/>' +
    pine(268, 166, 38, C.leaf, C.dark) +
    '<circle cx="268" cy="148" r="20" fill="none" stroke="' + C.gold + '" stroke-width="2.2" stroke-dasharray="4 4"/>' +
    txt(292, 146, 'exclusión', 8.4, 600, C.ink) +
    txt(268, 178, 'respeta el plan', 7.8, 600, C.muted, 'middle'),
    'Semáforo de corta de selección: marcar maduros, mal formados, plagados o suprimidos; dejar dominantes sanos, semilleros y futura cosecha; no marcar áreas de protección o exclusión'
  );

  ARTE.seleccion_ejemplo = svg(
    tag('Selección · ejemplo de 8 árboles') +
    ground() +
    pine(30, 164, 78, C.leaf, C.dark) + markX(30, 106, 9) + numBadge(30, 140, 1, C.red) +
    pine(74, 164, 104, C.leaf, C.dark) + keep(74, 48, 8) + numBadge(74, 140, 2, C.green) +
    pine(118, 164, 70, C.dry, C.barkDark) + markX(118, 114, 9) + numBadge(118, 140, 3, C.red) +
    pine(162, 164, 50, C.leaf, C.dark) + keep(162, 104, 8) + numBadge(162, 140, 4, C.green) +
    pine(206, 164, 64, C.gray, C.grayDark) + markX(206, 120, 9) + numBadge(206, 140, 5, C.red) +
    pine(250, 164, 88, C.dry, C.barkDark) +
    '<circle cx="242" cy="106" r="3" fill="' + C.barkDark + '"/><circle cx="257" cy="96" r="2.6" fill="' + C.barkDark + '"/>' +
    markX(250, 102, 9) + numBadge(250, 140, 6, C.red) +
    pine(294, 164, 96, C.leaf, C.dark) + keep(294, 56, 8) + numBadge(294, 140, 7, C.green) +
    pine(336, 164, 108, C.leaf, C.dark) +
    '<circle cx="336" cy="88" r="24" fill="none" stroke="' + C.gold + '" stroke-width="2.4" stroke-dasharray="5 4"/>' +
    numBadge(336, 140, 8, C.gold) +
    '<text x="18" y="184" font-family="Segoe UI, Arial, sans-serif" font-size="9" font-weight="600" fill="' + C.red + '">1, 3, 5, 6 marcar</text>' +
    '<text x="120" y="184" font-family="Segoe UI, Arial, sans-serif" font-size="9" font-weight="600" fill="' + C.green + '">2, 4, 7 dejar</text>' +
    '<text x="232" y="184" font-family="Segoe UI, Arial, sans-serif" font-size="9" font-weight="600" fill="' + C.gold + '">8 no marcar (protección)</text>',
    'Ejemplo de selección con 8 árboles numerados: marcar 1 maduro, 3 mal formado y 5 y 6 suprimidos o plagados; dejar 2, 4 y 7 sanos; no marcar el 8 en área de protección'
  );

  ARTE.seleccion_estructura = svg(
    tag('Selección · estructura meta De Liocourt') +
    // ejes
    '<line x1="34" y1="158" x2="344" y2="158" stroke="' + C.grayDark + '" stroke-width="2"/>' +
    '<line x1="34" y1="42" x2="34" y2="158" stroke="' + C.grayDark + '" stroke-width="2"/>' +
    txt(38, 40, 'N.º de árboles', 9, 600, C.muted) +
    txt(18, 184, 'Ø (cm)', 9, 600, C.muted, 'start') +
    // barras decrecientes (estructura irregular)
    (function () {
      let out = '';
      const vals = [82, 66, 52, 40, 30, 22, 15, 10, 6];
      const cols = ['#4c9a6c', '#4c9a6c', '#4c9a6c', '#4c9a6c', '#6aa983', '#6aa983', '#8ebf9f', '#8ebf9f', '#8ebf9f'];
      const cut = [13, 11, 9, 7, 5, 4, 2, 1, 0];
      vals.forEach((v, i) => {
        const bx = 48 + i * 32;
        out += '<rect x="' + bx + '" y="' + (158 - v) + '" width="22" height="' + v + '" rx="3" fill="' + cols[i] + '"/>';
        out += '<rect x="' + bx + '" y="' + (158 - v) + '" width="22" height="' + cut[i] + '" rx="3" fill="' + C.red + '" opacity=".85"/>';
        out += txt(bx + 11, 170, String((i + 1) * 10), 7.5, 600, C.muted, 'middle');
      });
      // curva meta
      const pts = vals.map((v, i) => (48 + i * 32 + 11) + ',' + (158 - v + cut[i]));
      out += '<polyline points="' + pts.join(' ') + '" fill="none" stroke="' + C.gold + '" stroke-width="2.6" stroke-dasharray="6 4"/>';
      return out;
    })() +
    // leyenda
    '<rect x="44" y="58" width="12" height="9" rx="2" fill="' + C.red + '"/>' + txt(62, 66, 'excedente a cortar', 8.8, 600, C.ink) +
    '<line x1="166" y1="62" x2="184" y2="62" stroke="' + C.gold + '" stroke-width="2.6" stroke-dasharray="5 3"/>' + txt(190, 66, 'estructura meta', 8.8, 600, C.ink) +
    '<text x="342" y="184" font-family="Segoe UI, Arial, sans-serif" font-size="8.2" font-weight="600" fill="' + C.muted + '" text-anchor="end">Cosecha por clases sin vaciar la estructura</text>',
    'Estructura diamétrica de De Liocourt: barras decrecientes por clase de diámetro con excedente a cortar en rojo y curva meta dorada'
  );

  ARTE.seleccion_grupos = svg(
    tag('Selección en grupos · claros para regeneración') +
    ground() +
    pine(28, 164, 92, C.leaf, C.dark) + keep(28, 66, 7) +
    pine(74, 164, 104, C.leaf, C.dark) + keep(74, 54, 7) +
    // claro central
    '<ellipse cx="180" cy="140" rx="78" ry="42" fill="#fff7e8" stroke="' + C.gold + '" stroke-width="2" stroke-dasharray="6 5"/>' +
    stump(140, 160, 1.1) + stump(170, 158, 1.0) + stump(204, 160, 1.15) +
    tiny(126, 160, 26) + keep(126, 142, 6) +
    tiny(158, 160, 24) + keep(158, 144, 6) +
    tiny(190, 160, 28) + keep(190, 140, 6) +
    tiny(222, 160, 24) + keep(222, 144, 6) +
    pine(270, 164, 102, C.leaf, C.dark) + keep(270, 56, 7) +
    pine(318, 164, 88, C.leaf, C.dark) + keep(318, 70, 7) +
    '<path d="M180 96 l0 28 M172 102 l8 -8 l8 8" fill="none" stroke="' + C.gold + '" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' +
    txt(180, 186, 'Claro abierto en grupo · regeneración con árboles vecinos como semilla', 8.4, 600, C.muted, 'middle'),
    'Selección en grupos: se abren claros pequeños cortando algunos árboles maduros en grupo para regenerar especies intolerantes, con árboles vecinos como semilla'
  );

  window.MANEJO_ARTE = ARTE;
})();
