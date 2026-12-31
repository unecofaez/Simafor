# Módulo Guía ambiental · Restauración, Agua y Pastoreo forestal (v3.48–v3.49)

**Fecha de incorporación:** 31 de diciembre de 2026  
**Estado:** implementado y validado en la versión **3.48** y ampliado con **11 esquemas SVG** en la versión **3.49** (caché `controlforestal-v97`)  
**Ámbito:** `forestal-pwa/guia-ambiental.js`, `forestal-pwa/guia-ambiental-arte.js`, `forestal-pwa/app.js`, `forestal-pwa/styles.css`, `forestal-pwa/index.html`, `forestal-pwa/sw.js`  
**Carácter:** guía de apoyo para trabajo de campo. **No sustituye** el texto oficial de las leyes o NOM publicadas en el DOF, el programa de manejo autorizado, la asesoría técnica ni los trámites ante la autoridad.

---

## 1. Qué agrega

La pestaña **Guía** suma tres módulos offline:

| Pestaña | Contenido principal |
|---|---|
| **Restauración ambiental** | Marco legal vigente (LGPEJA y reformas a la LGDFS), ruta de decisión por nivel de degradación, diagnóstico de campo, **26 obras y prácticas** de conservación de suelos del Manual CONAFOR 2023 con medidas y mantenimiento, cálculos de trazo y presas, checklist y acciones anotables. |
| **Agua** | Marco legal (LGPEJA, Ley de Aguas Nacionales), NOM vigentes de descarga, agua potable, reúso, recarga e infiltración, lectura de campo de manantiales, tabla de señales y acciones de protección, checklist y acciones anotables. |
| **Pastoreo forestal** | Marco legal y advertencia de la NOM-020 cancelada, principios del ganado en bosques templados, indicadores de campo (UGM, carga animal, forraje, regeneración, suelo y agua), buenas prácticas, checklist y acciones anotables. |

Las tres pestañas se agregan a las ya existentes (**Guía general**, **Manejo forestal**, **Registro de fauna**, **Sanidad forestal** y **SiBiFor**) y la barra de pestañas tiene desplazamiento horizontal en móvil, sin desborde de la página. La **Guía general** incluye accesos rápidos a los tres módulos ambientales.

### 1.1 Esquemas visuales (v3.49)

Los tres módulos se ilustran con **11 esquemas SVG propios** (`guia-ambiental-arte.js`, offline, sin recursos externos). Cada figura aparece dentro de la sección correspondiente y tiene un botón **Ampliar** que la abre en una hoja con desplazamiento horizontal (`fig-zoom-wrap`, 1050 px) para leer las etiquetas en teléfono.

| Módulo | Esquema (`data-guia-fig`) | Dónde aparece | Qué muestra |
|---|---|---|---|
| Restauración | `restRuta` | Ruta de decisión | Proteger, rehabilitar, controlar cárcavas y remediar. |
| Restauración | `restDiagnostico` | Diagnóstico de campo | Suelo desnudo, pedestales, surcos, cárcava, sedimento y cobertura. |
| Restauración | `restLadera` | Obras en laderas | Zanja bordo, zanja trinchera, terrazas individuales y barreras vivas con medidas. |
| Restauración | `restCarcava` | Control de cárcavas | Zanja interceptora, cabeceo en piedra, presas, vertedor, delantal y `E = H / P`. |
| Restauración | `restPresas` | Cálculos y selección | Ramas, morillos, malla, piedra, llantas y gaviones/mampostería con altura y límite. |
| Agua | `aguaManantial` | Lectura de manantial | Cuenca, bosque, infiltración, acuífero, zona de protección, captación y monitoreo. |
| Agua | `aguaSenales` | Señales de alerta | Turbidez, algas, olor a drenaje y película de combustible con acción inmediata. |
| Agua | `aguaCaptacion` | Buenas prácticas | Caja de captación con tapa, filtro de grava, salida, rebose, desagüe y cerco. |
| Pastoreo | `pastoreoRegeneracion` | Principios ecológicos | Brinzal ramoneado sin manejo vs. brinzal que escapa con descanso y exclusión. |
| Pastoreo | `pastoreoCarga` | Indicadores | Carga equilibrada, sobrecarga, cuadrante de 1 m² y fórmula UGM/ha. |
| Pastoreo | `pastoreoRotacion` | Buenas prácticas | Potreros en pastoreo y descanso, manantial cercado y bebedero fuera del cauce. |

