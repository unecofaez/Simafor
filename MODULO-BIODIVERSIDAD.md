# Módulo Biodiversidad · registro de fauna, fichas de especies y territorio

**Fecha de incorporación:** 26 de diciembre de 2026 · actualizado 31 de diciembre de 2026  
**Estado:** implementado y validado en la versión **3.17** de `forestal-pwa`; con esquemas visuales en la versión **3.49** (caché `controlforestal-v97`)  
**Fuente funcional:** transcripción del video *SiMarFor, una herramienta tecnológica innovadora para el marqueo forestal* (`forestal-pwa/fuente/transcripcion_simarfor.txt`, marcas `[90:06]`, `[90:43]`, `[110:03]`, `[110:43]` y `[111:23]`)  
**Carácter:** herramienta independiente de apoyo. **No es software oficial de la SEMARNAT, CONAFOR ni SiMarFor.**

---

## 1. Propósito y alcance

La versión **3.15** incorpora **Biodiversidad** como una de las seis pestañas
principales de la app, en sustitución de SiBiFor, que desde esta versión se abre
únicamente desde **Ajustes** (en la v3.28 SiBiFor pasó a **Guía** (hoy quinta pestaña) y se
vinculó al cálculo del volumen del marqueo). El módulo registra **avistamientos e indicios de fauna**
durante el recorrido del marqueo y los organiza por **rodal**, que es la **unidad mínima
de manejo** del programa.

El módulo permite:

- Registrar aves, mamíferos y reptiles como **avistamiento** (individuos, parvadas,
  machos adultos) o **indicio** (huella; rasgo y signo; restos; piel; heces; otro).
- Guardar especie o descripción, **cantidad**, **sexo**, **edad**, **fecha**, **hora**,
  nota y, de forma **opcional**, la **coordenada GPS** del avistamiento o hallazgo.
- Consultar un tablero con **registros, riqueza de especies, avistamientos e indicios**,
  riqueza por grupo, los índices **Shannon (H′)** y **equidad de Pielou (J′)** y las
  especies más registradas.
- Filtrar por grupo, tipo, predio, rodal, año y texto; exportar a CSV los registros
  filtrados y editar o eliminar registros con confirmación.
- Compartir los mismos registros con la pestaña **Fauna** de cada rodal, el respaldo JSON,
  la sincronización con Supabase y la exportación CSV de biodiversidad.

La versión **3.16** amplía el módulo con **contenido técnico de consulta offline** en dos
sub-pestañas nuevas, sin cambiar el almacenamiento ni la sincronización de los registros:

- **Guía de especies:** **26 fichas técnicas** de aves (8), mamíferos (12) y reptiles (6)
  comunes de la Sierra Madre Occidental (Chihuahua, Durango y Sinaloa), con ilustración
  esquemática propia, rasgos diagnósticos, huellas e indicios, ambiente, altitud,
  actividad, dieta, especies similares, notas de campo y estatus orientativo NOM-059 /
  UICN; lectura rápida de 5 tipos de indicio; búsqueda sin acentos; filtros por grupo y
  ambiente; y **registro precargado** desde la ficha.
- **Identificador guiado:** cinco preguntas (grupo, tamaño, ambiente, actividad y
  evidencia) que proponen hasta 8 especies probables con porcentaje de coincidencia,
  acceso a la ficha y alta directa del registro.
- **Territorio:** conversión de coordenadas a **grados decimales, DMS y UTM (12N/13N,
  WGS84)** con zona sugerida según el meridiano 108° W, estados posibles por recuadro
  aproximado, **especies probables por ambiente y altitud**, y acervo geográfico curado
  (3 estados, 6 pisos altitudinales, 9 regiones o áreas naturales protegidas de
  referencia y 9 cuencas hidrográficas) con enlaces a las fichas.

La versión **3.17** agrega la cuarta sub-pestaña **NOM-059** (NOM-059-SEMARNAT-2026):
la norma amigable con sus 4 categorías, MER, texto íntegro y 362 referencias; el
explorador de los 2,759 taxa de la Lista 2026; fichas NOM con taxonomía, sinónimos,
zonas con registros públicos GBIF en México, referencias de la norma y 21 fichas
regionales ampliadas; el match territorial por entidad (Chihuahua, Durango y Sinaloa);
y el cruce de la Guía de 26 especies con la Lista 2026. El detalle está en
[`MODULO-NOM-059.md`](MODULO-NOM-059.md).

Las referencias de la fuente sobre el uso de estos datos son: riqueza de especies como
métrica sencilla de biodiversidad, coordenada del avistamiento o hallazgo, muestreo anual
de referencia de **1/10, 1/5 o 1/12** de la superficie aprovechable y apoyo a
**auditorías técnicas preventivas** (ATP), **certificación** forestal y revisiones de la
autoridad. La app documenta esas referencias, pero **no impone** la fracción de muestreo
ni sustituye los requisitos de la autoridad o del certificador.

### 1.1 Esquemas visuales (v3.49)

La versión **3.49** agrega **7 esquemas SVG propios** (`biodiversidad-esquemas.js`, offline) para hacer más ilustrativas las cuatro sub-pestañas. Se muestran con `bioEsquemaHTML()` y cada uno tiene botón **Ampliar** que abre la hoja con desplazamiento horizontal.

| Sub-pestaña | Esquema (`data-bio-esquema`) | Qué muestra |
|---|---|---|
| **Registros** | `bioRegistro` | Avistamiento vs. indicio vs. registro en el rodal (predio, rodal, especie, fecha, GPS, foto, riqueza). |
| **Guía** | `bioIdentificador` | Flujo de 5 pasos: grupo, tamaño, ambiente, actividad y evidencia → hasta 8 especies probables → ficha. |
| **Guía** | `bioFicha` | Anatomía de una ficha: ilustración, nombre común/científico, estatus NOM-059/UICN, rasgos y registro. |
| **Territorio** | `bioTerritorio` | Mapa esquemático con zonas UTM 12N/13N separadas por el meridiano 108°W y conversión decimal/DMS/UTM. |
| **Territorio** | `bioPisos` | Perfil de los 6 pisos altitudinales de la Sierra Madre Occidental (0 a más de 3,200 m). |
| **NOM-059** | `bioNomCategorias` | Categorías E, P, A y Pr con conteos de la Lista 2026 (47, 599, 943 y 1,170 taxa). |
| **NOM-059** | `bioMer` | Método de evaluación del riesgo: criterios A-D, suma de puntaje y categorías P, A y Pr; E por justificación. |

- Las 26 fichas de especies conservan sus ilustraciones originales de `biodiversidad-arte.js`; los nuevos esquemas se suman a esa ilustración, no la reemplazan.
- **Ampliar** (`data-action="fig-zoom"`) abre la figura a 1050 px en una hoja con desplazamiento horizontal para leer etiquetas en móvil. También aplica a las figuras de la Guía.
- Los esquemas se precachean en `sw.js` (`biodiversidad-esquemas.js?v=3.49`, caché `controlforestal-v97`).

