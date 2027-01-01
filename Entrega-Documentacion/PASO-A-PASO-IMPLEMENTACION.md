# Paso a paso para implementar Control Forestal MX · Sistema de Trazabilidad para el marqueo de arbolado

**Proyecto:** PWA offline para marqueo forestal, importación de rodales y validación contra la poligonal autorizada  
**Carpeta raíz:** `1AppMarqueo/`  
**Actualizado:** 31 de diciembre de 2026  
**Alcance:** instalación local, publicación en GitHub Pages, Supabase, carga del oficio, importación KML/SHP (incluido el shapefile real `pmf_rodal_utm`), validación, listado vinculado al mapa, mapas offline, marqueo, informes y consulta offline de la NOM-059-SEMARNAT-2026 (v3.17).

> Herramienta independiente de apoyo. **No es un formato oficial de la SEMARNAT ni SiMarFor.**

---

## 0. Resultado esperado

Al terminar tendrás:

1. La PWA instalable y funcionando sin conexión.
2. La autorización SEMARNAT cargada y vinculada a un predio.
3. Los rodales importados con **número**, **superficie**, **volumen autorizado por especie** y **existencias reales por especie**.
4. Cada rodal validado como `dentro`, `parcial` o `fuera` de la poligonal del oficio.
5. Mapas satelitales descargados para la zona de trabajo.
6. Marqueo capturado por árbol y reportes MRV por rodal, marqueo parcial o anualidad.
7. Respaldo local y, opcionalmente, sincronización con Supabase.

### Estructura de la carpeta

```text
1AppMarqueo/
├─ forestal-pwa/                 # aplicación
├─ supabase/
│  ├─ schema.sql
│  └─ carga_autorizacion_quebrada_cebollas.sql
├─ informes/                     # plantillas y ejemplos
├─ Entrega-Documentacion/        # documentos para entregar
├─ .github/workflows/pages.yml   # publicación automática
├─ MEMORIA-GESTION.md
├─ MODULO-BIODIVERSIDAD.md        # módulo de biodiversidad: fauna e indicios por rodal
├─ MODULO-SIBIFOR.md              # módulo de parámetros biométricos por UMAFOR (desde Guía, vinculado al marqueo)
├─ INFORME-MRV-SEMARNAT.md
├─ DESPLIEGUE-GITHUB-SUPABASE.md
├─ PASO-A-PASO-IMPLEMENTACION.md # este documento
└─ GUIA-DE-USO-Control-Forestal-MX.pptx
```

---

## 1. Requisitos

| Requisito | Detalle |
|---|---|
| Navegador | Chrome, Edge o Safari actualizado |
| Python | 3.10 o superior, solo para servir la app en local |
| Cuenta GitHub | Para publicar con HTTPS |
| Cuenta Supabase | Recomendada: control de usuarios en la app, respaldo y sincronización en la nube |
| Teléfono | GPS y espacio libre para mapas offline |
| Conexión | Necesaria para instalar, actualizar y descargar teselas |

> El GPS solo funciona en `localhost` o en HTTPS. Abrir el archivo con doble clic no habilita GPS ni service worker.

---

## 2. Revisar la carpeta y ejecutar en local

Abre PowerShell en la carpeta raíz del proyecto:

```powershell
cd "C:\TVH1\2026\Proyectos\17OpenCodeIA\1AppMarqueo"
```

> Si mueves la carpeta a otro disco o equipo, cambia solo esa ruta. La app usa rutas
> relativas y no depende de la ubicación.

Verifica que existan los archivos principales:

```powershell
Get-ChildItem forestal-pwa
Test-Path forestal-pwa\app.js
Test-Path supabase\schema.sql
```

Inicia el servidor local:

```powershell
cd forestal-pwa
python -m http.server 8123 --bind 127.0.0.1
```

Abre:

```text
http://127.0.0.1:8123
```

### Lista de comprobación local

- [ ] La app abre en la pantalla de ingreso y no deja entrar sin usuario o correo y contraseña.
- [ ] Con Supabase configurado, entra con la cuenta de Supabase (usuario o correo y contraseña); sin Supabase o antes de crear perfiles, el acceso local de arranque es `admin` / `marqueo1`.
- [ ] Una contraseña incorrecta muestra “Usuario o contraseña incorrectos” y no entra.
- [ ] Tras entrar se ve “Control Forestal MX · Sistema de Trazabilidad para el marqueo de arbolado”; **Ajustes → Cerrar sesión** regresa al ingreso.
- [ ] El menú **Predios** muestra los predios de ejemplo.
- [ ] En **Ajustes** se ven los grupos de especie (Pino, Otras coníf., Hojosas).
- [ ] La consola del navegador no muestra errores.
- [ ] El service worker queda registrado y la caché `controlforestal-v103` aparece en DevTools → Application → Cache Storage.
- [ ] **Ajustes → Aplicación** muestra la versión `3.55` y el modo de almacenamiento (`Local del dispositivo` o `Respaldo ampliado (IndexedDB)`).
- [ ] La barra principal tiene seis accesos: **Predios, Marqueo, Mapa, Biodiversidad, Guía, Ajustes**; **Marqueo** abre predio, anualidad, rodales autorizados y ruta GPS; **Biodiversidad** abre la sub-pestaña **Registros** con 3 registros de ejemplo, riqueza, Shannon, Pielou, filtros y listado agrupado por predio y rodal, y muestra las sub-pestañas **Guía**, **Territorio** y **NOM-059**.
- [ ] **Biodiversidad → NOM-059** muestra la norma 2026 amigable (2,759 taxa, 4 categorías, 362 referencias), la Lista explorable, la ficha NOM de una especie (p. ej. Oso negro) y el match territorial de Chihuahua, Durango y Sinaloa.
- [ ] **Guía → SiBiFor** abre el módulo (la barra marca Guía; Ajustes ya no tiene la tarjeta) con 19 tarjetas iniciales: 3 ejemplos del manual (UMAFOR 0801, demostrativos) y 16 modelos regionales Vf/Vta de la UMAFOR 1005, los chips de Chihuahua, Durango y Sinaloa (Todos 19, Chihuahua 3, Durango 16, Sinaloa 0), la advertencia del CD-ROM anexo no incluido y el botón **+** para editores.
- [ ] Un predio nuevo con límite dentro de la UMAFOR 1005 detecta `UMAFOR 1005 · Santiago Papasquiaro y anexos (Durango)`, muestra 16 modelos SiBiFor y queda en modo **Modelos SiBiFor**; su ficha muestra la tarjeta **UMAFOR y modelos de volumen**.

---

## 3. Publicar en GitHub Pages

### 3.1 Crear el repositorio

1. Entra a <https://github.com> → **New repository**.
2. Nombre sugerido: `Simafor`.
3. Visibilidad: **Public**.
4. No agregues README ni licencia: ya están en el proyecto.
5. Crea el repositorio.

### 3.2 Subir el proyecto

Desde `1AppMarqueo`:

```powershell
git init
git add forestal-pwa supabase informes .github .gitignore `
        README.md MEMORIA-GESTION.md INFORME-MRV-SEMARNAT.md `
        DESPLIEGUE-GITHUB-SUPABASE.md PASO-A-PASO-IMPLEMENTACION.md `
        ANEXO-CAMPOS-IMPORTACION.md GUIA-DE-USO-Control-Forestal-MX.pptx `
        Entrega-Documentacion
git commit -m "Rodal: PWA de marqueo con importacion y validacion"
git branch -M main
git remote add origin https://github.com/unecofaez/Simafor.git
git push -u origin main
```

> No subas `AppMarqueo1` ni respaldos personales. El archivo `.gitignore` ya los excluye.

### 3.3 Activar Pages

1. GitHub → **Settings** → **Pages**.
2. En **Build and deployment**, selecciona **GitHub Actions**.
3. En **Actions**, espera a que termine el flujo **Publicar PWA en GitHub Pages**.
4. Abre la URL publicada: `https://unecofaez.github.io/Simafor/`.

El flujo `.github/workflows/pages.yml` publica únicamente `forestal-pwa`.

### 3.4 Instalar en el teléfono

1. Abre la URL de Pages en Chrome o Safari.
2. Menú → **Instalar app** o **Agregar a pantalla de inicio**.
3. Ábrela una vez con conexión para llenar la caché.
4. Activa modo avión y confirma que abre sin señal.

---

## 4. Configurar Supabase (recomendado)

Sin Supabase la app funciona completa en local. Con Supabase se agregan el **control central de usuarios** (ingreso desde cualquier equipo), el respaldo y la sincronización.

### 4.1 Crear el proyecto

1. Entra a <https://supabase.com> y crea un proyecto.
2. Espera a que termine la provisión.
3. Ve a **Project Settings → API** y copia:
   - **Project URL**
   - **anon public key**

### 4.2 Ejecutar el esquema

1. En Supabase abre **SQL Editor → New query**.
2. Copia completo `supabase/schema.sql`.
3. Ejecuta **Run**. Debe terminar sin errores.

> Si ya existía una versión anterior, vuelve a ejecutar el script completo. Es idempotente y agrega:
> `nombre`, `existencias`, `exist_total`, `validacion`, `clas_sup`, `tratamiento` y
> `subclas` a `rodal_rodales`, la tabla `rodal_miembros`, la tabla **`rodal_perfiles`**
> (usuario, nombre, correo, `owner_id`, `creada_por_admin`), las columnas `revision`,
> `updated_by` y `updated_by_email` en `rodal_snapshots`, las políticas de solo lectura,
> la RPC ligera `rodal_estado_meta`, las RPC de acceso **`rodal_perfil_actual`**,
> **`rodal_acceso_actual`**, **`rodal_usuario_email`** y **`rodal_hay_perfiles`**, y las
> demás RPC de equipo y sincronización, sin borrar datos. La app funciona aunque falte
> `rodal_estado_meta` (usa el flujo completo de sincronización), pero el inicio de sesión
> con Supabase y el panel de usuarios sí requieren el esquema actualizado.

> **Cambio importante:** las tablas ya no aceptan escrituras directas. La app escribe solo
> por las RPC (`rodal_sync`, `rodal_miembro_*`), que validan rol y revisión. Si el esquema
> no está actualizado, la app avisa “Falta ejecutar el supabase/schema.sql actualizado”.

### 4.3 Crear usuarios y conectar la app (v3.36)

1. Edita `forestal-pwa/cloud-config.json` con la URL y la clave pública del proyecto:

```json
{
  "url": "https://TU-PROYECTO.supabase.co",
  "key": "TU_CLAVE_ANON_PUBLICA",
  "workspace": "principal"
}
```

2. Publica `forestal-pwa/` (GitHub Pages o Vercel) o abre la app local.
3. En **Supabase → Edge Functions**, despliega la función que crea/administra cuentas:
   `supabase functions deploy admin-usuario` (o pega `supabase/functions/admin-usuario/index.ts`
   en **Edge Functions → Deploy a new function** con el nombre `admin-usuario`).
4. En la app abre la pantalla de ingreso e inicia sesión con una cuenta de **Supabase Auth**:
   - Si ya tienes una cuenta confirmada en **Authentication → Users** (por ejemplo la del
     propietario del proyecto), escribe su correo y contraseña. En el primer acceso se crea
     su perfil en `rodal_perfiles`.
   - Si no existe, créala en **Authentication → Users → Add user** con **Auto Confirm User**.
5. Entra a **Ajustes → General → Panel de control de usuarios**. El panel muestra las
   cuentas de Supabase (`#cloud-users-card`) y, si existen, las **cuentas locales pendientes
   de migrar** (`#local-pending-card`).
6. Crea cada usuario con **Crear nuevo usuario** (usuario, nombre, correo, rol, contraseña
   inicial y predios) o migra las cuentas locales con **Migrar a Supabase**. Elige su rol:
   **Auxiliar de campo**, **Responsable Técnico** o **Admin**. La función `admin-usuario`
   crea la cuenta en Supabase Auth, su perfil, la membresía y los predios.
7. La persona ya puede ingresar desde cualquier equipo con su usuario o correo y contraseña;
   tras su primer acceso en un dispositivo podrá entrar sin conexión con el espejo local.
8. Para asignar o cambiar predios de un miembro existente, usa **Editar** en el panel o la
   tarjeta **Equipo** de **Ajustes → Nube**.

La clave `anon` es pública; la seguridad real la dan Supabase Auth, el RLS, las RPC y la
función `admin-usuario` (que usa la clave de servicio solo en el servidor).

> **La URL no lleva `/rest/v1/`.** Debe ser `https://TU-PROYECTO.supabase.co`. Si pegas
> `https://TU-PROYECTO.supabase.co/rest/v1/`, la app falla con
> `Invalid path specified in request URL`. La versión actual corrige ese sufijo sola,
> pero es mejor escribirla bien desde el inicio.

> El inicio de sesión de la app ya abre la sesión de Supabase; sin sesión activa Supabase
> responde `permission denied` por el RLS. En un dispositivo sin conexión se usa el espejo
> local del último acceso válido y los cambios se sincronizan al recuperar internet.

**Roles:**

- **Admin / propietario:** crea, edita y elimina predios; carga y vincula autorizaciones;
  cambia coeficientes y categorías; importa respaldos; administra usuarios y equipo.
- **Responsable Técnico:** gestiona predios, autorizaciones, rodales, importación de
  geometrías y configuración; no administra usuarios ni reemplaza la nube.
- **Auxiliar de campo:** marca árboles, trabaja rodales existentes, marqueos, fauna,
  mapas y reportes. No puede tocar predios, autorizaciones, configuración ni usuarios.

### 4.4 Verificar

- [ ] La app muestra la sesión de Supabase y tu **rol**.
- [ ] Un administrador crea, edita, desactiva, elimina y restablece contraseñas desde el Panel de control de usuarios; los cambios quedan en Supabase.
- [ ] **Responsable Técnico** edita predios y autorizaciones, pero no gestiona usuarios ni ve la pestaña Nube.
- [ ] Un **Auxiliar de campo** solo ve operación de campo: sin alta de predios, autorizaciones ni configuración editable.
- [ ] La URL del proyecto no incluye `/rest/v1/` y `schema.sql` + `admin-usuario` están actualizados.
- [ ] **Sincronizar ahora** publica una revisión nueva en `rodal_snapshots`.
- [ ] Si no hubo cambios, la sincronización usa la ruta rápida (`rodal_estado_meta`) sin bajar todo el estado.
- [ ] En otro dispositivo (navegador nuevo), inicia sesión con el mismo usuario o correo, ve su rol y sus predios, y baja los datos.
- [ ] El Panel de control de usuarios lista al propietario y a los miembros creados o migrados.
- [ ] Una cuenta desactivada en Supabase no puede entrar desde otro equipo; una cuenta con contraseña incorrecta no entra aunque exista un espejo local.
- [ ] Sin conexión, un usuario que ya había entrado en ese dispositivo puede volver a entrar con su contraseña y sincroniza al recuperar internet.
- [ ] Con un Auxiliar de campo, desaparecen las opciones de predios y autorizaciones.
- [ ] Dos usuarios marcan rodales distintos del mismo predio y ambos cambios se conservan.

### 4.5 Cargar el oficio de ejemplo (opcional)

Ejecuta `supabase/carga_autorizacion_quebrada_cebollas.sql` en el SQL Editor.
Corresponde al ejido **Quebrada de Cebollas**, Santiago Papasquiaro, Durango.

---

## 5. Cargar la autorización SEMARNAT y dar de alta el predio

Tanto el alta desde oficio como la captura manual abren la **misma ficha de predio**:
datos generales, límite del predio y sección opcional **Oficio SEMARNAT**.

1. Abre la app. La portada muestra solo el **listado de predios**.
2. Pulsa **+** → elige **Desde oficio SEMARNAT** (recomendado) o **Captura manual**.
3. Si elegiste el oficio, elige una vía:
   - **Cámara:** escanea el QR del oficio (jsQR, local). Al tocar **Iniciar cámara** el navegador pedirá permiso de cámara; elige Permitir. Si el permiso está bloqueado, la app muestra cómo habilitarlo en Chrome/Edge (candado → Permisos del sitio → Cámara) o Safari/iPhone (aA → Configuración del sitio web → Cámara). La cámara requiere HTTPS o localhost; al cerrar la hoja o cambiar de pestaña se libera el dispositivo. El estado y la ayuda se muestran arriba del video; si la app está dentro de un marco se avisa y se ofrece abrirla en pestaña nueva; si el video no se reproduce se muestra `PlaybackError`. En iPhone la vista previa se conecta en cuanto se concede el permiso, se esperan frames reales (`readyState ≥ 2`) sin depender de la promesa `play()`, el cuadro se reduce a 800 px para jsQR y el lector se carga en paralelo. Si no está disponible, usa **Imagen**, **PDF** o **Texto**. Con sesión en Supabase e internet, pulsa **Descargar e importar PDF** para bajar el oficio directo con la Edge Function `descargar-resolutivo` en GitHub Pages o con `/api/descargar-resolutivo` en Vercel (con respaldo en la Edge Function) y prellenar la ficha sin salir de la app (sección B.6.1 de la guía de despliegue). Si no hay función disponible, la app ofrece **Abrir PDF oficial** e **Ir a la pestaña PDF**.
   - **Imagen:** toma una foto, elige una captura o una imagen del QR (sin forzar solo la cámara en iPhone). Las fotos grandes se reducen antes de leer el QR y también se admiten PNG con fondo transparente.
   - **PDF:** pega la liga del oficio para descargarlo directo, o carga un PDF ya descargado (pdf.js extrae el texto de ambos).
   - **Texto:** pega el contenido si el PDF es un escaneo sin texto.
   Si elegiste **Captura manual**, la ficha se abre vacía y puedes llenarla a mano.
