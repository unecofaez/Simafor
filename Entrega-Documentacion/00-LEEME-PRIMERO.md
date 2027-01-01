# Entrega documental · Control Forestal MX · Sistema de Trazabilidad para el marqueo de arbolado

**Fecha de la entrega:** 30 de diciembre de 2026  
**Carpeta de trabajo:** `1AppMarqueo/`  
**Aplicación:** `forestal-pwa/` (versión 3.55 · formato de datos v5 · caché `controlforestal-v103`)  
**Carácter:** herramienta independiente de apoyo. **No es un formato oficial de la SEMARNAT ni SiMarFor.**

---

## 1. Contenido de esta carpeta

| Archivo | Para qué sirve |
|---|---|
| `PASO-A-PASO-IMPLEMENTACION.md` | Implementación completa: local, GitHub Pages, Supabase, autorización, importación, validación, campo e informes |
| `MEMORIA-GESTION.md` | Memoria técnica y de gestión del flujo, modelo de datos, reglas y verificación |
| `GUIA-DE-USO-Control-Forestal-MX.pptx` | Guía visual de 35 diapositivas para capacitación (v3.55) |
| `GUIA-DE-USO-Control-Forestal-MX.pdf` | La misma guía en PDF, para abrir sin PowerPoint |
| `INFORME-MRV-SEMARNAT.md` | Estructura y criterios del informe MRV |
| `DESPLIEGUE-GITHUB-SUPABASE.md` | Publicación en GitHub Pages y configuración de Supabase |
| `MIGRACION-VERCEL.md` | Publicación en Vercel, función `/api/descargar-resolutivo` y endurecimiento con Supabase |
| `ANEXO-CAMPOS-IMPORTACION.md` | Campos y alias para KML, KMZ, SHP y GeoJSON |
| `MODULO-BIODIVERSIDAD.md` | Módulo Biodiversidad: fauna e indicios por rodal, campos, tablero de riqueza, Shannon/Pielou, filtros, CSV, guía de 26 fichas, identificador guiado, territorio (DMS/UTM, pisos, regiones y cuencas), NOM-059 2026, permisos, sincronización y límites |
| `MODULO-NOM-059.md` | NOM-059-SEMARNAT-2026: norma amigable (categorías, MER, texto íntegro y 362 referencias), Lista de 2,759 taxa, ficha NOM, match territorial GBIF, 21 fichas regionales y cruce con la Guía |
| `MODULO-GPS-CAMPO.md` | GPS de campo en el menú Mapa: pestaña GPS, coordenadas Geo/DMS y UTM, tracks, superficies, puntos, formularios, ficha imprimible, GPX/GeoJSON/CSV y tabla Supabase `rodal_gps_registros` |
| `MODULO-GUIA-AMBIENTAL.md` | Guía ambiental offline: Restauración ambiental (LGPEJA 2026, 26 obras CONAFOR, checklist y acciones anotables), Agua (NOM vigentes, lectura de manantiales) y Pastoreo forestal (bosques templados, UGM y carga animal) |
| `MODULO-PERMISO-MODIFICACION.md` | Importación de permisos de modificación al programa de manejo (formato SEMARNAT 2024): campos nuevos, anualidades, vértices, protección, reforestación, SQL y pruebas |
| `MODULO-USUARIOS.md` | Control de usuarios en Supabase para acceso desde cualquier equipo: login usuario/correo, `rodal_perfiles`, espejo local cifrado sin conexión, panel admin con `admin-usuario`, migración de cuentas locales, roles, predios y RLS/RPC, pruebas |\n| `MODULO-MANEJO-FORESTAL.md` | Manejo forestal del rodal: método y tratamiento silvícola, catálogo de métodos (MMOBI, MDS, SICODESI, SICOSUP…), selección con ejemplos e ilustraciones, resumen de Guía, informe y sincronización |
| `MODULO-SIBIFOR.md` | Módulo SiBiFor (desde Guía, vinculado al marqueo): UMAFOR del predio, 16 modelos Vf/Vta de la UMAFOR 1005, campos por UMAFOR, fórmulas, validaciones, selección en Marqueo, cita y límites |
| `MODULO-GEOPORTAL.md` | Geoportal de capas de polígonos: Ellipsis Drive, PostGIS/Supabase + QGIS, Predios importados, roles, descarga GeoJSON y actualización en segundos |
| `MODULO-MARQUEO-SANIDAD.md` | Menú Marqueo (predio, anualidad, rodales autorizados, ruta GPS con distancia y rumbo), fotografía de evidencia de fauna y ficha de sanidad forestal CONAFOR |
| `PROCEDIMIENTO-INCORPORACION-CUADROS-NOM.md` | Propuesta para incorporar los Cuadros 3 y 6 de la NOM: análisis de datos, vinculación por rodal, modelo `rodal.nom`, conciliación, visualización en campo y fases |
| `plantilla_rodales.csv` | Plantilla de columnas para preparar atributos |
| `plantilla_rodales_shp.zip` | Plantilla shapefile real con 3 rodales de ejemplo en WGS84 para estandarizar la importación |
| `LEEME-plantilla.txt` | Instrucciones y campos DBF de la plantilla shapefile |
| `README-APP.md` | Manual técnico y funcional de la aplicación |
| `supabase/geoportal-postgis.sql` | Script opcional para habilitar PostGIS, columna `geom` con índice GIST y trigger `geom ↔ geom_geojson` para editar capas en QGIS |
| `supabase/schema.sql` | Tablas, RLS de solo lectura, roles, sincronización con revisión, `rodal_estado_meta` y vistas |
| `supabase/functions/descargar-resolutivo/index.ts` | Edge Function que descarga el PDF oficial del QR con JWT y lista blanca de `semarnat.gob.mx` |
| `supabase/functions/admin-usuario/index.ts` | Edge Function que crea, actualiza, restablece contraseña y elimina cuentas de acceso en Supabase Auth, `rodal_perfiles` y `rodal_miembros` |
| `supabase/carga_autorizacion_quebrada_cebollas.sql` | Carga del oficio de ejemplo |

> La fuente de estos documentos está en la carpeta raíz del proyecto. Esta carpeta es una
> copia fechada para entregar o archivar.

