# Módulo Manejo forestal · base técnica del marqueo

**Fecha de incorporación:** 29 de diciembre de 2026  
**Estado:** implementado en la versión **3.32** de `forestal-pwa` (caché `controlforestal-v80`)  
**Fuentes técnicas:**
- Ramírez Maldonado, H. (2017). *Manual para la elaboración de programas de manejo forestal maderable en clima templado frío*. CONAFOR, §§ 11–14 (pp. 59–110) y § 17 (pp. 117–118).
- UJED–CONAFOR (2015). *Sistema de Planeación Forestal para Bosque Templado (SiPlaFor). Manual de usuario v2.0*, enero de 2015.
- NOM-152-SEMARNAT-2006: especificaciones de los programas de manejo forestal maderable.
**Carácter:** resumen de apoyo para el personal de campo. **No sustituye el programa de manejo autorizado ni la indicación del responsable técnico.**

---

## 1. Propósito y alcance

El **marqueo** es la aplicación en campo de los **tratamientos silvícolas** prescritos en el
programa de manejo. Para que el personal sepa **qué árboles marcar y cuáles dejar**, cada
rodal guarda ahora:

| Campo JS | Columna Supabase | Significado |
| --- | --- | --- |
| `metodoManejo` | `rodal_rodales.metodo_manejo` | Método de manejo forestal (MMOBI, MDS, SICODESI, SICOSUP, SISISE, SISCOMA, mixto u otro) |
| `tratamientoSilvicola` | `rodal_rodales.tratamiento_silvicola` | Tratamiento silvícola del ciclo (selección, regeneración con árboles padres, liberación con preaclareo, aclareos 1.º a 4.º, saneamiento, matarrasa, no corta u otro) |

El catálogo vive en `forestal-pwa/manejo-forestal.js` (`window.MANEJO_FORESTAL`), se carga
antes de `app.js` y se precachea en `sw.js`. El campo se muestra en:

- **Formulario del rodal** (`Editar rodal` / `Nuevo rodal`): selectores de método y
  tratamiento, ayuda dinámica con la descripción del método y el criterio **Marcar / Dejar**
  del tratamiento, y referencia del sistema silvícola/método del oficio si existe.
- **Ficha del rodal** (`#rodal-manejo-card`): método, tratamiento y criterio resumido, con
  botón a la guía. Si faltan, invita a editar el rodal.
- **Listado de rodales del predio**: línea `Manejo: MMOBI · Corta de selección`.
- **Informe MRV** (`informe.html`): portada y sección 1 muestran método y tratamiento.
- **Guía → Manejo forestal**: pestaña nueva con el resumen completo para campo.

La importación de KML/SHP/GeoJSON conserva `TRAT_SILV` en `tratamiento` e infiere
`tratamientoSilvicola` (y método si el texto lo nombra) cuando el valor es reconocible. Los
predios, rodales y marcas existentes siguen funcionando aunque el campo esté vacío.

---

## 2. Catálogo de métodos

| Clave | Método | Tipo | Tratamientos frecuentes |
| --- | --- | --- | --- |
| `mmobi` | **MMOBI** · Método Mexicano de Ordenación de Bosques Irregulares | Bosque irregular · cubierta continua | Corta de selección, saneamiento |
| `mds` | **MDS** · Método de Desarrollo Silvícola | Bosque regular · cubierta discontinua | Regeneración con árboles padres, liberación con preaclareo, aclareos 1.º–4.º, saneamiento |
| `sicodesi` | **SICODESI** · Sistema de Conservación y Desarrollo Silvícola | Sistema de planeación estratégica (30 años) y operativa (5 años) | Selección, árboles padres, liberación, aclareos, saneamiento, matarrasa |
| `sicosup` | **SICOSUP** · Sistema de Cortas Sucesivas de Protección | Bosque regular · regeneración gradual | Regeneración con árboles padres, liberación, aclareos, saneamiento |
| `sisise` | **SISISE** · Sistema Silvícola de Selección | Selección · cubierta continua | Selección, saneamiento |
| `siscma` | **SISCOMA** · Sistema de Cortas a Matarrasa | Corta total · cubierta discontinua | Matarrasa |
| `mixto` | **Método mixto** (regular e irregular) | Mosaico de métodos | Cualquiera según el rodal |
| `otro` | Otro / no especificado | Definido en el programa | Cualquiera |

