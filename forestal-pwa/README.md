# Control Forestal MX · Sistema de Trazabilidad para el marqueo de arbolado (PWA)

App web instalable y **offline** para el marqueo de árboles en campo. **Control Forestal MX**
(antes *Rodal · Marqueo forestal*) es el **Sistema de Trazabilidad para el marqueo de
arbolado**, adaptado al contexto de Durango a partir del flujo presentado en el video:

> **“El SiMarFor, una herramienta tecnológica innovadora para el marqueo forestal”**
> Academia Nacional de Ciencias Forestales · <https://youtu.be/cwfifr8s7Gw>

No es el software oficial SiMarFor: es una adaptación web independiente del mismo
flujo de trabajo (marcar por categoría diamétrica y de altura, volumen automático,
control de volumen autorizado, rodales georreferenciados, mapas, GPS, informes y
registro de fauna).

## Cómo abrirla

```powershell
cd forestal-pwa
python -m http.server 8123
# abrir http://localhost:8123
```

Para publicarla en internet con HTTPS, GPS y base de datos Supabase, sigue
**[DESPLIEGUE-GITHUB-SUPABASE.md](DESPLIEGUE-GITHUB-SUPABASE.md)**.
GitHub Pages sirve la carpeta `forestal-pwa` mediante
`.github/workflows/pages.yml` y Supabase se configura con `supabase/schema.sql`.

Documentos de apoyo:

- **[MEMORIA-GESTION.md](../MEMORIA-GESTION.md)** — memoria técnica y de gestión del flujo.
- **[GUIA-DE-USO-Control-Forestal-MX.pptx](../GUIA-DE-USO-Control-Forestal-MX.pptx)** — guía de uso paso a paso en PowerPoint (v3.55, 35 diapositivas).
- **[PASO-A-PASO-IMPLEMENTACION.md](../PASO-A-PASO-IMPLEMENTACION.md)** — implementación de cero a campo.
- **[MODULO-MANEJO-FORESTAL.md](../MODULO-MANEJO-FORESTAL.md)** — manejo forestal del rodal: método de manejo, tratamiento silvícola, catálogo, guía de campo y sincronización.
- **[MODULO-BIODIVERSIDAD.md](../MODULO-BIODIVERSIDAD.md)** — módulo Biodiversidad: fauna e indicios por rodal, riqueza, Shannon/Pielou, filtros, CSV, guía de 26 especies, identificador guiado, territorio (DMS/UTM, pisos, regiones y cuencas) y límites.
- **[MODULO-SIBIFOR.md](../MODULO-SIBIFOR.md)** — módulo SiBiFor (desde Guía, vinculado al marqueo): UMAFOR del predio, 16 modelos Vf/Vta de la UMAFOR 1005, parámetros por UMAFOR, fórmulas, validaciones y límites.
- **[MODULO-NOM-059.md](../MODULO-NOM-059.md)** — NOM-059-SEMARNAT-2026: norma amigable, Lista de 2,759 taxa, fichas, match territorial y cruce con la Guía de campo.
- **[MODULO-GUIA-AMBIENTAL.md](../MODULO-GUIA-AMBIENTAL.md)** — Guía ambiental offline: Restauración ambiental, Agua y Pastoreo forestal con normativa vigente, lectura de campo, 11 esquemas, checklists y acciones anotables.
- **[MODULO-BIODIVERSIDAD.md](../MODULO-BIODIVERSIDAD.md)** — Biodiversidad con 7 esquemas visuales (registro, identificador, ficha, UTM, pisos, NOM-059 y MER) además de las 26 fichas ilustradas.
- **[MODULO-PERMISO-MODIFICACION.md](../MODULO-PERMISO-MODIFICACION.md)** — Importación de permisos de modificación al programa de manejo (formato SEMARNAT 2024), campos nuevos, SQL y pruebas.
- **[Entrega-Documentacion/](../Entrega-Documentacion/)** — paquete fechado con todos los documentos.

También se puede abrir `index.html` directamente, pero el service worker (uso offline
instalado), el GPS y la caché de mapas solo funcionan al servirla por HTTP/HTTPS.
El GPS exige un **contexto seguro**: `localhost` o HTTPS. En una red local por HTTP
sin certificado el navegador no entrega la ubicación.

En el navegador: menú → **Instalar app**. Queda a pantalla completa y funciona sin señal.

Antes de entrar, la app pide **usuario o correo** y contraseña. Con Supabase configurado
(archivo `cloud-config.json`), la app resuelve el usuario a correo con
`rodal_usuario_email()`, valida en **Supabase Auth** y obtiene rol, espacio y predios de
`rodal_acceso_actual()`; así una persona puede ingresar **desde cualquier equipo** y una
cuenta desactivada o retirada queda bloqueada en línea. Después del primer acceso válido en
un dispositivo se guarda un espejo local cifrado (PBKDF2) para volver a entrar **sin
conexión**. Sin Supabase o antes de tener perfiles, el acceso local de arranque es
**`admin`** / **`marqueo1`**. La sesión se mantiene mientras la pestaña o app instalada siga
abierta; se cierra desde **Ajustes → Mi cuenta** o **Ajustes → App → Cerrar sesión**.

## Flujo implementado

| Etapa | Dónde | Qué hace |
|---|---|---|
| Acceso | Pantalla de ingreso | Usuario o correo + contraseña validados en Supabase Auth (espejo local sin conexión; `admin`/`marqueo1` solo como arranque local); bloquea la app hasta autenticar |
| Predio | Inicio → + | La portada muestra solo el listado de predios. El botón + abre **Nuevo predio** con dos entradas: **Desde oficio SEMARNAT** (QR, PDF o texto) o **Captura manual**. Ambas abren la **misma ficha unificada** (datos generales, límite del predio y sección opcional de oficio/autorización). El límite del predio se importa en KML, KMZ, SHP o GeoJSON, se pega por vértices o se toma del polígono del oficio, y se dibuja en el mapa |
| Rodal | Predio → + | Número, **clave de anualidad**, superficie, intensidad de corta, **método de manejo** (MMOBI, MDS, SICODESI, SICOSUP, etc.) y **tratamiento silvícola** (selección, regeneración con árboles padres, liberación, aclareos, saneamiento, matarrasa…), volumen autorizado y existencias reales por grupo. Soporta cientos de rodales por predio |
| Rodales por anualidad | Predio → filtros | Búsqueda por número, filtro por anualidad y estado (con marcas, sin marcas, cupo excedido) |
| Geometría | Rodal → Mapa → Importar / Dibujar | Polígonos KML, KMZ, SHP o GeoJSON; valida que cada rodal quede dentro de la poligonal autorizada; o dibujo tocando el mapa. La hoja de importación ofrece la **plantilla shapefile** descargable |
| Manejo forestal | Rodal → tarjeta Manejo / Editar rodal | El método y el tratamiento definen qué árboles se marcan. La ficha del rodal muestra método, tratamiento y criterio Marcar/Dejar; el formulario tiene ayuda dinámica; el listado y el informe muestran ambos campos. El resumen técnico está en **Guía → Manejo forestal** |
| Marqueo | Rodal → Marqueo | Selector de modo: **Árbol por árbol** (grupo → categoría diamétrica → categoría de altura; el volumen se calcula al tocar y se acumula) o **Resumen de libreta de campo** (matriz Ø × altura con pestañas por grupo: conteo por celda, totales por diámetro, altura y grupo, volumen en vivo y nota) |
| Marqueos parciales | Rodal → Marqueos | Varios marqueos por rodal (campaña, brigada o fecha), cada uno con nombre, folio, estado y reporte propio |
| GPS | Mapa → botón de ubicación | Muestra el punto, la precisión, el rodal en el que estás y las **coordenadas geográficas (latitud/longitud) y UTM (zona, este, norte)** del lugar; si estás fuera, indica el más cercano |
| Control | Panel superior y ficha del predio | Volumen marcado vs. autorizado, % del cupo, intensidad aplicada y n.º de árboles. Por **clave de anualidad** compara asignado y marcado contra el autorizado del periodo, total y por grupo, con faltante por asignar y bloqueo al exceder |
| Resumen por anualidad | Ficha del predio · Mapa → botón de resumen · Aviso tras importar | Tabla comparativa del **oficio SEMARNAT vs. rodales importados** por cada anualidad: oficio (m³ y ha), rodales y su superficie, volumen asignado, diferencia, marcado y estado. Al tocar una anualidad se despliega el resumen de cada rodal (superficie, autorizado, existencias, marcado, árboles, % de cupo y estado) con acceso directo al rodal |
| Reversión | Botón “Revertir último” | Confirma y elimina la última marca del marqueo activo (todo marqueo es reversible) |
| Informe | Rodal → Resumen · Predio → Reporte de anualidad | Distribución diamétrica, matriz Ø × altura, por grupo, por producto, exportación CSV/JSON/GeoJSON y **“Informe SEMARNAT / MRV”** imprimible (`informe.html`), por rodal, por marqueo parcial o por anualidad completa |
| Autorización SEMARNAT | Inicio → + → “Desde oficio SEMARNAT” (o Predio → Vincular autorización) | Lee el QR del oficio, el PDF o el texto; prellena la **ficha unificada del predio** (datos generales, límite del predio, oficio, vigencia, superficies, anualidades, especies, vértices); si falta la autorización, la crea y vincula; dibuja la poligonal autorizada, exporta KML y prepara los mapas sin conexión de esa área |
| Biodiversidad | Pestaña Biodiversidad | Cuatro sub-pestañas: **Registros** (avistamientos e indicios de aves, mamíferos y reptiles por rodal con subtipo, cantidad, sexo, edad, fecha, hora, nota y GPS opcional; tablero de riqueza de especies, Shannon, Pielou y especies más registradas; filtros por grupo, tipo, predio, rodal, año y búsqueda; listado agrupado por predio y rodal; edición, eliminación y CSV filtrado), **Guía** (26 fichas técnicas offline con ilustración propia, búsqueda y filtros, lectura de indicios e identificador guiado de 5 pasos), **Territorio** (coordenadas decimales/DMS/UTM 12N y 13N, estados por recuadro, especies probables por ambiente y altitud, 6 pisos, 9 regiones/ANP y 9 cuencas) y **NOM-059** (norma 2026 amigable, Lista de 2,759 taxa, ficha por taxón con referencias de la NOM, 21 fichas regionales ampliadas y match territorial por entidad) |
| Fauna | Rodal → Fauna | Vista por rodal de los mismos registros de biodiversidad, con el mismo formulario compartido (predio/rodal, grupo, tipo, subtipo, especies, cantidad, sexo, edad, fecha, hora, nota y GPS opcional) |
| Mapas offline | Mapa → Descargar zona · Ajustes → Descargar mapas | Guarda las teselas satelitales de la zona para trabajar sin señal |
| SiBiFor | Guía → SiBiFor | Consulta y captura parámetros biométricos por UMAFOR y especie (Chihuahua, Durango y Sinaloa como pilotos), con calculadora de volumen, ahusamiento e índice de sitio; incluye 3 ejemplos del manual de 0801 y 16 modelos regionales Vf/Vta de la UMAFOR 1005. Sus modelos se vinculan al predio por la UMAFOR detectada del límite y se usan en Marqueo cuando se elige Modelos SiBiFor (barra marcando Guía) |
| Ajustes | Pestaña Ajustes | Categorías configurables, coeficiente mórfico por grupo, respaldo/importación, caché de mapas; el módulo SiBiFor está en Guía |

## Módulo geográfico

### Ficha unificada de predio y límite del predio

**Inicio → +** ofrece **Desde oficio SEMARNAT** o **Captura manual**, pero ambas rutas
abren el mismo formulario `Nuevo predio / Editar predio`:

1. **Datos generales**: nombre, municipio, estado, anualidad y superficie.
2. **Límite del predio**: importa un archivo KML, KMZ, SHP (`.zip` o archivos sueltos) o
   GeoJSON, o pega los vértices (`lat, lon` por línea). El estado muestra la superficie
   calculada y la fuente (`archivo`, `vértices`, `oficio`), y el botón **Quitar límite**
   lo elimina. Importar el archivo no interrumpe lo que ya se escribió en la ficha.
3. **Oficio SEMARNAT (opcional)**: oficio, bitácora, fecha/vigencia, turno, superficies,
   titular, responsable técnico, especies, normas, vertientes y las filas de anualidades.
   Si se deja vacío, la captura manual solo guarda el predio (no crea autorización). Si
   hay datos del oficio, se crea o actualiza la autorización vinculada y se conserva su
   texto, URL, resolutivo y origen.