4. En la ficha unificada revisa:
   - **Datos generales:** nombre, municipio, estado, anualidad y superficie.
   - **Límite del predio:** importa KML, KMZ, SHP (`.zip` o suelto) o GeoJSON, o pega vértices `lat, lon` por línea; el estado muestra la superficie y la fuente, y **Quitar límite** lo elimina. Si el predio no tiene límite propio y el oficio trae poligonal, se toma del oficio. Al reimportar un oficio sobre un predio existente, el polígono del oficio tiene prioridad si el límite estaba vacío o también era del oficio; se respeta un límite importado de archivo o capturado a mano.
   - **Oficio SEMARNAT (opcional):** oficio, bitácora, fecha y vigencia; turno, ciclo, sistema y método; superficies y volumen total; anualidades y volumen por especie; titular y responsable técnico; vértices y normas. Cada fila de anualidad muestra su **clave de anualidad**, calculada del año de inicio del PERIODO (ej. 01/07/2026–30/06/2027 → `2026`) y editable si se requiere. Si se deja vacío, no se crea autorización.
5. Corrige lo necesario y guarda. Si hay datos del oficio, el predio se crea o actualiza vinculado a la autorización; si solo capturaste datos manuales, se guarda el predio sin autorización.

> Los vértices del oficio se interpretan como **UTM en metros**, zona **13N** por defecto, y se convierten a WGS84. La zona es editable en la ficha.

> **Lectura del oficio (v3.18):** la app lee la tabla del predio por columnas (el titular puede ocupar varios renglones), captura vértices UTM con o sin decimales, tolera especies con comas o erratas (`Pinus, arizonica`, `Pimus`) y llena nombre, municipio, estado, titular, oficio, bitácora, fecha, vigencia, turno, ciclo, sistema, método, superficies, volumen, responsable, registro, martillo, monograma, código, especies, normas y anualidades. El polígono del oficio se guarda como límite del predio (`limiteFuente = oficio`) y se dibuja en el mapa; la superficie se calcula con los pares UTM originales y se muestra en la ficha del predio, en la autorización y en el mapa. En el ejemplo `OR-130/AR/0827/2026` (Comunidad Lobos y Pescaderos, Tepehuanes, Durango) se leen 14 vértices, 13 especies, 4 normas y 62 anualidades 2026–2040 (260,362.52 m³). En la tarjeta de la autorización del predio, **Reimportar oficio** vuelve a cargar el QR/PDF sobre el mismo predio sin duplicar la autorización.

> **Especies del campo Especie (v3.19):** la app guarda `especiesAnualidad` con todas las Especies del campo *Especie* de las anualidades (p. ej. `Juniperus spp.`, `Otras hojosas`, `Pinus muerto`, `Pinus spp.`, `Quercus spp.`) con su volumen por clave y su grupo base (`Otras hojosas` → Hojosas; `Pinus muerto` → Pino; `Juniperus` → Otras coníf.; `Quercus` → Hojosas). Esas Especies son las que abren las opciones del marqueo (chips por Especie con el cupo de la anualidad del rodal) y el desglose de todos los resúmenes por anualidad: detalle de la anualidad y Control de la clave en la ficha del predio, ficha de la autorización, pestaña **Resumen → Por especie**, informes comparativo, por anualidad y por rodal, y CSV. Cada marca y fila de libreta guarda especie + grupo base; la matriz Ø × altura usa las Especies del oficio. En **Control de la clave** (año vigente o la anualidad elegida en el filtro de rodales) y en el **Resumen por anualidad** las Especies aparecen con Oficio, Asignado, Marcado, Falta, Árboles, Avance y Estado; el asignado usa el cupo capturado por Especie o distribuye el cupo del grupo base entre las Especies de ese grupo según su volumen autorizado en el oficio de la anualidad.

### Verificar la poligonal y el límite

- [ ] La ficha muestra la superficie calculada (ej. 14,046.79 ha con 9 vértices en `ResolutivoQC.pdf`; 32,229.99 ha con 14 vértices en `ResolutivoMesa.pdf`) y el estado indica «Polígono del oficio SEMARNAT · N vértices».
- [ ] En el **resumen del predio**, inmediatamente después de la tarjeta de autorización SEMARNAT, se muestran **Polígono autorizado** (superficie del polígono, superficie oficial, vértices, datum/zona y botones **Ver en el mapa**, **Descargar KML**, **Mapas del área**) y **Origen y trazabilidad** (origen, resolutivo, fecha de carga y vértices).
- [ ] Las anualidades conservan su campo **Especie** y la autorización muestra la etiqueta «Campo Especie (anualidades)» con todas las Especies (p. ej. 5 en `ResolutivoMesa.pdf`: Juniperus spp., Otras hojosas, Pinus muerto, Pinus spp., Quercus spp.).
- [ ] **Ver en el mapa** dibuja la poligonal con vértices numerados.
- [ ] El mapa muestra también el **Límite del predio** con su leyenda; si ya hay rodales cargados, el límite es solo referencia visual y al tocar se abre el popup del rodal con su información y el botón **Abrir marqueo**, que se habilita únicamente cuando el GPS está dentro de ese rodal. Sin rodales cargados, el popup del límite solo muestra nombre, superficie y fuente (sin botón **Editar límite**).
- [ ] Al tocar un rodal en el mapa se abre su popup informativo; **Abrir marqueo** permanece deshabilitado hasta que el GPS marque **Dentro del rodal** y se actualiza en vivo al entrar o salir del polígono.
- [ ] **Descargar KML** genera el archivo.
- [ ] La vigencia y el volumen coinciden con el oficio.

---

## 6. Crear o vincular el predio

1. **Predios → +** para crear uno nuevo, o abre uno existente.
2. Si el predio se capturó manualmente y después llega el oficio, abre su ficha (**Editar predio**) y llena la sección **Oficio SEMARNAT**; también puedes usar **Vincular autorización**.
3. La relación se guarda en ambos sentidos:
   - `predio.autorizacionId`
   - `autorizacion.predioId`
4. El límite propio del predio se guarda en `predio.geometria` con su `limiteFuente` (`archivo`, `manual` u `oficio`) y se edita con **Editar límite**.

Antes de importar, confirma en la tarjeta del predio:

- [ ] Autorización vinculada (si existe).
- [ ] Límite del predio y poligonal visibles en el mapa.
- [ ] Volumen de la anualidad correcto y **clave de anualidad** del periodo revisada.
- [ ] Botón **Validar rodales** disponible.

---

## 7. Importar rodales KML o SHP

### 7.1 Formatos admitidos

| Formato | Entrada |
|---|---|
| KML | `.kml` |
| KMZ | `.kmz` |
| Shapefile | `.zip` con `.shp`, `.shx`, `.dbf`, `.prj`; o archivos sueltos |
| GeoJSON | `.geojson`, `.json` |

> **Plantilla shapefile:** la hoja de importación incluye la descarga de `plantillas/plantilla_rodales_shp.zip` (con `LEEME.txt`). Trae 3 rodales de ejemplo en WGS84 y los campos `NUMERO`, `NOMBRE`, `ANUALIDAD`, `SUP_HA`, `INTENSIDAD`, `PINO_AUT`, `OCON_AUT`, `HOJ_AUT`, `PINO_REAL`, `OCON_REAL`, `HOJ_REAL` (abreviados a 10 caracteres por el límite del DBF). `ANUALIDAD` (año de la clave, ej. `2026`) es el campo que vincula cada rodal con los marqueos, el control de volumen y los filtros de rodales disponibles. Se puede importar tal cual o usar como base para estandarizar la captura.
>
> **Shapefile real del programa de manejo (`pmf_rodal_utm`):** se reconoce directamente con
> los campos `RODAL`, `SUPERFICIE`, `ANUALIDAD`, `VOL_PINO`, `VOL_ENC`, `VOL_TOTAL`,
> `CLAS_SUP`, `TRAT_SILV`, `SUBCLAS` y `NSUP`, sin renombrar columnas. `VOL_PINO` se asigna
> a Pino, `VOL_ENC` (encino/hojosa) a Hojosas y el remanente
> `VOL_TOTAL − VOL_PINO − VOL_ENC` a Otras coníferas. Se agrupan los rodales por
> `ANUALIDAD` (un archivo con varias anualidades se importa en una sola operación) y se
> excluyen por defecto las filas sin volumen o con `ANUALIDAD = 0`. Si esas filas se marcan
> manualmente, se importan con `anualidad = 0` y quedan como **No programado para
> aprovechamiento** (solo visualización, sin captura de marqueo).

### 7.2 Campos que reconoce

| Dato | Alias habituales |
|---|---|
| Número de rodal | `NUMERO`, `NUM_RODAL`, `No. Rodal`, `RODAL`, `CLAVE`, `ID` |
| Nombre | `NOMBRE`, `NAME`, `DESCRIPCION` |
| Superficie | `SUPERFICIE`, `SUP_HA`, `AREA_HA`, `HECTAREAS` |
| Anualidad del archivo | `ANUALIDAD`, `ANIO`, `ANO`, `EJERCICIO` |
| Clasificación / tratamiento | `CLAS_SUP`, `TRAT_SILV`, `SUBCLAS`, `NSUP` |
| Intensidad | `INTENSIDAD`, `INT_PCT` |
| Autorizado pino | `VOL_AUT_PINO`, `AUT_PINO`, `PINO_AUT`, `VOLUMEN AUTORIZADO PINO`, `PINO`, `VOL_PINO` |
| Autorizado otras | `VOL_AUT_OCONIF`, `AUT_OCON`, `OTRAS`, `CONIFERAS` (en SHP real: remanente de `VOL_TOTAL`) |
| Autorizado hojosas | `VOL_AUT_HOJOSA`, `AUT_HOJ`, `HOJOSAS`, `LATIFOLIADAS`, `VOL_ENC` |
| Existencias pino | `EXIST_PINO`, `PINO_EXIST`, `VOL_REAL_PINO`, `EXISTENCIAS REALES PINO` |
| Existencias otras | `EXIST_OCONIF`, `EXIST_OCON`, `VOL_REAL_OCONIF` |
| Existencias hojosas | `EXIST_HOJOSA`, `EXIST_HOJ`, `VOL_REAL_HOJOSA` |
| Totales | `VOL_AUT`, `AUTORIZADO`, `EXISTENCIAS`, `VOL_REAL`, `VOL_TOTAL` |

Los nombres se comparan sin distinguir mayúsculas, acentos ni separadores. Los campos DBF
truncados a 10 caracteres se reconocen con alias cortos.

### 7.3 Procedimiento

1. Abre el predio → **Importar KML/SHP** (o **Inicio → Importar KML/SHP**).
2. Elige los archivos.
3. Selecciona el predio destino (o crea uno nuevo).
4. Pulsa **Analizar archivo**.
5. Si el archivo trae `ANUALIDAD`, deja activada la casilla **Usar ANUALIDAD del archivo**
   para que cada rodal herede su clave; si la desactivas, elige la **Clave de anualidad
   para los rodales** (solo aparecen las claves autorizadas del predio; para un predio
   nuevo se usa el año actual y el control se aplica al vincular el oficio).
6. Revisa la vista previa **paginada** (40 filas por página). En cada fila se edita:
   - N.º de rodal y nombre.
   - Superficie e intensidad.
   - Volumen autorizado por grupo.
   - Existencias reales por grupo.
   - Clave/anualidad del rodal.
   - Etiqueta de validación.
   La hoja muestra además **Control por cada clave detectada**: autorizado del periodo, ya
   asignado, lo que importa, disponible, faltante por asignar y estado por grupo.
7. Corrige cualquier valor. El control se recalcula y avisa cuánto falta por asignar en ese
   periodo.
8. Desmarca los rodales que no quieras importar (las filas sin volumen o con `ANUALIDAD = 0`
   ya vienen excluidas por defecto; si marcas una, queda como **No programado para
   aprovechamiento** y no permite capturar marqueo).
9. Pulsa **Importar seleccionados**. Si la suma excede el volumen autorizado del periodo o
   de un grupo con cupo en **cualquiera** de las claves, la app muestra una **observación**
   en la vista previa y, al confirmar, **toma el límite autorizado**: reparte
   proporcionalmente el cupo disponible entre los rodales seleccionados de esa clave (por
   grupo y luego por total), guarda los volúmenes ajustados, registra la observación en
   cada rodal ajustado y en las notas de la autorización, y continúa con la importación.
   También puedes volver a la vista previa para excluir filas o corregir volúmenes antes
   de importar.
10. Al terminar se abre el mapa del predio y el aviso ofrece **Ver resumen**. Toca **Ver
    resumen** (o el botón de resumen en la barra superior del mapa) para abrir la hoja con
    la **tabla resumen por anualidad**, que compara el oficio SEMARNAT contra los rodales
    importados. Toca una anualidad para desplegar el resumen de cada rodal. La misma tabla
    queda en la ficha del predio, sección **Resumen por anualidad**.

> **Rendimiento:** la geometría se redondea a 6 decimales (~11 cm) para reducir el tamaño
> del estado local y de la nube. El shapefile real de ejemplo (2 558 polígonos, 450 con
> volumen en 10 anualidades) se analiza e importa en unos 2–3 segundos. Si el estado supera
> la cuota de `localStorage`, se respalda automáticamente en IndexedDB (sección 12).

### Reglas de decisión

1. Si hay valores por especie, se usan directamente.
2. Si solo hay un total autorizado, se asigna a **Pino** y se redistribuye en la vista previa.
3. Si solo hay un total de existencias, se asigna a **Pino** y se redistribuye.
4. Si no hay superficie, se calcula del polígono.
5. Si la superficie declarada es más de 8 veces la del polígono, se usa la del polígono.
6. Si hay duplicados de número, la app agrega un sufijo para no sobrescribir.
7. Si vienen `VOL_PINO`, `VOL_ENC` o `VOL_TOTAL` (shapefile real), se mapean a
   Pino/Hojosas y el remanente del total a Otras coníferas; `VOL_TOTAL` se completa con la
   suma si es menor y nunca se generan remanentes negativos.
8. Con `ANUALIDAD` válida cada fila se incluye en su clave; se excluyen por defecto las
   filas sin volumen o con año 0 y se admiten varias claves en una sola pasada. Si se
   incluyen filas sin volumen o sin año, conservan `anualidad = 0` y quedan como **No
   programado para aprovechamiento** (solo visualización).
9. `CLAS_SUP`, `TRAT_SILV`, `SUBCLAS` y `NSUP` se conservan en el rodal (`clasSup`,
   `tratamiento`, `subclas`, `nsup`) y se guardan en Supabase cuando el esquema está
   actualizado.

---

## 8. Validar los rodales contra la poligonal

La validación corre automáticamente al analizar el archivo si el predio tiene autorización.

| Estado | Significado | Comportamiento |
|---|---|---|
| `dentro` | Todos los vértices y el centroide caen dentro | Se importa activado |
| `parcial` | Solo una parte de los vértices cae dentro | Se importa con advertencia |
| `fuera` | Ningún vértice ni el centroide cae dentro | Se desactiva; requiere confirmación |
| `sin_autorizacion` | El predio no tiene poligonal | Se importa sin validar |

### Revalidar

1. Abre el predio.
2. Pulsa **Validar rodales**.
3. Revisa el resumen: dentro, parciales, fuera.
4. Corrige geometría o excluye los rodales fuera.

> Es una prueba geométrica de punto en polígono sobre vértices y centroide. No sustituye una
> intersección catastral ni un levantamiento topográfico. Los casos limítrofes deben revisarse
> en el mapa.

### Si un rodal queda fuera

1. Vuelve a la revisión y desmárcalo.
2. O corrige el archivo de origen y reproyecta a WGS84.
3. O confirma **Importar de todos modos** bajo tu responsabilidad.

### Menú principal Marqueo y ruta GPS

El menú **Marqueo** de la barra principal vincula el **predio**, la **anualidad** y los **rodales autorizados** (programados) de esa anualidad:

1. Abre **Marqueo**. La vista inicia solicitando el **predio**: solo verás el selector **Predio** («Selecciona un predio…») con la indicación de elegirlo; todavía no se muestra información, anualidad, ruta ni se activa el GPS.
2. Elige el **Predio**. Al seleccionarlo se despliega la información en orden: selector de predio, tarjeta del predio y su autorización, selector de **Anualidad** con volumen, superficie y especies del oficio, y la lista de **rodales autorizados** con su avance. La app intenta activar el GPS al elegir el predio; si no lo estaba, pulsa **Activar GPS** o permite el permiso de ubicación (requiere HTTPS o localhost). El botón **Información del predio** abre su ficha y **Ver autorización** el oficio. Si vuelves a «Selecciona un predio…», se oculta la información y se detiene el GPS.
3. Con el GPS activo, la tarjeta **Ruta al rodal** muestra el **rodal más cercano**, la **distancia** y el **rumbo** (por ejemplo `4.91 km · 90° E`). Puedes elegir otro rodal en la lista (**Elegir ruta**) o volver con **Usar rodal más cercano**.
4. Pulsa **Ver ruta en el mapa** (o **Mapa** en un rodal) para abrir el mapa con la ruta trazada: línea directa al punto más cercano del rodal, etiqueta de distancia y rumbo, y tarjeta de ruta con **Iniciar marqueo**, **Volver a Marqueo**, **Centrar GPS** y **Activar/Detener GPS**.
5. **Iniciar marqueo** solo se habilita cuando el GPS está **dentro del rodal** (la misma condición del popup del mapa). Si estás fuera, el botón permanece deshabilitado y se indica que debes ubicarte dentro del polígono.
6. La ruta es una línea directa geométrica (sin ruteo por caminos); funciona sin conexión una vez cargados los mapas y la app.

### Listado de rodales vinculado al mapa

En el **mapa principal**, el botón **Filtros** ordena los selectores **Predio → Anualidad → Rodal**. Elige un predio para limitar el mapa a sus rodales; al elegir una anualidad, el selector Rodal se limita a los rodales de ese año y, si quieres aislar uno, elige el rodal. Cada vez que aplicas un filtro (Predio, Anualidad, Rodal, Estado o búsqueda) el mapa hace **zoom automático** a los rodales visibles; **Limpiar** restablece todos los filtros. Con «Todos los predios» y «Todas» los rodales se agrupan por predio en el selector Rodal. En el mapa abierto desde un predio, el Predio aparece fijo y Rodal solo lista los de ese predio.

- El listado del predio filtra por **anualidad**, **estado** y **búsqueda**.
- Cada fila tiene **Ver en mapa**: abre el mapa con los mismos filtros, encuadra el rodal,
  resalta su polígono y abre su ficha emergente.
- En el mapa los filtros aparecen en un botón compacto **Filtros** con el contador de
  rodales visibles; al pulsarlo se despliega un panel flotante con búsqueda, anualidad y
  estado sin restar espacio permanente al mapa. Los cambios redibujan las capas y encuadran
  el área visible; **Limpiar** restablece los filtros y **Listo** (o tocar el mapa / `Escape`)
  vuelve a compactar el panel.
- El regreso desde el mapa conserva el predio; al volver al listado se recuerdan los filtros.
- Los rodales **sin volumen autorizado y/o sin anualidad asignada** se muestran con la
  leyenda **No programado para aprovechamiento** (listado, mapa, popup y ficha), sin barra de
  avance ni controles de marqueo; siguen visibles para consulta y se pueden editar para
  asignarles volumen y anualidad y habilitar el marqueo. En el mapa su polígono es gris
  discontinuo.

---

## 9. Descargar mapas sin conexión

1. Abre **Mapa** o **Predio → Ver mapa**.
2. Pulsa **Descargar zona**.
3. Elige el nivel:
   - rápido;
   - detalle;
   - máximo.
4. Define el margen de navegación.
5. Descarga con Wi-Fi.

Si hay poligonal autorizada, las teselas se recortan al contorno del oficio; no solo al
rectángulo envolvente. La descarga se reanuda si se interrumpe.

Antes de salir:

- [ ] Los rodales y la poligonal se ven en el mapa.
- [ ] La zona se descargó completa.
- [ ] La app abrió una vez sin señal.
- [ ] Hay respaldo JSON y batería suficiente.

---

## 10. Marcar en campo

1. Entra al predio y abre el rodal.
2. Crea un **marqueo parcial** o usa **Todo el rodal**.
3. Elige la especie: si el oficio tiene campo **Especie**, se muestran sus Especies para la anualidad del rodal con su cupo del oficio (p. ej. Juniperus spp., Otras hojosas, Pinus muerto, Pinus spp., Quercus spp.); las de cupo 0 aparecen «sin cupo». Si el predio no tiene Especies en el oficio, elige Pino, Otras coníf. u Hojosas. La marca guarda especie y grupo base.
4. Toca la categoría diamétrica.
5. Toca la categoría de altura.
6. El volumen se calcula automáticamente.
7. La marca guarda GPS si estás dentro del rodal.
8. Usa **Revertir último** si hay un error.

Al activar el botón de ubicación (**GPS**), la tarjeta muestra las **coordenadas geográficas** (latitud/longitud con hemisferio) y las **UTM** (zona, banda, este y norte) del lugar, además de la precisión y el rodal donde estás.

Controles disponibles:

- volumen marcado vs. autorizado;
- porcentaje del cupo;
- existencias reales;
- número de árboles;
- intensidad aplicada;
- avance por grupo y por especie del oficio (sección **Por especie** en la pestaña Resumen).

En modo **Resumen de libreta**, las pestañas de la matriz Ø × altura son las Especies del oficio de la anualidad del rodal; cada celda guarda la Especie y su grupo base. Al expandir una anualidad en la ficha del predio (y en la tarjeta Control de la clave, la ficha de la autorización y los informes) se muestra la tabla **Especies del oficio** con el volumen autorizado, el marcado y el avance de cada Especie.

---

## 10-A. Módulo Biodiversidad (fauna, fichas de especies, territorio y NOM-059)

La pestaña **Biodiversidad** de la barra principal permite registrar avistamientos e
indicios de fauna por rodal, consultar métricas de riqueza de especies y usar el acervo
de consulta (**Guía**, **Territorio** y **NOM-059**). El detalle técnico está en
[`MODULO-BIODIVERSIDAD.md`](MODULO-BIODIVERSIDAD.md) y la consulta normativa en
[`MODULO-NOM-059.md`](MODULO-NOM-059.md).

### Registros (sub-pestaña por defecto)

1. Abre **Biodiversidad** en la barra inferior. Verás las sub-pestañas **Registros**,
   **Guía**, **Territorio** y **NOM-059**. En **Registros** aparece el aviso de que el
   **rodal** es la unidad mínima de manejo, la referencia de muestreo anual (1/10, 1/5 o
   1/12 de la superficie aprovechable) y el apoyo a auditorías técnicas preventivas y
   certificación.
2. **Primero selecciona el Predio.** Mientras no elijas uno, **Registros** solo muestra el selector de predio y la indicación de elegirlo; no aparecen métricas, filtros, listado ni CSV. Al seleccionar un predio se muestran **solo sus registros** (por ejemplo El Cajón tiene 2 registros de ejemplo y La Ciénega 1; el total depende del predio elegido).
3. Revisa el tablero del predio: **Registros**, **Riqueza de especies**, **Avistamientos** e **Indicios**; riqueza por grupo (aves, mamíferos, reptiles), **Shannon (H′)** y **equidad de Pielou (J′)**. Filtra con los chips de **grupo** y **tipo**, el buscador (especie, rodal o nota) o los selects de **Rodal** y **Año**. **Limpiar** borra esos filtros pero conserva el predio elegido; si vuelves a «Selecciona un predio…» se ocultan los registros. El CSV exporta solo los registros del predio seleccionado. El listado se agrupa por **predio + rodal**.
4. Pulsa el botón flotante **+** (**Nuevo registro de biodiversidad**) o **Registrar
   fauna o indicio** desde el estado vacío:
   - elige **Predio** y **Rodal** (al cambiar de predio se recargan sus rodales);
   - elige **Grupo** (Ave, Mamífero, Reptil) y **Tipo** (Avistamiento o Indicio);
   - si es **Indicio**, elige el **Tipo de indicio** (huella, rasgo y signo, restos,
     piel o exuvia, heces u otro);
   - escribe la **Especie o descripción**, la **Cantidad**, **Sexo**, **Edad**,
     **Fecha**, **Hora** y **Nota** opcional;
   - la **coordenada GPS es opcional**: pulsa **Usar mi ubicación** (requiere HTTPS o
     localhost) o escribe latitud y longitud; **Quitar** la borra. Deben capturarse
     ambas coordenadas;
   - **Fotografía de evidencia (opcional):** pulsa **Tomar fotografía**, captura o elige
     la imagen, revisa la vista previa y usa **Quitar foto** si deseas cambiarla. La foto
     se comprime a JPEG y se guarda dentro del registro (`foto`); en la lista se muestra
     una miniatura que abre la fotografía en grande;
   - guarda. El registro aparece en su grupo de predio y rodal y también en **Rodal →
     Fauna**.
5. Usa los botones de la fila para **Editar** (puedes mover el registro a otro predio o
   rodal) o **Eliminar** (pide confirmación).
6. Pulsa **CSV** para descargar `biodiversidad_registros.csv` con los registros que
   cumplen los filtros activos; la última columna `foto_evidencia` indica `sí` cuando
   el registro tiene fotografía de evidencia.
7. Todos los roles, incluido **Auxiliar de campo**, pueden capturar, editar y eliminar
   registros de biodiversidad.
8. Si un registro tiene una especie conocida, la fila muestra el botón **Ficha** para
   abrir su ficha técnica. En Registros, Guía y Territorio el botón flotante **+**
   captura un registro nuevo.

### Guía de especies e identificador guiado

1. Toca la sub-pestaña **Guía**. Se muestran 26 fichas técnicas offline
   (8 aves, 12 mamíferos y 6 reptiles) con contador `26 de 26`.
2. Busca por nombre común, nombre científico, rasgo o hábitat (sin importar acentos ni
   mayúsculas), o filtra con los chips de **grupo** (Aves, Mamíferos, Reptiles) y de
   **ambiente** (templado, encinar, seco, matorral, ripario, abierto); **Limpiar**
   restablece la lista.
3. Toca una tarjeta para abrir la ficha: ilustración, nombre científico, etiquetas
   NOM-059 / UICN orientativas, claves de identificación, huellas e indicios, ambiente,
   altitud, actividad, dieta, especies similares y notas de campo.
4. Desde la ficha pulsa **Registrar esta especie** (avistamiento) o **Registrar indicio**
   (muestra el tipo de indicio): el formulario compartido se abre con grupo, tipo y
   especie precargados; completa predio, rodal y lo demás y guarda.
5. Si no sabes qué especie es, pulsa **Iniciar identificación** en la tarjeta del
   **Identificador guiado** y responde los 5 pasos: grupo, tamaño, ambiente, actividad y
   evidencia. Puedes elegir *No estoy seguro* en cualquiera. Al terminar se muestran
   hasta 8 especies probables con su coincidencia y confianza; cada una ofrece **Ver
   ficha** y **Registrar**. **Atrás** regresa al paso anterior y **Reiniciar** vuelve al
   inicio.
6. En **Lectura rápida de indicios** despliega los 5 acordeones (huella, rasgo, heces,
   restos, piel) con qué mirar y un tip de campo.

### Territorio y acervo geográfico

1. Toca la sub-pestaña **Territorio**. La **Guía** y **Territorio** se
   pueden consultar aunque todavía no haya predios ni rodales.
2. En **Coordenadas, DMS y UTM** escribe latitud y longitud decimales (negativos para
   oeste y sur) o pulsa **Usar GPS**; pulsa **Convertir**. Verás grados decimales,
   grados-minutos-segundos, UTM automática, UTM 12N y UTM 13N (con la zona preferida
   resaltada; el selector permite fijar 12N, 13N o automática), la zona sugerida según
   el meridiano 108° W (poniente 12N, oriente 13N), los estados posibles por recuadro
   aproximado y la nota del datum WGS84. **Limpiar** borra la captura.
3. En **Especies probables por ambiente y altitud** elige ambiente (templado por
   defecto) y escribe la altitud en m s.n.m. (2200 por defecto); la lista muestra las
   fichas compatibles y cada fila abre la ficha técnica.
4. Revisa los acordeones de **Estados de referencia** (Chihuahua, Durango y Sinaloa con
   recuadros aproximados), **Pisos altitudinales** (6, de 0–600 a más de 3,200 m;
   pino-encino 1,800–2,500 abierto por defecto), **Regiones y áreas naturales
   protegidas** (9 de referencia) y **Cuencas hidrográficas** (9). Los chips de especies
   abren su ficha.

> Los campos nuevos (`subtipo`, `cantidad`, `sexo`, `edad`, `hora`, `lat`, `lng`, `acc`)
> viajan en `r.fauna[]`, el respaldo JSON y la sincronización. Los registros antiguos se
> migran automáticamente con cantidad 1 y los demás campos vacíos. En Supabase hay que
> volver a ejecutar `supabase/schema.sql` para ampliar `rodal_fauna`. Los índices
> Shannon/Pielou usan frecuencia de registros y son descriptivos. El acervo de fichas y
> territorio es estático y local (`biodiversidad-arte.js`, `biodiversidad-especies*.js`,
> `biodiversidad-geo.js`), no requiere internet ni modifica Supabase; los estatus
> NOM-059/UICN, límites de ANP y rangos de especies son orientativos y deben verificarse
> con la norma vigente, CONANP y CONABIO antes de usarse en trámites.

### NOM-059-SEMARNAT-2026 (v3.17, cuarta sub-pestaña)

1. Toca **Biodiversidad → NOM-059**. Se abre **La norma** con el hero (2,759 taxa, 4
   categorías, 362 referencias), el resumen *En 30 segundos*, las 4 categorías (E, P, A,
   Pr; toca cada una para leer definición y regla de asignación), cómo se integra la
   Lista, el MER de los Anexos I y II, los cambios de la edición 2026, recomendaciones de
   campo y trámites, el texto completo de los 12 apartados (con definiciones y tabla del
   Anexo II), la bibliografía de 362 referencias con buscador y los considerandos.
2. Toca **Especies** o el botón **Explorar especies**: busca por nombre común o
   científico (p. ej. `oso negro`), filtra por grupo, categoría (E/P/A/Pr), zona
   (Chihuahua, Durango, Sinaloa) o **Solo endémicas**; usa **Mostrar más** para avanzar.
3. Toca una tarjeta para abrir la **ficha NOM**: categoría y definición, datos
   taxonómicos, nombres comunes, sinónimos, UICN global, ficha regional ampliada si
   existe, **zonas con registros públicos GBIF en México** por entidad, **referencias de
   la NOM** y botones **Registrar avistamiento** (aves, mamíferos y reptiles; precarga
   grupo y especie), **Ficha de campo** (si está en la guía de 26) y **Cerrar**.
4. Toca **Zonas** para el **match territorial**: elige Chihuahua, Durango o Sinaloa y
   revisa el resumen de taxa con registros, los chips de categoría, las fichas
   regionales destacadas, las regiones y ANP de referencia y el listado filtrable con
   búsqueda. Abre el acordeón **Guía de campo (26 especies) frente a la NOM 2026** para
   ver el cruce (7 de especie, 9 solo subespecie o población, 10 no listadas).
5. En la sub-pestaña **Guía**, abre una ficha (p. ej. Oso negro) y revisa la caja
   **NOM-059-SEMARNAT-2026**: muestra la categoría, el alcance y el botón **Ver ficha NOM
   2026**. Si la especie solo está listada en subespecies (p. ej. Carpintero bellotero),
   el botón lleva a la ficha o a las coincidencias de subespecies.
6. Recuerda: la consulta es offline; las coincidencias por entidad provienen de registros
   públicos de GBIF (apoyo de consulta, no distribución potencial oficial) y el texto del
   DOF es la referencia legal. Detalle completo en [`MODULO-NOM-059.md`](MODULO-NOM-059.md).

---

### Sanidad forestal dentro del marqueo (CONAFOR)

La ficha del rodal tiene la pestaña **Sanidad** (además de **Marqueo**, **Resumen**,
**Marqueos** y **Fauna**); desde la pestaña **Marqueo** también hay una tarjeta de acceso
rápido **Sanidad forestal**.

1. Abre el rodal y toca **Sanidad** o **Abrir** en la tarjeta **Sanidad forestal**.
2. Pulsa **Nueva ficha de sanidad**.
3. Captura fecha, hora y técnico/brigada; usa **Usar mi ubicación** para latitud,
   longitud, altitud y precisión, o escríbelas.
