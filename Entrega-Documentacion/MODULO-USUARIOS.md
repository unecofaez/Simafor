# Módulo de control de usuarios, privilegios y predios

**Fecha de incorporación:** 29 de diciembre de 2026  
**Estado:** implementado en la versión **3.35** de `forestal-pwa` (caché `controlforestal-v83`)  
**Archivos principales:** `forestal-pwa/usuarios.js`, `forestal-pwa/app.js`, `forestal-pwa/styles.css`, `supabase/schema.sql`, `supabase/functions/admin-usuario/index.ts`

## 1. Objetivo

El **panel de control de usuarios** es la única vía para dar de alta cuentas, asignar
privilegios y decidir **qué predios ve y trabaja cada usuario**. La gestión es
**exclusivamente para administradores**; el resto de los roles solo puede consultar la
matriz de permisos y nunca ve formularios ni acciones de alta, edición, desactivación,
baja o restablecimiento de contraseñas.

La app funciona sin conexión con un **registro local de usuarios** en el dispositivo y,
cuando hay Supabase configurado, administra además el **equipo en la nube** con las
mismas reglas de rol y asignación de predios. El inicio de sesión de la app
(`#login-screen`) valida contra este registro local; la sesión de Supabase (Ajustes → Nube)
es independiente y opcional para sincronizar.

## 2. Roles y privilegios

| Privilegio | Administrador | Responsable Técnico | Auxiliar de campo |
| --- | :---: | :---: | :---: |
| Ver predios, rodales, mapa y reportes | ✓ | ✓ | ✓ |
| Marcar árboles, marqueos y fauna | ✓ | ✓ | ✓ |
| Crear y editar rodales e importar geometrías | ✓ | ✓ | ✓ |
| Crear, editar y eliminar predios | ✓ | ✓ | — |
| Cargar, editar y vincular autorizaciones SEMARNAT | ✓ | ✓ | — |
| Ajustar categorías de marqueo y coeficiente mórfico | ✓ | ✓ | — |
| Sincronizar con Supabase | ✓ | ✓ | ✓ |
| Importar respaldo o restablecer demo | ✓ | — | — |
| Reemplazar la nube con los datos del dispositivo | ✓ | — | — |
| Agregar, cambiar rol, desactivar o quitar usuarios | ✓ | — | — |
| Registrar usuarios, asignar predios y restablecer contraseñas | ✓ | — | — |
| Ver solo los predios asignados a su cuenta | ✓ | ✓ | ✓ |

**Regla de rol efectivo:** cuando el usuario local tiene un rol y además inicia sesión en
Supabase con otro, la app aplica el **más restrictivo** de los dos. Así un usuario local
de campo no hereda privilegios de administrador de Supabase en ese dispositivo, y un
administrador local que sincroniza como Responsable Técnico conserva los límites del rol
de nube. Sin sesión de Supabase manda el rol del usuario local.

El **administrador siempre ve todos los predios**, incluidos los que se creen después.
Para los demás roles se asignan predios concretos o la opción **Todos los predios**.

## 3. Registro local de usuarios (`forestal-pwa/usuarios.js`)

### 3.1 Estructura y almacenamiento

- `localStorage['rodal.usuarios.v1']`: `{ version, users[] }` con `id`, `usuario`, `nombre`,
  `email`, `rol`, `activo`, `prediosTodos`, `predios[]`, `clave` (hash), `creado`,
  `actualizado`, `ultimoAcceso`, `bloqueadoHasta`, `intentosFallidos`, `base`,
  `claveInicial`.
- `localStorage['rodal.usuarios.auditoria.v1']`: bitácora de hasta 200 movimientos
  (`ts`, `actor`, `accion`, `detalle`).
- La sesión activa se guarda en `sessionStorage['rodal.sesion.v1']` con el usuario; se
  conserva al recargar la pestaña y se elimina al cerrar sesión. Los campos de la API
  pública nunca devuelven el hash de la contraseña.
- Al primer arranque se crea la cuenta base `admin` / `marqueo1` con rol administrador,
  `base: true` y `claveInicial: true`. La interfaz avisa que debe cambiarse la contraseña
  inicial; no se obliga en el primer ingreso para no romper el acceso de campo existente.

### 3.2 Criterios de seguridad aplicados

1. **Contraseñas nunca en claro:** PBKDF2-HMAC-SHA256 con sal aleatoria de 16 bytes
   (`crypto.subtle`, 120,000 iteraciones en HTTPS/localhost; respaldo JS puro con 20,000
   iteraciones en contextos sin WebCrypto). El registro guarda
   `pbkdf2$sha256$<iteraciones>$<sal>$<hash>`.