> **Novedades de la versión 3.55:** el **Panel de control de usuarios** agrega el botón directo **Predios** en cada fila de usuario no administrador (nube y local) para marcar sus predios sin editar toda la cuenta; en Supabase guarda con `rodal_miembro_actualizar` (`p_todos=false`). Si el usuario es **Administrador** o **root** ve todos los predios por diseño: no muestra el botón y la edición avisa que debe cambiarse el rol a Responsable Técnico o Auxiliar para asignar predios concretos. Detalle en `MODULO-USUARIOS.md`.\n>\n> **Novedades de la versión 3.54:** se agregan los **criterios de conservación y protección por predio**: después de **Validar rodales** se cargan **dos KML/KMZ separados**, **Atributos de Alto Valor de Conservación (AVC)** y **Franjas de protección** (polígonos, líneas o puntos). La app detecta si un criterio está **dentro del rodal o a ≤ 50 m** (buffer) y al abrir el **marqueo** muestra el aviso **Aplicar criterios de Conservación y Protección** con tipo, nombre y distancia; el aviso no bloquea la captura. Los criterios se guardan en `p.criterios` y viajan en el respaldo local y la nube, sin cambios SQL. Detalle en `MODULO-CRITERIOS-CONSERVACION.md`.\n>\n> **Novedades de la versión 3.53:** se agrega el **análisis de uso del suelo y vegetación por predio** desde una capa vectorial de **Ellipsis Drive** (o PostGIS): en **Mapa → Geoportal** activa **Usar esta capa para el resumen de uso del suelo y vegetación por predio**; la app descarga los polígonos, los **recorta con el polígono del predio** (`polygon-clipping`, MIT), muestra en la ficha el resumen por categoría (ha y %), cobertura, descarga del **recorte GeoJSON** y **resumen CSV**, y dibuja el recorte en el mapa del predio. Caché offline; capas raster usar vectorial o WMS. Detalle en `MODULO-USO-SUELO.md`.\n>\n> **Novedades de la versión 3.52:** se rediseña el **control de usuarios y predios**. Admin y root ven todos los predios, cargan nuevos y los asignan desde el panel o desde la ficha del predio (**Asignar usuarios**). Los usuarios nuevos inician **sin acceso a los predios de la nube** (sin casilla “Todos los predios”): solo ven los que crean —asignados a su cuenta y subidos automáticamente a la nube— y los que el administrador les asigne. El Auxiliar puede crear y editar predios propios; en predios asignados ajenos solo modifica rodales/marcas. Actualizar `supabase/schema.sql` v3.52 y redesplegar la Edge Function `admin-usuario`. Detalle en `MODULO-USUARIOS.md`.\n>\n> **Novedades de la versión 3.51:** la importación de oficios reconoce **varios polígonos separados dentro de un mismo predio** (encabezados `Polígono 1`, `Polígono A`, reinicio de numeración o vértice de cierre repetido). Cada polígono conserva su nombre, vértices y superficie, se agrupa en un `MultiPolygon` ligado al mismo predio, se lista en la ficha y la vista, se dibuja con color propio en el mapa y se exporta como `Placemark` independiente en el KML. `supabase/schema.sql` agrega `poligonos` a `rodal_autorizaciones` y `poligono` a `rodal_autorizacion_vertices` (actualizar `rodal_sync`, vista y `authSQL`). Detalle en `MODULO-PERMISO-MODIFICACION.md`.\n>\n> **Novedades de la versión 3.50:** la importación **QR → PDF** reconoce el **permiso de modificación al programa de manejo** (formato SEMARNAT 2024): portada, oficio y autorización original, fechas de solicitud/dictamen, tipo de aprovechamiento y modificación, método o sistema de manejo, 65 anualidades sin guiones, 191 vértices UTM de varias páginas, especies, protección, acordonamientos, reforestación por año y condicionantes; agrega campos nuevos a ficha, vista y SQL (`schema.sql` actualizado). Los datos que el formato no contiene quedan vacíos y el formato anterior se conserva. Detalle en `MODULO-PERMISO-MODIFICACION.md`.
>
> **Novedades de la versión 3.49:** **18 esquemas SVG propios** hacen más ilustrativas la **Guía** y **Biodiversidad**: 11 en Guía ambiental (restauración, agua y pastoreo) y 7 en Biodiversidad (registro, identificador guiado, ficha, UTM, pisos altitudinales, categorías NOM-059 y MER). Cada figura tiene **Ampliar** en hoja con desplazamiento horizontal; todo es offline. Se conservan las 10 figuras originales de la Guía y las 26 ilustraciones de especies. Detalle en `MODULO-GUIA-AMBIENTAL.md` y `MODULO-BIODIVERSIDAD.md`.
>
> **Novedades de la versión 3.48:** el **Geoportal** corrige la importación de predios (la capa **Predios importados** permanece activa, encuadrada y sin duplicarse al publicarse en Supabase, refrescar o recargar) y las **capas WMS** se agregan **visibles y activas por defecto** (se pueden ocultar y volver a mostrar; siguen sin ser descargables). La **Guía** suma **Restauración ambiental** (LGPEJA 2026, 26 obras de conservación de suelos del Manual CONAFOR 2023 y acciones anotables), **Agua** (NOM vigentes, lectura de manantiales, señales y buenas prácticas) y **Pastoreo forestal** (manejo de ganado en bosques templados, UGM y regeneración). Checklists y acciones se guardan sin conexión y se exportan a CSV. Detalle en `MODULO-GEOPORTAL.md` y `MODULO-GUIA-AMBIENTAL.md`.
>
> **Novedades de la versión 3.47:** **GPS de campo** agrega **Ir a coordenada (Go To)** con entrada en **geográficas decimales**, **DMS** o **UTM con zona y región/hemisferio**; muestra dirección, rumbo, distancia y guía, dibuja marcador y línea en el mapa GPS y añade **brújula** del dispositivo (permiso en iOS) para orientar la rosa y la aguja hacia el destino. El destino persiste al recargar. Detalle en `MODULO-GPS-CAMPO.md`.
>
> **Novedades de la versión 3.46:** el geoportal suma **Importar predios** para cargar los predios y rodales ya existentes en la capa **Predios importados** (y publicarlos en Supabase/PostGIS) y el **Catálogo WMS** con 23 capas públicas de **INEGI**, **SEMARNAT** y **CONAFOR/IDEFor** (uso de suelo, marco geoestadístico, zonificación forestal, ANP, ecorregiones, erosión, incendios, etc.) que el administrador agrega con un clic. También permite configurar capas WMS manualmente. Las capas WMS son en línea, se solicitan en EPSG:4326 y no se descargan como GeoJSON; los demás roles solo las consultan. Detalle en `MODULO-GEOPORTAL.md`; ejecutar `supabase/schema.sql` v3.46.
>
> **Novedades de la versión 3.45:** se agrega el **Geoportal de capas de polígonos** en **Mapa → Geoportal** para consulta en campo. Solo el administrador/root configura capas; los demás roles visualizan y descargan GeoJSON de las capas permitidas. Soporta capas **PostGIS/Supabase** editables directamente desde **QGIS**, capas vectoriales de **Ellipsis Drive** por API v3 con token y la capa local del sistema **Predios importados**, que se crea/llena al importar KML/SHP/GeoJSON y se publica en Supabase para QGIS. La app refresca cada 4 s (Ellipsis cada 30 s), usa caché offline y conserva el bloqueo de marqueo por GPS. En **Marqueo → Rodales autorizados** se agrega **Zoom** por rodal y **Zoom al rodal** en la tarjeta destino; el **filtro del mapa** hace zoom a los rodales filtrados y agrega botón **Zoom** en el panel. Detalle en `MODULO-GEOPORTAL.md`; ejecutar `supabase/schema.sql` v3.45 y, para QGIS/PostGIS, `supabase/geoportal-postgis.sql`.
>
> **Novedades de la versión 3.44:** el popup del rodal en el mapa general agrega **Zoom al rodal** y **Consultar**; **Abrir marqueo** sigue bloqueado sin GPS activo o fuera del rodal. **Consultar** abre la ficha en **modo consulta sin captura**, con controles bloqueados y **Activar captura** solo con GPS dentro del rodal. En el mapa del rodal de la captura de marqueo, el polígono muestra una etiqueta al señalarlo y al tocarlo abre su ficha con avance, superficie, anualidad, tratamiento y botones **Zoom al rodal**, **Consultar** y **Mapa**.
>
> **Novedades de la versión 3.43:** la captura de marqueo se optimiza en ambos modos: **Resumen de libreta** muestra la matriz editable a la izquierda y el mapa del rodal a la derecha en mitades; **Árbol por árbol** agrega abajo una **matriz automática de captura** con el resumen en vivo de lo marcado y un botón **Guardar / editar desde la matriz**; en ambos casos la vista se desplaza hacia abajo para mostrar a todo el ancho el cálculo de volumen, sanidad y manejo. Versión 3.43, caché `controlforestal-v91`; sin cambios SQL.
>
> **Novedades de la versión 3.42:** se crea la cuenta **root**, nivel superior al administrador. En cada dispositivo se siembra la cuenta local `root` (contraseña inicial `marqueo1`, cambiable) que controla todas las cuentas locales, incluidas las de administrador; las cuentas root solo pueden ser modificadas por root. En Supabase, un administrador puede crear la primera cuenta con rol Root; después solo root crea o modifica cuentas root. Al iniciar sesión como root en cualquier dispositivo se muestra el **Gobierno global de cuentas** para listar, restablecer contraseña, activar/desactivar o eliminar cuentas de todos los espacios (con protección de propietarios con datos). Versión 3.42, caché `controlforestal-v90`; requiere ejecutar `supabase/schema.sql` v3.42 y redesplegar la Edge Function `admin-usuario`.
>
> **Novedades de la versión 3.41:** la **captura en campo del marqueo** se rediseña: modo de captura arriba; teclado de diámetros y alturas a la izquierda con desplazamiento propio; barra de avance vertical al centro (porcentaje, volumen y árboles); mapa del rodal a la derecha ocupando el alto disponible. Versión 3.41, caché `controlforestal-v89`; sin cambios SQL.
>
> **Novedades de la versión 3.40:** el mapa de **GPS de campo** usa un puntero de precisión (crosshair) en lugar de la mano/pan y, al activar el GPS, hace zoom automático sobre la posición actual (nivel 17), respetando después el zoom manual. Versión 3.40, caché `controlforestal-v88`; sin cambios de esquema respecto a v3.39.
>
> **Novedades de la versión 3.39:** solo el administrador y los usuarios con predios asignados o creados por ellos pueden actualizar o sincronizar. El Responsable Técnico que da de alta un predio queda autorizado y asignado a él; el creador conserva acceso. En **Ajustes → Nube** el admin ve al último usuario que actualizó o sincronizó (nombre, usuario, correo, rol, fecha, dispositivo y predios del cambio) y recibe un aviso antes de reemplazar la nube; la ficha del predio muestra quién lo dio de alta y quién lo actualizó por última vez. Versión 3.39, caché `controlforestal-v87`; ejecuta `supabase/schema.sql` v3.39.
>
> **Novedades de la versión 3.38:** la pestaña **GPS de campo** integra un **mapa fijo** con capas Satélite, Calles y Terreno (curvas de nivel) y **dibujo manual de polígonos, líneas y puntos** directamente en el mapa, además de la grabación GPS dibujada en vivo. La **captura manual de marqueo** del rodal muestra un **mapa del rodal fijo** (satélite/curvas, GPS en vivo y marcas georreferenciadas) y un panel de captura compacto desplazable debajo. Versión 3.38, caché `controlforestal-v86`; sin cambios de esquema SQL.
>
> **Novedades de la versión 3.37:** el menú **Mapa** agrega la pestaña **GPS de campo** para usar el dispositivo como GPS forestal: coordenadas **geográficas (decimal y DMS)** y **UTM**, precisión, altitud, velocidad y rumbo; **tracks** con distancia/tiempo, **superficies** por polígono en hectáreas y perímetro, **puntos GPS**, **formularios de campo** con datos forestales, **ficha imprimible/HTML**, exportación **GPX/GeoJSON/CSV** y capas en el mapa. Todo se guarda sin conexión y se sincroniza en Supabase (`rodal_gps_registros`). Versión 3.37, caché `controlforestal-v85`.
>
> **Novedades de la versión 3.36:** el **control de usuarios pasa a Supabase** para que las personas ingresen **desde cualquier equipo**. La pantalla de ingreso pide **usuario o correo** y contraseña: la app resuelve el correo con `rodal_usuario_email()`, autentica en **Supabase Auth** y obtiene rol, espacio, predios y estado activo con `rodal_acceso_actual()` y la tabla **`rodal_perfiles`**. El **panel de control de usuarios** (`#cloud-users-card`) crea, edita, desactiva, restablece contraseña y elimina cuentas mediante la Edge Function `admin-usuario` (`crear`, `actualizar`, `password`, `eliminar`), y permite **migrar cuentas locales pendientes**. Tras el primer acceso en un dispositivo se guarda un espejo local PBKDF2 para entrar **sin conexión**; las cuentas desactivadas o retiradas quedan bloqueadas en línea. Requiere ejecutar el `supabase/schema.sql` actualizado y desplegar `admin-usuario`. Versión 3.36, caché `controlforestal-v84`.
>
> **Novedades de la versión 3.35:** el **panel de control de usuarios** queda dedicado únicamente a los accesos locales a la aplicación (cabecera de administrador, 4 indicadores, botón **Crear nuevo usuario** con formulario desplegable, búsqueda, filtros y tarjetas). La **nube y Supabase** se configuran solo en **Ajustes → Nube** y son exclusivas del administrador: la pestaña se oculta a otros roles y las acciones de nube quedan bloqueadas. Se conservan privilegios, predios y seguridad actuales. `app.js?v=3.35`, `styles.css?v=3.35`; caché `controlforestal-v83`; sin cambios de esquema.\n>\n> **Novedades de la versión 3.34:** **Ajustes → Datos → Caminos para ruta sin conexión** permite descargar previamente las vías OpenStreetMap (Overpass) de cada predio a IndexedDB; sin internet la ruta al rodal más cercano se calcula por esos caminos con Dijkstra en el dispositivo (polilínea, distancia, tiempo y rumbo reales), con descarga/actualización/borrado y aviso si falta el grafo. `rutas-offline.js` se precachea; `app.js?v=3.34`, `styles.css?v=3.34`; caché `controlforestal-v82`; sin cambios de esquema.\n>\n> **Novedades de la versión 3.33:** **Ajustes** se organiza en 5 pestañas (General, Marqueo, Datos, Nube y App) y el **panel de usuarios** gana indicadores, búsqueda, filtros y tarjetas táctiles. La **ruta al rodal más cercano** se traza por vías de comunicación con OSRM/OpenStreetMap (distancia y tiempo reales, geometría en el mapa, caché local y botón Recalcular), con respaldo de línea directa y aviso sin conexión. `app.js?v=3.33`, `styles.css?v=3.33`; caché `controlforestal-v81`; sin cambios de esquema.\n>\n> **Novedades de la versión 3.32:** el **Informe MRV** agrega el botón **Exportar Excel** y descarga un libro `.xlsx` real, sin conexión, con una hoja por cada sección del informe (portada, datos generales, volumen autorizado, matriz, gráficas, MRV, croquis, sanidad, autorización y anexos) más una hoja **Índice**. Incluye tablas, indicadores, textos, firmas, datos de gráficas, estilos, celdas combinadas y números. Funciona para rodal, marqueo parcial, anualidad y consolidado por anualidades. `informe-xlsx.js` se precachea con JSZip; `app.js?v=3.32`, `styles.css?v=3.32`; caché `controlforestal-v80`; sin cambios de esquema.\n>\n> **Novedades de la versión 3.31:** el **panel de control de usuarios** queda reservado a administradores y permite registrar usuarios locales con contraseña cifrada PBKDF2-SHA256, asignar rol y **predios**, editar, desactivar, eliminar (con protección del último administrador), restablecer contraseñas y consultar la bitácora. Los no administradores solo ven sus predios asignados. En Supabase se agregan `rodal_miembro_predios`, `predios_todos`, RLS/RPC filtradas por predio y la Edge Function `admin-usuario`; `usuarios.js` se precachea; `app.js?v=3.31`, `styles.css?v=3.31`; caché `controlforestal-v79`. Detalle en `MODULO-USUARIOS.md`.\n>\n> **Novedades de la versión 3.30:** la **Guía → Manejo forestal** incluye **15 esquemas SVG** (`manejo-arte.js`): uno por cada uno de los 11 tratamientos y un **apartado específico de la corta de selección** (>80 % de los predios forestales) con semáforo de decisión, ejemplo de 8 árboles, estructura De Liocourt, selección en grupos, criterios de SiPlaFor y errores frecuentes. El **popup del mapa** del rodal muestra **Tratamiento silvícola** y la **captura del marqueo** se optimiza con especies/diámetro/altura visibles en la primera pantalla y tarjetas de apoyo después. `manejo-arte.js` se precachea; `app.js?v=3.30`, `styles.css?v=3.30`; caché `controlforestal-v78`; sin cambios de esquema.
>
> **Novedades de la versión 3.29:** la aplicación se llama ahora **Control Forestal MX · Sistema de Trazabilidad para el marqueo de arbolado** (se conservan las claves internas `rodal.*`). Cada rodal guarda su **manejo forestal**: `metodoManejo` (MMOBI, MDS, SICODESI, SICOSUP, SISISE, SISCOMA, mixto u otro) y `tratamientoSilvicola` (selección, regeneración con árboles padres, liberación con preaclareo, aclareos 1.º–4.º, saneamiento, matarrasa, no corta u otro), con ayuda de qué marcar y qué dejar en el formulario, tarjeta del rodal, listado e informe. La **Guía** tiene ahora cinco pestañas y suma **Manejo forestal** con el resumen de SiPlaFor, métodos y tratamientos aplicados en México, citando el Manual CONAFOR (2017), SiPlaFor v2.0 (2015) y NOM-152-SEMARNAT-2006. `manejo-forestal.js` se precachea; `app.js?v=3.29`, `styles.css?v=3.29`; esquema aditivo (`rodal_rodales.metodo_manejo`, `tratamiento_silvicola`); caché `controlforestal-v77`.
>
> **Novedades de la versión 3.28:** el módulo **SiBiFor** se mueve de **Ajustes** a la
> cuarta pestaña de **Guía** y se vincula al **cálculo del volumen del arbolado marcado**.
> Al guardar el predio con su límite, la app identifica su **UMAFOR** con la capa
> geográfica UMAFORES_2013 (`umafor-geo.js`, 224 polígonos) y guarda `umafor`,
> `umaforNombre`, `umaforEntidad` y `volModo`. La ficha del predio y **Marqueo** muestran
> la UMAFOR, los modelos disponibles y el selector **Fórmula + coeficiente** / **Modelos
> SiBiFor**; cada árbol y la matriz de libreta usan el modelo de la UMAFOR y la especie
> capturada (Vf de fuste; si no hay, Vta total; si no hay coincidencia, fórmula con
> coeficiente y aviso) y al cambiar de modo se recalculan las marcas. Incluye los **16
> modelos Schumacher-Hall Vf/Vta de la UMAFOR 1005** “Santiago Papasquiaro y Anexos”
> (8 especies; Quiñonez-Barraza, INIFAP 2015) sembrados una sola vez. El informe
> (`informe.html`) y las exportaciones usan el modo del predio. `umafor-geo.js` y
> `guia-arte.js` se precachean; `app.js?v=3.28`, `styles.css?v=3.28`. Esquema aditivo:
> `rodal_predios.umafor`, `umafor_nombre`, `vol_modo`; `rodal_marcas.especie`. Caché
> `rodal-v76`.
>
> **Novedades de la versión 3.27:** la **Guía de campo** suma **10 ilustraciones y
> diagramas SVG de apoyo** offline (`guia-arte.js`): flujo de trabajo, avistamiento vs.
> indicio, formulario de fauna anotado, tipos de indicio, fotografía correcta/incorrecta,
> metodologías CONAFOR, cálculo de incidencia (12 de 50 = 24 %), escala de severidad,
> signos y síntomas, y tres tomas fotográficas del daño. Se muestran en las pestañas
> Guía general (1), Registro de fauna (4) y Sanidad forestal (5), con título y pie.
> `index.html` carga `guia-arte.js` antes de `app.js` y el service worker lo precachea.
> Caché `rodal-v75`; sin cambios de esquema.
>
> **Novedades de la versión 3.26:** el menú **Marqueo** inicia únicamente con la
> **selección del predio** y solo después despliega la información en orden (predio →
> anualidad → rodales autorizados → ruta); si no hay predio elegido no muestra información
> ni activa el GPS. **Guía** agrega las pestañas **Registro de fauna** y **Sanidad
> forestal**, con explicación detallada del llenado de cada formulario para el personal de
> campo. En **Biodiversidad → Registros** primero se selecciona el **predio** y solo
> entonces se muestran sus registros, métricas, filtros y CSV. Caché `rodal-v74`; sin
> cambios de esquema.
>
> **Novedades de la versión 3.25:** el **resumen del predio** muestra, después de la tarjeta
> de autorización, el **Polígono autorizado** (superficie del polígono, superficie oficial,
> vértices, datum/zona, botones **Ver en el mapa**, **Descargar KML** y **Mapas del área**)
> y **Origen y trazabilidad** (origen, resolutivo, fecha de carga y vértices). La barra
> principal agrega el menú **Marqueo** (seis accesos: Predios, Marqueo, Mapa,
> Biodiversidad, Guía, Ajustes), que vincula predio, anualidad y rodales autorizados;
> activa el GPS, calcula el **rodal más cercano** y muestra **distancia y rumbo**, con
> ruta trazada en el mapa (línea directa al punto más cercano, etiqueta y tarjeta de
> seguimiento). **Iniciar marqueo** solo se habilita con el GPS dentro del rodal. La fauna
> incorpora **fotografía de evidencia** (captura, vista previa, miniatura, visor; campo
> `foto`, columna `foto_evidencia` en CSV y `rodal_fauna.foto` en Supabase). Dentro del
> marqueo se agrega la pestaña **Sanidad** con fichas de campo alineadas a las
> metodologías de plagas y enfermedades forestales de CONAFOR (agente, hospedante,
> metodología, sitios, árboles evaluados/afectados, incidencia calculada, severidad,
> defoliación, síntomas, evidencia, acción, GPS y foto opcional; `r.sanidad`, CSV,
> informe y tabla `rodal_sanidad`). Caché `rodal-v73`; sin cambios de esquema para los
> datos existentes (solo adiciones).
>
> **Novedades de la versión 3.24:** el panel **Filtros** del mapa principal queda ordenado
> **Predio → Anualidad → Rodal** (después Estado y búsqueda). Al elegir un predio, el selector
> Rodal muestra solo sus rodales y, al elegir una anualidad, se limita a los de ese año;
> con «Todos los predios» y «Todas» el selector Rodal agrupa los rodales por predio. Cada vez
> que se aplica un filtro (Predio, Anualidad, Rodal, Estado o búsqueda) el mapa hace **zoom
> automático** a los rodales visibles; si los filtros cambian mientras el mapa se anima, se
> detiene la animación anterior y se aplica el nuevo encuadre. **Limpiar** restablece todos
> los filtros. En el mapa abierto desde un predio, el Predio aparece fijo y Rodal solo lista
> los de ese predio. También se reforzó la **lectura del QR en iPhone**: la cámara muestra
> la vista previa en cuanto obtiene el permiso, espera frames reales (sin depender de la
> promesa `play()`), escanea cuadros reducidos y carga jsQR en paralelo; la pestaña **Imagen**
> permite foto, galería o captura (sin forzar solo la cámara), reduce fotos grandes antes de
> leer el QR, soporta PNG transparentes y permite volver a elegir la misma imagen. Caché
> `rodal-v72`; sin cambios de esquema.
>
> **Novedades de la versión 3.23:** el panel **Filtros** del mapa principal incorporó la
> jerarquía **Predio → Rodal**: primero se elige el predio (o «Todos los predios») y luego
> un rodal de ese predio. Con «Todos los predios» el selector Rodal agrupa los rodales por
> predio; al cambiar de predio se limpia el rodal; **Limpiar** restablece todos los filtros.
> Caché `rodal-v71`; sin cambios de esquema.
> **Novedades de la versión 3.22:** si la cámara seguía fallando en un dispositivo con la app
> instalada o abierta antes, la corrección ahora sí llega: `index.html` referencia
> `app.js?v=3.22`, el service worker precachea esa URL y sirve el código primero por red
> (caché `rodal-v70`). En la pestaña **Cámara** el estado y la ayuda de permisos aparecen
> **arriba del video**; se avisa cuando la app está dentro de un marco (con enlace para abrirla
> en pestaña nueva); se comprueba la reproducción real del video (`PlaybackError` con mensaje
> propio) y se mantienen los reintentos de cámara, la liberación al cerrar la hoja y las
> instrucciones para Chrome/Edge y Safari/iPhone. Sin cambios de esquema.
>
> **Novedades de la versión 3.21:** se corrigió el flujo de la **cámara para escanear el QR**.
> La hoja de carga libera la cámara al cerrarse o cambiar de pestaña (antes podía quedar
> ocupada y fallar el siguiente intento), el permiso se solicita conservando el gesto del
> usuario (Safari/iOS), se reintenta con otra configuración de cámara si la primera falla y
> se muestran instrucciones claras cuando el permiso está bloqueado (Chrome/Edge y
> Safari/iPhone), cuando la app no está en HTTPS/localhost, cuando no hay cámara o cuando
> otra aplicación la está usando. jsQR se carga una sola vez y las pestañas Imagen, PDF y
> Texto siguen disponibles. Caché `rodal-v69`; sin cambios de esquema.
>
> **Novedades de la versión 3.20:** las **Especies del oficio** ahora también aparecen en el
> **Control de la clave** del año que corresponda (2026 o la anualidad elegida en el filtro de
> rodales) y en la tabla principal del **Resumen por anualidad** (columna Especies del
> oficio). El control por Especie incluye **Oficio, Asignado, Marcado, Falta, Árboles,
> Avance y Estado**; el asignado usa el cupo capturado por Especie si existe y, si el rodal
> se capturó por grupo base, lo distribuye entre las Especies de ese grupo según su volumen
> autorizado en el oficio de la anualidad. El mismo desglose aparece en el detalle de la
> anualidad, la ficha de la autorización, los informes comparativo, por anualidad y por rodal
> y en el editor de resumen. Incluye prueba automática del procedimiento completo. Caché
> `rodal-v68`; sin cambios de esquema.
>
> **Novedades de la versión 3.19:** la autorización del oficio SEMARNAT guarda ahora **todas las
> Especies del campo Especie** de sus anualidades (`especiesAnualidad`), con su volumen por
> clave y su grupo base (Pino, Otras coníf., Hojosas): en el resolutivo de ejemplo se
> registran Juniperus spp., Otras hojosas (→ Hojosas), Pinus muerto (→ Pino), Pinus spp. y
> Quercus spp. Esas Especies son las que **abren el marqueo** (chips por especie con el cupo
> del oficio para la anualidad del rodal) y el **desglose de todos los resúmenes por
> anualidad**: resumen y control de la clave en la ficha del predio, ficha de la autorización,
> pestaña Resumen (Por especie), informes comparativo, por anualidad y por rodal (con su
> editor de resumen), y CSV. Cada marca y fila de libreta guarda especie + grupo base; la
> matriz Ø × altura usa las Especies del oficio. Sin cambios de esquema; caché `rodal-v67`.
>
> **Novedades de la versión 3.18:** se corrigió la importación del oficio SEMARNAT
> desde **QR, imagen, PDF o texto** para que capture **toda** la información del
> resolutivo. La tabla del predio se lee por columnas aunque el titular ocupe varios
> renglones; los vértices UTM con decimales de los oficios recientes (por ejemplo, los
> 14 vértices del resolutivo `OR-130/AR/0827/2026` de la Comunidad Lobos y Pescaderos,
> Tepehuanes, Durango) forman el **polígono del oficio**, que se guarda como límite del
> predio y se dibuja en el mapa (32,229.99 ha calculadas sobre los vértices UTM); se
> completan oficio, bitácora, fecha, vigencia, turno, ciclo, sistema, método,
> superficies, volumen, responsable, registro forestal, martillo, monograma, código,
> especies (tolera “Pinus, arizonica” y “Pimus durangensis”) y normas. Al reimportar
> sobre un predio existente, el polígono del oficio tiene prioridad si el límite estaba
> vacío o también era del oficio (se respeta el límite de archivo o capturado a mano);
> la tarjeta de la autorización ofrece **Reimportar oficio** y el predio muestra el
> número de oficio y el total del oficio en el resumen por anualidad. Sin cambios de
> esquema; caché `rodal-v66`.
>
> **Novedades de la versión 3.17:** **Biodiversidad** suma la cuarta sub-pestaña
> **NOM-059** (la barra queda **Registros, Guía, Territorio y NOM-059**). Incluye la
> **NOM-059-SEMARNAT-2026** en formato amigable: las 4 categorías de riesgo con conteos y
> regla de asignación (E 47, P 599, A 943, Pr 1,170), cómo se integra la Lista, los dos
> métodos MER (Anexos I y II), los cambios de la edición 2026, texto completo de los 12
> apartados, 21 definiciones, tabla del Anexo II, **362 referencias** con buscador,
> considerandos y prefacio. La Lista 2026 completa (**2,759 taxa**, 1,620 endémicas) se
> explora con búsqueda sin acentos, filtros por grupo, categoría, entidad y endemicidad,
> y fichas con taxonomía, sinónimos, nombres comunes, UICN global, **zonas con registros
> públicos GBIF en México** (Chihuahua 368, Durango 366, Sinaloa 364 especies), **referencias
> de la NOM**, **21 fichas regionales ampliadas** y alta precargada de avistamiento. La
> vista **Zonas** hace el **match territorial** por entidad con regiones/ANP de
> referencia y cruza la **Guía de 26 especies** con la Lista 2026 (7 de especie, 9 solo
> subespecie o población, 10 no listadas). Los datos viven en `nom059-2026-norma.js` y
> `nom059-2026-especies.js` y en la caché `rodal-v65`; no cambian el esquema de datos ni
> Supabase. Las zonas GBIF son apoyo de consulta, no distribución potencial oficial: el
> texto del DOF es la referencia legal. Detalle en `MODULO-NOM-059.md`.
>
> **Novedades de la versión 3.16:** el módulo **Biodiversidad** se amplía con
> información de consulta para el personal de campo en tres sub-pestañas (**Registros**,
> **Guía de especies** y **Territorio**). La **Guía de especies** incluye **26 fichas
> técnicas offline** de aves (8), mamíferos (12) y reptiles (6) comunes de la Sierra
> Madre Occidental (Chihuahua, Durango y Sinaloa), con ilustración SVG esquemática
> propia, claves de identificación, huellas e indicios, ambiente, altitud, actividad,
> dieta, especies similares, notas de campo y estatus orientativo NOM-059 / UICN;
> búsqueda sin acentos, filtros por grupo y ambiente, lectura rápida de 5 tipos de
> indicio, **registro precargado** desde la ficha (avistamiento o indicio) y botón
> **Ficha** en los registros con especie conocida. El **Identificador guiado** hace 5
> preguntas (grupo, tamaño, ambiente, actividad y evidencia, con opción *No estoy
> seguro*) y propone hasta 8 especies probables con confianza y acceso a ficha o alta.
> **Territorio** convierte coordenadas a grados decimales, **DMS** y **UTM 12N/13N**
> (WGS84; zona sugerida según el meridiano 108° W), muestra estados posibles por
> recuadro aproximado, **especies probables por ambiente y altitud**, 6 pisos
> altitudinales, 9 regiones o áreas naturales protegidas de referencia y 9 cuencas
> hidrográficas, con enlaces a las fichas. Guía y Territorio se consultan sin predios ni
> internet. Los datos viven en archivos locales (`biodiversidad-arte.js`,
> `biodiversidad-especies.js`, `biodiversidad-especies-mamiferos.js`,
> `biodiversidad-especies-reptiles.js`, `biodiversidad-geo.js`) y en la caché
> `rodal-v64`; no cambian el esquema de datos ni Supabase. El acervo es orientativo:
> verifica estatus, límites de ANP y coordenadas con las fuentes oficiales. Detalle en
> `MODULO-BIODIVERSIDAD.md`.
>
> **Novedades de la versión 3.15:** la barra principal queda con cinco accesos
> (**Predios, Mapa, Biodiversidad, Guía y Ajustes**). **Biodiversidad** ocupa el lugar
> de SiBiFor como módulo principal y registra **avistamientos e indicios de aves,
> mamíferos y reptiles por rodal** (unidad mínima de manejo), con subtipo de indicio
> (huella, rasgo y signo, restos, piel, heces, otro), especie, cantidad, sexo, edad,
> fecha, hora, nota y **coordenada GPS opcional**. Incluye tablero con Registros,
> Riqueza de especies, Avistamientos e Indicios, riqueza por grupo, **Shannon (H′)** y
> **equidad de Pielou (J′)** por frecuencia de registros, especies más registradas,
> filtros por grupo, tipo, predio, rodal, año y búsqueda, listado agrupado por predio y
> rodal con edición/eliminación, y **CSV filtrado**; los mismos registros se comparten
> con la pestaña **Fauna** del rodal, el respaldo JSON y la sincronización. La captura
> está abierta a todos los roles, incluido Auxiliar de campo. **SiBiFor** se mueve a
> **Ajustes** (ya no está en la barra; al abrirlo la barra marca Ajustes y hay botón
> volver). Supabase amplía `rodal_fauna` (`subtipo`, `cantidad`, `sexo`, `edad`, `hora`,
> `lat`, `lng`, `precision_m`) y el RPC `rodal_sync`; hay que volver a ejecutar
> `schema.sql` en bases existentes. Detalle en `MODULO-BIODIVERSIDAD.md`.
>
> **Novedades de la versión 3.14:** nueva pestaña **SiBiFor** (actualmente accesible solo desde **Ajustes**)
> para capturar, editar y consultar **parámetros biométricos por UMAFOR** con **Chihuahua,
> Durango y Sinaloa** como estados piloto. Soporta **volumen** (Schumacher-Hall:
> `vrtacc`, `vramascc`, `vtacc`, `vrtasc`), **ahusamiento-volumen** (Fang et al. 2000:
> `di`, `disc`, `V`, `vi`) e **índice de sitio** (GADA Chapman-Richards: `IS`, `H2`), con
> calculadora en vivo y validaciones (`d > 7.5 cm`, `0 < p1 < p2 < 1`, `b1 ≠ 0`,
> `t_ref > 0`, `0 ≤ R² ≤ 1`). La clave de UMAFOR debe tener 4 dígitos e iniciar con el
> código del estado; solo se autocompletan los nombres documentados `0801` Casas Grandes
> y `0808` Guadalupe y Calvo. La app **no precarga parámetros oficiales**: advierte que
> las 6,414 ecuaciones oficiales están en el CD-ROM anexo al manual CONAFOR (2018), no
> incluido en el PDF, y solo carga **3 ejemplos del manual** de la UMAFOR 0801 etiquetados
> **ejemplo del manual** (recargables si se eliminan). Admin y Responsable Técnico
> capturan y editan; Auxiliar de campo solo consulta y calcula. Detalle en
> `MODULO-SIBIFOR.md`.
>
> **Novedades de la versión 3.13:** la captura y edición del **Resumen de libreta de campo**
> usa una matriz editable **Ø × altura** por grupo de especie (pestañas Pino / Otras coníf. /
> Hojosas), con conteos por celda y totales en vivo por **fila** (diámetro), **columna**
> (altura), **grupo** y **generales**, volumen del grupo y total y nota de libreta. Al
> guardar, cada celda con conteo se emite como fila de `resumen.filas`, conservando la
> compatibilidad con exportaciones, estadísticas e informes. La misma matriz está en
> **Rodal → Marqueo** (modo resumen), **Resumen → Editar resumen de libreta**,
> **Marqueos → Editar** (en modo árbol solo cambia a resumen si se modifican conteos) y en
> el modal **Editar resumen de libreta** del informe, que valida y guarda en `localStorage`.
>
> **Novedades de la versión 3.12:** al abrir el marqueo de un rodal programado se ofrece
> elegir entre **Árbol por árbol** (captura actual) o **Resumen de libreta de campo**: un
> formulario de filas por grupo, diámetro, altura y número de árboles (más una nota) que
> calcula el volumen en vivo con `(π/4)·(D/100)²·H·f·árboles` (en la versión 3.13 este
> formulario se sustituye por la matriz Ø × altura con los mismos datos). El resumen se guarda en el
> marqueo, se integra a totales, panel, matriz Ø × altura, exportaciones e informe,
> conserva las marcas individuales sin duplicarlas y puede editarse después desde la
> pestaña **Resumen** o desde el propio informe con el botón **Editar resumen de libreta**
> (el modal del informe valida, guarda en `localStorage` y vuelve a renderizar). Los
> rodales **No programado para aprovechamiento** no ofrecen estos modos ni edición forzada.
>
> **Novedades de la versión 3.11:** la descarga directa del PDF del oficio ya no depende de
> Vercel cuando la app está publicada en GitHub Pages: en sitios estáticos usa la Edge
> Function de Supabase `descargar-resolutivo` (o `index`) y, si ninguna función está
> disponible, muestra un aviso claro con **Abrir PDF oficial** e **Ir a la pestaña PDF**
> para cargar el archivo o pegar el texto. En Vercel conserva `/api/descargar-resolutivo`
> como primera opción con respaldo en la Edge Function. La app ya no muestra el error
> “Falta la función /api/descargar-resolutivo en Vercel” desde GitHub Pages.
>
> **Novedades de la versión 3.10:** en el mapa, los rodales **no programados** se dibujan
> debajo de los programados para que un traslape de polígonos no tape el rodal programado:
> al tocar una zona compartida se abre el popup del rodal **programado** (con volumen
> autorizado y anualidad) y no aparece allí la leyenda *No programado para aprovechamiento*.
> El popup de un rodal no programado muestra su volumen autorizado real (antes se mostraba
> fijo en 0 m³) y, al editar un rodal sin anualidad, el formulario conserva **Sin asignar**
> hasta que se elija una clave, sin asignar en silencio la anualidad del predio.
>
> **Novedades de la versión 3.9:** una vez importados los rodales, la ficha del predio
> muestra la **tabla resumen por anualidad** (también disponible en una hoja desde el botón
> de resumen del mapa y desde **Ver resumen** en el aviso de importación) que compara el
> **oficio SEMARNAT** contra los rodales importados en cada clave: oficio (m³ y ha), rodales
> y su superficie, volumen asignado, diferencia, marcado y estado. Al **tocar una anualidad**
> se despliega el resumen de **cada rodal** de esa clave (superficie, autorizado,
> existencias, marcado, árboles, % de cupo, estado y botón **Abrir**), con el avance por
> grupo de especie. El botón **Reporte comparativo por anualidad** genera
> `informe.html?predio=…&anualidades=1` con la tabla comparativa, una sección por anualidad
> y el respaldo de la autorización.
>
> **Novedades de la versión 3.8:** con rodales cargados en el mapa, el límite del predio
> queda como referencia visual (no captura clics ni muestra su popup) y al tocar se abre el
> **popup del rodal** con su información. El botón **Abrir marqueo** del popup solo se
> habilita cuando el **GPS está activo y dentro del polígono del rodal**; se actualiza en
> vivo al entrar o salir del rodal y bloquea la apertura forzada. La tarjeta GPS indica
> *Dentro del rodal* o *Fuera de rodal*. Si el predio aún no tiene rodales cargados, el
> popup del límite sigue mostrando solo nombre, superficie y fuente.
>
> **Novedades de la versión 3.7:** el popup del **Límite del predio** en el mapa queda
> solo informativo (nombre, superficie y fuente), sin el botón **Editar límite**, para evitar
> ediciones accidentales al revisar rodales o el mapa. La edición del límite sigue disponible
> únicamente desde la ficha/edición del predio.
>
> **Novedades de la versión 3.6:** los rodales **sin volumen autorizado y/o sin anualidad
> asignada** se muestran como **No programado para aprovechamiento**: solo referencia en
> listado, mapa (polígono gris discontinuo), popup, ficha e informe, sin controles de
> captura ni de creación/activación de marqueos. Conservan visualización, mapa, resumen,
> fauna, exportaciones e informe, y se pueden editar para asignarles volumen y anualidad y
> habilitar el marqueo. La importación conserva `anualidad = 0` en filas sin año y las
> identifica en la vista previa.
>
> **Novedades de la versión 3.5:** los filtros del mapa ahora son un botón compacto
> **Filtros** con el contador de rodales visibles; al pulsarlo se despliega un panel
> flotante con búsqueda, anualidad, estado y **Limpiar**. El panel inicia cerrado para
> dejar libre la vista del mapa de trabajo y se compacta con **Listo**, al tocar el mapa
> o con `Escape`.
>
> **Novedades de la versión 3.4:** al importar rodales que exceden el volumen autorizado
> ya no se bloquea la carga: la vista previa muestra una **observación**, al confirmar se
> **toma el límite autorizado** escalando proporcionalmente los volúmenes por grupo y
> total, y la importación continúa. El ajuste queda como observación en cada rodal
> (`rodal.observaciones`) y en las notas de la autorización; el informe del rodal y el
> respaldo de la autorización muestran la **Observación** del ajuste. La captura manual de
> rodales conserva el bloqueo de exceso.
>
> **Novedades de la versión 3.3:** el control de la clave, la captura de rodales, la
> importación y el informe usan una tolerancia de 0.5 m³: una diferencia que se muestra
> como 0 m³ ya no bloquea como exceso ni se reporta como faltante.
>
> **Novedades de la versión 3.2:** la plantilla shapefile `plantilla_rodales_shp.zip` incluye
> el campo **`ANUALIDAD`** en cada uno de los 3 rodales de ejemplo (valor `2026`), con su
> `LEEME.txt` interno actualizado; la hoja de importación describe el campo y valida que la
> vista previa lo herede al importar.
>
> **Novedades de la versión 3.1:** importación del shapefile real `pmf_rodal_utm`
> (agrupación por `ANUALIDAD`, remanente del total a otras coníferas, exclusión de filas sin
> volumen, vista previa paginada, clasificación silvícola conservada), respaldo automático en
> **IndexedDB** cuando `localStorage` se llena, sincronización con ruta rápida
> `rodal_estado_meta`, tiempos de espera, reintentos y cambios pendientes, y **listado de
> rodales vinculado al mapa** con filtros compartidos y **Ver en mapa**.

