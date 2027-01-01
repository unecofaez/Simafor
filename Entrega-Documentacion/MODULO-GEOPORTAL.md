# Módulo Geoportal de capas de polígonos (v3.45)

**Fecha de incorporación:** 30 de diciembre de 2026  
**Estado:** implementado y validado hasta la versión **3.53** (caché `controlforestal-v101`; v3.53 análisis de uso del suelo y vegetación por predio con Ellipsis/PostGIS; v3.48 ajustes de WMS visibles y persistencia de Predios importados)  
**Ámbito:** `forestal-pwa/geoportal.js`, pestaña **Mapa → Geoportal**, tablas `rodal_geo_capas` y `rodal_geo_poligonos` de Supabase/PostGIS, importación KML/SHP/GeoJSON y preparación de Ellipsis Drive.  
**Carácter:** herramienta independiente de apoyo. **No es un formato oficial de la SEMARNAT ni de SiMarFor.**

---

## 1. Alcance implementado

La pestaña **Mapa → Geoportal** es un visor de consulta en campo para capas de **polígonos**:

- **Solo consulta en campo:** no dibuja ni modifica geometrías dentro de la app.
- **Configuración solo para administrador/root:** crear, editar, activar/desactivar y eliminar capas; la regla también se valida en Supabase con RPC.
- **Lectura para todos los roles:** Responsable Técnico y Auxiliar de campo visualizan y descargan las capas permitidas (`descargable`).
- **Capas iniciales:** polígonos (Polygon/MultiPolygon WGS84) desde PostGIS, Ellipsis Drive y capa local; además superposiciones **WMS** públicas (INEGI, SEMARNAT y CONAFOR) en modo consulta. Los registros no poligonales se ignoran en esta primera versión.
- **Al menos 3 capas de menos de 20 MB:** el modelo no limita a 3 capas; se recomienda mantener capas por debajo de 20 MB para carga rápida en móvil. La app dibuja todas las capas activas y guarda caché GeoJSON en `localStorage`.
- **Tiempo real por segundos:** la app refresca automáticamente cada **4 segundos** mientras el geoportal está abierto (y al volver a la pestaña), además de publicar las tablas en `supabase_realtime` para integraciones Realtime. Para Ellipsis Drive se refresca cada **30 segundos** o al pulsar Actualizar.
- **Importación KML/SHP/GeoJSON:** crea/actualiza la capa general del sistema **Predios importados** y publica sus polígonos en PostGIS si el administrador tiene sesión en Supabase. La capa se mantiene activa, encuadrada en el mapa y con sus polígonos tras publicar, refrescar o recargar; si en la nube ya existe una capa sistema con otro id, la importación migra a esa capa sin duplicarla.
- **Capas adicionales:** PostGIS/Supabase editables desde QGIS y capas vectoriales de Ellipsis Drive; se agregan después de la capa general.

Acceso: **Mapa → pestaña Geoportal**. La barra superior conserva las pestañas **Mapa**, **GPS de campo** y **Geoportal**.

---

## 2. Interfaz del geoportal

- **Mapa a pantalla completa** con capas base Satélite, Calles y Terreno (misma configuración que los otros mapas).
- **Botón Capas (N):** muestra/oculta el panel de capas en campo.
- **Panel de capas:**
  - punto de color y nombre de la capa;
  - número de polígonos y estado (`PostGIS · QGIS`, `Ellipsis Drive`, `Local`, `Caché local`, error);
  - botón para mostrar/ocultar la capa en el mapa (preferencia local del usuario);
  - descarga GeoJSON si la capa está marcada como descargable;
  - para administrador/root: **Nueva capa**, editar y eliminar (la capa del sistema no se elimina).
- **Nueva capa / Configurar capa:** nombre, descripción, proveedor, color, relleno, orden, activa y descargable; campos específicos de Ellipsis Drive cuando corresponde.
- **Toolbar:** capas base, **Ver todas las capas**, **Actualizar capas** y **Nueva capa** (solo administrador).
- **Popup de polígono:** muestra el nombre de la capa, la propiedad `nombre` y las propiedades GeoJSON del polígono (hasta 12 campos).
- **Estado inferior:** número de capas visibles, última actualización, aviso de sesión local o falta de conexión.

---

## 3. Capas PostGIS en Supabase y edición con QGIS

### 3.1 Tablas

`schema.sql` (v3.45) agrega:

- `public.rodal_geo_capas`
  - `id uuid` (UUID único global), `user_id`, `workspace`, `nombre`, `descripcion`;
  - `proveedor` (`postgis`, `ellipsis`, `local`), `origen jsonb`, `estilo jsonb`;
  - `orden`, `activa`, `descargable`, `sistema`;
  - `creado_por`, `actualizado_por`, `created_at`, `updated_at`.