- El botón **Ampliar** (`data-action="fig-zoom"`) abre la figura en una hoja (`openFigSheet`) con el SVG a 1050 px y desplazamiento horizontal; funciona sin conexión y se cierra con **Cerrar**.
- Las figuras no sustituyen las fichas y tablas de texto: las acompañan y usan la misma información ya validada del manual CONAFOR y de la normativa.
- Las 10 figuras originales de la Guía general, fauna y sanidad (`guia-arte.js`) se conservan y también reciben el botón **Ampliar**.

---

## 2. Restauración ambiental

### 2.1 Marco legal incluido

- **Ley General de Protección Ecológica y Justicia Ambiental (LGPEJA)**, publicada en el DOF el **30 de diciembre de 2026** y vigente a partir del **31 de diciembre de 2026**; abroga la LGEEPA de 1988.
  - **Art. 3, fr. LXXX:** definición de restauración ambiental.
  - **Art. 3, fr. XLIII:** enfoques de restauración según degradación, objetivos y condiciones ecológicas, sociales y culturales.
  - **Arts. 129-134:** objeto de la restauración (soluciones basadas en la naturaleza), zonas de restauración ecológica, declaratorias y Programa Nacional de Restauración Ambiental.
  - **Arts. 159-167:** criterios de suelo, prácticas agrícolas y pecuarias, obras o actividades que deben incluir acciones equivalentes de restauración, estímulos y apoyos forestales.
- **Decreto de reformas a la LGDFS (diciembre de 2026):** define **deforestación** (art. 7, fr. XVII Bis) y el **certificado de libre de deforestación** (arts. 10, fr. XXXIX Bis; 14, fr. XIII Bis; 68, fr. VI Bis).
- **NOM-152-SEMARNAT-2023** (vigente; sustituye a la NOM-152-SEMARNAT-2006), **NOM-060-SEMARNAT-1994**, **NOM-061-SEMARNAT-1994**, **NOM-015-SEMARNAT/SAGARPA-2007** y **NOM-059-SEMARNAT** en su versión vigente. Se advierte que la NOM-059-SEMARNAT-2026 se publicó el 21-dic-2026 y entra en vigor a los 180 días naturales; durante la transición rige la NOM-059-SEMARNAT-2010.

### 2.2 Ruta de decisión

1. **Regeneración natural asistida:** si hay rebrotes, plántulas, banco de semillas y suelo con profundidad; retirar la causa (ganado, fuego, tala, pisoteo), proteger con cercado o exclusión temporal y liberar la competencia.
2. **Rehabilitación ecológica:** si la regeneración es escasa o hay erosión laminar, compactación o pérdida de cobertura; combinar obras de captación/retención, barreras vivas o agroforestería y reforestación o enriquecimiento con especies nativas.
3. **Restauración de cárcavas y zonas críticas:** primero controlar escurrimiento aguas arriba (zanjas interceptoras, cabeceo), luego estabilizar taludes y al final construir presas de menor a mayor permanencia con diseño técnico; excluir ganado del área.
4. **Remediación de sitios contaminados:** identificar el contaminante, contener dispersión, delimitar, informar a la autoridad y aplicar las medidas de remediación; no mezclar residuos con suelo.

### 2.3 Diagnóstico de campo

La guía indica recorrer perímetro y transectos desde la parte alta a la baja, registrar fotos y GPS, y observar:

- **Erosión:** pedestales, pináculos, raíces desnudas, piedras o plantas reteniendo suelo, pavimentos de erosión o tepetate, costras, surcos, cabeceras activas, taludes que se desmoronan y sedimentos en la base.
- **Vegetación:** cobertura arbórea, arbustiva y herbácea; regeneración por clases de altura (0-50, 50-150 y >150 cm); daño por ramoneo, fuego o plaga; exóticas invasoras; árboles semilleros y material vegetal muerto (>4-10 cm).
- **Suelo, pendiente y agua:** profundidad, textura, compactación, pedregosidad, color, olor, raíces y lombrices; pendiente; escurrimientos, manantiales, arroyos, cárcavas y caminos.
- **Priorización:** atender primero la producción de sedimentos y las zonas que protegen agua o población; conectar fragmentos; proteger la mejor cobertura remanente; empezar aguas arriba.

