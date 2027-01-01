# Control Forestal MX · Sistema de Trazabilidad para el marqueo de arbolado — despliegue en GitHub Pages + Supabase + mapas offline

Guía paso a paso para publicar la app en internet con **GitHub Pages**, conectarla a una
base de datos **Supabase** y preparar **imágenes satelitales offline hasta para 50 000 ha**
antes de salir a campo.

**Actualizado:** 1 de enero de 2027 (v3.55, panel de usuarios con botón directo **Predios** por fila para asignar predios sin editar toda la cuenta; aviso claro si el usuario es Administrador/root; sin cambios de esquema; v3.54, criterios de conservación y protección por predio: dos KML/KMZ separados (AVC y franjas) cargados tras validar rodales, buffer de 50 m y aviso de Conservación y Protección al abrir el marqueo; sin cambios de esquema; v3.53, uso del suelo y vegetación por predio desde Ellipsis Drive/PostGIS con recorte `polygon-clipping`, resumen, GeoJSON/CSV y mapa; sin cambio de esquema; v3.52, control de usuarios rediseñado: admin/root ven todos y asignan, usuarios nuevos sin predios de la nube y con predios propios auto-sincronizados; actualizar `supabase/schema.sql` v3.52 y redesplegar `admin-usuario`; v3.51, varios polígonos separados por predio con `MultiPolygon`, lista `poligonos`, KML por polígono y SQL v3.51; v3.50, importación de permisos de modificación al programa de manejo con campos nuevos y SQL v3.50; v3.49 18 esquemas SVG en Guía y Biodiversidad con botón Ampliar; v3.48 geoportal con predios importados persistentes y capas WMS visibles por defecto + Guía ambiental Restauración/Agua/Pastoreo; v3.47 GPS de campo con Go To decimal/DMS/UTM y brújula; v3.46 importar predios cargados y catálogo WMS de INEGI/SEMARNAT/CONAFOR; geoportal de capas de polígonos PostGIS/Ellipsis v3.45, Predios importados y zoom a rodales; zoom/consulta del rodal v3.44; captura de marqueo v3.43; root v3.42, GPS v3.40 y sincronización v3.39) · ruta de trabajo `1AppMarqueo`.

> La app es *local-first*: sigue funcionando sin señal aunque GitHub o Supabase no estén
> disponibles. La nube es una copia de respaldo y el mapa offline vive en el teléfono.

---

## 0. Resumen y requisitos

| Componente | Para qué | Requisito |
|---|---|---|
| GitHub Pages | Publicar la PWA con HTTPS (necesario para GPS e instalación) | Cuenta de GitHub |
| Supabase | Respaldo/sincronización de predios, rodales, marcas y fauna | Cuenta gratuita |
| Cache Storage | Guardar teselas satelitales en el dispositivo | Navegador moderno (Chrome, Edge, Safari 16+) |
| GPS | Ubicación dentro del rodal | HTTPS (GitHub Pages lo da) o `localhost` |

**Estructura del repositorio**

```
1AppMarqueo/
├─ .github/workflows/pages.yml      # publica forestal-pwa en GitHub Pages
├─ .gitignore
├─ supabase/schema.sql              # tablas + RLS + función rodal_sync
├─ DESPLIEGUE-GITHUB-SUPABASE.md    # esta guía
├─ PASO-A-PASO-IMPLEMENTACION.md     # implementación integral
├─ Entrega-Documentacion/            # documentos listos para entregar
└─ forestal-pwa/                    # la aplicación (se publica tal cual)
   ├─ index.html
   ├─ app.js
   ├─ styles.css
   ├─ sw.js
   ├─ manifest.webmanifest
   ├─ .nojekyll
   ├─ cloud-config.example.json
   ├─ cloud-config.json          # vacío; opcional para precargar Supabase
   └─ vendor/ ...
```

---

## Parte A — Publicar en GitHub Pages

### A.1 Crear el repositorio

1. Entra a <https://github.com> → **New repository**.
2. Nombre sugerido: `Simafor`.
3. Visibilidad: **Public** (GitHub Pages gratuito funciona en repositorios públicos).
4. No marques “Add a README”, “Add .gitignore” ni licencia: ya existen en el proyecto.
5. **Create repository**.

### A.2 Subir el proyecto

Abre PowerShell en la carpeta raíz `1AppMarqueo` (donde está `forestal-pwa`) y ejecuta.
Sustituye `unecofaez` por tu nombre de GitHub.

> La carpeta `1AppMarqueo` puede contener respaldos y documentos personales.
> Por eso se agregan **solo** las carpetas y archivos de la app, no todo el directorio.

```powershell
git init
git add forestal-pwa supabase .github .gitignore `
        README.md DESPLIEGUE-GITHUB-SUPABASE.md PASO-A-PASO-IMPLEMENTACION.md `
        MEMORIA-GESTION.md INFORME-MRV-SEMARNAT.md ANEXO-CAMPOS-IMPORTACION.md `
        GUIA-DE-USO-Control-Forestal-MX.pptx Entrega-Documentacion
git commit -m "Rodal: PWA de marqueo con mapas offline y Supabase"
git branch -M main
git remote add origin https://github.com/unecofaez/Simafor.git
git push -u origin main
```

> Si Git pide identidad:
> ```powershell
> git config --global user.name "Tu Nombre"
> git config --global user.email "tu-correo@ejemplo.mx"
> ```
>
> Si más adelante cambias la app, repite:
> ```powershell
> git add forestal-pwa supabase .github DESPLIEGUE-GITHUB-SUPABASE.md
> git commit -m "cambios"
> git push
> ```

### A.3 Activar GitHub Pages con Actions

El archivo `.github/workflows/pages.yml` ya está listo y publica la carpeta `forestal-pwa`.

1. En el repositorio: **Settings → Pages**.
2. En **Build and deployment → Source**, elige **GitHub Actions**.
3. Ve a la pestaña **Actions** y espera el flujo **“Publicar en GitHub Pages”**.
4. Cuando termine en verde, la URL aparece en **Settings → Pages** y en el paso
   *deploy* del flujo:
   `https://unecofaez.github.io/Simafor/`

Cada `git push` a `main` vuelve a publicar automáticamente. También puedes lanzarlo a
mano desde **Actions → Publicar en GitHub Pages → Run workflow**.

### A.4 Verificar la publicación

1. Abre la URL en el teléfono. Debe cargar “Control Forestal MX · Sistema de Trazabilidad para el marqueo de arbolado”.
2. Comprueba el candado HTTPS (obligatorio para GPS).
3. Menú del navegador → **Instalar app** (o “Agregar a pantalla de inicio”).
4. Abre la app instalada y confirma que entra a pantalla completa.