La importación del oficio (v3.18) lee la tabla del predio por columnas (nombre,
   municipio, estado y titular, aunque el titular ocupe varios renglones), captura los
   vértices UTM con o sin decimales y arma el polígono del oficio que se guarda como
   límite del predio; al reimportar sobre un predio existente prefiere el polígono del
   oficio si el límite estaba vacío o también era del oficio (respeta un límite
   importado de archivo o capturado a mano). También completa oficio, bitácora, fecha,
   vigencia, turno, ciclo, sistema, método, superficies, volumen, responsable, registro
   forestal, martillo, monograma, código, especies (tolera “Pinus, arizonica” y “Pimus”)
   y normas. Desde la **v3.19** también guarda `especiesAnualidad` con todas las Especies del
   campo Especie de las anualidades (p. ej. Juniperus spp., Otras hojosas, Pinus muerto,
   Pinus spp. y Quercus spp.); esas Especies son las que abren las opciones del marqueo y
   el desglose de todos los resúmenes por anualidad. Desde la **v3.20** las Especies aparecen
   en la tabla principal del **Resumen por anualidad** (columna Especies del oficio) y en el
   **Control de la clave** del año que corresponda, con Autorizado, Asignado, Marcado, Falta,
   Árboles, Avance y Estado; el asignado por Especie usa el cupo capturado por Especie o
   distribuye el cupo del grupo base según el volumen autorizado de cada Especie en el oficio
   (el filtro de anualidad de rodales actualiza el Control de la clave).

El predio guarda su propio límite en `geometria` y `limiteFuente`. Si el predio no tiene
límite importado ni pegado, y el oficio trae poligonal, el límite se toma del oficio
(`limiteFuente = 'oficio'`). En la ficha del predio se muestra **Límite del predio** con
su fuente y acciones **Ver límite en mapa**, **Editar límite** o **Agregar límite**. En el
mapa se dibuja como capa propia (`#1d4ed8`, trazo continuo) con la leyenda **Límite del
predio**; su popup muestra solo nombre, superficie y fuente, sin botón de edición (la
edición queda únicamente en la ficha/edición del predio). Cuando el predio ya tiene rodales
cargados en el mapa, el límite es solo referencia visual (no captura clics ni popup) y al
tocar se abre el **popup del rodal** con su información (superficie, intensidad, árboles,
grupos y avance). El botón **Abrir marqueo** del popup se habilita únicamente cuando el
**GPS está activo dentro del polígono de ese rodal**; sin GPS o fuera del rodal queda
deshabilitado con el aviso correspondiente, se actualiza en vivo al entrar o salir, y el
manejador bloquea cualquier intento forzado. Los rodales no programados para
aprovechamiento solo muestran información y **Ver rodal**, sin opción de marqueo.

### Importar rodales (KML, KMZ, SHP, GeoJSON)

- **KML/KMZ**: lee `Placemark` con `Polygon`, nombre, descripción y `ExtendedData`.
- **Shapefile**: acepta un `.zip` con `.shp`, `.shx`, `.dbf` y `.prj`, o seleccionar los
  archivos sueltos. Se usa la proyección del `.prj` cuando está disponible.
- **Plantilla shapefile**: la hoja de importación de rodales y el bloque de límite del
  predio ofrecen `plantillas/plantilla_rodales_shp.zip` (y su `LEEME.txt`), con 3 rodales
  de ejemplo en WGS84 y los campos `NUMERO`, `NOMBRE`, `ANUALIDAD`, `SUP_HA`, `INTENSIDAD`,
  `PINO_AUT`, `OCON_AUT`, `HOJ_AUT`, `PINO_REAL`, `OCON_REAL`, `HOJ_REAL`. `ANUALIDAD`
  (año de la clave, ej. `2026`) vincula cada rodal con los marqueos, el control de volumen
  y los filtros de rodales disponibles. Sirve para
  estandarizar la captura en campo y se puede importar tal cual o adaptar a los datos
  reales. Los nombres de campo de un `.dbf` están limitados a 10 caracteres.
- **Shapefile real de programas de manejo:** además de los alias por especie, reconoce
  `RODAL`, `SUPERFICIE`, `ANUALIDAD`, `VOL_PINO`, `VOL_ENC`, `VOL_TOTAL`, `CLAS_SUP`,
  `TRAT_SILV`, `SUBCLAS` y `NSUP`. Mapea `VOL_PINO` → Pino, `VOL_ENC` (encino/hojosa) →
  Hojosas y el remanente `VOL_TOTAL − VOL_PINO − VOL_ENC` → Otras coníferas. Con
  `ANUALIDAD` agrupa los polígonos por clave (varias anualidades en una sola importación),
  excluye por defecto las filas sin volumen o con `ANUALIDAD = 0` y permite revisar todas las
  filas en una **vista previa paginada** (40 por página). Las filas sin volumen o con
  `ANUALIDAD` vacía/0 que se marquen manualmente se importan con `anualidad = 0` y quedan
  como **No programado para aprovechamiento**. La geometría se redondea a 6
  decimales (~11 cm) para reducir el tamaño del estado sin perder precisión de rodal.
- **GeoJSON**: `FeatureCollection`, `Feature`, `Polygon` o `MultiPolygon`.

El asistente muestra una vista previa editable por polígono. Reconoce, entre otros, estos
campos (sin distinguir mayúsculas, acentos ni separadores):

| Dato | Alias habituales |
| --- | --- |
| Número de rodal | `NUMERO`, `NUM_RODAL`, `No. Rodal`, `RODAL`, `CLAVE`, `ID` |
| Superficie | `SUPERFICIE`, `SUP_HA`, `AREA_HA`, `HECTAREAS` |
| Volumen autorizado | `VOL_AUT_PINO`, `AUT_PINO`, `PINO_AUT`, `VOLUMEN_AUTORIZADO_PINO`, `VOL_AUT`, `AUTORIZADO` |
| Existencias reales | `EXIST_PINO`, `EXIST_OCONIF`, `EXIST_HOJOSA`, `VOL_REAL_PINO`, `PINO_EXIST`, `EXISTENCIAS` |
| Intensidad | `INTENSIDAD`, `INT_PCT` |

Los grupos de especie se configuran en **Ajustes → Grupos**. Si el archivo sólo trae un
total autorizado o de existencias, se asigna al grupo **Pino** y puedes redistribuirlo en
la vista previa. Si no hay superficie, se calcula del polígono. Los campos nativos del
shapefile se truncan a 10 caracteres, por eso también se aceptan formas cortas como
`EXIST_OCON`, `AUT_PINO` o `EXIST_HOJ`.

Al importar puedes **crear un predio nuevo** o agregar los rodales a uno existente.
Los polígonos se guardan como GeoJSON `Polygon`/`MultiPolygon` en WGS84.

#### Validación contra la poligonal autorizada

Si el predio destino tiene una autorización SEMARNAT vinculada, cada polígono se compara
con la poligonal del oficio antes de importar:

- **Dentro**: todos los vértices y el centroide caen en la poligonal.
- **Parcial**: sólo una parte de los vértices cae dentro.
- **Fuera**: ningún vértice ni el centroide cae dentro; el rodal se **desactiva** por
  defecto y requiere una confirmación explícita para importarse.

El resultado se guarda en `rodal.validacion` y puede recalcularse desde
**Predio → Validar rodales** o desde la ficha del rodal. La validación es geométrica
(punto en polígono sobre vértices y centroide), no una intersección catastral; para
casos limítrofes conviene revisar el rodal en el mapa.

#### Listado de rodales vinculado al mapa

El listado del predio y el mapa comparten los mismos filtros (`ui.rodalYear`,
`ui.rodalStatus` y `ui.rodalQuery`):

- En el listado: búsqueda por número/nombre y filtros de anualidad y estado (todos, con
  marcas, sin marcas, cupo excedido).
- En el mapa: botón compacto **Filtros** con el contador de rodales visibles
  (`#map-filter-count`), que inicia cerrado para dejar libre la vista del mapa y despliega un
  panel flotante con anualidad, estado, búsqueda y detalle de rodales visibles, además de
  **Limpiar** y **Listo**. Al cambiar un filtro se redibujan las capas y se encuadra el área
  visible; el panel también se compacta al tocar el mapa o con `Escape`.
- Cada rodal con geometría del listado muestra **Ver en mapa**: ajusta los filtros a su
  anualidad, abre el mapa del predio, encuadra y resalta el polígono y abre su ficha
  emergente.
- Al elegir un rodal en el mapa se resalta su contorno con mayor grosor.
- Los rodales **sin volumen autorizado y/o sin anualidad asignada** se muestran como
  **No programado para aprovechamiento** en el listado (badge y grupo **Sin anualidad**, sin
  barra de avance), el mapa (polígono gris discontinuo, tooltip y popup con la leyenda), la
  ficha (aviso y resumen sin controles de captura) y el informe. Conservan visualización,
  mapa, resumen, fauna, exportaciones e informe; no permiten capturar marqueo ni crear,
  activar, editar o eliminar marqueos. Al editar el rodal para asignarle volumen autorizado
  y anualidad, vuelve a estar programado y habilita el marqueo normal. En el mapa los
  rodales no programados se dibujan debajo de los programados: si dos polígonos se solapan,
  el popup del traslape corresponde al rodal programado y no muestra la leyenda. El popup
  no programado muestra su volumen autorizado real y, al editar un rodal sin anualidad, el
  formulario conserva **Sin asignar** hasta que se elija una clave.

### GPS dentro del rodal

El botón de ubicación activa `watchPosition` con alta precisión. La tarjeta inferior
indica:

- **Dentro del rodal N**: predio, superficie, intensidad, volumen marcado/autorizado y avance.
- **Fuera de rodal**: distancia y rumbo al rodal más cercano.
- **Coordenadas del lugar**: geográficas (`Lat 29.215000° N · Lon 107.835000° W`) y UTM
  (`Zona 13R · E 224,385 m · N 3,235,136 m`), calculadas en el dispositivo con la zona
  y banda correspondientes a la longitud.
- Precisión estimada del fix y acceso directo al marqueo del rodal.

Los árboles marcados mientras el GPS está dentro del rodal guardan latitud, longitud y
precisión. Se pueden mostrar como puntos en el mapa desde **Capas → Árboles marcados**.

### Marqueos parciales y anualidades

Un mismo rodal puede tener **varios marqueos parciales** (por campaña, brigada, fecha o
autorización). Cada marqueo guarda nombre, folio, fecha, estado (en captura / cerrado) y su
propio conjunto de marcas; el volumen autorizado del rodal se comparte entre todos.

- En **Rodal → Marqueo**, la barra superior permite elegir el marqueo activo o ver todo el rodal.
- En **Rodal → Marqueos** se crean, editan, cierran, reactivan y eliminan marqueos parciales. En un rodal **No programado para aprovechamiento** estos controles no aparecen y los manejadores bloquean altas forzadas con el aviso correspondiente.
- En **Rodal → Resumen** el informe y las exportaciones usan el marqueo activo; el botón
  “Informe de todo el rodal” genera el consolidado.
- Cada **rodal tiene su propia clave de anualidad** (por defecto la del predio). El predio agrupa los
  rodales por clave y permite filtrar y generar un **reporte consolidado de anualidad**.

### Modos de captura: árbol por árbol o resumen de libreta

Al abrir **Rodal → Marqueo** de un rodal programado, el selector superior permite elegir
cómo capturar el marqueo activo:

- **Árbol por árbol** (por omisión): conserva la captura existente por grupo, diámetro y
  altura; cada árbol guarda su volumen y, si el GPS está dentro del rodal, sus coordenadas.
- **Resumen de libreta de campo**: matriz editable **Ø × altura** con una pestaña por
  grupo de especie. Las filas de la matriz son los diámetros (cm) y las columnas las
  alturas (m); cada celda guarda el número de árboles de ese grupo, diámetro y altura. La
  matriz muestra en vivo los totales por **fila** (diámetro), **columna** (altura),
  **grupo** y **generales**, además del volumen del grupo y total con
  `(π / 4) × (D / 100)² × H × f × árboles` y el coeficiente mórfico del grupo; incluye
  una **nota** libre. Las categorías de diámetro/altura configuradas se muestran siempre y
  se agregan las que ya existan en filas guardadas. Al guardar, cada celda con conteo se
  convierte en una fila de `resumen.filas` (`grupo`, `diametro`, `altura`, `arboles`) y
  las celdas vacías o en cero no generan fila, de modo que se conserva la compatibilidad
  con el modelo, las exportaciones y el informe.

El resumen se guarda en el marqueo (`modo: 'resumen'`, `resumen.filas[]`, `resumen.nota`
y `resumen.actualizado`). En modo resumen, las marcas individuales previas del marqueo se
conservan pero se excluyen de las estadísticas, exportaciones e informe; las filas del
resumen se integran a los totales por grupo, diámetro, altura, producto y a la matriz
Ø × altura. Al volver a **Árbol por árbol** se restauran las marcas individuales sin
perder el resumen guardado. El resumen se puede editar desde tres lugares con la misma
matriz Ø × altura:

- **Rodal → Resumen → Editar resumen de libreta**.
- **Rodal → Marqueos → Editar** en un marqueo existente: la matriz aparece dentro del
  formulario del marqueo. Si el marqueo está en modo resumen, guarda los metadatos y la
  libreta (exige al menos un árbol si se modifican los conteos). Si está en modo árbol, la
  matriz es opcional y solo cambia el marqueo a modo resumen cuando se modifican o
  capturan conteos; editar solo los metadatos conserva el modo árbol y el resumen antiguo.
