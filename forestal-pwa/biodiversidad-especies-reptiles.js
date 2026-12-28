/* =========================================================================
   Rodal · fichas de especies (parte 3: reptiles) y lectura de indicios
   ========================================================================= */
const BIO_ESPECIES_REPTILES = [
  {
    id: 'vibora-cascabel', nombre: 'Víbora de cascabel', cientifico: 'Crotalus molossus', grupo: 'reptil', arte: 'cascabel',
    alias: ['víbora de cascabel', 'vibora', 'cascabel', 'víbora de cascabel de cola negra', 'serpiente de cascabel'],
    tamanoClase: 'mediano', tamano: '70–110 cm de largo; cuerpo grueso',
    ambientes: ['templado', 'encinar', 'seco', 'matorral', 'ripario'], altMin: 300, altMax: 2900, altitud: '300–2,900 m',
    actividad: 'Crepuscular y nocturna; diurna en clima fresco', actividadClase: ['crepuscular', 'nocturna', 'diurna'],
    dieta: 'Carnívora: ratones, ratas, ardillas, aves y lagartijas',
    estatusNom: 'Sujeta a protección especial (Pr)', estatusUicn: 'Preocupación menor (LC)',
    rasgos: [
      'Serpiente robusta con cabeza triangular ancha y cuello estrecho; pupila vertical.',
      'Cuerpo gris-pardo con manchas romboidales oscuras bordeadas de claro; cola negra en el extremo.',
      'Cascabel córnea en la punta de la cola que produce un zumbido característico al vibrar.'
    ],
    huellas: 'No deja huellas claras; el cuerpo arrastra en polvo o arena. Indicios: exuvia (piel mudada) con escamas aquilladas, cascabel suelto y sonido de aviso.',
    rasgosCampo: 'Se asolea en rocas, bordes de camino y claros. No es agresiva: ataca si se siente amenazada o pisada. Usa bastón y calzado alto.',
    similares: 'Culebras inofensivas de la región no tienen cascabel ni cabeza triangular tan ancha; el coralillo tiene anillos vivos rojo-amarillo-negro.',
    notas: 'Serpiente venenosa. No la manipules. Registra a distancia, con GPS si es seguro, y avisa al resto de la brigada.'
  },
  {
    id: 'coralillo', nombre: 'Coralillo', cientifico: 'Micruroides euryxanthus', grupo: 'reptil', arte: 'coralillo',
    alias: ['coralillo', 'coral', 'serpiente coral', 'coralillo de sonora'],
    tamanoClase: 'pequeno', tamano: '40–60 cm de largo; cuerpo delgado',
    ambientes: ['seco', 'encinar', 'matorral', 'ripario'], altMin: 0, altMax: 2200, altitud: '0–2,200 m',
    actividad: 'Crepuscular y nocturna; se oculta bajo hojarasca y rocas de día', actividadClase: ['crepuscular', 'nocturna'],
    dieta: 'Carnívora: lagartijas, culebrillas y pequeños reptiles',
    estatusNom: 'Sujeta a protección especial (Pr)', estatusUicn: 'Preocupación menor (LC)',
    rasgos: [
      'Serpiente delgada de cabeza pequeña y roma, con anillos completos rojo, amarillo y negro alrededor del cuerpo.',
      'El patrón de colores da la vuelta completa al cuerpo; la cola es corta y roma.',
      'Se mueve lentamente y suele enroscarse cuando se le molesta.'
    ],
    huellas: 'No deja huellas claras. Indicios: exuvia con bandas de color conservadas y avistamientos bajo troncos o piedras.',
    rasgosCampo: 'Vive entre hojarasca, rocas y troncos. Es venenosa, aunque su boca pequeña dificulta morder; nunca la manipules.',
    similares: 'Culebras falsas coral (Lampropeltis, Pliocercus) tienen patrón de anillos distinto: en la coral verdadera los anillos claros son amarillos y el patrón se repite de forma ordenada; ante duda, no toques.',
    notas: 'Especie venenosa. Registra solo avistamiento a distancia y el hábitat; no la captures ni la mates.'
  },
  {
    id: 'lagartija-collar', nombre: 'Lagartija de collar', cientifico: 'Crotaphytus collaris', grupo: 'reptil', arte: 'lagartija',
    alias: ['lagartija de collar', 'lagartija', 'collar', 'lagartija collareja'],
    tamanoClase: 'pequeno', tamano: '20–35 cm de largo incluida la cola',
    ambientes: ['matorral', 'seco', 'encinar'], altMin: 500, altMax: 2400, altitud: '500–2,400 m',
    actividad: 'Diurna; solea sobre rocas y corre rápido', actividadClase: ['diurna'],
    dieta: 'Carnívora: insectos, lagartijas pequeñas, arañas y escorpiones',
    estatusNom: 'No listada (verificar NOM vigente)', estatusUicn: 'Preocupación menor (LC)',
    rasgos: [
      'Lagartija robusta con cabeza grande y dos collares negros bien marcados en el cuello (uno delante y otro detrás).',
      'Cuerpo verde oliva o pardo con manchas claras; machos con tonos más vivos en temporada de cría.',
      'Patas largas y dedos finos; corre con el cuerpo levantado y a gran velocidad.'
    ],
    huellas: 'Huellas pequeñas de cinco dedos con garras finas y cola arrastrada ocasional. Excrementos oscuros con restos de insectos.',
    rasgosCampo: 'Habita laderas pedregosas, matorrales y bordes de bosque. Se asolea en rocas y troncos caídos.',
    similares: 'Lagartija espinosa (Sceloporus) tiene escamas ásperas y carece de collares negros dobles; otras lagartijas de collar del género Crotaphytus son similares.',
    notas: 'Inofensiva. Útil como indicador de rocas y sol; registra si estaba soleándose o huyendo.'
  },
  {
    id: 'lagartija-espinosa', nombre: 'Lagartija espinosa de Clark', cientifico: 'Sceloporus clarkii', grupo: 'reptil', arte: 'lagartija',
    alias: ['lagartija espinosa', 'lagartija', 'espinosa', 'sceloporus'],
    tamanoClase: 'pequeno', tamano: '17–25 cm de largo incluida la cola',
    ambientes: ['templado', 'encinar', 'seco', 'ripario'], altMin: 300, altMax: 2500, altitud: '300–2,500 m',
    actividad: 'Diurna; pasa mucho tiempo inmóvil en troncos y rocas', actividadClase: ['diurna'],
    dieta: 'Insectívora: insectos, arañas y otros artrópodos',
    estatusNom: 'No listada (verificar NOM vigente)', estatusUicn: 'Preocupación menor (LC)',
    rasgos: [
      'Lagartija de escamas aquilladas y espinosas, gris o parda con manchas oscuras en el dorso.',
      'Parte inferior clara; los machos adultos muestran manchas azul verdosas en el vientre y la garganta.',
      'Suele quedarse inmóvil en posición vertical sobre troncos, cercas o rocas.'
    ],
    huellas: 'Huellas pequeñas de cinco dedos con garras; excrementos pequeños oscuros con restos de insectos.',
    rasgosCampo: 'Trepa troncos y se asolea en claros. Es común en bosques de encino, pino-encino y riberas.',
    similares: 'Otras lagartijas espinosas del género Sceloporus son muy parecidas; la identificación fina requiere ver escamas y coloración ventral.',
    notas: 'Inofensiva. Anota si estaba en tronco, roca o suelo y el color del vientre si se alcanza a ver.'
  },
  {
    id: 'culebra-chirrionera', nombre: 'Culebra chirrionera', cientifico: 'Masticophis mentovarius', grupo: 'reptil', arte: 'culebra',
    alias: ['chirrionera', 'culebra chirrionera', 'sabanera', 'culebra', 'chirrión'],
    tamanoClase: 'mediano', tamano: '1–1.8 m de largo; cuerpo delgado y cola larga',
    ambientes: ['seco', 'encinar', 'matorral', 'ripario', 'abierto'], altMin: 0, altMax: 2000, altitud: '0–2,000 m',
    actividad: 'Diurna; muy activa y veloz', actividadClase: ['diurna'],
    dieta: 'Carnívora: lagartijas, roedores, aves pequeñas y otras serpientes',
    estatusNom: 'No listada (verificar NOM vigente)', estatusUicn: 'Preocupación menor (LC)',
    rasgos: [
      'Serpiente larga y delgada, de ojos grandes y pupila redonda; coloración parda o gris oliva con manchas más claras.',
      'Parte inferior amarillenta o clara; escamas lisas y brillantes.',
      'Se desplaza muy rápido, a menudo con la cabeza y cuello levantados, y desaparece entre la vegetación.'
    ],
    huellas: 'No deja huellas claras; se registra sobre todo por avistamiento. Exuvia alargada con escamas lisas.',
    rasgosCampo: 'Prefiere bordes de selva seca, matorrales y claros asoleados. No es venenosa, pero puede morder si se intenta sujetar.',
    similares: 'Culebra de agua (Thamnophis) tiene franjas longitudinales claras y es más acuática; culebras del género Coluber/Coluber constrictor son similares y de identificación difícil.',
    notas: 'Inofensiva para humanos; no la manipules. Registra el hábitat y si estaba cazando o soleándose.'
  },
  {
    id: 'culebra-de-agua', nombre: 'Culebra de agua', cientifico: 'Thamnophis cyrtopsis', grupo: 'reptil', arte: 'culebra',
    alias: ['culebra de agua', 'culebra listada', 'tordo', 'culebra'],
    tamanoClase: 'pequeno', tamano: '45–90 cm de largo',
    ambientes: ['ripario', 'encinar', 'templado'], altMin: 500, altMax: 2800, altitud: '500–2,800 m',
    actividad: 'Diurna; busca alimento cerca del agua y entre hierbas', actividadClase: ['diurna'],
    dieta: 'Carnívora: ranas, renacuajos, peces pequeños, lombrices y salamandras',
    estatusNom: 'No listada (verificar NOM vigente)', estatusUicn: 'Preocupación menor (LC)',
    rasgos: [
      'Culebra esbelta con una franja dorsal amarilla o crema bien marcada y dos franjas claras laterales.',
      'Dorso verde oliva o pardo grisáceo; manchas negras a los lados de la franja dorsal.',
      'Cabeza con una mancha oscura en la nuca y ojos grandes.'
    ],
    huellas: 'No deja huellas claras. Se detecta nadando, bajo piedras junto al agua o por exuvias en la orilla.',
    rasgosCampo: 'Muy ligada a arroyos, presas y zonas húmedas con vegetación. Huye rápido hacia el agua al sentirse amenazada.',
    similares: 'Otras culebras de agua del género Thamnophis tienen patrones de franjas distintos; la franja dorsal ancha y las manchas negras nucales ayudan a reconocerla.',
    notas: 'Inofensiva. Indicador de calidad del agua y de ribera. Registra si estaba en el agua o en la orilla.'
  }
];
BIO_ESPECIES.push(...BIO_ESPECIES_REPTILES);

