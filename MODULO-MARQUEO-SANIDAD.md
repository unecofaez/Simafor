# Módulo Marqueo, ruta GPS y sanidad forestal

**Fecha de incorporación:** 29 de diciembre de 2026  
**Estado:** implementado y validado en la versión **3.35** y actualizado en la **3.45** (caché `controlforestal-v93`)  
**Ámbito:** `forestal-pwa` · menú principal **Marqueo**, resumen del predio, fotografía de evidencia de fauna y ficha de sanidad forestal alineada a las metodologías de plagas y enfermedades forestales de la CONAFOR.  
**Carácter:** herramienta independiente de apoyo. **No es un formato oficial de la SEMARNAT ni de la CONAFOR.**

---

## 1. Propósito y alcance

La versión **3.25** integra cuatro mejoras de campo:

1. La información de **polígono autorizado** y **origen y trazabilidad** del oficio
   (superficies, vértices, datum/zona, botones de mapa/KML/mapas del área, origen,
   resolutivo, fecha de carga) se muestra en el **resumen del predio**, inmediatamente
   después de la tarjeta de autorización.
2. Un nuevo menú principal **Marqueo** que vincula **predio**, **anualidad** y **rodales
   autorizados**, con botón **Iniciar marqueo** y ruta GPS al **rodal más cercano**
   mostrando **distancia y rumbo** en pantalla y en el mapa.
3. **Fotografía de evidencia** en el registro de fauna/incidencias, con captura desde la
   cámara, vista previa, almacenamiento comprimido y visualización posterior.
4. **Monitoreo de sanidad forestal** dentro del marqueo, con una **ficha de registro**
   de campo basada en las metodologías de muestreo y registro de plagas y enfermedades
   forestales de la CONAFOR, guardada en el rodal y exportable.

Todo funciona **sin conexión** una vez cargada la app; la sincronización con Supabase es
opcional y usa la misma cola y mezcla de tres vías existente.

---

## 2. Resumen del predio: polígono autorizado y trazabilidad

En la ficha del predio (`route.name = 'predio'`) el orden es:

1. Cabecera del predio (municipio, superficie, límite, **UMAFOR**, rodales, volúmenes).
2. **UMAFOR y modelos de volumen** (`predioVolumenCardHTML`, `#predio-umafor-card`): UMAFOR
   detectada/guardada (clave, nombre, entidad), modelos SiBiFor disponibles de la UMAFOR,
   modo de cálculo del volumen marcado y botones **Fórmula + coeficiente** / **Modelos
   SiBiFor** / **Ver SiBiFor** / **Editar UMAFOR** (el modo solo lo cambian Admin o
   Responsable Técnico).
3. **Autorización SEMARNAT** (tarjeta compacta con oficio, resolutivo, vigencia, turno,
   ciclo, clave, volumen, especies y botones **Mapa**, **Validar rodales**,
   **Ver autorización**, **Reimportar oficio**, **SQL**).
4. **Polígono autorizado** (`#predio-poligono-autorizado`): superficie calculada del
   polígono, superficie oficial, número de vértices, datum/zona y botones **Ver en el
   mapa**, **Descargar KML** y **Mapas del área**.
5. **Origen y trazabilidad** (`#predio-origen-trazabilidad`): origen (QR, PDF, texto o
   captura manual), resolutivo, fecha de carga, vértices y observaciones si existen.
6. **Resumen por anualidad**, control de la clave, rodales y acciones del predio.

La función `predioAuthPolygonTraceHTML(p, auth)` genera estas dos secciones y se
inserta con `predioAuthCard(...) + predioAuthPolygonTraceHTML(...)` en `viewPredio()`.
La vista de autorización conserva la misma información y botones.

---

## 3. Menú principal Marqueo

### 3.1 Barra principal

La barra inferior queda con **seis accesos**:

**Predios · Marqueo · Mapa · Biodiversidad · Guía · Ajustes**

- **Marqueo** usa `data-action="nav-marqueo"` y `route.name = 'marqueo'`, con icono de
  bandera (`ICON.flag`). En pantallas de 412 px los seis accesos se ajustan con
  tipografía reducida y sin desborde horizontal.
- **Selección inicial del predio (v3.26):** al entrar, Marqueo **no** elige un predio
automáticamente ni inicia el GPS. Muestra solo la tarjeta `#marqueo-predio-picker` con el
selector `#marqueo-predio` («Selecciona un predio…») y la indicación de elegirlo. Al
elegir un predio se renderiza la vista, se intenta activar el GPS si no estaba activo
(`toggleGps()`) y se despliega la información en orden. Si se vuelve a «Selecciona un
predio…», se oculta la información, se limpia la anualidad/rodal y se detiene el GPS.
- Si al entrar ya había un predio seleccionado (por ejemplo al volver del mapa), se
  muestra directamente su información y se activa el GPS si hacía falta.

### 3.2 Contenido de la vista