- `public.rodal_geo_poligonos`
  - `id uuid`, `capa_id uuid` (FK a `rodal_geo_capas.id`), `nombre`;
  - `propiedades jsonb` (propiedades GeoJSON);
  - `geom_geojson jsonb` (Polygon/MultiPolygon WGS84, siempre disponible aunque PostGIS no esté habilitado);
  - `creado_por`, `actualizado_por`, `created_at`, `updated_at`.

RLS de lectura para miembros activos del espacio; la escritura desde la app se hace con RPC `security definer` que verifican rol y espacio. `service_role` conserva acceso total para tareas administrativas.

### 3.2 RPC del geoportal

| RPC | Rol | Uso |
|---|---|---|
| `rodal_geo_capas_listar(p_workspace, p_owner)` | todos los miembros | Lista capas activas; admin/root ve también inactivas. |
| `rodal_geo_capas_guardar(p_capa, p_workspace, p_owner)` | admin/root | Crea o actualiza una capa (UUID, nombre, proveedor, origen, estilo, etc.). |
| `rodal_geo_capa_eliminar(p_id, p_workspace, p_owner)` | admin/root | Elimina una capa normal y sus polígonos por cascada; bloquea la capa del sistema. |
| `rodal_geo_poligonos_listar(p_capa_id, p_workspace, p_owner)` | todos los miembros | Devuelve `FeatureCollection` GeoJSON de la capa. |
| `rodal_geo_poligonos_reemplazar(p_capa_id, p_features, p_workspace, p_owner)` | admin/root | Reemplaza los polígonos de una capa; usado al publicar **Predios importados**. Solo acepta Polygon/MultiPolygon. |

### 3.3 Habilitar PostGIS y editar desde QGIS

Ejecutar una vez en **Supabase → SQL Editor** después de `supabase/schema.sql`:

```sql
-- archivo incluido en el proyecto:
-- supabase/geoportal-postgis.sql
```

Ese archivo:

1. Ejecuta `create extension if not exists postgis with schema extensions`.
2. Agrega `geom extensions.geometry(Geometry, 4326)` a `rodal_geo_poligonos` con índice GIST.
3. Crea el trigger `rodal_geo_poligonos_geom_sync`:
   - cuando **QGIS** edita `geom`, actualiza `geom_geojson` con `ST_AsGeoJSON`;
   - cuando la **app** inserta/actualiza `geom_geojson`, calcula `geom` con `ST_GeomFromGeoJSON`;
   - `updated_at` se actualiza con el trigger base `rodal_touch_updated_at`.

**Conexión QGIS:**

1. En QGIS: **Capa → Agregar capa → Agregar capa PostGIS → Conexiones → Nueva**.
2. Usa la cadena de conexión de **Supabase → Project Settings → Database**:
   - Host: `aws-0-<región>.pooler.supabase.com` (o el host directo `db.<proyecto>.supabase.co`);
   - puerto `5432` (sesión) o `6543` (transaction pooler);
   - base `postgres`; usuario `postgres.<proyecto>` (o `postgres`);
   - contraseña de base de datos de Supabase (no la del usuario de la app).
3. Abre la tabla `public.rodal_geo_poligonos`, activa edición y dibuja/edita polígonos en **EPSG:4326**.
4. En cada polígono asigna:
   - `capa_id`: UUID de la fila correspondiente en `public.rodal_geo_capas`;
   - `nombre`: texto visible en el popup;
   - `propiedades`: JSON con los atributos que quieras consultar (por ejemplo `{"uso":"forestal","anualidad":2026}`);
   - `geom`: el polígono (QGIS rellena `geom_geojson` automáticamente vía trigger).
5. La app lee la capa por RPC cada 4 segundos; no se requiere publicar ni reiniciar la PWA.

> Para edición directa con QGIS usa el usuario `postgres` de administración de Supabase (bypassa RLS). Si conectas con un usuario `authenticated`, la lectura ya está permitida a miembros del espacio, pero la escritura directa requiere una política adicional de escritura o una función controlada.

### 3.4 Realtime

Al ejecutar `schema.sql` v3.45, si existe la publicación `supabase_realtime`, las tablas `rodal_geo_capas` y `rodal_geo_poligonos` se agregan a la publicación. La app no depende de WebSocket: hace **sondeo automático cada 4 s** con `rodal_geo_capas_listar` y `rodal_geo_poligonos_listar`, por lo que los cambios de QGIS/PostGIS aparecen en segundos incluso si Realtime no está disponible en el plan o hay redes lentas. El botón **Actualizar capas** fuerza la lectura inmediata.