- **Informe del rodal** (`informe.html`), botón **Editar resumen de libreta** en la tabla
  **D. RESUMEN DE LIBRETA DE CAMPO**; el modal usa la misma matriz con pestañas por grupo
  y totales, valida al menos un árbol, guarda en `localStorage` y vuelve a renderizar.

Los rodales **No programado para aprovechamiento** no ofrecen estos modos ni permiten
edición forzada.

### Clave de anualidad y control de volumen

El campo **PERIODO** de cada fila de volúmenes por anualidad de la autorización genera la
**clave de anualidad**: el año de inicio del periodo (por ejemplo `01/07/2026–30/06/2027`
→ clave `2026`, también si el periodo cruza años). La clave se puede capturar manualmente
en la fila; si el campo está vacío o se dejó el autocompletado, se recalcula al cambiar el
inicio. La clave se guarda en la fila de anualidad y **se hereda al rodal**; el formulario
del rodal y la importación KML/KMZ/SHP/GeoJSON muestran solo las claves del autorizado.

- El **control de la clave** compara la suma del **volumen autorizado de los rodales** de
  ese año, del **volumen marcado** y del **volumen autorizado del periodo**, **total y por
  grupo de especie** (Pino, Otras coníferas, Hojosas).
- La regla es **máximo con aviso de faltante**: el control muestra cuánto falta por asignar
  o marcar, y **bloquea** al guardar un rodal si la suma excede el autorizado
  del periodo (total o de un grupo con cupo). Al **importar**, si la suma excede se genera
  una **observación** y se **toma el límite autorizado**: los volúmenes de los rodales
  seleccionados se ajustan proporcionalmente al cupo disponible (por grupo y luego por
  total), se guarda la observación en `rodal.observaciones` y en las notas de la
  autorización, y la importación continúa. El volumen marcado por encima del autorizado
  solo genera aviso, no bloquea la captura de marcas.
- Si el oficio no trae volumen autorizado para un grupo, se avisa **Sin cupo** sin bloquear
  ni aplicar tope en ese grupo.
- El control se ve en la ficha del predio, en la vista de la autorización, en la vista
  previa de importación -con un bloque por cada clave detectada en el archivo- y en el
  informe de la anualidad.
- Al importar un archivo con `ANUALIDAD`, la casilla **Usar ANUALIDAD del archivo** está
  activa por defecto; si se desactiva, todos los rodales se asignan a la clave de respaldo
  elegida en el selector. Antes de confirmar se recalcula el cupo por clave: si hay exceso,
  la vista previa lo muestra como **Observación** y al importar se toma el límite
  autorizado; también se pueden excluir filas o corregir volúmenes en la vista previa.

El predio de demostración “Ejido El Refugio (demo)” incluye **300 rodales** en dos
anualidades para probar la búsqueda, los filtros y el reporte consolidado.

### Reporte y tabla resumen por anualidad

Una vez importados los rodales, la ficha del predio muestra la sección **Resumen por
anualidad** (también accesible desde el botón de resumen en la barra del mapa del predio y
desde el aviso **Ver resumen** que aparece al terminar la importación). La tabla compara los
datos del oficio de autorización con los rodales importados en cada clave:

- **Anualidad**, periodo del oficio y claves presentes en el oficio, en los rodales y
  **Sin anualidad** para los rodales no programados.
- Oficio: volumen autorizado (m³) y superficie (ha); rodales importados y su superficie.
- Volumen asignado en los rodales, diferencia contra el oficio (faltante o exceso),
  volumen marcado y estado (**Completo**, **Faltan X m³**, **Asignado excedido**,
  **Marcado excedido**, **Sin rodales**, **Sin clave en oficio**, **Sin oficio** o
  **Sin anualidad**).
- Al **tocar una anualidad** se despliega el resumen de cada rodal de esa clave: número,
  superficie, autorizado, existencias reales, volumen marcado, árboles, % de cupo, estado
  (**Con marcas**, **Sin marcas**, **Cupo excedido** o **No programado**) y botón
  **Abrir** para ir a su ficha. También se muestran los avances por grupo de especie contra
  el oficio y las notas de faltante o exceso. La fila se puede abrir con clic, toque o
  teclado (`Enter` / espacio).
- El botón **Reporte comparativo por anualidad** abre `informe.html?predio=…&anualidades=1`
  con portada, tabla resumen del oficio vs. rodales importados, una sección por anualidad
  (comparativo por grupo y resumen de cada rodal) y el respaldo de la autorización SEMARNAT.

- **Indicador de conexión:** el encabezado de inicio muestra **En línea** (punto verde) o **Sin conexión** (punto ámbar) según el estado real de red; se actualiza al perder o recuperar internet y al volver a la app.

### Autorización SEMARNAT por QR

En **Inicio → botón + → “Desde oficio SEMARNAT”** (también disponible en **Predio → Vincular autorización**) la app lee el oficio resolutivo, crea el predio vinculado y llena una ficha editable:

1. **Cámara** o **Imagen**: decodifica el QR con jsQR, sin enviar nada a internet.
   Si el QR apunta al PDF oficial, aparece **Descargar e importar PDF**: con internet y
   sesión iniciada en Supabase, la app pide el archivo a la función de descarga del sitio
   (en GitHub Pages, la Edge Function `descargar-resolutivo` o `index`; en Vercel,
   `/api/descargar-resolutivo` con respaldo en la Edge Function), lo lee con pdf.js en el
   dispositivo y abre la ficha. Si no hay sesión, red o ninguna función está disponible,
   la app muestra un aviso claro con **Abrir PDF oficial** e **Ir a la pestaña PDF**, y
   quedan disponibles la pestaña **PDF** y **Texto**.
2. **PDF**: pega la liga del oficio para descargarlo directo o carga un PDF ya descargado;
   pdf.js extrae el texto localmente.
3. **Texto**: pega el contenido del oficio si el PDF es escaneado.

**Cámara y permisos (v3.21).** Al tocar **Iniciar cámara**, la app solicita el permiso con
`getUserMedia` antes de cargar jsQR (para conservar el gesto del usuario en Safari/iOS),
prueba primero la cámara trasera a 1280×720 y reintenta con configuraciones más simples si
falla; si el permiso está bloqueado, no hay cámara o está ocupada por otra aplicación,
muestra el estado y las instrucciones para habilitar la cámara en Chrome/Edge (candado →
Permisos del sitio → Cámara) y Safari/iPhone (aA → Configuración del sitio web → Cámara).
La cámara requiere HTTPS o localhost. Al tocar **Detener**, cambiar a otra pestaña, cerrar
la hoja o abrir otra hoja, el stream se apaga y se libera el dispositivo. Las pestañas
**Imagen**, **PDF** y **Texto** siguen disponibles como alternativa. El estado y la ayuda de
cámara se muestran arriba del video; si la app está dentro de un marco (iframe) se avisa y se
ofrece abrirla en pestaña nueva; si el video no se reproduce se muestra `PlaybackError`
(v3.22). `index.html` carga `app.js?v=3.22` y el service worker (`rodal-v70`) sirve
`app.js`/`styles.css` primero por red con respaldo en caché para que las correcciones no
queden atrapadas en una caché anterior.

**Resumen del predio, Marqueo, ruta GPS y sanidad (v3.25–v3.26).** En la ficha del predio,
después de la tarjeta de autorización, aparecen **Polígono autorizado** (superficie del
polígono, superficie oficial, vértices, datum/zona; **Ver en el mapa**, **Descargar KML**
y **Mapas del área**) y **Origen y trazabilidad** (origen, resolutivo, fecha de carga y
vértices). La barra principal agrega **Marqueo** (`nav-marqueo`, seis accesos:
Predios, Marqueo, Mapa, Biodiversidad, Guía, Ajustes). La vista Marqueo vincula predio,
anualidad y rodales autorizados, activa el GPS y calcula el rodal más cercano con
**distancia y rumbo** (haversine y rumbo inicial; línea directa al punto más cercano
del polígono). **Ver ruta en el mapa** abre el mapa con `route.rutaRodalId`, dibuja la
polilínea y la etiqueta de distancia/rumbo, y reemplaza la tarjeta GPS por la tarjeta de
ruta. **Iniciar marqueo** solo se habilita con el GPS dentro del rodal, igual que el
popup del mapa. En fauna se agrega **fotografía de evidencia** (`foto` JPEG máx. 1280 px,
calidad 0.72), con captura, vista previa, miniatura, visor y columna `foto_evidencia` en
el CSV. El rodal tiene la pestaña **Sanidad** (fichas CONAFOR de plagas y enfermedades,
con agente, hospedante, metodología de muestreo, árboles evaluados/afectados,
incidencia calculada, severidad, defoliación, síntomas, acción, GPS y foto opcional),
exportable a CSV e incluida en `informe.html`. Supabase agrega `rodal_fauna.foto` y la
tabla `rodal_sanidad` con RLS y RPC `rodal_sync`. En la **v3.26**, el menú **Marqueo** inicia
pidiendo seleccionar el predio: mientras no haya predio elegido solo se muestra el selector
(y no se inicia el GPS ni se despliega información); al elegirlo se muestran, en orden,
selector de predio, información del predio/autorización, anualidad, rodales autorizados y
ruta. En la **v3.27** se agregan **10 ilustraciones SVG de apoyo** en `guia-arte.js`
(precacheado en `sw.js`) para la Guía de campo. En la **v3.28**, el predio guarda su
**UMAFOR** detectada del límite con `umafor-geo.js` (capa `UMAFORES_2013`), el módulo
**SiBiFor** pasa a **Guía** (cuarta pestaña) y **Marqueo** elige entre fórmula + coeficiente
o modelos SiBiFor de la UMAFOR (con los 16 modelos Vf/Vta de la UMAFOR 1005 incluidos).
`styles.css?v=3.28` y `app.js?v=3.28`; caché `rodal-v76`. En la **v3.30** se añade
`manejo-arte.js` con **15 esquemas SVG** (uno por cada tratamiento y cuatro piezas
específicas de **corta de selección**, el tratamiento de más del 80 % de los predios) y la
Guía incluye el apartado `#manejo-seleccion`; el **popup del mapa** muestra **Tratamiento
silvícola** y la **captura del marqueo** se reordena para dejar especies, diámetro y altura
en la primera pantalla, con las tarjetas de volumen/UMAFOR, geometría, sanidad y manejo
después. `manejo-arte.js` se precachea; `styles.css?v=3.30`, `app.js?v=3.30`; caché
`controlforestal-v78`. En la **v3.29** la app se
llama **Control Forestal MX · Sistema de Trazabilidad para el marqueo de arbolado**
(se conservan las claves internas `rodal.*`), cada rodal guarda `metodoManejo` y
`tratamientoSilvicola`, la Guía suma la pestaña **Manejo forestal** y el informe muestra
método y tratamiento. `manejo-forestal.js` se carga antes de `app.js`; `styles.css?v=3.29`,
`app.js?v=3.29`; caché `controlforestal-v77`.

**Guía con pestañas de apoyo y Registros por predio (v3.26).** **Guía** tiene tres
pestañas: **Guía general**, **Registro de fauna** y **Sanidad forestal**; las dos nuevas
explican paso a paso el llenado de los formularios (campos, opciones, GPS, fotografía de
evidencia, metodologías CONAFOR, incidencia, severidad, signos/síntomas, errores frecuentes
y buenas prácticas). **Biodiversidad → Registros** muestra primero el selector de **predio**
y no despliega métricas, filtros ni listado hasta elegirlo; luego muestra solo los registros
de ese predio (con filtros por rodal, año, grupo, tipo y búsqueda), **Limpiar** conserva el
predio y el CSV exporta el predio seleccionado. Al guardar fauna desde el módulo, ese predio
queda seleccionado.

**Guía de campo con imágenes de apoyo (v3.27).** El archivo `guia-arte.js` define
`window.GUIA_ARTE` con 10 ilustraciones y diagramas SVG offline: flujo de trabajo
(Guía general), avistamiento vs. indicio, formulario de fauna anotado, tipos de indicio
y fotografía correcta/incorrecta (Registro de fauna); metodologías CONAFOR, cálculo de
incidencia (50 evaluados / 12 afectados = 24 %), escala de severidad, signos/síntomas y
tres tomas de fotografía del daño (Sanidad forestal). `guiaFigHTML()` inserta cada
figura con título y pie de apoyo dentro de `.guide-fig`. `index.html` carga
`guia-arte.js` antes de `app.js?v=3.27`; `sw.js` (`rodal-v75`) lo incluye en `ASSETS`.

