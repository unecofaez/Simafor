/* Exportación del informe MRV a Excel (.xlsx) 100 % en el dispositivo.
 *
 * Recorre el documento renderizado (#report .sheet) y construye un libro
 * Office Open XML con una hoja por cada sección del informe: portada, datos
 * generales, volumen autorizado, matriz, gráficas, MRV, croquis, sanidad,
 * respaldo de la autorización y anexos. Convierte tablas, indicadores, pares
 * clave/valor, listas, textos y datos de gráficas a filas de Excel.
 *
 * Depende de JSZip (vendor/shpjs/jszip.min.js) y funciona sin conexión.
 */
(function () {
  'use strict';

  var MAX_SHEET = 31;
  var NUM_RE = /^-?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?$/;

  function clean(s) {
    return String(s == null ? '' : s)
      .replace(/\u00a0/g, ' ')
      .replace(/[\u200b-\u200d\ufeff]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }
  function textOf(el) {
    if (!el) return '';
    var t = typeof el.innerText === 'string' ? el.innerText : el.textContent;
    return clean(t);
  }
  function xmlEsc(s) {
    return String(s == null ? '' : s)
      .replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&apos;');
  }
  function colLetter(n) {
    var s = '';
    while (n > 0) {
      var m = (n - 1) % 26;
      s = String.fromCharCode(65 + m) + s;
      n = Math.floor((n - 1) / 26);
    }
    return s || 'A';
  }
  function numCell(s) {
    var t = clean(s);
    if (!NUM_RE.test(t)) return null;
    var v = Number(t.replace(/,/g, ''));
    return isFinite(v) ? v : null;
  }
  function slug(s) {
    return String(s || 'x').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 70) || 'x';
  }

  /* ---------------- extracción desde el DOM del informe ---------------- */
  function pushRow(rows, cells, kind) {
    var c = (cells || []).map(function (x) { return clean(x); });
    while (c.length > 1 && c[c.length - 1] === '') c.pop();
    if (!c.length || c.every(function (x) { return x === ''; })) return;
    rows.push({ cells: c, kind: kind || 'body' });
  }

  function extractTable(table, rows) {
    Array.prototype.forEach.call(table.querySelectorAll('tr'), function (tr) {
      if (tr.closest('table') !== table) return;
      var cells = [];
      Array.prototype.forEach.call(tr.children, function (td) {
        var tag = td.tagName ? td.tagName.toLowerCase() : '';
        if (tag !== 'td' && tag !== 'th') return;
        var txt = textOf(td);
        if (!txt && td.querySelector('img')) txt = '[Fotografía de evidencia]';
        cells.push(txt);
        var span = Math.max(1, parseInt(td.getAttribute('colspan') || '1', 10) || 1);
        for (var k = 1; k < span; k++) cells.push('');
      });
      if (!cells.length) return;
      var inHead = !!tr.closest('thead');
      var isTotal = tr.classList.contains('total');
      pushRow(rows, cells, isTotal ? 'total' : inHead ? 'header' : 'body');
    });
  }

  function extractCards(box, rows) {
    var cards = box.querySelectorAll('.card');
    if (!cards.length) return;
    pushRow(rows, ['Indicador', 'Valor', 'Unidad', 'Detalle'], 'header');
    Array.prototype.forEach.call(cards, function (cd) {
      pushRow(rows, [
        textOf(cd.querySelector('.lab')),
        textOf(cd.querySelector('.big')),
        textOf(cd.querySelector('.unit')),
        textOf(cd.querySelector('.sub'))
      ], 'card');
    });
  }

  function extractDl(dl, rows) {
    var pending = '';
    Array.prototype.forEach.call(dl.children, function (ch) {
      var tag = ch.tagName ? ch.tagName.toLowerCase() : '';
      if (tag === 'dt') pending = textOf(ch);
      else if (tag === 'dd') { pushRow(rows, [pending, textOf(ch)], 'kv'); pending = ''; }
    });
    if (pending) pushRow(rows, [pending, ''], 'kv');
  }

  function extractSvg(svg, rows) {
    var texts = [];
    Array.prototype.forEach.call(svg.querySelectorAll('text'), function (t) {
      var v = textOf(t);
      if (v) texts.push(v);
    });
    if (!texts.length) {
      var all = textOf(svg);
      if (all) texts.push(all);
    }
    if (texts.length) pushRow(rows, ['Datos del gráfico', texts.join(' · ')], 'note');
  }

  function rowKindForText(kind) { return kind || 'body'; }

  function extractRowsFromSheet(section) {
    var rows = [];

    function walk(el) {
      if (!el || el.nodeType !== 1) return;
      var tag = el.tagName ? el.tagName.toLowerCase() : '';
      var cl = el.classList || { contains: function () { return false; } };
      if (cl.contains('no-print') || tag === 'script' || tag === 'style' || tag === 'button' || tag === 'input' || tag === 'select' || tag === 'option') return;
      if (tag === 'table') { extractTable(el, rows); return; }
      if (cl.contains('cards')) { extractCards(el, rows); return; }
      if (cl.contains('card')) {
        pushRow(rows, ['Indicador', 'Valor', 'Unidad', 'Detalle'], 'header');
        pushRow(rows, [textOf(el.querySelector('.lab')), textOf(el.querySelector('.big')), textOf(el.querySelector('.unit')), textOf(el.querySelector('.sub'))], 'card');
        return;
      }
      if (tag === 'dl') { extractDl(el, rows); return; }
      if (cl.contains('kvrow')) {
        Array.prototype.forEach.call(el.children, walk);
        return;
      }
      if (cl.contains('kv')) {
        var ks = el.querySelector('span'), vs = el.querySelector('b');
        pushRow(rows, [textOf(ks), textOf(vs)], 'kv');
        return;
      }
      if (cl.contains('shead')) {
        var sh = el.querySelector('h2, h1, h3');
        var hint = el.querySelector('.hint');
        if (sh) pushRow(rows, [textOf(sh)], 'title');
        if (hint) pushRow(rows, [textOf(hint)], 'subtitle');
        return;
      }
      if (cl.contains('signgrid')) {
        pushRow(rows, ['Firma', 'Rol', 'Cargo / nombre', 'Nota'], 'header');
        Array.prototype.forEach.call(el.querySelectorAll('.sign'), function (sg) {
          pushRow(rows, [
            textOf(sg.querySelector('.role')),
            textOf(sg.querySelector('.cargo')),
            textOf(sg.querySelector('.line')),
            textOf(sg.querySelector('.cap'))
          ], 'body');
        });
        return;
      }
      if (cl.contains('chartbox')) {
        var h4 = el.querySelector('h4');
        if (h4) pushRow(rows, [textOf(h4)], 'section');
        var svg = el.querySelector('svg');
        if (svg) extractSvg(svg, rows);
        Array.prototype.forEach.call(el.children, function (ch) {
          if (ch === h4 || ch === svg || (ch.tagName && ch.tagName.toLowerCase() === 'svg')) return;
          walk(ch);
        });
        return;
      }
      if (tag === 'svg') { extractSvg(el, rows); return; }
      if (tag === 'h1') { pushRow(rows, [textOf(el)], 'title'); return; }
      if (tag === 'h2' || tag === 'h3' || tag === 'h4') { pushRow(rows, [textOf(el)], 'section'); return; }
      if (tag === 'p' || cl.contains('note') || cl.contains('callout') || cl.contains('disclaimer') || cl.contains('ssub') || cl.contains('muted') || cl.contains('legend')) {
        var pt = textOf(el);
        if (pt) pushRow(rows, [pt], (cl.contains('note') || cl.contains('disclaimer') || cl.contains('ssub') || cl.contains('legend')) ? 'note' : 'body');
        return;
      }
      if (tag === 'ul' || tag === 'ol') {
        Array.prototype.forEach.call(el.children, function (li) {
          if (li.tagName && li.tagName.toLowerCase() === 'li') {
            var lt = textOf(li);
            if (lt) pushRow(rows, [lt], 'body');
          }
        });
        return;
      }
      if (tag === 'img') {
        pushRow(rows, ['[Imagen]', el.getAttribute('alt') || 'Evidencia'], 'note');
        return;
      }
      if (tag === 'br' || cl.contains('bar')) return;
      if (tag === 'dt' || tag === 'dd') { pushRow(rows, [textOf(el)], 'kv'); return; }
      if (el.children && el.children.length) {
        Array.prototype.forEach.call(el.children, walk);
        return;
      }
      var t = textOf(el);
      if (t) pushRow(rows, [t], rowKindForText('body'));
    }

    Array.prototype.forEach.call(section.children || [], walk);
    if (!rows.length) {
      var fallback = textOf(section);
      if (fallback) pushRow(rows, [fallback], 'body');
    }
    return rows;
  }

  function sheetNameFor(section, idx, used) {
    var raw = '';
    if (section.classList && section.classList.contains('cover')) raw = 'Portada';
    else {
      var h = section.querySelector('.shead h2, h1, h2, h3');
      raw = textOf(h);
    }
    raw = raw.replace(/[\[\]:*?\/\\]/g, ' ').replace(/\s+/g, ' ').trim();
    if (!raw) raw = 'Sección ' + (idx + 1);
    raw = raw.slice(0, MAX_SHEET).trim();
    var name = raw;
    var n = 2;
    while (used[name.toLowerCase()]) {
      var suffix = ' (' + n + ')';
      name = raw.slice(0, MAX_SHEET - suffix.length).trim() + suffix;
      n++;
    }
    used[name.toLowerCase()] = true;
    return name;
  }

  /* ---------------- generación OOXML ---------------- */
  var STYLES = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
    '<numFmts count="1"><numFmt numFmtId="164" formatCode="#,##0.###"/></numFmts>' +
    '<fonts count="10">' +
      '<font><sz val="10"/><color rgb="FF1F2A24"/><name val="Segoe UI"/></font>' +
      '<font><b/><sz val="16"/><color rgb="FF1F4E3D"/><name val="Segoe UI"/></font>' +
      '<font><i/><sz val="9"/><color rgb="FF6E786F"/><name val="Segoe UI"/></font>' +
      '<font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Segoe UI"/></font>' +
      '<font><b/><sz val="9"/><color rgb="FFFFFFFF"/><name val="Segoe UI"/></font>' +
      '<font><b/><sz val="9"/><color rgb="FF1F4E3D"/><name val="Segoe UI"/></font>' +
      '<font><b/><sz val="9"/><color rgb="FFFFFFFF"/><name val="Segoe UI"/></font>' +
      '<font><i/><sz val="9"/><color rgb="FF6E786F"/><name val="Segoe UI"/></font>' +
      '<font><b/><sz val="12"/><color rgb="FF1F4E3D"/><name val="Segoe UI"/></font>' +
      '<font><b/><sz val="8"/><color rgb="FF1F4E3D"/><name val="Segoe UI"/></font>' +
    '</fonts>' +
    '<fills count="6">' +
      '<fill><patternFill patternType="none"/></fill>' +
      '<fill><patternFill patternType="gray125"/></fill>' +
      '<fill><patternFill patternType="solid"><fgColor rgb="FF1F4E3D"/><bgColor indexed="64"/></patternFill></fill>' +
      '<fill><patternFill patternType="solid"><fgColor rgb="FFE8F1E9"/><bgColor indexed="64"/></patternFill></fill>' +
      '<fill><patternFill patternType="solid"><fgColor rgb="FFF3F5F1"/><bgColor indexed="64"/></patternFill></fill>' +
      '<fill><patternFill patternType="solid"><fgColor rgb="FFFBF3DF"/><bgColor indexed="64"/></patternFill></fill>' +
    '</fills>' +
    '<borders count="2">' +
      '<border><left/><right/><top/><bottom/><diagonal/></border>' +
      '<border><left style="thin"><color rgb="FFD5DDD5"/></left><right style="thin"><color rgb="FFD5DDD5"/></right><top style="thin"><color rgb="FFD5DDD5"/></top><bottom style="thin"><color rgb="FFD5DDD5"/></bottom><diagonal/></border>' +
    '</borders>' +
    '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
    '<cellXfs count="15">' +
      '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>' +
      '<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>' +
      '<xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>' +
      '<xf numFmtId="0" fontId="3" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>' +
      '<xf numFmtId="0" fontId="4" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>' +
      '<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>' +
      '<xf numFmtId="164" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="top"/></xf>' +
      '<xf numFmtId="0" fontId="6" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>' +
      '<xf numFmtId="164" fontId="6" fillId="2" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="top"/></xf>' +
      '<xf numFmtId="0" fontId="5" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>' +
      '<xf numFmtId="0" fontId="7" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>' +
      '<xf numFmtId="0" fontId="8" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>' +
      '<xf numFmtId="0" fontId="9" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>' +
      '<xf numFmtId="0" fontId="2" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>' +
      '<xf numFmtId="0" fontId="0" fillId="4" borderId="0" xfId="0" applyFill="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>' +
    '</cellXfs>' +
    '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>' +
    '<dxfs count="0"/><tableStyles count="0" defaultTableStyle="TableStyleMedium2" defaultPivotStyle="PivotStyleLight16"/>' +
    '</styleSheet>';

  function styleForCell(kind, val) {
    var numeric = typeof val === 'number';
    if (kind === 'title') return 1;
    if (kind === 'subtitle') return 2;
    if (kind === 'section') return 3;
    if (kind === 'header') return 4;
    if (kind === 'total') return numeric ? 8 : 7;
    if (kind === 'note') return 10;
    if (kind === 'kv') return 9; /* primera celda; el valor usa 5/6 */
    if (kind === 'card') return 12;
    return numeric ? 6 : 5;
  }

  function cellXml(ref, val, style) {
    if (typeof val === 'number' && isFinite(val)) {
      return '<c r="' + ref + '" s="' + style + '"><v>' + String(val) + '</v></c>';
    }
    var s = clean(val);
    if (!s) return '';
    return '<c r="' + ref + '" s="' + style + '" t="inlineStr"><is><t xml:space="preserve">' + xmlEsc(s) + '</t></is></c>';
  }

  function sheetXml(rows) {
    var maxCols = 1;
    rows.forEach(function (r) { if (r.cells.length > maxCols) maxCols = r.cells.length; });
    var widths = new Array(maxCols).fill(10);
    rows.forEach(function (r) {
      if (r.cells.length === 1 && /^(title|section|subtitle|note)$/.test(r.kind)) return;
      r.cells.forEach(function (c, i) {
        var len = clean(c).length;
        if (len > widths[i]) widths[i] = Math.min(60, len + 2);
      });
    });
    rows.forEach(function (r) {
      if (r.cells.length === 1 && r.kind === 'body') widths[0] = Math.min(80, Math.max(widths[0], clean(r.cells[0]).length + 2));
    });

    var merges = [];
    var rowXml = '';
    rows.forEach(function (r, ri) {
      var rn = ri + 1;
      var single = r.cells.length === 1 && /^(title|section|subtitle|note)$/.test(r.kind) && maxCols > 1;
      var cells = '';
      r.cells.forEach(function (val, ci) {
        if (single && ci > 0) return;
        var style;
        if (r.kind === 'kv') style = ci === 0 ? 9 : (typeof numCell(val) === 'number' ? 6 : 5);
        else if (r.kind === 'card') style = ci === 0 ? 13 : ci === 1 ? 12 : 14;
        else {
          var v = (r.kind === 'header' || r.kind === 'section' || r.kind === 'title' || r.kind === 'subtitle' || r.kind === 'note' || r.kind === 'body') ? numCell(val) : null;
          if (r.kind === 'header' || r.kind === 'title' || r.kind === 'section' || r.kind === 'subtitle' || r.kind === 'note') {
            cells += cellXml(colLetter(ci + 1) + rn, val, styleForCell(r.kind, val));
            return;
          }
          if ((r.kind === 'body' || r.kind === 'total') && v !== null) {
            cells += cellXml(colLetter(ci + 1) + rn, v, styleForCell(r.kind, v));
            return;
          }
          style = styleForCell(r.kind, val);
        }
        cells += cellXml(colLetter(ci + 1) + rn, val, style);
      });
      if (!cells) return;
      rowXml += '<row r="' + rn + '">' + cells + '</row>';
      if (single) merges.push({ ref: 'A' + rn + ':' + colLetter(maxCols) + rn });
    });
    if (!rowXml) {
      rows = [{ cells: ['Sin datos'], kind: 'body' }];
      rowXml = '<row r="1"><c r="A1" s="5" t="inlineStr"><is><t>Sin datos</t></is></c></row>';
      maxCols = 1;
    }
    var cols = '';
    for (var i = 0; i < maxCols; i++) {
      cols += '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + Math.max(9, Math.round(widths[i])) + '" customWidth="1"/>';
    }
    var mergesXml = merges.length
      ? '<mergeCells count="' + merges.length + '">' + merges.map(function (m) { return '<mergeCell ref="' + m.ref + '"/>'; }).join('') + '</mergeCells>'
      : '';
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
      '<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>' +
      '<dimension ref="A1:' + colLetter(maxCols) + rows.length + '"/>' +
      '<sheetViews><sheetView showGridLines="0" workbookViewId="0"/></sheetViews>' +
      '<sheetFormatPr defaultRowHeight="15"/>' +
      '<cols>' + cols + '</cols>' +
      '<sheetData>' + rowXml + '</sheetData>' +
      mergesXml +
      '<pageMargins left="0.35" right="0.35" top="0.5" bottom="0.5" header="0.2" footer="0.2"/>' +
      '<pageSetup orientation="landscape" fitToWidth="1" fitToHeight="0"/>' +
      '</worksheet>';
  }

  function buildIndexRows(sheets, meta) {
    var rows = [];
    pushRow(rows, ['Control Forestal MX · Informe MRV'], 'title');
    pushRow(rows, ['Libro de Excel generado desde el informe' + (meta.tipo ? ' (' + meta.tipo + ')' : '')], 'subtitle');
    if (meta.predio) pushRow(rows, ['Predio', meta.predio], 'kv');
    if (meta.rodal) pushRow(rows, ['Rodal', meta.rodal], 'kv');
    if (meta.anualidad) pushRow(rows, ['Anualidad', meta.anualidad], 'kv');
    if (meta.marqueo) pushRow(rows, ['Marqueo', meta.marqueo], 'kv');
    if (meta.generado) pushRow(rows, ['Generado', meta.generado], 'kv');
    pushRow(rows, ['Hojas incluidas'], 'section');
    pushRow(rows, ['#', 'Hoja', 'Contenido'], 'header');
    var desc = {
      'Portada': 'Portada, datos del aprovechamiento, indicadores y contenido del informe'
    };
    sheets.forEach(function (sh, i) {
      pushRow(rows, [String(i + 1), sh.name, desc[sh.name] || 'Sección completa del informe con tablas, textos e indicadores'], 'body');
    });
    pushRow(rows, ['Nota', 'Todas las hojas se generaron sin conexión a partir del informe renderizado. Las gráficas y el croquis se incluyen como datos y textos; las imágenes y fotografías de evidencia se conservan en el informe HTML/PDF original.'], 'note');
    return rows;
  }

  function makeMeta(extra) {
    var m = Object.assign({}, extra || {});
    if (!m.generado) {
      try { m.generado = new Date().toLocaleString('es-MX'); } catch (e) { m.generado = new Date().toISOString(); }
    }
    if (!m.tipo) {
      var h1 = document.querySelector('#report .sheet h1');
      m.tipo = h1 ? textOf(h1) : 'Informe MRV';
    }
    return m;
  }

  async function buildWorkbook(reportEl, extraMeta) {
    reportEl = reportEl || document.getElementById('report');
    if (!reportEl) throw new Error('No se encontró el informe para exportar.');
    if (typeof JSZip === 'undefined') throw new Error('No está disponible el generador de Excel (JSZip). Recarga la app e intenta de nuevo.');
    var meta = makeMeta(extraMeta);
    var sections = Array.prototype.slice.call(reportEl.querySelectorAll('.sheet'));
    if (!sections.length) sections = [reportEl];
    var used = {};
    var sheets = sections.map(function (sec, i) {
      return { name: sheetNameFor(sec, i, used), rows: extractRowsFromSheet(sec) };
    });
    var indexName = 'Índice';
    var n = 2;
    while (used[indexName.toLowerCase()]) { indexName = 'Índice (' + n + ')'; n++; }
    used[indexName.toLowerCase()] = true;
    sheets.push({ name: indexName, rows: buildIndexRows(sheets, meta) });

    var wsXml = sheets.map(function (sh) { return sheetXml(sh.rows); });
    var sheetOverrides = sheets.map(function (sh, i) {
      return '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>';
    }).join('');
    var contentTypes = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
      '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
      '<Default Extension="xml" ContentType="application/xml"/>' +
      '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
      '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' +
      '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>' +
      '<Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>' +
      sheetOverrides + '</Types>';
    var rootRels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>' +
      '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>' +
      '<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>' +
      '</Relationships>';
    var nowIso = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
    var core = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:dcmitype="http://purl.org/dc/dcmitype/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">' +
      '<dc:title>' + xmlEsc('Informe MRV · ' + (meta.predio || 'Control Forestal MX')) + '</dc:title>' +
      '<dc:creator>Control Forestal MX</dc:creator><cp:lastModifiedBy>Control Forestal MX</cp:lastModifiedBy>' +
      '<dcterms:created xsi:type="dcterms:W3CDTF">' + nowIso + '</dcterms:created>' +
      '<dcterms:modified xsi:type="dcterms:W3CDTF">' + nowIso + '</dcterms:modified>' +
      '</cp:coreProperties>';
    var app = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties" xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes">' +
      '<Application>Control Forestal MX</Application><DocSecurity>0</DocSecurity><ScaleCrop>false</ScaleCrop>' +
      '<HeadingPairs><vt:vector size="2" baseType="variant"><vt:variant><vt:lpstr>Hojas</vt:lpstr></vt:variant><vt:variant><vt:i4>' + sheets.length + '</vt:i4></vt:variant></vt:vector></HeadingPairs>' +
      '<TitlesOfParts><vt:vector size="' + sheets.length + '" baseType="lpstr">' + sheets.map(function (sh) { return '<vt:lpstr>' + xmlEsc(sh.name) + '</vt:lpstr>'; }).join('') + '</vt:vector></TitlesOfParts>' +
      '<Company></Company><LinksUpToDate>false</LinksUpToDate><SharedDoc>false</SharedDoc><HyperlinksChanged>false</HyperlinksChanged><AppVersion>1.0</AppVersion>' +
      '</Properties>';
    var workbook = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
      '<bookViews><workbookView xWindow="0" yWindow="0" windowWidth="24000" windowHeight="14000"/></bookViews>' +
      '<sheets>' + sheets.map(function (sh, i) {
        return '<sheet name="' + xmlEsc(sh.name) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>';
      }).join('') + '</sheets>' +
      '<calcPr calcId="0"/></workbook>';
    var wbRels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      sheets.map(function (sh, i) {
        return '<Relationship Id="rId' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>';
      }).join('') +
      '<Relationship Id="rId' + (sheets.length + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' +
      '</Relationships>';

    var zip = new JSZip();
    zip.file('[Content_Types].xml', contentTypes);
    zip.folder('_rels').file('.rels', rootRels);
    zip.folder('docProps').file('core.xml', core);
    zip.folder('docProps').file('app.xml', app);
    zip.folder('xl').file('workbook.xml', workbook);
    zip.folder('xl').file('styles.xml', STYLES);
    zip.folder('xl').folder('_rels').file('workbook.xml.rels', wbRels);
    var wsFolder = zip.folder('xl').folder('worksheets');
    wsXml.forEach(function (xml, i) { wsFolder.file('sheet' + (i + 1) + '.xml', xml); });
    var blob = await zip.generateAsync({
      type: 'blob',
      mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      compression: 'DEFLATE',
      compressionOptions: { level: 6 }
    });

    var tipo = meta.tipo === 'anualidades' ? 'Por_Anualidades' : meta.tipo === 'anualidad' ? 'Anualidad_' + (meta.anualidad || '') :
      meta.tipo === 'marqueo' ? 'Marqueo_' + (meta.marqueo || '') : meta.rodal ? 'Rodal_' + meta.rodal : 'Rodal';
    var date = new Date().toISOString().slice(0, 10);
    var fileName = 'Informe_MRV_' + slug(meta.predio || 'predio') + '_' + slug(tipo) + '_' + date + '.xlsx';
    return { blob: blob, fileName: fileName, sheets: sheets.map(function (sh) { return sh.name; }), meta: meta };
  }

  function downloadBlob(blob, fileName) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { try { a.remove(); URL.revokeObjectURL(url); } catch (e) {} }, 1500);
  }

  async function exportReport(reportEl, meta) {
    var out = await buildWorkbook(reportEl, meta);
    downloadBlob(out.blob, out.fileName);
    return out;
  }

  window.INFORME_XLSX = {
    buildWorkbook: buildWorkbook,
    exportReport: exportReport,
    extractRowsFromSheet: extractRowsFromSheet,
    sheetNameFor: sheetNameFor,
    sheetXml: sheetXml,
    downloadBlob: downloadBlob
  };
})();
