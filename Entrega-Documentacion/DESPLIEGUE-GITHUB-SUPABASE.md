# Rodal · Marqueo forestal — despliegue en GitHub Pages + Supabase + mapas offline

Guía paso a paso para publicar la app en internet con **GitHub Pages**, conectarla a una
base de datos **Supabase** y preparar **imágenes satelitales offline hasta para 50 000 ha**
antes de salir a campo.

**Actualizado:** 14 de diciembre de 2026 · ruta de trabajo `1AppMarqueo`.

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
        GUIA-DE-USO-Rodal.pptx Entrega-Documentacion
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

1. Abre la URL en el teléfono. Debe cargar “Rodal · Marqueo forestal”.
2. Comprueba el candado HTTPS (obligatorio para GPS).
3. Menú del navegador → **Instalar app** (o “Agregar a pantalla de inicio”).
4. Abre la app instalada y confirma que entra a pantalla completa.

### A.5 Actualizar la app

1. Haz cambios en `forestal-pwa/`.
2. Si cambiaste `app.js`, `styles.css` o `index.html`, sube el número de caché en
   `sw.js` (por ejemplo `rodal-v18` → `rodal-v19`) para forzar la actualización.
3. `git add forestal-pwa supabase .github DESPLIEGUE-GITHUB-SUPABASE.md`
4. `git commit -m "cambios"` y `git push`.
5. En el teléfono, cierra y abre la app dos veces: la primera instala el nuevo service
   worker y la segunda sirve los archivos nuevos.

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
3. **Run**. Debe terminar sin errores.

> Si ya tenías la versión anterior, vuelve a ejecutar el script completo: es idempotente
> y agrega `rodal_marqueos`, la columna `marqueo_id`, la anualidad de los rodales, las
> columnas de existencias y validación en `rodal_rodales`, y las tablas de autorizaciones
> sin borrar datos.

El script crea y protege:

| Objeto | Función |
|---|---|
| `rodal_snapshots` | Copia exacta del estado, para “Bajar de la nube”. |
| `rodal_predios` | Predios normalizados (con `autorizacion_id`). |
| `rodal_rodales` | Rodales con anualidad, superficie, intensidad, volumen autorizado y existencias por grupo, validación contra la poligonal y geometría GeoJSON. |
| `rodal_marqueos` | Marqueos parciales por rodal (nombre, folio, fecha, estado). |
| `rodal_marcas` | Una fila por árbol marcado (marqueo, Ø, altura, volumen, GPS, fecha). |
| `rodal_fauna` | Registros de fauna por rodal. |
| `rodal_autorizaciones` | Ficha completa del oficio SEMARNAT y texto original. |
| `rodal_autorizacion_anualidades` | Volumen autorizado por anualidad y especie. |
| `rodal_autorizacion_vertices` | Vértices de la poligonal autorizada (WGS84). |
| `rodal_config` | Categorías, grupos y coeficientes configurados. |
| `rodal_sync(...)` | **RPC**: actualiza todo en una sola llamada. |
| `rodal_estado(...)` | RPC: devuelve la copia exacta guardada. |
| `rodal_marcas_v`, `rodal_marqueos_v`, `rodal_resumen_v` | Vistas para reportes SQL (incluyen marqueo y anualidad). |
| `rodal_autorizaciones_v`, `rodal_autorizacion_anualidades_v` | Vistas de la autorización y sus anualidades. |

> Es idempotente: puedes volver a ejecutarlo para actualizar el esquema.
> Si ya habías ejecutado una versión anterior, este script reemplaza las vistas y
> conserva los datos.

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

### B.3 Crear el usuario de campo

La app usa autenticación por correo y contraseña. No necesitas pantalla de registro.

1. **Authentication → Providers → Email**: activado.
2. Para pruebas, en **Authentication → Sign In / Providers** puedes desactivar
   *Confirm email* (o confirma el usuario manualmente).
3. **Authentication → Users → Add user**:
   - Correo: `campo@tupredio.mx`
   - Contraseña: una segura.
   - Marca **Auto Confirm User**.
4. Repite para cada técnico si van a usar espacios de trabajo separados.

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

1. Abre la app → pestaña **Ajustes**.
2. Sección **Nube · Supabase**:
   - **URL del proyecto**: `https://xxxx.supabase.co` (sin `/rest/v1/`)
   - **Clave anon**: pega la clave pública.
   - **Espacio de trabajo**: `principal` (o el nombre del predio/equipo).
   - **Correo** y **Contraseña** del usuario creado.
3. **Iniciar sesión**.
4. **Probar conexión** → debe decir “Conexión correcta con Supabase”.
5. **Subir a la nube** → debe decir “Datos subidos a la nube”.
6. La **sincronización automática** viene activada: guarda unos segundos después de cada
   cambio y sube al recuperar internet. Desactívala si prefieres subir a mano.

Verifica en Supabase → **Table Editor**:

- `rodal_snapshots`: 1 fila con todo el estado.
- `rodal_predios`, `rodal_rodales`, `rodal_marqueos`, `rodal_marcas`, `rodal_fauna`: filas normalizadas.
- `rodal_autorizaciones`, `rodal_autorizacion_anualidades`, `rodal_autorizacion_vertices`: autorización cargada desde el QR/PDF.