**UMAFOR del predio, SiBiFor en Guía y volumen vinculado al marqueo (v3.28).**
`umafor-geo.js` contiene 224 polígonos simplificados (tolerancia 0.002°) de
`UMAFORES_2013` con clave, nombre y entidad, y se carga antes de `app.js` (precacheado en
`rodal-v76`). Al guardar el predio, `umaforDetectGeometry()` identifica la UMAFOR a partir
del límite (o del polígono del oficio / primer rodal), y el predio guarda `umafor`,
`umaforNombre`, `umaforEntidad` y `volModo` (`formula` o `sibifor`). El formulario del
predio muestra la UMAFOR detectada, permite corregir la clave y elegir el modo; la ficha
del predio muestra una tarjeta con UMAFOR, modelos disponibles y selector de modo. En
Marqueo, `marqueoVolCardHTML()` muestra la UMAFOR, el número de modelos de la UMAFOR, el
modelo aplicable a la especie seleccionada y el selector **Fórmula + coeficiente** /
**Modelos SiBiFor**; la vista previa de alturas, la captura árbol por árbol, la matriz Ø ×
altura, los resúmenes, el CSV, el informe (`informe.html`) y el control de anualidades usan
el modo del predio. Con SiBiFor se elige primero un modelo **Vf (fuste)** y, si no existe,
**Vta (total árbol)**; si la especie no coincide o no hay modelos, se usa la fórmula con
coeficiente y se avisa en pantalla. Al cambiar de modo se recalculan las marcas del predio
(`recalcPredioVolumes(p, true)`). Los roles Admin/Responsable Técnico pueden cambiar el
modo; Auxiliar de campo lo ve en solo lectura. El esquema agrega `rodal_predios.umafor`,
`umafor_nombre`, `vol_modo` y `rodal_marcas.especie`.

**Panel de usuarios: botón directo Predios (v3.55).** Cada fila de usuario no administrador del panel (nube y local) muestra **Predios** para marcar sus predios sin editar el resto de la cuenta; en nube guarda con `rodal_miembro_actualizar` (`p_predios`, `p_todos=false`). Un Administrador o root ve todos los predios por diseño: no muestra el botón y la hoja de edición indica que primero debe cambiarse el rol a Responsable Técnico o Auxiliar para asignar predios concretos.

**Criterios de conservación y protección (v3.54).** Después de **Validar rodales** se cargan dos KML/KMZ independientes por predio (**Atributos de Alto Valor de Conservación** y **Franjas de protección**). La app lee polígonos, líneas y puntos y al abrir el **marqueo** avisa **Aplicar criterios de Conservación y Protección** cuando un criterio está dentro del rodal o a ≤ 50 m (buffer), con tipo, nombre y distancia. Los criterios viajan en `p.criterios` (local y snapshot), sin cambios de esquema. Detalle en `../MODULO-CRITERIOS-CONSERVACION.md`.

**Uso del suelo y vegetación por predio (v3.53).** Configura una capa vectorial de Ellipsis Drive (o PostGIS) en **Mapa → Geoportal** y activa **Usar esta capa para el resumen de uso del suelo y vegetación por predio**; la app descarga los polígonos, los recorta con el polígono del predio (`polygon-clipping`, MIT) y muestra en la ficha el resumen por categoría (ha y %), cobertura, descarga GeoJSON/CSV y el recorte en el mapa. Caché offline; capas raster no se recortan (usar vectorial o WMS). Detalle en `../MODULO-USO-SUELO.md`.\n\n**Control de usuarios y predios rediseñado (v3.52).** Admin/root ven todos los predios, cargan nuevos y los asignan desde el panel de usuarios o desde **Predio → Acceso de usuarios → Asignar usuarios**. Los usuarios nuevos inician sin predios de la nube (`prediosTodos=false`, sin casilla “Todos los predios”): solo ven los que crean —se asignan a su cuenta y se suben automáticamente a la nube— y los que el administrador les asigne. El Auxiliar también puede crear y editar predios propios; en predios asignados ajenos solo cambia rodales/marcas. Se actualizan `usuarios.js`, formularios/paneles, `allowedPredioSet`, `supabase/schema.sql` v3.52 (`rodal_sync` acepta predios nuevos de `campo`, `predios_todos` se ignora fuera de admin/root, `prediosCreados`) y la Edge Function `admin-usuario`; volver a ejecutar `supabase/schema.sql` y redesplegar `admin-usuario`. Detalle en `../MODULO-USUARIOS.md`.\n\n**Varios polígonos por predio (v3.51).** La lectura de vértices UTM detecta varios polígonos separados dentro del mismo oficio (encabezados `Polígono 1`, `Polígono A`, reinicio de numeración o vértice de cierre repetido). Cada uno conserva nombre, vértices y superficie (`poligonos`), se agrupan en un `MultiPolygon` ligado al mismo predio, se muestran en la ficha/vista, se dibujan con color propio en el mapa y se exportan como `Placemark` independientes en el KML. SQL: `poligonos` en `rodal_autorizaciones` y `poligono` en `rodal_autorizacion_vertices` (`rodal_sync`, vista y `authSQL`); volver a ejecutar `supabase/schema.sql`. Detalle en `../MODULO-PERMISO-MODIFICACION.md`.\n\n**Importación de permisos de modificación al programa de manejo (v3.50).** El flujo **QR → PDF** (y PDF/texto) reconoce el formato 2024 de modificación: portada con titular/predio/superficie total/municipio/estado, oficio, autorización original, fechas de solicitud y dictamen, tipo de aprovechamiento y modificación, vigencia, turno/ciclo, método o sistema de manejo, resumen de superficie a intervenir/volumen, anualidades 2–15 sin guiones (clave = año de inicio), vértices UTM de varias páginas, especies que cruzan de página y condicionantes 7–14 con protección, acordonamientos y reforestación por año. Se agregan campos nuevos a `autorizacion`, ficha de predio, vista y `supabase/schema.sql` (columnas + `rodal_sync`); los datos ausentes del formato quedan vacíos. Versión 3.50, `app.js?v=3.50`, `styles.css?v=3.50`, caché `controlforestal-v98`; detalle en `MODULO-PERMISO-MODIFICACION.md`. **Requiere volver a ejecutar `supabase/schema.sql`.**

**Guía y Biodiversidad más ilustrativas (v3.49).** Se agregan `guia-ambiental-arte.js` (11 esquemas SVG: ruta de restauración, diagnóstico de erosión, obras en laderas, cárcavas, presas, cuenca y caja de captación, señales de agua, regeneración, carga animal y pastoreo rotado) y `biodiversidad-esquemas.js` (7 esquemas: registro, identificador guiado, anatomía de ficha, zonas UTM 12N/13N, pisos altitudinales, categorías NOM-059 y método MER). Las figuras se dibujan sin conexión con SVG propios; cada una tiene botón **Ampliar** (`data-action="fig-zoom"`) que la abre a 1050 px en una hoja con desplazamiento horizontal para leer etiquetas en teléfono. Se conservan las 10 figuras originales de la Guía (`guia-arte.js`) y las 26 ilustraciones de especies (`biodiversidad-arte.js`). Versión 3.49, `guia-ambiental-arte.js?v=3.49`, `biodiversidad-esquemas.js?v=3.49`, caché `controlforestal-v97`; detalle en `MODULO-GUIA-AMBIENTAL.md` y `MODULO-BIODIVERSIDAD.md`.

**Geoportal: predios persistentes y WMS visibles (v3.48).** Al importar predios (KML/SHP/GeoJSON o **Importar predios**) la capa **Predios importados** se activa, encuadra los polígonos y conserva sus features al publicarse en Supabase/PostGIS, al refrescar y al recargar. Si en la nube ya existe una capa sistema con otro id, los polígonos se migran a esa capa y se elimina la copia local para no duplicar **Predios importados**; el guardado de sincronización espera a que termine la publicación para evitar carreras que vacíen la capa. Las capas **WMS** del catálogo (23 de INEGI, SEMARNAT y CONAFOR) y las creadas manualmente se agregan **visibles y activas por defecto** (se dibujan debajo de los polígonos vectoriales), se pueden ocultar y volver a mostrar, y siguen sin ser descargables. Versión 3.48, `geoportal.js?v=3.48`, caché `controlforestal-v96`; detalle en `MODULO-GEOPORTAL.md`.

**Guía ambiental: Restauración, Agua y Pastoreo forestal (v3.48).** La pestaña **Guía** agrega tres pestañas con contenido offline (`guia-ambiental.js`): **Restauración ambiental** (LGPEJA 2026, reforma LGDFS, ruta de decisión, diagnóstico de campo, 26 obras del Manual CONAFOR 2023 con medidas y mantenimiento, cálculo de separación de presas y checklist); **Agua** (LGPEJA, NOM vigentes, lectura de manantiales, tabla de señales y buenas prácticas); y **Pastoreo forestal** (LGPEJA art. 165, NOM-152-SEMARNAT-2023, NOM-020 cancelada, UGM/carga animal, regeneración y buenas prácticas en bosques templados). Cada módulo permite anotar acciones con estado, fecha, predio, rodal, cantidad, responsable y observaciones, cambiar estado, eliminar (autor o admin/responsable), exportar CSV y marcar checklist; todo se guarda en `localStorage['rodal.guia.ambiental.v1']` y funciona sin conexión. Versión 3.48, `guia-ambiental.js?v=3.48`, caché `controlforestal-v96`; detalle en `MODULO-GUIA-AMBIENTAL.md`.

**GPS de campo: Go To y brújula (v3.47).** En **Mapa → GPS de campo** se agrega **Ir a coordenada (Go To)** para ingresar un destino en **geográficas decimales**, **DMS** o **UTM con zona/región/hemisferio**; muestra la coordenada en los tres formatos, calcula distancia y rumbo, presenta guía de dirección y añade **brújula** (con permiso iOS y orientación absoluta/relativa) que orienta la rosa y la aguja hacia el destino. En el mapa GPS dibuja marcador de destino y línea desde la posición actual; el destino se guarda en el dispositivo y persiste al recargar. Versión 3.47, `app.js?v=3.47`, `styles.css?v=3.47`, caché `controlforestal-v95`; detalle en `MODULO-GPS-CAMPO.md`.

**Importar predios cargados y catálogo WMS (v3.46).** El panel admin de **Mapa → Geoportal** agrega **Importar predios**, que carga en la capa del sistema **Predios importados** los polígonos de los predios y rodales ya existentes en la app (deduplicados y publicados a Supabase/PostGIS si hay sesión admin), y **Catálogo WMS** con 23 capas públicas de **INEGI** (8), **SEMARNAT** (10) y **CONAFOR/IDEFor** (5, con aviso si el servidor está en mantenimiento); también se puede configurar una capa WMS manual (URL, capas, versión, fuente, estilos, atribución). Las capas WMS se dibujan en línea con `L.tileLayer.wms` en EPSG:4326, no se descargan como GeoJSON y los roles no administradores solo las consultan. Versión 3.46, `geoportal.js?v=3.46`, caché `controlforestal-v94`; detalle en `MODULO-GEOPORTAL.md`.

**Geoportal de capas de polígonos y zoom a rodales (v3.45).** En **Mapa → Geoportal** se consultan capas de polígonos en campo: **PostGIS/Supabase** (QGIS edita directamente `rodal_geo_poligonos`; ver `supabase/geoportal-postgis.sql`), **Ellipsis Drive** (API v3 con `pathId`, `timestampId` y token opcional) y la capa local **Predios importados**, creada o actualizada al importar KML/SHP/GeoJSON y publicada en Supabase si hay sesión de administrador. Solo admin/root configura capas (RPC validadas en servidor); los demás roles consultan y descargan GeoJSON si la capa es descargable. Incluye panel de capas colapsable, capas base, popup de propiedades, caché local offline, refresco automático cada 4 s (Ellipsis 30 s o manual) y publicación Realtime. En **Marqueo → Rodales autorizados** cada rodal agrega **Zoom** (mapa enfocado y popup) y la tarjeta destino **Zoom al rodal**; la ruta de marqueo se conserva. El **filtro del mapa** encuadra los rodales filtrados y el panel agrega **Zoom**. Versión 3.45, `geoportal.js?v=3.45`, caché `controlforestal-v93`; detalle en `MODULO-GEOPORTAL.md`.

**Zoom, consulta del rodal e información en el mapa de marqueo (v3.44).** El popup del rodal en el mapa general agrega **Zoom al rodal** (encuadra y resalta el polígono, reabre su información) y **Consultar**; **Abrir marqueo** sigue bloqueado sin GPS o fuera del rodal. **Consultar** abre la ficha en **modo consulta sin captura** con banner, controles de captura/edición deshabilitados y **Activar captura** habilitado solo con GPS dentro del rodal. En el mapa del rodal durante la captura, el polígono muestra una etiqueta al señalarlo y al tocarlo abre una ficha con avance, superficie, anualidad, tratamiento, existencias y árboles, con acciones **Zoom al rodal**, **Consultar** y **Mapa**. Versión 3.44, caché `controlforestal-v92`; sin cambios SQL.

