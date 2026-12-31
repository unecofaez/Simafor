# Módulo GPS de campo

**Fecha de actualización:** 31 de diciembre de 2026  
**Estado:** implementado en la versión **3.38**, ampliado en la **3.40** y **3.47** de `forestal-pwa` (caché `controlforestal-v95`)  
**Archivos principales:** `forestal-pwa/app.js`, `forestal-pwa/styles.css`, `forestal-pwa/sw.js`, `supabase/schema.sql`

## 1. Objetivo

Agregar al menú **Mapa** una pestaña **GPS de campo** para usar el dispositivo como un GPS
de trabajo forestal: obtener la posición actual, mostrar coordenadas geográficas y UTM,
grabar tracks, calcular superficies por polígono, guardar puntos/waypoints, generar
formularios de campo con datos dasométricos y conservar todo **sin conexión** con
sincronización a **Supabase**.

La pestaña vive dentro de **Mapa** con dos pestañas superiores:

- **Mapa**: el visor Leaflet existente (rodales, límites, autorizaciones, GPS, rutas).
- **GPS de campo**: panel de instrumento GPS, grabación y registros.

En el mapa se dibujan los tracks, polígonos y puntos guardados; al tocar **Ver en mapa**
en un registro, se abre la pestaña Mapa y se encuadra esa geometría.

## 1.1 Diseño integrado con mapa (v3.38)

La pestaña **GPS de campo** integra un **mapa Leaflet** propio en la parte superior y un panel
desplazable debajo, dentro de una vista de altura fija para que el mapa permanezca visible
mientras se usan los controles (sin solaparse con ellos):

- **Capas base:** **Satélite**, **Calles** y **Terreno** (curvas de nivel/relieve de
  OpenTopoMap). La capa elegida se recuerda en `localStorage['rodal.gps.base']`.
- **Controles del mapa:** activar/detener GPS, centrar en la posición actual y ajustar la
  vista a todos los registros.
- **Dibujo manual directamente en el mapa:** herramientas **Polígono**, **Línea** y
  **Punto** (`gps-draw-start`). Cada toque en el mapa agrega un vértice; la barra de
  dibujo muestra puntos, distancia, superficie y perímetro en vivo, con **Deshacer**,
  **Finalizar** y **Cancelar**. Al finalizar se abre el mismo formulario GPS con la
  geometría manual (polígono, track/línea o punto) y se guarda igual que una captura con
  GPS. La barra de estado sobre el mapa indica el avance del dibujo.
- **Grabación con GPS visible en el mapa:** al iniciar un track o polígono con el GPS
  activo, los puntos y la geometría se dibujan en vivo sobre el mapa junto con el marcador
  de posición y su círculo de precisión.
- **Registros guardados:** los tracks, polígonos y puntos existentes se dibujan en el mapa
  de la pestaña; al guardar/editar/eliminar se refrescan las capas.
- Los botones de grabación con GPS y los formularios siguen en el panel desplazable
  inferior, de modo que el mapa y el control de grabación se ven simultáneamente.

## 1.2 Mapa del rodal en la captura manual de marqueo (v3.38)

La pestaña **Marqueo** de un rodal programado integra ahora un **mapa del rodal** fijo en la
parte superior y el panel de captura desplazable debajo:

- **Capas base:** Satélite, Calles y **Terreno** (curvas de nivel topográficas); preferencia
  guardada en `localStorage['rodal.marqueo.base']`.
- **Polígono del rodal** resaltado en ámbar, límite del predio y rodales hermanos como
  referencia; se encuadra automáticamente al abrir.
- **Marcador GPS en vivo** con precisión y aviso de estado: *Dentro del rodal* o *GPS fuera
  del rodal (a X m)*; botón para centrar en la posición y ajustar al rodal, además de abrir
  el mapa completo.
- **Marcas georreferenciadas:** cada árbol capturado con GPS se dibuja como punto del color
  de su grupo; al tocarlo muestra DAP, altura y volumen.