---

## 2. Orden de lectura recomendado

1. **PASO-A-PASO-IMPLEMENTACION.md** — qué hacer y en qué orden.
2. **GUIA-DE-USO-Control-Forestal-MX.pdf** — recorrido visual de la app.
3. **MEMORIA-GESTION.md** — por qué se diseñó así y cómo se verificó.
4. **ANEXO-CAMPOS-IMPORTACION.md** — preparación de los archivos de rodales.
5. **DESPLIEGUE-GITHUB-SUPABASE.md** - publicación y nube.
6. **MIGRACION-VERCEL.md** - publicación en Vercel y función de descarga del PDF.
7. **INFORME-MRV-SEMARNAT.md** - informes y trazabilidad.
8. **MODULO-BIODIVERSIDAD.md** - fauna e indicios por rodal, guía de 26 fichas, identificador guiado, territorio (DMS/UTM, pisos, regiones y cuencas), NOM-059 2026, permisos y límites.
9. **MODULO-NOM-059.md** - NOM-059-SEMARNAT-2026: norma amigable, Lista de 2,759 taxa, ficha NOM, match territorial GBIF, fichas regionales y cruce con la Guía.
10. **MODULO-MANEJO-FORESTAL.md** - manejo forestal del rodal (método y tratamiento), catálogo y guía de campo.
11. **MODULO-SIBIFOR.md** - parámetros biométricos por UMAFOR (desde Guía): campos, fórmulas, validaciones, selección en Marqueo, modelos 1005 y límites.
12. **PROCEDIMIENTO-INCORPORACION-CUADROS-NOM.md** - propuesta para incorporar los Cuadros 3 y 6 de la NOM (no implementada en la versión 3.55).

