/* =========================================================================
   Rodal · acervo geográfico de la Sierra Madre Occidental
   -------------------------------------------------------------------------
   Pisos altitudinales, regiones y áreas naturales protegidas de referencia,
   cuencas hidrográficas y recuadros estatales aproximados para orientar la
   lectura del paisaje en Chihuahua, Durango y Sinaloa. La delimitación de
   las ANP y los rangos de especies son orientativos: confirma con CONANP,
   CONABIO y las autoridades ambientales estatales.
   ========================================================================= */
const BIO_ESTADOS = [
  { id: 'chihuahua', nombre: 'Chihuahua', abbr: 'CHIH', latMin: 25.5, latMax: 31.8, lngMin: -109.1, lngMax: -103.1,
    region: 'Sierra Tarahumara, Cumbres de Majalca, Janos y valles del centro-norte', nota: 'Recuadro aproximado; el límite estatal no es rectangular.' },
  { id: 'durango', nombre: 'Durango', abbr: 'DGO', latMin: 22.3, latMax: 26.9, lngMin: -107.2, lngMax: -102.4,
    region: 'Sierra Madre Occidental, La Michilía, Mexiquillo y valles del Guadiana', nota: 'Recuadro aproximado; el límite estatal no es rectangular.' },
  { id: 'sinaloa', nombre: 'Sinaloa', abbr: 'SIN', latMin: 22.5, latMax: 27.0, lngMin: -109.5, lngMax: -105.3,
    region: 'Sierras y valles costeros, Meseta de Cacaxtla y pie de la Sierra Madre', nota: 'Recuadro aproximado; el límite estatal no es rectangular.' }
];

const BIO_PISOS = [
  {
    id: 'piso-0-600', rango: '0–600 m', titulo: 'Selva baja caducifolia y matorral espinoso',
    estados: 'Sinaloa, cañadas bajas de Durango y Chihuahua', ambientes: ['seco', 'ripario'], altMin: 0, altMax: 600,
    vegetacion: 'Selva baja caducifolia, cardonal, matorral espinoso y vegetación riparia en arroyos. Gran parte de la cubierta original está transformada en agricultura y potreros.',
    especies: ['jabali', 'coati', 'puma', 'coralillo', 'culebra-chirrionera', 'lagartija-collar', 'zorra-gris', 'coyote'],
    nota: 'Época seca muy marcada: muchas especies arbóreas pierden la hoja. Los arroyos son corredores clave de fauna.'
  },
  {
    id: 'piso-600-1200', rango: '600–1,200 m', titulo: 'Selva seca, encino bajo y cañadas',
    estados: 'Sinaloa, sur de Sonora, cañadas de Chihuahua y Durango', ambientes: ['seco', 'encinar', 'ripario'], altMin: 600, altMax: 1200,
    vegetacion: 'Selva baja caducifolia con encinos, bosque tropical subcaducifolio en cañadas húmedas y sabino o álamo en ríos.',
    especies: ['trogon-elegante', 'jabali', 'coati', 'puma', 'coralillo', 'culebra-chirrionera', 'culebra-de-agua', 'lagartija-collar', 'paloma-de-collar', 'chara-verde', 'correcaminos-norteno'],
    nota: 'Franja de transición hacia el bosque templado. Las cañadas húmedas albergan especies de afinidad tropical.'
  },
  {
    id: 'piso-1200-1800', rango: '1,200–1,800 m', titulo: 'Bosque de encino y pino-encino bajo',
    estados: 'Chihuahua, Durango y Sierra de Sinaloa', ambientes: ['encinar', 'templado', 'ripario'], altMin: 1200, altMax: 1800,
    vegetacion: 'Bosque de encino (Quercus), pino-encino bajo con pinos piñoneros y jaliscano, y bosque de galería en arroyos.',
    especies: ['guajolote-silvestre', 'venado-cola-blanca', 'venado-bura', 'puma', 'oso-negro', 'trogon-elegante', 'chara-verde', 'carpintero-bellotero', 'vibora-cascabel', 'coyote', 'zorra-gris', 'liebre-california', 'ardilla-arizonensis'],
    nota: 'Bosques de encino con bellotas son clave para guajolote, ardilla y oso negro en otoño.'
  },
  {
    id: 'piso-1800-2500', rango: '1,800–2,500 m', titulo: 'Bosque de pino y pino-encino',
    estados: 'Sierra Madre Occidental en los tres estados', ambientes: ['templado', 'encinar', 'ripario'], altMin: 1800, altMax: 2500,
    vegetacion: 'Bosques de Pinus (pino real, pino triste, pino amarillo), mezclados con encino, madroño y manzanita. Es el piso forestal con mayor aprovechamiento maderable.',
    especies: ['oso-negro', 'puma', 'guajolote-silvestre', 'venado-cola-blanca', 'coyote', 'zorra-gris', 'trogon-elegante', 'carpintero-bellotero', 'buho-cornudo', 'halcon-cola-roja', 'ardilla-arizonensis', 'chara-verde', 'vibora-cascabel'],
    nota: 'Zona típica de marqueo. Los rodales maduros con bellotas y árboles muertos en pie favorecen la fauna.'
  },
  {
    id: 'piso-2500-3200', rango: '2,500–3,200 m', titulo: 'Bosque de pino de altura y oyamel',
    estados: 'Cumbres altas de Chihuahua y Durango', ambientes: ['templado', 'ripario'], altMin: 2500, altMax: 3200,
    vegetacion: 'Pinos de altura (Pinus hartwegii y otros), oyamel (Abies) en cañadas húmedas y bosque achaparrado cerca de las cimas.',
    especies: ['oso-negro', 'puma', 'guajolote-silvestre', 'venado-cola-blanca', 'venado-bura', 'buho-cornudo', 'halcon-cola-roja', 'carpintero-bellotero', 'ardilla-arizonensis', 'lobo-mexicano'],
    nota: 'Los inviernos son fríos y nevados. El lobo mexicano se asocia a bosques de pino-encino alteños, aunque su presencia es rara.'
  },
  {
    id: 'piso-3200', rango: 'Más de 3,200 m', titulo: 'Pastizal de cima y afloramientos rocosos',
    estados: 'Cimas y partesaguas de Chihuahua y Durango', ambientes: ['matorral', 'abierto', 'templado'], altMin: 3200, altMax: 4200,
    vegetacion: 'Pastizal alpino, musgos y líquenes, vegetación rupícola y bosquecillos achaparrados. Suelos delgados y fuertes vientos.',
    especies: ['venado-bura', 'coyote', 'liebre-california', 'halcon-cola-roja', 'buho-cornudo', 'puma', 'zorra-gris'],
    nota: 'Paisaje abierto de altura. Las huellas se conservan bien en suelo húmedo; el viento borra rápidamente los rastros.'
  }
];

