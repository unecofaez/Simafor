# Módulo de control de usuarios, privilegios y predios

**Fecha de actualización:** 30 de diciembre de 2026
**Estado:** implementado en la versión **3.36**, ampliado en la **3.39** y con nivel **root** en la **3.42** de `forestal-pwa` (caché `controlforestal-v90`)
**Archivos principales:** `forestal-pwa/app.js`, `forestal-pwa/usuarios.js`, `forestal-pwa/index.html`, `forestal-pwa/sw.js`, `forestal-pwa/cloud-config.json`, `supabase/schema.sql`, `supabase/functions/admin-usuario/index.ts`

## 1. Objetivo

El **control de usuarios de la aplicación** ahora vive en **Supabase** para que una persona
pueda ingresar desde **cualquier equipo** con su usuario o correo y contraseña. La app
conserva su funcionamiento **offline-first**: después del primer acceso en un dispositivo,
guarda un **espejo local cifrado** que permite volver a entrar sin conexión.

- **Supabase Auth** valida la contraseña.
- **`rodal_perfiles`** guarda el nombre de usuario visible (`usuario`), nombre y correo.
- **`rodal_miembros`** y **`rodal_miembro_predios`** definen rol, estado activo, espacio y
  predios asignados.
- El **panel de control de usuarios** (solo administrador) crea, edita, desactiva, elimina y
  restablece contraseñas mediante la Edge Function `admin-usuario`.
- El administrador también puede **migrar cuentas locales pendientes** a Supabase desde el
  mismo panel.

## 2. Roles y privilegios

| Privilegio | Root | Administrador | Responsable Técnico | Auxiliar de campo |
| --- | :---: | :---: | :---: | :---: |
| Ver predios, rodales, mapa y reportes | ✓ | ✓ | ✓ | ✓ |
| Marcar árboles, marqueos y fauna | ✓ | ✓ | ✓ | ✓ |
| Crear y editar rodales e importar geometrías | ✓ | ✓ | ✓ | ✓ |
| Crear, editar y eliminar predios | ✓ | ✓ | ✓ | — |
| Cargar, editar y vincular autorizaciones SEMARNAT | ✓ | ✓ | ✓ | — |
| Ajustar categorías de marqueo y coeficiente mórfico | ✓ | ✓ | ✓ | — |
| Sincronizar con Supabase | ✓ | ✓ | Solo predios asignados o creados por el usuario | Solo predios asignados |
| Importar respaldo o restablecer demo | ✓ | ✓ | — | — |
| Reemplazar la nube con los datos del dispositivo | ✓ | ✓ | — | — |
| Agregar, cambiar rol, desactivar o quitar usuarios | ✓ | ✓ | — | — |
| Gestionar cuentas root | ✓ | — | — | — |
| Gobierno global: todas las cuentas de todos los espacios | ✓ | — | — | — |
| Registrar usuarios, asignar predios y restablecer contraseñas | ✓ | ✓ | — | — |
| Ver solo los predios asignados a su cuenta | ✓ | ✓ | ✓ | ✓ |

El **administrador siempre ve todos los predios**. **Root** es el nivel superior: tiene todos los privilegios del administrador y además controla todas las cuentas, incluidas las de administrador, en cualquier dispositivo.

### 2.1 Controles de sincronización y auditoría (v3.39)