---

## 2. Acceso e interfaz

### 2.1 Barra principal y navegación

La barra inferior queda con seis accesos (v3.25):

**Predios · Marqueo · Mapa · Biodiversidad · Guía · Ajustes**

- **Biodiversidad** es la cuarta pestaña (`data-action="nav-biodiversidad"`,
  `route.name = 'biodiversidad'`, icono de huella).
- **Marqueo** (`nav-marqueo`) es el nuevo menú principal de predio, anualidad, rodales autorizados y ruta GPS (ver `MODULO-MARQUEO-SANIDAD.md`).
- El botón flotante **+** abre el alta de un registro de biodiversidad
  (`data-action="bio-add"`) para **todos los roles**, incluido Auxiliar de campo, en
  Registros, Guía y Territorio; en **NOM-059** se oculta porque es una sección de consulta.
- **SiBiFor** ya no ocupa la barra: desde la v3.28 se abre en la quinta pestaña de
  **Guía** (**Guía → SiBiFor**); la barra marca **Guía** como activa y Ajustes ya no
  contiene la tarjeta de SiBiFor.
- Si no hay predios con rodales, Registros muestra un estado vacío que invita a crear el
  primer predio; el botón **Agregar predio** solo aparece para roles con permiso de alta
  de predios. Guía, Territorio y NOM-059 se consultan sin predios ni rodales.

### 2.2 Sub-pestañas de Biodiversidad

La vista **Biodiversidad** abre con cuatro sub-pestañas (`role="tab"`, `data-action="bio-tab"`,
estado en `ui.bioTab`):

| Sub-pestaña | Contenido | Por defecto |
|---|---|---|
| **Registros** | Tablero, filtros, listado de registros de fauna y exportación CSV (v3.15) | Sí |
| **Guía** | Identificador guiado, buscador, filtros por grupo/ambiente, 26 fichas técnicas y lectura rápida de indicios (v3.16; etiqueta visible `Guía`) | — |
| **Territorio** | Herramienta de coordenadas/DMS/UTM, especies probables por ambiente y altitud, estados, pisos altitudinales, regiones/ANP y cuencas | — |
| **NOM-059** | Norma 2026 amigable, Lista de 2,759 taxa, fichas NOM y match territorial (v3.17) | — |

El botón flotante **+** (`bio-add`) se conserva en Registros, Guía y Territorio, y se
oculta en NOM-059. El subtítulo de la barra superior es *Registros, fichas y territorio ·
NOM-059 · En línea / Sin conexión*. **Guía**, **Territorio** y **NOM-059** son
consultables **sin predios ni rodales**; **Registros** mantiene el estado vacío *Primero
agrega un predio con sus rodales.*

### 2.3 Registros (vista v3.15; selección de predio obligatoria desde v3.26)

1. **Primero el predio (v3.26):** al abrir **Registros** se muestra solo la tarjeta
   `#bio-predio-gate` con el selector `#bio-predio` («Selecciona un predio…»). Mientras no
   se elija un predio con rodales no aparecen chips, buscador, filtros, métricas, listado
   ni CSV. Al elegir un predio se muestran únicamente sus registros y se recuerda como
   `ui.bioPredio`; si se vuelve a «Selecciona un predio…» se ocultan de nuevo.
2. **Aviso del módulo:** unidad mínima de manejo = **rodal**, tipos de registro,
   referencia de muestreo anual (1/10, 1/5 o 1/12 de la superficie aprovechable) y apoyo a
   auditorías técnicas preventivas y certificación.
3. **Chips de grupo:** `Todos`, `Aves`, `Mamíferos`, `Reptiles`, cada uno con su conteo
   dentro del predio seleccionado.
4. **Chips de tipo:** `Todo tipo`, `Avistamientos`, `Indicios`, con su conteo del predio.
5. **Buscador** (`#bio-search`): coincide sin acentos ni mayúsculas con especie, nota,
   subtipo, grupo, municipio y número de rodal dentro del predio. Al escribir actualiza
   solo el tablero y la lista, sin perder el foco.
6. **Filtros:** **Rodal** (solo los rodales del predio seleccionado) y **Año** (años con
   registros del predio). El predio se cambia en la tarjeta superior.
7. **Exportar CSV** de los registros filtrados del predio seleccionado (pide predio si no
   hay) y **Limpiar** cuando hay filtros activos; **Limpiar** conserva el predio elegido y
   borra rodal, grupo, tipo, año y búsqueda.
8. **Tablero** (`#bio-results`): cuatro métricas, tarjeta de riqueza y listado agrupado
   por **predio + rodal**.

### 2.4 Tablero y riqueza de especies

- **Métricas:** `Registros`, `Riqueza` (número de especies distintas del filtro),
  `Avistamientos` e `Indicios`.
- **Riqueza por grupo:** especies distintas y número de registros de Aves, Mamíferos y
  Reptiles.
- **Shannon (H′):** `H′ = −Σ pᵢ · ln(pᵢ)`, donde `pᵢ` es la proporción de **registros**
  de la especie `i` en el conjunto filtrado. Es una métrica descriptiva calculada con la
  frecuencia de registros (no con abundancia ajustada por detectabilidad).
- **Equidad de Pielou (J′):** `J′ = H′ / ln(S)` con `S` = riqueza; si hay una sola
  especie (o ninguna), `J′ = 0`.
- **Especies más registradas:** hasta 10 etiquetas con el nombre de la especie y su
  número de registros, ordenadas de mayor a menor.
- En los datos de ejemplo iniciales (3 registros, 3 especies distintas) el tablero muestra
  `H′ = 1.10` y `J′ = 1.00`.

### 2.5 Listado

Los registros se agrupan por **predio + rodal** en encabezados con el número de registros
y de especies del grupo (`El Cajón · Rodal 1 — 2 reg. · 2 esp.`). Cada fila es un
`fauna-row` con:

- icono del grupo;
- especie o descripción;
- meta: `Grupo · Avistamiento|Indicio [· subtipo] [· ×cantidad] [· sexo] [· edad] · fecha [hora]`;
- nota, si existe;
- `GPS lat, lng (±precisión m)`, si existe coordenada;
- botón **Ficha** (`bio-ficha`, icono de libro) cuando la especie del registro coincide
  por nombre común o científico con una ficha del acervo;
- botones **Editar** (`bio-edit`) y **Eliminar** (`bio-del`) con confirmación.

Las fechas se muestran en formato corto local (`20 dic 2026`) y la hora capturada
(`06:45`). Los registros antiguos sin campos nuevos se ven con los valores por defecto
(`cantidad = 1`, subtipo/sexo/edad/hora vacíos, sin GPS).

### 2.6 Pestaña Fauna del rodal