4. Elige **Categoría** y **Agente** (al elegir el agente se deriva la categoría:
   defoliador/descortezador/barrenador/chupador/muérdago → plaga; roya/marchitez/
   pudrición/cancro/mancha → enfermedad; abiótico → daño abiótico). Escribe el nombre
   común o científico, el hospedante, el estrato y la distribución.
5. Elige la **Metodología de muestreo CONAFOR** (dirigido, sistemático, transecto,
   parcelas circulares o diagnóstico visual), el número de sitios, tipo y radio; captura
   **árboles evaluados** y **afectados** (la incidencia se calcula sola: afectados /
   evaluados × 100), superficie afectada, severidad y defoliación.
6. Marca los **signos y síntomas**, la evidencia del agente, la colecta de espécimen, la
   acción recomendada, recomendaciones, observaciones y, si quieres, una **fotografía de
   evidencia**.
7. Guarda. La ficha aparece en la lista con severidad, incidencia, acción y miniatura;
   puedes editarla, eliminarla, abrir su foto o exportar **CSV**
   (`sanidad_forestal_rodal_<n>.csv`). El informe del rodal incluye la sección
   **SANIDAD FORESTAL · CONAFOR**.
8. La ficha es una adaptación práctica a las metodologías de plagas y enfermedades
   forestales de CONAFOR; no sustituye formatos oficiales. Detalle de campos en
   [`MODULO-MARQUEO-SANIDAD.md`](MODULO-MARQUEO-SANIDAD.md).

---

### Guía de campo: pestañas de apoyo para fauna y sanidad

El menú **Guía** de la barra principal tiene tres pestañas: **Guía general**, **Registro de
fauna** y **Sanidad forestal**.

- **Registro de fauna:** explica dónde capturar, antes de empezar, paso a paso el llenado
  (predio y rodal, grupo, avistamiento o indicio y subtipos, especie o descripción,
  cantidad/sexo/edad, fecha/hora, nota, GPS opcional, fotografía de evidencia, guardar y
  revisar), el significado de los campos, el CSV con `foto_evidencia` y errores frecuentes.
- **Sanidad forestal:** explica la ficha CONAFOR, antes de empezar, paso a paso el llenado
  (fecha y técnico, ubicación, categoría y agente, hospedante, metodología CONAFOR, sitios
  y parcelas, árboles evaluados/afectados, incidencia calculada, superficie/severidad/
  defoliación, signos y síntomas, evidencia y espécimen, acción, recomendaciones, foto y
  guardado), guía rápida de metodologías, interpretación de severidad, errores frecuentes y
  buenas prácticas.
- **Imágenes de apoyo (v3.27):** `guia-arte.js` aporta 10 ilustraciones y diagramas SVG
  offline: flujo de trabajo en Guía general; avistamiento vs. indicio, formulario
  anotado, tipos de indicio y fotografía correcta/incorrecta en Registro de fauna;
  metodologías CONAFOR, cálculo de incidencia (12 de 50 = 24 %), escala de severidad,
  signos/síntomas y tres tomas fotográficas del daño en Sanidad forestal. Se muestran
  como figuras con título y pie, sin conexión, y el service worker (`controlforestal-v83`) las
  precachea.
- Las pestañas de Guía funcionan **sin conexión**, son apoyo para el personal de campo y
  no sustituyen formatos oficiales. Detalle en [`MODULO-MARQUEO-SANIDAD.md`](MODULO-MARQUEO-SANIDAD.md).

---

## 10-B. Módulo SiBiFor, UMAFOR del predio y volumen del marqueo (v3.28–v3.29)

Desde la versión **3.28**, **SiBiFor** vive en **Guía** (desde la v3.29 es la quinta
pestaña, después de **Manejo forestal**) y está vinculado al cálculo del volumen del
arbolado marcado. El detalle técnico está en [`MODULO-SIBIFOR.md`](MODULO-SIBIFOR.md).

1. **Predio → UMAFOR:** crea o edita un predio e importa/pega su límite. En **UMAFOR y
   cálculo de volumen** la app detecta la UMAFOR con `umafor-geo.js` (`UMAFORES_2013`),
   por ejemplo `1005 · Santiago Papasquiaro y anexos (Durango)`, y muestra cuántos modelos
   SiBiFor tiene (16 para 1005). Puedes corregir la clave y elegir **Fórmula + coeficiente**
   o **Modelos SiBiFor**; guarda. La ficha del predio muestra la tarjeta **UMAFOR y modelos
   de volumen**.
2. **Abrir SiBiFor:** **Guía → SiBiFor**. Verás el aviso del CD-ROM anexo a las 6,414
   ecuaciones oficiales, los 3 ejemplos demostrativos de la UMAFOR **0801** y los 16
   modelos regionales Vf/Vta de la **UMAFOR 1005** (8 especies; Quiñonez-Barraza, INIFAP
   2015). La barra marca **Guía** y el botón **+** abre la captura para Admin/Responsable
   Técnico.
3. **Filtros y calculadora:** filtra por **Chihuahua**, **Durango** o **Sinaloa**, o busca
   por especie/UMAFOR/fuente. **Calcular** abre la calculadora en vivo:
   - **Volumen Vf/Vta:** `d` (cm) y `h` (m) → fuste Vf o total árbol Vta (m³).
   - **Ahusamiento-volumen:** `d`, `h`, `hst` y `hi` → `di`, `disc`, `V`, `vi`.
   - **Índice de sitio:** `H1`, `t1`, `t_ref` y `t2` (opcional) → `IS` y `H2`.
4. **Capturar parámetros:** **+** → tipo de modelo, estado, clave de UMAFOR (4 dígitos que
   inician con el estado; el nombre se autocompleta desde la capa UMAFORES_2013), tipo de
   volumen (`Fuste Vf` o `Total árbol Vta` cuando es volumen), código `sp`, grupo y
   especie, parámetros de la tabla oficial, estadísticos (`n`, `REMC`, `R²`), `t_ref` en
   sitio, fuente y notas; deja sin marcar **Ejemplo o demostración** si son oficiales.
   Guarda; **Editar** corrige y el icono de eliminar pide confirmación.
5. **Vincular con Marqueo:** en **Marqueo → elegir predio → rodal**, la tarjeta **Cálculo
   de volumen** muestra la UMAFOR, los modelos de la UMAFOR y el modelo aplicable a la
   especie seleccionada (p. ej. *Pinus durangensis · Vf · UMAFOR 1005*). Los botones
   **Fórmula + coeficiente** / **Modelos SiBiFor** cambian el modo del predio (solo Admin y
   Responsable Técnico) y recalculan las marcas existentes. Si la especie no tiene modelo
   (p. ej. *Pinus spp.*), se usa la fórmula con el coeficiente del grupo y se avisa.
6. **Captura:** la vista previa de altura y el volumen guardado usan el modo elegido; el
   toast indica `· SiBiFor <sp>` cuando aplicó un modelo. La matriz de libreta, CSV,
   control de anualidades e informe usan el mismo cálculo. El informe muestra UMAFOR y
   método de cálculo.
7. **Permisos:** **Admin** y **Responsable Técnico** capturan/editan parámetros y cambian el
   modo; **Auxiliar de campo** consulta, calcula y ve la tarjeta de cálculo en solo lectura.
8. Si se elimina un ejemplo del manual, la tarjeta **Cargar ejemplos del manual (0801
   Chihuahua)** lo recupera sin duplicar; los modelos 1005 se siembran una sola vez
   (`semilla1005`) y no se vuelven a agregar si se eliminan.

> Los parámetros se guardan en `db.config.sibifor.parametros[]` (respaldo JSON y
> configuración sincronizada); la UMAFOR y el modo en el predio (`umafor`, `volModo`), y en
> Supabase en `rodal_predios.umafor/umafor_nombre/vol_modo` y `rodal_marcas.especie`.
> Verifica siempre contra la tabla oficial vigente; la capa UMAFOR es una referencia
> simplificada de `UMAFORES_2013`.

---

## 10-C. Manejo forestal del rodal y nueva identidad Control Forestal MX (v3.29–v3.30)

La app se llama ahora **Control Forestal MX** y su subtítulo es **Sistema de Trazabilidad
para el marqueo de arbolado** (se conservan las claves internas `rodal.*` para no perder
datos). El **manejo forestal** es la base técnica del marqueo: cada rodal guarda su método
y su tratamiento silvícola.

1. **Registrar el manejo del rodal:** en **Predio → abrir rodal**, toca el lápiz para
   **Editar rodal** y en **Manejo forestal (base técnica del marqueo)** elige:
   - **Método de manejo:** MMOBI, MDS, SICODESI, SICOSUP, SISISE, SISCOMA, método mixto u
     otro.
   - **Tratamiento silvícola:** corta de selección; regeneración con árboles padres;
     liberación con preaclareo; primer a cuarto aclareo; saneamiento; matarrasa; no corta;
     u otro.
   - La caja de ayuda describe el método y muestra **Marcar / Dejar / Ojo** del
     tratamiento; si el oficio trae sistema silvícola o método, aparece como referencia.
   - En la **importación KML/SHP** el campo `TRAT_SILV` se conserva en `tratamiento` y se
     infiere el tratamiento del catálogo cuando es reconocible (`Selección`, `Corta de
     regeneración`, `Aclareo`, etc.).
2. **Revisar la ficha del rodal:** la tarjeta `#rodal-manejo-card` muestra método,
   tratamiento y el criterio resumido en todas las pestañas; si faltan, invita a editar el
   rodal. El listado del predio añade `Manejo: MDS · …` y el informe `informe.html` muestra
   método y tratamiento en portada y sección 1.
3. **Consultar la Guía:** **Guía → Manejo forestal** (segunda pestaña) resume:
   - **SiPlaFor** (CONAFOR–UJED, 2013; manual v2.0 2015) y el programa de manejo
     (NOM-152-SEMARNAT-2006): inventario, rodalización, modelos, tratamientos, posibilidad e
     intensidad de corte; distingue manejo regular e irregular.
   - **Métodos:** MMOBI (bosque irregular, corta de selección, De Liocourt), MDS (bosque
     regular: regeneración con árboles padres → liberación con preaclareo → aclareos 1.º–4.º),
     SICODESI, SICOSUP, SISISE, SISCOMA y método mixto.
   - **Tratamientos:** qué marcar, qué dejar y notas de campo para selección,
     regeneración, liberación, aclareos, saneamiento, matarrasa y no corta.
   - **Resumen de campo en 8 pasos** y fuentes (Manual CONAFOR 2017; SiPlaFor 2015;
     NOM-152-SEMARNAT-2006).
4. **Aplicar al marqueo:** antes de marcar confirma método y tratamiento; en selección no
   cortes los mejores dominantes sanos; en regeneración deja árboles padres; en aclareos
   retira suprimidos, intermedios malos y dominantes dañados; en saneamiento registra la
   ficha de Sanidad si hay plaga; ante duda no marques y consulta al responsable técnico.
   Identifica con martillo, pintura o plantilla (marca visible ≥ 3 años en bosques).
5. **Base de datos:** `supabase/schema.sql` agrega `rodal_rodales.metodo_manejo` y
   `tratamiento_silvicola`; el manifiesto incluye esos campos y los de UMAFOR/modo del
   predio. Detalle en [`MODULO-MANEJO-FORESTAL.md`](MODULO-MANEJO-FORESTAL.md).
6. **Guía de campo (v3.30):** la pestaña **Manejo forestal** muestra un **esquema SVG por
   cada uno de los 11 tratamientos** (`manejo-arte.js`, 15 SVG en total) y un apartado
   específico **Corte de selección: el tratamiento más usado** (`#manejo-seleccion`, >80 %
   de los predios forestales) con semáforo marcar/dejar/no marcar, ejemplo de 8 árboles,
   estructura De Liocourt, selección en grupos, criterios de SiPlaFor y errores frecuentes.
7. **Popup del mapa y captura optimizada (v3.30):** el popup del rodal muestra
   **Tratamiento silvícola**; al abrir un rodal, las categorías diamétricas y de altura
   quedan visibles en la primera pantalla y las tarjetas de volumen/UMAFOR, geometría,
   sanidad y manejo aparecen después de la captura.

## 10-D. Control de usuarios, privilegios y predios (v3.31)

El **panel de control de usuarios** vive en **Ajustes → Panel de control de usuarios** y
solo lo puede operar un administrador. Los usuarios locales inician sesión en la pantalla
de ingreso; los usuarios de Supabase inician sesión en Ajustes → Nube.

1. **Registrar usuario local:** en el panel, llena usuario, nombre, correo opcional, rol
   (Administrador, Responsable Técnico o Auxiliar de campo), contraseña y confirmación.
   Marca los predios asignados o **Todos los predios**. La contraseña debe tener 8+
   caracteres con letras y números y se guarda cifrada (PBKDF2-SHA256 con sal).
2. **Asignar privilegios y predios:** con **Editar** cambia rol, estado y predios; el
   administrador siempre ve todos. (v3.22 y anteriores usaban `admin`/`marqueo1` en
   claro; ahora la cuenta base se crea cifrada y se avisa cambiar la contraseña inicial.)
3. **Seguridad de la cuenta:** botones **Contraseña** (restablecer y desbloquear),
   **Desactivar/Activar** y **Eliminar**. No se puede eliminar la propia cuenta, quitarse
   el rol de administrador ni dejar el espacio sin administradores activos. Tras 5
   intentos fallidos la cuenta se bloquea 5 minutos. **Ajustes → Mi cuenta** permite
   cambiar la contraseña propia.
4. **Filtrado por predios:** un usuario no administrador solo ve sus predios en inicio,
   lista de predios, mapa, marqueo, biodiversidad, sanidad, autorizaciones, mapas offline
   y exportaciones; las rutas directas a otros predios se redirigen. Sin predios
   asignados ve el estado vacío.
5. **Bitácora:** en el mismo panel, despliega *Bitácora de actividad reciente* para ver
   altas, cambios, accesos, bloqueos y contraseñas restablecidas.
6. **Supabase:** ejecuta de nuevo `supabase/schema.sql` (agrega `rodal_miembro_predios`,
   `predios_todos`, RLS/RPC filtradas por predio) y despliega la función
   `admin-usuario` (`supabase functions deploy admin-usuario`). En el equipo de Supabase,
   **Predios** asigna la lista a cada miembro y *Registrar usuario nuevo en Supabase* crea
   la cuenta y la membresía en un paso. Los miembros anteriores quedan con todos los
   predios hasta que el administrador los restrinja.
7. **Cierre de sesión:** **Ajustes → Aplicación → Cerrar sesión** limpia la sesión local
   y también el token y espacio de Supabase del dispositivo.
8. **Validación:** `usuarios-admin-test.mjs`, `schema-usuarios-test.mjs`, `login-test.mjs`,
   `roles-panel-test.mjs`, `cloud-sync-test.mjs` y la suite completa de 28 pruebas
   Playwright en verde. Detalle en [`MODULO-USUARIOS.md`](MODULO-USUARIOS.md).

## 10-E. Exportar el informe a Excel (v3.32)

Cualquier informe abierto en `informe.html` (por rodal, por marqueo parcial, por
anualidad o el consolidado por anualidades) muestra el botón **Exportar Excel** en la
barra superior, junto a **Imprimir / Guardar PDF**.

1. Abre el informe desde el rodal (**Resumen → Informe SEMARNAT / MRV**), desde un
   marqueo (**Gestionar → Ver informe**) o desde la anualidad (**Predio → Reporte de
   anualidad** / **Resumen por anualidad**).
2. Pulsa **Exportar Excel**. La app genera sin conexión un archivo
   `Informe_MRV_<predio>_<tipo>_<fecha>.xlsx` y lo descarga.
3. El libro trae una **hoja por cada sección** del informe (Portada, Datos generales,
   Volumen autorizado, Matriz, Gráficas, MRV, Croquis, Sanidad si aplica, Respaldo de la
   autorización si aplica y Anexos) más una hoja **Índice** con metadatos y el listado de
   hojas. Incluye tablas, indicadores, textos, firmas, datos de gráficas y croquis, con
   estilos, encabezados, celdas combinadas, formato numérico y anchos de columna.
4. Las fotografías y el croquis como imagen se conservan en el informe HTML/PDF; en Excel
   se incluyen sus datos, textos y coordenadas/etiquetas. Requiere `informe-xlsx.js` y
   `vendor/shpjs/jszip.min.js`, ambos precacheados en `controlforestal-v80`.
5. **Validación:** `informe-excel-test.mjs` verifica el paquete `.xlsx`, las hojas, los
   contenidos y la descarga real en rodal y en el consolidado por anualidades; el archivo
   se abre y convierte correctamente en LibreOffice Calc.

## 10-F. Ajustes con pestañas, panel amigable y ruta por caminos (v3.33)

**Ajustes** ahora se recorre por pestañas fijas: **General** (sesión, Mi cuenta, accesos
rápidos y estado), **Marqueo** (categorías y coeficiente mórfico), **Datos** (respaldos
JSON/CSV, importación, demo y mapas sin conexión), **Nube** (Supabase y equipo) y **App**
(versión, instalación, cierre de sesión y créditos). El botón **Cerrar sesión** también
está disponible en General y en App.