2. **Política de contraseña:** mínimo 8 caracteres (máximo 128), al menos una letra y un
   número; rechaza contraseñas comunes; no puede ser igual a la anterior al cambiarla.
3. **Usuario único y válido:** normalizado a minúsculas, 3 a 32 caracteres
   `[a-z0-9._-]`; sin distinguir mayúsculas.
4. **Bloqueo por fuerza bruta:** a los 5 intentos fallidos la cuenta se bloquea 5 minutos
   con mensaje genérico; la contraseña correcta tampoco entra mientras dure el bloqueo.
   El administrador puede restablecer la contraseña para desbloquear de inmediato.
5. **Gestión solo para administradores:** las funciones de alta, edición, baja y
   restablecimiento verifican que la sesión local sea de un administrador activo, además
   de que la interfaz oculte las acciones a los demás roles.
6. **Protección de cuentas críticas:** no se puede eliminar ni desactivar la propia
   cuenta; el administrador no puede quitarse su propio rol; siempre debe quedar al menos
   un administrador activo. La cuenta base no cambia su nombre de usuario.
7. **Mínimo privilegio en predios:** un rol distinto de administrador solo ve los predios
   asignados. Si no tiene ninguno, la app muestra el estado vacío y bloquea rutas directas
   a predios no asignados (`getPredio` comprueba el permiso).
8. **Cambio de contraseña propio:** desde Ajustes → Mi cuenta con la contraseña actual.
9. **Cierre de sesión completo:** al cerrar sesión local se limpian también el token,
   espacio y equipo de Supabase para no heredar la nube al siguiente usuario del
   dispositivo.
10. **Auditoría:** altas, cambios de rol/estado, asignación de predios, restablecimientos,
    bloqueos, ingresos fallidos, inicios de sesión y cambios de contraseña quedan en la
    bitácora visible para el administrador.

### 3.3 API `window.FOREST_USERS`

`ensure()`, `list()`, `find(id)`, `findByUsername(usuario)`, `create(datos, opts)`,
`update(id, cambios, opts)`, `remove(id, opts)`, `setPassword(id, clave, opts)`,
`authenticate(usuario, clave)`, `changeOwnPassword(id, actual, nueva)`,
`assignCreatedPredio(id)`, `validateUsername`, `validatePassword`, `hashPassword`,
`verifyPassword`, `audit(accion, detalle, actor)`, `auditList()`, `reset()`.

## 4. Panel de administración (Ajustes → Panel de control de usuarios)

Para un administrador muestra:

1. **Usuarios de la app** (`#local-users-card`): resumen por rol y activos; lista con
   avatar, nombre, `@usuario`, correo, rol, estado, predios asignados, último acceso y
   acciones **Editar**, **Contraseña**, **Desactivar/Activar**, **Eliminar**; formulario
   **Registrar un usuario nuevo** con usuario, nombre, correo opcional, rol, contraseña y
   confirmación, y casillas de predios (con opción **Todos los predios**); aviso de
   seguridad si la cuenta base conserva la contraseña inicial; bitácora desplegable.
2. **Equipo en Supabase** (si hay sesión): lista de miembros con rol, estado y predios;
   cambio de rol, activar/desactivar, quitar, botón **Predios** para editar la asignación,
   formulario para agregar una cuenta existente por correo y formulario para **registrar
   un usuario nuevo en Supabase** mediante la función `admin-usuario`.
3. **Permisos por rol**: matriz de referencia.

Los usuarios no administradores que abran la ruta ven únicamente la matriz y el aviso de
que se requiere un administrador. En Ajustes el botón del panel solo aparece a
administradores o cuando hay sesión de Supabase (modo lectura para el equipo).

### 4.1 Edición y hojas

- **Editar usuario** (`data-form="usuario-editar"`): usuario (excepto cuenta base o a sí
  mismo), nombre, correo, rol, activo y predios. Los cambios de rol a administrador
  fuerzan todos los predios.
- **Restablecer contraseña** (`data-form="reset-user-pass"`): nueva contraseña y
  confirmación; limpia intentos fallidos y bloqueo.
- **Mi cuenta** (`data-form="mi-password"`): contraseña actual, nueva y confirmación.
- **Predios del miembro en Supabase** (`data-form="miembro-predios"`): casillas de
  predios y opción todos; llama a `rodal_miembro_actualizar` con `p_predios`/`p_todos`.