### A.5 Actualizar la app

1. Haz cambios en `forestal-pwa/`.
2. Si cambiaste `app.js`, `styles.css` o `index.html`, sube el número de caché en
   `sw.js` (por ejemplo `rodal-v63` → `rodal-v64`) para forzar la actualización.
3. `git add forestal-pwa supabase .github *.md`
4. `git commit -m "cambios"` y `git push`.
5. En el teléfono, cierra y abre la app dos veces: la primera instala el nuevo service
   worker y la segunda sirve los archivos nuevos.
6. Si el cambio incluye `supabase/schema.sql`, ejecútalo otra vez en **SQL Editor**. Es
   idempotente y no borra datos.

---

## Parte B — Conectar Supabase (base de datos)

### B.1 Crear el proyecto

1. Entra a <https://supabase.com> → **Start your project** → crea una organización.
2. **New project**:
   - Nombre: `Simafor`
   - Contraseña de base de datos: guárdala en un lugar seguro.
   - Región: la más cercana (por ejemplo `East US`).
3. Espera a que termine la provisión (1–2 minutos).

### B.2 Ejecutar el SQL

1. En Supabase: **SQL Editor → New query**.
2. Abre `supabase/schema.sql`, cópialo completo y pégalo.
3. **Run**. Debe terminar sin errores (`Success. No rows returned`).

> Si ya tenías la versión anterior, vuelve a ejecutar el script completo: es idempotente
> y agrega las columnas de revisión y de clasificación (`clas_sup`, `tratamiento`,
> `subclas`), la tabla `rodal_miembros`, las políticas RLS de solo lectura, la RPC ligera
> `rodal_estado_meta` y las nuevas funciones de espacio/equipo/sincronización. **No borra
> datos**: tus predios, rodales y marcas siguen igual y la primera sincronización los
> conserva.

El script crea y protege:

| Objeto | Función |
|---|---|
| `rodal_snapshots` | Copia exacta del estado por espacio, con `revision` y autor de la última publicación. |
| `rodal_miembros` | Equipo autorizado por espacio: `rol` = `admin`, `tecnico` o `campo`, con alta/baja por correo. |
| `rodal_predios` | Predios normalizados (con `autorizacion_id`). |
| `rodal_predios` | Predios con municipio, estado, anualidad, superficie, autorización vinculada y (v3.28) `umafor`, `umafor_nombre` y `vol_modo`. |
| `rodal_rodales` | Rodales con anualidad, superficie, intensidad, **manejo forestal** (`metodo_manejo`, `tratamiento_silvicola`), volumen autorizado y existencias por grupo, validación contra la poligonal, geometría GeoJSON y clasificación (`clas_sup`, `tratamiento`, `subclas`). |
| `rodal_marqueos` | Marqueos parciales por rodal (nombre, folio, fecha, estado). |
| `rodal_marcas` | Una fila por árbol marcado (marqueo, grupo, `especie` v3.28, Ø, altura, volumen, GPS, fecha). |
| `rodal_fauna` | Registros de fauna por rodal. |
| `rodal_autorizaciones` | Ficha completa del oficio SEMARNAT y texto original. |
| `rodal_autorizacion_anualidades` | Volumen autorizado por anualidad y especie, con la columna `clave` (año de inicio del periodo) que agrupa los rodales y define el cupo del periodo. |
| `rodal_autorizacion_vertices` | Vértices de la poligonal autorizada (WGS84). |
| `rodal_config` | Categorías, grupos y coeficientes configurados. |
| `rodal_mis_espacios()` | RPC: espacios propios y compartidos del usuario, con rol y revisión. |
| `rodal_miembros_listar/agregar/actualizar/quitar(...)` | RPC: administración del equipo (solo administradores). |
| `rodal_estado(...)` | RPC: devuelve la copia exacta, la revisión y quién publicó. |
| `rodal_estado_meta(...)` | RPC ligera: devuelve solo revisión, rol y autor; permite decidir si hace falta bajar el estado completo. |
| `rodal_sync(...)` | RPC: publica el estado con control de revisión y de rol. |
| `rodal_marcas_v`, `rodal_marqueos_v`, `rodal_resumen_v` | Vistas para reportes SQL (incluyen marqueo y anualidad). |
| `rodal_autorizaciones_v`, `rodal_autorizacion_anualidades_v` | Vistas de la autorización y sus anualidades. |

> **Seguridad:** las tablas ya **no aceptan escrituras directas** (`insert`, `update`,
> `delete`) desde la app. Los usuarios autenticados solo pueden **leer** los espacios
> donde son miembros; toda escritura pasa por las RPC, que validan rol y revisión. Si
> intentas escribir directo con la API, Supabase responde `permission denied`.

> Es idempotente: puedes volver a ejecutarlo para actualizar el esquema.
> Si ya habías ejecutado una versión anterior, este script reemplaza vistas, políticas y
> funciones, y conserva los datos. Al reejecutarlo agrega la columna `clave` a
> `rodal_autorizacion_anualidades`, las columnas `clas_sup`, `tratamiento` y `subclas` a
> `rodal_rodales`, y la RPC `rodal_estado_meta`, y rellena lo que falte sin tocar el
> contenido existente. La app sigue funcionando si `rodal_estado_meta` aún no existe
> (sincroniza con el flujo completo), pero conviene ejecutarlo para aprovechar la ruta
> rápida y guardar la clasificación del shapefile en la nube.

### B.2.1 Cargar una autorización SEMARNAT ya preparada

La carpeta `supabase/` incluye `carga_autorizacion_quebrada_cebollas.sql`, con el oficio
del **Ejido Quebrada de Cebollas** (Santiago Papasquiaro, Durango) ya convertido a SQL:
predio, autorización, las 20 filas de volumen por anualidad y los 9 vértices.

1. Ejecuta primero `supabase/schema.sql`.
2. Crea al menos un usuario en **Authentication → Users**.
3. Abre `supabase/carga_autorizacion_quebrada_cebollas.sql` y pégalo en **SQL Editor**.
4. **Run**. El bloque `do $$ … $$` toma el primer usuario de `auth.users`; si tienes
   varios, cambia la línea `v_user uuid := …` por el UUID del usuario correcto.
5. Verifica con la consulta final: debe devolver `10` anualidades y `100039` m³.

> También puedes generar este SQL desde la app: **Autorización → Descargar SQL**. Es la
> misma estructura y sirve para cualquier oficio que cargues.