### 2.4 Obras y prácticas de conservación de suelos (26)

Tomadas del **Manual de obras y prácticas de protección, restauración y conservación de suelos forestales** (CONAFOR, 6a ed., 2023). Cada ficha indica propósito, dónde aplica, medidas y trazo, recomendaciones de campo y página de referencia.

**Control de erosión laminar en laderas (15):**

| Obra / práctica | Medidas y criterios clave |
|---|---|
| Zanja bordo | Pendiente <25%; zanja 40 × 40 cm; bordo aguas abajo separado ≥20 cm y compactado; diques de ~50 cm cada 4-5 m; captación ≈0.16 m³ por metro. |
| Zanja trinchera | Pendiente <30%; 40 × 40 cm y 2 m de largo; bordo separado ≥20 cm; tabique divisor de 2 m; arreglo a tresbolillo; fondo a nivel. |
| Terrazas de formación sucesiva | Pendiente 5-20%; excavación 50 × 40 cm; bordo aguas arriba compactado; diques de 50 cm cada 5 m. |
| Terrazas individuales | Suelo ≥10 cm; círculo ≥1 m de diámetro y corte de 10 cm; bordo en media luna aguas abajo; piso a contrapendiente; media luna de 1.2 × 0.6 m en pendientes >25%. |
| Bordos en curvas a nivel | Pendiente <20% y suelo ≥60 cm; con maquinaria: bordo de 65 cm de alto efectivo, 2 m de ancho y zanjas laterales ≥30 cm; manual: ancho ≥1 m, profundidad ≥20 cm y bordo ≥40 cm. |
| Roturación | Pendiente <20%, suelo seco y antes de lluvias; franjas a curvas de nivel; profundidad uniforme de 40 cm a 1 m; excluir ganado. |
| Barreras de piedra acomodada | Sección 30 × 30 cm; zanja de empotramiento de 5-10 cm × 30 cm; roca ≥80% a la intemperie; caras planas hacia afuera. |
| Acomodo de material vegetal muerto | Cordones de 40 × 40 cm con material ≥4 cm de diámetro o grosor; estacas ≥60 cm cada 3 m; secciones ≤50 m separadas 3-4 m; tresbolillo. |
| Terrazas de muro vivo | Brecha de ~1 m; estacas de 30-40 cm cada 25 cm o siembra directa a doble hilera (20 cm); deshierbe a los 30, 60 y 120 días. |
| Barreras vivas | Pendiente 5-25%; surco de 10 cm × ≥15 cm; especies locales adaptadas; cabecera perpendicular de 1 m al inicio y final. |
| Cortinas rompevientos | 4-10 hileras mixtas en tresbolillo; árboles ≤3 m y arbustos ≤2 m; separación según altura esperada (ejemplo del manual: 4 veces la altura). |
| Enriquecimiento de acahuales | Cajete de 1 m de diámetro y 10-15 cm de profundidad; cepa de 30-40 cm; especies nativas de usos múltiples en etapas tempranas. |
| Sistemas agroforestales con cobertera | Coberteras a 1 × 1 m (dos semillas por cepa); especie forestal en 4 × 4 m (625 plantas/ha) o 300 plantas/ha en pedregosidad alta; cepa 30 × 30 cm. |
| Sistema Negarim | Pendiente ≤5%, lluvia ≤300 mm/año y suelo >1 m preferentemente; bordo ≥25 cm; hoyo de infiltración ≥30 × 30 cm y ≤40 cm de profundidad. |
| Bordos en “V” | Bordo ≥30 cm, compactado y recubierto; zanja interceptora aguas arriba si hay riesgo; plantar fuera del hoyo o en escalón. |

**Control de erosión en cárcavas (11):**