La pestaña **Fauna** de la ficha del rodal usa el mismo formato de fila y el mismo
formulario compartido con selección de predio y rodal:

- Alta desde el rodal: `add-fauna`, con predio y rodal precargados.
- Edición: `edit-fauna`.
- Eliminación: `del-fauna` (directa, como en versiones anteriores).
- Las métricas del rodal muestran Aves, Mamíferos y Reptiles, y el encabezado indica
  número de registros y de especies del rodal.

### 2.7 Guía de especies (v3.16)

Contenido en la sub-pestaña **Guía de especies**:

1. **Aviso:** guía de campo sin conexión con fichas de las 26 especies comunes de la
   Sierra Madre Occidental (Chihuahua, Durango y Sinaloa); recuerda registrar siempre la
   evidencia observada.
2. **Tarjeta del Identificador guiado** con el botón **Iniciar identificación**
   (`bio-id-open`).
3. **Buscador** (`#bio-guide-search`): sin acentos ni mayúsculas sobre nombre común,
   alias, nombre científico, tamaño, altitud, actividad, dieta, estatus NOM-059/UICN,
   huellas, rasgos de campo, notas, similares, rasgos y ambiente(s). Actualiza solo la
   lista y el contador (`N de 26`) sin perder el foco.
4. **Chips de grupo** (`Todos` 26, `Aves` 8, `Mamíferos` 12, `Reptiles` 6) y **chips de
   ambiente** (`Todos los ambientes`, templado, encinar, seco, matorral, ripario,
   abierto); botón **Limpiar** cuando hay filtros activos.
5. **Listado de fichas** (`#bio-guia-list`): tarjeta con arte esquemático, nombre común,
   nombre científico, etiquetas de grupo y estatus, altitud y ambientes. Al tocarla se
   abre la **ficha técnica** (`bio-ficha`).
6. **Lectura rápida de indicios** (`BIO_INDICIOS`): 5 acordeones desplegables —huella,
   rasgo, heces, restos y piel— con *Qué mirar y cómo registrarlo* y un *Tip de campo*.
7. **Aviso de estatus:** los estatus de conservación son orientativos; verificar
   NOM-059-SEMARNAT vigente y Lista Roja UICN antes de usarlos en trámites.

### 2.8 Ficha técnica y registro precargado

La ficha se abre como hoja inferior (`openBioFicha`) con:

- **Cabecera:** nombre común, nombre científico y grupo; ilustración esquemática grande;
  etiquetas de **NOM-059** y **UICN** con color por categoría.
- **Datos:** tamaño y altitud (`tamano`, `altitud`).
- **Claves de identificación:** lista de `rasgos` diagnósticos.
- **Huellas e indicios:** texto de `huellas` y, si existe, el recuadro **En campo**
  (`rasgosCampo`).
- **Ficha de hechos (4 cuadros):** ambiente(s), altitud, actividad y dieta.
- **Especies similares** y **Notas de campo**.
- **Nota de uso:** estatus orientativo, ilustración esquemática propia y posible
  necesidad de guía especializada.
- **Acciones:** **Cerrar**, **Registrar indicio** y **Registrar esta especie**
  (`bio-registrar-especie`), que abren el formulario compartido de fauna con
  `prefill = { grupo, tipo, subtipo: '', especie: nombre, nota: '' }`:
  - *Registrar indicio* → `tipo = indicio` y campo **Tipo de indicio** visible;
  - *Registrar esta especie* → `tipo = avistamiento` y campo de indicio oculto.

El `datalist` de especie del formulario (`#fauna-list`) incluye nombres comunes y
científicos de las 26 fichas. Las filas de registro cuya especie coincide con una ficha
muestran el botón **Ficha** (`bio-ficha`) para abrirla.

### 2.9 Identificador guiado

Asistente en hoja inferior de **5 pasos** (`BIO_ID_PASOS`, barra de progreso y botones
**Atrás** / **Reiniciar**):

| Paso | Pregunta (`key`) | Opciones | Valor interno |
|---|---|---|---|
| 1 | ¿Qué grupo observaste? (`grupo`) | Ave, Mamífero, Reptil, No estoy seguro | `ave`, `mamifero`, `reptil`, `''` |
| 2 | ¿Qué tamaño tenía? (`tamano`) | Pequeño (< 30 cm o huella < 5 cm), Mediano (30–100 cm o huella 5–10 cm), Grande (> 1 m o huella > 10 cm), No estoy seguro | `pequeno`, `mediano`, `grande`, `''` |
| 3 | ¿En qué ambiente estaba? (`ambiente`) | Los 6 ambientes de `BIO_AMBIENTES` + No estoy seguro | `templado`, `encinar`, `seco`, `matorral`, `ripario`, `abierto`, `''` |
| 4 | ¿A qué hora lo viste o encontraste el rastro? (`actividad`) | De día, Al amanecer o atardecer, De noche, No estoy seguro | `diurna`, `crepuscular`, `nocturna`, `''` |
| 5 | ¿Qué evidencia tienes? (`evidencia`) | Avistamiento, Huella o pisada, Heces, Restos, Piel o exuvia, Sonido, No estoy seguro | `avistamiento`, `huella`, `heces`, `restos`, `piel`, `sonido`, `''` |

- **Filtro duro:** si se elige un grupo, solo se consideran especies de ese grupo; las
  demás opciones `''` (No estoy seguro) no restringen y no cuentan como criterio.
- **Puntaje (`bioIdMatch`):** cuenta criterios preguntados con respuesta (`asked`) y
  cuántos cumple la especie (`matched`): `grupo`, `tamanoClase`, pertenencia del
  ambiente a `ambientes[]`, pertenencia de la actividad a `actividadClase[]` y evidencia
  en el conjunto de `bioEspecieEvidencias(sp)`. Las especies del grupo elegido se ordenan
  por `matched`, luego por porcentaje y por nombre; se muestran las primeras 8.
- **Evidencias por especie:** avistamiento siempre; aves además sonido y restos;
  mamíferos huella, heces y restos; reptiles piel y restos; casos particulares añaden
  sonido (víbora de cascabel, coyote y lobo mexicano), huella y heces (guajolote
  silvestre) y heces (oso negro, jabalí, venados cola blanca y bura, coatí).
- **Resultados** (`bio-id-results`): hasta 8 tarjetas con arte, nombre común y
  científico, altitud, etiqueta de confianza (Alta con ≥ 75 %, Media con ≥ 50 %, Baja en
  el resto, Orientativa si no hay criterios), motivo (`Coincide en N de N criterios ·
  Grupo, Tamaño…`), y botones **Ver ficha** (`bio-ficha`) y **Registrar**
  (`bio-registrar-especie`, que abre el formulario de avistamiento precargado con la
  especie). Si no hay especies del grupo elegido (o no hay ninguna) muestra un estado
  vacío que invita a volver atrás y ajustar grupo o ambiente.
