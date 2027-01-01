# Memoria de gestión · Control Forestal MX

**Documento:** Memoria técnica y de gestión del flujo de carga de predios, importación de rodales y validación contra la poligonal autorizada  
**Sistema:** `Control Forestal MX · Sistema de Trazabilidad para el marqueo de arbolado` (PWA local-first, offline)  
**Ámbito:** Durango, México · aprovechamientos forestales maderables  
**Versión del documento:** 1.57 · 30 de diciembre de 2026
**Carácter:** herramienta independiente de apoyo. **No es software oficial de la SEMARNAT ni de SiMarFor.**

---

## 0. Ruta de trabajo y distribución documental

La carpeta raíz del proyecto es:

```text
1AppMarqueo/
```

Estructura principal:

```text
1AppMarqueo/
├─ forestal-pwa/                  # aplicación PWA (código y activos)
├─ supabase/                      # esquema SQL y carga del oficio de ejemplo
├─ informes/                      # plantillas y reportes de ejemplo
├─ Entrega-Documentacion/         # documentos listos para entregar
├─ .github/workflows/pages.yml    # publicación en GitHub Pages
├─ README.md                      # presentación y inicio rápido
├─ ANEXO-CAMPOS-IMPORTACION.md    # alias de campos KML/SHP/GeoJSON
├─ MODULO-BIODIVERSIDAD.md        # módulo Biodiversidad: fauna por rodal, fichas de especies, identificador y territorio
├─ MODULO-NOM-059.md             # NOM-059-SEMARNAT-2026: norma amigable, Lista 2026, fichas y match territorial
├─ MODULO-SIBIFOR.md              # módulo SiBiFor (desde Guía, vinculado al marqueo): UMAFOR, modelos 1005, fórmulas y límites
├─ PROCEDIMIENTO-INCORPORACION-CUADROS-NOM.md # propuesta de incorporación de Cuadros 3 y 6
├─ MEMORIA-GESTION.md             # este documento
├─ INFORME-MRV-SEMARNAT.md        # descripción del informe MRV
├─ DESPLIEGUE-GITHUB-SUPABASE.md  # publicación y base de datos
├─ PASO-A-PASO-IMPLEMENTACION.md  # implementación integral
└─ GUIA-DE-USO-Control-Forestal-MX.pptx         # guía de uso en PowerPoint
```

Los documentos de la carpeta `Entrega-Documentacion/` son copias fechadas de esta
versión. Si se mueve el proyecto de disco o de equipo, la app sigue funcionando porque
usa rutas relativas; solo hay que conservar la estructura de carpetas.

---

## 1. Resumen ejecutivo

La aplicación `Control Forestal MX · Sistema de Trazabilidad para el marqueo de arbolado` permite registrar el marqueo de árboles en campo,
controlar el volumen autorizado por especie y generar informes con enfoque MRV. A partir de
esta actualización, el flujo incorpora tres piezas que faltaban para operar a escala de
predio:

1. **Carga de la autorización SEMARNAT** por QR, PDF o texto, con extracción de oficio,
   vigencia, superficies, anualidades, especies y vértices de la poligonal.
2. **Importación de rodales** desde KML, KMZ, shapefile o GeoJSON, reconociendo número de
   rodal, superficie, **volumen autorizado por especie** y **existencias reales por especie**.
3. **Validación espacial** de cada rodal contra la poligonal del oficio, con estados
   `dentro`, `parcial` y `fuera`, y bloqueo preventivo de los rodales que quedan fuera.

El resultado es un expediente digital coherente: la autorización define el límite y los
cupos; los rodales importados heredan ese contexto; el marqueo descuenta contra el cupo y
las existencias; y el informe MRV presenta la trazabilidad completa.

La versión 3.14 agregó el **módulo SiBiFor** para capturar parámetros
biométricos por UMAFOR y especie (volumen Schumacher-Hall, ahusamiento-volumen Fang et
al. 2000 e índice de sitio GADA Chapman-Richards), con **Chihuahua, Durango y Sinaloa**
como estados piloto y una calculadora en vivo. Las ecuaciones oficiales del SiBiFor
(6,414 modelos) están en el CD-ROM anexo al manual CONAFOR (2018), no incluido en el
PDF: la app no precarga parámetros oficiales, solo 3 ejemplos demostrativos etiquetados
de la UMAFOR 0801 y advertencias visibles. El detalle está en
[`MODULO-SIBIFOR.md`](MODULO-SIBIFOR.md).

La versión **3.15** reorganiza la barra principal a cinco accesos (**Predios, Mapa,
Biodiversidad, Guía y Ajustes**): **Biodiversidad** ocupa el lugar de SiBiFor como
módulo principal de fauna e indicios por rodal (unidad mínima de manejo), con tablero de
riqueza de especies, Shannon, equidad de Pielou, filtros, listado agrupado, edición,
eliminación, GPS opcional y CSV filtrado. **SiBiFor** se abre únicamente desde la
tarjeta de **Ajustes**, con botón volver y la barra marcando Ajustes. El detalle está en
[`MODULO-BIODIVERSIDAD.md`](MODULO-BIODIVERSIDAD.md).

La versión **3.16** mejora el **módulo Biodiversidad** con información de consulta para
el personal de campo: una sub-pestaña **Guía de especies** con **26 fichas técnicas
offline** (8 aves, 12 mamíferos y 6 reptiles de la Sierra Madre Occidental, con
ilustración SVG propia, claves de identificación, huellas e indicios, ambiente,
altitud, actividad, dieta, especies similares, notas y estatus orientativo NOM-059 /
UICN), búsqueda sin acentos, filtros por grupo y ambiente, lectura rápida de 5 tipos de
indicio y un **identificador guiado** de 5 pasos (grupo, tamaño, ambiente, actividad y
evidencia) que propone hasta 8 especies probables y permite registrar avistamientos o
indicios con la especie precargada. La sub-pestaña **Territorio** reúne una herramienta
de coordenadas (grados decimales, DMS y UTM 12N/13N, WGS84, zona sugerida según el
meridiano 108° W, estados posibles por recuadro), especies probables por ambiente y
altitud, 6 pisos altitudinales, 9 regiones o áreas naturales protegidas de referencia y
9 cuencas hidrográficas, con enlaces a las fichas. Todo el acervo se carga sin conexión
como datos locales (`biodiversidad-*.js`), sin cambiar el almacenamiento, la
sincronización ni Supabase. El detalle está en
[`MODULO-BIODIVERSIDAD.md`](MODULO-BIODIVERSIDAD.md).

La versión **3.55** agrega el botón directo **Predios** en cada fila de usuario no administrador del **Panel de control de usuarios** (nube y local), para asignar predios sin editar toda la cuenta; en la nube guarda con `rodal_miembro_actualizar` (`p_predios`, `p_todos=false`). Los administradores/root ven todos los predios por diseño: no muestran el botón y la edición avisa que para asignar predios concretos debe cambiarse el rol a Responsable Técnico o Auxiliar. Sin cambios SQL. Detalle en [`MODULO-USUARIOS.md`](MODULO-USUARIOS.md).

La versión **3.54** agrega los **criterios de conservación y protección por predio**: después de **Validar rodales** se cargan **dos KML/KMZ separados** (**Atributos de Alto Valor de Conservación** y **Franjas de protección**); la app guarda `p.criterios`, detecta si un criterio está dentro del rodal o a ≤ 50 m (buffer) y muestra al abrir el **marqueo** el aviso **Aplicar criterios de Conservación y Protección** con tipo, nombre y distancia. Sin cambios SQL. Detalle en [`MODULO-CRITERIOS-CONSERVACION.md`](MODULO-CRITERIOS-CONSERVACION.md).

La versión **3.53** agrega el **análisis de uso del suelo y vegetación por predio** a partir de una capa vectorial de **Ellipsis Drive** (o PostGIS): se marca la capa en el geoportal, la app descarga sus polígonos y los **recorta con el polígono del predio** con `polygon-clipping` (MIT), calcula la superficie por categoría/atributo (`USV`, `DESCRIP`, etc.), muestra en la ficha del predio la tarjeta **Uso del suelo y vegetación** (cobertura, tabla de ha y % por categoría), permite descargar el **recorte GeoJSON** y el **resumen CSV** y dibuja el recorte coloreado en el mapa del predio. Usa caché offline; las capas raster no aplican al recorte vectorial. Detalle en [`MODULO-USO-SUELO.md`](MODULO-USO-SUELO.md).\n\nLa versión **3.52** **rediseña el control de usuarios y predios**: admin y root ven todos los predios, cargan nuevos y los asignan a usuarios desde el panel o desde la ficha del predio (**Asignar usuarios**). Los usuarios nuevos inician sin acceso a los predios de la nube (`prediosTodos=false`, sin casilla “Todos los predios”); solo ven los que crean —que se asignan automáticamente y se suben a la nube— y los que el administrador les asigne. El Auxiliar también puede crear predios propios y editarlos; en predios asignados ajenos solo actualiza rodales y marcas. Se actualizan `usuarios.js`, `app.js`, `supabase/schema.sql` v3.52 y la Edge Function `admin-usuario`. Detalle en [`MODULO-USUARIOS.md`](MODULO-USUARIOS.md).\n\nLa versión **3.51** mejora la importación de **varios polígonos separados en un mismo predio**: el lector de vértices UTM reconoce encabezados de polígono (`Polígono 1`, `Polígono A`, `Vértices del Polígono 2`), reinicios de numeración y vértices de cierre repetidos; conserva cada polígono con nombre, vértices y superficie en `poligonos`, lo liga al mismo predio mediante un `MultiPolygon`, lo muestra en la ficha y la vista, lo dibuja con color propio en el mapa y lo exporta como `Placemark` independiente en el KML. Se agregan `poligonos` a `rodal_autorizaciones` y `poligono` a `rodal_autorizacion_vertices` (`rodal_sync`, vista y `authSQL`; schema v3.51). Detalle en [`MODULO-PERMISO-MODIFICACION.md`](MODULO-PERMISO-MODIFICACION.md).\n\nLa versión **3.50** fortalece la importación de **permisos de modificación al programa de manejo** (formato SEMARNAT 2024) desde QR → PDF, PDF o texto. El analizador reconoce una portada distinta (`TITULAR | NOMBRE DEL PREDIO | SUPERFICIE TOTAL (ha) | MUNICIPIO | ESTADO`), el oficio, la autorización original y sus fechas, fechas de solicitud y dictamen, tipo de aprovechamiento y modificación, turno/ciclo, método o sistema de manejo, resumen de superficie a intervenir y volumen, anualidades 2–15 con fechas sin guion, 65 filas, 9 especies que cruzan de página, 191 vértices UTM de varias páginas, superficie de protección, acordonamientos, reforestación por año y condicionantes. Se agregaron campos nuevos a la autorización y a la ficha de predio (`tipoAprovechamiento`, `tipoModificacion`, `autorizacionOriginal`, fechas, causas/motivo, `metodoSistemaManejo`, protección, acordonamientos, reforestación y condicionantes), se muestran en la vista y se guardan en columnas nuevas de `rodal_autorizaciones`/`rodal_sync` (schema v3.50). Los campos ausentes del formato quedan vacíos y el formato anterior se conserva. Detalle en [`MODULO-PERMISO-MODIFICACION.md`](MODULO-PERMISO-MODIFICACION.md).

La versión **3.49** agrega **esquemas SVG propios** para hacer más ilustrativas la **Guía** y **Biodiversidad**, sin recursos externos ni conexión. En la Guía ambiental se suman 11 figuras: ruta de restauración, diagnóstico de erosión, obras en laderas, control de cárcavas, selección de presas, cuenca/manantial, caja de captación, señales de alerta del agua, regeneración y ramoneo, carga animal y pastoreo rotado. En Biodiversidad se agregan 7: registro (avistamiento/indicio/rodal), identificador guiado de 5 pasos, anatomía de ficha, zonas UTM 12N/13N, perfil de pisos altitudinales, categorías NOM-059 y método MER. Cada figura tiene botón **Ampliar** que la abre a 1050 px en una hoja con desplazamiento horizontal para leer las etiquetas en teléfono; las 10 figuras originales de la Guía y las 26 ilustraciones de especies se conservan. Detalle en [`MODULO-GUIA-AMBIENTAL.md`](MODULO-GUIA-AMBIENTAL.md) y [`MODULO-BIODIVERSIDAD.md`](MODULO-BIODIVERSIDAD.md).

La versión **3.48** corrige el **Geoportal** y amplía la **Guía** con tres módulos ambientales offline. En el geoportal, la capa **Predios importados** deja de desaparecer o duplicarse al importar, publicar en Supabase/PostGIS, refrescar o recargar: se activa, encuadra los polígonos, migra a la capa sistema remota existente sin duplicarla y la publicación bloquea la sincronización concurrente. Las **capas WMS** del catálogo (23 capas de INEGI, SEMARNAT y CONAFOR) y las manuales se agregan **visibles y activas por defecto**, se ordenan debajo de los polígonos y se pueden ocultar/mostrar. En **Guía** se suman **Restauración ambiental** (LGPEJA 2026, reforma LGDFS, ruta de decisión, diagnóstico, 26 obras y prácticas del Manual CONAFOR 2023 con medidas, separación de presas y delantal), **Agua** (LGPEJA, NOM vigentes, lectura de manantiales, tabla de 8 señales y buenas prácticas) y **Pastoreo forestal** (LGPEJA art. 165, NOM-152-SEMARNAT-2023, NOM-020 cancelada, UGM/carga animal, regeneración y bosques templados). Cada módulo incluye checklist persistente y acciones anotables con estado, fecha, predio, rodal, cantidad, responsable y observaciones, cambio de estado, eliminación por autor/admin y exportación CSV; se guardan en `localStorage['rodal.guia.ambiental.v1']` y funcionan sin conexión. Detalle en [`MODULO-GEOPORTAL.md`](MODULO-GEOPORTAL.md) y [`MODULO-GUIA-AMBIENTAL.md`](MODULO-GUIA-AMBIENTAL.md).

La versión **3.47** mejora el **GPS de campo** con la función **Go To** y una **brújula** para guiar al punto destino. El usuario puede ingresar coordenadas en **geográficas decimales**, **grados/minutos/segundos (DMS)** o **UTM con zona, región/hemisferio o banda**; el parser valida y convierte a WGS84, muestra el destino en los tres formatos y calcula distancia y rumbo inicial desde la posición actual. La tarjeta **Ir a coordenada (Go To)** presenta la dirección en pantalla, la guía de giro (**Avanza de frente**, **Gira a la derecha/izquierda**, **Da vuelta atrás**, **Llegaste al destino**) y una brújula que usa la orientación del dispositivo (`deviceorientationabsolute`/`deviceorientation`, permiso iOS) para girar la rosa y la aguja hacia el destino; sin brújula activa queda el norte fijo. En el mapa GPS se dibujan marcador de destino y línea punteada desde la posición actual, con encuadre automático y persistencia del destino en `localStorage`.

La versión **3.46** amplía el **Geoportal** con dos herramientas de consulta: **Importar predios**, que carga en la capa del sistema **Predios importados** los polígonos de todos los predios y rodales ya existentes en la app (con deduplicación y publicación automática a Supabase/PostGIS si hay sesión de administrador), y el **Catálogo WMS** con 23 capas públicas de **INEGI**, **SEMARNAT** y **CONAFOR/IDEFor** (uso de suelo, marco geoestadístico, zonificación forestal, ANP, ecorregiones, erosión, incendios y otros) que el administrador agrega con un clic; también permite configurar una capa WMS manual. Las capas WMS se dibujan en línea con Leaflet (`L.tileLayer.wms`, EPSG:4326), no se descargan como GeoJSON y los demás roles solo las visualizan. Se investigaron además CONABIO y otros portales, descartando endpoints HTTP o sin HTTPS estable.

La versión **3.45** incorpora el **Geoportal de capas de polígonos** en **Mapa → Geoportal** y refuerza el zoom a rodales. El geoportal permite consultar en campo capas configuradas solo por administrador/root: capas **PostGIS/Supabase** editables directamente desde **QGIS** (tabla `rodal_geo_poligonos`, columna PostGIS opcional `geom` sincronizada con `geom_geojson`), capas vectoriales de **Ellipsis Drive** vía API v3 y la capa local del sistema **Predios importados**, que se crea o actualiza automáticamente al importar KML/SHP/GeoJSON y se publica a Supabase si el administrador tiene sesión. Los demás roles visualizan y descargan GeoJSON de las capas permitidas, con caché local sin conexión. La actualización es automática cada 4 segundos para PostGIS/local (Ellipsis cada 30 s o manual) y las tablas se publican en `supabase_realtime`. En **Marqueo → Rodales autorizados** se agrega **Zoom** por rodal y **Zoom al rodal** en la tarjeta destino; el **filtro del mapa** encuadra los rodales filtrados y añade botón **Zoom** en el panel de filtros.

La versión **3.44** agrega el **zoom y la consulta del rodal** sin relajar la regla de marqueo. En el popup del rodal del mapa general se añaden **Zoom al rodal** (encuadra el polígono, lo resalta y reabre su información) y **Consultar**; **Abrir marqueo** conserva el bloqueo por GPS activo y posición dentro del polígono. **Consultar** abre la ficha del rodal en **modo consulta sin captura**, con banner y botón **Activar captura** habilitado solo con GPS dentro del rodal; mientras tanto se bloquean modo de captura, especie/grupo, diámetros, alturas, revertir, creación/activación/cierre/eliminación de marqueos y edición de resumen o matriz. En el mapa del rodal de la captura de marqueo el polígono responde al señalar con una etiqueta compacta y al tocar con una hoja de información del rodal (avance, superficie, anualidad, tratamiento, existencias y árboles) y acciones **Zoom al rodal**, **Consultar** y **Mapa**.

La versión **3.43** optimiza la **captura de marqueo** en ambos modos. **Resumen de libreta** pasa a vista dividida con la matriz editable a la izquierda y el mapa del rodal a la derecha en mitades. **Árbol por árbol** mantiene teclado izquierdo, barra vertical y mapa derecho, y agrega debajo del split una **matriz automática de captura** (Ø × altura) que resume en vivo lo marcado, con totales, desglose por grupo y un botón **Guardar / editar desde la matriz** que abre la matriz editable precargada y conserva las marcas individuales. En ambos modos la vista de captura tiene desplazamiento vertical para mostrar a todo el ancho el cálculo de volumen, sanidad y manejo. Sin cambios SQL.

La versión **3.42** incorpora el **nivel superior root**. En cada dispositivo se crea la cuenta local base **root** (usuario `root`, contraseña inicial `marqueo1`, cambiable) además de la base `admin`; root tiene todos los privilegios de administrador, puede crear/editar/eliminar cuentas locales incluidas las de administrador, y las cuentas root solo pueden ser modificadas por root. En Supabase se agrega `rodal_perfiles.es_root`/`activo`, el rol `root` en `rodal_miembros` y la lógica `rodal_rol`/`rodal_es_admin`/`rodal_acceso_actual` para que un perfil root tenga acceso global; la Edge Function `admin-usuario` permite crear la primera cuenta Root desde un administrador (bootstrap) y después solo root crea/modifica root, y agrega las acciones `global_listar`, `global_actualizar`, `global_password` y `global_eliminar` para que root controle todas las cuentas de todos los espacios desde cualquier dispositivo. La app muestra el **Gobierno global de cuentas** a root autenticado en Supabase (listar, activar/desactivar, restablecer contraseña y eliminar, protegiendo propietarios con datos). Requiere ejecutar `schema.sql` v3.42 y redesplegar `admin-usuario`.

La versión **3.41** rediseña la **captura en campo del marqueo** para optimizar el espacio en móvil y tableta: el **modo de captura** queda arriba; abajo se divide en tres columnas: **teclado de diámetros y alturas** a la izquierda con desplazamiento propio, **barra de avance vertical** al centro (porcentaje, volumen marcado/autorizado y árboles) y **mapa del rodal** a la derecha ocupando todo el alto disponible. Las tarjetas de cálculo de volumen, sanidad y manejo se conservan al final del panel izquierdo. Resumen de libreta mantiene su editor con el modo arriba. Sin cambios de esquema SQL.

La versión **3.40** pule la herramienta **GPS de campo**: el mapa integrado usa un **puntero de precisión** (`cursor: crosshair`, incluso durante el arrastre) en lugar de la mano/pan de Leaflet; al activar el GPS (o entrar a la pestaña con el GPS activo) el mapa hace **zoom automático** a la posición actual (nivel 17) una sola vez, mantiene el marcador visible y después respeta el zoom manual del usuario. Sin cambios de esquema SQL respecto a v3.39.

La versión **3.39** implanta los **controles de sincronización por predios y la auditoría del último editor**. En el servidor (`rodal_sync`), solo el administrador y los usuarios activos con predios asignados o creados por ellos pueden actualizar o sincronizar; un usuario restringido sin predios recibe `SIN_PERMISO` sin incrementar la revisión. El Responsable Técnico puede dar de alta predios nuevos y queda como creador y asignado automáticamente; el creador conserva acceso aunque el admin cambie la asignación. Cada predio guarda `creado_por`, `creado_por_email`, `creado_en`, `actualizado_por`, `actualizado_por_email` en la tabla y en el snapshot; cada sincronización guarda en `rodal_snapshots` el usuario, correo, rol, dispositivo y resumen de cambios (`updated_meta`). En la app, **Ajustes → Nube** muestra al administrador la tarjeta **Última actualización en la nube** con usuario, correo, rol, fecha, dispositivo y predios modificados; la primera sincronización y el reemplazo de la nube avisan quién publicó; la ficha del predio muestra alta y última actualización. Requiere ejecutar `supabase/schema.sql` v3.39.

La versión **3.38** mejora la integración de mapas: la pestaña **GPS de campo** incorpora un **mapa fijo** (Leaflet) con capas base Satélite, Calles y **Terreno (curvas de nivel)**, controles de GPS/centrado/ajuste y **dibujo manual de polígonos, líneas y puntos** con clics en el mapa, con superficie/distancia en vivo, **Deshacer/Finalizar/Cancelar** y formulario de guardado; la grabación con GPS activo y los registros guardados se dibujan en el mapa. La **captura manual de marqueo** del rodal integra un **mapa del rodal fijo** (capas base, polígono resaltado, límite del predio/rodales hermanos, GPS en vivo con aviso dentro/fuera del rodal y marcas georreferenciadas) y un **panel de captura compacto desplazable** debajo, logrando vista simultánea mapa/captura sin solapes. Sin cambios de esquema SQL.

La versión **3.37** agrega el **GPS de campo** dentro del menú **Mapa** como pestaña junto al visor: panel en vivo con coordenadas **geográficas** (decimal y DMS) y **UTM** (zona, banda, hemisferio, Este y Norte), precisión, altitud, velocidad y rumbo; grabación de **tracks** con distancia/tiempo, **medición de superficies** por polígono con superficie geodésica en hectáreas y perímetro, **puntos/waypoints**, **formularios de campo** con datos forestales (especie, DAP, altura, salud, cobertura) y **ficha imprimible/HTML**; filtros, búsqueda y exportación **GPX, GeoJSON y CSV**; visualización de tracks, polígonos y puntos en el mapa. Los registros se guardan offline en `db.gps` y se sincronizan en Supabase con la nueva tabla **`rodal_gps_registros`**, RLS y filtrado por predio en `rodal_estado` y `rodal_sync`. La ficha detallada está en `MODULO-GPS-CAMPO.md`.

La versión **3.36** traslada el **control de usuarios a Supabase** para permitir el ingreso desde cualquier equipo. La pantalla de ingreso acepta **usuario o correo** y contraseña: si se escribe un usuario, la RPC pública `rodal_usuario_email()` obtiene su correo y la app autentica en **Supabase Auth**; después `rodal_acceso_actual()` resuelve espacio, rol, predios y estado activo (`CUENTA_INACTIVA` si fue desactivado o retirado) usando la nueva tabla **`rodal_perfiles`** (usuario único, nombre, correo, `owner_id`, `creada_por_admin`). Tras un acceso válido se guarda un **espejo local cifrado** con PBKDF2-HMAC-SHA256 que permite volver a entrar **sin conexión** en ese dispositivo; en línea, Supabase es la autoridad y una contraseña incorrecta o una cuenta desactivada no caen al espejo. El **panel de control de usuarios** (`#cloud-users-card`) administra las cuentas de Supabase mediante la Edge Function `admin-usuario` (acciones `crear`, `actualizar`, `password` y `eliminar`), muestra las **cuentas locales pendientes de migrar** (`#local-pending-card`, `usuario-importar`) y conserva el panel local como respaldo. El cambio de contraseña propio usa Supabase Auth; la sincronización con Supabase queda disponible para todos los roles con sesión iniciada en el ingreso y la pestaña Nube sigue siendo solo del administrador. La ficha detallada está en `MODULO-USUARIOS.md`.

La versión **3.35** reorganiza el control de accesos: el **panel de usuarios** administra únicamente las cuentas locales de la aplicación (cabecera de administrador, 4 indicadores, botón **Crear nuevo usuario** con formulario desplegable, búsqueda, filtros, tarjetas y matriz de privilegios), sin mezclar Supabase. La **nube y Supabase** (inicio de sesión, sincronización, espacios y equipo) son **exclusivas del administrador** en **Ajustes → Nube**; la pestaña Nube se oculta a otros roles, las acciones de nube se bloquean y las sesiones heredadas se limpian al iniciar como no administrador. Se conservan roles, predios, PBKDF2-SHA256, bloqueo, auditoría y protección del último administrador. `app.js?v=3.35`, `styles.css?v=3.35`; caché `controlforestal-v83`; sin cambios de esquema.

La versión **3.34** mejora la ruta en campo sin cobertura: en **Ajustes → Datos → Caminos para ruta sin conexión** se descargan previamente las vías OpenStreetMap (Overpass) alrededor de cada predio y se guardan en IndexedDB (`rodal-rutas-offline`). Sin internet, `rutas-offline.js` calcula la ruta por esos caminos con Dijkstra en el dispositivo (polilínea, distancia, tiempo y rumbo reales); si no hay grafo descargado, avisa y mantiene la línea directa de respaldo. Incluye descarga/actualización/borrado por predio o de todos los predios visibles y resumen de predios listos. `rutas-offline.js` se precachea en `controlforestal-v82`; `app.js?v=3.34`, `styles.css?v=3.34`; sin cambios de esquema.

La versión **3.33** mejora la experiencia de uso: **Ajustes** pasa a **5 pestañas** (General, Marqueo, Datos, Nube y App) con sesión, accesos rápidos, estado y pestañas fijas; el **panel de control de usuarios** añade encabezado, indicadores por rol, búsqueda instantánea, filtros (Todos, Admin, Técnicos, Campo, Inactivos), tarjetas táctiles y estado vacío; y la **ruta al rodal más cercano** se traza por las **vías de comunicación** con OSRM/OpenStreetMap (geometría real, distancia por carretera y tiempo), caché local de rutas, ajuste del mapa y botón Recalcular, con respaldo en línea directa y aviso cuando no hay conexión o falla el servicio. `app.js?v=3.33`, `styles.css?v=3.33`; caché `controlforestal-v81`; sin cambios de esquema.

La versión **3.32** añade **Exportar Excel** al **Informe MRV** (`#excelbtn` en `informe.html`): el generador offline `informe-xlsx.js` convierte el informe renderizado en un libro `.xlsx` real con una hoja por sección (portada, datos generales, volumen autorizado, matriz, gráficas, MRV, croquis, sanidad, respaldo de la autorización y anexos) más un **Índice**. Conserva tablas, indicadores, textos, firmas, datos de gráficas y croquis; aplica estilos, celdas combinadas, formato numérico y anchos de columna. Funciona para informe de rodal, marqueo parcial, anualidad y consolidado por anualidades, sin conexión. `informe-xlsx.js` se precachea en `controlforestal-v80`; `app.js?v=3.32`, `styles.css?v=3.32`; sin cambios de esquema; detalle en `MODULO-MARQUEO-SANIDAD.md`.

La versión **3.31** fortalece el **control de usuarios** con un panel profesional y seguro **solo para administradores**: registro de usuarios locales en el dispositivo con contraseña cifrada PBKDF2-HMAC-SHA256 con sal (nunca en claro), política de contraseña, usuario único, bloqueo temporal tras 5 intentos fallidos, cambio de contraseña propio, protección del último administrador activo y de la propia cuenta, bitácora de auditoría y cierre de sesión que limpia también Supabase. El administrador asigna **rol y predios** a cada usuario; los roles distintos de administrador solo ven y trabajan en sus predios asignados en listados, mapa, marqueo, biodiversidad, sanidad, autorizaciones y exportaciones. En Supabase se añaden `rodal_miembros.predios_todos`, la tabla `rodal_miembro_predios`, helpers y RLS por predio, filtrado de `rodal_estado`/`rodal_sync` y la Edge Function `admin-usuario` para registrar cuentas nuevas con rol y predios; `usuarios.js` se precachea en `controlforestal-v79`; `app.js?v=3.31`, `styles.css?v=3.31`; detalle en `MODULO-USUARIOS.md`.

La versión **3.30** añade **ilustraciones esquemáticas para los 11 tratamientos** en **Guía → Manejo forestal** (`manejo-arte.js`, 15 SVG en total) y un **apartado específico de la corta de selección** (`#manejo-seleccion`), el tratamiento usado en más del **80 % de los predios forestales**: explicación, semáforo marcar/dejar/no marcar, ejemplo numerado de 8 árboles, estructura diamétrica de De Liocourt, selección en grupos, criterios de SiPlaFor y errores frecuentes. El **popup del mapa** del rodal incorpora **Tratamiento silvícola** (`data-pop-tratamiento`). La **captura del marqueo** se optimiza: modo, panel y controles de captura (especies/grupo, diámetro, altura) quedan arriba y visibles en la primera pantalla; las tarjetas de volumen/UMAFOR, geometría, sanidad y manejo pasan después. `manejo-arte.js` se carga antes de `app.js` y se precachea; `app.js?v=3.30`, `styles.css?v=3.30`; caché `controlforestal-v78`; sin cambios de esquema respecto a 3.29.

La versión **3.29** cambia el nombre visible de la aplicación a **Control Forestal MX · Sistema de Trazabilidad para el marqueo de arbolado** (se conservan las claves internas `rodal.*`, el repositorio y la carpeta `forestal-pwa`). Cada **rodal** guarda ahora su **manejo forestal**: `metodoManejo` (MMOBI, MDS, SICODESI, SICOSUP, SISISE, SISCOMA, mixto u otro) y `tratamientoSilvicola` (selección, regeneración con árboles padres, liberación con preaclareo, aclareos 1.º–4.º, saneamiento, matarrasa, no corta u otro). El formulario del rodal incluye ambos selectores con ayuda dinámica de qué marcar y qué dejar; la ficha, el listado y el informe los muestran. La **Guía** suma la pestaña **Manejo forestal** con el resumen de SiPlaFor, métodos aplicados en México y tratamientos silvícolas para el personal de campo. `manejo-forestal.js` se carga antes de `app.js` y se precachea; `app.js?v=3.29`, `styles.css?v=3.29`; caché `controlforestal-v77`; esquema aditivo (`rodal_rodales.metodo_manejo`, `tratamiento_silvicola`). El detalle está en la sección 5.19 y en [`MODULO-MANEJO-FORESTAL.md`](MODULO-MANEJO-FORESTAL.md).

La versión **3.28** mueve el módulo **SiBiFor** de **Ajustes** a **Guía** (cuarta pestaña) y lo vincula al cálculo del **volumen del arbolado marcado**. Al guardar un predio con su límite, la app detecta su **UMAFOR** con la capa geográfica `umafor-geo.js` (`UMAFORES_2013`, 224 polígonos simplificados) y guarda `umafor`, `umaforNombre`, `umaforEntidad` y `volModo`; la ficha del predio y **Marqueo** muestran la UMAFOR, los modelos disponibles y el selector **Fórmula + coeficiente** / **Modelos SiBiFor**. En modo SiBiFor cada árbol (y la matriz de libreta, CSV, informes y control de anualidades) usa el modelo de la UMAFOR y la especie capturada (Vf de fuste; si no hay Vf, Vta total; si no hay coincidencia, fórmula con el coeficiente del grupo y aviso). Se incluyen los **16 modelos Schumacher-Hall Vf/Vta de la UMAFOR 1005** “Santiago Papasquiaro y Anexos” (8 especies; Quiñonez-Barraza, INIFAP 2015). `app.js?v=3.28`, `styles.css?v=3.28`; caché `rodal-v76`; esquema aditivo (`rodal_predios.umafor`, `umafor_nombre`, `vol_modo`; `rodal_marcas.especie`). El detalle está en la sección 5.18 y en [`MODULO-SIBIFOR.md`](MODULO-SIBIFOR.md).

La versión **3.27** mejora la **Guía de campo** con **10 ilustraciones y diagramas SVG de apoyo** (`guia-arte.js`, offline): flujo de trabajo, avistamiento vs. indicio, formulario de fauna anotado, tipos de indicio, fotografía correcta/incorrecta, metodologías CONAFOR, cálculo de incidencia, escala de severidad, signos/síntomas y fotografías del daño. `index.html` carga `guia-arte.js` antes de `app.js` y `sw.js` lo precachea; caché `rodal-v75`. El detalle está en la sección 5.17.

La versión **3.26** ajusta tres flujos de campo: **Marqueo** inicia únicamente con la **selección del predio** y solo después despliega la información en orden (predio → anualidad → rodales autorizados → ruta); **Guía** agrega las pestañas **Registro de fauna** y **Sanidad forestal** con explicación detallada del llenado; y **Biodiversidad → Registros** exige seleccionar primero el **predio** para mostrar sus registros, métricas y CSV. Caché `rodal-v74`; el detalle está en las secciones 5.14 y 5.17.

La versión **3.25** integra el resumen del predio con el **polígono autorizado** y el **origen y trazabilidad** después de la tarjeta de autorización; agrega el menú principal **Marqueo** (seis accesos en la barra) con predio, anualidad, rodales autorizados y ruta GPS al rodal más cercano con distancia y rumbo en pantalla y en el mapa; **Iniciar marqueo** solo se habilita dentro del rodal. También añade **fotografía de evidencia** en fauna (`foto`) y la pestaña **Sanidad** con ficha de campo CONAFOR (`r.sanidad`), además de `rodal_sanidad` y `rodal_fauna.foto` en Supabase. Caché `rodal-v73`; el detalle está en las secciones 5.13 a 5.16 y en `MODULO-MARQUEO-SANIDAD.md`.

La versión **3.24** ajusta el filtro del mapa principal al orden **Predio → Anualidad → Rodal**: al elegir un predio, el selector Rodal se llena solo con sus rodales y, al elegir una anualidad, se limita a los de ese año; con «Todos los predios» y «Todas» los rodales se agrupan por predio. Cada vez que se aplica un filtro (Predio, Anualidad, Rodal, Estado o búsqueda) el mapa hace **zoom automático** a los rodales visibles, y si los filtros cambian durante una animación se detiene la anterior para aplicar el nuevo encuadre. Además refuerza la lectura del QR en iPhone (cámara e imagen): la vista previa se conecta antes de esperar a jsQR, se esperan frames reales con `readyState ≥ 2` sin depender de `play()`, el cuadro se reduce a 800 px y la imagen se lee por escalas seguras con fondo blanco, sin `capture` forzado y limpiando el input. Caché `rodal-v72`; sin cambios de esquema. El detalle está en las secciones 5.11 y 5.12.

La versión **3.23** incorporó la jerarquía del filtro del mapa principal: el panel **Filtros** muestra primero **Predio** y después **Rodal** con los rodales de ese predio (con «Todos los predios», Rodal los agrupa por predio). Al cambiar de predio se limpia el rodal y el mapa muestra solo los rodales del predio; en el mapa de un predio el Predio es fijo y Rodal solo lista los suyos. Caché `rodal-v71`; sin cambios de esquema. El detalle está en la sección 5.11.