const BIO_INDICIOS = [
  {
    id: 'huella', titulo: 'Huella', icono: '🐾',
    claves: 'Cuenta dedos y busca almohadillas: felinos dejan 4 dedos sin uñas; cánidos y osos muestran uñas. Mide largo y ancho, y revisa si hay uña o cola marcada.',
    tip: 'Fotografía con una escala (moneda, navaja o regla) y toma 2–3 huellas de la misma vereda. Anota el sustrato: barro, arena o polvo.'
  },
  {
    id: 'rasgo', titulo: 'Rasgo y signo', icono: '🪵',
    claves: 'Arañazos en troncos, mordidas, madrigueras, nidos, marcas de frotación o tierra removida. Fíjate en la altura y en si el rastro es reciente.',
    tip: 'Los rasguños de oso suelen ser profundos y paralelos; las marcas de puma son arañazos superficiales y excrementos con pelo. No toques restos sin guantes.'
  },
  {
    id: 'heces', titulo: 'Heces', icono: '💩',
    claves: 'Forma, color y contenido: pelo y huesos sugieren carnívoro; semillas y fibras, omnívoro o herbívoro. El tamaño ayuda a estimar el grupo.',
    tip: 'Registra si son frescas o viejas (brillo, olor, insectos) y su diámetro aproximado. Evita el contacto directo.'
  },
  {
    id: 'restos', titulo: 'Restos', icono: '🦴',
    claves: 'Plumas, piel, huesos, caparazones o cadáveres. La forma y el tamaño de plumas y huesos pueden orientar la especie.',
    tip: 'Toma una foto general y otra de detalle; usa guantes y reporta si el animal murió por atropello, depredación o causas desconocidas.'
  },
  {
    id: 'piel', titulo: 'Piel o exuvia', icono: '🐍',
    claves: 'En serpientes, la exuvia conserva el patrón de escamas y a veces anillos de color. En lagartijas suele salir en fragmentos.',
    tip: 'Extiéndela con cuidado sobre el suelo para contar escamas y ver bandas; anota el lugar exacto donde la encontraste.'
  }
];