- **Resumen:** etiquetas con los criterios respondidos; **Atrás** regresa al paso
  anterior (desde resultados vuelve al paso 5) y **Reiniciar** limpia la selección y
  vuelve al paso 1.

### 2.10 Territorio

Contenido en la sub-pestaña **Territorio**:

1. **Aviso** de paisaje de la Sierra Madre Occidental (Chihuahua, Durango y Sinaloa),
   con la advertencia de que delimitaciones y rangos son orientativos y se confirman con
   CONANP, CONABIO y autoridades ambientales.
2. **Herramienta de campo · Coordenadas, DMS y UTM** (`bioGeoHerramientaHTML`):
   - campos `#geo-lat` y `#geo-lng` (grados decimales; negativo = oeste/sur);
   - selector `#geo-zone` con `auto`, `12N` y `13N`;
   - botones **Convertir** (`geo-convert`), **Usar GPS** (`geo-use-gps`, usa
     `Rodal.gps`) y **Limpiar** (`geo-clear`);
   - salida `#geo-out` con: **grados decimales** (6 decimales), **grados, minutos y
     segundos** (`bioDms`, p. ej. `29°14'28"N 108°10'24"W`), **UTM automática**
     (`latLngToUtm`), **UTM 12N** y **UTM 13N** (zona preferida resaltada con
     *preferida*), **zona sugerida** (12N al poniente de 108° W, 13N al oriente),
     **estados posibles** por recuadro aproximado y nota del datum WGS84;
   - validaciones: coordenadas vacías, latitud fuera de −90 a 90, longitud fuera de
     −180 a 180, valores no numéricos; el error se muestra en `#geo-out`.
3. **Especies probables por ambiente y altitud:** selector `#geo-ambiente` (por defecto
   templado), campo `#geo-alt` (m s.n.m., por defecto 2200) y lista `#geo-prob-list` con
   contador `N de 26`; filtra `BIO_ESPECIES` por ambiente incluido en `ambientes[]` y
   altitud dentro de `[altMin, altMax]`. Cada fila abre la ficha (`bio-ficha`). Si no hay
   coincidencias muestra estado vacío.
4. **Acervo geográfico en acordeones `<details>`:**
   - **Estados de referencia:** 3 tarjetas (Chihuahua, Durango, Sinaloa) con abreviatura
     y región;
   - **Pisos altitudinales** (6, encabezado `n pisos · 0 a más de 3,200 m`): 0–600,
     600–1,200, 1,200–1,800, 1,800–2,500 (abierto por defecto), 2,500–3,200 y
     > 3,200 m, con vegetación, ambientes, especies enlazadas y nota;
   - **Regiones y áreas naturales protegidas** (9 de referencia): Sierra Tarahumara,
     PN Cumbres de Majalca, PN Basaseachic, RB Janos, APRF Campo Verde, RB La Michilía,
     Mexiquillo–El Tecuán, Meseta de Cacaxtla y Sierras y valles de Sinaloa; con tipo,
     estado, altitud, municipios, ambientes, descripción, nota y especies enlazadas;
   - **Cuencas hidrográficas** (9): nombre, estados, desembocadura, región y descripción.
5. **Nota final:** acervo geográfico curado sin conexión; categorías y límites de las
   áreas protegidas pueden cambiar y se verifican con CONANP y gacetas ecológicas.

---

### 2.11 NOM-059-SEMARNAT-2026 (v3.17)

La sub-pestaña **NOM-059** tiene tres vistas internas (`ui.nomView`: `norma`, `especies`,
`zonas`) y se documenta en detalle en [`MODULO-NOM-059.md`](MODULO-NOM-059.md):

- **La norma:** hero con 2,759 taxa, 4 categorías y 362 referencias; resumen *En 30
  segundos*; acordeones E/P/A/Pr con definición, conteo y regla de asignación; cómo se
  integra la Lista; MER de los Anexos I y II; cambios de la edición 2026; en campo y en
  trámites; texto completo de 12 apartados (con 21 definiciones y tabla del Anexo II);
  bibliografía de 362 referencias con buscador y paginación; considerandos y prefacio.
- **Especies:** 2,759 taxa (E 47, P 599, A 943, Pr 1,170; 1,620 endémicas) con búsqueda
  sin acentos ordenada por relevancia, filtros por grupo, categoría, entidad y solo
  endémicas, tarjetas con chips de entidad y paginación de 30 en 30.
- **Ficha NOM:** categoría y definición, taxonomía, nombres comunes, sinónimos,
  autoridad, endemicidad, UICN global, ficha regional ampliada (21 especies), zonas con
  registros públicos GBIF en México por entidad, referencias de la NOM y acciones
  *Registrar avistamiento* / *Ficha de campo* / *Cerrar*.
- **Zonas (match territorial):** por entidad (Chihuahua 368, Durango 366, Sinaloa 364
  taxa), resumen y chips de categoría, fichas regionales destacadas, regiones y ANP de
  referencia, listado filtrable y cruce de la Guía de 26 especies con la Lista 2026.
- **Guía:** las 26 fichas muestran su categoría NOM-2026 con alcance (especie,
  subespecie o no listada), caja NOM en la ficha y botón a la ficha NOM o a las
  coincidencias de subespecies.

## 3. Campos y validaciones

Cada registro se guarda dentro de `r.fauna[]` en el rodal seleccionado:

| Campo | Tipo / valores | Regla |
|---|---|---|
| `id` | texto | Único; se conserva al editar o mover de rodal |
| `grupo` | `ave`, `mamifero`, `reptil` | Obligatorio en el formulario; si falta o es inválido se normaliza a `ave` en datos antiguos |
| `tipo` | `avistamiento`, `indicio` | Si es distinto de `indicio` se normaliza a `avistamiento` |
| `subtipo` | `huella`, `rasgo`, `restos`, `piel`, `heces`, `otro` | Solo aplica a `indicio`; si está vacío o es inválido se guarda vacío |
| `especie` | texto (máx. 80) | Obligatorio; el formulario tiene datalist ampliado con especies comunes |
| `cantidad` | entero ≥ 1 | Por defecto 1; se redondea y nunca baja de 1 |
| `sexo` | `macho`, `hembra`, `mixto` o vacío | Opcional |
| `edad` | `cria`, `juvenil`, `adulto`, `mixto` o vacío | Opcional |
| `nota` | texto (máx. 240) | Opcional |
| `fecha` | ISO 8601 | Se forma con fecha y hora locales; si no se captura hora se usa **12:00 local**; si no se captura fecha se usa el momento actual |
| `hora` | `HH:MM` o vacío | Se valida el formato de 24 h con dos dígitos |
| `lat` | número entre −90 y 90 | Opcional; debe venir junto con `lng` |
| `lng` | número entre −180 y 180 | Opcional; debe venir junto con `lat` |
| `acc` | número ≥ 0 (precisión en metros) | Opcional; se guarda solo si hay coordenada válida |
| `foto` | data URL `data:image/jpeg;base64,…` o vacío | **Fotografía de evidencia (v3.25)**: se toma con la cámara o se elige; se comprime a JPEG (lado mayor 1280 px, calidad 0.72) y se guarda dentro del registro. Se muestra como miniatura y en visor |