- **Orden de despliegue (después de seleccionar el predio):** (1) tarjeta/sección **Predio**
  con el selector para cambiarlo; (2) tarjeta del predio con nombre, municipio/estado,
  superficie, anualidad base, autorización vinculada (oficio, resolutivo, vigencia,
  turno, ciclo) y botones **Información del predio** y **Ver autorización**; (3) sección
  **Anualidad y rodales autorizados**; (4) tarjeta de ruta/rodales y botón **Iniciar
  marqueo**. No se muestra nada de esto antes de elegir el predio.
- **Predio:** selector `#marqueo-predio` (con opción «Selecciona un predio…» y cada predio
  con municipio y número de rodales), tarjeta informativa y enlaces a ficha/autorización.
- **Anualidad:** selector `#marqueo-anualidad` con las anualidades del predio/oficio.
  Muestra el volumen del oficio para la anualidad, su superficie, número de rodales
  autorizados, volumen en rodales y especies del oficio con su volumen.
- **Rodales autorizados:** lista de rodales programados (`rodalProgramado(r)`) de la
  anualidad elegida, con número, nombre, superficie, volumen autorizado, marcado y
  porcentaje de avance. Cada uno muestra la distancia y el rumbo cuando hay GPS y
  permite elegirlo como destino o abrir su mapa.
- **Ruta y GPS:** tarjeta `#marqueo-route-card` con estado del GPS, destino
  (más cercano o seleccionado), **distancia** y **rumbo**, y botón **Ver ruta en el
  mapa**.
- **Iniciar marqueo:** botón `data-action="open-rodal" data-require-gps="1"`. Se
  habilita **únicamente** cuando `gpsInsideRodal(target)` es verdadero (GPS activo y
  posición dentro del polígono del rodal), la misma condición del popup del mapa.
  Si está fuera del rodal permanece deshabilitado y muestra el aviso correspondiente.

### 3.3 Cálculo del volumen marcado, UMAFOR y SiBiFor (v3.28)

- **UMAFOR del predio:** al guardar el predio con su límite, `umaforDetectGeometry()` usa
  la capa `umafor-geo.js` (`UMAFORES_2013`, 224 polígonos) y guarda `umafor`,
  `umaforNombre`, `umaforEntidad`. En el formulario del predio se muestra la detección y se
  puede corregir la clave; el nombre se autocompleta desde la capa.
- **Tarjeta de cálculo en Marqueo (`marqueoVolCardHTML`, `#marqueo-vol-card`):** muestra
  UMAFOR del predio, número de modelos SiBiFor de la UMAFOR, modelo aplicable a la
  especie/grupo seleccionado y botones **Fórmula + coeficiente** / **Modelos SiBiFor**
  (`data-action="vol-modo"`, solo habilitados para Admin/Responsable Técnico) y **Ver
  SiBiFor** (`nav-guia-sibifor`).
- **Modo de cálculo (`p.volModo`):**
  - `formula`: `volOf(d, h, g.coef) = (π/4)·(d/100)²·h·f` con el coeficiente del grupo.
  - `sibifor`: busca modelo de volumen de la UMAFOR del predio para la especie capturada
    (excluye ejemplos; prefiere **Vf** de fuste y si no hay usa **Vta** total);
    `sibiforCalcVolumen()` evalúa `vrtacc = a0·d^a1·h^a2`. Si no hay coincidencia o falla,
    aplica fórmula + coeficiente y lo avisa (`sin-modelo`).
- **Captura árbol por árbol:** las alturas muestran la vista previa con `calcTreeVol()`;
  al tocar la altura se guarda `m.vol` con el mismo cálculo y el toast añade
  `· SiBiFor <sp>` cuando aplicó un modelo. El resumen de libreta (`resumenRowVol`), las
  estadísticas, el CSV, el control de anualidades y `informe.html` usan el modo del predio.
- **Cambio de modo:** `recalcPredioVolumes(p, true)` recalcula las marcas existentes del
  predio al alternar Fórmula/SiBiFor y al guardar el predio; al cambiar modelos SiBiFor solo
  se recalculan los predios en modo SiBiFor.
- **UMAFOR 1005:** la app incluye los 16 modelos Vf/Vta de 8 especies (Quiñonez-Barraza,
  INIFAP 2015); un predio dentro de 1005 queda por defecto en modo SiBiFor. Detalle en
  [`MODULO-SIBIFOR.md`](MODULO-SIBIFOR.md).

### 3.4 Cálculo de la ruta, distancia y rumbo

- **Rodal más cercano:** entre los rodales autorizados con geometría de la anualidad
  elegida se calcula el punto más cercano de cada polígono a la posición GPS
  (`geometryClosestPoint`). Si el GPS está dentro de un rodal, la distancia es `0 m`
  y ese rodal es el destino.
- **Distancia:** distancia geodésica (haversine) de la posición GPS al punto más
  cercano del polígono, en metros o kilómetros (`distanciaTexto`).
- **Rumbo:** rumbo inicial en grados y punto cardinal de 8 direcciones
  (`rumboTexto`: N, NE, E, SE, S, SO, O, NO), por ejemplo `90° E`.