---

## 4. Ellipsis Drive (preparado para su uso)

### 4.1 Qué es

**Ellipsis Drive** (el usuario lo escribió como “Elipse Drive”) es un servicio de almacenamiento y publicación de datos geográficos, similar a Google Drive pero orientado a archivos **vectoriales, ráster y nubes de puntos**. Recibe archivos como GeoJSON, KML, Shapefile, GeoPackage, GeoTIFF, entre otros, y los publica mediante API REST v3 y protocolos estándar (WMTS, MVT, etc.) para visores web, QGIS, ArcGIS o Power BI.

- Documentación: https://docs.ellipsis-drive.com/
- API v3: https://api.ellipsis-drive.com/v3/
- Paquete oficial Leaflet (referencia): https://github.com/ellipsis-drive/leaflet-package

### 4.2 Implementación en la app

La app integra Ellipsis Drive sin agregar dependencias externas al PWA (funciona offline con la última copia descargada):

1. El administrador crea la capa con proveedor **Ellipsis Drive** e indica:
   - **Layer ID (`pathId`)**: UUID de la capa en Ellipsis Drive;
   - **Timestamp ID** opcional (si se deja vacío, la app lo consulta en `GET /path/{pathId}`);
   - **Token de acceso** opcional (Bearer token creado en Ellipsis Drive para capas privadas o con enlace);
   - **URL GeoJSON directa** opcional (si ya tienes un endpoint público o firmado que devuelve GeoJSON).
2. La app consulta `GET /path/{pathId}/vector/timestamp/{timestampId}/listFeatures?returnType=all&pageSize=3000&zipTheResponse=false&applyStyle=false` y normaliza la respuesta a GeoJSON `FeatureCollection`; solo conserva polígonos (Polygon/MultiPolygon) en esta versión.
3. Los polígonos se guardan en la caché local (`localStorage`, clave `rodal.geoportal.v1`), por lo que siguen visibles sin conexión. Se actualizan cada 30 s o con **Actualizar capas**.
4. Para **capas públicas** también puedes usar una URL GeoJSON directa; para capas privadas usa un **access token con alcance mínimo** (solo lectura de esa capa) en lugar de credenciales personales.
5. La configuración de la capa (incluido el token, si se usa) se guarda en Supabase dentro de `rodal_geo_capas.origen` y en la caché local del dispositivo. Por tratarse de una app cliente, usa tokens restringidos y considera rotarlos si el dispositivo se comparte.

### 4.3 Cuándo usar PostGIS vs Ellipsis Drive

| Necesidad | Proveedor recomendado |
|---|---|
| Polígonos que el equipo edita con QGIS y se actualizan en campo | **PostGIS / Supabase** (`postgis`) |
| Archivos geográficos aportados por terceros o publicados en la nube | **Ellipsis Drive** (`ellipsis`) |
| Polígonos importados desde KML/SHP/GeoJSON dentro de la app | **Local / sistema** (`Predios importados`), publicado automáticamente a PostGIS si hay sesión admin |

---

## 5. Importación de KML y capa “Predios importados”

`commitGeoImport()` (importación de KML, KMZ, SHP o GeoJSON) ahora:

1. Guarda los rodales y el predio como siempre.
2. Llama a `GEOPORTAL.registerImport(p, sel, { push: true })`:
   - crea si no existe la capa del sistema **Predios importados** (`proveedor: local`, `sistema: true`, no eliminable);
   - agrega un polígono por rodal importado con propiedades `nombre`, `predio`, `predio_id`, `rodal`, `anualidad`, `superficie_ha`, `tipo: rodal`, `origen: importado`;
   - si el predio tiene polígono propio, agrega también el polígono del predio (`tipo: predio`);
   - evita duplicados del mismo predio/rodal;
   - guarda en caché local aunque no haya sesión o conexión.
3. Si el administrador tiene sesión en Supabase, publica la capa y sus polígonos mediante `rodal_geo_capas_guardar` y `rodal_geo_poligonos_reemplazar`; si está sin conexión, los datos locales se migran al espacio activo al iniciar sesión.
4. Después se pueden agregar las demás capas (PostGIS o Ellipsis Drive) desde **Mapa → Geoportal → Nueva capa**.

---

## 5.1 Importar los predios ya cargados (v3.46)

La capa del sistema **Predios importados** se puede llenar sin volver a importar archivos:

- Botón **Importar predios** en el panel admin de **Mapa → Geoportal** (`data-action="geoportal-import-loaded"`).
- Recorre los predios visibles para el usuario y agrega/actualiza en la capa:
  - un polígono por cada rodal con geometría (`tipo: rodal`);
  - el polígono del predio si tiene límite propio (`tipo: predio`).
- Deduplica por `predio_id + tipo + rodal`, conserva lo que ya se hubiera importado por KML/SHP/GeoJSON y marca `origen: cargado`.
- Si el administrador tiene sesión en Supabase, publica la capa y todos sus polígonos con `rodal_geo_capas_guardar` y `rodal_geo_poligonos_reemplazar` para que QGIS los vea; si está sin conexión queda en caché local y se migra al iniciar sesión.
- También se puede ejecutar desde consola con `GEOPORTAL.importLoadedPredios()`.

## 5.2 Capas WMS públicas: INEGI, SEMARNAT y CONAFOR (v3.46)

El geoportal soporta capas **WMS** (Web Map Service OGC) como superposición en línea, además de PostGIS/Ellipsis. Se agregó el botón **Catálogo WMS** en el panel admin con 23 capas preseleccionadas (checkboxes) para instalar en un clic; también se puede configurar una capa WMS manual desde **Nueva capa → WMS** con URL, capa(s), versión, estilos, fuente y atribución.

### Servicios investigados y verificados (30 de diciembre de 2026)

| Portal | URL WMS base | Estado | Capas agregadas al catálogo |
|---|---|---|---|
| **INEGI** | `https://gaia.inegi.org.mx/NLB/tunnel/wms/wms61` (WMS 1.1.1/1.3.0, Mapa Digital de México v61) | Verificado con GetMap/GetCapabilities; responde en EPSG:4326 | Uso de suelo y vegetación Serie VII (`c783`), Marco Geoestadístico (`MGE`), Áreas geoestadísticas municipales (`c101`), Localidades urbanas (`c102`), Cuencas hidrológicas (`c402`), Corrientes de agua (`c310`), Cuerpos de agua (`c311`), Áreas naturales y culturales (`c354`) |
| **SEMARNAT** | `https://app.semarnat.gob.mx/geoserver/ows` (GeoServer, WMS 1.1.1/1.3.0) | Verificado con GetCapabilities y GetMap; responde en EPSG:4326 | Zonificación forestal producción / conservación / restauración (`DGPEE_Forestal:*`), Uso del suelo y vegetación 2026 (`US:veg2026`), Uso del suelo Serie VII 2018 (`US:serie_vii_inegi_2018`), Áreas Naturales Protegidas federales (`anp186_itrf08_19012023`), Ecorregiones terrestres nivel IV (`MF:ecoregionestniv`), Regiones terrestres prioritarias, Erosión hídrica (`DGPEE_Suelos:Erosión hídrica`), Límite municipal 2024 (`MAB:mgi2024municipios`) |
| **CONAFOR / IDEFor** | `https://idefor.cnf.gob.mx/geoserver/wms` (GeoServer/GeoNode; metadatos públicos en `https://idefor.cnf.gob.mx/api/layers`) | **GetCapabilities/GetMap devolvió HTTP 503** el 30 dic 2026 (servicio en mantenimiento); se incluyen capas del catálogo con aviso para reintentar | Polígonos de incendios forestales 2025 (`geonode:poligonos_aq_2025`), Zonas críticas de deforestación 2001–2024 (`geonode:hotspots_def_2001_2024_wgs84`), Formaciones forestales Ciclo III 2015–2020 (`geonode:gsmin003mxnal2020`), Volumen maderable INFyS 2009–2014 (`geonode:pred_daso_a_vol_ha_tot_qr_reclass`), Carbono aéreo INFyS 2009–2014 (`geonode:pred_daso_a_co2_ha_aerea__reclass`) |

También se revisaron CONABIO (`geoportal.conabio.gob.mx`, `modis2.conabio.gob.mx`) y otros portales estatales; sus WMS localizados usan HTTP o no ofrecen HTTPS estable, por lo que no se agregan como capas por defecto para no romper la PWA servida por HTTPS. Se pueden agregar manualmente si el administrador dispone de una URL HTTPS.

### Comportamiento técnico

