/* =========================================================================
   Rodal · fichas de especies (parte 1: ambientes y aves)
   -------------------------------------------------------------------------
   Contenido curado de apoyo para el personal de campo de la Sierra Madre
   Occidental (Chihuahua, Durango y Sinaloa). Los estatus de conservación son
   orientativos: confirma siempre la NOM-059-SEMARNAT vigente y la Lista Roja
   de la UICN antes de usarlos en informes o trámites oficiales.
   ========================================================================= */
const BIO_AMBIENTES = {
  templado: { label: 'Bosque templado', desc: 'Pino, pino-encino y oyamel en laderas y cañadas, en general de 1,800 a 3,200 m.' },
  encinar: { label: 'Encino y transición', desc: 'Bosque de encino, pino-encino bajo y bosques mixtos, aproximadamente de 1,200 a 2,300 m.' },
  seco: { label: 'Selva seca', desc: 'Selva baja caducifolia y bosque tropical subcaducifolio, de 0 a 1,300 m.' },
  matorral: { label: 'Matorral y pastizal', desc: 'Matorral xerófilo, pastizal y planicies abiertas, de 1,000 a 2,200 m.' },
  ripario: { label: 'Ribera y agua', desc: 'Arroyos, ríos, presas, bordes de vegetación riparia y galería.' },
  abierto: { label: 'Áreas abiertas', desc: 'Claros, bordes de cultivo, caminos y pastizales inducidos.' }
};