**Captura de marqueo: resumen dividido y matriz automática (v3.43).** En **Resumen de libreta** la matriz editable queda a la izquierda y el mapa del rodal a la derecha en mitades. En **Árbol por árbol** se agrega debajo una **matriz automática de captura** (Ø × altura) con el resumen en vivo de lo marcado, totales por grupo y el botón **Guardar / editar desde la matriz**. En ambos modos la vista se desplaza hacia abajo para mostrar a todo el ancho el cálculo de volumen, sanidad y manejo. Versión 3.43, caché `controlforestal-v91`; sin cambios SQL.

**Cuenta root · nivel superior y gobierno global (v3.42).** Cada dispositivo crea la cuenta local `root` (contraseña inicial `marqueo1`, cambiable) con control sobre todas las cuentas locales, incluidas las de administrador; las cuentas root solo las modifica root. En Supabase se agrega el rol **Root**: un administrador puede crear la primera cuenta Root y después solo root crea/modifica root. Al iniciar como root en cualquier dispositivo se muestra **Gobierno global de cuentas** para listar todas las cuentas de todos los espacios y restablecer contraseña, activar/desactivar o eliminar (protegiendo propietarios con datos). Versión 3.42, caché `controlforestal-v90`; requiere `schema.sql` v3.42 y redesplegar `admin-usuario`.

**Captura de marqueo en campo con vista dividida (v3.41).** En **Rodal → Marqueo** el modo de captura queda arriba; la vista se divide en teclado de captura de diámetros/alturas a la izquierda, barra de avance vertical al centro y mapa del rodal a la derecha ocupando el alto disponible. Versión 3.41, caché `controlforestal-v89`; sin cambios SQL.

**Mapa GPS con puntero preciso y zoom automático (v3.40).** El mapa de **GPS de campo** usa cursor de precisión (crosshair) en lugar de mano/pan y, al activar el GPS, hace zoom automático a la posición actual (nivel 17) con el marcador visible, respetando después el zoom manual. Versión 3.40, caché `controlforestal-v88`; sin cambios SQL respecto a v3.39.

**Controles de sincronización y último editor (v3.39).** Solo el administrador y los usuarios con predios asignados o creados por ellos pueden actualizar o sincronizar. El Responsable Técnico que da de alta un predio queda asignado y conserva acceso; los predios ajenos no asignados se mantienen intactos. **Ajustes → Nube** muestra al admin la tarjeta **Última actualización en la nube** (usuario, correo, rol, fecha, dispositivo y predios modificados) y avisa antes de reemplazar la nube; la ficha del predio muestra alta y última actualización. Versión 3.39, caché `controlforestal-v87`; requiere ejecutar `supabase/schema.sql` v3.39.

**Mapas integrados en GPS y captura de marqueo (v3.38).** La pestaña **GPS de campo** muestra un mapa fijo con capas Satélite/Calles/Terreno y herramientas para dibujar manualmente polígonos, líneas y puntos tocando el mapa (con superficie/distancia en vivo), además de la grabación con GPS dibujada en vivo. En **Rodal → Marqueo** se mantiene un mapa del rodal fijo con el polígono resaltado, capas base, GPS en vivo (dentro/fuera del rodal) y marcas georreferenciadas junto al panel de captura compacto desplazable. Versión 3.38, caché `controlforestal-v86`; sin cambios SQL.

**GPS de campo en el menú Mapa (v3.37).** La vista **Mapa** agrega la pestaña **GPS de campo**: posición en vivo con coordenadas geográficas (decimal y DMS) y UTM, precisión, altitud, velocidad y rumbo; grabación de tracks con distancia/tiempo, medición de superficies por polígono con hectáreas y perímetro, puntos GPS y formularios con datos forestales; ficha imprimible/HTML; filtros, búsqueda y exportación GPX/GeoJSON/CSV; capas GPS en el mapa. Los registros se guardan en `db.gps` offline y se sincronizan con la tabla Supabase `rodal_gps_registros` (RLS y permisos por predio). Versión 3.37, caché `controlforestal-v85`.

**Control de usuarios en Supabase desde cualquier equipo (v3.36).** La pantalla de ingreso autentica en Supabase Auth con usuario o correo y resuelve rol, espacio y predios con `rodal_acceso_actual()` usando `rodal_perfiles`; el panel de usuarios (`#cloud-users-card`) crea, edita, restablece contraseña, desactiva y elimina cuentas con la Edge Function `admin-usuario`, muestra las cuentas locales pendientes para migrarlas y conserva el panel local como respaldo sin sesión. Cada dispositivo guarda un espejo local con PBKDF2 de la última contraseña válida para entrar sin conexión; `cloudVerifyAccess()` revalida la sesión. El cambio de contraseña propio se hace en Supabase Auth y la sincronización queda disponible para todos los roles con sesión; la pestaña Nube sigue siendo solo del administrador. Versión 3.36, caché `controlforestal-v84`.

**Panel de accesos solo app y nube solo administrador (v3.35).** El panel de usuarios administra únicamente cuentas locales de la aplicación, con 4 indicadores, botón Crear nuevo usuario (formulario desplegable), búsqueda, filtros, tarjetas y matriz de privilegios. Nube/Supabase y el equipo se gestionan solo en Ajustes → Nube para el administrador; la pestaña se oculta y las acciones/sincronización se bloquean para otros roles. Se conservan roles, predios, PBKDF2, bloqueo y auditoría.

**Caminos OSM y ruta sin conexión (v3.34).** Ajustes → Datos → Caminos para ruta sin conexión descarga vías OpenStreetMap por Overpass y las guarda en IndexedDB; sin internet la app rutea localmente con Dijkstra por esos caminos (distancia, tiempo, rumbo y polilínea reales) y avisa si falta el grafo. Prueba: `rutas-offline-test.mjs`.

**Ajustes con pestañas, panel amigable y ruta por caminos (v3.33).** Ajustes se organiza en General, Marqueo, Datos, Nube y App; el panel de usuarios incorpora encabezado, 4 indicadores, búsqueda instantánea, filtros por rol/inactivos, tarjetas y estado vacío. La ruta al rodal más cercano consulta OSRM/OpenStreetMap por carretera, dibuja la polilínea real, muestra distancia/tiempo/rumbo, usa caché local (`rodal.rutas.v1`), permite recalcular y cae a línea directa con aviso sin conexión. Pruebas: `ajustes-panel-test.mjs`, `ruta-caminos-test.mjs`.

**Exportación del informe a Excel (v3.32).** El informe (`informe.html`) agrega el botón **Exportar Excel** (`#excelbtn`); `informe-xlsx.js` recorre las secciones renderizadas y genera un `.xlsx` OOXML real con JSZip, una hoja por sección más **Índice**, estilos, celdas combinadas, formato numérico y anchos de columna. Funciona sin conexión para rodal, marqueo parcial, anualidad y consolidado por anualidades; descarga `Informe_MRV_<predio>_<tipo>_<fecha>.xlsx`. Validado con `informe-excel-test.mjs` y LibreOffice Calc.

**Control de usuarios, privilegios y predios (v3.31).** `usuarios.js` (`FOREST_USERS`) implementa el registro local con contraseñas cifradas PBKDF2-SHA256 con sal, política de 8+ con letras y números, bloqueo de 5 minutos tras 5 fallos, protección del último administrador y bitácora. El panel de control de usuarios (solo admin) permite alta, edición, rol, predios, activar/desactivar, eliminar, restablecer contraseña y cambiar la propia; los no administradores solo ven los predios asignados. En Supabase: `rodal_miembro_predios`, `predios_todos`, helpers y RLS por predio, `rodal_estado`/`rodal_sync` filtrados y Edge Function `admin-usuario`. `usuarios.js` se precachea en `controlforestal-v79`.

**Esquemas de tratamientos, selección y captura optimizada (v3.30).** `manejo-arte.js`
define `window.MANEJO_ARTE` con 15 SVG offline: uno por cada tratamiento (`seleccion`,
`regeneracion_arboles_padres`, `liberacion_preaclareo`, `aclareo_1`…`aclareo_4`,
`saneamiento`, `matarrasa`, `no_corta`, `otro`) y cuatro piezas de selección
(`seleccion_semaforo`, `seleccion_ejemplo`, `seleccion_estructura`, `seleccion_grupos`). La
Guía inserta cada esquema en la tarjeta del tratamiento (`.manejo-fig`) y crea el apartado
`#manejo-seleccion` con >80 % de los predios, semáforo marcar/dejar/no marcar, ejemplo de 8
árboles, estructura De Liocourt, criterios de SiPlaFor, selección en grupos y errores
frecuentes. `popupHTML()` agrega **Tratamiento silvícola** (`data-pop-tratamiento`) en
rodales programados y no programados. `tabMarqueo()` reordena la captura para mostrar
especies, diámetro y altura en la primera pantalla; `marqueoVolCardHTML`, `geoHTML`,
`sanidadEntry` y `manejoRodalCardHTML` van después. `manejo-arte.js` se precachea en
`controlforestal-v78`.

**Manejo forestal del rodal y nueva identidad (v3.29).** `manejo-forestal.js` define
`window.MANEJO_FORESTAL` con 8 métodos (`mmobi`, `mds`, `sicodesi`, `sicosup`, `sisise`,
`siscma`, `mixto`, `otro`) y 11 tratamientos (`seleccion`,
`regeneracion_arboles_padres`, `liberacion_preaclareo`, `aclareo_1` a `aclareo_4`,
`saneamiento`, `matarrasa`, `no_corta`, `otro`) basados en el Manual CONAFOR (2017), el
manual de SiPlaFor v2.0 (2015) y la NOM-152-SEMARNAT-2006. Cada rodal guarda
`metodoManejo` y `tratamientoSilvicola`; el formulario (`rodalForm`) muestra los selectores
`metodo_manejo` y `tratamiento_silvicola`, una ayuda dinámica con descripción, **Marcar** y
**Dejar**, y la referencia del oficio si existe. `manejoRodalCardHTML()` muestra la tarjeta
en la ficha del rodal; el listado añade `Manejo: MDS · …`; `informe.html` incluye método y
tratamiento en portada y sección 1. `guiaManejoHTML()` crea la pestaña **Manejo forestal**
de Guía con SiPlaFor, métodos, tratamientos y un resumen de 8 pasos para el marqueo. La
importación infiere `tratamientoSilvicola` desde `TRAT_SILV`. El esquema agrega
`rodal_rodales.metodo_manejo` y `tratamiento_silvicola`; el manifiesto incluye estos campos
y los de UMAFOR del predio. El nombre visible de la app cambia a **Control Forestal MX** y
su subtítulo a **Sistema de Trazabilidad para el marqueo de arbolado** en título, encabezado,
login, manifest e informe.

**QR por cámara e imagen en iPhone (v3.24).** La cámara conecta la vista previa en cuanto
`getUserMedia` responde (antes de esperar a jsQR, para conservar el gesto en Safari/iOS),
espera frames reales (`readyState ≥ 2` y `videoWidth > 0`) en lugar de depender de la
promesa `play()` —que en iOS puede rechazarse o quedar pendiente—, escanea cuadros de hasta
800 px de lado mayor y carga jsQR en paralelo. La pestaña **Imagen** ya no usa
`capture="environment"`: permite tomar foto, elegir de la galería o una captura. Las fotos
se dibujan en escalas seguras (1600, 2400, 900 y 640 px de lado mayor) para no exceder el
límite de canvas de iOS con fotos de 12/48 MP, con fondo blanco para PNG transparentes; el
input se limpia al terminar para poder repetir la misma imagen. `ensureScript` tolera
scripts ya presentes, reintentos y tiempo de espera.

**Filtros del mapa (v3.24).** En el mapa principal el panel **Filtros** ordena
**Predio → Anualidad → Rodal** (después Estado y búsqueda). El selector **Predio** lista
«Todos los predios» y cada predio con su número de rodales; el selector **Rodal** muestra
solo los rodales del predio y la anualidad elegidos (con «Todos los predios» y «Todas»
agrupa los rodales por predio con optgroup). Al elegir un predio o una anualidad se limpia
el rodal y el mapa se limita a los rodales que cumplen los filtros; al elegir un rodal queda
solo ese rodal. Cada vez que se aplica un filtro, el mapa hace **zoom automático** a los
rodales visibles; si los filtros cambian durante una animación, se detiene la animación
anterior para aplicar el nuevo encuadre. **Limpiar** restablece Predio, Anualidad, Rodal,
Estado y búsqueda. En el mapa abierto desde un predio el Predio aparece fijo y Rodal solo
lista los de ese predio. `styles.css?v=3.24` y `app.js?v=3.24`; caché `rodal-v72`.

El servidor de resolutivos de SEMARNAT no envía CORS, por eso la descarga directa desde el
navegador no es posible y pasa por una función del servidor. En GitHub Pages la app usa la
Edge Function de Supabase (`supabase/functions/descargar-resolutivo/index.ts`, ver
`../DESPLIEGUE-GITHUB-SUPABASE.md`, sección B.6.1) y reconoce la función tanto con el
nombre `descargar-resolutivo` como con el nombre por omisión del editor (`index`). En
Vercel intenta primero `/api/descargar-resolutivo` y, si falta o no está configurada,
recurre a la Edge Function. Si ninguna está disponible, no muestra errores de Vercel: guía
a abrir el PDF oficial, descargarlo y cargarlo en la pestaña **PDF**. Sin internet el flujo
manual sigue igual: leer el QR → abrir/descargar el oficio → cargarlo en la pestaña
**PDF**. Luego la app reconoce:

- nombre del predio, municipio, estado y titular;
- oficio, bitácora, fecha y vigencia;
- turno, ciclo de corta, sistema silvícola y método;
- superficies total, forestal, a aprovechar y a intervenir, y volumen total;
- las 20 filas de volumen por anualidad y especie, cada una con su **clave de anualidad** derivada del periodo (editable);
- responsable técnico, registro forestal, martillo, monograma y código;
- especies, normas citadas y superficies segregadas;
- los vértices de la poligonal, enteros o con decimales (datum WGS84; el resolutivo
  OR-130/AR/0827/2026 trae 14 vértices con tres decimales y forma un polígono de 32,229.99 ha).

La lectura del oficio (v3.18) separa primero la tabla del predio por columnas, tolera
titulares en varios renglones y reconoce las especies aunque el oficio omita “por” o
escriba “Pinus, arizonica” o “Pimus durangensis”. Los vértices se toman de la tabla
entre “Latitud Norte / Y (m)” y “2. TURNO”, con decimales o sin ellos; el polígono
resultante se usa como límite del predio y se muestra en la ficha con su número de
vértices. En la tarjeta de la autorización del predio, **Reimportar oficio** vuelve a
cargar el QR/PDF sobre el mismo predio sin duplicar la autorización.

**Especies del campo Especie (v3.19).** La lista se guarda en `autorizacion.especiesAnualidad`
(orden de aparición en las anualidades) y cada Especie se asigna a un grupo base: `Pinus`,
`Pino` y `Pinus muerto` → Pino; `Quercus`, `Encino`, `Hojosas` y `Otras hojosas` → Hojosas;
`Juniperus`, coníferas y las demás → Otras coníf. En el **marqueo** los chips son las
Especies del oficio para la anualidad del rodal, con el cupo autorizado de esa Especie y lo
marcado; las Especies sin volumen en la anualidad aparecen atenuadas con «sin cupo». Cada
marca guarda `especie` y `grupo` base (el coeficiente mórfico y el cupo del rodal siguen
siendo por grupo base); el resumen de libreta usa las mismas Especies como pestañas de la
matriz Ø × altura y cada fila guarda `grupo` + `especie`. La pestaña **Resumen** agrega una
sección **Por especie**; el resumen por anualidad, el control de la clave, la ficha de la
autorización, los informes (comparativo por anualidad, anualidad y rodal, incluido el editor
de resumen del informe) muestran el desglose por Especie (autorizado, marcado, avance y
estado) con los campos Asignado y Falta; el CSV exporta el nombre de la Especie; el resumen
por anualidad muestra una columna con las Especies del oficio y el control de la clave (año
seleccionado) su tabla de control por Especie. El asignado por Especie usa el cupo capturado
por Especie si existe; el cupo de rodales por grupo base se reparte entre las Especies de su
grupo según su volumen autorizado en el oficio de la anualidad. Las capturas antiguas sin
especie se agrupan como «Sin desglose de especie (capturas por grupo)».

Los vértices del oficio se interpretan como coordenadas **UTM en metros** (zona 13N por
defecto, editable en la ficha) y se convierten a WGS84. Así la app puede dibujar la
poligonal autorizada, calcular su superficie, exportarla y usarla como área de descarga.

Antes de guardar puedes corregir cualquier campo. La autorización queda en
`db.autorizaciones[]` con el **texto completo del oficio** y se vincula a un predio
(`autorizacionId`). Desde la ficha se puede **editar**, **descargar el SQL** listo para
Supabase o **eliminar** (sin tocar rodales ni marcas). La sección **Polígono autorizado**
abre el mapa con los vértices numerados, descarga la poligonal en **KML** y calcula la
descarga de **mapas sin conexión** recortada al polígono. El informe MRV usa esa misma
poligonal como croquis cuando el rodal todavía no tiene geometría. También agrega una hoja
“Respaldo de la autorización SEMARNAT” con la ficha y la tabla de volúmenes anuales.

El SQL generado usa las tablas `rodal_autorizaciones`, `rodal_autorizacion_anualidades`
(incluida la columna `clave`) y `rodal_autorizacion_vertices`. Para el oficio de ejemplo ya está listo
`supabase/carga_autorizacion_quebrada_cebollas.sql`.

### Mapas sin conexión

La imagen base es satelital de **Esri World Imagery**, con capas alternativas de calles
(OpenStreetMap) y terreno (OpenTopoMap). Para campo:

1. Conéctate y abre **Mapa → Descargar zona** (o Ajustes → Descargar mapas).
2. Elige el nivel de detalle (rápido, detalle o máximo) y un margen alrededor.
   La app calcula teselas, MB y espacio libre antes de descargar.
3. Descarga y listo: las teselas quedan en Cache Storage (`rodal-tiles-v1`).
   Si se interrumpe, vuelve a lanzar la descarga: se reanuda y omite lo ya guardado.

Para **50 000 ha** el nivel “Rápido” (z14–16) ocupa del orden de **60 MB** (2 300–2 500
teselas); “Campo” (z15–17) ronda **230 MB** y “Detalle” (z16–18) unos **900 MB**. La app
limita la descarga al espacio libre real del dispositivo (pide almacenamiento persistente
y mantiene la pantalla activa cuando el navegador lo permite). La guía de despliegue
incluye la tabla completa y el procedimiento recomendado.

La app incluye un mosaico de ejemplo para los predios sembrados (El Cajón y La Ciénega)
en `vendor/offline/`. En producción conviene usar una fuente de imágenes licenciada;
el uso de Esri/OSM/OpenTopoMap queda sujeto a sus términos.

### Nube (Supabase, recomendado para usuarios y sincronización)

La app sigue siendo local-first. `cloud-config.json` define la URL del proyecto, la clave
pública y el espacio (`principal`). El **inicio de sesión de la app** se hace en la pantalla
de ingreso con una cuenta de Supabase (usuario o correo y contraseña); la pestaña
**Ajustes → Nube** (solo administrador) queda para revisar la configuración, probar la
conexión, sincronizar y administrar el equipo.

- **Control de usuarios en Supabase:** el panel **Ajustes → General → Panel de control de
  usuarios** crea, edita, restablece contraseña, desactiva y elimina cuentas mediante la
  Edge Function `admin-usuario`; las cuentas locales antiguas se migran desde el mismo panel.
- **Sincronizar ahora** publica tus cambios y trae los de los demás. **Sincronización
  automática** (activada por defecto): guarda unos segundos después de cada cambio y
  sincroniza al recuperar internet.
- **Sincronización rápida y tolerante a fallos:** cuando el espacio ya tiene base local,
  la app consulta primero `rodal_estado_meta` (revisión, rol y autor, muy liviano) y evita
  bajar el estado completo si la nube no cambió; si hay cambios locales los publica con
  `rodal_sync`. Si la función `rodal_estado_meta` aún no existe en la base, degrada al flujo
  completo sin fallar. Las peticiones usan tiempo de espera con cancelación, reintentos con
  retroceso ante errores transitorios (hasta 3 en modo manual) y los cambios hechos durante
  una sincronización en curso quedan marcados como pendientes y se reenvían solos al
  terminar.
- **Roles por espacio (3 niveles):** se asignan en **Ajustes → General → Panel de control
  de usuarios** y se guardan en `rodal_perfiles` y `rodal_miembros`.
  - **Admin** (`admin`): control total; además administra usuarios y equipo.
  - **Responsable Técnico** (`tecnico`): predios, autorizaciones, configuración, importación de geometrías y todo lo de campo; no administra usuarios ni reemplaza la nube.
  - **Auxiliar de campo** (`campo`): marca árboles, rodales existentes, marqueos, fauna, mapas y reportes.
  Los miembros se crean desde el panel o se agregan por correo; su rol, estado y predios se
  validan en el servidor.
- **Colaboración segura:** la copia remota lleva una revisión; si otro usuario publicó
  antes, el servidor responde `CONFLICTO_REVISION` y no escribe. La app baja, mezcla en
  tres vías (base, local, nube) y reintenta. Dos personas pueden marcar rodales distintos
  del mismo predio sin pisarse; si cambian el mismo dato, la app pide elegir.
- La función SQL `rodal_sync` actualiza en una sola llamada las tablas normalizadas
  (`rodal_predios`, `rodal_rodales`, `rodal_marqueos`, `rodal_marcas`, `rodal_fauna`,
  `rodal_autorizaciones`, `rodal_autorizacion_anualidades`, `rodal_autorizacion_vertices`)
  y la copia exacta. Las columnas `clas_sup`, `tratamiento` y `subclas` de
  `rodal_rodales` conservan la clasificación de sitio, el tratamiento silvícola y la
  subclase que vienen del shapefile.
- RLS de **solo lectura** para miembros activos; el DML directo está revocado y toda
  escritura pasa por RPC que validan rol y revisión.

> La URL debe ser `https://xxxx.supabase.co`, **sin** `/rest/v1/`. Sin sesión iniciada,
> Supabase responde `permission denied` porque el RLS exige un usuario autenticado.

> Después de actualizar la app, vuelve a ejecutar `supabase/schema.sql` completo en el
> SQL Editor (es idempotente) y despliega la Edge Function `admin-usuario`. El esquema
> v3.37 agrega `rodal_gps_registros` (GPS de campo) y actualiza `rodal_sync` y
> `rodal_filtrar_estado` con filtrado por predio; conserva `rodal_perfiles` y las RPC de
> inicio de sesión sin borrar datos.

El esquema y las instrucciones están en `supabase/schema.sql` y
`DESPLIEGUE-GITHUB-SUPABASE.md`.

## Informe institucional / MRV

En **Rodal → Resumen → “Informe SEMARNAT / MRV”** se abre `informe.html`, un documento
imprimible (A4) que se arma con los datos reales del rodal o del marqueo parcial activo.
También se puede generar el **consolidado de una anualidad** desde el predio y el
**reporte comparativo por anualidad** (`informe.html?predio=…&anualidades=1`), con la
tabla resumen del oficio vs. rodales importados y el detalle de cada rodal por clave.

- **Portada, datos generales, volumen autorizado, existencias reales y marcado por grupo y por producto.**
- Si el marqueo se capturó como **resumen de libreta de campo**, incluye la tabla **D. RESUMEN DE LIBRETA DE CAMPO** con filas (grupo, Ø, altura, árboles, volumen), notas, fecha de actualización y el botón **Editar resumen de libreta** para corregirlo sin salir del informe; el modal usa la misma matriz **Ø × altura** con pestañas por grupo, totales por fila/columna/grupo y validación de al menos un árbol.
- Matriz Ø × altura con árboles y volumen por celda.
- Gráficas SVG de distribución diamétrica, de altura y de productos.
- Bloque **MRV**: indicadores de calidad, cobertura y precisión GPS, huella SHA-256 del
  conjunto, cadena de custodia, lista de verificación y firmas.
- Croquis SVG generado desde el polígono y las coordenadas GPS de las marcas.
- **Respaldo de la autorización SEMARNAT**: ficha del oficio, vigencia, superficies,
  especies, normas, áreas segregadas y tabla de volúmenes por anualidad con columna **Clave**.
- En el **consolidado de anualidad** incluye el **control de la clave**: autorizado del
  periodo, asignado en rodales, marcado y faltante por asignar, total y por grupo.
- El **reporte comparativo por anualidad** agrega la tabla resumen del oficio vs. rodales
  importados (superficie, volumen asignado, diferencia y estado), el comparativo por grupo,
  el resumen de cada rodal por clave y el respaldo de la autorización.
- Variantes: **rodal completo**, **marqueo parcial** (con su folio), **anualidad**
  (tabla por rodal, totales, MRV y croquis con todos los polígonos) y **comparativo por
  anualidad** (todas las claves del predio).

Es un **documento de apoyo**, no un formato oficial de la SEMARNAT. El detalle del formato,
la correspondencia con las plantillas de La Soledad y la lógica MRV están en
`../INFORME-MRV-SEMARNAT.md`. La plantilla institucional en Excel con datos reales de
ejemplo está en `../informes/`.

El botón imprime a PDF desde el navegador; también funciona sin conexión porque
`informe.html` queda en la caché del service worker.

## Cálculo del volumen

```
V = (π / 4) · (D / 100)² · H · f
```

`D` en cm, `H` en m y `f` el coeficiente mórfico del grupo (editable en Ajustes).
Con D = 30 cm, H = 15 m y f = 0.50 → ≈ 0.530 m³, el orden del ejemplo del video.

En producción, `f` se sustituye por la tabla de volumen del género que se carga desde
el sistema central; aquí el coeficiente cumple ese papel y queda visible y auditable.

## Módulo Biodiversidad