- **Ruta en el mapa:** `openMarqueoRouteMap()` abre
  `route = { name: 'mapa', predioId, rutaRodalId }`. El mapa:
  - resalta el rodal destino y encuadra el conjunto GPS + rodal (`fitMap`);
  - dibuja una polilínea discontinua ámbar desde la posición actual al punto más
    cercano del rodal y un marcador de llegada (`renderMapRoute`);
  - muestra una etiqueta permanente sobre la línea con rodal, distancia y rumbo;
  - reemplaza la tarjeta GPS por la **tarjeta de ruta** (`mapRoutePanelHTML`) con
    distancia, rumbo, **Iniciar marqueo** (habilitado solo dentro del rodal),
    **Volver a Marqueo**, **Centrar GPS** y **Activar/Detener GPS**.
- **Límite:** la ruta es una **línea directa geométrica** al punto más cercano del
  rodal; no es un ruteo por caminos ni carreteras (la app es offline). El texto de la
  interfaz lo indica. El GPS requiere HTTPS o localhost.

### 3.4.1 Ruta por vías de comunicación (v3.33)

- **Trazado:** con GPS fuera del rodal, `fetchRoadRoute` consulta OSRM/OpenStreetMap
  (`router.project-osrm.org` y respaldo `routing.openstreetmap.de`, perfil driving) desde
  la posición actual al punto más cercano del rodal; devuelve geometría GeoJSON,
  distancia por carretera y duración.
- **Mapa:** `renderMapRoute` dibuja la polilínea real (sin línea recta) y ajusta el
  encuadre; las tarjetas de Marqueo y del mapa muestran distancia por carretera, tiempo
  estimado y rumbo.
- **Caché y fallback:** hasta 24 rutas por 30 días en `localStorage['rodal.rutas.v1']`;
  sin conexión o con error muestra aviso y una línea directa de respaldo, con botón
  **Recalcular ruta**. Las coordenadas se envían al servicio público solo al trazar.
- **Sin conexión (v3.34):** `rutas-offline.js` descarga previamente las vías OSM del
  área del predio por Overpass y las guarda en IndexedDB (`rodal-rutas-offline`); en
  **Ajustes → Datos → Caminos para ruta sin conexión** se descargan, actualizan o
  borran por predio o todos. Sin red (o si OSRM falla) `RUTAS_OFFLINE.routeOffline`
  ejecuta Dijkstra sobre el grafo local y devuelve polilínea, distancia y duración
  reales; el mapa, Marqueo y el panel indican «Ruta por caminos sin conexión
  (OpenStreetMap descargado)». Si no hay grafo descargado, avisa y usa la línea directa
  de respaldo.
- **Pruebas:** `ruta-caminos-test.mjs` (OSRM simulado, polilínea de 6 puntos, 8.50 km,
  15 min, caché, fallback offline/error y recálculo) y `rutas-offline-test.mjs`
  (descarga Overpass simulada, IndexedDB, ruta sin red por grafo local, borrado y
  respaldo sin grafo).

### 3.5 Manejo forestal del rodal (v3.29)

- **Campos:** cada rodal guarda `metodoManejo` (MMOBI, MDS, SICODESI, SICOSUP, SISISE, SISCOMA, mixto u otro) y `tratamientoSilvicola` (selección, regeneración con árboles padres, liberación con preaclareo, aclareos 1.º–4.º, saneamiento, matarrasa, no corta u otro).
- **Formulario (`rodalForm`):** selectores `metodo_manejo` y `tratamiento_silvicola` con la caja `#rodal-manejo-info` (`manejoInfoHTML`) que describe el método y muestra **Marcar / Dejar / Ojo** del tratamiento; se actualiza al cambiar los selectores y se guarda al crear o editar el rodal.
- **Ficha del rodal (`manejoRodalCardHTML`, `#rodal-manejo-card`):** tarjeta visible en todas las pestañas del rodal con método, tratamiento, criterio resumido y botón a la guía; si faltan, invita a editar el rodal. El listado de rodales añade `Manejo: MDS · …` y `informe.html` muestra método y tratamiento en portada y sección 1.
- **Guía:** la pestaña **Manejo forestal** (`guiaManejoHTML`, `#guia-manejo`) resume SiPlaFor, los métodos aplicados en México, los tratamientos (qué marcar y qué dejar) y pasos de campo. Detalle en [`MODULO-MANEJO-FORESTAL.md`](MODULO-MANEJO-FORESTAL.md).

### 3.6 Captura de marqueo optimizada y popup con tratamiento (v3.30)

