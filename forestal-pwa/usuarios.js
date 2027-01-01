/* Registro local de usuarios de Control Forestal MX (offline-first).
 *
 * Guarda solo hashes PBKDF2-SHA256 con sal aleatoria; nunca la contraseña en
 * claro. El módulo no conoce la UI ni los predios: la app valida los IDs de
 * predios y llama a estas funciones.
 *
 * Criterios de gestión de usuarios aplicados:
 *  - usuario único (sin distinguir mayúsculas), nombre y rol válidos;
 *  - contraseña mínima de 8 caracteres con letras y números;
 *  - bloqueo temporal tras 5 intentos fallidos;
 *  - no se puede eliminar ni desactivar al último administrador activo;
 *  - un administrador no puede quitarse su propio rol ni desactivarse;
 *  - bitácora de auditoría de altas, cambios, accesos y contraseñas.
 */
(function () {
  'use strict';
  const KEY = 'rodal.usuarios.v1';
  const AUDIT_KEY = 'rodal.usuarios.auditoria.v1';
  const DEFAULT_USER = 'admin';
  const DEFAULT_PASS = 'marqueo1';
  const DEFAULT_ROOT_USER = 'root';
  const DEFAULT_ROOT_PASS = 'marqueo1';
  const PBKDF2_ITER = 120000;
  const PBKDF2_ITER_FALLBACK = 20000;
  const MAX_FAILS = 5;
  const LOCK_MS = 5 * 60 * 1000;
  const ROLES = ['root', 'admin', 'tecnico', 'campo'];

  let registry = null;
  const enc = typeof TextEncoder !== 'undefined' ? new TextEncoder() : null;

  function norm(s) { return String(s == null ? '' : s).trim().toLowerCase(); }
  function nowISO() { return new Date().toISOString(); }
  function b64(bytes) {
    let s = '';
    for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
    return btoa(s);
  }
  function unb64(str) {
    const raw = atob(String(str || ''));
    const out = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
    return out;
  }
  function randSalt() {
    const a = new Uint8Array(16);
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) crypto.getRandomValues(a);
    else for (let i = 0; i < a.length; i++) a[i] = Math.floor(Math.random() * 256);
    return b64(a);
  }
  /* Respaldo SHA-256/HMAC/PBKDF2 en JS puro para contextos sin WebCrypto
     (por ejemplo http:// fuera de localhost). En HTTPS/localhost se usa
     crypto.subtle; el registro guarda el número de iteraciones usado. */
  const SHA_K = [
    0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
    0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
    0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
    0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
    0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
    0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
    0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
    0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2
  ];
  function rotr(v, n) { return (v >>> n) | (v << (32 - n)); }
  function sha256(bytes) {
    const msg = Array.from(bytes);
    const bitLen = msg.length * 8;
    msg.push(0x80);
    while ((msg.length % 64) !== 56) msg.push(0);
    const hi = Math.floor(bitLen / 0x100000000), lo = bitLen >>> 0;
    msg.push((hi >>> 24) & 255, (hi >>> 16) & 255, (hi >>> 8) & 255, hi & 255);
    msg.push((lo >>> 24) & 255, (lo >>> 16) & 255, (lo >>> 8) & 255, lo & 255);
    const H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
    const w = new Array(64);
    for (let off = 0; off < msg.length; off += 64) {
      for (let i = 0; i < 16; i++) w[i] = ((msg[off+i*4] << 24) | (msg[off+i*4+1] << 16) | (msg[off+i*4+2] << 8) | msg[off+i*4+3]) >>> 0;
      for (let i = 16; i < 64; i++) {
        const s0 = rotr(w[i-15],7) ^ rotr(w[i-15],18) ^ (w[i-15] >>> 3);
        const s1 = rotr(w[i-2],17) ^ rotr(w[i-2],19) ^ (w[i-2] >>> 10);
        w[i] = (w[i-16] + s0 + w[i-7] + s1) >>> 0;
      }
      let [a,b,c,d,e,f,g,h] = H;
      for (let i = 0; i < 64; i++) {
        const S1 = rotr(e,6) ^ rotr(e,11) ^ rotr(e,25);
        const ch = (e & f) ^ (~e & g);
        const t1 = (h + S1 + ch + SHA_K[i] + w[i]) >>> 0;
        const S0 = rotr(a,2) ^ rotr(a,13) ^ rotr(a,22);
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const t2 = (S0 + maj) >>> 0;
        h = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
      }
      H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0; H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
      H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0; H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
    }
    const out = new Uint8Array(32);
    H.forEach((v, i) => { out[i*4] = v >>> 24; out[i*4+1] = (v >>> 16) & 255; out[i*4+2] = (v >>> 8) & 255; out[i*4+3] = v & 255; });
    return out;
  }
  function hmac(key, data) {
    let k = Array.from(key);
    if (k.length > 64) k = Array.from(sha256(k));
    while (k.length < 64) k.push(0);
    const inner = new Uint8Array(64 + data.length);
    const outer = new Uint8Array(64 + 32);
    for (let n = 0; n < 64; n++) { inner[n] = k[n] ^ 0x36; outer[n] = k[n] ^ 0x5c; }
    inner.set(data, 64);
    const ih = sha256(inner);
    outer.set(ih, 64);
    return sha256(outer);
  }
  function pbkdf2Js(pass, salt, iter) {
    const p = enc.encode(String(pass));
    const base = new Uint8Array(salt.length + 4);
    base.set(salt, 0);
    base[salt.length] = 0; base[salt.length + 1] = 0; base[salt.length + 2] = 0; base[salt.length + 3] = 1;
    let u = hmac(p, base);
    const out = new Uint8Array(u);
    for (let i = 1; i < iter; i++) {
      u = hmac(p, u);
      for (let j = 0; j < out.length; j++) out[j] ^= u[j];
    }
    return out;
  }
  async function derive(pass, saltB64, iter) {
    const salt = unb64(saltB64);
    if (typeof crypto !== 'undefined' && crypto.subtle) {
      const key = await crypto.subtle.importKey('raw', enc.encode(String(pass)), { name: 'PBKDF2' }, false, ['deriveBits']);
      const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: iter, hash: 'SHA-256' }, key, 256);
      return b64(new Uint8Array(bits));
    }
    return b64(pbkdf2Js(pass, salt, iter));
  }
  async function hashPassword(pass) {
    const salt = randSalt();
    const useSubtle = typeof crypto !== 'undefined' && !!crypto.subtle;
    const iter = useSubtle ? PBKDF2_ITER : PBKDF2_ITER_FALLBACK;
    const hash = await derive(pass, salt, iter);
    return 'pbkdf2$sha256$' + iter + '$' + salt + '$' + hash;
  }
  async function verifyPassword(pass, record) {
    const parts = String(record || '').split('$');
    if (parts.length !== 5 || parts[0] !== 'pbkdf2' || parts[1] !== 'sha256') return false;
    const iter = Number(parts[2]) || 0;
    if (iter < 1000) return false;
    try {
      const got = await derive(pass, parts[3], iter);
      const a = unb64(got), b = unb64(parts[4]);
      if (a.length !== b.length) return false;
      let diff = 0;
      for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
      return diff === 0;
    } catch (e) { return false; }
  }

  function validateUsername(u) {
    const v = norm(u);
    if (!v) return 'Escribe un nombre de usuario.';
    if (!/^[a-z0-9._-]{3,32}$/.test(v)) return 'El usuario debe tener de 3 a 32 caracteres: letras, números, punto, guion o guion bajo.';
    return '';
  }
  function validatePassword(pass) {
    const p = String(pass == null ? '' : pass);
    if (p.length < 8) return 'La contraseña debe tener al menos 8 caracteres.';
    if (p.length > 128) return 'La contraseña no puede exceder 128 caracteres.';
    if (!/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/.test(p) || !/[0-9]/.test(p)) return 'La contraseña debe incluir al menos una letra y un número.';
    if (/^(12345678|password|contrasena|contraseña|admin123|qwerty123|marqueo1)$/i.test(p)) return 'Esa contraseña es demasiado común; elige una más segura.';
    return '';
  }

  function sanitize(u) {
    if (!u) return null;
    const role = ROLES.includes(u.rol) ? u.rol : 'campo';
    return {
      id: u.id, usuario: u.usuario, nombre: u.nombre || '', email: u.email || '',
      rol: role, activo: u.activo !== false,
      prediosTodos: isAdminEquivalent(role), predios: Array.isArray(u.predios) ? u.predios.slice() : [],
      creado: u.creado || '', actualizado: u.actualizado || '', ultimoAcceso: u.ultimoAcceso || '',
      bloqueadoHasta: u.bloqueadoHasta || '', intentosFallidos: Number(u.intentosFallidos) || 0,
      base: u.base === true, claveInicial: u.claveInicial === true,
      cloudUserId: u.cloudUserId || '', cloudOwnerId: u.cloudOwnerId || '',
      cloudWorkspace: u.cloudWorkspace || ''
    };
  }
  function loadRaw() {
    if (registry) return registry;
    try {
      const p = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (p && Array.isArray(p.users)) registry = p;
    } catch (e) {}
    if (!registry) registry = { version: 1, users: [] };
    if (!Array.isArray(registry.users)) registry.users = [];
    return registry;
  }
  function saveRaw() {
    try { localStorage.setItem(KEY, JSON.stringify(registry)); } catch (e) {}
  }
  function audit(accion, detalle, actor) {
    let list = [];
    try { list = JSON.parse(localStorage.getItem(AUDIT_KEY) || '[]'); } catch (e) {}
    if (!Array.isArray(list)) list = [];
    list.unshift({ ts: nowISO(), actor: actor || '', accion: String(accion || ''), detalle: String(detalle || '') });
    if (list.length > 200) list.length = 200;
    try { localStorage.setItem(AUDIT_KEY, JSON.stringify(list)); } catch (e) {}
  }
  async function ensure() {
    const r = loadRaw();
    const ts = nowISO();
    let changed = false;
    /* Cuenta root: nivel superior, presente en todos los dispositivos. */
    const rootBase = r.users.find((u) => u.rol === 'root');
    if (!rootBase) {
      const namedRoot = r.users.find((u) => norm(u.usuario) === DEFAULT_ROOT_USER);
      if (namedRoot) {
        namedRoot.rol = 'root';
        namedRoot.activo = true;
        namedRoot.prediosTodos = true;
        namedRoot.predios = [];
        namedRoot.base = true;
        namedRoot.actualizado = ts;
        changed = true;
        audit('Cuenta root habilitada', 'La cuenta root existente recibió el nivel superior', 'sistema');
      } else {
        const hashRoot = await hashPassword(DEFAULT_ROOT_PASS);
        r.users.push({
          id: 'usr-root-base', usuario: DEFAULT_ROOT_USER, nombre: 'Root · Administración superior', email: '',
          rol: 'root', activo: true, prediosTodos: true, predios: [],
          clave: hashRoot, creado: ts, actualizado: ts, ultimoAcceso: '',
          bloqueadoHasta: '', intentosFallidos: 0, base: true, claveInicial: true
        });
        changed = true;
        audit('Cuenta inicial', 'Se creó la cuenta base root en este dispositivo', 'sistema');
      }
    }
    if (!r.users.some((u) => norm(u.usuario) === DEFAULT_USER)) {
      const hash = await hashPassword(DEFAULT_PASS);
      r.users.push({
        id: 'usr-admin-base', usuario: DEFAULT_USER, nombre: 'Administrador', email: '',
        rol: 'admin', activo: true, prediosTodos: true, predios: [],
        clave: hash, creado: ts, actualizado: ts, ultimoAcceso: '',
        bloqueadoHasta: '', intentosFallidos: 0, base: true, claveInicial: true
      });
      changed = true;
      audit('Cuenta inicial', 'Se creó la cuenta base admin en este dispositivo', 'sistema');
    }
    /* v3.52: los usuarios no administradores inician sin predios y nunca
       conservan el antiguo acceso global; solo ven los asignados y los que crean. */
    for (const u of r.users) {
      if (isAdminEquivalent(u.rol)) continue;
      if (u.prediosTodos === true) { u.prediosTodos = false; changed = true; }
      if (!Array.isArray(u.predios)) { u.predios = []; changed = true; }
    }
    if (changed) saveRaw();
  }
  function list() { return loadRaw().users.map(sanitize); }
  function find(id) { return sanitize(loadRaw().users.find((u) => u.id === id)); }
  function findRaw(id) { return loadRaw().users.find((u) => u.id === id) || null; }
  function findByUsername(username) {
    const u = norm(username);
    return sanitize(loadRaw().users.find((x) => norm(x.usuario) === u));
  }
  function findRawByUsername(username) {
    const u = norm(username);
    return loadRaw().users.find((x) => norm(x.usuario) === u) || null;
  }
  function sessionUserRaw() {
    try {
      const ses = norm(sessionStorage.getItem('rodal.sesion.v1') || '');
      if (!ses) return null;
      const u = loadRaw().users.find((x) => norm(x.usuario) === ses);
      return u && u.activo !== false ? u : null;
    } catch (e) { return null; }
  }
  function isAdminEquivalent(rol) { return rol === 'admin' || rol === 'root'; }
  function requireAdmin() {
    const u = sessionUserRaw();
    if (!u || !isAdminEquivalent(u.rol)) throw new Error('Solo un administrador o root puede gestionar usuarios.');
    return u;
  }
  function activeAdmins(exceptId) {
    return loadRaw().users.filter((u) => u.rol === 'admin' && u.activo !== false && u.id !== exceptId);
  }
  function activeRoots(exceptId) {
    return loadRaw().users.filter((u) => u.rol === 'root' && u.activo !== false && u.id !== exceptId);
  }
  async function create(data, opts) {
    opts = opts || {};
    const actor = requireAdmin();
    const r = loadRaw();
    const usuario = norm(data && data.usuario);
    const errU = validateUsername(usuario);
    if (errU) throw new Error(errU);
    if (r.users.some((u) => norm(u.usuario) === usuario)) throw new Error('Ese usuario ya existe; elige otro.');
    const emailNew = String(data && data.email || '').trim().toLowerCase();
    if (emailNew && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailNew)) throw new Error('Escribe un correo válido o deja el campo vacío.');
    const errP = validatePassword(data && data.clave);
    if (errP) throw new Error(errP);
    const rol = ROLES.includes(data && data.rol) ? data.rol : 'campo';
    if (rol === 'root' && actor.rol !== 'root') throw new Error('Solo la cuenta root puede crear otra cuenta root.');
    const hash = await hashPassword(data.clave);
    const ts = nowISO();
    const user = {
      id: 'usr-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8),
      usuario, nombre: String(data.nombre || '').trim() || usuario,
      email: emailNew,
      rol, activo: true,
      prediosTodos: isAdminEquivalent(rol),
      predios: isAdminEquivalent(rol) ? [] : Array.from(new Set((data.predios || []).map(String).filter(Boolean))),
      clave: hash, creado: ts, actualizado: ts, ultimoAcceso: '',
      bloqueadoHasta: '', intentosFallidos: 0
    };
    r.users.push(user);
    saveRaw();
    audit('Usuario registrado', usuario + ' · ' + rol + ' · ' + (user.prediosTodos ? 'todos los predios' : (user.predios.length ? user.predios.length + ' predio(s)' : 'sin predios')), opts.actor || actor.usuario);
    return sanitize(user);
  }
  async function update(id, patch, opts) {
    opts = opts || {};
    const actor = requireAdmin();
    const u = findRaw(id);
    if (!u) throw new Error('Usuario no encontrado.');
    patch = patch || {};
    if (u.rol === 'root' && actor.rol !== 'root' && u.id !== actor.id) throw new Error('Solo la cuenta root puede modificar cuentas root.');
    if (u.base && patch.usuario && norm(patch.usuario) !== norm(u.usuario)) throw new Error('El usuario de la cuenta base no se puede cambiar.');
    if (patch.usuario != null) {
      const usuario = norm(patch.usuario);
      const errU = validateUsername(usuario);
      if (errU) throw new Error(errU);
      if (loadRaw().users.some((x) => x.id !== id && norm(x.usuario) === usuario)) throw new Error('Ese usuario ya existe; elige otro.');
      u.usuario = usuario;
    }
    if (patch.nombre != null) u.nombre = String(patch.nombre || '').trim() || u.usuario;
    if (patch.email != null) {
      const emailNew = String(patch.email || '').trim().toLowerCase();
      if (emailNew && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailNew)) throw new Error('Escribe un correo válido o deja el campo vacío.');
      u.email = emailNew;
    }
    const nextRol = patch.rol != null ? (ROLES.includes(patch.rol) ? patch.rol : null) : u.rol;
    if (!nextRol) throw new Error('Rol no válido.');
    if (nextRol === 'root' && actor.rol !== 'root') throw new Error('Solo la cuenta root puede asignar el nivel root.');
    const nextActivo = patch.activo != null ? !!patch.activo : u.activo !== false;
    if (opts.selfId && opts.selfId === u.id && isAdminEquivalent(u.rol) && (nextRol !== u.rol || !nextActivo)) {
      throw new Error('No puedes quitarte tu propio rol de administrador/root ni desactivar tu cuenta.');
    }
    if (u.base && isAdminEquivalent(u.rol) && (nextRol !== u.rol || !nextActivo)) {
      throw new Error('La cuenta base ' + u.rol + ' no se puede desactivar ni cambiar de rol.');
    }
    if (u.rol === 'root' && (!isAdminEquivalent(nextRol) || !nextActivo) && activeRoots(u.id).length === 0) {
      throw new Error('Debe existir al menos una cuenta root activa.');
    }
    if (u.rol === 'admin' && (nextRol === 'campo' || nextRol === 'tecnico' || !nextActivo) && actor.rol !== 'root' && activeAdmins(u.id).length === 0) {
      throw new Error('Debe existir al menos un administrador activo.');
    }
    u.rol = nextRol;
    u.activo = nextActivo;
    if (isAdminEquivalent(u.rol)) { u.prediosTodos = true; u.predios = []; }
    else {
      u.prediosTodos = false;
      if (patch.predios != null) u.predios = Array.from(new Set(patch.predios.map(String).filter(Boolean)));
    }
    u.actualizado = nowISO();
    saveRaw();
    const det = [u.usuario + ' · ' + u.rol + ' · ' + (u.activo ? 'activo' : 'inactivo')];
    if (patch.clave) det.push('contraseña restablecida');
    audit('Usuario actualizado', det.join(' · '), opts.actor || actor.usuario);
    return sanitize(u);
  }
  async function remove(id, opts) {
    opts = opts || {};
    const actor = requireAdmin();
    const r = loadRaw();
    const idx = r.users.findIndex((u) => u.id === id);
    if (idx < 0) throw new Error('Usuario no encontrado.');
    const u = r.users[idx];
    if (opts.selfId && opts.selfId === id) throw new Error('No puedes eliminar tu propia cuenta.');
    if (u.rol === 'root' && actor.rol !== 'root') throw new Error('Solo la cuenta root puede eliminar cuentas root.');
    if (u.base && isAdminEquivalent(u.rol)) throw new Error('La cuenta base ' + u.rol + ' no se puede eliminar.');
    if (u.rol === 'root' && u.activo !== false && activeRoots(u.id).length === 0) throw new Error('No puedes eliminar la última cuenta root activa.');
    if (u.rol === 'admin' && u.activo !== false && actor.rol !== 'root' && activeAdmins(u.id).length === 0) throw new Error('No puedes eliminar al último administrador activo.');
    r.users.splice(idx, 1);
    saveRaw();
    audit('Usuario eliminado', u.usuario, opts.actor || actor.usuario);
    return true;
  }
  async function setPassword(id, pass, opts) {
    opts = opts || {};
    const actor = requireAdmin();
    const u = findRaw(id);
    if (!u) throw new Error('Usuario no encontrado.');
    if (u.rol === 'root' && actor.rol !== 'root' && u.id !== actor.id) throw new Error('Solo la cuenta root puede restablecer contraseñas root.');
    const errP = validatePassword(pass);
    if (errP) throw new Error(errP);
    u.clave = await hashPassword(pass);
    u.intentosFallidos = 0;
    u.bloqueadoHasta = '';
    u.claveInicial = false;
    u.actualizado = nowISO();
    saveRaw();
    audit('Contraseña restablecida', u.usuario, opts.actor || actor.usuario);
    return true;
  }
  async function authenticate(username, pass) {
    await ensure();
    const u = findRawByUsername(username);
    if (!u) return { ok: false, error: 'Usuario o contraseña incorrectos.' };
    if (u.bloqueadoHasta) {
      const until = new Date(u.bloqueadoHasta).getTime();
      if (until > Date.now()) {
        const min = Math.max(1, Math.ceil((until - Date.now()) / 60000));
        return { ok: false, error: 'Cuenta bloqueada temporalmente por intentos fallidos. Intenta en ' + min + ' minuto(s).' };
      }
      u.bloqueadoHasta = ''; u.intentosFallidos = 0; saveRaw();
    }
    const ok = await verifyPassword(pass, u.clave);
    if (!ok) {
      u.intentosFallidos = (Number(u.intentosFallidos) || 0) + 1;
      let msg = 'Usuario o contraseña incorrectos.';
      if (u.intentosFallidos >= MAX_FAILS) {
        u.bloqueadoHasta = new Date(Date.now() + LOCK_MS).toISOString();
        u.intentosFallidos = 0;
        audit('Cuenta bloqueada', u.usuario + ' · 5 intentos fallidos', 'sistema');
        msg = 'Cuenta bloqueada temporalmente por intentos fallidos. Intenta en 5 minutos.';
      }
      saveRaw();
      audit('Ingreso fallido', u.usuario, 'sistema');
      return { ok: false, error: msg };
    }
    if (u.activo === false) return { ok: false, error: 'Cuenta desactivada. Contacta al administrador.' };
    u.intentosFallidos = 0; u.bloqueadoHasta = ''; u.ultimoAcceso = nowISO();
    saveRaw();
    audit('Inicio de sesión', u.usuario, u.usuario);
    return { ok: true, user: sanitize(u) };
  }
  async function changeOwnPassword(id, current, next) {
    const s = sessionUserRaw();
    if (!s || s.id !== id) throw new Error('Inicia sesión con tu cuenta para cambiar la contraseña.');
    const u = findRaw(id);
    if (!u) throw new Error('Usuario no encontrado.');
    const ok = await verifyPassword(current, u.clave);
    if (!ok) throw new Error('La contraseña actual no coincide.');
    const errP = validatePassword(next);
    if (errP) throw new Error(errP);
    if (String(current) === String(next)) throw new Error('La nueva contraseña debe ser diferente a la actual.');
    u.clave = await hashPassword(next);
    u.claveInicial = false;
    u.actualizado = nowISO();
    saveRaw();
    audit('Cambio de contraseña', u.usuario, u.usuario);
    return true;
  }
  /* ---------------- espejo local de una cuenta de Supabase ---------------- */
  /* La cuenta se valida en Supabase Auth; aquí solo se guarda un espejo con
     hash PBKDF2 de la contraseña ya validada para permitir el ingreso sin
     conexión en este mismo dispositivo. No requiere sesión local previa. */
  function rawByCloudId(cloudUserId) {
    const id = String(cloudUserId || '');
    if (!id) return null;
    return loadRaw().users.find((x) => String(x.cloudUserId || '') === id) || null;
  }
  async function upsertCloudUser(data, opts) {
    opts = opts || {};
    const r = loadRaw();
    const cloudId = String(data && data.cloudUserId || '');
    const usuario = norm(data && data.usuario);
    const errU = validateUsername(usuario);
    if (errU) throw new Error(errU);
    let u = rawByCloudId(cloudId);
    if (!u) {
      const sameName = r.users.find((x) => norm(x.usuario) === usuario);
      if (sameName && (!sameName.cloudUserId || sameName.cloudUserId === cloudId)) u = sameName;
    }
    let finalName = usuario;
    if (r.users.some((x) => x !== u && norm(x.usuario) === finalName)) {
      finalName = (usuario.slice(0, 23) + '_' + (cloudId || 'x').replace(/[^a-zA-Z0-9]/g, '').slice(0, 4)).slice(0, 32);
    }
    const rol = ROLES.includes(data && data.rol) ? data.rol : 'campo';
    const ts = nowISO();
    const emailNew = String(data && data.email || '').trim().toLowerCase();
    if (!u) {
      u = {
        id: 'usr-cloud-' + (cloudId ? cloudId.slice(0, 8) : Date.now().toString(36)) + '-' + Math.random().toString(36).slice(2, 6),
        usuario: finalName, nombre: '', email: '', rol, activo: true,
        prediosTodos: isAdminEquivalent(rol), predios: [], clave: '',
        creado: ts, actualizado: ts, ultimoAcceso: '', bloqueadoHasta: '', intentosFallidos: 0
      };
      r.users.push(u);
    } else if (norm(u.usuario) !== finalName && finalName === usuario) {
      u.usuario = finalName;
    }
    u.usuario = finalName;
    u.cloudUserId = cloudId;
    u.cloudOwnerId = String(data && data.cloudOwnerId || '');
    u.cloudWorkspace = String(data && data.cloudWorkspace || '');
    u.nombre = String(data && data.nombre || '').trim() || finalName;
    u.email = emailNew;
    u.rol = rol;
    u.activo = data && data.activo === false ? false : true;
    u.prediosTodos = isAdminEquivalent(rol);
    u.predios = isAdminEquivalent(rol) ? [] : Array.from(new Set((data && data.predios || []).map(String).filter(Boolean)));
    if (data && data.clave != null) {
      u.clave = await hashPassword(data.clave);
      u.claveInicial = false;
      u.intentosFallidos = 0;
      u.bloqueadoHasta = '';
    }
    u.base = false;
    u.actualizado = ts;
    saveRaw();
    audit('Cuenta Supabase', finalName + ' · ' + rol + ' · ' + (u.activo ? 'activo' : 'inactivo'), opts.actor || finalName);
    return sanitize(u);
  }
  async function updateCloudMirror(cloudUserId, patch, opts) {
    opts = opts || {};
    const u = rawByCloudId(cloudUserId);
    if (!u) return null;
    patch = patch || {};
    let changed = false;
    if (patch.usuario != null) {
      const usuario = norm(patch.usuario);
      const errU = validateUsername(usuario);
      if (!errU && loadRaw().users.every((x) => x === u || norm(x.usuario) !== usuario)) {
        if (u.usuario !== usuario) {
          const prevName = u.usuario;
          u.usuario = usuario;
          changed = true;
          try {
            if (sessionStorage.getItem('rodal.sesion.v1') === prevName) sessionStorage.setItem('rodal.sesion.v1', usuario);
          } catch (e) {}
        }
      }
    }
    if (patch.nombre != null) {
      const nombre = String(patch.nombre || '').trim() || u.usuario;
      if (u.nombre !== nombre) { u.nombre = nombre; changed = true; }
    }
    if (patch.email != null) {
      const email = String(patch.email || '').trim().toLowerCase();
      if (u.email !== email) { u.email = email; changed = true; }
    }
    if (patch.rol != null && ROLES.includes(patch.rol) && u.rol !== patch.rol) { u.rol = patch.rol; changed = true; }
    if (patch.activo != null && !!u.activo !== !!patch.activo) { u.activo = !!patch.activo; changed = true; }
    if (patch.predios != null) {
      const next = Array.from(new Set(patch.predios.map(String).filter(Boolean)));
      if (JSON.stringify(next) !== JSON.stringify(u.predios || [])) { u.predios = next; changed = true; }
    }
    if (isAdminEquivalent(u.rol)) {
      if (!u.prediosTodos) { u.prediosTodos = true; changed = true; }
      if ((u.predios || []).length) { u.predios = []; changed = true; }
    } else if (u.prediosTodos) { u.prediosTodos = false; changed = true; }
    u.cloudOwnerId = String(patch.cloudOwnerId || u.cloudOwnerId || (opts && opts.ownerId) || '');
    u.cloudWorkspace = String(patch.cloudWorkspace || u.cloudWorkspace || (opts && opts.workspace) || '');
    if (patch.clave != null && String(patch.clave)) {
      u.clave = await hashPassword(patch.clave);
      u.claveInicial = false;
      u.intentosFallidos = 0;
      u.bloqueadoHasta = '';
      changed = true;
    }
    if (!changed) return sanitize(u);
    u.actualizado = nowISO();
    saveRaw();
    audit('Cuenta Supabase actualizada', u.usuario + ' · ' + u.rol + ' · ' + (u.activo ? 'activo' : 'inactivo'), opts.actor || 'sistema');
    return sanitize(u);
  }
  function removeCloudMirror(cloudUserId) {
    const r = loadRaw();
    const idx = r.users.findIndex((x) => String(x.cloudUserId || '') === String(cloudUserId || ''));
    if (idx < 0 || !cloudUserId) return false;
    const u = r.users[idx];
    r.users.splice(idx, 1);
    saveRaw();
    audit('Cuenta Supabase eliminada', u.usuario + ' · espejo local eliminado', 'sistema');
    return true;
  }
  function findByCloudUserId(cloudUserId) {
    return sanitize(rawByCloudId(cloudUserId));
  }

  /* Al crear un predio nuevo, un Responsable Técnico local lo recibe para no
     perder acceso; no permite reasignar predios existentes. */
  async function assignCreatedPredio(predioId) {
    const s = sessionUserRaw();
    if (!s || !predioId || isAdminEquivalent(s.rol)) return false;
    const u = findRaw(s.id);
    if (!u) return false;
    u.predios = Array.from(new Set([...(Array.isArray(u.predios) ? u.predios : []), String(predioId)]));
    u.prediosTodos = false;
    u.actualizado = nowISO();
    saveRaw();
    audit('Predio asignado al creador', u.usuario + ' · ' + predioId, 'sistema');
    return true;
  }
  function auditList() {
    try {
      const list = JSON.parse(localStorage.getItem(AUDIT_KEY) || '[]');
      return Array.isArray(list) ? list : [];
    } catch (e) { return []; }
  }
  function reset() { registry = null; }

  window.FOREST_USERS = {
    KEY, AUDIT_KEY, DEFAULT_USER, DEFAULT_PASS, DEFAULT_ROOT_USER, DEFAULT_ROOT_PASS, PBKDF2_ITER, MAX_FAILS, LOCK_MS, ROLES,
    validateUsername, validatePassword, hashPassword, verifyPassword,
    ensure, list, find, findByUsername, findByCloudUserId, create, update, remove, setPassword,
    authenticate, changeOwnPassword, assignCreatedPredio, audit, auditList, reset,
    upsertCloudUser, updateCloudMirror, removeCloudMirror
  };
})();
