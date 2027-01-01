# Módulo de uso del suelo y vegetación por predio (Ellipsis Drive / PostGIS)

**Fecha de incorporación:** 1 de enero de 2027  
**Estado:** implementado y validado en la versión **3.53** (caché `controlforestal-v101`)  
**Ámbito:** `forestal-pwa/geoportal.js` (configuración de capa y descarga Ellipsis), `forestal-pwa/app.js` (recorte, resumen, mapa y exportaciones), `forestal-pwa/vendor/polygon-clipping.min.js` (recorte geométrico, licencia MIT), `forestal-pwa/styles.css`, `forestal-pwa/index.html`, `forestal-pwa/sw.js`.

---

## 1. Qué hace

Permite incorporar una **capa vectorial de uso del suelo y vegetación** (polígonos) alojada en **Ellipsis Drive** (o en PostGIS/Supabase) y, para cada predio:

1. Descarga los polígonos de la capa (API v3 de Ellipsis o GeoJSON directo).
2. **Recorta** esos polígonos con el límite del predio (`p.geometria`, que puede ser `Polygon` o `MultiPolygon`, por ejemplo el polígono del oficio SEMARNAT o varios polígonos).
3. Calcula la **superficie por categoría** (atributo de uso/vegetación) y el porcentaje respecto al polígono del predio.
4. Muestra el resumen en la **ficha del predio** (`Uso del suelo y vegetación`), con:
   - superficie del predio, superficie cubierta y sin cobertura;
   - tabla de categorías: uso/vegetación, superficie (ha) y % del predio;
   - descarga del **recorte GeoJSON** y del **resumen CSV**.
5. Dibuja el recorte coloreado por categoría sobre el **mapa del predio** (`Mapa → Ver límite en mapa` / `Ver mapa`) cuando el predio tiene polígono y la capa está configurada.

La capa se descarga una vez y se guarda en la **caché local del geoportal**; el resumen y el mapa funcionan **sin conexión** con los últimos polígonos descargados.

---

## 2. Requisito de la capa

La capa debe ser **vectorial de polígonos** (Polygon/MultiPolygon): por ejemplo un shapefile o GeoJSON de uso del suelo y vegetación subido a Ellipsis Drive. Cada polígono debe tener un atributo con la categoría, por ejemplo:

- `USV` (clave o categoría de uso del suelo y vegetación),
- `DESCRIP`, `DESCRIPCION` o `DESCR` (descripción),
- `uso_suelo`, `vegetacion`, `tipo_vegetacion`, `cobertura`, `clase`, `categoria`, etc.

> **Si la capa es raster:** la API vectorial de Ellipsis Drive que usa la app no devuelve polígonos y el recorte vectorial no aplica. Opciones: (a) exportarla/convertirla a polígonos y subirla como capa vectorial a Ellipsis Drive, o (b) publicarla como WMS/XYZ y agregarla como capa WMS en el geoportal (se ve en el mapa, sin resumen). El catálogo WMS ya incluye capas de uso del suelo y vegetación de INEGI/SEMARNAT.

---

## 3. Cómo incorporarla paso a paso

### 3.1 Obtener los datos de Ellipsis Drive

En Ellipsis Drive, abre la capa vectorial y copia:

- **Layer ID / pathId**: identificador UUID de la capa (ej. `16bb1dc3-0e0c-49a8-80fb-7a77740abe1e`).
- **Timestamp ID** (opcional): si se deja vacío, la app lo detecta desde los metadatos de la capa.
- **Token** (opcional): solo si la capa es privada o requiere autorización; se envía como `Bearer`.
- **URL GeoJSON directa** (opcional): si ya tienes una URL pública/autenticada que devuelve `FeatureCollection`, la app la usa en lugar de la API v3.

### 3.2 Configurar la capa en la app (administrador o root)

1. Abre **Mapa → Geoportal**.
2. Pulsa **+** (Nueva capa del geoportal).
3. Escribe el **nombre** (ej. `Uso del suelo y vegetación 2026`) y una descripción.
4. En **Proveedor de la capa**, elige **Ellipsis Drive · vectorial (polígonos)**.
5. Pega el **Layer ID (pathId)**, el **Timestamp ID** si lo tienes, el **Token** si aplica y/o la **URL GeoJSON directa**.
6. Deja activada la casilla **Usar esta capa para el resumen de uso del suelo y vegetación por predio** (viene activada por defecto en capas nuevas y en capas Ellipsis existentes; si la desactivas, la capa solo se visualiza).
7. En **Atributo de uso/vegetación (opcional)** escribe el campo que quieres resumir:
   - vacío: la app lo detecta automáticamente (`USV`, `DESCRIP`, `uso_suelo`, `vegetacion`, `clase`, etc.);
   - un campo: `USV` o `DESCRIP`;
   - varios campos separados por `;` o `,`: `USV; DESCRIP` (se concatenan como `clave · descripción`).
8. Pulsa **Guardar capa**. Si tienes sesión en Supabase, la configuración se publica para todos los usuarios del espacio; si no, queda local en el dispositivo.

> En **capas PostGIS** también puedes activar la casilla de resumen; la app usará los polígonos de `rodal_geo_poligonos`. En capas WMS o en la capa local **Predios importados** no aplica el resumen vectorial.

### 3.3 Ver el recorte y el resumen