---

## 3. Implementación en 10 pasos

```text
1. Abrir la carpeta 1AppMarqueo
2. Ejecutar la app en local con Python
3. Publicar en GitHub Pages (opcional pero recomendado)
4. Configurar Supabase (recomendado): ejecutar `schema.sql`, desplegar `admin-usuario` y crear o migrar cuentas con rol Admin, Responsable Técnico o Auxiliar de campo
5. Dar de alta el predio: **Desde oficio SEMARNAT** (QR, PDF o texto) o **Captura manual**, en la misma ficha unificada (datos generales, límite del predio y oficio opcional)
6. Importar el límite del predio en KML/KMZ/SHP/GeoJSON o por vértices; se dibuja en el mapa
7. Importar KML/SHP con número, autorizado y existencias por especie (también el shapefile real `pmf_rodal_utm`, con varias anualidades en una sola operación)
8. Revisar el control de cada clave: la suma de volúmenes no debe exceder el autorizado del periodo
9. Validar los rodales contra la poligonal y vincular el listado con el mapa (**Ver en mapa**)
10. Registrar avistamientos e indicios en **Biodiversidad** durante el recorrido (aves, mamíferos y reptiles por rodal, con GPS opcional), apoyarse en **Guía** (26 fichas, identificador guiado), **Territorio** (coordenadas/DMS/UTM, especies probables, pisos, regiones y cuencas) y **NOM-059** (norma 2026, Lista de 2,759 taxa, ficha NOM con referencias y match territorial), y revisar la riqueza de especies y el CSV
11. Registra en **Editar rodal** el **método de manejo** y el **tratamiento silvícola** del rodal y consulta su resumen en **Guía → Manejo forestal** (con esquemas por tratamiento y el apartado específico de **selección**)
12. Abrir **Guía → SiBiFor** para consultar los 3 ejemplos del manual (0801) y los 16 modelos regionales Vf/Vta de la UMAFOR 1005, o capturar los parámetros oficiales de las UMAFOR que uses; en el predio revisa la UMAFOR detectada y en **Marqueo → Cálculo de volumen** elige **Fórmula + coeficiente** o **Modelos SiBiFor**
13. Descargar mapas offline y marcar en campo (GPS con coordenadas geográficas y UTM)
14. Sincronizar, generar informes, respaldar y archivar
```

