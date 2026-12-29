# Rodal · Marqueo forestal

PWA instalable y **offline** para marqueo de árboles, importación de rodales y generación de
informes con enfoque MRV. Adaptación independiente del flujo de SiMarFor para Durango,
México.

> **No es software oficial de la SEMARNAT ni de SiMarFor.** Es una herramienta de apoyo.
> La información debe cotejarse con el programa de manejo y la autorización vigente.
> Desde la versión 3.17 incluye la consulta offline de la **NOM-059-SEMARNAT-2026** (norma amigable, Lista de Especies en Riesgo, fichas y match territorial).
> En la versión 3.18 se corrigió la importación del oficio SEMARNAT desde QR, PDF o texto: lee la tabla del predio (titular en varios renglones), los vértices UTM con decimales de los oficios recientes y las especies aun con comas o erratas de captura; el polígono del oficio se guarda como límite del predio.
> En la versión 3.19 el oficio guarda todas las Especies del campo **Especie** de sus anualidades y con ellas se abren las opciones del marqueo y el desglose de todos los resúmenes por anualidad. En la versión 3.20 esas Especies aparecen también en el **Control de la clave** del año que corresponda y en la tabla del **Resumen por anualidad**, con Autorizado, Asignado, Marcado, Falta y Estado.
> En la versión 3.21 se corrigió la cámara del QR: libera el dispositivo al cerrar la hoja, conserva el gesto del usuario para pedir el permiso, reintenta con otra configuración de cámara y muestra instrucciones claras si el permiso está bloqueado o la cámara está ocupada.
> En la versión 3.22 el estado y la ayuda de la cámara se muestran arriba del video, se detecta si la app está dentro de un marco (con enlace para abrirla en pestaña nueva), se verifica que el video se reproduzca y `app.js` se carga con versión (`app.js?v=3.22`) y primero por red para que las correcciones lleguen sin quedar atrapadas en la caché del service worker.
> En la versión 3.23 el filtro del mapa principal se organiza primero por **Predio** y después muestra los **rodales de ese predio**.

---

## Inicio rápido

```powershell
cd "C:\TVH1\2026\Proyectos\17OpenCodeIA\1AppMarqueo\forestal-pwa"
python -m http.server 8123 --bind 127.0.0.1
```

Abre <http://127.0.0.1:8123>. Primer acceso: usuario **`admin`** y contraseña **`marqueo1`**.

Para publicar con HTTPS y configurar el despliegue sigue
[`MIGRACION-VERCEL.md`](MIGRACION-VERCEL.md) (Vercel + Supabase endurecido) o la guía
anterior [`DESPLIEGUE-GITHUB-SUPABASE.md`](DESPLIEGUE-GITHUB-SUPABASE.md).

---

## Estructura

```text
1AppMarqueo/
├─ forestal-pwa/                 # aplicación PWA
├─ supabase/                     # esquema SQL, carga del oficio de ejemplo y Edge Function descargar-resolutivo
├─ informes/                     # plantillas y reportes de ejemplo
├─ Entrega-Documentacion/        # paquete documental fechado
├─ .github/workflows/pages.yml   # publicación en GitHub Pages
├─ MEMORIA-GESTION.md
├─ INFORME-MRV-SEMARNAT.md
├─ DESPLIEGUE-GITHUB-SUPABASE.md
├─ PASO-A-PASO-IMPLEMENTACION.md
├─ ANEXO-CAMPOS-IMPORTACION.md
├─ MODULO-BIODIVERSIDAD.md        # módulo de biodiversidad: fauna e indicios por rodal
├─ MODULO-SIBIFOR.md             # módulo de parámetros biométricos por UMAFOR (desde Ajustes)
├─ MODULO-NOM-059.md             # NOM-059-SEMARNAT-2026: norma amigable, 2,759 taxa, fichas y zonas
├─ PROCEDIMIENTO-INCORPORACION-CUADROS-NOM.md
└─ GUIA-DE-USO-Rodal.pptx
```

---

## Flujo principal