- **Espacio optimizado:** la barra de modo, el panel de avance y los pasos de captura
  (especie/grupo, diámetro, altura) se compactan y desplazan en su propio panel bajo el
  mapa, manteniéndolo visible durante el recorrido dentro del rodal.

### 1.3 Puntero preciso y zoom automático (v3.40)

- **Puntero de precisión:** el mapa de **GPS de campo** usa `cursor: crosshair` en lugar de la mano/pan de Leaflet (también mientras se arrastra), para colocar vértices y puntos con mayor precisión.
- **Zoom automático al activar el GPS:** al encender el GPS, cuando llega la primera posición el mapa se centra en ella y aplica zoom 17 automáticamente. Si el GPS ya estaba activo al abrir la pestaña, el mapa también encuadra la posición. Después del encuadre automático se respeta el zoom manual del usuario en las lecturas siguientes.
- **Validación:** `gps-mapa-puntero-zoom-test.mjs`; sin cambios de esquema SQL.

## 2. Panel de posición GPS

Con el botón **Activar GPS** la app usa `navigator.geolocation.watchPosition` con alta
precisión (`enableHighAccuracy`, `maximumAge: 2000`, `timeout: 20000`) y actualiza en vivo:

- Latitud y longitud decimales (WGS84, 7 decimales).
- Coordenadas geográficas en grados, minutos y segundos (DMS).
- **UTM**: zona y banda, hemisferio, Este y Norte en metros (conversión WGS84→UTM).
- Precisión (± m), altitud (m), velocidad (km/h) y rumbo (grados y punto cardinal).
- Hora de la última lectura y aviso cuando la precisión es baja (> 30 m).

Acciones: **Copiar** coordenadas (Geo + UTM al portapapeles), **Ver mapa** (centra el
mapa en la posición) y **Detener**. El GPS se comparte con el visor Mapa y con el ruteo
del marqueo; si se detiene en una pestaña se refleja en la otra.

## 2.1 Go To y brújula para guiar al destino (v3.47)

La pestaña **GPS de campo** agrega la tarjeta **Ir a coordenada (Go To)** con:

- **Entrada en tres formatos:**
  - **Geográficas decimales:** `29.2380, -108.1830`, `N 29.238 W 108.183`, con o sin etiquetas `lat`/`lon`.
  - **Grados, minutos y segundos (DMS):** `29°14'52.8"N 108°10'22.8"W` o `29 14 52.8 N 108 10 22.8 W`.
  - **UTM con zona y región/hemisferio o banda:** `13N 487123 3234567`, `12R 774748 3238776`, `Zona 13N E 487123 N 3234567`. Convierte a WGS84 con `utmToLatLng` y valida zona 1–60, este/norte y rangos geográficos.
- **Destino activo:** muestra la coordenada en **decimal**, **DMS** y **UTM** (zona/banda/hemisferio), guarda el destino en `localStorage['rodal.gps.go.v1']` para que persista al recargar y permite **Ver mapa** o **Quitar**.
- **Dirección en pantalla:** calcula distancia (haversine) y rumbo inicial (`bearingDeg`) desde la posición GPS actual; muestra **Rumbo al destino** (grados y cardinal), **Distancia**, y una guía grande (**Avanza de frente**, **Gira a la derecha**, **Gira a la izquierda**, **Da vuelta atrás** o **Llegaste al destino**) según la orientación del dispositivo.
- **Brújula:** botón **Activar brújula** que solicita permiso en iOS (`DeviceOrientationEvent.requestPermission`) y escucha `deviceorientationabsolute` / `deviceorientation` (`webkitCompassHeading` o `alpha`); la rosa gira con la orientación del dispositivo y la aguja ámbar apunta al rumbo relativo del destino. Sin brújula activa, la rosa queda con el **norte fijo** y la guía usa el rumbo cardinal. La actualización se limita a ~12 Hz para no saturar la batería.
- **Mapa GPS:** dibuja un marcador de destino, una línea punteada ámbar desde la posición actual y encuadra ambos puntos al fijar el destino; el marcador tiene popup con decimal/DMS/UTM y distancia/rumbo.
- **Validación:** nueva prueba `gps-go-brujula-test.mjs` (Edge/Playwright 390×844): tarjeta Go To, parser decimal/DMS/UTM/N-O-S-E, destino en tres formatos, distancia/rumbo/guía, brújula con evento `deviceorientation` absoluto (90° y alineado al destino), error de entrada inválida, quitar destino, marcador/línea en mapa y persistencia tras recargar. Sin cambios SQL.