### B.6 Cómo se actualiza la información al recuperar internet

La app está pensada para campo sin señal:

1. Sin internet, cada cambio se guarda en `localStorage` y la app lo sincroniza cuando
   vuelve la conexión.
2. Al volver la conexión:
   - Con **Sincronización automática** activa (viene así por defecto), la app detecta el
     evento `online` y sube todo sola (también guarda 4 segundos después de cada cambio
     cuando hay red).
   - Si la desactivaste, pulsa **Subir a la nube**.
3. La subida llama a la función `rodal_sync` con el estado completo:
   - Inserta o actualiza predios, rodales, marqueos parciales, marcas, fauna y configuración.
   - **Elimina** en la nube lo que ya no existe en el dispositivo.
   - Guarda la copia exacta en `rodal_snapshots`.
4. En otro dispositivo, **Bajar de la nube** restaura la copia exacta.

**Regla de trabajo para varios dispositivos:** usa un `workspace` por técnico/equipo, o
baja antes de editar y sube al terminar. La última subida gana sobre el mismo espacio de
trabajo; el SQL no mezcla cambios automáticamente.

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
order by predio, anualidad, especie;

-- Últimas marcas con coordenadas
select predio, anualidad, rodal, marqueo, grupo, diametro_cm, altura_m, volumen_m3, lat, lng, fecha
from public.rodal_marcas_v
order by fecha desc
limit 20;

-- Copia exacta guardada
select workspace, device_id, updated_at,
       jsonb_array_length(data -> 'predios') as predios
from public.rodal_snapshots;
```

### B.9 Seguridad y mantenimiento

- **RLS activo** en todas las tablas: cada usuario solo lee y escribe sus filas
  (`auth.uid() = user_id`).
- La clave `anon` es pública por diseño; no permite saltarse el RLS.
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
| `permission denied for table ...` | No hay sesión iniciada; el RLS exige usuario | Pulsa **Iniciar sesión** con el correo y la contraseña creados en **Authentication → Users**. |
| `relation ... does not exist` | No se ejecutó el esquema | Ejecuta `supabase/schema.sql` completo en **SQL Editor → Run**. |
| `No se pudo iniciar sesión` | Usuario no creado o correo sin confirmar | Créalo en **Authentication → Users** y marca **Auto Confirm User** (o confirma el correo). |
| `Email not confirmed` | El usuario existe pero no está confirmado | En **Authentication → Users**, confirma el correo o crea el usuario con **Auto Confirm User**. |
| `Invalid login credentials` | Correo o contraseña incorrectos, o el usuario no existe | Revisa el correo y la contraseña; si no existe, créalo en **Authentication → Users**. |
| Todo conecta pero no hay filas | Aún no se ha subido nada | Pulsa **Subir a la nube**; revisa `rodal_snapshots` en **Table Editor**. |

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

- [ ] La URL `https://unecofaez.github.io/Simafor/` abre la app.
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

- [ ] “Iniciar sesión” funciona.
- [ ] “Probar conexión” responde correctamente.
- [ ] “Subir a la nube” crea/actualiza la fila en `rodal_snapshots`.
- [ ] `rodal_marcas` tiene una fila por árbol.
- [ ] Marca un árbol sin internet, recupera internet y confirma que se subió.
- [ ] “Bajar de la nube” restaura los datos en otro navegador/dispositivo.
- [ ] Un segundo usuario **no** ve los datos del primero (RLS).

### D.6 50 000 ha

- [ ] Importa un polígono de ~50 000 ha o usa uno real.
- [ ] La hoja de descarga muestra el número de teselas y MB.
- [ ] Con **Rápido** el peso es del orden de 60 MB.
- [ ] La descarga se puede detener y reanudar sin duplicar.
- [ ] En modo avión se navega el área completa.

---

## Operación en campo (resumen)

1. **Antes de salir:** importa rodales, descarga mapas, sube un respaldo y verifica GPS.
2. **En el monte:** modo avión; la app funciona con GPS y satélite local.
3. **Al marcar:** el GPS asocia coordenadas si estás dentro del rodal.
4. **Al volver:** recupera internet, entra a Ajustes y pulsa **Subir a la nube**
   (o deja la sincronización automática).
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
| `forestal-pwa/app.js` | App, mapa, GPS, importación, caché de teselas y cliente Supabase. |
| `forestal-pwa/sw.js` | Service worker (app shell + teselas). Sube el número de `CACHE` al publicar cambios. |
| `forestal-pwa/styles.css` | Estilos móvil primero. |
| `supabase/schema.sql` | Tablas, RLS, vistas y función `rodal_sync`. |
| `.github/workflows/pages.yml` | Publicación automática en GitHub Pages. |
| `forestal-pwa/cloud-config.example.json` | Plantilla opcional de configuración de Supabase. |

---

*Rodal es una adaptación web independiente del flujo de marqueo presentado en el video
“El SiMarFor” (Academia Nacional de Ciencias Forestales). No es el software oficial
SiMarFor.*
