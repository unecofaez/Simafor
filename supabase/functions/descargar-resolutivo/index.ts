/* Edge Function: descargar-resolutivo
 *
 * Descarga el PDF oficial de un resolutivo SEMARNAT desde el servidor de
 * Supabase y lo entrega a la app. Sirve para saltar el bloqueo CORS del
 * servidor de SEMARNAT y permitir "Descargar e importar PDF" desde el QR.
 *
 * Seguridad:
 *  - La plataforma de Supabase exige JWT de usuario (Verify JWT activado).
 *  - Solo se permiten URLs http/https del dominio oficial semarnat.gob.mx y sus
 *    subdominios, sin usuario/contraseña y en puertos estándar (80, 443, 8080, 8443).
 *  - Se validan todas las redirecciones (máximo 4).
 *  - Solo se devuelve contenido que empiece con %PDF- y pese <= 20 MB.
 *
 * Despliegue: ver DESPLIEGUE-GITHUB-SUPABASE.md (sección B.6.1).
 */

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
  'Access-Control-Max-Age': '86400'
};

const MAX_BYTES = 20 * 1024 * 1024;
const MAX_REDIRECTS = 4;
const ALLOWED_DOMAINS = ['semarnat.gob.mx'];
const ALLOWED_PORTS = new Set(['', '80', '443', '8080', '8443']);
const PDF_MAGIC = '%PDF-';

const ERROR_STATUS = {
  URL_REQUERIDA: 400,
  URL_INVALIDA: 400,
  URL_NO_PERMITIDA: 400,
  PDF_GRANDE: 413,
  NO_ES_PDF: 422,
  PDF_NO_ENCONTRADO: 404,
  DESCARGA_RECHAZADA: 502,
  DEMASIADAS_REDIRECCIONES: 502,
  TIEMPO_AGOTADO: 504,
  DESCARGA_FALLIDA: 502,
  METODO_NO_PERMITIDO: 405
};

function json(status, error, message) {
  return new Response(JSON.stringify({ error, message }), {
    status,
    headers: {
      ...CORS,
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    }
  });
}

function isAllowedHost(hostname) {
  const h = String(hostname || '').toLowerCase().replace(/\.$/, '');
  if (!h) return false;
  /* Sin IPs literales ni IPv6. */
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(h) || h.includes(':') || h.startsWith('[')) return false;
  return ALLOWED_DOMAINS.some((d) => h === d || h.endsWith('.' + d));
}

function validateUrl(raw) {
  let u;
  try {
    u = new URL(String(raw || '').trim());
  } catch (e) {
    return { error: 'URL_INVALIDA' };
  }
  if (u.protocol !== 'http:' && u.protocol !== 'https:') return { error: 'URL_NO_PERMITIDA' };
  if (u.username || u.password) return { error: 'URL_NO_PERMITIDA' };
  if (!ALLOWED_PORTS.has(u.port)) return { error: 'URL_NO_PERMITIDA' };
  if (!isAllowedHost(u.hostname)) return { error: 'URL_NO_PERMITIDA' };
  if (!u.pathname || u.pathname === '/') return { error: 'URL_NO_PERMITIDA' };
  return { url: u };
}