| Obra / práctica | Medidas y criterios clave |
|---|---|
| Cabeceo de cárcavas con piedra (zampeado seco) | Cárcavas ≤2 m de profundidad; despalmar a 1:1 (45°) o más tendido; zampeado de aguas abajo hacia arriba con empotramiento ≥20 cm; prolongar 1/3 del talud en el fondo; primera presa a 1-2 m aguas abajo. |
| Zanjas interceptoras de escorrentía | Cárcavas >2 m; canal rectangular calculado (ejemplo: 0.40 m de altura y base ≥0.48 m según gasto); bordo aguas abajo a >20 cm, compactado; pastos en el camellón. |
| Estabilización de taludes | Despalmar a 1:1, 1.5:1, 2:1 o 3:1; recubrir con zampeado de piedra, fajinas de paja separadas ~5 m con estacas ≤1 m, o ≥3 hileras de barreras vivas separadas ≤1 m. |
| Presa de malla de alambre electrosoldada | Cajones de malla llenos de piedra con tensores, vertedor y delantal; altura máxima recomendada de 1.5 m; útil hasta 3 m de altura de cárcava. |
| Presa de morillos | Cárcavas pequeñas y angostas (manual hasta 3 m); dos hileras de postes, morillos transversales amarrados; vertedor central de 1/3; delantal de 1.5 veces la altura efectiva; usar madera muerta o de poda. |
| Presa de ramas | Cárcavas <3 m de ancho; altura a la corona ≤1 m; postes y ramas tejidas; sin vertedor por ser permeable; aplicar espaciamiento cabeza-pie. |
| Presa de piedra acomodada | Pendiente de cárcava ≤35%; altura 0.8-2.5 m; piedras mayores al fondo, pocos huecos; corona en “U” o vertedor; piedra firme. |
| Presa de llantas | Cauce intermitente, no permanente; altura efectiva ≤1.5 m; llantas sin intercalar; vertedor al bajar una hilera; delantal cuando hay una o dos hileras. |
| Presa de mampostería | Obra permanente con diseño de ingeniería; base, paredes y vertedor; colchón hidráulico o delantal; construir al final de la cadena de control. |
| Presa de gaviones | Obra permanente con diseño de ingeniería; cajones de malla de triple torsión con piedra, cosidos y con tensores; empotramiento 0.5-1 m y ≥50 cm lateral; vertedor de 1/3 y delantal. |
| Presa de geocostales | Geotextil resistente a UV relleno con suelo del sitio, en barreras o trincheras perpendiculares al flujo; dimensiones y separación según diseño; sembrar pastos o nativas para integrarla. |

La guía incluye además:

- **Separación de presas:** criterio **cabeza-pie**; la altura del vertedor de la presa aguas abajo coincide con el pie de la presa de aguas arriba. Fórmula de campo: **E = H / P**, con H = altura efectiva (m) y P = pendiente de la cárcava como fracción (10% = 0.10; H = 1 m y P = 0.10 → E = 10 m).
- **Empotramiento:** al menos 1/4 de la altura a la corona; vertedor central de ~1/3 del ancho de la presa y ~1/5 de la altura; delantal aguas abajo.
- **Pendiente con nivel de hilo:** pendiente (%) = (altura medida / longitud del hilo) × 100.
- **Factor de corrección de distancia horizontal:** 10% = 1.005; 20% = 1.020; 30% = 1.044; 45% = 1.097; 60% = 1.166; 100% = 1.414.
- **Trazo de curvas a nivel con aparato “A”** de 2 m entre extremos y verificación con nivel de hilo o manguera.

### 2.5 Checklist y acciones anotables

- **Checklist de campo (8 puntos):** recorrido y delimitación de zonas degradadas, causa principal, foto y coordenada, prioridad de protección/regeneración, verificación de pendiente/profundidad/material, disponibilidad de planta o semilla nativa, mantenimiento y exclusión de ganado, y revisión de programa de manejo/aviso/autorización.
- **Acciones sugeridas (10):** diagnóstico y priorización; clausura temporal con cercado; protección de regeneración natural; reforestación o enriquecimiento; obra de control de erosión laminar; obra de control de cárcava; barreras vivas o cortinas; prácticas agroforestales; mantenimiento y seguimiento; gestión, capacitación o trámite.
- Cada acción se registra con estado (**Planeada / En proceso / Realizada**), fecha, predio (opcional), rodal/paraje, cantidad y unidad, responsable y observaciones. Se puede cambiar de estado, eliminar (solo quien la registró o un administrador/responsable) y exportar a CSV.