const BIO_CUENCAS = [
  { id: 'bravo-conchos', nombre: 'Río Bravo–Conchos', estados: 'Chihuahua, Durango (escurrimientos)', desembocadura: 'Golfo de México (océano Atlántico)', region: 'Norte de Chihuahua y centro del estado',
    desc: 'El Conchos nace en la Sierra Tarahumara y recibe al San Pedro, Florido, Balleza y otros afluentes; es la principal cuenca del norte de México y desemboca en el Bravo. Incluye presas como La Boquilla y Luis L. León.' },
  { id: 'yaqui', nombre: 'Río Yaqui', estados: 'Chihuahua, Sonora', desembocadura: 'Golfo de California', region: 'Sierra Tarahumara occidental',
    desc: 'Nace en las sierras de Chihuahua y se forma por la unión de los ríos Papigochic, Sirupa y Aros, entre otros. Drena las laderas occidentales de la Sierra Madre hacia Sonora.' },
  { id: 'mayo', nombre: 'Río Mayo', estados: 'Chihuahua, Sonora', desembocadura: 'Golfo de California', region: 'Suroeste de Chihuahua y sur de Sonora',
    desc: 'Recorre cañadas de la Sierra Tarahumara y el valle de Álamos. Sus afluentes nacen en bosques de pino-encino y forman corredores riparios importantes.' },
  { id: 'fuerte', nombre: 'Río Fuerte', estados: 'Chihuahua, Sinaloa', desembocadura: 'Golfo de California', region: 'Barrancas del Cobre y norte de Sinaloa',
    desc: 'Se forma por la unión del río Verde y el Urique, junto con el Batopilas y otros afluentes de las Barrancas del Cobre. Es una de las cuencas más profundas y caudalosas de la vertiente del Pacífico.' },
  { id: 'sinaloa', nombre: 'Río Sinaloa', estados: 'Sinaloa, Chihuahua (cabeceras)', desembocadura: 'Golfo de California', region: 'Noroeste de Sinaloa',
    desc: 'Nace en la Sierra Madre Occidental y recorre los municipios de Sinaloa y Guasave. Sus cabeceras de montaña conectan bosques templados con selva seca.' },
  { id: 'culiacan', nombre: 'Río Culiacán', estados: 'Sinaloa, Durango (cabeceras)', desembocadura: 'Golfo de California', region: 'Centro de Sinaloa',
    desc: 'Formado por los ríos Humaya y Tamazula, que bajan de la Sierra Madre Occidental. La presa Sanalona regula parte de su caudal.' },
  { id: 'san-pedro', nombre: 'Río San Pedro Mezquital', estados: 'Durango, Nayarit, Zacatecas', desembocadura: 'Golfo de California (marismas de Nayarit)', region: 'Sur de Durango y Sierra Madre Occidental',
    desc: 'Nace en la Sierra de Durango y atraviesa la Sierra Madre hasta Nayarit. Es uno de los ríos más largos de la vertiente del Pacífico y mantiene bosques de galería.' },
  { id: 'nazas', nombre: 'Río Nazas', estados: 'Durango, Coahuila', desembocadura: 'Cuenca endorreica (Laguna de Mayrán, Coahuila)', region: 'Centro y oriente de Durango',
    desc: 'Nace en la Sierra Madre Occidental y riega la Comarca Lagunera. No desemboca en el mar; su caudal se regula con presas como Lázaro Cárdenas y Francisco Zarco.' },
  { id: 'aguanaval', nombre: 'Río Aguanaval', estados: 'Durango, Zacatecas, Coahuila', desembocadura: 'Cuenca endorreica (Laguna de Viesca, Coahuila)', region: 'Sur-sureste de Durango',
    desc: 'Recorre el sur de Durango y Zacatecas. Su caudal es menor y muy variable; forma parte de las cuencas endorreicas del norte de México.' }
];