Reglas de interfaz:

- Al elegir **Indicio** aparece el selector **Tipo de indicio**; al elegir
  **Avistamiento** se oculta y el subtipo se guarda vacío.
- Al cambiar el **Predio** del formulario se recargan los rodales de ese predio; al
  editar y cambiar de predio y rodal, el registro se **mueve** al rodal destino y conserva
  su `id`.
- **Fotografía de evidencia (v3.25):** el formulario compartido incluye **Tomar fotografía**
  (`accept="image/*" capture="environment"`), vista previa, **Quitar foto** y estado de
  procesamiento; mientras se procesa la imagen el botón de guardar se deshabilita. La
  miniatura del listado abre la foto en un visor (`openEvidenceSheet`).
- **GPS opcional:** el botón **Usar mi ubicación** toma la posición disponible (en una
  prueba o con GPS activo), llena latitud, longitud y precisión, y muestra
  `Precisión ±N m`. **Quitar** limpia la coordenada. También se puede escribir la
  coordenada manualmente. Si solo se captura una de las dos coordenadas, o alguna está
  fuera de rango, el formulario bloquea el guardado con un aviso.
- El GPS del dispositivo requiere HTTPS o `localhost`; sin señal se puede guardar solo
  fecha y hora.
- No se usa el concepto “Lote” en ningún texto ni campo.

---

## 4. Normalización y compatibilidad de datos

`normalizeFauna(f, fallbackId)` se ejecuta al cargar y al normalizar el estado:

- Usa solo constantes definidas antes de la carga inicial (`FAUNA_GRUPOS`,
  `FAUNA_GRUPO_ICON`, `FAUNA_SUBTIPOS`, `FAUNA_SEXOS`, `FAUNA_EDADES`,
  `FAUNA_ESPECIES`).
- Conserva `id` y, si no existe, genera uno o usa el `fallbackId`.
- Garantiza los campos mínimos y sanea valores inválidos: `cantidad` entero ≥ 1,
  `hora` con formato `HH:MM`, coordenadas finitas dentro de rango, `acc ≥ 0`; si la
  coordenada está incompleta o es inválida, `lat` y `lng` quedan en `null`.
- Los registros de versiones anteriores (solo `id`, `grupo`, `tipo`, `especie`,
  `nota`, `fecha`) se migran automáticamente a `subtipo = ''`, `cantidad = 1`,
  `sexo = ''`, `edad = ''`, `hora = ''`, `lat = null`, `lng = null`, `acc = null`,
  `foto = ''`.
- `foto` solo se conserva si es una data URL `data:image/...`; en otro caso queda vacío.

No hay cambio de formato de almacenamiento ni de protocolo de sincronización: los
registros siguen viajando en `r.fauna[]` dentro de `db.predios[]`.

---

## 5. Persistencia, sincronización y Supabase

- **Local:** `rodal.marqueo.v1` en `localStorage`; si no cabe, el respaldo completo en
  **IndexedDB** (`rodal-almacen` / `estado` / `actual`), igual que el resto del estado.
- **Respaldo JSON:** incluye los campos nuevos de fauna sin cambiar la versión 5 del
  formato.
- **Manifiesto y mezcla de tres vías:** `fauna` ya formaba parte de los manifiestos,
  hashes y mezcla; los campos nuevos se comparan y fusionan como parte del objeto del
  registro.
- **Supabase:** tabla `rodal_fauna` ampliada con `subtipo`, `cantidad` (entero, por
  defecto 1), `sexo`, `edad`, `hora`, `lat`, `lng`, `precision_m` y `foto` (texto, v3.25); el RPC `rodal_sync`
  inserta y actualiza esos campos leyendo `subtipo`, `cantidad`, `sexo`, `edad`, `hora`,
  `lat`, `lng`, `acc` (como `precision_m`) y `foto` del JSON de cada registro. El script
  `supabase/schema.sql` incluye `create table` actualizado y `alter table ... add column
  if not exists` para bases existentes.
- **RPC y políticas:** no se modifican roles, conteos ni borrado; las políticas de solo
  lectura y la escritura vía RPC se conservan.
- **Importante:** en una instalación existente hay que volver a ejecutar
  `supabase/schema.sql` en **SQL Editor** para crear las columnas nuevas antes de
  sincronizar registros con campos ampliados. El JSONB del snapshot ya los conserva
  aunque la tabla normalizada aún no tenga las columnas, pero conviene actualizarla para
  reportes y consultas.

---

## 6. Exportación CSV

**Biodiversidad → CSV** descarga `biodiversidad_registros.csv` con los registros que
cumplen los filtros activos (o todos si no hay filtros):

```text
predio,rodal,anualidad,grupo,tipo,subtipo,especie,cantidad,sexo,edad,fecha,hora,lat,lng,precision_m,nota,foto_evidencia
```

- Codificación UTF-8 con BOM (para Excel en español) y comillas dobles en textos.
- `grupo`, `subtipo`, `sexo` y `edad` se exportan con su etiqueta legible (`Mamífero`,
  `Huella`, `Hembra`, `Adulto`).
- `tipo` se exporta como `avistamiento` o `indicio`.
- `fecha` se exporta en ISO 8601; `hora` en `HH:MM` si existe.
- `anualidad` usa la del rodal o, si falta, la del predio.
- Los campos opcionales vacíos se exportan vacíos.
- `foto_evidencia` (v3.25) vale `sí` si el registro tiene fotografía y vacío si no; la imagen no se incrusta en el CSV.

---

## 7. Permisos

El registro de fauna es una tarea de campo y **no se restringe** en `DATA_ACTIONS`:

| Rol | Capturar | Editar | Eliminar | Ver/exportar | Agregar predio desde el estado vacío |
|---|---|---|---|---|---|
| Admin | Sí | Sí | Sí | Sí | Sí |
| Responsable Técnico | Sí | Sí | Sí | Sí | Sí |
| Auxiliar de campo (`campo`) | Sí | Sí | Sí | Sí | No |

SiBiFor sigue con su propio control de permisos (consulta y cálculo para Auxiliar de
campo; captura/edición/eliminación y cambio de modo de volumen para Admin y Responsable
Técnico) y se abre desde **Guía → SiBiFor**.

Las fichas, el identificador, el acervo territorial y toda la consulta **NOM-059** son
**solo consulta** y están disponibles para todos los roles; los botones **Registrar
esta especie**, **Registrar indicio** y **Registrar avistamiento** (ficha NOM) usan el
mismo permiso abierto de captura de fauna.

---

## 8. Acervo de consulta offline (v3.16–v3.17)