La versión **3.22** refuerza la entrega y el diagnóstico de la cámara: el estado y la ayuda de permisos se muestran arriba del video, se avisa si la app está dentro de un marco (con enlace para abrirla en pestaña nueva), se verifica la reproducción real del video (`PlaybackError`) y `index.html` carga `app.js?v=3.22`; el service worker (`rodal-v70`) precachea esa URL y sirve `app.js`/`styles.css` primero por red para que las correcciones lleguen aunque el dispositivo conserve un service worker anterior. Caché `rodal-v70`; sin cambios de esquema.

La versión **3.21** corrige la cámara para escanear el QR del oficio: la hoja libera el stream al cerrarse o cambiar de pestaña, `getUserMedia` se llama antes de esperar jsQR para conservar el gesto del usuario (Safari/iOS), se reintenta con configuraciones de cámara más simples si la primera falla, `ensureScript` reutiliza el script sin duplicarlo y se muestran estados e instrucciones claras de permisos (HTTPS, permiso bloqueado, cámara ocupada, sin cámara). Caché `rodal-v69`; sin cambios de esquema. El detalle está en la sección 5.10.

La versión **3.20** lleva las Especies del oficio al **Control de la clave** del año que corresponda (2026 o la anualidad elegida en el filtro de rodales) y a la tabla principal del **Resumen por anualidad** (columna Especies del oficio), con los campos Autorizado, Asignado, Marcado, Falta, Árboles, Avance y Estado. El asignado por Especie usa el cupo capturado por Especie si existe; si el rodal se capturó por grupo base, reparte ese cupo entre las Especies del grupo según su volumen autorizado en el oficio de la anualidad. Caché `rodal-v68`; sin cambios de esquema.

La versión **3.19** captura todas las Especies del campo **Especie** de las anualidades del oficio (`especiesAnualidad`) y las usa como opciones de especie del marqueo (con su cupo autorizado por anualidad) y en el desglose de todos los resúmenes por anualidad (ficha del predio, control de la clave, autorización, pestaña Resumen, informes comparativo/por anualidad/por rodal y CSV). Cada marca y fila de libreta guarda `especie` y `grupo` base; la matriz Ø × altura usa las especies del oficio; «Otras hojosas» se clasifica en Hojosas y «Pinus muerto» en Pino. Caché `rodal-v67`; sin cambios de esquema. El detalle está en la sección 5.9.

La versión **3.18** corrige la importación del oficio SEMARNAT desde QR, imagen, PDF o texto para que capture toda la información del resolutivo: lee la tabla del predio por columnas (con titular en varios renglones), toma los vértices UTM con o sin decimales (polígono del oficio), completa especies y normas y guarda el polígono como límite del predio; al reimportar sobre un predio existente prefiere el polígono del oficio (respeta límites de archivo o manuales) y reutiliza la autorización vinculada para no duplicarla. Caché `rodal-v66`; sin cambios de esquema. El detalle está en la sección 5.8.3.

La versión **3.17** añade la sub-pestaña **NOM-059** dentro de **Biodiversidad** (la barra queda **Registros, Guía, Territorio y NOM-059**). Incluye una guía amigable de la **NOM-059-SEMARNAT-2026** (categorías E/P/A/Pr con conteos y reglas de asignación, integración de la Lista, MER de los Anexos I y II, cambios de la edición 2026, texto completo de los 12 apartados, considerandos, prefacio y 362 referencias con buscador), el explorador de los **2,759 taxa** de la Lista 2026 (47 E, 599 P, 943 A, 1,170 Pr; 1,620 endémicas), una ficha NOM por taxón con taxonomía, sinónimos, nombres comunes, IUCN global, **coincidencias por entidad con registros públicos de GBIF** (Chihuahua 368, Durango 366, Sinaloa 364 especies) y **referencias de la NOM** relacionadas, **21 fichas regionales ampliadas** de la Sierra Madre Occidental y Durango, un **match territorial** por entidad con regiones y ANP de referencia, y el cruce de la Guía de 26 especies con la Lista 2026 (7 de especie, 9 solo subespecie o población, 10 no listadas). Todo es offline (`nom059-2026-norma.js`, `nom059-2026-especies.js`), no cambia el esquema de datos y usa la caché `rodal-v65`. El detalle está en [`MODULO-NOM-059.md`](MODULO-NOM-059.md).

---

## 2. Objetivo y alcance

### 2.1 Objetivo general

Ordenar el flujo operativo que va desde el oficio de autorización hasta el informe de
marqueo, asegurando que los rodales importados pertenezcan al área autorizada y que los
volúmenes autorizados y las existencias reales queden registrados por especie.

### 2.2 Objetivos específicos

- Estandarizar la importación vectorial de rodales con campos mínimos obligatorios.
- Separar conceptualmente **existencias reales** (inventario en pie) de **volumen
  autorizado** (cupo de la anualidad).
- Verificar geométricamente que los rodales queden dentro de la poligonal del oficio.
- Reflejar ambos volúmenes en la app, en los reportes y en la sincronización con Supabase.
- Dejar constancia documental del flujo mediante esta memoria y una guía de uso en PowerPoint.

### 2.3 Fuera de alcance

- Sustituir los formatos oficiales de la SEMARNAT.
- Validar la propiedad legal del predio o la vigencia registral.
- Resolver intersecciones catastrales o conflictos de límites entre predios.
- Operar como sistema de información oficial o como SiMarFor.

---

## 3. Marco de referencia

El diseño toma como referencia el flujo de marqueo presentado en el video institucional
sobre SiMarFor y las prácticas de documentación forestal en Durango. La aplicación:

- **no se presenta** como SiMarFor ni como software de la SEMARNAT;
- mantiene un aviso visible en el informe y en la interfaz;
- conserva el texto completo del oficio como respaldo;
- permite cotejar los datos con el programa de manejo y la autorización vigente.

La memoria no constituye asesoría legal. La autoridad puede solicitar formatos, firmas o
anexos adicionales que deberán integrarse al expediente.

---

## 4. Arquitectura de la solución

### 4.1 Componentes

| Componente | Implementación | Función |
| --- | --- | --- |
| Interfaz | HTML, CSS y JavaScript sin framework | App móvil-first instalable |
| Persistencia local | `localStorage` (`rodal.marqueo.v1`) | Fuente primaria de datos en campo |
| Service worker | `sw.js` | App shell y mapas offline |
| Mapas | Leaflet + Esri World Imagery | Visualización y descarga de teselas |
| Geometría | Utilidades propias | Área, centroide, punto en polígono, UTM→WGS84 |
| Vectorial | KML/KMZ/GeoJSON + shpjs | Importación de rodales |
| QR | jsQR | Lectura local del QR del oficio |
| PDF | pdf.js | Extracción local del texto del oficio |
| Nube opcional | Supabase REST/Auth | Espacio de trabajo compartido con roles y sincronización colaborativa |
| Descarga del oficio | `/api/descargar-resolutivo` en Vercel o Edge Function `descargar-resolutivo` en Supabase | Descarga el PDF oficial del QR sorteando CORS, con lista blanca y JWT; en GitHub Pages usa la Edge Function y, si no está, guía a la carga manual |
| Concurrencia | Revisión optimista + mezcla de tres vías | Evita que un usuario reemplace el trabajo de otro |
| Informes | `informe.html` imprimible | Informe MRV por rodal, marqueo o anualidad |

### 4.2 Principios

- **Local-first:** la app funciona sin conexión; la nube es una copia opcional.
- **Trazabilidad:** cada rodal conserva su geometría, sus volúmenes, su validación y sus marcas.
- **Reversibilidad:** las marcas y los marqueos parciales se pueden corregir o eliminar.
- **Separación de conceptos:** existencia real ≠ volumen autorizado ≠ volumen marcado.
- **Colaboración sin pérdidas:** varios usuarios pueden marcar rodales distintos del mismo
  predio; los cambios se combinan y solo se pregunta cuando el mismo dato choca.

---

## 5. Flujo operativo actualizado

```
1. Dar de alta el predio (Desde oficio SEMARNAT por QR / PDF / texto, o Captura manual)
        ↓
2. En la misma ficha: datos generales, límite del predio (KML / KMZ / SHP / GeoJSON o
   vértices) y, si existe, oficio/autorización SEMARNAT vinculada
        ↓
3. Importar rodales (KML / KMZ / SHP / GeoJSON; plantilla shapefile descargable)
        ↓
4. Revisar campos y validar la ubicación contra la poligonal
        ↓
5. Corregir, confirmar o excluir rodales
        ↓
6. Marcar en campo (GPS con coordenadas geográficas y UTM + categoría diamétrica + altura)
        ↓
7. Generar informe MRV por rodal, marqueo o anualidad
        ↓
8. Respaldar (JSON / Supabase) y archivar el expediente
```

### 5.1 Carga de la autorización

La autorización se puede cargar por cámara (QR), imagen, PDF o texto pegado. El QR del
resolutivo contiene la liga al PDF oficial; con sesión en Supabase e internet la app
puede **descargarlo e importarlo directo** (el servidor de SEMARNAT no envía CORS, por eso
la descarga pasa por una función del servidor). En **GitHub Pages** usa la Edge Function
`descargar-resolutivo` (o `index`); en **Vercel** intenta primero
`/api/descargar-resolutivo` y, si falta o no está configurada, recurre a la Edge Function.
Si ninguna función está disponible, sin sesión o sin red, la app muestra un aviso claro
con **Abrir PDF oficial** e **Ir a la pestaña PDF**: se abre la liga, se descarga el
oficio y se carga en la pestaña **PDF**; si es un escaneo sin texto, se pega en **Texto**.
La app extrae y prellena la **ficha unificada del predio** con:

- predio, municipio, estado y titular;
- oficio, bitácora, fecha, vigencia, turno y ciclo de corta;
- sistema silvícola y método;
- superficies total, forestal, a aprovechar y a intervenir;
- volumen total y filas de volumen por anualidad y especie, cada una con su **clave de
  anualidad** derivada del campo PERIODO (año de inicio del periodo, editable);
- responsable técnico, registro forestal, martillo, monograma y código;
- especies, normas y áreas de protección;
- vértices de la poligonal.

Los vértices se interpretan como **UTM en metros** (zona 13N por defecto, editable) y se
convierten a WGS84. La superficie se calcula con los pares UTM originales para que coincida
con el oficio. Desde la versión 3.18 la lectura tolera los oficios recientes: separa la tabla
del predio por columnas antes de aplanar el texto, acumula el titular en varios renglones,
acepta vértices con decimales, reconoce las especies aunque falte “por” o haya comas o
erratas de captura (`Pinus, arizonica`, `Pimus`) y recorta el nombre del predio en
`POR CONDUCTO` (detalle en la sección 5.8.3). El estado del límite y las fichas muestran la
superficie calculada sobre los pares UTM originales (`authAreaHa`) y el número de vértices
cuando el límite proviene del oficio. Desde la versión 3.19 también se guarda
`autorizacion.especiesAnualidad` con todas las Especies del campo Especie de las anualidades
(orden de aparición), que se usan en el marqueo y en todos los resúmenes por anualidad
(detalle en la sección 5.9).

### 5.2 Alta y límite del predio

La portada muestra solo el listado de predios. El botón **+** ofrece **Desde oficio
SEMARNAT** o **Captura manual**, y ambas rutas abren la misma ficha:

- **Datos generales**: nombre, municipio, estado, anualidad y superficie.
- **Límite del predio**: importación de KML, KMZ, SHP o GeoJSON o captura de vértices;
  el límite se guarda en `predio.geometria` con `predio.limiteFuente`
  (`archivo`, `manual`, `oficio`) y se dibuja como capa propia en el mapa.
- **Oficio SEMARNAT (opcional)**: campos de la autorización y filas de anualidades. Si se
  deja vacío, solo se guarda el predio y no se crea autorización; si tiene datos, se crea
  o actualiza la autorización y se conserva su texto, URL, resolutivo y origen.

Si el predio no tiene límite propio y el oficio trae poligonal, el límite se toma del
oficio. La relación predio-autorización se guarda en ambos sentidos:

- `predio.autorizacionId`
- `autorizacion.predioId`

Si el predio no tiene autorización, la importación de rodales funciona igual, pero la
validación espacial queda como `sin_autorizacion` hasta que se cargue el oficio.

### 5.3 Importación de rodales

Formatos admitidos:

| Formato | Entrada | Observaciones |
| --- | --- | --- |
| KML | `.kml` | Lee `Placemark`, `Polygon`, `ExtendedData` y `SimpleData` |
| KMZ | `.kmz` | Descomprime y lee el KML interno |
| Shapefile | `.zip` o `.shp` + `.dbf` + `.prj` | Usa la proyección del `.prj` cuando existe |
| GeoJSON | `.geojson`, `.json` | `FeatureCollection`, `Feature`, `Polygon`, `MultiPolygon` |

La app ofrece además la **plantilla shapefile** `forestal-pwa/plantillas/plantilla_rodales_shp.zip`
(con `LEEME.txt`) para estandarizar la importación de rodales: 3 rodales de ejemplo en
WGS84 con campos `NUMERO`, `NOMBRE`, `ANUALIDAD`, `SUP_HA`, `INTENSIDAD`, `PINO_AUT`,
`OCON_AUT`, `HOJ_AUT`, `PINO_REAL`, `OCON_REAL`, `HOJ_REAL` (abreviados a 10 caracteres por
el DBF). `ANUALIDAD` (año de la clave, ej. `2026`) vincula cada rodal con los marqueos, el
control de volumen y los filtros de rodales disponibles.

La importación también reconoce el **shapefile real de programas de manejo**
(`pmf_rodal_utm` y similares) con los campos `RODAL`, `SUPERFICIE`, `ANUALIDAD`,
`VOL_PINO`, `VOL_ENC`, `VOL_TOTAL`, `CLAS_SUP`, `TRAT_SILV`, `SUBCLAS` y `NSUP`:

- `VOL_PINO` se asigna a Pino, `VOL_ENC` (encino/hojosa) a Hojosas y el remanente
  `VOL_TOTAL − VOL_PINO − VOL_ENC` a Otras coníferas.
- Cada polígono con `ANUALIDAD` válida se agrupa en su clave; un archivo con varias
  anualidades (por ejemplo 2017–2026) se importa en una sola operación.
- Las filas sin volumen o con `ANUALIDAD = 0` se excluyen por defecto; si se incluyen
  manualmente se importan con `anualidad = 0` y quedan como **No programado para
  aprovechamiento** (solo visualización, sin marqueo).
- La vista previa es **paginada** (40 filas por página), editable y muestra número,
  superficie, anualidad, validación, clasificación y volúmenes; la geometría se redondea a
  6 decimales (~11 cm) para reducir el tamaño del estado local y de la nube.
- `CLAS_SUP`, `TRAT_SILV`, `SUBCLAS` y `NSUP` se conservan en el rodal como `clasSup`,
  `tratamiento`, `subclas` y `nsup`.

La vista previa permite corregir número, superficie, volúmenes e intensidad antes de
importar. También permite crear un predio nuevo o agregar los rodales a uno existente. Si
el archivo trae `ANUALIDAD`, la casilla **Usar ANUALIDAD del archivo** viene activada y
cada rodal hereda su clave; si se desactiva, se usa la **clave de anualidad** elegida en el
selector (solo claves autorizadas del predio). Antes de confirmar, la hoja muestra un bloque
de **control por cada clave detectada** y compara los volúmenes importados con el cupo
autorizado del periodo, total y por grupo: avisa cuánto falta por asignar y, si la
selección excede, muestra una **observación** y al confirmar **toma el límite autorizado**:
reparte proporcionalmente el cupo disponible entre los rodales seleccionados de la clave
(por grupo y luego por total), guarda el volumen ajustado, registra la observación en
`rodal.observaciones` de cada rodal ajustado y en las notas de la autorización, y continúa
con la importación para poder seguir trabajando. El usuario también puede volver a la
vista previa para excluir filas o corregir volúmenes antes de importar.

### 5.4 Validación espacial

Para cada polígono se muestrean **todos sus vértices** y su **centroide** contra la
poligonal autorizada:

| Estado | Criterio | Comportamiento |
| --- | --- | --- |
| `dentro` | Todos los puntos muestreados caen dentro | Se importa activado |
| `parcial` | Algunos puntos caen dentro | Se importa activado con advertencia |
| `fuera` | Ningún punto cae dentro | Se desactiva; requiere confirmación |
| `sin_autorizacion` | El predio no tiene poligonal | Se importa sin validar |

La validación se guarda en `rodal.validacion`:

```json
{
  "estado": "dentro",
  "pct": 1,
  "n": 6,
  "dentro": 6,
  "authId": "auth-...",
  "fecha": "2026-12-10T..."
}
```

Puede recalcularse desde **Predio → Validar rodales** o desde la ficha del rodal. El
resultado se muestra como una etiqueta en la lista de rodales y en el formulario.

> **Nota técnica:** es una prueba de punto en polígono sobre vértices y centroide, adecuada
> para detectar rodales claramente fuera del oficio. No sustituye una intersección
> topológica ni un levantamiento catastral. Los casos limítrofes deben revisarse en el mapa.

### 5.5 Rodal no programado para aprovechamiento

Un rodal se considera **No programado para aprovechamiento** cuando no tiene volumen
autorizado (`suma de autorizado = 0`) **y/o** no tiene anualidad asignada (`anualidad = 0`).

- Se conserva visible en el listado, el mapa, el popup y la ficha con la leyenda exacta
  **No programado para aprovechamiento**; en el mapa se dibuja con polígono gris discontinuo.
- El listado lo agrupa bajo **Sin anualidad**, sin barra de avance; conserva ficha, mapa,
  resumen, fauna, exportaciones e informe (el informe muestra la leyenda).
- No permite capturar marqueo ni crear, activar, editar, cerrar o eliminar marqueos; los
  manejadores de eventos también bloquean altas forzadas con el aviso correspondiente.
- El rodal se puede editar después para asignarle volumen autorizado y anualidad; al cumplir
  ambas condiciones vuelve a estar programado y habilita el marqueo normal.
- En el mapa, las capas de los rodales no programados se agregan antes que las de los
  programados: si dos polígonos se solapan, el toque sobre el traslape abre el popup del
  rodal programado (con volumen y anualidad) y no muestra la leyenda *No programado para
  aprovechamiento* sobre un rodal programado. El rodal no programado conserva su propio
  popup en las zonas donde no lo cubre un rodal programado.
- El popup del rodal no programado muestra su volumen autorizado real (suma de
  `autorizado`), que puede ser mayor que 0 cuando solo falta la anualidad.
- Al editar un rodal sin anualidad, el formulario muestra **Sin asignar** y lo conserva en
  `anualidad = 0` hasta que se elija una clave; no asigna automáticamente la anualidad del
  predio. Al asignar volumen y clave, el rodal pasa a programado y habilita el marqueo.
- En la importación, las filas sin volumen o con `ANUALIDAD = 0` siguen excluidas por
  defecto; si se marcan manualmente se importan con `anualidad = 0` y la vista previa las
  identifica como **No programado para aprovechamiento**.

### 5.6 Modos de captura del marqueo: árbol por árbol o resumen de libreta

Al abrir el marqueo de un rodal programado, la pestaña **Marqueo** ofrece un selector con
dos modos de captura para el marqueo activo:

- **Árbol por árbol** (modo actual por omisión): grupo de especie → categoría diamétrica →
  categoría de altura; cada árbol queda como una marca individual con su volumen, fecha y
  GPS si se capturó dentro del rodal.
- **Resumen de libreta de campo**: matriz editable **Ø × altura** organizada en pestañas por
  grupo de especie. Las filas son los diámetros (cm) y las columnas las alturas (m); cada
  celda captura el número de árboles de ese grupo, diámetro y altura. La matriz calcula en
  vivo los totales por **fila** (diámetro), **columna** (altura), **grupo** y **generales**,
  el volumen del grupo y el volumen total con `(π / 4) × (D / 100)² × H × f × árboles`
  (coeficiente mórfico del grupo), y una **nota** libre. Se muestran las categorías
  configuradas de diámetro y altura y se agregan las que ya existan en filas guardadas.
  Al guardar, cada celda con conteo se convierte en una fila de `resumen.filas`
  (`grupo`, `diametro`, `altura`, `arboles`); las celdas vacías o en cero no generan fila.

El resumen se guarda en el marqueo (`modo: 'resumen'`, `resumen.filas[]`,
`resumen.nota`, `resumen.actualizado`). En modo resumen, las marcas individuales que ya
existieran en el marqueo se conservan pero se excluyen de las estadísticas y del informe;
las filas del resumen se integran a los totales por grupo, por diámetro, por altura, por
producto y a la matriz Ø × altura, de modo que el panel de avance, la ficha del rodal, el
resumen, el control de volumen, las exportaciones y el informe reflejan el mismo volumen.
Volver a **Árbol por árbol** restaura las marcas individuales sin borrar el resumen
guardado, y regresar a **Resumen de libreta** vuelve a aplicar las filas.

El resumen puede editarse después con la misma matriz Ø × altura desde tres puntos:

- **Rodal → Resumen → Editar resumen de libreta**, que abre la matriz con los conteos
  precargados, permite corregirlos y recalcula totales; exige al menos un árbol.
- **Rodal → Marqueos → Editar** de un marqueo existente: el formulario incluye la matriz
  Ø × altura. En modo resumen guarda metadatos y libreta (si se modifican los conteos exige
  al menos un árbol y actualiza `actualizado`). En modo árbol la matriz es opcional y solo
  cambia el marqueo a modo resumen si se modifican o capturan conteos; editar solo los
  metadatos conserva el modo árbol y el resumen antiguo sin reactivarlo.
- El **informe del rodal** (`informe.html`), en la tabla **D. RESUMEN DE LIBRETA DE
  CAMPO**, con el botón **Editar resumen de libreta**; el modal usa la misma matriz con
  pestañas por grupo y totales, valida al menos un árbol, guarda el cambio en
  `localStorage` (`rodal.marqueo.v1`) y vuelve a renderizar el informe.

Los rodales **No programado para aprovechamiento** no muestran el selector ni el formulario
de resumen, y cualquier intento forzado de edición se bloquea con el aviso correspondiente.

### 5.7 Módulo SiBiFor (parámetros biométricos por UMAFOR)

Entre las versiones 3.15 y 3.27, **SiBiFor** se abría únicamente desde **Ajustes** (tarjeta
**SiBiFor · parámetros por UMAFOR**), con la barra marcando Ajustes. **Desde la versión 3.28**
vive en la quinta pestaña de **Guía** (**Guía → SiBiFor**), la barra marca **Guía**, Ajustes
ya no muestra la tarjeta y sus modelos se vinculan al predio por UMAFOR para calcular el
volumen en Marqueo. Permite capturar, consultar y calcular parámetros biométricos por
UMAFOR y especie; incluye 3 ejemplos del manual (0801) y 16 modelos regionales Vf/Vta de la
UMAFOR 1005. El detalle completo de campos, fórmulas, modelos y selección está en
[`MODULO-SIBIFOR.md`](MODULO-SIBIFOR.md) y en la sección 5.18.

- **Estados piloto:** Chihuahua (`08`), Durango (`10`) y Sinaloa (`25`), con chips de
  filtro y conteo. La clave de UMAFOR debe tener **4 dígitos** e iniciar con el código del
  estado; los nombres solo se autocompletan para `0801` (Casas Grandes) y `0808`
  (Guadalupe y Calvo), documentados en el manual.
- **Tres familias de modelos:**
  - **Volumen (Schumacher-Hall):** `vrtacc = a0·d^a1·h^a2`,
    `vramascc = b0·d²`, `vtacc = vrtacc + vramascc`, `vrtasc = vrtacc·g2`
    (`d > 7.5 cm`; `g2` opcional).
  - **Ahusamiento-volumen (Fang et al. 2000):** `k = π/40000`, `q = hi/h`,
    tramos `I1` en `[p1, p2)` e `I2` en `[p2, 1]` (el punto `q = p2` corresponde al tramo
    superior); calcula `di` (cm), `disc = di·g1` (cm), `V = a0·d^a1·h^a2` y `vi` (m³)
    hasta la altura de interés.
  - **Índice de sitio (GADA Chapman-Richards):** `f(t) = 1 − e^(−a·t)`,
    `L0 = ln(f(t1))`, `A = ln(H1) − b0·L0`, `X = 0.5·(A + sqrt(A² − 4·b1·L0))`,
    `IS = H1·[f(t_ref)/f(t1)]^(b0 + b1/X)` y `H2` a la edad futura `t2` si se captura.
- **Validaciones:** en volumen `a0,a1,a2 > 0`, `b0,g2 ≥ 0`; en ahusamiento
  `a0,a1,a2,b1,b2,b3,g1,g2 > 0` y `0 < p1 < p2 < 1`; en sitio `a > 0`, `b1 ≠ 0`,
  `t_ref > 0`; además `0 ≤ R² ≤ 1`, `REMC ≥ 0` y `n ≥ 0`. La calculadora bloquea
  `d ≤ 7.5 cm`, `h ≤ 0`, `hst` fuera de `[0, h)`, `hi` fuera de `[hst, h]` y edades no
  positivas.
- **Sin parámetros oficiales precargados:** la vista advierte que las 6,414 ecuaciones
  oficiales por UMAFOR y especie están en el CD-ROM anexo al manual CONAFOR (2018), no
  incluido en el PDF; los 3 registros semilla de la UMAFOR `0801` (Chihuahua) llevan la
  etiqueta **ejemplo del manual** y no sustituyen parámetros oficiales. Si el usuario
  elimina todos los parámetros se respeta `parametros: []`; si faltan ejemplos se ofrece
  **Cargar ejemplos del manual** sin duplicar los existentes.
- **Permisos:** Admin y Responsable Técnico capturan, editan y eliminan; Auxiliar de
  campo solo consulta y usa la calculadora; los intentos forzados de alta/edición se
  bloquean.
- **Evidencia numérica:** los ejemplos del manual se reproducen con las fórmulas
  implementadas: *Pinus arizonica* (d=45.5, h=27.3) → 2.198 / 0.141 / 2.339 / 1.750 m³;
  *P. durangensis* (d=46, h=19.2, hst=0.05, hi=16) → `di = 14.01 cm`, `disc = 12.38 cm`,
  `V = 1.614`, `vi = 1.596 m³`; índice de sitio → `H2 = 28.78 m`, `IS = 28.86 m`,
  `IS = 25.00 m` y `H2 = 30.28 m` (el manual imprime 17.4 m en este último caso; se
  documenta la discrepancia).
- **Errata adoptada:** en ahusamiento, el ejemplo resuelto usa `b1 = 0.000008` (el texto
  de “Datos”, p. 39, imprime `0.0000088`); con `0.000008` se reproduce `di = 14.01 cm`.

### 5.8 Módulo Biodiversidad (fauna e indicios por rodal)

La versión 3.15 agrega **Biodiversidad** como tercera pestaña de la barra principal
(`route.name = 'biodiversidad'`, `data-action="nav-biodiversidad"`), con el botón
flotante de alta (`bio-add`). El detalle completo de campos, pantallas, métricas y
límites está en [`MODULO-BIODIVERSIDAD.md`](MODULO-BIODIVERSIDAD.md).

- **Unidad mínima de manejo:** el **rodal**; los registros viven en `r.fauna[]` y se
  comparten con la pestaña **Fauna** de la ficha del rodal, el respaldo JSON, la mezcla
  de la nube y Supabase.
- **Registro:** avistamiento o indicio de **aves, mamíferos y reptiles**, con subtipo de
  indicio (`huella`, `rasgo`, `restos`, `piel`, `heces`, `otro`), especie o descripción,
  cantidad, sexo (`macho`, `hembra`, `mixto` o vacío), edad (`cria`, `juvenil`,
  `adulto`, `mixto` o vacío), fecha, hora, nota y coordenada GPS opcional (latitud,
  longitud y precisión en metros). Si no se captura hora se usa 12:00 local; el GPS se
  valida en rango y debe capturarse latitud y longitud juntas.
- **Tablero:** 4 métricas (Registros, Riqueza de especies, Avistamientos, Indicios),
  riqueza por grupo (especies y registros), **Shannon H′ = −Σ pᵢ·ln(pᵢ)** por frecuencia
  de registros por especie, **equidad de Pielou J′ = H′/ln(S)**, y hasta 10 especies más
  registradas. Es una métrica descriptiva: no ajusta por esfuerzo ni detectabilidad.
- **Filtros y búsqueda:** chips de grupo y tipo con conteo, búsqueda sin acentos por
  especie/nota/subtipo/grupo/predio/municipio/rodal, selects de predio, rodal
  dependiente y año, botón Limpiar y exportación CSV filtrada
  (`biodiversidad_registros.csv`: predio, rodal, anualidad, grupo, tipo, subtipo,
  especie, cantidad, sexo, edad, fecha, hora, lat, lng, precision_m, nota).
- **Listado:** agrupado por predio + rodal con conteo de registros y especies; cada fila
  muestra icono de grupo, especie, meta, nota y GPS; botones Editar (`bio-edit`) y
  Eliminar (`bio-del` con confirmación). El formulario compartido permite elegir predio y
  rodal y mover un registro conservando su `id`.
- **Compatibilidad:** los registros antiguos sin campos nuevos se migran con
  `subtipo = ''`, `cantidad = 1`, `sexo/edad/hora = ''`, `lat/lng/acc = null`.
- **Permisos:** todos los roles, incluido Auxiliar de campo, capturan, editan y eliminan;
  el botón **Agregar predio** del estado vacío solo se muestra a roles con alta de
  predios.
- **Referencias de la fuente:** riqueza de especies como métrica sencilla, coordenada
  opcional del avistamiento o hallazgo, muestreo anual de referencia 1/10, 1/5 o 1/12 de
  la superficie aprovechable, apoyo a auditorías técnicas preventivas y certificación
  (transcripción SiMarFor, marcas `[90:06]`, `[90:43]`, `[110:03]`, `[110:43]`,
  `[111:23]`).

### 5.8.1 Acervo de consulta de Biodiversidad (v3.16)

La versión 3.16 agrega tres sub-pestañas en **Biodiversidad** (`ui.bioTab`: `registros`
por defecto, `guia` y `territorio`) y datos curados locales cargados antes de `app.js`:

- **Archivos de datos:** `biodiversidad-arte.js` (`BIO_ARTE`, 21 ilustraciones SVG
  propias), `biodiversidad-especies.js` (`BIO_AMBIENTES` y 8 aves en `BIO_ESPECIES`),
  `biodiversidad-especies-mamiferos.js` (12 mamíferos añadidos a `BIO_ESPECIES`),
  `biodiversidad-especies-reptiles.js` (6 reptiles añadidos y `BIO_INDICIOS`),
  `biodiversidad-geo.js` (`BIO_ESTADOS`, `BIO_PISOS`, `BIO_CUENCAS`, `BIO_REGIONES` y
  `BIO_UTM_NOTA`).
- **Guía de especies:** 26 fichas (aves 8, mamíferos 12, reptiles 6) con campos
  `nombre`, `cientifico`, `grupo`, `arte`, `alias`, `tamanoClase`, `tamano`,
  `ambientes`, `altMin/altMax`, `altitud`, `actividad`, `actividadClase`, `dieta`,
  `estatusNom`, `estatusUicn`, `rasgos`, `huellas`, `rasgosCampo`, `similares` y
  `notas`; búsqueda normalizada sin acentos (`normKey`) sobre nombre, científico, alias,
  rasgos, huellas, hábitat y notas; chips de grupo con conteo y de ambiente (6
  ambientes); contador `N de 26`; 5 acordeones de lectura rápida de indicios; ficha en
  hoja inferior con estatus orientativo y botones **Registrar indicio** y **Registrar
  esta especie** que abren el formulario compartido con `prefill` (grupo, tipo,
  especie). Las filas de registro con especie conocida muestran el botón **Ficha**; el
  datalist de especie incluye nombres comunes y científicos.
- **Identificador guiado:** 5 pasos (`BIO_ID_PASOS`: grupo, tamaño, ambiente,
  actividad y evidencia), cada uno con opción *No estoy seguro* (no cuenta como
  criterio); el grupo funciona como filtro duro; `bioIdMatch` puntúa coincidencias y
  `bioIdResultadosHTML` muestra hasta 8 especies ordenadas por coincidencia, con
  confianza Alta (≥ 75 %), Media (≥ 50 %), Baja u Orientativa (sin criterios), motivo
  (`Coincide en N de N criterios`), y botones **Ver ficha** y **Registrar**; **Atrás**
  y **Reiniciar**.
- **Territorio:** herramienta de coordenadas con latitud/longitud decimal, DMS, UTM
  automática y UTM 12N/13N (WGS84; preferida y sugerida según el meridiano 108° W:
  poniente 12N, oriente 13N), estados posibles por recuadros aproximados
  (`BIO_ESTADOS`), validaciones de rango y campos vacíos, **Usar GPS** (`Rodal.gps`) y
  **Limpiar**; especies probables por ambiente y altitud (`bioProbablesList`, ambiente
  templado y 2200 m por defecto); 6 pisos altitudinales (1,800–2,500 m abierto por
  defecto), 9 regiones o áreas naturales protegidas de referencia y 9 cuencas
  hidrográficas, con chips que abren la ficha de la especie.
- **Sin cambios de esquema:** el acervo es estático; no modifica `db`, respaldo JSON,
  sincronización ni Supabase. La caché del service worker pasa a `rodal-v64` con los 5
  archivos nuevos en `ASSETS`.
- **Pruebas:** `biodiversidad-guia-test.mjs` (Playwright/Edge, móvil 412 × 915) valida
  el acervo completo, búsqueda, filtros, ficha, registro precargado, identificador,
  coordenadas/DMS/UTM, GPS, especies probables, acordeones, consulta sin rodales,
  ausencia de desbordes y errores JS; `biodiversidad-test.mjs`, `net-test.mjs`,
  `sibifor-test.mjs`, `no-programado-test.mjs` y `resumen-libreta-test.mjs` siguen en
  verde.

### 5.8.2 NOM-059-SEMARNAT-2026 (v3.17)

La versión 3.17 agrega la cuarta sub-pestaña de **Biodiversidad** (`ui.bioTab = 'nom'`)
con tres vistas internas (`ui.nomView`: `norma`, `especies`, `zonas`) y dos archivos de
datos locales cargados antes de `app.js`:

- **`nom059-2026-norma.js` (`NOM_NORMA`):** metadatos de la norma (publicación 21 dic 2026,
  vigencia 180 días naturales tras el DOF, sustituye a la NOM-059-SEMARNAT-2010),
  resumen amigable curado (qué es, 4 claves, 4 categorías con definición y regla de
  asignación, integración de la Lista, MER de los Anexos I y II, cambios 2026, en campo y
  en trámites), 12 apartados con texto íntegro (objetivo, objetivos, definiciones,
  especificación general, Lista, criterios, concordancia, conformidad, observancia,
  transitorios, Anexos I y II), 21 definiciones, tabla del Anexo II, 362 referencias
  bibliográficas, 31 considerandos y 157 párrafos de prefacio.
- **`nom059-2026-especies.js` (`NOM_ESPECIES`, `NOM_ESTADOS`, `NOM_META`, `NOM_FICHAS`):**
  los **2,759 taxa** de la Lista 2026 extraídos de las 8 tablas del documento oficial
  (Hongos 53, Plantas 1,067, Invertebrados 70, Peces 227, Anfibios 188, Reptiles 466,
  Aves 404, Mamíferos 284; E 47, P 599, A 943, Pr 1,170; 1,620 endémicas), con todos los
  campos de la Lista (familia, género, especie, infraespecie, autoridad, sinonimia,
  nombres comunes, distribución y categoría), estados con registros públicos GBIF en
  México y categoría UICN global, y 21 fichas regionales ampliadas.