> **Trabajo en equipo:** varios técnicos pueden marcar rodales distintos del mismo predio.
> La nube usa una revisión por espacio y una mezcla de tres vías: los cambios distintos se
> combinan y solo se pregunta cuando dos personas cambian el mismo dato. Las tablas son de
> solo lectura vía RLS y la escritura pasa por RPC que validan rol y revisión.
>
> **Acceso:** con Supabase configurado se ingresa con la cuenta de Supabase (usuario o
> correo y contraseña) y la app obtiene rol y predios del servidor; tras el primer acceso en
> un equipo también se puede entrar sin conexión. Sin Supabase o antes de tener perfiles, el
> acceso local de arranque es **`admin`** / **`marqueo1`**. La sesión se cierra desde
> **Ajustes → Mi cuenta** o **Ajustes → App → Cerrar sesión**.

El detalle, comandos y listas de verificación están en `PASO-A-PASO-IMPLEMENTACION.md`.

---

## 4. Datos clave del flujo

- **Número de rodal:** `NUMERO`, `NUM_RODAL`, `No. Rodal`, `RODAL`, `CLAVE`, `ID`.
- **Volumen autorizado por especie:** `VOL_AUT_PINO`, `AUT_OCON`, `AUT_HOJ`, etc.
- **Existencias reales por especie:** `EXIST_PINO`, `EXIST_OCON`, `EXIST_HOJ`, `VOL_REAL_PINO`, etc.
- **Límite del predio:** KML, KMZ, SHP, GeoJSON o vértices; se guarda en el predio, se edita y se muestra en el mapa (su popup es solo informativo; con rodales cargados el límite es referencia visual y al tocar se muestra el popup del rodal).
- **Popup de rodal y GPS:** al tocar un rodal se muestra su información; **Abrir marqueo** solo se habilita cuando el GPS está activo dentro del polígono del rodal (se actualiza en vivo y bloquea aperturas forzadas).
- **Plantilla shapefile:** `plantilla_rodales_shp.zip` con campos `NUMERO`, `NOMBRE`, `ANUALIDAD`, `SUP_HA`, `INTENSIDAD`, `PINO_AUT`, `OCON_AUT`, `HOJ_AUT`, `PINO_REAL`, `OCON_REAL`, `HOJ_REAL`. `ANUALIDAD` es la clave que vincula cada rodal con los marqueos, el control de volumen y los filtros de rodales disponibles.
- **Shapefile real:** `RODAL`, `SUPERFICIE`, `ANUALIDAD`, `VOL_PINO`, `VOL_ENC`, `VOL_TOTAL`, `CLAS_SUP`, `TRAT_SILV`, `SUBCLAS` y `NSUP` se reconocen directamente.
- **Validación:** `dentro`, `parcial`, `fuera`, `sin_autorizacion`.
- **Rodales fuera:** se desactivan por defecto; requieren confirmación explícita.
- **Clave de anualidad:** año de inicio del PERIODO del oficio (ej. `01/07/2026–30/06/2027` → `2026`), editable; agrupa los rodales y controla que la suma de volúmenes no exceda el autorizado del periodo, total y por grupo, con aviso de faltante y bloqueo de exceso.
- **Rodal no programado:** sin volumen autorizado y/o sin anualidad asignada se marca **No programado para aprovechamiento** (solo referencia, sin captura de marqueo).
- **Listado ↔ mapa:** filtros compartidos de anualidad, estado y búsqueda; **Ver en mapa** encuadra y resalta el rodal; en el mapa los filtros se abren desde un botón compacto **Filtros** con panel desplegable.
- **Almacenamiento:** si `localStorage` se llena, el estado se respalda en **IndexedDB** y se hidrata antes del primer render; el modo se muestra en **Ajustes → Aplicación**.
- **Informes:** por rodal, por marqueo parcial y por anualidad (con control de la clave).
- **Biodiversidad:** pestaña principal con cuatro sub-pestañas: **Registros** (fauna por rodal; avistamiento o indicio; subtipos huella/rasgo/restos/piel/heces/otro; especie, cantidad, sexo, edad, fecha, hora, nota y GPS opcional; tablero con riqueza de especies, avistamientos, indicios, Shannon y Pielou; filtros por grupo/tipo/predio/rodal/año/búsqueda; CSV filtrado); **Guía** (26 fichas técnicas offline de aves, mamíferos y reptiles con ilustración propia, rasgos, huellas, hábitat y categoría NOM 2026; búsqueda y filtros; 5 indicios; identificador guiado de 5 pasos); **Territorio** (coordenadas decimales/DMS/UTM 12N y 13N, estados por recuadro, especies probables por ambiente y altitud, 6 pisos, 9 regiones/ANP y 9 cuencas); y **NOM-059** (norma 2026 amigable, Lista de 2,759 taxa, ficha NOM con referencias, 21 fichas regionales y match territorial GBIF por entidad).
- **SiBiFor y UMAFOR:** el módulo vive en **Guía → SiBiFor** (ya no en Ajustes); parámetros por UMAFOR y especie; pilotos Chihuahua (`08`), Durango (`10`) y Sinaloa (`25`); UMAFOR de 4 dígitos que inicia con el estado y nombre autocompletado desde `UMAFORES_2013`; modelos de volumen (Vf fuste / Vta total árbol), ahusamiento e índice de sitio con calculadora; 3 ejemplos del manual de la UMAFOR 0801 etiquetados como demostrativos y 16 modelos regionales Vf/Vta de la UMAFOR 1005 (INIFAP 2015); sin las 6,414 ecuaciones oficiales del CD-ROM anexo. El predio guarda su **UMAFOR** detectada del límite y el modo de cálculo; en **Marqueo** se elige **Fórmula + coeficiente** o **Modelos SiBiFor** de la UMAFOR (la fórmula es respaldo si la especie no tiene modelo).