Los datos curados se cargan como scripts clásicos **antes de `app.js`** (sin red, sin
dependencias externas, sin CDN) y se incluyen en la caché del service worker
(`rodal-v73`; los datos entraron en `rodal-v65`):

| Archivo | Variable global | Contenido |
|---|---|---|
| `forestal-pwa/biodiversidad-arte.js` | `BIO_ARTE` | 21 ilustraciones SVG esquemáticas propias (aves, mamíferos y reptiles); se reutilizan entre especies del mismo grupo |
| `forestal-pwa/biodiversidad-especies.js` | `BIO_AMBIENTES`, `BIO_ESPECIES` | 6 ambientes (`templado`, `encinar`, `seco`, `matorral`, `ripario`, `abierto`) con etiqueta y descripción; 8 aves |
| `forestal-pwa/biodiversidad-especies-mamiferos.js` | `BIO_ESPECIES_MAMIFEROS` → `BIO_ESPECIES.push(...)` | 12 mamíferos |
| `forestal-pwa/biodiversidad-especies-reptiles.js` | `BIO_ESPECIES_REPTILES` → `BIO_ESPECIES.push(...)`, `BIO_INDICIOS` | 6 reptiles y 5 tipos de indicio con claves y tip de campo |
| `forestal-pwa/biodiversidad-geo.js` | `BIO_ESTADOS`, `BIO_PISOS`, `BIO_CUENCAS`, `BIO_REGIONES`, `BIO_UTM_NOTA` | 3 estados con recuadros aproximados, 6 pisos altitudinales, 9 cuencas, 9 regiones/ANP y nota UTM |
| `forestal-pwa/nom059-2026-norma.js` | `NOM_NORMA` | NOM-059-SEMARNAT-2026 amigable: resumen, categorías, MER, 12 apartados con texto íntegro, 21 definiciones, tabla del Anexo II, 362 referencias, considerandos y prefacio (v3.17) |
| `forestal-pwa/nom059-2026-especies.js` | `NOM_ESTADOS`, `NOM_ESPECIES`, `NOM_META`, `NOM_FICHAS` | 32 entidades, 2,759 taxa de la Lista 2026 con estados GBIF e IUCN, conteos y 21 fichas regionales ampliadas (v3.17) |

**Especies incluidas (26):**

- **Aves (8):** Guajolote silvestre (*Meleagris gallopavo*), Trogón elegante
  (*Trogon elegans*), Carpintero bellotero (*Melanerpes formicivorus*), Búho cornudo
  (*Bubo virginianus*), Halcón cola roja (*Buteo jamaicensis*), Correcaminos norteño
  (*Geococcyx californianus*), Paloma de collar (*Streptopelia decaocto*) y Chara verde
  (*Cyanocorax yncas*).
- **Mamíferos (12):** Oso negro, Puma, Lobo mexicano, Coyote, Zorra gris, Venado cola
  blanca, Venado bura, Jabalí, Coatí, Tejón, Ardilla de Arizona y Liebre de California.
- **Reptiles (6):** Víbora de cascabel, Coralillo, Lagartija de collar, Lagartija
  espinosa de Clark, Culebra chirrionera y Culebra de agua.

**Campos de cada ficha (`BIO_ESPECIES[]`):** `id`, `nombre`, `cientifico`, `grupo`
(`ave`, `mamifero`, `reptil`), `arte` (clave de `BIO_ARTE`), `alias[]`,
`tamanoClase` (`pequeno`, `mediano`, `grande`), `tamano`, `ambientes[]`, `altMin`,
`altMax`, `altitud`, `actividad`, `actividadClase[]`, `dieta`, `estatusNom`,
`estatusUicn`, `rasgos[]`, `huellas`, `rasgosCampo`, `similares` y `notas`.

**Reglas del acervo:**

- **Escala de estatus orientativa:** las fichas muestran NOM-059 y UICN con una
  clasificación visual breve (`bioEstatusClass` / `bioEstatusShort`) y advierten que
  pueden existir actualizaciones; deben verificarse contra la norma vigente y la Lista
  Roja UICN antes de usarse en trámites.
- **Recuadros estatales aproximados:** `BIO_ESTADOS` define cajas de latitud/longitud
  para Chihuahua, Durango y Sinaloa; `bioGeoEstadoList` devuelve los estados cuyo
  recuadro contiene el punto, con la nota de que el límite real no es rectangular.
- **Herramienta UTM (`latLngToUtm`):** datum WGS84; devuelve etiqueta, zona, este y
  norte; el módulo ofrece además UTM automática (zona por longitud) y ambas zonas 12N y
  13N, con la sugerida según el meridiano 108° W (`BIO_UTM_NOTA`).
- **Filtros de especies probables:** `bioProbablesList(ambiente, alt)` exige ambiente
  incluido en `ambientes[]` y altitud dentro de `[altMin, altMax]`;
  `bioGuiaFiltered()` normaliza la búsqueda (`normKey`, sin acentos ni mayúsculas) y
  combina texto, grupo y ambiente.
- **Ilustraciones propias:** `BIO_ARTE` usa SVG esquemáticos con clases `a1`, `a2`,
  `a3` y `s1`; la ficha aclara que son siluetas orientativas y que la identificación
  definitiva puede requerir una guía especializada.
- **Sin cambios de esquema:** el acervo es estático y local; no se guarda en
  `localStorage`, no viaja en el respaldo JSON ni en Supabase.

---

## 9. Verificación

La entrega 3.15 se validó con pruebas automatizadas en navegador (Edge/Playwright,
móvil 412 × 915 y `serviceWorkers: 'block'`) y comprobaciones de sintaxis/SQL:

- Barra con seis accesos (`Predios`, `Marqueo`, `Mapa`, `Biodiversidad`, `Guía`, `Ajustes`),
  Biodiversidad activa y Marqueo en el segundo lugar; SiBiFor ausente de la barra y
  presente en Ajustes.
- Vista inicial: aviso con rodal/unidad mínima y muestreo 1/10, 1/5, 1/12; 4 métricas;
  riqueza por grupo; Shannon `1.10` y Pielou `1.00` con 3 especies; listado agrupado por
  predio y rodal; chips con conteos; migración de los 3 registros de ejemplo iniciales.
- Funciones puras: normalización de registro antiguo, conservación de campos ampliados y
  saneo de valores inválidos (`cantidad`, hora, coordenadas, `acc`); cálculo de riqueza,
  Shannon, Pielou y frecuencia por especie con tolerancia numérica.
- Filtros combinados de grupo y tipo, limpieza, predio, rodal dependiente, todos los
  rodales, año actual y búsqueda sin pérdida de foco.
- Alta completa de un indicio con predio/rodal, subtipo, especie, cantidad, sexo, edad,
  fecha, hora, nota y GPS simulado (`Rodal.gps(29.1, -108.2, 6)`): persistencia de todos
  los campos en `localStorage`, fila con meta y GPS formateado y nueva agrupación.