const BIO_ESPECIES = [
  /* ------------------------------ Aves ------------------------------ */
  {
    id: 'guajolote-silvestre', nombre: 'Guajolote silvestre', cientifico: 'Meleagris gallopavo', grupo: 'ave', arte: 'guajolote',
    alias: ['guajolote', 'pavo silvestre', 'gallina de monte', 'cócono'],
    tamanoClase: 'grande', tamano: '90–120 cm de largo; macho 5–10 kg, hembra 3–5 kg',
    ambientes: ['templado', 'encinar', 'ripario'], altMin: 1000, altMax: 3100, altitud: '1,000–3,100 m',
    actividad: 'Diurna; gregaria fuera de la temporada de celo', actividadClase: ['diurna'],
    dieta: 'Omnívora: bellotas, semillas, frutos, insectos y brotes tiernos',
    estatusNom: 'Sujeta a protección especial (Pr)', estatusUicn: 'Preocupación menor (LC)',
    rasgos: [
      'Cuerpo robusto, cabeza desnuda azulada y carúncula roja sobre el pico; patas largas y fuertes.',
      'Macho con plumas eréctiles en el pecho y cabeza grande; la hembra es más pequeña y opaca.',
      'Vuelo explosivo y corto desde el suelo; suele planear hacia una rama alta al sentirse observado.'
    ],
    huellas: 'Huella grande de tres dedos con uñas marcadas (10–14 cm). Heces cilíndricas oscuras con restos de semillas y bellotas; plumas barredas en dormideros.',
    rasgosCampo: 'Se refugia en árboles altos para dormir; en otoño e invierno forma grupos. El macho emite un “gobble” potente al amanecer.',
    similares: 'Ninguna ave nativa de tamaño parecido en la región; el guajolote doméstico es más pesado y tiene cola distinta.',
    notas: 'Indicador de bosques maduros con bellotas y cobertura arbórea alta. Registra número de individuos, sexo y si había juveniles.'
  },
  {
    id: 'trogon-elegante', nombre: 'Trogón elegante', cientifico: 'Trogon elegans', grupo: 'ave', arte: 'trogon',
    alias: ['trogón', 'trogon', 'coa', 'pájaro bandera'],
    tamanoClase: 'mediano', tamano: '25–30 cm de largo, incluida la cola',
    ambientes: ['encinar', 'templado', 'seco', 'ripario'], altMin: 600, altMax: 2300, altitud: '600–2,300 m',
    actividad: 'Diurna; posado e inmóvil en el dosel medio', actividadClase: ['diurna'],
    dieta: 'Frugívora e insectívora: bayas, frutos de encino y pequeños insectos',
    estatusNom: 'No listada (verificar NOM vigente)', estatusUicn: 'Preocupación menor (LC)',
    rasgos: [
      'Macho verde metálico en el dorso con vientre rojo intenso; hembra parda con barras finas.',
      'Cola larga con barras negras y puntas blancas; parte inferior de la cola blanca.',
      'Pico amarillo corto y robusto; ojo oscuro rodeado de anillo anaranjado o rojizo.'
    ],
    huellas: 'Rara vez se ven huellas. Indicios: plumas verdes iridiscentes o rojas caídas y restos de bayas bajo árboles fructificados. Canto monótono “coa-coa”.',
    rasgosCampo: 'Percha quieto en ramas horizontales del sotobosque alto. Responde al canto grabado o a la imitación.',
    similares: 'Quetzal (Pharomachrus mocinno), mucho más grande, con penacho y cola larguísima; no se distribuye en esta región.',
    notas: 'Propio de cañadas húmedas con encinos y árboles frutales. Su presencia sugiere buena conectividad del dosel.'
  },
  {
    id: 'carpintero-bellotero', nombre: 'Carpintero bellotero', cientifico: 'Melanerpes formicivorus', grupo: 'ave', arte: 'carpintero',
    alias: ['carpintero', 'carpintero arlequín', 'pájaro carpintero'],
    tamanoClase: 'pequeno', tamano: '20–23 cm de largo',
    ambientes: ['templado', 'encinar'], altMin: 1000, altMax: 3000, altitud: '1,000–3,000 m',
    actividad: 'Diurna; vive en grupos familiares ruidosos', actividadClase: ['diurna'],
    dieta: 'Bellotas, insectos, savia y algunos frutos',
    estatusNom: 'No listada (verificar NOM vigente)', estatusUicn: 'Preocupación menor (LC)',
    rasgos: [
      'Dorso negro con manchas blancas; cara blanca, corona roja en el macho y negra con rojo escaso en la hembra.',
      'Pecho negro con una mancha amarilla o crema en la nuca; vientre blanco.',
      'Vuelo ondulado; tamborileo rápido y llamado nasal áspero.'
    ],
    huellas: 'Agujeros pequeños y redondos excavados en troncos y encinos donde almacena bellotas (granero). Corteza picada y plumas negras/blancas.',
    rasgosCampo: 'Casi siempre cerca de encinos con bellotas. Puede formar colonias con varios nidos en un mismo árbol.',
    similares: 'Otros carpinteros del género Melanerpes son más pequeños o tienen vientre rojizo; el patrón de cara blanca con corona roja es distintivo.',
    notas: 'Especie clave del bosque de encino: sus graneros benefician a otras aves y mamíferos. Anota si hay graneros activos.'
  },
  {
    id: 'buho-cornudo', nombre: 'Búho cornudo', cientifico: 'Bubo virginianus', grupo: 'ave', arte: 'buho',
    alias: ['búho', 'buho', 'tecolote', 'búho grande'],
    tamanoClase: 'mediano', tamano: '45–55 cm de largo; envergadura de 90–150 cm',
    ambientes: ['templado', 'encinar', 'matorral', 'ripario', 'abierto'], altMin: 0, altMax: 3300, altitud: '0–3,300 m',
    actividad: 'Nocturna y crepuscular; caza al anochecer y antes del amanecer', actividadClase: ['nocturna', 'crepuscular'],
    dieta: 'Carnívora: roedores, liebres, aves medianas, lagartijas e insectos grandes',
    estatusNom: 'No listada (verificar NOM vigente)', estatusUicn: 'Preocupación menor (LC)',
    rasgos: [
      'Gran búho de penachos (“orejas”) prominentes, ojos amarillos y disco facial claro.',
      'Plumaje moteado gris-pardo con barrado oscuro; garganta blanca conspicua.',
      'Canto profundo y resonante “¡juu, juu-juu!” en series; se escucha a varios cientos de metros.'
    ],
    huellas: 'Huellas con tres dedos anteriores y uno posterior, a menudo con plumas alrededor. Regurgita egagrópilas con pelo y huesos bajo dormideros.',
    rasgosCampo: 'De día descansa inmóvil en ramas densas junto al tronco o en riscos. Los penachos no son orejas: son plumas erectiles.',
    similares: 'Búho moteado (Strix occidentalis) y búhos del género Megascops son más pequeños y sin penachos largos.',
    notas: 'Controla poblaciones de roedores. No lo molestes en el dormidero; registra solo el canto o avistamiento.'
  },
  {
    id: 'halcon-cola-roja', nombre: 'Halcón cola roja', cientifico: 'Buteo jamaicensis', grupo: 'ave', arte: 'halcon',
    alias: ['halcón', 'halcon', 'aguililla cola roja', 'gavilán cola roja'],
    tamanoClase: 'mediano', tamano: '45–58 cm de largo; envergadura de 110–140 cm',
    ambientes: ['templado', 'encinar', 'matorral', 'abierto', 'ripario'], altMin: 0, altMax: 3500, altitud: '0–3,500 m',
    actividad: 'Diurna; planea en círculos o vigila desde perchas altas', actividadClase: ['diurna'],
    dieta: 'Carnívora: ratones, topillos, liebres, lagartijas, culebras e insectos',
    estatusNom: 'No listada (verificar NOM vigente)', estatusUicn: 'Preocupación menor (LC)',
    rasgos: [
      'Aguililla robusta de alas anchas y redondeadas; cola rojiza vista desde arriba, con banda subterminal oscura.',
      'Parte inferior clara con una banda oscura en el vientre y barras finas; gran variación de color entre individuos.',
      'Grito agudo y descendente “kiiirrr” mientras planea.'
    ],
    huellas: 'Huellas con garras fuertes y dedos con almohadillas ásperas; egagrópilas redondeadas con pelo y huesos. Plumas de vuelo anchas en el suelo.',
    rasgosCampo: 'Suele posarse en postes, árboles muertos y bordes de caminos. Planea aprovechando corrientes térmicas hacia el mediodía.',
    similares: 'Aguililla aura (Cathartes aura) tiene cabeza roja desnuda; halcón peregrino es más estilizado y con bigote negro.',
    notas: 'No lo confundas con águila real. Registra si está perchado o planeando y la altura aproximada de vuelo.'
  },
  {
    id: 'correcaminos-norteno', nombre: 'Correcaminos norteño', cientifico: 'Geococcyx californianus', grupo: 'ave', arte: 'correcaminos',
    alias: ['correcaminos', 'paisano', 'corredor del camino'],
    tamanoClase: 'mediano', tamano: '50–60 cm de largo, incluida la cola larga',
    ambientes: ['matorral', 'seco', 'abierto', 'encinar'], altMin: 0, altMax: 2200, altitud: '0–2,200 m',
    actividad: 'Diurna; prefiere correr y caminar a volar', actividadClase: ['diurna'],
    dieta: 'Carnívora e insectívora: insectos, lagartijas, serpientes pequeñas, roedores y frutos',
    estatusNom: 'No listada (verificar NOM vigente)', estatusUicn: 'Preocupación menor (LC)',
    rasgos: [
      'Ave esbelta de patas largas, cola larga con puntas blancas y cresta despeinada.',
      'Plumaje pardo-oliva con rayas oscuras; pico largo y robusto ligeramente curvado.',
      'Corre por caminos y veredas con la cabeza y cola erguidas; vuela poco y en planeos cortos.'
    ],
    huellas: 'Huellas de tres dedos con dos hacia adelante y uno hacia atrás, claras en suelo polvoriento. Plumas rayadas y egagrópilas con restos de insectos.',
    rasgosCampo: 'Frecuente en orillas de caminos, matorrales y bordes de bosque. Su presencia no depende de bosque cerrado.',
    similares: 'Cualquier otra ave de hábitos terrestres en la región es más pequeña o no corre de esta forma.',
    notas: 'Especie común en zonas abiertas y degradadas. Útil como indicador de hábitats secos y bordes.'
  },
  {
    id: 'paloma-de-collar', nombre: 'Paloma de collar', cientifico: 'Patagioenas fasciata', grupo: 'ave', arte: 'paloma',
    alias: ['paloma', 'paloma collareja', 'paloma de collar norteña'],
    tamanoClase: 'mediano', tamano: '30–36 cm de largo',
    ambientes: ['templado', 'encinar', 'ripario'], altMin: 700, altMax: 3300, altitud: '700–3,300 m',
    actividad: 'Diurna; forma bandadas al alimentarse y al moverse entre bosques', actividadClase: ['diurna'],
    dieta: 'Frugívora y granívora: bellotas, semillas, bayas y frutos silvestres',
    estatusNom: 'No listada (verificar NOM vigente)', estatusUicn: 'Preocupación menor (LC)',
    rasgos: [
      'Paloma robusta gris-pizarra con cabeza algo más oscura y nuca clara.',
      'Collar blanquecino o crema incompleto en la nuca y una banda oscura en la cola.',
      'Vuelo directo y potente; llamado grave y repetido “u-u-u” o “hoo-hoo”.'
    ],
    huellas: 'Huellas de tres dedos con uñas cortas; heces blancuzcas o verdosas bajo árboles frutales y dormideros. Plumas grises con punta clara.',
    rasgosCampo: 'Se alimenta en el dosel y baja a bebederos o arroyos por la mañana. Vuela en grupos desde los dormideros.',
    similares: 'Paloma huilota (Zenaida macroura) es más pequeña, con cola larga y sin collar blanco en la nuca.',
    notas: 'Depende de bosques con bellotas y agua. Anota el tamaño del grupo y si estaba en dormidero.'
  },
  {
    id: 'chara-verde', nombre: 'Chara verde', cientifico: 'Cyanocorax yncas', grupo: 'ave', arte: 'chara',
    alias: ['chara', 'urraca verde', 'pájaro verde', 'quexque'],
    tamanoClase: 'mediano', tamano: '30–35 cm de largo, incluida la cola',
    ambientes: ['templado', 'encinar', 'seco', 'ripario'], altMin: 300, altMax: 2600, altitud: '300–2,600 m',
    actividad: 'Diurna; social en grupos familiares ruidosos', actividadClase: ['diurna'],
    dieta: 'Omnívora: insectos, frutos, bellotas, invertebrados y pequeños vertebrados',
    estatusNom: 'No listada (verificar NOM vigente)', estatusUicn: 'Preocupación menor (LC)',
    rasgos: [
      'Cuerpo verde brillante, vientre amarillo intenso y cara negra con corona azulada o violeta.',
      'Cola larga verde con punta amarilla; pico negro y fuerte.',
      'Muy ruidosa, con llamados ásperos y variados; casi siempre en grupos de 4 a 12 individuos.'
    ],
    huellas: 'Plumas verdes y amarillas bajo árboles donde forrajea. Restos de frutos e insectos. Es más fácil detectarla por el escándalo del grupo que por huellas.',
    rasgosCampo: 'Asociada a bordes de bosque, cañadas y huertos. Es audaz y puede acercarse a sitios de comida.',
    similares: 'Chara pecho gris (Cyanocorax formosus) es gris por debajo y más grande; urraca copetona (Calocitta formosa) es azul y blanca con cresta.',
    notas: 'Confirma la identificación por el vientre amarillo y el grupo ruidoso. No la confundas con el quetzal.'
  }
];