- **Quién puede sincronizar:** el administrador siempre. Un Responsable Técnico o Auxiliar de campo solo si tiene predios asignados (`rodal_miembro_predios`) o predios creados por él mismo (`rodal_predios.creado_por`). Si no tiene ninguno, `rodal_sync` rechaza con `SIN_PERMISO` antes de modificar datos o incrementar la revisión.
- **Predios creados por el usuario:** el Responsable Técnico puede dar de alta predios nuevos (individual o por geometría). El servidor los reconoce como nuevos, los sella con `creadoPor`/`creadoPorEmail`, los asigna automáticamente al creador y le permite seguir sincronizándolos. El creador conserva acceso aunque el administrador cambie la lista de predios asignados. El Auxiliar de campo no puede crear predios nuevos: los que intente incluir se ignoran.
- **Límite por predio:** un miembro restringido solo actualiza sus predios permitidos; los predios ajenos y sus rodales, marcas, fauna, sanidad, autorizaciones y GPS se conservan intactos.
- **Datos del último editor para el admin:** cada sincronización guarda `updated_by`, `updated_by_email`, `updated_by_usuario`, `updated_by_nombre`, `updated_by_rol`, `device_id`, `updated_at` y `updated_meta` (predios cambiados, nuevos, eliminados y resumen de conteos) en `rodal_snapshots`. `rodal_estado_meta`, `rodal_estado` y `rodal_sync` los devuelven. En **Ajustes → Nube**, la tarjeta **Última actualización en la nube** los muestra al administrador; la primera sincronización y la confirmación de reemplazo de la nube avisan quién publicó para no borrar su trabajo.
- **Auditoría por predio:** `rodal_predios` y el JSON del snapshot guardan `creadoPor`, `creadoPorEmail`, `creadoEn`, `actualizadoPor`, `actualizadoPorEmail` y `actualizadoEn`; la ficha del predio muestra **Alta del predio** y **Última actualización**. Solo se actualiza la marca de tiempo cuando el contenido del predio cambia.
- **Esquema:** requiere ejecutar `supabase/schema.sql` v3.39; es aditivo e idempotente. Para los demás roles se asignan predios
concretos o la opción **Todos los predios**.

Al iniciar sesión en Supabase, la app guarda el rol y los predios en el espejo local; el
**rol efectivo** sigue siendo el más restrictivo entre el espejo local y la sesión de
Supabase. La **pestaña Nube** de Ajustes continúa siendo exclusiva del administrador; el
resto de los roles sincroniza con la sesión de Supabase iniciada en la pantalla de ingreso.

### 2.2 Cuenta root · nivel superior y gobierno global (v3.42)

- **Root local en cada dispositivo:** `FOREST_USERS.ensure()` crea la cuenta base `root` (usuario `root`, contraseña inicial `marqueo1`, `base:true`) junto con `admin`. La pantalla de ingreso no muestra pistas de credenciales. Root puede iniciar sesión sin conexión, gestionar todas las cuentas locales (incluidas las de administrador) y crear otras cuentas root; un administrador normal no puede editar, eliminar, desactivar ni cambiar la contraseña de una cuenta root. Las cuentas base root y admin están protegidas: no se pueden eliminar, desactivar ni cambiar de rol; root sí puede cambiar su propia contraseña desde **Mi cuenta**.
- **Root en Supabase:** `rodal_perfiles` agrega `es_root boolean` y `activo boolean`; `rodal_miembros.rol` acepta `root`; `rodal_rol` devuelve `root` para un perfil root activo; `rodal_es_admin` incluye root; `rodal_predios_permitidos` devuelve `null` (todos) para root; `rodal_acceso_actual` reconoce root en cualquier espacio o en su propio espacio y bloquea perfiles inactivos. `rodal_sync`/`rodal_estado`/`rodal_estado_meta` tratan a root como administrador. Las funciones de miembros impiden que un administrador normal modifique o quite cuentas root.
- **Crear la primera cuenta Root en Supabase:** un administrador puede crear una cuenta con rol **Root** desde **Panel de control de usuarios → Crear nuevo usuario** únicamente si aún no existe ninguna cuenta root (bootstrap). Una vez creada, solo root puede crear, editar o eliminar cuentas root. El formulario de equipo normal sigue ofreciendo Admin/Responsable/Auxiliar; root ve además la opción Root.
- **Gobierno global de cuentas:** la Edge Function `admin-usuario` incorpora `isRoot` (perfil `es_root` activo) y las acciones `global_listar`, `global_actualizar`, `global_password` y `global_eliminar`. Al iniciar sesión como root de Supabase, el panel muestra **Gobierno global de cuentas** con todas las cuentas de todos los espacios/dispositivos: restablecer contraseña (Supabase Auth), activar/desactivar (perfil + membresías) y eliminar (Auth + perfil + membresías). Se protege la propia cuenta root, el último root activo y los propietarios de espacios con datos (para ellos solo se permite desactivar). Root también puede restablecer la contraseña del propietario.
- **Despliegue:** ejecutar `supabase/schema.sql` v3.42 y redesplegar la Edge Function `admin-usuario` (`supabase functions deploy admin-usuario`).
- **Pruebas:** `schema-root-test.mjs`, `edge-admin-usuario-test.mjs` ampliada, `root-superadmin-test.mjs` (local y Supabase) y regresiones de usuarios/login/roles/ajustes/nube.