- **La norma:** hero con cifras y accesos; *En 30 segundos*; acordeones de categorías;
  integración de la Lista; MER de fauna/hongos/invertebrados y de plantas; cambios de la
  edición 2026; recomendaciones en campo y trámites; texto completo con resúmenes por
  apartado y despliegue del texto íntegro; bibliografía de 362 referencias con buscador y
  paginación de 20 en 20; considerandos y prefacio desplegables.
- **Especies:** búsqueda sin acentos (`normKey`) ordenada por relevancia (coincidencia
  exacta, prefijo, nombre común, nombre científico), filtros por grupo, categoría, zona
  (Chihuahua, Durango, Sinaloa) y solo endémicas, tarjetas con chips de entidad y
  paginación de 30 en 30; botón **Limpiar** dinámico.
- **Ficha NOM:** banner de categoría con definición; etiquetas de grupo, NOM-2026,
  endemismo y UICN; aviso *Aplica a* cuando la norma lista una población o subespecie;
  ficha regional ampliada (21 especies); ficha técnica; sinónimos desplegables; zonas con
  registros públicos GBIF en México (con nota para taxa infraespecíficos); referencias de
  la NOM (ficha regional + grupo/subgrupo/familia + coincidencias de género o epíteto en
  el apartado 9); acciones **Registrar avistamiento** (solo ave, mamífero o reptil;
  precarga el formulario de fauna), **Ficha de campo** (si está en la guía de 26) y
  **Cerrar**.
- **Zonas (match territorial):** selector Chihuahua/Durango/Sinaloa; resumen de taxa con
  registros, endémicas y registros totales; chips de categoría por entidad; fichas
  regionales destacadas; regiones y ANP de referencia con municipios, ambientes, fichas
  regionales y especies de la guía; listado filtrable de taxa con registros en la entidad;
  cruce **Guía de 26 especies vs. NOM 2026** (7 de especie, 9 solo infraespecie o
  población, 10 no listadas) y acceso a Territorio.
- **Guía de campo:** `nomGuiaInfo(sp)` cruza las 26 especies con la Lista 2026; la tarjeta
  muestra etiqueta NOM-2026 compacta, la ficha conserva su arte y agrega caja
  NOM-059-SEMARNAT-2026 con alcance y botón a la ficha NOM o a la lista de subespecies
  coincidentes; la búsqueda de la guía incluye el texto NOM-2026 y la nota final aclara
  que el estatus NOM es de la Lista 2026 y el UICN es global.
- **Match territorial (GBIF):** 2,673 nombres base consultados en `species/match`; 2,664
  con coincidencia (41 recuperados por sinónimos de la NOM); 9 sin coincidencia
  (*Hymenocallis durangensis*, *Gonolobus leotzinii*, *Matelea lilliputiana*, *Salvia
  guadajarensis*, *Ankylocythere barbouri*, *Pyrgulopsis minkleyi*, *Amerana draytonii*,
  *Kinosternon vogti*, *Abronia cunemica*). Registros de México por `stateProvince` con
  32 entidades normalizadas: Chihuahua 368 especies / 46,404 registros; Durango 366 /
  25,910; Sinaloa 364 / 56,350. El match territorial es a nivel de especie: las
  subespecies y variedades no se cuentan por separado en Zonas (su ficha muestra los
  registros del nombre base de la especie). Los registros públicos son un apoyo de consulta y no
  distribución potencial oficial; para subespecies los registros corresponden al nombre
  base.
- **Fichas regionales (21):** Oso negro, Lobo gris mexicano, Berrendo, Bisonte
  americano, Borrego cimarrón, Jaguar, Ocelote, Tigrillo, Quetzal orejón, Loro corona
  lila, Águila real, Cascabel de cola negra, Coralillo, Ajolote tarahumara, Rana de la
  Sierra Madre Occidental, Lagartija nocturna de la Sierra Madre Occidental, Pinabete de
  Chihuahua, Biznaga lanuda de Durango, Peyote, Lirio araña de Durango y Pino torcido.
  *Lithobates sierramadrensis*, *Xantusia sanchezi* e *Hymenocallis durangensis* usan
  coincidencia regional curada (Durango/Sinaloa o Durango).
- **Sin cambios de esquema:** los datos son estáticos; no modifican `db`, respaldo JSON,
  sincronización ni Supabase. La caché pasa a `rodal-v65` con los dos archivos nuevos en
  `ASSETS`; la versión visible en Ajustes es `3.17`. El FAB se oculta en NOM-059.
- **Pruebas:** `test_nom_ui.mjs` (Playwright/Edge, 412 × 915) valida 4 sub-pestañas,
  hero y conteos, categorías, MER, texto completo, bibliografía y buscador, filtros,
  paginación, orden de búsqueda, ficha de Oso negro, alta precargada, match territorial
  por entidad, ficha de Jaguar, cruce con la Guía y ausencia de desbordes/errores JS;
  `biodiversidad-guia-test.mjs` (actualizado a 4 sub-pestañas y NOM 2026),
  `biodiversidad-test.mjs`, `net-test.mjs`, `sibifor-test.mjs`, `no-programado-test.mjs`
  y `resumen-libreta-test.mjs` en verde.

### 5.8.3 Importación del oficio SEMARNAT (v3.18)

La versión 3.18 corrige la lectura de los oficios recientes (formato 2026) para que la
importación desde QR, imagen, PDF o texto llene toda la ficha del predio y su autorización:

- **Tabla del predio por columnas:** se lee el texto crudo por renglones antes de
  normalizar; la fila siguiente al encabezado `Nombre del predio | Municipio | Estado |
  Titular` se separa por dos o más espacios y las líneas de continuación del titular se
  acumulan hasta `Ubicación`, `Datum:`, `Nombre del predio`, `Vértice` o un punto numerado.
  Si el texto viene en una sola línea (oficios antiguos o pegados), se usa el respaldo
  `Nombre del predio: …` y la expresión regular por estado. El nombre del predio también
  se recorta en `POR CONDUCTO`.
- **Vértices UTM con decimales:** la tabla se corta entre `Latitud Norte / Y (m)` y
  `2. TURNO`; se aceptan coordenadas `x` de 4–9 dígitos y `y` de 5–9 dígitos con decimales
  opcionales y se conservan solo renglones numerados en orden (`n = 1, 2, 3…`). Cada par
  se guarda en `autorizacion.vertices[]` y forma el polígono del oficio con
  `polygonFromAuthVertices` (UTM 13N por omisión → WGS84).
- **Área y límite:** la superficie del polígono se calcula sobre los pares UTM originales
  (`authAreaHa`, 32,229.99 ha para el resolutivo OR-130/AR/0827/2026) y se usa en la ficha
  del predio, en la ficha de la autorización y en el popup del mapa; al importar, el
  polígono del oficio se guarda en `predio.geometria` con `limiteFuente = 'oficio'`.
  Al reimportar sobre un predio existente, el polígono del oficio recién leído tiene
  prioridad si el límite estaba vacío o también era del oficio; se respeta un límite
  `archivo` o `manual`. La tarjeta de la autorización ofrece **Reimportar oficio** y, si
  el PDF se reimporta sin liga QR, se reutiliza la autorización vinculada que coincide en
  oficio o bitácora para no duplicarla.
- **Especies y demás campos:** la lista se toma de `Las especies [por] aprovechar serán
  las siguientes: … . N.`; se separa por comas o `y`, se fusiona el género suelto con el
  epíteto (`Pinus, arizonica` → `Pinus arizonica`) y se corrige `Pimus` → `Pinus`. Se
  conservan oficio, bitácora, fecha, vigencia, turno, ciclo, sistema, método, superficies,
  volumen, responsable, registro forestal, martillo, monograma, código, normas y áreas de
  protección (cuando el oficio las trae).
- **Interfaz:** la tarjeta del predio muestra el número de oficio y el resolutivo; el
  resumen por anualidad indica el volumen total del oficio y el estado del límite muestra
  el número de vértices del oficio.
- **Caso de aceptación:** `ResolutivoMesa.pdf` (QR
  `http://sngf.semarnat.gob.mx:8080/MyPDFServer/pdf/Resolutivo202610121017531962SNGF10RLOS.PDF`,
  oficio `OR-130/AR/0827/2026`, Comunidad Lobos y Pescaderos, Tepehuanes, Durango) produce:
  predio y titular `POR CONDUCTO DEL COMISARIADO DE BIENES COMUNALES`, 14 vértices
  (403727.817, 2801048.178 … 402942.547, 2799923.016), polígono de 15 puntos, turno 75,
  ciclo 15, sistema `Combinado o mixto`, vigencia 2040-12-31, superficies 32,316.5308 /
  26,885.74 / 10,687.95 / 10,687.95 ha, volumen 260,362.52 m³, 62 filas de anualidades
  2026–2040, 13 especies, 4 normas, responsable `ASESORIA TECNICA FORESTAL INTEGRAL JUKGAM
  SC`, registro `el Libro DGO, Tipo VI, Volumen 1, Número 22`, martillo `MARTILLO`,
  monograma `JUK13` y código `P-10-035-LOB-003/26`. Se guarda en `db.predios` y
  `db.autorizaciones` (vinculados en ambos sentidos) y persiste tras recargar.
- **Regresión:** `ResolutivoQC.pdf` sigue produciendo `EJIDO QUEBRADA DE CEBOLLAS`,
  Santiago Papasquiaro, Durango, titular de dos renglones, 9 vértices, 4 áreas de
  protección, 8 especies, 4 normas y 20 anualidades; el oficio sintético de una línea
  conserva 4 vértices, 1 anualidad y el límite del oficio. Pruebas nuevas:
  `mesa-e2e-test.mjs` y `oficio-regresion-test.mjs`.

### 5.9 Especies del oficio en marqueo y resúmenes (v3.19)

La versión 3.19 incorpora todas las Especies del campo **Especie** de las anualidades del
oficio y las usa como datos operativos del marqueo y de todos los resúmenes por anualidad:

- **Captura y persistencia:** al importar o editar las anualidades se guarda
  `autorizacion.especiesAnualidad` con los nombres únicos en orden de aparición
  (`authEspecieNames`). Al editar las anualidades se recalcula solo con las Especies
  vigentes (se descartan las anteriores). Cada Especie tiene un id estable
  `esp-<slug>` (`authEspecieKey`), su grupo base (`authSpeciesGroup`: `Pinus`, `Pino` y
  `Pinus muerto` → Pino; `Quercus`, `Encino`, `Hojosas` y `Otras hojosas` → Hojosas;
  `Juniperus`, coníferas y las demás → Otras coníf.) y su volumen autorizado por clave
  (`authYear().byEspecie` y `authYear().especies`, con 0 para las Especies sin cupo en esa
  anualidad).
- **Marqueo:** `authSpeciesOptions(p, anualidad)` devuelve todas las Especies de la
  autorización con el volumen de esa clave. Los chips de **Especie autorizada** muestran
  cada Especie con «marcado / oficio» (p. ej. en 2026: Juniperus spp. 457, Otras hojosas 50,
  Pinus muerto 6,119, Pinus spp. 13,465 y Quercus spp. 663 m³) y las de cupo 0 aparecen
  atenuadas con «sin cupo» (Pinus muerto en 2028). El coeficiente y el cupo total del rodal
  siguen siendo por grupo base (Pino 0.50, Otras coníf. 0.46, Hojosas 0.42). Cada marca
  guarda `grupo` base y `especie`; se avisa si lo marcado de una Especie supera su volumen
  autorizado del oficio en la anualidad. Si el predio no tiene Especies en el oficio se
  conservan los chips por grupo base.
- **Resumen de libreta:** la matriz Ø × altura usa como pestañas las Especies del oficio
  (275 celdas con 5 especies) y guarda cada fila con `grupo` base y `especie`; el editor
  de la app y el del informe (`informe.html`) comparten la misma lógica. Los volúmenes se
  calculan con el coeficiente del grupo base. La pestaña **Resumen** agrega la sección
  **Por especie** (marcado del rodal contra el oficio de la anualidad).
- **Resúmenes por anualidad:** el detalle de cada anualidad en la ficha del predio y la
  tarjeta **Control de la clave** muestran la tabla **Especies del oficio** (Especie, grupo
  base, oficio, marcado, árboles, avance y estado); la ficha de la autorización muestra el
  desglose en cada clave y las etiquetas **Campo Especie (anualidades)**; el informe
  comparativo por anualidad, el informe de anualidad y el informe de rodal incluyen la
  tabla por Especie (autorizado, marcado, avance, estado) y su resumen de libreta muestra
  la Especie. El CSV exporta el nombre de la Especie. Las capturas antiguas sin Especie se
  agrupan en «Sin desglose de especie (capturas por grupo)».
- **Control de la clave y Resumen por anualidad (v3.20):** `authControlForYear` calcula para
  cada Especie `auth`, `assigned`, `marked`, `trees`, `shortfall`, `overAssigned`,
  `overMarked` y `diff`. El **asignado por Especie** parte del cupo capturado por Especie si
  existe y del cupo de rodales por grupo base, que se distribuye entre las Especies de su
  grupo según su volumen autorizado en el oficio de la anualidad (o en partes iguales si el
  oficio no trae volumen para el grupo). Ejemplo 2026 con rodales Pino 1,000 / Otras coníf.
  300 / Hojosas 300: Pinus muerto 312.43, Pinus spp. 687.57, Juniperus spp. 300, Otras
  hojosas 21.06 y Quercus spp. 278.94 (total 1,600). El **Control de la clave** del año
  seleccionado (`ui.rodalYear`, por omisión el año vigente) muestra la tabla de Especies del
  oficio con Oficio, Asignado, Marcado, Falta, Árboles, Avance y Estado; el filtro de
  anualidad de rodales vuelve a renderizar la ficha para actualizar el control. La tabla
  principal del **Resumen por anualidad** agrega la columna **Especies del oficio** en cada
  fila y el detalle desplegable muestra el control por Especie con los mismos campos. El
  informe comparativo, por anualidad y por rodal (y su editor de resumen) muestran también
  Asignado y Falta por Especie; el documento de diseño de la sección 5.9 conserva el detalle
  de marqueo y libreta.
- **Compatibilidad:** los datos existentes sin `especie` siguen funcionando con los grupos
  base; `normalize` y `normalizeResumen` conservan `especie`; sin cambios en Supabase.
- **Validación:** `especies-anualidad-test.mjs` (Edge/Playwright) importa
  `ResolutivoMesa.pdf`, verifica las 5 Especies y los grupos base 2026 (Pino 19,583.86;
  Otras coníf. 457.09; Hojosas 713.28), crea dos rodales, marca con Pinus muerto y
  Quercus spp., comprueba el cupo por Especie (sin cupo en 2028 para Pinus muerto), la
  matriz de 5 especies/275 celdas, filas con `grupo` + `especie`, la pestaña Por especie,
  los resúmenes y controles, la vista de autorización, la persistencia, el CSV, los
  informes (comparativo, anualidad y rodal) y la edición del resumen desde el informe. La
  suite de regresión queda en verde.

### 5.10 Cámara del QR y permisos (v3.21)

La versión 3.21 corrige el funcionamiento de la cámara con la que se escanea el QR del
oficio:

- **Liberar la cámara:** `closeSheet()` y `openSheet()` llaman a `stopQrCamera()`, además de
  **Detener** y cambiar de pestaña. Antes, cerrar la hoja con la cámara activa dejaba el
  stream y la pista encendidos; al reabrir, el dispositivo podía responder
  `NotReadableError` (cámara ocupada). `stopQrCamera()` detiene las pistas, limpia
  `video.srcObject`, cancela `requestAnimationFrame` e invalida la secuencia de arranque
  (`qrStartSeq`) para que una promesa pendiente no deje la cámara prendida.
- **Permiso y gesto del usuario:** `qrStartCamera()` llama primero a `getUserMedia` y carga
  jsQR en paralelo; antes se esperaba la carga del script antes de pedir la cámara y en
  Safari/iOS se perdía el gesto del usuario. `ensureScript()` normaliza la URL con
  `new URL(src, document.baseURI)` y guarda la promesa por script para no insertar jsQR (ni
  pdf.js) varias veces.
- **Reintentos de configuración:** `qrOpenStream()` intenta cámara trasera a 1280×720
  (`facingMode: {ideal:'environment'}`), luego `facingMode: 'environment'`, luego `ideal` y
  por último `video: true`; no reintenta si el error es de permiso (`NotAllowedError`,
  `PermissionDeniedError`, `SecurityError`).
- **Mensajes y ayuda de permisos:** la pestaña Cámara incluye `#qr-camera-help`; se consulta
  `navigator.permissions.query({name:'camera'})` cuando existe y se muestran estados
  concedido / prompt / bloqueado, con instrucciones para Chrome/Edge (candado → Permisos
  del sitio → Cámara) y Safari/iPhone (aA → Configuración del sitio web → Cámara), aviso de
  HTTPS obligatorio (no funciona en http de red local) y de iframe. Los errores se traducen
  por nombre: permiso bloqueado, cámara no encontrada, cámara ocupada por otra aplicación
  (`NotReadableError`/`TrackStartError`/`AbortError`), jsQR no cargado o error genérico. Las
  pestañas Imagen, PDF y Texto permanecen disponibles.
- **Entrega y diagnóstico (v3.22):** el estado de la cámara se muestra en `#qr-camera-status`
  arriba del video y la ayuda de permisos en `#qr-camera-help` arriba del encuadre, además de
  `#qr-status`; si la app está en un iframe se advierte y se ofrece abrirla en pestaña nueva;
  si el video no se reproduce tras dos intentos (4 s cada uno) se muestra `PlaybackError`; el
  arranque anuncia «Solicitando permiso de cámara…», «Preparando el lector de QR…» y «Cámara
  activa · buscando el QR…». `index.html` carga `app.js?v=3.22`; `sw.js` sube a `rodal-v70`,
  precachea `./app.js?v=3.22` y responde `app.js`/`styles.css` con red primero y caché como
  respaldo (además de la navegación network-first existente). Esto evita que un service
  worker antiguo cache-first siga sirviendo el `app.js` anterior con la cámara fallando.
- **Validación:** `camara-permisos-test.mjs` (Edge/Playwright) simula la cámara con un canvas
  como `MediaStream` y comprueba: permiso concedido, vista previa en video, constraints de
  cámara trasera, lectura real de un QR dibujado en el video que muestra el resolutivo y
  apaga la cámara, Detener apaga la pista, cerrar la hoja apaga la pista, reabrir funciona,
  reintento tras `OverconstrainedError`, permiso denegado con instrucciones, cámara ocupada y
  sin cámara con mensajes específicos, jsQR cargado una sola vez y sin errores JS. Suite de
  regresión en verde. En v3.22 la prueba verifica además el orden del estado/ayuda arriba del
  video, el estado visible en el panel, `PlaybackError` y que `index.html` carga
  `app.js?v=3.22` con el service worker en `rodal-v70`.

### 5.11 Filtro del mapa por Predio → Anualidad → Rodal y zoom (v3.23–v3.24)

El panel **Filtros** del mapa (botón compacto sobre el mapa) incorpora la jerarquía
Predio → Anualidad → Rodal:

- **Estado y helpers:** `ui.mapPredio` y `ui.mapRodal` guardan la selección del mapa
  principal; `mapFilterContext()` resuelve el predio fijo (`route.predioId`), el predio
  seleccionado y valida que el rodal pertenezca a ese predio. `mapPredioOptionsHTML()` lista
  «Todos los predios» y cada predio con su número de rodales georreferenciados (o «sin
  rodales en el mapa»); `mapRodalOptionsHTML(pid, selectedRid, year)` llena el selector Rodal
  con los rodales del predio elegido y, si hay una anualidad activa, solo los de ese año (o
  con optgroups por predio si es «Todos los predios»). `mapVisibleRodales()` comparte el
  conjunto visible entre capas, contador y encuadre del mapa.
- **Orden del panel (v3.24):** Predio → Anualidad → Rodal → Estado → búsqueda por número →
  detalle y acciones (Limpiar/Listo). El CSS agrega `.map-filter-stack`, separación al
  bloque de filtros y `.map-filter-row.one` para Estado; `styles.css?v=3.24` y
  `app.js?v=3.24` evitan caché anterior.
- **Comportamiento:** al elegir un predio en el mapa principal se limpia el rodal y el mapa
  muestra solo los rodales del predio; al elegir una anualidad se limpia el rodal, las
  opciones de Rodal se limitan a esa anualidad y el mapa se encuadra a los rodales
  resultantes; al elegir un rodal queda solo ese rodal; al cambiar de predio se reconstruyen
  las opciones de Rodal; **Limpiar** restablece Predio, Anualidad, Rodal, Estado y búsqueda;
  Predio, Anualidad y Rodal se combinan con Estado y búsqueda. En el mapa abierto desde un
  predio (`route.predioId`), el select Predio se muestra fijo (deshabilitado con el predio) y
  Rodal solo lista los rodales de ese predio. «Ver en mapa» (`locate-rodal`) limpia
  `ui.mapRodal` y conserva la anualidad del rodal.
- **Zoom al filtrar (v3.24):** `refreshMapFilters()` vuelve a dibujar las capas y llama a
  `fitMap()`, que calcula los límites de los rodales visibles (`mapVisibleRodales()`) y hace
  `fitBounds` con `maxZoom` 17 cuando queda un solo rodal (16 para varios). Antes de
  encuadrar llama a `map.stop()` para detener una animación en curso, de modo que un cambio
  rápido de filtros (por ejemplo Predio y luego Anualidad) siempre aplica el encuadre más
  reciente. Si no hay rodales visibles y el mapa viene de un predio, encuadra el límite de
  ese predio.
- **Conteo y detalle:** el contador usa «N de M rodales» y el detalle indica el predio, el
  rodal (con su predio), la anualidad, el estado y la búsqueda activos; el botón Filtros se
  marca activo cuando hay filtro de Predio (mapa principal), Rodal, anualidad, estado o
  búsqueda.
- **Validación:** `mapa-filtro-predio-rodal-test.mjs` (Edge/Playwright, 412 × 915) verifica
  orden Predio → Anualidad → Rodal, opciones y agrupación por predio, dependencia
  Predio → Anualidad → Rodal, conteos y capas del mapa, zoom al elegir Predio (11 → 12.5),
  al elegir Rodal (12.5 → 14.5) y al elegir Anualidad 2027 (11 → 14.5), cambio de predio,
  Limpiar, combinación con búsqueda, mapa de predio fijo y «Ver en mapa». Regresión de mapas
  (`mapa-rodal-popup-gps-test.mjs`, `mapa-solape-programado-test.mjs`,
  `no-programado-test.mjs`, `shp-real-import-test.mjs`) y suite completa en verde.

### 5.12 QR por cámara e imagen en iPhone (v3.24)

La lectura del QR se reforzó para iPhone (Safari/WebKit), donde la cámara y la imagen
podían fallar aunque en escritorio funcionaran:

- **Cámara:** `getUserMedia` se invoca primero (conserva el gesto del usuario); en cuanto
  responde se conecta `video.srcObject` y se intenta `play()` sin esperar a jsQR. La vista
  previa se considera lista cuando llegan frames reales (`readyState ≥ 2`, `videoWidth` y
  `videoHeight` > 0), no cuando se resuelve la promesa de `play()` —que en iOS puede
  rechazarse o quedar pendiente—. El `tick` acepta `readyState` 2, 3 o 4, escanea como
  máximo cada 90 ms, reduce el cuadro a 800 px de lado mayor y usa jsQR con
  `inversionAttempts: 'dontInvert'`. Se añaden `playsinline`, `webkit-playsinline`, `muted`
  (`defaultMuted`) y `autoplay`; si no llegan frames en 6 s se reporta `PlaybackError`.
- **Imagen:** `#qr-image` usa `accept="image/*"` sin `capture="environment"`, de modo que
  iPhone ofrece tomar foto, elegir de la fototeca o una captura. `qrFindCodeInImage()`
  dibuja la imagen con fondo blanco (PNG transparentes) en escalas seguras de 1600, 2400,
  900 y 640 px de lado mayor —sin crear canvas del tamaño de fotos de 12/48 MP— y prueba
  jsQR con `attemptBoth` en cada escala; jsQR reconoce el QR en cualquier rotación. El
  input se limpia en `finally` para poder elegir la misma foto otra vez; si el archivo no
  abre se avisa «No se pudo abrir la imagen…» y si el lector no carga se avisa de jsQR.
- **Carga de jsQR:** `ensureScript` acepta la librería ya cargada (`window.jsQR`), detecta
  scripts existentes comparando URL absoluta o relativa, espera su `load` si aún está
  cargando, borra la promesa fallida para reintentar y aplica un tiempo máximo de 15 s.
- **Validación:** `camara-permisos-test.mjs`, `qr-iphone-camera-test.mjs` (cámara simulada
  con `play()` rechazado y sin `navigator.permissions`, vista previa con frames, lectura del
  QR y apagado de la pista) y `qr-iphone-test.mjs` (input sin `capture`, foto de
  4032×3024 con QR pequeño, PNG transparente y archivo no válido) en verde, junto con la
  suite completa.

### 5.13 Resumen del predio: polígono autorizado y trazabilidad (v3.25)

La ficha del predio inserta, justo después de la tarjeta de autorización SEMARNAT
(`predioAuthCard`), dos secciones generadas por `predioAuthPolygonTraceHTML(p, auth)`:

- **Polígono autorizado** (`#predio-poligono-autorizado`): `Superficie del polígono`
  calculada sobre los vértices convertidos a WGS84, `Superficie oficial` del oficio,
  `Vértices` y `Datum / zona`; botones **Ver en el mapa** (`auth-map`), **Descargar
  KML** (`auth-kml`) y **Mapas del área** (`auth-tiles`).
- **Origen y trazabilidad** (`#predio-origen-trazabilidad`): `Origen` (QR del oficio,
  PDF del oficio, texto pegado o captura manual), `Resolutivo`, `Fecha de carga` y
  `Vértices`, con observaciones si existen.

La vista de autorización conserva la misma información. El resumen del predio mantiene
después su tabla de anualidades, control de la clave, listado de rodales y acciones.

### 5.14 Menú principal Marqueo, ruta GPS y distancia/rumbo (v3.25)

- **Barra principal:** seis accesos (`Predios`, `Marqueo`, `Mapa`, `Biodiversidad`,
  `Guía`, `Ajustes`); `nav-marqueo` abre `route.name = 'marqueo'`.
- **Selección inicial del predio (v3.26):** `marqueoContext()` ya no elige automáticamente
  el primer predio. Si `ui.marqueoPredio` está vacío o no tiene rodales, `viewMarqueo()`
  muestra solo la tarjeta `#marqueo-predio-picker` con el selector `#marqueo-predio`
  («Selecciona un predio…») y una explicación; no muestra información, anualidad, ruta ni
  inicia el GPS. Al elegir un predio se guarda `ui.marqueoPredio`, se reinician anualidad y
  rodal, se renderiza la vista y se llama a `toggleGps()` si no había GPS. Al volver a
  «Selecciona un predio…» se oculta la información y se detiene el GPS. La vista desplegada
  conserva el orden: selector de predio → tarjeta del predio → anualidad/rodales → ruta e
  **Iniciar marqueo**.
- **Vinculación:** `viewMarqueo()` y `marqueoContext()` ligan predio, autorización,
  anualidad y rodales autorizados (`rodalProgramado(r)` de la anualidad). Muestra
  información del predio (municipio, superficie, oficio, resolutivo, vigencia, turno y
  ciclo), selector de anualidad con volumen/superficie/especies del oficio y lista de
  rodales con superficie, autorizado, marcado y avance.
- **Destino y ruta:** con GPS activo se calcula el punto más cercano de cada polígono
  autorizado (`geometryClosestPoint`) y se elige el de menor distancia haversina
  (`haversineMeters`); si el GPS está dentro de un rodal la distancia es 0. El rumbo
  inicial se calcula con `bearingDeg` y se muestra con `rumboTexto` (grados y N/NE/E/
  SE/S/SO/O/NO). `distanciaTexto` usa metros o kilómetros. El usuario puede elegir otro
  rodal como destino (`ui.marqueoRodalId`) o volver al más cercano.
- **Iniciar marqueo:** el botón usa `data-action="open-rodal"` y
  `data-require-gps="1"`; está deshabilitado salvo que `gpsInsideRodal(target)` sea
  verdadero. La misma condición se aplica en el botón de la tarjeta de ruta del mapa y
  en el popup del rodal.
- **Ruta en el mapa:** `marqueo-route-map` abre
  `{name:'mapa', predioId, rutaRodalId}`. `renderMapRoute()` dibuja la polilínea
  discontinua ámbar desde `gps.pos` al punto más cercano, el marcador de llegada y una
  etiqueta permanente con rodal, distancia y rumbo; `fitMap()` encuadra GPS + rodal;
  `updateGpsCard()` reemplaza la tarjeta GPS por `mapRoutePanelHTML()` con distancia,
  rumbo, **Iniciar marqueo**, **Volver a Marqueo**, **Centrar GPS** y **Activar/Detener
  GPS**. En `onGps`, `onGpsError` y `toggleGps` se actualizan la ruta, la tarjeta y
  `updateMarqueoLive()`. La ruta es una línea directa (sin ruteo por caminos).
- **Limitación:** el GPS requiere HTTPS o localhost; la exactitud depende de la señal y
  del dispositivo.

### 5.15 Fotografía de evidencia en fauna (v3.25)

- **Formulario compartido de fauna:** además de los campos existentes, incluye
  `evidencePhotoFieldHTML('fauna', ...)`: botón **Tomar fotografía** con
  `accept="image/*" capture="environment"`, botón **Quitar foto**, vista previa y estado.
  `handleEvidenceInput()` deshabilita temporalmente el envío mientras procesa y llama a
  `imageFileToDataUrl()`, que reduce al lado mayor de 1280 px, pinta fondo blanco y
  convierte a JPEG (calidad 0.72).
- **Campo nuevo:** `normalizeFauna()` agrega `foto` (data URL JPEG o cadena vacía);
  el registro se guarda en `r.fauna[]`. En listados se muestra una miniatura
  (`.fauna-thumb`) y al tocarla `openEvidenceSheet()` abre el visor.
- **Exportación y respaldo:** el CSV de biodiversidad agrega la columna final
  `foto_evidencia` (`sí`/vacío). El respaldo JSON/IndexedDB y la sincronización
  conservan la foto; en Supabase se añadió `rodal_fauna.foto text` y el RPC
  `rodal_sync` la inserta/actualiza.
- **Validación:** `nuevas-funciones-test.mjs` verifica captura, vista previa, guardado
  JPEG, miniatura y visor.

### 5.16 Sanidad forestal dentro del marqueo (CONAFOR, v3.25)

- **Ubicación:** la vista del rodal tiene cinco pestañas (`Marqueo`, `Resumen`,
  `Marqueos`, `Fauna`, `Sanidad`); en `tabMarqueo` se añade una tarjeta de acceso
  rápido con el número de fichas. `tabSanidad()` muestra métricas (fichas, superficie
  afectada, severas/muy severas), explicación de la metodología CONAFOR, lista de fichas
  con agente, fecha, metodología, incidencia, severidad, acción y miniatura, y botones
  **Nueva ficha de sanidad** y **Exportar CSV**.
- **Ficha de campo:** `sanidadForm()` captura fecha/hora/técnico; ubicación (latitud,
  longitud, altitud, precisión, GPS y UTM calculada); categoría y agente (catálogos
  `SANIDAD_CATEGORIAS`/`SANIDAD_AGENTES`, con `SANIDAD_AGENTE_CATEGORIA` para derivar
  la categoría al elegir agente); nombre del agente con sugerencias; hospedante, estrato
  y distribución; metodología CONAFOR (dirigido, sistemático, transecto, parcelas,
  diagnóstico visual), sitios, tipo y radio; árboles evaluados/afectados con incidencia
  calculada en vivo; superficie afectada, severidad y defoliación; signos/síntomas;
  evidencia, espécimen, acción, recomendaciones, observaciones y foto opcional
  (`evidencePhotoFieldHTML('sanidad', ...)`).
- **Modelo:** `normalizeSanidad()` valida catálogos, números, incidencia (calculada si
  falta), coordenadas, síntomas y foto; se guarda en `r.sanidad[]`. Catálogos:
  `SANIDAD_CATEGORIAS`, `SANIDAD_AGENTES`, `SANIDAD_AGENTE_CATEGORIA`,
  `SANIDAD_METODOLOGIAS`, `SANIDAD_SITIO_TIPOS`, `SANIDAD_ESTRATOS`,
  `SANIDAD_SEVERIDADES`, `SANIDAD_DISTRIBUCIONES`, `SANIDAD_SINTOMAS`,
  `SANIDAD_EVIDENCIA`, `SANIDAD_ESPECIMEN` y `SANIDAD_ACCIONES`.
- **CSV e informe:** `sanidadExportCsv()` descarga `sanidad_forestal_rodal_<n>.csv`;
  `informe.html` agrega la sección **SANIDAD FORESTAL · CONAFOR** con tabla y
  miniaturas, y la lista MRV menciona la fauna con fotografía y las fichas de sanidad.
- **Sincronización y Supabase:** `buildManifest`, `collectState`, `manifestsEqual` y
  `mergeStates` incluyen la colección `sanidad`; `supabase/schema.sql` agrega
  `rodal_sanidad` (campos, índices, RLS, trigger, permisos) y el RPC `rodal_sync` la
  inserta/actualiza/elimina y devuelve el conteo. Es un esquema aditivo e idempotente.
- **Carácter:** la ficha es una adaptación práctica alineada a las metodologías de
  plagas y enfermedades forestales de CONAFOR; no sustituye formatos oficiales.

### 5.17 Guía con pestañas de apoyo y Registros por predio (v3.26)

- **Guía de campo:** `GUIA_TABS` define **Guía general**, **Registro de fauna** y **Sanidad
  forestal**; desde la v3.27 `guiaFigHTML()` inserta figuras SVG de `window.GUIA_ARTE`
  (`guia-arte.js`, 10 llaves: `flujo`, `faunaTipos`, `faunaForm`, `faunaIndicios`,
  `faunaFoto`, `sanidadIncidencia`, `sanidadMetodos`, `sanidadSeveridad`,
  `sanidadSignos`, `sanidadFoto`) con título y pie dentro de `.guide-fig`: 1 en Guía
  general, 4 en Registro de fauna y 5 en Sanidad forestal; `viewGuia()` muestra `guiaTabsHTML(tab)` (`data-action="guia-tab"`) y el
  cuerpo correspondiente: `guiaGeneralHTML()` (contenido previo), `guiaFaunaHTML()` y
  `guiaSanidadHTML()`. `ui.guiaTab` conserva la pestaña activa (por omisión `general`).
  - **Registro de fauna:** explica dónde capturar, antes de empezar, paso a paso (predio y
    rodal, grupo, avistamiento/indicio y subtipos, especie/descripción, cantidad/sexo/edad,
    fecha/hora, nota, GPS opcional, fotografía de evidencia, guardar y revisar), significado
    de campos, CSV con `foto_evidencia` y errores frecuentes.
  - **Sanidad forestal:** explica la ficha CONAFOR, antes de empezar, paso a paso (fecha y
    técnico, ubicación, categoría/agente derivado, hospedante/estrato/distribución,
    metodologías CONAFOR, sitios y parcelas, árboles evaluados/afectados, incidencia
    automática, superficie/severidad/defoliación, signos y síntomas, evidencia/espécimen,
    acción, recomendaciones, foto y guardado), guía rápida de metodologías, interpretación de
    severidad, errores frecuentes y buenas prácticas. Ambos textos son offline y de apoyo;
    no sustituyen formatos oficiales.