1. Ingresar con el usuario local (primer acceso `admin` / `marqueo1`).
2. Dar de alta el predio con **Desde oficio SEMARNAT** (QR, PDF o texto) o **Captura manual**. Ambos abren la misma ficha unificada: datos generales, límite del predio y oficio/autorización.
3. Importar el **límite del predio** en KML, KMZ, SHP o GeoJSON (o pegar sus vértices). El límite se guarda en el predio y se dibuja en el mapa.
4. Importar rodales desde KML, KMZ, SHP o GeoJSON (hay una plantilla shapefile descargable en la app) con:
   - número de rodal;
   - superficie;
   - volumen autorizado por especie;
   - existencias reales por especie;
   - **clave de anualidad** (año de inicio del periodo del oficio, por ejemplo 2026 para 01/07/2026–30/06/2027), que agrupa los rodales de ese año y controla que su suma no exceda el volumen autorizado del periodo.
   El shapefile real de programas de manejo (`RODAL`, `ANUALIDAD`, `VOL_PINO`, `VOL_ENC`, `VOL_TOTAL`, `CLAS_SUP`, `TRAT_SILV`, `SUBCLAS`, `NSUP`) se agrupa por `ANUALIDAD` —varias claves en una sola importación— y se revisa en una vista previa paginada; las filas sin volumen o con `ANUALIDAD = 0` se excluyen por defecto y, si se incluyen manualmente, quedan como **No programado para aprovechamiento** (anualidad 0, solo visualización).
5. Validar cada rodal contra la poligonal del oficio.
6. Revisar la **tabla resumen por anualidad** en la ficha del predio (o desde **Ver resumen** en el aviso de importación y el botón de resumen del mapa): compara el oficio contra los rodales importados y, al tocar una anualidad, muestra el resumen de cada rodal. El botón **Reporte comparativo por anualidad** genera el informe completo.
7. Ver el listado de rodales vinculado al mapa: los filtros de anualidad, estado y búsqueda son compartidos y el botón **Ver en mapa** abre, encuadra y resalta el rodal elegido.
8. Descargar mapas sin conexión.
9. Marcar árboles por grupo, diámetro y altura, o capturar el resumen de la libreta de campo en una matriz **Ø × altura** por grupo (conteos por celda y totales por fila, columna y grupo); el resumen se guarda en el marqueo y se puede editar desde **Editar marqueo**, desde el resumen y desde el informe.
10. Registrar avistamientos e indicios de fauna en la pestaña **Biodiversidad** (aves, mamíferos y reptiles por rodal, con cantidad, sexo, edad, fecha, hora, nota y coordenada GPS opcional), revisar el tablero de riqueza de especies, Shannon, equidad de Pielou y exportar el CSV filtrado; consultar en **Guía** las 26 fichas técnicas y el identificador guiado de 5 pasos, en **Territorio** la conversión de coordenadas (DMS/UTM), las especies probables por ambiente y altitud y el acervo geográfico de Chihuahua, Durango y Sinaloa, y en **NOM-059** la norma 2026 amigable con sus 2,759 taxa, fichas y match territorial.
11. Abrir **Ajustes → SiBiFor** para capturar parámetros biométricos por UMAFOR y calcular volumen, ahusamiento o índice de sitio (con Chihuahua, Durango y Sinaloa como estados piloto).
12. Generar informes por rodal, marqueo parcial o anualidad.
13. Respaldar en JSON o Supabase.

---

## Documentación

| Documento | Contenido |
|---|---|
| [`PASO-A-PASO-IMPLEMENTACION.md`](PASO-A-PASO-IMPLEMENTACION.md) | Implementación de cero a campo |
| [`MEMORIA-GESTION.md`](MEMORIA-GESTION.md) | Memoria técnica y de gestión |
| [`GUIA-DE-USO-Rodal.pptx`](GUIA-DE-USO-Rodal.pptx) | Guía de uso en PowerPoint |
| [`INFORME-MRV-SEMARNAT.md`](INFORME-MRV-SEMARNAT.md) | Informe MRV |
| [`MIGRACION-VERCEL.md`](MIGRACION-VERCEL.md) | Publicación en Vercel y endurecimiento con Supabase |
| [`DESPLIEGUE-GITHUB-SUPABASE.md`](DESPLIEGUE-GITHUB-SUPABASE.md) | GitHub Pages y Supabase (guía anterior) |
| [`ANEXO-CAMPOS-IMPORTACION.md`](ANEXO-CAMPOS-IMPORTACION.md) | Campos y alias KML/SHP |
| [`MODULO-BIODIVERSIDAD.md`](MODULO-BIODIVERSIDAD.md) | Módulo Biodiversidad: fauna e indicios por rodal, riqueza de especies, Shannon y Pielou, filtros, CSV, GPS opcional, guía de 26 especies, identificador guiado, territorio (DMS/UTM, pisos, regiones y cuencas), NOM-059 2026 y límites |
| [`MODULO-NOM-059.md`](MODULO-NOM-059.md) | NOM-059-SEMARNAT-2026: norma amigable (categorías, MER, texto íntegro y 362 referencias), Lista de 2,759 taxa, fichas, match territorial GBIF, fichas regionales y cruce con la Guía de campo |
| [`MODULO-SIBIFOR.md`](MODULO-SIBIFOR.md) | Módulo SiBiFor (desde Ajustes): parámetros por UMAFOR, fórmulas, validaciones, ejemplos y límites |
| [`PROCEDIMIENTO-INCORPORACION-CUADROS-NOM.md`](PROCEDIMIENTO-INCORPORACION-CUADROS-NOM.md) | Procedimiento propuesto para incorporar los Cuadros 3 y 6 de la NOM (análisis, modelo, conciliación y visualización en campo) |
| [`Entrega-Documentacion/`](Entrega-Documentacion/) | Paquete fechado para entregar |