- CSV con BOM, encabezado completo, 4 filas, campos ampliados, valores por defecto en
  registros antiguos y respeto a filtros.
- Recarga con persistencia; edición con precarga completa, cambio de avistamiento a
  indicio y viceversa, movimiento de rodal conservando `id`, edición de registro antiguo
  y regreso a la pestaña Fauna del rodal.
- Eliminación con confirmación desde el módulo; rol `campo` puede crear/editar/eliminar y
  no ve `add-predio`; SiBiFor en Ajustes con barra marcando Ajustes, botón volver y solo
  lectura para `campo`; sin desbordes horizontales y sin errores JS.

La entrega 3.16 se validó con `biodiversidad-guia-test.mjs` (Edge/Playwright, móvil
412 × 915) además de la regresión completa:

- Acervo: 26 especies (8 aves, 12 mamíferos, 6 reptiles), todas con ilustración propia y
  ficha completa; 6 ambientes, 6 pisos, 9 regiones, 9 cuencas, 3 estados y 5 indicios;
  referencias de especies en pisos y regiones válidas; sintaxis JS sin errores y
  archivos en UTF-8 limpio.
- Sub-pestañas `Registros` (por defecto, conserva `#bio-results`, `#bio-search`,
  `#bio-predio`, `#bio-rodal`, `#bio-anio` y FAB), `Guía de especies` y `Territorio`;
  subtítulo de la barra superior actualizado.
- Guía: 26 tarjetas con SVG y contador `26 de 26`, 5 indicios, CTA del identificador;
  búsqueda sin acentos (`trogon` → Trogón elegante) y por nombre científico (`ursus` →
  Oso negro) sin perder foco; estado vacío con **Limpiar**; chips Aves 8, Mamíferos 12,
  Reptiles 6 y filtro templado 22; **Limpiar** restaura 26.
- Ficha: título, nombre científico, SVG grande, etiquetas de grupo/NOM-059/UICN, claves,
  huellas, similares, notas, avisos; botones **Registrar indicio** (precarga
  `tipo = indicio`, grupo y especie, muestra tipo de indicio, sin modo edición) y
  **Registrar esta especie** (precarga avistamiento, oculta indicio, guarda registro);
  datalist con ≥ 26 opciones y nombres científicos; botón **Ficha** en las filas de
  registro abre la ficha.
- Identificador guiado: 5 pasos con barra y 4 opciones en el paso 1; flujo mamífero →
  grande → templado → crepuscular → huella propone Oso negro con `Coincide en 5 de 5` y
  confianza alta; cada resultado abre ficha o registro; opciones *No estoy seguro* y
  ambiente seco devuelven especies compatibles; **Atrás** vuelve al paso 5; **Reiniciar**
  limpia y regresa al paso 1.
- Territorio: herramienta con zonas `auto/12/13`; lat `29.241144`, lng `-108.173278`
  muestra decimales, DMS (`29°14'28"N 108°10'24"W`), UTM automática, 12N y 13N con 12N
  preferida (poniente de 108° W) y estados posibles con Chihuahua; seleccionar 13N
  resalta 13N; validaciones de campos vacíos y latitud `95`; **Usar GPS**
  (`Rodal.gps(25.8, -108.9, 10)`) llena coordenadas y muestra Sinaloa; **Limpiar** borra
  todo; especies probables `seco` + `400 m` coinciden con el acervo y muestran
  `coralillo`; altitud `5000` da estado vacío; `templado` + `2200 m` restaura 22; chip
  abre ficha.
- Acordeones: piso 1,800–2,500 m abierto por defecto; regiones y cuencas con contenido
  curado; 59 chips de especies en regiones; chip de piso abre ficha.
- Sin predios/rodales: `Registros` mantiene estado vacío y las otras tres sub-pestañas
  siguen consultables. Sin desbordes horizontales ni errores JS.

La entrega 3.17 se validó con `test_nom_ui.mjs` (Edge/Playwright, 412 × 915,
`serviceWorkers: 'block'`): 4 sub-pestañas y NOM-059 sin predios; hero 2,759 taxa / 4
categorías / 362 referencias; categorías E 47, P 599, A 943, Pr 1,170 y 1,620
endémicas; 12 apartados; bibliografía en 20 en 20 con búsqueda, estado vacío y mostrar
más; filtros Plantas 1,067, Plantas + E 8, solo endémicas 1,620; búsqueda `oso negro`
→ Oso negro primero; ficha NOM de Oso negro (P, ficha regional, estados SMO,
referencias, alta precargada); Zonas (Chihuahua 368, Durango 366, Sinaloa 364 especies;
fichas y regiones por entidad; búsqueda `jaguar` → Jaguar; ficha con Sinaloa; filtros);
Guía (Oso negro especie P, Carpintero bellotero solo subsp. *angustifrons* Pr, Puma no
listada); sin desbordes ni errores JS. Regresiones `biodiversidad-test.mjs`,
`biodiversidad-guia-test.mjs` (actualizado a 4 sub-pestañas y NOM 2026), `net-test.mjs`,
`sibifor-test.mjs`, `no-programado-test.mjs` y `resumen-libreta-test.mjs` en verde con la
versión `3.17`; en las versiones 3.18 a 3.31 (caché `controlforestal-v79`) se mantienen en verde,
junto con `mesa-e2e-test.mjs`, `oficio-regresion-test.mjs`, `especies-anualidad-test.mjs`,
`camara-permisos-test.mjs`, `mapa-filtro-predio-rodal-test.mjs` y `nuevas-funciones-test.mjs` (foto de evidencia de fauna, gate de predio en Registros y pestañas de Guía). `biodiversidad-test.mjs` se actualizó en la v3.26 al flujo por predio: gate inicial sin `#bio-results`, selección de El Cajón (2 registros), cambio a La Ciénega (1 registro), alta/edición/eliminación, persistencia, CSV por predio y permisos de campo.

---

## 10. Límites y uso responsable

- **No es un formato oficial** de la SEMARNAT ni de SiMarFor; es una herramienta de apoyo.
- La lista de especies del datalist es una ayuda de captura, no un catálogo taxonómico
  oficial ni exhaustivo; la especie se captura como texto libre validado como no vacío.
- Las **fichas técnicas**, el **identificador guiado**, las **especies probables**, el
  **acervo geográfico** (pisos, regiones/ANP, cuencas y recuadros estatales) y las
  **fichas y referencias NOM-059** son contenido curado de apoyo y orientación, no un
  catálogo oficial ni una delimitación legal. Las categorías de la NOM-059-SEMARNAT-2026
  provienen de la Lista 2026 y pueden actualizarse por acuerdo de la Semarnat; los
  estatus UICN son globales. Verifica la norma vigente, la Lista Roja UICN, CONANP y
  CONABIO antes de usarlos en trámites o decisiones de manejo. Las coincidencias por
  entidad provienen de registros públicos de GBIF y no son distribución potencial
  oficial (ver [`MODULO-NOM-059.md`](MODULO-NOM-059.md)).