- **Captura optimizada:** en `tabMarqueo()` el orden es modo de captura → panel de avance → cuerpo de captura (`treeBody`: especies/grupo, categoría diamétrica y altura; o matriz de resumen). Las tarjetas de apoyo (`marqueoVolCardHTML`, `geoHTML`, `sanidadEntry` y `manejoRodalCardHTML`) pasan después de la captura; en la vista del rodal la tarjeta de manejo se muestra en las demás pestañas y en Marqueo al final. Las categorías diamétricas quedan visibles en la primera pantalla móvil (390 × 844) y se reduce el desplazamiento para marcar.
- **Popup del mapa (`popupHTML`):** la ficha del rodal en el mapa agrega la fila **Tratamiento silvícola** (`data-pop-tratamiento`) con el nombre del tratamiento guardado o «Sin especificar», tanto en rodales programados como no programados.
- **Guía:** la pestaña **Manejo forestal** tiene 15 esquemas SVG (`manejo-arte.js`) y un apartado específico de selección (`#manejo-seleccion`) con ejemplos, semáforo, estructura De Liocourt y selección en grupos.
- **Pruebas:** `manejo-forestal-test.mjs` verifica el popup, los 15 esquemas, el apartado de selección y que las categorías diamétricas estén antes de las tarjetas de apoyo y visibles en la primera pantalla.

### 3.7 Exportación del informe a Excel (v3.32)

- El informe (`informe.html`) agrega el botón **Exportar Excel** (`#excelbtn`); el
  generador `informe-xlsx.js` (JSZip precacheado) construye un `.xlsx` OOXML válido sin
  conexión con una hoja por cada sección del informe más una hoja **Índice**.
- Cubre informe por rodal, por marqueo parcial, por anualidad, consolidado por
  anualidades y respaldo de la autorización; incluye tablas, KPI, textos, firmas, datos
  de gráficas/croquis, estilos, celdas combinadas, formato numérico y anchos de columna.
- Descarga como `Informe_MRV_<predio>_<tipo>_<fecha>.xlsx`. El archivo se validó con
  `informe-excel-test.mjs` y se abrió en LibreOffice Calc. Sin cambios de esquema.

### 3.8 Estado y datos

`ui.marqueoPredio`, `ui.marqueoAnualidad` y `ui.marqueoRodalId` conservan la selección;
`route.rutaRodalId` identifica el destino en el mapa. `marqueoContext()` devuelve
`p: null` mientras `ui.marqueoPredio` esté vacío o no tenga rodales (no auto-selecciona el
primero). Al elegir un predio se limpian anualidad y rodal; al cambiar predio o anualidad
se limpia el rodal seleccionado y se recalcula el más cercano. La selección del predio se
conserva al salir y volver (salvo que se elija la opción vacía). La actualización en vivo corre en `onGps`, `onGpsError` y `toggleGps` mediante
`updateMarqueoLive()`, `renderMapRoute()` y `updateGpsCard()`.

---

### 3.9 Captura en campo con vista dividida (v3.41)

- **Modo de captura arriba:** el selector **Árbol por árbol / Resumen de libreta** se muestra en la parte superior de la vista de captura.
- **Columna izquierda — teclado de captura:** especie/grupo autorizado, categorías diamétricas (4 columnas), categorías de altura (3 columnas), revertir/informe y, al final del desplazamiento, cálculo de volumen, sanidad y manejo. El panel tiene desplazamiento propio para no mover el mapa.
- **Columna central — barra de avance vertical:** porcentaje, pista vertical con relleno proporcional (`role="progressbar"`), volumen marcado/autorizado y número de árboles; se actualiza automáticamente al capturar cada árbol.
- **Columna derecha — mapa del rodal:** el mapa ocupa toda la altura disponible, con capas Satélite/Calles/Terreno, GPS en vivo, marcas georreferenciadas, controles de GPS/centrar/zoom/abrir mapa y overlay compacto.
- **Resumen de libreta:** conserva su editor y también muestra el selector de modo arriba, seguido del mapa y del editor desplazable.
- **Validación:** `marqueo-captura-campo-test.mjs` (760×900 y 390×844) y regresiones `mapas-gps-marqueo-test.mjs`, `resumen-libreta-test.mjs`, `resumen-matriz-test.mjs`, `especies-anualidad-test.mjs` y `no-programado-test.mjs`. Sin cambios SQL.

### 3.12 Zoom a rodales desde Rodales autorizados y filtros del mapa (v3.45)

- **Rodales autorizados:** cada `marqueo-rodal-item` agrega `data-action="marqueo-zoom-map"` (**Zoom**) y conserva `data-action="marqueo-route-map"` (**Ruta**). **Zoom** abre `Mapa` con `rodalId` (sin ruta de marqueo) para encuadrar el polígono y mostrar su popup; la tarjeta del rodal destino agrega **Zoom al rodal** además de **Ver ruta en el mapa**.
- **Filtros del mapa:** los cambios de Predio, Anualidad, Rodal, Estado y búsqueda ejecutan `refreshMapFilters()` + `fitMap()` para encuadrar los rodales visibles; el panel de filtros agrega el botón **Zoom** (`data-action="map-zoom-results"`) que cierra el panel y reencuadra los rodales filtrados.
- **Geoportal:** ver [`MODULO-GEOPORTAL.md`](MODULO-GEOPORTAL.md) para capas de polígonos PostGIS/Ellipsis/Predios importados.
- **Validación:** `marqueo-zoom-filtros-test.mjs` (nuevo) y regresiones de marqueo, mapas GPS y no programado en verde. Sin cambios SQL adicionales para el zoom.