- **Biodiversidad → Registros:** `bioSelectedPredio()` valida `ui.bioPredio`; si no hay
  predio con rodales seleccionado, `bioRegistrosHTML()` muestra `#bio-predio-gate` con el
  selector `#bio-predio` («Selecciona un predio…») y no crea `#bio-results`, chips, filtros
  ni CSV. Al elegir un predio se muestran solo sus registros (métricas, riqueza, grupos,
  tipos, filtros de rodal/año/búsqueda y CSV del predio). `bioFilteredRecords()` devuelve
  vacío sin predio; `bioRodalOptions()` y `bioYears(pid)` se limitan al predio; **Limpiar**
  conserva el predio y borra rodal, grupo, tipo, año y búsqueda. Al seleccionar de nuevo
  «Selecciona un predio…» se ocultan los registros. `bioExportCsv()` pide seleccionar predio
  si falta; al guardar fauna desde el módulo, `ui.bioPredio` queda con el predio guardado.
- **Foco en hojas (v3.27):** `openSheet()` solo enfoca el primer campo a los 120 ms si la
  hoja sigue abierta y el foco continúa fuera de ella; si el usuario ya está capturando en
  un campo, no le roba el foco (evita perder valores al escribir rápido).
- **Validación:** `nuevas-funciones-test.mjs` verifica el gate de Marqueo, el orden tras
  seleccionar predio, las pestañas/contenidos de Guía, las **figuras de apoyo** (1 en
  general, 4 en fauna y 5 en sanidad: SVG visibles, ancho completo y sin desborde) y el
  gate de Biodiversidad; `biodiversidad-test.mjs` se actualizó al flujo por predio (gate, dashboard
  de 2 registros en El Cajón, cambio a La Ciénega, alta/edición/eliminación, persistencia,
  CSV por predio y roles); `biodiversidad-guia-test.mjs` y `test_nom_ui.mjs` se ajustaron a
  la espera de `#bio-predio`; suite completa en verde.

### 5.18 UMAFOR del predio, SiBiFor en Guía y cálculo de volumen (v3.28)

- **Capa UMAFOR (`forestal-pwa/umafor-geo.js`):** `window.UMAFOR_GEO` con 224 polígonos
  simplificados (tolerancia 0.002°) de `UMAFORES_2013` (`Umafores_shape.zip`), con clave,
  nombre, entidad, bbox y anillos aplanados (1.67 MB). Se carga antes de `app.js` y se
  precachea en `sw.js` (`rodal-v76`). Funciones: `umaforFeatures()`,
  `umaforFeatureByClave(c)`, `umaforPointInFeature(lng, lat, f)`,
  `umaforDetectGeometry(geom)` (muestrea centroide y vértices del polígono y elige la
  UMAFOR con más coincidencias) y `predioUmafor(p)` (usa la guardada o detecta al vuelo
  desde `p.geometria`, el polígono del oficio o el primer rodal).
- **Predio:** `normalize()` agrega `umafor`, `umaforNombre`, `umaforEntidad` y `volModo`.
  En `predioForm()` la sección **UMAFOR y cálculo de volumen** muestra `#predio-umafor-box`
  con la UMAFOR detectada, modelos SiBiFor disponibles (p. ej. 16 modelos de 8 especies
  para 1005), campos `umafor`/`umaforNombre` editables y selector `volModo`
  (`formula`/`sibifor`); al importar/quitar límite se actualiza la detección. Al guardar,
  el handler `tipo === 'predio'` detecta la UMAFOR si falta, completa nombre/entidad desde
  la capa, fija `volModo` (auto SiBiFor si la UMAFOR tiene modelos y el usuario no lo
  tocó) y recalcula marcas con `recalcPredioVolumes(p, true)`. `ensureUMAFORData()` en
  `startApp()` completa UMAFOR en predios existentes. En `viewPredio()` la cabecera
  muestra la UMAFOR y `predioVolumenCardHTML()` muestra la tarjeta con modelos y selector
  (`data-action="vol-modo"`, solo Admin/Responsable Técnico).
- **Modelos UMAFOR 1005:** `sibiforUmafor1005()` define 16 registros (8 especies × Vf/Vta)
  con los coeficientes del Cuadro 1 y estadísticos del Cuadro 2 de Quiñonez-Barraza (2015):
  *Pinus durangensis* (Pd), *P. arizonica* (Pa), *P. leiophylla* (Pl), *P. teocote* (Pt),
  *P. engelmannii* (Pen), *P. lumholtzii* (Plu), *P. ayacahuite* (Pay) y *Quercus
  sideroxila* (Qs). Cada registro lleva `volTipo` (`fuste`/`total`), `origen: 'umafor1005'`,
  fuente, notas y estadísticos. `normalizeSibifor()` agrega la semilla una sola vez
  (`semilla1005: true`) y `normalizeSibiforParam()` conserva `volTipo` y `origen`. La UI
  muestra etiqueta `UMAFOR 1005`, tipo de volumen y aviso informativo.
- **SiBiFor en Guía:** `GUIA_TABS` agrega `{ id: 'sibifor', label: 'SiBiFor' }`;
  `viewGuia()` renderiza `viewSibifor()` en la cuarta pestaña. `renderTabbar()` marca
  **Guía** y `syncFab()` muestra **+** cuando `route.name === 'guia' && ui.guiaTab ===
  'sibifor'`. La acción `nav-sibifor`/`nav-guia-sibifor` lleva a `guia` con
  `ui.guiaTab = 'sibifor'`. Se eliminó la tarjeta de SiBiFor de `viewAjustes()`. El
  formulario incluye `sb_vol_tipo` y autocompleta el nombre desde la capa geográfica.
- **Cálculo del volumen en Marqueo:** `predioVolModo(p)`, `sibiforVolumeModelFor(p,
  grupo, especie)` (compara especie normalizada o alias de 1005, prefiere Vf y luego Vta;
  excluye ejemplos), `calcTreeVol(p, grupo, especie, d, h)`, `markVol`, `volCalcInfo()` y
  `marqueoVolCardHTML()`. En `tabMarqueo()` la tarjeta `#marqueo-vol-card` muestra UMAFOR,
  número de modelos, modelo aplicable y botones `data-action="vol-modo"`; la vista previa
  de alturas usa `calcTreeVol`; en `altura` el volumen guardado usa `calcTreeVol` y el
  toast incluye `SiBiFor <sp>`. El resumen de libreta (`resumenRowVol(f, coef, p)`),
  `resumenMatrixHTML()`, `resumenEditorTotals()`, `rodalEspecieStats()` para filas resumen,
  `stats()` para filas resumen, CSV, control de anualidades e `informe.html` usan el modo
  del predio. Las marcas individuales guardan `m.vol`; al cambiar de modo se recalculan
  todas las del predio; en modo fórmula no se tocan marcas históricas al cargar.
- **Informe:** `informe.html` incorpora `predioForRodal`, `sibModelsForPredio`,
  `sibVolModelFor`, `treeVolCalc` y `resumenRowVol(..., p)`; portada y sección 1 muestran
  UMAFOR y método de cálculo; el editor de resumen del informe respeta el modo del predio.
- **Esquema SQL (aditivo):** `rodal_predios.umafor`, `umafor_nombre`, `vol_modo`;
  `rodal_marcas.especie`; el RPC `rodal_sync` inserta y actualiza esas columnas. Probado en
  PGlite dos veces (idempotente).
- **Validación:** `umafor-sibifor-test.mjs` (nuevo, 390 × 844) verifica capa (224), detección
  1005/0802, alta de predio con UMAFOR/nombre/entidad/modo SiBiFor, 16 modelos 1005, marcas
  *P. durangensis* 45/25 = 2.216 m³ (Vf) y *Q. sideroxila* 30/20 = 0.618 m³, *Pinus spp.*
  en fórmula 1.988 m³, matriz de libreta 2.216 m³, cambio a fórmula (1.988 + 0.594 = 2.582)
  y regreso a SiBiFor (2.834), informe con UMAFOR 1005/SiBiFor/2.834 m³, rol Auxiliar de
  campo sin cambio de modo, sin desbordes ni errores. `sibifor-test.mjs` se actualizó a la
  pestaña de Guía (19 tarjetas iniciales: 3 ejemplos + 16 modelos 1005; altas hasta 21;
  Ajustes sin módulo), `nuevas-funciones-test.mjs` a las 4 pestañas de Guía y
  `biodiversidad-test.mjs` al nuevo acceso; suite completa de 26 pruebas en verde.

### 5.19 Manejo forestal del rodal y nueva identidad Control Forestal MX (v3.29)

- **Identidad:** el nombre visible de la app cambia a **Control Forestal MX** y el subtítulo a
  **Sistema de Trazabilidad para el marqueo de arbolado** en `index.html` (título, meta,
  login), `manifest.webmanifest`, `topbarPredios()`, `informe.html` (título, subtítulo,
  secciones y trazabilidad MRV), documentación y guía visual. Se conservan las claves de
  almacenamiento `rodal.*`, `IDB_NAME`, la carpeta `forestal-pwa/` y el nombre del repo para
  no romper datos existentes; la caché del service worker pasa a `controlforestal-v77`
  (la caché de teselas `rodal-tiles-v1` se conserva para no perder mapas descargados).
- **Catálogo (`forestal-pwa/manejo-forestal.js`):** `window.MANEJO_FORESTAL` con
  `metodos` (8: `mmobi`, `mds`, `sicodesi`, `sicosup`, `sisise`, `siscma`, `mixto`, `otro`),
  `tratamientos` (11: `seleccion`, `regeneracion_arboles_padres`, `liberacion_preaclareo`,
  `aclareo_1`…`aclareo_4`, `saneamiento`, `matarrasa`, `no_corta`, `otro`), `ordenMetodos`,
  `ordenTratamientos` y `refs`. Cada método incluye nombre, tipo, descripción, guía de campo,
  tratamientos frecuentes y fuente; cada tratamiento incluye grupo, descripción, **Marcar**,
  **Dejar** y nota. Fuentes: Ramírez Maldonado (2017), *Manual para la elaboración de
  programas de manejo forestal maderable en clima templado frío* (CONAFOR, §§ 11–14 y 17);
  UJED–CONAFOR (2015), *SiPlaFor, Manual de usuario v2.0*; NOM-152-SEMARNAT-2006.
- **Modelo de datos y sincronización:** `normalize()` agrega a cada rodal `metodoManejo` y
  `tratamientoSilvicola`, y `guessManejoFromText()` infiere ambos desde `tratamiento`
  (`TRAT_SILV` de KML/SHP) cuando coincide (`Selección`, `Corta de regeneración`, etc.).
  `buildManifest()` incluye ambos campos del rodal y, en el predio, `umafor`, `umaforNombre`
  y `volModo` (corrige el hash de la v3.28). `supabase/schema.sql` agrega
  `rodal_rodales.metodo_manejo` y `tratamiento_silvicola`, y `rodal_sync` los inserta y
  actualiza.
- **Formulario y ficha del rodal:** `rodalForm()` muestra los selectores `metodo_manejo` y
  `tratamiento_silvicola`, la caja `#rodal-manejo-info` con `manejoInfoHTML()` (descripción,
  **Marcar**, **Dejar**, fuente) que se actualiza al cambiar los selectores, y la referencia
  del sistema silvícola/método del oficio si existe. Al guardar se persisten ambos campos
  (vacíos permitidos). `manejoRodalCardHTML()` agrega `#rodal-manejo-card` en `viewRodal()`
  con método, tratamiento y criterio resumido, visible en todas las pestañas del rodal; el
  listado añade `Manejo: MDS · …` y `informe.html` incluye método y tratamiento en la
  portada y en la sección 1.
- **Guía:** `GUIA_TABS` queda con cinco pestañas (**Guía general**, **Manejo forestal**,
  **Registro de fauna**, **Sanidad forestal**, **SiBiFor**). `guiaManejoHTML()` genera
  `#guia-manejo` con introducción, **SiPlaFor**, fichas de los 8 métodos, fichas de los 11
  tratamientos y un resumen de 8 pasos para el marqueo en campo, más fuentes y aviso de
  prevalencia del programa de manejo. Guía general enlaza la pestaña. CSS adaptable a móvil
  (5 pestañas en dos columnas, la última a ancho completo) y estilos de tarjeta/guía.
- **Validación:** `manejo-forestal-test.mjs` (390 × 844) verifica título/encabezado/manifest
  con el nuevo nombre y subtítulo, 5 pestañas de Guía, contenidos de SiPlaFor/MMOBI/MDS/
  SICODESI/SICOSUP/SISISE/SISCOMA/De Liocourt/árboles padres/NOM-152, inferencia de
  `TRAT_SILV` al importar, 9 opciones de método y 12 de tratamiento (incluye «Sin
  especificar»), ayuda dinámica, guardado y persistencia de `mds` +
  `regeneracion_arboles_padres`, tarjeta del rodal, listado e informe con método y
  tratamiento, sin desbordes ni errores JS. `net-test.mjs`, `nuevas-funciones-test.mjs` y
  `sibifor-test.mjs` se actualizaron al nuevo nombre y a las 5 pestañas; suite completa de
  27 pruebas en verde. Esquema SQL en PGlite valida las dos columnas nuevas.

### 5.45 Panel de usuarios: botón directo Predios (v3.55)

- **Panel nube (`cloudUserRowHTML`):** las filas de usuarios no administradores agregan el botón **Predios** (`data-action="edit-cloud-predios"`), que abre la hoja `openCloudMemberPrediosSheet` con casillas de predios y guarda directo con `rodal_miembro_actualizar` (`p_predios`, `p_todos=false`), sin depender de la edición completa por Edge. Se conserva la edición completa y la asignación desde Equipo y ficha del predio.
- **Panel local (`localUserRowHTML`):** se agrega el botón **Predios** para usuarios no administradores, con `openLocalUserPrediosSheet`, formulario `local-user-predios` y handler que actualiza `FOREST_USERS.update(id, { predios, prediosTodos: false })`. La fila muestra de inmediato solo los predios asignados.
- **Diagnóstico para administradores/root:** no muestran botón Predios porque ven todos los predios por diseño; la hoja de edición (local y nube) ahora explica “ve todos los predios; si debe ver solo algunos, cambia primero su rol a Responsable Técnico o Auxiliar”, y el intento directo muestra un toast con el nombre y el rol. Las cuentas locales pendientes deben migrarse a Supabase antes de asignar.
- **Corrección de versión visible:** la ficha **Ajustes → App** muestra la versión actual (3.55) además de la tarjeta de versión.
- **Validación:** `panel-predios-hector-v355-test.mjs` (nueva, Edge/Playwright 412×915): nube con Héctor Responsable Técnico (botón Predios, 3 casillas disponibles, guarda p1 y p2 con `p_todos=false`, confirma), usuario Administrador sin botón y hoja de edición con casillas deshabilitadas y aviso de cambio de rol; local con Héctor Auxiliar (botón Predios, guarda lp2 con `prediosTodos=false`, fila muestra solo lp2) y Administrador sin botón. Regresiones: `control-usuarios-local-test.mjs`, `control-usuarios-cloud-test.mjs`, `roles-panel-test.mjs`, `criterios-conservacion-v354-test.mjs`, `ajustes-panel-test.mjs`, `net-test.mjs` y `sibifor-test.mjs` en verde. `app.js?v=3.55`, `styles.css?v=3.55`, caché `controlforestal-v103`; sin cambios SQL.

### 5.44 Criterios de conservación y protección por predio (v3.54)

- **Modelo (`p.criterios`):** `{ bufferM: 50, avc: { archivo, actualizado, features }, franjas: { archivo, actualizado, features } }`. Cada feature es GeoJSON `{ type: 'Feature', properties, geometry }` con `Polygon`, `MultiPolygon`, `LineString`, `MultiLineString`, `Point` o `MultiPoint`; `normalize()` conserva el campo al cargar el respaldo local. `buildManifest()` incluye `criterios` en el hash del predio para detectar y sincronizar cambios; el snapshot de `rodal_sync` guarda el predio completo, sin cambios de esquema.
- **Lectura KML/KMZ (`parseCriteriaKml`, `readCriteriaKmlFile`):** lee `.kml` y `.kmz` (con JSZip), `Placemark` con nombre, descripción y `ExtendedData` (`Data/value`, `SimpleData`), y geometrías `Polygon`, `MultiPolygon`, `LineString`, `MultiLineString`, `Point`, `MultiPoint` y `MultiGeometry`. Si no hay `Placemark`, recorre las geometrías del documento. Un KML vacío o inválido no modifica lo cargado.
- **Detección y buffer 50 m (`rodalCriteriaFindings`, `criteriaDistanceToRodal`, `criteriaSegIntersect`, `criteriaPointSegDist2`):** el criterio se considera dentro del rodal si un punto/vértice cae en el polígono, si un polígono del criterio contiene un vértice del rodal o si los segmentos se cruzan; si está fuera, calcula la distancia mínima entre segmentos con proyección local equirectangular a metros (latitud media del rodal: `111 320·cos(lat)` en X, `110 540` en Y) y avisa si es ≤ 50 m. Descarta por rectángulo envolvente contra el área del rodal más buffer/margen y memoriza resultados por predio, rodal, versión de criterios y geometría.
- **Interfaz (`criteriaUploadItemHTML`, `predioCriteriaCardHTML`, `rodalCriteriaAlertHTML`):** dos cargadores independientes (**AVC** y **Franjas de protección**) en la hoja **Validar rodales** (bloque **Criterios de conservación y protección**) y en la tarjeta de la ficha del predio, con estado, archivo, número de elementos y botón **Quitar**. Al abrir el rodal (**vista Rodal → Marqueo**) o en la **vista Marqueo**, si hay hallazgos se muestra `#rodal-criterios-alerta` (`role="alert"`, `data-avc`, `data-franjas`) con el recordatorio **Aplicar criterios de Conservación y Protección**, conteo, hasta 5 criterios con tipo, nombre y ubicación/distancia. El aviso es informativo y no bloquea la captura.
- **Permisos:** `canEditPredio(p)` controla la carga y el quitado; el resto de roles ve el estado y el aviso. La caché `criteriaAlertCache` se invalida al cargar o quitar criterios y se limita a 300 entradas.
- **Estilos y PWA:** estilos `.criteria-card`, `.criteria-grid`, `.criteria-item`, `.criteria-drop`, `.criteria-alert` y `.criteria-upload-box` en `styles.css`; assets `?v=3.54` y caché `controlforestal-v102`.
- **Validación:** `criterios-conservacion-v354-test.mjs` (nueva, Edge/Playwright 412×915): carga de ambos KML desde la hoja Validar rodales, 2 AVC y 2 franjas, buffer 50 m, persistencia tras recargar, alerta con 1 AVC dentro y 1 franja a 39.4 m, exclusión de lejanos, rodal lejano sin alerta, alerta en vista Marqueo, quitado de AVC conservando franjas, sin errores. Regresiones `landuse-predio-v353-test.mjs`, `geoportal-capas-test.mjs`, `control-usuarios-local-test.mjs`, `control-usuarios-cloud-test.mjs`, `roles-panel-test.mjs`, `predio-multipoligono-test.mjs`, `marqueo-captura-campo-test.mjs`, `cloud-sync-test.mjs`, `no-programado-test.mjs`, `permiso-modificacion-test.mjs`, `ajustes-panel-test.mjs`, `net-test.mjs` y `sibifor-test.mjs` en verde.

### 5.43 Uso del suelo y vegetación por predio (v3.53)

- **Configuración de capa (`geoportal.js`):** en el formulario de capa vectorial (Ellipsis Drive o PostGIS) se agrega la casilla **Usar esta capa para el resumen de uso del suelo y vegetación por predio** y el campo opcional **Atributo de uso/vegetación** (`USV`, `DESCRIP`, o varios separados por `;`/`,`). En capas Ellipsis existentes sin configuración el análisis queda activado por defecto. Se exporta `GEOPORTAL.refreshLayer(layerId, force)`.
- **Descarga y caché:** la app usa `fetchEllipsisFeatures` (API v3: `pathId → timestampId → listFeatures`, o URL GeoJSON directa) y la caché local del geoportal; si la capa no está cargada, la ficha del predio solicita la descarga y se refresca al terminar.
- **Recorte y resumen (`app.js`):** `landuseCompute()` filtra por bounding box, intersecta cada polígono con el límite del predio usando **`polygon-clipping` v0.15.7** (MIT, vendorizado), suma superficies geodésicas (`areaHa`), calcula unión para la cobertura y agrupa por categoría. `predioLanduseCardHTML()` muestra en la ficha del predio: superficie del predio, cubierto (ha y %), sin cobertura, tabla de uso/vegetación con ha y %, número de polígonos recortados, atributo usado, y botones **Descargar recorte GeoJSON** / **Resumen CSV**. `renderPredioLanduseLayer()` dibuja el recorte coloreado en el mapa del predio.
- **Offline y PWA:** `vendor/polygon-clipping.min.js` y `vendor/polygon-clipping.LICENSE.md` se agregan al repo y a la caché del service worker (`controlforestal-v101`). La capa descargada se guarda en `rodal.geoportal.v1` y el resumen funciona sin conexión.
- **Raster:** las capas raster de Ellipsis no se pueden recortar con la API vectorial; se documenta convertir a vector o usar WMS (catálogo INEGI/SEMARNAT para uso del suelo y vegetación).
- **Validación:** `landuse-predio-v353-test.mjs` (nueva, API Ellipsis simulada, recorte 2 polígonos, Bosque/Agricultura 50 %, GeoJSON/CSV, mapa y formulario); `geoportal-capas-test.mjs`, `geoportal-predios-persist-test.mjs` y regresiones de usuarios, roles, importación de permisos, polígonos múltiples, Ajustes, red y SiBiFor en verde. `app.js?v=3.53`, `styles.css?v=3.53`, `geoportal.js?v=3.53`; caché `controlforestal-v101`.

### 5.42 Control de usuarios y predios rediseñado (v3.52)

- **Regla nueva:** admin/root ven todos los predios y asignan; ningún usuario no administrador tiene acceso global. Los usuarios nuevos inician con `prediosTodos=false` y `predios=[]`; solo ven los predios que crean y los que el administrador les asigna.
- **Creación y auto-sincronización:** cualquier usuario (técnico o campo) puede crear predios propios desde oficio/PDF/QR/texto, captura manual o importación de rodales; se registra `creadoPorLocal` (local) o `creadoPor` (nube), se agrega a su espejo local y se sube automáticamente; `rodal_sync` sella auditoría y autoasigna el predio en `rodal_miembro_predios`. El creador conserva acceso permanente.
- **Asignación desde el admin:** el panel de usuarios (crear/editar/equipo) y la ficha del predio (**Acceso de usuarios → Asignar usuarios**) permiten marcar usuarios concretos; se elimina la casilla **Todos los predios** y las llamadas envían `todos=false`/`p_todos=false` para no administradores. Los creadores aparecen bloqueados como “Creador”.
- **Edición:** admin y técnico editan predios; el Auxiliar solo edita su predio creado (metadatos, autorización y rodales) y en predios asignados ajenos solo modifica rodales/marcas/ fauna/GPS. No elimina predios ajenos.
- **Servidor (`schema.sql` v3.52 + Edge `admin-usuario`):** `rodal_predios_permitidos` ignora `predios_todos` fuera de admin/root; `rodal_miembro_agregar`/`actualizar` y la Edge fuerzan `prediosTodos=true` solo para admin/root; `rodal_sync` acepta predios nuevos de `campo`, conserva los existentes, actualiza solo rodales de asignados y permite edición completa de los propios; `rodal_miembros_listar` expone `prediosCreados`; `rodal_acceso_actual` devuelve `prediosTodos=false` para no administradores. La migración refleja los predios creados en `rodal_miembro_predios`.
- **Validación:** `control-usuarios-local-test.mjs`, `control-usuarios-cloud-test.mjs`, `schema-control-v352-test.mjs` (nuevas); `schema-test.mjs`, `schema-usuarios-test.mjs`, `roles-panel-test.mjs` adaptadas; `edge-admin-usuario-test.mjs`, `root-superadmin-test.mjs`, `usuarios-admin-test.mjs`, `cloud-sync-test.mjs`, `sync-permisos-admin-test.mjs` y regresiones en verde. `app.js?v=3.52`, `styles.css?v=3.52`, caché `controlforestal-v100`.

### 5.41 Varios polígonos separados por predio (v3.51)

- **Detección (`extractAuthPolygonGroups`, `authPolygonHeadingName`):** dentro del bloque de vértices UTM identifica grupos por encabezado de polígono (incluido el título antes de la tabla), por reinicio de la numeración a 1 después de 3+ vértices y por vértice de cierre repetido seguido de más vértices. Sin separación, devuelve un solo grupo como antes.
- **Modelo (`normalizeAutorizacion`):** `poligonos` guarda `{ id, nombre, nVertices, superficieHa }`; `vertices` usa `n` global único, `nLocal` y `poligono` (1…k); la geometría es `Polygon` o `MultiPolygon`; `authAreaHa` suma la superficie shoelace de cada polígono por separado.
- **Interfaz:** la ficha muestra `Polígonos del oficio SEMARNAT · N polígonos · M vértices` y la lista de polígonos con su superficie; la tarjeta del predio y la vista de autorización muestran `Polígonos autorizados` con desglose; el mapa dibuja cada polígono con color propio y vértices etiquetados; el KML exporta un `Placemark` por polígono con su nombre; editar la autorización conserva `poligonos`.
- **SQL (`supabase/schema.sql` v3.51):** `rodal_autorizaciones.poligonos jsonb`, `rodal_autorizacion_vertices.poligono integer not null default 1`, `rodal_sync`, vista `rodal_autorizaciones_v` (conteo `poligonos`) y `authSQL()` actualizados; migraciones `add column if not exists`.
- **Validación:** `predio-multipoligono-test.mjs` (nueva), `permiso-modificacion-test.mjs`, `oficio-regresion-test.mjs`, regresiones de Guía, esquemas, biodiversidad, geoportal, GPS, mapas, SiBiFor, Ajustes, red y sincronización en verde; `schema-test.mjs` y el SQL descargable de dos polígonos validados en PGlite (ejecución doble). `app.js?v=3.51`, `styles.css?v=3.51`, caché `controlforestal-v99`.

### 5.40 Importación de permisos de modificación al programa de manejo (v3.50)

- **Formato analizado (`output/Permiso2024.pdf`, oficio OR-130/GA/1693/2024, COMUNIDAD BARAJAS):** portada con titular, predio, superficie total, municipio y estado; tipo de aprovechamiento y modificación; solicitud 2024-09-11 y dictamen 2024-10-28; autorización original OR-130/GA/FS1/0004/2024 de 2024-01-04; turno 75, ciclo 15, vigencia 2037-12-31; método o sistema MXOB + MDS; 191 vértices UTM; 65 anualidades (2–15, suma 353,879.98 m³); 9 especies; superficie a intervenir 12,107.48 ha; protección 1,588.78 ha; acordonamientos 2,970 ha; reforestación 295.08 ha / 1,200 plantas/ha en 10 años.
- **PARSER (`parseResolutivo`, `cleanAuthNoise`, `parseAuthModTable`, `authNum`, `cleanAuthSpecies`):** limpia pies/encabezados repetidos del PDF para unir tablas y listas entre páginas; lee metadatos del texto original; interpreta la portada nueva sin romper la tabla anterior; acepta filas con o sin guion entre fechas; lee vértices de todas las páginas hasta el apartado 1; interpreta comas de miles; separa especies cuando falta la coma; extrae puntos 11–14. `repairAuthText` ya no duplica acentos en `hectáreas`.
- **Campos nuevos (`normalizeAutorizacion`, formularios, `viewAutorizacion`):** `tipoAprovechamiento`, `tipoModificacion`, `tipoDocumento`, `autorizacionOriginal`, `fechaAutorizacionOriginal`, `fechaSolicitud`, `fechaDictamen`, `causasModificacion`, `motivoModificacion`, `metodoSistemaManejo`, `superficieProteccionHa`, `proteccionDescripcion`, `superficieAcordonamientosHa`, `superficieReforestacionHa`, `densidadReforestacionPlantasHa`, `reforestacionDetalle`, `reforestacionPrograma`, `condicionantes`. Los campos ausentes del formato quedan vacíos.
- **SQL (`supabase/schema.sql` v3.50):** columnas nuevas en `rodal_autorizaciones` con `alter table ... add column if not exists`, actualización de `rodal_sync` (insert/update), vista `rodal_autorizaciones_v` y `authSQL()`.
- **Validación:** `permiso-modificacion-test.mjs` (nueva, 412×915: carga del PDF, campos, 191 vértices, 65 anualidades, guardado, vista, edición, formato anterior con campos nuevos vacíos), `oficio-regresion-test.mjs` (QC y oficio sintético) y `schema-test.mjs` (PGlite) en verde; regresiones de Guía, esquemas, biodiversidad, GPS, mapas, SiBiFor, Ajustes, red y sincronización. `app.js?v=3.50`, `styles.css?v=3.50`, caché `controlforestal-v98`.

### 5.39 Esquemas visuales de Guía y Biodiversidad (v3.49)

- **Guía ambiental (`guia-ambiental-arte.js`):** 11 SVG propios con helpers de dibujo (`pine`, `bush`, `seedling`, `cow`, `fence`, `drop`, `callout`) y etiquetas de campo: `restRuta`, `restDiagnostico`, `restLadera`, `restCarcava`, `restPresas`, `aguaManantial`, `aguaCaptacion`, `aguaSenales`, `pastoreoRegeneracion`, `pastoreoCarga`, `pastoreoRotacion`.
- **Biodiversidad (`biodiversidad-esquemas.js`):** 7 SVG propios: `bioRegistro`, `bioIdentificador`, `bioFicha`, `bioTerritorio`, `bioPisos`, `bioNomCategorias`, `bioMer`.
- **Integración (`app.js`):** `guiaFigHTML()` busca también en `GUIA_AMBIENTAL_ARTE`; `GUIA_AMB_FIGS` inserta la figura en cada sección de Guía ambiental; `bioEsquemaHTML()` inserta figuras con `data-bio-esquema` en Registros, Guía, Territorio y NOM-059; botón **Ampliar** (`fig-zoom`) abre `openFigSheet()` con el SVG a 1050 px en `.fig-zoom-wrap` con desplazamiento horizontal. Se conservan `GUIA_ARTE` (10 figuras) y `BIO_ARTE` (26 especies).
- **Estilos y PWA:** `.guide-fig-zoom`, `.fig-zoom-wrap`, `.fig-zoom-art`; `guia-ambiental-arte.js?v=3.49` y `biodiversidad-esquemas.js?v=3.49` precacheados en `sw.js`; caché `controlforestal-v97`; versión 3.49.
- **Validación:** `esquemas-guia-biodiversidad-test.mjs` (nueva, Edge/Playwright 412×915): 11 + 7 esquemas, SVG con `aria-label`, botón Ampliar y hoja con scroll horizontal, cierre, 26 fichas con arte original, sin desbordes ni errores; regresiones de Guía ambiental, biodiversidad, guía de especies, manejo, SiBiFor, Ajustes, red y mapas en verde. `app.js?v=3.49`, `styles.css?v=3.49`, `guia-ambiental-arte.js?v=3.49`, `biodiversidad-esquemas.js?v=3.49`, `geoportal.js?v=3.49`; caché `controlforestal-v97`; sin cambios SQL.

### 5.38 Geoportal: predios persistentes, WMS visibles y Guía ambiental (v3.48)

- **Geoportal · WMS visibles por defecto (`geoportal.js`):** se retiró el estado `wmsVisible` que apagaba las WMS al agregarse. `layerVisible()` usa `activa` y `ui.hidden` para todas las capas; el catálogo y el formulario WMS crean capas `activa: true` y quedan visibles al instante. `renderLayers` ordena WMS antes que los polígonos vectoriales para no tapar predios. El interruptor oculta/muestra y el panel refleja Visible/Oculta. Textos del catálogo y pie actualizados.
- **Geoportal · persistencia de Predios importados (`registerImport`, `importLoadedPredios`, `pushDefaultLayerToCloud`, `syncData`):** al importar se fuerza `layer.activa = true`, se limpia `ui.hidden[layer.id]` y se encuadran los polígonos con `fitBounds`. La publicación a Supabase usa `st.pushing` como mutex para que `syncData` no lea la nube a mitad de la migración; si existe una capa sistema remota con otro id, se elimina la copia remota duplicada antes de reasignar el id local, se actualizan `defaultId` y `features` y se limpia el feature state viejo. Si falla la publicación, la capa local y `_pending` se conservan y se redibuja.
- **Guía ambiental (`guia-ambiental.js`, `app.js`, `styles.css`):** tres pestañas nuevas (**Restauración ambiental**, **Agua**, **Pastoreo forestal**) con secciones, fichas desplegables, tablas, checklist y acciones. Datos legales y técnicos: LGPEJA (DOF 30-dic-2026, vigente 31-dic-2026) arts. 3, 129-134, 149-157, 159-167 y 193-200; reforma LGDFS (deforestación y certificado de libre de deforestación); 26 obras del Manual CONAFOR 2023; NOM vigentes de agua y suelos/forestal; advertencia de NOM-020 cancelada y transición NOM-059 2010/2026.
- **Acciones y checklist locales:** estado en `localStorage['rodal.guia.ambiental.v1']` (`acciones`, `checks`), alta desde acción sugerida o formulario libre (`data-form="guia-ambiental"`), cambio de estado cíclico, eliminación restringida al autor o admin/responsable (`guiaAmbCanEditRecord`), exportación CSV por módulo, contador de checklist y persistencia tras recargar. Todos los roles pueden consultar y registrar; el Auxiliar de campo solo modifica sus acciones.
- **CSS y PWA:** estilos `.amb-*`, pestañas de Guía con desplazamiento horizontal y ajustes móviles; `guia-ambiental.js?v=3.48` precacheado en `sw.js`; caché `controlforestal-v96`; versión 3.48.
- **Validación:** `guia-ambiental-test.mjs` (nueva, 412×915: 8 pestañas, marcos legales, 26 obras, NOM, lectura de agua, pastoreo, checklist persistente, alta/estado/CSV/persistencia y rol campo), `geoportal-capas-test.mjs` actualizado (WMS visibles, convivencia, ocultar/mostrar), `geoportal-predios-persist-test.mjs` (nueva: migración a capa remota sin duplicar, publicación, refresco y recarga). Regresiones de Guía, manejo, SiBiFor, biodiversidad, GPS, mapas, geoportal, marqueo, resumen, roles, Ajustes, red y sincronización en verde. `app.js?v=3.48`, `styles.css?v=3.48`, `geoportal.js?v=3.48`, `guia-ambiental.js?v=3.48`; caché `controlforestal-v96`; sin cambios SQL.

### 5.37 GPS de campo: Go To en decimal/DMS/UTM y brújula (v3.47)