## 3. Grabación de tracks y superficies

### 3.1 Track

**Grabar track** inicia una grabación que agrega automáticamente un punto cuando el
dispositivo se desplaza al menos **5 m** respecto al punto anterior (máximo 5,000 puntos).
El panel muestra puntos, distancia acumulada, tiempo transcurrido y ofrece:

- **Pausar / Reanudar** (el tiempo pausado no cuenta).
- **Marcar punto** (agrega la lectura actual como punto aunque no se haya superado el
  umbral).
- **Deshacer** (quita el último punto).
- **Finalizar y guardar** (abre el formulario de registro).
- **Descartar** (con confirmación).

### 3.2 Polígono y cálculo de superficie

**Medir superficie** graba un polígono. Se puede recorrer el contorno caminando (captura
automática cada **2.5 m**) y/o pulsar **Agregar vértice** en cada esquina. Mientras se
graba se muestra en vivo:

- Número de vértices, distancia recorrida y tiempo.
- **Superficie** en hectáreas y m² (fórmula geodésica sobre anillo WGS84).
- **Perímetro** en metros (suma de distancias geodésicas, cerrando el último vértice con
  el primero).

Para guardar se requieren al menos 3 vértices y superficie válida. El polígono se cierra
automáticamente al generar la geometría `Polygon`.

### 3.3 Punto / waypoint y formulario de campo

- **Guardar punto GPS** toma la posición actual y abre el formulario para nombrar el
  punto, elegir actividad, predio, rodal, responsable, notas y datos forestales
  opcionales.
- **Nuevo formulario** crea un registro de campo sin geometría para documentar
  observaciones (sanidad, muestreo, recorrido, etc.).

El formulario incluye:

| Campo | Uso |
| --- | --- |
| Nombre del registro | Identificación (obligatorio) |
| Tipo | Track, Polígono, Punto o Formulario |
| Actividad | Reconocimiento, deslinde/lindero, muestreo, monitoreo, aprovechamiento, sanidad, incendio, plantación, camino/brecha, agua u otro |
| Responsable | Se recuerda en el dispositivo para el siguiente registro |
| Predio / Rodal | Listas enlazadas; al elegir predio se cargan sus rodales |
| Fecha y hora | Editable, por omisión la del registro |
| Coordenadas | Latitud/longitud editables para puntos; precisión GPS |
| Notas de campo | Observaciones libres |
| Datos forestales | Especie, DAP (cm), altura (m), estado/salud, cobertura (%) y observaciones técnicas |

Al finalizar una grabación activa, el formulario muestra un resumen con puntos,
distancia, tiempo y —si es polígono— superficie y perímetro antes de guardar.

## 4. Ficha / formulario imprimible

Cada registro guardado tiene el botón **Ficha**, que abre un **Formulario GPS de campo**
con todos los datos, coordenadas Geo/UTM, superficie, perímetro, datos forestales,
notas y listado de puntos. Desde la hoja se puede:

- **Descargar HTML** (archivo independiente listo para archivar o imprimir).
- **Imprimir / PDF** (abre una ventana con la ficha y llama a imprimir).
- **Exportar GPX** del registro.

## 5. Registros guardados y exportación

La tarjeta **Registros GPS guardados** muestra:

- Resumen: total de registros, tracks, polígonos y superficie total en hectáreas.
- Búsqueda por nombre, actividad, especie, notas, predio o rodal.
- Filtros: **Todos, Tracks, Polígonos, Puntos, Formularios**.
- Por registro: nombre, tipo, actividad, predio/rodal, fecha, responsable, métricas
  (distancia, tiempo, superficie, perímetro o UTM), datos forestales y notas.
- Acciones: **Ver en mapa**, **Ficha**, **Editar** y **Eliminar** (con confirmación).

Exportaciones globales:

- **GPX**: waypoints para puntos, tracks para tracks y polígonos.
- **GeoJSON**: `FeatureCollection` con las geometrías y todos los atributos.
- **CSV**: una fila por registro con coordenadas, UTM, superficies y datos forestales.

El borrador de la grabación activa se conserva en
`localStorage['rodal.gps.rec.v1']`; si se recarga la página se recupera. Al cerrar
sesión se limpia el GPS activo y el borrador.

## 6. Almacenamiento local y Supabase

### 6.1 Estado local

Los registros viven en `db.gps` dentro del estado offline (`localStorage['rodal.marqueo.v1']`
con respaldo IndexedDB si se llena). Forma de cada registro:

```json
{
  "id": "gps-…",
  "tipo": "track | poligono | punto | formulario",
  "nombre": "Polígono brecha norte",
  "actividad": "deslinde",
  "predioId": "…",
  "rodalId": "…",
  "responsable": "…",
  "notas": "…",
  "fecha": "ISO",
  "creado": "ISO",
  "actualizado": "ISO",
  "geom": { "type": "Polygon | LineString | Point", "coordinates": [] },
  "puntos": [{ "lat": 0, "lng": 0, "acc": 8, "alt": null, "speed": null, "heading": null, "ts": "" }],
  "distanciaM": 92.3,
  "duracionS": 120,
  "areaHa": 0.0973,
  "perimetroM": 124.9,
  "metadata": { "especie": "", "dap": null, "altura": null, "salud": "", "coberturaPct": null, "observaciones": "" },
  "creadoPor": "uuid",
  "color": "#c98a2e"
}
```

`normalize()` valida y completa registros antiguos o incompletos y recalcula geometría,
distancia, perímetro y superficie si faltan.

### 6.2 Sincronización colaborativa

- `buildManifest()` incluye `gps` por registro (hash individual) y `mergeStates()` lo
  mezcla en tres vías igual que predios/rodales: cambios en registros distintos se
  combinan solos; si dos personas editan el mismo registro, se pide elegir.
- `cloudPushRaw()` envía `gps` dentro del payload de `rodal_sync`.
- La app funciona sin conexión; al recuperar internet el registro se sincroniza con el
  resto del estado.

### 6.3 Tabla `rodal_gps_registros`

`schema.sql` agrega la tabla normalizada:

```sql
create table if not exists public.rodal_gps_registros (
  user_id uuid not null references auth.users(id) on delete cascade,
  workspace text not null default 'principal',
  id text not null,
  tipo text not null default 'punto',
  nombre text not null default '',
  actividad text not null default '',
  predio_id text,
  rodal_id text,
  responsable text not null default '',
  notas text not null default '',
  fecha timestamptz,
  creado timestamptz,
  actualizado timestamptz,
  geom jsonb,
  puntos jsonb not null default '[]'::jsonb,
  distancia_m numeric,
  duracion_s numeric,
  area_ha numeric,
  perimetro_m numeric,
  metadata jsonb not null default '{}'::jsonb,
  creado_por uuid,
  color text,
  updated_at timestamptz not null default now(),
  primary key (user_id, workspace, id)
);
```

- `rodal_sync` inserta/actualiza filas desde `v_final->'gps'`, conserva las geometrías y
  metadatos, y borra las filas que ya no existen en el estado combinado. Devuelve el
  conteo `gps` en la respuesta.
