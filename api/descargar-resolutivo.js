/* Función Serverless de Vercel: /api/descargar-resolutivo
 *
 * Descarga el PDF oficial de un resolutivo SEMARNAT desde el servidor de
 * Vercel y lo entrega a la app. Sustituye a la Edge Function homónima de
 * Supabase: sirve para saltar el bloqueo CORS del servidor de SEMARNAT y
 * permite "Descargar e importar PDF" desde el QR.
 *
 * Seguridad:
 *  - Verifica en Supabase Auth que el token Bearer pertenezca a un usuario
 *    válido antes de descargar nada. Usa solo la clave pública (publishable /
 *    anon); nunca requiere service_role.
 *  - Solo se permiten URLs http/https del dominio oficial semarnat.gob.mx y
 *    sus subdominios, sin usuario/contraseña y en puertos permitidos.
 *  - Se validan todas las redirecciones (máximo 4).
 *  - Solo se devuelve contenido que empiece con %PDF- y pese <= 20 MB.
 *
 * Variables de entorno en Vercel (Production y Preview):
 *   SUPABASE_URL       https://<proyecto>.supabase.co
 *   SUPABASE_ANON_KEY  clave publicable (publishable) o anon pública
 */

'use strict';

const MAX_BYTES = 20 * 1024 * 1024;
const MAX_REDIRECTS = 4;
const ALLOWED_DOMAINS = ['semarnat.gob.mx'];
const ALLOWED_PORTS = new Set(['', '80', '443', '8080', '8443']);
const PDF_MAGIC = '%PDF-';
const AUTH_TIMEOUT_MS = 10000;
const FETCH_TIMEOUT_MS = 25000;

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
  METODO_NO_PERMITIDO: 405,
  SIN_SESION: 401,
  CONFIG_FALTANTE: 500,
  AUTH_NO_DISPONIBLE: 502
};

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
  METODO_NO_PERMITIDO: 'Método no permitido; usa GET.',
  SIN_SESION: 'Inicia sesión en Supabase para descargar el PDF directo.',
  CONFIG_FALTANTE: 'Falta configurar SUPABASE_URL y SUPABASE_ANON_KEY en las variables de entorno de Vercel.',
  AUTH_NO_DISPONIBLE: 'No se pudo validar la sesión con Supabase. Intenta de nuevo.'
};

function baseHeaders() {
  return {
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer'
  };
}

function sendJson(res, status, error, message) {
  const payload = JSON.stringify({ error, message });
  res.statusCode = status;
  const headers = baseHeaders();
  headers['Content-Type'] = 'application/json; charset=utf-8';
  headers['Content-Length'] = String(Buffer.byteLength(payload));
  for (const [key, value] of Object.entries(headers)) res.setHeader(key, value);
  res.end(payload);
}

function getSupabaseConfig() {
  const url = String(process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const key = String(process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_PUBLISHABLE_KEY || '').trim();
  if (!url || !key) return null;
  let parsed;
  try {
    parsed = new URL(url);
  } catch (e) {
    return null;
  }
  const local = parsed.protocol === 'http:' && (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1');
  if (parsed.protocol !== 'https:' && !local) return null;
  return { url, key };
}

/* Comprueba el token contra Supabase Auth. No confía solo en la forma del JWT. */
async function verifyUser(token) {
  const cfg = getSupabaseConfig();
  if (!cfg) throw { code: 'CONFIG_FALTANTE', status: 500 };
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), AUTH_TIMEOUT_MS);
  try {
    const res = await fetch(cfg.url + '/auth/v1/user', {
      method: 'GET',
      headers: {
        'apikey': cfg.key,
        'Authorization': 'Bearer ' + token,
        'Accept': 'application/json'
      },
      signal: controller.signal
    });
    if (res.status === 401 || res.status === 403 || res.status === 422) {
      throw { code: 'SIN_SESION', status: 401 };
    }
    if (!res.ok) throw { code: 'AUTH_NO_DISPONIBLE', status: 502 };
    let user = null;
    try { user = await res.json(); } catch (e) {}
    if (!user || typeof user !== 'object' || !user.id) {
      throw { code: 'SIN_SESION', status: 401 };
    }
    return user;
  } catch (e) {
    if (e && e.code) throw e;
    if (e && e.name === 'AbortError') throw { code: 'AUTH_NO_DISPONIBLE', status: 504 };
    throw { code: 'AUTH_NO_DISPONIBLE', status: 502 };
  } finally {
    clearTimeout(timer);
  }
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
    if (check.error) {
      throw {
        code: check.error,
        message: check.error === 'URL_NO_PERMITIDA'
          ? 'La liga no es un PDF oficial permitido (semarnat.gob.mx, puerto 80/443/8080/8443).'
          : undefined
      };
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
    try {
      const res = await fetch(check.url.toString(), {
        method: 'GET',
        redirect: 'manual',
        headers: {
          'Accept': 'application/pdf,application/octet-stream;q=0.9,*/*;q=0.1',
          'User-Agent': 'RodalMarqueo/3.3'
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

function sendPdf(res, out) {
  res.statusCode = 200;
  const headers = baseHeaders();
  headers['Cache-Control'] = 'private, no-store';
  headers['Content-Type'] = 'application/pdf';
  headers['Content-Length'] = String(out.bytes.length);
  headers['Content-Disposition'] = 'inline; filename="' + fileNameFromUrl(out.finalUrl) + '"';
  for (const [key, value] of Object.entries(headers)) res.setHeader(key, value);
  res.end(Buffer.from(out.bytes));
}

module.exports = async function handler(req, res) {
  if (!req || req.method !== 'GET') {
    if (res && typeof res.setHeader === 'function') res.setHeader('Allow', 'GET');
    return sendJson(res, 405, 'METODO_NO_PERMITIDO', ERROR_TEXT.METODO_NO_PERMITIDO);
  }

  const headers = req.headers || {};
  const auth = headers.authorization || headers.Authorization || '';
  const match = /^Bearer\s+(.+)$/i.exec(String(auth).trim());
  const token = match ? match[1].trim() : '';
  if (token.split('.').length !== 3) {
    return sendJson(res, 401, 'SIN_SESION', ERROR_TEXT.SIN_SESION);
  }

  try {
    await verifyUser(token);
  } catch (e) {
    const code = (e && e.code) || 'AUTH_NO_DISPONIBLE';
    const status = ERROR_STATUS[code] || 502;
    return sendJson(res, status, code, (e && e.message) || ERROR_TEXT[code] || ERROR_TEXT.AUTH_NO_DISPONIBLE);
  }

  let raw = '';
  try {
    raw = new URL(req.url || '/', 'https://localhost').searchParams.get('url') || '';
  } catch (e) {
    return sendJson(res, 400, 'URL_INVALIDA', ERROR_TEXT.URL_INVALIDA);
  }
  if (!raw.trim()) return sendJson(res, 400, 'URL_REQUERIDA', ERROR_TEXT.URL_REQUERIDA);

  try {
    const out = await fetchPdf(raw);
    return sendPdf(res, out);
  } catch (e) {
    const code = (e && e.code) || 'DESCARGA_FALLIDA';
    const status = ERROR_STATUS[code] || 502;
    const message = (e && e.message) || ERROR_TEXT[code] || 'No se pudo descargar el PDF oficial.';
    return sendJson(res, status, code, message);
  }
};