### B.3 Crear usuarios y roles (Admin / Responsable Técnico / Auxiliar de campo)

Desde la v3.36 la app usa **Supabase Auth** también para entrar a la aplicación: la
pantalla de ingreso pide **usuario o correo** y contraseña, y el rol, espacio y predios se
resuelven en el servidor con `rodal_acceso_actual()`. El panel de control de usuarios crea
las cuentas en Supabase Auth mediante la Edge Function `admin-usuario` (ver B.6.2), por lo
que no necesitas crear cada cuenta a mano, aunque sí debes tener al menos una cuenta
confirmada para el primer acceso de administrador.

1. **Authentication → Providers → Email**: activado.
2. Para pruebas, en **Authentication → Sign In / Providers** puedes desactivar
   *Confirm email* (o confirma el usuario manualmente).
3. **Authentication → Users → Add user**:
   - Correo: `admin@tupredio.mx`
   - Contraseña: una segura.
   - Marca **Auto Confirm User**.
4. Repite **Add user** para cada **Responsable Técnico** y **Auxiliar de campo** (`tecnico1@…`, `campo1@…`). Todos deben aparecer como *Confirmed*; si no, no podrán iniciar sesión.

**¿Quién tiene cada rol?**

- **Propietario del espacio:** el usuario que hizo la **primera publicación** de ese
  espacio (por ejemplo `admin@…` en el espacio `principal`). Siempre es administrador.
- **Admin (`admin`):** control total. Crea/edita/elimina predios, carga o vincula
  autorizaciones SEMARNAT, cambia coeficientes y categorías, importa respaldos, reemplaza
  la nube y administra al equipo desde el **Panel de control de usuarios**.
- **Responsable Técnico (`tecnico`):** gestiona datos técnicos: predios, autorizaciones,
  rodales, importación de geometrías y configuración. **No** administra usuarios ni
  reemplaza la nube.
- **Auxiliar de campo (`campo`):** marca árboles, crea y edita rodales existentes,
  marqueos, registros de fauna, mapas y reportes. **No** puede tocar predios,
  autorizaciones, configuración ni usuarios; el servidor rechaza esos cambios aunque se
  fuerce la petición.

**Crear o migrar usuarios (desde la app, v3.36):**

1. Inicia sesión en la pantalla de ingreso con tu cuenta de **Supabase Auth** (propietario
   o administrador).
2. **Ajustes → General → Panel de control de usuarios**. La tarjeta `#cloud-users-card`
   lista las cuentas de Supabase y muestra el botón **Crear nuevo usuario**.
3. Llena usuario, nombre, correo, rol (**Auxiliar de campo**, **Responsable Técnico** o
   **Admin**), contraseña inicial y predios. Pulsa **Guardar en Supabase**: la Edge Function
   crea la cuenta en Supabase Auth, su perfil (`rodal_perfiles`), la membresía y los predios.
4. Las cuentas locales antiguas aparecen en **Cuentas locales pendientes**; pulsa **Migrar a
   Supabase**, escribe el correo y la contraseña inicial para enlazarlas.
5. Desde la misma tarjeta puedes **Editar** (usuario, nombre, rol, activo y predios),
   restablecer **Contraseña**, **Desactivar/Activar** y **Eliminar**. La persona entra desde
   cualquier equipo con su usuario o correo y contraseña; tras su primer acceso en un
   dispositivo también puede entrar sin conexión.

> El rol se guarda en `rodal_miembros` y se valida en el servidor en cada sincronización.
> El propietario del espacio no se puede quitar ni degradar. Un miembro desactivado deja
> de leer y de escribir de inmediato.

**Si prefieres hacerlo por SQL** (con los correos ya creados):

```sql
select public.rodal_miembro_agregar('principal', 'campo1@tupredio.mx', 'campo', null);
select public.rodal_miembro_agregar('principal', 'tecnico1@tupredio.mx', 'tecnico', null);
select public.rodal_miembro_agregar('principal', 'supervisor@tupredio.mx', 'admin', null);
select * from public.rodal_miembros;
```

### B.4 Obtener URL y clave

1. **Project Settings → API**.
2. Copia:
   - **Project URL** → `https://xxxx.supabase.co`
   - **anon public** (o *publishable key*)

> La clave `anon` está diseñada para ser pública. La seguridad real la da el RLS del SQL.
> **Nunca** uses la clave `service_role` en la app ni la publiques.

> **Importante:** la URL debe ser **solo** `https://xxxx.supabase.co`. No agregues
> `/rest/v1/` ni `/auth/v1/`: la app arma esas rutas automáticamente. Si pegas la
> dirección de la API (`https://xxxx.supabase.co/rest/v1/`), la conexión falla con
> `Invalid path specified in request URL`.

### B.5 Configurar la app

1. Edita `forestal-pwa/cloud-config.json` con la URL y la clave pública del proyecto y
   publica la app (o ábrela en local):
   ```json
   {
     "url": "https://xxxx.supabase.co",
     "key": "TU_CLAVE_ANON_PUBLICA",
     "workspace": "principal"
   }
   ```
   La app carga este archivo al abrir, así que un equipo nuevo queda conectado sin capturar
   nada.
2. En la pantalla de ingreso escribe tu **usuario o correo** y contraseña de Supabase. La
   app autentica en Supabase Auth y muestra tu **rol** (Admin, Responsable Técnico o
   Auxiliar de campo) y tu espacio.
3. La pestaña **Ajustes → Nube** (solo administrador) sirve para revisar la URL/clave del
   proyecto, **Probar conexión**, **Sincronizar ahora** y administrar el **Equipo**. La
   sesión de la app no se inicia desde ahí.
4. **Sincronizar ahora** → publica tus cambios y trae los de los demás usuarios. La
   primera vez puede pedirte cómo unir los datos del dispositivo con los de la nube
   (ver B.6).
5. La **sincronización automática** viene activada: guarda unos segundos después de cada
   cambio y sincroniza al recuperar internet. Desactívala si prefieres hacerlo a mano.

En la misma sección puedes cambiar de **espacio disponible** (propio o compartido). Al
elegir un espacio compartido, la app baja su estado y te asigna el rol que el
administrador te dio.

Verifica en Supabase → **Table Editor**:

- `rodal_snapshots`: 1 fila por espacio, con `revision`, `updated_by` y `updated_by_email`.
- `rodal_miembros`: el equipo invitado con su rol y estado.
- `rodal_predios`, `rodal_rodales`, `rodal_marqueos`, `rodal_marcas`, `rodal_fauna`: filas normalizadas.
- `rodal_autorizaciones`, `rodal_autorizacion_anualidades`, `rodal_autorizacion_vertices`: autorización cargada desde el QR/PDF.