- **Estado y parser (`gpsGo`, `parseGpsGoInput`):** destino guardado en `localStorage['rodal.gps.go.v1']`; acepta decimales (`29.2380, -108.1830` o `N 29.238 W 108.183`), DMS (`29°14'16.8"N 108°10'58.8"W`) y UTM con zona + región/hemisferio/banda (`13N 487123 3234567`, `12R 774748 3238776` o `Zona 13N E ... N ...`), convierte con `utmToLatLng`, valida rangos y rechaza texto inválido con mensaje claro sin perder el destino anterior.
- **Tarjeta Go To (`gpsGoCardHTML`, `gpsGoLiveHTML`):** formulario `data-form="gps-goto"`, muestra destino en **decimal**, **DMS** y **UTM**; botones **Ver mapa** y **Quitar**; conserva el formulario estable durante las actualizaciones GPS.
- **Dirección y guía (`gpsGoMetrics`, `gpsGoCompassHTML`):** distancia haversine y rumbo `bearingDeg`; guía relativa a la orientación del dispositivo cuando la brújula está activa (`Avanza de frente`, `Gira a la derecha/izquierda`, `Da vuelta atrás`) o cardinal con norte fijo; muestra rumbo al destino, distancia y rumbo GPS si existe.
- **Brújula (`gpsCompassStart`, `gpsCompassHandler`):** solicita `DeviceOrientationEvent.requestPermission` en iOS, escucha `deviceorientationabsolute` y `deviceorientation`, usa `webkitCompassHeading` o `alpha` con `absolute`; rosa rotada `-heading`, aguja rotada `bearing - heading`, actualización limitada (~80 ms), botón **Activar/Detener brújula** y estado “buscando orientación”.
- **Mapa GPS (`goLayer`, `updateGpsMapGoTo`, `gpsGoFocusMap`):** marcador `gps-go-marker` con popup de formatos, línea punteada ámbar desde la posición actual y `fitBounds` de ambos puntos al fijar el destino; se actualiza en cada lectura GPS.
- **CSS:** estilos `.gps-goto-card`, `.gps-goto-form`, `.gps-goto-target`, `.gps-goto-coords`, `.gps-compose-wrap`, `.gps-compass*`, `.gps-go-marker` y ajustes móviles.
- **Validación:** nueva prueba `gps-go-brujula-test.mjs` (parser, UI decimal/DMS/UTM, distancia/rumbo/guía, brújula con 90° y alineación, error, limpieza, mapa y persistencia); regresiones GPS/mapas/geoportal/marqueo/resumen/roles/sync en verde. `app.js?v=3.47`, `styles.css?v=3.47`, `geoportal.js?v=3.47`; caché `controlforestal-v96`; sin cambios SQL.

### 5.36 Importar predios cargados y catálogo WMS público (v3.46)

- **Importar predios (`GEOPORTAL.importLoadedPredios`, botón `geoportal-import-loaded`):** recorre los predios visibles, agrega/actualiza en la capa local del sistema **Predios importados** un polígono por rodal (`tipo: rodal`) y el límite del predio si existe (`tipo: predio`), con `origen: cargado`; deduplica por `predio_id + tipo + rodal` y publica en Supabase con `rodal_geo_capas_guardar`/`rodal_geo_poligonos_reemplazar` si hay sesión admin.
- **Proveedor `wms`:** `schema.sql` v3.46 amplía la restricción `proveedor` a `postgis | ellipsis | local | wms` y la RPC `rodal_geo_capas_guardar`; `origen` guarda `url`, `layers`, `version`, `format`, `styles`, `transparent`, `fuente` y `attribution`.
- **Catálogo WMS (`WMS_CATALOG`, botón `geoportal-wms-catalog`):** 8 capas INEGI (`https://gaia.inegi.org.mx/NLB/tunnel/wms/wms61`: `c783`, `MGE`, `c101`, `c102`, `c402`, `c310`, `c311`, `c354`), 10 SEMARNAT (`https://app.semarnat.gob.mx/geoserver/ows`: zonificación forestal producción/conservación/restauración, `US:veg2026`, `US:serie_vii_inegi_2018`, ANP federales, ecorregiones, regiones prioritarias, erosión hídrica, municipios 2024) y 5 CONAFOR/IDEFor (`https://idefor.cnf.gob.mx/geoserver/wms`: incendios 2025, zonas críticas de deforestación, formaciones forestales Ciclo III, volumen maderable y carbono aéreo INFyS), estas últimas con aviso porque el GeoServer devolvió HTTP 503 durante la verificación (se investigaron también CONABIO y otros portales; se descartaron por HTTP/SSL no estable).
- **Render WMS (`addWmsLayer`):** `L.tileLayer.wms(url, { layers, version, format: 'image/png', transparent: true, crs: L.CRS.EPSG4326 })`; usa teselas en línea, controla `tileerror/tileload` para mostrar **sin respuesta WMS**, no se incluye en descarga GeoJSON (`descargable = false`) y no afecta las capas vectoriales; el formulario **Nueva capa → WMS** permite configurar URL, capas, versión, fuente, estilos y atribución.
- **Roles y CSS:** el panel admin agrega los botones **Importar predios** y **Catálogo WMS**; los roles no administradores no los ven y consultan/ocultan las capas WMS instaladas. Estilos `.geo-panel-tools`, `.geo-wms-list`, `.geo-wms-row`, `.geo-wms-badge` y `.geo-wms-body`.
- **Validación:** `geoportal-capas-test.mjs` actualizado (importar predios, catálogo WMS de 23 capas, 3 fuentes, TileLayer.WMS en EPSG:4326, capa no descargable, formulario WMS y rol de campo) y `schema-geoportal-test.mjs` con proveedor `wms`; regresiones de mapas, GPS, marqueo, resumen, roles y sincronización en verde. `geoportal.js?v=3.46`, `app.js?v=3.46`, `styles.css?v=3.46`; caché `controlforestal-v94`.

### 5.35 Geoportal de capas de polígonos y zoom a rodales (v3.45)

- **Módulo (`forestal-pwa/geoportal.js`):** pestaña **Mapa → Geoportal** (`ui.mapTab = 'geoportal'`), mapa Leaflet propio con capas base Satélite/Calles/Terreno, panel de capas colapsable, popup de propiedades, descarga GeoJSON, leyenda de estado y refresco automático cada 4 s (Ellipsis 30 s) más botón Actualizar. `render()` desmonta/monta el mapa del geoportal sin afectar Mapa ni GPS de campo.
- **Roles y permisos:** administrador/root crea, edita, activa/desactiva y elimina capas; los demás roles solo consultan y descargan las capas activas con `descargable = true`. Las RPC `rodal_geo_capas_guardar`, `rodal_geo_capa_eliminar` y `rodal_geo_poligonos_reemplazar` revalidan rol admin/root en Supabase; la capa del sistema **Predios importados** no se elimina.
- **PostGIS/Supabase + QGIS:** `schema.sql` agrega `rodal_geo_capas` (metadatos, proveedor, origen JSON, estilo, orden, activa, descargable, sistema) y `rodal_geo_poligonos` (`capa_id`, `propiedades jsonb`, `geom_geojson jsonb`), RLS de lectura, RPC de lectura/gestión y publicación en `supabase_realtime`. `supabase/geoportal-postgis.sql` habilita PostGIS en `extensions`, agrega `geom geometry(Geometry,4326)` con índice GIST y trigger bidireccional `geom ↔ geom_geojson` para que QGIS edite directo la tabla y la PWA lo refleje en segundos.
- **Ellipsis Drive:** proveedor `ellipsis` con `origen { pathId, timestampId?, token?, url?, apiBase }`; consulta `GET /path/{pathId}` para resolver el timestamp y `GET /path/{pathId}/vector/timestamp/{timestampId}/listFeatures` con Bearer token; normaliza a GeoJSON, filtra Polygon/MultiPolygon y cachea sin conexión. Documentado en `MODULO-GEOPORTAL.md`.
- **Predios importados:** `commitGeoImport()` llama a `GEOPORTAL.registerImport(p, sel)`; crea/actualiza la capa del sistema local con un polígono por rodal importado (y el polígono del predio si existe), deduplica por predio/rodal y publica en Supabase (`rodal_geo_capas_guardar` + `rodal_geo_poligonos_reemplazar`) cuando hay sesión admin. La caché local se migra al espacio activo al iniciar sesión.
- **Zoom en Marqueo y filtros del mapa:** en `marqueoLiveHTML` cada `marqueo-rodal-item` agrega `data-action="marqueo-zoom-map"` (**Zoom**) y la tarjeta destino agrega **Zoom al rodal**; `openMarqueoRodalMap` abre `Mapa` con `rodalId` (sin ruta) para encuadrar y mostrar el popup del rodal, conservando `marqueo-route-map` para la ruta. El panel de filtros del mapa agrega `data-action="map-zoom-results"` (**Zoom**) que reencuadra los rodales filtrados y cierra el panel; los cambios de Predio/Anualidad/Rodal/Estado ya disparan `refreshMapFilters()` + `fitMap()`.
- **Validación:** `geoportal-capas-test.mjs` (importación, PostGIS, Ellipsis, descarga, roles, navegación y refresco automático), `marqueo-zoom-filtros-test.mjs` (Zoom en lista/tarjeta, ruta intacta, zoom por anualidad/rodal y botón Zoom) y `schema-geoportal-test.mjs` (PGlite). Regresiones de mapas, GPS, marqueo, importación, roles, resumen y sincronización en verde. `geoportal.js?v=3.45`, `app.js?v=3.45`, `styles.css?v=3.45`; caché `controlforestal-v93`; SQL nuevo `supabase/geoportal-postgis.sql` opcional.

### 5.34 Zoom, consulta del rodal e información en el mapa de marqueo (v3.44)

- **Mapa general (`popupGpsGateInner`, `popupHTML`, `zoom-rodal`):** el popup del rodal agrega **Zoom al rodal** (`zoom-rodal`, cierra el popup, encuadra el polígono con `fitBounds`, resalta el rodal y reabre su información) y **Consultar** (`open-rodal-consulta`); en rodales no programados se conservan **Zoom al rodal** y **Ver rodal**. **Abrir marqueo** mantiene `data-require-gps="1"` y se deshabilita si el GPS no está activo o la posición está fuera del polígono.
- **Consulta sin captura (`route.consulta`, `tabMarqueo`, `consultaBannerHTML`):** mostrar el rodal con `go({ name:'rodal', consulta:true })` abre el banner **Modo consulta · sin captura** con `#consulta-captura-gate`; **Activar captura** (`consulta-captura`) solo se habilita con `gpsInsideRodal(r)` y al pulsarlo quita `consulta` y vuelve a renderizar. En consulta quedan deshabilitados los controles de modo, especie/grupo, Ø, alturas, revertir, nuevo/activar/cerrar/eliminar marqueo, selector de marqueo activo y edición de resumen/matriz; `onAction` y el envío de resumen bloquean la captura aunque se fuerce el clic. El mapa, avance y matriz siguen visibles para consulta.
- **Mapa de marqueo (`mountMarqueoMap`, `marqueoRodalInfoHTML`, `openMarqueoRodalInfo`):** el `rodalLayer` es interactivo con `bubblingMouseEvents:false`; `bindTooltip` muestra `Rodal N · superficie ha · m³ autorizados` al señalar y el clic abre una hoja con avance, superficie, anualidad, tratamiento silvícola, existencias reales y árboles, además de **Zoom al rodal**, **Consultar** y **Mapa**. `marqueo-map-zoom` y el botón de zoom del encabezado enfocan el polígono con `fitMarqueoMap(true)` (ajuste sin animación y padding reducido) y cierran la hoja.
- **Regla GPS intacta:** el zoom, la consulta y la ficha del mapa no habilitan captura ni agregan marcas; la captura solo se activa con GPS activo y ubicación dentro del rodal.
- **Validación:** nueva prueba `zoom-rodal-consulta-test.mjs` (Edge/Playwright 412×915) con popup, zoom en mapa general y de marqueo, consulta con controles bloqueados y manejadores forzados, ficha y etiqueta del polígono, GPS fuera/dentro y activación explícita; regresiones de popup/GPS, no programado, mapas, captura de marqueo y resumen en verde. `app.js?v=3.44`, `styles.css?v=3.44`; caché `controlforestal-v92`; sin cambios SQL.

### 5.33 Captura de marqueo: resumen dividido, matriz automática y scroll (v3.43)

- **Estructura común (`tabMarqueo`):** `.rodal-compact.marqueo-capture` es un contenedor flex en columna con `overflow-y:auto`; contiene `.capture-mode-bar` arriba, `.capture-split` de altura `clamp(330px,49vh,510px)` y `.capture-rest` debajo a todo el ancho (matriz automática en árbol, panel de avance en resumen, cálculo de volumen, sanidad y manejo). El desplazamiento exterior permite bajar al resto de la información; el teclado/matriz izquierda y el mapa derecho mantienen su propia vista.
- **Árbol por árbol:** el panel izquierdo conserva especies, categorías diamétricas/altura y acciones; el centro la barra vertical; la derecha el mapa del rodal. Debajo se agrega `autoCaptureMatrixHTML(p,r,mq)` (`#auto-matrix-card`): matriz automática con solo filas/columnas que tienen capturas, totales por fila/columna, resumen de grupo (n · m³) y estado vacío cuando no hay marcas. `autoMarksResumenRows(r,mq)` agrupa las marcas por grupo/especie/Ø/altura; la acción `auto-resumen-edit` abre `resumenForm` precargado con ese resumen; al guardar, el marqueo pasa a modo resumen conservando las marcas individuales.
- **Resumen de libreta:** `.capture-split.resumen-split` usa dos columnas `1fr 1fr`: `.capture-resumen-pane` con `#capture-resumen-scroll` (aviso, encabezado y formulario/matriz editable) a la izquierda y `.capture-map-pane` con el mapa a la derecha; debajo `.capture-rest` muestra panel de avance, cálculo de volumen, sanidad y manejo a todo el ancho.
- **CSS:** estilos `.capture-resumen-pane/.capture-resumen-scroll`, `.capture-rest`, `.auto-matrix-*`, `.auto-g-chip`, `.auto-matrix-empty`, compactación de la matriz editable en la columna izquierda y ajustes móviles; sin desborde horizontal.
- **Validación:** nueva prueba `marqueo-matriz-auto-test.mjs`; regresiones de captura de marqueo, mapas, resumen, especies, root y sincronización en verde. `app.js?v=3.43`, `styles.css?v=3.43`; caché `controlforestal-v91`; sin cambios SQL.

### 5.32 Cuenta root · nivel superior y gobierno global de cuentas (v3.42)

- **Local (`forestal-pwa/usuarios.js`):** `ROLES` incluye `root`; `ensure()` siembra la cuenta base `root` (id `usr-root-base`, contraseña inicial `marqueo1`, `base:true`, `claveInicial:true`) en todos los dispositivos, conservando `admin`. `requireAdmin` acepta admin o root; solo root crea/asigna root y modifica/elimina/restablece cuentas root; las cuentas base root/admin no se pueden eliminar, desactivar ni cambiar de rol; root puede gestionar administradores y crear otros root. `upsertCloudUser`/`updateCloudMirror` aceptan rol root y lo tratan como administrador para predios.
- **App (`forestal-pwa/app.js`):** `ROLE_LABELS`/`ROLE_RANK` agregan root (4); `normalizeRole` acepta root; `roleIsAdmin`, `roleCanEdit`, `effectiveRole` (root prevalece), `isRootRole`, `isAdminRole`; filtros y contadores incluyen root; los administradores ven la cuenta root protegida sin acciones; formularios de creación local/cloud permiten Root cuando corresponde; `cloudCfg.esRoot` registra si la sesión Supabase es root.
- **Supabase (`supabase/schema.sql`):** `rodal_perfiles.es_root` y `activo`; `rodal_miembros.rol` acepta root; `rodal_rol` devuelve root para perfiles root activos; `rodal_es_admin` incluye root; `rodal_predios_permitidos` devuelve null para root; `rodal_acceso_actual` reconoce root (miembro o espacio propio) y bloquea perfiles inactivos; `rodal_miembros_listar` expone root; `rodal_miembro_agregar`/`actualizar`/`quitar` impiden a un admin tocar cuentas root; `rodal_sync`/`rodal_estado`/`rodal_estado_meta` tratan root como administrador. Se corrige `order by pr.updated_at` en `rodal_acceso_actual`.
- **Edge Function `admin-usuario`:** `ROLES` incluye root; `isRoot` según perfil `es_root` activo; bootstrap: un administrador puede crear la primera cuenta Root si no existe ninguna, después solo root; acciones globales `global_listar` (todas las cuentas y membresías), `global_actualizar` (activar/desactivar y nombre; protege self y último root), `global_password` (Auth, cualquier cuenta excepto self; root puede resetear propietario) y `global_eliminar` (borra Auth/perfil/membresías; rechaza self, último root y propietarios con snapshots/predios). Las acciones de espacio permiten a root gestionar cualquier espacio y protegen cuentas root de administradores normales.
- **UI root global:** `#root-global-card` en **Panel de control de usuarios** cuando la sesión Supabase es root (`cloudRootAccount()`), con lista de cuentas de todos los espacios, botones de contraseña, activar/desactivar y eliminar; refresco manual y al abrir. En modo local root ve su banner de nivel superior y gestiona cuentas locales.
- **Validación:** `root-superadmin-test.mjs` (nueva), `schema-root-test.mjs` (nueva), `edge-admin-usuario-test.mjs` ampliada, y regresiones locales/Supabase/SQL en verde. `app.js?v=3.42`, `styles.css?v=3.42`; caché `controlforestal-v90`; requiere `schema.sql` v3.42 y desplegar `admin-usuario`.

### 5.31 Captura en campo del marqueo con vista dividida (v3.41)

- **Estructura (`tabMarqueo`):** en modo Árbol por árbol se devuelve `.rodal-compact.marqueo-capture` con `.capture-mode-bar` arriba y `.capture-split` en cuadrícula: `.capture-keypad-pane` (izquierda, scroll interno `#capture-keypad-scroll`), `.mark-panel.mark-panel-v.capture-progress-v` (centro, barra vertical) y `.capture-map-pane` (derecha, `#marqueo-map-card` al 100 % del alto). Las tarjetas de volumen, sanidad y manejo pasan a `.capture-extra` dentro del panel izquierdo.
- **Barra vertical:** `panelV` muestra porcentaje, pista vertical con `aria-valuenow` y relleno proporcional, volumen marcado/autorizado en texto vertical y número de árboles; al capturar un árbol se recalcula y sube automáticamente.
- **Mapa:** el mapa del rodal ocupa la columna derecha, con capas, GPS, marcas y overlay compacto (coordenadas UTM ocultas en pantallas muy estrechas); `invalidateSize` y `fitMarqueoMap` mantienen el encuadre.
- **Resumen de libreta:** el selector de modo también se coloca arriba (`resumen-mode`), seguido del mapa y del editor desplazable.
- **CSS:** cuadrícula `minmax(0,1.05fr) clamp(38px,6.5vw,54px) minmax(140px,.95fr)` en escritorio y ajuste a `1.08fr / 36px / .92fr` en móvil; teclas de 4 columnas para diámetros y 3 para alturas, tipografía y márgenes compactos; sin desborde horizontal.
- **Validación:** nueva prueba `marqueo-captura-campo-test.mjs` (760×900 y 390×844); regresiones de marqueo, resumen, especies, mapas, GPS y sincronización en verde. `app.js?v=3.41`, `styles.css?v=3.41`; caché `controlforestal-v89`; sin cambios SQL.

### 5.30 Puntero preciso y zoom automático en el mapa GPS (v3.40)

- **Puntero:** reglas CSS en `.gps-map-canvas` (y sus clases `leaflet-grab`/`leaflet-dragging`) con `cursor: crosshair !important` para apuntar con precisión al dibujar o revisar el mapa.
- **Zoom automático:** `gps.autoZoom` se activa en `toggleGps()` al encender el GPS; `updateGpsMapLive()` consume la bandera cuando hay posición y ejecuta `setView` a la latitud/longitud con `Math.max(zoom, 17)`. En `onGps` la actualización llega vía `updateGpsRecorderUI()`; si el mapa se monta después, `mountGpsMap()` ajusta el encuadre y luego consume la bandera. La bandera se limpia al apagar o fallar el GPS.
- **Respeto al zoom manual:** tras el primer encuadre automático, los cambios posteriores de posición solo mueven el marcador y el círculo de precisión, sin cambiar el zoom elegido por el usuario.
- **Validación:** nueva prueba `gps-mapa-puntero-zoom-test.mjs`; regresiones de GPS, mapas, sincronización y UI en verde. `app.js?v=3.40`, `styles.css?v=3.40`; caché `controlforestal-v88`; sin cambios SQL.

### 5.29 Controles de sincronización por predios y auditoría del último editor (v3.39)

- **Esquema (`supabase/schema.sql`):** `rodal_snapshots` agrega `updated_by_usuario`, `updated_by_nombre`, `updated_by_rol` y `updated_meta`; `rodal_predios` agrega `creado_por`, `creado_por_email`, `creado_en`, `actualizado_por` y `actualizado_por_email`. La función `rodal_predios_permitidos` une los predios asignados con los creados por el usuario. `rodal_estado` y `rodal_estado_meta` devuelven los datos del último editor y `puede_sincronizar`.
- **Control de escritura (`rodal_sync`):** rol `admin` conserva control total; un miembro restringido sin predios asignados ni creados ni nuevos recibe `SIN_PERMISO|No tienes predios asignados ni predios creados por ti para sincronizar` antes de tocar la revisión. El técnico puede dar de alta predios nuevos; se le insertan en `rodal_miembro_predios` y se sellan como creador. Los predios ajenos no asignados se conservan intactos y el campo no puede colar predios nuevos.
- **Auditoría:** cada sincronización sella el contenido del predio solo si cambió (comparando sin campos de auditoría), guarda `updated_meta` con predios cambiados/nuevos/eliminados y resumen de conteos, y devuelve `updated_by_*` en la respuesta. La app conserva esos campos al normalizar y los muestra en la ficha del predio.
- **Interfaz admin:** `cloudSettingsCard` agrega `#cloud-last-user` con la tarjeta del último editor; `cloudApplyServerMeta` actualiza `cloudCfg` con las respuestas de `rodal_estado_meta`, `rodal_estado` y `rodal_sync`; `maybeRefreshCloudData` refresca los metadatos al abrir Ajustes. La hoja de primera sincronización y la confirmación de reemplazo muestran quién publicó y advierten que se perderían sus cambios.
- **Cliente:** `allowedPredioSet` conserva los predios creados por el usuario aunque la lista de asignaciones en la nube aún no se refresque; `assignNewPredioToCurrentLocalUser` marca `creadoPor`/`creadoPorEmail`.
- **Validación:** nueva prueba `sync-permisos-admin-test.mjs`; `schema-usuarios-test.mjs` ampliada con rechazo sin predios, alta de predio por técnico, creador conserva acceso, campo solo en su predio y metadatos del último editor; regresiones de interfaz y SQL en verde. `app.js?v=3.39`, `styles.css?v=3.39`; caché `controlforestal-v87`; ejecutar `supabase/schema.sql` v3.39.

### 5.28 Mapas integrados en GPS de campo y captura de marqueo (v3.38)

- **Vista fija sin solape (`body.app-fixed-view`, `.gps-workspace-scroll`, `.rodal-compact-scroll`):**
  el mapa queda fijo arriba y el resto de controles se desplaza en su propio panel; se
  evita que la cabecera fija tape botones o campos.
- **GPS de campo (`gpsMapCardHTML`, `mountGpsMap`, `gpsRecordLayer`, `gpsDraw*`):** mapa
  Leaflet con capas Satélite/Calles/Terreno (preferencia `rodal.gps.base`), botones de
  GPS, centrar y ajustar; dibujo manual de polígono/línea/punto con clics
  (`gps-draw-start`, `gps-draw-finish`, etc.), overlay con vértices/superficie/perímetro
  o distancia, borrador y grabación GPS dibujados en vivo, registros guardados como capas.
  El formulario acepta `origin:'draw'` y guarda geometrías manuales igual que las de GPS.
- **Captura de marqueo (`marqueoMapCardHTML`, `mountMarqueoMap`, `updateMarqueoMapLive`):**
  mapa del rodal fijo con capas Satélite/Calles/Terreno (`rodal.marqueo.base`), polígono
  del rodal resaltado, límite del predio/rodales hermanos, marcador GPS + precisión,
  aviso *Dentro del rodal* / *GPS fuera del rodal (a X m)*, botones centrar/ajustar/abrir
  mapa completo y marcas georreferenciadas por grupo. El panel de captura se compacta
  (`.rodal-compact`) y se desplaza independientemente del mapa.
- **Validación:** nueva prueba `mapas-gps-marqueo-test.mjs`; regresiones `gps-campo-test.mjs`,
  `nuevas-funciones-test.mjs`, `no-programado-test.mjs`, `ajustes-panel-test.mjs`,
  `roles-panel-test.mjs`, `usuarios-supabase-test.mjs`, `cloud-sync-test.mjs` y
  `net-test.mjs` actualizadas a 3.38. `app.js?v=3.38`, `styles.css?v=3.38`; caché
  `controlforestal-v86`; sin cambios SQL (`rodal_gps_registros` ya existe).

### 5.27 GPS de campo en el menú Mapa (v3.37)

- **Pestañas (`ui.mapTab`, `mapTabsHTML`, `viewMapa`, `render`):** Mapa conserva el visor
  Leaflet y agrega **GPS de campo** (`#gps-workspace`), con barra de pestañas arriba del
  mapa o al inicio de la vista desplazable. `go({ name: 'mapa' })` abre Mapa por omisión.
- **Posición en vivo (`gpsLiveBodyHTML`, `updateGpsWorkspaceLive`, `onGps`):** usa
  `watchPosition` con alta precisión; muestra latitud/longitud, DMS, UTM (zona, banda,
  hemisferio, Este, Norte), precisión, altitud, velocidad (calculada si el dispositivo no
  la reporta), rumbo y aviso de precisión baja. Botones Copiar, Ver mapa y Detener.
- **Grabación (`gpsStartRec`, `gpsFinishRec`, `gpsRecorderBodyHTML`):** track con captura
  automática cada 5 m, polígono cada 2.5 m o por **Agregar vértice**, pausa/reanudar,
  deshacer, descartar y borrador persistido en `localStorage['rodal.gps.rec.v1']`.
  Superficie con `geodesicRingArea` y perímetro geodésico; tiempo con pausas.
- **Formulario y ficha (`openGpsRecordFormSheet`, `gpsFichaHTML`, `openGpsFichaSheet`):**
  nombre, actividad, predio/rodal enlazados, responsable, fecha, notas, datos forestales
  opcionales; la ficha se descarga en HTML, se imprime/exporta a PDF y se exporta a GPX.
- **Registros (`gpsRecordsCardHTML`, `applyGpsFilter`):** resumen, búsqueda, filtros por
  tipo, Ver en mapa, Ficha, Editar y Eliminar; exportación GPX, GeoJSON y CSV.
- **Mapa (`renderGpsLayers`, `fitGpsRecordOnMap`):** dibuja polígonos, tracks y puntos
  guardados y encuadra el registro al abrir **Ver en mapa**.
- **Datos y sincronización (`normalizeGpsRegistro`, `buildManifest`, `mergeStates`,
  `cloudPushRaw`):** `db.gps` viaja en el estado offline y en `rodal_sync`; mezcla de tres
  vías por registro. `supabase/schema.sql` crea `rodal_gps_registros`, `rodal_puede_gps`,
  política RLS, insert/update/cleanup en `rodal_sync` y filtro por predio en
  `rodal_filtrar_estado`.
- **Validación:** nuevas pruebas `gps-campo-test.mjs` (Playwright) y
  `schema-gps-test.mjs` (PGlite); regresiones actualizadas a 3.37 y caché
  `controlforestal-v85`.

### 5.26 Control de usuarios en Supabase para acceso desde cualquier equipo (v3.36)

- **Ingreso (`attemptLogin`, `cloudLoginEmail`, `cloudVerifyAccess`):** la pantalla
  `#login-screen` pide usuario o correo y contraseña. En línea y con `cloud-config.json`
  cargado, `rodal_usuario_email()` traduce usuario→correo y `/auth/v1/token?grant_type=password`
  valida en Supabase Auth. `rodal_acceso_actual()` devuelve rol, espacio, predios y
  `ok=false` con `CUENTA_INACTIVA` para miembros desactivados o retirados; el inicio de
  sesión guarda token, refresh, `userId`, `ownerId`, `workspace`, rol y perfil en
  `rodal.cloud.v1`, y `cloudVerifyAccess()` revalida la sesión al arrancar la app.
- **Espejo local sin conexión (`FOREST_USERS.upsertCloudUser`, `updateCloudMirror`,
  `removeCloudMirror`):** después de un acceso válido se guarda la cuenta con
  `cloudUserId`, rol, estado, predios y hash PBKDF2 de la contraseña validada (nunca en
  claro). Sin internet se autentica contra ese espejo; en línea, una cuenta Supabase con
  contraseña incorrecta no cae al espejo local. `syncMirrorsFromTeam()` actualiza los
  espejos con la lista de Supabase. La cuenta base `admin` / `marqueo1` solo se acepta en
  línea si `rodal_hay_perfiles()` indica que aún no hay perfiles (arranque inicial).
- **Esquema (`supabase/schema.sql`):** nueva tabla `rodal_perfiles` con RLS de lectura del
  propio perfil y del propietario; funciones `rodal_perfil_actual()`,
  `rodal_acceso_actual(p_owner, p_workspace)`, `rodal_usuario_email(p_usuario)` y
  `rodal_hay_perfiles()`. `rodal_miembro_agregar()` crea o enlaza el perfil del invitado
  (`owner_id = administrador`, `creada_por_admin = false`) y `rodal_miembros_listar()`
  incluye `usuario` y `nombre`. `rodal_acceso_actual()` permite a una cuenta retirada de
  otro espacio seguir administrando su espacio propio si tiene datos propios.
- **Panel de usuarios (`viewUsuarios`, `cloudUsersSectionHTML`, `localPendingSectionHTML`):**
  con sesión Supabase muestra `#cloud-users-card` con indicadores, búsqueda, filtros,
  matriz de privilegios y acciones **Editar**, **Contraseña**, **Desactivar/Activar** y
  **Eliminar**; el formulario `usuario-cloud` crea cuentas y `usuario-importar` migra
  cuentas locales pendientes (`#local-pending-card`). La cuenta propietaria y la propia no
  se degradan ni eliminan. Sin sesión Supabase se conserva el panel local v3.35
  (`#local-users-card`) como respaldo offline.
- **Edge Function `admin-usuario`:** amplía `crear` (perfil con `creada_por_admin: true`,
  usuario y nombre), `actualizar` (usuario, nombre, rol, activo, predios y metadatos de
  Auth), `password` y `eliminar` (borra Auth solo si la cuenta fue creada por el
  administrador; al invitado lo conserva y liga su perfil al admin para bloquear su
  ingreso). Protege al propietario en todas las acciones.
- **Contraseña y sincronización:** `cloudChangePassword()` reautentica la contraseña actual
  y actualiza `/auth/v1/user`; al cerrar sesión `logoutLocal()` limpia el token/espacio y
  conserva el espejo local. `runCloudSync` y la sincronización automática dejan de exigir
  rol administrador para que los miembros con sesión de Supabase sincronicen; la pestaña
  **Nube** sigue siendo solo del administrador.
- **Validación:** nuevas pruebas `usuarios-supabase-test.mjs`,
  `edge-admin-usuario-test.mjs` y `schema-acceso-test.mjs`; se actualizaron `login-test.mjs`,
  `roles-panel-test.mjs`, `usuarios-admin-test.mjs`, `ajustes-panel-test.mjs`,
  `cloud-sync-test.mjs` y `net-test.mjs`. `app.js?v=3.36`, `styles.css?v=3.36`; caché
  `controlforestal-v84` con `cloud-config.json` precargado.

### 5.25 Panel de accesos solo app y nube solo administrador (v3.35)

- **Panel de usuarios (`viewUsuarios`, `localUsersSectionHTML`):** dedicado a cuentas
  locales de la aplicación; cabecera `root-hero`, banner `root-banner` («Acceso de
  administrador»), 4 indicadores (Usuarios, Activos, Administradores, Predios), botón
  **Crear nuevo usuario** con formulario desplegable (`ui.userFormOpen`,
  `data-action="toggle-user-form"`), búsqueda, filtros, alta/edición, contraseñas,
  predios, activación, baja protegida y bitácora. Los roles no administradores solo ven
  un aviso de acceso restringido; no se muestra el equipo de Supabase.
- **Nube solo administrador (`visibleAjustesTabs`, `ajustesNubeHTML`):** la pestaña
  **Nube** se muestra únicamente a admin; `viewAjustes` cae a General si otro rol intenta
  abrirla; Supabase (URL, clave, correo, contraseña, espacios, sincronización) y el
  equipo (`teamCardBody`) viven en **Ajustes → Nube**. `cloudSignIn`, `runCloudSync`,
  `maybeRefreshCloudData`, sincronización automática y las acciones de nube están
  bloqueadas para no administradores; `startApp` limpia una sesión de nube heredada si
  la cuenta local no es administrador.
- **Privilegios conservados:** Admin, Responsable Técnico y Auxiliar de campo;
  asignación de predios; PBKDF2-SHA256; bloqueo tras 5 fallos; cambio de contraseña
  propio; protección del último admin y de la cuenta propia; bitácora.
- **Validación:** `roles-panel-test.mjs`, `usuarios-admin-test.mjs` y
  `ajustes-panel-test.mjs` actualizados; suite completa de 32 pruebas Playwright en
  verde. `app.js?v=3.35`, `styles.css?v=3.35`; caché `controlforestal-v83`; sin cambios
  de esquema.

### 5.24 Caminos OSM y ruta sin conexión (v3.34)

- **Módulo (`forestal-pwa/rutas-offline.js`):** `window.RUTAS_OFFLINE` con `bboxForPredio`
  (polígono del predio o de sus rodales + margen), `buildQuery`/`parseOverpass` (vías
  `highway` con velocidad por tipo y sentido), `downloadPredio` por Overpass API
  (`overpass-api.de` y respaldo `overpass.kumi.systems`), almacenamiento en IndexedDB
  `rodal-rutas-offline` (respaldo localStorage), `getStatuses`/`deletePredio` y
  `routeOffline` con Dijkstra y heap binario en el dispositivo.
- **Ajustes → Datos:** tarjeta **Caminos para ruta sin conexión** (`#roads-offline-card`)
  con resumen de predios listos, estado por predio, botones Descargar/Actualizar/Borrar y
  Descargar caminos de todos los predios visibles; aviso de error por predio.
- **Integración con la ruta:** `ensureRoadRoute` usa OSRM si hay red; si falla o no hay
  conexión intenta `RUTAS_OFFLINE.routeOffline` y marca el resultado como
  `offline: true` (fuente «Caminos OSM sin conexión»). El mapa, Marqueo y el panel
  muestran «Ruta por caminos sin conexión (OpenStreetMap descargado)»; sin grafo
  descargado se conserva el aviso y la línea directa. El botón **Recalcular ruta** y el
  evento `online` reintentan la ruta.
- **Privacidad:** las coordenadas del bbox se envían a Overpass solo al descargar o
  actualizar los caminos; el ruteo offline ocurre por completo en el dispositivo.
- **Validación:** `rutas-offline-test.mjs` (nueva) valida descarga simulada, IndexedDB,
  ruta sin red por grafo local, ausencia de llamadas OSRM, mapa/panel/Marqueo y respaldo
  sin grafo; suite completa de 32 pruebas Playwright en verde. `app.js?v=3.34`,
  `styles.css?v=3.34`; caché `controlforestal-v82`; sin cambios de esquema.

### 5.23 Ajustes con pestañas, panel amigable y ruta por caminos (v3.33)