La barra principal tiene seis accesos: **Predios**, **Marqueo**, **Mapa**, **Biodiversidad**,
**Guía** y **Ajustes**. **Marqueo** (`route.name = 'marqueo'`) integra predio, anualidad,
rodales autorizados, ruta GPS y el botón **Iniciar marqueo**; **Biodiversidad**
(`route.name = 'biodiversidad'`) es la vista principal para registrar fauna durante el
recorrido del marqueo, con el **rodal** como unidad mínima de manejo. El detalle completo está en
[`../MODULO-BIODIVERSIDAD.md`](../MODULO-BIODIVERSIDAD.md).

- **Sub-pestañas (v3.17):** **Registros** (por defecto; desde la v3.26 primero se elige el
  **predio** y después se muestran sus métricas, filtros y listado), **Guía** (Guía de
especies), **Territorio** y **NOM-059** (NOM-059-SEMARNAT-2026). El botón flotante **+** sigue disponible en las tres
  primeras y se oculta en NOM-059. Guía, Territorio y NOM-059 se pueden consultar
  **sin predios ni rodales**.
- **Guía de especies (v3.16):**
  - **26 fichas técnicas offline** (8 aves, 12 mamíferos, 6 reptiles) de la Sierra Madre
    Occidental: Guajolote silvestre, Trogón elegante, Carpintero bellotero, Búho
    cornudo, Halcón cola roja, Correcaminos norteño, Paloma de collar, Chara verde,
    Oso negro, Puma, Lobo mexicano, Coyote, Zorra gris, Venado cola blanca, Venado
    bura, Jabalí, Coatí, Tejón, Ardilla de Arizona, Liebre de California, Víbora de
    cascabel, Coralillo, Lagartija de collar, Lagartija espinosa de Clark, Culebra
    chirrionera y Culebra de agua.
  - Cada ficha: ilustración SVG esquemática propia, nombre científico, etiqueta UICN
    global, **caja NOM-059-SEMARNAT-2026** (categoría y alcance: especie, subespecie o
    no listada, con enlace a la ficha NOM), claves de identificación, huellas e indicios,
    ambiente, altitud, actividad, dieta, especies similares y notas de campo.
  - **Buscador** sin acentos ni mayúsculas (nombre común, científico, alias, rasgos,
    huellas, hábitat, notas), **chips de grupo** con conteo y **chips de ambiente**
    (templado, encinar, seco, matorral, ripario, abierto), **Limpiar** y contador
    `N de 26`.
  - **Lectura rápida de indicios:** 5 acordeones (huella, rasgo, heces, restos, piel)
    con qué mirar y tip de campo.
  - **Identificador guiado:** 5 pasos (grupo, tamaño, ambiente, actividad, evidencia)
    con opción *No estoy seguro*; propone hasta 8 especies probables con porcentaje de
    coincidencia y confianza (Alta/Media/Baja), con botones **Ver ficha** y
    **Registrar**; **Atrás** y **Reiniciar**.
  - **Registro precargado:** la ficha ofrece **Registrar indicio** y **Registrar esta
    especie** (abre el formulario compartido con grupo, tipo y especie precargados);
    las filas de registro con especie conocida muestran el botón
    **Ficha**. El datalist de especie incluye nombres comunes y científicos.
- **Territorio (v3.16):**
  - **Herramienta de campo · Coordenadas, DMS y UTM:** convierte latitud/longitud
    decimal a grados-minutos-segundos y UTM WGS84; muestra UTM automática, 12N y 13N
    con la zona preferida resaltada, zona sugerida según el meridiano 108° W, estados
    posibles por recuadro aproximado y validaciones; botones **Convertir**,
    **Usar GPS** y **Limpiar**.
  - **Especies probables por ambiente y altitud:** filtro sobre las 26 fichas por
    ambiente y altitud (m s.n.m.), con acceso directo a la ficha.
  - **Acervo geográfico:** 3 estados de referencia con recuadros aproximados, 6 pisos
    altitudinales (0–600 a > 3,200 m), 9 regiones o áreas naturales protegidas de
    referencia (Sierra Tarahumara, PN Cumbres de Majalca, PN Basaseachic, RB Janos,
    APRF Campo Verde, RB La Michilía, Mexiquillo–El Tecuán, Meseta de Cacaxtla y
    Sierras y valles de Sinaloa) y 9 cuencas hidrográficas, con enlaces a fichas.
  - Los datos viven en archivos JS locales cargados antes de `app.js`
    (`biodiversidad-arte.js`, `biodiversidad-especies.js`,
    `biodiversidad-especies-mamiferos.js`, `biodiversidad-especies-reptiles.js`,
    `biodiversidad-geo.js`, `nom059-2026-norma.js` y `nom059-2026-especies.js`) y en la
    caché actual `rodal-v74` (introducidos en `rodal-v65`); no requieren red ni cambian
    el esquema de datos.
- **NOM-059-SEMARNAT-2026 (v3.17):**
  - **La norma:** hero con 2,759 taxa, 4 categorías y 362 referencias; resumen *En 30
    segundos*; acordeones E/P/A/Pr con definición, conteo y regla de asignación (MER o
    vías directas); integración de la Lista (propuestas, expediente, nivel taxonómico,
    revisión y exclusión); MER de los Anexos I y II; cambios de la edición 2026; en
    campo y en trámites; texto completo de 12 apartados (con definiciones y tabla del
    Anexo II); bibliografía de 362 referencias con buscador y paginación; considerandos
    y prefacio.
  - **Especies:** 2,759 taxa (E 47, P 599, A 943, Pr 1,170; 1,620 endémicas) con
    búsqueda sin acentos ordenada por relevancia, filtros por grupo (8), categoría,
    zona (Chihuahua, Durango, Sinaloa) y solo endémicas, tarjetas con chips de entidad
    y paginación de 30 en 30.
  - **Ficha NOM:** categoría y definición, taxonomía, nombres comunes, sinónimos,
    autoridad, endemicidad, UICN global, posibles coincidencias regionales, **fichas
    regionales ampliadas** (21 especies de la Sierra Madre Occidental y Durango),
    **zonas con registros públicos GBIF en México** por entidad (destacando Chihuahua,
    Durango y Sinaloa), **referencias de la NOM** (ficha regional + grupo/subgrupo/
    familia + menciones del género o epíteto) y alta precargada de avistamiento para
    aves, mamíferos y reptiles.
  - **Zonas (match territorial):** por entidad, tarjetas de resumen (Chihuahua 368,
    Durango 366, Sinaloa 364 especies a nivel especie), chips de categoría, fichas regionales destacadas,
    regiones y ANP de referencia con fichas y especies de la guía, listado filtrable de
    taxa con registros y cruce **Guía de 26 especies vs. NOM 2026** (7 de especie, 9
    solo subespecie o población, 10 no listadas).
  - **Datos offline:** `nom059-2026-norma.js` (norma, resumen, 362 referencias,
    considerandos y prefacio) y `nom059-2026-especies.js` (Lista, estados GBIF, IUCN y
    21 fichas regionales). El detalle, la metodología y los límites están en
    [`../MODULO-NOM-059.md`](../MODULO-NOM-059.md).
- **Qué registra:** avistamientos (individuos, parvadas, machos adultos) e indicios
  (huella, rasgo y signo, restos, piel, heces, otro) de **aves, mamíferos y reptiles**,
  con especie o descripción, **cantidad**, **sexo** (macho/hembra/mixto), **edad**
  (cría/juvenil/adulto/mixto), **fecha**, **hora**, nota y **coordenada GPS opcional**
  (latitud, longitud y precisión; botón **Usar mi ubicación** y **Quitar**).
- **Tablero:** métricas de **Registros**, **Riqueza de especies**, **Avistamientos** e
  **Indicios**; riqueza por grupo (aves, mamíferos, reptiles); **Shannon (H′)** y
  **equidad de Pielou (J′)** calculados con la frecuencia de registros por especie;
  hasta 10 especies más registradas.
- **Filtros y búsqueda:** chips de grupo y tipo con conteo, búsqueda por especie, nota,
  subtipo, grupo, predio, municipio o rodal, y selects de predio, rodal dependiente y
  año; botón **Limpiar**.
- **Listado:** agrupado por **predio + rodal** con número de registros y especies; cada
  fila muestra grupo, tipo/subtipo, cantidad, sexo, edad, fecha, hora, nota y GPS; botones
  **Editar** y **Eliminar** (con confirmación).
- **Formulario compartido:** el alta desde el módulo (FAB), desde la pestaña **Fauna**
  del rodal y desde la edición permiten elegir predio y rodal; al mover un registro de
  rodal conserva su `id`. Si no hay predios con rodales se avisa *Primero crea un predio
  con rodales*.
- **CSV:** `biodiversidad_registros.csv` con columnas `predio, rodal, anualidad, grupo,
  tipo, subtipo, especie, cantidad, sexo, edad, fecha, hora, lat, lng, precision_m,
  nota`, respetando los filtros activos y con BOM UTF-8.
- **Compatibilidad:** los registros antiguos de fauna (solo grupo, tipo, especie, nota y
  fecha) se migran con `subtipo = ''`, `cantidad = 1`, `sexo/edad/hora = ''`, GPS nulo;
  se guardan en `r.fauna[]` y se comparten con la pestaña Fauna del rodal, el respaldo
  JSON, la sincronización y Supabase (`rodal_fauna` ampliada con `subtipo`, `cantidad`,
  `sexo`, `edad`, `hora`, `lat`, `lng`, `precision_m` y RPC `rodal_sync` actualizado).
  En bases existentes hay que volver a ejecutar `supabase/schema.sql`.
- **Roles:** todos los roles (incluido Auxiliar de campo) pueden capturar, editar y
  eliminar registros de biodiversidad.
- **Referencia de muestreo:** la fuente SiMarFor cita recorrer anualmente 1/10, 1/5 o
  1/12 de la superficie aprovechable para observar la fauna; la app lo muestra como
  referencia y no impone la fracción.

## Manejo forestal del rodal

Cada rodal guarda `metodoManejo` y `tratamientoSilvicola` (columnas aditivas
`rodal_rodales.metodo_manejo` y `tratamiento_silvicola`). El catálogo en
`manejo-forestal.js` resume los métodos **MMOBI, MDS, SICODESI, SICOSUP, SISISE, SISCOMA,
mixto** y los tratamientos **selección, regeneración con árboles padres, liberación con
preaclareo, aclareos 1.º–4.º, saneamiento, matarrasa y no corta**, con descripción, qué
marcar, qué dejar y fuentes. La pestaña **Manejo forestal** de Guía (segunda de cinco)
explica SiPlaFor, cada método y cada tratamiento, y cierra con un resumen de campo.
Detalle en [`../MODULO-MANEJO-FORESTAL.md`](../MODULO-MANEJO-FORESTAL.md).

## Módulo SiBiFor

El módulo **SiBiFor** vive en la quinta pestaña de **Guía** (**Guía → SiBiFor**); ya no
está en Ajustes ni en la barra principal. Al abrirse, la barra marca **Guía** como activo,
el FAB permite crear un parámetro (para Admin/Responsable Técnico) y la vista conserva
filtros, buscador y calculadora. Administra parámetros biométricos por **UMAFOR** y
especie. Los estados piloto son **Chihuahua** (`08`), **Durango** (`10`) y **Sinaloa**
(`25`); la clave de UMAFOR debe tener 4 dígitos e iniciar con el código del estado.

- **UMAFOR del predio y vinculación con Marqueo:** al crear o editar un predio con su límite,
  la app detecta la UMAFOR con `umafor-geo.js` (shapefile `UMAFORES_2013` simplificado: 224
  polígonos con clave, nombre y entidad), la guarda en el predio y la muestra en su ficha.
  El predio guarda el modo de cálculo (`formula` o `sibifor`). En **Marqueo → Cálculo de
  volumen** se puede alternar entre **Fórmula + coeficiente** y **Modelos SiBiFor** de esa
  UMAFOR; con SiBiFor se busca el modelo de volumen de la UMAFOR y la especie capturada
  (primero Vf de fuste; si no hay, Vta total árbol). Si no hay coincidencia, se usa la
  fórmula con el coeficiente del grupo y se avisa. Cambiar de modo recalcula las marcas del
  predio. El nombre de la UMAFOR también se autocompleta en el formulario SiBiFor desde la
  capa geográfica.
- **Modelos regionales UMAFOR 1005 incluidos:** semilla única (`semilla1005`) con 16
  modelos Schumacher-Hall de Quiñonez-Barraza (INIFAP, 2015), *Sistema Volumétrico
  Eco-regional para la UMAFOR 1005 “Santiago Papasquiaro y Anexos”*: Vf (fuste) y Vta
  (total árbol) para *Pinus durangensis, P. arizonica, P. leiophylla, P. teocote,
  P. engelmannii, P. lumholtzii, P. ayacahuite* y *Quercus sideroxila*, con fuente, notas y
  estadísticos de validación (R²a, RCME, CV, SP). Se etiquetan `UMAFOR 1005` y son editables;
  si se eliminan no se vuelven a sembrar.