### 3.11 Zoom, consulta e información del rodal (v3.44)

- **Popup del mapa general:** agrega **Zoom al rodal** y **Consultar** (en rodales no programados, **Zoom al rodal** y **Ver rodal**), manteniendo **Abrir marqueo** bloqueado sin GPS o fuera del rodal.
- **Modo consulta:** `route.consulta` abre la ficha del rodal con banner **Modo consulta · sin captura**; los controles de captura y edición se deshabilitan y **Activar captura** solo se habilita con GPS activo y dentro del rodal.
- **Mapa de captura:** el polígono del rodal responde al señalar (etiqueta con superficie y volumen autorizado) y al tocar (hoja con avance, superficie, anualidad, tratamiento, existencias, árboles y acciones **Zoom al rodal**, **Consultar**, **Mapa**). El botón de zoom del encabezado enfoca el polígono.
- **Validación:** `zoom-rodal-consulta-test.mjs`; regresiones de mapas, GPS, rodal no programado y captura en verde. Sin cambios SQL.

### 3.10 Resumen de libreta dividido y matriz automática (v3.43)

- **Vista común con scroll:** `.rodal-compact.marqueo-capture` tiene desplazamiento vertical; arriba el modo de captura, luego el bloque dividido de captura (`.capture-split`) y debajo `.capture-rest` a todo el ancho con Cálculo de volumen, Sanidad y Manejo.
- **Árbol por árbol:** izquierda teclado de especies/Ø/altura, centro barra vertical de avance y derecha mapa del rodal. Debajo, **Matriz automática de captura**: filas Ø × columnas altura con las capturas del marqueo activo, totales, total de árboles/volumen y desglose por grupo. El botón **Guardar / editar desde la matriz** abre la matriz editable de resumen de libreta precargada desde las marcas; al guardar se conservan las marcas individuales.
- **Resumen de libreta:** vista dividida en mitades: matriz editable a la izquierda (con pestañas por especie/grupo y celdas editables) y mapa del rodal a la derecha; avance y Cálculo de volumen debajo a todo el ancho y con desplazamiento vertical.
- **Validación:** `marqueo-matriz-auto-test.mjs` (matriz automática, celdas, totales, botón y guardado, mitades resumen/mapa, scroll hasta Cálculo de volumen); regresiones de marqueo y resumen en verde. Sin cambios SQL.

## 4. Fotografía de evidencia en fauna

### 4.1 Interfaz

En el formulario compartido de fauna (pestaña **Fauna** del rodal, módulo
**Biodiversidad**, ficha precargada desde NOM-059) se agregó la sección **Fotografía
de evidencia**:

- botón **Tomar fotografía** (`input type="file" accept="image/*" capture="environment"`);
- vista previa inmediata de la imagen procesada;
- botón **Quitar foto**;
- estado del procesamiento y aviso de que la foto se guarda como evidencia.

En el listado de registros (rodal y Biodiversidad) se muestra una miniatura; al
tocarla se abre la fotografía en un visor a tamaño completo (`openEvidenceSheet`).
En el CSV de biodiversidad se agregó la columna final `foto_evidencia` (`sí` o vacío).
El respaldo JSON, IndexedDB y la sincronización conservan la imagen.

### 4.2 Procesamiento y campo nuevo

- `imageFileToDataUrl()` abre la imagen (incluidas fotos grandes de iPhone),
  la reduce al lado mayor de **1280 px**, pinta fondo blanco y la convierte a
  **JPEG con calidad 0.72**. Así se evita agotar `localStorage`/IndexedDB con fotos
  de 12/48 MP.
- El registro de fauna (`normalizeFauna`) agrega el campo **`foto`** con la cadena
  `data:image/jpeg;base64,...` (vacío si no hay evidencia).
- Mientras se procesa la foto se deshabilita temporalmente el botón de guardar para
  no perder la evidencia.
- En Supabase se agregó la columna `rodal_fauna.foto text` y el RPC `rodal_sync` la
  inserta/actualiza.

---

## 5. Sanidad forestal dentro del marqueo

### 5.1 Ubicación

La vista del rodal tiene cinco pestañas:

**Marqueo · Resumen · Marqueos · Fauna · Sanidad**

Además, en la pestaña **Marqueo** aparece una tarjeta **Sanidad forestal** con el
número de fichas y un botón **Abrir / Ver fichas** que lleva a la pestaña **Sanidad**.
La pestaña **Sanidad** muestra métricas (fichas, superficie afectada, severas/muy
severas), una introducción con el enfoque CONAFOR, la lista de fichas con miniatura,
severidad, acción y fotografía, los botones **Nueva ficha de sanidad** y
**Exportar CSV**, y acciones de edición/eliminación.

### 5.2 Enfoque CONAFOR

La ficha se alinea con las metodologías de muestreo y registro de plagas y
enfermedades forestales de la CONAFOR:

- **Metodologías de muestreo:** muestreo dirigido (árboles con síntomas), muestreo
  sistemático (red o transecto), transecto lineal, parcelas circulares y diagnóstico
  visual rápido.
- **Unidad de muestreo:** número de sitios/parcelas, tipo (circular, cuadrada,
  transecto o no aplica) y radio/tamaño.
- **Población evaluada:** árboles evaluados y afectados; la **incidencia** se calcula
  automáticamente (`afectados / evaluados × 100`).
- **Daño:** superficie afectada (ha), severidad (leve, moderada, severa, muy severa),
  defoliación (%) y distribución (focal, grupal, dispersa, generalizada).
- **Agente y hospedante:** categoría (plaga, enfermedad, daño abiótico, no
  determinado), agente (defoliador, descortezador, barrenador, chupador, royas,
  marchitez, pudrición, cancro, mancha foliar, muérdago, abiótico, otro), nombre
  común/científico con sugerencias, especie afectada (hospedante), estrato
  (regeneración, latizal, fustal, mixto).
- **Signos y síntomas:** defoliación, clorosis, necrosis, cancros, exudados o resina,
  galerías o perforaciones, muerte apical, pudrición, muérdago visible, esporulación
  y otros.
- **Evidencia y acción:** presencia visible del agente, colecta de espécimen, acción
  principal (monitoreo, saneamiento, corta sanitaria, poda, control biológico,
  control químico, trampas, ninguna u otra), recomendaciones y observaciones.
- **Ubicación y evidencia fotográfica:** fecha y hora, técnico/brigada, latitud,
  longitud, altitud, precisión GPS, UTM calculada en pantalla y fotografía opcional.

> La ficha es una adaptación práctica para captura en campo; no sustituye los
> formatos oficiales que la autoridad o la CONAFOR soliciten.

### 5.3 Campos del registro (`r.sanidad[]`)

| Campo | Tipo | Descripción |
|---|---|---|
| `id` | texto | Identificador único del registro |
| `fecha` | ISO | Fecha y hora de captura |
| `hora` | texto `HH:MM` | Hora de campo |
| `tecnico` | texto | Técnico o brigada responsable |
| `categoria` | catálogo | `plaga`, `enfermedad`, `abiotico`, `no_determinado` |
| `agente` | catálogo | `defoliador`, `descortezador`, `barrenador`, `chupador`, `roya`, `marchitez`, `pudricion`, `cancro`, `mancha`, `muerdago`, `abiotico`, `otro` |
| `nombreAgente` | texto | Nombre común o científico |
| `especieAfectada` | texto | Hospedante |
| `estrato` | catálogo | `regeneracion`, `latizal`, `fustal`, `mixto` |
| `metodologia` | catálogo | `dirigido`, `sistematico`, `transecto`, `parcelas`, `diagnostico` |
| `sitios` | entero | Número de sitios/parcelas |
| `sitioTipo` | catálogo | `circular`, `cuadrada`, `transecto`, `no_aplica` |
| `sitioRadioM` | decimal | Radio o tamaño en metros |
| `arbolesEvaluados` | entero | Árboles evaluados |
| `arbolesAfectados` | entero | Árboles afectados |
| `incidenciaPct` | decimal 0–100 | Calculado si no se captura |
| `superficieAfectadaHa` | decimal | Superficie afectada en hectáreas |
| `severidad` | catálogo | `leve`, `moderada`, `severa`, `muy_severa` |
| `defoliacionPct` | decimal 0–100 | Defoliación observada |
| `distribucion` | catálogo | `focal`, `grupal`, `dispersa`, `generalizada` |
| `sintomas` | arreglo | Claves de `SANIDAD_SINTOMAS` (hasta 11) |
| `evidencia` | catálogo | `si`, `no`, `no_determinado` |
| `especimen` | catálogo | `si`, `no` |
| `accion` | catálogo | `monitoreo`, `saneamiento`, `corta_sanitaria`, `poda`, `control_biologico`, `control_quimico`, `trampas`, `ninguna`, `otra` |
| `recomendaciones` | texto | Prácticas sugeridas |
| `observaciones` | texto | Notas del sitio/rodal |
| `lat`, `lng` | decimal | Coordenadas WGS84 (opcionales) |
| `acc` | decimal | Precisión GPS en metros |
| `altitud` | decimal | Altitud en metros |
| `foto` | data URL JPEG | Fotografía de evidencia opcional |

`normalizeSanidad()` valida catálogos, números, coordenadas, síntomas y foto; calcula
la incidencia si faltó y descarta valores inválidos. Los catálogos están en
`SANIDAD_CATEGORIAS`, `SANIDAD_AGENTES`, `SANIDAD_AGENTE_CATEGORIA`,
`SANIDAD_METODOLOGIAS`, `SANIDAD_SITIO_TIPOS`, `SANIDAD_ESTRATOS`,
`SANIDAD_SEVERIDADES`, `SANIDAD_DISTRIBUCIONES`, `SANIDAD_SINTOMAS`,
`SANIDAD_EVIDENCIA`, `SANIDAD_ESPECIMEN` y `SANIDAD_ACCIONES`.