const BIO_REGIONES = [
  {
    id: 'tarahumara', nombre: 'Sierra Tarahumara y Barrancas del Cobre', tipo: 'Región fisiográfica', estado: 'Chihuahua',
    altitud: '500–3,200 m', municipios: 'Urique, Batopilas, Bocoyna, Guachochi, Carichí, Creel, Guazapares',
    ambientes: ['templado', 'encinar', 'seco', 'ripario'],
    especies: ['trogon-elegante', 'oso-negro', 'guajolote-silvestre', 'puma', 'chara-verde', 'vibora-cascabel', 'jabali'],
    desc: 'Sistema de cañadas profundas (Urique, Batopilas, Sinforosa y Copper Canyon) con un gradiente altitudinal extremo: de selva seca en el fondo a bosque de pino y oyamel en las cimas. Es el corazón de la Sierra Madre Occidental en Chihuahua.',
    nota: 'La conectividad depende de las cañadas y de los corredores riparios. Las pendientes fuertes limitan el aprovechamiento y favorecen bosques de protección.'
  },
  {
    id: 'majalca', nombre: 'Parque Nacional Cumbres de Majalca', tipo: 'Parque Nacional', estado: 'Chihuahua',
    altitud: '2,000–2,600 m', municipios: 'Chihuahua (municipio), cerca de Ciudad Chihuahua',
    ambientes: ['templado', 'encinar', 'ripario'],
    especies: ['oso-negro', 'puma', 'venado-cola-blanca', 'carpintero-bellotero', 'buho-cornudo', 'ardilla-arizonensis'],
    desc: 'Bosques de pino-encino y pino ponderosa sobre rocas volcánicas, con formaciones rocosas características. Es un área natural protegida emblemática del centro de Chihuahua.',
    nota: 'Área protegida federal. Confirma horarios, senderos y regulación de visitantes con CONANP antes de programar recorridos.'
  },
  {
    id: 'basaseachic', nombre: 'Parque Nacional Basaseachic', tipo: 'Parque Nacional', estado: 'Chihuahua',
    altitud: '1,800–2,500 m', municipios: 'Ocampo, cerca del límite con Sonora',
    ambientes: ['templado', 'encinar', 'ripario'],
    especies: ['trogon-elegante', 'guajolote-silvestre', 'chara-verde', 'carpintero-bellotero', 'puma', 'oso-negro'],
    desc: 'Protege la cascada de Basaseachic y cañadas con bosques de pino-encino y vegetación riparia húmeda. Es un punto de contacto entre la Sierra Tarahumara y los bosques de Sonora.',
    nota: 'La cascada se aprecia según temporada de lluvias. No salgas de los senderos señalados; las cañadas son resbaladizas.'
  },
  {
    id: 'janos', nombre: 'Reserva de la Biosfera Janos', tipo: 'Reserva de la Biosfera', estado: 'Chihuahua',
    altitud: '1,300–1,800 m', municipios: 'Janos, Ascensión',
    ambientes: ['matorral', 'abierto', 'ripario'],
    especies: ['lobo-mexicano', 'venado-bura', 'liebre-california', 'coyote', 'tejon', 'correcaminos-norteno'],
    desc: 'Pastizales y matorrales xerófilos del noroeste de Chihuahua, con praderas de pasto navajita y sitios de reintroducción del lobo mexicano. Incluye humedales y ojos de agua de gran valor.',
    nota: 'Área clave para el lobo mexicano. Evita acercarte a sitios de manejo o jaulas de aclimatación; reporta avistamientos al personal de la reserva.'
  },
  {
    id: 'campo-verde', nombre: 'Área de Protección de Recursos Forestales Campo Verde', tipo: 'APRF', estado: 'Chihuahua',
    altitud: '2,200–2,900 m', municipios: 'Madera, Casas Grandes',
    ambientes: ['templado', 'encinar'],
    especies: ['oso-negro', 'guajolote-silvestre', 'puma', 'venado-cola-blanca', 'ardilla-arizonensis', 'carpintero-bellotero'],
    desc: 'Bosques de pino, pino-encino y oyamel en la Sierra Madre Occidental, con alta diversidad de aves y mamíferos. Es una de las áreas forestales mejor conservadas del norte de Chihuahua.',
    nota: 'Zona de aprovechamiento forestal y conservación. Respeta los caminos, brechas y señalización de las brigadas.'
  },
  {
    id: 'michilia', nombre: 'Reserva de la Biosfera La Michilía', tipo: 'Reserva de la Biosfera', estado: 'Durango',
    altitud: '2,300–2,900 m', municipios: 'Súchil, Durango',
    ambientes: ['templado', 'encinar', 'matorral'],
    especies: ['lobo-mexicano', 'oso-negro', 'venado-cola-blanca', 'puma', 'carpintero-bellotero', 'buho-cornudo'],
    desc: 'Bosques de pino-encino y pastizales de montaña en la Sierra Madre Occidental de Durango. Es un sitio histórico de investigación ecológica y de manejo de vida silvestre.',
    nota: 'Área protegida federal. La presencia de lobo mexicano es parte de proyectos de recuperación; sigue las indicaciones del personal de la reserva.'
  },
  {
    id: 'mexiquillo', nombre: 'Sierra de Mexiquillo y El Tecuán', tipo: 'Región de montaña y parques estatales', estado: 'Durango',
    altitud: '1,800–2,800 m', municipios: 'Pueblo Nuevo, Durango',
    ambientes: ['templado', 'encinar', 'ripario'],
    especies: ['trogon-elegante', 'oso-negro', 'guajolote-silvestre', 'chara-verde', 'puma', 'carpintero-bellotero'],
    desc: 'Bosques de pino-encino, cañadas con cascadas y formaciones rocosas. Mexiquillo es conocido por sus cascadas y paisajes de la Sierra Madre; El Tecuán por sus bosques y cuerpos de agua.',
    nota: 'Zona turística y de conservación estatal. Verifica el estatus y las reglas de acceso vigentes antes de recorrer.'
  },
  {
    id: 'cacaxtla', nombre: 'Meseta de Cacaxtla', tipo: 'Área natural protegida federal', estado: 'Sinaloa',
    altitud: '0–800 m', municipios: 'San Ignacio, Mazatlán, Concordia',
    ambientes: ['seco', 'ripario'],
    especies: ['jabali', 'coati', 'puma', 'coralillo', 'culebra-chirrionera', 'vibora-cascabel', 'zorra-gris', 'lagartija-collar'],
    desc: 'Meseta y laderas con selva baja caducifolia, selva mediana subcaducifolia y manglares en la franja costera. Es un punto de contacto entre la Sierra Madre Occidental y el Pacífico.',
    nota: 'Confirma la categoría y los límites vigentes con CONANP. Evita transitar la meseta en horas de máximo calor.'
  },
  {
    id: 'sinaloa-sierras', nombre: 'Sierras y valles de Sinaloa', tipo: 'Región fisiográfica', estado: 'Sinaloa',
    altitud: '0–2,300 m', municipios: 'Culiacán, Badiraguato, Cosalá, Rosario, Concordia, Mocorito',
    ambientes: ['seco', 'encinar', 'templado', 'ripario'],
    especies: ['trogon-elegante', 'jabali', 'coati', 'puma', 'coralillo', 'guajolote-silvestre', 'chara-verde', 'paloma-de-collar'],
    desc: 'Pie de monte y sierras bajas con selva seca, bosque de encino y transiciones a pino-encino. Los ríos que bajan de la Sierra Madre forman valles agrícolas y corredores de vegetación riparia.',
    nota: 'La estacionalidad de lluvias marca la disponibilidad de agua y frutos. Los bordes de selva seca son buenos sitios para huellas.'
  }
];

const BIO_UTM_NOTA = 'En Chihuahua y Durango casi todo el territorio se ubica en la zona UTM 13N; en Sinaloa, las tierras al poniente del meridiano 108° W usan la zona 12N y las del oriente, la 13N. El meridiano 108° W es el límite entre ambas zonas. Verifica siempre el datum: estos cálculos usan WGS84.';