El **panel de control de usuarios** agrega indicadores por rol y activos, búsqueda en
vivo por nombre/usuario/predio, filtros por rol o inactivos, tarjetas con estado y
acciones táctiles; conserva las reglas de la v3.31.

**Ruta al rodal más cercano por vías de comunicación:** con GPS fuera del rodal la app
consulta OSRM/OpenStreetMap (`router.project-osrm.org` y respaldo
`routing.openstreetmap.de`) para perfiles de conducción, dibuja la polilínea real en el
mapa, muestra distancia por carretera, tiempo estimado y rumbo, y la reutiliza desde
caché local (`rodal.rutas.v1`, hasta 24 rutas por 30 días). Si no hay conexión o falla el
servicio, avisa y usa una línea directa de respaldo; el botón **Recalcular ruta** vuelve a
intentarlo. Las coordenadas de origen y destino se envían al servicio público solo al
trazar la ruta. Las pruebas `ajustes-panel-test.mjs` y `ruta-caminos-test.mjs` validan
pestañas, panel, ruta simulada, caché, fallback y recálculo.

## 10-G. Descargar caminos para ruta sin conexión (v3.34)

Para que la ruta al rodal más cercano siga las vías de comunicación aunque no haya
internet en campo:

1. Con internet, abre **Ajustes → Datos → Caminos para ruta sin conexión**.
2. Pulsa **Descargar** en cada predio o **Descargar caminos de todos los predios**. La app
   consulta Overpass API (OpenStreetMap) para el área del predio (polígono y rodales con
   margen) y guarda el grafo de caminos en **IndexedDB** (`rodal-rutas-offline`) en este
   dispositivo. El estado muestra nodos, tramos y fecha; se puede **Actualizar** o
   **Borrar**.
3. Sin conexión, al activar el GPS fuera del rodal la app intenta OSRM si hay red y, si
   no, calcula la ruta por los caminos descargados con Dijkstra en el dispositivo. El
   mapa dibuja la polilínea real y el panel/Marqueo muestran distancia, tiempo y rumbo
   con la leyenda **Ruta por caminos sin conexión (OpenStreetMap descargado)**.
4. Si el predio no tiene caminos descargados y no hay red, la app avisa, muestra la
   línea directa de respaldo y recuerda descargar los caminos en Ajustes → Datos.
5. La descarga usa Overpass (`overpass-api.de` y respaldo `overpass.kumi.systems`) y
   requiere internet solo en ese momento; el ruteo posterior es local. `rutas-offline.js`
   se precachea en `controlforestal-v82`. Prueba: `rutas-offline-test.mjs`.

## 10-H. Panel de accesos solo app y nube solo administrador (v3.35)

1. **Panel de usuarios = accesos locales a la app.** En **Ajustes → General → Panel de
   control de usuarios** el administrador ve un panel exclusivo para cuentas locales:
   4 indicadores (Usuarios, Activos, Administradores, Predios), botón **Crear nuevo
   usuario** que abre el formulario desplegable, búsqueda, filtros (Todos, Admin,
   Técnicos, Campo, Inactivos), tarjetas con predios, estado y acciones, y la matriz de
   privilegios. No incluye Supabase ni equipo en la nube.
2. **Nube y Supabase solo para el administrador.** La pestaña **Nube** de Ajustes solo
   aparece al administrador y concentra Supabase (URL, clave, correo, contraseña,
   espacios, sincronización) y el equipo de Supabase. Los demás roles ven 4 pestañas
   (General, Marqueo, Datos, App); si intentan abrir usuarios reciben un aviso de acceso
   restringido. Las acciones de nube y la sincronización automática están bloqueadas
   para no administradores, y al iniciar sesión local como no administrador se limpia
   una sesión de nube heredada del dispositivo.
3. **Privilegios sin cambios:** Admin, Responsable Técnico y Auxiliar de campo; predios
   asignados; contraseñas PBKDF2-SHA256; bloqueo tras 5 fallos; cambio de contraseña
   propio; protección del último administrador y de la cuenta propia; bitácora.
4. **Validación:** `roles-panel-test.mjs`, `usuarios-admin-test.mjs` y
   `ajustes-panel-test.mjs`; suite completa de 32 pruebas Playwright en verde.

## 10-I. Control de usuarios en Supabase desde cualquier equipo (v3.36)

1. **Actualiza Supabase.** Ejecuta completo `supabase/schema.sql` en **SQL Editor** (crea
   `rodal_perfiles` y las RPC `rodal_perfil_actual`, `rodal_acceso_actual`,
   `rodal_usuario_email`, `rodal_hay_perfiles`) y despliega `admin-usuario`
   (`supabase functions deploy admin-usuario`).
2. **Inicia sesión con tu cuenta de Supabase.** En la pantalla de ingreso escribe tu
   **usuario o correo** y contraseña. La app autentica en Supabase Auth y obtiene rol,
   espacio y predios de `rodal_acceso_actual`. Si ya tenías una cuenta Auth confirmada,
   entra directo; su perfil se crea en el primer acceso. Si el proyecto aún no tiene
   perfiles, la cuenta base local `admin` / `marqueo1` sigue sirviendo como arranque.
3. **Administra las cuentas.** En **Ajustes → General → Panel de control de usuarios**:
   - **Crear nuevo usuario** (usuario, nombre, correo, rol, contraseña inicial y predios).
   - **Editar** usuario, nombre, rol, estado y predios.
   - **Contraseña** para restablecerla en Supabase Auth.
   - **Desactivar/Activar** y **Eliminar** (si la cuenta fue creada desde tu panel también
     se borra de Auth; si solo se invitó por correo, conserva Auth y pierde la membresía).
   - **Migrar a Supabase** para cada cuenta local pendiente (pide correo y contraseña
     inicial). La cuenta local queda enlazada y deja de aparecer como pendiente.
4. **Ingreso desde otros equipos.** Comparte el enlace de la app; cada persona escribe su
   usuario o correo y contraseña. No hace falta configurar nada en el dispositivo: toma
   `cloud-config.json`. En ese primer acceso se crea su espejo local.
5. **Uso sin conexión.** Después del primer acceso válido en un dispositivo, la persona
   puede entrar sin internet con el mismo usuario/correo y contraseña (hash PBKDF2 local).
   En línea, Supabase manda: una cuenta desactivada o retirada no entra y una contraseña
   incorrecta no cae al espejo local. Al recuperar internet se sincronizan los cambios.
6. **Cambio de contraseña propio.** En **Ajustes → Mi cuenta → Cambiar mi contraseña** se
   pide la contraseña actual y se actualiza en Supabase Auth (requiere conexión). En modo
   local sin Supabase se conserva el cambio PBKDF2 del dispositivo.
7. **Cierre de sesión.** En **Ajustes → Mi cuenta** o **Ajustes → App**; limpia el token y
   el espacio de Supabase del dispositivo y conserva el espejo local.
8. **Validación:** `usuarios-supabase-test.mjs`, `edge-admin-usuario-test.mjs`,
   `schema-acceso-test.mjs`, `login-test.mjs`, `roles-panel-test.mjs`,
   `usuarios-admin-test.mjs`, `ajustes-panel-test.mjs` y `cloud-sync-test.mjs` en verde.
   Detalle en [`MODULO-USUARIOS.md`](MODULO-USUARIOS.md).

## 10-AB. Asignar predios a un usuario desde el panel (v3.55)

1. **Abre el panel.** **Ajustes → General → Panel de control de usuarios** (solo administrador/root).
2. **Localiza al usuario y pulsa Predios.** En cada fila de usuario no administrador aparece el botón **Predios**; se abre la hoja con las casillas de los predios. Marca los que podrá ver y sincronizar y pulsa **Guardar predios**. En la nube se guarda directo con `rodal_miembro_actualizar` (`p_predios`, `p_todos=false`); en modo local se actualiza el espejo local.
3. **Si el usuario es Administrador o root** ve todos los predios por diseño y no muestra el botón **Predios**; la hoja de edición muestra las casillas deshabilitadas y el aviso correspondiente. Para asignarle predios concretos cambia primero su rol a **Responsable Técnico** o **Auxiliar**.
4. **Cuentas locales pendientes.** Si la persona aparece en **Cuentas locales pendientes** solo tiene Migrar/Eliminar; primero **Migrar a Supabase** y después asigna predios.
5. **También se puede asignar** desde **Editar usuario**, desde **Ajustes → Nube → Equipo → Predios** y desde **Predio → Acceso de usuarios → Asignar usuarios**. Los predios creados por el propio usuario aparecen como **Creador** y ya tienen acceso permanente.
6. **Validación:** `panel-predios-hector-v355-test.mjs` (nueva), `control-usuarios-local-test.mjs`, `control-usuarios-cloud-test.mjs`, `roles-panel-test.mjs`, `ajustes-panel-test.mjs`, `net-test.mjs` y `sibifor-test.mjs` en verde. `app.js?v=3.55`; caché `controlforestal-v103`; sin cambios SQL.

## 10-AA. Cargar criterios de conservación y protección y aviso en marqueo (v3.54)

1. **Validar primero los rodales.** En la ficha del predio pulsa **Validar rodales** (requiere la poligonal del oficio vinculada). Al calcularse la validación, la hoja muestra la sección **Criterios de conservación y protección**.
2. **Cargar los dos KML por separado.** En **Cargar KML/KMZ de AVC** sube el archivo de **Atributos de Alto Valor de Conservación**; en **Cargar KML/KMZ de franjas de protección** sube el de **franjas**. Se aceptan `.kml` y `.kmz` con polígonos, líneas o puntos (`Placemark`); la app indica cuántos elementos leyó. Cada uno se puede reemplazar o **Quitar** sin afectar al otro.
3. **Revisar en la ficha del predio.** La tarjeta **Criterios de conservación y protección** muestra el estado de validación de rodales, el archivo cargado, el número de elementos y la fecha. Los criterios se guardan en `p.criterios` y viajan en el respaldo local y en el snapshot de la nube (sin cambios SQL).
4. **Abrir el marqueo.** Al entrar al rodal (**Predio → Rodal → Marqueo**) o en la vista **Marqueo**, si un criterio está **dentro del rodal o a ≤ 50 m** (buffer) aparece el recuadro **Aplicar criterios de Conservación y Protección** con los criterios detectados, su tipo y la distancia. Si el rodal está lejos de todos los criterios no aparece aviso. El aviso es informativo y no bloquea la captura.
5. **Permisos.** Solo administrador, responsable técnico, root o el creador del predio cargan o quitan criterios; los demás roles ven el estado y el aviso.
6. **Validación:** `criterios-conservacion-v354-test.mjs` (nueva), `landuse-predio-v353-test.mjs`, `geoportal-capas-test.mjs`, `control-usuarios-local-test.mjs`, `control-usuarios-cloud-test.mjs`, `roles-panel-test.mjs`, `predio-multipoligono-test.mjs`, `marqueo-captura-campo-test.mjs`, `cloud-sync-test.mjs`, `no-programado-test.mjs`, `permiso-modificacion-test.mjs`, `ajustes-panel-test.mjs`, `net-test.mjs` y `sibifor-test.mjs` en verde. `app.js?v=3.54`, `styles.css?v=3.54`; caché `controlforestal-v102`.

## 10-Z. Incorporar una capa de uso del suelo y vegetación de Ellipsis Drive (v3.53)

1. **Preparar la capa.** En Ellipsis Drive la capa debe ser **vectorial de polígonos** (shapefile/GeoJSON con atributos como `USV`, `DESCRIP`, `uso_suelo`, `vegetacion`, etc.). Copia el **Layer ID (pathId)**, el **Timestamp ID** (opcional) y un **token** de solo lectura si es privada. Si es raster, expórtala/convertirla a polígonos o publícala como WMS (el catálogo WMS de INEGI/SEMARNAT ya incluye uso del suelo y vegetación).
2. **Configurar la capa en la app (admin/root).** **Mapa → Geoportal → +**. Nombre; Proveedor **Ellipsis Drive · vectorial (polígonos)**; pega `pathId`, timestamp/token/URL GeoJSON; deja activada **Usar esta capa para el resumen de uso del suelo y vegetación por predio**; opcionalmente escribe el **Atributo de uso/vegetación** (`USV`, `DESCRIP`, o `USV; DESCRIP`). Guarda. La configuración viaja en `rodal_geo_capas.origen.analisis` (no requiere cambiar el esquema SQL).
3. **Abrir el predio.** El predio debe tener polígono (límite del oficio, archivo o manual, incluso MultiPolygon). En la ficha aparece **Uso del suelo y vegetación**: la app descarga la capa si no está en caché, la **recorta con el polígono del predio**, y muestra superficie del predio, cubierto (ha y %), sin cobertura y la tabla por categoría con ha y %. Revisa el atributo detectado/usado en la cabecera de la tarjeta.
4. **Descargar y ver en mapa.** **Descargar recorte GeoJSON** guarda los polígonos recortados con `capa`, `uso_vegetacion` y `superficie_ha`; **Resumen CSV** guarda la tabla de superficies y porcentajes. **Ver límite en mapa** dibuja el recorte coloreado por categoría sobre el mapa del predio.
5. **Offline.** La primera descarga requiere conexión; después la capa queda en `rodal.geoportal.v1` y el resumen funciona sin conexión. Se refresca cada ~30 s con conexión.
6. **Validación:** `landuse-predio-v353-test.mjs` (nueva), `geoportal-capas-test.mjs`, `geoportal-predios-persist-test.mjs` y regresiones de usuarios, importación, polígonos múltiples, Ajustes, red y SiBiFor. `app.js?v=3.53`, `styles.css?v=3.53`, `geoportal.js?v=3.53`; caché `controlforestal-v101`; `vendor/polygon-clipping.min.js` (MIT).

## 10-Y. Control de usuarios y predios rediseñado (v3.52)

1. **Actualizar Supabase.** Ejecuta `supabase/schema.sql` v3.52 y redespliega la Edge Function (`supabase functions deploy admin-usuario`). El esquema ignora `predios_todos` fuera de admin/root, permite que `campo` cree predios en `rodal_sync`, los autoasigna en `rodal_miembro_predios` y expone `prediosCreados`; `admin-usuario` fuerza `prediosTodos=false` para no administradores. La app local sigue funcionando sin nube.
2. **Admin:** inicia sesión como administrador/root. Ve todos los predios, puede crear/cargar predios y asignarlos desde **Usuarios → Editar / Predios** o desde **Predio → Acceso de usuarios → Asignar usuarios**. En la hoja de asignación marca los usuarios concretos; el creador aparece bloqueado como **Creador**.
3. **Usuario nuevo:** al crearlo (local o Supabase) no hay casilla **Todos los predios** y los predios aparecen desmarcados; inicia con `predios=[]`. Al entrar no ve los predios de la nube. Puede crear sus propios predios desde **Predios → Agregar predio** (manual o importando oficio) o importando rodales con geometría; el predio se marca como creado por él, se agrega a su lista y se sube automáticamente a la nube al sincronizar.
4. **Campo:** en sus predios creados puede editar datos, autorización y rodales; en predios asignados por el admin solo actualiza rodales, marcas, fauna y GPS. No puede eliminar predios ajenos. Admin y Responsable Técnico conservan la edición de los predios de su ámbito.
5. **Validación:** `control-usuarios-local-test.mjs`, `control-usuarios-cloud-test.mjs` y `schema-control-v352-test.mjs` (nuevas); `schema-test.mjs`, `schema-usuarios-test.mjs`, `roles-panel-test.mjs`, `edge-admin-usuario-test.mjs`, `root-superadmin-test.mjs`, `usuarios-admin-test.mjs`, `cloud-sync-test.mjs` y `sync-permisos-admin-test.mjs` en verde. `app.js?v=3.52`, `styles.css?v=3.52`, `geoportal.js?v=3.52`, `guia-ambiental-arte.js?v=3.52`, `biodiversidad-esquemas.js?v=3.52`; caché `controlforestal-v100`.

## 10-X. Importar un predio con varios polígonos separados (v3.51)