### 2.1 Bases técnicas resumidas

- **SiPlaFor** (CONAFOR–UJED, Durango, 2013; manual v2.0 2015) es una herramienta en línea y
  gratuita para elaborar y dar seguimiento a programas de manejo (NOM-152-SEMARNAT-2006):
  integra rodalización/UM, inventario, modelos dasométricos y de crecimiento, tratamientos
  silvícolas, posibilidad, intensidad de corta e informes. Distingue manejo **irregular**
  (cortas de selección tipo MMOBI, curva guía de De Liocourt y composición meta) y **regular**
  (corta de regeneración, liberación con preaclareo y aclareos 1.º a 4.º). Su árbol de
  decisión propone tratamiento según pendiente, altitud, calidad de estación, edad, densidad,
  composición y volumen; el responsable técnico confirma la prescripción.
- **MMOBI** (antecedente MMOM, 1959–1964; modificado en 1984): bosque irregular con **cortas
  de selección**, estructura meta **De Liocourt**, posibilidad con interés compuesto y
  regulación por volumen/área. En México es el método más extendido. Se cortan árboles
  maduros, sobremaduros, dominantes de mala forma, bifurcados, plagados y suprimidos o
  intermedios indeseables; se conservan los mejores dominantes sanos.
- **MDS** (1973–1983; manual 1984): bosque regular coetáneo con la secuencia **corta de
  regeneración con árboles padres → liberación con preaclareo → aclareos 1.º a 4.º** (según
  turno y ciclo); busca máximo potencial productivo y rendimiento sostenido (bosque normal
  regular), con control por área o volumen.
- **SICODESI** (Ley Forestal 1986; cooperación México–Finlandia; versiones ~1990): sistema de
  planeación con nivel estratégico (30 años) y operativo (5 años), procesamiento por árbol y
  simulación de crecimiento (Weibull). Incluye cubierta continua o intermitente y
  tratamientos de matarrasa, matarrasa en fajas, árboles padres normal/ligera, selección,
  saneamiento y aclareos por lo bajo normal/ligero.
- **SICOSUP** (Mas Porras, 1985): transición entre MMOM y MDS; regeneración gradual en varios
  años semilleros con cortas más intensas que el MMOM y menos que el MDS; regulación por área
  e incremento potencial; se aplica en subrodales completos, fajas alternas o cuadros y puede
  combinar madera y resina.
- **SISISE** y **SISCOMA**: variantes de selección y de corta a matarrasa, respectivamente.
  **Método mixto**: combina áreas regulares e irregulares (en Durango también SIMBUS y SMIFT).

---

## 2.2 Selección: el tratamiento más extendido (>80 % de los predios)

La **corta de selección** es el tratamiento más usado en México: se aplica en **más del
80 % de los predios forestales** bajo manejo, junto con el MMOBI y sus variantes (SISISE).
Por eso la Guía le dedica un apartado propio (`#manejo-seleccion`) con explicación,
semáforo de decisión, ejemplo numerado, esquema de estructura diamétrica y una lista de
errores frecuentes.

- **Objetivo:** cosechar árboles maduros y mejorar la masa sin perder la cubierta forestal ni
  la estructura irregular; se imita el disturbio natural de pequeños claros.
- **Cómo se marca:** se elige árbol por árbol (o en pequeños grupos cuando la especie es
  intolerante o la unidad es pequeña). Se da prioridad a árboles **maduros/sobremaduros**,
  **dominantes de mala forma**, bifurcados, plagados o dañados y a **suprimidos e
  intermedios indeseables**. Se **dejan** los mejores dominantes sanos, los árboles
  semilleros y los individuos de futura cosecha. No se cortan los mejores árboles: son la
  base genética y productiva del siguiente ciclo.
