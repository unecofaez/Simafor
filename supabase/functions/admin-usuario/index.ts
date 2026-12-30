/* Edge Function: admin-usuario
 *
 * Registra una cuenta nueva en Supabase Auth y la agrega al espacio de trabajo
 * con su rol y predios asignados. Solo puede invocarla un administrador activo
 * del espacio (propietario o miembro rol=admin).
 *
 * Seguridad:
 *  - Valida el JWT del llamador con /auth/v1/user (no confía en el correo del
 *    cuerpo).
 *  - Verifica membresía activa y rol admin consultando con service role.
 *  - La service role key nunca sale del servidor.
 *  - Valida correo, contraseña (>=8 con letra y número) y rol.
 *  - El alta es atómica en lo posible: si falla la membresía, elimina la cuenta
 *    recién creada para no dejar cuentas huérfanas.
 *
 * Despliegue: ver DESPLIEGUE-GITHUB-SUPABASE.md (sección B.6.2).
 */
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
  'Access-Control-Max-Age': '86400'
};
const ROLES = ['admin', 'tecnico', 'campo'];
const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function json(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
  });
}
function err(status, code, message) {
  return json(status, { ok: false, error: code, code, message });
}
function env() {
  const g = globalThis.Deno && globalThis.Deno.env ? globalThis.Deno.env : null;
  const get = (k) => {
    if (g && typeof g.get === 'function') return g.get(k) || '';
    return (globalThis.process && globalThis.process.env && globalThis.process.env[k]) || '';
  };
  return {
    url: String(get('SUPABASE_URL') || '').replace(/\/+$/, ''),
    anon: get('SUPABASE_ANON_KEY') || get('SUPABASE_PUBLISHABLE_KEY') || '',
    service: get('SUPABASE_SERVICE_ROLE_KEY') || get('SUPABASE_SECRET_KEY') || ''
  };
}
function validPassword(p) {
  return typeof p === 'string' && p.length >= 8 && p.length <= 128 && /[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/.test(p) && /[0-9]/.test(p) && !/^(12345678|password|contrasena|contraseña|admin123|qwerty123|marqueo1)$/i.test(p);
}
async function sb(url, key, path, opts) {
  const res = await fetch(url + path, {
    method: (opts && opts.method) || 'GET',
    headers: {
      apikey: key,
      Authorization: 'Bearer ' + key,
      'Content-Type': 'application/json',
      ...(opts && opts.headers ? opts.headers : {})
    },
    body: opts && opts.body !== undefined ? JSON.stringify(opts.body) : undefined
  });
  const text = await res.text();
  let body = null;
  if (text) { try { body = JSON.parse(text); } catch (e) { body = text; } }
  return { ok: res.ok, status: res.status, body };
}
function sbErr(res, fallback) {
  const b = res && res.body;
  const msg = b && (b.message || b.msg || b.error_description || b.error);
  return typeof msg === 'string' && msg ? msg : fallback;
}

export async function handleRequest(req) {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  if (req.method !== 'POST') return err(405, 'METODO_NO_PERMITIDO', 'Usa POST.');

  const { url, anon, service } = env();
  if (!url || !anon || !service) return err(500, 'CONFIG_FALTANTE', 'Faltan variables de Supabase en la función.');

  const auth = req.headers.get('authorization') || '';
  const token = auth.replace(/^Bearer\s+/i, '').trim();
  if (token.split('.').length !== 3) return err(401, 'SIN_SESION', 'Inicia sesión en Supabase.');

  let payload;
  try { payload = await req.json(); } catch (e) { return err(400, 'JSON_INVALIDO', 'Cuerpo JSON inválido.'); }
  if (!payload || typeof payload !== 'object') return err(400, 'JSON_INVALIDO', 'Cuerpo JSON inválido.');

  const email = String(payload.email || '').trim().toLowerCase();
  const password = String(payload.password || '');
  const rol = String(payload.rol || 'campo').toLowerCase();
  const nombre = String(payload.nombre || '').trim();
  const workspace = String(payload.workspace || 'principal').trim() || 'principal';
  const owner = String(payload.owner_id || '').trim();
  const todos = payload.todos === true || rol === 'admin';
  const predios = Array.isArray(payload.predios) ? payload.predios.map(String).filter(Boolean) : [];

  if (!emailRe.test(email)) return err(400, 'CORREO_INVALIDO', 'Escribe un correo válido.');
  if (!validPassword(password)) return err(400, 'PASSWORD_DEBIL', 'La contraseña debe tener al menos 8 caracteres con letras y números.');
  if (!ROLES.includes(rol)) return err(400, 'ROL_INVALIDO', 'Rol no válido.');

  /* 1. Verificar al llamador con su JWT. */
  const meRes = await fetch(url + '/auth/v1/user', {
    headers: { apikey: anon, Authorization: 'Bearer ' + token }
  });
  if (!meRes.ok) return err(401, 'SESION_INVALIDA', 'La sesión de Supabase no es válida.');
  const me = await meRes.json().catch(() => null);
  const callerId = me && me.id;
  if (!callerId) return err(401, 'SESION_INVALIDA', 'La sesión de Supabase no es válida.');

  const ownerId = owner || callerId;
  /* 2. Confirmar que el llamador es propietario o admin activo del espacio. */
  if (callerId !== ownerId) {
    const mem = await sb(url, service, '/rest/v1/rodal_miembros?select=rol,activo&owner_id=eq.' + encodeURIComponent(ownerId) + '&workspace=eq.' + encodeURIComponent(workspace) + '&user_id=eq.' + encodeURIComponent(callerId) + '&limit=1');
    const row = Array.isArray(mem.body) ? mem.body[0] : null;
    if (!mem.ok || !row || row.activo !== true || row.rol !== 'admin') {
      return err(403, 'SIN_PERMISO', 'Solo un administrador del espacio puede registrar usuarios.');
    }
  }

  /* 3. No duplicar cuentas existentes. */
  const list = await sb(url, service, '/auth/v1/admin/users?page=1&per_page=1000');
  if (list.ok && list.body && Array.isArray(list.body.users)) {
    const dup = list.body.users.find((u) => String(u.email || '').toLowerCase() === email);
    if (dup) return err(409, 'CORREO_YA_EXISTE', 'Ya existe una cuenta con ese correo; usa Agregar por correo para asignarle rol y predios.');
  }

  /* 4. Crear la cuenta en Supabase Auth. */
  const created = await sb(url, service, '/auth/v1/admin/users', {
    method: 'POST',
    body: { email, password, email_confirm: true, user_metadata: { nombre: nombre || email } }
  });
  const newId = created.body && (created.body.id || (created.body.user && created.body.user.id));
  if (!created.ok || !newId) {
    const msg = sbErr(created, 'No se pudo crear la cuenta');
    if (/already|registered|existe/i.test(msg)) return err(409, 'CORREO_YA_EXISTE', 'Ya existe una cuenta con ese correo.');
    return err(502, 'AUTH_ERROR', msg);
  }

  /* 5. Agregar al espacio con rol y predios. */
  const member = await sb(url, service, '/rest/v1/rodal_miembros', {
    method: 'POST',
    headers: { Prefer: 'resolution=merge-duplicates,return=representation' },
    body: { owner_id: ownerId, workspace, user_id: newId, email, rol, activo: true, predios_todos: todos }
  });
  if (!member.ok) {
    await sb(url, service, '/auth/v1/admin/users/' + encodeURIComponent(newId), { method: 'DELETE' }).catch(() => {});
    return err(502, 'MEMBRESIA_ERROR', sbErr(member, 'No se pudo agregar al espacio'));
  }
  if (!todos && predios.length) {
    const valid = await sb(url, service, '/rest/v1/rodal_predios?select=id&user_id=eq.' + encodeURIComponent(ownerId) + '&workspace=eq.' + encodeURIComponent(workspace));
    const allowed = new Set((Array.isArray(valid.body) ? valid.body : []).map((p) => String(p.id)));
    const rows = Array.from(new Set(predios.filter((id) => allowed.has(id)))).map((id) => ({ owner_id: ownerId, workspace, user_id: newId, predio_id: id }));
    if (rows.length) {
      const ins = await sb(url, service, '/rest/v1/rodal_miembro_predios', { method: 'POST', headers: { Prefer: 'resolution=ignore-duplicates' }, body: rows });
      if (!ins.ok) {
        await sb(url, service, '/rest/v1/rodal_miembros?owner_id=eq.' + encodeURIComponent(ownerId) + '&workspace=eq.' + encodeURIComponent(workspace) + '&user_id=eq.' + encodeURIComponent(newId), { method: 'DELETE' }).catch(() => {});
        await sb(url, service, '/auth/v1/admin/users/' + encodeURIComponent(newId), { method: 'DELETE' }).catch(() => {});
        return err(502, 'PREDIO_ERROR', sbErr(ins, 'No se pudieron asignar los predios'));
      }
    }
  }
  return json(200, { ok: true, user_id: newId, email, rol, predios: todos ? [] : predios, prediosTodos: todos });
}

const runtime = globalThis.Deno;
if (runtime && typeof runtime.serve === 'function') {
  runtime.serve(handleRequest);
}