---

## Funciones implementadas

- App móvil-first instalable y offline con indicador real **En línea / Sin conexión** en el encabezado.
- Acceso local por usuario antes de iniciar la app (primer acceso `admin` / `marqueo1`), con cierre de sesión en Ajustes.
- Portada con listado de predios y alta mediante **Desde oficio SEMARNAT** o **Captura manual**.
- **Ficha unificada de predio**: los datos leídos del QR, PDF o texto se prellenan en la misma ficha de la captura manual (datos generales, límite y oficio/autorización). Si se captura sin oficio, solo se guarda el predio.
- **Límite del predio** propio (KML, KMZ, SHP, GeoJSON o vértices pegados), independiente del polígono del oficio; se edita después y se dibuja en el mapa con el botón **Ver límite en mapa** (su popup es solo informativo, sin edición).
- Carga de autorización por QR (con descarga directa del PDF oficial mediante la función de Vercel o la Edge Function de Supabase según el sitio, y guía a **Abrir PDF oficial** / pestaña **PDF** si ninguna está disponible), imagen, PDF o texto.
- Poligonal autorizada: superficie, vértices, mapa y KML.
- Importación KML/KMZ/SHP/GeoJSON con campos por especie, **shapefile real por `ANUALIDAD`** (varias claves, filas sin volumen/`ANUALIDAD = 0` excluidas, vista previa paginada, geometría redondeada a 6 decimales y conservación de `CLAS_SUP`, `TRAT_SILV`, `SUBCLAS` y `NSUP`) y **plantilla shapefile** descargable desde la hoja de importación (`forestal-pwa/plantillas/plantilla_rodales_shp.zip`).
- **Dos modos de captura del marqueo**: al abrir un rodal programado se elige **Árbol por árbol** (captura actual) o **Resumen de libreta de campo**, una matriz editable **Ø × altura** con pestañas por grupo de especie, conteos por celda y totales por fila (diámetro), columna (altura), grupo y generales, con volumen calculado en vivo y nota. Cada celda se guarda como fila de `resumen.filas` (`grupo`, `diametro`, `altura`, `arboles`), conservando compatibilidad con el modelo y las exportaciones existentes. El resumen se guarda en el marqueo, se integra a los totales, la matriz Ø × altura, las exportaciones y el informe, conserva las marcas individuales sin duplicarlas y se puede editar desde **Rodal → Resumen**, desde **Marqueos → Editar** (la matriz se muestra en el mismo formulario del marqueo; en modo árbol solo cambia a resumen si se modifican los conteos) y desde el informe del rodal con el botón **Editar resumen de libreta**.
- **Rodal no programado para aprovechamiento**: cuando un rodal no tiene volumen autorizado y/o no tiene anualidad asignada, se muestra en listado, mapa, ficha y popup con la leyenda **No programado para aprovechamiento**, polígono gris discontinuo y sin controles de captura ni de creación/activación de marqueos; conserva visualización, mapa, resumen, fauna, exportaciones e informe, y se puede editar después para asignarle volumen y anualidad y habilitar el marqueo. En el mapa los rodales no programados se dibujan debajo de los programados: si dos polígonos se solapan, el popup del traslape corresponde al rodal programado y no muestra la leyenda. El popup no programado muestra su volumen autorizado real y la edición sin anualidad conserva **Sin asignar**.
- Validación `dentro` / `parcial` / `fuera` contra la poligonal.
- Rodales fuera desactivados por defecto y confirmación explícita.
- Hasta cientos de rodales por anualidad y marqueos parciales.
- **Listado y mapa vinculados**: filtros compartidos de anualidad, estado (con/sin marcas, cupo excedido) y búsqueda; el mapa muestra un botón compacto **Filtros** con el contador de rodales visibles que despliega un panel flotante (búsqueda, anualidad y estado) para no restar espacio al mapa de trabajo; el botón **Ver en mapa** del listado encuadra y resalta el rodal seleccionado.
- **Almacenamiento ampliado**: si `localStorage` agota su cuota (por ejemplo con cientos de rodales y geometrías), el estado se guarda en IndexedDB y se hidrata antes del primer render; en **Ajustes** se muestra el modo de almacenamiento.
- **Clave de anualidad por año**: se deriva del campo PERIODO (año de inicio, editable) y hereda a cada rodal; el control compara la suma del volumen asignado a los rodales y del volumen marcado contra el autorizado del periodo, **total y por grupo de especie**, con aviso de faltante por asignar, bloqueo al exceder al capturar un rodal y **ajuste automático al límite autorizado con observación** al importar.
- **Tabla y reporte resumen por anualidad**: una vez importados los rodales, la ficha del predio (y la hoja de resumen del mapa) compara el oficio SEMARNAT contra los rodales importados en cada clave —oficio en m³ y ha, rodales y su superficie, volumen asignado, diferencia, marcado y estado—; al tocar una anualidad se despliega el resumen de cada rodal (superficie, autorizado, existencias, marcado, árboles, % de cupo, estado y acceso a la ficha), con comparativo por grupo. El aviso de importación ofrece **Ver resumen** y el reporte imprimible comparativo por anualidad (`informe.html?predio=…&anualidades=1`) incluye la tabla comparativa, una sección por clave y el respaldo de la autorización.
- GPS con **coordenadas geográficas (latitud/longitud) y UTM (zona, este, norte)** visibles al activarlo, mapas satelitales offline y descarga recortada al polígono.
- Informe MRV por rodal, por marqueo y por anualidad, con el control de la clave de anualidad y el reporte comparativo por anualidad.
- **Módulo Biodiversidad (pestaña principal)**: cuatro sub-pestañas (**Registros**, **Guía**, **Territorio** y **NOM-059**). **Registros**: avistamientos e indicios de aves, mamíferos y reptiles por rodal (unidad mínima de manejo), con cantidad, sexo, edad, fecha, hora, nota y coordenada GPS opcional; subtipos de indicio (huella, rasgo y signo, restos, piel, heces, otro); tablero con registros, riqueza de especies, avistamientos, indicios, riqueza por grupo, Shannon (H′) y equidad de Pielou (J′) por frecuencia de registros y especies más registradas; filtros por grupo, tipo, predio, rodal, año y búsqueda; listado agrupado por predio y rodal con edición y eliminación; CSV filtrado; los mismos registros se comparten con la pestaña **Fauna** de cada rodal, el respaldo JSON y la sincronización; captura abierta para todos los roles. Referencia de muestreo anual 1/10, 1/5 o 1/12 y apoyo a auditorías técnicas preventivas y certificación. **Guía de especies (v3.16)**: 26 fichas técnicas offline de aves (8), mamíferos (12) y reptiles (6) comunes de la Sierra Madre Occidental, con ilustración SVG propia, claves de identificación, huellas e indicios, ambiente, altitud, actividad, dieta, especies similares, notas de campo y estatus orientativo NOM-059/UICN; búsqueda sin acentos, filtros por grupo y ambiente, lectura rápida de 5 tipos de indicio, **identificador guiado** de 5 pasos (grupo, tamaño, ambiente, actividad y evidencia) con hasta 8 especies probables, y alta precargada desde la ficha o desde un registro existente. **Territorio (v3.16)**: conversión de coordenadas a grados decimales, DMS y UTM (12N/13N, WGS84) con zona sugerida según el meridiano 108° W, estados posibles por recuadro aproximado, especies probables por ambiente y altitud, 6 pisos altitudinales, 9 regiones o áreas naturales protegidas de referencia y 9 cuencas hidrográficas, con enlaces a las fichas. El acervo es de consulta (no modifica el almacenamiento ni Supabase) y se carga sin conexión antes que la app.
- **Módulo NOM-059-SEMARNAT-2026 (v3.17, dentro de Biodiversidad)**: norma amigable con las 4 categorías de riesgo (E 47, P 599, A 943, Pr 1,170), cómo se integra la Lista, los métodos MER de los Anexos I y II, cambios de la edición 2026, texto completo de los apartados, considerandos, prefacio y **362 referencias** con buscador; explorador de los **2,759 taxa** de la Lista 2026 con búsqueda sin acentos, filtros por grupo, categoría, entidad y endemicidad; ficha por taxón con categoría, definición, taxonomía, sinónimos, nombres comunes, UICN global, **zonas con registros públicos GBIF en México** (Chihuahua 368, Durango 366, Sinaloa 364 especies) y **referencias de la NOM** relacionadas; **21 fichas regionales ampliadas** de la Sierra Madre Occidental; **match territorial** por entidad con regiones/ANP de referencia; y cruce de la Guía de 26 especies con la Lista 2026 (7 a nivel de especie, 9 solo subespecie o población, 10 no listadas). Todo offline, sin cambiar el esquema de datos ni Supabase.
- **Especies del oficio en marqueo y resúmenes (v3.19)**: la autorización guarda `especiesAnualidad` con todas las Especies del campo **Especie** de sus anualidades (p. ej. Juniperus spp., Otras hojosas, Pinus muerto, Pinus spp. y Quercus spp. en OR-130/AR/0827/2026), su volumen autorizado por clave y su grupo base (Pino, Otras coníf., Hojosas; Otras hojosas → Hojosas, Pinus muerto → Pino). En el marqueo los chips son las Especies del oficio para la anualidad del rodal, con su cupo autorizado y lo marcado; cada marca y cada fila del resumen de libreta guarda `especie` y `grupo` base; la matriz Ø × altura usa las especies del oficio (5 especies = 275 celdas en el ejemplo); la pestaña Resumen agrega **Por especie**; el resumen por anualidad, el control de la clave, la ficha de la autorización, los informes comparativo, por anualidad y por rodal (incluido su editor de resumen) muestran el desglose por Especie con autorizado, marcado, avance y estado; el CSV exporta el nombre de la especie. Las capturas antiguas sin especie se muestran como «Sin desglose de especie (capturas por grupo)». Sin cambios de esquema; caché `rodal-v67`.
- **Especies del oficio en Control de la clave y Resumen por anualidad (v3.20)**: las Especies del campo Especie aparecen en la tabla principal del **Resumen por anualidad** (columna Especies del oficio) y en el **Control de la clave** del año seleccionado (2026 o la anualidad que elijas en el filtro de rodales), con las columnas **Oficio, Asignado, Marcado, Falta, Árboles, Avance y Estado**. El asignado por Especie usa directo el cupo capturado por Especie si existe; el cupo de los rodales capturado por grupo base se distribuye entre las Especies de ese grupo según su volumen autorizado en el oficio de la anualidad (Pino 1,000 → Pinus muerto 312.43 y Pinus spp. 687.57; Hojosas 300 → Otras hojosas 21.06 y Quercus spp. 278.94; Otras coníf. 300 → Juniperus spp. 300 en el ejemplo). El desglose con los mismos campos aparece en el detalle de cada anualidad, la ficha de la autorización, los informes (comparativo, anualidad y rodal) y el editor de resumen. Caché `rodal-v68`.
- **Cámara del QR y permisos (v3.21)**: la cámara se libera al cerrar la hoja o cambiar a Imagen/PDF/Texto (antes el stream quedaba activo y el siguiente intento podía fallar como cámara ocupada); `getUserMedia` se solicita antes de esperar a jsQR para no perder el gesto del usuario en Safari/iOS y `ensureScript` reutiliza el script sin duplicarlo; si la primera configuración de cámara falla se reintenta con otra (cámara trasera preferida → cámara trasera → cualquier cámara); se consulta el permiso y se muestran instrucciones para Chrome/Edge (candado → Permisos del sitio → Cámara) y Safari/iPhone (aA → Configuración del sitio web → Cámara), avisos de HTTPS/localhost, permiso bloqueado, cámara no encontrada y cámara ocupada por otra aplicación; las pestañas Imagen, PDF y Texto siguen disponibles. Caché `rodal-v69`.
- **Cámara del QR: estado visible y actualización sin caché vieja (v3.22)**: el estado de la cámara y la ayuda de permisos se muestran **arriba del video** dentro de la pestaña Cámara (además de `#qr-status`), de modo que el error se ve sin desplazar; se advierte cuando la app está abierta dentro de un marco (iframe) con enlace **Abrir la app en una pestaña nueva**; se comprueba que el video realmente se reproduzca (`PlaybackError` con mensaje propio) y se reintenta la reproducción; `index.html` carga `app.js?v=3.22`, el service worker precachea esa URL y sirve `app.js`/`styles.css` primero por red con respaldo en caché, y la caché pasa a `rodal-v70`. Así una corrección de cámara llega a dispositivos con service worker antiguo sin esperar a que se actualice la caché. Caché `rodal-v70`.
- **Filtro del mapa por Predio → Rodal (v3.23)**: el panel de **Filtros** del mapa principal muestra primero el selector **Predio** (Todos los predios + cada predio con su número de rodales en el mapa) y debajo el selector **Rodal**, que se llena con los rodales del predio elegido; con «Todos los predios» el selector Rodal agrupa los rodales por predio. Al cambiar de predio se limpia el rodal seleccionado y el mapa muestra solo los rodales de ese predio; al elegir un rodal se muestra solo ese rodal; **Limpiar** restablece Predio, Rodal, anualidad, estado y búsqueda. En el mapa abierto desde un predio, el **Predio** aparece fijo y el selector **Rodal** muestra solo sus rodales. Se conservan Anualidad, Estado y la búsqueda por número (que se combinan con Predio/Rodal). `index.html` carga `app.js?v=3.23` y `styles.css?v=3.23`; caché `rodal-v71`.
- **Importación completa del oficio SEMARNAT (v3.18)**: el alta desde QR, imagen, PDF o texto llena la ficha unificada con nombre, municipio, estado y titular (aunque la tabla venga en columnas y el titular en varios renglones), oficio, bitácora, fecha, vigencia, datum, turno, ciclo, sistema, método, superficies, volumen, responsable, registro forestal, martillo, monograma, código, especies y normas; los vértices UTM con o sin decimales forman el polígono del oficio (`authGeometry`), que se guarda como límite del predio y se dibuja en el mapa (el resolutivo OR-130/AR/0827/2026 de Comunidad Lobos y Pescaderos, Tepehuanes, Durango: 14 vértices, 13 especies, 4 normas, 62 anualidades 2026–2040, 260,362.52 m³). Al reimportar sobre un predio existente, el polígono del oficio tiene prioridad si el límite estaba vacío o también era del oficio (se respeta el límite importado de archivo o capturado a mano); la tarjeta de la autorización ofrece **Reimportar oficio** y el predio muestra el número de oficio y el total del oficio en el resumen por anualidad. Sin cambios de esquema; caché `rodal-v66`.
- **Módulo SiBiFor (Ajustes → SiBiFor)**: captura, edición, filtrado y consulta de parámetros biométricos por UMAFOR y especie (volumen Schumacher-Hall, ahusamiento-volumen Fang et al. 2000 e índice de sitio GADA Chapman-Richards) con Chihuahua, Durango y Sinaloa como estados piloto; calculadora en vivo con las fórmulas del manual SiBiFor (2018); 3 ejemplos del manual de la UMAFOR 0801 Casas Grandes etiquetados como demostrativos; validación de UMAFOR (4 dígitos que inician con el estado), parámetros y R²; la app advierte que las ecuaciones oficiales (6,414) están en el CD-ROM anexo no incluido; permisos de captura para Admin y Responsable Técnico, consulta y cálculo para Auxiliar de campo. SiBiFor ya no ocupa la barra principal: se abre desde la tarjeta de Ajustes y conserva el botón volver.
- Respaldo local y espacio de trabajo opcional en Supabase.
- Roles por espacio **Admin**, **Responsable Técnico** y **Auxiliar de campo**, con panel de control de usuarios y permisos por rol.
- Sincronización colaborativa con control de revisión: dos técnicos pueden marcar rodales
  distintos del mismo predio sin reemplazarse; los choques del mismo dato se resuelven
  eligiendo versión. Incluye consulta ligera de revisión (`rodal_estado_meta`) para no bajar
  todo el estado cuando no cambió, tiempos de espera con cancelación, reintentos con
  retroceso ante fallos transitorios y reenvío automático de cambios hechos durante una
  sincronización en curso.