1. **Actualizar Supabase.** Ejecuta `supabase/schema.sql` v3.51: agrega `poligonos` a `rodal_autorizaciones`, `poligono` a `rodal_autorizacion_vertices`, actualiza `rodal_sync`, la vista y `authSQL`. La app funciona en local sin hacerlo.
2. **Cargar el oficio.** En **Predios → Agregar predio → Desde oficio SEMARNAT** usa **PDF**, **Texto** o **QR**. Si el bloque de vértices UTM trae varios polígonos separados, la app los detecta por encabezado (`Polígono 1`, `Polígono 2`, `Polígono A`, `Vértices del Polígono 2`), por reinicio de la numeración a 1 o por vértice de cierre repetido seguido de más vértices. Revisa la sección **Límite del predio**: debe decir `Polígonos del oficio SEMARNAT · N polígonos · M vértices` y mostrar la lista con nombre, vértices y superficie de cada uno.
3. **Guardar.** El predio se guarda con un límite `MultiPolygon` (un anillo por polígono) ligado al mismo predio; la autorización conserva `poligonos` con nombre, vértices y superficie, y los vértices con `poligono` y `nLocal`.
4. **Revisar.** La ficha del predio y la vista **Autorización** muestran `Polígonos autorizados` con el desglose; **Ver en el mapa** dibuja cada polígono con color propio y etiqueta `Polígono 2 · Vértice 3`; **Descargar KML** genera un `Placemark` por polígono; **SQL** incluye `poligonos` y `poligono`.
5. **Validación:** `predio-multipoligono-test.mjs` (nueva), `permiso-modificacion-test.mjs` y `oficio-regresion-test.mjs` en verde; `schema-test.mjs` y el SQL de dos polígonos validados en PGlite. `app.js?v=3.51`, `styles.css?v=3.51`, `geoportal.js?v=3.51`, `guia-ambiental-arte.js?v=3.51`, `biodiversidad-esquemas.js?v=3.51`; caché `controlforestal-v99`.

## 10-W. Importar permiso de modificación al programa de manejo (v3.50)

1. **Actualizar Supabase.** Ejecuta `supabase/schema.sql` v3.50: agrega a `rodal_autorizaciones` las columnas de modificación (tipo, autorización original, fechas, causas/motivo, método o sistema, protección, acordonamientos, reforestación y condicionantes) y actualiza `rodal_sync` y la vista. La app funciona en local aunque no se ejecute.
2. **Cargar el permiso.** En **Predios → Agregar predio → Desde oficio SEMARNAT → PDF** selecciona el permiso de modificación (o pega su texto / usa el QR si trae enlace al PDF). La app limpia encabezados/pies repetidos del PDF, lee la portada nueva, la tabla de anualidades sin guiones y los vértices UTM de varias páginas.
3. **Revisar la ficha.** Verifica predio **COMUNIDAD BARAJAS**, municipio Tepehuanes, estado Durango, oficio OR-130/GA/1693/2024, bitácora, fecha 2024-11-13, vigencia 2037-12-31, turno 75, ciclo 15, método o sistema, autorización original OR-130/GA/FS1/0004/2024, fechas de solicitud/dictamen, tipo de aprovechamiento/modificación, superficie total 34,044.7939 ha, a intervenir 12,107.48 ha, volumen 353,879.98 m³, 191 vértices, 65 filas de anualidades (anualidad 2…15; clave = año de inicio), 9 especies, protección 1,588.78 ha, acordonamientos 2,970 ha, reforestación 295.08 ha / 1,200 plantas/ha y condicionantes. Los campos que el permiso no contiene (superficie forestal, a aprovechar, normas) quedan vacíos.
4. **Guardar.** Al guardar se crea el predio con su límite del oficio y su autorización vinculada; la vista **Autorización** muestra **Datos del permiso de modificación**, **Protección, tratamientos y reforestación** y **Condicionantes**.
5. **Validación:** `permiso-modificacion-test.mjs` (nueva) y `oficio-regresion-test.mjs` (formato anterior) en verde; `schema-test.mjs` en PGlite valida el esquema v3.50; regresiones de Guía, esquemas, biodiversidad, GPS, mapas, SiBiFor, Ajustes, red y sincronización. `app.js?v=3.50`, `styles.css?v=3.50`, `geoportal.js?v=3.50`, `guia-ambiental-arte.js?v=3.50`, `biodiversidad-esquemas.js?v=3.50`; caché `controlforestal-v98`.

## 10-U. Esquemas visuales de Guía y Biodiversidad (v3.49)

1. **Actualizar la app.** Recarga con `3.49`: `guia-ambiental-arte.js?v=3.49`, `biodiversidad-esquemas.js?v=3.49`, `app.js?v=3.49`, `styles.css?v=3.49`; caché `controlforestal-v97`. Sin cambios SQL.
2. **Guía ambiental ilustrada.** Abre **Guía → Restauración ambiental**: verás 5 esquemas (ruta, diagnóstico de erosión, obras en laderas, cárcavas y presas). En **Agua**, 3 esquemas (cuenca/manantial, señales de alerta y caja de captación). En **Pastoreo forestal**, 3 esquemas (regeneración, carga animal y rotación). Toca **Ampliar** en cualquier figura para abrirla a 1050 px con desplazamiento horizontal.
3. **Biodiversidad ilustrada.** En **Biodiversidad** revisa el esquema de **Registros** (avistamiento/indicio/rodal); en **Guía**, el identificador de 5 pasos y la anatomía de ficha; en **Territorio**, zonas UTM 12N/13N y pisos altitudinales; en **NOM-059**, las categorías E/P/A/Pr y el método MER. Las 26 fichas de especies conservan su ilustración.
4. **Offline y pruebas.** Los nuevos SVG se precachean en `sw.js` y no requieren conexión. Validación: `esquemas-guia-biodiversidad-test.mjs` (nueva) y regresiones de Guía ambiental, biodiversidad, guía de especies, manejo, SiBiFor, Ajustes, red y mapas en verde. `app.js?v=3.49`, `styles.css?v=3.49`, `guia-ambiental-arte.js?v=3.49`, `biodiversidad-esquemas.js?v=3.49`, `geoportal.js?v=3.49`; caché `controlforestal-v97`; sin cambios SQL.

## 10-T. Geoportal v3.48 y Guía ambiental

1. **Actualizar la app.** Recarga con la versión `3.48` (`guia-ambiental.js?v=3.48`, `geoportal.js?v=3.48`, `app.js?v=3.48`, `styles.css?v=3.48`; caché `controlforestal-v96`). No hay cambios SQL respecto a v3.46/v3.47.
2. **Geoportal · predios importados.** Importa un predio con KML/SHP/GeoJSON o usa **Mapa → Geoportal → Importar predios**. La capa **Predios importados** debe quedar activa y encuadrada; si hay sesión admin en Supabase, se publica en la capa sistema remota (si ya existía con otro id, migra los polígonos sin duplicar la capa). Refresca y recarga: los polígonos siguen visibles. Si la capa desaparecía o se duplicaba, aplica la corrección v3.48.
3. **Geoportal · capas WMS.** En **Catálogo WMS** agrega una o más capas de INEGI, SEMARNAT o CONAFOR: se instalan **visibles y activas por defecto** y solicitan teselas en EPSG:4326. El interruptor del panel las oculta/muestra; las WMS se dibujan debajo de los polígonos y siguen sin ser descargables. Solo admin/root las configura.
4. **Guía → Restauración ambiental.** Revisa el marco legal (LGPEJA 2026, LGDFS) y las 26 fichas de obras (laderas y cárcavas) con medidas, separación de presas `E = H / P`, delantal y mantenimiento. Marca el checklist y registra acciones con estado, fecha, predio, rodal, cantidad, responsable y observaciones; cambia estado, elimina (autor o admin/responsable) y exporta CSV.
5. **Guía → Agua.** Consulta las NOM vigentes, la lectura de un manantial y la tabla de señales. Usa el checklist de 8 puntos y registra acciones de protección, monitoreo o análisis. Recuerda que la lectura visual no sustituye un análisis de laboratorio (NOM-127-SSA1-2021).
6. **Guía → Pastoreo forestal.** Revisa UGM/carga animal, indicadores de forraje, regeneración, suelo y agua, y buenas prácticas en bosques templados. La guía advierte que la NOM-020-SEMARNAT-2001 está cancelada; aplica NOM-152-SEMARNAT-2023 y el programa de manejo.
7. **Persistencia y roles.** Acciones y checklist se guardan en `localStorage['rodal.guia.ambiental.v1']` y sobreviven a la recarga sin conexión. Todos los roles pueden consultar, marcar checklist y registrar acciones; el Auxiliar de campo solo edita/elimina sus propias acciones.
8. **Validación:** `guia-ambiental-test.mjs` (nueva), `geoportal-capas-test.mjs` actualizado y `geoportal-predios-persist-test.mjs` (nueva); regresiones de Guía, manejo, SiBiFor, biodiversidad, GPS, mapas, geoportal, marqueo, resumen, roles, Ajustes, red y sincronización en verde. `app.js?v=3.48`, `styles.css?v=3.48`, `geoportal.js?v=3.48`, `guia-ambiental.js?v=3.48`; caché `controlforestal-v96`; sin cambios SQL.

## 10-S. GPS de campo: Go To y brújula (v3.47)

1. **Abrir GPS de campo.** En **Mapa → GPS de campo**, activa el GPS para obtener la posición actual.
2. **Escribir el destino.** En la tarjeta **Ir a coordenada (Go To)** ingresa una coordenada en uno de los formatos:
   - decimal: `29.2380, -108.1830` (o `N 29.238 W 108.183`);
   - grados/minutos/segundos: `29°14'16.8"N 108°10'58.8"W`;
   - UTM con zona y región/hemisferio: `13N 487123 3234567` (o `12R 774748 3238776` / `Zona 13N E 487123 N 3234567`).
   Pulsa **Ir**; el destino se muestra en decimal, DMS y UTM, y se conserva al recargar.
3. **Seguir la dirección.** La tarjeta muestra rumbo, distancia y guía (**Avanza de frente**, **Gira a la derecha/izquierda**, **Da vuelta atrás** o **Llegaste al destino**). En el mapa GPS aparecen un marcador de destino y una línea punteada desde la posición actual; **Ver mapa** reencuadra ambos puntos y **Quitar** limpia el destino.
4. **Activar la brújula.** Pulsa **Activar brújula** (en iOS solicita permiso de orientación) y gira el dispositivo; la rosa y la aguja indican el rumbo relativo al destino. Sin brújula, la rosa queda con el norte fijo y la guía usa el rumbo cardinal.
5. **Validación:** `gps-go-brujula-test.mjs` (nueva) y regresiones de GPS, mapas, geoportal, marqueo, resumen, roles y sincronización en verde. `app.js?v=3.47`, `styles.css?v=3.47`, `geoportal.js?v=3.47`; caché `controlforestal-v96`; sin cambios SQL.

## 10-R. Importar predios cargados y catálogo WMS (v3.46)

1. **Actualizar Supabase.** Ejecuta `supabase/schema.sql` v3.46 para habilitar el proveedor `wms` en `rodal_geo_capas` y su RPC de guardado.
2. **Importar predios ya cargados.** En **Mapa → Geoportal**, como administrador, pulsa **Importar predios**: los predios y rodales existentes en la app se agregan/actualizan en la capa **Predios importados** y se publican en Supabase/PostGIS si hay sesión iniciada.
3. **Agregar capas WMS.** En el panel de capas pulsa **Catálogo WMS**, selecciona las capas de **INEGI**, **SEMARNAT** o **CONAFOR/IDEFor** y pulsa **Agregar seleccionadas**. También puedes crear una capa WMS manual con **Nueva capa → WMS** (URL, capas, versión, fuente, estilos y atribución).
4. **Usar en campo.** Las capas WMS se muestran en línea en el mapa (EPSG:4326), se pueden ocultar/mostrar y no se descargan como GeoJSON. Los demás roles solo consultan. Si el servidor WMS no responde, el panel indica **sin respuesta WMS** y las capas vectoriales siguen funcionando.
5. **CONAFOR:** el GeoServer de IDEFor devolvió HTTP 503 durante la verificación; las capas se incluyen con aviso en el catálogo. Revisa su disponibilidad antes de usarlas en campo; las capas forestales de SEMARNAT están verificadas.
6. **Validación:** `geoportal-capas-test.mjs` actualizado y `schema-geoportal-test.mjs`; regresiones en verde. `geoportal.js?v=3.46`, `app.js?v=3.46`, `styles.css?v=3.46`; caché `controlforestal-v94`.

## 10-Q. Geoportal de capas y zoom a rodales (v3.45)

