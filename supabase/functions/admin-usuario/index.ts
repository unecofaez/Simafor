/* Edge Function: admin-usuario
 *
 * Administra las cuentas de acceso a la aplicación desde Supabase:
 *  - crear: crea la cuenta en Supabase Auth, su perfil (usuario/nombre/email),
 *    la membresía en el espacio con rol y los predios asignados;
 *  - actualizar: cambia rol, estado, predios y perfil (usuario/nombre);
 *  - password: restablece la contraseña de un miembro (nunca del propietario);
 *  - eliminar: quita la membresía y, si la cuenta fue creada por este espacio,
 *    elimina también la cuenta de Auth.
 *
 * Seguridad:
 *  - Valida el JWT del llamador con /auth/v1/user (no confía en el cuerpo).
 *  - Verifica membresía activa y rol admin del espacio con service role.
 *  - La service role key nunca sale del servidor.
 *  - Valida correo, usuario, contraseña (>=8 con letra y número) y rol.
 *  - Crea el perfil en rodal_perfiles para que el login pueda resolver el rol,
 *    los predios y el acceso desde cualquier equipo.
 *
 * Despliegue: ver DESPLIEGUE-GITHUB-SUPABASE.md (sección B.6.2).
 */
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
  'Access-Control-Max-Age': '86400'
};
const ROLES = ['root', 'admin', 'tecnico', 'campo'];
const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const userRe = /^[a-z0-9._-]{3,32}$/;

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
function normUser(u) {
  return String(u || '').trim().toLowerCase();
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
function q(v) { return encodeURIComponent(String(v == null ? '' : v)); }

async function workspacePredios(url, service, ownerId, workspace) {
  const res = await sb(url, service, '/rest/v1/rodal_predios?select=id&user_id=eq.' + q(ownerId) + '&workspace=eq.' + q(workspace));
  return new Set((Array.isArray(res.body) ? res.body : []).map((p) => String(p.id)));
}
async function replacePredios(url, service, ownerId, workspace, userId, todos, predios) {
  const del = await sb(url, service, '/rest/v1/rodal_miembro_predios?owner_id=eq.' + q(ownerId) + '&workspace=eq.' + q(workspace) + '&user_id=eq.' + q(userId), { method: 'DELETE' });
  if (!del.ok) throw new Error(sbErr(del, 'No se pudieron actualizar los predios'));
  if (todos || !Array.isArray(predios) || !predios.length) return [];
  const allowed = await workspacePredios(url, service, ownerId, workspace);
  const rows = Array.from(new Set(predios.map(String).filter((id) => allowed.has(id)))).map((id) => ({ owner_id: ownerId, workspace, user_id: userId, predio_id: id }));
  if (!rows.length) return [];
  const ins = await sb(url, service, '/rest/v1/rodal_miembro_predios', { method: 'POST', headers: { Prefer: 'resolution=ignore-duplicates' }, body: rows });
  if (!ins.ok) throw new Error(sbErr(ins, 'No se pudieron guardar los predios'));
  return rows.map((r) => r.predio_id);
}
async function memberRow(url, service, ownerId, workspace, userId) {
  const res = await sb(url, service, '/rest/v1/rodal_miembros?select=*&owner_id=eq.' + q(ownerId) + '&workspace=eq.' + q(workspace) + '&user_id=eq.' + q(userId) + '&limit=1');
  return Array.isArray(res.body) ? res.body[0] || null : null;
}
async function profileRow(url, service, userId) {
  const res = await sb(url, service, '/rest/v1/rodal_perfiles?select=*&user_id=eq.' + q(userId) + '&limit=1');
  return Array.isArray(res.body) ? res.body[0] || null : null;
}
async function rootProfiles(url, service, activeOnly) {
  const filter = activeOnly ? '&activo=eq.true' : '';
  const res = await sb(url, service, '/rest/v1/rodal_perfiles?select=user_id,usuario,nombre,email,activo&es_root=eq.true' + filter + '&limit=1000');
  return Array.isArray(res.body) ? res.body : [];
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

  const action = String(payload.action || 'crear').toLowerCase();
  const workspace = String(payload.workspace || 'principal').trim() || 'principal';
  const ownerInput = String(payload.owner_id || '').trim();

  /* 1. Verificar al llamador con su JWT. */
  const meRes = await fetch(url + '/auth/v1/user', { headers: { apikey: anon, Authorization: 'Bearer ' + token } });
  if (!meRes.ok) return err(401, 'SESION_INVALIDA', 'La sesión de Supabase no es válida.');
  const me = await meRes.json().catch(() => null);
  const callerId = me && me.id;
  if (!callerId) return err(401, 'SESION_INVALIDA', 'La sesión de Supabase no es válida.');
  const ownerId = ownerInput || callerId;
  const callerProf = await profileRow(url, service, callerId);
  const isRoot = !!(callerProf && callerProf.es_root === true && callerProf.activo !== false);

  /* ------------- ACCIONES GLOBALES DE ROOT (todas las cuentas) ------------- */
  if (action === 'global_listar') {
    if (!isRoot) return err(403, 'SIN_PERMISO', 'Solo la cuenta root puede ver todas las cuentas.');
    const [profRes, memRes] = await Promise.all([
      sb(url, service, '/rest/v1/rodal_perfiles?select=user_id,usuario,nombre,email,owner_id,es_root,activo,creado,actualizado&order=usuario.asc&limit=1000'),
      sb(url, service, '/rest/v1/rodal_miembros?select=owner_id,workspace,user_id,email,rol,activo,predios_todos&limit=5000')
    ]);
    if (!profRes.ok) return err(502, 'PERFIL_ERROR', sbErr(profRes, 'No se pudieron listar las cuentas.'));
    const memberships = Array.isArray(memRes.body) ? memRes.body : [];
    const byUser = new Map<string, any[]>();
    memberships.forEach((m) => {
      const k = String(m.user_id || '');
      if (!k) return;
      if (!byUser.has(k)) byUser.set(k, []);
      byUser.get(k).push(m);
    });
    const users = (Array.isArray(profRes.body) ? profRes.body : []).map((p) => {
      const ms = byUser.get(String(p.user_id)) || [];
      const roles = ms.map((m) => String(m.rol || ''));
      const rol = p.es_root ? 'root' : (roles.includes('root') ? 'root' : roles.includes('admin') ? 'admin' : roles.includes('tecnico') ? 'tecnico' : 'campo');
      return {
        user_id: p.user_id, usuario: p.usuario || '', nombre: p.nombre || '', email: p.email || '',
        owner_id: p.owner_id || '', es_root: !!p.es_root, activo: p.activo !== false,
        creado: p.creado || '', actualizado: p.actualizado || '', rol,
        memberships: ms.map((m) => ({ owner_id: m.owner_id, workspace: m.workspace, rol: m.rol, activo: m.activo !== false }))
      };
    });
    return json(200, { ok: true, users, root_count: users.filter((u) => u.es_root && u.activo).length });
  }

  if (action === 'global_actualizar') {
    if (!isRoot) return err(403, 'SIN_PERMISO', 'Solo la cuenta root puede actualizar cuentas globales.');
    const userId = String(payload.user_id || '').trim();
    if (!userId) return err(400, 'USUARIO_REQUERIDO', 'Falta el usuario.');
    const target = await profileRow(url, service, userId);
    if (!target) return err(404, 'USUARIO_NO_ENCONTRADO', 'No se encontró la cuenta.');
    if (payload.activo != null && payload.activo === false) {
      if (userId === callerId) return err(400, 'ES_ROOT_ACTUAL', 'No puedes desactivar tu propia cuenta root.');
      if (target.es_root === true) {
        const activeRoots = await rootProfiles(url, service, true);
        if (activeRoots.filter((p) => String(p.user_id) !== userId).length === 0) {
          return err(409, 'ULTIMO_ROOT', 'Debe quedar al menos una cuenta root activa.');
        }
      }
    }
    const patch: Record<string, any> = { actualizado: new Date().toISOString() };
    if (payload.activo != null) patch.activo = payload.activo === true;
    if (payload.nombre != null) patch.nombre = String(payload.nombre || '').trim();
    const upd = await sb(url, service, '/rest/v1/rodal_perfiles?user_id=eq.' + q(userId), { method: 'PATCH', body: patch });
    if (!upd.ok) return err(502, 'PERFIL_ERROR', sbErr(upd, 'No se pudo actualizar la cuenta.'));
    if (payload.activo != null) {
      await sb(url, service, '/rest/v1/rodal_miembros?user_id=eq.' + q(userId), { method: 'PATCH', body: { activo: payload.activo === true, updated_at: new Date().toISOString() } }).catch(() => {});
    }
    return json(200, { ok: true, user_id: userId, activo: payload.activo != null ? payload.activo === true : target.activo !== false, nombre: patch.nombre != null ? patch.nombre : target.nombre || '' });
  }

  if (action === 'global_password') {
    if (!isRoot) return err(403, 'SIN_PERMISO', 'Solo la cuenta root puede restablecer contraseñas globales.');
    const userId = String(payload.user_id || '').trim();
    const password = String(payload.password || '');
    if (!userId) return err(400, 'USUARIO_REQUERIDO', 'Falta el usuario.');
    if (userId === callerId) return err(400, 'ES_ROOT_ACTUAL', 'Cambia tu propia contraseña desde Mi cuenta.');
    if (!validPassword(password)) return err(400, 'PASSWORD_DEBIL', 'La contraseña debe tener al menos 8 caracteres con letras y números.');
    const target = await profileRow(url, service, userId);
    if (!target) return err(404, 'USUARIO_NO_ENCONTRADO', 'No se encontró la cuenta.');
    const upd = await sb(url, service, '/auth/v1/admin/users/' + q(userId), { method: 'PUT', body: { password } });
    if (!upd.ok) return err(502, 'AUTH_ERROR', sbErr(upd, 'No se pudo actualizar la contraseña.'));
    return json(200, { ok: true, user_id: userId });
  }

  if (action === 'global_eliminar') {
    if (!isRoot) return err(403, 'SIN_PERMISO', 'Solo la cuenta root puede eliminar cuentas globales.');
    const userId = String(payload.user_id || '').trim();
    if (!userId) return err(400, 'USUARIO_REQUERIDO', 'Falta el usuario.');
    if (userId === callerId) return err(400, 'ES_ROOT_ACTUAL', 'No puedes eliminar tu propia cuenta root.');
    const target = await profileRow(url, service, userId);
    if (!target) return err(404, 'USUARIO_NO_ENCONTRADO', 'No se encontró la cuenta.');
    if (target.es_root === true) {
      const roots = await rootProfiles(url, service, false);
      if (roots.filter((p) => String(p.user_id) !== userId).length === 0) return err(409, 'ULTIMO_ROOT', 'Debe quedar al menos una cuenta root.');
    }
    const [snapRes, predRes] = await Promise.all([
      sb(url, service, '/rest/v1/rodal_snapshots?select=user_id&user_id=eq.' + q(userId) + '&limit=1'),
      sb(url, service, '/rest/v1/rodal_predios?select=user_id&user_id=eq.' + q(userId) + '&limit=1')
    ]);
    const ownsData = (Array.isArray(snapRes.body) && snapRes.body.length) || (Array.isArray(predRes.body) && predRes.body.length);
    if (ownsData) return err(409, 'TIENE_DATOS', 'La cuenta es propietaria de un espacio con datos. Desactívala para conservar la información de sus predios y rodales.');
    await sb(url, service, '/rest/v1/rodal_miembro_predios?user_id=eq.' + q(userId), { method: 'DELETE' }).catch(() => {});
    await sb(url, service, '/rest/v1/rodal_miembros?user_id=eq.' + q(userId), { method: 'DELETE' }).catch(() => {});
    await sb(url, service, '/rest/v1/rodal_perfiles?user_id=eq.' + q(userId), { method: 'DELETE' }).catch(() => {});
    const delAuth = await sb(url, service, '/auth/v1/admin/users/' + q(userId), { method: 'DELETE' });
    if (!delAuth.ok) return err(502, 'AUTH_ERROR', sbErr(delAuth, 'No se pudo eliminar la cuenta de Auth.'));
    return json(200, { ok: true, user_id: userId });
  }

  /* 2. Confirmar que el llamador es propietario, root o admin activo del espacio. */
  if (!isRoot && callerId !== ownerId) {
    const mem = await sb(url, service, '/rest/v1/rodal_miembros?select=rol,activo&owner_id=eq.' + q(ownerId) + '&workspace=eq.' + q(workspace) + '&user_id=eq.' + q(callerId) + '&limit=1');
    const row = Array.isArray(mem.body) ? mem.body[0] : null;
    if (!mem.ok || !row || row.activo !== true || (row.rol !== 'admin' && row.rol !== 'root')) {
      return err(403, 'SIN_PERMISO', 'Solo un administrador o root del espacio puede gestionar usuarios.');
    }
  }

  /* ------------- CREAR ------------- */
  if (action === 'crear') {
    const email = String(payload.email || '').trim().toLowerCase();
    const password = String(payload.password || '');
    const rol = String(payload.rol || 'campo').toLowerCase();
    const nombre = String(payload.nombre || '').trim();
    const usuario = normUser(payload.usuario || email.split('@')[0]);
    /* v3.52: solo admin/root tienen acceso global; los demás inician sin predios asignados. */
    const todos = rol === 'admin' || rol === 'root';
    const predios = Array.isArray(payload.predios) ? payload.predios.map(String).filter(Boolean) : [];
    if (!emailRe.test(email)) return err(400, 'CORREO_INVALIDO', 'Escribe un correo válido.');
    if (!userRe.test(usuario)) return err(400, 'USUARIO_INVALIDO', 'El usuario debe tener de 3 a 32 caracteres: letras, números, punto, guion o guion bajo.');
    if (!validPassword(password)) return err(400, 'PASSWORD_DEBIL', 'La contraseña debe tener al menos 8 caracteres con letras y números.');
    if (!ROLES.includes(rol)) return err(400, 'ROL_INVALIDO', 'Rol no válido.');
    if (rol === 'root' && !isRoot) {
      const roots = await rootProfiles(url, service, false);
      if (roots.length > 0) return err(403, 'SIN_PERMISO', 'Solo la cuenta root puede crear más cuentas root.');
    }

    const list = await sb(url, service, '/auth/v1/admin/users?page=1&per_page=1000');
    if (list.ok && list.body && Array.isArray(list.body.users)) {
      const dup = list.body.users.find((u) => String(u.email || '').toLowerCase() === email);
      if (dup) return err(409, 'CORREO_YA_EXISTE', 'Ya existe una cuenta con ese correo; usa Agregar por correo para asignarle rol y predios.');
    }
    const prof = await sb(url, service, '/rest/v1/rodal_perfiles?select=user_id&usuario=eq.' + q(usuario) + '&limit=1');
    if (Array.isArray(prof.body) && prof.body.length) return err(409, 'USUARIO_YA_EXISTE', 'Ese nombre de usuario ya está en uso; elige otro.');

    const created = await sb(url, service, '/auth/v1/admin/users', {
      method: 'POST',
      body: { email, password, email_confirm: true, user_metadata: { nombre: nombre || usuario, usuario } }
    });
    const newId = created.body && (created.body.id || (created.body.user && created.body.user.id));
    if (!created.ok || !newId) {
      const msg = sbErr(created, 'No se pudo crear la cuenta');
      if (/already|registered|existe/i.test(msg)) return err(409, 'CORREO_YA_EXISTE', 'Ya existe una cuenta con ese correo.');
      return err(502, 'AUTH_ERROR', msg);
    }

    const rollback = async () => {
      await sb(url, service, '/rest/v1/rodal_miembro_predios?user_id=eq.' + q(newId), { method: 'DELETE' }).catch(() => {});
      await sb(url, service, '/rest/v1/rodal_miembros?user_id=eq.' + q(newId) + '&owner_id=eq.' + q(ownerId), { method: 'DELETE' }).catch(() => {});
      await sb(url, service, '/rest/v1/rodal_perfiles?user_id=eq.' + q(newId), { method: 'DELETE' }).catch(() => {});
      await sb(url, service, '/auth/v1/admin/users/' + q(newId), { method: 'DELETE' }).catch(() => {});
    };

    const pIns = await sb(url, service, '/rest/v1/rodal_perfiles', {
      method: 'POST',
      body: { user_id: newId, usuario, nombre: nombre || usuario, email, owner_id: ownerId, creada_por_admin: true, es_root: rol === 'root', activo: true }
    });
    if (!pIns.ok) { await rollback(); return err(502, 'PERFIL_ERROR', sbErr(pIns, 'No se pudo crear el perfil de acceso.')); }
    const member = await sb(url, service, '/rest/v1/rodal_miembros', {
      method: 'POST',
      headers: { Prefer: 'resolution=merge-duplicates,return=representation' },
      body: { owner_id: ownerId, workspace, user_id: newId, email, rol: rol === 'root' ? 'root' : rol, activo: true, predios_todos: todos }
    });
    if (!member.ok) { await rollback(); return err(502, 'MEMBRESIA_ERROR', sbErr(member, 'No se pudo agregar al espacio')); }
    let assigned = [];
    try { assigned = await replacePredios(url, service, ownerId, workspace, newId, todos, predios); }
    catch (e) { await rollback(); return err(502, 'PREDIO_ERROR', String(e.message || e)); }
    return json(200, { ok: true, user_id: newId, email, usuario, nombre: nombre || usuario, rol, activo: true, predios: assigned, prediosTodos: todos, es_root: rol === 'root' });
  }

  /* ------------- ACTUALIZAR ------------- */
  if (action === 'actualizar') {
    const userId = String(payload.user_id || '').trim();
    if (!userId) return err(400, 'USUARIO_REQUERIDO', 'Falta el usuario a actualizar.');
    if (userId === ownerId) return err(400, 'ES_PROPIETARIO', 'El propietario del espacio no se modifica desde aquí.');
    const current = await memberRow(url, service, ownerId, workspace, userId);
    if (!current) return err(404, 'MIEMBRO_NO_ENCONTRADO', 'El usuario ya no pertenece al equipo.');
    const targetProf = await profileRow(url, service, userId);
    const targetIsRoot = !!(targetProf && targetProf.es_root === true);
    if (targetIsRoot && !isRoot) return err(403, 'SIN_PERMISO', 'Solo la cuenta root puede modificar cuentas root.');
    const rol = payload.rol != null ? String(payload.rol).toLowerCase() : (targetIsRoot ? 'root' : current.rol);
    if (!ROLES.includes(rol)) return err(400, 'ROL_INVALIDO', 'Rol no válido.');
    if (rol === 'root' && !isRoot) return err(403, 'SIN_PERMISO', 'Solo la cuenta root puede asignar el rol root.');
    if (targetIsRoot && rol !== 'root') {
      const roots = await rootProfiles(url, service, false);
      if (roots.filter((p) => String(p.user_id) !== userId).length === 0) return err(409, 'ULTIMO_ROOT', 'Debe quedar al menos una cuenta root.');
    }
    const activo = payload.activo != null ? payload.activo === true : current.activo !== false;
    const profile = await profileRow(url, service, userId);
    let usuario = profile && profile.usuario ? profile.usuario : '';
    if (payload.usuario != null) {
      const nextUser = normUser(payload.usuario);
      if (!userRe.test(nextUser)) return err(400, 'USUARIO_INVALIDO', 'El usuario debe tener de 3 a 32 caracteres: letras, números, punto, guion o guion bajo.');
      if (nextUser !== usuario) {
        const dup = await sb(url, service, '/rest/v1/rodal_perfiles?select=user_id&usuario=eq.' + q(nextUser) + '&user_id=neq.' + q(userId) + '&limit=1');
        if (Array.isArray(dup.body) && dup.body.length) return err(409, 'USUARIO_YA_EXISTE', 'Ese nombre de usuario ya está en uso; elige otro.');
        usuario = nextUser;
      }
    }
    const nombre = payload.nombre != null ? String(payload.nombre).trim() : (profile && profile.nombre) || '';
    const email = String((profile && profile.email) || current.email || '').toLowerCase();
    if (profile) {
      const updP = await sb(url, service, '/rest/v1/rodal_perfiles?user_id=eq.' + q(userId), { method: 'PATCH', body: { usuario, nombre, email, es_root: rol === 'root', actualizado: new Date().toISOString() } });
      if (!updP.ok) return err(502, 'PERFIL_ERROR', sbErr(updP, 'No se pudo actualizar el perfil.'));
    } else {
      const insP = await sb(url, service, '/rest/v1/rodal_perfiles', { method: 'POST', body: { user_id: userId, usuario: usuario || email.split('@')[0], nombre, email, owner_id: ownerId, creada_por_admin: false, es_root: rol === 'root', activo: true } });
      if (!insP.ok) return err(502, 'PERFIL_ERROR', sbErr(insP, 'No se pudo crear el perfil.'));
    }
    /* Mantener actualizados los metadatos de Auth para futuros inicios de sesión. */
    await sb(url, service, '/auth/v1/admin/users/' + q(userId), {
      method: 'PUT',
      body: { user_metadata: { usuario, nombre } }
    }).catch(() => {});
    /* v3.52: solo admin/root tienen acceso global; los demás usan asignaciones explícitas. */
    const todos = rol === 'admin' || rol === 'root';
    const prevAdmin = current.rol === 'admin' || current.rol === 'root';
    const updM = await sb(url, service, '/rest/v1/rodal_miembros?owner_id=eq.' + q(ownerId) + '&workspace=eq.' + q(workspace) + '&user_id=eq.' + q(userId), {
      method: 'PATCH',
      headers: { Prefer: 'return=representation' },
      body: { rol: rol === 'root' ? 'root' : rol, activo, predios_todos: todos, updated_at: new Date().toISOString() }
    });
    if (!updM.ok) return err(502, 'MEMBRESIA_ERROR', sbErr(updM, 'No se pudo actualizar la membresía.'));
    let assigned = null;
    if (payload.predios != null || prevAdmin || todos) {
      try { assigned = await replacePredios(url, service, ownerId, workspace, userId, todos, payload.predios || []); }
      catch (e) { return err(502, 'PREDIO_ERROR', String(e.message || e)); }
    }
    return json(200, { ok: true, user_id: userId, email, usuario, nombre, rol, activo, predios: assigned, prediosTodos: todos, es_root: rol === 'root' });
  }

  /* ------------- RESTABLECER CONTRASEÑA ------------- */
  if (action === 'password') {
    const userId = String(payload.user_id || '').trim();
    const password = String(payload.password || '');
    if (!userId) return err(400, 'USUARIO_REQUERIDO', 'Falta el usuario.');
    const targetProf = await profileRow(url, service, userId);
    if (targetProf && targetProf.es_root === true && !isRoot) return err(403, 'SIN_PERMISO', 'Solo la cuenta root puede restablecer contraseñas root.');
    if (userId === ownerId && !isRoot) return err(400, 'ES_PROPIETARIO', 'La contraseña del propietario se cambia desde Mi cuenta.');
    if (!isRoot) {
      const current = await memberRow(url, service, ownerId, workspace, userId);
      if (!current) return err(404, 'MIEMBRO_NO_ENCONTRADO', 'El usuario ya no pertenece al equipo.');
    } else if (!targetProf) {
      return err(404, 'USUARIO_NO_ENCONTRADO', 'No se encontró la cuenta.');
    }
    if (!validPassword(password)) return err(400, 'PASSWORD_DEBIL', 'La contraseña debe tener al menos 8 caracteres con letras y números.');
    const upd = await sb(url, service, '/auth/v1/admin/users/' + q(userId), { method: 'PUT', body: { password } });
    if (!upd.ok) return err(502, 'AUTH_ERROR', sbErr(upd, 'No se pudo actualizar la contraseña.'));
    return json(200, { ok: true, user_id: userId });
  }

  /* ------------- ELIMINAR ------------- */
  if (action === 'eliminar') {
    const userId = String(payload.user_id || '').trim();
    if (!userId) return err(400, 'USUARIO_REQUERIDO', 'Falta el usuario.');
    if (userId === ownerId) return err(400, 'ES_PROPIETARIO', 'El propietario del espacio no se puede eliminar.');
    const current = await memberRow(url, service, ownerId, workspace, userId);
    if (!current) return err(404, 'MIEMBRO_NO_ENCONTRADO', 'El usuario ya no pertenece al equipo.');
    const profile = await profileRow(url, service, userId);
    if (profile && profile.es_root === true) return err(400, 'ES_ROOT', 'Usa la gestión global de root para eliminar una cuenta root.');
    await sb(url, service, '/rest/v1/rodal_miembro_predios?owner_id=eq.' + q(ownerId) + '&workspace=eq.' + q(workspace) + '&user_id=eq.' + q(userId), { method: 'DELETE' });
    const delM = await sb(url, service, '/rest/v1/rodal_miembros?owner_id=eq.' + q(ownerId) + '&workspace=eq.' + q(workspace) + '&user_id=eq.' + q(userId), { method: 'DELETE' });
    if (!delM.ok) return err(502, 'MEMBRESIA_ERROR', sbErr(delM, 'No se pudo quitar la membresía.'));
    /* Solo borrar la cuenta Auth si fue creada por este administrador
       (creada_por_admin = true y owner_id = ownerId). Si la cuenta ya existía
       en Supabase y solo se agregó por correo, se conserva su cuenta Auth pero
       su perfil queda ligado a este administrador para bloquear su ingreso. */
    const creadaAqui = !!(profile && profile.creada_por_admin === true && profile.owner_id && String(profile.owner_id) === String(ownerId));
    if (creadaAqui) {
      await sb(url, service, '/rest/v1/rodal_perfiles?user_id=eq.' + q(userId), { method: 'DELETE' });
      await sb(url, service, '/auth/v1/admin/users/' + q(userId), { method: 'DELETE' }).catch(() => {});
    } else if (profile) {
      await sb(url, service, '/rest/v1/rodal_perfiles?user_id=eq.' + q(userId), {
        method: 'PATCH',
        body: { owner_id: ownerId, actualizado: new Date().toISOString() }
      }).catch(() => {});
    }
    return json(200, { ok: true, user_id: userId, cuenta_eliminada: creadaAqui });
  }

  return err(400, 'ACCION_INVALIDA', 'Acción no válida.');
}

const runtime = globalThis.Deno;
if (runtime && typeof runtime.serve === 'function') {
  runtime.serve(handleRequest);
}