---

## Verificación

La versión documentada fue probada con KML y SHP, el shapefile real `pmf_rodal_utm`
(2 558 polígonos, 450 rodales en 10 anualidades), rodales dentro y fuera de la poligonal,
importación forzada, edición de existencias, reportes por rodal y anualidad, ficha
unificada de predio, importación de límite KML/SHP, límite visible en el mapa, lectura de
la plantilla shapefile, coordenadas GPS geográficas/UTM, clave de anualidad derivada del
periodo con control de volumen por grupo (total, faltante, bloqueo de exceso al capturar y ajuste al límite con observación al importar), importación
del SHP real sobre un predio con autorización y cupo por clave (los 450 rodales se importan
en 10 claves y el exceso de 2026 se ajusta a 5 000 m³ con observación en cada rodal y en la
autorización), listado vinculado al mapa
(filtros compartidos, **Ver en mapa**, botón compacto **Filtros** con panel desplegable que inicia cerrado, limpia y se compacta con **Listo**), tabla resumen por anualidad con detalle desplegable de cada rodal (clic en la anualidad, hoja del mapa y aviso **Ver resumen**) y reporte comparativo por anualidad, resolución de traslapes de polígonos del SHP real (los clics en zonas compartidas abren el rodal programado y no el no programado), popup no programado con volumen autorizado real y edición con **Sin asignar**, respaldo en IndexedDB con hidratación al recargar, descarga del PDF con respaldo (Vercel → Edge Function de Supabase → **Abrir PDF oficial** / pestaña **PDF**, sin mencionar Vercel en GitHub Pages), captura del resumen de libreta de campo en matriz Ø × altura por grupo con totales por diámetro, altura y grupo, volumen por celda, integración a estadísticas y exportaciones, edición desde la pestaña Resumen, desde Editar marqueo y desde el modal del informe (misma matriz Ø × altura),
módulo Biodiversidad con barra principal de cinco accesos (Predios, Mapa, Biodiversidad, Guía, Ajustes), tablero de 4 métricas, riqueza por grupo, Shannon y Pielou, filtros combinados por grupo/tipo/predio/rodal/año y búsqueda, listado agrupado por predio y rodal, alta/edición/eliminación con subtipo de indicio, cantidad, sexo, edad, hora y GPS opcional, migración de fauna antigua, CSV filtrado y acceso de captura para el rol Auxiliar de campo; acervo de consulta v3.16 con 26 fichas (8 aves, 12 mamíferos, 6 reptiles; ilustraciones propias y fichas completas), 5 indicios, 6 ambientes, identificador guiado de 5 pasos, UTM/DMS (29.241144, -108.173278 → 12N preferida y ambas zonas), estados por recuadro, especies probables por ambiente/altitud (22 para templado a 2200 m), 6 pisos, 9 regiones y 9 cuencas, alta precargada desde ficha, botón Ficha en registros y tres sub-pestañas consultables sin rodales; SiBiFor movido a **Ajustes** (barra marcando Ajustes y botón volver) con captura por estado/UMAFOR, pilotos Chihuahua, Durango y Sinaloa, fórmulas verificadas contra los ejemplos del manual (volumen 2.198/0.141/2.339/1.750 m³; ahusamiento 14.01 cm, 1.614 y 1.596 m³; sitio 28.78, 28.86 y 30.28 m), 3 ejemplos etiquetados, calculadora en vivo, persistencia y permisos por rol,
sincronización simulada de la nube (ruta rápida, fallback, reintentos y cambios pendientes) y
apertura sin conexión. El esquema SQL se ejecutó en PostgreSQL (PGlite) y se probaron roles,
conflictos de revisión y mezcla de cambios concurrentes. El detalle está en
[`MEMORIA-GESTION.md`](MEMORIA-GESTION.md), sección 13.