- **Estructura meta:** el MMOBI usa la curva de **De Liocourt** (muchos árboles pequeños y
  pocos grandes) y calcula la posibilidad con la fórmula de interés compuesto; para otros
  grupos de especies se usa una composición meta (por ejemplo, en SiPlaFor: 75 % pinos,
  20 % encinos, 3 % otras coníferas y 2 % otras hojosas).
- **Criterios de SiPlaFor:** el árbol de decisión propone **corta de selección** cuando la
  pendiente es > 70 %, el índice de deterioro edáfico `ide` > 15, el índice de Reineke
  `idr` < 310, la calidad de estación no es 1 ni 2, la composición de pináceas es ≤ 66.7 %
  o la edad es > 100 años; si la pendiente ≥ 100 %, la altitud ≥ 3,000 m, `ide` > 20 o el
  volumen < 30 m³/ha, propone **no corta**. El responsable técnico confirma la prescripción.
- **Selección en grupos:** en especies intolerantes o unidades pequeñas el manual recomienda
  cortar algunos árboles grandes, a veces en grupos, para abrir claros suficientes para la
  regeneración; esos claros deben cultivarse para evitar especies no deseadas.
- **Errores frecuentes:** cortar los mejores dominantes sanos (degradación genética),
  dejar árboles plagados o mal formados, marcar sin abrir claros o abrir claros excesivos,
  no respetar el cupo/especie autorizada, confundir la selección con un aclareo o marcar
  dentro de áreas de protección/exclusión.

**Ejemplo de decisión en campo (8 árboles):**

| # | Situación observada | Acción |
| --- | --- | --- |
| 1 | Pino dominante maduro/sobremaduro, fuste grueso | Marcar (cosecha) |
| 2 | Pino dominante sano, copa completa, buen fuste | Dejar (futura cosecha / semillero) |
| 3 | Árbol bifurcado o con fuste mal formado | Marcar (mejora de la masa) |
| 4 | Juvenil vigoroso bien distribuido | Dejar |
| 5 | Suprimido o intermedio indeseable que compite | Marcar (corta por lo bajo / selección) |
| 6 | Árbol plagado, con daño o muerto | Marcar (saneamiento; registrar Sanidad) |
| 7 | Árbol semillero de buena forma y copa | Dejar |
| 8 | Árbol dentro de área de protección o exclusión | No marcar (respetar el plan) |

La app incluye los esquemas SVG `seleccion` (esquema general), `seleccion_semaforo`
(semáforo marcar/dejar/no marcar), `seleccion_ejemplo` (los 8 árboles numerados),
`seleccion_estructura` (estructura diamétrica y cosecha por clases) y `seleccion_grupos`
(selección en grupos con claros para regeneración), además de un esquema por cada uno de
los otros 10 tratamientos (15 SVG en total, archivo `manejo-arte.js`).

## 3. Catálogo de tratamientos silvícolas

Para cada tratamiento la guía muestra **descripción**, **qué marcar**, **qué dejar** y una
nota de campo:

| Clave | Tratamiento | Marcar | Dejar |
| --- | --- | --- | --- |
| `seleccion` | Corta de selección | Maduros/sobremaduros, dominantes de mala forma, bifurcados o plagados; suprimidos e intermedios indeseables | Mejores dominantes sanos, semilleros y estructura diamétrica |
| `regeneracion_arboles_padres` | Corta de regeneración con árboles padres | Mayor parte del dosel maduro, prefiriendo los de menor valor futuro y mal formados | Árboles padres o semilleros sanos, vigorosos, bien conformados y distribuidos |
| `liberacion_preaclareo` | Corta de liberación con preaclareo | Árboles padres que ya cumplieron su función y árboles que compiten con la regeneración | Brinzales y árboles jóvenes deseables bien distribuidos |
| `aclareo_1` … `aclareo_4` | Primer a cuarto aclareo | Suprimidos, intermedios malos, dominantes dañados o mal formados | Dominantes sanos y bien conformados (futura cosecha) |
| `saneamiento` | Corta de saneamiento | Muertos, moribundos, plagados, con daño mecánico o riesgo de caída | Arbolado sano; registrar plaga/enfermedad en Sanidad |
| `matarrasa` | Corta a matarrasa (corta total) | Solo lo autorizado en el plan; respetar exclusiones y áreas de protección | Lo que indique la autorización; vigilar pendiente y erosión |
| `no_corta` | No corta / conservación | Ningún árbol para aprovechamiento; solo monitoreo o sanidad | Todo el arbolado |
| `otro` | Otro tratamiento | Según la prescripción del responsable técnico | Lo que indique el programa |