## 3. Inicio de sesión desde cualquier equipo (v3.36)

### 3.1 Flujo en línea

1. Al abrir la app se carga `cloud-config.json` (URL del proyecto, clave pública y espacio
   por omisión). El archivo se incluye en la caché del service worker.
2. La pantalla de ingreso pide **Usuario o correo** y contraseña y **no muestra credenciales ni pista de primer acceso**: las cuentas se asignan desde Supabase. Si se escribe un usuario,
   la RPC pública `rodal_usuario_email(p_usuario)` devuelve el correo de su perfil; si se
   escribe un correo se usa directamente.
3. La app autentica en **Supabase Auth** (`/auth/v1/token?grant_type=password`) y llama a
   `rodal_acceso_actual()`. Esta RPC devuelve `ok`, `rol`, `owner_id`, `workspace`,
   `predios` y `prediosTodos`, y valida que la cuenta siga activa:
   - Si al administrador lo creó como miembro y su membresía está inactiva o fue retirada,
     devuelve `CUENTA_INACTIVA` y no permite entrar.
   - Una cuenta de Supabase sin perfil previo se registra como propietaria de su propio
     espacio (comportamiento multiespacio anterior).
4. La sesión se guarda en `localStorage['rodal.cloud.v1']` (`token`, `refresh`, `userId`,
   `ownerId`, `workspace`, `role`, `usuario`, `nombre`, `email`) y se abre la app.
5. `cloudVerifyAccess()` revalida la sesión al arrancar: si el administrador desactivó o
   retiró la cuenta, se cierra la sesión y se muestra el aviso correspondiente.

**Regla de autoridad en línea:** si el usuario existe en Supabase, una contraseña
incorrecta, una cuenta desactivada o una cuenta retirada **no** caen al acceso local
aunque exista un espejo en el dispositivo. La cuenta base local `admin` / `marqueo1` deja
de aceptarse en línea cuando `rodal_hay_perfiles()` indica que el proyecto ya tiene
perfiles; solo sirve como arranque inicial o en modo sin conexión.

### 3.2 Espejo local y uso sin conexión

Tras un inicio de sesión exitoso en Supabase, la app guarda un espejo en
`localStorage['rodal.usuarios.v1']` mediante `FOREST_USERS.upsertCloudUser()`:

- conserva `cloudUserId`, `cloudOwnerId`, `cloudWorkspace`, usuario, nombre, correo, rol,
  estado y predios;
- guarda la contraseña como hash **PBKDF2-HMAC-SHA256 con sal** (nunca en claro);
- permite iniciar sesión **sin conexión** en ese mismo dispositivo con el usuario o correo
  y la contraseña del último acceso válido;
- se actualiza cuando el administrador edita el rol/estado/predios/contraseña de esa
  persona en este dispositivo, o cuando `cloudVerifyAccess()` / `refreshCloudTeam()`
  reciben la lista actualizada.

**Límite conocido:** una desactivación hecha en otro equipo aplica en cuanto el dispositivo
recupera internet e inicia sesión o revalida la sesión; mientras permanezca sin conexión,
el espejo local puede seguir permitiendo el ingreso con la última contraseña válida
guardada en ese dispositivo. Para equipos compartidos, cierra sesión al terminar.

### 3.3 Cierre de sesión

`logoutLocal()` elimina la sesión de la pestaña, limpia token, refresh, espacio y equipo de
Supabase (`clearCloudSessionData()`), y conserva el espejo local cifrado para permitir el
siguiente ingreso sin conexión. El botón **Cerrar sesión** está en **Ajustes → General →
Mi cuenta** y en **Ajustes → App**.

### 3.4 Cambio de contraseña propio

- **Con sesión Supabase:** se pide la contraseña actual, se reautentica contra
  `/auth/v1/token`, se actualiza con `PUT /auth/v1/user` (`{ password }`) y se actualiza el
  hash del espejo local. Requiere conexión.
- **Solo local (modo legacy o sin sesión Supabase):** se usa `FOREST_USERS.changeOwnPassword`
  como antes.

## 4. Panel de administración (Ajustes → Panel de control de usuarios)

### 4.1 Modo Supabase (cuando hay sesión de Supabase activa)