1. **Actualizar Supabase.** Ejecuta completo `supabase/schema.sql` v3.45 (tablas `rodal_geo_capas` y `rodal_geo_poligonos`, RLS, RPC del geoportal y publicación Realtime). Para editar con QGIS ejecuta también `supabase/geoportal-postgis.sql` (extensión PostGIS, columna `geom`, índice GIST y trigger `geom ↔ geom_geojson`).
2. **Abrir el geoportal.** En **Mapa → Geoportal** consulta las capas de polígonos. El panel **Capas** permite mostrar/ocultar capas, descargar GeoJSON (si están permitidas) y, para administrador/root, crear o configurar capas. Todos los roles consultan; solo admin/root configuran.
3. **Importar KML/SHP/GeoJSON.** Al importar rodales se crea/actualiza la capa general **Predios importados** con sus polígonos y, si el administrador tiene sesión en Supabase, se publica en PostGIS para QGIS. Después agrega las demás capas desde **Nueva capa**.
4. **Capas PostGIS/QGIS.** El administrador crea una capa con proveedor **PostGIS / Supabase**; en QGIS conecta la base Postgres de Supabase, edita `public.rodal_geo_poligonos` (EPSG:4326) con el `capa_id` correspondiente y la app refleja los cambios cada 4 segundos (o con **Actualizar capas**).
5. **Capas Ellipsis Drive.** Crea un token restringido en Ellipsis Drive (https://docs.ellipsis-drive.com/) y registra la capa con **Layer ID (`pathId`)**, **Timestamp ID** opcional y **Token**; la app consulta la API v3, guarda los polígonos en caché y los refresca cada 30 s o al actualizar. Solo se muestran polígonos en esta versión.
6. **Zoom a rodales.** En **Marqueo → Rodales autorizados**, cada rodal tiene **Zoom** (abre el mapa enfocado en el rodal y su popup) y **Ruta** (conserva la ruta de marqueo). La tarjeta del rodal destino agrega **Zoom al rodal**. En el **panel de filtros del mapa**, el filtro por anualidad/rodal reencuadra el mapa y el botón **Zoom** vuelve a encuadrar los rodales filtrados.
7. **Validación:** `geoportal-capas-test.mjs`, `marqueo-zoom-filtros-test.mjs` y `schema-geoportal-test.mjs` (nuevas) y regresiones de mapas, GPS, marqueo, importación, roles, resumen y sincronización. `geoportal.js?v=3.45`, `app.js?v=3.45`, `styles.css?v=3.45`; caché `controlforestal-v93`.

## 10-P. Zoom, consulta del rodal e información en el mapa de marqueo (v3.44)

1. **Popup del rodal en el mapa general.** Al tocar un rodal se muestran **Zoom al rodal** y **Consultar** (en un rodal no programado, **Zoom al rodal** y **Ver rodal**). **Zoom al rodal** encuadra el polígono, lo resalta y vuelve a abrir su información. **Abrir marqueo** sigue deshabilitado sin GPS o fuera del rodal.
2. **Consulta sin captura.** **Consultar** abre la ficha del rodal en **Modo consulta · sin captura** con el mapa y la información disponibles; quedan bloqueados el modo de captura, especie/grupo, Ø, alturas, revertir, nuevo/activar/cerrar/eliminar marqueo, selector de marqueo activo y edición de resumen o matriz. **Activar captura** solo se habilita con GPS activo y dentro del rodal.
3. **Mapa de captura de marqueo.** Al señalar el polígono aparece una etiqueta con rodal, superficie y volumen autorizado; al tocarlo se abre una ficha con avance, superficie, anualidad, tratamiento, existencias y árboles, con botones **Zoom al rodal**, **Consultar** y **Mapa**. El botón de zoom del encabezado del mapa enfoca el polígono.
4. **Regla de marqueo.** El zoom y la consulta nunca activan la captura: abrir o iniciar marqueo requiere GPS activo y ubicación dentro del rodal.
5. **Validación:** `zoom-rodal-consulta-test.mjs` (nueva) y regresiones de popup/GPS, no programado, mapas, captura de marqueo y resumen. `app.js?v=3.44`, `styles.css?v=3.44`; caché `controlforestal-v92`; sin cambios SQL.

## 10-O. Captura de marqueo: resumen dividido y matriz automática (v3.43)

1. **Resumen de libreta dividido.** En **Rodal → Marqueo → Resumen de libreta**, la **matriz de captura editable** queda a la izquierda y el **mapa del rodal** a la derecha, cada uno en media pantalla; el avance, cálculo de volumen, sanidad y manejo quedan debajo a todo el ancho.
2. **Matriz automática en árbol por árbol.** Debajo del split aparece **Matriz automática de captura** con las filas Ø y columnas altura que tienen marcas, totales por fila/columna, total de árboles/volumen y desglose por grupo. Se actualiza con cada árbol marcado.
3. **Guardar / editar desde la matriz.** Al final de la matriz automática está el botón **Guardar / editar desde la matriz**: abre la matriz editable precargada con el resumen de lo marcado; al guardar se actualiza el resumen de libreta y se conservan las marcas individuales.
4. **Desplazamiento hacia abajo.** En ambos modos (árbol por árbol y resumen de libreta) la vista de captura se desplaza hacia abajo para ver **Cálculo de volumen**, Sanidad y Manejo del rodal a todo el ancho.
5. **Validación:** `marqueo-matriz-auto-test.mjs` (nueva) y regresiones de marqueo/resumen/mapas. `app.js?v=3.43`, `styles.css?v=3.43`; caché `controlforestal-v91`; sin cambios SQL.

## 10-Ñ. Cuenta root · nivel superior y gobierno global (v3.42)

1. **Cuenta root local en cada dispositivo.** Al abrir la app se crean las cuentas base `root` y `admin`. Ingresa con usuario `root` y contraseña inicial `marqueo1` (la pantalla de ingreso no muestra pistas); cámbiala desde **Mi cuenta**. Root tiene todos los permisos del administrador, puede crear/editar/eliminar cuentas locales incluidas las de administrador y es la única que puede modificar, desactivar, eliminar o cambiar la contraseña de otra cuenta root. Las cuentas base root y admin no se pueden eliminar, desactivar ni cambiar de rol.
2. **Actualizar Supabase.** En **Supabase → SQL Editor** ejecuta completo `supabase/schema.sql` v3.42 (agrega `rodal_perfiles.es_root` y `activo`, permite rol `root` en `rodal_miembros` y ajusta las funciones de acceso/RLS/sync). Después **redespliega la Edge Function `admin-usuario`** con el código actualizado (`supabase functions deploy admin-usuario` o pegando `supabase/functions/admin-usuario/index.ts` en el editor).
3. **Crear la primera cuenta Root en Supabase.** Como administrador, en **Panel de control de usuarios → Crear nuevo usuario** elige el rol **Root** (correo, usuario y contraseña). Solo se permite si aún no existe una cuenta root; a partir de ahí solo root puede crear o modificar cuentas root.
4. **Iniciar sesión como root en cualquier dispositivo.** En la pantalla de ingreso usa el usuario o correo de tu cuenta Root de Supabase y su contraseña. En **Ajustes → Panel de control de usuarios** verás **Gobierno global de cuentas**: lista todas las cuentas de todos los espacios, con acciones **Contraseña**, **Activar/Desactivar** y **Eliminar**. Desactivar conserva los datos; eliminar se bloquea si la cuenta es propietaria de un espacio con datos.
5. **Validación:** `root-superadmin-test.mjs`, `schema-root-test.mjs`, `edge-admin-usuario-test.mjs` ampliada y regresiones de usuarios/login/roles/ajustes/nube en verde. `app.js?v=3.42`, `styles.css?v=3.42`; caché `controlforestal-v90`.

## 10-N. Captura en campo del marqueo con vista dividida (v3.41)

1. **Modo arriba.** En **Rodal → Marqueo** el selector **Modo de captura** (Árbol por árbol / Resumen de libreta) queda en la parte superior de la vista de captura.
2. **Teclado a la izquierda.** El panel izquierdo contiene especie/grupo, **Categoría diamétrica**, **Categoría de altura**, botones de revertir/informe y, al final, las tarjetas de cálculo de volumen, sanidad y manejo; se desplaza dentro de su columna sin mover el mapa.
3. **Barra de avance vertical al centro.** Muestra porcentaje, barra vertical proporcional, volumen marcado/autorizado y número de árboles; al capturar un árbol sube automáticamente.
4. **Mapa del rodal a la derecha.** El mapa ocupa toda la altura disponible de la columna derecha, con capas Satélite/Calles/Terreno, GPS en vivo, marcas y overlay compacto.
5. **Validación:** `marqueo-captura-campo-test.mjs` (760×900 y 390×844) y regresiones de marqueo/resumen/mapas. `app.js?v=3.41`, `styles.css?v=3.41`; caché `controlforestal-v89`; sin cambios SQL.

## 10-M. Puntero preciso y zoom automático en el mapa GPS (v3.40)

1. **Puntero de precisión.** En **Mapa → GPS de campo**, el mapa usa cursor de puntero fino (`crosshair`) en lugar de la mano/pan, tanto al apuntar como al arrastrar; sirve para colocar vértices y puntos con mayor precisión.
2. **Zoom automático al activar el GPS.** Pulsa el icono de ubicación en la tarjeta del mapa (o **Activar GPS** en el panel). Cuando llega la posición, el mapa superior se centra en ella y aplica zoom 17 automáticamente. Si ya había GPS activo al entrar a la pestaña, también encuadra la posición.
3. **Zoom manual respetado.** Después del encuadre automático puedes acercar, alejar o mover el mapa; las siguientes lecturas del GPS solo actualizan el marcador y el círculo de precisión sin cambiar tu zoom.
4. **Validación:** `gps-mapa-puntero-zoom-test.mjs` (nueva) y regresiones de GPS/mapas/sincronización. `app.js?v=3.40`, `styles.css?v=3.40`; caché `controlforestal-v88`; sin cambios SQL.

## 10-L. Controles de sincronización y último editor (v3.39)

1. **Ejecuta el esquema actualizado.** En Supabase → SQL Editor ejecuta completo `supabase/schema.sql` v3.39. Agrega auditoría a `rodal_predios`/`rodal_snapshots` y actualiza `rodal_sync`, `rodal_estado` y `rodal_estado_meta`.
2. **Sincronización solo con predios.** El admin siempre sincroniza. Un Responsable Técnico o Auxiliar solo sincroniza si tiene predios asignados o si él mismo creó/dio de alta el predio; si no tiene ninguno, el servidor rechaza con `SIN_PERMISO` sin crear una revisión nueva y la app muestra el motivo.
3. **Predios creados por el usuario.** Un Responsable Técnico que crea un predio en la app puede sincronizarlo; queda registrado como creador (`creadoPor`), se le asigna el predio y conserva acceso a él. El Auxiliar de campo solo sincroniza sus predios asignados.
4. **Datos del último editor para el admin.** En **Ajustes → Nube**, la tarjeta **Última actualización en la nube** muestra nombre, usuario, correo, rol, fecha y hora, dispositivo y predios modificados por quien realizó la última actualización o sincronización. Antes de **Subir mis datos y reemplazar la nube** se muestra un aviso con ese usuario para evitar borrar su trabajo.
5. **Ficha del predio.** La cabecera muestra **Alta del predio** y **Última actualización** con correo y fecha; útil para que el admin identifique quién trabajó cada predio.
6. **Validación:** `sync-permisos-admin-test.mjs` (nueva), `schema-usuarios-test.mjs` (rechazo sin predios, alta de predio por técnico, creador conserva acceso y metadatos del editor) y regresiones de sincronización, usuarios, roles, ajustes, GPS y mapas. `app.js?v=3.39`, `styles.css?v=3.39`; caché `controlforestal-v87`.

## 10-K. Mapas integrados en GPS y captura de marqueo (v3.38)

1. **GPS de campo con mapa.** En **Mapa → GPS de campo**, el mapa queda fijo arriba con
   capas **Satélite**, **Calles** y **Terreno** (curvas de nivel). Usa los iconos para
   activar/detener GPS, centrar o ajustar; el panel inferior se desplaza sin tapar el mapa.
2. **Dibujo manual en el mapa.** Elige **Polígono**, **Línea** o **Punto** en la barra
   *Dibujo manual en el mapa* y toca el mapa para agregar vértices/puntos. Revisa en la
   barra de estado puntos, distancia, superficie y perímetro; usa **Deshacer**,
   **Finalizar** y **Cancelar**. Al finalizar se abre el formulario GPS y se guarda como
   un registro normal.
3. **Grabación GPS en el mapa.** Al iniciar **Grabar track** o **Medir superficie** con
   GPS activo, el recorrido se dibuja en vivo sobre el mapa junto con la posición y su
   precisión.
4. **Captura de marqueo con mapa del rodal.** En **Rodal → Marqueo** (rodal programado),
   el mapa del rodal queda fijo arriba con el polígono resaltado, capas base, GPS en vivo
   (aviso *Dentro del rodal* / *GPS fuera del rodal*), marcas georreferenciadas y botones
   para centrar, ajustar o abrir el mapa completo. El panel de captura compacto se
   desplaza debajo manteniendo siempre la referencia del mapa.
5. **Validación:** `mapas-gps-marqueo-test.mjs` (nueva); regresiones `gps-campo-test.mjs`,
   `nuevas-funciones-test.mjs`, `no-programado-test.mjs`, `ajustes-panel-test.mjs`,
   `roles-panel-test.mjs`, `usuarios-supabase-test.mjs`, `cloud-sync-test.mjs` y
   `net-test.mjs`. Sin cambios de esquema SQL.

## 10-J. GPS de campo en el menú Mapa (v3.37)

1. **Abrir GPS de campo.** En la barra principal entra a **Mapa** y toca la pestaña
   **GPS de campo** (junto a **Mapa**). Pulsa **Activar GPS** y acepta el permiso de
   ubicación del dispositivo (requiere HTTPS o localhost).
2. **Leer coordenadas.** El panel muestra latitud/longitud decimales, grados-minutos-
   segundos (DMS), **UTM** (zona, banda, hemisferio, Este y Norte), precisión, altitud,
   velocidad y rumbo. **Copiar** copia Geo + UTM; **Ver mapa** centra el visor en tu
   posición.
3. **Grabar track.** Pulsa **Grabar track** y camina: se agregan puntos cada 5 m
   (puedes **Pausar/Reanudar**, **Marcar punto**, **Deshacer** o **Descartar**). Al
   **Finalizar y guardar** se abre el formulario de campo.
4. **Medir superficie.** Pulsa **Medir superficie**; camina el contorno y/o usa
   **Agregar vértice** en cada esquina. El panel muestra en vivo puntos, distancia,
   tiempo, **superficie (ha/m²)** y **perímetro (m)**. Al finalizar, revisa el resumen y
   guarda el formulario.
5. **Guardar punto GPS o formulario.** **Guardar punto GPS** toma la ubicación actual;
   **Nuevo formulario** crea una ficha sin geometría. Completa nombre, actividad,
   predio/rodal, responsable, notas y —si aplica— especie, DAP, altura, estado/salud,
   cobertura y observaciones técnicas.
6. **Ficha e informes.** En cada registro guardado: **Ver en mapa** dibuja y encuadra el
   track/polígono/punto; **Ficha** abre el formulario GPS con **Descargar HTML**,
   **Imprimir/PDF** y **Exportar GPX**; **Editar** y **Eliminar** actualizan el registro.
   Los botones **GPX**, **GeoJSON** y **CSV** exportan todos los registros.
7. **Supabase.** Ejecuta de nuevo `supabase/schema.sql` completo en **SQL Editor**: crea
   `rodal_gps_registros`, la función `rodal_puede_gps`, la política RLS y actualiza
   `rodal_sync` y `rodal_filtrar_estado`. Los registros se sincronizan con el estado del
   espacio y se filtran por predio para los miembros.
8. **Validación:** `gps-campo-test.mjs` (Playwright) y `schema-gps-test.mjs` (PGlite);
   regresiones `cloud-sync-test.mjs`, `login-test.mjs`, `roles-panel-test.mjs`,
   `ajustes-panel-test.mjs` y `net-test.mjs`. Detalle en
   [`MODULO-GPS-CAMPO.md`](MODULO-GPS-CAMPO.md).

---

## 11. Generar informes

### Por rodal

**Rodal → Resumen → Informe SEMARNAT / MRV**.

### Por marqueo parcial

**Rodal → Marqueos → Gestionar → Ver informe**.

### Por anualidad

**Predio → Reporte de anualidad 2026**.

### Tabla resumen y reporte comparativo por anualidad

Una vez importados los rodales, en **Predio → Resumen por anualidad** (o en la hoja de
resumen del mapa y en **Ver resumen** del aviso de importación) se muestra la tabla
comparativa del oficio contra los rodales importados en cada clave: oficio (m³ y ha),
rodales y su superficie, volumen asignado, diferencia, marcado y estado. Al tocar una
anualidad se despliega el resumen de cada rodal de esa clave (superficie, autorizado,
existencias, marcado, árboles, % de cupo y estado) y el botón **Abrir** lleva a su ficha.

El botón **Reporte comparativo por anualidad** abre
`informe.html?predio=…&anualidades=1`, con portada, tabla resumen del oficio vs. rodales
importados, una sección por anualidad (comparativo por grupo y resumen de cada rodal) y el
respaldo de la autorización SEMARNAT. Se imprime o guarda como PDF A4.

El informe de anualidad incluye:

1. Portada e identificación.
2. Datos generales.
3. Volumen autorizado, existencias reales y marcado por grupo.
4. Matriz Ø × altura.
5. Gráficas.
6. MRV, cadena de custodia y firmas.
7. Croquis.
8. Respaldo de la autorización SEMARNAT (con la columna **Clave** de cada anualidad).
9. Control de la clave de anualidad: autorizado, asignado en rodales, marcado y faltante por grupo.
10. Anexos.

Se guarda como PDF A4 con **Imprimir / Guardar PDF**. Funciona sin conexión porque
`informe.html` está en la caché.

---

## 12. Respaldo, actualización y recuperación

### Respaldo

1. **Ajustes → Respaldo**.
2. Descarga el JSON.
3. Guárdalo con fecha: `respaldo-rodal-2026-12-20.json`.

### Almacenamiento local

- El estado se guarda en `localStorage`. Si supera la cuota (~5 MB, por ejemplo tras
  importar cientos de rodales), la app lo respalda en **IndexedDB** y lo hidrata antes del
  primer render; el modo activo se muestra en **Ajustes → Aplicación** como
  `Respaldo ampliado (IndexedDB)`.
- Al volver a caber en `localStorage`, la app regresa a `Local del dispositivo` y limpia la
  marca de respaldo.

### Actualizar la app

1. Abre la app con conexión.
2. Deja que el service worker renueve la caché.
3. No borres los datos del sitio.
4. Si hay cambios de versión, recarga una vez.

### Recuperar en otro equipo

1. Instala o abre la app.
2. Inicia sesión en Supabase y elige el espacio de trabajo.
3. **Sincronizar ahora** (o **Ajustes → Restaurar respaldo** con un JSON).
4. Verifica predios, rodales, marcas y autorizaciones.
5. Si la sincronización falla por red, la app reintenta con retroceso y reenvía los cambios
   pendientes; también puedes pulsar **Sincronizar ahora** de nuevo.

> Nunca borres los datos del sitio sin haber exportado el respaldo o sincronizado.

---

## 13. Lista de verificación final

### Oficina

- [ ] Autorización cargada desde QR, PDF o texto y revisada: oficio, titular, superficies, volumen, anualidades, especies, normas y polígono del oficio con sus vértices.
- [ ] Predio creado o vinculado.
- [ ] Poligonal visible y con superficie correcta.
- [ ] Rodales importados con número, superficie, autorizado, existencias y **clave de anualidad**.
- [ ] La suma de volúmenes de los rodales de cada clave no excede el autorizado del periodo.
- [ ] Rodales fuera revisados o excluidos.
- [ ] Rodales sin volumen y/o sin anualidad verificados como **No programado para aprovechamiento** (solo visualización, sin marqueo).
- [ ] En el mapa, al tocar un rodal programado (incluso en zona de traslape con un no programado) se abre su popup sin la leyenda *No programado para aprovechamiento*.
- [ ] Listado de rodales filtrado por anualidad/estado/búsqueda; **Ver en mapa** encuadra y resalta el rodal correcto.
- [ ] Reporte de anualidad generado y revisado (incluye control de la clave).
- [ ] Tabla resumen por anualidad revisada contra el oficio; al tocar una anualidad se ve el resumen de cada rodal y el reporte comparativo por anualidad.
- [ ] **Ajustes → Aplicación** muestra la versión `3.48` y el modo de almacenamiento; si hay muchos rodales, `Respaldo ampliado (IndexedDB)`.
- [ ] El resumen del predio muestra, después de la autorización, **Polígono autorizado** y **Origen y trazabilidad**.
- [ ] **Marqueo** muestra predio, anualidad y rodales autorizados; con GPS calcula distancia y rumbo al más cercano, abre la ruta en el mapa y **Iniciar marqueo** solo se habilita dentro del rodal.
- [ ] En **Guía → Manejo forestal** se consultó el resumen de SiPlaFor, métodos y tratamientos; el rodal de prueba tiene método y tratamiento guardados y visibles en su ficha, listado e informe.
- [ ] En **Guía → SiBiFor** están disponibles/capturados los parámetros de las UMAFOR que se usarán (volumen Vf/Vta, ahusamiento o índice de sitio), con su fuente y estadísticos; los 3 ejemplos del manual y los 16 modelos de la UMAFOR 1005 están identificados y el nombre de la UMAFOR se autocompleta.
- [ ] El predio muestra su **UMAFOR** detectada del límite y en **Marqueo → Cálculo de volumen** se eligió **Fórmula + coeficiente** o **Modelos SiBiFor**; al capturar un árbol la vista previa y el volumen guardado corresponden al modo elegido (p. ej. *P. durangensis* 45/25 = 2.216 m³ con SiBiFor Vf vs. 1.988 m³ con fórmula).
- [ ] Respaldo JSON descargado.

### Campo

- [ ] App instalada.
- [ ] Mapas offline descargados.
- [ ] GPS probado.
- [ ] Marqueo capturado por grupo, diámetro y altura, o resumen de libreta de campo capturado en la matriz Ø × altura con sus totales por fila, columna y grupo.
- [ ] Si el marqueo se capturó como resumen de libreta, se puede revisar y editar en la matriz Ø × altura desde **Editar marqueo**, desde la pestaña Resumen o desde el informe del rodal.
- [ ] En **Guía** se consultaron las pestañas **Registro de fauna** y **Sanidad forestal**, incluidas sus imágenes y diagramas de apoyo, como guía para el llenado en campo.
- [ ] En **Biodiversidad → Registros** se seleccionó primero el **predio** y solo entonces se mostraron sus registros, métricas, filtros y CSV.
- [ ] En **Biodiversidad** se registraron avistamientos e indicios del recorrido por rodal (grupo, tipo, subtipo si es indicio, especie, cantidad, sexo, edad, fecha, hora, nota y GPS opcional), se agregó **fotografía de evidencia** cuando aplicó, se revisó el tablero de riqueza de especies y se exportó el CSV si se requiere.
- [ ] En **Rodal → Sanidad** se capturaron las fichas de **sanidad forestal CONAFOR** (agente, hospedante, metodología, árboles evaluados/afectados, incidencia, severidad, síntomas, acción, GPS y foto opcional) y se exportó el CSV o se revisó el informe.
- [ ] En el marqueo se eligieron las Especies del oficio (campo Especie de la anualidad) y en el **Control de la clave** del año que corresponda y en el **Resumen por anualidad** se revisó la tabla de Especies del oficio con Oficio, Asignado, Marcado, Falta, Árboles, Avance y Estado.
- [ ] Se consultó la **Guía** (fichas, búsqueda y filtros) y/o el **Identificador guiado** para orientar la identificación en campo, y se usó **Territorio** para coordenadas (DMS/UTM) o especies probables, cuando aplicó; se verificaron los estatus y límites con las fuentes oficiales antes de usarlos en trámites.
- [ ] En **Biodiversidad → NOM-059** se consultó la norma amigable (categorías, MER, texto y bibliografía), se buscaron especies de la Lista 2026, se abrió su ficha (categoría, zonas con registros GBIF y referencias de la NOM) y se revisó el match territorial de la entidad; se contrastó la categoría con el DOF y, si aplica, se registró el avistamiento desde la ficha NOM.
- [ ] Volumen marcado dentro del cupo.
- [ ] Informe del marqueo generado.
- [ ] Respaldo del día guardado.

### Matriz automática y resumen dividido
- [ ] En **Resumen de libreta** la matriz editable está a la izquierda y el mapa a la derecha; al desplazarse hacia abajo se ve el cálculo de volumen a todo el ancho.
- [ ] En **Árbol por árbol** la matriz automática se actualiza con cada marca y el botón **Guardar / editar desde la matriz** abre la matriz editable precargada.

### Cuenta root y gobierno global
- [ ] En cada dispositivo existen las cuentas base `root` y `admin`; root inicia sesión, ve todas las cuentas locales y puede gestionar administradores; un administrador no puede modificar cuentas root.
- [ ] Tras ejecutar `schema.sql` v3.42 y redesplegar `admin-usuario`, un administrador crea la primera cuenta Root en Supabase; al iniciar como root aparece **Gobierno global de cuentas** con todas las cuentas de todos los espacios y acciones de contraseña, activar/desactivar y eliminar.

### Captura de marqueo en campo
- [ ] En **Rodal → Marqueo** el modo de captura está arriba y la vista se divide: teclado de diámetros/alturas a la izquierda, barra de avance vertical al centro y mapa del rodal a la derecha.
- [ ] Al capturar un árbol la barra vertical sube y la marca aparece en el mapa sin ocultar el teclado ni el mapa.

### Sincronización y usuarios
- [ ] **Ajustes → Nube** muestra al admin la tarjeta **Última actualización en la nube** con usuario, correo, rol, fecha, dispositivo y predios del cambio.
- [ ] Un Auxiliar o Responsable sin predios asignados ni creados recibe aviso de permiso y no modifica la nube; un Responsable que crea un predio puede sincronizarlo y conserva acceso a él.
- [ ] La ficha del predio muestra **Alta del predio** y **Última actualización**.

### GPS de campo
- [ ] El mapa de **GPS de campo** muestra puntero de precisión (crosshair) y al activar el GPS hace zoom automático a la posición actual.
- [ ] **Mapa → GPS de campo** muestra mapa fijo con capas Satélite/Calles/Terreno y permite dibujar manualmente polígono, línea o punto tocando el mapa.
- [ ] La grabación con GPS se dibuja en vivo en el mapa.
- [ ] En **Rodal → Marqueo** se ve simultáneamente el mapa del rodal (satélite/curvas) y el panel de captura; las marcas guardan coordenadas si el GPS está dentro.
- [ ] **Mapa → GPS de campo** activa el GPS y muestra coordenadas geográficas (decimal/DMS) y UTM (zona, Este, Norte).
- [ ] Se grabó un track y se guardó con distancia y puntos.
- [ ] Se midió una superficie por polígono y se guardó con hectáreas y perímetro.
- [ ] Se guardó un punto GPS con datos forestales y se generó/descargó su ficha HTML.
- [ ] Se exportaron GPX, GeoJSON y CSV; los registros aparecen en el mapa.
- [ ] Tras recargar, los registros siguen en el dispositivo; con Supabase, se sincronizan en `rodal_gps_registros`.

### Nube (recomendado para usuarios y sincronización)

- [ ] `cloud-config.json` con URL y clave.
- [ ] `schema.sql` actualizado ejecutado (incluye `rodal_perfiles`, `rodal_gps_registros`, `rodal_estado_meta`, RPC de acceso y columnas de biodiversidad en `rodal_fauna`).
- [ ] Edge Function `admin-usuario` desplegada.
- [ ] Sesión de Supabase iniciada desde la pantalla de ingreso y rol visible.
- [ ] Cuentas creadas o migradas en el Panel de control de usuarios (Auxiliar de campo, Responsable Técnico o Admin).
- [ ] Ingreso probado desde otro equipo/navegador y, tras el primer acceso, también sin conexión.
- [ ] Sincronización probada con dos usuarios.
- [ ] Conflictos del mismo dato resueltos en la hoja de la app.
- [ ] Columnas de revisión y autor en `rodal_snapshots`.
- [ ] RLS activo y sin DML directo.

---

## 14. Problemas frecuentes

| Síntoma | Causa probable | Solución |
|---|---|---|
| No abre el GPS | HTTP o archivo local | Usa `localhost` o HTTPS |
| No se lee el QR | Foto borrosa, QR pequeño o reflejo | Acerca la cámara, evita reflejos, prueba **Imagen** con una captura nítida o recorta la foto; también puedes cargar el PDF |
| No aparece la ruta al rodal | GPS desactivado, sin permiso o sin señal | En **Marqueo** pulsa **Activar GPS**, permite la ubicación y usa HTTPS o localhost; verifica que la anualidad tenga rodales autorizados con geometría |
| **Iniciar marqueo** está deshabilitado | El GPS está fuera del rodal | Camina hasta que la tarjeta indique **Dentro del rodal** (0 m); la condición es la misma del popup del mapa |
| No se guarda la foto de fauna o sanidad | La fotografía aún se estaba procesando o el archivo no es una imagen válida | Espera a que el estado diga «lista para guardar» y el botón de guardar se reactive; usa una foto JPG/PNG o captura de pantalla |
| La sincronización falla con campos nuevos | El esquema Supabase es anterior a la versión 3.25 | Vuelve a ejecutar `supabase/schema.sql` (crea `rodal_fauna.foto` y `rodal_sanidad`) y sincroniza |
| La descarga directa del PDF falla | Sin sesión, sin internet o sin función de descarga desplegada (Edge Function en GitHub Pages; `/api/descargar-resolutivo` en Vercel) | Inicia sesión y despliega `descargar-resolutivo` (B.6.1); la app ofrece **Abrir PDF oficial** e **Ir a la pestaña PDF** para cargar el archivo manualmente |
| El PDF no llena la ficha | Escaneo sin texto | Pega el texto en la pestaña Texto |
| Rodales fuera de lugar | SHP sin `.prj` o otra proyección | Incluye `.prj` o reproyecta a WGS84 |
| Excede el volumen autorizado al guardar un rodal | La suma de los rodales de la clave supera el autorizado del periodo o del grupo | Revisa la clave elegida y reduce o redistribuye los volúmenes; el aviso indica el disponible y el exceso. El formulario queda abierto para corregir |
| La importación excede el cupo | Alguna de las claves del archivo supera lo autorizado | La vista previa lo muestra como **Observación**; al importar se toma el límite autorizado, se ajustan proporcionalmente los volúmenes y se registra la observación en los rodales y en la autorización. Si prefieres, vuelve a la vista previa para excluir filas o corregir volúmenes |
| No aparecen filas del shapefile | Filas sin volumen o con `ANUALIDAD = 0` (excluidas por defecto) | Revisa la casilla de excluir filas sin volumen, marca la fila en la vista previa (queda como **No programado para aprovechamiento**, solo visualización) o corrige el archivo de origen |
| El estado no cabe en el dispositivo | `localStorage` supera su cuota (~5 MB) | La app usa **IndexedDB** automáticamente; confirma en **Ajustes → Aplicación** el modo `Respaldo ampliado (IndexedDB)` y exporta respaldo JSON |
| No se ven todos los rodales en el mapa | Filtros de anualidad, estado o búsqueda del listado/mapa | Abre **Filtros** en el mapa y pulsa **Limpiar**, o pulsa **Ver en mapa** desde el rodal del listado |
| La sincronización tarda o se reintenta | Red lenta o error transitorio | La app tiene tiempo de espera, reintentos con retroceso y cambios pendientes; espera o pulsa **Sincronizar ahora** |
| Faltan m³ por asignar | Los rodales de la clave aún no completan el autorizado del periodo | Es un aviso, no un error; asigna el resto o verifica la clave |
| Campos vacíos | Nombres de columna distintos | Corrige en la vista previa o usa un alias |
| Rodal marcado “fuera” | Polígono fuera del oficio | Revisa el mapa, corrige o excluye |
| No hay mapas offline | Teselas no descargadas | Descarga la zona con Wi-Fi |
| No aparece el informe | Bloqueador de ventanas | Permite ventanas emergentes |
| La nube no sincroniza | URL/clave, sesión o esquema viejo | Revisa configuración, inicia sesión y ejecuta `schema.sql` |
| No aparece SiBiFor en la barra ni en Ajustes | Desde la versión 3.28 se movió de Ajustes a Guía (hoy quinta pestaña) | Abre **Guía → SiBiFor**; la barra marcará Guía y el botón **+** aparece para Admin/Responsable Técnico |
| No aparece el campo de manejo forestal | El rodal aún no tiene método/tratamiento capturados o el archivo no traía `TRAT_SILV` reconocible | En **Editar rodal** elige **Método de manejo** y **Tratamiento silvícola**; consulta **Guía → Manejo forestal** |
| El tratamiento importado no coincide | El texto de `TRAT_SILV` no es uno del catálogo | Revisa y corrige el tratamiento en **Editar rodal**; el valor original queda en `tratamiento` |
| No hay parámetros oficiales por UMAFOR | Las 6,414 ecuaciones oficiales están en el CD-ROM anexo al manual y no se distribuyen con el PDF; Sinaloa no aparece en el manual | Usa los 16 modelos publicados de la UMAFOR 1005 o captura las tablas oficiales con **Guía → SiBiFor → Nuevo**; los ejemplos de 0801 son solo demostrativos |
| SiBiFor rechaza la UMAFOR | La clave no tiene 4 dígitos o no inicia con el código del estado | Corrige la clave (p. ej. `1003` en Durango) o el estado seleccionado |
| El predio no muestra UMAFOR | No tiene límite geográfico, el polígono quedó fuera de la capa UMAFORES_2013 o la clave se borró | Edita el predio e importa/pega su límite, escribe la clave de 4 dígitos o revisa el polígono en el mapa |
| En Marqueo no se aplica el modelo SiBiFor | El predio está en modo Fórmula; la UMAFOR no tiene modelos capturados; la especie es genérica (p. ej. *Pinus spp.*) o no coincide con ninguna especie del modelo | Cambia a **Modelos SiBiFor** en la tarjeta Cálculo de volumen; captura el modelo de la UMAFOR/especie en Guía → SiBiFor o usa una especie del oficio que coincida; la app avisa y aplica fórmula de respaldo |
| El volumen marcado cambió al actualizar | El predio dentro de la UMAFOR 1005 quedó en modo SiBiFor por defecto y hay 16 modelos regionales | Revisa **Cálculo de volumen** en Marqueo; si prefieres la fórmula histórica elige **Fórmula + coeficiente** y las marcas se recalculan |
| No se puede guardar un registro de biodiversidad con GPS | Solo se capturó latitud o longitud, la coordenada está fuera de rango o no hay contexto seguro | Captura ambas coordenadas o pulsa **Quitar** para guardar sin GPS; usa HTTPS o `localhost` para el GPS del dispositivo |
| La biodiversidad no aparece en la nube | El esquema Supabase es anterior a la versión 3.15 | Vuelve a ejecutar `supabase/schema.sql` en **SQL Editor** y sincroniza |
| No encuentro las fichas de especies o el identificador | Están dentro de **Biodiversidad → Guía de especies** (sub-pestaña) | Abre la pestaña Biodiversidad y toca la sub-pestaña **Guía de especies**; no necesitas predios ni internet |
| La búsqueda de la guía no encuentra una especie | El acervo cubre 26 especies comunes de la Sierra Madre Occidental | Prueba con nombre común, científico o rasgo; el identificador guiado y la ficha son orientativos, no un catálogo exhaustivo |
| El identificador guiado no muestra resultados | Se eligió un grupo sin especies compatibles con el ambiente o la evidencia | Pulsa **Atrás** o **Reiniciar** y usa *No estoy seguro* en algún paso, o ajusta grupo/ambiente |
| La zona UTM calculada no coincide con mi carta o expediente | El acervo sugiere 12N al poniente de 108° W y 13N al oriente (WGS84), pero la zona puede variar según el datum o el proyecto | Revisa el datum y elige manualmente **12N**, **13N** o **automática** en el selector de zona; verifica con tu fuente oficial |
| Las ANP, cuencas o estatus de una ficha no coinciden con la fuente oficial | El acervo es orientativo y puede haber actualizaciones de la NOM-059, UICN o límites de CONANP | Verifica con la norma vigente, la Lista Roja UICN, CONANP y CONABIO; el dato de la app es solo apoyo |
| No encuentro la norma NOM-059 ni la Lista 2026 | Está dentro de **Biodiversidad → NOM-059** (cuarta sub-pestaña) | Abre la pestaña Biodiversidad y toca **NOM-059**; no necesitas predios ni internet |
| Una especie no aparece listada a nivel de especie | La NOM puede listar solo una subespecie o población (p. ej. Carpintero bellotero, Venado bura) | Revisa la caja NOM de la ficha de la guía o busca la especie en **NOM-059 → Especies**; la ficha NOM indica el alcance y la categoría |
| Las zonas de una especie no coinciden con mi carta | Las coincidencias por entidad provienen de registros públicos GBIF (pueden faltar o tener errores; en subespecies usan el nombre base) | Úsalas como orientación y verifica con SNIB-Enciclovida, CONABIO, CONANP y la autoridad ambiental; no son distribución potencial oficial |
| `SIN_ACCESO` | No eres miembro del espacio | Pide al administrador que te agregue en **Equipo** |
| `SIN_PERMISO` | Tu rol es Auxiliar de campo | Pide a un administrador o responsable técnico que haga el cambio |
| `CONFLICTO_REVISION` | Otro usuario publicó antes | **Sincronizar ahora**; elige en la hoja de conflictos si aparece |

---

## 15. Orden recomendado de implementación

```text
1. Ejecutar en local y probar
2. Publicar en GitHub Pages
3. Configurar Supabase (opcional)
4. Cargar la autorización
5. Crear o vincular el predio
6. Importar rodales y validar
7. Descargar mapas offline
8. Marcar en campo
9. Generar informes
10. Respaldar y archivar
```

Cada paso debe quedar verificado antes de avanzar. Si algo falla, respalda primero y corrige
después.