---

## 5. Aviso de uso

La validación espacial es una comprobación geométrica de punto en polígono sobre los
vértices y el centroide de cada rodal. **No sustituye** una intersección catastral, un
levantamiento topográfico ni la revisión de la autoridad. Los casos limítrofes deben
revisarse en el mapa y cotejarse con el programa de manejo y la autorización vigente.

Los parámetros y resultados de **SiBiFor** son de apoyo técnico: la app no incluye las
6,414 ecuaciones oficiales del CD-ROM anexo al manual CONAFOR (2018) ni parámetros de
Sinaloa; los 3 ejemplos cargados son demostrativos y los 16 modelos de la UMAFOR 1005
provienen del cartel de Quiñonez-Barraza (INIFAP, 2015) para esa UMAFOR. La capa
`umafor-geo.js` es una referencia simplificada de `UMAFORES_2013` (224 polígonos): en
límites dudosos verifica la UMAFOR y captura/valida las tablas oficiales contra la fuente
antes de usarlas en el programa de manejo o en el marqueo.

El módulo **Biodiversidad** es una herramienta de registro de campo: la lista de especies
del datalist es una ayuda (no un catálogo oficial), los índices Shannon y Pielou usan
frecuencia de registros (no abundancia corregida por detectabilidad), la fracción de
muestreo anual 1/10, 1/5 o 1/12 es una referencia y no se impone, y la coordenada GPS es
opcional según señal y contexto seguro. Las **fichas técnicas**, el **identificador
guiado**, las **especies probables** y el **acervo territorial** (pisos, regiones/ANP,
cuencas y recuadros estatales) son contenido curado de orientación: las ilustraciones
son siluetas esquemáticas propias, los estatus NOM-059/UICN pueden actualizarse y los
límites de las áreas protegidas y rangos de especies son aproximados; verifica con la
norma vigente, la Lista Roja UICN, CONANP y CONABIO antes de usarlos en trámites. La
conversión UTM usa WGS84 con zonas 12N/13N y el meridiano 108° W como referencia.
Los registros se comparten con Supabase; en bases existentes hay que volver a ejecutar
`supabase/schema.sql`.

La consulta **NOM-059-SEMARNAT-2026** es un resumen y acervo de apoyo: el texto oficial
del DOF es la referencia legal. Las coincidencias por entidad provienen de registros
públicos de GBIF (pueden estar incompletos o contener errores; en taxa infraespecíficos
corresponden al nombre base de la especie) y no son distribución potencial oficial. La
Lista 2026 puede actualizarse por acuerdo de la Semarnat.