La versión **3.17** se validó con `test_nom_ui.mjs` (Edge/Playwright, 412 × 915, `serviceWorkers: 'block'`): 4 sub-pestañas de Biodiversidad; NOM-059 sin predios; hero con 2,759 taxa, 4 categorías y 362 referencias; conteos E 47, P 599, A 943, Pr 1,170 y 1,620 endémicas; 12 apartados y bibliografía de 362 referencias en 20 en 20 con búsqueda; filtros combinados y paginación de 30 en 30; ficha NOM de Oso negro (P, ficha regional, estados de la región SMO, referencias y alta precargada de fauna); match territorial (Chihuahua 368, Durango 366, Sinaloa 364 especies; fichas y regiones por entidad; ficha de Jaguar en Sinaloa); cruce con la Guía (Oso negro P de especie; Carpintero bellotero solo subsp. *angustifrons* Pr; Puma no listada); sin desbordes ni errores JS. Regresión en verde: `biodiversidad-test.mjs`, `biodiversidad-guia-test.mjs` (4 sub-pestañas y textos NOM 2026), `net-test.mjs`, `sibifor-test.mjs`, `no-programado-test.mjs` y `resumen-libreta-test.mjs`.

La versión **3.23** se validó con `mapa-filtro-predio-rodal-test.mjs` (Edge/Playwright, 412 × 915): orden Predio → Rodal → Anualidad en el panel; opciones de Predio con conteo y Rodal agrupado por predio con «Todos los predios»; al elegir Predio Alfa el selector Rodal muestra solo sus 2 rodales y el mapa muestra 2 de 4; al elegir un rodal del predio queda 1 rodal; al cambiar a Predio Beta se limpia el rodal y muestra sus 2; Limpiar restaura los 4 rodales agrupados; Predio + Anualidad y búsqueda combinados; mapa de predio con Predio fijo y Rodal solo de ese predio; Ver en mapa limpia el filtro Rodal previo y conserva anualidad; sin errores JS. Regresión de mapas (`mapa-rodal-popup-gps-test.mjs`, `mapa-solape-programado-test.mjs`, `no-programado-test.mjs`, `shp-real-import-test.mjs`) y suite completa en verde.

