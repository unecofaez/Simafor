/* =========================================================================
   Rodal · fichas de especies (parte 2: mamíferos)
   ========================================================================= */
const BIO_ESPECIES_MAMIFEROS = [
  {
    id: 'oso-negro', nombre: 'Oso negro', cientifico: 'Ursus americanus', grupo: 'mamifero', arte: 'oso',
    alias: ['oso', 'oso negro americano', 'oso mexicano'],
    tamanoClase: 'grande', tamano: '1.2–1.8 m de largo; 60–160 kg (machos más grandes)',
    ambientes: ['templado', 'encinar', 'ripario'], altMin: 800, altMax: 3300, altitud: '800–3,300 m',
    actividad: 'Diurna y crepuscular; suele evitar horas de calor', actividadClase: ['diurna', 'crepuscular'],
    dieta: 'Omnívora: bellotas, frutos, raíces, insectos, miel y carroña; rara vez caza vertebrados',
    estatusNom: 'En peligro de extinción (P)', estatusUicn: 'Preocupación menor (LC)',
    rasgos: [
      'Cuerpo macizo con joroba muscular en la cruz; pelaje negro o pardo oscuro, a veces con hocico claro.',
      'Orejas redondeadas y cola muy corta; planta del pie desnuda con cinco dedos.',
      'Se pone de pie para marcar árboles, alcanzar frutos o mirar a distancia.'
    ],
    huellas: 'Huella grande (12–20 cm) con cinco dedos y cinco uñas no retráctiles; el pie trasero es más largo y estrecho. Rasguños verticales en troncos a 1–2 m, marcas de mordida en árboles y heces con semillas.',
    rasgosCampo: 'Prefiere cañadas húmedas y bosques con bellotas. En otoño acumula grasa y come intensamente antes de invernar.',
    similares: 'No hay otro úrsido en la región. Las huellas grandes de puma no muestran uñas y tienen cuatro dedos.',
    notas: 'Especie prioritaria. Mantén distancia, no dejes comida y reporta avistamientos o daños al personal técnico. Registra tipo de evidencia y coordenadas.'
  },
  {
    id: 'puma', nombre: 'Puma', cientifico: 'Puma concolor', grupo: 'mamifero', arte: 'puma',
    alias: ['puma', 'león de montaña', 'leon de montana', 'onza', 'gato montés grande'],
    tamanoClase: 'grande', tamano: '1.1–1.8 m de largo más 60–90 cm de cola; 40–90 kg',
    ambientes: ['templado', 'encinar', 'seco', 'matorral', 'ripario'], altMin: 0, altMax: 3500, altitud: '0–3,500 m',
    actividad: 'Crepuscular y nocturna; también activa de día en zonas tranquilas', actividadClase: ['crepuscular', 'nocturna', 'diurna'],
    dieta: 'Carnívora: venados, jabalíes, coatíes, roedores y ganado doméstico',
    estatusNom: 'No listada (verificar NOM vigente)', estatusUicn: 'Preocupación menor (LC)',
    rasgos: [
      'Felino grande y robusto, de color pardo grisáceo uniforme sin manchas en adultos.',
      'Cabeza redondeada, orejas cortas y cola muy larga que suele llevar baja o con la punta negra.',
      'Patas potentes; trepa árboles con facilidad y salta grandes distancias.'
    ],
    huellas: 'Huella redondeada de 8–12 cm con cuatro dedos y almohadilla trilobulada; sin marcas de uñas. Estrías en árboles, restos de presas tapados con hojas y excrementos con pelo y huesos.',
    rasgosCampo: 'Marca territorios con arañazos en troncos y orina. La cola larga y el pelaje uniforme lo distinguen de otros felinos.',
    similares: 'Jaguarundi y ocelote son mucho más pequeños y con manchas o color distinto. Los perros dejan uñas en la huella.',
    notas: 'Especie clave. No la persigas; si hay ganado depredado avisa a la autoridad. Registra el tamaño de la huella y si había rastro de arrastre.'
  },
  {
    id: 'lobo-mexicano', nombre: 'Lobo mexicano', cientifico: 'Canis lupus baileyi', grupo: 'mamifero', arte: 'canido',
    alias: ['lobo', 'lobo gris', 'lobo gris mexicano'],
    tamanoClase: 'grande', tamano: '1.2–1.6 m de largo; 25–40 kg',
    ambientes: ['templado', 'encinar', 'matorral', 'abierto'], altMin: 1200, altMax: 3200, altitud: '1,200–3,200 m',
    actividad: 'Crepuscular y nocturna; puede desplazarse en manada', actividadClase: ['crepuscular', 'nocturna'],
    dieta: 'Carnívora: venados, jabalíes, roedores, liebres y ganado',
    estatusNom: 'En peligro de extinción (P)', estatusUicn: 'No evaluada por separado como subespecie (Canis lupus LC global)',
    rasgos: [
      'Cánido grande con orejas más redondeadas y cabeza más ancha que el coyote; patas largas y cola con punta negra.',
      'Pelaje gris pardo con mezcla de negros y cremas; muchas poblaciones actuales descienden de programas de reintroducción.',
      'Aúlla en coro al anochecer; suele vivir en grupos familiares.'
    ],
    huellas: 'Huella grande (9–13 cm) con cuatro dedos y uñas visibles, más ancha que la del coyote. Heces con pelo y huesos; aullidos y rascaderos en el suelo.',
    rasgosCampo: 'En la región se le asocia a bosques de pino-encino y a sitios de reintroducción; su presencia es poco común. No lo confundas con perros asilvestrados grandes.',
    similares: 'Coyote: más pequeño, hocico más fino, orejas más puntiagudas y cola con punta negra pero cuerpo esbelto. Perro: huella más redondeada y comportamiento distinto.',
    notas: 'Especie en recuperación. Si observas lobos o huellas grandes, reporta de inmediato al personal técnico y a la autoridad ambiental; no interactúes.'
  },
  {
    id: 'coyote', nombre: 'Coyote', cientifico: 'Canis latrans', grupo: 'mamifero', arte: 'canido',
    alias: ['coyote', 'coyote de la sierra'],
    tamanoClase: 'mediano', tamano: '1–1.3 m de largo más 30–40 cm de cola; 8–20 kg',
    ambientes: ['matorral', 'abierto', 'templado', 'encinar', 'seco', 'ripario'], altMin: 0, altMax: 3500, altitud: '0–3,500 m',
    actividad: 'Crepuscular y nocturna; también diurna en zonas sin persecución', actividadClase: ['crepuscular', 'nocturna', 'diurna'],
    dieta: 'Omnívora y oportunista: roedores, liebres, insectos, frutos, carroña y ganado menor',
    estatusNom: 'No listada (verificar NOM vigente)', estatusUicn: 'Preocupación menor (LC)',
    rasgos: [
      'Cánido esbelto con orejas grandes y puntiagudas, hocico fino y cola tupida con punta negra.',
      'Pelaje gris-amarillento con pelos negros en el dorso; patas largas y ágiles.',
      'Aullido largo con final agudo y ladridos cortos; suele responder a sirenas.'
    ],
    huellas: 'Huella estrecha de 6–8 cm con cuatro dedos y uñas visibles; la de perro suele ser más redondeada. Heces retorcidas con pelo, semillas o restos de insectos.',
    rasgosCampo: 'Muy adaptable: bordes de cultivo, caminos, pastizales y bosques abiertos. Caza solitario o en pareja.',
    similares: 'Zorra gris: más pequeña y con cola con borde negro y punta gris. Lobo mexicano: mucho más grande y robusto. Perro asilvestrado: huella más redonda y tamaño variable.',
    notas: 'Puede depredar ganado y es transmisor potencial de rabia. Registra si fue visto solo, en pareja o en grupo, y si había restos de presa.'
  },
  {
    id: 'zorra-gris', nombre: 'Zorra gris', cientifico: 'Urocyon cinereoargenteus', grupo: 'mamifero', arte: 'canido',
    alias: ['zorra', 'zorro gris', 'zorra gris'],
    tamanoClase: 'pequeno', tamano: '80–110 cm de largo incluida la cola; 3–6 kg',
    ambientes: ['encinar', 'templado', 'seco', 'matorral', 'ripario', 'abierto'], altMin: 0, altMax: 3000, altitud: '0–3,000 m',
    actividad: 'Nocturna y crepuscular; a veces diurna', actividadClase: ['nocturna', 'crepuscular', 'diurna'],
    dieta: 'Omnívora: roedores, insectos, aves, lagartijas, frutos y carroña',
    estatusNom: 'No listada (verificar NOM vigente)', estatusUicn: 'Preocupación menor (LC)',
    rasgos: [
      'Cánido pequeño gris salpicado de negro en el dorso, con costados rojizos y garganta blanca.',
      'Cola tupida con una raya negra a lo largo y punta gris; orejas medianas.',
      'Es el único cánido de la región que trepa árboles con facilidad.'
    ],
    huellas: 'Huella pequeña (4–5 cm) con cuatro dedos y uñas visibles, parecida a la de un gato pequeño pero con uñas. Heces con semillas, insectos y pelo.',
    rasgosCampo: 'Suele registrar sus heces en sitios prominentes (rocas, bordes de camino). Trepa árboles para comer frutos o descansar.',
    similares: 'Coyote: mucho más grande. Gato montés: huella redonda sin uñas. Mapache: cinco dedos y planta más ancha.',
    notas: 'Buen indicador de mosaicos con bosque y vegetación abierta. Anota si la evidencia fue huella, heces o avistamiento.'
  },
  {
    id: 'venado-cola-blanca', nombre: 'Venado cola blanca', cientifico: 'Odocoileus virginianus', grupo: 'mamifero', arte: 'ciervo',
    alias: ['venado', 'venado blanco', 'venado de cola blanca'],
    tamanoClase: 'grande', tamano: '1.1–1.6 m de largo; 35–90 kg (machos más grandes)',
    ambientes: ['templado', 'encinar', 'ripario', 'abierto', 'seco'], altMin: 0, altMax: 3300, altitud: '0–3,300 m',
    actividad: 'Crepuscular y nocturna; también diurna en bosques tranquilos', actividadClase: ['crepuscular', 'nocturna', 'diurna'],
    dieta: 'Rumia: brotes, hojas, frutos, bellotas y hierbas',
    estatusNom: 'No listada (verificar NOM vigente)', estatusUicn: 'Preocupación menor (LC)',
    rasgos: [
      'Ciervo de cuerpo esbelto, pelaje rojizo en verano y gris pardo en invierno; garganta y vientre blancos.',
      'Cola blanca por debajo que levanta al huir, mostrando la parte blanca.',
      'Macho adulto con astas ramificadas que mudan cada año; hembra sin astas.'
    ],
    huellas: 'Huella de dos pezuñas en forma de corazón (5–8 cm), más redondeadas en la hembra y más alargadas en el macho. Excrementos ovalados con hendidura; tallos y hojas mordidos en punta.',
    rasgosCampo: 'Prefiere bordes de bosque con matorral y agua cercana. Es más activo al amanecer y al atardecer; al huir levanta la cola blanca.',
    similares: 'Venado bura: orejas más grandes, cola con punta negra y hábitos más abiertos; sus huellas son más alargadas y juntas.',
    notas: 'Especie de interés cinegético y alimento clave para pumas y lobos. Registra sexo y edad cuando sea posible.'
  },
  {
    id: 'venado-bura', nombre: 'Venado bura', cientifico: 'Odocoileus hemionus', grupo: 'mamifero', arte: 'ciervo',
    alias: ['venado mulo', 'venado bura', 'burro'],
    tamanoClase: 'grande', tamano: '1.2–1.7 m de largo; 50–110 kg',
    ambientes: ['matorral', 'templado', 'encinar', 'abierto'], altMin: 800, altMax: 3300, altitud: '800–3,300 m',
    actividad: 'Crepuscular y diurna; suele desplazarse en pequeños grupos', actividadClase: ['crepuscular', 'diurna'],
    dieta: 'Rumia: arbustos, hierbas, bellotas y brotes',
    estatusNom: 'No listada (verificar NOM vigente)', estatusUicn: 'Preocupación menor (LC)',
    rasgos: [
      'Ciervo robusto con orejas muy grandes (como mula) y cola con punta negra.',
      'Pelaje gris-pardo en invierno y más claro en verano; frente y hocico oscuros.',
      'Macho con astas dicotómicas que se bifurcan en dos puntas principales.'
    ],
    huellas: 'Huella de dos pezuñas más alargadas y juntas que las del venado cola blanca (6–9 cm). Excrementos ovalados; matorrales ramoneados a 1–1.5 m de altura.',
    rasgosCampo: 'Habita laderas secas, matorrales y bosques abiertos. Al huir da saltos rígidos con las cuatro patas.',
    similares: 'Venado cola blanca: orejas más pequeñas, cola blanca y hábitat más boscoso húmedo.',
    notas: 'Asociado a ambientes más secos y abiertos que el cola blanca. Registra el hábitat y si había grupos con crías.'
  },
  {
    id: 'jabali', nombre: 'Jabalí', cientifico: 'Sus scrofa', grupo: 'mamifero', arte: 'jabali',
    alias: ['jabalí', 'cerdo asilvestrado', 'puerco de monte', 'marrano de monte'],
    tamanoClase: 'grande', tamano: '1–1.8 m de largo; 40–120 kg',
    ambientes: ['seco', 'encinar', 'templado', 'ripario', 'abierto', 'matorral'], altMin: 0, altMax: 3000, altitud: '0–3,000 m',
    actividad: 'Diurna y crepuscular; nocturna en zonas con actividad humana', actividadClase: ['diurna', 'crepuscular', 'nocturna'],
    dieta: 'Omnívora: raíces, tubérculos, bellotas, frutos, insectos, carroña y cultivos',
    estatusNom: 'Exótica invasora (no aplica NOM-059; verificar normativa vigente)', estatusUicn: 'Preocupación menor (LC)',
    rasgos: [
      'Cerdo silvestre robusto, de patas cortas, cuerpo cubierto de cerdas oscuras y hocico largo.',
      'Orejas erectas, cola larga y colmillos visibles en machos adultos.',
      'Suele andar en grupos familiares (piaras) y dejar el suelo levantado como si hubieran pasado un arado.'
    ],
    huellas: 'Huella con cuatro dedos (dos principales grandes y dos laterales pequeños) que a veces no marcan; hocicos y hozaduras extensas, revolcaderos de lodo y árboles frotados.',
    rasgosCampo: 'Muy adaptable y dañino para cultivos y fauna nativa. Prefiere zonas con agua y cobertura densa.',
    similares: 'Pecarí de collar (Pecari tajacu) es nativo, más pequeño, con pelaje grisáceo y collar claro; sus huellas son más pequeñas y no tiene cola larga.',
    notas: 'Especie exótica invasora en México. Registra daños, número aproximado de individuos y si se trata de una piara. No la confundas con pecarí.'
  },
  {
    id: 'coati', nombre: 'Coatí', cientifico: 'Nasua narica', grupo: 'mamifero', arte: 'coati',
    alias: ['coatí', 'coati', 'tejón', 'pizote', 'guatón'],
    tamanoClase: 'mediano', tamano: '80–130 cm de largo incluida la cola; 4–6 kg',
    ambientes: ['seco', 'encinar', 'templado', 'ripario'], altMin: 0, altMax: 2900, altitud: '0–2,900 m',
    actividad: 'Diurna; gregaria en grupos de hembras y crías, machos solitarios', actividadClase: ['diurna'],
    dieta: 'Omnívora: frutos, insectos, invertebrados, pequeños vertebrados y carroña',
    estatusNom: 'No listada (verificar NOM vigente)', estatusUicn: 'Preocupación menor (LC)',
    rasgos: [
      'Cuerpo alargado, patas cortas y cola larga y anillada que suele llevar erguida.',
      'Hocico largo y móvil, con franja blanca en la garganta y anillo claro alrededor del ojo.',
      'Pelaje pardo rojizo a grisáceo; las crías son más claras.'
    ],
    huellas: 'Huella de cinco dedos con uñas largas, a menudo con la cola marcada por arrastre. Heces con semillas, restos de insectos y frutos.',
    rasgosCampo: 'Se mueve en grupos ruidosos por el suelo y el dosel. Come frutos de árboles y puede acercarse a campamentos en busca de comida.',
    similares: 'Tejón (Taxidea taxus) es más bajo, de cuerpo ancho y con garras excavadoras; mapache tiene cola anillada más corta y máscara oscura.',
    notas: 'No lo confundas con el tejón de la lista SiMarFor si te refieres a Nasua. Anota tamaño del grupo y si era un macho solitario.'
  },
  {
    id: 'tejon', nombre: 'Tejón', cientifico: 'Taxidea taxus', grupo: 'mamifero', arte: 'tejon',
    alias: ['tejón', 'tejon', 'tlalcoyote', 'tejón norteño'],
    tamanoClase: 'mediano', tamano: '55–80 cm de largo; 4–12 kg',
    ambientes: ['matorral', 'abierto', 'templado', 'encinar'], altMin: 800, altMax: 3000, altitud: '800–3,000 m',
    actividad: 'Nocturna y crepuscular; también diurna', actividadClase: ['nocturna', 'crepuscular', 'diurna'],
    dieta: 'Carnívora e insectívora: roedores, ardillas de tierra, insectos, lagartijas y aves del suelo',
    estatusNom: 'No listada (verificar NOM vigente)', estatusUicn: 'Preocupación menor (LC)',
    rasgos: [
      'Cuerpo bajo y ancho, patas cortas y fuertes con garras largas para excavar.',
      'Cara con franjas blancas y negras; cuerpo gris-pardo con una mancha blanca pálida en la nuca.',
      'Cola corta y peluda; camina con paso lento y bajo, olfateando el suelo.'
    ],
    huellas: 'Huella de cinco dedos con garras muy largas y claras; madrigueras con montículos de tierra alrededor de la entrada. Excava en busca de roedores.',
    rasgosCampo: 'Prefiere suelos sueltos, pastizales y matorrales abiertos. Activo de noche y difícil de ver; es más común detectar sus excavaciones.',
    similares: 'Coatí: más alto, cola larga y hábitos trepadores. Zorrillo: pelaje negro con blanco y huella más pequeña.',
    notas: 'Nombre local “tejón” puede referirse a esta especie o al coatí; anota el nombre científico aproximado en la nota si hay duda.'
  },
  {
    id: 'ardilla-arizonensis', nombre: 'Ardilla de Arizona', cientifico: 'Sciurus arizonensis', grupo: 'mamifero', arte: 'ardilla',
    alias: ['ardilla', 'ardilla gris', 'ardilla de arizona'],
    tamanoClase: 'pequeno', tamano: '45–60 cm de largo incluida la cola; 400–700 g',
    ambientes: ['templado', 'encinar', 'ripario'], altMin: 1300, altMax: 3000, altitud: '1,300–3,000 m',
    actividad: 'Diurna; trepadora y solitaria', actividadClase: ['diurna'],
    dieta: 'Granívora y frugívora: bellotas, semillas, piñones, frutos y hongos',
    estatusNom: 'Sujeta a protección especial (Pr)', estatusUicn: 'Preocupación menor (LC)',
    rasgos: [
      'Ardilla arborícola grande, gris plateada en el dorso y blanca en el vientre; cola larga y tupida con borde blanco.',
      'Cabeza gris con mejillas claras; orejas medianas y vista aguda.',
      'Se mueve por las ramas y salta entre encinos y pinos; emite llamados fuertes y ásperos.'
    ],
    huellas: 'Huellas pequeñas de cuatro dedos con uñas, casi siempre en troncos y ramas. Restos de piñas y bellotas roídas en el suelo; nidos de hojas en horquillas.',
    rasgosCampo: 'Asociada a bosques de encino y pino-encino de montaña. Suele detectarse por el ruido en el dosel o por restos de piñas.',
    similares: 'Ardillas del género Spermophilus viven en el suelo y son más pequeñas; otras ardillas arborícolas de la región tienen vientre rojizo o colores más oscuros.',
    notas: 'Especie indicadora de bosques maduros de encino-pino. Registra si había nido o restos de alimentación.'
  },
  {
    id: 'liebre-california', nombre: 'Liebre de California', cientifico: 'Lepus californicus', grupo: 'mamifero', arte: 'liebre',
    alias: ['liebre', 'liebre torda', 'conejo de campo'],
    tamanoClase: 'mediano', tamano: '50–65 cm de largo; 1.5–3 kg',
    ambientes: ['matorral', 'abierto', 'seco', 'templado'], altMin: 0, altMax: 2500, altitud: '0–2,500 m',
    actividad: 'Crepuscular y nocturna; también diurna en zonas abiertas', actividadClase: ['crepuscular', 'nocturna', 'diurna'],
    dieta: 'Herbívora: pastos, brotes, hojas, semillas y corteza',
    estatusNom: 'No listada (verificar NOM vigente)', estatusUicn: 'Preocupación menor (LC)',
    rasgos: [
      'Liebre esbelta de patas largas y orejas muy largas con puntas negras.',
      'Pelaje pardo grisáceo con vientre blanco; cola con parte superior oscura y cara inferior blanca.',
      'Corre en zigzag a gran velocidad y se agazapa inmóvil confiando en su camuflaje.'
    ],
    huellas: 'Huella de cuatro dedos con dos marcas grandes adelante y dos menores atrás; al correr deja grupos de cuatro huellas. Excrementos esféricos y verdes o pardos.',
    rasgosCampo: 'Prefiere espacios abiertos: pastizales, matorrales, bordes de cultivo y claros. Es más activa al amanecer y atardecer.',
    similares: 'Conejos del género Sylvilagus son más pequeños, con orejas más cortas y cola blanca algodonosa.',
    notas: 'Base de la dieta de coyotes, zorras, pumas y aves rapaces. Anota si fue avistada o solo se encontraron huellas y excrementos.'
  }
];
BIO_ESPECIES.push(...BIO_ESPECIES_MAMIFEROS);