## 4.3 Panel amigable (v3.33)

- **Ajustes con pestañas:** el panel de usuarios se abre desde **Ajustes → General** o
  desde **Nube → Equipo**; Ajustes separa General, Marqueo, Datos, Nube y App.
- **Encabezado y estadísticas:** bloque `panel-hero` con sesión y rol; 4 indicadores
  visuales (Admin, Responsable Técnico, Auxiliar, Activos) en `#local-users-card`.
- **Búsqueda y filtros:** `#user-search` filtra en vivo por nombre, usuario, correo, rol
  y predios (sin acentos); los chips **Todos, Admin, Técnicos, Campo, Inactivos** aplican
  filtros combinables con la búsqueda y muestran el contador y un estado vacío.
- **Tarjetas táctiles:** avatar, nombre/@usuario, rol, punto de estado, predios
  destacados, último acceso y acciones en cuadrícula (2 columnas en móvil, 4 en
  pantallas mayores). El formulario de alta se mantiene desplegable dentro de la tarjeta.

## 4.4 Panel solo de la app y nube solo administrador (v3.35)

- El **panel de control de usuarios** administra **únicamente las cuentas locales de la
  aplicación**; ya no muestra el equipo de Supabase dentro del panel. Cabecera
  `root-hero`, banner de **Acceso de administrador**, 4 indicadores (Usuarios, Activos,
  Administradores, Predios), botón **Crear nuevo usuario** que abre un formulario
  desplegable (`ui.userFormOpen`, `data-action="toggle-user-form"`), búsqueda, filtros,
  tarjetas y matriz de privilegios.
- Los roles no administradores solo ven un aviso de **acceso restringido** si llegan a
  la ruta; no ven el botón del panel ni cuentas locales.
- **Nube y Supabase solo administrador:** la pestaña **Nube** de Ajustes solo se muestra
  al administrador y concentra Supabase y el equipo (`teamCardBody`). Para otros roles
  hay 4 pestañas (General, Marqueo, Datos, App). `cloudSignIn`, `runCloudSync`,
  sincronización automática y las acciones de nube se bloquean fuera de admin; al
  iniciar sesión local un no administrador se limpia una sesión de nube heredada.
- **Privilegios conservados:** Admin, Responsable Técnico y Auxiliar de campo con sus
  permisos, predios asignados, PBKDF2-SHA256, bloqueo, bitácora, cambio de contraseña
  propio y protección del último administrador.

## 5. Predios asignados en la app

- `allowedPredioSet()` combina la restricción local con la del miembro en Supabase cuando
  corresponde (intersección). `null` significa todos.
- `visiblePredios()` alimenta listados, inicio, mapa, marqueo, biodiversidad, sanidad,
  opciones de autorizaciones, descarga de mapas y exportaciones. `getPredio()` devuelve
  `undefined` para predios no permitidos y las rutas directas se redirigen a Predios.
- Las autorizaciones visibles se filtran por `predioId` asignado.
- Si un Responsable Técnico local crea un predio nuevo, se le asigna automáticamente para
  no perder el acceso; no puede reasignarse predios existentes por esa vía.

## 6. Supabase: tabla, RPC, RLS y Edge Function

### 6.1 Esquema aditivo (v3.31)

```sql
alter table public.rodal_miembros add column if not exists predios_todos boolean not null default true;

create table if not exists public.rodal_miembro_predios (
  owner_id uuid not null,
  workspace text not null default 'principal',
  user_id uuid not null,
  predio_id text not null,
  created_at timestamptz not null default now(),
  primary key (owner_id, workspace, user_id, predio_id),
  foreign key (owner_id, workspace, user_id)
    references public.rodal_miembros (owner_id, workspace, user_id) on delete cascade
);
```

`predios_todos = true` (valor heredado) mantiene el comportamiento anterior: el miembro
ve todos los predios. Al asignar predios explícitamente se guarda `predios_todos = false`
y las filas de `rodal_miembro_predios` (puede quedar vacío = sin predios). El alta o
actualización sin `p_predios`/`p_todos` conserva compatibilidad.

### 6.2 Funciones y RLS

- `rodal_predios_permitidos(owner, workspace)` devuelve `null` (todos) para propietario,
  admin o `predios_todos = true`, o el arreglo de predios asignados. Es `security definer`
  y de solo lectura.
- `rodal_puede_predio`, `rodal_puede_autorizacion` y `rodal_filtrar_estado` aplican la
  restricción en RLS y en las RPC.