- Las **ilustraciones SVG** son siluetas esquemáticas propias; no sustituyen guías
  especializadas ni fotografías de campo.
- La **conversión UTM** usa WGS84 y las zonas 12N/13N con el meridiano 108° W como
  límite; verifica el datum y la zona de tu carta topográfica o expediente antes de
  reportar coordenadas.
- Los índices **Shannon** y **Pielou** se calculan con la **frecuencia de registros** por
  especie, no con abundancia corregida por esfuerzo o detectabilidad. Sirven como
  resumen descriptivo del conjunto filtrado, no como evaluación poblacional.
- La fracción anual de muestreo **1/10, 1/5 o 1/12** es una referencia de la fuente para
  planear el recorrido; la app no la verifica ni la hace obligatoria.
- La coordenada GPS es opcional y depende de la precisión del dispositivo; en interiores,
  cañadas o sin señal puede no estar disponible. El registro sigue siendo válido sin
  coordenada.
- Los avistamientos e indicios se registran durante el recorrido del marqueo; no
  sustituyen inventarios de fauna, monitoreos con transectos, trampas cámara ni planes
  de manejo de vida silvestre.
- Para auditorías técnicas preventivas, certificación o revisiones de la autoridad, los
  datos son un apoyo: deben cotejarse con el programa de manejo, la autorización vigente
  y los requisitos aplicables.
- En bases Supabase existentes hay que actualizar el esquema (`supabase/schema.sql`) para
  persistir los campos nuevos en `rodal_fauna`.
- No se usa el término “Lotes”; la unidad de captura y reporte es el **rodal**.

---

## 11. Referencias de código

| Punto | Ubicación |
|---|---|
| Constantes de fauna | `forestal-pwa/app.js` · `FAUNA_GRUPOS`, `FAUNA_GRUPO_ICON`, `FAUNA_SUBTIPOS`, `FAUNA_SEXOS`, `FAUNA_EDADES`, `FAUNA_ESPECIES` |
| Normalización | `normalizeFauna()` y `normalize()`; `bioSelectedPredio()`, `bioFilteredRecords()`, `bioRodalOptions()`, `bioYears(predioId)` |
| Navegación | `render()`, `topbarBiodiversidad()`, `renderTabbar()`, `syncFab()` |
| Sub-pestañas | `BIO_TABS`, `bioTabsHTML()`, `viewBiodiversidad()`, `bioRegistrosHTML()`, `updateBiodiversidad()` |
| Vista y métricas | `bioFilteredRecords()`, `biodiversidadStats()`, `bioResultsHTML()` |
| Listado y formulario | `faunaRowHTML()`, `tabFauna()`, `faunaForm(p, r, f, prefill)`, `syncFaunaForm()`, `fillFaunaGps()`, `bioDatalistHTML()`, `evidencePhotoFieldHTML()`, `handleEvidenceInput()`, `clearEvidencePhoto()`, `imageFileToDataUrl()`, `openEvidenceSheet()` |
| Guía y fichas | `bioGuiaFiltered()`, `bioGuiaHTML()`, `bioGuiaListHTML()`, `bioSpCardHTML()`, `bioSpRowHTML()`, `bioFichaHTML()`, `openBioFicha()`, `bioEspecieById()`, `bioEspecieByNombre()`, `bioArteHTML()`, `bioEstatusClass()` |
| Identificador | `BIO_ID_PASOS`, `bioIdReset()`, `bioIdMatch()`, `bioIdPasoHTML()`, `bioIdResultadosHTML()`, `openBioIdSheet()` |
| Territorio | `bioDms()`, `bioGeoEstadoList()`, `bioGeoAltValue()`, `bioProbablesList()`, `bioGeoOutHTML()`, `bioGeoHerramientaHTML()`, `bioTerritorioHTML()`, `updateGeoToolUI()`, `geoConvertFromInputs()`, `geoApplyPos()`, `updateGeoProbables()`, `latLngToUtm()` |
| Datos curados | `biodiversidad-arte.js`, `biodiversidad-especies.js`, `biodiversidad-especies-mamiferos.js`, `biodiversidad-especies-reptiles.js`, `biodiversidad-geo.js` |
| Esquemas visuales (v3.49) | `biodiversidad-esquemas.js` (`BIO_ESQUEMAS`), `bioEsquemaHTML()`, `openFigSheet()`, acción `fig-zoom`, estilos `.guide-fig-zoom` y `.fig-zoom-wrap` |
| NOM-059 (v3.17) | `nom059-2026-norma.js`, `nom059-2026-especies.js`; en `app.js`: `BIO_TABS`, `bioNomHTML()`, `nomNormaHTML()`, `nomEspeciesHTML()`, `nomZonasHTML()`, `nomFichaHTML()`, `nomGuiaInfo()`, `nomGuiaBoxHTML()`, `nomRefsFor()`; acciones `nom-*` |
| Acciones | `onAction` (`nav-biodiversidad`, `fauna-foto`, `fauna-foto-clear`, `bio-add`, `bio-edit`, `bio-del`, `confirm-del-bio`, `bio-grupo`, `bio-tipo`, `bio-clear-filters`, `bio-export-csv`, `fauna-use-gps`, `fauna-clear-gps`, `add-fauna`, `edit-fauna`, `del-fauna`, `bio-tab`, `bio-guia-grupo`, `bio-guia-ambiente`, `bio-guia-limpiar`, `bio-ficha`, `bio-registrar-especie`, `bio-id-open`, `bio-id-pick`, `bio-id-back`, `bio-id-reset`, `geo-convert`, `geo-use-gps`, `geo-clear`) |
| Guardado | `onSubmit` (`type === 'fauna'`) |
| CSV | `bioExportCsv()`, `download()` |
| Estilos | `forestal-pwa/styles.css` · bloques `Biodiversidad` (v3.15), `Biodiversidad v3.16` y `NOM-059-SEMARNAT-2026` |
| Service worker | `forestal-pwa/sw.js` · `CACHE = 'controlforestal-v97'` (v3.49) y los archivos de datos/arte/geografía/esquemas en `ASSETS` |
| Guía de campo (v3.26) | `GUIA_TABS`, `guiaTabsHTML()`, `guiaGeneralHTML()`, `guiaFaunaHTML()`, `guiaSanidadHTML()`, `viewGuia()`, acción `guia-tab` |
| Supabase | `supabase/schema.sql` · `rodal_fauna` (incluye `foto` desde v3.25), `rodal_sanidad` y RPC `rodal_sync` |
| Pruebas | `biodiversidad-test.mjs` (v3.15), `biodiversidad-guia-test.mjs` (v3.16–v3.17), `test_nom_ui.mjs` (v3.17) y `esquemas-guia-biodiversidad-test.mjs` (v3.49) (Playwright/Edge) |