### B.6 Cómo se sincroniza el trabajo de varias personas

La app está pensada para campo sin señal y para que **varias personas trabajen a la vez
sin pisarse**:

1. Sin internet, cada cambio se guarda en `localStorage` del dispositivo.
2. Al volver la conexión (o al pulsar **Sincronizar ahora**), la app:
   - **Baja** la última revisión del espacio.
   - **Mezcla en tres vías**: último estado conocido de la nube (*base*), tus cambios
     (*local*) y los cambios de los demás (*nube*).
   - **Sube** el resultado solo si la revisión base sigue siendo la actual.
3. **Dos técnicos marcando rodales distintos del mismo predio** se combinan solos: cada
   marca, marqueo y registro de fauna tiene su propio identificador y se une por rodal.
4. **Si dos personas cambian el mismo dato de forma distinta**, la app abre la hoja
   **“Cambios en conflicto”** y te deja elegir, caso por caso, entre *Mío* y *Nube*.
   Nada se reemplaza sin esa decisión.
5. **Control de revisión:** si otro usuario publicó mientras editabas, el servidor
   responde `CONFLICTO_REVISION` y **no escribe nada**. La app vuelve a bajar, mezcla y
   reintenta automáticamente (hasta 6 intentos).
6. **Reglas por rol y predios:** los cambios de predios, autorizaciones y configuración
   los acepta el servidor si quien publica es `admin` o `tecnico` (Responsable Técnico).
   Un usuario de campo (`campo`) puede publicar rodales, marqueos, marcas, fauna,
   geometría de rodales y reportes. Solo `admin` administra usuarios y reemplaza la nube.
   Desde la **v3.31** cada miembro puede tener **predios asignados** (`predios_todos =
   false` + filas en `rodal_miembro_predios`): las RPC `rodal_estado`/`rodal_sync` y la
   RLS solo exponen esos predios; los predios y autorizaciones ajenos se conservan
   intactos al sincronizar. El propietario y los administradores siempre ven todos.
7. **Ruta rápida y tolerancia a fallos:** antes de bajar todo el estado, la app consulta
   `rodal_estado_meta` (revisión, rol y autor). Si la revisión coincide y no hay cambios
   locales, no descarga nada; si hay cambios locales, publica directo con `rodal_sync`.
   Si la nube avanzó, baja y mezcla. Cuando la RPC no existe (esquema anterior), usa el
   flujo completo. Cada petición tiene tiempo de espera con cancelación y los fallos
   transitorios se reintentan con retroceso; los cambios hechos durante una sincronización
   en curso quedan pendientes y se reenvían.

**Primera sincronización en un dispositivo con datos previos:** la app muestra un
resumen (predios en la nube, predios en el dispositivo, revisión y quién publicó) y ofrece:

- **Combinar ambos** (recomendado): une lo que solo existe en un lado y pregunta por los
  choques.
- **Usar la nube:** reemplaza este dispositivo con la copia de Supabase.
- **Subir mis datos y reemplazar la nube:** solo para administradores; útil cuando este
  dispositivo es la versión buena. Pide confirmación.

**Regla de trabajo recomendada:** un solo `workspace` por predio/equipo; todos los
técnicos entran a ese espacio. El administrador carga predios y autorizaciones; cada
técnico marca sus rodales y sincroniza al terminar el día. Ya no hay que “bajar antes de
editar”: la mezcla evita que una subida borre el trabajo de otro.

### B.6.1 Descargar e importar el PDF oficial directo (Edge Function)

El QR del resolutivo solo contiene la liga al PDF oficial y el servidor de SEMARNAT no
permite leerlo desde el navegador (sin CORS). Para que la app pueda descargarlo e
importarlo sin salir, el repositorio incluye la Edge Function
`supabase/functions/descargar-resolutivo/index.ts`.

En **GitHub Pages** la app usa directamente esta Edge Function (no llama a
`/api/descargar-resolutivo`, que solo existe en Vercel). Si la app está publicada en
**Vercel**, primero intenta la función `/api/descargar-resolutivo` y, si falta o no está
configurada, recurre a la Edge Function de Supabase.

**Qué hace**

- La app envía la liga del QR a
  `https://<proyecto>.supabase.co/functions/v1/descargar-resolutivo?url=...` usando la
  sesión del usuario. Si la función se desplegó con el nombre por omisión del editor
  (`index`), la app la detecta y reintenta con
  `https://<proyecto>.supabase.co/functions/v1/index?url=...` sin intervención del usuario.
- La función valida que la liga sea `http`/`https` de `semarnat.gob.mx` o sus
  subdominios (`*.semarnat.gob.mx`), incluido `sngf.semarnat.gob.mx:8080`,
  sigue redirecciones oficiales (máximo 4), descarga el PDF (máximo 20 MB), comprueba
  que sea un PDF real (`%PDF-`) y lo devuelve a la app.
- La app extrae el texto con pdf.js **en el dispositivo** y llena la ficha, igual que al
  cargar el archivo a mano.
- Requiere **internet** y **sesión iniciada en Supabase**. Si no hay sesión, no hay red o
  la función falla, siguen disponibles **Abrir PDF oficial**, la pestaña **PDF** y
  **Texto**. La app muestra un aviso claro con **Abrir PDF oficial** e **Ir a la pestaña
  PDF** para descargar el oficio y cargarlo manualmente.
- La función exige JWT de usuario (Verify JWT) y no acepta claves públicas ni dominios
  ajenos; no necesita secretos adicionales.

**Desplegar (una sola vez, desde el navegador)**

1. Supabase Dashboard → **Edge Functions** → **Deploy a new function** → **Via Editor**.
2. Nombre recomendado: `descargar-resolutivo` (sin acentos, sin mayúsculas). La app
   también funciona si la función queda como `index` (nombre por omisión del editor).
3. Deja **Verify JWT** activado (valor por defecto).
4. Borra el código de ejemplo y pega completo
   `supabase/functions/descargar-resolutivo/index.ts`.
5. Pulsa **Deploy** y espera a que aparezca como desplegada.
6. No hace falta configurar secretos ni variables de entorno.

**Con CLI de Supabase (alternativa)**

```powershell
supabase functions deploy descargar-resolutivo
```

Requiere `supabase login` y el proyecto vinculado. No es obligatorio para usar la app.

**Probar**