- **Ajustes (`AJUSTES_TABS`, `viewAjustes`):** pestañas General, Marqueo, Datos, Nube y App con barra fija; General presenta sesión, Mi cuenta, accesos rápidos y estado; Marqueo concentra categorías/coeficiente; Datos respaldos y mapas offline; Nube Supabase y equipo; App versión, instalación, cierre de sesión y créditos. Se conservan los selectores y acciones existentes.
- **Panel de usuarios (`localUsersSectionHTML`, `applyUserFilter`):** encabezado `panel-hero`, 4 indicadores por rol/activos, búsqueda `#user-search`, chips de filtro por rol e inactivos, búsqueda sin acentos, contador, estado vacío, tarjetas con punto de estado y acciones en cuadrícula; se mantienen formularios, hojas y reglas de seguridad de la v3.31.
- **Ruta por vías de comunicación (`fetchRoadRoute`, `ensureRoadRoute`, `routeDisplay`, `renderMapRoute`):** consulta OSRM (`router.project-osrm.org` y respaldo `routing.openstreetmap.de`) con perfil driving; dibuja la polilínea real, muestra distancia por carretera, duración y rumbo, ajusta el mapa y guarda hasta 24 rutas en `localStorage['rodal.rutas.v1']` (30 días). Sin conexión o con error usa línea directa con aviso y botón **Recalcular ruta**. Coordenadas de origen/destino se envían al servicio público solo al trazar la ruta.
- **Validación:** nuevas pruebas `ajustes-panel-test.mjs` y `ruta-caminos-test.mjs`; regresiones de roles, usuarios, login, mapas y suite completa de 31 pruebas Playwright en verde. Sin cambios de esquema; `app.js?v=3.33`, `styles.css?v=3.33`; caché `controlforestal-v81`.

### 5.22 Exportación del informe a Excel (v3.32)

- **Interfaz (`informe.html`):** botón **Exportar Excel** (`#excelbtn`) en la barra del informe, junto a Imprimir/Guardar PDF; carga `vendor/shpjs/jszip.min.js` e `informe-xlsx.js` antes del script del informe. Si no hay datos oculta el botón junto con Imprimir.
- **Generador (`forestal-pwa/informe-xlsx.js`):** `window.INFORME_XLSX.buildWorkbook(reportEl, meta)` y `exportReport`; recorre cada `.sheet` del informe y arma una hoja OOXML con títulos, subtítulos, tarjetas KPI, tablas, `kv`, listados, firmas, gráficas SVG y croquis; añade hoja **Índice**. Escritura manual de `workbook.xml`, `styles.xml`, `docProps`, worksheets y `[Content_Types].xml` dentro de JSZip; descarga local con `Blob`.
- **Cobertura:** informe por rodal, por marqueo parcial, por anualidad, consolidado por anualidades y respaldo de la autorización. Archivo `Informe_MRV_<predio>_<tipo>_<fecha>.xlsx`.
- **Validación:** `informe-excel-test.mjs` (nueva) revisa el paquete XLSX con JSZip (hojas, contenidos, estilos, combinaciones, números), descarga real `.xlsx` y el consolidado por anualidades; el archivo se abrió y convirtió en LibreOffice Calc. Suite completa de 29 pruebas Playwright en verde. `informe-xlsx.js` se precachea en `controlforestal-v80`.

### 5.21 Control de usuarios, privilegios y predios (v3.31)

- **Registro local (`forestal-pwa/usuarios.js`):** `window.FOREST_USERS` con
  `localStorage['rodal.usuarios.v1']` y bitácora `rodal.usuarios.auditoria.v1`; hash
  PBKDF2-HMAC-SHA256 con sal aleatoria (120,000 iteraciones con WebCrypto; respaldo JS de
  20,000 en contextos sin WebCrypto), política de 8+ caracteres con letras y números,
  usuario único, bloqueo de 5 minutos tras 5 fallos y sesión en `sessionStorage`.
  Funciones: `ensure`, `list`, `find`, `findByUsername`, `create`, `update`, `remove`,
  `setPassword`, `authenticate`, `changeOwnPassword`, `assignCreatedPredio`, `auditList`.
- **Panel (`viewUsuarios`, `localUsersSectionHTML`, `openEditLocalUserSheet`):** solo
  admin; resumen por rol, alta con rol y predios, edición, activar/desactivar, eliminar
  (sin la propia cuenta ni el último admin activo), restablecer contraseña, cambio de
  contraseña propio (Ajustes → Mi cuenta) y bitácora. La cuenta base avisa mientras
  conserve la contraseña inicial. `effectiveRole()` aplica el rol más restrictivo entre
  local y Supabase.
- **Predios por usuario (`allowedPredioSet`, `visiblePredios`, `getPredio`):** los no
  administradores solo ven sus predios en inicio, listados, mapa, marqueo, biodiversidad,
  sanidad, autorizaciones, mapas offline y exportaciones; las rutas directas se redirigen.
- **Supabase (`supabase/schema.sql`):** columna `rodal_miembros.predios_todos`; tabla
  `rodal_miembro_predios`; helpers `rodal_predios_permitidos`, `rodal_puede_predio`,
  `rodal_puede_autorizacion`, `rodal_filtrar_estado`; RLS por snapshot (solo admin
  directo) y por predio en tablas normalizadas; `rodal_estado` filtrado; `rodal_sync`
  conserva predios/autorizaciones ajenas para técnico restringido y campo;
  `rodal_miembros_listar/agregar/actualizar` manejan `predios`/`prediosTodos`
  (`p_predios`, `p_todos`).
- **Edge Function `admin-usuario`:** valida JWT del llamador, exige administrador activo
  del espacio, valida correo/contraseña/rol, crea la cuenta con service role (nunca en el
  cliente), asigna membresía y predios, y revierte si falla la membresía o asignación.
- **Validación:** `usuarios-admin-test.mjs` (nueva) y `schema-usuarios-test.mjs` (PGlite)
  en verde; regresiones `roles-panel-test.mjs`, `login-test.mjs`, `cloud-sync-test.mjs`,
  `descarga-githubpages-test.mjs` y suite completa de 28 pruebas Playwright.

### 5.20 Esquemas de tratamientos, selección y captura optimizada (v3.30)

- **Esquemas (`forestal-pwa/manejo-arte.js`):** `window.MANEJO_ARTE` con 15 SVG offline:
  uno por cada tratamiento (`seleccion`, `regeneracion_arboles_padres`, `liberacion_preaclareo`,
  `aclareo_1`…`aclareo_4`, `saneamiento`, `matarrasa`, `no_corta`, `otro`) y cuatro piezas
  extra de selección (`seleccion_semaforo`, `seleccion_ejemplo`, `seleccion_estructura`,
  `seleccion_grupos`). Se precachea en `controlforestal-v78` y se carga antes de `app.js`.
- **Guía (`guiaManejoHTML`, `guiaSeleccionHTML`):** las tarjetas de tratamiento insertan su
  esquema en `.manejo-fig`; se excluye `seleccion` de la lista genérica y se crea el apartado
  `#manejo-seleccion` con >80 % de los predios, 5 esquemas, tabla de decisión de 8 árboles,
  criterios de SiPlaFor, selección en grupos y errores frecuentes.
- **Popup del mapa (`popupHTML`):** fila **Tratamiento silvícola** (`data-pop-tratamiento`)
  en rodales programados y no programados.
- **Captura optimizada (`viewRodal`, `tabMarqueo`):** orden modo → panel → `treeBody` o
  `resumenBody` → volumen/UMAFOR → geometría → sanidad → manejo. En la vista del rodal la
  tarjeta de manejo se muestra en las demás pestañas y al final de Marqueo; las categorías
  diamétricas quedan visibles en la primera pantalla móvil (en la prueba: `diamTop` 684 px,
  `volTop` 1167 px, `cardTop` 1669 px a 390 × 844).
- **Validación:** `manejo-forestal-test.mjs` comprueba 15 esquemas con `aria-label` y ancho
  completo, apartado de selección con 8 filas y 5 figuras, popup con tratamiento y orden de
  captura; suite completa de 27 pruebas y esquema PGlite en verde. Sin cambios de esquema.

---

## 6. Modelo de datos

### 6.1 Rodal

```json
{
  "id": "…",
  "numero": "101",
  "nombre": "Rodal 101",
  "anualidad": 2026,
  "superficieHa": 17.98,
  "intensidad": 30,
  "clasSup": "APROVECHAMIENTO",
  "tratamiento": "selección",
  "subclas": "a",
  "nsup": 12.84,
  "autorizado": { "pino": 5000, "oconif": 300, "hojosa": 100 },
  "existencias": { "pino": 12000, "oconif": 800, "hojosa": 400 },
  "existTotal": 13200,
  "validacion": {
    "estado": "dentro",
    "pct": 1,
    "n": 6,
    "dentro": 6,
    "authId": "auth-…",
    "fecha": "2026-12-10T…"
  },
  "geometria": { "type": "Polygon", "coordinates": [[[…]]] },
  "marqueos": [],
  "activoMarqueo": null,
  "marcas": [],
  "fauna": [
    { "id": "…", "grupo": "ave", "tipo": "avistamiento", "especie": "…", "foto": "data:image/jpeg;base64,…" }
  ],
  "sanidad": [
    { "id": "…", "fecha": "…", "agente": "descortezador", "categoria": "plaga", "metodologia": "dirigido", "arbolesEvaluados": 50, "arbolesAfectados": 12, "incidenciaPct": 24 }
  ]
}
```

### 6.2 Campos nuevos y su significado

| Campo | Tipo | Significado |
| --- | --- | --- |
| `numero` | texto | Número o clave del rodal tomado del archivo |
| `nombre` | texto | Nombre descriptivo opcional del archivo |
| `autorizado` | objeto | Volumen autorizado por grupo de especie (m³) |
| `existencias` | objeto | Existencias reales del inventario por grupo (m³) |
| `existTotal` | número | Suma de existencias reales (m³) |
| `clasSup` | texto | Clasificación de sitio del shapefile (`CLAS_SUP`) |
| `tratamiento` | texto | Tratamiento silvícola (`TRAT_SILV`) |
| `subclas` | texto | Subclase (`SUBCLAS`) |
| `nsup` | número | Dato de apoyo del shapefile (`NSUP`, p. ej. número de árboles) |
| `validacion` | objeto | Resultado de la comparación con la poligonal |
| `marqueo.modo` | texto | Modo de captura del marqueo: `arbol` (árbol por árbol, por omisión) o `resumen` (libreta de campo) |
| `marqueo.resumen` | objeto | `{ filas: [{ id, grupo, diametro, altura, arboles }], nota, actualizado }` para el resumen de libreta |
| `fauna[].grupo` | texto | `ave`, `mamifero` o `reptil` |
| `fauna[].tipo` | texto | `avistamiento` o `indicio` |
| `fauna[].subtipo` | texto | Tipo de indicio: `huella`, `rasgo`, `restos`, `piel`, `heces` u `otro` (vacío en avistamientos) |
| `fauna[].especie` | texto | Especie o descripción del registro |
| `fauna[].cantidad` | entero | Número de individuos o hallazgos (≥ 1; por omisión 1) |
| `fauna[].sexo` | texto | `macho`, `hembra`, `mixto` o vacío |
| `fauna[].edad` | texto | `cria`, `juvenil`, `adulto`, `mixto` o vacío |
| `fauna[].fecha` | texto ISO | Fecha y hora local del registro (si no hay hora, 12:00 local) |
| `fauna[].hora` | texto | Hora local `HH:MM` o vacío |
| `fauna[].lat` / `fauna[].lng` | número o nulo | Coordenada opcional del avistamiento o hallazgo (se capturan juntas) |
| `fauna[].acc` | número o nulo | Precisión GPS en metros (`≥ 0`) |
| `fauna[].nota` | texto | Observación libre |
| `predio.umafor` | texto | Clave de 4 dígitos de la UMAFOR detectada del límite o capturada |
| `predio.umaforNombre` / `predio.umaforEntidad` | texto | Nombre y entidad de la UMAFOR (capa `UMAFORES_2013`) |
| `predio.volModo` | texto | Modo de cálculo del volumen marcado: `formula`, `sibifor` o vacío (automático) |
| `marca.especie` | texto | Especie del oficio para la marca (usada por el modelo SiBiFor de la UMAFOR) |
| `rodal.metodoManejo` | texto | Método de manejo forestal del rodal: `mmobi`, `mds`, `sicodesi`, `sicosup`, `sisise`, `siscma`, `mixto` u `otro` |
| `rodal.tratamientoSilvicola` | texto | Tratamiento silvícola del ciclo: `seleccion`, `regeneracion_arboles_padres`, `liberacion_preaclareo`, `aclareo_1`…`aclareo_4`, `saneamiento`, `matarrasa`, `no_corta` u `otro` |

### 6.3 Persistencia y sincronización

- **Local:** `db.predios[].rodales[]` dentro de `rodal.marqueo.v1` (formato interno v5).
- **Respaldo ampliado:** si `localStorage` supera su cuota (~5 MB por origen), el estado
  completo se guarda en **IndexedDB** (`rodal-almacen` / `estado` / `actual`), se marca
  `rodal.idbmeta.v1` y se hidrata antes del primer render. En **Ajustes** se muestra
  `Local del dispositivo`, `Respaldo ampliado (IndexedDB)` o `Solo memoria` según el modo.
- **Supabase:** tabla `rodal_rodales`, con columnas `nombre`, `existencias`,
  `exist_total`, `validacion`, `clas_sup`, `tratamiento` y `subclas` además de las
  existentes.
- **Sincronización rápida:** la RPC ligera `rodal_estado_meta` devuelve revisión, rol y
  autor sin bajar el estado; si la nube no cambió, la app evita la descarga completa y, si
  hay cambios locales, publica directo con `rodal_sync`. Si la función no existe en la base,
  degrada al flujo completo (bajar, mezclar y subir). Las peticiones usan tiempo de espera
  con cancelación, reintentos con retroceso ante fallos transitorios y reenvío de cambios
  pendientes hechos durante una sincronización en curso.
- **Manejo forestal:** `db.predios[].rodales[].metodoManejo` y `tratamientoSilvicola` (dentro del snapshot); en Supabase las columnas aditivas `rodal_rodales.metodo_manejo` y `tratamiento_silvicola`, sincronizadas por `rodal_sync`. El manifiesto incluye ambos campos y también los de UMAFOR/modo del predio.
- **SiBiFor:** `db.config.sibifor.parametros[]` guarda los parámetros capturados
  (`id`, `tipo`, `estado`, `umafor`, `umaforNombre`, `sp`, `especie`, `grupo`, `volTipo`,
  `params`, `stats`, `tref`, `fuente`, `notas`, `esEjemplo`, `origen`, `creado`,
  `actualizado`), con `db.config.sibifor.semilla1005 = true` tras sembrar los 16 modelos de
  la UMAFOR 1005. Viaja dentro de `config` (hash del snapshot) y del respaldo JSON. En
  Supabase, `rodal_predios` agrega `umafor`, `umafor_nombre` y `vol_modo`, y
  `rodal_marcas` agrega `especie` (v3.28, aditivo y sincronizado por `rodal_sync`).
- **Biodiversidad:** `db.predios[].rodales[].fauna[]` guarda los registros ampliados
  (`id`, `grupo`, `tipo`, `subtipo`, `especie`, `cantidad`, `sexo`, `edad`, `nota`,
  `fecha`, `hora`, `lat`, `lng`, `acc`, `foto`). Viaja dentro del snapshot JSONB, el manifiesto
  (`fauna`) y la mezcla de tres vías; en Supabase la tabla `rodal_fauna` añade
  `subtipo`, `cantidad`, `sexo`, `edad`, `hora`, `lat`, `lng`, `precision_m` y `foto`, y el RPC
  `rodal_sync` las inserta y actualiza. `supabase/schema.sql` incluye `alter table ...
  add column if not exists` para bases existentes.
- **Sanidad forestal:** `db.predios[].rodales[].sanidad[]` guarda fichas CONAFOR
  (`id`, `fecha`, `hora`, `tecnico`, `categoria`, `agente`, `nombreAgente`,
  `especieAfectada`, `estrato`, `metodologia`, `sitios`, `sitioTipo`, `sitioRadioM`,
  `arbolesEvaluados`, `arbolesAfectados`, `incidenciaPct`, `superficieAfectadaHa`,
  `severidad`, `defoliacionPct`, `distribucion`, `sintomas`, `evidencia`, `especimen`,
  `accion`, `recomendaciones`, `observaciones`, `lat`, `lng`, `acc`, `altitud`, `foto`).
  Viaja en el snapshot, el manifiesto (`sanidad`) y la mezcla; en Supabase la tabla
  `rodal_sanidad` y el RPC `rodal_sync` la persisten.
- **Respaldo:** el JSON exportado conserva todos los campos anteriores y los nuevos de
  biodiversidad.

### 6.4 Roles, equipo y sincronización colaborativa

La nube dejó de ser “una copia que se reemplaza” y pasó a ser un **espacio de trabajo
compartido** con control de concurrencia.

**Modelo de permisos**

| Rol | Alcance |
| --- | --- |
| Propietario del espacio | Administrador absoluto; no se puede quitar ni degradar |
| Admin (`admin`) | Control total: predios, autorizaciones, configuración, importación/respaldo, usuarios y equipo, y todo lo de campo |
| Responsable Técnico (`tecnico`) | Datos técnicos: predios, autorizaciones, rodales, importación de geometrías, configuración y todo lo de campo; no administra usuarios ni reemplaza la nube |
| Auxiliar de campo (`campo`) | Rodales existentes, marqueos, marcas, **biodiversidad (captura, edición y eliminación de fauna e indicios, incluida fotografía de evidencia)**, **sanidad forestal (fichas CONAFOR)**, geometría de rodales, mapas, reportes y consulta/cálculo de SiBiFor |

- La pertenencia vive en `rodal_miembros (owner_id, workspace, user_id, email, rol, activo)`.
- `rodal_rol(owner, workspace)` resuelve el rol: propietario → `admin`; miembro activo → su
  rol (`admin`, `tecnico` o `campo`); cualquier otro → `NULL`.
- El **servidor** aplica el rol: en una publicación de `campo` conserva los metadatos de
  predios, las autorizaciones y la configuración que ya están en la nube y acepta solo los
  rodales y sus hijos; `admin` y `tecnico` publican el estado completo. Las RPC de
  administración de miembros exigen `admin`. La interfaz oculta además esas acciones,
  pero la seguridad no depende de la interfaz.
- Las tablas tienen RLS de **solo lectura** para miembros activos y el DML directo está
  revocado; toda escritura pasa por RPC `security definer`.

**Control de concurrencia**

- `rodal_snapshots.revision` es un contador monótono por espacio; `updated_by` y
  `updated_by_email` identifican al autor de la última publicación.
- `rodal_sync(payload, workspace, device, owner, base_revision)` toma un bloqueo por
  espacio (`pg_advisory_xact_lock`) y compara `base_revision` con la revisión actual.
  Si no coincide, lanza `CONFLICTO_REVISION|<actual>` **antes de escribir**.
- El cliente guarda el **manifiesto** (huella por entidad) del último estado conocido de la
  nube y hace **mezcla de tres vías**: base, local y nube.
  - Cambios en entidades distintas (por ejemplo, dos rodales del mismo predio) se combinan
    sin intervención.
  - Si la misma entidad cambió de forma distinta en ambos lados, se abre la hoja
    **“Cambios en conflicto”** para elegir *Mío* o *Nube*.
  - La preferencia `activoMarqueo` (qué marqueo está abierto en el dispositivo) se excluye
    del manifiesto: es local, no un conflicto.
- Tras un `CONFLICTO_REVISION` la app vuelve a bajar, mezcla y reintenta (máximo 6 vueltas).
  Nunca sobrescribe "a ciegas".
- **Ruta rápida y tolerancia a fallos:** con base local válida se consulta primero
  `rodal_estado_meta` (revisión, rol y autor). Si la revisión coincide y no hay cambios
  locales, no se descarga el estado; si hay cambios locales, se publican directo con
  `rodal_sync`. Si la nube avanzó, se baja y se mezcla. Si la RPC no existe (esquema
  anterior), la app sigue con el flujo completo. Cada petición tiene tiempo de espera con
  cancelación; `runCloudSync` reintenta con retroceso ante fallos transitorios y marca
  `cloudPending` para reenviar cambios hechos mientras `cloudBusy` estaba activo.

**Primera sincronización**

- Si el dispositivo tiene datos propios y la nube también, la app muestra un resumen y
  ofrece **combinar**, **usar la nube** o, solo para administradores, **subir y reemplazar**.
- Si el dispositivo solo tiene datos de ejemplo o está vacío, adopta la nube sin preguntar.

---

## 7. Reglas de importación de campos

El parser normaliza los nombres de columna a minúsculas y aplica expresiones regulares.
Las reglas principales son:

| Dato | Patrones aceptados (ejemplos) |
| --- | --- |
| Número | `NUMERO`, `NUM_RODAL`, `No. Rodal`, `RODAL`, `CLAVE`, `ID` |
| Nombre | `NOMBRE`, `NAME`, `DESCRIPCION` |
| Superficie | `SUPERFICIE`, `SUP_HA`, `AREA_HA`, `HECTAREAS` |
| Anualidad del archivo | `ANUALIDAD`, `ANIO`, `ANO`, `EJERCICIO` |
| Clasificación / tratamiento | `CLAS_SUP`, `TRAT_SILV`, `SUBCLAS`, `NSUP` |
| Intensidad | `INTENSIDAD`, `INT_PCT` |
| Autorizado pino | `VOL_AUT_PINO`, `AUT_PINO`, `PINO_AUT`, `VOLUMEN_AUTORIZADO_PINO`, `PINO`, `VOL_PINO` |
| Autorizado otras | `VOL_AUT_OCONIF`, `AUT_OCON`, `OTRAS`, `CONIFERAS` (en SHP real: remanente de `VOL_TOTAL`) |
| Autorizado hojosas | `VOL_AUT_HOJOSA`, `AUT_HOJ`, `HOJOSAS`, `LATIFOLIADAS`, `VOL_ENC` |
| Existencias pino | `EXIST_PINO`, `VOL_REAL_PINO`, `PINO_EXIST`, `EXISTENCIAS_PINO` |
| Existencias otras | `EXIST_OCONIF`, `EXIST_OCON`, `VOL_REAL_OCONIF` |
| Existencias hojosas | `EXIST_HOJOSA`, `EXIST_HOJ`, `VOL_REAL_HOJOSA` |
| Total autorizado | `VOL_AUT`, `AUTORIZADO`, `VOLUMEN_AUTORIZADO`, `VOLUMEN`, `VOL_TOTAL` |
| Total existencias | `EXISTENCIAS`, `EXISTENCIA`, `VOL_REAL`, `VOLUMEN_REAL` |

Reglas de decisión:

1. Si hay valores por grupo, se usan directamente.
2. Si sólo hay total autorizado, se asigna a **Pino** y se puede redistribuir en la vista previa.
3. Si sólo hay total de existencias, se asigna a **Pino** y se puede redistribuir.
4. Si no hay superficie, se calcula del polígono.
5. Si la superficie declarada es más de 8 veces la del polígono, se usa la del polígono.
6. Los campos de shapefile truncados a 10 caracteres se reconocen con alias cortos.
7. Si vienen `VOL_PINO`, `VOL_ENC` o `VOL_TOTAL` (shapefile real), se mapean a
   Pino/Hojosas y el remanente del total a Otras coníferas; `VOL_TOTAL` se completa con la
   suma si es menor y nunca se generan remanentes negativos.
8. Con `ANUALIDAD` válida cada fila se incluye en su clave y se excluyen por defecto las
   filas sin volumen o con año 0; si se incluyen manualmente conservan `anualidad = 0` y
   quedan como **No programado para aprovechamiento** (solo visualización). La importación
   admite varias claves en una sola pasada.
9. La geometría se redondea a 6 decimales y la vista previa pagina de 40 en 40 filas.

---

## 8. Existencias reales vs. volumen autorizado

| Concepto | Definición | Uso |
| --- | --- | --- |
| **Existencias reales** | Volumen del inventario en pie por especie | Referencia dasométrica y de planeación |
| **Volumen autorizado** | Cupo de corta de la anualidad por especie | Límite del marqueo |
| **Volumen marcado** | Suma del volumen de los árboles marcados | Avance real del marqueo |

Indicadores que se muestran:

- avance = volumen marcado / volumen autorizado;
- proporción marcada de las existencias = volumen marcado / existencias reales;
- existencias por grupo y por rodal;
- diferencias entre autorizado y existencias.

El avance se calcula **por predio**: cada fila del listado principal muestra el volumen
marcado, el porcentaje y el volumen autorizado del predio. La portada muestra solo el
listado de predios; el alta se hace con el botón **+**, eligiendo **Desde oficio SEMARNAT**
(QR, PDF o texto) o **Captura manual**.

### 8.1 Clave de anualidad y control por periodo

Cada fila de volumen de la autorización tiene su **PERIODO** (`inicio`–`fin`) y una
**clave de anualidad**: el año de inicio del periodo (por ejemplo,
`01/07/2026–30/06/2027` → clave `2026`, también cuando el periodo cruza años). La clave se
guarda en la fila (`autorizacion.anualidades[].clave`), se puede editar manualmente y se
autocompleta desde el inicio mientras no se haya capturado otra. Los rodales heredan la
clave en su campo `anualidad`, y el selector de clave del rodal y la importación usan las
claves existentes en el oficio.

El **control de la clave** suma los volúmenes de todos los rodales de ese año y los compara
contra el volumen autorizado del periodo, **total y por grupo de especie** (Pino, Otras
coníferas, Hojosas):

| Concepto | Regla |
| --- | --- |
| Volumen asignado en rodales | Suma de `rodal.autorizado` por grupo y total; no debe exceder el autorizado del periodo |
| Volumen marcado | Suma del volumen de las marcas; si supera el autorizado solo avisa, no bloquea la captura |
| Faltante por asignar | Se muestra cuánto falta para completar el autorizado; no bloquea si queda por debajo |
| Exceso al guardar rodal | Se **bloquea** con detalle del grupo, lo asignado, lo disponible y el exceso; el formulario queda abierto para corregir |
| Exceso al importar | Se genera una **observación** y se **toma el límite autorizado**: el volumen de los rodales seleccionados se escala proporcionalmente al cupo disponible del grupo y del total; el ajuste se guarda en `rodal.observaciones` y en la autorización, y la importación continúa |
| Grupo sin cupo autorizado | Aviso **Sin cupo** sin bloquear; no se aplica tope en ese grupo |

El control se muestra en la ficha del predio, en la vista de la autorización (tabla por
clave), en la vista previa de importación -con un bloque por cada clave detectada en el
archivo- y en el informe consolidado de la anualidad. Al importar con varias claves, la validación de exceso se hace para todas las claves
seleccionadas y, si alguna excede, se ajustan los volúmenes al límite autorizado, se
registra la observación y se importan todos los rodales seleccionados. La observación se
muestra en la vista del rodal y en las notas de la autorización.

El informe MRV incluye una columna de **existencias reales** en la tabla por grupo y en el
resumen por rodal de la anualidad.

### 8.2 Reporte y tabla resumen por anualidad

Una vez importados los rodales, la ficha del predio muestra la sección **Resumen por
anualidad** (también accesible con el botón de resumen del mapa del predio y con **Ver
resumen** en el aviso que aparece al terminar la importación). La tabla compara el oficio
de autorización contra los rodales importados en cada clave:

| Columna | Contenido |
| --- | --- |
| Anualidad | Clave del oficio, de los rodales o **Sin anualidad** para rodales no programados |
| Periodo | Inicio y fin del periodo del oficio para esa clave |
| Oficio (m³) y Oficio (ha) | Volumen y superficie autorizados del oficio; guion si la clave no está en el oficio |
| Rodales y Sup. rodales (ha) | Número y suma de superficies de los rodales importados en la clave |
| Asignado (m³) | Suma del volumen autorizado de los rodales de la clave |
| Diferencia | Faltante (negativo) o exceso (positivo) del asignado contra el oficio |
| Marcado (m³) | Volumen realmente marcado en los rodales de la clave |
| Estado | **Completo**, **Faltan X m³**, **Asignado excedido**, **Marcado excedido**, **Sin rodales**, **Sin clave en oficio**, **Sin oficio** o **Sin anualidad** |

Al **tocar una anualidad** la fila se expande y muestra el resumen de cada rodal de esa
clave: número, superficie, autorizado, existencias reales, volumen marcado, árboles, % de
cupo, estado (**Con marcas**, **Sin marcas**, **Cupo excedido** o **No programado**) y botón
**Abrir** para ir a la ficha del rodal. La expansión incluye también los avances por grupo
de especie contra el oficio (oficio, asignado, marcado y faltante o completo por grupo) y
las notas de faltante o exceso; la fila responde a clic, toque y teclado (`Enter` /
espacio). En el mapa se abre la misma tabla en una hoja desplegable desde el botón de
resumen de la barra superior, y el aviso posterior a la importación ofrece **Ver resumen**.
El botón **Reporte comparativo por anualidad** abre
`informe.html?predio=…&anualidades=1`, que agrega portada, tabla resumen del oficio vs.
rodales importados, una sección por anualidad con comparativo por grupo y resumen de cada
rodal, y el respaldo de la autorización SEMARNAT.

---

## 9. Informes y trazabilidad MRV

El informe vivo (`informe.html`) se genera desde los datos locales y contiene:

1. Portada e identificación del aprovechamiento.
2. Datos generales y control documental.
3. Volumen autorizado, existencias reales y marcado por grupo.
4. Matriz diamétrica × altura.
5. Gráficas.
6. MRV: indicadores, cadena de custodia, lista de verificación y firmas.
7. Croquis con polígono, marcas GPS, centroide, norte y escala.
8. Respaldo de la autorización SEMARNAT, con anualidades y volúmenes.
9. Anexos técnicos.

Trazabilidad:

- folio del informe;
- fecha y hora de generación;
- huella del conjunto de datos;
- cobertura GPS de las marcas;
- validación del rodal contra la poligonal;
- texto completo del oficio como respaldo.

---

## 10. Mapas sin conexión

El mapa dibuja el **límite del predio** como capa propia (trazo continuo azul, leyenda
"Límite del predio"; su popup es solo informativo, sin botón de edición, para evitar
ediciones accidentales al revisar rodales o el mapa) además de la poligonal del oficio y
los rodales. Cuando ya hay rodales cargados en el mapa, el límite del predio queda como
referencia visual (no captura clics ni muestra su popup): al tocar se abre el **popup del
rodal** con su información (superficie, intensidad, árboles, grupos y avance) y el botón
**Abrir marqueo**. Ese botón solo se habilita cuando el GPS está activo y la ubicación cae
**dentro del polígono del rodal**; la tarjeta GPS indica *Dentro del rodal N* o *Fuera de
rodal* y el popup se actualiza en vivo al entrar o salir, además de bloquear la apertura
forzada. Los rodales **no programados para aprovechamiento** solo muestran información y
**Ver rodal**, sin opción de marqueo. El listado y el mapa comparten filtros de anualidad, estado y búsqueda: en el
mapa los filtros se abren desde un botón compacto **Filtros** con contador de rodales
visibles, que despliega un panel flotante con búsqueda, anualidad y estado; al pulsar
**Listo**, tocar el mapa o usar `Escape` el panel se compacta y deja libre la vista del mapa
de trabajo. Cada rodal del listado ofrece **Ver en mapa**, que ajusta los filtros, encuadra,
resalta el polígono y abre su ficha emergente. Al activar el **GPS**, la tarjeta de ubicación muestra las coordenadas del
lugar en **geográficas** (latitud/longitud con hemisferio) y **UTM** (zona, banda,
hemisferio, este y norte), además de la precisión y el rodal.

La descarga de teselas usa la poligonal autorizada cuando existe, recortando las teselas al
contorno (no sólo al rectángulo envolvente). Niveles disponibles: rápido, detalle y máximo.
La descarga se reanuda y respeta el espacio libre del dispositivo.

Buenas prácticas:

- descargar con Wi-Fi antes de salir a campo;
- verificar que el polígono y los rodales se vean en el mapa;
- mantener la app instalada y abrirla una vez con conexión;
- llevar respaldo JSON y, si es posible, una segunda batería.

---

## 11. Seguridad, privacidad y respaldo

- Antes de entrar, la app exige usuario o correo y contraseña. Con Supabase configurado
  (escenario recomendado) la validación se hace en **Supabase Auth** y el acceso, rol y
  predios se resuelven en el servidor con `rodal_acceso_actual()`; así una persona entra
  desde cualquier equipo y una cuenta desactivada o retirada queda bloqueada en línea.
  Después del primer acceso, el dispositivo guarda un espejo local cifrado (PBKDF2) para
  poder ingresar sin conexión. Sin Supabase o antes de tener perfiles, el acceso local de
  arranque es `admin` / `marqueo1`. La sesión se cierra desde **Ajustes → Mi cuenta** o
  **Ajustes → App → Cerrar sesión**; en equipos compartidos conviene cerrarla al terminar.
  El RLS y las RPC de Supabase siguen filtrando qué ve y qué puede escribir cada rol.
- Los datos permanecen en el dispositivo salvo que se configure Supabase.
- Si `localStorage` agota su cuota, el estado se respalda en IndexedDB y se hidrata antes de
  abrir la app; el modo de almacenamiento activo se muestra en **Ajustes → Aplicación**.
- El QR y el PDF se procesan localmente; no se envían a terceros.
- El respaldo JSON permite reconstruir el estado completo.
- En Supabase, RLS de **solo lectura** para miembros activos del espacio; el DML directo
  está revocado y toda escritura pasa por RPC que validan rol y revisión.
- Los roles se administran por espacio (`rodal_miembros`); el propietario siempre es
  administrador y no puede eliminarse.
- La clave `anon` es pública; la `service_role` nunca se usa en la app.
- Se recomienda respaldar después de cada jornada y antes de actualizar la app.

---

## 12. Despliegue

| Medio | Procedimiento |
| --- | --- |
| Local | `python -m http.server 8123` en `forestal-pwa/` |
| GitHub Pages | Workflow `.github/workflows/pages.yml` sobre `forestal-pwa/` |
| Supabase | Ejecutar `supabase/schema.sql` y configurar URL/clave en Ajustes |
| Edge Function | Desplegar `descargar-resolutivo` desde `supabase/functions/descargar-resolutivo/index.ts` (Dashboard → Edge Functions → Via Editor, Verify JWT activado); la app la usa en GitHub Pages y como respaldo en Vercel |

Para el oficio de ejemplo:

- `supabase/carga_autorizacion_quebrada_cebollas.sql`;
- guía detallada en `DESPLIEGUE-GITHUB-SUPABASE.md`.

---

## 13. Verificación realizada