El método de identificación del arbolado puede ser **martillo, pintura, plantilla u otro**
especificado; la marca debe ser visible al menos **tres años** en bosques
(NOM-152-SEMARNAT-2006; Manual CONAFOR 2017, § 17).

---

## 4. Guía para el personal de campo

**Guía** tiene ahora cinco pestañas: **Guía general**, **Manejo forestal**, **Registro de
fauna**, **Sanidad forestal** y **SiBiFor**. La pestaña **Manejo forestal**
(`guiaManejoHTML()`, `#guia-manejo`) incluye:

1. Introducción: el marqueo como aplicación de los tratamientos silvícolas y el método como
   base de la decisión.
2. **SiPlaFor y el programa de manejo** (qué integra y cómo distingue manejo regular e
   irregular).
3. Fichas de todos los **métodos** con tipo, descripción, criterio “En campo”, tratamientos
   frecuentes y fuente.
4. Apartado específico **Corte de selección: el tratamiento más usado** (`#manejo-seleccion`,
   más del 80 % de los predios forestales) con 5 esquemas (`seleccion`, `seleccion_semaforo`,
   `seleccion_ejemplo`, `seleccion_estructura`, `seleccion_grupos`), tabla de decisión de 8
   árboles, criterios de SiPlaFor y errores frecuentes.
5. Fichas de los otros **tratamientos** con esquema SVG, descripción, **Marcar**, **Dejar** y
   nota de campo.
6. **Resumen para el marqueo en campo** en 8 pasos (confirmar método/tratamiento; identificar
   objetivo; selección; regeneración/liberación/aclareos; saneamiento; matarrasa; cupo e
   identificación; ante duda no marcar).
7. Fuentes de apoyo y aviso de prevalencia del programa de manejo autorizado.

La Guía general enlaza esta pestaña desde la sección **Manejo forestal: base técnica del
marqueo**. La barra marca **Guía**; el diseño se adapta a móvil (5 pestañas en dos columnas).

---

## 5. Datos, sincronización y pruebas

- **Local:** `predios[].rodales[].metodoManejo` y `tratamientoSilvicola` en
  `rodal.marqueo.v1`; el manifiesto de sincronización incluye ambos campos (y en el predio
  `umafor`, `umaforNombre` y `volModo`).
- **Supabase:** columnas aditivas `rodal_rodales.metodo_manejo` y
  `rodal_rodales.tratamiento_silvicola`; `rodal_sync` las inserta y actualiza (idempotente).
- **Prueba nueva:** `manejo-forestal-test.mjs` (Edge/Playwright, 390 × 844) verifica la nueva
  identidad **Control Forestal MX**, las 5 pestañas de Guía, los contenidos de SiPlaFor y de
  los métodos/tratamientos, los **15 esquemas SVG** (11 tratamientos + 4 extra de selección),
  el apartado `#manejo-seleccion` con >80 %, ejemplo de 8 árboles y criterios, la inferencia
  desde `TRAT_SILV` al importar, los selectores del formulario de rodal, la ayuda dinámica,
  el guardado y persistencia de `mds` + `regeneracion_arboles_padres`, la tarjeta, el listado
  y el informe con método y tratamiento, el **popup del mapa con tratamiento silvícola** y la
  **captura del marqueo optimizada** (diámetros visibles en la primera pantalla), sin
  desbordes ni errores JS.
- **Regresión:** suite completa de 27 pruebas Playwright en verde y validación de
  `supabase/schema.sql` en PGlite con las nuevas columnas.
