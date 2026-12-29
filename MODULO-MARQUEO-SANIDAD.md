# Módulo Marqueo, ruta GPS y sanidad forestal

**Fecha de incorporación:** 29 de diciembre de 2026  
**Estado:** implementado y validado en la versión **3.27** (caché `rodal-v75`)  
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

1. Cabecera del predio (municipio, superficie, límite, rodales, volúmenes).
2. **Autorización SEMARNAT** (tarjeta compacta con oficio, resolutivo, vigencia, turno,
   ciclo, clave, volumen, especies y botones **Mapa**, **Validar rodales**,
   **Ver autorización**, **Reimportar oficio**, **SQL**).
3. **Polígono autorizado** (`#predio-poligono-autorizado`): superficie calculada del
   polígono, superficie oficial, número de vértices, datum/zona y botones **Ver en el
   mapa**, **Descargar KML** y **Mapas del área**.
4. **Origen y trazabilidad** (`#predio-origen-trazabilidad`): origen (QR, PDF, texto o
   captura manual), resolutivo, fecha de carga, vértices y observaciones si existen.
5. **Resumen por anualidad**, control de la clave, rodales y acciones del predio.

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

### 3.3 Cálculo de la ruta, distancia y rumbo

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

### 3.4 Estado y datos

`ui.marqueoPredio`, `ui.marqueoAnualidad` y `ui.marqueoRodalId` conservan la selección;
`route.rutaRodalId` identifica el destino en el mapa. `marqueoContext()` devuelve
`p: null` mientras `ui.marqueoPredio` esté vacío o no tenga rodales (no auto-selecciona el
primero). Al elegir un predio se limpian anualidad y rodal; al cambiar predio o anualidad
se limpia el rodal seleccionado y se recalcula el más cercano. La selección del predio se
conserva al salir y volver (salvo que se elija la opción vacía). La actualización en vivo corre en `onGps`, `onGpsError` y `toggleGps` mediante
`updateMarqueoLive()`, `renderMapRoute()` y `updateGpsCard()`.

---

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

## 6. Guía de campo y apoyo al personal (v3.26)

El menú **Guía** agrega pestañas para el llenado en campo:

- **Guía general:** conserva el contenido previo (flujo, mapa, volumen, buenas prácticas).
- **Registro de fauna:** explica dónde capturar, antes de empezar, paso a paso (predio y
  rodal, grupo, avistamiento/indicio y subtipos, especie/descripción, cantidad/sexo/edad,
  fecha/hora, nota, GPS opcional, fotografía de evidencia, guardar y revisar), el
  significado de los campos, el CSV con `foto_evidencia` y errores frecuentes.
- **Sanidad forestal:** explica la ficha CONAFOR, antes de empezar, paso a paso (fecha y
  técnico, ubicación, categoría/agente, hospedante, metodología CONAFOR, sitios/parcelas,
  árboles evaluados/afectados, incidencia, superficie/severidad/defoliación, signos y
  síntomas, evidencia/espécimen, acción, recomendaciones, foto y guardado), guía rápida de
  metodologías, interpretación de severidad, errores frecuentes y buenas prácticas.

Las pestañas usan `GUIA_TABS`, `guiaTabsHTML(tab)`, `guiaGeneralHTML()`,
`guiaFaunaHTML()` y `guiaSanidadHTML()`, con `ui.guiaTab` y la acción `guia-tab`.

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
- El esquema SQL es aditivo: `rodal_fauna.foto`, tabla `rodal_sanidad`, índices, RLS,
  triggers y RPC actualizados; `schema.sql` sigue siendo idempotente.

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
  registro de fauna y sanidad forestal) con explicación detallada y sin desbordes;
  **Biodiversidad → Registros** pide primero el predio y luego muestra solo sus registros;
  **Guía** carga `window.GUIA_ARTE` (10) y muestra 1 figura en general, 4 en fauna y 5 en
  sanidad (`flujo`, `faunaTipos`, `faunaForm`, `faunaIndicios`, `faunaFoto`,
  `sanidadIncidencia`, `sanidadMetodos`, `sanidadSeveridad`, `sanidadSignos`,
  `sanidadFoto`), todas SVG visibles y sin desborde; foto de fauna (captura, vista previa, guardado JPEG,
  miniatura y visor); ficha de sanidad (categoría derivada, incidencia 50/12 = 24 %,
  agente, metodología, síntomas, severidad y listado); sin errores JS.
- Suite de regresión completa en verde (incluye Biodiversidad, NOM-059, mapas,
  anualidades, informes, PDF, cámara/QR y roles). Los tests de barra principal y CSV
  se actualizaron a 6 accesos y a la columna `foto_evidencia`.
- Esquema SQL ejecutado dos veces en PGlite (idempotente) y sincronización de prueba
  con `rodal_sanidad` y `rodal_fauna.foto`.