- Cada capa WMS se dibuja con `L.tileLayer.wms(url, { layers, version: '1.1.1', format: 'image/png', transparent: true, crs: L.CRS.EPSG4326 })`; se solicita al servidor en **EPSG:4326** con elbbox calculado por Leaflet, compatible con INEGI y SEMARNAT.
- Las capas WMS requieren **conexión a internet** (no se guardan como GeoJSON ni se pueden descargar; `descargable = false`). Si no hay red o el servidor falla, el panel muestra **requiere conexión** / **sin respuesta WMS** sin afectar las demás capas.
- **Visibilidad por defecto (v3.48):** las capas WMS se agregan **activas y visibles**; se dibujan en el mapa en cuanto se instalan desde el catálogo o se crea/edita la capa. El usuario puede ocultarlas y volver a mostrarlas con el interruptor del panel; el estado de ocultar/mostrar es de sesión del mapa. Las WMS se ordenan debajo de los polígonos vectoriales para no tapar predios.
- El resto de roles solo las visualizan (mostrar/ocultar); solo admin/root agrega, edita o elimina capas WMS.
- El administrador puede editar una capa WMS desde el lápiz del panel (URL, capas, versión, fuente, estilos, atribución, orden, activa). Las capas agregadas se guardan en Supabase (`proveedor: wms`) y se sincronizan a los demás usuarios.

## 6. Privacidad, rendimiento y límites

- Los polígonos se guardan como GeoJSON en la base (`geom_geojson`) y opcionalmente en PostGIS (`geom`); las consultas de la app son por RPC con filtro de espacio/rol.
- La app limita la carga a capas activas y polígonos; si una capa crece demasiado, conviene dividirla o simplificarla antes de subirla.
- Se recomienda mantener al menos 3 capas de trabajo por debajo de 20 MB cada una para carga rápida en móvil y descargas GeoJSON ágiles.
- El `localStorage` tiene límite por navegador; si se supera, la app avisa en consola y conserva la última copia disponible. Para capas muy grandes se recomienda usar PostGIS/Ellipsis y no descargar todo en campo.
- Los roles no administradores no ven capas inactivas ni botones de configuración; las RPC rechazan escrituras sin rol admin/root aunque se fuerce la petición.

---

## 7. Validación

- `geoportal-capas-test.mjs` (Edge/Playwright 412×915, actualizado v3.48):
  - importación KML crea **Predios importados** con el polígono importado;
  - capa local visible, popup, descarga GeoJSON, mostrar/ocultar, panel y capas base;
  - navegación Mapa / GPS de campo / Geoportal sin errores;
  - publicación de **Predios importados** en Supabase/PostGIS;
  - administrador crea capa PostGIS, aparecen polígonos desde Supabase y se actualizan en segundos;
  - administrador configura Ellipsis Drive (pathId, timestamp y token), carga polígonos por API v3 y elimina la capa;
  - **Importar predios** carga los predios/rodales ya existentes en Predios importados, los encuadra y permanecen visibles tras refrescar;
  - **Catálogo WMS** agrega capas de INEGI, SEMARNAT y CONAFOR **visibles y activas por defecto**, se dibujan con `L.tileLayer.wms` en EPSG:4326, se pueden ocultar y volver a mostrar y no son descargables;
  - rol de campo no ve configuración ni puede abrirla, pero sí consulta las capas WMS.
- `schema-geoportal-test.mjs` (PGlite): idempotencia del esquema, permisos admin/campo, capas activas/inactivas, reemplazo/lectura de polígonos, capa del sistema no eliminable, cascada, proveedor WMS y aislamiento entre espacios.
- `geoportal-predios-persist-test.mjs` (nueva v3.48): importación local, migración a una capa sistema remota existente con otro id sin duplicar, polígono publicado, permanencia de un solo **Predios importados** tras refrescar y recargar.
- Regresiones de mapas, GPS, marqueo, importación, roles, resumen y sincronización en verde.
- `app.js?v=3.53`, `styles.css?v=3.53`, `geoportal.js?v=3.53`; caché `controlforestal-v101`; `schema.sql` admite proveedor `wms` (v3.51 agrega `poligonos`/`poligono`; v3.52 rediseña asignación de predios y permisos de usuarios; v3.53 no cambia el esquema: la configuración de análisis va en `origen.analisis` y usa `vendor/polygon-clipping.min.js`).

---

## 8. Próximos pasos sugeridos

1. Ejecutar `supabase/schema.sql` v3.46 y `supabase/geoportal-postgis.sql` en Supabase.
2. Conectar QGIS a Postgres/PostGIS de Supabase y cargar las 3 primeras capas de polígonos (<20 MB).
3. Importar los predios ya cargados con **Importar predios** y agregar las capas WMS necesarias desde **Catálogo WMS** (revisar primero las de CONAFOR si su servidor sigue en mantenimiento).
4. (Opcional) Crear un token restringido en Ellipsis Drive y registrar las capas vectoriales que se consultarán en campo.
5. Verificar en **Mapa → Geoportal** que los cambios de QGIS aparecen en segundos y que un usuario de campo solo consulta/descarga las capas permitidas.