---

## 3. Agua

### 3.1 Marco legal incluido

- **LGPEJA, arts. 149-152 y 157:** protección de ecosistemas acuáticos y del ciclo hidrológico, conservación de suelos y áreas boscosas, caudales básicos, capacidad de recarga de acuíferos y zonas de protección de ríos, manantiales, depósitos y fuentes de abastecimiento.
- **LGPEJA, arts. 193-200:** prevención y control de la contaminación del agua; obligación de tratar descargas que no cumplan NOM; prohibición de diluir efluentes para cumplir límites; permisos y condiciones particulares de descarga.
- **Ley de Aguas Nacionales:** las aguas son de dominio público; los usos, aprovechamientos y descargas requieren concesión, asignación o permiso según el caso; existen zonas de protección, veda y reserva.
- **NOM-152-SEMARNAT-2023:** franja protectora de vegetación ribereña de **al menos 20 m** contados desde las orillas mínimas (final de secas) de cauces y cuerpos de agua.
- **NOM-060-SEMARNAT-1994:** conservación de vegetación ribereña, cruces y manejo de caminos, residuos y combustibles durante el aprovechamiento forestal.

### 3.2 NOM vigentes que se muestran

| NOM | Tema | Nota de aplicación |
|---|---|---|
| NOM-001-SEMARNAT-2021 | Descargas a cuerpos receptores propiedad de la nación | Publicada 11-mar-2022, vigente desde 11-mar-2023; prohíbe diluir para cumplir. |
| NOM-002-SEMARNAT-1996 | Descargas a alcantarillado urbano o municipal | Límites para conexión a red municipal. |
| NOM-003-SEMARNAT-1997 | Reúso de aguas residuales tratadas | Servicios públicos con contacto directo o indirecto. |
| NOM-127-SSA1-2021 | Agua para uso y consumo humano | Límites de calidad del agua potable; aplica a fuentes destinadas al consumo humano. |
| NOM-179-SSA1-2020 | Control de calidad del agua distribuida | Sistemas públicos y privados de abastecimiento. |
| NOM-201-SSA1-2015 | Agua y hielo envasados | Especificaciones sanitarias. |
| NOM-014-CONAGUA-2003 | Recarga artificial con agua residual tratada | Aplica cuando se usa agua residual tratada; no a toda infiltración de lluvia. |
| NOM-015-CONAGUA-2007 | Infiltración artificial de agua a los acuíferos | Características de obras y agua para infiltración de lluvia o escurrimientos; revisar umbral de 60 L/s. |
| NOM-011-CONAGUA-2015 | Disponibilidad media anual de aguas nacionales | Método oficial de cálculo. |
| NOM-003-CONAGUA-1996 y NOM-004-CONAGUA-1996 | Construcción, mantenimiento, rehabilitación y cierre de pozos | Verificar si ya fueron sustituidas por la nueva NOM de pozos. |

La guía aclara que **una lectura visual no sustituye un análisis de laboratorio** y que la NOM-127-SSA1-2021 es la referencia para confirmar calidad de agua de consumo humano.

### 3.3 Lectura de campo de un manantial o nacimiento

1. **Cuenca y zona de recarga:** ubicar la cuenca, uso del suelo aguas arriba y alrededor (bosque, cultivos, pastoreo, caminos, viviendas, letrinas, corrales, basura, talleres, minas o tala).
2. **Nacimiento y captación:** tipo de salida, material y estado de la caja o captación, grietas, tapa, fugas, filtraciones, lodo, musgo, animales muertos o basura; verificar tendido sanitario, desagüe de limpieza y rebose.
3. **Caudal:** estimar con balde o botella y cronómetro (volumen / tiempo), en dos o tres momentos; comparar antes y después de lluvia; anotar fecha, hora y nivel de referencia.
4. **Aspecto y olor:** color, olor, turbidez, partículas, espuma, película superficial, algas filamentosas, insectos, peces o plantas acuáticas. Tomar fotos con referencia.
5. **Zona de protección y ganado:** distancia y estado de la vegetación, cercos, brechas, heces, pisadas, bebederos, lavado de ropa o vehículos, cultivos y agroquímicos. Exclusión total de ganado en la captación.
6. **Riesgo sanitario y calidad:** letrinas, fosas, corrales, estiércol, basura, pesticidas y combustibles aguas arriba. Si es consumo humano, tomar muestra en recipiente estéril y enviar a laboratorio; mientras tanto aplicar filtración/desinfección o hervido según el caso.
7. **Registro:** fotos del nacimiento, captación, entorno y aguas arriba; coordenada, rumbo y fecha; repetir en secas y en lluvias.

