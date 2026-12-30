/* Manejo forestal · base técnica del marqueo (offline).
   Catálogo de métodos de manejo y tratamientos silvícolas usados en México.
   Fuentes: Ramírez Maldonado (2017), Manual para la elaboración de programas
   de manejo forestal maderable en clima templado frío, CONAFOR (pp. 59–110 y
   117–118); Manual de usuario SiPlaFor v2.0 (UJED–CONAFOR, enero 2015);
   NOM-152-SEMARNAT-2006. Se carga antes de app.js y se precachea en sw.js. */
(function () {
  const METODOS = {
    mmobi: {
      id: 'mmobi',
      corto: 'MMOBI',
      nombre: 'Método Mexicano de Ordenación de Bosques Irregulares',
      tipo: 'Bosque irregular · cubierta continua',
      descripcion: 'Método de ordenación de bosques irregulares (antecedente MMOM, 1959–1964; modificado en 1984). Aplica cortas de selección y una estructura diamétrica meta tipo De Liocourt; calcula la posibilidad con la fórmula de interés compuesto y regula la corta por volumen y área. Es el método más extendido en la superficie bajo manejo en México.',
      guia: 'Marca árboles maduros, sobremaduros, dominantes de mala forma, bifurcados, plagados o suprimidos e intermedios indeseables. No cortes los mejores árboles dominantes sanos: son la base de la siguiente cosecha y de la regeneración.',
      tratamientos: ['seleccion', 'saneamiento'],
      fuente: 'CONAFOR (2017), Manual para la elaboración de programas de manejo forestal maderable en clima templado frío, §11.1, pp. 59–65.'
    },
    mds: {
      id: 'mds',
      corto: 'MDS',
      nombre: 'Método de Desarrollo Silvícola',
      tipo: 'Bosque regular · cubierta discontinua',
      descripcion: 'Método creado entre 1973 y 1983 (manual de aplicación 1984) para bosques de clima templado y frío. Conduce masas coetáneas con una secuencia de tratamientos: corta de regeneración con árboles padres, liberación con preaclareo y aclareos sucesivos hasta la cosecha final. Busca el máximo potencial productivo y un rendimiento sostenido (bosque normal regular), con control por área o por volumen.',
      guia: 'Identifica primero la etapa del ciclo: en la corta de regeneración deja árboles padres sanos y bien distribuidos; en la liberación retira los padres que compiten con la regeneración; en los aclareos retira suprimidos, intermedios malos y dominantes dañados para favorecer los árboles de futura cosecha.',
      tratamientos: ['regeneracion_arboles_padres', 'liberacion_preaclareo', 'aclareo_1', 'aclareo_2', 'aclareo_3', 'aclareo_4', 'saneamiento'],
      fuente: 'CONAFOR (2017), Manual ..., §11.2, pp. 90–93.'
    },
    sicodesi: {
      id: 'sicodesi',
      corto: 'SICODESI',
      nombre: 'Sistema de Conservación y Desarrollo Silvícola',
      tipo: 'Sistema de planeación · estratégica y operativa',
      descripcion: 'Sistema desarrollado a partir de la Ley Forestal de 1986 y la cooperación México–Finlandia (versiones funcionales hacia 1990). Planea a largo plazo (estratégica, 30 años) y a corto plazo (operativa, 5 años), con procesamiento por árbol y simulación del crecimiento (distribución Weibull). Admite manejo de cubierta continua o intermitente y distintos tratamientos de regeneración, selección, saneamiento y aclareos.',
      guia: 'El tratamiento puede ser matarrasa, matarrasa en fajas, árboles padres normal o ligera, selección, saneamiento o aclareo por lo bajo normal o ligero. Confirma con el responsable técnico el tratamiento y la intensidad prescritos para la unidad de manejo antes de marcar.',
      tratamientos: ['seleccion', 'regeneracion_arboles_padres', 'liberacion_preaclareo', 'aclareo_1', 'aclareo_2', 'aclareo_3', 'aclareo_4', 'saneamiento', 'matarrasa'],
      fuente: 'CONAFOR (2017), Manual ..., §13, pp. 104–108.'
    },
    sicosup: {
      id: 'sicosup',
      corto: 'SICOSUP',
      nombre: 'Sistema de Cortas Sucesivas de Protección',
      tipo: 'Bosque regular · regeneración gradual',
      descripcion: 'Propuesto por Javier Mas Porras (1985) como transición entre el MMOM y el MDS. Regenera rodales maduros durante varios años semilleros con cortas más intensas que el MMOM y menos que el MDS; regula por área e incremento potencial. Se aplica en subrodales completos, fajas paralelas alternas o cuadros y puede combinar cosecha de madera y resina.',
      guia: 'Marca las cortas de regeneración por etapas, dejando los árboles semilleros necesarios; las cortas son progresivas. Sigue la prescripción del programa de manejo para cada subrodal o faja.',
      tratamientos: ['regeneracion_arboles_padres', 'liberacion_preaclareo', 'aclareo_1', 'aclareo_2', 'aclareo_3', 'saneamiento'],
      fuente: 'CONAFOR (2017), Manual ..., §12, pp. 102–104.'
    },
    sisise: {
      id: 'sisise',
      corto: 'SISISE',
      nombre: 'Sistema Silvícola de Selección',
      tipo: 'Selección · cubierta continua',
      descripcion: 'Variantes de cortas de selección para conservar o conducir masas irregulares; se apoya en categorías diamétricas, sanidad y estructura de copa. Se cita como opción de manejo de cubierta continua junto con el MMOBI.',
      guia: 'Aplica el criterio de corta de selección: retira los árboles que llegaron a madurez, los defectuosos o plagados y los que compiten con los mejores; conserva la estructura irregular y la regeneración.',
      tratamientos: ['seleccion', 'saneamiento'],
      fuente: 'CONAFOR (2017), Manual ..., §11 y glosario (SISISE).'
    },
    siscma: {
      id: 'siscma',
      corto: 'SISCOMA',
      nombre: 'Sistema de Cortas a Matarrasa',
      tipo: 'Corta total · cubierta discontinua',
      descripcion: 'Sistema de corta total del arbolado en la unidad de manejo, seguida de renovación natural o plantación. Se usa en especies heliófilas y requiere control de la erosión y protección de la regeneración.',
      guia: 'Solo se marca lo indicado en la autorización para la corta total; verifica pendiente, suelo y medidas de protección. No dejes árboles padres si el plan no los contempla.',
      tratamientos: ['matarrasa'],
      fuente: 'CONAFOR (2017), Manual ..., §11.2 y §12; CONAFOR, Mailing Bosques Regulares.'
    },
    mixto: {
      id: 'mixto',
      corto: 'Mixto',
      nombre: 'Método mixto (regular e irregular)',
      tipo: 'Mosaico de métodos',
      descripcion: 'Combina en un mismo predio áreas de manejo regular e irregular (por ejemplo MDS y MMOBI). En Durango también se documentan sistemas propios como SIMBUS (Unidad Santiago) y SMIFT (Tepehuanes).',
      guia: 'Pregunta al responsable técnico qué método y tratamiento corresponden al rodal y revisa el programa de manejo antes de marcar.',
      tratamientos: ['seleccion', 'regeneracion_arboles_padres', 'liberacion_preaclareo', 'aclareo_1', 'aclareo_2', 'aclareo_3', 'aclareo_4', 'saneamiento', 'matarrasa'],
      fuente: 'CONAFOR (2017), Manual ..., §11; Domínguez Hernández (2014), El SICODESI, lecciones de un caso de aplicación exitosa.'
    },
    otro: {
      id: 'otro',
      corto: 'Otro',
      nombre: 'Otro método / no especificado',
      tipo: 'Definido en el programa de manejo',
      descripcion: 'Método distinto a los anteriores o no identificado en el programa de manejo. Anota en observaciones del rodal el nombre y la fuente.',
      guia: 'Confirma con el responsable técnico el método y el tratamiento prescritos antes de marcar.',
      tratamientos: ['seleccion', 'regeneracion_arboles_padres', 'liberacion_preaclareo', 'aclareo_1', 'aclareo_2', 'aclareo_3', 'aclareo_4', 'saneamiento', 'matarrasa', 'no_corta', 'otro'],
      fuente: 'Programa de manejo forestal del predio.'
    }
  };

  const TRATAMIENTOS = {
    seleccion: {
      id: 'seleccion',
      grupo: 'Selección',
      nombre: 'Corta de selección',
      descripcion: 'Corta de árboles maduros, sobremaduros, dominantes de mala forma, bifurcados o plagados, así como suprimidos e intermedios indeseables; se dejan los mejores árboles dominantes y se abren claros para la regeneración (MMOBI, SISISE).',
      marcar: 'Árboles maduros o sobremaduros, dominantes de mala forma, bifurcados o plagados; suprimidos e intermedios indeseables.',
      dejar: 'Los mejores dominantes sanos y bien conformados, árboles semilleros y la estructura diamétrica.',
      nota: 'No cortes los mejores árboles: son la base de la siguiente cosecha. Abre claros solo donde el plan lo indique para favorecer la regeneración.'
    },
    regeneracion_arboles_padres: {
      id: 'regeneracion_arboles_padres',
      grupo: 'Regeneración',
      nombre: 'Corta de regeneración con árboles padres',
      descripcion: 'Corta principal de cosecha de los bosques regulares (MDS, SICOSUP, SICODESI): retira la mayor parte del dosel maduro y deja árboles padres o semilleros para asegurar la regeneración natural.',
      marcar: 'Árboles maduros y de cosecha, preferentemente los de menor valor futuro y los mal formados.',
      dejar: 'Árboles padres o semilleros sanos, vigorosos, bien conformados y bien distribuidos (distancia aproximada a su altura).',
      nota: 'No cortes todos los árboles: sin árboles padres no hay regeneración natural.'
    },
    liberacion_preaclareo: {
      id: 'liberacion_preaclareo',
      grupo: 'Regeneración',
      nombre: 'Corta de liberación con preaclareo',
      descripcion: 'Retira los árboles padres y el arbolado que compite con los brinzales ya establecidos; incluye un preaclareo para favorecer la regeneración.',
      marcar: 'Árboles padres que ya cumplieron su función y árboles que compiten con la regeneración.',
      dejar: 'Los brinzales y árboles jóvenes de especies deseables, bien distribuidos.',
      nota: 'Se aplica después de la corta de regeneración, cuando ya hay regeneración establecida.'
    },
    aclareo_1: {
      id: 'aclareo_1', grupo: 'Aclareos', nombre: 'Primer aclareo',
      descripcion: 'Corta intermedia por lo bajo para regular la densidad y favorecer el crecimiento de los árboles de futura cosecha.',
      marcar: 'Suprimidos, intermedios malos, dominantes dañados o mal formados y árboles que compiten con los de futura cosecha.',
      dejar: 'Árboles dominantes sanos, bien conformados y bien distribuidos.',
      nota: 'No es corta de regeneración: el dosel se mantiene y se regula por lo bajo.'
    },
    aclareo_2: {
      id: 'aclareo_2', grupo: 'Aclareos', nombre: 'Segundo aclareo',
      descripcion: 'Corta intermedia por lo bajo que continúa la regulación de densidad y espacio de crecimiento.',
      marcar: 'Árboles suprimidos, intermedios indeseables, dominantes dañados o mal formados.',
      dejar: 'Árboles dominantes sanos y bien conformados (futura cosecha).',
      nota: 'La intensidad y edad dependen del esquema regular y del ciclo de corta del programa de manejo.'
    },
    aclareo_3: {
      id: 'aclareo_3', grupo: 'Aclareos', nombre: 'Tercer aclareo',
      descripcion: 'Corta intermedia por lo bajo para mantener la densidad objetivo y la calidad de los árboles de cosecha.',
      marcar: 'Suprimidos, intermedios malos y dominantes dañados o mal formados.',
      dejar: 'Árboles dominantes sanos, con buena forma y distribución.',
      nota: 'En el ejemplo de SiPlaFor con ciclo de 12 años corresponde a edades de 36 a 48 años; confirmar con el programa del predio.'
    },
    aclareo_4: {
      id: 'aclareo_4', grupo: 'Aclareos', nombre: 'Cuarto aclareo',
      descripcion: 'Última corta intermedia antes de la corta de regeneración, para conducir el arbolado de cosecha.',
      marcar: 'Suprimidos, intermedios malos y dominantes dañados o mal formados.',
      dejar: 'Árboles dominantes sanos y bien conformados que llegarán a la corta de regeneración.',
      nota: 'En el ejemplo de SiPlaFor con ciclo de 12 años corresponde a edades de 48 a 60 años; confirmar con el programa del predio.'
    },
    saneamiento: {
      id: 'saneamiento', grupo: 'Sanidad', nombre: 'Corta de saneamiento',
      descripcion: 'Retira árboles muertos, moribundos, plagados o con daño mecánico para reducir el riesgo sanitario y favorecer el arbolado sano.',
      marcar: 'Árboles muertos, moribundos, plagados, con daño mecánico o con riesgo de caída.',
      dejar: 'Arbolado sano y bien distribuido; registrar la plaga o enfermedad en la pestaña Sanidad si aplica.',
      nota: 'Si detectas un brote, no muevas leña ni muestras entre rodales sin autorización del responsable técnico.'
    },
    matarrasa: {
      id: 'matarrasa', grupo: 'Corta total', nombre: 'Corta a matarrasa (corta total)',
      descripcion: 'Corta total del arbolado de la unidad; se aplica en especies heliófilas y requiere medidas contra la erosión y para establecer la regeneración.',
      marcar: 'Todo el arbolado autorizado o lo indicado en el plan; respetar exclusiones y áreas de protección.',
      dejar: 'Solo lo que indique la autorización (protección, barreras, árboles fuera de la unidad); confirmar con el responsable.',
      nota: 'Solo se aplica si el programa de manejo y la autorización lo señalan; vigila pendiente y erosión.'
    },
    no_corta: {
      id: 'no_corta', grupo: 'Sin corta', nombre: 'No corta / conservación',
      descripcion: 'Unidad sin aprovechamiento maderable en el ciclo (conservación, restauración o área de exclusión).',
      marcar: 'Ningún árbol para aprovechamiento; registra solo monitoreo o sanidad.',
      dejar: 'Todo el arbolado.',
      nota: 'Si el rodal es de conservación no debe habilitarse el marqueo de aprovechamiento.'
    },
    otro: {
      id: 'otro', grupo: 'Otro', nombre: 'Otro tratamiento',
      descripcion: 'Tratamiento distinto a los anteriores o definido con otro nombre en el programa de manejo.',
      marcar: 'Sigue la prescripción del responsable técnico y descríbela en observaciones.',
      dejar: 'Lo que indique el programa de manejo.',
      nota: 'Anota en observaciones del rodal el tratamiento y la fuente.'
    }
  };

  window.MANEJO_FORESTAL = {
    metodos: METODOS,
    tratamientos: TRATAMIENTOS,
    ordenMetodos: ['mmobi', 'mds', 'sicodesi', 'sicosup', 'sisise', 'siscma', 'mixto', 'otro'],
    ordenTratamientos: ['seleccion', 'regeneracion_arboles_padres', 'liberacion_preaclareo', 'aclareo_1', 'aclareo_2', 'aclareo_3', 'aclareo_4', 'saneamiento', 'matarrasa', 'no_corta', 'otro'],
    refs: {
      manual: 'Ramírez Maldonado, H. (2017). Manual para la elaboración de programas de manejo forestal maderable en clima templado frío. CONAFOR, pp. 59–110 y 117–118.',
      siplafor: 'UJED–CONAFOR (2015). Sistema de Planeación Forestal para Bosque Templado (SiPlaFor), Manual de usuario v2.0, enero 2015.',
      nom: 'NOM-152-SEMARNAT-2006: especificaciones de los programas de manejo forestal maderable.',
      marcado: 'NOM-152-SEMARNAT-2006: el método de identificación del arbolado puede ser martillo, pintura, plantilla u otro especificado; la marca debe ser visible al menos tres años en bosques.'
    }
  };
})();