- **Modelos soportados:**
  - **Volumen (Schumacher-Hall):** `vrtacc = a0·d^a1·h^a2`,
    `vramascc = b0·d²`, `vtacc = vrtacc + vramascc`,
    `vrtasc = vrtacc·g2` (para `d > 7.5 cm`; `g2` opcional).
  - **Ahusamiento-volumen (Fang et al. 2000):** sistema compatible con tramos `I1` en
    `[p1, p2)` e `I2` en `[p2, 1]`; calcula `di` (cm), `disc = di·g1` (cm),
    `V = a0·d^a1·h^a2` y `vi` (m³) a la altura de interés.
  - **Índice de sitio (GADA Chapman-Richards):** `f(t) = 1 − e^(−a·t)`,
    `IS = H1·[f(t_ref)/f(t1)]^(b0+b1/X)` y altura esperada `H2` a una edad futura `t2`.
- **Captura manual y editable:** campos de estado, UMAFOR, nombre, código `sp`, especie,
  grupo, parámetros del modelo, estadísticos (`n`, `REMC`, `R²`),
  `t_ref`, fuente, notas y casilla de ejemplo. Se valida `a0,a1,a2 > 0` (y `b0,g2 ≥ 0`)
  en volumen; `a0,a1,a2,b1,b2,b3,g1,g2 > 0` y `0 < p1 < p2 < 1` en ahusamiento;
  `a > 0`, `b1 ≠ 0` y `t_ref > 0` en sitio; `R²` entre 0 y 1 y `REMC ≥ 0`.
- **Sin las 6,414 ecuaciones oficiales precargadas:** la app advierte que las 6,414
  ecuaciones oficiales por UMAFOR y especie están en el CD-ROM anexo al manual CONAFOR
  (2018), no incluido en el PDF. Se siembran **3 ejemplos del manual** de la UMAFOR `0801`
  Casas Grandes, Chihuahua, etiquetados **ejemplo del manual** (recargables sin duplicar) y
  los **16 modelos regionales Vf/Vta de la UMAFOR 1005** documentados por INIFAP (2015).
  El resto de parámetros oficiales se captura manualmente. Los nombres de UMAFOR se
  autocompletan desde la capa `UMAFORES_2013` y la referencia del manual (`0801`, `0808`).
- **Calculadora en vivo:** los resultados se recalculan al escribir; bloquea `d ≤ 7.5 cm`,
  alturas incoherentes o edades inválidas.
- **Permisos y persistencia:** Admin y Responsable Técnico capturan, editan y eliminan;
  Auxiliar de campo solo consulta y calcula. Los parámetros se guardan en
  `db.config.sibifor.parametros[]` (dentro de `rodal.marqueo.v1`, respaldo JSON y hash de
  configuración sincronizada).
- **Verificación con los ejemplos del manual:** *Pinus arizonica* (d=45.5 cm, h=27.3 m)
  → `vrtacc = 2.198`, `vramascc = 0.141`, `vtacc = 2.339`, `vrtasc = 1.750 m³`;
  *P. durangensis* (d=46, h=19.2, hst=0.05, hi=16) → `di = 14.01 cm`,
  `disc = 12.38 cm`, `V = 1.614`, `vi = 1.596 m³`; índice de sitio → `28.78 m`,
  `28.86 m` y `30.28 m` en los tres casos del manual. Detalle, cita y erratas en
  [`../MODULO-SIBIFOR.md`](../MODULO-SIBIFOR.md).

## Categorías por defecto

- Diámetros: 10, 15, 20, …, 60 cm (configurables, cualquier paso).
- Alturas: 5, 10, 15, 20, 25 m (configurables).
- Grupos: Pino, Otras coníferas, Hojosas (coeficiente propio).

## Datos

Todo se guarda primero en `localStorage` del dispositivo (`rodal.marqueo.v1`, formato
interno versión 5). Si el estado supera la cuota de `localStorage` (por ejemplo cientos de
rodales con geometrías), la app guarda el respaldo completo en **IndexedDB**
(`rodal-almacen` / `estado` / `actual`), deja la marca `rodal.idbmeta.v1` y al abrir la app
hidrata ese respaldo antes del primer render; en **Ajustes → Aplicación → Almacenamiento**
se muestra el modo activo (`Local del dispositivo`, `Respaldo ampliado (IndexedDB)` o
`Solo memoria`). La app funciona sin cuentas ni servidor. Opcionalmente puedes
conectar **Supabase** para respaldar y colaborar; aun así el dispositivo conserva su
copia local y sigue operando sin señal. Los datos existentes de la versión anterior se
migran automáticamente y reciben la geometría de demostración cuando corresponde.

- **CSV de árboles**: una fila por marca (predio, rodal, marqueo, grupo, Ø, altura, volumen,
  latitud, longitud, precisión, marcador, fecha, árboles y origen). En modo resumen se
  exporta una fila por fila de libreta con `origen = resumen`, sin las marcas individuales
  excluidas.
- **CSV de biodiversidad**: una fila por avistamiento o indicio filtrado con predio,
  rodal, anualidad, grupo, tipo, subtipo, especie, cantidad, sexo, edad, fecha, hora,
  latitud, longitud, precisión y nota (`biodiversidad_registros.csv`).
- **Respaldo JSON**: estado completo, reimportable desde Ajustes.
- **GeoJSON**: polígono del rodal con volumen autorizado y marcado.
- **Supabase**: copia exacta + tablas normalizadas (`rodal_predios`, `rodal_rodales`,
  `rodal_marqueos`, `rodal_marcas`, `rodal_fauna`, `rodal_autorizaciones`,
  `rodal_autorizacion_anualidades`, `rodal_autorizacion_vertices`) para consultas y reportes,
  con equipo y roles en `rodal_miembros` y control de revisión en `rodal_snapshots`.

## Estructura

```
forestal-pwa/
  index.html            app shell
  styles.css            sistema visual (claro/oscuro, móvil primero)
  app.js                estado, cálculos, vistas, mapa, GPS, importación y nube
  manejo-forestal.js    catálogo de métodos de manejo y tratamientos silvícolas
  guia-arte.js          ilustraciones SVG de la Guía de campo
  umafor-geo.js         capa UMAFORES_2013 simplificada para detectar la UMAFOR del predio
  sw.js                 caché offline de la app y de las teselas
  manifest.webmanifest  instalación PWA
  icon.svg / icon-maskable.svg  íconos vectoriales
  icon-192.png / icon-512.png  íconos estándar
  icon-maskable-192.png / icon-maskable-512.png  íconos maskable
  apple-touch-icon.png  ícono para iPhone/iPad
  .nojekyll             compatibilidad con GitHub Pages
  cloud-config.example.json  plantilla opcional de Supabase
  cloud-config.json     configuración opcional (viene vacía)
  vendor/leaflet/       motor de mapas Leaflet 1.9.4
  vendor/shpjs/         lector de shapefiles + JSZip
  vendor/jsqr/          lector de QR offline (jsQR)
  vendor/pdfjs/         extracción de texto de PDF offline (pdf.js)
  vendor/offline/       mosaico satelital de ejemplo y manifiesto de teselas
  fuente/transcripcion_simarfor.txt   transcripción usada como fuente
```

En la raíz del repositorio:

```
.github/workflows/pages.yml   publicación automática en GitHub Pages
supabase/schema.sql           tablas, RLS, vistas y función rodal_sync
DESPLIEGUE-GITHUB-SUPABASE.md guía de despliegue y operación
```

## Correspondencia con el video

| Momento | Idea del video | Implementación |
|---|---|---|
| 30:46 | Definición de marqueo: aplicar tratamientos silvícolas señalando el arbolado a cortar | Flujo completo de marqueo por rodal |
| 40:03 | Evitar tarjetas de marqueo, lápiz y captura posterior | Registro digital directo en la app |
| 43:08 | Cálculo manual de volúmenes por categoría → cálculo automático | Volumen por árbol y acumulado en vivo |
| 54:08 | Informes: relación de marqueo y por rodal | Pestaña Resumen + exportación CSV/JSON/GeoJSON |
| 59:25 | Interfaz: pino / otras coníferas / hojosas, superficie, volumen autorizado y marcado, intensidad | Panel de marqueo y chips por grupo |
| 66:10 | Selección de categoría diamétrica y luego de altura | Pasos 1 y 2 con grilla de botones |
| 68:54 | Revertir un marqueo equivocado con confirmación | “Revertir último” + hoja de confirmación |
| 71:22 | Comparar árboles autorizados vs. removidos y avance del volumen | Panel marcado/autorizado e intensidad aplicada |
| 78:31 | Categorías configurables según la región | Ajustes: diámetros y alturas editables |
| 80:29 | Módulo de fauna (aves, mamíferos, reptiles) | Pestaña Fauna con avistamiento o indicio |
| 83:02 | Uso offline y transferencia por archivo | PWA offline + respaldo JSON/CSV |
| 91:16 | Ahorro de hasta 75 % en tiempos de captura e informes | Sin recaptura: el informe sale del mismo registro |

## Límites conocidos

- La sincronización combina cambios concurrentes por entidad (rodal, marqueo, marca,
  fauna, autorización y predio). Si dos técnicos editan **el mismo** registro de forma
  distinta, la app pide elegir; conviene asignar rodales distintos a cada brigada.
- El volumen se calcula con el coeficiente mórfico del grupo (fórmula) o, si el predio lo
  tiene configurado y su UMAFOR tiene modelo, con el modelo SiBiFor de la UMAFOR/especie;
  no se importan tablas de volumen por género desde un sistema central.
- El módulo **SiBiFor** no incluye las 6,414 ecuaciones oficiales (CD-ROM anexo del
  manual no distribuido con el PDF) ni parámetros de Sinaloa; los 3 ejemplos cargados son
  demostrativos y los 16 modelos de la UMAFOR 1005 provienen del cartel de INIFAP (2015)
  para esa UMAFOR; los demás parámetros oficiales se capturan manualmente. La capa
  `umafor-geo.js` es una referencia simplificada de `UMAFORES_2013`: en límites dudosos
  conviene verificar la UMAFOR con la autoridad o el prestador de servicios técnicos.
- Los informes son de campo (CSV/JSON/GeoJSON), no el formato oficial de la Secretaría.
- El registro de fauna es local y en la nube; la **coordenada GPS es opcional** y depende
  de la señal del dispositivo (en navegador requiere HTTPS o localhost). El módulo
  Biodiversidad calcula Shannon y Pielou con frecuencia de registros y no impone la
  fracción anual de muestreo (1/10, 1/5 o 1/12), que es una referencia de la fuente.
  La lista de especies del datalist es una ayuda, no un catálogo oficial. Las fichas,
  el identificador guiado, las especies probables y el acervo geográfico (pisos,
  regiones/ANP, cuencas, recuadros estatales y UTM 12N/13N) son contenido curado de
  apoyo: los estatus NOM-059/UICN, las delimitaciones de las ANP y los rangos de
  especies deben verificarse con la norma vigente, CONANP y CONABIO antes de usarse en
  trámites.
- **NOM-059-SEMARNAT-2026:** el texto oficial del DOF es la referencia legal; el
  resumen y las fichas son de apoyo. Las coincidencias por entidad provienen de
  registros públicos de GBIF (pueden estar incompletos o contener errores; en taxa
  infraespecíficos corresponden al nombre base de la especie) y no son distribución
  potencial oficial. Los estatus de la Lista 2026 cambian por acuerdo de la Semarnat;
  la app debe regenerarse si se actualiza la Lista o la norma.
- La importación vectorial usa WGS84 o la proyección declarada en el `.prj`; geometrías
  en coordenadas proyectadas sin `.prj` pueden quedar fuera de lugar.
- Las teselas satelitales de ejemplo son un mosaico de demostración; para producción
  usa una fuente de imágenes con licencia y cobertura para Durango.
- El servidor de resolutivos de SEMARNAT no envía CORS; la descarga directa desde la app
  usa la Edge Function de Supabase `descargar-resolutivo` (o `index`) en GitHub Pages y
  `/api/descargar-resolutivo` en Vercel, con la Edge Function como respaldo; requiere
  internet y sesión iniciada. Sin eso, el QR sirve de referencia y el oficio se carga
  desde el dispositivo.
- Si ninguna función de descarga está desplegada o la liga no pertenece a
  `semarnat.gob.mx`, la descarga directa se rechaza con un aviso claro (sin mencionar
  Vercel ni `api/descargar-resolutivo`), se ofrecen **Abrir PDF oficial** e **Ir a la
  pestaña PDF** y se usan las vías manuales.
- La extracción de texto depende de que el PDF tenga capa de texto; si es un escaneo,
  hay que capturar los datos manualmente o pegar el texto.
- La descarga offline de rodales usa el rectángulo que los contiene; en polígonos muy
  irregulares puede bajar algunas teselas de más. La poligonal autorizada sí se recorta
  al contorno del oficio (salvo cuando se pide un margen de navegación).