1. Abre la app con internet e inicia sesión en Supabase (**Ajustes → Nube**).
2. Escanea el QR del oficio → **Descargar e importar PDF**.
3. Debe abrirse la ficha unificada **Nuevo predio** prellenada con los datos del oficio (datos generales, límite del predio y sección **Oficio SEMARNAT**).
4. También puedes pegar la liga en **PDF → Liga del PDF** y pulsar **Descargar e
   importar**.
5. Si el oficio es un escaneo sin texto, usa la pestaña **Texto**.
6. Si aparece *La descarga automática del PDF no está disponible en este sitio*, revisa
   el nombre (`descargar-resolutivo` o `index`) y que esté en el mismo proyecto de
   Supabase configurado en **Ajustes → Nube**. Mientras tanto, pulsa **Abrir PDF oficial**
   y carga el oficio en la pestaña **PDF** (o pega su texto en **Texto**).

### B.6.2 Administrar usuarios de la app desde Supabase (Edge Function `admin-usuario`)

El **panel de control de usuarios** (Ajustes → General → Panel de control de usuarios)
administra las cuentas de acceso a la app en Supabase: rol, estado, contraseña y predios.
Para ello usa la Edge Function `supabase/functions/admin-usuario/index.ts`.

**Qué hace (v3.36)**

- Valida el JWT del llamador con `/auth/v1/user` y comprueba con la clave de servicio que
  sea propietario o administrador activo del espacio.
- Acción `crear`: valida correo, usuario (3–32, `[a-z0-9._-]`), contraseña (8+ con letra y
  número, no comunes) y rol (`admin`, `tecnico`, `campo`); rechaza correos o usuarios
  duplicados; crea la cuenta en Supabase Auth (`email_confirm: true`), su perfil en
  `rodal_perfiles` con `owner_id` y `creada_por_admin = true`, la membresía en
  `rodal_miembros` y los predios en `rodal_miembro_predios`. Si algo falla después de crear
  la cuenta, revierte todo.
- Acción `actualizar`: cambia usuario, nombre, rol, activo y predios de un miembro; rechaza
  modificar al propietario y actualiza metadatos de Auth.
- Acción `password`: restablece la contraseña de un miembro en Supabase Auth (no aplica al
  propietario, que la cambia desde **Mi cuenta**).
- Acción `eliminar`: quita membresía, predios y, si la cuenta fue creada por este
  administrador (`creada_por_admin = true`), borra también perfil y cuenta Auth. Si la
  cuenta solo se había agregado por correo, conserva Auth y su perfil queda ligado al
  administrador para bloquear su ingreso.
- La clave de servicio se toma de las variables de entorno que Supabase asigna a la Edge
  Function (`SUPABASE_SERVICE_ROLE_KEY`); nunca se publica en la app.

**Desplegar (una sola vez)**

1. Ejecuta primero el `supabase/schema.sql` actualizado (v3.36) en SQL Editor: crea
   `rodal_perfiles` y las RPC `rodal_perfil_actual`, `rodal_acceso_actual`,
   `rodal_usuario_email` y `rodal_hay_perfiles`. Para la v3.42 ejecuta el esquema actualizado y **redespliega la Edge Function `admin-usuario`** (nuevas acciones globales de root y bootstrap de la primera cuenta Root; incluye `rodal_perfiles.es_root`/`activo` y el rol `root` en `rodal_miembros`). Para la v3.39 ejecuta también el esquema actualizado: agrega la auditoría de predios y de la última sincronización (`creado_por`, `actualizado_por`, `updated_by_usuario`, `updated_by_nombre`, `updated_by_rol`, `updated_meta`), actualiza `rodal_predios_permitidos` para incluir los predios creados por el usuario y ajusta `rodal_sync`/`rodal_estado`/`rodal_estado_meta` para validar que solo el admin o los usuarios con predios asignados o creados puedan sincronizar. Si vienes de una versión anterior, el mismo script crea también `rodal_gps_registros` y actualiza `rodal_sync`/`rodal_filtrar_estado`.
2. En el Dashboard: **Edge Functions → Deploy a new function → Via Editor**.
3. Nombre: `admin-usuario` (sin acentos ni mayúsculas).
4. Deja **Verify JWT** activado.
5. Pega completo `supabase/functions/admin-usuario/index.ts` y pulsa **Deploy**.

Con CLI:

```powershell
supabase functions deploy admin-usuario
```

**Probar**

1. Inicia sesión en la pantalla de ingreso con tu cuenta de Supabase administradora.
2. Abre **Ajustes → General → Panel de control de usuarios** y pulsa **Crear nuevo usuario**.
3. Llena usuario, nombre, correo, rol, contraseña inicial y predios; pulsa **Guardar en Supabase**.
4. El nuevo usuario debe aparecer en la lista; en **Authentication → Users** figura la
   cuenta confirmada y en **Supabase → Table Editor → rodal_perfiles** su perfil con
   `usuario`, `owner_id` y `creada_por_admin`.
5. Cierra sesión e inicia como el nuevo usuario desde este u otro equipo: verá su rol y
   solo sus predios asignados. Si no se asignó ninguno, verá el estado vacío.
6. Prueba **Editar**, **Contraseña**, **Desactivar** (la cuenta no debe poder entrar en
   línea) y **Eliminar**. Si la función no está desplegada, la app avisa y el modo local
   sigue disponible.

### B.7 Configuración opcional para todos los dispositivos

Puedes precargar URL, clave y espacio de trabajo para que cada técnico solo escriba su
correo y contraseña. El repositorio incluye `forestal-pwa/cloud-config.json` vacío; edítalo
directamente (o cópialo de la plantilla):

```powershell
copy forestal-pwa\cloud-config.example.json forestal-pwa\cloud-config.json
```

Edita `forestal-pwa/cloud-config.json`:

```json
{
  "url": "https://xxxx.supabase.co",
  "key": "TU_CLAVE_ANON_PUBLICA",
  "workspace": "principal"
}
```

> Este archivo **sí se publica** con la app; la clave `anon` es pública por diseño y el
> RLS impide que otros usuarios lean tus datos. Si prefieres no publicarlo, déjalo vacío
> y cada técnico escribirá la URL y la clave en **Ajustes**. La contraseña **nunca** se
> guarda en el archivo ni se sube al repositorio.

> En `url` escribe solo `https://xxxx.supabase.co`, **sin** `/rest/v1/`. Si el archivo
> trae la dirección de la API, la app la recorta automáticamente, pero es preferible
> dejarla limpia para que otros dispositivos no repitan el error.

### B.8 Consultas de verificación

En **SQL Editor**:

```sql
-- ¿Cuántas marcas llegaron?
select count(*) as marcas from public.rodal_marcas;

-- Resumen por rodal (lo que ve el informe)
select * from public.rodal_resumen_v order by predio, anualidad, rodal;

-- Marqueos parciales con sus totales
select * from public.rodal_marqueos_v order by predio, anualidad, rodal, fecha;

-- Autorización cargada y sus volúmenes anuales
select * from public.rodal_autorizaciones_v;
select * from public.rodal_autorizacion_anualidades_v
order by predio, clave, anualidad, especie;

-- Últimas marcas con coordenadas
select predio, anualidad, rodal, marqueo, grupo, diametro_cm, altura_m, volumen_m3, lat, lng, fecha
from public.rodal_marcas_v
order by fecha desc
limit 20;

-- Copia exacta guardada, con revisión y autor
select workspace, device_id, revision, updated_at, updated_by_email,
       jsonb_array_length(data -> 'predios') as predios
from public.rodal_snapshots;

-- Ruta rápida de sincronización (solo revisión, rol y autor)
select * from public.rodal_estado_meta('principal', null);

-- Clasificación del shapefile conservada en los rodales
select predio, anualidad, rodal, clas_sup, tratamiento, subclas
from public.rodal_rodales
order by predio, anualidad, rodal
limit 20;

-- Equipo y roles del espacio
select owner_id, workspace, email, rol, activo, created_at
from public.rodal_miembros
order by workspace, rol, email;

-- ¿Quién publicó por última vez cada espacio?
select user_id as propietario, workspace, revision, updated_by_email, updated_at
from public.rodal_snapshots
order by updated_at desc;
```

### B.9 Seguridad y mantenimiento

- **RLS activo** en todas las tablas: cada usuario solo **lee** los espacios donde es
  propietario o miembro activo (`rodal_es_miembro`).
- **Sin DML directo:** `insert`, `update` y `delete` están revocados para `anon` y
  `authenticated`. La app escribe únicamente por las RPC, que validan rol y revisión.
- **Roles (3 niveles):** el propietario del espacio siempre es administrador; los demás se
  administran en **Ajustes → Panel de control de usuarios** o con las RPC `rodal_miembro_*`
  (solo `admin`). `tecnico` publica datos técnicos; `campo` solo rodales y operación de campo.
- La clave `anon` es pública por diseño; no permite saltarse el RLS ni las RPC.
- No publiques la clave `service_role`.
- Supabase gratuito **pausa proyectos inactivos** (~1 semana). Entra al panel o sube
  datos periódicamente para mantenerlo activo.
- Haz respaldos: **Database → Backups** (según plan) y exporta JSON desde
  **Ajustes → Respaldo JSON** antes de operaciones grandes.
- Para producción forestal, revisa los términos de Supabase y la normativa de datos.

### B.10 Si la app no conecta

Revisa en este orden:

| Síntoma | Causa | Solución |
| --- | --- | --- |
| `Invalid path specified in request URL` o error 404 al probar | La URL incluye `/rest/v1/` o `/auth/v1/` | Deja solo `https://xxxx.supabase.co`. La app ya corrige una URL pegada con `/rest/v1/`, pero confirma el campo en **Ajustes → Nube**. |
| `Falta la URL o la clave anon de Supabase` | Campos vacíos o `cloud-config.json` sin datos | Escribe la URL y la clave en **Ajustes → Nube**, o edita `forestal-pwa/cloud-config.json`. |
| `La clave anon no es válida` | Clave de otro proyecto o incompleta | Copia de nuevo **Project Settings → API → anon public** (o *publishable key*). |
| `permission denied for table ...` | No hay sesión iniciada, o el esquema es el anterior | Inicia sesión; si persiste, vuelve a ejecutar `supabase/schema.sql` completo (quita el DML directo). |
| `Falta ejecutar el supabase/schema.sql actualizado` / `Could not find the function public.rodal_*` | El proyecto todavía tiene el esquema viejo | **SQL Editor →** pega y ejecuta el `supabase/schema.sql` nuevo. Si solo falta `rodal_estado_meta`, la app sigue sincronizando con el flujo completo, pero la ruta rápida no se activa hasta ejecutarlo. |
| `relation ... does not exist` | No se ejecutó el esquema | Ejecuta `supabase/schema.sql` completo en **SQL Editor → Run**. |
| `SIN_ACCESO` | Tu usuario no es miembro activo de ese espacio | Pide al administrador que te agregue en **Equipo** (o revisa `rodal_miembros`). |
| `SIN_PERMISO` | Tu rol es **Auxiliar de campo** y la operación es de administrador o responsable técnico | Cambia de rol desde una cuenta administradora en el Panel de control de usuarios, o pide que lo hagan. |
| `CONFLICTO_REVISION` | Otro usuario publicó antes | Pulsa **Sincronizar ahora**: la app baja, mezcla y reintenta sola. Si aparece la hoja de conflictos, elige versión. |
| `La descarga automática del PDF no está disponible en este sitio` | La Edge Function no está desplegada o está en otro proyecto | Despliega `supabase/functions/descargar-resolutivo/index.ts` con el nombre `descargar-resolutivo` o `index` (sección B.6.1) en el mismo proyecto de la URL de Ajustes. También puedes usar **Abrir PDF oficial** y cargar el archivo en la pestaña **PDF**. |
| La descarga directa del PDF pide iniciar sesión | No hay sesión de Supabase o expiró | Inicia sesión en **Ajustes → Nube**; también puedes abrir la liga y cargar el PDF manualmente en la pestaña **PDF**. |
| `La liga no es de un dominio oficial` | La URL del QR no pertenece a `semarnat.gob.mx` o usa otro puerto | Usa el enlace oficial; `sngf.semarnat.gob.mx:8080` ya está permitido. Si la liga es de otro dominio, descarga el PDF y cárgalo manualmente. |
| El PDF descargado no llena la ficha | El oficio es un escaneo sin capa de texto | Usa la pestaña **Texto** y pega el contenido del oficio. |
| `SIN_ESPACIO` | Publicaste como Campo en un espacio que aún no tiene datos | El administrador debe hacer la primera publicación de ese espacio. |
| `USUARIO_NO_ENCONTRADO` al agregar al equipo | El correo no existe en Supabase Auth | Créalo en **Authentication → Users** (confirmado) y vuelve a agregarlo. |
| `No se pudo iniciar sesión` | Usuario no creado o correo sin confirmar | Créalo en **Authentication → Users** y marca **Auto Confirm User** (o confirma el correo). |
| `Email not confirmed` | El usuario existe pero no está confirmado | En **Authentication → Users**, confirma el correo o crea el usuario con **Auto Confirm User**. |
| `Invalid login credentials` | Correo o contraseña incorrectos, o el usuario no existe | Revisa el correo y la contraseña; si no existe, créalo en **Authentication → Users**. |
| Todo conecta pero no hay filas | Aún no se ha publicado nada | Pulsa **Sincronizar ahora**; revisa `rodal_snapshots` en **Table Editor**. |

