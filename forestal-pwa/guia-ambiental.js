/* Control Forestal MX — Guía de campo ambiental (v3.48)
   Contenido offline de Restauración ambiental, Agua y Pastoreo forestal.
   Fuentes principales:
   - Ley General de Protección Ecológica y Justicia Ambiental (DOF 30-dic-2026; vigente 31-dic-2026).
   - Decreto de reformas a la Ley General de Desarrollo Forestal Sustentable (dic-2026).
   - CONAFOR (2023). Manual de obras y prácticas de protección, restauración y conservación
     de suelos forestales, 6a edición.
   - NOM vigentes citadas en cada módulo (verificar siempre la versión publicada en el DOF).
*/
(function () {
  const norm = (clave, titulo, texto, tag) => ({ clave, titulo, texto, tag: tag || '' });
  const obra = (nombre, pagina, proposito, donde, medidas, campo, grupo) => ({ nombre, pagina, proposito, donde, medidas, campo, grupo });
  const item = (titulo, texto, subtitulo) => ({ titulo, texto, subtitulo: subtitulo || '' });
  const paso = (titulo, texto) => ({ titulo, texto });

  const RESTAURACION_OBRAS_LADERA = [
    obra('Zanja bordo', 'CONAFOR 2023, pp. 89-92',
      'Captar escurrimientos y retener sedimentos en laderas.',
      'Pendientes menores a 25%; suelos con profundidad suficiente para excavar.',
      'Zanja de 40 cm de ancho × 40 cm de profundidad (medida en la parte más baja), bordo aguas abajo separado al menos 20 cm y compactado. Diques divisores de unos 50 cm cada 4-5 m, al nivel del terreno o 10 cm por debajo. Trazo en curvas a nivel; captación aproximada de 0.16 m³ por metro lineal.',
      'Terminar la obra antes de cárcavas o arroyos; en pendientes fuertes acortar la distancia entre diques. Combinar con reforestación de especies nativas al inicio de lluvias y con obras de retención en erosión fuerte.', 'ladera'),
    obra('Zanja trinchera', 'CONAFOR 2023, pp. 93-96',
      'Captar agua de lluvia y sedimentos mediante excavaciones intercaladas.',
      'Pendientes menores a 30%; suelos con más de 40 cm de profundidad.',
      'Zanjas de 40 cm de ancho × 40 cm de profundidad y 2 m de largo, con bordo aguas abajo separado al menos 20 cm. Tabique divisor de 2 m entre zanjas y arreglo a tresbolillo en la línea siguiente. Fondo a nivel.',
      'El bordo se compacta y puede envolver la zanja. Plantar especies nativas en época de lluvias; si intercepta el flujo de una cárcava, captar más del 50% del escurrimiento.', 'ladera'),
    obra('Terrazas de formación sucesiva', 'CONAFOR 2023, pp. 97-99',
      'Formar terrazas lentamente con sedimentos retenidos por un bordo a nivel.',
      'Pendientes entre 5 y 20%; evitar regiones de lluvias muy fuertes.',
      'Excavación de 50 cm de ancho × 40 cm de profundidad, material colocado aguas arriba y compactado. Diques o tabiques de 50 cm aproximadamente cada 5 m. Trazo en curvas a nivel.',
      'Sembrar en el bordo bien compactado para prolongar su vida útil. Antes de una cárcava o arroyo, terminar la terraza y subir el bordo aguas arriba para no desviar flujos.', 'ladera'),
    obra('Terrazas individuales', 'CONAFOR 2023, pp. 100-103',
      'Captar agua para el establecimiento de una planta forestal.',
      'Pendientes muy amplias siempre que el suelo tenga al menos 10 cm de profundidad.',
      'Terraza circular de al menos 1 m de diámetro y 10 cm de profundidad de corte, bordo en media luna aguas abajo, piso a contrapendiente y espejo de agua de 10 cm. En pendientes mayores a 25%: media luna de 1.2 m de largo × 0.6 m de ancho al centro. Arreglo a tresbolillo.',
      'Ajustar la densidad a la plantación prevista. En zonas áridas reducir densidad por competencia de humedad; en lluvias fuertes plantar cerca del bordo, no en el centro. Estabilizar taludes con piedra o material vegetal.', 'ladera'),
    obra('Bordos en curvas a nivel', 'CONAFOR 2023, pp. 104-107',
      'Interceptar escurrimientos y azolves, aumentar infiltración y humedad.',
      'Pendientes menores a 20%; suelos con al menos 60 cm de profundidad; común en zonas áridas y semiáridas.',
      'Con maquinaria: altura efectiva mínima de 65 cm, ancho total 2 m y zanjas laterales de al menos 30 cm. Con aperos o manual: ancho de corte mínimo 1 m, profundidad mínima 20 cm y bordo de al menos 40 cm. Roturar la capa endurecida a 30 cm.',
      'Trabajar el suelo con humedad adecuada, sin afectar la vegetación nativa; si se usa tractor respetar curvas y no destruir cobertura. Sembrar o reforestar sobre el bordo.', 'ladera'),
    obra('Roturación', 'CONAFOR 2023, pp. 107-109',
      'Romper capas compactadas o endurecidas (tepetate, caliche) para facilitar la plantación.',
      'Suelos delgados o con capa endurecida, pendientes menores a 20%, antes de lluvias y con suelo seco.',
      'Franjas sobre curvas a nivel, separadas según la densidad de plantación. Profundidad de penetración uniforme entre 40 cm y 1 m; ancho según el equipo.',
      'Disgregar terrones con azadón; incorporar abono verde, composta o estiércol. Evitar árboles y zonas con vegetación valiosa. No permitir ganado en el área roturada: el pisoteo anula el efecto.', 'ladera'),
    obra('Barreras de piedra acomodada en curvas a nivel', 'CONAFOR 2023, pp. 110-112',
      'Retener suelo y frenar escurrimientos con muros de piedra.',
      'Zonas desprovistas de vegetación, suelos poco profundos y con roca disponible; suele usarse en erosión laminar.',
      'Sección cuadrangular de 30 × 30 cm; zanja de empotramiento de 5-10 cm de profundidad × 30 cm de ancho. Rocas con las caras planas hacia afuera y al menos 80% a la intemperie. Rellenar huecos con suelo y residuos vegetales finos.',
      'Calcular separación según erosión actual y trazar curvas a nivel. Terminar la barrera antes de arroyos o cárcavas y combinarla con presas de piedra en esos cruces.', 'ladera'),
    obra('Acomodo de material vegetal muerto', 'CONAFOR 2023, pp. 113-117',
      'Proteger el suelo, reducir escurrimiento y retener sedimentos con residuos leñosos.',
      'Laderas con material de podas, aclareos, aprovechamiento o incendios; disponibilidad de ramas y troncos.',
      'Cordones de 40 cm de alto × 40 cm de ancho, con material de al menos 4 cm de diámetro o grosor. Estacas de al menos 60 cm (enterradas 20-40 cm) cada 3 m a ambos lados. Secciones de máximo 50 m, separadas 3-4 m sin cordón sobre la misma curva, y cordones en tresbolillo.',
      'Colocar primero el material más grueso y luego el más delgado. No usar herbáceas ni material menor a 4 cm. En cárcavas o arroyos combinar con presas de morillos. Bien acomodado, ayuda a evitar incendios.', 'ladera'),
    obra('Terrazas de muro vivo', 'CONAFOR 2023, pp. 118-121',
      'Formar terrazas gradualmente con barreras de árboles o arbustos vivos.',
      'Laderas cultivables y de suelo degradado; especies locales de rápido enraizamiento adaptadas a la región.',
      'Brecha de aproximadamente 1 m de ancho sobre la curva a nivel y surco para plantar. Estacas de 30-40 cm cada 25 cm, siembra directa a doble hilera con 20 cm entre hileras, o plantación combinada. Aporcar con suelo y residuos aguas arriba.',
      'Deshierbar a los 30, 60 y 120 días durante el primer año. Los residuos de poda se acumulan aguas arriba para formar la terraza. Usar especies que además den forraje, leña, abono o frutos.', 'ladera'),
    obra('Barreras vivas', 'CONAFOR 2023, pp. 122-127',
      'Retener azolves y escurrimientos con hileras densas de plantas.',
      'Pendientes de 5 a 25%; suelos poco profundos, pedregosos o compactados donde no se pueden hacer otras obras.',
      'Surco de 10 cm de profundidad × al menos 15 cm de ancho sobre curvas a nivel. Plantación densa según la especie (lechuguilla, sábila, maguey, nopal, pastos o arbustos locales). Cabecera perpendicular de 1 m al inicio y final de la línea para retener azolves.',
      'Aporcar después de plantar y dar mantenimiento al surco. Proteger del ganado durante el establecimiento. En zonas áridas es una alternativa valiosa; verificar permisos locales para recolectar material.', 'ladera'),
    obra('Cortinas rompevientos', 'CONAFOR 2023, pp. 128-132',
      'Reducir la velocidad del viento, la erosión eólica y proteger cultivos o plantaciones.',
      'Terrenos planos o suaves con vientos fuertes; perpendiculares a la dirección del viento.',
      'Cuatro a diez hileras mixtas de árboles y arbustos, en tresbolillo. Árboles separados entre sí por no más de 3 m y arbustos por no más de 2 m, con altura creciente hacia el centro. La separación entre cortinas se calcula según la altura esperada (ejemplo del manual: 4 veces la altura).',
      'Usar especies adaptadas, resistentes a sequía, de copa densa y raíz profunda; mezclar rápido y lento crecimiento. Arbustos espinosos o no apetecidos por ganado en los extremos. Riego en las primeras fases.', 'ladera'),
    obra('Enriquecimiento de acahuales', 'CONAFOR 2023, pp. 133-134',
      'Recuperar áreas perturbadas introduciendo especies forestales en la vegetación secundaria.',
      'Acahuales preferentemente en etapas sucesionales tempranas; áreas abandonadas o degradadas.',
      'Cajete o corona de 1 m de diámetro y 10-15 cm de profundidad; cepa de 30-40 cm en forma de cilindro. Plantar especies nativas de usos múltiples y rápido crecimiento que absorban y reciclen nutrientes.',
      'Retirar la bolsa y raíces que sobresalgan. Respetar árboles y arbustos valiosos. Preferir especies apreciadas por la comunidad y de demanda local; proteger de ganado.', 'ladera'),
    obra('Sistemas agroforestales con especies de cobertera', 'CONAFOR 2023, pp. 135-139',
      'Proteger el suelo, reducir erosión y recuperar fertilidad combinando cultivos de cobertera y especies forestales.',
      'Acahuales de 3-5 años, terrenos afectados por roza-tumba-quema, áreas incendiadas o agropecuarias abandonadas.',
      'Coberteras (Mucuna, Phaseolus, Vigna, Cucurbita) sembradas a 1 m entre líneas y 1 m entre cepas, dos semillas por cepa, entre mayo y julio. Especie forestal en marco real de 4 × 4 m (625 plantas/ha), cepa de 30 × 30 cm; en pedregosidad alta reducir a 300 plantas/ha.',
      'Cortar la cobertera de forma manual y dejar los residuos en el suelo. Liberar la competencia alrededor de la planta forestal. No establecer sobre bosque nativo en buen estado ni sustituir vegetación natural.', 'ladera'),
    obra('Sistema Negarim', 'CONAFOR 2023, pp. 141-145',
      'Microcaptación de lluvia en rombo o diamante para árboles o arbustos.',
      'Pendientes no mayores al 5%, precipitación de hasta 300 mm/año y suelos preferentemente de más de 1 m de profundidad.',
      'Bordos de al menos 25 cm de altura en cada lado del rombo, más altos en la parte baja según la pendiente. Hoyo o zanja de infiltración de al menos 30 × 30 cm, nunca mayor a 40 cm de profundidad, a una distancia mínima de 15 cm del bordo.',
      'Recubrir el bordo con piedra o vegetación; agregar composta o materia orgánica. Plantar cerca del hoyo de infiltración. El mantenimiento debe ser manual después de plantar para no dañar la reforestación.', 'ladera'),
    obra('Bordos en “V”', 'CONAFOR 2023, pp. 146-147',
      'Captación de escurrimientos en microcuencas abiertas o semicirculares.',
      'Terrenos de pendiente baja; variante del sistema Negarim cuando se requiere menor capacidad de almacenamiento.',
      'Bordo de al menos 30 cm de altura, compactado y recubierto preferentemente con piedra o vegetación. Trazar la curva a nivel y marcar el ápice con dos cuerdas de igual longitud.',
      'Si existe riesgo de daño, construir primero una zanja interceptora aguas arriba. Plantar fuera del hoyo de infiltración o en un escalón dentro de él.', 'ladera')
  ];

  const RESTAURACION_OBRAS_CARCAVA = [
    obra('Cabeceo de cárcavas con piedra (zampeado seco)', 'CONAFOR 2023, pp. 152-155',
      'Detener el crecimiento longitudinal de la cárcava y proteger el talud de entrada.',
      'Cárcavas de hasta 2 m de profundidad; en cárcavas mayores usar zanjas interceptoras o vegetación.',
      'Medir la profundidad y despalmar la cabecera hasta un talud de 45° (1:1) o más tendido (1.5:1, 2:1, 3:1). Colocar piedras de aguas abajo hacia aguas arriba, empotrando la primera barrera al menos 20 cm y prolongando el zampeado al menos un tercio del talud sobre el fondo.',
      'Ubicar la primera presa de control de azolves a 1-2 m aguas abajo del zampeado. Excluir ganado del área de influencia (cercado o barreras espinosas) para permitir la vegetación.', 'carcava'),
    obra('Zanjas interceptoras de escorrentía', 'CONAFOR 2023, pp. 156-166',
      'Desviar el escurrimiento antes de que entre a la cárcava y siga creciendo.',
      'Cárcavas mayores a 2 m de profundidad, erosión laminar fuerte o presencia de pavimentos de erosión.',
      'Canal rectangular sobre curvas a nivel, con base y altura calculadas según el escurrimiento máximo. Ejemplo del manual: altura de 0.40 m, base de 0.48 m o mayor según cálculo, bordo aguas abajo a más de 20 cm y compactado. Debe conducir el agua a un desagüe seguro.',
      'Establecer pastos en el camellón y vigilar que no se rompa el bordo. El diseño hidráulico debe revisarlo un técnico; no descargar el agua directamente sobre taludes o cultivos.', 'carcava'),
    obra('Estabilización de taludes', 'CONAFOR 2023, pp. 168-171',
      'Controlar el crecimiento lateral de la cárcava y evitar deslizamientos.',
      'Taludes de cárcavas con erosión lateral activa; profundidad variable.',
      'Despalmar hasta el ángulo de reposo: 1:1, 1.5:1, 2:1 o 3:1 según textura del suelo. Recubrir con zampeado de piedra desde el fondo hacia arriba, con fajinas de paja separadas unos 5 m y estacas a máximo 1 m, o con al menos tres hileras de barreras vivas separadas máximo 1 m entre hileras y plantas contiguas.',
      'Cimentar bien la piedra para evitar socavación. Las fajinas se fijan con estacas transversales. Mantener el ganado fuera mediante barreras vivas o cercado; las raíces estabilizan el suelo.', 'carcava'),
    obra('Presa de malla de alambre electrosoldada', 'CONAFOR 2023, pp. 181-184',
      'Retener sedimentos en cárcavas pequeñas y medianas; también sirve para cabeceo.',
      'Cárcavas menores a 3 m de altura; útil en cabeceo de cárcavas mayores a 2 m.',
      'Cajones de malla electrosoldada llenos de piedra, con tensores para conservar la forma, empotrados y con vertedor. Delantal aguas abajo para amortiguar la caída; altura máxima recomendada de 1.5 m.',
      'Colocar los tensores antes de llenar; cerrar bien los cajones. Combinar con cabeceo y vegetación. Revisar después de cada lluvia fuerte.', 'carcava'),
    obra('Presa de morillos', 'CONAFOR 2023, pp. 187-190',
      'Retener azolves con troncos y ramas gruesas en cárcavas pequeñas.',
      'Cárcavas pequeñas y angostas; altura de hasta 3 m según el manual, aunque para retención temporal suele ser menor.',
      'Dos hileras de postes ancladas en el fondo y laterales, con morillos transversales amarrados con alambre recocido. Vertedor en el tercio central con morillos más cortos. Delantal de 1.5 veces la altura efectiva.',
      'Usar madera de residuos de incendios, podas o árboles muertos, nunca cortar árboles vivos para la presa. Empotrar y compactar el suelo alrededor.', 'carcava'),
    obra('Presa de ramas', 'CONAFOR 2023, pp. 190-191',
      'Retener sedimentos y filtrar agua con estructuras ligeras.',
      'Cárcavas de menos de 3 m de ancho; altura a la corona no mayor a 1 m.',
      'Postes anclados en el fondo y laterales, con ramas tejidas hasta la altura deseada. Por ser permeable no requiere vertedor, aunque se recomienda dejar la parte central más baja.',
      'Aplicar siempre el criterio de espaciamiento cabeza-pie. Es poco durable; revisar y reforzar. Ideal donde hay abundante material vegetal local.', 'carcava'),
    obra('Presa de piedra acomodada', 'CONAFOR 2023, pp. 192-198',
      'Retener azolves y filtrar sedimentos en cárcavas moderadas.',
      'Pendientes de la cárcava de hasta 35%; flujos de bajo volumen. Altura habitual entre 0.8 y 2.5 m.',
      'Colocar las piedras más grandes en el fondo y reducir al mínimo los huecos; piedra firme que no se desmorone. Corona en forma de “U” o vertedor central. Empotrar en fondo y laterales; sembrar árboles o pastos en los taludes.',
      'No extraer piedra de sitios que puedan erosionarse. Extremar precauciones en suelos arenosos o con grietas. Revisar el delantal y la vegetación establecida.', 'carcava'),
    obra('Presa de llantas', 'CONAFOR 2023, pp. 199-202',
      'Retener sedimentos y estabilizar el fondo de cárcavas intermitentes.',
      'Cárcavas o cauces intermitentes, no corrientes permanentes por la lenta degradación del caucho. Altura efectiva no mayor a 1.5 m.',
      'Colocar llantas sin intercalar, en hileras, formando el vertedor al disminuir una hilera en el centro. Delantal con piedras o llantas si la presa tiene una o dos hileras.',
      'Combinar con cabeceo, estabilización de taludes, reforestación y presas de piedra. No usar en cauces permanentes ni dejar llantas sueltas que puedan ser arrastradas.', 'carcava'),
    obra('Presa de mampostería', 'CONAFOR 2023, pp. 203-214',
      'Obra permanente para retener azolves y eventualmente captar agua.',
      'Cárcavas de cualquier tamaño; requiere diseño de ingeniería. Se recomienda construirla al final de la cadena de control de escurrimientos y azolves.',
      'Base, paredes y vertedor con niveles y taludes marcados; empotramiento en fondo y laterales; colchón hidráulico o delantal de acuerdo con el diseño. Altura puede superar 2 m con cálculo estructural.',
      'No improvisar: exige memoria de cálculo, materiales de calidad y mano de obra especializada. Revisar filtraciones, grietas y socavación después de lluvias.', 'carcava'),
    obra('Presa de gaviones', 'CONAFOR 2023, pp. 215-225',
      'Estructura permanente, permeable y flexible para control de azolves.',
      'Cárcavas de cualquier tamaño; requiere diseño de ingeniería y criterio de espaciamiento doble cabeza-pie.',
      'Cajones de malla de triple torsión llenos de piedra firme, cosidos y con tensores. Empotramiento hasta piso firme o de 0.5 a 1 m de profundidad, y al menos 50 cm en laterales. Vertedor de un tercio del ancho de la presa y delantal aguas abajo. Base rectangular calculada.',
      'Armar y llenar los gaviones en sitio, buscar la menor cantidad de huecos y usar piedra de mayor peso. Requiere supervisión técnica; revisar deformaciones y azolve.', 'carcava'),
    obra('Presa de geocostales', 'CONAFOR 2023, pp. 226-228',
      'Controlar erosión hídrica y sedimentos con sacos de geotextil rellenos de suelo.',
      'Cárcavas que se buscan estabilizar con estructuras permeables y flexibles; puede integrarse vegetación.',
      'Geocostales de geotextil resistente a rayos UV, rellenos con suelo del sitio, colocados perpendiculares al flujo, formando barreras o trincheras. Las dimensiones y separación se definen por el diseño de la cárcava y el cálculo de la presa.',
      'Usar geotextil certificado o de proveedor confiable; rellenar y acomodar de forma trabada. Sembrar pastos o especies nativas para integrar la estructura al paisaje y reforzar su estabilidad.', 'carcava')
  ];

  const AGUA_NOMS = [
    norm('NOM-001-SEMARNAT-2021', 'Descargas de aguas residuales a cuerpos receptores propiedad de la nación', 'Límites permisibles de contaminantes. Publicada en el DOF el 11-mar-2022 y vigente desde el 11-mar-2023. Prohíbe diluir efluentes para cumplir límites. Aplica a descargas de centros de población, industrias, comercios y servicios.', 'Vigente'),
    norm('NOM-002-SEMARNAT-1996', 'Descargas a sistemas de alcantarillado urbano o municipal', 'Límites máximos de contaminantes para descargas que se conectan a la red municipal; regula también grasas, aceites, metales y sólidos.', 'Vigente'),
    norm('NOM-003-SEMARNAT-1997', 'Reúso de aguas residuales tratadas', 'Límites para reúso en servicios públicos con contacto directo o indirecto; exige tratamiento y condiciones sanitarias.', 'Vigente'),
    norm('NOM-127-SSA1-2021', 'Agua para uso y consumo humano', 'Límites permisibles de calidad del agua potable: microorganismos, arsénico, flúor, plomo, nitratos y otros. Aplica a sistemas públicos y privados y a fuentes destinadas al consumo humano (pozos, manantiales, ríos y lagos). Referencia obligada si el manantial abastece a personas.', 'Vigente'),
    norm('NOM-179-SSA1-2020', 'Control de calidad del agua distribuida', 'Establece el control sanitario del agua distribuida por sistemas públicos y privados de abastecimiento para consumo humano. Complementa la NOM-127.', 'Vigente'),
    norm('NOM-201-SSA1-2015', 'Agua y hielo para consumo humano envasados', 'Especificaciones sanitarias del agua y hielo envasados o a granel para consumo humano.', 'Vigente'),
    norm('NOM-014-CONAGUA-2003', 'Recarga artificial de acuíferos con agua residual tratada', 'Requisitos y límites para proyectos de recarga artificial cuando el agua inyectada proviene de agua residual tratada. No es aplicable por sí sola a toda infiltración de agua de lluvia.', 'Vigente'),
    norm('NOM-015-CONAGUA-2007', 'Infiltración artificial de agua a los acuíferos', 'Características y especificaciones de obras y agua para infiltración de aguas pluviales o escurrimientos superficiales; revisar cuando se proyecten obras o pozos de infiltración (el manual cita umbral de 60 L/s para ciertas obras).', 'Vigente'),
    norm('NOM-011-CONAGUA-2015', 'Disponibilidad media anual de aguas nacionales', 'Especificaciones y método oficial para determinar la disponibilidad media anual de aguas nacionales.', 'Vigente'),
    norm('NOM-003-CONAGUA-1996', 'Construcción de pozos de extracción', 'Requisitos para prevenir la contaminación de acuíferos durante la construcción de pozos. Verificar si ya fue sustituida por la NOM de pozos en revisión.', 'Vigente / verificar actualización'),
    norm('NOM-004-CONAGUA-1996', 'Mantenimiento, rehabilitación y cierre de pozos', 'Requisitos para proteger acuíferos durante mantenimiento, rehabilitación y cierre de pozos.', 'Vigente / verificar actualización')
  ];

  const AGUA_SENALES = [
    { senal: 'Turbidez alta después de lluvia', causa: 'Erosión en la cuenca aguas arriba, suelo desnudo, caminos o cárcavas.', accion: 'Recorrer la cuenca, identificar fuente de sedimentos y restaurar suelo/vegetación. Proteger la captación con filtro o sedimentador y evitar consumo sin tratamiento.' },
    { senal: 'Color verdoso, algas o olor a estanque', causa: 'Aporte de nutrientes por fertilizantes, estiércol, aguas residuales o poco movimiento.', accion: 'Excluir ganado, alejar letrinas y cultivos, controlar escurrimientos y analizar nutrientes. No usar como agua potable sin tratamiento; puede haber cianobacterias.' },
    { senal: 'Olor a drenaje, huevos, espuma o grasa', causa: 'Descarga de aguas residuales o residuos domésticos/pecuarios.', accion: 'Suspender uso para consumo, identificar la descarga, reportar a la autoridad y corregir con tratamiento. Evitar que llegue al manantial.' },
    { senal: 'Película iridiscente o olor a combustible', causa: 'Derrame de aceite, diésel o herbicidas en el área de captación.', accion: 'No consumir, no remover con agua (evitar dispersión), contener y retirar suelo contaminado, reportar y reparar la fuente.' },
    { senal: 'Caudal bajo en época seca', causa: 'Variabilidad natural, extracción excesiva, pérdida de cobertura o bombeo aguas arriba.', accion: 'Medir y registrar caudal varios meses, revisar extracciones y fugas, proteger y revegetar la zona de recarga, aplicar uso eficiente.' },
    { senal: 'Suelo desnudo, compactado o con surcos de erosión', causa: 'Pisoteo de ganado, tránsito vehicular, cultivo en pendiente o pérdida de vegetación.', accion: 'Cercar, inducir o plantar vegetación nativa, hacer obras de conservación de suelo y ordenar el pastoreo.' },
    { senal: 'Basura, letrinas, corrales, cadáveres o agroquímicos cerca', causa: 'Riesgo sanitario y químico directo.', accion: 'Reubicar, clausurar y limpiar; delimitar zona de protección y establecer reglas comunitarias.' },
    { senal: 'Buen olor, agua clara, sombra y vegetación nativa densa', causa: 'Cuenca en buen estado y protección de la zona de recarga.', accion: 'Mantener y fortalecer: prohibir tala, pastoreo y residuos en la zona; monitorear para detectar cambios a tiempo.' }
  ];

  window.GUIA_AMBIENTAL = {
    restauracion: {
      id: 'restauracion',
      icono: 'Suelo, vegetación y agua',
      titulo: 'Restauración ambiental',
      subtitulo: 'Diagnóstico, decisiones y obras para recuperar suelo, vegetación y servicios ecosistémicos',
      lead: 'Módulo de campo basado en la Ley General de Protección Ecológica y Justicia Ambiental (LGPEJA, DOF 30-dic-2026; vigente 31-dic-2026), las reformas a la LGDFS (dic-2026) y el Manual de obras y prácticas de protección, restauración y conservación de suelos forestales (CONAFOR, 2023).',
      aviso: 'Restaurar no es solo sembrar árboles: es atender las causas de degradación, recuperar procesos ecológicos y dar mantenimiento. Las obras se eligen según el agente de erosión, pendiente, profundidad de suelo y materiales disponibles. Esta guía apoya el trabajo de campo y no sustituye el programa de manejo autorizado ni la asesoría técnica.',
      normativa: [
        norm('LGPEJA, arts. 129-134', 'Objeto, zonas y Programa Nacional de Restauración Ambiental', 'Art. 129: restaurar busca recuperar biodiversidad, integridad ecológica y procesos biogeoquímicos, detener y revertir la degradación del suelo y los ecosistemas, y mejorar los servicios ambientales; las acciones deben ser preferentemente soluciones basadas en la naturaleza. Art. 130: zonas de restauración ecológica ante deforestación, degradación o desertificación, con participación social y consulta. Art. 134: el Programa Nacional debe contener objetivos e indicadores, sitios prioritarios, zonas decretadas y mecanismos de coordinación y participación.', 'Aplica'),
        norm('LGPEJA, arts. 159-167', 'Suelo, prácticas agropecuarias y acciones equivalentes', 'Art. 159: usar el suelo conforme a su aptitud, evitar erosión y degradación; en zonas degradadas hacer regeneración, recuperación y rehabilitación; obras o actividades que degraden deben incluir acciones equivalentes de restauración. Art. 165: quienes realizan actividades agrícolas y pecuarias deben aplicar prácticas de preservación, aprovechamiento sustentable y restauración. Art. 167: apoyos forestales y de plantaciones consideran obras de protección de suelos y no deben propiciar cambio de uso forestal a agropecuario.', 'Aplica'),
        norm('LGDFS reformada (dic-2026)', 'Deforestación y certificado de libre de deforestación', 'Art. 7, fr. XVII Bis: define deforestación como pérdida de vegetación forestal por causas inducidas o naturales. Arts. 10, fr. XXXIX Bis; 14, fr. XIII Bis y 68, fr. VI Bis: facultad para expedir el certificado de libre de deforestación (acredita que la poligonal está fuera de terreno forestal o cuenta con autorización de cambio de uso). Revisar antes de invertir o intervenir un predio forestal.', 'Aplica'),
        norm('NOM-152-SEMARNAT-2023', 'Programas de manejo forestal sustentable', 'Sustituye a la NOM-152-SEMARNAT-2006. El programa de manejo debe describir el predio, superficies, vegetación, riesgos, acciones de conservación y rehabilitación, y cuidar franjas riparias y cuerpos de agua. Toda intervención en terreno forestal debe alinearse al programa autorizado y a la normativa vigente.', 'Vigente'),
        norm('NOM-060-SEMARNAT-1994 y NOM-061-SEMARNAT-1994', 'Mitigación de efectos del aprovechamiento forestal', 'NOM-060: proteger suelos y cuerpos de agua durante el aprovechamiento (caminos, arrastre, residuos, vegetación ribereña). NOM-061: mitigar efectos sobre flora y fauna silvestres. Aplican cuando la restauración se combina con aprovechamiento o cuando se interviene vegetación.', 'Vigentes'),
        norm('NOM-059-SEMARNAT (2010/2026) y NOM-015-SEMARNAT/SAGARPA-2007', 'Especies en riesgo y uso del fuego', 'NOM-059: identificar especies en riesgo antes de desmontar, podar o mover vegetación/fauna. La NOM-059-SEMARNAT-2026 se publicó el 21-dic-2026 y entra en vigor a los 180 días naturales; hasta entonces rige la NOM-059-SEMARNAT-2010 y su modificación. NOM-015: regular el uso del fuego en terrenos forestales y agropecuarios; no quemar residuos en restauración sin plan y autorización. Verificar la versión vigente en el DOF.', 'Vigentes / transición')
      ],
      secciones: [
        {
          id: 'ruta',
          titulo: 'Ruta de decisión: ¿qué nivel de restauración necesito?',
          subtitulo: 'Primero proteger lo que aún funciona; luego rehabilitar; solo después rehabilitar con obra',
          parrafos: ['La LGPEJA pide enfoques de restauración definidos por el grado de degradación, los objetivos de recuperación y las condiciones ecológicas, sociales y culturales del territorio. En campo, decida con evidencia: no aplique una obra costosa donde la regeneración natural puede funcionar, y no espere la solución pasiva donde la cárcava avanza.'],
          items: [
            item('1. Regeneración natural asistida (degradación ligera a moderada)', 'Si hay rebrotes, plántulas nativas, banco de semillas y suelo con profundidad aceptable: retire la causa de degradación (ganado, fuego, tala, pisoteo), proteja con cercado o exclusión temporal, libere la regeneración de competencia herbácea alrededor, conserve árboles semilleros y evite remover todo el suelo. Monitoree la sobrevivencia y vuelva a evaluar en el siguiente ciclo de lluvias.'),
            item('2. Rehabilitación ecológica (degradación moderada a fuerte)', 'Si la regeneración es escasa o hay erosión laminar, compactación o pérdida de cobertura: combine protección, obras de captación/retención (zanjas, terrazas, bordos o barreras según pendiente y suelo), barreras vivas o agroforestería, y reforestación o enriquecimiento con especies nativas producidas en vivero local. Incorpore materia orgánica y composta; evite fertilizantes químicos de más.'),
            item('3. Restauración de cárcavas y zonas críticas (degradación fuerte a extrema)', 'Si hay cárcavas activas, deslizamientos o sedimentos que llegan a cuerpos de agua: primero controle el escurrimiento aguas arriba (zanjas interceptoras, cabeceo), luego estabilice taludes y finalmente construya presas de menor a mayor permanencia (ramas, morillos, piedra, malla, gaviones o mampostería) con diseño técnico. Mantenga el ganado fuera de la cárcava y su área de influencia.'),
            item('4. Remediación de sitios contaminados (caso especial)', 'Si hay basura, hidrocarburos, plaguicidas u otros contaminantes, la restauración ecológica no basta: identifique el contaminante, evite la exposición y la dispersión, delimite el sitio, informe a la autoridad y aplique las medidas de remediación que la normativa ambiental y el estudio de daño ambiental exijan. No mezclar residuos con suelo para “componer”.')
          ]
        },
        {
          id: 'diagnostico',
          titulo: 'Lectura de campo: diagnóstico rápido de la degradación',
          subtitulo: 'Recorra el perímetro, cruce la pendiente y registre evidencias con foto y coordenada',
          parrafos: ['Antes de elegir obras, recorra el predio por el perímetro y en transectos desde la parte alta a la baja. Registre en la app la fecha, el predio y rodal o paraje, la coordenada GPS, el rumbo de la pendiente y las fotos de inicio. Observe testigos de erosión y procesos activos.'],
          items: [
            item('Señales de erosión que debe buscar', 'Pedestales y pináculos de suelo, raíces desnudas, plantas o rocas sosteniendo suelo, pavimentos de erosión o tepetate aflorando, costras superficiales, surcos o canalillos, cabeceras de cárcava activas, taludes que se desmoronan, terrones y sedimentos en la base de la ladera, agua completamente café después de lluvias.'),
            item('Cobertura y vegetación', 'Estimación visual del porcentaje de cobertura arbórea, arbustiva y herbácea; presencia de regeneración nativa por clase de altura (0-50 cm, 50-150 cm, >150 cm); daño por ramoneo, pisoteo, fuego o plaga; especies exóticas invasoras; árboles semilleros y material vegetal muerto disponible (>4-10 cm de diámetro).'),
            item('Suelo, pendiente y agua', 'Profundidad de suelo con barrena o calicata pequeña; textura al tacto (prueba de cinta); compactación; pedregosidad; color y olor; presencia de raíces y lombrices; pendiente con clinómetro o nivel de hilo; dirección del escurrimiento; manantiales, arroyos, cárcavas y caminos que concentran agua.'),
            item('Priorización en la cuenca', 'Atienda primero las zonas que producen sedimentos y las que protegen agua o población; conecte fragmentos de bosque; proteja la mejor cobertura que queda (no la corte “para reforestar”); empiece aguas arriba de las cárcavas y en las laderas que drenan a los manantiales.'),
            item('Seguridad y ética de campo', 'Trabaje con casco y botas en cárcavas y taludes, nunca solo en zanjas profundas; revise el clima; no manipule fauna, restos o residuos peligrosos sin protección; solicite autorización comunitaria y del propietario para recolectar semilla o material vegetal; no introduzca especies exóticas ni mezcle procedencias de vivero sin recomendación técnica.')
          ]
        },
        {
          id: 'obras-ladera',
          titulo: 'Obras y prácticas para controlar la erosión laminar en laderas',
          subtitulo: 'Manual CONAFOR 2023, capítulo 7. Abra cada ficha para revisar medidas y mantenimiento.',
          plegable: true,
          items: RESTAURACION_OBRAS_LADERA
        },
        {
          id: 'obras-carcava',
          titulo: 'Obras para controlar la erosión en cárcavas',
          subtitulo: 'Manual CONAFOR 2023, capítulo 8. El orden importa: escorrentía, talud y fondo.',
          parrafos: ['Estrategia general: delimitar el área de la cárcava, recorrerla y ubicar el origen del escurrimiento; controlar primero la longitud (cabeceo o zanjas interceptoras), luego la amplitud (estabilización de taludes) y por último la profundidad (presas). Empiece aguas arriba y avance hacia aguas abajo. El espaciamiento cabeza-pie entre presas se calcula con E = H / P, donde H es la altura efectiva del vertedor (m) y P la pendiente de la cárcava expresada como fracción (por ejemplo, 10% = 0.10; con H = 1 m y P = 0.10, E = 10 m).'],
          plegable: true,
          items: RESTAURACION_OBRAS_CARCAVA
        },
        {
          id: 'calculos',
          titulo: 'Cálculos y trazo que conviene dominar en campo',
          subtitulo: 'Ayudas prácticas del manual CONAFOR; en obras mayores use memoria de cálculo',
          items: [
            item('Pendiente con nivel de hilo', 'Coloque un extremo del hilo de 5 m al ras del suelo y el otro aguas abajo; suba el extremo hasta nivelar la burbuja. Mida la altura (A) entre el suelo y el extremo del hilo. Pendiente (%) = (A / longitud del hilo) × 100.'),
            item('Ajuste de distancia horizontal en el terreno', 'Las separaciones entre curvas a nivel se calculan en horizontal. Para pendientes mayores a 10%, multiplique la distancia horizontal por el factor de corrección: 10% = 1.005; 20% = 1.020; 30% = 1.044; 45% = 1.097; 60% = 1.166; 100% = 1.414. Mida esa distancia corregida sobre el terreno inclinado.'),
            item('Trazo de curvas a nivel con aparato “A”', 'El aparato “A” de 2 m entre extremos sirve para marcar puntos a nivel y unir curvas. Marque cada punto con estaca o cal; verifique con nivel de hilo o nivel de manguera. Trace primero la línea madre y luego las curvas aguas arriba y aguas abajo.'),
            item('Separación de presas y altura', 'Criterio cabeza-pie: la altura del vertedor de una presa coincide con el pie de la presa de aguas arriba. En casos especiales puede usar doble espaciamiento y construir presas intermedias al azolvarse. Empotrar la presa al menos 1/4 de su altura a la corona en el fondo, y en las paredes de la cárcava.'),
            item('Regla de decisión por material', 'Ramas: cárcavas angostas, corona ≤1 m y poca durabilidad. Morillos: cárcavas pequeñas, hasta 3 m según manual, apto en zona forestal. Malla: 1.5 m máximo, portátil. Piedra acomodada: 0.8-2.5 m, pendiente ≤35%, requiere piedra. Llantas: cauce intermitente, ≤1.5 m. Gaviones y mampostería: obras permanentes, pueden superar 2 m y requieren ingeniería.')
          ]
        }
      ],
      checklist: [
        { id: 'r1', titulo: 'Recorrí el perímetro y delimité las zonas degradadas', texto: 'Con pendiente, profundidad de suelo y evidencia de erosión.' },
        { id: 'r2', titulo: 'Identifiqué la causa principal de degradación', texto: 'Ganado, tala, fuego, caminos, cultivo en pendiente, cárcava o contaminación.' },
        { id: 'r3', titulo: 'Registré al menos una foto y coordenada del sitio', texto: 'Use la app o GPS del teléfono; anote rumbo y referencia.' },
        { id: 'r4', titulo: 'Elegí primero protección y regeneración natural donde es viable', texto: 'Si hay regeneración, evite obras innecesarias y retire la causa.' },
        { id: 'r5', titulo: 'Verifiqué pendiente, profundidad de suelo y material disponible', texto: 'La obra debe corresponder al Cuadro 10 del manual y a la ficha.' },
        { id: 'r6', titulo: 'Tengo semilla, planta o estacas de especies nativas locales', texto: 'Verifique procedencia, sanidad y permisos de recolección.' },
        { id: 'r7', titulo: 'Programé mantenimiento y exclusión de ganado', texto: 'Sin protección, las obras y la reforestación se pierden tras la primera lluvia o entrada de animales.' },
        { id: 'r8', titulo: 'Revisé si aplica programa de manejo, aviso o autorización', texto: 'Terrenos forestales, cambio de uso, uso del fuego o colecta pueden requerir trámite.' }
      ],
      acciones: [
        { id: 'r-diag', titulo: 'Diagnóstico participativo y priorización de sitios degradados', unidad: 'sitios / ha' },
        { id: 'r-cerco', titulo: 'Clausura temporal con cercado o exclusión de ganado', unidad: 'm / ha' },
        { id: 'r-reg', titulo: 'Protección y liberación de regeneración natural', unidad: 'ha / plantas' },
        { id: 'r-reforest', titulo: 'Reforestación o enriquecimiento con especies nativas', unidad: 'ha / plantas' },
        { id: 'r-ladera', titulo: 'Obra de control de erosión laminar en ladera', unidad: 'm / obras' },
        { id: 'r-carcava', titulo: 'Obra de control de cárcava (cabeceo, zanja, presa)', unidad: 'm³ / piezas' },
        { id: 'r-vivo', titulo: 'Barreras vivas, terrazas de muro vivo o cortinas rompevientos', unidad: 'm / plantas' },
        { id: 'r-agro', titulo: 'Prácticas agroforestales o de conservación de suelo', unidad: 'ha' },
        { id: 'r-mant', titulo: 'Mantenimiento y seguimiento de obras o plantación', unidad: 'jornadas / ha' },
        { id: 'r-gestion', titulo: 'Gestión, capacitación o trámite ante autoridad', unidad: 'trámite / taller' }
      ],
      fuentes: [
        'LGPEJA, DOF 30-dic-2026, vigente 31-dic-2026 (arts. 3, 129-134, 159-167, 193-215). Abroga la LGEEPA de 1988.',
        'Decreto por el que se reforman y adicionan disposiciones de la LGDFS (diciembre de 2026): deforestación y certificado de libre de deforestación.',
        'CONAFOR (2023). Manual de obras y prácticas de protección, restauración y conservación de suelos forestales. 6a edición, 260 pp.',
        'NOM-152-SEMARNAT-2023; NOM-060-SEMARNAT-1994; NOM-061-SEMARNAT-1994; NOM-059-SEMARNAT (2010 vigente / 2026 en transición); NOM-015-SEMARNAT/SAGARPA-2007. Consulte la versión vigente en el DOF.',
        'Verifique siempre el programa de manejo autorizado y la asesoría de un prestador de servicios técnicos forestales.'
      ]
    },
    agua: {
      id: 'agua',
      icono: 'Manantiales y cuencas',
      titulo: 'Agua',
      subtitulo: 'Normatividad vigente, lectura de campo en manantiales y cuidado de la zona de recarga',
      lead: 'Módulo de apoyo para recorrer manantiales, nacimientos, arroyos y zonas de recarga; identificar riesgos, ordenar acciones y cumplir la normativa ambiental y sanitaria aplicable.',
      aviso: 'Las NOM son de cumplimiento obligatorio cuando aplican al uso, descarga o fuente de que se trate. La calidad del agua para consumo humano debe confirmarse con análisis de laboratorio: una lectura visual no sustituye la NOM-127-SSA1-2021. Para trámites de concesión, descarga, pozo o protección de zona, confirme con CONAGUA, la autoridad estatal o municipal correspondiente.',
      normativa: [
        norm('LGPEJA, arts. 149-152 y 157', 'Aprovechamiento sustentable del agua y ecosistemas acuáticos', 'Art. 149: proteger ecosistemas acuáticos y el ciclo hidrológico, conservar suelos y áreas boscosas, mantener caudales básicos y la capacidad de recarga de acuíferos; el uso responsable corresponde a usuarios y a quien afecte el recurso. Art. 151: la Secretaría y Salud expedirán NOM para zonas de protección de ríos, manantiales, depósitos y fuentes de abastecimiento. Art. 157: promueve preservación y restauración de ecosistemas acuáticos.', 'Aplica'),
        norm('LGPEJA, arts. 193-200', 'Prevención y control de la contaminación del agua', 'El aprovechamiento productivo debe mantener el equilibrio de los ecosistemas y tratar sus descargas; si no cumple límites de NOM, requiere tratamiento previo. Se prohíbe diluir efluentes para cumplir límites. El reúso y las descargas se sujetan a NOM y permisos. Está prohibido descargar o infiltrar aguas residuales contaminantes sin tratamiento y autorización.', 'Aplica'),
        norm('Ley de Aguas Nacionales', 'Agua nacional, concesión y zonas de protección', 'Las aguas son bienes de dominio público; el uso, aprovechamiento y descarga en aguas nacionales requiere concesión, asignación o permiso según el caso. Existen zonas de protección, veda y reserva. Consulte a CONAGUA antes de perforar, desviar, captar para abasto o descargar. Evite asumir que por ser nacimiento en terreno privado el agua es libre.', 'Marco general'),
        norm('NOM-152-SEMARNAT-2023', 'Franjas riparias en el programa de manejo', 'En el programa de manejo forestal, las franjas protectoras de vegetación ribereña contadas desde las orillas mínimas (final de secas) de cauces y cuerpos de agua deben tener al menos 20 m. Respete márgenes, cauces, zonas inundables y evite cruzar, rellenar o contaminar corrientes.', 'Vigente'),
        norm('NOM-060-SEMARNAT-1994', 'Suelos y cuerpos de agua en aprovechamiento forestal', 'Obliga a conservar la vegetación ribereña, evitar cruces de cuerpos de agua, manejar caminos, residuos y combustibles, y mitigar sedimentos durante el aprovechamiento forestal.', 'Vigente')
      ],
      secciones: [
        {
          id: 'noms',
          titulo: 'NOM vigentes que debe identificar en campo',
          subtitulo: 'No confunda la norma de descarga con la de agua potable: cada una tiene un destino distinto',
          plegable: true,
          items: AGUA_NOMS.map((n) => ({ titulo: n.clave + ' · ' + n.titulo, subtitulo: n.tag, texto: n.texto, nota: 'Consultar texto oficial vigente en el DOF antes de usarla en un trámite.' }))
        },
        {
          id: 'lectura-manantial',
          titulo: 'Lectura de campo de un manantial o nacimiento',
          subtitulo: 'Recorra desde el punto de descarga hacia arriba: el problema casi siempre está en la cuenca',
          parrafos: ['Haga el recorrido con permiso del propietario o comunidad. Si es una fuente de abasto comunitario, invite a la persona responsable del agua o del comité. No modifique la captación ni tome muestras sin acordarlo; use guantes y recipientes limpios.'],
          items: [
            item('1. Antes de llegar: cuenca y zona de recarga', 'Ubique en el mapa la cuenca que drena al manantial y hacia dónde sale el flujo. Observe uso del suelo aguas arriba y alrededor: bosque, cultivos, pastoreo, caminos, viviendas, letrinas, corrales, basureros, talleres, minas o tala. Anote pendiente, cobertura vegetal y cualquier escorrentía que pueda entrar a la captación.'),
            item('2. El nacimiento y la captación', 'Describa tipo de salida (afloramiento, galería, caja de captación, pozo somero o colector), material y estado (grietas, tapa rota, fugas, filtraciones superficiales, lodo, musgo, animales muertos, basura). Verifique que la captación esté cerrada, limpia, con tapa sanitaria y desagüe de limpieza y rebose que no retorne al nacimiento.'),
            item('3. Caudal y comportamiento', 'Mida o estime el caudal con un balde o botella y cronómetro: volumen / tiempo. Haga dos o tres medidas (mañana, tarde o antes/después de lluvia). Observe si el caudal cambia, si hay turbidez después de lluvia, si el agua corre en canal abierto, se infiltra o se represa aguas abajo. Anote fecha, hora y nivel de referencia.'),
            item('4. Aspecto y olor del agua', 'Color (transparente, blanquecino, café, verdoso, oscuro), olor (sin olor, a tierra, a cloro, a pescado, a drenaje, a combustible), turbidez, partículas en suspensión, espuma, película superficial, algas filamentosas, insectos acuáticos, peces o plantas acuáticas. Una foto con comparación de fondo blanco + regla puede ayudar, pero no sustituye análisis de laboratorio.'),
            item('5. Zona de protección y ganado', 'Verifique la distancia y estado de la vegetación alrededor del manantial, presencia de cercos, brechas, heces, pisadas, bebederos para ganado, lavado de ropa, autos, agroquímicos o cultivos hasta el borde. Mantenga exclusión total de ganado en la captación y zona inmediata; fuera de ella, establezca pastoreo rotado y respete el resto de la franja riparia.'),
            item('6. Riesgo sanitario y calidad', 'Identifique letrinas, fosas sépticas, corrales, pilas de estiércol, basura, pesticidas y combustibles aguas arriba. Si el agua se usa para consumo humano, tome muestra en recipiente estéril y envíela a laboratorio acreditado; contraste con NOM-127-SSA1-2021. Mientras no haya resultado, aplique tratamiento (filtración + desinfección o hervido según caso) y no afirme que “el agua de manantial siempre es potable”.'),
            item('7. Foto, GPS y registro', 'Tome fotos del nacimiento, la captación, el entorno y aguas arriba; guarde coordenada y rumbo. Registre en la app las acciones necesarias y el responsable. Repita la visita en secas y en lluvias para distinguir cambios estacionales de contaminación o sobrexplotación.')
          ]
        },
        {
          id: 'senales',
          titulo: 'Lectura rápida de señales del agua',
          subtitulo: 'Qué puede significar y qué hacer sin esperar al laboratorio',
          tabla: AGUA_SENALES
        },
        {
          id: 'buenas-practicas',
          titulo: 'Buenas prácticas para proteger manantiales y zonas de recarga',
          subtitulo: 'Combine protección, revegetación, obras de suelo y acuerdos comunitarios',
          items: [
            item('Proteja y revegete la zona de captación', 'Mantenga o establezca vegetación nativa (árboles, arbustos, pastos y hojarasca) en la zona de recarga; evite suelo desnudo. Use cercado con postes y malla o cerco vivo, y reforeste con especies locales adaptadas al sitio. La sombra reduce variación térmica y erosión, pero no sustituya la cobertura del suelo y del sotobosque.'),
            item('Ordene el ganado y las actividades', 'Excluya el ganado de la captación y de las márgenes de arroyos y manantiales; use bebederos y sombra fuera de la zona protegida. Rote potreros, evite sobrepastoreo en pendientes y no queme la cuenca. Reubique corrales, letrinas, basureros y almacenes de agroquímicos o combustible aguas arriba o en zonas de infiltración.'),
            item('Maneje el agua con seguridad sanitaria', 'Caja o cámara de captación cerrada, impermeable y con tapa; filtro de grava/arena si el sistema lo permite; rebose y limpieza que descarguen lejos sin volver al manantial; tubería sin fugas; tanque y red limpios. Evite charcas, fugas y conexiones cruzadas con riego o ganado. Desinfecte según protocolo y análisis.'),
            item('Evite contaminación por lluvia', 'Redirija escorrentías sucias lejos de la captación con zanjas bordos, desvíos o bordos; estabilice caminos y taludes; no use el manantial para lavar vehículos, ropa, envases de plaguicidas ni animales. Mantenga barreras vivas y obras de retención en la ladera.'),
            item('Monitoree y documente', 'Lleve una bitácora mensual: fecha, horas, caudal estimado, color, olor, turbidez, lluvia reciente, observaciones y foto. Compare contra la línea base. Si cambia el color, olor, caudal o sabor, suspenda el consumo, busque la causa aguas arriba y solicite análisis; informe a la autoridad sanitaria o a CONAGUA cuando corresponda.'),
            item('Organícese con la comunidad', 'Acuerde reglas de uso, mantenimiento y vigilancia; identifique responsables; capacite en higiene y tratamiento del agua; articule con el municipio, la autoridad estatal, CONAGUA y programas de restauración. Documente acuerdos y solicite apoyo técnico para obras.'),
            item('Infiltración y recarga: sin ocurrencias', 'Si planea pozos, represas de infiltración, zanjas de recarga o recarga asistida, revise NOM-015-CONAGUA-2007 y, si hay agua residual tratada, NOM-014-CONAGUA-2003. Consulte a CONAGUA y evite infiltrar agua contaminada o arrastrar sedimentos. La captación de lluvia para consumo y la infiltración de escurrimientos limpios requieren diseño y mantenimiento.'),
            item('Cumpla los límites y permisos', 'No descargue aguas residuales a arroyos, suelos, cárcavas o acuíferos sin tratamiento y autorización. Para descargas a bienes nacionales aplique NOM-001-SEMARNAT-2021; a red municipal, NOM-002-SEMARNAT-1996; para reúso, NOM-003-SEMARNAT-1997. Mantenga evidencia de cumplimiento (análisis, bitácora, permisos, plan de mantenimiento).')
          ]
        }
      ],
      checklist: [
        { id: 'a1', titulo: 'Identifiqué el manantial o fuente y su cuenca aguas arriba', texto: 'Con mapa, GPS y recorrido desde la captación hasta la parte alta.' },
        { id: 'a2', titulo: 'Medí o estimé el caudal y lo registré con fecha y hora', texto: 'Use volumen / tiempo; repita en otra época del año.' },
        { id: 'a3', titulo: 'Revisé color, olor, turbidez, algas y espuma', texto: 'Anote y fotografíe; si hay olor a drenaje o combustible, suspenda consumo.' },
        { id: 'a4', titulo: 'Revisé la captación y sus estructuras', texto: 'Tapa, sello sanitario, grietas, filtraciones, rebose, limpieza y fugas.' },
        { id: 'a5', titulo: 'Verifiqué presencia de ganado, letrinas, basura o cultivos aguas arriba', texto: 'Identifique fuentes de contaminación y riesgo de erosión.' },
        { id: 'a6', titulo: 'Confirmé el uso que se da al agua', texto: 'Consumo humano, riego, ganado o recreación define la norma y el tratamiento.' },
        { id: 'a7', titulo: 'Si es consumo humano, programé análisis de laboratorio', texto: 'Contrastar con NOM-127-SSA1-2021 y llevar registro del resultado.' },
        { id: 'a8', titulo: 'Definí al menos una acción de protección o restauración', texto: 'Cercado, revegetación, obra de suelo, orden de ganado o gestión ante autoridad.' }
      ],
      acciones: [
        { id: 'a-proteccion', titulo: 'Delimitar y señalizar la zona de protección del manantial', unidad: 'm / ha' },
        { id: 'a-cerco', titulo: 'Cercar y excluir ganado de la captación y aguas arriba', unidad: 'm' },
        { id: 'a-revegetar', titulo: 'Revegetar la zona de recarga con especies nativas', unidad: 'ha / plantas' },
        { id: 'a-captacion', titulo: 'Construir o reparar caja de captación y desagüe', unidad: 'obra / piezas' },
        { id: 'a-ganado', titulo: 'Manejo de ganado con pastoreo rotado fuera del manantial', unidad: 'ha / potreros' },
        { id: 'a-sanitario', titulo: 'Clausurar o reubicar letrinas, corrales, basureros o residuos', unidad: 'sitios' },
        { id: 'a-monitoreo', titulo: 'Monitoreo mensual de caudal, color, olor y turbidez', unidad: 'visitas' },
        { id: 'a-analisis', titulo: 'Análisis de calidad del agua para consumo humano', unidad: 'muestras' },
        { id: 'a-suelo', titulo: 'Obra de conservación de suelo en la microcuenca', unidad: 'm / obras' },
        { id: 'a-gestion', titulo: 'Regularizar uso, descarga o registro ante autoridad', unidad: 'trámite' },
        { id: 'a-capacitacion', titulo: 'Capacitación comunitaria en cuidado y tratamiento del agua', unidad: 'talleres' }
      ],
      fuentes: [
        'Ley General de Protección Ecológica y Justicia Ambiental (DOF 30-dic-2026; vigente 31-dic-2026), arts. 149-157 y 193-200. Abroga la LGEEPA.',
        'Ley de Aguas Nacionales y reglamento vigente; trámites y zonas de protección ante CONAGUA.',
        'NOM-001-SEMARNAT-2021; NOM-002-SEMARNAT-1996; NOM-003-SEMARNAT-1997; NOM-127-SSA1-2021; NOM-179-SSA1-2020; NOM-201-SSA1-2015.',
        'NOM-014-CONAGUA-2003; NOM-015-CONAGUA-2007; NOM-011-CONAGUA-2015; NOM-003-CONAGUA-1996 y NOM-004-CONAGUA-1996 (verificar sustitución por nueva NOM de pozos).',
        'NOM-152-SEMARNAT-2023 (franjas riparias) y NOM-060-SEMARNAT-1994 (suelos y cuerpos de agua).'
      ]
    },
    pastoreo: {
      id: 'pastoreo',
      icono: 'Ganado en bosque templado',
      titulo: 'Pastoreo forestal',
      subtitulo: 'Buenas prácticas de manejo de ganado en bosques templados (pino, encino y bosques mixtos)',
      lead: 'Módulo de apoyo para planear y revisar el pastoreo en bosques templados: carga animal, rotación, protección de regeneración, agua, suelo y acuerdos comunitarios.',
      aviso: 'La NOM-020-SEMARNAT-2001 (terrenos forestales de pastoreo) fue cancelada y no debe citarse como vigente. En terrenos forestales aplique la LGPEJA, la LGDFS, el programa de manejo autorizado, la NOM-152-SEMARNAT-2023 y las NOM de protección de suelo, agua, flora y fauna. Verifique también las reglas estatales, municipales y del ejido o comunidad.',
      normativa: [
        norm('LGPEJA, art. 165', 'Prácticas obligatorias en actividades agropecuarias', 'Quienes realizan actividades agrícolas y pecuarias deben llevar a cabo prácticas de preservación, aprovechamiento sustentable y restauración ambiental para evitar la degradación del suelo y desequilibrios ecológicos y, en su caso, lograr su rehabilitación. El pastoreo en bosque debe planearse para no degradar el suelo ni impedir la regeneración.', 'Aplica'),
        norm('LGPEJA, arts. 149, 159 y 167', 'Agua, suelo y apoyos', 'Proteger suelos y áreas boscosas, mantener la capacidad de recarga y caudales básicos; usar el suelo conforme a su aptitud y evitar erosión; los apoyos agropecuarios deben ser compatibles con la protección de la vegetación forestal, la biodiversidad y los suelos forestales, sin cambiar uso forestal a agropecuario.', 'Aplica'),
        norm('LGDFS y NOM-152-SEMARNAT-2023', 'Programa de manejo forestal y pastoreo', 'El programa de manejo debe identificar superficies, riesgos, usos y acciones para prevenir o controlar el pastoreo y aprovechamientos no autorizados, y cuidar la regeneración, el suelo, las franjas riparias (mínimo 20 m en cauces y cuerpos de agua) y la fauna. Si el predio tiene aprovechamiento forestal autorizado, el pastoreo debe ser compatible con él.', 'Vigente'),
        norm('NOM-060-SEMARNAT-1994 y NOM-061-SEMARNAT-1994', 'Suelo, agua, flora y fauna', 'Mitigar efectos del aprovechamiento forestal sobre suelos y cuerpos de agua, y sobre flora y fauna silvestres. El pastoreo no debe sumar impactos que impidan la regeneración ni destruir riberas, taludes o hábitats.', 'Vigentes'),
        norm('NOM-059-SEMARNAT (2010/2026) y NOM-019-SEMARNAT-2017', 'Especies en riesgo y sanidad', 'NOM-059: identificar especies en riesgo y evitar afectar hábitats; la versión 2026 se publicó el 21-dic-2026 y entra en vigor a los 180 días naturales, mientras tanto aplica la 2010 vigente. NOM-019: lineamientos para prevenir, combatir y controlar insectos descortezadores; el manejo del ganado y residuos debe integrarse a la sanidad forestal. Consultar la versión vigente en el DOF.', 'Vigentes / transición'),
        norm('NOM-015-SEMARNAT/SAGARPA-2007', 'Uso del fuego', 'El pastor puede usar fuego para rebrotes de pasto, pero debe sujetarse a la NOM de uso del fuego y a las reglas locales. Evite quemas cerca de bosque, regeneración, reforestación o zonas de restauración; prefiera pastoreo y manejo mecánico.', 'Vigente'),
        norm('NOM-020-SEMARNAT-2001 (cancelada)', 'No citar como vigente', 'La antigua norma de rehabilitación, mejoramiento y conservación de terrenos forestales de pastoreo fue cancelada. Se conservan sus criterios técnicos como referencia histórica, pero el marco aplicable es el vigente y el programa de manejo del predio.', 'Cancelada')
      ],
      secciones: [
        {
          id: 'principios',
          titulo: 'Cómo afecta el ganado al bosque templado',
          subtitulo: 'El problema no es el ganado en sí, sino la carga, la estación y el acceso sin control',
          items: [
            item('Regeneración y ramoneo', 'En bosques de pino, encino y mixtos, el ganado consume brinzales y puntas de crecimiento porque son tiernos y accesibles. Si el ramoneo se repite en la misma temporada, la regeneración no alcanza la altura de escape y el bosque pierde su reemplazo. Los encinos pueden rebrotar, pero el pastoreo continuo agota las reservas de raíz.'),
            item('Compactación y erosión', 'El pisoteo rompe la estructura del suelo, reduce porosidad e infiltración y forma senderos y terracerías de ganado. En pendientes, estos senderos concentran agua y pueden iniciar surcos o cárcavas. El paso repetido en suelos húmedos es más dañino.'),
            item('Agua y nutrimentos', 'El ganado concentrándose en aguajes, corrales y sombra aporta estiércol y orina, destruye vegetación ribereña y causa erosión y contaminación en arroyos y manantiales. Mantener bebederos y corrales lejos del agua y distribuir el pastoreo reduce ese impacto.'),
            item('Vegetación, fuego y fauna', 'El pastoreo intenso elimina los pastos finos y deja especies no palatables o exóticas; además reduce combustible fino, pero puede favorecer la compactación. En bosque templado, el ganado puede competir con fauna silvestre por forraje y alterar bordes; deje áreas de refugio y respete especies en riesgo.'),
            item('Servicios ecosistémicos', 'Un bosque con pastoreo planificado puede mantener cobertura, infiltración y captura de carbono; un pastoreo sin control simplifica el bosque, reduce regeneración y aumenta sedimentos y riesgo de incendios por pérdida de estructura. El manejo debe dejar árboles padres, cobertura muerta y regeneración protegida.')
          ]
        },
        {
          id: 'indicadores',
          titulo: 'Lectura de campo: indicadores de pastoreo sustentable',
          subtitulo: 'Mida, compare y decida; no solo estime por número de animales',
          parrafos: ['Divida el área de pastoreo en potreros o cuarteles y recorra un transecto en zigzag. Registre en la app fotos, coordenadas y fechas. Repita la evaluación al final del periodo de pastoreo y al inicio de lluvias.'],
          items: [
            item('Carga animal y UGM', 'Exprese la carga en unidades ganado mayor (UGM): una vaca adulta de 450-500 kg vivos ≈ 1 UGM; caballo ≈ 1.1-1.25 UGM; borrego o cabra ≈ 0.10-0.15 UGM; crías y animales jóvenes se ajustan por peso (peso vivo / 450-500 kg). Fórmula: carga (UGM/ha) = suma de UGM / superficie de pastoreo. Compare la carga real con la capacidad de carga estimada por forraje, no con un número fijo.'),
            item('Forraje disponible y utilización', 'Estime cobertura herbácea y altura promedio del pasto o estrato forrajero en varios cuadrantes de 1 m². En bosque templado, las herbáceas y los rebrotes de encino son forraje estacional. Como regla práctica, no consuma más del 40-50% del forraje disponible en el periodo de crecimiento y deje al menos 50% de cobertura protectora del suelo; ajuste según especies, lluvia y pendiente.'),
            item('Regeneración natural', 'Cuente plántulas y brinzales de especies arbóreas nativas en parcelas o transectos y clasifíquelas por altura (0-50 cm, 50-150 cm y >150 cm). Observe si la yema terminal está cortada, si hay ramas rotas, descortezado o pisoteo. Una regeneración sana debe escapar de la altura de ramoneo; si no hay brinzales de una clase, revise la carga y el calendario.'),
            item('Cobertura, suelo y agua', 'Porcentaje de suelo desnudo, costras, terrones, compactación con barra o penetrómetro, presencia de surcos, erosión laminar, heces y senderos. Observe color, olor y turbidez de arroyos y manantiales; presencia de vegetación ribereña, bancos socavados y acceso del ganado al agua. Revise presencia de especies exóticas o invasoras.'),
            item('Señales de alerta y respuesta', 'Si hay más de 30-40% de suelo desnudo, surcos activos, heces acumuladas o ramoneo generalizado en toda la regeneración: reduzca carga, saque el ganado del área, rotacione potreros y dé descanso. Si hay daño en ribera o manantial, cierre el área y reubique el aguaje. Si hay erosión, añada obras de conservación de suelo antes de volver a pastorear.'),
            item('Vigilancia de sanidad y fauna', 'Observe árboles con descortezado, muérdago, insectos descortezadores, daño por fuego o raíces expuestas. Registre avistamientos o indicios de fauna (NOM-059) y hable con el prestador de servicios técnicos si detecta daño extenso. Mantenga basura, venenos y perros fuera de las áreas de bosque y agua.')
          ]
        },
        {
          id: 'buenas-practicas',
          titulo: 'Buenas prácticas de manejo en bosques templados',
          subtitulo: 'Planifique el pastoreo como parte del manejo forestal, no como actividad aparte',
          items: [
            item('Plan de pastoreo por potrero', 'Defina objetivos (carne, leche, trabajo, control de combustible), superficie, forraje disponible, carga, fechas de entrada y salida, periodo de descanso y responsable. Ajuste la carga al año: reduzca en sequía y en invierno, cuando el forraje de calidad escasea. Evite un número fijo de animales durante todo el año.'),
            item('Rotación y descanso', 'Divida el área en potreros con cercos, cerco eléctrico o cerco vivo. Pastoree periodos cortos y permita que el forraje y los brinzales se recuperen antes de volver. El tiempo de descanso depende del clima y la especie: compruebe que el pasto tenga altura y cobertura suficientes y que la regeneración haya crecido. Registre entradas y salidas.'),
            item('Proteja la regeneración y las reforestaciones', 'Cierre o excluya zonas de regeneración, plantaciones, restauración y laderas con erosión. Use protectores individuales o malla si requiere árboles dentro del potrero; no permita ramoneo durante los primeros años hasta que la planta escape de la altura del ganado. Deje árboles semilleros, troncos muertos y refugios para fauna.'),
            item('Maneje el agua y el suelo', 'Cerce manantiales, arroyos y franjas riparias; construya bebederos, comederos y sombra fuera de zonas sensibles; mantenga corrales y pilas de estiércol lejos de escorrentías y con cobertura. Evite pastoreo en pendientes muy pronunciadas y suelos húmedos o erosiónables; reactive obras de suelo antes de reabrir.'),
            item('No cambie el uso forestal', 'No desmonte, queme ni convierta bosque a potrero. Mejore el sistema existente con manejo silvopastoril: árboles nativos dispersos, cercos vivos, forraje de sombra y rotación. La LGPEJA y la LGDFS prohíben el cambio de uso forestal a agropecuario sin autorización y sancionan la degradación.'),
            item('Organice la comunidad y la asistencia técnica', 'Acuerde reglas de acceso, sanciones, cercos y responsabilidades entre ejidatarios, comuneros o propietarios. Capacite en bienestar animal, manejo de cercos, salud del ganado y conservación del bosque. Coordine con el prestador de servicios técnicos forestales, la autoridad ambiental y los programas de apoyo.'),
            item('Monitoree y ajuste', 'Cada temporada evalúe: carga aplicada, forraje consumido, regeneración, suelo desnudo, estado de arroyos y manantiales, incidencia de plagas y daños. Decida con datos: aumente solo si hay forraje y regeneración suficientes; reduzca o descanse si hay daño. Documente con fotos y acciones en la app.')
          ]
        }
      ],
      checklist: [
        { id: 'p1', titulo: 'Tengo inventariados potreros y superficie de pastoreo', texto: 'Con mapa o croquis, fuentes de agua, zonas de bosque y pendientes.' },
        { id: 'p2', titulo: 'Calculé la carga animal en UGM/ha', texto: 'Sume UGM por categoría y divida entre hectáreas de pastoreo.' },
        { id: 'p3', titulo: 'Estimé forraje disponible y utilidad del rastrojo/pasto', texto: 'No deje más de 50% de suelo desnudo ni consuma todo el forraje.' },
        { id: 'p4', titulo: 'Revisé la regeneración natural y daño por ramoneo', texto: 'Recorra transectos; observe brinzales y yemas terminales.' },
        { id: 'p5', titulo: 'Verifiqué suelo desnudo, compactación, surcos y senderos', texto: 'Sea franco: si hay erosión, primero corrija y luego pastoree.' },
        { id: 'p6', titulo: 'Manantiales, arroyos y franjas riparias están protegidos', texto: 'Cercado, bebederos lejos, sin acceso del ganado y con vegetación nativa.' },
        { id: 'p7', titulo: 'Definí periodo de descanso y rotación', texto: 'Registre fecha de entrada/salida y ajuste según lluvia y crecimiento.' },
        { id: 'p8', titulo: 'Revisé el programa de manejo, regulación local y acuerdos', texto: 'La NOM-020 está cancelada; aplique NOM-152-SEMARNAT-2023 y la normativa vigente.' }
      ],
      acciones: [
        { id: 'p-plan', titulo: 'Plan de pastoreo por potrero: carga, rotación y descanso', unidad: 'potreros / ha' },
        { id: 'p-cerco', titulo: 'Cercar y excluir regeneración o área de restauración', unidad: 'm / ha' },
        { id: 'p-rip', titulo: 'Cercar y excluir manantial, arroyo o zona riparia', unidad: 'm' },
        { id: 'p-carga', titulo: 'Ajustar carga animal y vender o mover ganado', unidad: 'UGM / cabezas' },
        { id: 'p-rota', titulo: 'Rotación de potreros y descanso del pastizal', unidad: 'potreros / días' },
        { id: 'p-agua', titulo: 'Instalar bebederos, sombra y comederos fuera de áreas sensibles', unidad: 'obra / piezas' },
        { id: 'p-monit', titulo: 'Monitoreo de regeneración, ramoneo, suelo y agua', unidad: 'visitas / parcelas' },
        { id: 'p-eros', titulo: 'Control de erosión y pisoteo en senderos, laderas y caminos', unidad: 'm / obras' },
        { id: 'p-resid', titulo: 'Manejo de corrales, estiércol y residuos', unidad: 'sitios / m³' },
        { id: 'p-cap', titulo: 'Capacitación y acuerdo comunitario de pastoreo', unidad: 'talleres / acuerdos' },
        { id: 'p-tec', titulo: 'Asistencia técnica y revisión del programa de manejo', unidad: 'visitas' }
      ],
      fuentes: [
        'Ley General de Protección Ecológica y Justicia Ambiental (DOF 30-dic-2026; vigente 31-dic-2026), arts. 149, 159, 165 y 167.',
        'Ley General de Desarrollo Forestal Sustentable y su Reglamento; programa de manejo forestal del predio.',
        'NOM-152-SEMARNAT-2023; NOM-060-SEMARNAT-1994; NOM-061-SEMARNAT-1994; NOM-059-SEMARNAT (2010 vigente / 2026 en transición); NOM-019-SEMARNAT-2017; NOM-015-SEMARNAT/SAGARPA-2007.',
        'Aviso de cancelación de la NOM-020-SEMARNAT-2001 (antes NOM-020-RECNAT-2001); sus criterios se citan solo como referencia histórica.',
        'CONAFOR (2023). Manual de obras y prácticas de protección, restauración y conservación de suelos forestales (obras de suelo y agua complementarias al pastoreo).'
      ]
    }
  };
})();