### 5.4 Exportación, informe y sincronización

- **CSV:** `sanidad_forestal_rodal_<numero>.csv` con todos los campos, síntomas
  separados por `;` y columna `foto_evidencia`.
- **Informe (`informe.html`):** agrega la sección **SANIDAD FORESTAL · CONAFOR** con
  la tabla de fichas y miniaturas de las fotografías; la lista de verificación MRV
  incluye fauna con fotografía y monitoreo de sanidad.
- **Respaldo y sincronización:** `buildManifest`, `collectState` y `mergeStates`
  incluyen la colección `sanidad` (igual que marqueos, marcas y fauna) con mezcla de
  tres vías. En Supabase se creó la tabla `rodal_sanidad` con RLS de solo lectura
  para miembros, permisos vía RPC y el RPC `rodal_sync` la inserta, actualiza,
  elimina lo que ya no existe y devuelve el conteo `sanidad`. La fusión conserva
  `r.sanidad[]` en el snapshot y en la tabla normalizada.

---

## 6. Guía de campo y apoyo al personal (v3.26–v3.30)

El menú **Guía** tiene pestañas para el llenado en campo y para el cálculo de volumen:

- **Guía general:** conserva el contenido previo (flujo, mapa, buenas prácticas) y desde la
  v3.28 explica las dos opciones de cálculo (fórmula + coeficiente o modelos SiBiFor por
  UMAFOR), la detección de UMAFOR con `UMAFORES_2013` y los modelos de la UMAFOR 1005, con
  botón para abrir SiBiFor.
- **Registro de fauna:** explica dónde capturar, antes de empezar, paso a paso (predio y
  rodal, grupo, avistamiento/indicio y subtipos, especie/descripción, cantidad/sexo/edad,
  fecha/hora, nota, GPS opcional, fotografía de evidencia, guardar y revisar), el
  significado de los campos, el CSV con `foto_evidencia` y errores frecuentes.
- **Sanidad forestal:** explica la ficha CONAFOR, antes de empezar, paso a paso (fecha y
  técnico, ubicación, categoría/agente, hospedante, metodología CONAFOR, sitios/parcelas,
  árboles evaluados/afectados, incidencia, superficie/severidad/defoliación, signos y
  síntomas, evidencia/espécimen, acción, recomendaciones, foto y guardado), guía rápida de
  metodologías, interpretación de severidad, errores frecuentes y buenas prácticas.
- **Manejo forestal (v3.29–v3.30):** segunda pestaña de Guía; explica SiPlaFor, MMOBI, MDS, SICODESI, SICOSUP, SISISE, SISCOMA y método mixto, los tratamientos con **Marcar / Dejar** y un resumen de 8 pasos para el marqueo; enlaza desde Guía general. En la v3.30 añade **15 esquemas SVG** (`manejo-arte.js`: uno por cada tratamiento y el apartado específico **Corte de selección: el tratamiento más usado**, `#manejo-seleccion`, >80 % de los predios, con semáforo, ejemplo de 8 árboles, estructura De Liocourt, selección en grupos, criterios de SiPlaFor y errores frecuentes).
- **SiBiFor (v3.28):** quinta pestaña de Guía; antes estaba en Ajustes. Consulta, captura y
  calcula parámetros biométricos por UMAFOR/especie, con 3 ejemplos del manual (0801) y 16
  modelos regionales Vf/Vta de la UMAFOR 1005; incluye buscador, filtros por estado,
  tarjetas, formulario y calculadora. La barra marca **Guía**; Ajustes ya no muestra la
  tarjeta de SiBiFor.

Las pestañas usan `GUIA_TABS` (general, manejo, fauna, sanidad y sibifor), `guiaTabsHTML(tab)`,
`guiaGeneralHTML()`, `guiaManejoHTML()`, `guiaFaunaHTML()`, `guiaSanidadHTML()` y `viewSibifor()`, con
`ui.guiaTab` y la acción `guia-tab`.

**Imágenes de apoyo (v3.27).** `guia-arte.js` (cargado antes de `app.js` y precacheado
en `sw.js`) define `window.GUIA_ARTE` con **10 ilustraciones SVG offline** y
`guiaFigHTML()` las inserta como `<figure class="guide-fig">` con título y pie:

- **Guía general (1):** `flujo` — Predio → Rodal → Marqueo → Resumen → Informe.
- **Registro de fauna (4):** `faunaTipos` (avistamiento vs. indicio), `faunaForm`
  (formulario anotado paso a paso), `faunaIndicios` (huella, rasgo, restos, piel, heces,
  otro) y `faunaFoto` (fotografía correcta vs. borrosa/sin escala).
- **Sanidad forestal (5):** `sanidadIncidencia` (50 evaluados, 12 afectados = 24 %),
  `sanidadMetodos` (dirigido, sistemático, transecto, parcelas), `sanidadSeveridad`
  (leve, moderada, severa, muy severa), `sanidadSignos` (8 signos frecuentes) y
  `sanidadFoto` (plano general, acercamiento y referencia de escala).