`viewUsuarios()` muestra `#cloud-users-card` con las cuentas que devuelve
`rodal_miembros_listar`:

- **Resumen:** Usuarios, Activos, Administradores y Predios.
- **Lista:** avatar, nombre, `@usuario`, correo, rol, estado, predios, cuenta propietaria y
  acciones **Editar**, **Contraseña**, **Desactivar/Activar** y **Eliminar**.
- **Crear usuario** (`data-form="usuario-cloud"`): usuario, nombre, correo obligatorio, rol,
  contraseña inicial con confirmación y predios. Llama a la Edge Function `admin-usuario`
  con `action: "crear"`. Si el correo o el usuario ya existen recibe un error claro.
- **Editar** (`data-form="usuario-cloud-editar"`): usuario, nombre, rol, activo y predios.
  La cuenta propietaria no se edita desde aquí; un administrador no puede cambiarse su
  propio rol ni desactivarse.
- **Restablecer contraseña** (`data-form="cloud-reset-pass"`): cambia la contraseña en
  Supabase Auth y en el espejo local; no aplica a la cuenta propietaria.
- **Desactivar/Activar** y **Eliminar**: ejecutan `action: "actualizar"` y
  `action: "eliminar"` en la Edge Function. Si la cuenta fue creada por este
  administrador, al eliminarla se borra también de Supabase Auth; si solo se había
  agregado por correo, se conserva su cuenta Auth y se le retira la membresía.
- **Búsqueda y filtros:** `#user-search` y chips **Todos, Admin, Técnicos, Campo,
  Inactivos**, con contador y estado vacío.
- **Matriz de privilegios** de referencia al final del panel.

Los usuarios no administradores que lleguen a la ruta ven únicamente el aviso de acceso
restringido y no ven el botón del panel ni la pestaña Nube.

### 4.2 Cuentas locales pendientes de migrar

Mientras existan cuentas en el registro local sin `cloudUserId` (por ejemplo la cuenta base
`admin` o usuarios creados en versiones anteriores), el panel muestra
`#local-pending-card` con **Migrar a Supabase** (`data-form="usuario-importar"`):

1. Pide un correo obligatorio y una contraseña inicial.
2. Crea la cuenta en Supabase Auth, su perfil, membresía y predios mediante `admin-usuario`.
3. Enlaza la cuenta local con el `user_id` devuelto y reemplaza su hash por la nueva
   contraseña, para que desde ese momento el control sea central.

También se puede **Eliminar local** una cuenta pendiente sin afectar a Supabase.

### 4.3 Modo local (sin sesión Supabase)

Si no hay sesión de Supabase activa (por ejemplo, uso sin conexión o proyecto sin
configurar), el panel mantiene el registro local seguro de la v3.35: `#local-users-card`,
indicadores, búsqueda, filtros, formulario desplegable `data-form="usuario-local"`,
edición, contraseña, activar/desactivar, eliminar, bloqueo tras 5 intentos, protecciones del
último administrador y bitácora. Este modo es el respaldo offline; la fuente central de
cuentas es Supabase.

### 4.4 Ajustes y equipo

- **Ajustes → General:** muestra la sesión (Supabase o local), Mi cuenta, cambio de
  contraseña y acceso al panel de usuarios.
- **Ajustes → Nube (solo administrador):** configuración del proyecto, sincronización,
  espacios y tarjeta de **Equipo** (`teamCardBody`). El equipo permite además agregar por
  correo a una cuenta ya existente en Supabase Auth (`rodal_miembro_agregar`, que crea o
  enlaza su perfil) y registrar una cuenta nueva con `admin-usuario`.

## 5. Predios asignados en la app

- `allowedPredioSet()` usa el rol y los predios del espejo local (sincronizados desde
  `rodal_acceso_actual`) y los del miembro en Supabase cuando hay sesión, intersectando
  restricciones. `null` significa todos.
- `visiblePredios()` alimenta listados, inicio, mapa, marqueo, biodiversidad, sanidad,
  opciones de autorizaciones, descarga de mapas y exportaciones. `getPredio()` devuelve
  `undefined` para predios no permitidos y las rutas directas se redirigen a Predios.
- Las autorizaciones visibles se filtran por `predioId` asignado.
- Si un Responsable Técnico crea un predio nuevo, se le asigna automáticamente en su
  espejo local para no perder el acceso mientras el administrador actualiza Supabase.