- **Permisos por rol y predio:** `admin`/propietario y `Responsable Técnico` con todos
  los predios manejan el estado completo; un técnico restringido solo reemplaza los
  registros de sus predios permitidos (o sin predio) y conserva los demás; un
  `Auxiliar de campo` puede registrar/editar tracks, polígonos y puntos de sus predios
  permitidos o generales, sin tocar predios, autorizaciones ni configuración.
- **`rodal_filtrar_estado`** filtra `gps` en `rodal_estado`: un miembro ve los registros
  de sus predios asignados y los registros generales (sin predio), nunca los de predios
  ajenos.
- **RLS (`rodal_puede_gps` + política `rodal_gps_registros_miembro`):** lectura directa
  solo para miembros activos, limitada a sus predios asignados o registros generales;
  sin DML directo (solo vía RPC `rodal_sync`). La sección final de permisos otorga
  acceso a `service_role` para las Edge Functions.

> Después de actualizar la app, vuelve a ejecutar `supabase/schema.sql` completo en
> **SQL Editor** para crear `rodal_gps_registros`, actualizar `rodal_sync`,
> `rodal_filtrar_estado` y las políticas RLS.

## 7. Pruebas

- **`mapas-gps-marqueo-test.mjs`** (nueva, Edge/Playwright 390 × 844): mapa del rodal fijo
  en la captura de marqueo con capas Satélite/Terreno/Calles, aviso *Dentro del rodal*,
  captura de marca con lat/lng y marcas dibujadas; mapa GPS con capas, dibujo manual de
  polígono/línea/punto por clics en el mapa con superficie/distancia en vivo, formulario y
  guardado; grabación GPS dibujada en vivo; sin errores JS ni desbordes.
- **`gps-go-brujula-test.mjs`** (nueva, Edge/Playwright 390 × 844): Go To en decimal/DMS/UTM, brújula con orientación absoluta, dirección/distancia/guía, marcador y línea en mapa, persistencia.
- **`gps-campo-test.mjs`** (Edge/Playwright 390 × 844): pestañas Mapa/GPS, mapa
  Leaflet conservado, panel GPS con geolocalización simulada (Geo, DMS, UTM, precisión,
  altitud y velocidad), grabación de polígono por 4 vértices (superficie ≈ 0.097 ha),
  pausa/reanudar, formulario final con resumen, selección de predio/rodal, datos
  forestales, track con distancia y LineString, punto GPS con coordenadas y DAP, nuevo
  formulario, filtros/búsqueda, ficha imprimible y descarga HTML, exportaciones GPX,
  GeoJSON y CSV, edición, eliminación, persistencia al recargar, capas en el mapa y
  entrada en el manifiesto de sincronización.
- **`schema-gps-test.mjs`** (nueva, PGlite): ejecución idempotente del esquema,
  `rodal_sync` inserta/actualiza/limpia `rodal_gps_registros`, conserva atributos y
  creador, filtra `rodal_estado` por predio para un miembro de campo, conserva registros
  ajenos al sincronizar como campo y aplica RLS directa.
- Regresiones: `cloud-sync-test.mjs`, `login-test.mjs`, `roles-panel-test.mjs`,
  `ajustes-panel-test.mjs`, `usuarios-supabase-test.mjs`, `schema-usuarios-test.mjs`,
  `schema-acceso-test.mjs`, `schema-v325-test.mjs` y la suite general.

## 8. Límites y recomendaciones de campo

- El GPS del navegador requiere **HTTPS o localhost** y permiso de ubicación del
  dispositivo; la precisión depende del cielo visible y del hardware. La app avisa
  cuando la precisión supera 30 m.
- Para superficies precisas, usar el modo polígono con vértices en las esquinas o un
  recorrido cerrado y revisar la precisión mostrada; no usar lecturas con precisión muy
  baja como única referencia.
- Los registros se sincronizan con el espacio de trabajo de Supabase; un registro sin
  predio se comparte como registro general del espacio.
- El borrador activo se conserva en el dispositivo hasta finalizar o descartar la
  grabación.