> **Biodiversidad → Registros:** desde la v3.26 primero se selecciona el **predio** para
> mostrar sus registros, métricas, filtros y CSV (ver `MODULO-BIODIVERSIDAD.md`).

---

## 7. Permisos y almacenamiento

- La captura de marqueo, fauna (con foto) y sanidad está disponible para los roles
  **Admin**, **Responsable Técnico** y **Auxiliar de campo** cuando hay sesión
  Supabase; sin sesión, el usuario local tiene control total.
- Las fotos se guardan como data URL JPEG dentro del registro. La compresión reduce
  el peso, pero muchas fotos pueden agotar `localStorage`; la app cambia entonces a
  **IndexedDB** (`Respaldo ampliado`) y muestra el modo en Ajustes.
- El esquema SQL es aditivo: `rodal_fauna.foto`, tabla `rodal_sanidad`, columnas
  `rodal_predios.umafor`, `rodal_predios.umafor_nombre`, `rodal_predios.vol_modo` y
  `rodal_marcas.especie`, `rodal_rodales.metodo_manejo` y `rodal_rodales.tratamiento_silvicola`, índices, RLS, triggers y RPC actualizados; `schema.sql` sigue
  siendo idempotente. `umafor-geo.js`, `guia-arte.js`, `manejo-forestal.js` y `manejo-arte.js` se precachean en `sw.js`
  (`controlforestal-v78`).

---

## 8. Verificación

- `nuevas-funciones-test.mjs` (Edge/Playwright, 390 × 844, GPS simulado):
  resumen del predio con polígono y trazabilidad después de la autorización; barra
  con **Marqueo**; **Marqueo inicia solo con el selector de predio** (sin `#marqueo-live`)
  y tras elegir el predio despliega en orden selector → información → anualidad/rodales →
  ruta; selector de predio/anualidad; 2 rodales autorizados; GPS fuera del
  rodal → 4.91 km · 90° E y **Iniciar marqueo** deshabilitado; GPS dentro → 0 m y
  botón habilitado; mapa con ruta, etiqueta y tarjeta de distancia/rumbo; botón del
  mapa bloqueado fuera del rodal y habilitado dentro; pestañas de **Guía** (general,
  registro de fauna, sanidad forestal y SiBiFor) con explicación detallada y sin desbordes;
  **Biodiversidad → Registros** pide primero el predio y luego muestra solo sus registros;
  **Guía** carga `window.GUIA_ARTE` (10) y muestra 1 figura en general, 4 en fauna y 5 en
  sanidad (`flujo`, `faunaTipos`, `faunaForm`, `faunaIndicios`, `faunaFoto`,
  `sanidadIncidencia`, `sanidadMetodos`, `sanidadSeveridad`, `sanidadSignos`,
  `sanidadFoto`), todas SVG visibles y sin desborde; foto de fauna (captura, vista previa, guardado JPEG,
  miniatura y visor); ficha de sanidad (categoría derivada, incidencia 50/12 = 24 %,
  agente, metodología, síntomas, severidad y listado); sin errores JS.
- `manejo-forestal-test.mjs` (v3.29–v3.30): nueva identidad Control Forestal MX, Guía con 5 pestañas, resumen de SiPlaFor/métodos/tratamientos, formulario y ficha del rodal con método y tratamiento, informe y persistencia; v3.30 añade esquemas, selección, popup y captura optimizada.
- `umafor-sibifor-test.mjs` (v3.28): detecta UMAFOR 1005/0802, crea predio dentro de 1005
  y verifica UMAFOR/modo SiBiFor; marca *Pinus durangensis* 45/25 = 2.216 m³ y *Quercus
  sideroxila* 30/20 = 0.618 m³ con Vf; *Pinus spp.* cae a fórmula (1.988 m³); la matriz de
  libreta usa 2.216 m³; el cambio a fórmula recalcula 1.988/0.594 y el regreso a SiBiFor
  restaura 2.216/0.618; `informe.html` muestra UMAFOR 1005, SiBiFor y 2.834 m³; Auxiliar de
  campo no puede cambiar el modo; sin desbordes ni errores.
- `sibifor-test.mjs` actualizado: módulo en **Guía** (no en Ajustes), 19 tarjetas iniciales
  (3 ejemplos + 16 modelos 1005), filtros, calculadoras, altas, persistencia y permisos.
- `manejo-forestal-test.mjs` (v3.30): 15 esquemas SVG, apartado de selección, popup con tratamiento silvícola y captura optimizada.
- Suite de regresión completa en verde (27 pruebas; incluye Biodiversidad, NOM-059, mapas,
  anualidades, informes, PDF, cámara/QR y roles). Los tests de barra principal y CSV
  se actualizaron a 6 accesos y a la columna `foto_evidencia`.
- Esquema SQL ejecutado dos veces en PGlite (idempotente) y sincronización de prueba
  con `rodal_sanidad`, `rodal_fauna.foto`, UMAFOR/modo en `rodal_predios` y especie en
  `rodal_marcas`.