async function readLimited(res) {
  const declared = Number(res.headers.get('content-length') || 0);
  if (declared && declared > MAX_BYTES) throw { code: 'PDF_GRANDE' };
  if (!res.body) throw { code: 'DESCARGA_FALLIDA' };
  const reader = res.body.getReader();
  const chunks = [];
  let total = 0;
  while (true) {
    const part = await reader.read();
    if (part.done) break;
    const value = part.value;
    total += value.byteLength;
    if (total > MAX_BYTES) {
      try { await reader.cancel(); } catch (e) {}
      throw { code: 'PDF_GRANDE' };
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const c of chunks) {
    bytes.set(c, offset);
    offset += c.byteLength;
  }
  return bytes;
}

function looksLikePdf(bytes) {
  if (!bytes || bytes.length < PDF_MAGIC.length) return false;
  for (let i = 0; i < PDF_MAGIC.length; i++) {
    if (bytes[i] !== PDF_MAGIC.charCodeAt(i)) return false;
  }
  return true;
}

function fileNameFromUrl(finalUrl) {
  try {
    const u = new URL(finalUrl);
    let base = decodeURIComponent((u.pathname.split('/').pop() || '').trim());
    base = base.replace(/[^\w.\- ]+/g, '_').slice(0, 120);
    if (!base) base = 'resolutivo.pdf';
    if (!/\.pdf$/i.test(base)) base += '.pdf';
    return base;
  } catch (e) {
    return 'resolutivo.pdf';
  }
}

async function fetchPdf(rawUrl) {
  let current = String(rawUrl || '').trim();
  for (let i = 0; i <= MAX_REDIRECTS; i++) {
    const check = validateUrl(current);
    if (check.error) throw { code: check.error, message: 'La liga no es un PDF oficial permitido (semarnat.gob.mx, puerto 80/443/8080/8443).' };
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 25000);
    try {
      const res = await fetch(check.url.toString(), {
        method: 'GET',
        redirect: 'manual',
        headers: {
          'Accept': 'application/pdf,application/octet-stream;q=0.9,*/*;q=0.1',
          'User-Agent': 'RodalMarqueo/2.3 (+https://unecofaez.github.io/Simafor/)'
        },
        signal: controller.signal
      });
      if (res.status >= 300 && res.status < 400) {
        const loc = res.headers.get('location');
        if (!loc) throw { code: 'DESCARGA_FALLIDA', message: 'Redirección sin destino.' };
        if (i === MAX_REDIRECTS) throw { code: 'DEMASIADAS_REDIRECCIONES' };
        current = new URL(loc, check.url).toString();
        continue;
      }
      if (!res.ok) {
        if (res.status === 404 || res.status === 410) throw { code: 'PDF_NO_ENCONTRADO' };
        if (res.status === 401 || res.status === 403) throw { code: 'DESCARGA_RECHAZADA' };
        throw { code: 'DESCARGA_FALLIDA', message: 'El servidor oficial respondió ' + res.status + '.' };
      }
      const bytes = await readLimited(res);
      if (!looksLikePdf(bytes)) throw { code: 'NO_ES_PDF' };
      return { bytes, finalUrl: check.url.toString() };
    } catch (e) {
      if (e && e.name === 'AbortError') throw { code: 'TIEMPO_AGOTADO' };
      throw e;
    } finally {
      clearTimeout(timer);
    }
  }
  throw { code: 'DEMASIADAS_REDIRECCIONES' };
}

const ERROR_TEXT = {
  URL_REQUERIDA: 'Falta la liga del PDF.',
  URL_INVALIDA: 'La liga del PDF no es válida.',
  URL_NO_PERMITIDA: 'La liga no pertenece al dominio oficial de SEMARNAT (semarnat.gob.mx) o usa un puerto no permitido.',
  PDF_GRANDE: 'El PDF supera el tamaño máximo permitido (20 MB).',
  NO_ES_PDF: 'El enlace no devolvió un archivo PDF.',
  PDF_NO_ENCONTRADO: 'El servidor oficial no encontró el PDF (404).',
  DESCARGA_RECHAZADA: 'El servidor oficial rechazó la descarga.',
  DEMASIADAS_REDIRECCIONES: 'El enlace tiene demasiadas redirecciones.',
  TIEMPO_AGOTADO: 'El servidor oficial tardó demasiado en responder.',
  DESCARGA_FALLIDA: 'No se pudo descargar el PDF oficial.',
  METODO_NO_PERMITIDO: 'Método no permitido; usa GET.'
};

export async function handleRequest(req) {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  if (req.method !== 'GET') return json(405, 'METODO_NO_PERMITIDO', ERROR_TEXT.METODO_NO_PERMITIDO);

  /* La plataforma ya valida el JWT; esta comprobación evita que una clave
     pública (que no tiene forma de JWT) pase si se despliega sin Verify JWT. */
  const auth = req.headers.get('authorization') || '';
  const token = auth.replace(/^Bearer\s+/i, '').trim();
  if (token.split('.').length !== 3) {
    return json(401, 'SIN_SESION', 'Inicia sesión en Supabase para descargar el PDF directo.');
  }

  let raw = '';
  try {
    raw = new URL(req.url).searchParams.get('url') || '';
  } catch (e) {
    return json(400, 'URL_INVALIDA', ERROR_TEXT.URL_INVALIDA);
  }
  if (!raw.trim()) return json(400, 'URL_REQUERIDA', ERROR_TEXT.URL_REQUERIDA);

  try {
    const out = await fetchPdf(raw);
    return new Response(out.bytes, {
      status: 200,
      headers: {
        ...CORS,
        'Content-Type': 'application/pdf',
        'Content-Length': String(out.bytes.length),
        'Content-Disposition': 'inline; filename="' + fileNameFromUrl(out.finalUrl) + '"',
        'Cache-Control': 'private, max-age=300'
      }
    });
  } catch (e) {
    const code = (e && e.code) || 'DESCARGA_FALLIDA';
    const status = ERROR_STATUS[code] || 502;
    const message = (e && e.message) || ERROR_TEXT[code] || 'No se pudo descargar el PDF oficial.';
    return json(status, code, message);
  }
}

/* En Supabase Edge Runtime se ejecuta Deno.serve; en Node (pruebas) no. */
const runtime = globalThis.Deno;
if (runtime && typeof runtime.serve === 'function') {
  runtime.serve(handleRequest);
}