| Prueba | Resultado |
| --- | --- |
| Conversión UTM 13N → WGS84 del oficio | Vértice 1 en `-105.78757114, 24.97075363` |
| Superficie de la poligonal | 14,046.79 ha calculadas vs. 14,045.82 ha del oficio |
| Importación KML con campos por especie | Número 101, autorizado y existencias correctos |
| Importación SHP con DBF truncado | `EXIST_OCON`, `AUT_HOJ` reconocidos |
| Rodal dentro de la poligonal | Estado `dentro`, 100 % de puntos |
| Rodal fuera de la poligonal | Estado `fuera`, desactivado por defecto |
| Confirmación de importación fuera | Aviso explícito y opción “Importar de todos modos” |
| Importación forzada de rodal fuera | Se guarda con `validacion.estado = "fuera"` y aviso en el resultado |
| Validación desde la ficha del predio | 1 dentro y 1 fuera sobre la poligonal de prueba |
| Edición de existencias en la ficha | Persistencia en `localStorage` |
| Informe por rodal | Columnas de existencias y volumen autorizado |
| Informe de anualidad | Rodales 101 y 102, total 22,800 m³ de existencias |
| Apertura sin conexión | App e informe MRV cargan desde la caché con los datos intactos |
| Mapas offline recortados al polígono | 710 teselas vs. 1,284 del rectángulo |
| Esquema SQL en PostgreSQL (PGlite) | Se ejecuta completo, es idempotente y las RPC responden |
| Sincronización concurrente | Dos rodales distintos se combinan; revisión vieja produce `CONFLICTO_REVISION` |
| Permisos de rol | Campo no puede cambiar predios, equipo ni configuración; el servidor lo rechaza |
| Conflictos del mismo dato | Se detectan y se resuelven con la elección del usuario |
| RLS | Un usuario de campo no ve espacios ajenos |
| Edge Function `descargar-resolutivo` | Lista blanca de dominios oficiales, bloqueo de IPs/redirecciones ajenas, límite de 20 MB, rechazo de no-PDF y JWT obligatorio |
| Descarga directa del PDF desde el QR | En Vercel usa `/api/descargar-resolutivo`; sin esa función (GitHub Pages) usa la Edge Function `descargar-resolutivo` o `index`; PDF oficial descargado, pdf.js extrae el texto y se abre la ficha unificada de predio prellenada |
| Ficha unificada de predio | Alta manual sin oficio no crea autorización; con oficio crea/actualiza y vincula la autorización conservando texto, URL, resolutivo y origen |
| Límite del predio | KML, SHP y vértices se guardan en `predio.geometria`; se muestra la fuente, se puede quitar y se dibuja en el mapa con su leyenda; su popup es solo informativo (sin edición) y con rodales cargados no captura clics |
| Popup de rodal y GPS | Con rodales cargados, al tocar el mapa se abre el popup del rodal (no el del límite); **Abrir marqueo** se habilita solo con el GPS activo dentro del polígono del rodal, se actualiza en vivo al entrar/salir y el manejador bloquea intentos forzados |
| QR / PDF hacia la ficha unificada | El texto extraído prellena nombre, municipio, oficio, anualidades y límite del oficio sin usar una ficha separada |
| Plantilla shapefile | `plantilla_rodales_shp.zip` descargable, legible, con `LEEME.txt` interno actualizado y 3 rodales: `NUMERO`, `NOMBRE`, `ANUALIDAD`, `SUP_HA`, volúmenes autorizados y reales por grupo e `INTENSIDAD` mapeados |
| GPS con coordenadas | Muestra latitud/longitud con hemisferio y UTM (zona, banda, este, norte) coherentes con el fix |
| Clave de anualidad | Derivada del año de inicio del periodo (cruce 2026–2027 → 2026); editable manualmente y con autocompletado desde el inicio |
| Control de volumen por clave | Suma asignado y marcado contra el autorizado del periodo, total y por grupo; muestra faltante, bloquea el exceso al guardar un rodal y al importar ajusta al límite autorizado con observación (el marcado excedido solo avisa) |
| Importación por clave | Permite elegir la clave destino, avisa el cupo, el faltante y el exceso; si excede genera observación y toma el límite autorizado para continuar |
| Informe consolidado por clave | Incluye la tabla de control de la clave (autorizado, asignado, marcado y faltante) |
| Reporte y tabla resumen por anualidad | Tabla comparativa oficio vs. rodales importados por clave (2026: oficio 1 200 m³, asignado 900, marcado 40, faltan 300; grupos Pino 300 y Hojoso completo; 2027 completo; 2028 sin rodales; Sin anualidad para no programados); clic en la anualidad despliega el resumen por rodal (R1: 10 ha, 700 aut, 40 marcado, 1 árbol, 5.7 %, Con marcas; R2: 5 ha, 200 aut, Sin marcas; total 900 aut, 40 marcado, 4.4 %), hoja del mapa y aviso **Ver resumen** tras importar; reporte `informe.html?predio=…&anualidades=1` con resumen, secciones por anualidad, rodales no programados y respaldo de la autorización |
| Shapefile real `pmf_rodal_utm` | Detecta 2 558 polígonos; selecciona 450 con volumen en 10 anualidades (2017–2026); mapea Pino 93 323.11 m³, Hojosas 6 654.44 m³ y total 99 977.55 m³; excluye 2 108 sin volumen/`ANUALIDAD = 0`; vista previa paginada de 40 filas; geometría a 6 decimales; importación completa en ~2–3 s |
| Clasificación y metadatos del SHP | Conserva `CLAS_SUP`, `TRAT_SILV`, `SUBCLAS` y `NSUP` en `clasSup`, `tratamiento`, `subclas` y `nsup`; guarda y recarga sin pérdida |
| SHP real sobre predio con autorización | Con cupo 2026 de Pino 5 000 m³ y un rodal previo de 1 000 m³, detecta exceso del grupo (~9 931 m³ importados), ajusta proporcionalmente al cupo disponible, importa los 450 rodales en 10 claves (451 con el previo), deja el control 2026 en Pino 5 000 m³ sin exceso, guarda observación en 39 rodales de 2026 y en la autorización, conserva 2017 = 10 323.28 m³ y persiste tras recargar |
| Ajuste al límite en KML | Importación con 600 m³ contra 500 m³ autorizados en 2027 muestra observación, guarda el rodal con 500 m³, registra la observación en el rodal y la autorización, y el informe refleja el cupo completo |
| Listado de rodales ↔ mapa | Filtros compartidos de anualidad, estado y búsqueda; **Ver en mapa** abre, encuadra y resalta el rodal; filtros `Con/Sin marcas` y anualidad se aplican a las capas |
| Filtros del mapa compactos | El botón **Filtros** inicia cerrado sobre el mapa (38 px de alto) con contador (`450 rodales` o `0 de 450 rodales`); el panel desplegable muestra búsqueda, anualidad, estado y detalle; **Limpiar** restablece filtros y **Listo** (o tocar el mapa / `Escape`) vuelve a compactarlo |
| Respaldo IndexedDB | Al simular cuota agotada en `localStorage` (1 200 predios, ~225 KB), guarda en IndexedDB, muestra `Respaldo ampliado (IndexedDB)` y al recargar hidrata los 1 200 predios antes del render; al volver a caber regresa a `localStorage` y limpia la marca |
| Sincronización en nube simulada | Ruta rápida con `rodal_estado_meta` sin descargar estado ni subir si no hay cambios; push directo con base correcta; nube avanzada baja, mezcla y publica; RPC meta ausente degrada al flujo completo; error transitorio reintenta y publica una sola vez; edición durante sincronización queda pendiente y se reenvía (2 pushes, sin bloqueo final) |
| Esquema SQL ampliado | `rodal_estado_meta` devuelve revisión/rol/autor y rechaza sin membresía (`SIN_ACCESO`); `rodal_sync` persiste `clas_sup`, `tratamiento` y `subclas` en `rodal_rodales` |
| Sin Vercel ni Edge Function desplegada | Aviso claro en español sin mencionar Vercel ni `/api/descargar-resolutivo`; se ofrecen **Abrir PDF oficial** e **Ir a la pestaña PDF** y se conservan PDF manual y Texto; un error real del servidor oficial (PDF no encontrado) no se oculta |
| Resumen de libreta de campo | Al abrir el marqueo de un rodal programado se elige **Árbol por árbol** o **Resumen de libreta**; el resumen usa una matriz editable **Ø × altura** con pestañas por grupo, conteos por celda y totales por diámetro, altura, grupo y generales; cada celda con conteo se guarda como fila (grupo, Ø, altura, árboles) y nota, calcula el volumen con `(π/4)·(D/100)²·H·f·árboles`, integra los totales a `stats()`, panel, grupos, matriz Ø × altura y exportaciones, conserva las marcas individuales sin duplicarlas y permite editar el resumen desde la pestaña Resumen, desde **Marqueos → Editar** (en modo árbol solo cambia a resumen si se modifican conteos) y desde el informe (`informe.html`, mismo editor de matriz), con persistencia en `localStorage`; en rodal no programado no hay modos ni edición forzada |
| Módulo Biodiversidad | Barra principal de 5 accesos (`Predios`, `Mapa`, `Biodiversidad`, `Guía`, `Ajustes`) y SiBiFor fuera de la barra; aviso con rodal como unidad mínima y muestreo de referencia 1/10, 1/5 o 1/12; tablero inicial 3 registros / 3 especies / 2 avistamientos / 1 indicio, riqueza Aves 1, Mamíferos 2 y Reptiles 0, Shannon 1.10 y Pielou 1.00; migración de fauna antigua con valores por defecto; filtros combinados por grupo/tipo/predio/rodal/año y búsqueda sin perder foco; alta de indicio de Puma con huella, cantidad 2, hembra, adulto, fecha, hora 06:45 y GPS de prueba 29.1, -108.2 (±6 m); persistencia de todos los campos tras recargar; CSV con BOM, encabezado completo, 4 filas y respeto a filtros; edición con precarga, cambio de tipo, movimiento de rodal conservando `id`; edición de registro antiguo; pestaña Fauna del rodal con el mismo formulario; eliminación con confirmación; rol Auxiliar de campo captura, edita y elimina; móvil 412×915 sin desbordes ni errores JS |
| Acervo Biodiversidad (v3.16) | Sub-pestañas `Registros` / `Guía de especies` / `Territorio`; 26 fichas (8 aves, 12 mamíferos, 6 reptiles) con arte SVG propio y ficha completa; 5 indicios; 6 ambientes; búsqueda sin acentos (`trogon`, `ursus`) sin perder foco; filtros de grupo (8/12/6) y ambiente (templado 22); ficha con etiquetas NOM-059/UICN, claves, huellas, similares y notas; `Registrar indicio` y `Registrar esta especie` precargan y guardan desde la ficha; botón `Ficha` en filas de registro; datalist con nombres comunes y científicos; identificador guiado de 5 pasos (Oso negro con 5 de 5 y confianza alta; opciones *No estoy seguro*; Atrás y Reiniciar); coordenadas `29.241144, -108.173278` con decimales, DMS, UTM automática, 12N preferida y 13N, estados posibles con Chihuahua; validaciones de vacío y rango; GPS simulado `25.8, -108.9` muestra Sinaloa; especies probables `seco` + `400 m` y estado vacío con `5000 m`; 6 pisos (1,800–2,500 abierto por defecto), 9 regiones, 9 cuencas y chips a fichas; Guía y Territorio consultables sin rodales; sin desbordes horizontales ni errores JS |
| NOM-059-SEMARNAT-2026 (v3.17) | 4 sub-pestañas de Biodiversidad (`Registros`, `Guía`, `Territorio`, `NOM-059`); NOM sin predios; hero 2,759 taxa / 4 categorías / 362 referencias; categorías 47 E, 599 P, 943 A, 1,170 Pr, 1,620 endémicas; 12 apartados y bibliografía de 362 referencias en 20 en 20 con búsqueda y estado vacío; acordeón P con definición y MER; filtros Plantas 1,067, Plantas+E 8, solo endémicas 1,620; búsqueda `oso negro` → Oso negro primero; ficha NOM de Oso negro (P, ficha regional ampliada, estados SMO, referencias, alta precargada mamífero/avistamiento); Zonas Chihuahua 368, Durango 366, Sinaloa 364 especies con fichas y regiones por entidad, búsqueda `jaguar` → Jaguar y ficha con Sinaloa; Guía: Oso negro P de especie, Carpintero bellotero solo subsp. *angustifrons* Pr, Puma no listada; sin desbordes ni errores JS |
| Panel de accesos solo app y nube solo administrador (v3.35) | Panel de usuarios dedicado a cuentas locales con cabecera, 4 indicadores, botón Crear usuario y formulario desplegable; Nube/Supabase y equipo solo en Ajustes → Nube para admin; bloqueo de acciones de nube para no admin; privilegios actuales conservados; suite 32 pruebas; caché `controlforestal-v83`; sin cambios de esquema |\n| Caminos OSM y ruta sin conexión (v3.34) | Descarga previa Overpass en Ajustes → Datos, grafo en IndexedDB, Dijkstra local sin internet, polilínea/distancia/tiempo/rumbo reales sin OSRM, fallback con aviso; `rutas-offline-test.mjs`; suite 32 pruebas; caché `controlforestal-v82`; sin cambios de esquema |\n| Ajustes con pestañas, panel amigable y ruta por caminos (v3.33) | 5 pestañas en Ajustes; panel de usuarios con indicadores, búsqueda, filtros y tarjetas; ruta por OSRM/OpenStreetMap con geometría, distancia/tiempo, caché local, recálculo y fallback sin conexión; `ajustes-panel-test.mjs` y `ruta-caminos-test.mjs`; suite 31 pruebas; caché `controlforestal-v81` |\n| Exportación del informe a Excel (v3.32) | `#excelbtn` + `informe-xlsx.js` (JSZip) generan `.xlsx` real con una hoja por sección e Índice para rodal, marqueo, anualidad y consolidado; estilos, tablas, KPI, gráficas, croquis y firmas; `informe-excel-test.mjs` y LibreOffice Calc; caché `controlforestal-v80` |\n| Control de usuarios, privilegios y predios (v3.31) | `usuarios.js` con registro local PBKDF2-SHA256, bloqueo, auditoría y sesión; panel admin con alta/edición/baja/roles/predios/contraseñas; roles efectivos y filtrado de predios en todas las vistas; Supabase con `rodal_miembro_predios`, RLS/RPC filtradas y Edge Function `admin-usuario`; `usuarios.js` precacheado en `controlforestal-v79`; `usuarios-admin-test.mjs` y `schema-usuarios-test.mjs` en verde; suite 28 pruebas |\n| Esquemas de tratamientos, selección y captura optimizada (v3.30) | 15 esquemas SVG en `MANEJO_ARTE` (11 tratamientos + 4 extra de selección); `#manejo-seleccion` con >80 %, ejemplo de 8 árboles, criterios SiPlaFor y errores; popup del mapa con `Tratamiento silvícola` (`data-pop-tratamiento`); captura del marqueo reordenada con categorías diamétricas visibles en la primera pantalla (684 px < 844) y tarjetas de apoyo después; `manejo-arte.js` precacheado en `controlforestal-v78`; `manejo-forestal-test.mjs` y suite de 27 pruebas en verde; sin cambios de esquema |
| Manejo forestal del rodal y nueva identidad Control Forestal MX (v3.29) | Título, encabezado, login, manifest e informe con **Control Forestal MX · Sistema de Trazabilidad para el marqueo de arbolado**; `manejo-forestal.js` con 8 métodos y 11 tratamientos; Guía con 5 pestañas y resumen de SiPlaFor/MMOBI/MDS/SICODESI/SICOSUP/SISISE/SISCOMA/tratamientos/NOM-152; importación SHP infiere `tratamientoSilvicola` desde `TRAT_SILV`; formulario del rodal con método y tratamiento, ayuda dinámica y persistencia de `mds` + `regeneracion_arboles_padres`; tarjeta, listado e informe con método y tratamiento; `manejo-forestal-test.mjs` y suite de 27 pruebas en verde; esquema PGlite con `rodal_rodales.metodo_manejo` y `tratamiento_silvicola`; caché `controlforestal-v77` |
| UMAFOR del predio, SiBiFor en Guía y volumen del marqueo (v3.28) | `umafor-geo.js` carga 224 UMAFOR y detecta 1005/0802 por polígono; el formulario del predio guarda UMAFOR 1005, nombre, entidad y modo SiBiFor; 16 modelos 1005 (8 Vf + 8 Vta); *Pinus durangensis* 45/25 = 2.216 m³ y *Quercus sideroxila* 30/20 = 0.618 m³ con Vf; *Pinus spp.* cae a fórmula (1.988 m³); matriz de libreta 2.216 m³; cambio a fórmula recalcula 1.988/0.594 (2.582) y regreso a SiBiFor 2.216/0.618 (2.834); `informe.html` muestra UMAFOR 1005, método SiBiFor y 2.834 m³; Auxiliar de campo no puede cambiar el modo; SiBiFor en pestaña de Guía (19 tarjetas iniciales: 3 ejemplos + 16 modelos 1005) y Ajustes sin módulo; `sibifor-test.mjs`, `nuevas-funciones-test.mjs` y `biodiversidad-test.mjs` actualizados; esquema PGlite valida `rodal_predios.umafor/umafor_nombre/vol_modo` y `rodal_marcas.especie`; suite de 26 pruebas en verde, sin errores JS |
| Guía con imágenes de apoyo (v3.27) | `window.GUIA_ARTE` carga 10 ilustraciones SVG; Guía general muestra `flujo`; Registro de fauna muestra `faunaTipos`, `faunaForm`, `faunaIndicios`, `faunaFoto`; Sanidad forestal muestra `sanidadIncidencia`, `sanidadMetodos`, `sanidadSeveridad`, `sanidadSignos`, `sanidadFoto`; todas visibles, ancho completo, sin desborde horizontal ni errores JS; `guia-arte.js` antes de `app.js?v=3.27` y precacheado en `rodal-v75` |
| Marqueo con selección inicial de predio, Guía de fauna/sanidad y Registros por predio (v3.26) | Marqueo muestra solo el selector de predio (sin `#marqueo-live` ni GPS) hasta elegir Predio Alfa; después despliega en orden selector → información → anualidad/rodales → ruta; Guía tiene pestañas Guía general/Registro de fauna/Sanidad forestal con explicación detallada (fauna 5,090 y sanidad 7,746 caracteres); Biodiversidad → Registros pide predio sin mostrar `#bio-results` y al elegirlo muestra solo sus registros; `biodiversidad-test.mjs` actualizado a gate por predio (El Cajón 2 registros, La Ciénega 1, alta/edición/eliminación/CSV) en verde; sin errores JS |
| Resumen del predio con polígono y trazabilidad (v3.25) | Después de la tarjeta de autorización aparecen `#predio-poligono-autorizado` (superficie del polígono, superficie oficial, vértices, datum/zona y botones Ver en el mapa/Descargar KML/Mapas del área) y `#predio-origen-trazabilidad` (Origen PDF del oficio, resolutivo, fecha de carga y vértices); orden verificado |
| Menú Marqueo, ruta GPS y distancia/rumbo (v3.25) | Barra con 6 accesos (Predios, Marqueo, Mapa, Biodiversidad, Guía, Ajustes); Marqueo muestra predio, anualidad 2026, 2 rodales autorizados y con GPS fuera (27.91, -106.25) calcula 4.91 km · 90° E; Iniciar marqueo deshabilitado; con GPS dentro (27.91, -106.19) muestra Dentro, 0 m y botón habilitado; el mapa abre `route.rutaRodalId`, dibuja la ruta con etiqueta de distancia/rumbo y tarjeta de seguimiento con el botón bloqueado fuera; sin errores JS |
| Foto de evidencia en fauna y sanidad forestal CONAFOR (v3.25) | Formulario de fauna con captura de foto, vista previa JPEG (`foto`), miniatura en listado y visor; pestaña Sanidad con ficha CONAFOR (agente descortezador → categoría plaga, 50 evaluados / 12 afectados = 24 %, metodología dirigida, síntoma galerías, severidad moderada), guardado en `r.sanidad` y listado; CSV/informe y esquema SQL (`rodal_fauna.foto`, `rodal_sanidad`) |
| QR por cámara e imagen en iPhone (v3.24) | Cámara simulada con `play()` rechazado y sin API `permissions`: la vista previa muestra frames, el QR se lee y la pista se apaga; input de imagen sin `capture`; foto de 4032×3024 con QR pequeño y PNG transparente leídos con jsQR por escalas; archivo no válido con aviso claro; sin errores JS |
| Filtro del mapa por Predio → Anualidad → Rodal con zoom (v3.24) | Panel Filtros en orden Predio → Anualidad → Rodal; al elegir Predio Alfa el selector Rodal muestra sus 2 rodales y el mapa hace zoom 11 → 12.5; al elegir Rodal 2 queda 1 rodal y zoom 12.5 → 14.5; cambiar a Predio Beta limpia Rodal y muestra sus 2; Limpiar restaura 4 rodales; al elegir Anualidad 2027 el selector Rodal se limita a `Rodal 2 · 2027` y el mapa hace zoom 11 → 14.5; búsqueda por número dentro del predio; mapa de predio con Predio fijo; Ver en mapa limpia Rodal y conserva anualidad; sin errores JS |
| Filtro del mapa por Predio → Rodal (v3.23) | Panel Filtros con Predio primero y Rodal después (antes de Anualidad); Predio lista «Todos los predios» y cada predio con conteo de rodales; con todos los predios Rodal agrupa por predio; al elegir Predio Alfa solo se listan sus 2 rodales y el mapa muestra `2 de 4 rodales`; al elegir Rodal 2 queda 1 rodal (`1 de 4`); cambiar a Predio Beta limpia Rodal y muestra sus 2; Limpiar restaura 4 rodales; Predio + Anualidad 2027 y búsqueda por número se combinan; mapa de predio con Predio fijo y Rodal solo de ese predio; Ver en mapa limpia Rodal y conserva anualidad; sin errores JS |
| Cámara del QR: estado visible y actualización sin caché vieja (v3.22) | Estado y ayuda de cámara arriba del video; `#qr-camera-status` visible en éxito y alerta; aviso de iframe con enlace a pestaña nueva; `PlaybackError` con mensaje específico; `index.html` referencia `app.js?v=3.22`; `sw.js` con `rodal-v70`, `./app.js?v=3.22` en `ASSETS` y red primero para `app.js`/`styles.css`; `camara-permisos-test.mjs` en verde |
| Cámara del QR y permisos (v3.21) | Cámara simulada por canvas: Iniciar cámara pide `getUserMedia` una vez con cámara trasera y muestra vista previa; QR dibujado en el video es leído y muestra el resolutivo `Resolutivo202610121017531962SNGF10RLOS` (2026-10-12) y apaga la cámara; Detener y cerrar la hoja apagan la pista (`ended`) y liberan `srcObject`; reabrir funciona; reintento tras `OverconstrainedError`; permiso denegado muestra instrucciones Chrome/Edge y Safari y conserva Imagen/PDF/Texto; cámara ocupada y sin cámara con mensajes específicos; jsQR cargado una sola vez; sin errores JS |
| Especies del oficio en Control de la clave y Resumen por anualidad (v3.20) | Tabla principal del Resumen por anualidad con 11 columnas y la columna Especies del oficio en cada fila (las 5 Especies de 2026 y Pinus muerto en 2028); Control de la clave 2026 con Oficio/Asignado/Marcado/Falta/Árboles/Avance/Estado; asignado por Especie 2026 suma 1,600 m³ (Pinus muerto 312.43, Pinus spp. 687.57, Juniperus spp. 300, Otras hojosas 21.06, Quercus spp. 278.94) y filas Juniperus 457.09 / 300.00 / 157.09 y Pinus muerto 6,118.52 / 312.43 / 5,806.09; al elegir la anualidad 2028 el Control de la clave 2028 muestra Pinus muerto 0.00 «Sin cupo en la anualidad» y asignados 200 / 200 / 19.80 / 180.20; detalle de anualidad e informe comparativo con Asignado y Falta por Especie; `especies-anualidad-test.mjs` en verde |
| Especies del oficio en marqueo y resúmenes (v3.19) | `ResolutivoMesa.pdf` guarda `especiesAnualidad` = Juniperus spp., Otras hojosas, Pinus muerto, Pinus spp., Quercus spp.; 2026 por grupo base Pino 19,583.86 / Otras coníf. 457.09 / Hojosas 713.28 m³; chips de marqueo con las 5 Especies y su cupo (457 / 50 / 6,119 / 13,465 / 663 m³); marcas con `grupo` + `especie` (Pinus muerto 0.707 m³, Quercus spp. 1.010 m³); rodal 2028 con Pinus muerto «sin cupo»; matriz de libreta con 5 pestañas y 275 celdas, filas Pinus spp./Quercus spp. con grupo base y volumen correcto; pestaña Resumen «Por especie»; detalle de anualidad 2026 con las 5 Especies y sus volúmenes (457.09, 50.08, 6,118.52, 13,465.34, 663.20), marcado 1.06/0.81 y total 20,754.23; 2028 con Pinus muerto 0.00 «Sin cupo en la anualidad»; Control de la clave y ficha de autorización con la tabla; CSV con nombre de Especie; informes comparativo, anualidad y rodal con la tabla por Especie; editor del informe con 5 especies y guardado de `especie` + `grupo`; persistencia tras recargar; sin errores JS |
| Importación del resolutivo SEMARNAT (v3.18) | Carga real de `ResolutivoMesa.pdf` desde el QR (sin sesión Supabase → Abrir PDF oficial → PDF descargado): ficha con predio, municipio, estado, titular, oficio, bitácora, fecha, vigencia, turno, ciclo, sistema, método, superficies, volumen, responsable, registro, martillo, monograma, código, 13 especies, 4 normas, 62 anualidades y polígono de 14 vértices; guardado en predio y autorización vinculados, ficha con límite del oficio (32,229.99 ha · 14 vértices), resumen por anualidad con total del oficio (260,363 m³), vista de autorización con polígono, especies y normas, mapa con el polígono, persistencia tras recargar y reimportación sin duplicar; QC con titular multilínea, 9 vértices, 4 áreas y 20 anualidades; oficio sintético con 4 vértices y 1 anualidad |
| Módulo SiBiFor (v3.14–3.27, histórico) | Tarjeta en **Ajustes** (sin pestaña en la barra principal); al abrirse la barra marca `Ajustes` y la barra superior ofrece volver; 3 ejemplos semilla de la UMAFOR 0801 etiquetados `ejemplo del manual` y `piloto`; chips `Todos 3 / Chihuahua 3 / Durango 0 / Sinaloa 0`; aviso del CD-ROM anexo no incluido; búsqueda por especie; calculadora de volumen (2.1981 / 0.1408 / 2.3389 / 1.7499 m³ y bloqueo de `d = 7 cm`), ahusamiento (`di = 14.01 cm`, `disc = 12.38 cm`, `V = 1.614`, `vi = 1.596`, `q = 0.833` y bloqueo de `hi > h`) e índice de sitio (`28.86 m`, `25.00 m`, `30.28 m`); alta en Durango con rechazo de UMAFOR `0801` por prefijo, nombre vacío para `1003`, validación de parámetros y `R²`; alta de sitio en Sinaloa con `b1 ≠ 0`, `b0` negativo y `t_ref`; persistencia de 5 registros tras recargar; edición sin duplicar; eliminación con confirmación y recarga de ejemplos sin duplicar; rol Auxiliar de campo solo lectura y cálculo con alta forzada bloqueada; móvil 412×915 sin desbordes |
| Consola del navegador | Sin errores, también al abrir sin conexión |

---

## 14. Limitaciones y recomendaciones

1. La validación espacial es una prueba de punto en polígono; no reemplaza una intersección
   catastral. Revisar casos limítrofes en el mapa.
2. La calidad de los datos depende de la calidad del KML/SHP de origen (proyección, vértices,
   nombres de campos).
3. Los campos de DBF se truncan a 10 caracteres; usar los alias documentados.
4. El servidor de resolutivos de SEMARNAT no envía CORS; la descarga directa desde la app
   pasa por la función del servidor (Vercel o Edge Function de Supabase) y requiere
   internet y sesión iniciada. Sin eso, el oficio debe descargarse y cargarse manualmente.
5. La app no sustituye los formatos oficiales ni la verificación de la autoridad.
6. Mantener respaldos JSON y actualizar la app con conexión para renovar la caché.
7. La mezcla evita pérdidas, pero si dos técnicos editan exactamente el mismo árbol o
   marqueo, la app pedirá elegir; conviene asignar rodales distintos a cada brigada.
8. Cada miembro del equipo debe existir y estar confirmado en **Authentication → Users**
   antes de agregarlo por correo.
9. El módulo **SiBiFor** no incluye las 6,414 ecuaciones oficiales por UMAFOR (CD-ROM
   anexo del manual CONAFOR 2018 no distribuido con el PDF) ni parámetros de Sinaloa; los
   3 ejemplos cargados son demostrativos y los 16 modelos de la UMAFOR 1005 provienen del
   cartel de INIFAP (2015) para esa UMAFOR. La capa `umafor-geo.js` es una referencia
   simplificada de `UMAFORES_2013` (224 polígonos, 0.002°): verificar la UMAFOR en límites
   dudosos; capturar las tablas oficiales y verificar unidades, estadísticos y erratas antes
   de usarlas en el programa de manejo.
10. El módulo **Biodiversidad** es una herramienta de registro de campo: la lista de
    especies del datalist es una ayuda (no un catálogo oficial), Shannon y Pielou usan
    frecuencia de registros (no abundancia corregida por detectabilidad), la fracción de
    muestreo 1/10, 1/5 o 1/12 es una referencia y no se impone, y la coordenada GPS es
    opcional según señal y contexto seguro. En bases Supabase existentes hay que volver a
    ejecutar `supabase/schema.sql` para persistir los campos nuevos en `rodal_fauna`,
    la columna `foto` y la tabla `rodal_sanidad` (v3.25).
11. El acervo de consulta de **Biodiversidad** (fichas de 26 especies, identificador
    guiado, especies probables, pisos, regiones/ANP, cuencas y recuadros estatales) es
    contenido curado de apoyo: los estatus NOM-059/UICN, límites de áreas protegidas y
    rangos de especies deben verificarse con la norma vigente, CONANP y CONABIO antes de
    usarse en trámites; las ilustraciones son siluetas esquemáticas propias y la
    conversión UTM usa WGS84 (zonas 12N/13N, meridiano 108° W).
12. La consulta **NOM-059-SEMARNAT-2026** es un resumen y acervo de apoyo: el texto
    oficial del DOF es la referencia legal. Las coincidencias por entidad provienen de
    registros públicos de GBIF (pueden estar incompletos o contener errores; en taxa
    infraespecíficos corresponden al nombre base de la especie) y no son distribución
    potencial oficial. La Lista 2026 se actualiza por acuerdo de la Semarnat; si cambia la
    norma o la Lista, hay que regenerar `nom059-2026-norma.js` y
    `nom059-2026-especies.js`.

---

## 15. Anexos

### 15.1 Glosario

| Término | Definición |
| --- | --- |
| Rodal | Unidad mínima de manejo forestal |
| Marqueo | Selección y marcado de árboles a cortar |
| Marqueo parcial | Campaña, brigada o fecha dentro de un rodal |
| Resumen de libreta de campo | Captura agregada del marqueo por grupo, diámetro, altura y número de árboles, en sustitución del registro árbol por árbol |
| Anualidad | Año del programa de manejo |
| Clave de anualidad | Año de inicio del periodo del oficio que agrupa los rodales de esa anualidad y define el cupo autorizado |
| Existencias reales | Volumen del inventario en pie |
| Volumen autorizado | Cupo de corta de la anualidad |
| Poligonal autorizada | Límite del área del oficio |
| Biodiversidad | Módulo principal de la app (v3.15–v3.16) para registrar avistamientos e indicios de fauna por rodal y consultar fichas de especies y territorio |
| Ficha técnica | Hoja de consulta offline de una especie con ilustración, rasgos, huellas, ambiente, altitud, actividad, dieta, estatus y similares |
| Identificador guiado | Asistente de 5 preguntas (grupo, tamaño, ambiente, actividad y evidencia) que propone especies probables |
| DMS | Grados, minutos y segundos; notación sexagesimal de una coordenada geográfica |
| UTM | Proyección Universal Transversa de Mercator; el acervo usa WGS84 con zonas 12N y 13N |
| Riqueza de especies | Número de especies distintas en un conjunto de registros (métrica sencilla de biodiversidad) |
| Shannon (H′) | Índice de diversidad `H′ = −Σ pᵢ·ln(pᵢ)` con la proporción de registros por especie |
| Equidad de Pielou (J′) | `J′ = H′ / ln(S)`, con `S` = riqueza; mide la uniformidad entre especies |
| Indicio | Evidencia de fauna sin avistamiento directo: huella, rasgo y signo, restos, piel, heces u otro |
| SiBiFor | Sistema Biométrico para la Planeación del Manejo Forestal Sostenible de los Bosques de México (CONAFOR–CONACYT, 2018) |
| UMAFOR | Unidad de Manejo Forestal; región con clave de 4 dígitos que inicia con el estado |
| Schumacher-Hall | Modelo de volumen por diámetro normal y altura total |
| Fang et al. (2000) | Sistema compatible de ahusamiento-volumen por tramos |
| GADA Chapman-Richards | Modelo de índice de sitio con altura dominante y edad |
| MRV | Monitoreo, Reporte y Verificación |

### 15.2 Lista de verificación en campo

- [ ] Autorización cargada y vinculada al predio.
- [ ] Poligonal visible en el mapa.
- [ ] Rodales importados con número, superficie y volúmenes.
- [ ] Rodales fuera de la poligonal revisados o excluidos.
- [ ] Existencias reales capturadas por especie.
- [ ] Mapas sin conexión descargados.
- [ ] App instalada y probada sin señal.
- [ ] Respaldo JSON generado.
- [ ] Informe MRV revisado y firmado.

### 15.3 Archivos relacionados

| Archivo | Contenido |
| --- | --- |
| `forestal-pwa/app.js` | Lógica de importación, validación, modelo y UI (incluye módulos Biodiversidad y SiBiFor) |
| `forestal-pwa/umafor-geo.js` | `UMAFOR_GEO`: 224 polígonos simplificados de `UMAFORES_2013` (clave, nombre, entidad) para identificar la UMAFOR del predio |
| `ModelosUMAFOR1005.pdf` / `Samples/Umafores_shape.zip` | Fuentes de los 16 modelos Vf/Vta de la UMAFOR 1005 (INIFAP 2015) y de la capa UMAFORES_2013 |
| `forestal-pwa/biodiversidad-arte.js` | `BIO_ARTE`: 21 ilustraciones SVG esquemáticas propias para las fichas |
| `forestal-pwa/biodiversidad-especies.js` | `BIO_AMBIENTES` (6) y `BIO_ESPECIES` (8 aves) |
| `forestal-pwa/biodiversidad-especies-mamiferos.js` | `BIO_ESPECIES_MAMIFEROS` (12 mamíferos añadidos a `BIO_ESPECIES`) |
| `forestal-pwa/biodiversidad-especies-reptiles.js` | `BIO_ESPECIES_REPTILES` (6 reptiles añadidos) y `BIO_INDICIOS` (5) |
| `forestal-pwa/biodiversidad-geo.js` | `BIO_ESTADOS`, `BIO_PISOS`, `BIO_CUENCAS`, `BIO_REGIONES` y `BIO_UTM_NOTA` |
| `forestal-pwa/nom059-2026-norma.js` | `NOM_NORMA`: norma 2026 amigable, texto íntegro, definiciones, tabla del Anexo II, 362 referencias, considerandos y prefacio |
| `forestal-pwa/nom059-2026-especies.js` | `NOM_ESTADOS`, `NOM_ESPECIES` (2,759 taxa y estados GBIF), `NOM_META` y `NOM_FICHAS` (21 fichas regionales) |
| `MODULO-NOM-059.md` | NOM-059-SEMARNAT-2026: norma amigable, Lista 2026, fichas, match territorial, límites y verificación |
| `MODULO-BIODIVERSIDAD.md` | Módulo Biodiversidad: campos, vistas, métricas, CSV, guía, identificador, territorio, permisos y límites |
| `MODULO-MANEJO-FORESTAL.md` | Manejo forestal del rodal: método, tratamiento, catálogo, guía de campo, informe y sincronización |
| `forestal-pwa/manejo-forestal.js` | `MANEJO_FORESTAL`: 8 métodos y 11 tratamientos silvícolas con descripciones, marcar/dejar y fuentes |
| `forestal-pwa/manejo-arte.js` | `MANEJO_ARTE`: 15 esquemas SVG de tratamientos y selección para la Guía |\n| `forestal-pwa/rutas-offline.js` | Descarga de caminos OSM por Overpass, grafo en IndexedDB y ruteo local sin conexión (Dijkstra) |\n| `forestal-pwa/informe-xlsx.js` | Generador offline de Excel (.xlsx) a partir del informe MRV renderizado |\n| `forestal-pwa/usuarios.js` | `FOREST_USERS`: registro local seguro de usuarios, roles, predios, bloqueo y auditoría |\n| `supabase/functions/admin-usuario/index.ts` | Edge Function para registrar cuentas Supabase con rol y predios |
| `MODULO-SIBIFOR.md` | Módulo SiBiFor en Guía: UMAFOR del predio, 16 modelos Vf/Vta de la UMAFOR 1005, selección del modelo en Marqueo, fórmulas, validaciones y límites |
| `forestal-pwa/informe.html` | Informe MRV imprimible |
| `forestal-pwa/styles.css` | Estilos de la vista previa y etiquetas de validación |
| `supabase/schema.sql` | Tablas, sincronización y vistas |
| `GUIA-DE-USO-Control-Forestal-MX.pptx` | Guía de uso paso a paso |
| `INFORME-MRV-SEMARNAT.md` | Descripción del informe MRV |
| `DESPLIEGUE-GITHUB-SUPABASE.md` | Despliegue y SQL |
| `PASO-A-PASO-IMPLEMENTACION.md` | Implementación integral, de cero a campo |
| `Entrega-Documentacion/` | Paquete fechado con todos los documentos y anexos |

