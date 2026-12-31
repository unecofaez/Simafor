/* Esquemas SVG de apoyo para Biodiversidad (Registros, Guía, Territorio y NOM-059).
   Ilustraciones propias, offline y sin dependencias externas. */
(function () {
  const C = {
    ink: '#173528', green: '#1f4e3d', accent: '#2f7d4f', soft: '#eef5ef',
    gold: '#b08d3c', goldSoft: '#fbf3df', line: '#d5ddd5', white: '#ffffff',
    muted: '#5e6f64', danger: '#b3261e', dangerSoft: '#fbeceb', blue: '#2f5f8f',
    blueSoft: '#eaf1f8', leaf: '#3b8a5c', leafLight: '#a9d3b8', dry: '#a9743a',
    gray: '#9aa7a0', grayDark: '#75837b', brown: '#7a5a3a', water: '#3f8fc4',
    waterSoft: '#dbeef8', sky: '#eef5ef', purple: '#6d5a8c', purpleSoft: '#f0ecf6'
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
  const deer = (cx, cy, s = 1, fill = C.brown) =>
    `<g transform="translate(${cx},${cy}) scale(${s})" fill="${fill}">` +
      `<ellipse cx="0" cy="4" rx="28" ry="14"/>` +
      `<path d="M18 -2 C28 -4 34 -10 34 -18 L27 -20 C26 -12 22 -8 16 -8Z"/>` +
      `<path d="M29 -18 l-4 -14 m4 14 l6 -13 m-8 4 l-7 -8 m11 6 l7 -8" fill="none" stroke="${fill}" stroke-width="4" stroke-linecap="round"/>` +
      `<path d="M-18 12 l-5 26 m10 -24 l4 24 m12 -24 l2 25 m8 -27 l-2 25" fill="none" stroke="${fill}" stroke-width="5" stroke-linecap="round"/>` +
      `<path d="M-26 0 q-12 -6 -15 3" fill="none" stroke="${fill}" stroke-width="4" stroke-linecap="round"/>` +
    `</g>`;
  const bird = (cx, cy, s = 1, fill = C.green) =>
    `<g transform="translate(${cx},${cy}) scale(${s})" fill="${fill}">` +
      `<ellipse cx="0" cy="4" rx="24" ry="13"/>` +
      `<circle cx="18" cy="-6" r="9"/>` +
      `<path d="M26 -5 l14 3 l-14 4Z"/>` +
      `<path d="M-8 -4 q16 -14 28 -2 q-18 4 -28 2Z" fill="${C.leafLight}"/>` +
      `<path d="M-20 10 l-16 10 l20 -2Z"/>` +
      `<path d="M-2 15 l-2 16 m10 -15 l4 15" fill="none" stroke="${fill}" stroke-width="3" stroke-linecap="round"/>` +
    `</g>`;
  const paw = (cx, cy, s = 1, fill = C.brown) =>
    `<g transform="translate(${cx},${cy}) scale(${s})" fill="${fill}">` +
      `<ellipse cx="0" cy="8" rx="13" ry="10"/>` +
      `<ellipse cx="-15" cy="-6" rx="5" ry="7" transform="rotate(-25 -15 -6)"/>` +
      `<ellipse cx="-5" cy="-14" rx="5" ry="7"/>` +
      `<ellipse cx="7" cy="-14" rx="5" ry="7"/>` +
      `<ellipse cx="17" cy="-6" rx="5" ry="7" transform="rotate(25 17 -6)"/>` +
    `</g>`;
  const tree = (cx, baseY, s = 1) =>
    `<g transform="translate(${cx},${baseY}) scale(${s})">` +
      `<rect x="-3" y="-28" width="6" height="28" rx="2" fill="${C.brown}"/>` +
      `<path d="M0 -70 L22 -32 L10 -32 L26 -8 L-26 -8 L-10 -32 L-22 -32 Z" fill="${C.leaf}"/>` +
    `</g>`;
  const label = (b, px, py, text, size = 13, fill = C.ink, anchor = 'start', weight = 650) => {
    b += t(px, py, text, size, weight, fill, anchor);
  };

  /* ============================================================
     1. REGISTROS: avistamiento, indicio y registro en rodal
     ============================================================ */
  const bioRegistro = (function () {
    const w = 920, h = 330;
    let b = '';
    const cards = [
      ['Avistamiento', 'Viste al animal vivo', C.green, C.soft],
      ['Indicio', 'Hallaste evidencia', C.gold, C.goldSoft],
      ['Registro en el rodal', 'Queda para riqueza y CSV', C.blue, C.blueSoft]
    ];
    cards.forEach((c, i) => {
      const px = 14 + i * 302, pw = 290, py = 18, ph = 274;
      b += rect(px, py, pw, ph, C.white, C.line, 2, 18);
      b += rect(px, py, pw, 46, c[2], c[2], 0, 16);
      b += circ(px + 26, py + 23, 14, '#ffffff');
      b += t(px + 26, py + 28, String(i + 1), 15, 800, c[2], 'middle');
      b += t(px + 48, py + 29, c[0], 16, 800, C.white);
      b += rect(px + 12, py + 58, pw - 24, 130, c[3], c[3], 1, 12);
      const gx = px + 24, gy = py + 68;
      if (i === 0) {
        b += path(`M${gx} ${gy + 98} Q${gx + 100} ${gy + 34} ${gx + 242} ${gy + 86} V${gy + 108} H${gx} Z`, C.accent, 2, C.leafLight);
        b += tree(gx + 54, gy + 84, .65);
        b += tree(gx + 196, gy + 82, .72);
        b += deer(gx + 124, gy + 70, .85, C.brown);
        b += bird(gx + 188, gy + 28, .45, C.blue);
        b += rect(gx + 34, gy + 88, 180, 20, C.white, C.white, 0, 10);
        b += t(gx + 124, gy + 102, 'individuos · parvada · cría', 10.5, 650, C.ink, 'middle');
      } else if (i === 1) {
        b += path(`M${gx} ${gy + 96} Q${gx + 90} ${gy + 72} ${gx + 242} ${gy + 96} V${gy + 108} H${gx} Z`, C.dry, 2, C.soil || C.goldSoft);
        b += paw(gx + 56, gy + 76, 1.05, C.brown);
        b += paw(gx + 124, gy + 88, .85, C.brown);
        b += `<ellipse cx="${gx + 196}" cy="${gy + 88}" rx="20" ry="9" fill="${C.brown}" opacity=".8"/>`;
        b += `<ellipse cx="${gx + 208}" cy="${gy + 80}" rx="8" ry="5" fill="${C.brown}" opacity=".8"/>`;
        b += rect(gx + 22, gy + 88, 196, 20, C.white, C.white, 0, 10);
        b += t(gx + 120, gy + 102, 'huella · rasgo · restos · piel · heces', 10, 650, C.ink, 'middle');
      } else {
        b += rect(gx + 70, gy + 4, 102, 102, C.white, C.blue, 2.5, 12);
        b += t(gx + 121, gy + 30, 'Predio · Rodal', 11.5, 750, C.blue, 'middle');
        b += t(gx + 121, gy + 49, 'Especie', 11, 600, C.ink, 'middle');
        b += t(gx + 121, gy + 67, 'Fecha · hora', 11, 600, C.ink, 'middle');
        b += t(gx + 121, gy + 85, 'GPS · foto', 11, 600, C.ink, 'middle');
        b += rect(gx + 88, gy + 106, 66, 18, C.green, C.green, 0, 9);
        b += t(gx + 121, gy + 119, 'Riqueza', 11, 750, C.white, 'middle');
      }
      b += t(px + 16, py + 214, c[1], 13, 700, c[2]);
      b += t(px + 16, py + 236, i === 0 ? 'Tipo: avistamiento' : i === 1 ? 'Tipo: indicio + subtipo' : 'Unidad mínima: rodal', 12.5, 500, C.muted);
      b += t(px + 16, py + 256, i === 2 ? 'Riqueza, Shannon y Pielou' : 'Con fecha, hora y nota', 12.5, 500, C.muted);
    });
    b += t(16, 316, 'La foto y la coordenada son opcionales, pero fortalecen la evidencia; si no sabes la especie, descríbela.', 12.5, 600, C.ink);
    return svg(w, h, b, 'Registros de biodiversidad: avistamiento, indicio y registro asociado al rodal');
  })();

  /* ============================================================
     2. IDENTIFICADOR GUIADO (5 pasos)
     ============================================================ */
  const bioIdentificador = (function () {
    const w = 920, h = 250;
    let b = '';
    const steps = [
      ['1', 'Grupo', 'Ave · mamífero · reptil'],
      ['2', 'Tamaño', 'Pequeño · mediano · grande'],
      ['3', 'Ambiente', 'Templado · encinar · seco · ripario'],
      ['4', 'Actividad', 'Diurno · nocturno · posado'],
      ['5', 'Evidencia', 'Avistamiento o indicio']
    ];
    const cw = 158, gap = 14, x0 = 16, y0 = 24;
    steps.forEach((s, i) => {
      const cx = x0 + i * (cw + gap);
      b += rect(cx, y0, cw, 138, C.white, C.line, 2, 16);
      b += circ(cx + 26, y0 + 26, 15, i % 2 ? C.gold : C.green);
      b += t(cx + 26, y0 + 31, s[0], 15, 800, C.white, 'middle');
      b += t(cx + 16, y0 + 64, s[1], 16, 800, C.ink);
      const ws = s[2].match(/.{1,20}(\s|$)/g) || [s[2]];
      ws.forEach((ln, j) => b += t(cx + 16, y0 + 88 + j * 18, ln.trim(), 11.5, 500, C.muted));
      if (i < steps.length - 1) b += arrow(cx + cw + 1, y0 + 69, cx + cw + gap - 2, y0 + 69, C.gold, 3);
    });
    // resultado
    const rx = x0 + 5 * (cw + gap);
    b += rect(rx, y0, 112, 138, C.green, C.green, 2, 16);
    b += t(rx + 56, y0 + 40, 'Hasta 8', 15, 800, C.white, 'middle');
    b += t(rx + 56, y0 + 64, 'especies', 13, 700, C.white, 'middle');
    b += t(rx + 56, y0 + 84, 'probables', 13, 700, C.white, 'middle');
    b += arrow(rx + 56, y0 + 96, rx + 56, y0 + 114, C.goldSoft, 3);
    b += t(rx + 56, y0 + 130, 'ficha', 12, 750, C.goldSoft, 'middle');
    // cinta inferior
    b += rect(16, 184, 888, 46, C.soft, C.soft, 0, 14);
    b += t(36, 213, 'Responde con lo que observaste; si dudas, describe la evidencia y registra la especie como probable.', 13, 650, C.ink);
    return svg(w, h, b, 'Identificador guiado de fauna: grupo, tamaño, ambiente, actividad y evidencia, con hasta ocho especies probables');
  })();

  /* ============================================================
     3. ANATOMÍA DE UNA FICHA DE ESPECIE
     ============================================================ */
  const bioFicha = (function () {
    const w = 920, h = 330;
    let b = '';
    b += rect(14, 16, 440, 294, C.white, C.line, 2, 18);
    b += rect(30, 32, 150, 122, C.soft, C.soft, 1, 12);
    b += deer(104, 108, 1.05, C.brown);
    b += t(200, 58, 'Nombre común', 17, 800, C.ink);
    b += t(200, 80, 'Nombre científico', 13, 600, C.muted);
    b += rect(200, 94, 86, 24, '#e6f4ea', '#b9e0c5', 1, 12);
    b += t(243, 111, 'NOM-059', 11.5, 750, '#1f6b3a', 'middle');
    b += rect(294, 94, 76, 24, C.blueSoft, '#b9cfe5', 1, 12);
    b += t(332, 111, 'UICN', 11.5, 750, C.blue, 'middle');
    b += t(200, 142, 'Tamaño · altitud', 12.5, 600, C.ink);
    b += t(34, 188, 'Rasgos de identificación', 14, 750, C.green);
    for (let k = 0; k < 3; k++) {
      b += circ(42, 207 + k * 22, 3.5, C.gold);
      b += line(54, 207 + k * 22, 190 + (k % 2) * 40, 207 + k * 22, C.line, 5);
    }
    b += t(34, 286, 'Hábitat, huella, actividad y notas de campo', 12.5, 600, C.muted);
    // panel de llamadas
    const calls = [
      ['Ilustración', 'silueta original offline', 176, 88],
      ['Nombre y ciencia', 'evita confundir especies', 292, 70],
      ['Estatus', 'NOM-059 e UICN orientativos', 292, 106],
      ['Rasgos', 'diagnóstico en campo', 448, 194],
      ['Registrar', 'abre el formulario precargado', 448, 268]
    ];
    calls.forEach((c) => {
      b += rect(500, c[3] - 20, 396, 42, C.white, C.line, 2, 12);
      b += circ(522, c[3] + 1, 6, C.gold);
      b += t(538, c[3] + 6, c[0] + ': ', 13, 750, C.ink);
      b += t(538 + c[0].length * 7.5 + 4, c[3] + 6, c[1], 12.5, 500, C.muted);
    });
    b += t(16, 324, 'Cada ficha enlaza la identificación con el registro en el rodal; la evidencia se guarda sin conexión.', 12.5, 600, C.ink);
    return svg(w, h, b, 'Anatomía de una ficha de especie: ilustración, nombre, estatus, rasgos y botón para registrar');
  })();

  /* ============================================================
     4. TERRITORIO: zonas UTM y coordenadas
     ============================================================ */
  const bioTerritorio = (function () {
    const w = 920, h = 390;
    let b = '';
    b += rect(14, 14, 892, 362, C.white, C.line, 2, 18);
    // mapa esquemático de México / SMO
    b += rect(28, 34, 430, 304, C.soft, C.soft, 1, 14);
    b += path('M64 126 Q110 84 168 92 Q206 74 244 92 Q292 80 326 106 Q382 104 414 138 Q430 168 408 190 Q360 188 330 214 Q300 246 260 258 Q222 276 184 252 Q148 244 122 214 Q84 194 64 126 Z', C.green, 2.5, '#e3efe6');
    b += t(138, 212, 'México', 16, 750, C.green, 'middle');
    // SMO
    b += path('M164 122 Q206 156 258 198 Q294 224 320 246', C.gold, 7, 'none', '');
    b += t(156, 108, 'Sierra Madre Occidental', 12.5, 750, C.gold);
    // paralelos/meridianos
    b += line(284, 42, 284, 330, C.blue, 3, '9 6');
    b += rect(266, 38, 38, 18, C.soft, C.soft, 0, 9);
    b += t(285, 51, '108°W', 11.5, 750, C.blue, 'middle');
    b += t(156, 62, 'Zona 12N', 14, 800, C.blue, 'middle');
    b += t(156, 80, '114°W – 108°W', 11.5, 600, C.muted, 'middle');
    b += t(362, 62, 'Zona 13N', 14, 800, C.blue, 'middle');
    b += t(362, 80, '108°W – 102°W', 11.5, 600, C.muted, 'middle');
    b += t(62, 100, 'Oeste', 11.5, 600, C.muted);
    b += t(424, 100, 'Este', 11.5, 600, C.muted, 'end');
    b += t(242, 306, 'Chihuahua · Durango · Sinaloa', 12.5, 700, C.ink, 'middle');
    // panel conversión
    b += rect(480, 34, 410, 304, C.white, C.line, 2, 14);
    b += t(504, 66, 'Una coordenada, tres formatos', 16, 800, C.ink);
    b += rect(502, 84, 366, 52, C.soft, C.soft, 0, 12);
    b += t(520, 106, 'Decimal', 11.5, 750, C.green);
    b += t(520, 126, '29.2411, -108.1733', 15, 700, C.ink);
    b += arrow(684, 140, 684, 154, C.gold, 3);
    b += rect(502, 162, 366, 52, C.goldSoft, C.goldSoft, 0, 12);
    b += t(520, 184, 'Grados / minutos / segundos', 11.5, 750, C.gold);
    b += t(520, 204, "29°14'28\"N  108°10'24\"W", 14, 700, C.ink);
    b += arrow(684, 218, 684, 232, C.gold, 3);
    b += rect(502, 240, 366, 64, C.blueSoft, C.blueSoft, 0, 12);
    b += t(520, 262, 'UTM · WGS84', 11.5, 750, C.blue);
    b += t(520, 283, 'Zona 12N al oeste de 108°W', 13.5, 700, C.ink);
    b += t(520, 300, 'Zona 13N al este de 108°W', 13.5, 700, C.ink);
    b += t(504, 326, 'La app sugiere la zona y permite convertir y copiar.', 12, 600, C.muted);
    b += t(16, 370, 'Territorio reúne conversión de coordenadas, pisos altitudinales, regiones y especies probables por ambiente.', 12.5, 600, C.ink);
    return svg(w, h, b, 'Territorio: mapa esquemático con zonas UTM 12N y 13N separadas por el meridiano 108°W y conversión de coordenadas');
  })();

  /* ============================================================
     5. PISOS ALTITUDINALES
     ============================================================ */
  const bioPisos = (function () {
    const w = 920, h = 380;
    let b = '';
    b += rect(14, 14, 892, 354, C.white, C.line, 2, 18);
    // perfil de montaña a la derecha
    b += path('M520 328 Q600 270 670 236 Q748 190 812 202 Q860 210 892 244 V328 Z', C.accent, 2.5, '#e3efe6');
    b += path('M520 328 Q640 286 748 258 Q824 238 892 268 V328 Z', C.accent, 1.5, C.soft);
    // árboles de referencia en el perfil
    [610, 688, 766, 840].forEach((px, i) => {
      b += tree(px, 296 - i * 18, .55 + i * .05);
    });
    b += t(706, 52, 'Pisos altitudinales de la Sierra Madre Occidental', 16, 800, C.ink, 'middle');
    b += t(706, 72, 'La altitud orienta el ambiente y las especies probables', 12.5, 600, C.muted, 'middle');
    const bands = [
      ['0–600 m', 'Selva baja caducifolia y matorral espinoso', '#e8f0d9'],
      ['600–1,200 m', 'Selva seca, encino bajo y cañadas', '#dcebcf'],
      ['1,200–1,800 m', 'Bosque de encino y pino-encino bajo', '#c8e0c2'],
      ['1,800–2,500 m', 'Bosque de pino y pino-encino', '#a9d3b8'],
      ['2,500–3,200 m', 'Pino de altura y oyamel', '#8cc3a5'],
      ['Más de 3,200 m', 'Pastizal de cima y roca', '#d9d2c4']
    ];
    bands.forEach((bd, i) => {
      const y = 86 + i * 38;
      b += rect(34, y, 210, 32, bd[2], bd[2], 0, 8);
      b += t(48, y + 21, bd[0], 12.5, 800, C.ink);
      b += line(248, y + 16, 270, y + 16, C.green, 2, '4 4');
      b += t(280, y + 21, bd[1], 12.5, 650, C.ink);
    });
    // eje de altitud
    b += line(52, 326, 250, 326, C.ink, 2);
    b += t(52, 344, '0 m', 11, 650, C.muted);
    b += t(250, 344, '3,200+ m', 11, 650, C.muted, 'end');
    b += t(16, 358, 'Elige el ambiente y la altitud para ver especies probables; los pisos son orientativos.', 12.5, 600, C.ink);
    return svg(w, h, b, 'Pisos altitudinales de la Sierra Madre Occidental: selva baja, selva seca, encino, pino-encino, pino de altura y pastizal de cima');
  })();

  /* ============================================================
     6. NOM-059: CATEGORÍAS DE RIESGO
     ============================================================ */
  const bioNomCategorias = (function () {
    const w = 920, h = 330;
    let b = '';
    b += rect(14, 14, 892, 302, C.white, C.line, 2, 18);
    b += t(34, 46, 'NOM-059-SEMARNAT-2026 · Lista de Especies en Riesgo', 16, 800, C.ink);
    b += t(34, 68, '2,759 taxa en la Lista 2026; una especie puede no estar listada y una subespecie sí.', 12.5, 600, C.muted);
    const cats = [
      ['E', 'Probablemente extinta', 'en el medio silvestre', '47', C.grayDark, '#eef0f2'],
      ['P', 'En peligro', 'de extinción', '599', C.danger, C.dangerSoft],
      ['A', 'Amenazada', 'riesgo a mediano plazo', '943', C.gold, C.goldSoft],
      ['Pr', 'Protección', 'especial', '1,170', C.green, C.soft]
    ];
    cats.forEach((c, i) => {
      const px = 30 + i * 218, pw = 202, py = 88, ph = 196;
      b += rect(px, py, pw, ph, c[5], c[5], 1, 16);
      b += circ(px + 38, py + 40, 28, c[4]);
      b += t(px + 38, py + 51, c[0], 26, 800, C.white, 'middle');
      b += t(px + 78, py + 34, c[3], 28, 800, c[4]);
      b += t(px + 78, py + 52, 'taxa', 12, 650, C.muted);
      b += t(px + 18, py + 104, c[1], 14.5, 750, C.ink);
      b += t(px + 18, py + 126, c[2], 13.5, 600, C.ink);
      b += rect(px + 18, py + 148, pw - 36, 28, C.white, C.line, 1, 14);
      b += t(px + pw / 2, py + 166, ['Justificación plena', 'Riesgo de desaparecer', 'Podría llegar a P', 'Requiere protección'][i], 11, 700, c[4], 'middle');
    });
    b += t(34, 304, 'La categoría orienta la decisión de manejo; verifica siempre la ficha y la versión vigente antes de usarla en un trámite.', 12, 600, C.muted);
    return svg(w, h, b, 'Categorías de riesgo de la NOM-059 2026: E, P, A y Pr con conteos de taxa');
  })();

  /* ============================================================
     7. MÉTODO DE EVALUACIÓN DEL RIESGO (MER)
     ============================================================ */
  const bioMer = (function () {
    const w = 920, h = 320;
    let b = '';
    b += rect(14, 14, 892, 292, C.white, C.line, 2, 18);
    b += t(34, 46, '¿Cómo se evalúa el riesgo de extinción?', 16, 800, C.ink);
    b += t(34, 68, 'MER · Anexo I para fauna, hongos e invertebrados; MER-Plantas · Anexo II para plantas', 12.5, 600, C.muted);
    const crit = [
      ['A', 'Distribución', '¿Qué tan amplia es en México?'],
      ['B', 'Hábitat', '¿Hostil, intermedio o propicio?'],
      ['C', 'Vulnerabilidad', 'Historia de vida y demografía'],
      ['D', 'Impacto humano', 'Asentamientos, uso, comercio']
    ];
    crit.forEach((c, i) => {
      const px = 34 + i * 158, py = 92, pw = 144, ph = 116;
      b += rect(px, py, pw, ph, C.soft, C.line, 2, 14);
      b += circ(px + 26, py + 26, 16, C.green);
      b += t(px + 26, py + 32, c[0], 16, 800, C.white, 'middle');
      b += t(px + 50, py + 26, c[1], 11.5, 750, C.ink);
      const ws = c[2].match(/.{1,20}(\s|$)/g) || [c[2]];
      ws.forEach((ln, j) => b += t(px + 12, py + 60 + j * 17, ln.trim(), 11, 500, C.muted));
    });
    // suma
    b += arrow(670, 150, 704, 150, C.gold, 3);
    b += circ(738, 150, 30, C.gold);
    b += t(738, 146, 'Σ', 24, 800, C.white, 'middle');
    b += t(738, 166, 'puntaje', 10.5, 700, C.white, 'middle');
    b += arrow(772, 150, 802, 150, C.gold, 3);
    // categorías
    const out = [
      ['P', '12–14 pts', C.danger, C.dangerSoft],
      ['A', '10–11 pts', C.gold, C.goldSoft],
      ['Pr', '<10 pts · argumentar', C.green, C.soft]
    ];
    out.forEach((o, i) => {
      const py = 86 + i * 48;
      b += rect(806, py, 86, 42, o[3], o[3], 1, 12);
      b += circ(826, py + 21, 14, o[2]);
      b += t(826, py + 26, o[0], 13.5, 800, C.white, 'middle');
      const ws = o[1].match(/.{1,14}(\s|$)/g) || [o[1]];
      ws.forEach((ln, j) => b += t(848, py + 18 + j * 13, ln.trim(), 9.5, 700, o[2]));
    });
    b += rect(34, 226, 858, 52, C.goldSoft, C.goldSoft, 0, 14);
    b += t(50, 250, 'E (probablemente extinta) se asigna por justificación plena; Pr se argumenta; en plantas el puntaje se normaliza y hay vías directas.', 12, 650, C.ink);
    b += t(50, 268, 'La norma se centra en criterios y método; la Lista de Especies en Riesgo se publica por acuerdo de la SEMARNAT.', 11.5, 600, C.muted);
    return svg(w, h, b, 'Método de evaluación del riesgo de extinción: criterios A a D, suma de puntaje y categorías P, A y Pr');
  })();

  window.BIO_ESQUEMAS = {
    bioRegistro: bioRegistro,
    bioIdentificador: bioIdentificador,
    bioFicha: bioFicha,
    bioTerritorio: bioTerritorio,
    bioPisos: bioPisos,
    bioNomCategorias: bioNomCategorias,
    bioMer: bioMer
  };
})();