### 3.4 Tabla de señales y respuesta rápida (8 señales)

Incluye turbidez alta tras lluvia, color verdoso o algas, olor a drenaje/espuma/grasa, película iridiscente o olor a combustible, caudal bajo en seca, suelo desnudo/compactado/surcos, basura/letrinas/corrales/agroquímicos cerca y agua clara con sombra y vegetación nativa como señal positiva. Para cada una indica posible causa y acción inmediata.

### 3.5 Buenas prácticas

- Proteger y revegetar la zona de captación con especies nativas; mantener hojarasca y cobertura del suelo.
- Cercar y excluir ganado de la captación, arroyos y manantiales; bebederos, sombra y corrales fuera de zonas sensibles.
- Caja de captación cerrada, impermeable, con tapa, filtro si aplica, rebose y limpieza que no retornen al manantial.
- Evitar contaminación por lluvia con desvíos, zanjas bordo, bordos y estabilización de caminos y taludes.
- Bitácora mensual de caudal, color, olor, turbidez, lluvia y foto; suspender consumo y solicitar análisis ante cambios.
- Acuerdos comunitarios, responsables, capacitación y coordinación con autoridad municipal/estatal, CONAGUA y programas de restauración.
- Para infiltración o recarga revisar NOM-015-CONAGUA-2007 y NOM-014-CONAGUA-2003 y consultar a CONAGUA; no infiltrar agua contaminada.
- No descargar aguas residuales sin tratamiento y autorización; aplicar la NOM según el receptor o reúso.

Incluye **checklist de 8 puntos** y **11 acciones sugeridas** con el mismo sistema de registro y exportación CSV.

---

## 4. Pastoreo forestal

### 4.1 Marco legal incluido

- **LGPEJA, art. 165:** quienes realizan actividades agrícolas y pecuarias deben aplicar prácticas de preservación, aprovechamiento sustentable y restauración para evitar degradación del suelo y desequilibrios ecológicos.
- **LGPEJA, arts. 149, 159 y 167:** agua, uso del suelo conforme a su aptitud y apoyos compatibles con la protección forestal; no propiciar cambio de uso forestal a agropecuario.
- **LGDFS y NOM-152-SEMARNAT-2023:** el programa de manejo debe prever superficies, riesgos, pastoreo y aprovechamientos no autorizados, regeneración, suelo, franjas riparias de al menos 20 m y fauna.
- **NOM-060-SEMARNAT-1994 y NOM-061-SEMARNAT-1994:** mitigación de impactos sobre suelo, agua, flora y fauna.
- **NOM-059-SEMARNAT** (2010 vigente / 2026 en transición) y **NOM-019-SEMARNAT-2017** (insectos descortezadores).
- **NOM-015-SEMARNAT/SAGARPA-2007:** uso del fuego; preferir manejo mecánico y pastoreo en lugar de quema.
- **NOM-020-SEMARNAT-2001 (cancelada):** se advierte expresamente que fue cancelada y no debe citarse como vigente; sus criterios se conservan solo como referencia histórica.

### 4.2 Principios ecológicos en bosques templados

- **Regeneración y ramoneo:** el ganado consume brinzales y puntas tiernas; el ramoneo repetido impide que la regeneración escape de la altura de ramoneo.
- **Compactación y erosión:** el pisoteo reduce porosidad e infiltración; en pendientes forma senderos que concentran agua y pueden iniciar surcos o cárcavas.
- **Agua y nutrimentos:** la concentración en aguajes, corrales y sombra aporta estiércol y orina, destruye vegetación ribereña y puede contaminar arroyos y manantiales.
- **Vegetación, fuego y fauna:** el pastoreo intenso elimina pastos finos, favorece especies no palatables o exóticas y altera bordes y refugios de fauna.
- **Servicios ecosistémicos:** con planificación se mantiene cobertura, infiltración y carbono; sin control se simplifica el bosque y aumentan sedimentos y riesgo de incendios.