> La prueba de conexión sin sesión solo verifica que el proyecto responda. Para leer y
> escribir datos, el RLS exige **iniciar sesión** con un usuario de Supabase.

---

## Parte C — Imágenes satelitales offline hasta 50 000 ha

### C.1 Cómo funciona

- La app usa **Esri World Imagery** como base satelital.
- Al descargar, guarda cada tesela JPEG en `Cache Storage` (`rodal-tiles-v1`).
- El service worker sirve primero desde esa caché: el mapa se ve igual sin señal.
- La descarga se **reanuda**: las teselas ya guardadas se omiten.
- La app pide **almacenamiento persistente** al navegador y mantiene la pantalla activa
  durante la descarga cuando el equipo lo permite.

### C.2 Cuánto ocupa (cálculo real)

Estimación con teselas de ~26 KB y un área compacta. Chihuahua/Durango, ~26°–29° de
latitud. El área real puede ser 10–40 % mayor si el polígono es irregular, porque la app
trabaja con el rectángulo que lo contiene.

**50 000 ha (500 km², ~22.4 km por lado)**

| Nivel | Zoom | Teselas | Peso aprox. | Uso recomendado |
|---|---|---:|---:|---|
| Rápido | z14–16 | 2 284 – 2 477 | **58 – 63 MB** | Vista general y navegación de todo el predio |
| Campo | z15–17 | 8 969 – 9 558 | **228 – 243 MB** | Detalle de rodales y caminos |
| Detalle | z16–18 | 35 424 – 37 298 | **899 – 947 MB** | Máximo detalle; solo si se necesita |

**5 000 ha (50 km², ~7.1 km por lado)**

| Nivel | Zoom | Teselas | Peso aprox. |
|---|---|---:|---:|
| Rápido | z14–16 | 247 – 268 | 6 – 7 MB |
| Campo | z15–17 | 933 – 981 | 24 – 25 MB |
| Detalle | z16–18 | 3 588 – 3 841 | 91 – 98 MB |

**Recomendación para 50 000 ha:** descargar **Rápido (z14–16)** para toda la superficie
(~60 MB) y, si un rodal necesita más detalle, descargar **Campo (z15–17)** solo para ese
predio o rodal. Así se evita cargar ~900 MB de una sola vez.

> La app muestra el número exacto y los MB antes de descargar, calcula el espacio libre
> real y limita la descarga al 92 % de ese espacio (tope de seguridad: 150 000 teselas).

### C.3 Procedimiento antes de salir a campo

1. **Conecta el teléfono a Wi-Fi y a la corriente.** Una descarga grande consume batería.
2. Abre la app y confirma que todos los **predios y rodales** están importados
   (KML/SHP/GeoJSON) y con polígono.
3. Elige una de estas rutas:
   - **Todo:** Ajustes → **Mapa sin conexión → Descargar mapas**.
   - **Un predio:** Predio → **Ver mapa** → botón de descarga.
   - **Un rodal:** Rodal → **Resumen → Ver en mapa** → botón de descarga.
4. En la hoja **Mapa sin conexión**:
   - **Nivel de detalle:** para 50 000 ha empieza con **Rápido**.
   - **Margen alrededor:** 500 m (útil para caminos y verificar linderos).
   - Revisa **“X ha · N teselas · ~M MB”** y el **espacio libre**.
5. Pulsa **Descargar**. Mantén la app abierta y en primer plano.
6. Si se interrumpe (llamada, batería, cambio de app), vuelve a abrir la misma zona y
   pulsa **Descargar**: se reanuda y omite lo ya guardado.
7. Al terminar, en Ajustes debe aparecer el número de teselas y MB usados.
8. **Prueba de campo:** activa modo avión, abre el mapa, mueve y acerca el mapa, y
   comprueba que las imágenes siguen visibles.

### C.4 Tiempos aproximados

Dependen de la señal y del servidor de teselas. Con 8 descargas simultáneas:

| Teselas | Tiempo orientativo |
|---:|---|
| 2 500 (50 000 ha, Rápido) | 3–8 min |
| 9 000 (50 000 ha, Campo) | 15–30 min |
| 35 000 (50 000 ha, Detalle) | 45–90 min |

Si la red es lenta, descarga por predio en varias sesiones. La caché conserva lo avanzado.

### C.5 Espacio y cuotas

- La app consulta `navigator.storage.estimate()` y muestra el espacio libre.
- Si no cabe todo, guarda lo que sí cabe y avisa: borra mapas viejos o descarga por
  sectores.
- En Android/Chrome el límite suele ser amplio (GB). En iPhone/iPad, Safari puede
  liberar caché si el dispositivo se queda sin espacio: deja **2–4 GB libres**.
- **Ajustes → Mapa sin conexión → Borrar mapas** elimina solo las imágenes; no toca
  predios ni marqueo.
- El botón **Descargar mapas** de Ajustes descarga **todos los predios**; si son muchos y
  están dispersos, la app descarga cada predio por separado para no bajar el vacío entre
  ellos.

### C.6 Problemas frecuentes de mapas

| Síntoma | Causa / solución |
|---|---|
| Teselas en blanco sin señal | No se descargó esa zona o se borró la caché. Descarga de nuevo con margen. |
| “No hay espacio libre suficiente” | Libera espacio, borra mapas viejos o baja el nivel. |
| La descarga se detiene al cambiar de app | El navegador suspende la pestaña. Mantén la app abierta; al volver, reanuda. |
| Se ve borroso | Estás en z14–15. Descarga **Campo** o **Detalle** para ese rodal. |
| Cambié de teléfono | La caché es local. Descarga de nuevo en el nuevo equipo. |
| Quiero actualizar imágenes | Borra mapas y descarga otra vez. |

### C.7 Licencias y atribución

La app muestra “Imágenes © Esri, Maxar, Earthstar Geographics”. El uso de Esri World
Imagery, OpenStreetMap y OpenTopoMap está sujeto a sus términos. Para producción masiva
o comercial, usa una fuente con licencia adecuada (por ejemplo, un proveedor de teselas
con plan de uso offline) y cambia la URL en `BASES` dentro de `app.js`.