---

**Control documental**

| Versión | Fecha | Cambio |
| --- | --- | --- |
| 1.69 | 1 ene 2027 | **Panel de usuarios: botón directo Predios** (v3.55, caché `controlforestal-v103`): asignación rápida por fila en nube y local, aviso claro cuando el usuario es Administrador/root y versión visible en Ajustes → App corregida. |\n| 1.68 | 1 ene 2027 | **Criterios de conservación y protección por predio** (v3.54, caché `controlforestal-v102`): dos KML/KMZ por predio (AVC y franjas) cargados tras validar rodales, buffer de 50 m, aviso de Conservación y Protección al abrir marqueo, `p.criterios` y sincronización sin cambios SQL. |\n| 1.67 | 1 ene 2027 | **Uso del suelo y vegetación por predio** (v3.53, caché `controlforestal-v101`): capa Ellipsis/PostGIS recortada con el polígono del predio (`polygon-clipping` MIT), resumen por categoría con cobertura, GeoJSON/CSV, mapa y caché offline; configuración de atributo en el geoportal. |\n| 1.66 | 1 ene 2027 | **Control de usuarios y predios rediseñado** (v3.52, caché `controlforestal-v100`): admin/root ven todos y asignan; usuarios nuevos sin predios de la nube, solo creados (auto-sync) y asignados; Auxiliar crea/edita propios; `schema.sql` v3.52 y Edge `admin-usuario`; panel y ficha con **Asignar usuarios**. |\n| 1.65 | 31 dic 2026 | **Varios polígonos separados en un mismo predio** (v3.51, caché `controlforestal-v99`): encabezados/reinicio de numeración/cierre repetido, lista `poligonos`, `MultiPolygon` ligado al predio, KML con un `Placemark` por polígono, mapa por colores, SQL con `poligonos` y `poligono`. |\n| 1.64 | 31 dic 2026 | **Importación de permisos de modificación al programa de manejo** (v3.50, caché `controlforestal-v98`): reconoce portada 2024, autorización original, fechas, tipo de aprovechamiento/modificación, método o sistema, 65 anualidades, 191 vértices, especies, protección, acordonamientos, reforestación y condicionantes; campos nuevos en ficha, vista y SQL (`schema.sql` v3.50). |
| 1.63 | 31 dic 2026 | **Esquemas visuales de Guía y Biodiversidad** (v3.49, caché `controlforestal-v97`): 11 esquemas SVG en Guía ambiental (restauración, agua y pastoreo) y 7 en Biodiversidad (registro, identificador, ficha, UTM, pisos, NOM-059 y MER); botón Ampliar con hoja desplazable; offline. |
| 1.62 | 31 dic 2026 | **Geoportal: predios persistentes y WMS visibles + Guía ambiental** (v3.48, caché `controlforestal-v96`): Predios importados se activa, encuadra y publica sin duplicarse ni desaparecer tras refrescar/recargar; capas WMS visibles y activas por defecto (ocultar/mostrar); Guía suma Restauración ambiental (LGPEJA 2026, 26 obras CONAFOR), Agua (NOM vigentes, manantiales) y Pastoreo forestal (bosques templados); checklist y acciones anotables locales con CSV. |
| 1.61 | 31 dic 2026 | **GPS de campo: Go To y brújula** (v3.47, caché `controlforestal-v96`): tarjeta Ir a coordenada con parser de geográficas decimales, DMS y UTM con zona/región/hemisferio; destino mostrado en tres formatos; distancia, rumbo y guía de dirección; brújula con permiso iOS y `deviceorientationabsolute`/`deviceorientation` para rosa/aguja; marcador y línea en el mapa GPS con encuadre; persistencia del destino; prueba `gps-go-brujula-test.mjs`. |
| 1.60 | 30 dic 2026 | **Importar predios cargados y catálogo WMS público** (v3.46, caché `controlforestal-v94`): botón Importar predios llena Predios importados con predios/rodales ya cargados y los publica en Supabase/PostGIS; proveedor WMS y catálogo de 23 capas de INEGI (8), SEMARNAT (10) y CONAFOR/IDEFor (5, aviso de mantenimiento), render Leaflet WMS en EPSG:4326 sin descarga GeoJSON y configuración solo admin; pruebas `geoportal-capas-test.mjs` y `schema-geoportal-test.mjs`; `geoportal.js`/`schema.sql` v3.46. |
| 1.59 | 30 dic 2026 | **Geoportal de capas de polígonos y zoom a rodales** (v3.45, caché `controlforestal-v93`): pestaña Mapa → Geoportal con capas PostGIS/Supabase editables en QGIS, Ellipsis Drive por API v3 y capa del sistema Predios importados creada al importar KML/SHP/GeoJSON; configuración solo admin/root y consulta/descarga para los demás roles; RLS/RPC, caché offline, refresco cada 4 s (Ellipsis 30 s) y publicación Realtime; `geoportal.js`; `supabase/geoportal-postgis.sql` para columna PostGIS y trigger con QGIS; botones Zoom en Rodales autorizados/tarjeta destino y en filtros del mapa; pruebas `geoportal-capas-test.mjs`, `marqueo-zoom-filtros-test.mjs` y `schema-geoportal-test.mjs`. |
| 1.58 | 30 dic 2026 | **Zoom, consulta del rodal e información en el mapa de marqueo** (v3.44, caché `controlforestal-v92`): popup del mapa general con Zoom al rodal y Consultar; modo consulta sin captura con bloqueo de controles y activación explícita solo con GPS dentro del rodal; polígono del mapa de captura con etiqueta al señalar y ficha al tocar con Zoom, Consultar y Mapa; regla de marqueo bloqueada sin GPS o fuera del rodal; `zoom-rodal-consulta-test.mjs`; sin cambios SQL. |
| 1.57 | 30 dic 2026 | **Captura de marqueo: resumen dividido, matriz automática y scroll** (v3.43, caché `controlforestal-v91`): Resumen de libreta con matriz izquierda y mapa derecha en mitades; árbol por árbol con matriz automática Ø × altura, totales y botón Guardar/editar desde la matriz; desplazamiento en ambos modos para ver Cálculo de volumen, sanidad y manejo a todo el ancho; `marqueo-matriz-auto-test.mjs`; sin cambios SQL. |
| 1.56 | 30 dic 2026 | **Cuenta root · nivel superior y gobierno global de cuentas** (v3.42, caché `controlforestal-v90`): cuenta local `root` en cada dispositivo + rol Root en Supabase; governance global de todas las cuentas de todos los espacios (listar, activar/desactivar, contraseña, eliminar con protección de datos); bootstrap de la primera cuenta Root por un administrador; protección de cuentas root frente a admin; `schema-root-test.mjs`, `root-superadmin-test.mjs`, Edge ampliada; requiere `schema.sql` v3.42 y redesplegar `admin-usuario`. |
| 1.55 | 30 dic 2026 | **Captura en campo del marqueo con vista dividida** (v3.41, caché `controlforestal-v89`): modo arriba, teclado de diámetros/alturas a la izquierda, barra de avance vertical al centro y mapa del rodal a la derecha; captura y barra vertical en vivo; resumen con modo arriba; `marqueo-captura-campo-test.mjs`; sin cambios SQL. |
| 1.54 | 30 dic 2026 | **Puntero preciso y zoom automático en el mapa GPS** (v3.40, caché `controlforestal-v88`): cursor crosshair en el mapa de GPS de campo y zoom automático a la posición al activar el GPS (respetando el zoom manual posterior); prueba `gps-mapa-puntero-zoom-test.mjs`; sin cambios SQL. |
| 1.53 | 30 dic 2026 | **Controles de sincronización por predios y auditoría del último editor** (v3.39, caché `controlforestal-v87`): solo admin y usuarios con predios asignados o creados pueden sincronizar; el técnico que da de alta un predio queda autorizado y asignado; `updated_by_*`/`updated_meta` y auditoría por predio; tarjeta del último editor en Ajustes → Nube y aviso antes de reemplazar la nube; ficha con alta y última actualización; `sync-permisos-admin-test.mjs` y SQL ampliado; requiere `schema.sql` v3.39. |
| 1.52 | 30 dic 2026 | **Mapas integrados en GPS de campo y captura de marqueo** (v3.38, caché `controlforestal-v86`): GPS de campo con mapa fijo, capas Satélite/Calles/Terreno y dibujo manual de polígonos/líneas/puntos; grabación y registros dibujados en vivo; captura de marqueo con mapa del rodal fijo, GPS en vivo, aviso dentro/fuera del rodal, marcas georreferenciadas y panel compacto desplazable; vista fija sin solapes; prueba `mapas-gps-marqueo-test.mjs`; sin cambios SQL. |
| 1.51 | 30 dic 2026 | **GPS de campo en el menú Mapa** (v3.37, caché `controlforestal-v85`): pestaña GPS junto al visor; coordenadas geográficas/DMS y UTM; tracks con distancia/tiempo; polígonos con superficie y perímetro; puntos GPS; formularios forestales; ficha HTML/imprimible; exportación GPX/GeoJSON/CSV; capas en mapa; tabla Supabase `rodal_gps_registros` con RLS, sincronización y filtrado por predio; pruebas `gps-campo-test.mjs` y `schema-gps-test.mjs`. |
| 1.50 | 30 dic 2026 | **Control de usuarios en Supabase para acceso desde cualquier equipo** (v3.36, caché `controlforestal-v84`): login con usuario/correo contra Supabase Auth (`rodal_usuario_email` + `rodal_acceso_actual`), tabla `rodal_perfiles`, bloqueo de cuentas desactivadas/retiradas, espejo local PBKDF2 para ingreso sin conexión, panel `#cloud-users-card` con alta/edición/contraseña/desactivación/eliminación vía `admin-usuario`, migración de cuentas locales pendientes, cambio de contraseña propio en Supabase y sincronización para todos los roles con sesión; pestaña Nube sigue solo admin; pruebas nuevas `usuarios-supabase-test.mjs`, `edge-admin-usuario-test.mjs` y `schema-acceso-test.mjs`. |
| 1.49 | 30 dic 2026 | **Panel de accesos solo app y nube solo administrador** (v3.35, caché `controlforestal-v83`): panel de usuarios dedicado a cuentas locales con estadísticas, botón Crear nuevo usuario y formulario desplegable; pestaña Nube y equipo Supabase solo admin; bloqueo de login/sync/acciones de nube para otros roles y limpieza de sesión heredada; pruebas de roles/usuarios/ajustes actualizadas y suite 32 en verde |\n| 1.48 | 30 dic 2026 | **Caminos OSM y ruta sin conexión** (v3.34, caché `controlforestal-v82`): descarga previa de vías OpenStreetMap por predio desde Ajustes → Datos a IndexedDB, ruteo local con Dijkstra sin internet, integración en mapa/Marqueo/panel, borrado/actualización y pruebas; `rutas-offline-test.mjs` y suite 32 en verde; sin cambios de esquema |\n| 1.47 | 30 dic 2026 | **Ajustes con pestañas, panel amigable y ruta por caminos** (v3.33, caché `controlforestal-v81`): pestañas General/Marqueo/Datos/Nube/App; panel con estadísticas, búsqueda y filtros; ruta OSRM/OpenStreetMap por carretera con caché, recálculo y respaldo en línea directa; 31 pruebas en verde; sin cambios de esquema |\n| 1.46 | 29 dic 2026 | **Exportación del informe a Excel** (v3.32, caché `controlforestal-v80`): botón Exportar Excel en el informe, `informe-xlsx.js` con JSZip, hojas por sección + Índice, estilos y números, descarga para rodal/marqueo/anualidad/consolidado; `informe-excel-test.mjs` y suite 29 en verde; sin cambios de esquema |\n| 1.45 | 29 dic 2026 | **Control de usuarios, privilegios y predios** (v3.31, caché `controlforestal-v79`): `usuarios.js` con PBKDF2-SHA256, bloqueo, auditoría y sesión; panel solo admin con alta, rol, predios, edición, baja protegida y contraseñas; filtrado de predios para no administradores; Supabase con `rodal_miembro_predios`, RLS/RPC y Edge Function `admin-usuario`; pruebas nuevas y suite 28 en verde |\n| 1.44 | 29 dic 2026 | **Esquemas de tratamientos, apartado de selección y captura optimizada** (v3.30, caché `controlforestal-v78`): `manejo-arte.js` con 15 SVG; `#manejo-seleccion` (>80 % de predios, semáforo, ejemplo de 8 árboles, De Liocourt, selección en grupos); popup del mapa con Tratamiento silvícola; captura del marqueo reordenada con diámetros en la primera pantalla; `manejo-forestal-test.mjs`, suite de 27 y PGlite en verde |
| 1.43 | 29 dic 2026 | **Manejo forestal del rodal y nueva identidad Control Forestal MX** (v3.29, caché `controlforestal-v77`): renombre visible de la app y subtítulo; `manejo-forestal.js` con métodos MMOBI/MDS/SICODESI/SICOSUP/SISISE/SISCOMA/mixto y tratamientos; campos `metodoManejo`/`tratamientoSilvicola` en rodal, formulario, ficha, listado e informe; Guía con 5 pestañas y resumen de campo (SiPlaFor, qué marcar y qué dejar, NOM-152); columnas `rodal_rodales.metodo_manejo`/`tratamiento_silvicola`, manifiesto corregido con campos de predio y rodal; `manejo-forestal-test.mjs`, suite de 27 y PGlite en verde |
| 1.42 | 29 dic 2026 | **UMAFOR del predio, SiBiFor en Guía y cálculo del volumen marcado** (v3.28, caché `rodal-v76`): `umafor-geo.js` con 224 polígonos de `UMAFORES_2013` detecta y guarda `umafor`/`umaforNombre`/`umaforEntidad` y `volModo` en el predio; SiBiFor pasa de Ajustes a la cuarta pestaña de Guía; 16 modelos Vf/Vta de la UMAFOR 1005 (Quiñonez-Barraza, INIFAP 2015) sembrados una vez; en Marqueo se elige fórmula + coeficiente o modelos SiBiFor por especie (Vf; si no hay, Vta; respaldo fórmula con aviso) y se recalcula el volumen de las marcas al cambiar de modo; matriz de libreta, CSV, control de anualidades e `informe.html` integrados; esquema aditivo (`rodal_predios.umafor/umafor_nombre/vol_modo`, `rodal_marcas.especie`); pruebas `umafor-sibifor-test.mjs`, `sibifor-test.mjs`, `nuevas-funciones-test.mjs`, `biodiversidad-test.mjs`, PGlite y suite completa de 26 en verde |
| 1.41 | 29 dic 2026 | **Guía de campo con imágenes de apoyo** (v3.27, caché `rodal-v75`): 10 ilustraciones/diagramas SVG offline en `guia-arte.js` (flujo, avistamiento/indicio, formulario, tipos de indicio, fotografía, metodologías CONAFOR, incidencia, severidad, signos y fotografía del daño) insertadas con `guiaFigHTML()` en las tres pestañas; `guia-arte.js` antes de `app.js` y en `ASSETS` del service worker; prueba `nuevas-funciones-test.mjs` verifica 10 figuras visibles sin desbordes; suite completa en verde |
| 1.40 | 29 dic 2026 | **Marqueo** inicia con la selección del predio y luego despliega la información en orden; **Guía** agrega pestañas **Registro de fauna** y **Sanidad forestal** con guía detallada de llenado; **Biodiversidad → Registros** exige seleccionar primero el predio para mostrar registros (CSV y filtros del predio; Limpiar conserva predio); v3.26, caché `rodal-v74`, `nuevas-funciones-test.mjs` y `biodiversidad-test.mjs` actualizados en verde |
| 1.39 | 29 dic 2026 | **Resumen del predio** con polígono autorizado y trazabilidad; **menú principal Marqueo** (6 accesos) con predio/anualidad/rodales autorizados, ruta GPS al más cercano con distancia y rumbo en pantalla y mapa, **Iniciar marqueo** solo dentro del rodal; **foto de evidencia** en fauna (`foto`, CSV `foto_evidencia`, `rodal_fauna.foto`); **sanidad forestal CONAFOR** en el marqueo (`r.sanidad`, ficha completa, CSV, informe, `rodal_sanidad`, RPC); v3.25, caché `rodal-v73`, pruebas `nuevas-funciones-test.mjs`, suite y esquema SQL en verde |
| 1.38 | 29 dic 2026 | Filtro del mapa en orden **Predio → Anualidad → Rodal** con zoom automático y **QR en iPhone** (v3.24, caché `rodal-v72`): selector Rodal dependiente de Predio y Anualidad; al aplicar filtros el mapa encuadra los rodales visibles y detiene animaciones previas; cámara QR espera frames reales (`readyState ≥ 2`) sin depender de `play()`, escanea a 800 px y carga jsQR en paralelo; imagen sin `capture`, escalas seguras (1600/2400/900/640), fondo blanco para PNG transparentes e input reutilizable; `ensureScript` tolerante a scripts existentes/tiempos de espera; pruebas `mapa-filtro-predio-rodal-test.mjs`, `qr-iphone-camera-test.mjs`, `qr-iphone-test.mjs` y `camara-permisos-test.mjs` en verde; sin cambios de esquema |
| 1.37 | 29 dic 2026 | Filtro del mapa por **Predio → Rodal** (v3.23, caché `rodal-v71`): panel de filtros del mapa principal con selector Predio primero y Rodal dependiente de ese predio; agrupación por predio con «Todos los predios»; mapa limitado al predio/rodal; Limpiar restablece todo; Predio fijo en mapa de un predio; conserva Anualidad, Estado y búsqueda; `app.js?v=3.23` y `styles.css?v=3.23`; prueba `mapa-filtro-predio-rodal-test.mjs` en verde; sin cambios de esquema |
| 1.36 | 29 dic 2026 | Cámara del QR: estado y ayuda arriba del video, aviso de iframe, `PlaybackError`, `app.js?v=3.22` y service worker `rodal-v70` con red primero para `app.js`/`styles.css` (v3.22): asegura que la corrección de cámara llegue a dispositivos con caché anterior; prueba de cámara ampliada en verde; sin cambios de esquema |
| 1.35 | 28 dic 2026 | Cámara del QR y permisos (v3.21, caché `rodal-v69`): liberar cámara al cerrar la hoja/cambiar pestaña (corrige cámara ocupada al reabrir); `getUserMedia` antes de cargar jsQR para conservar el gesto del usuario; reintentos de configuración de cámara; `ensureScript` sin scripts duplicados; consulta y ayuda de permisos de cámara (concedido/prompt/bloqueado) con instrucciones Chrome/Edge y Safari, aviso HTTPS/iframe, mensajes para cámara ocupada, sin cámara y jsQR; prueba `camara-permisos-test.mjs` en verde; sin cambios de esquema |
| 1.34 | 28 dic 2026 | Especies del oficio en **Control de la clave** y **Resumen por anualidad** (v3.20, caché `rodal-v68`): tabla principal del resumen con columna Especies del oficio; control por Especie del año seleccionado (Oficio, Asignado, Marcado, Falta, Árboles, Avance y Estado); asignado por Especie con cupo directo o distribución del cupo del grupo base según el oficio de la anualidad; actualización del control al cambiar el filtro de anualidad; informes comparativo, por anualidad y por rodal con Asignado y Falta; `especies-anualidad-test.mjs` ampliado en verde; sin cambios de esquema |
| 1.33 | 28 dic 2026 | Especies del campo **Especie** del oficio en marqueo y resúmenes (v3.19, caché `rodal-v67`): `especiesAnualidad` con todas las Especies de las anualidades y su grupo base (Otras hojosas → Hojosas; Pinus muerto → Pino); chips de marqueo por Especie con cupo del oficio por anualidad; marcas y filas de libreta con `especie` + `grupo`; matriz Ø × altura por Especie; sección Por especie en Resumen; tablas de Especies en el resumen y control de cada anualidad, ficha de autorización, informes comparativo/por anualidad/por rodal y editor del informe; CSV con nombre de Especie; compatibilidad con capturas antiguas «Sin desglose de especie»; prueba `especies-anualidad-test.mjs` en verde; sin cambios de esquema |
| 1.32 | 28 dic 2026 | Importación completa del oficio SEMARNAT (v3.18, caché `rodal-v66`): lectura de la tabla del predio por columnas con titular en varios renglones; vértices UTM con decimales (14 vértices del resolutivo OR-130/AR/0827/2026 de Comunidad Lobos y Pescaderos, Tepehuanes, Durango) que forman el polígono del oficio y el límite del predio (32,229.99 ha sobre pares UTM); especies tolerantes (`Pinus, arizonica`, `Pimus`); superficies, volumen, anualidades (62, 2026–2040, 260,362.52 m³), responsable, registro, marqueo, código, normas y áreas; el polígono del oficio tiene prioridad al reimportar (se respeta archivo/manual) y se reutiliza la autorización vinculada; botón **Reimportar oficio**; tarjeta con número de oficio y total del oficio en el resumen por anualidad; pruebas `mesa-e2e-test.mjs` y `oficio-regresion-test.mjs`; sin cambios de esquema |
| 1.31 | 28 dic 2026 | Sub-pestaña **NOM-059** en **Biodiversidad** (v3.17, caché `rodal-v65`): NOM-059-SEMARNAT-2026 amigable (4 categorías con conteos y reglas, integración de la Lista, MER Anexos I y II, cambios 2026, texto íntegro de 12 apartados, 21 definiciones, tabla del Anexo II, 362 referencias con buscador, considerandos y prefacio); Lista 2026 con 2,759 taxa (47 E, 599 P, 943 A, 1,170 Pr; 1,620 endémicas) y búsqueda/filtros/paginación; ficha NOM con taxonomía, sinónimos, IUCN, zonas con registros GBIF por entidad (Chihuahua 368, Durango 366, Sinaloa 364 especies), referencias de la NOM y 21 fichas regionales ampliadas; match territorial y regiones/ANP; cruce de la Guía de 26 especies (7 de especie, 9 solo subespecie o población, 10 no listadas); datos offline `nom059-2026-*.js`; sin cambios de esquema |
| 1.30 | 27 dic 2026 | Mejora del módulo **Biodiversidad** (v3.16) con tres sub-pestañas (**Registros**, **Guía de especies**, **Territorio**): 26 fichas técnicas offline de aves (8), mamíferos (12) y reptiles (6) con ilustraciones SVG propias, rasgos, huellas, hábitat, estatus orientativo NOM-059/UICN, búsqueda sin acentos, filtros por grupo y ambiente, 5 indicios, registro precargado desde la ficha y botón Ficha en los registros; identificador guiado de 5 pasos con especies probables y confianza; Territorio con conversión decimal/DMS/UTM 12N/13N (WGS84, meridiano 108° W), estados por recuadro, especies probables por ambiente y altitud, 6 pisos altitudinales, 9 regiones/ANP y 9 cuencas; datos locales en `biodiversidad-*.js`, caché `rodal-v64`; sin cambios de esquema; versión 3.16 |
| 1.29 | 26 dic 2026 | Módulo **Biodiversidad** como tercera pestaña principal (barra de 5: Predios, Mapa, Biodiversidad, Guía, Ajustes) con el rodal como unidad mínima de manejo; tablero de registros, riqueza de especies, avistamientos e indicios; riqueza por grupo, Shannon H′ y equidad de Pielou J′ por frecuencia de registros y especies más registradas; captura de avistamientos e indicios de aves, mamíferos y reptiles con subtipo (huella, rasgo, restos, piel, heces, otro), cantidad, sexo, edad, fecha, hora, nota y coordenada GPS opcional; filtros por búsqueda, grupo, tipo, predio, rodal y año; listado agrupado por predio y rodal con edición, eliminación y CSV filtrado (`biodiversidad_registros.csv`); formulario compartido con la pestaña Fauna del rodal; migración de fauna antigua; captura abierta a todos los roles; **SiBiFor** se mueve a **Ajustes** (sin pestaña en la barra, con botón volver y la barra marcando Ajustes); Supabase `rodal_fauna` y RPC `rodal_sync` ampliados; documentación en `MODULO-BIODIVERSIDAD.md`; versión 3.15, caché `rodal-v63` |
| 1.28 | 26 dic 2026 | Módulo **SiBiFor**: nueva pestaña **SiBiFor** (quinta en la barra inferior) y tarjeta de acceso en Ajustes; captura y edición de parámetros biométricos por UMAFOR y especie con **Chihuahua, Durango y Sinaloa** como estados piloto; modelos de volumen Schumacher-Hall (`vrtacc`, `vramascc`, `vtacc`, `vrtasc`), ahusamiento-volumen Fang et al. 2000 (`di`, `disc`, `V`, `vi`) e índice de sitio GADA Chapman-Richards (`IS`, `H2`); calculadora en vivo con validaciones (`d > 7.5 cm`, `0 < p1 < p2 < 1`, `b1 ≠ 0`, `t_ref > 0`, `0 ≤ R² ≤ 1`); clave de UMAFOR de 4 dígitos que inicia con el código del estado; 3 ejemplos del manual de la UMAFOR 0801 Casas Grandes etiquetados como demostrativos y advertencia de que las 6,414 ecuaciones oficiales están en el CD-ROM anexo no incluido; permisos de captura para Admin y Responsable Técnico y solo consulta/cálculo para Auxiliar de campo; persistencia en `db.config.sibifor.parametros[]`; documentación en `MODULO-SIBIFOR.md`; versión 3.14, caché `rodal-v62` |
| 1.27 | 25 dic 2026 | Edición del resumen de libreta en **matriz Ø × altura** por grupo de especie: pestañas de grupo, conteos por celda, totales en vivo por fila (diámetro), columna (altura), grupo y generales, volumen por grupo y nota; al guardar cada celda con conteo se emite como fila de `resumen.filas` (compatibilidad con el modelo, exportaciones e informe) y las celdas vacías no generan fila. La matriz está disponible en **Rodal → Marqueo** (modo resumen), **Resumen → Editar resumen de libreta**, **Marqueos → Editar** (en modo árbol solo cambia a resumen si se modifican conteos y exige al menos un árbol al editar un resumen) y en el modal del informe, que valida y persiste en `localStorage`; ejemplo verificado Ø15/H5, Ø20/H5, Ø30/H15, Ø35/H20 y Ø35/H25 con totales por fila 1, 1, 1 y 2; versión 3.13, caché `rodal-v61` |
| 1.26 | 24 dic 2026 | Análisis de `Cuadros 3 y 6 de la NOM.xlsx` y del shapefile `pmf_rodal_utm`, y redacción del `PROCEDIMIENTO-INCORPORACION-CUADROS-NOM.md`: vinculación 1 a 1 de las 450 UMM con los 450 rodales de aprovechamiento del SHP; Cuadro 6 (2) como fuente de volumen autorizado, IC y tratamiento y Cuadro 3 para existencias y posibilidad por especie; modelo `rodal.nom` compatible con los campos actuales; conciliación de anomalías (20 UMM con encino desalineado en Cuadro 3, 6 rodales con encino desalineado en el SHP, tratamiento distinto entre géneros en 77/78, superficie de corta vs polígono, claves decimales y `2017-2018` → 2017); visualización en popup, pestaña NOM, captura, resumen, informe y exportaciones; plan por fases. Sin cambios en la app (versión 3.12, caché `rodal-v60`). |
| 1.25 | 24 dic 2026 | Modos de captura del marqueo: al abrir un rodal programado se elige **Árbol por árbol** (captura actual) o **Resumen de libreta de campo** (filas por grupo, diámetro, altura y número de árboles, con volumen calculado en vivo y nota); el resumen se guarda en el marqueo (`modo` y `resumen`), se integra a estadísticas, panel, matriz Ø × altura, exportaciones e informe, conserva las marcas individuales sin duplicarlas y se puede editar desde la pestaña Resumen y desde `informe.html` (modal que valida, guarda en `localStorage` y re-renderiza); versión 3.12, caché `rodal-v60` |
| 1.24 | 22 dic 2026 | Descarga directa del PDF del oficio sin depender de Vercel en GitHub Pages: en sitios estáticos usa la Edge Function de Supabase (`descargar-resolutivo` o `index`) y, si ninguna está disponible, muestra un aviso claro con **Abrir PDF oficial** e **Ir a la pestaña PDF** para cargar el archivo o pegar el texto; en Vercel conserva `/api/descargar-resolutivo` como primera opción; versión 3.11, caché `rodal-v59` |
| 1.23 | 22 dic 2026 | En el mapa los rodales no programados se dibujan debajo de los programados: si dos polígonos del SHP se solapan, el toque abre el popup del rodal programado y no muestra la leyenda **No programado para aprovechamiento** sobre un rodal con volumen y anualidad; el popup no programado muestra su volumen autorizado real y la edición de un rodal sin anualidad conserva **Sin asignar** (no asigna la anualidad del predio en silencio); versión 3.10, caché `rodal-v58` |
| 1.22 | 20 dic 2026 | Tabla resumen por anualidad tras importar: compara el oficio SEMARNAT contra los rodales importados (oficio m³/ha, rodales, superficie, asignado, diferencia, marcado y estado), con detalle desplegable de cada rodal al tocar la anualidad (superficie, autorizado, existencias, marcado, árboles, % de cupo, estado y acceso al rodal); hoja de resumen en el mapa, aviso **Ver resumen** tras importar y reporte comparativo `informe.html?predio=…&anualidades=1`; versión 3.9, caché `rodal-v57` |
| 1.21 | 20 dic 2026 | Con rodales cargados en el mapa, el límite del predio queda como referencia visual y el popup al tocar es el del rodal; **Abrir marqueo** se habilita solo cuando el GPS está activo dentro del polígono del rodal (actualización en vivo y bloqueo de apertura forzada); versión 3.8, caché `rodal-v56` |
| 1.20 | 20 dic 2026 | Popup del Límite del predio en el mapa convertido en solo informativo (nombre, superficie y fuente), sin botón Editar límite ni acción de edición en ningún modo del mapa; la edición del límite queda únicamente en la ficha/edición del predio; versión 3.7, caché `rodal-v55` |
| 1.19 | 20 dic 2026 | Rodales sin volumen autorizado y/o sin anualidad asignada se muestran como **No programado para aprovechamiento**: solo referencia en listado, mapa (polígono gris discontinuo), popup, ficha e informe; se ocultan los controles de captura y creación/activación de marqueos y se bloquean altas forzadas, conservando visualización, mapa, resumen, fauna, exportaciones e informe; la importación conserva `anualidad = 0` en filas sin año y las identifica en la vista previa; versión 3.6, caché `rodal-v54` |
| 1.18 | 20 dic 2026 | Filtros del mapa convertidos en botón compacto con contador de rodales y panel flotante desplegable (búsqueda, anualidad, estado, Limpiar y Listo); inicia cerrado para liberar la vista del mapa de trabajo, se cierra al tocar el mapa o con Escape y resalta los filtros activos; versión 3.5, caché `rodal-v53` |
| 1.17 | 20 dic 2026 | Al importar rodales que exceden el volumen autorizado ya no se bloquea: se genera una observación, se toma el límite autorizado escalando proporcionalmente los volúmenes por grupo y total, y la importación continúa; la observación se guarda en `rodal.observaciones` y en las notas de la autorización; captura manual conserva el bloqueo; versión 3.4, caché `rodal-v52` |
| 1.16 | 20 dic 2026 | Tolerancia de volumen de 0.5 m³ en el control de la clave, captura de rodal, importación e informe: una diferencia que se muestra como 0 m³ (redondeo a m³ enteros) ya no bloquea como exceso ni se reporta como faltante; sólo se bloquea un exceso de 1 m³ o más; versión 3.3, caché `rodal-v51` |
| 1.15 | 20 dic 2026 | Plantilla shapefile `plantilla_rodales_shp.zip` regenerada con el campo `ANUALIDAD` en cada rodal (enlaza marqueos, control de volumen y filtros de rodales disponibles), `LEEME.txt` interno actualizado y CSV de plantilla con `ANUALIDAD`; interfaz y documentación alineadas; versión 3.2, caché `rodal-v50` |
| 1.14 | 20 dic 2026 | Importación mejorada del shapefile real (agrupación por `ANUALIDAD`, remanente a otras coníferas, exclusión de filas sin volumen, vista previa paginada, geometría a 6 decimales, `clasSup`/`tratamiento`/`subclas`/`nsup`); respaldo en IndexedDB con hidratación; sincronización con `rodal_estado_meta`, tiempos de espera, reintentos y cambios pendientes; listado y mapa vinculados con filtros compartidos y **Ver en mapa**; columnas nuevas y RPC en Supabase; versión 3.1, caché `rodal-v49` |
| 1.13 | 18 dic 2026 | Clave de anualidad por año derivada del PERIODO (año de inicio), editable y heredada al rodal; control de volumen asignado y marcado contra el autorizado del periodo, total y por grupo, con faltante y bloqueo de exceso en rodal e importación; columna `clave` en Supabase; informe consolidado con control; versión 3.0, caché `rodal-v48` |
| 1.12 | 18 dic 2026 | Ficha unificada de alta de predios (QR/PDF/texto y captura manual), límite del predio importable en KML/KMZ/SHP/GeoJSON o vértices y visible en el mapa, plantilla shapefile de rodales descargable y coordenadas geográficas/UTM del GPS; versión 2.9, caché `rodal-v47` |
| 1.11 | 17 dic 2026 | Pantalla de ingreso por usuario antes de entrar a la app; primer acceso `admin` / `marqueo1`, sesión local y cierre de sesión en Ajustes; versión 2.8 |
| 1.10 | 17 dic 2026 | Panel de control de usuarios con 3 niveles (Admin, Responsable Técnico, Auxiliar de campo), permisos por rol en interfaz y servidor, y esquema `rodal_miembros` ampliado; versión 2.7 |
| 1.9 | 17 dic 2026 | La app detecta la Edge Function desplegada como `index` o `descargar-resolutivo` y reintenta con el nombre correcto; versión 2.6 |
| 1.7 | 16 dic 2026 | Puerto 8080 permitido para resolutivos de `sngf.semarnat.gob.mx` y mensaje de error más preciso |
| 1.6 | 16 dic 2026 | Indicador real de conexión en el encabezado de inicio (En línea / Sin conexión) con eventos del navegador y comprobación de red |
| 1.5 | 16 dic 2026 | Descarga directa del PDF del QR con Edge Function `descargar-resolutivo`, campo de liga en la pestaña PDF y avisos de respaldo |
| 1.4 | 15 dic 2026 | Roles admin/campo, equipo por correo, RLS de solo lectura y sincronización colaborativa con revisión y mezcla de tres vías |
| 1.3 | 15 dic 2026 | Corrección de la URL de Supabase (sin `/rest/v1/`) y diagnóstico de conexión |
| 1.2 | 14 dic 2026 | Portada: avance por predio con selector, botón de nuevo predio en la fila de Predios y orden Predios → Autorización → Avance |
| 1.1 | 14 dic 2026 | Ruta de trabajo `1AppMarqueo`, paquete documental de entrega y guía paso a paso |
| 1.0 | diciembre 2026 | Flujo de importación con existencias reales y validación contra poligonal |