### 4.3 Indicadores de campo

- **Carga animal en UGM:** vaca adulta de 450-500 kg ≈ 1 UGM; caballo ≈ 1.1-1.25 UGM; borrego o cabra ≈ 0.10-0.15 UGM; animales jóvenes se ajustan por peso. Fórmula: carga (UGM/ha) = suma de UGM / superficie de pastoreo.
- **Forraje disponible y utilización:** estimar cobertura y altura en cuadrantes de 1 m²; no consumir más de 40-50% del forraje en crecimiento y dejar al menos 50% de cobertura protectora del suelo.
- **Regeneración natural:** contar plántulas y brinzales por clase de altura (0-50, 50-150 y >150 cm), observar yema terminal cortada, ramas rotas, descortezado o pisoteo.
- **Cobertura, suelo y agua:** suelo desnudo, costras, terrones, compactación con barra o penetrómetro, surcos, erosión laminar, heces, senderos, color/olor/turbidez de arroyos y manantiales, vegetación ribereña, bancos socavados y acceso del ganado.
- **Señales de alerta y respuesta:** más de 30-40% de suelo desnudo, surcos activos, heces acumuladas o ramoneo generalizado → reducir carga, sacar ganado, rotar potreros y dar descanso; cerrar ribera o manantial dañado y reubicar el aguaje; controlar erosión antes de volver a pastorear.
- **Sanidad y fauna:** descortezado, muérdago, descortezadores, daño por fuego o raíces expuestas; registrar avistamientos o indicios de fauna y evitar basura, venenos y perros en bosque y agua.

### 4.4 Buenas prácticas de manejo

- Plan de pastoreo por potrero: objetivos, superficie, forraje disponible, carga, fechas de entrada/salida, descanso y responsable; ajustar carga en sequía e invierno.
- Rotación y descanso con cercos, cerco eléctrico o cerco vivo; periodos cortos de pastoreo y verificación de recuperación del forraje y la regeneración.
- Proteger regeneración, plantaciones, restauración y laderas con erosión: exclusión, protectores individuales o malla; dejar árboles semilleros, troncos muertos y refugios de fauna.
- Manejar agua y suelo: cercar manantiales, arroyos y franjas riparias; bebederos, comederos y sombra fuera de zonas sensibles; corrales y estiércol lejos de escorrentías; evitar pendientes fuertes y suelo húmedo; reactivar obras de suelo antes de reabrir.
- No desmontar, quemar ni convertir bosque a potrero; mejorar con manejo silvopastoril y árboles nativos.
- Organización comunitaria, acuerdos de acceso y responsabilidades, bienestar animal, capacitación y coordinación con el prestador de servicios técnicos y la autoridad.
- Monitoreo por temporada de carga aplicada, forraje consumido, regeneración, suelo desnudo, arroyos y manantiales, plagas y daños; ajustar con datos.

Incluye **checklist de 8 puntos** y **8 acciones sugeridas** con el mismo sistema de registro y exportación CSV.

---

## 5. Estado local y permisos

- Las **acciones anotables** y los **checklist** se guardan en el dispositivo en la clave `localStorage['rodal.guia.ambiental.v1']`; no requieren conexión ni modifican las tablas de Supabase.
- Estructura:
  - `acciones`: arreglo de registros `{ id, modulo, accionId, titulo, estado, fecha, predioId, predioNombre, rodal, cantidad, unidad, responsable, observaciones, creadoPor, creadoEn, actualizadoEn }`.
  - `checks`: objeto `{ "modulo:itemId": true }`.