---

## Parte D — Verificación integral

Haz esta lista después del despliegue:

### D.1 GitHub Pages

- [ ] La URL `https://unecofaez.github.io/Simafor/` abre la pantalla de ingreso.
- [ ] Con Supabase configurado, el acceso entra con la cuenta de Supabase (usuario o correo y contraseña); sin perfiles aún, el arranque local es `admin` / `marqueo1`.
- [ ] **Ajustes → Cerrar sesión** regresa a la pantalla de ingreso.
- [ ] El candado HTTPS está presente.
- [ ] “Instalar app” funciona y abre a pantalla completa.
- [ ] Recargar con `Ctrl+F5` no rompe nada.

### D.2 App y datos

- [ ] Se crea un predio y un rodal.
- [ ] Se importa un KML o SHP con polígonos y volúmenes.
- [ ] Se marca un árbol y el volumen se acumula.
- [ ] “Revertir último” elimina la última marca.
- [ ] El resumen y las exportaciones CSV/GeoJSON descargan.

### D.3 GPS

- [ ] En el mapa, el botón de ubicación pide permiso.
- [ ] Dentro de un rodal muestra “Dentro del rodal N”.
- [ ] Fuera muestra la distancia al rodal más cercano.
- [ ] Las marcas guardan lat/lon si el GPS estaba dentro.

### D.4 Mapas offline

- [ ] Ajustes muestra teselas y MB usados.
- [ ] Descargar una zona pequeña suma teselas.
- [ ] En modo avión el mapa sigue viéndose.
- [ ] “Borrar mapas” deja el contador en 0 y el mapa pide red.

### D.5 Supabase

- [ ] El ingreso con usuario o correo de Supabase funciona y muestra tu rol (Admin, Responsable Técnico o Auxiliar de campo).
- [ ] “Probar conexión” responde correctamente en **Ajustes → Nube**.
- [ ] “Sincronizar ahora” crea/actualiza la fila en `rodal_snapshots` con `revision` y autor.
- [ ] `rodal_marcas` tiene una fila por árbol.
- [ ] Marca un árbol sin internet, recupera internet y confirma que se subió.
- [ ] En otro dispositivo o navegador nuevo inicia sesión con la misma cuenta y confirma que baja los datos.
- [ ] Crea o migra un miembro en **Ajustes → Panel de control de usuarios** y confirma que puede iniciar sesión desde otro equipo y ve el espacio.
- [ ] Tras el primer acceso, el mismo equipo puede entrar sin conexión con usuario/correo y contraseña.
- [ ] Al desactivar la cuenta, ya no puede iniciar sesión en línea; una contraseña incorrecta no entra aunque exista espejo local.
- [ ] Con la cuenta de Auxiliar de campo, confirma que **no** aparecen “Nuevo predio”, edición de predios ni autorizaciones.
- [ ] Con la cuenta de Responsable Técnico, confirma que puede editar predios y autorizaciones, pero no gestionar usuarios.
- [ ] Con la cuenta Admin, confirma que puede agregar, cambiar rol, desactivar y quitar usuarios.
- [ ] En **Mapa → GPS de campo** se graba un track y se mide una superficie; al sincronizar aparecen en `rodal_gps_registros`.
- [ ] Dos usuarios marcan rodales distintos del mismo predio y ambos cambios quedan en la nube.
- [ ] Si ambos editan **la misma** marca, aparece la hoja de conflictos y la elección se respeta.
- [ ] Un segundo usuario **no** ve espacios donde no es miembro (RLS).

### D.6 50 000 ha

- [ ] Importa un polígono de ~50 000 ha o usa uno real.
- [ ] La hoja de descarga muestra el número de teselas y MB.
- [ ] Con **Rápido** el peso es del orden de 60 MB.
- [ ] La descarga se puede detener y reanudar sin duplicar.
- [ ] En modo avión se navega el área completa.

---

## Operación en campo (resumen)

1. **Antes de salir:** el administrador importa predios/rodales y autorizaciones; cada
   técnico inicia sesión, elige el espacio compartido y descarga mapas. Verifica GPS.
2. **En el monte:** modo avión; la app funciona con GPS y satélite local.
3. **Al marcar:** el GPS asocia coordenadas si estás dentro del rodal.
4. **Al volver:** recupera internet y pulsa **Sincronizar ahora** (o deja la
   sincronización automática). La app mezcla tu trabajo con el de los demás; si hay
   conflicto, te pide elegir.
5. **Respaldo extra:** Ajustes → **Respaldo JSON** y guárdalo en la nube/PC.

---

## Problemas frecuentes generales

| Problema | Solución |
|---|---|
| GPS no funciona | Debe ser HTTPS o `localhost`. GitHub Pages ya es HTTPS. Acepta el permiso de ubicación. |
| La app no se actualiza | Sube la versión de caché en `sw.js`, publica y abre dos veces. |
| Supabase dice “Invalid API key” | Revisa que sea la clave `anon`, no `service_role`, y que la URL no tenga `/` final. |
| “new row violates row-level security” | Ejecutaste el SQL sin la sesión correcta o el `user_id` no coincide. Cierra sesión y vuelve a entrar. |
| No aparece `rodal_sync` | El SQL no se ejecutó completo. Vuelve a correr `supabase/schema.sql`. La app usa la copia simple como respaldo. |
| El proyecto Supabase está pausado | Entra al panel y reactívalo; luego vuelve a subir. |
| El mapa se ve en blanco en el campo | Faltó descargar esa zona o el sistema borró la caché. Descarga con margen y deja espacio libre. |

---

## Archivos clave

| Archivo | Qué contiene |
|---|---|
| `forestal-pwa/app.js` | App, mapa, GPS, importación (incluido SHP real), listado-mapa, IndexedDB y cliente Supabase. |
| `forestal-pwa/sw.js` | Service worker (app shell + teselas). Sube el número de `CACHE` al publicar cambios. |
| `forestal-pwa/styles.css` | Estilos móvil primero. |
| `supabase/schema.sql` | Tablas, RLS, vistas, `rodal_estado_meta` y función `rodal_sync`. |
| `.github/workflows/pages.yml` | Publicación automática en GitHub Pages. |
| `forestal-pwa/cloud-config.example.json` | Plantilla opcional de configuración de Supabase. |

---

*Rodal es una adaptación web independiente del flujo de marqueo presentado en el video
“El SiMarFor” (Academia Nacional de Ciencias Forestales). No es el software oficial
SiMarFor.*