## 6. Supabase: tablas, RPC, RLS y Edge Function

### 6.1 Esquema aditivo (v3.36)

Además de `rodal_miembros` y `rodal_miembro_predios` (v3.31), `supabase/schema.sql` agrega:

```sql
create table if not exists public.rodal_perfiles (
  user_id    uuid        primary key references auth.users (id) on delete cascade,
  usuario    text        not null,
  nombre     text        not null default '',
  email      text        not null default '',
  owner_id   uuid        references auth.users (id) on delete set null,
  creada_por_admin boolean not null default false,
  creado     timestamptz not null default now(),
  actualizado timestamptz not null default now()
);
create unique index if not exists rodal_perfiles_usuario_idx
  on public.rodal_perfiles (lower(usuario));
```

- `usuario` es único sin distinguir mayúsculas y se usa para iniciar sesión.
- `owner_id` identifica al administrador que invitó/creó la cuenta; sirve para bloquear el
  acceso si se le retira la membresía.
- `creada_por_admin = true` solo para cuentas creadas por `admin-usuario`; al eliminarlas
  se borra también su cuenta Auth. Las cuentas invitadas por correo conservan su Auth.
- RLS de `rodal_perfiles`: cada usuario ve su propio perfil y el propietario ve los perfiles
  de su equipo; sin DML directo para `anon`/`authenticated`.
- Al final del esquema se otorgan permisos explícitos al rol `service_role` sobre tablas,
  secuencias y funciones de `public` (solo lo usa la Edge Function en el servidor); sin
  estos permisos `admin-usuario` responde `permission denied for table rodal_perfiles`.

### 6.2 Funciones y RPC nuevas

- `rodal_perfil_actual()`: devuelve el perfil del usuario autenticado; si no existe lo crea
  a partir de su correo/metadatos de Auth.
- `rodal_acceso_actual(p_owner uuid, p_workspace text)`: resuelve espacio, rol, predios y
  perfil para el inicio de sesión; aplica `CUENTA_INACTIVA` a miembros desactivados o
  retirados. Si una cuenta retirada también es propietaria de su propio espacio con datos,
  se le permite trabajar en ese espacio propio.
- `rodal_usuario_email(p_usuario text)`: RPC pública (solo lectura) que traduce usuario a
  correo para el ingreso por nombre de usuario.
- `rodal_hay_perfiles()`: indicador público para permitir el arranque inicial con la cuenta
  base local solo antes de que existan perfiles en Supabase.
- `rodal_miembro_agregar(...)`: ahora crea o enlaza el perfil del invitado con
  `owner_id = administrador` y `creada_por_admin = false`; así una cuenta agregada por
  correo queda bloqueada si se le retira la membresía.
- `rodal_miembros_listar(...)`: incluye `usuario` y `nombre` de cada perfil.
- Se conservan `rodal_predios_permitidos`, `rodal_puede_predio`, `rodal_estado`,
  `rodal_sync`, `rodal_miembros_listar`, `rodal_miembro_actualizar` y
  `rodal_miembro_quitar` con sus reglas de rol y predios.

### 6.3 Edge Function `admin-usuario`

`supabase/functions/admin-usuario/index.ts` valida el JWT del llamador con
`/auth/v1/user`, comprueba con la clave de servicio que sea propietario o administrador
activo del espacio y expone:

| Acción | Uso |
| --- | --- |
| `crear` | Crea la cuenta en Supabase Auth (`email_confirm: true`), su perfil (`creada_por_admin: true`), la membresía y los predios. Valida correo, usuario (`3–32`, `[a-z0-9._-]`), contraseña (`≥8` con letra y número, no comunes) y rol. Revierte si falla un paso posterior. |
| `actualizar` | Cambia usuario, nombre, rol, activo y/o predios de un miembro. Rechaza modificar al propietario. Actualiza metadatos de Auth. |
| `password` | Restablece la contraseña de un miembro en Supabase Auth (nunca del propietario). |
| `eliminar` | Quita la membresía y los predios; si la cuenta fue creada por este administrador (`creada_por_admin`) borra perfil y cuenta Auth; si era invitada, conserva Auth y deja su perfil ligado al administrador para bloquear su ingreso. |