- **Todos los roles autenticados** pueden consultar los módulos, marcar checklist y registrar acciones. El cambio de estado o eliminación se permite a quien registró la acción o a un administrador/responsable técnico.
- **Exportar CSV** descarga `acciones_<modulo>_<fecha>.csv` con todas las acciones del módulo (incluye observaciones y estado).
- Las acciones son independientes del respaldo JSON general de la app (`export-all-json`) y de la sincronización `rodal_sync`; para conservarlas fuera del dispositivo use el CSV o el respaldo del dispositivo/navegador.
- La guía, sus datos y sus esquemas se precachean en `sw.js` (`guia-ambiental.js?v=3.49` y `guia-ambiental-arte.js?v=3.49`) dentro de la caché `controlforestal-v97`; funcionan sin conexión tras la primera carga.

---

## 6. Pruebas y verificación

- `guia-ambiental-test.mjs` (nueva, Edge/Playwright 412×915): 8 pestañas en Guía; accesos rápidos; marco legal LGPEJA/LGDFS; 26 obras con medidas, separación de presas y delantal; NOM de agua; lectura de manantial y tabla de 8 señales; pastoreo con UGM, regeneración, NOM-152 vigente y NOM-020 cancelada; checklist persistente; alta de acciones por acción sugerida y formulario libre; cambio de estado; CSV; persistencia tras recargar; rol Auxiliar de campo registra y elimina su acción pero no la de admin; sin desborde horizontal ni errores.
- `esquemas-guia-biodiversidad-test.mjs` (nueva v3.49): 11 esquemas en Guía ambiental (5 restauración, 3 agua, 3 pastoreo), 7 esquemas en Biodiversidad (1 registros, 2 guía, 2 territorio, 2 NOM-059), SVG con `aria-label`, botón **Ampliar** y hoja con desplazamiento horizontal, sin desborde ni errores.
- `geoportal-capas-test.mjs` actualizado: capas WMS agregadas **visibles y activas por defecto**, conviven con Predios importados, se pueden ocultar y volver a mostrar; `geoportal-predios-persist-test.mjs` (nueva): predios importados no desaparecen al migrar a la capa sistema remota, refrescar y recargar.
- Regresiones en verde: `nuevas-funciones-test.mjs`, `manejo-forestal-test.mjs`, `sibifor-test.mjs`, `biodiversidad-test.mjs`, `mapas-gps-marqueo-test.mjs`, `gps-go-brujula-test.mjs`, `ajustes-panel-test.mjs`, `net-test.mjs` y demás suite de la versión.
- Sin cambios de esquema SQL en v3.48 ni v3.49.

---

## 7. Fuentes y límites

1. **LGPEJA**, DOF 30-dic-2026, vigente 31-dic-2026 (arts. 3, 129-134, 149-157, 159-167, 193-215); abroga la LGEEPA.
2. **Decreto de reformas a la LGDFS** (diciembre de 2026): deforestación y certificado de libre de deforestación.
3. **CONAFOR (2023).** *Manual de obras y prácticas de protección, restauración y conservación de suelos forestales.* 6a edición, 260 pp.
4. **NOM-152-SEMARNAT-2023; NOM-060-SEMARNAT-1994; NOM-061-SEMARNAT-1994; NOM-059-SEMARNAT (2010/2026); NOM-019-SEMARNAT-2017; NOM-015-SEMARNAT/SAGARPA-2007.**
5. **NOM-001-SEMARNAT-2021; NOM-002-SEMARNAT-1996; NOM-003-SEMARNAT-1997; NOM-127-SSA1-2021; NOM-179-SSA1-2020; NOM-201-SSA1-2015; NOM-014-CONAGUA-2003; NOM-015-CONAGUA-2007; NOM-011-CONAGUA-2015; NOM-003-CONAGUA-1996; NOM-004-CONAGUA-1996.**
6. **Aviso de cancelación de la NOM-020-SEMARNAT-2001** (antes NOM-020-RECNAT-2001) y Programa Nacional de Normalización 2015.

> **Límite:** las NOM y leyes pueden actualizarse. Antes de usarlas en un trámite, sanción, autorización o inversión, confirme la versión vigente en el Diario Oficial de la Federación y consulte a la autoridad competente o a un prestador de servicios técnicos. Las medidas del manual CONAFOR son recomendaciones técnicas; las obras mayores (gaviones, mampostería, canales, presas) requieren memoria de cálculo y supervisión técnica.