1. Ve a **Predios** y abre el predio (debe tener límite/polígono; si no, agrégalo en **Editar predio** o importando el oficio).
2. En la ficha aparece la tarjeta **Uso del suelo y vegetación**:
   - si es la primera vez, la app consulta Ellipsis Drive y muestra `Cargando la capa de uso del suelo…`;
   - al terminar muestra la tabla por categoría, la cobertura y la superficie sin cobertura;
   - pulsa **Descargar recorte GeoJSON** para obtener los polígonos recortados con `capa`, `uso_vegetacion` y `superficie_ha`;
   - pulsa **Resumen CSV** para la tabla de superficies y porcentajes.
3. Pulsa **Ver límite en mapa** (o **Ver mapa**): el recorte se dibuja sobre el mapa del predio con un color por categoría; al tocar un polígono se muestra la categoría y su superficie recortada.

### 3.4 Sin conexión

- La primera descarga necesita internet (la capa se guarda en la caché local del geoportal).
- Después, la ficha del predio y el resumen funcionan sin conexión con la última capa descargada.
- La app refresca la capa cada ~30 segundos cuando hay conexión y se abre el geoportal o se solicita el análisis.

---

## 4. Cómo se calcula

- El recorte usa **`polygon-clipping` v0.15.7** (MIT, incluido en `forestal-pwa/vendor/polygon-clipping.min.js` y `polygon-clipping.LICENSE.md`): intersección exacta de cada polígono de uso del suelo con el polígono/multipolígono del predio, respetando huecos.
- Antes de recortar se descartan por **bounding box** los polígonos que no se cruzan con el predio.
- La superficie se calcula con la fórmula geodésica que ya usa la app (`areaHa`), en hectáreas.
- La cobertura total se calcula con la **unión** de los recortes para no contar dos veces polígonos traslapados.
- Porcentajes de la tabla = superficie de la categoría / superficie del polígono del predio × 100.
- Si el predio tiene varios polígonos (MultiPolygon), el recorte se hace contra todo el conjunto.
- Si no hay atributo configurado ni detectable, la categoría se muestra como `Sin atributo`/`Sin clasificar`; si una capa no intersecta el predio se indica `0 ha`.

---

## 5. Límites y recomendaciones

- **Vectorial, no raster:** ver sección 2.
- **Tamaño de la capa:** la consulta a Ellipsis Drive pide hasta 3,000 polígonos por descarga (`pageSize=3000`). Para capas muy grandes conviene filtrar/recortar la capa al área de trabajo en Ellipsis Drive, usar una **URL GeoJSON directa** ya recortada o publicarla en PostGIS. El recorte en el dispositivo es más rápido cuantas menos geometrías tenga la capa.
- **Precisión:** los resultados son de apoyo técnico; para trámites oficiales coteja con el shapefile original y la fuente (INEGI/SEMARNAT). Las áreas pueden variar ligeramente por la proyección/geodesia y por la precisión de los vértices del predio.
- **Privacidad del token:** el token de Ellipsis se guarda en la configuración de la capa (JSON local y Supabase). Usa un token de solo lectura y con el alcance mínimo; si la capa es pública no hace falta token.
- **Tamaño de caché:** los polígonos de la capa se guardan en `localStorage` (`rodal.geoportal.v1`); una capa muy grande puede agotar el almacenamiento local. Si la app muestra error de espacio, usa una capa más pequeña o PostGIS.
- **Atributos:** si el campo no se detecta, escríbelo manualmente en la configuración de la capa; puedes combinar dos campos con `USV; DESCRIP`.
- **Capa WMS:** se visualiza pero no se recorta ni genera resumen vectorial.

---

## 6. Pruebas

- **`landuse-predio-v353-test.mjs`** (Edge/Playwright 412×915): crea una capa Ellipsis de prueba y simula la API v3 (metadata + `listFeatures`), abre un predio con polígono, verifica:
  - descarga de la capa por `pathId → timestampId → features`;
  - detección del atributo `USV`;
  - recorte de 2 polígonos dentro del predio e ignorar un polígono lejano;
  - resumen `Bosque` y `Agricultura` al 50 % y cobertura 100 %;
  - tarjeta en la ficha sin desbordes;
  - descarga GeoJSON con 2 polígonos recortados y CSV con categorías/porcentajes;
  - capa de recorte dibujada en el mapa del predio;
  - formulario de capa con la casilla de resumen activada para Ellipsis.
- **`geoportal-capas-test.mjs`**, **`geoportal-predios-persist-test.mjs`** y regresiones de la app en verde.

---

## 7. Archivos modificados

- `forestal-pwa/geoportal.js`: casilla y campo de análisis en el formulario de capa; `refreshLayer(layerId, force)` para pedir una capa concreta; exportación en `window.GEOPORTAL`.
- `forestal-pwa/app.js`: `landuseAnalysisLayers`, `landuseCompute`, `predioLanduseCardHTML`, `landuseEnsureLoaded`, `exportPredioLanduseGeoJSON`, `exportPredioLanduseCSV`, `renderPredioLanduseLayer`.
- `forestal-pwa/vendor/polygon-clipping.min.js` y `polygon-clipping.LICENSE.md`.
- `forestal-pwa/index.html` y `forestal-pwa/sw.js` (script y precaché offline).
- `forestal-pwa/styles.css` (tarjeta, tabla, colores y caja de análisis).