- `rodal_estado` devuelve la copia filtrada: solo predios asignados y autorizaciones
  ligadas a esos predios. `rodal_sync`:
  - **admin/propietario o miembro con todos los predios:** estado completo como antes;
  - **técnico con predios restringidos:** conserva los predios y autorizaciones ajenas
    existentes y aplica solo los predios asignados presentes en el payload; puede
    actualizar configuración;
  - **campo:** conserva predios, configuración y autorizaciones del administrador; solo
    inyecta rodales de predios permitidos presentes en el payload (los ajenos quedan
    intactos).
- RLS: el snapshot JSON completo solo lo leen administradores directamente; los miembros
  usan la RPC filtrada. Las tablas normalizadas (`rodal_predios`, `rodal_rodales`,
  `rodal_marqueos`, `rodal_marcas`, `rodal_fauna`, `rodal_sanidad`,
  `rodal_autorizaciones`, anualidades y vértices) filtran por predio asignado.
  `rodal_miembro_predios` solo es visible para el propio miembro o un administrador.
- `rodal_miembros_listar` devuelve `predios[]` y `prediosTodos` de cada miembro.
- `rodal_miembro_agregar` y `rodal_miembro_actualizar` aceptan `p_predios text[]` y
  `p_todos boolean`; validan administrador del espacio, rol y propiedad del espacio.
  Al degradar un admin a otro rol sin indicar predios, se aplica mínimo privilegio (sin
  predios) hasta que el administrador los asigne.

### 6.3 Registro de usuarios en Supabase (`admin-usuario`)

`supabase/functions/admin-usuario/index.ts`:

1. Valida el JWT del llamador con `/auth/v1/user` usando la clave anónima.
2. Comprueba con la clave de servicio que el llamador sea propietario o miembro activo
   con rol `admin` del espacio.
3. Valida correo, contraseña (misma política que local) y rol.
4. Rechaza correos ya registrados (evita duplicados; para existentes se usa “Agregar por
   correo”).
5. Crea la cuenta en Supabase Auth (`email_confirm: true`) y la agrega a
   `rodal_miembros` con `predios_todos` y, si corresponde, a `rodal_miembro_predios` con
   los predios válidos del espacio.
6. Si falla la membresía o la asignación, revierte la cuenta recién creada.

La clave de servicio nunca llega al navegador. La función se despliega una vez:

```bash
supabase functions deploy admin-usuario
```

Si la función no está desplegada, la app muestra un aviso y permite seguir usando el
registro local y el alta por correo de cuentas ya existentes. Si el proyecto ya tenía
miembros con el esquema anterior, quedan con `predios_todos = true` (todos los predios)
hasta que un administrador les asigne predios explícitos.

## 7. Pruebas

- **`usuarios-admin-test.mjs`** (nueva, Edge/Playwright 390 × 844): alta local con
  contraseña cifrada, política de contraseña, usuario duplicado, edición de rol y predios,
  login de usuario restringido, filtrado de listado y bloqueo de ruta directa, panel
  oculto para no administradores, rechazo de altas sin sesión admin, bloqueo tras 5
  intentos, restablecimiento y desbloqueo por administrador, usuario sin predios, cambio
  de contraseña propio, protecciones de último administrador y bitácora.
- **`schema-usuarios-test.mjs`** (PGlite): idempotencia del esquema, asignación explícita
  de predios, filtrado de `rodal_estado` para técnico y campo, conservación de predios y
  autorizaciones ajenas en `rodal_sync`, RLS por predio y por snapshot, y rechazo de
  gestión para rol campo.
- Regresiones existentes: `roles-panel-test.mjs`, `login-test.mjs`,
  `cloud-sync-test.mjs`, `nuevas-funciones-test.mjs`, `no-programado-test.mjs`,
  `descarga-githubpages-test.mjs` y la suite completa de 28 pruebas Playwright.

## 8. Límites del modelo local

El registro local es un control de acceso **en el dispositivo** para que la app sea
usable sin conexión y para separar la experiencia de cada rol. En un navegador, los datos
locales (incluido el hash) viven en el almacenamiento del usuario del dispositivo; una
persona con acceso técnico al navegador podría inspeccionarlos. Para separación real
entre varias personas y equipos, usa Supabase con el esquema actualizado y la función
`admin-usuario`: ahí las reglas de rol y predios se aplican en el servidor con RLS y
RPC `security definer`. No reutilices contraseñas importantes en cuentas locales y
cambia la contraseña inicial de `admin`.