La versión **3.22** amplía `camara-permisos-test.mjs` (en verde): estado y ayuda de cámara colocados arriba del video, estado visible dentro del panel (`#qr-camera-status`) en éxito y en alerta de permiso denegado, mensaje específico de `PlaybackError` y verificación de que `index.html` carga `app.js?v=3.22` y el service worker usa `rodal-v70`. Suite de regresión en verde.

La versión **3.21** se validó con `camara-permisos-test.mjs` (Edge/Playwright, 412 × 915): permiso concedido con cámara simulada y vista previa en video; lectura real de un QR dibujado en el video que muestra el resolutivo del oficio y detiene la cámara; Detener apaga la pista y libera el video; cerrar la hoja con la cámara activa apaga la pista y libera el dispositivo; reabrir funciona; reintento cuando la primera configuración falla; permiso denegado con instrucciones de permisos para Chrome/Edge y Safari; cámara ocupada y sin cámara con mensajes específicos; jsQR cargado una sola vez; sin errores JS. Suite de regresión en verde.

La versión **3.20** amplía `especies-anualidad-test.mjs` (en verde): tabla principal del Resumen por anualidad con la columna Especies del oficio (11 columnas) y las 5 Especies por fila; Control de la clave 2026 con Oficio/Asignado/Marcado/Falta/Árboles/Avance/Estado (Juniperus 457.09 / 300.00 / 157.09; Pinus muerto 6,118.52 / 312.43 / 5,806.09); asignado por Especie 2026 suma 1,600 m³ (Pinus muerto 312.43, Pinus spp. 687.57, Juniperus 300, Otras hojosas 21.06, Quercus 278.94); al elegir la anualidad 2028 el Control de la clave 2028 muestra Pinus muerto 0.00 «Sin cupo en la anualidad» y asignados 200 / 200 / 19.80 / 180.20; detalle de anualidad y informe comparativo con las columnas Asignado y Falta por Especie.