La clave de servicio nunca llega al navegador. Después de actualizar el proyecto hay que
ejecutar el `supabase/schema.sql` completo y desplegar la función:

```bash
supabase functions deploy admin-usuario
```

> Sin el esquema actualizado, el login por Supabase responde que falta ejecutar
> `supabase/schema.sql`. Sin la función desplegada, el panel de Supabase muestra el aviso
> correspondiente y el modo local sigue disponible.

## 7. Pruebas

- **`usuarios-supabase-test.mjs`** (nueva, Edge/Playwright ~412 × 915 con Supabase
  simulado): login de administrador por usuario (resolución de correo + Auth), creación del
  espejo local, panel `#cloud-users-card`, alta/edición/contraseña/desactivación/eliminación
  mediante `admin-usuario`, migración de cuenta local, rechazo de cuenta desactivada,
  cambio de contraseña propio en Supabase, rechazo de contraseña incorrecta sin caer al
  espejo, ingreso sin conexión con el espejo cifrado y rol de campo sin pestaña Nube.
- **`schema-acceso-test.mjs`** (PGlite): perfil automático del propietario, resolución de
  usuario a correo, perfil creado al agregar miembro, acceso con rol/predios, bloqueo de
  miembro desactivado y retirado, `rodal_hay_perfiles` y cuenta nueva sin perfil.
- **`edge-admin-usuario-test.mjs`** (Node con Supabase simulado): validaciones y seguridad
  de las acciones `crear`, `actualizar`, `password` y `eliminar`, protección del
  propietario, rechazo de miembro no administrador, cuentas creadas por admin vs.
  invitadas y rechazo de JWT inválido.
- **`usuarios-admin-test.mjs`** (regresión del modo local): PBKDF2, bloqueo tras 5
  intentos, roles, predios, último administrador, cambio de contraseña y bitácora.
- **`roles-panel-test.mjs`**, **`ajustes-panel-test.mjs`**, **`login-test.mjs`**,
  **`cloud-sync-test.mjs`** y **`schema-usuarios-test.mjs`** actualizados para el panel
  Supabase y la versión 3.36.

### 7.1 Pruebas v3.39

- **`schema-usuarios-test.mjs`** (PGlite): rechazo de sincronización sin predios sin incrementar revisión; campo asignado sincroniza su predio; técnico crea/da de alta un predio nuevo, queda asignado y conserva acceso aunque el admin reasigne; autorizaciones del predio nuevo; campo no puede colar predios nuevos; metadatos del último editor (`updated_by_*`, `updated_meta`).
- **`sync-permisos-admin-test.mjs`** (Edge/Playwright 412 × 915): tarjeta del último editor en Ajustes → Nube, actualización tras publicar, aviso en primera sincronización/reemplazo, predio creado por técnico visible en cliente, predio ajeno oculto y auditoría en la ficha del predio.
- Regresiones en verde: `schema-gps-test.mjs`, `schema-acceso-test.mjs`, `schema-v325-test.mjs`, `schema-test.mjs`, `cloud-sync-test.mjs`, `usuarios-supabase-test.mjs`, `login-test.mjs`, `roles-panel-test.mjs`, `ajustes-panel-test.mjs`, `no-programado-test.mjs`, `nuevas-funciones-test.mjs`, `gps-campo-test.mjs`, `mapas-gps-marqueo-test.mjs` y `net-test.mjs`.

## 8. Límites y migración

- La contraseña **no** se guarda en claro: en Supabase vive en Supabase Auth; en el
  dispositivo solo queda un hash PBKDF2 del último acceso válido para uso sin conexión.
- El control central aplica en cuanto el equipo tiene internet; sin conexión manda el
  espejo local. Una persona con acceso técnico al navegador de un dispositivo puede
  inspeccionar los datos locales de ese dispositivo, por lo que conviene cerrar sesión en
  equipos compartidos.
- Las cuentas locales antiguas siguen disponibles hasta migrarlas desde el panel; al
  migrarlas se crea su cuenta Supabase y se enlaza el espejo local.
- Para una instalación nueva: ejecuta `supabase/schema.sql`, despliega `admin-usuario`,
  inicia sesión con una cuenta de Supabase Auth (creada en el panel de Supabase o la
  primera cuenta propietaria) y desde el panel crea las demás cuentas.