La versión **3.19** se validó con `especies-anualidad-test.mjs` (Edge/Playwright, 412 × 915): importación real de `ResolutivoMesa.pdf`; `especiesAnualidad` con las 5 Especies; grupos base 2026 Pino 19,583.86 / Otras coníf. 457.09 / Hojosas 713.28; chips de marqueo por especie con el cupo del oficio (457, 50, 6,119, 13,465, 663 m³); marcas con `grupo` base y `especie` (Pinus muerto 0.707 m³; Quercus spp. 1.010 m³); rodal 2028 con Pinus muerto «sin cupo»; matriz de libreta de 5 pestañas y 275 celdas con filas `grupo` + `especie`; pestaña Resumen «Por especie»; tabla de Especies en los resúmenes de 2026 y 2028; ficha de la autorización; CSV con nombre de especie; informes comparativo, por anualidad y por rodal; editor de resumen del informe con especie; persistencia tras recargar; sin errores JS. Regresiones en verde: la suite NOM, Biodiversidad, SiBiFor, red, no programado, resumen de libreta, anualidades, mapa, roles, informe, descargas, resolutivo y `mesa-e2e-test.mjs`/`oficio-regresion-test.mjs`.

La versión **3.18** se validó con `mesa-e2e-test.mjs` (resolutivo `OR-130/AR/0827/2026` de Comunidad Lobos y Pescaderos cargado desde el QR → PDF descargado: 14 vértices, polígono del oficio de 32,229.99 ha, 13 especies, 62 anualidades, guardado, vínculo con el predio, ficha, autorización, mapa, recarga y reimportación sin duplicar) y `oficio-regresion-test.mjs` (oficio de Quebrada de Cebollas con titular multilínea, 9 vértices, 4 áreas de protección y 20 anualidades, más un oficio en texto con 4 vértices). En verde también: `resolutivo-test.mjs`, `descarga-githubpages-test.mjs`, `descarga-pdf-fallback-test.mjs` y la suite de regresión (NOM, Biodiversidad, SiBiFor, red, no programado, resumen de libreta, anualidades, mapa, roles e informe).

---

## Aviso

La validación espacial es una comprobación geométrica de apoyo; no sustituye una
intersección catastral ni la revisión de la autoridad. Los casos limítrofes deben revisarse
en el mapa.
