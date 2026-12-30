'use strict';

/* =========================================================================
   Rodal · Marqueo forestal
   Adaptación web (PWA) del flujo descrito en el video "El SiMarFor, una
   herramienta tecnológica innovadora para el marqueo forestal"
   (Academia Nacional de Ciencias Forestales · https://youtu.be/cwfifr8s7Gw)

   Funciona 100 % sin conexión: los datos viven en el dispositivo.
   ========================================================================= */

const LS_KEY = 'rodal.marqueo.v1';
const CLOUD_KEY = 'rodal.cloud.v1';
const CLOUD_BASE_KEY = 'rodal.cloudbase.v1';
const DEVICE_KEY = 'rodal.device.v1';
const ACCESS_KEY = 'rodal.acceso.v1';
const ACCESS_SESSION_KEY = 'rodal.sesion.v1';
const ACCESS_SEEN_KEY = 'rodal.acceso.primero';
const IDB_NAME = 'rodal-almacen';
const IDB_STORE = 'estado';
const IDB_STATE_KEY = 'actual';
const IDB_META_KEY = 'rodal.idbmeta.v1';
const DEFAULT_ACCESS = { usuario: 'admin', clave: 'marqueo1' };

const GRUPOS_BASE = [
  { id: 'pino',   nombre: 'Pino',         coef: 0.50, color: '#2f7d4f' },
  { id: 'oconif', nombre: 'Otras coníf.', coef: 0.46, color: '#3f7191' },
  { id: 'hojosa', nombre: 'Hojosas',      coef: 0.42, color: '#a5762a' }
];

const PRODUCTOS_BASE = [
  { nombre: 'Celulosa', min: 0,  max: 19.999 },
  { nombre: 'Sierra',   min: 20, max: 39.999 },
  { nombre: 'Chapa',    min: 40, max: 9999 }
];

const DEFAULT_CONFIG = {
  diametros: [10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60],
  alturas: [5, 10, 15, 20, 25],
  grupos: GRUPOS_BASE,
  productos: PRODUCTOS_BASE,
  noTurno: false
};

/* Catálogo SiBiFor: estados piloto y referencia de UMAFOR documentadas en el
   manual CONAFOR (2018). Las ecuaciones completas por UMAFOR viven en el
   CD-ROM anexo; la app permite capturarlas y calcular con ellas. */
const SIBIFOR_TIPOS = {
  volumen: { label: 'Volumen', desc: 'Schumacher-Hall · vrtacc, vramascc y vtacc' },
  ahusamiento: { label: 'Ahusamiento-volumen', desc: 'Fang et al. (2000) · perfil compatible' },
  sitio: { label: 'Índice de sitio', desc: 'GADA Chapman-Richards · altura dominante' }
};
const SIBIFOR_PILOTO = ['08', '10', '25'];
const SIBIFOR_ESTADOS = [
  { c: '01', n: 'Aguascalientes' }, { c: '02', n: 'Baja California' },
  { c: '03', n: 'Baja California Sur' }, { c: '04', n: 'Campeche' },
  { c: '05', n: 'Coahuila' }, { c: '06', n: 'Colima' },
  { c: '07', n: 'Chiapas' }, { c: '08', n: 'Chihuahua' },
  { c: '09', n: 'Ciudad de México' }, { c: '10', n: 'Durango' },
  { c: '11', n: 'Guanajuato' }, { c: '12', n: 'Guerrero' },
  { c: '13', n: 'Hidalgo' }, { c: '14', n: 'Jalisco' },
  { c: '15', n: 'Estado de México' }, { c: '16', n: 'Michoacán' },
  { c: '17', n: 'Morelos' }, { c: '18', n: 'Nayarit' },
  { c: '19', n: 'Nuevo León' }, { c: '20', n: 'Oaxaca' },
  { c: '21', n: 'Puebla' }, { c: '22', n: 'Querétaro' },
  { c: '23', n: 'Quintana Roo' }, { c: '24', n: 'San Luis Potosí' },
  { c: '25', n: 'Sinaloa' }, { c: '26', n: 'Sonora' },
  { c: '27', n: 'Tabasco' }, { c: '28', n: 'Tamaulipas' },
  { c: '29', n: 'Tlaxcala' }, { c: '30', n: 'Veracruz' },
  { c: '31', n: 'Yucatán' }, { c: '32', n: 'Zacatecas' }
];
const SIBIFOR_UMAFOR_REF = { '0801': 'Casas Grandes', '0808': 'Guadalupe y Calvo' };

const ICON = {
  tree: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.8 6.2 11h11.6L12 2.8Z"/><path d="M12 8.6 7.6 15h8.8L12 8.6Z"/><path d="M12 15v6.2"/><path d="M8.4 21.2h7.2"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6.6A2.6 2.6 0 0 0 9.4 4H4v14h5.4A2.6 2.6 0 0 1 12 20.6"/><path d="M12 6.6A2.6 2.6 0 0 1 14.6 4H20v14h-5.4A2.6 2.6 0 0 0 12 20.6"/><path d="M12 6.6v14"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.1"/><path d="M19.4 13.5a7.6 7.6 0 0 0 0-3l2-1.5-2-3.4-2.3 1a7.7 7.7 0 0 0-2.6-1.5L14 2.5h-4l-.5 2.6A7.7 7.7 0 0 0 6.9 6.6l-2.3-1-2 3.4 2 1.5a7.6 7.6 0 0 0 0 3l-2 1.5 2 3.4 2.3-1a7.7 7.7 0 0 0 2.6 1.5l.5 2.6h4l.5-2.6a7.7 7.7 0 0 0 2.6-1.5l2.3 1 2-3.4-2-1.5Z"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4l10.3-10.3a2.1 2.1 0 0 0-3-3L5 17v3Z"/><path d="M13.5 6.5l3 3"/></svg>',
  undo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 7 4 12l5 5"/><path d="M4 12h9.5a5.5 5.5 0 0 1 0 11H11"/></svg>',
  chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16"/><path d="M9 7V4.5h6V7"/><path d="M6.5 7l.8 13h9.4l.8-13"/><path d="M10 11v5M14 11v5"/></svg>',
  down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11"/><path d="m7.5 10.5 4.5 4.5 4.5-4.5"/><path d="M5 20h14"/></svg>',
  up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20V9"/><path d="m7.5 13.5 4.5-4.5 4.5 4.5"/><path d="M5 4h14"/></svg>',
  layers: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5"/></svg>',
  paw: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="15.6" rx="4.2" ry="3.4"/><circle cx="6.6" cy="10.4" r="1.7"/><circle cx="10.2" cy="7.8" r="1.6"/><circle cx="14.2" cy="7.8" r="1.6"/><circle cx="17.5" cy="10.5" r="1.6"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
  flag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 21V4"/><path d="M6 5h10.5l-2.2 3.6 2.2 3.6H6"/></svg>',
  camera: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8.5h3l1.5-2h7l1.5 2h3v10H4z"/><circle cx="12" cy="13.5" r="3.2"/></svg>',
  health: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 5.5 5.7v5.5c0 4.3 2.8 7.5 6.5 9.3 3.7-1.8 6.5-5 6.5-9.3V5.7L12 3Z"/><path d="M9 12.3h6M12 9.3v6"/></svg>',
  map: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m9 4.4 6 2.1 5-2.1v13.2l-5 2.1-6-2.1-5 2.1V6.5l5-2.1Z"/><path d="M9 4.4v13.2M15 6.5v13.2"/></svg>',
  target: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="7.2"/><circle cx="12" cy="12" r="2.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3"/></svg>',
  upload: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4"/><path d="m7.5 8.5 4.5-4.5 4.5 4.5"/><path d="M4 15v3.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V15"/></svg>',
  sat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m7.5 16.5-3 3M6 15l3 3"/><path d="m9.5 12.5 2-2"/><path d="M13 4.5 19.5 11l-5.5 5.5L7.5 10 13 4.5Z"/><path d="m15.5 16.5 2.5 2.5"/><path d="M16 20h4v-4"/></svg>',
  draw: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 18.5 8 17l9.5-9.5a2.1 2.1 0 0 0-3-3L5 14l-1.5 4.5Z"/><path d="M13 5.5 18.5 11"/><circle cx="6" cy="19.5" r="1.2" fill="currentColor" stroke="none"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  compass: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="m15.2 8.8-1.8 4.6-4.6 1.8 1.8-4.6 4.6-1.8Z"/></svg>',
  calc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 19h5"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="6.4"/><path d="m16 16 4.5 4.5"/></svg>',
  filter: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/></svg>',
  info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 7.6v.1"/></svg>',
  qr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V5.5A1.5 1.5 0 0 1 5.5 4H9M15 4h3.5A1.5 1.5 0 0 1 20 5.5V9M20 15v3.5a1.5 1.5 0 0 1-1.5 1.5H15M9 20H5.5A1.5 1.5 0 0 1 4 18.5V15"/><path d="M8 8h2v2H8zM14 8h2v2h-2zM8 14h2v2H8zM14 14h2v2h-2zM12 11h.01M11 12h.01"/></svg>',
  doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3.5h7l5 5v12H6z"/><path d="M13 3.5v5h5M9 13h6M9 16.5h6"/></svg>',
  users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><path d="M3.2 19.5a5.8 5.8 0 0 1 11.6 0"/><path d="M16 5.2a3.2 3.2 0 0 1 0 5.6"/><path d="M17.2 14.4a5.8 5.8 0 0 1 3.6 5.1"/></svg>'
};

/* Geometrías de demostración (Sierra Tarahumara, Chihuahua).
   Sirven para que el mapa y el GPS funcionen desde el primer arranque. */
const DEMO_GEOM = {
  'elcajon': {
    '1': [[-108.185685,29.239682],[-108.186513,29.240986],[-108.187631,29.241617],[-108.189192,29.241505],[-108.189737,29.240466],[-108.189937,29.23908],[-108.188873,29.238343],[-108.187628,29.23786],[-108.186253,29.238404],[-108.185685,29.239682]],
    '2': [[-108.174707,29.233333],[-108.175419,29.234074],[-108.176559,29.234934],[-108.177746,29.234544],[-108.178637,29.233753],[-108.178427,29.232662],[-108.177741,29.231814],[-108.176358,29.231391],[-108.175248,29.232221],[-108.174707,29.233333]],
    '3': [[-108.173278,29.241144],[-108.173596,29.242045],[-108.174592,29.242364],[-108.175502,29.242483],[-108.176106,29.241665],[-108.176161,29.240658],[-108.175478,29.240034],[-108.17453,29.240018],[-108.173521,29.240304],[-108.173278,29.241144]]
  },
  'lacienega': {
    '1': [[-107.636965,27.866924],[-107.637396,27.86815],[-107.638469,27.868886],[-107.640344,27.868773],[-107.641003,27.867561],[-107.640998,27.866345],[-107.64011,27.865489],[-107.638681,27.864824],[-107.637069,27.865714],[-107.636965,27.866924]],
    '2': [[-107.626947,27.861232],[-107.627376,27.862362],[-107.628538,27.86289],[-107.629553,27.862584],[-107.630545,27.86164],[-107.630256,27.860636],[-107.62963,27.859944],[-107.628478,27.859649],[-107.627635,27.860189],[-107.626947,27.861232]]
  }
};

/* =========================================================================
   Biodiversidad · fauna e indicios por rodal (unidad mínima de manejo)
   -------------------------------------------------------------------------
   Los registros se guardan en r.fauna de cada rodal (compatibles con el
   respaldo, la sincronización y la pestaña Fauna del rodal). El módulo
   principal agrega captura ampliada, filtros, riqueza de especies y CSV.
   ========================================================================= */
const FAUNA_GRUPOS = { ave: 'Ave', mamifero: 'Mamífero', reptil: 'Reptil' };
const FAUNA_GRUPO_ICON = { ave: '🐦', mamifero: '🦌', reptil: '🦎' };
const FAUNA_SUBTIPOS = { huella: 'Huella', rasgo: 'Rasgo y signo', restos: 'Restos', piel: 'Piel o exuvia', heces: 'Heces', otro: 'Otro' };
const FAUNA_SEXOS = { macho: 'Macho', hembra: 'Hembra', mixto: 'Mixto' };
const FAUNA_EDADES = { cria: 'Cría', juvenil: 'Juvenil', adulto: 'Adulto', mixto: 'Mixta' };
const FAUNA_ESPECIES = [
  'Guajolote silvestre', 'Venado cola blanca', 'Venado bura', 'Oso negro', 'Puma',
  'Lobo mexicano', 'Coyote', 'Zorra gris', 'Tejón', 'Coatí', 'Ardilla', 'Liebre',
  'Jabalí', 'Víbora de cascabel', 'Coralillo', 'Lagartija', 'Carpintero', 'Halcón',
  'Búho', 'Correcaminos', 'Paloma', 'Trogón', 'Quetzal'
];

/* =========================================================================
   Sanidad forestal · ficha de campo para plagas y enfermedades forestales
   -------------------------------------------------------------------------
   Estructura alineada a las metodologías de muestreo y registro de plagas y
   enfermedades forestales de CONAFOR: datos del sitio, agente, hospedante,
   metodología (dirigido, sistemático, transecto, parcelas), árboles evaluados
   y afectados, incidencia, severidad, defoliación, signos/síntomas, evidencia,
   acción recomendada y fotografía. Los registros se guardan en r.sanidad de
   cada rodal y se respaldan/sincronizan con el resto del estado.
   ========================================================================= */
const SANIDAD_CATEGORIAS = {
  plaga: 'Plaga',
  enfermedad: 'Enfermedad',
  abiotico: 'Daño abiótico',
  no_determinado: 'No determinado'
};
const SANIDAD_AGENTES = {
  defoliador: 'Insecto defoliador',
  descortezador: 'Insecto descortezador',
  barrenador: 'Insecto barrenador',
  chupador: 'Insecto chupador',
  roya: 'Hongo · roya',
  marchitez: 'Hongo · marchitez vascular',
  pudricion: 'Hongo · pudrición',
  cancro: 'Hongo · cancro',
  mancha: 'Hongo · mancha foliar',
  muerdago: 'Muérdago / planta parásita',
  abiotico: 'Daño abiótico (sequía, viento, fuego)',
  otro: 'Otro agente'
};
const SANIDAD_AGENTE_CATEGORIA = {
  defoliador: 'plaga', descortezador: 'plaga', barrenador: 'plaga', chupador: 'plaga',
  muerdago: 'plaga', roya: 'enfermedad', marchitez: 'enfermedad', pudricion: 'enfermedad',
  cancro: 'enfermedad', mancha: 'enfermedad', abiotico: 'abiotico', otro: 'no_determinado'
};
const SANIDAD_AGENTES_SUGERIDOS = [
  'Dendroctonus spp. (descortezador del pino)',
  'Ips spp. (descortezador del pino)',
  'Neodiprion spp. (defoliador del pino)',
  'Zadiprion spp. (defoliador del pino)',
  'Pikonema spp. (defoliador)',
  'Melanophila spp. (barrenador)',
  'Arceuthobium spp. (muérdago enano)',
  'Cronartium spp. (roya del pino)',
  'Fusarium spp. (marchitez)',
  'Armillaria spp. (pudrición de raíz)',
  'Hypoxylon spp. (cancro)',
  'Dothistroma spp. (mancha foliar)'
];
const SANIDAD_METODOLOGIAS = {
  dirigido: 'Muestreo dirigido (árboles con síntomas)',
  sistematico: 'Muestreo sistemático (red o transecto)',
  transecto: 'Transecto lineal',
  parcelas: 'Parcelas circulares',
  diagnostico: 'Diagnóstico visual rápido'
};
const SANIDAD_SITIO_TIPOS = {
  circular: 'Parcela circular',
  cuadrada: 'Parcela cuadrada',
  transecto: 'Transecto lineal',
  no_aplica: 'No aplica'
};
const SANIDAD_ESTRATOS = {
  regeneracion: 'Regeneración / brinzal',
  latizal: 'Latizal',
  fustal: 'Fustal',
  mixto: 'Mixto'
};
const SANIDAD_SEVERIDADES = {
  leve: 'Leve',
  moderada: 'Moderada',
  severa: 'Severa',
  muy_severa: 'Muy severa'
};
const SANIDAD_DISTRIBUCIONES = {
  focal: 'Focal',
  grupal: 'Grupal',
  dispersa: 'Dispersa',
  generalizada: 'Generalizada'
};
const SANIDAD_SINTOMAS = {
  defoliacion: 'Defoliación',
  clorosis: 'Clorosis',
  necrosis: 'Necrosis',
  cancro: 'Cancros',
  exudado: 'Exudados o resina',
  galerias: 'Galerías o perforaciones',
  muerte_apical: 'Muerte apical',
  pudricion: 'Pudrición',
  muerdago: 'Muérdago visible',
  esporulacion: 'Esporulación / signos',
  otro: 'Otros signos o síntomas'
};
const SANIDAD_EVIDENCIA = {
  si: 'Sí, presencia visible',
  no: 'No se observó',
  no_determinado: 'No determinado'
};
const SANIDAD_ESPECIMEN = {
  si: 'Sí, se colectó muestra',
  no: 'No se colectó'
};
const SANIDAD_ACCIONES = {
  monitoreo: 'Continuar monitoreo',
  saneamiento: 'Saneamiento sanitario',
  corta_sanitaria: 'Corta sanitaria',
  poda: 'Poda fitosanitaria',
  control_biologico: 'Control biológico',
  control_quimico: 'Control químico',
  trampas: 'Trampas o cebos',
  ninguna: 'Sin acción por ahora',
  otra: 'Otra acción'
};

/* ---------------- estado ---------------- */
let db = load();
let route = { name: 'predios' };
const ui = { tab: 'marqueo', grupo: 'pino', especie: '', diam: null, editId: null, verTodos: false, marqueoId: null, rodalQuery: '', rodalYear: '', rodalStatus: 'all', mapPredio: '', mapRodal: '', heroPredioId: '', selectedRodalId: '', marqueoPredio: '', marqueoAnualidad: '', marqueoRodalId: '', mapFiltersOpen: false, anualidadOpen: '', sibiforEstado: '', sibiforQuery: '', bioPredio: '', bioRodal: '', bioGrupo: '', bioTipo: '', bioAnio: '', bioQuery: '', bioTab: 'registros', bioGuiaQuery: '', bioGuiaGrupo: '', bioGuiaAmbiente: '', bioGeoAmbiente: 'templado', bioGeoAlt: '2200', geoLat: '', geoLng: '', geoShow: false, geoError: '', geoZone: 'auto', bioId: { paso: 1, grupo: null, tamano: null, ambiente: null, actividad: null, evidencia: null }, nomView: 'norma', nomQuery: '', nomGrupo: '', nomCat: '', nomZona: '', nomEndemic: false, nomLimit: 30, nomBiblioQuery: '', nomBiblioLimit: 20, nomZonaEstado: 'CHIH', nomZonaCat: '', nomZonaQuery: '', nomZonaLimit: 30, guiaTab: 'general', ajustesTab: 'general', userFormOpen: false, userFilter: 'todos', userQuery: '' };
let cloudCfg = loadCloudCfg();
let cloudSyncTimer = null;
let cloudBusy = false;
let cloudPending = false;
let cloudRetrying = false;
let cloudRetryAttempt = 0;
let cloudLastError = '';
let storageMode = 'local';

/* ---------------- utilidades ---------------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}
function num(v) {
  if (typeof v === 'number') return Number.isFinite(v) ? v : 0;
  const n = parseFloat(String(v ?? '').trim().replace(',', '.'));
  return Number.isFinite(n) ? n : 0;
}
function fmt(n, d = 0) {
  n = num(n);
  return n.toLocaleString('es-MX', { minimumFractionDigits: d, maximumFractionDigits: d });
}
function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function sum(arr, f = (x) => x) {
  return arr.reduce((a, b) => a + num(f(b)), 0);
}
/* Tolerancia de volumen: la app muestra m³ enteros, así que una diferencia
   menor a 0.5 m³ se considera cupo completo (no exceso ni faltante). */
const VOL_TOL = 0.5;
function volOver(after, limit) {
  return num(limit) > 0 && num(after) - num(limit) >= VOL_TOL;
}
function volMissing(limit, after) {
  const d = num(limit) - num(after);
  return d >= VOL_TOL ? d : 0;
}
function volOf(d, h, coef) {
  return (Math.PI / 4) * Math.pow(num(d) / 100, 2) * num(h) * num(coef);
}
function grupoById(id) {
  return db.config.grupos.find((g) => g.id === id) || db.config.grupos[0];
}
function nowISO() {
  return new Date().toISOString();
}
function fechaCorta(iso) {
  const d = new Date(iso);
  if (isNaN(d)) return '-';
  return d.toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' });
}
function localDateInput(d) {
  d = d instanceof Date ? d : new Date(d);
  if (isNaN(d)) d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function localTimeInput(d) {
  d = d instanceof Date ? d : new Date(d);
  if (isNaN(d)) d = new Date();
  return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
}
function round(n, d = 3) {
  const p = Math.pow(10, d);
  return Math.round(num(n) * p) / p;
}

/* ---------------- geometría ---------------- */
function normKey(s) {
  return String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '');
}
function demoGeometry(nombre, numero) {
  const grupo = DEMO_GEOM[normKey(nombre)];
  const ring = grupo && grupo[String(numero ?? '').trim()];
  return ring ? { type: 'Polygon', coordinates: [ring.map((p) => [num(p[0]), num(p[1])])] } : null;
}
function validGeometry(g) {
  if (!g) return null;
  if (g.type === 'Feature') g = g.geometry;
  if (!g || (g.type !== 'Polygon' && g.type !== 'MultiPolygon')) return null;
  const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
  if (!Array.isArray(polys) || !polys.length) return null;
  const clean = [];
  for (const poly of polys) {
    if (!Array.isArray(poly) || !poly.length) continue;
    const rings = [];
    for (const ring of poly) {
      if (!Array.isArray(ring) || ring.length < 4) continue;
      const pts = ring.map((p) => [num(p[0]), num(p[1])]).filter((p) => Number.isFinite(p[0]) && Number.isFinite(p[1]));
      if (pts.length < 4) continue;
      const a = pts[0], b = pts[pts.length - 1];
      if (a[0] !== b[0] || a[1] !== b[1]) pts.push([a[0], a[1]]);
      rings.push(pts);
    }
    if (rings.length) clean.push(rings);
  }
  if (!clean.length) return null;
  return clean.length === 1 ? { type: 'Polygon', coordinates: clean[0] } : { type: 'MultiPolygon', coordinates: clean };
}
/* Redondeo de coordenadas para reducir el tamaño del JSON que se guarda y
   se sincroniza (6 decimales ≈ 11 cm; suficiente para rodales). */
function roundCoord(v, d) {
  const p = Math.pow(10, d == null ? 6 : d);
  return Math.round(num(v) * p) / p;
}
function roundRing(ring, d) {
  return (ring || []).map((p) => [roundCoord(p[0], d), roundCoord(p[1], d)]);
}
function roundGeometry(g, d) {
  g = validGeometry(g);
  if (!g) return null;
  if (g.type === 'Polygon') return { type: 'Polygon', coordinates: g.coordinates.map((r) => roundRing(r, d)) };
  return { type: 'MultiPolygon', coordinates: g.coordinates.map((poly) => poly.map((r) => roundRing(r, d))) };
}
function geometryRings(geom) {
  if (!geom) return [];
  const polys = geom.type === 'Polygon' ? [geom.coordinates] : geom.type === 'MultiPolygon' ? geom.coordinates : [];
  const out = [];
  for (const poly of polys) for (const ring of poly) out.push({ ring, outer: poly[0] === ring });
  return out;
}
function geodesicRingArea(ring) {
  if (!ring || ring.length < 3) return 0;
  const R = 6378137;
  let area = 0;
  for (let i = 0; i < ring.length; i++) {
    const p1 = ring[i], p2 = ring[(i + 1) % ring.length];
    area += (p2[0] - p1[0]) * Math.PI / 180 * (2 + Math.sin(p1[1] * Math.PI / 180) + Math.sin(p2[1] * Math.PI / 180));
  }
  return Math.abs(area * R * R / 2);
}
function areaHa(geom) {
  if (!geom) return 0;
  const polys = geom.type === 'Polygon' ? [geom.coordinates] : geom.type === 'MultiPolygon' ? geom.coordinates : [];
  let m2 = 0;
  for (const poly of polys) {
    if (!poly || !poly.length) continue;
    m2 += geodesicRingArea(poly[0]);
    for (let i = 1; i < poly.length; i++) m2 -= geodesicRingArea(poly[i]);
  }
  return Math.max(0, m2 / 10000);
}
function geometryBounds(geom) {
  let s = 90, w = 180, n = -90, e = -180;
  for (const { ring } of geometryRings(geom)) {
    for (const p of ring) {
      s = Math.min(s, p[1]); n = Math.max(n, p[1]);
      w = Math.min(w, p[0]); e = Math.max(e, p[0]);
    }
  }
  return s <= n ? { south: s, west: w, north: n, east: e } : null;
}
function geometryCenter(geom) {
  const ring = geometryRings(geom).find((r) => r.outer);
  if (!ring) return null;
  let x = 0, y = 0, k = 0;
  for (const p of ring.ring) { x += p[0]; y += p[1]; k++; }
  return k ? { lng: x / k, lat: y / k } : null;
}
function pointInRing(lng, lat, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0], yi = ring[i][1], xj = ring[j][0], yj = ring[j][1];
    if (((yi > lat) !== (yj > lat)) && (lng < (xj - xi) * (lat - yi) / (yj - yi) + xi)) inside = !inside;
  }
  return inside;
}
function pointInGeometry(lng, lat, geom) {
  if (!geom) return false;
  const polys = geom.type === 'Polygon' ? [geom.coordinates] : geom.type === 'MultiPolygon' ? geom.coordinates : [];
  for (const poly of polys) {
    if (!poly || !poly.length || !pointInRing(lng, lat, poly[0])) continue;
    let hole = false;
    for (let i = 1; i < poly.length; i++) if (pointInRing(lng, lat, poly[i])) hole = true;
    if (!hole) return true;
  }
  return false;
}
/* Ubicación de un rodal respecto de la poligonal autorizada.
   Se muestrean todos los vértices del rodal y su centroide: si todos caen
   dentro se considera “dentro”; si sólo una parte, “parcial”; si ninguno,
   “fuera”. Así se detectan polígonos que se salen del oficio. */
function geometryWithin(geom, container) {
  if (!geom || !container) return { estado: 'sin_autorizacion', pct: 0, n: 0, dentro: 0 };
  const pts = [];
  for (const { ring } of geometryRings(geom)) for (const p of ring) pts.push(p);
  const c = geometryCenter(geom);
  const centerIn = c ? pointInGeometry(c.lng, c.lat, container) : false;
  if (c) pts.push([c.lng, c.lat]);
  let inside = 0;
  for (const p of pts) if (pointInGeometry(p[0], p[1], container)) inside++;
  const pct = pts.length ? inside / pts.length : 0;
  let estado = 'fuera';
  if (pct >= 0.999) estado = 'dentro';
  else if (inside > 0 || centerIn) estado = 'parcial';
  return { estado, pct, n: pts.length, dentro: inside };
}

function validateRodalesDePredio(p, persist) {
  const auth = authForPredio(p);
  const geom = auth ? authGeometry(auth) : null;
  const out = [];
  for (const r of (p && p.rodales) || []) {
    let v;
    if (!geom) v = { estado: 'sin_autorizacion', pct: 0, n: 0, dentro: 0, authId: auth ? auth.id : '', fecha: nowISO() };
    else v = { ...geometryWithin(r.geometria, geom), authId: auth.id, fecha: nowISO() };
    if (persist) r.validacion = v;
    out.push({ rodal: r, validacion: v });
  }
  return { auth, geom, items: out };
}

function validacionBadge(v, compact) {
  if (!v) return '';
  const map = {
    dentro: ['ok', 'Dentro de la poligonal'],
    parcial: ['warn', 'Parcialmente dentro'],
    fuera: ['bad', 'Fuera de la poligonal'],
    sin_autorizacion: ['muted', 'Sin poligonal vinculada']
  };
  const [cls, label] = map[v.estado] || map.sin_autorizacion;
  const extra = v.estado === 'parcial' && v.n ? ' · ' + fmt(v.pct * 100, 0) + '% de vértices' : '';
  return '<span class="valid-tag ' + cls + '">' + (compact ? '' : ICON.check) + esc(label + extra) + '</span>';
}

function validateRodalesSheet(predioId) {
  const p = getPredio(predioId);
  if (!p) return;
  const { auth, geom, items } = validateRodalesDePredio(p, true);
  save();
  if (!geom) {
    openSheet(
      sheetHead('Validar rodales', 'Este predio no tiene una poligonal autorizada vinculada.') +
      '<div class="callout warn">Carga el oficio SEMARNAT (QR, PDF o texto) y vincúlalo al predio para comprobar que los rodales quedan dentro del área autorizada.</div>' +
      '<div class="sheet-actions"><button class="btn" data-action="close-sheet">Cerrar</button>' +
        '<button class="btn primary" data-action="open-qr" data-predio="' + p.id + '">' + ICON.qr + ' Cargar oficio</button></div>'
    );
    return;
  }
  const counts = { dentro: 0, parcial: 0, fuera: 0, sin_autorizacion: 0 };
  for (const it of items) counts[it.validacion.estado]++;
  const problems = items.filter((it) => it.validacion.estado !== 'dentro');
  const rows = problems.slice(0, 30).map((it) => {
    const r = it.rodal;
    const c = geometryCenter(r.geometria);
    return '<button class="plot-item compact" data-action="open-rodal" data-id="' + r.id + '" data-predio="' + p.id + '">' +
      '<span class="plot-badge">' + esc(r.numero) + '</span>' +
      '<span class="plot-body"><span class="plot-name">Rodal ' + esc(r.numero) + '</span>' +
        '<span class="plot-meta">' + fmt(r.superficieHa, 2) + ' ha' + (c ? ' · ' + fmt(c.lat, 5) + ', ' + fmt(c.lng, 5) : '') + '</span>' +
        validacionBadge(it.validacion) +
      '</span><span class="chev">' + ICON.chev + '</span></button>';
  }).join('');
  openSheet(
    sheetHead('Validar rodales', 'Poligonal de ' + (auth.predio || 'la autorización') + ' · ' + fmt(authAreaHa(auth), 2) + ' ha') +
    '<div class="valid-counts" style="margin-bottom:12px">' +
      '<span class="valid-tag ok">' + counts.dentro + ' dentro</span>' +
      '<span class="valid-tag warn">' + counts.parcial + ' parciales</span>' +
      '<span class="valid-tag bad">' + counts.fuera + ' fuera</span>' +
    '</div>' +
    (problems.length
      ? '<div class="card flush">' + rows + '</div>' +
        (problems.length > 30 ? '<p class="hint-text">y ' + (problems.length - 30) + ' rodales más con observaciones.</p>' : '')
      : '<div class="callout ok">Todos los rodales (' + items.length + ') quedan dentro de la poligonal autorizada.</div>') +
    '<p class="hint-text">La validación se calcula con los vértices y el centroide de cada rodal contra la poligonal del oficio. Los resultados se guardan en la ficha del rodal.</p>' +
    '<div class="sheet-actions"><button class="btn" data-action="close-sheet">Cerrar</button></div>'
  );
}

function distancePointSegment(plat, plng, a, b) {
  const mPerLat = 111320;
  const mPerLng = 111320 * Math.cos(plat * Math.PI / 180);
  const ax = (a[0] - plng) * mPerLng, ay = (a[1] - plat) * mPerLat;
  const bx = (b[0] - plng) * mPerLng, by = (b[1] - plat) * mPerLat;
  const dx = bx - ax, dy = by - ay;
  const len = dx * dx + dy * dy;
  let t = len ? -(ax * dx + ay * dy) / len : 0;
  t = Math.max(0, Math.min(1, t));
  const x = ax + t * dx, y = ay + t * dy;
  return Math.hypot(x, y);
}
function distanceToGeometry(lat, lng, geom) {
  let min = Infinity;
  for (const { ring } of geometryRings(geom)) {
    for (let i = 0; i < ring.length; i++) {
      min = Math.min(min, distancePointSegment(lat, lng, ring[i], ring[(i + 1) % ring.length]));
    }
  }
  return Number.isFinite(min) ? min : null;
}
/* Punto más cercano del polígono a una posición GPS (proyección local). */
function geometryClosestPoint(lat, lng, geom) {
  const mPerLat = 111320;
  const mPerLng = 111320 * Math.cos(lat * Math.PI / 180);
  let best = null;
  for (const { ring } of geometryRings(geom)) {
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i], b = ring[(i + 1) % ring.length];
      const ax = (a[0] - lng) * mPerLng, ay = (a[1] - lat) * mPerLat;
      const bx = (b[0] - lng) * mPerLng, by = (b[1] - lat) * mPerLat;
      const dx = bx - ax, dy = by - ay;
      const len = dx * dx + dy * dy;
      let t = len ? -(ax * dx + ay * dy) / len : 0;
      t = Math.max(0, Math.min(1, t));
      const px = ax + t * dx, py = ay + t * dy;
      const d = Math.hypot(px, py);
      if (!best || d < best.dist) {
        best = { lat: lat + py / mPerLat, lng: lng + px / mPerLng, dist: d };
      }
    }
  }
  return best;
}
function haversineMeters(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const toRad = (d) => d * Math.PI / 180;
  const dLat = toRad(lat2 - lat1), dLng = toRad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(a)));
}
function bearingDeg(lat1, lng1, lat2, lng2) {
  const toRad = (d) => d * Math.PI / 180;
  const y = Math.sin(toRad(lng2 - lng1)) * Math.cos(toRad(lat2));
  const x = Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) - Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(toRad(lng2 - lng1));
  return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
}
function rumboTexto(deg) {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'];
  const b = ((num(deg) % 360) + 360) % 360;
  return fmt(b, 0) + '° ' + dirs[Math.round(b / 45) % 8];
}
function distanciaTexto(m) {
  const d = Math.max(0, num(m));
  return d >= 1000 ? fmt(d / 1000, 2) + ' km' : fmt(d, 0) + ' m';
}
function duracionTexto(sec) {
  const s = Math.max(0, Math.round(num(sec)));
  if (!s) return '';
  if (s < 60) return '< 1 min';
  const h = Math.floor(s / 3600), m = Math.round((s % 3600) / 60);
  return h ? (h + ' h' + (m ? ' ' + m + ' min' : '')) : (m + ' min');
}

/* ---------------- Ruta por caminos (OSRM/OpenStreetMap) ---------------- */
const ROAD_ROUTE_KEY = 'rodal.rutas.v1';
const ROAD_ROUTE_MAX_AGE = 30 * 24 * 3600 * 1000;
const ROAD_ROUTE_ENDPOINTS = [
  'https://router.project-osrm.org/route/v1/driving/',
  'https://routing.openstreetmap.de/routed-car/route/v1/driving/'
];
let roadRouteState = { key: '', status: 'idle', data: null, error: '' };
let roadRouteInflight = { key: '', promise: null };

function roadRouteKey(lat1, lng1, lat2, lng2) {
  return [lat1, lng1, lat2, lng2].map((x) => num(x).toFixed(3)).join(',') + '|driving';
}
function loadRoadRouteCache() {
  try {
    const c = JSON.parse(localStorage.getItem(ROAD_ROUTE_KEY) || '{}');
    return c && typeof c === 'object' && !Array.isArray(c) ? c : {};
  } catch (e) { return {}; }
}
function saveRoadRouteCache(cache) {
  try {
    const keys = Object.keys(cache).sort((a, b) => num(cache[b].ts) - num(cache[a].ts)).slice(0, 24);
    const out = {};
    for (const k of keys) out[k] = cache[k];
    localStorage.setItem(ROAD_ROUTE_KEY, JSON.stringify(out));
  } catch (e) {}
}
function cacheGetRoadRoute(key) {
  const c = loadRoadRouteCache()[key];
  if (c && Array.isArray(c.pts) && c.pts.length >= 2 && Date.now() - num(c.ts) < ROAD_ROUTE_MAX_AGE) return c;
  return null;
}
function cachePutRoadRoute(key, data) {
  const cache = loadRoadRouteCache();
  cache[key] = Object.assign({}, data, { ts: Date.now() });
  saveRoadRouteCache(cache);
}
async function fetchRoadRoute(start, end) {
  const coord = num(start.lng).toFixed(6) + ',' + num(start.lat).toFixed(6) + ';' + num(end.lng).toFixed(6) + ',' + num(end.lat).toFixed(6);
  const query = '?overview=full&geometries=geojson&alternatives=false&steps=false';
  let lastErr = null;
  for (const base of ROAD_ROUTE_ENDPOINTS) {
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => { try { ctrl.abort(); } catch (e) {} }, 6500) : null;
    try {
      const res = await fetch(base + coord + query, { method: 'GET', headers: { Accept: 'application/json' }, signal: ctrl ? ctrl.signal : undefined });
      if (timer) clearTimeout(timer);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const body = await res.json();
      if (!body || body.code !== 'Ok' || !Array.isArray(body.routes) || !body.routes.length) throw new Error('Sin ruta por caminos');
      const route = body.routes[0];
      const geom = route.geometry && route.geometry.coordinates;
      if (!Array.isArray(geom) || geom.length < 2) throw new Error('Ruta sin geometría');
      const roadPts = geom.map((c) => [num(c[1]), num(c[0])]).filter((p) => isFinite(p[0]) && isFinite(p[1]));
      if (roadPts.length < 2) throw new Error('Ruta sin geometría válida');
      const pts = [[start.lat, start.lng]].concat(roadPts, [[end.lat, end.lng]]);
      return {
        pts: pts,
        distance: num(route.distance),
        duration: num(route.duration),
        source: /openstreetmap\.de/.test(base) ? 'OpenStreetMap' : 'OSRM/OpenStreetMap',
        straight: haversineMeters(start.lat, start.lng, end.lat, end.lng)
      };
    } catch (e) {
      if (timer) clearTimeout(timer);
      lastErr = e;
    }
  }
  throw lastErr || new Error('No se pudo calcular la ruta por caminos');
}
async function resolveRoadRoute(info) {
  const start = { lat: info.gpsLat, lng: info.gpsLng };
  let netErr = null;
  if (navigator.onLine) {
    try { return await fetchRoadRoute(start, info.dest); } catch (e) { netErr = e; }
  }
  if (info.predioId && window.RUTAS_OFFLINE) {
    try {
      const local = await window.RUTAS_OFFLINE.routeOffline(info.predioId, start, info.dest);
      if (local) return local;
    } catch (e) {}
  }
  if (!navigator.onLine) {
    const er = new Error('Sin conexión'); er.routeStatus = 'offline'; throw er;
  }
  throw netErr || new Error('No se pudo calcular la ruta por caminos');
}
function ensureRoadRoute(info) {
  if (!info || info.inside || !info.dest) return;
  const key = roadRouteKey(info.gpsLat, info.gpsLng, info.dest.lat, info.dest.lng);
  if (roadRouteState.key === key && ['ok', 'pending', 'error', 'offline'].includes(roadRouteState.status)) return;
  const cached = cacheGetRoadRoute(key);
  if (cached) { roadRouteState = { key: key, status: 'ok', data: cached, error: '' }; return; }
  if (roadRouteInflight.key === key) return;
  roadRouteState = { key: key, status: 'pending', data: null, error: '' };
  const promise = resolveRoadRoute(info)
    .then((data) => {
      cachePutRoadRoute(key, data);
      roadRouteState = { key: key, status: 'ok', data: data, error: '' };
    })
    .catch((err) => {
      roadRouteState = { key: key, status: err && err.routeStatus === 'offline' ? 'offline' : 'error', data: null, error: String(err && err.message ? err.message : err) };
    })
    .then(() => {
      if (roadRouteInflight.key === key) roadRouteInflight = { key: '', promise: null };
      refreshRouteViews();
    });
  roadRouteInflight = { key: key, promise: promise };
}
function roadRouteForInfo(info) {
  if (!info || info.inside || !info.dest) return { status: 'inside', data: null };
  ensureRoadRoute(info);
  const key = roadRouteKey(info.gpsLat, info.gpsLng, info.dest.lat, info.dest.lng);
  if (roadRouteState.key === key) return { status: roadRouteState.status, data: roadRouteState.data, error: roadRouteState.error };
  return { status: navigator.onLine ? 'pending' : 'offline', data: null };
}
function routeDisplay(info) {
  const rr = roadRouteForInfo(info);
  const road = !info.inside && rr.status === 'ok' && rr.data ? rr.data : null;
  const status = info.inside ? 'inside' : road ? 'road' : rr.status === 'pending' ? 'pending' : rr.status === 'offline' ? 'offline' : 'fallback';
  return {
    status: status,
    route: rr,
    road: road,
    dist: road ? num(road.distance) : num(info.dist),
    duration: road ? num(road.duration) : 0,
    straightDist: num(info.dist),
    bearing: num(info.bearing)
  };
}
function routeStatusText(info, disp) {
  if (!disp) return '';
  if (disp.status === 'inside') return 'GPS dentro del rodal: el marqueo está habilitado.';
  if (disp.status === 'road') {
    if (disp.road.offline) return 'Ruta por caminos sin conexión (OpenStreetMap descargado)' + (disp.duration ? ' · ' + duracionTexto(disp.duration) : '') + '. Distancia y rumbo se actualizan con tu ubicación.';
    return 'Ruta por caminos (' + (disp.road.source || 'OpenStreetMap') + ')' + (disp.duration ? ' · ' + duracionTexto(disp.duration) : '') + '. Distancia y rumbo se actualizan con tu ubicación.';
  }
  if (disp.status === 'pending') return 'Calculando ruta por caminos… mientras tanto se muestra la distancia directa al punto más cercano.';
  if (disp.status === 'offline') return 'Sin conexión: no hay ruta por caminos descargada para este predio; se muestra la línea directa de respaldo. Descarga los caminos en Ajustes → Datos cuando tengas internet.';
  return 'No se pudo obtener la ruta por caminos: se muestra la línea directa al punto más cercano.';
}
let offlineRoads = {};
let offlineRoadsLoaded = false;
let offlineRoadsBusy = '';
let offlineRoadsMsg = '';

function roadsOfflineSummary() {
  if (!offlineRoadsLoaded) return 'revisando…';
  const n = visiblePredios().filter((p) => !!offlineRoads[p.id]).length;
  return n + ' de ' + visiblePredios().length + ' predios listos';
}
function roadsOfflineBodyHTML() {
  if (!window.RUTAS_OFFLINE) return '<p class="micro-help" style="text-align:left;margin:0">El módulo de caminos sin conexión no está disponible.</p>';
  const list = visiblePredios();
  if (!list.length) return '<p class="hint-text" style="margin:0">No hay predios visibles para descargar caminos.</p>';
  const rows = list.map((p) => {
    const st = offlineRoads[p.id];
    const busy = offlineRoadsBusy === p.id;
    const status = busy ? 'Descargando caminos OSM…' : st
      ? 'Descargado · ' + fmt(st.nodesCount, 0) + ' nodos · ' + fmt(st.edgesCount, 0) + ' tramos · ' + fechaCorta(st.downloadedAt)
      : 'Sin descargar';
    return '<div class="road-offline-item' + (st ? ' ok' : '') + '">' +
      '<div class="road-offline-main"><b>' + esc(p.nombre) + '</b><small>' + esc(p.municipio || 'Sin municipio') + ' · ' + esc(status) + '</small></div>' +
      '<div class="row-actions road-offline-actions">' +
        '<button type="button" class="btn small' + (st ? '' : ' primary') + '" data-action="roads-download" data-id="' + esc(p.id) + '"' + (busy ? ' disabled' : '') + '>' + ICON.down + (st ? ' Actualizar' : ' Descargar') + '</button>' +
        (st ? '<button type="button" class="btn small danger" data-action="roads-delete" data-id="' + esc(p.id) + '"' + (busy ? ' disabled' : '') + ' aria-label="Borrar caminos de ' + esc(p.nombre) + '">' + ICON.trash + '</button>' : '') +
      '</div></div>';
  }).join('');
  return '<p class="micro-help" style="text-align:left;margin:0 0 8px">Descarga las <b>vías de comunicación</b> (OpenStreetMap) alrededor de cada predio. Así la ruta al rodal más cercano se calcula <b>sin internet</b> en campo.</p>' +
    (offlineRoadsMsg ? '<p class="auth-note warn">' + esc(offlineRoadsMsg) + '</p>' : '') +
    '<div class="road-offline-list" id="roads-offline-list">' + rows + '</div>' +
    '<div class="row-actions" style="margin-top:10px"><button type="button" class="btn primary" data-action="roads-download-all"' + (offlineRoadsBusy ? ' disabled' : '') + '>' + ICON.down + ' Descargar caminos de todos los predios</button></div>' +
    '<p class="micro-help" style="text-align:left;margin:8px 0 0">Se usa Overpass API (OpenStreetMap) solo al descargar o actualizar; los caminos quedan guardados en este dispositivo.</p>';
}
function updateRoadsOfflineDOM() {
  const body = $('#roads-offline-body');
  if (body) body.innerHTML = roadsOfflineBodyHTML();
  const summary = $('#roads-offline-summary');
  if (summary) summary.textContent = roadsOfflineSummary();
}
async function refreshOfflineRoadsUI() {
  if (!window.RUTAS_OFFLINE) { offlineRoadsLoaded = true; updateRoadsOfflineDOM(); return; }
  try { offlineRoads = await window.RUTAS_OFFLINE.getStatuses(); } catch (e) { offlineRoads = {}; }
  offlineRoadsLoaded = true;
  updateRoadsOfflineDOM();
}
async function downloadOfflineRoads(predioId) {
  if (!window.RUTAS_OFFLINE) { toast('No está disponible el módulo de caminos sin conexión'); return; }
  if (!navigator.onLine) { toast('Se necesita internet para descargar los caminos'); return; }
  if (offlineRoadsBusy) { toast('Ya hay una descarga de caminos en curso'); return; }
  const list = predioId ? [getPredio(predioId)].filter(Boolean) : visiblePredios();
  if (!list.length) { toast('No hay predios con geometría para descargar'); return; }
  offlineRoadsMsg = '';
  let ok = 0, bad = 0;
  for (const p of list) {
    offlineRoadsBusy = p.id;
    offlineRoadsMsg = '';
    updateRoadsOfflineDOM();
    try {
      const meta = await window.RUTAS_OFFLINE.downloadPredio(p);
      offlineRoads[p.id] = meta;
      ok++;
    } catch (e) {
      bad++;
      offlineRoadsMsg = 'No se pudieron descargar los caminos de ' + p.nombre + ': ' + (e && e.message ? e.message : e);
    }
    offlineRoadsBusy = '';
    updateRoadsOfflineDOM();
  }
  offlineRoadsLoaded = true;
  await refreshOfflineRoadsUI();
  if (ok) toast('Caminos descargados · ' + ok + ' predio' + (ok === 1 ? '' : 's') + (bad ? ' · ' + bad + ' con error' : ''));
  else toast(offlineRoadsMsg || 'No se pudieron descargar los caminos');
}
function refreshRouteViews() {
  if (mapState) renderMapRoute();
  updateGpsCard();
  if (route.name === 'marqueo') updateMarqueoLive();
  if (route.name === 'mapa' && route.rutaRodalId && mapState && roadRouteState.status === 'ok' && roadRouteState.data) fitRoadRouteOnMap();
}
function fitRoadRouteOnMap() {
  try {
    if (!mapState || !mapState.map || !roadRouteState.data || !Array.isArray(roadRouteState.data.pts)) return;
    const key = roadRouteState.key;
    if (mapState.routeFitKey === key) return;
    const ctx = mapRouteContext();
    if (!ctx || !ctx.r) return;
    const b = L.latLngBounds(roadRouteState.data.pts.map((p) => [p[0], p[1]]));
    if (ctx.r.geometria) for (const ring of geomLatLngs(ctx.r.geometria)) for (const ll of ring) b.extend(ll);
    if (gps.pos) b.extend([gps.pos.lat, gps.pos.lng]);
    if (b.isValid()) {
      mapState.routeFitKey = key;
      mapState.map.fitBounds(b, { padding: [42, 42], maxZoom: 17 });
      mapState.fitDone = true;
    }
  } catch (e) {}
}
function geomLatLngs(geom) {
  return geometryRings(geom).map(({ ring }) => ring.map((p) => [p[1], p[0]]));
}
function uniqueNumero(rodales, base) {
  const used = new Set((rodales || []).map((r) => String(r.numero)));
  let n = String(base || '').trim() || '1';
  n = n.replace(/^(rodal|pol[ií]gono|parcela|predio)\s*[#:.\-]?\s*/i, '').trim() || n;
  if (!used.has(n)) return n;
  let i = 2;
  while (used.has(n + '-' + i)) i++;
  return n + '-' + i;
}

function toast(msg, action) {
  const t = $('#toast');
  t.textContent = '';
  const span = document.createElement('span');
  span.textContent = msg;
  t.appendChild(span);
  let ms = 2400;
  if (action && action.label) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'toast-action';
    btn.textContent = action.label;
    if (action.action) btn.dataset.action = action.action;
    if (action.predio) btn.dataset.predio = action.predio;
    btn.addEventListener('click', () => {
      clearTimeout(toast._t);
      t.classList.remove('show');
      setTimeout(() => { if (!t.classList.contains('show')) t.hidden = true; }, 260);
    });
    t.appendChild(btn);
    ms = 7000;
  }
  t.hidden = false;
  requestAnimationFrame(() => t.classList.add('show'));
  clearTimeout(toast._t);
  toast._t = setTimeout(() => {
    t.classList.remove('show');
    setTimeout(() => { t.hidden = true; }, 260);
  }, ms);
}

function download(name, text, mime = 'text/csv;charset=utf-8') {
  const bom = /csv/.test(mime) ? '\ufeff' : '';
  const blob = new Blob([bom + text], { type: mime });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

/* ---------------- almacenamiento ---------------- */
/* Resumen de libreta de campo: filas agregadas por grupo, categoría
   diamétrica y altura. Se guarda dentro del marqueo para que se sincronice,
   se exporte y se pueda editar desde el informe. */
function normalizeResumen(res) {
  if (!res || typeof res !== 'object') return { filas: [], nota: '', actualizado: '' };
  const filas = (Array.isArray(res.filas) ? res.filas : []).map((f) => ({
    id: String((f && f.id) || uid()),
    grupo: String((f && f.grupo) || 'pino'),
    especie: String((f && f.especie) || ''),
    diametro: num(f && f.diametro),
    altura: num(f && f.altura),
    arboles: Math.max(0, Math.round(num(f && f.arboles)))
  })).filter((f) => f.grupo && f.diametro > 0 && f.altura > 0 && f.arboles > 0);
  return {
    filas,
    nota: String((res && res.nota) || ''),
    actualizado: res && res.actualizado ? String(res.actualizado) : ''
  };
}

/* Normaliza un registro de fauna/biodiversidad. Conserva los campos nuevos
   y asigna valores por defecto a los registros antiguos (solo grupo, tipo,
   especie, nota y fecha). */
function normalizeFauna(f, fallbackId) {
  f = f && typeof f === 'object' ? f : {};
  const grupo = FAUNA_GRUPOS[f.grupo] ? f.grupo : 'ave';
  const tipo = f.tipo === 'indicio' ? 'indicio' : 'avistamiento';
  const subtipo = tipo === 'indicio' && FAUNA_SUBTIPOS[f.subtipo] ? f.subtipo : '';
  const cantidadRaw = num(f.cantidad);
  const cantidad = cantidadRaw >= 1 ? Math.round(cantidadRaw) : 1;
  const sexo = FAUNA_SEXOS[f.sexo] ? f.sexo : '';
  const edad = FAUNA_EDADES[f.edad] ? f.edad : '';
  const horaRaw = String(f.hora || '').trim().slice(0, 5);
  const hora = /^\d{2}:\d{2}$/.test(horaRaw) ? horaRaw : '';
  const coordNum = (v) => {
    if (v == null || v === '') return NaN;
    if (typeof v === 'number') return Number.isFinite(v) ? v : NaN;
    const raw = String(v).trim().replace(',', '.');
    if (!/^[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?$/.test(raw)) return NaN;
    const n = Number(raw);
    return Number.isFinite(n) ? n : NaN;
  };
  const latRaw = coordNum(f.lat), lngRaw = coordNum(f.lng);
  const coordsOk = Number.isFinite(latRaw) && Number.isFinite(lngRaw) &&
    Math.abs(latRaw) <= 90 && Math.abs(lngRaw) <= 180;
  const lat = coordsOk ? latRaw : null;
  const lng = coordsOk ? lngRaw : null;
  const accRaw = f.acc == null || f.acc === '' ? NaN : num(f.acc);
  const acc = Number.isFinite(accRaw) && accRaw >= 0 ? accRaw : null;
  const foto = typeof f.foto === 'string' && /^data:image\//i.test(f.foto) ? f.foto : '';
  return {
    id: String(f.id || fallbackId || uid()),
    grupo, tipo, subtipo,
    especie: String(f.especie || ''),
    cantidad, sexo, edad,
    nota: String(f.nota || ''),
    fecha: f.fecha || nowISO(),
    hora, lat, lng, acc,
    foto
  };
}

/* Normaliza una ficha de sanidad forestal (CONAFOR · plagas y enfermedades). */
function normalizeSanidad(s, fallbackId) {
  s = s && typeof s === 'object' ? s : {};
  const pick = (map, v) => (Object.prototype.hasOwnProperty.call(map, v) ? v : '');
  const foto = typeof s.foto === 'string' && /^data:image\//i.test(s.foto) ? s.foto : '';
  const intVal = (v, min, max) => {
    if (v == null || v === '') return null;
    const n = Math.round(num(v));
    if (!Number.isFinite(n)) return null;
    const c = Math.max(min, Math.min(max, n));
    return c;
  };
  const decVal = (v, min, max) => {
    if (v == null || v === '') return null;
    const n = num(v);
    if (!Number.isFinite(n)) return null;
    return round(Math.max(min, Math.min(max, n)), 2);
  };
  const evaluados = intVal(s.arbolesEvaluados, 0, 1000000);
  const afectados = intVal(s.arbolesAfectados, 0, 1000000);
  let incidencia = decVal(s.incidenciaPct, 0, 100);
  if (incidencia == null && evaluados > 0 && afectados != null) incidencia = round(Math.min(100, (afectados / evaluados) * 100), 2);
  const agente = pick(SANIDAD_AGENTES, s.agente);
  const categoria = pick(SANIDAD_CATEGORIAS, s.categoria) || SANIDAD_AGENTE_CATEGORIA[agente] || '';
  const horaRaw = String(s.hora || '').trim().slice(0, 5);
  const hora = /^\d{2}:\d{2}$/.test(horaRaw) ? horaRaw : '';
  const latRaw = s.lat == null || s.lat === '' ? NaN : num(s.lat);
  const lngRaw = s.lng == null || s.lng === '' ? NaN : num(s.lng);
  const coordsOk = Number.isFinite(latRaw) && Number.isFinite(lngRaw) && Math.abs(latRaw) <= 90 && Math.abs(lngRaw) <= 180;
  const accRaw = s.acc == null || s.acc === '' ? NaN : num(s.acc);
  const altRaw = s.altitud == null || s.altitud === '' ? NaN : num(s.altitud);
  const sintomas = Array.from(new Set((Array.isArray(s.sintomas) ? s.sintomas : []).filter((x) => SANIDAD_SINTOMAS[x])));
  return {
    id: String(s.id || fallbackId || uid()),
    fecha: s.fecha || nowISO(),
    hora,
    tecnico: String(s.tecnico || ''),
    categoria,
    agente,
    nombreAgente: String(s.nombreAgente || ''),
    especieAfectada: String(s.especieAfectada || ''),
    estrato: pick(SANIDAD_ESTRATOS, s.estrato),
    metodologia: pick(SANIDAD_METODOLOGIAS, s.metodologia),
    sitios: intVal(s.sitios, 0, 100000),
    sitioTipo: pick(SANIDAD_SITIO_TIPOS, s.sitioTipo),
    sitioRadioM: decVal(s.sitioRadioM, 0, 10000),
    arbolesEvaluados: evaluados,
    arbolesAfectados: afectados,
    incidenciaPct: incidencia,
    superficieAfectadaHa: decVal(s.superficieAfectadaHa, 0, 1000000),
    severidad: pick(SANIDAD_SEVERIDADES, s.severidad),
    defoliacionPct: decVal(s.defoliacionPct, 0, 100),
    distribucion: pick(SANIDAD_DISTRIBUCIONES, s.distribucion),
    sintomas,
    evidencia: pick(SANIDAD_EVIDENCIA, s.evidencia),
    especimen: pick(SANIDAD_ESPECIMEN, s.especimen),
    accion: pick(SANIDAD_ACCIONES, s.accion),
    recomendaciones: String(s.recomendaciones || ''),
    observaciones: String(s.observaciones || ''),
    lat: coordsOk ? latRaw : null,
    lng: coordsOk ? lngRaw : null,
    acc: Number.isFinite(accRaw) && accRaw >= 0 ? round(accRaw, 1) : null,
    altitud: Number.isFinite(altRaw) && altRaw >= -500 && altRaw <= 9000 ? round(altRaw, 1) : null,
    foto
  };
}

/* Convierte una foto de campo (cámara o galería) en JPEG comprimido para
   guardarla como evidencia sin agotar el almacenamiento del dispositivo. */
function imageFileToDataUrl(file, maxSide = 1280, quality = 0.72) {
  return new Promise((resolve, reject) => {
    if (!file) { reject(new Error('Sin archivo de imagen')); return; }
    let url = '';
    try { url = URL.createObjectURL(file); } catch (e) { reject(e); return; }
    const img = new Image();
    let done = false;
    const finish = (ok, val) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      try { URL.revokeObjectURL(url); } catch (e) {}
      if (ok) resolve(val); else reject(val);
    };
    const timer = setTimeout(() => finish(false, new Error('Tiempo agotado al abrir la fotografía')), 20000);
    img.onload = () => {
      try {
        const iw = img.naturalWidth || img.width || 0;
        const ih = img.naturalHeight || img.height || 0;
        if (!iw || !ih) { finish(false, new Error('Fotografía vacía')); return; }
        const scale = Math.min(1, maxSide / Math.max(iw, ih));
        const w = Math.max(1, Math.round(iw * scale));
        const h = Math.max(1, Math.round(ih * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = qrGet2d(canvas);
        if (!ctx) { finish(false, new Error('No se pudo procesar la fotografía')); return; }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        if (!/^data:image\/jpeg/i.test(dataUrl)) { finish(false, new Error('No se pudo convertir la fotografía')); return; }
        finish(true, dataUrl);
      } catch (e) { finish(false, e); }
    };
    img.onerror = () => finish(false, new Error('No se pudo abrir la fotografía'));
    try { img.decoding = 'async'; } catch (e) {}
    img.src = url;
  });
}

/* =========================================================================
   SiBiFor · Sistema Biométrico Forestal (CONAFOR, 2018)
   -------------------------------------------------------------------------
   Captura de parámetros por estado / UMAFOR / especie para tres familias:
   1) Volumen (Schumacher-Hall): vrtacc = a0·d^a1·h^a2, vramascc = b0·d²,
      vtacc = vrtacc + vramascc, vrtasc = vrtacc·g2 (δ1).
   2) Ahusamiento-volumen (Fang et al. 2000, sistema compatible).
   3) Índice de sitio (GADA Chapman-Richards, 3 parámetros).
   Las 6,414 ecuaciones oficiales vienen en el CD-ROM anexo al manual; aquí
   se capturan y validan las tablas oficiales que el usuario proporcione.
   ========================================================================= */
function sibiforEjemplos() {
  return [
    {
      id: 'sib-ej-0801-arizonica-vol',
      tipo: 'volumen', estado: '08', umafor: '0801', umaforNombre: 'Casas Grandes',
      sp: '3', especie: 'Pinus arizonica', grupo: 'pino',
      params: { a0: 0.000055, a1: 1.956748, a2: 0.945138, b0: 0.000068, g2: 0.796097 },
      stats: { n: 151, remc: 0.119, r2: 0.98 }, tref: 0,
      fuente: 'Manual SiBiFor 2018, Cuadro 3 (p. 28) y ejemplo (p. 29)',
      notas: 'Ejemplo del manual. El código sp 3 se asocia a Pinus arizonica por los parámetros del ejemplo. g2 (δ1) = 0.796097.',
      esEjemplo: true, creado: '2026-12-26T00:00:00.000Z', actualizado: '2026-12-26T00:00:00.000Z'
    },
    {
      id: 'sib-ej-0801-durangensis-vol',
      tipo: 'volumen', estado: '08', umafor: '0801', umaforNombre: 'Casas Grandes',
      sp: '2', especie: 'Pinus durangensis', grupo: 'pino',
      params: { a0: 0.000044, a1: 2.052745, a2: 0.897032, b0: 0.000078, g2: 0 },
      stats: { n: 152, remc: 0.117, r2: 0.98 }, tref: 0,
      fuente: 'Manual SiBiFor 2018, Cuadro 3 (p. 28) y ejemplo (p. 39)',
      notas: 'Ejemplo del manual. El código sp 2 se asocia a Pinus durangensis por los parámetros del ejemplo.',
      esEjemplo: true, creado: '2026-12-26T00:00:00.000Z', actualizado: '2026-12-26T00:00:00.000Z'
    },
    {
      id: 'sib-ej-0801-durangensis-ahus',
      tipo: 'ahusamiento', estado: '08', umafor: '0801', umaforNombre: 'Casas Grandes',
      sp: '2', especie: 'Pinus durangensis', grupo: 'pino',
      params: {
        a0: 0.000044, a1: 2.052745, a2: 0.897032,
        b1: 0.000008, b2: 0.000037, b3: 0.000029,
        p1: 0.045209, p2: 0.639983, g1: 0.883794, g2: 0.796097
      },
      stats: { n: 0, remc: 0, r2: 0 }, tref: 0,
      fuente: 'Manual SiBiFor 2018, ejemplo de aplicación (pp. 39-41)',
      notas: 'b1 = 0.000008 en el ejemplo resuelto (el texto del manual imprime 0.0000088; con 0.000008 se reproduce d16 = 14.01 cm).',
      esEjemplo: true, creado: '2026-12-26T00:00:00.000Z', actualizado: '2026-12-26T00:00:00.000Z'
    }
  ];
}
/* Modelos oficiales publicados para la UMAFOR 1005 "Santiago Papasquiaro y
   Anexos" (Quiñonez-Barraza, 2015, INIFAP): Schumacher-Hall para volumen de
   fuste (Vf) y volumen total árbol (Vta) de 8 especies. Se siembran una sola
   vez en la configuración (semilla1005) y quedan editables como el resto. */
function sibiforUmafor1005() {
  const rows = [
    ['Pd', 'Pinus durangensis', 'pino', [0.00012, 2.053, 0.624, 0.970, 0.112, 17.509, -0.063], [0.00011, 2.098, 0.663, 0.930, 0.194, 27.341, -0.129]],
    ['Pa', 'Pinus arizonica', 'pino', [0.00016, 2.031, 0.558, 0.980, 0.091, 12.296, -0.046], [0.00014, 2.105, 0.565, 0.945, 0.169, 20.846, -0.127]],
    ['Pl', 'Pinus leiophylla', 'pino', [0.00015, 1.843, 0.777, 0.990, 0.073, 9.704, -0.048], [0.00014, 1.936, 0.753, 0.937, 0.200, 24.293, -0.133]],
    ['Pt', 'Pinus teocote', 'pino', [0.00013, 1.819, 0.871, 0.942, 0.122, 24.716, -0.085], [0.00012, 1.910, 0.852, 0.841, 0.221, 40.713, -0.144]],
    ['Pen', 'Pinus engelmannii', 'pino', [0.00011, 2.036, 0.679, 0.990, 0.087, 9.918, -0.031], [0.00009, 2.179, 0.615, 0.843, 0.361, 39.436, -0.215]],
    ['Plu', 'Pinus lumholtzii', 'pino', [0.00006, 1.697, 1.296, 0.879, 0.158, 28.677, -0.089], [0.00006, 1.776, 1.236, 0.798, 0.229, 37.429, -0.131]],
    ['Pay', 'Pinus ayacahuite', 'pino', [0.00014, 1.815, 0.803, 0.967, 0.112, 15.702, -0.082], [0.00013, 1.873, 0.826, 0.903, 0.213, 26.603, -0.159]],
    ['Qs', 'Quercus sideroxila', 'hojosa', [0.00005, 2.062, 0.804, 0.986, 0.062, 13.595, 0.015], [0.00004, 2.302, 0.632, 0.979, 0.092, 17.452, 0.006]]
  ];
  const ts = '2026-12-29T00:00:00.000Z';
  const out = [];
  for (const [sp, especie, grupo, vf, vta] of rows) {
    for (const [volTipo, c, suf, lab] of [['fuste', vf, 'vf', 'Volumen de fuste (Vf)'], ['total', vta, 'vta', 'Volumen total árbol (Vta)']]) {
      out.push({
        id: 'sib-1005-' + sp.toLowerCase() + '-' + suf,
        tipo: 'volumen', estado: '10', umafor: '1005',
        umaforNombre: 'Santiago Papasquiaro y anexos',
        sp, especie, grupo, volTipo,
        params: { a0: c[0], a1: c[1], a2: c[2], b0: 0, g2: 0 },
        stats: { n: 0, remc: c[4], r2: c[3] },
        tref: 0,
        fuente: 'Quiñonez-Barraza (2015). Sistema Volumétrico Eco-regional para la UMAFOR 1005 “Santiago Papasquiaro y Anexos”. INIFAP, Campo Experimental Valle del Guadiana (cartel). Cuadro 1 (β0, β1, β2) y Cuadro 2 (validación).',
        notas: lab + ' = β0·Dn^β1·H^β2 (Dn en cm, H en m). Validación: R²a=' + c[3] + ', RCME=' + c[4] + ' m³, CV=' + c[5] + ' %, SP=' + c[6] + ' m³.',
        esEjemplo: false, origen: 'umafor1005',
        creado: ts, actualizado: ts
      });
    }
  }
  return out;
}
function sibiforTipoInfo(tipo) {
  return SIBIFOR_TIPOS[tipo] || SIBIFOR_TIPOS.volumen;
}
function sibiforEstadoNombre(code) {
  const c = String(code || '').padStart(2, '0');
  const e = SIBIFOR_ESTADOS.find((x) => x.c === c);
  return e ? e.n : '';
}
function normalizeSibiforParam(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const tipo = SIBIFOR_TIPOS[raw.tipo] ? raw.tipo : 'volumen';
  let estado = String(raw.estado || '').trim();
  if (/^\d{1,2}$/.test(estado)) estado = estado.padStart(2, '0');
  else {
    const byName = SIBIFOR_ESTADOS.find((e) => normKey(e.n) === normKey(estado));
    estado = byName ? byName.c : '';
  }
  const umafor = String(raw.umafor || '').replace(/\D/g, '').slice(0, 4);
  const especie = String(raw.especie || '').trim();
  if (!estado || !umafor || !especie) return null;
  const pin = (raw.params && typeof raw.params === 'object') ? raw.params : {};
  let params;
  if (tipo === 'volumen') {
    params = { a0: num(pin.a0), a1: num(pin.a1), a2: num(pin.a2), b0: num(pin.b0), g2: num(pin.g2) };
  } else if (tipo === 'ahusamiento') {
    params = {
      a0: num(pin.a0), a1: num(pin.a1), a2: num(pin.a2),
      b1: num(pin.b1), b2: num(pin.b2), b3: num(pin.b3),
      p1: num(pin.p1), p2: num(pin.p2), g1: num(pin.g1), g2: num(pin.g2)
    };
  } else {
    params = { a: num(pin.a), b0: num(pin.b0), b1: num(pin.b1) };
  }
  const sin = (raw.stats && typeof raw.stats === 'object') ? raw.stats : {};
  const ts = String(raw.actualizado || raw.creado || nowISO());
  const origen = raw.origen === 'umafor1005' ? 'umafor1005' : (raw.esEjemplo === true ? 'ejemplo' : 'capturado');
  return {
    id: String(raw.id || uid()),
    tipo,
    estado,
    umafor,
    umaforNombre: String(raw.umaforNombre || SIBIFOR_UMAFOR_REF[umafor] || (umaforFeatureByClave(umafor) || {}).n || '').trim(),
    sp: String(raw.sp == null ? '' : raw.sp).trim(),
    especie,
    grupo: String(raw.grupo || 'pino'),
    volTipo: tipo === 'volumen' ? (raw.volTipo === 'total' ? 'total' : 'fuste') : '',
    params,
    stats: {
      n: Math.max(0, Math.round(num(sin.n))),
      remc: num(sin.remc),
      r2: num(sin.r2)
    },
    tref: Math.max(0, num(raw.tref)),
    fuente: String(raw.fuente || '').trim(),
    notas: String(raw.notas || '').trim(),
    esEjemplo: raw.esEjemplo === true,
    origen,
    creado: String(raw.creado || ts),
    actualizado: ts
  };
}
function normalizeSibifor(s) {
  const src = (s && typeof s === 'object') ? s : { parametros: sibiforEjemplos() };
  const list = Array.isArray(src.parametros) ? src.parametros.slice() : [];
  const seeded = src.semilla1005 === true;
  /* Semilla única de los 16 modelos Vf/Vta de la UMAFOR 1005: si el usuario
     los elimina después, no se vuelven a inyectar. */
  if (!seeded) list.push(...sibiforUmafor1005());
  const seen = new Set();
  const parametros = [];
  for (const raw of list) {
    const r = normalizeSibiforParam(raw);
    if (!r) continue;
    if (seen.has(r.id)) r.id = uid();
    seen.add(r.id);
    parametros.push(r);
  }
  return { parametros, semilla1005: true };
}
function sibiforList() {
  return (db && db.config && db.config.sibifor && db.config.sibifor.parametros) || [];
}
function sibiforById(id) {
  return sibiforList().find((r) => r.id === id) || null;
}
function sibiforNumFmt(v) {
  const n = num(v);
  if (!Number.isFinite(n)) return '-';
  if (n === 0) return '0';
  const a = Math.abs(n);
  if (a >= 0.001) return String(round(n, 6));
  const exp = n.toExponential(4);
  return exp.replace('e-', '×10⁻').replace(/⁻(\d+)/, (_, d) => '⁻' + d.replace(/\d/g, (x) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+x]));
}
function sibiforParamSummary(rec) {
  const p = rec.params || {};
  if (rec.tipo === 'volumen') {
    return 'a0=' + sibiforNumFmt(p.a0) + ' · a1=' + sibiforNumFmt(p.a1) + ' · a2=' + sibiforNumFmt(p.a2) +
      ' · b0=' + sibiforNumFmt(p.b0) + (num(p.g2) > 0 ? ' · g2=' + sibiforNumFmt(p.g2) : '');
  }
  if (rec.tipo === 'ahusamiento') {
    return 'a0=' + sibiforNumFmt(p.a0) + ' · a1=' + sibiforNumFmt(p.a1) + ' · a2=' + sibiforNumFmt(p.a2) +
      ' · b1=' + sibiforNumFmt(p.b1) + ' · b2=' + sibiforNumFmt(p.b2) + ' · b3=' + sibiforNumFmt(p.b3) +
      ' · p1=' + sibiforNumFmt(p.p1) + ' · p2=' + sibiforNumFmt(p.p2) +
      ' · g1=' + sibiforNumFmt(p.g1) + ' · g2=' + sibiforNumFmt(p.g2);
  }
  return 'a=' + sibiforNumFmt(p.a) + ' · b0=' + sibiforNumFmt(p.b0) + ' · b1=' + sibiforNumFmt(p.b1) +
    (num(rec.tref) > 0 ? ' · t_ref=' + sibiforNumFmt(rec.tref) + ' años' : '');
}

/* Cálculos SiBiFor (funciones puras, verificadas contra los ejemplos del manual) */
function sibiforCalcVolumen(rec, d, h) {
  if (!rec || rec.tipo !== 'volumen') return { ok: false, error: 'Registro de volumen no válido' };
  const p = rec.params || {};
  d = num(d); h = num(h);
  if (!(d > 7.5)) return { ok: false, error: 'El diámetro normal debe ser mayor a 7.5 cm (manual SiBiFor)' };
  if (!(h > 0)) return { ok: false, error: 'La altura total debe ser mayor a 0 m' };
  if (!(num(p.a0) > 0 && num(p.a1) > 0 && num(p.a2) > 0)) return { ok: false, error: 'Faltan parámetros a0, a1 o a2 válidos' };
  const a0 = num(p.a0), a1 = num(p.a1), a2 = num(p.a2);
  const b0 = Math.max(0, num(p.b0));
  const vrtacc = a0 * Math.pow(d, a1) * Math.pow(h, a2);
  const vramas = b0 * d * d;
  const vtacc = vrtacc + vramas;
  const g2 = num(p.g2);
  const vrtasc = g2 > 0 ? vrtacc * g2 : null;
  return { ok: true, d, h, vrtacc, vramas, vtacc, vrtasc, g2 };
}
function sibiforCalcFang(rec, d, h, hst, hi) {
  if (!rec || rec.tipo !== 'ahusamiento') return { ok: false, error: 'Registro de ahusamiento no válido' };
  const p = rec.params || {};
  d = num(d); h = num(h); hst = num(hst); hi = num(hi);
  if (!(d > 7.5)) return { ok: false, error: 'El diámetro normal debe ser mayor a 7.5 cm (manual SiBiFor)' };
  if (!(h > 0)) return { ok: false, error: 'La altura total debe ser mayor a 0 m' };
  if (!(hst >= 0 && hst < h)) return { ok: false, error: 'La altura del tocón debe ser ≥ 0 y menor que la altura total' };
  if (!(hi >= hst && hi <= h)) return { ok: false, error: 'La altura de interés debe estar entre la altura del tocón y la altura total' };
  const a0 = num(p.a0), a1 = num(p.a1), a2 = num(p.a2);
  const b1 = num(p.b1), b2 = num(p.b2), b3 = num(p.b3);
  const p1 = num(p.p1), p2 = num(p.p2), g1 = num(p.g1), g2 = num(p.g2);
  if (!(a0 > 0 && a1 > 0 && a2 > 0 && b1 > 0 && b2 > 0 && b3 > 0)) return { ok: false, error: 'Los parámetros a0, a1, a2, b1, b2 y b3 deben ser mayores a 0' };
  if (!(p1 > 0 && p2 > p1 && p2 < 1)) return { ok: false, error: 'Debe cumplirse 0 < p1 < p2 < 1' };
  if (!(g1 > 0 && g2 > 0)) return { ok: false, error: 'g1 y g2 deben ser mayores a 0' };
  const k = Math.PI / 40000;
  const q = hi / h;
  /* Segmentos no traslapados: el punto de unión q = p2 pertenece al tramo superior. */
  const I2 = q >= p2 ? 1 : 0;
  const I1 = (q >= p1 && q < p2) ? 1 : 0;
  const beta = Math.pow(b1, 1 - (I1 + I2)) * Math.pow(b2, I1) * Math.pow(b3, I2);
  const r0 = Math.pow(1 - hst / h, k / b1);
  const r1 = Math.pow(1 - p1, k / b1);
  const r2 = Math.pow(1 - p2, k / b2);
  const alpha1 = Math.pow(1 - p1, (b2 - b1) * k / (b1 * b2));
  const alpha2 = Math.pow(1 - p2, (b3 - b2) * k / (b2 * b3));
  const den = b1 * (r0 - r1) + b2 * (r1 - alpha1 * r2) + b3 * alpha1 * r2;
  if (!(den > 0)) return { ok: false, error: 'El denominador de c1 no es válido con estos parámetros' };
  const c1 = Math.sqrt(a0 * Math.pow(d, a1) * Math.pow(h, a2 - k / b1) / den);
  const oneMinusQ = Math.max(0, 1 - q);
  const di = c1 * Math.sqrt(
    Math.pow(h, (k - b1) / b1) *
    Math.pow(oneMinusQ, (k - beta) / beta) *
    Math.pow(alpha1, I1 + I2) *
    Math.pow(alpha2, I2)
  );
  const disc = di * g1;
  const vi = c1 * c1 * Math.pow(h, k / b1) * (
    b1 * r0 + (I1 + I2) * (b2 - b1) * r1 + I2 * (b3 - b2) * alpha1 * r2 -
    beta * Math.pow(oneMinusQ, k / beta) * Math.pow(alpha1, I1 + I2) * Math.pow(alpha2, I2)
  );
  const V = a0 * Math.pow(d, a1) * Math.pow(h, a2);
  return {
    ok: true, d, h, hst, hi, q, k, I1, I2, beta, r0, r1, r2, alpha1, alpha2, c1,
    di, disc, vi, V, g1, g2
  };
}
function sibiforCalcSitio(rec, H1, t1, t2, tref) {
  if (!rec || rec.tipo !== 'sitio') return { ok: false, error: 'Registro de índice de sitio no válido' };
  const p = rec.params || {};
  const a = num(p.a), b0 = num(p.b0), b1 = num(p.b1);
  H1 = num(H1); t1 = num(t1); tref = num(tref) || num(rec.tref);
  const hasT2 = t2 != null && String(t2).trim() !== '';
  t2 = hasT2 ? num(t2) : 0;
  if (!(a > 0)) return { ok: false, error: 'El parámetro a debe ser mayor a 0' };
  if (!(b1 !== 0)) return { ok: false, error: 'El parámetro b1 no puede ser 0' };
  if (!(H1 > 0)) return { ok: false, error: 'La altura dominante H1 debe ser mayor a 0 m' };
  if (!(t1 > 0)) return { ok: false, error: 'La edad t1 debe ser mayor a 0 años' };
  if (!(tref > 0)) return { ok: false, error: 'La edad de referencia debe ser mayor a 0 años' };
  if (hasT2 && !(t2 > 0)) return { ok: false, error: 'La edad t2 debe ser mayor a 0 años' };
  const f = (t) => 1 - Math.exp(-a * t);
  const L0 = Math.log(f(t1));
  const A = Math.log(H1) - b0 * L0;
  const disc = A * A - 4 * b1 * L0;
  if (disc < 0) return { ok: false, error: 'El discriminante es negativo: revisa los parámetros y la edad t1' };
  const X = 0.5 * (A + Math.sqrt(disc));
  if (!(X > 0) || !Number.isFinite(X)) return { ok: false, error: 'La solución X no es válida con estos parámetros' };
  const expo = b0 + b1 / X;
  const IS = H1 * Math.pow(f(tref) / f(t1), expo);
  const H2 = hasT2 ? H1 * Math.pow(f(t2) / f(t1), expo) : null;
  return { ok: true, H1, t1, t2: hasT2 ? t2 : null, tref, a, b0, b1, L0, A, disc, X, expo, IS, H2 };
}

/* =========================================================================
   UMAFOR y cálculo de volumen del arbolado marcado
   -------------------------------------------------------------------------
   El shapefile UMAFORES_2013 (cargado en umafor-geo.js) permite identificar
   la UMAFOR de un predio por su límite geográfico. El predio guarda la clave
   y se vincula a los modelos SiBiFor de esa UMAFOR (incluidos los 16 modelos
   Vf/Vta de la UMAFOR 1005). En Marqueo se elige fórmula + coeficiente o
   modelos SiBiFor; sin modelo aplicable siempre hay respaldo en la fórmula.
   ========================================================================= */
const SIBIFOR_1005_ALIAS = {
  pd: ['pino durangensis', 'pino duranguense', 'pino durango'],
  pa: ['pino arizonica', 'pino arizona'],
  pl: ['pino leiophylla', 'pino chino'],
  pt: ['pino teocote', 'ocote'],
  pen: ['pino engelmannii', 'pino engelmann', 'pino real'],
  plu: ['pino lumholtzii', 'pino triste'],
  pay: ['pino ayacahuite', 'ayacahuite'],
  qs: ['quercus sideroxila', 'encino sideroxila', 'roble sideroxilo']
};

function umaforFeatures() {
  const g = window.UMAFOR_GEO;
  return g && Array.isArray(g.features) ? g.features : [];
}
function umaforFeatureByClave(clave) {
  const c = String(clave || '').replace(/\D/g, '').slice(0, 4);
  if (c.length !== 4) return null;
  return umaforFeatures().find((f) => f.c === c) || null;
}
function umaforPointInFeature(lng, lat, f) {
  const b = f && f.b;
  if (!b || lng < b[0] || lng > b[2] || lat < b[1] || lat > b[3]) return false;
  let inside = false;
  for (const ring of f.r || []) {
    let j = ring.length - 2;
    for (let i = 0; i < ring.length; i += 2) {
      const xi = ring[i], yi = ring[i + 1], xj = ring[j], yj = ring[j + 1];
      if (((yi > lat) !== (yj > lat)) && (lng < (xj - xi) * (lat - yi) / (yj - yi) + xi)) inside = !inside;
      j = i;
    }
  }
  return inside;
}
function umaforFeatureAt(lng, lat) {
  for (const f of umaforFeatures()) if (umaforPointInFeature(lng, lat, f)) return f;
  return null;
}
function umaforDetectGeometry(geom) {
  geom = validGeometry(geom);
  if (!geom) return null;
  const polys = geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates;
  const pts = [];
  for (const poly of polys) {
    const ring = poly && poly[0];
    if (!ring || ring.length < 3) continue;
    let sx = 0, sy = 0, n = 0;
    for (const p of ring) {
      const x = num(p[0]), y = num(p[1]);
      if (Number.isFinite(x) && Number.isFinite(y)) { sx += x; sy += y; n++; }
    }
    if (n) pts.push([sx / n, sy / n]);
    const step = Math.max(1, Math.floor(ring.length / 10));
    for (let i = 0; i < ring.length; i += step) {
      const x = num(ring[i][0]), y = num(ring[i][1]);
      if (Number.isFinite(x) && Number.isFinite(y)) pts.push([x, y]);
    }
  }
  if (!pts.length) return null;
  const counts = new Map();
  for (const [lng, lat] of pts) {
    for (const f of umaforFeatures()) {
      if (umaforPointInFeature(lng, lat, f)) counts.set(f.c, (counts.get(f.c) || 0) + 1);
    }
  }
  let best = null, bestN = 0;
  for (const [c, n] of counts) {
    if (n > bestN) { best = umaforFeatureByClave(c); bestN = n; }
  }
  return best;
}
function predioUmaforDetect(p) {
  if (!p) return null;
  let geom = validGeometry(p.geometria);
  if (!geom) {
    const a = authForPredio(p);
    if (a) geom = authGeometry(a);
  }
  if (!geom) {
    for (const r of p.rodales || []) {
      const g = validGeometry(r && r.geometria);
      if (g) { geom = g; break; }
    }
  }
  return geom ? umaforDetectGeometry(geom) : null;
}
function predioUmafor(p) {
  if (!p) return null;
  const c = String(p.umafor || '').replace(/\D/g, '').slice(0, 4);
  if (c.length === 4) {
    const f = umaforFeatureByClave(c);
    return {
      c,
      n: String(p.umaforNombre || (f ? f.n : '')).trim(),
      e: String(p.umaforEntidad || (f ? f.e : '')).trim()
    };
  }
  const f = predioUmaforDetect(p);
  return f ? { c: f.c, n: f.n, e: f.e } : null;
}
function sibiforModelsForUMAFOR(umafor, includeExamples) {
  const c = String(umafor || '').replace(/\D/g, '').slice(0, 4);
  if (c.length !== 4) return [];
  return sibiforList().filter((r) => r.tipo === 'volumen' && r.umafor === c && (includeExamples || !r.esEjemplo));
}
function sibiforHasModelsForUMAFOR(umafor) {
  return sibiforModelsForUMAFOR(umafor).length > 0;
}
function sibiforVolTipoLabel(rec) {
  if (!rec || rec.tipo !== 'volumen') return '';
  return rec.volTipo === 'total' ? 'Vta · volumen total árbol' : 'Vf · volumen de fuste';
}
function sibiforSpeciesMatches(rec, especie) {
  const q = normKey(especie);
  if (!q || !rec) return false;
  const tokens = String(rec.especie || '').split(/\s+/).map(normKey).filter(Boolean);
  const gen = tokens[0] || '';
  const ep = tokens[1] || '';
  if (gen && ep && q.includes(gen) && q.includes(ep)) return true;
  if (ep && ep.length >= 5 && q.includes(ep)) return true;
  if (rec.umafor === '1005') {
    const aliases = SIBIFOR_1005_ALIAS[String(rec.sp || '').toLowerCase()] || [];
    if (aliases.some((a) => { const na = normKey(a); return na && q.includes(na); })) return true;
  }
  return false;
}
function sibiforVolumeModelFor(p, grupo, especie) {
  const u = predioUmafor(p);
  if (!u) return null;
  const models = sibiforModelsForUMAFOR(u.c, false);
  if (!models.length) return null;
  const fuste = models.filter((m) => (m.volTipo || 'fuste') !== 'total');
  const ordered = fuste.length ? [fuste, models] : [models];
  const gid = grupo || (especie ? authSpeciesGroup(especie) : '');
  if (especie) {
    for (const list of ordered) {
      const hits = list.filter((m) => sibiforSpeciesMatches(m, especie));
      if (hits.length) return hits[0];
    }
    return null;
  }
  for (const list of ordered) {
    const hits = list.filter((m) => m.grupo === gid);
    if (hits.length === 1) return hits[0];
  }
  return null;
}
function predioVolModo(p) {
  if (p && (p.volModo === 'sibifor' || p.volModo === 'formula')) return p.volModo;
  const u = predioUmafor(p);
  return u && sibiforHasModelsForUMAFOR(u.c) ? 'sibifor' : 'formula';
}
function calcTreeVol(p, grupo, especie, d, h) {
  const g = grupoById(grupo || (especie ? authSpeciesGroup(especie) : 'pino'));
  const formula = (reason) => ({
    vol: volOf(d, h, g.coef), source: 'formula', coef: g.coef, model: null, reason: reason || ''
  });
  if (!p || predioVolModo(p) !== 'sibifor') return formula('');
  const model = sibiforVolumeModelFor(p, grupo || g.id, especie);
  if (!model) return formula('sin-modelo');
  const res = sibiforCalcVolumen(model, d, h);
  if (!res.ok) return formula(res.error || 'modelo-invalido');
  return { vol: res.vrtacc, source: 'sibifor', coef: g.coef, model, reason: '' };
}
function markVol(p, m) {
  if (!m) return 0;
  return calcTreeVol(p, m.grupo, m.especie, m.diametro, m.altura).vol;
}
function recalcPredioVolumes(p, force) {
  if (!p) return 0;
  /* En modo fórmula no se tocan marcas históricas ya guardadas (conservan su
     volumen); al cambiar explícitamente de modo se pasa force = true. */
  if (!force && predioVolModo(p) !== 'sibifor') return 0;
  let n = 0;
  for (const r of p.rodales || []) {
    for (const m of r.marcas || []) {
      m.vol = round(markVol(p, m), 3);
      n++;
    }
  }
  return n;
}
function recalcAllMarkVolumes(force) {
  let n = 0;
  for (const p of (db && db.predios) || []) n += recalcPredioVolumes(p, !!force);
  return n;
}
function ensureUMAFORData() {
  if (!db || !Array.isArray(db.predios)) return false;
  let changed = false;
  for (const p of visiblePredios()) {
    const prevModo = p.volModo;
    const u = predioUmafor(p);
    if (!u) continue;
    if (p.umafor !== u.c || p.umaforNombre !== u.n || p.umaforEntidad !== u.e) {
      p.umafor = u.c;
      p.umaforNombre = u.n;
      p.umaforEntidad = u.e;
      changed = true;
    }
    if (p.volModo !== 'sibifor' && p.volModo !== 'formula') p.volModo = '';
  }
  return changed;
}

/* =========================================================================
   Manejo forestal · base técnica del marqueo
   -------------------------------------------------------------------------
   Catálogo en manejo-forestal.js: métodos (MMOBI, MDS, SICODESI, SICOSUP,
   SISISE, SISCOMA, mixto) y tratamientos silvícolas. El rodal guarda
   metodoManejo y tratamientoSilvicola; la guía los explica al personal.
   ========================================================================= */
function manejoCatalog() {
  return window.MANEJO_FORESTAL || { metodos: {}, tratamientos: {}, ordenMetodos: [], ordenTratamientos: [], refs: {} };
}
function manejoMetodoInfo(id) {
  const c = manejoCatalog();
  return (c.metodos && c.metodos[id]) || null;
}
function manejoTratamientoInfo(id) {
  const c = manejoCatalog();
  return (c.tratamientos && c.tratamientos[id]) || null;
}
function manejoMetodoLabel(id) {
  const m = manejoMetodoInfo(id);
  return m ? m.corto + ' · ' + m.nombre : '';
}
function manejoTratamientoLabel(id) {
  const t = manejoTratamientoInfo(id);
  return t ? t.nombre : '';
}
function guessManejoFromText(text) {
  const q = normKey(text);
  const out = { metodo: '', tratamiento: '' };
  if (!q) return out;
  if (/mmobi|mexicanodeordenaciondebosquesirregulares|ordenaciondebosquesirregulares/.test(q)) out.metodo = 'mmobi';
  else if (/sicodesi|conservacionydesarrollosilvicola/.test(q)) out.metodo = 'sicodesi';
  else if (/sicosup|cortassucesivasdeproteccion/.test(q)) out.metodo = 'sicosup';
  else if (/sisise|sistemasilvicoladeseleccion/.test(q)) out.metodo = 'sisise';
  else if (/siscma|sistemadecortasamatarrasa/.test(q)) out.metodo = 'siscma';
  else if (/mds|metododedesarrollosilvicola|desarrollosilvicola/.test(q)) out.metodo = 'mds';
  else if (/metodomixto|mixto/.test(q)) out.metodo = 'mixto';
  if (/liberacion|preaclareo/.test(q)) out.tratamiento = 'liberacion_preaclareo';
  else if (/regeneracion|arbolespadres|semilleros/.test(q)) out.tratamiento = 'regeneracion_arboles_padres';
  else if (/primeraclareo|aclareo1|1eraclareo|1oaclareo/.test(q)) out.tratamiento = 'aclareo_1';
  else if (/segundoaclareo|aclareo2|2oaclareo/.test(q)) out.tratamiento = 'aclareo_2';
  else if (/terceraclareo|aclareo3|3eraclareo|3oaclareo/.test(q)) out.tratamiento = 'aclareo_3';
  else if (/cuartoaclareo|aclareo4|4oaclareo/.test(q)) out.tratamiento = 'aclareo_4';
  else if (/saneamiento|sanitario/.test(q)) out.tratamiento = 'saneamiento';
  else if (/matarrasa|cortatotal/.test(q)) out.tratamiento = 'matarrasa';
  else if (/seleccion/.test(q)) out.tratamiento = 'seleccion';
  else if (/nocorta|conservacion/.test(q)) out.tratamiento = 'no_corta';
  return out;
}
function normalizeManejoMetodo(v) {
  const c = manejoCatalog();
  const k = String(v || '').trim();
  if (k && c.metodos && c.metodos[k]) return k;
  const g = guessManejoFromText(k);
  return g.metodo && c.metodos && c.metodos[g.metodo] ? g.metodo : '';
}
function normalizeManejoTratamiento(v) {
  const c = manejoCatalog();
  const k = String(v || '').trim();
  if (k && c.tratamientos && c.tratamientos[k]) return k;
  const g = guessManejoFromText(k);
  return g.tratamiento && c.tratamientos && c.tratamientos[g.tratamiento] ? g.tratamiento : '';
}
function manejoShortText(r) {
  if (!r) return '';
  const m = manejoMetodoInfo(r.metodoManejo);
  const t = manejoTratamientoInfo(r.tratamientoSilvicola);
  return [m ? m.corto : '', t ? t.nombre : ''].filter(Boolean).join(' · ');
}

function normalize(d) {
  d = d || {};
  d.version = 5;
  d.demo = d.demo === true;
  d.config = d.config || {};
  const cfg = { ...DEFAULT_CONFIG, ...d.config };
  cfg.diametros = (cfg.diametros || []).map(num).filter((n) => n > 0).sort((a, b) => a - b);
  cfg.alturas = (cfg.alturas || []).map(num).filter((n) => n > 0).sort((a, b) => a - b);
  if (!cfg.diametros.length) cfg.diametros = DEFAULT_CONFIG.diametros.slice();
  if (!cfg.alturas.length) cfg.alturas = DEFAULT_CONFIG.alturas.slice();
  cfg.grupos = (cfg.grupos && cfg.grupos.length ? cfg.grupos : GRUPOS_BASE).map((g) => ({
    id: String(g.id),
    nombre: String(g.nombre || g.id),
    coef: num(g.coef) || 0.45,
    color: g.color || '#2f7d4f'
  }));
  if (!cfg.grupos.some((g) => g.id === 'pino')) cfg.grupos.unshift(GRUPOS_BASE[0]);
  cfg.sibifor = normalizeSibifor(cfg.sibifor);
  d.config = cfg;

  d.predios = (d.predios || []).map((p) => {
    const predio = {
      id: p.id || uid(),
      nombre: String(p.nombre || 'Predio'),
      municipio: String(p.municipio || ''),
      estado: String(p.estado || ''),
      anualidad: num(p.anualidad) || new Date().getFullYear(),
      superficieHa: num(p.superficieHa),
      autorizacionId: String(p.autorizacionId || ''),
      geometria: validGeometry(p.geometria) || null,
      limiteFuente: String(p.limiteFuente || ''),
      umafor: String(p.umafor || '').replace(/\D/g, '').slice(0, 4),
      umaforNombre: String(p.umaforNombre || ''),
      umaforEntidad: String(p.umaforEntidad || ''),
      volModo: p.volModo === 'sibifor' || p.volModo === 'formula' ? p.volModo : '',
      rodales: []
    };
    predio.rodales = (p.rodales || []).map((r) => {
      const geom = validGeometry(r.geometria) || demoGeometry(predio.nombre, r.numero);
      let sup = num(r.superficieHa);
      if (!sup && geom) sup = round(areaHa(geom), 2);

      const marqueos = (r.marqueos || []).filter((m) => m && (m.id || m.nombre)).map((m) => ({
        id: String(m.id || uid()),
        nombre: String(m.nombre || 'Marqueo'),
        folio: String(m.folio || ''),
        fecha: m.fecha || m.creado || nowISO(),
        estado: m.estado === 'cerrado' ? 'cerrado' : 'abierto',
        nota: String(m.nota || ''),
        creado: m.creado || m.fecha || nowISO(),
        modo: m.modo === 'resumen' ? 'resumen' : 'arbol',
        resumen: normalizeResumen(m.resumen)
      }));

      let marcas = (r.marcas || []).map((m) => ({
        id: m.id || uid(),
        grupo: m.grupo || 'pino',
        especie: String(m.especie || ''),
        diametro: num(m.diametro),
        altura: num(m.altura),
        vol: num(m.vol),
        lat: m.lat != null ? num(m.lat) : null,
        lng: m.lng != null ? num(m.lng) : null,
        acc: m.acc != null ? num(m.acc) : null,
        marcador: String(m.marcador || ''),
        marqueoId: m.marqueoId ? String(m.marqueoId) : '',
        ts: m.ts || nowISO()
      }));

      /* Compatibilidad: los datos anteriores no tenían marqueos parciales.
         Si hay marcas sin marqueo, se agrupan en un “Marqueo 1”. */
      if (!marqueos.length && marcas.length) {
        const first = marcas.reduce((a, b) => (new Date(a.ts) <= new Date(b.ts) ? a : b), marcas[0]);
        marqueos.push({
          id: 'mq-' + (r.id || uid()),
          nombre: 'Marqueo 1',
          folio: '',
          fecha: first.ts,
          estado: 'abierto',
          nota: 'Marqueo migrado de la versión anterior',
          creado: first.ts,
          modo: 'arbol',
          resumen: { filas: [], nota: '', actualizado: '' }
        });
      }
      if (marqueos.length) {
        const ids = new Set(marqueos.map((m) => m.id));
        const fallback = marqueos[0].id;
        marcas = marcas.map((m) => ({ ...m, marqueoId: ids.has(m.marqueoId) ? m.marqueoId : fallback }));
      } else {
        marcas = marcas.map((m) => ({ ...m, marqueoId: '' }));
      }

      let activo = r.activoMarqueo;
      if (!marqueos.some((m) => m.id === activo)) {
        activo = marqueos.length ? marqueos[marqueos.length - 1].id : null;
      }

      const autorizado = {};
      const existencias = {};
      for (const g of cfg.grupos) {
        autorizado[g.id] = num((r.autorizado || {})[g.id]);
        existencias[g.id] = num((r.existencias || {})[g.id]);
      }
      const existTotal = num(r.existTotal) || sum(Object.values(existencias), (x) => x);
      const v = r.validacion && typeof r.validacion === 'object' ? r.validacion : null;
      const manejoAuto = guessManejoFromText(r.tratamiento || '');

      return {
        id: r.id || uid(),
        numero: String(r.numero || '1'),
        nombre: String(r.nombre || ''),
        anualidad: (r.anualidad != null && String(r.anualidad).trim() !== '') ? num(r.anualidad) : predio.anualidad,
        superficieHa: sup,
        intensidad: num(r.intensidad),
        clasSup: String(r.clasSup || ''),
        tratamiento: String(r.tratamiento || ''),
        metodoManejo: normalizeManejoMetodo(r.metodoManejo) || manejoAuto.metodo,
        tratamientoSilvicola: normalizeManejoTratamiento(r.tratamientoSilvicola) || manejoAuto.tratamiento,
        subclas: String(r.subclas || ''),
        nsup: num(r.nsup),
        autorizado,
        existencias,
        existTotal,
        observaciones: String(r.observaciones || ''),
        validacion: v ? {
          estado: ['dentro', 'parcial', 'fuera', 'sin_autorizacion'].includes(v.estado) ? v.estado : 'sin_autorizacion',
          pct: num(v.pct),
          n: num(v.n),
          dentro: num(v.dentro),
          authId: String(v.authId || ''),
          fecha: v.fecha || ''
        } : null,
        geometria: geom || null,
        marqueos,
        activoMarqueo: activo,
        marcas,
        fauna: (r.fauna || []).map((f) => normalizeFauna(f)),
        sanidad: Array.isArray(r.sanidad) ? r.sanidad.map((s) => normalizeSanidad(s)) : []
      };
    });
    return predio;
  });
  d.autorizaciones = (d.autorizaciones || []).map((a) => normalizeAutorizacion(a));
  /* Enlaza en ambos sentidos y evita autorizaciones huérfanas. */
  for (const a of d.autorizaciones) {
    if (!a.predioId) continue;
    const p = d.predios.find((x) => x.id === a.predioId);
    if (p) {
      p.autorizacionId = a.id;
      if (!p.geometria) {
        const ag = authGeometry(a);
        if (ag) {
          p.geometria = ag;
          if (!p.limiteFuente) p.limiteFuente = 'oficio';
        }
      }
    } else a.predioId = '';
  }
  return d;
}

function readIdbMeta() {
  try {
    const m = JSON.parse(localStorage.getItem(IDB_META_KEY) || 'null');
    if (m && typeof m.ts === 'number') return m;
  } catch (e) {}
  return null;
}
/* Respaldo ampliado en IndexedDB: localStorage tiene ~5 MB por origen y un
   listado shapefile completo con geometrías puede superarlo. Cuando la cuota
   se agota, el estado se guarda en IndexedDB y se marca la fecha para
   hidratarlo al abrir la app. */
function idbOpen() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) { reject(new Error('IndexedDB no disponible')); return; }
    let req;
    try { req = window.indexedDB.open(IDB_NAME, 1); } catch (e) { reject(e); return; }
    req.onupgradeneeded = () => {
      try {
        const idb = req.result;
        if (!idb.objectStoreNames.contains(IDB_STORE)) idb.createObjectStore(IDB_STORE);
      } catch (e) {}
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('IndexedDB no disponible'));
    req.onblocked = () => reject(new Error('IndexedDB bloqueado'));
  });
}
async function idbGetRaw(key) {
  const idb = await idbOpen();
  return new Promise((resolve, reject) => {
    try {
      const tx = idb.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get(key);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error || new Error('Lectura IndexedDB falló'));
      tx.oncomplete = () => { try { idb.close(); } catch (e) {} };
    } catch (e) { try { idb.close(); } catch (err) {} reject(e); }
  });
}
async function idbPutRaw(key, val) {
  const idb = await idbOpen();
  return new Promise((resolve, reject) => {
    try {
      const tx = idb.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(val, key);
      tx.oncomplete = () => { try { idb.close(); } catch (e) {} resolve(true); };
      tx.onerror = () => { try { idb.close(); } catch (e) {} reject(tx.error || new Error('Escritura IndexedDB falló')); };
      tx.onabort = () => { try { idb.close(); } catch (e) {} reject(tx.error || new Error('Escritura IndexedDB cancelada')); };
    } catch (e) { try { idb.close(); } catch (err) {} reject(e); }
  });
}
async function idbHydrate() {
  const meta = readIdbMeta();
  if (!meta) return false;
  try {
    const rec = await idbGetRaw(IDB_STATE_KEY);
    if (!rec || !rec.data || !Array.isArray(rec.data.predios)) return false;
    db = normalize(rec.data);
    storageMode = 'idb';
    return true;
  } catch (e) {
    console.warn('No se pudo leer el respaldo ampliado', e);
    return false;
  }
}
function storageModeLabel() {
  if (storageMode === 'idb') return 'Respaldo ampliado (IndexedDB)';
  if (storageMode === 'error') return 'Solo memoria · sin espacio';
  return 'Local del dispositivo';
}

function load() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.predios)) return normalize(parsed);
    }
  } catch (e) {
    console.warn('No se pudo leer el almacenamiento', e);
  }
  const seeded = normalize(seed());
  try { localStorage.setItem(LS_KEY, JSON.stringify(seeded)); } catch (e) { console.warn(e); }
  return seeded;
}

/* =========================================================================
   Autorizaciones SEMARNAT (QR del oficio, PDF o texto)
   -------------------------------------------------------------------------
   El QR de los resolutivos de la SEMARNAT contiene la URL del PDF oficial.
   La app lee el QR, descarga/abre el oficio y extrae de su texto los datos
   del predio, las superficies, los volúmenes por anualidad, el marqueo y
   las condicionantes. Todo queda en el dispositivo y, si hay Supabase,
   se sincroniza con las tablas rodal_autorizaciones*.
   ========================================================================= */

function stripAccents(s) {
  return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

/* Algunos PDF de la SEMARNAT traen la fuente sin mapa Unicode y los acentos
   llegan como U+FFFD. Se reparan las palabras que aparecen en los campos. */
function repairAuthText(s) {
  const map = [
    ['Mtodo', 'Método'], ['mtodo', 'método'], ['cbicos', 'cúbicos'], ['Cbicos', 'Cúbicos'],
    ['Pgina', 'Página'], ['Vrtice', 'Vértice'], ['Da-Mes-Ao', 'Día-Mes-Año'],
    ['aos', 'años'], ['Aos', 'Años'], ['silvcola', 'silvícola'], ['Mxico', 'México'],
    ['nmero', 'número'], ['Nmero', 'Número'], ['reas', 'áreas'], ['rea', 'área'],
    ['proteccin', 'protección'], ['conservacin', 'conservación'], ['Ubicacin', 'Ubicación'],
    ['ejecucin', 'ejecución'], ['tcnica', 'técnica'], ['BITCORA', 'BITÁCORA'],
    ['Cdigo', 'Código'], ['identificacin', 'identificación'], ['Autorizacin', 'Autorización'],
    ['Pblico', 'Público'], ['pblico', 'público'], ['Jos', 'José'], ['Mara', 'María']
  ];
  let out = String(s || '').replace(/\uFFFD/g, '');
  for (const [bad, good] of map) {
    out = out.split(bad).join(good);
  }
  return out.replace(/\s+/g, ' ').trim();
}

function parseAuthDate(v) {
  const m = String(v || '').match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
  if (!m) return '';
  const y = m[3].length === 2 ? '20' + m[3] : m[3];
  return y + '-' + String(m[2]).padStart(2, '0') + '-' + String(m[1]).padStart(2, '0');
}

const AUTH_MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

function authFechaTexto(txt) {
  const m = String(txt || '').match(/(\d{1,2})\s+de\s+([A-Za-zÁÉÍÓÚáéíóúñ]+)\s+de\s+(\d{4})/);
  if (!m) return '';
  const k = AUTH_MESES.indexOf(stripAccents(m[2]).toLowerCase());
  if (k < 0) return '';
  return m[3] + '-' + String(k + 1).padStart(2, '0') + '-' + String(m[1]).padStart(2, '0');
}

const AUTH_ESTADOS = 'Aguascalientes|Baja California(?: Sur)?|Campeche|Chiapas|Chihuahua|Ciudad de M.xico|Coahuila(?: de Zaragoza)?|Colima|Durango|Guanajuato|Guerrero|Hidalgo|Jalisco|M.xico|Michoac.n(?: de Ocampo)?|Morelos|Nayarit|Nuevo Le.n|Oaxaca|Puebla|Quer.taro(?: Arteaga)?|Quintana Roo|San Luis Potos.|Sinaloa|Sonora|Tabasco|Tamaulipas|Tlaxcala|Veracruz(?: de Ignacio de la Llave)?|Yucat.n|Zacatecas';

/* La tabla “Nombre del predio | Municipio | Estado | Titular” de algunos
   oficios (formato 2026) viene en celdas separadas por varios espacios; al
   aplanar el texto se pierden los límites de columna, así que se lee primero
   por renglones. El titular suele ocupar varios renglones. */
function parseAuthPredioTable(raw) {
  const lines = String(raw || '').replace(/\r/g, '').replace(/\u00a0/g, ' ').split('\n')
    .map((l) => l.replace(/[ \t]+$/g, '')).filter((l) => l.trim() !== '');
  for (let i = 0; i < lines.length; i++) {
    const head = lines[i];
    if (!/^\s*Nombre del predio\b/i.test(head) || !/\bMunicipio\b/.test(head) || !/\bEstado\b/.test(head) || !/\bTitular\b/.test(head)) continue;
    const next = lines[i + 1] || '';
    const cells = next.trim().split(/\s{2,}/).map((x) => x.trim()).filter(Boolean);
    if (cells.length < 4) continue;
    const row = { predio: cells[0], municipio: cells[1], estado: cells[2], titular: cells.slice(3).join(' ') };
    for (let k = i + 2; k < lines.length && k < i + 20; k++) {
      const ln = lines[k].trim();
      if (!ln) continue;
      if (/^(Ubicaci.n\b|Datum\s*:|Nombre del predio\b|V.rtice\b|\d+\.\s+[A-ZÁÉÍÓÚ])/i.test(ln)) break;
      row.titular = (row.titular + ' ' + ln).trim();
    }
    row.predio = repairAuthText(row.predio);
    row.municipio = repairAuthText(row.municipio);
    row.estado = repairAuthText(row.estado);
    row.titular = repairAuthText(row.titular);
    return row;
  }
  return null;
}

/* Lista de especies del resolutivo: tolera la omisión de “por” y la coma
   entre género y epíteto (“Pinus, arizonica”) o el error de captura “Pimus”. */
function cleanAuthSpecies(raw) {
  const fix = (x) => String(x || '').replace(/\bPimus\b/g, 'Pinus');
  const tokens = String(raw || '').split(/\s*,\s*|\s+y\s+/i).map((x) => repairAuthText(x)).filter(Boolean);
  const out = [];
  for (let i = 0; i < tokens.length; i++) {
    let cur = fix(tokens[i]);
    const next = tokens[i + 1] || '';
    if (/^[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+$/.test(cur) && /^[a-záéíóúñ]/.test(next)) {
      cur += ' ' + fix(next);
      i++;
    }
    out.push(cur);
  }
  return out;
}

/* Extrae la información del texto del resolutivo. Tolera texto copiado de
   Adobe, de un PDF escaneado con OCR o del propio visor de la SEMARNAT. */
function parseResolutivo(raw) {
  const texto = String(raw || '');
  const t = texto.replace(/\u00a0/g, ' ').replace(/[ \t]+/g, ' ').replace(/\s*\n\s*/g, ' ').trim();
  const out = {
    texto, origen: 'texto', especies: [], normas: [], vertices: [], anualidades: [],
    areasProteccion: {}, alertas: []
  };
  const grab = (re, i = 1) => {
    const m = t.match(re);
    return m ? repairAuthText(m[i]) : '';
  };
  const numInt = (v) => parseInt(String(v || '').replace(/[^\d]/g, ''), 10) || 0;

  out.oficio = grab(/OFICIO\s+N[.ºo°]?\s*([^\s]+)/i);
  out.bitacora = grab(/BIT.CORA:\s*([^\s]+)/i);
  out.fechaOficio = authFechaTexto(t);
  const table = parseAuthPredioTable(texto);
  out.predio = (table && table.predio) ||
    grab(/Nombre del predio:\s*(.+?)(?=\s+(?:Ubicaci.n|Datum|V.rtice|Nombre del predio)\b|\s+[123]\.\s+[A-ZÁÉÍÓÚ]|$)/i) ||
    grab(/([A-ZÁÉÍÓÚÑ][A-ZÁÉÍÓÚÑ0-9 .,'()\-]{3,}?)\s+Con fundamento/i);
  if (out.predio) out.predio = out.predio.split(/\s+POR CONDUCTO\b/i)[0].trim();
  if (!out.predio) out.alertas.push('No se encontró el nombre del predio');
  if (table) {
    out.municipio = table.municipio || '';
    out.estado = table.estado || '';
    out.titular = table.titular || '';
  }

  const esc = String(out.predio || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  if (out.predio && (!out.municipio || !out.estado || !out.titular)) {
    const hIdx = t.search(/Nombre del predio\s+Municipio\s+Estado\s+Titular/i);
    const md = hIdx >= 0
      ? t.slice(hIdx).match(new RegExp(esc + '\\s+(.+?)\\s+(' + AUTH_ESTADOS + ')\\s+([\\s\\S]*?)\\s+Ubicaci.n', 'i'))
      : null;
    if (md) {
      if (!out.municipio) out.municipio = repairAuthText(md[1]);
      if (!out.estado) out.estado = repairAuthText(md[2]);
      if (!out.titular) out.titular = repairAuthText(md[3]);
    }
  }
  out.datum = grab(/Datum:\s*([A-Za-z0-9]+)/i);

  /* Vértices en UTM con o sin decimales (los oficios recientes los traen con
     tres decimales). Se corta la tabla en el punto 2 y se aceptan sólo
     renglones numerados en orden para no confundir pies de página. */
  const vStart = t.search(/Latitud Norte\s*\/?\s*Y\s*\(m\)/i);
  if (vStart >= 0) {
    const rest = t.slice(vStart);
    const vEndM = rest.match(/2\.\s+TURNO/i);
    const seg = rest.slice(0, vEndM ? vEndM.index : 2500);
    const re = /(\d{1,3})\.?\s+(\d{4,9}(?:\.\d+)?)\s+(\d{5,9}(?:\.\d+)?)/g;
    let m;
    while ((m = re.exec(seg))) {
      const n = numInt(m[1]);
      if (n === out.vertices.length + 1) out.vertices.push({ n, x: num(m[2]), y: num(m[3]) });
    }
  }

  const i2 = t.search(/2\.\s+TURNO/i);
  const i3 = t.search(/3\.\s+SUPERFICIES/i);
  if (i2 >= 0 && i3 > i2) {
    const sec2 = t.slice(i2, i3);
    const m = sec2.match(new RegExp(esc + '\\s+(\\d{1,3})\\s+(\\d{1,3})\\s+([\\s\\S]+?)\\s+(\\d{1,2}\\/\\d{1,2}\\/\\d{2,4})'));
    if (m) {
      out.turno = numInt(m[1]);
      out.cicloCorta = numInt(m[2]);
      const mid = repairAuthText(m[3]);
      const sm = mid.match(/^(Combinado o mixto|Selecci.n|Aclareo|Monte alto|Monte bajo|Alto|Bajo)\s+([\s\S]+)$/i);
      if (sm) { out.sistemaSilvicola = repairAuthText(sm[1]); out.metodo = repairAuthText(sm[2]); }
      else out.metodo = mid;
      out.vigencia = parseAuthDate(m[4]);
    }
  }

  const i4 = t.search(/4\. El responsable/i);
  if (i3 >= 0 && i4 > i3) {
    const sec3 = t.slice(i3, i4);
    const a = sec3.match(new RegExp(esc + '\\s+([\\d.,]+)\\s+([\\d.,]+)\\s+([\\d.,]+)'));
    if (a) {
      out.superficieTotalHa = num(a[1]);
      out.superficieForestalHa = num(a[2]);
      out.superficieAprovecharHa = num(a[3]);
    }
    const b = sec3.match(/Superficie a intervenir[\s\S]*?Volumen \(metros c.bicos\)\s+[^\d]+?([\d.,]+)\s*\([\s\S]*?\)\s*([\d.,]+)\s*\(/i);
    if (b) { out.superficieIntervenirHa = num(b[1]); out.volumenTotalM3 = num(b[2]); }
    const re = /(\d{1,2})\s+(\d{1,2}\/\d{1,2}\/\d{2,4})\s*-\s*(\d{1,2}\/\d{1,2}\/\d{2,4})\s+([^\d]+?)\s+([\d.,]+)\s+([\d.,]+)\s+(Metros\s+c.bicos(?:\s+v\.t\.a\.)?)/gi;
    let m;
    while ((m = re.exec(sec3))) {
      const inicio = parseAuthDate(m[2]);
      const fin = parseAuthDate(m[3]);
      out.anualidades.push({
        anualidad: numInt(m[1]),
        clave: authKeyFromPeriod({ inicio, fin }),
        inicio,
        fin,
        especie: repairAuthText(m[4]),
        superficieHa: num(m[5]),
        volumenM3: num(m[6]),
        unidad: repairAuthText(m[7])
      });
    }
  }

  out.responsable = grab(/responsable de la ejecuci.n[\s\S]{0,140}?ser.:\s*(.+?),\s*inscrito en el Registro Forestal Nacional/i);
  out.registroForestal = grab(/inscrito en el Registro Forestal Nacional en\s*(.+?),\s*y ser/i);
  const mart = t.match(/Monograma\/color\s+([A-Z0-9][A-Z0-9-]{1,20})\s+([A-Z0-9][A-Z0-9-]{1,20})\s+6\./i);
  out.martillo = mart ? repairAuthText(mart[1]) : '';
  out.monograma = mart ? repairAuthText(mart[2]) : '';
  out.codigoIdentificacion = grab(/C.digo de identificaci.n[\s\S]{0,150}?\s([A-Z0-9][A-Z0-9\/.-]{5,})\s*7\./i);

  const esp = grab(/Las especies\s+(?:por\s+)?aprovechar\s+ser.n\s+las siguientes:\s*(.+?)\.\s*\d+\./i);
  if (esp) out.especies = cleanAuthSpecies(esp);

  out.normas = Array.from(new Set((t.match(/NOM-\d{3}-SEMARNAT(?:\/[A-Z]+)?-\d{4}/gi) || []).map((x) => x.toUpperCase())));

  const prot = grab(/segregar las siguiente superficie:\s*(.+?)\.\s*13\./i);
  if (prot) {
    const re = /([\d]{1,5}-[\d]{2}-[\d]{2})\s*Has?\.?\s*de\s+([^,]+?)(?=(?:\s*,\s*|\s+y\s+[\d]|\.|$))/gi;
    let m;
    while ((m = re.exec(prot))) {
      const key = stripAccents(m[2]).toLowerCase();
      let k = 'otras';
      if (/fauna/.test(key)) k = 'fauna';
      else if (/riber/.test(key)) k = 'riberena';
      else if (/camino/.test(key)) k = 'caminos';
      else if (/conservaci/.test(key)) k = 'conservacionSuelo';
      const p = m[1].split('-').map((x) => String(x).padStart(2, '0'));
      out.areasProteccion[k] = num(p[0]) + num(p[1]) / 100 + num(p[2]) / 10000;
    }
  }

  if (!out.anualidades.length) out.alertas.push('No se encontraron anualidades en el texto');
  return out;
}

function parseAuthUrl(url) {
  const u = String(url || '').trim();
  const m = u.match(/Resolutivo(\d{4})(\d{2})(\d{2})\d+([A-Z0-9]+)\.pdf/i);
  return {
    url: u,
    resolutivoId: m ? m[0].replace(/\.pdf$/i, '') : '',
    fechaCarga: m ? m[1] + '-' + m[2] + '-' + m[3] : ''
  };
}

function normalizeAutorizacion(a) {
  a = a || {};
  const anualidades = (Array.isArray(a.anualidades) ? a.anualidades : []).map((x) => {
    const inicio = String((x && x.inicio) || '');
    const fin = String((x && x.fin) || '');
    const periodo = String((x && x.periodo) || '');
    return {
      anualidad: Math.max(0, Math.round(num(x && x.anualidad))),
      clave: authYearKey({ anualidad: x && x.anualidad, clave: x && x.clave, periodo, inicio, fin }),
      periodo,
      inicio,
      fin,
      especie: String((x && x.especie) || ''),
      superficieHa: num(x && x.superficieHa),
      volumenM3: num(x && x.volumenM3),
      unidad: String((x && x.unidad) || 'Metros cúbicos v.t.a.')
    };
  }).filter((x) => x.anualidad || x.clave || x.especie || x.volumenM3);
  const vertices = (Array.isArray(a.vertices) ? a.vertices : []).map((v, i) => ({
    n: Math.round(num(v && v.n)) || i + 1,
    x: num(v && v.x),
    y: num(v && v.y)
  })).filter((v) => v.x || v.y);
  const totalAnual = sum(anualidades, (x) => x.volumenM3);
  const zonaUtm = Math.max(1, Math.min(60, Math.round(num(a.zonaUtm)) || 13));
  const geometria = polygonFromAuthVertices(vertices, zonaUtm) || validGeometry(a.geometria);
  const resolutivoId = String(a.resolutivoId || '');
  const especiesAnualidad = anualidades.length
    ? authEspecieNames({ anualidades })
    : authEspecieNames({ especiesAnualidad: a.especiesAnualidad });
  const id = String(a.id || (resolutivoId ? 'auth-' + slug(resolutivoId).toLowerCase() : 'auth-' + uid()));
  return {
    id,
    predioId: String(a.predioId || ''),
    resolutivoId,
    url: String(a.url || ''),
    folio: String(a.folio || ''),
    oficio: String(a.oficio || a.folio || ''),
    especiesAnualidad,
    bitacora: String(a.bitacora || ''),
    fecha: String(a.fecha || a.fechaOficio || ''),
    fechaCarga: String(a.fechaCarga || ''),
    predio: String(a.predio || ''),
    municipio: String(a.municipio || ''),
    estado: String(a.estado || ''),
    titular: String(a.titular || ''),
    datum: String(a.datum || 'WGS84'),
    zonaUtm,
    turno: num(a.turno),
    cicloCorta: num(a.cicloCorta),
    sistemaSilvicola: String(a.sistemaSilvicola || ''),
    metodo: String(a.metodo || ''),
    vigencia: String(a.vigencia || ''),
    superficieTotalHa: num(a.superficieTotalHa),
    superficieForestalHa: num(a.superficieForestalHa),
    superficieAprovecharHa: num(a.superficieAprovecharHa),
    superficieIntervenirHa: num(a.superficieIntervenirHa),
    volumenTotalM3: num(a.volumenTotalM3) || totalAnual,
    responsable: String(a.responsable || ''),
    registroForestal: String(a.registroForestal || ''),
    martillo: String(a.martillo || ''),
    monograma: String(a.monograma || ''),
    codigoIdentificacion: String(a.codigoIdentificacion || ''),
    especies: (Array.isArray(a.especies) ? a.especies : []).map((x) => String(x)).filter(Boolean),
    normas: (Array.isArray(a.normas) ? a.normas : []).map((x) => String(x)).filter(Boolean),
    areasProteccion: a.areasProteccion && typeof a.areasProteccion === 'object' ? a.areasProteccion : {},
    observaciones: String(a.observaciones || ''),
    origen: String(a.origen || 'manual'),
    texto: String(a.texto || ''),
    geometria,
    creado: a.creado || nowISO(),
    actualizado: nowISO(),
    anualidades,
    vertices
  };
}

/* Los vértices del resolutivo vienen como pares X/Y en UTM (datum WGS84).
   Aunque el oficio los rotula como latitud/longitud, la magnitud corresponde
   a metros UTM; se convierten para poder dibujarlos, exportarlos y descargar
   las imágenes satelitales de esa área. */
function utmToLatLng(easting, northing, zone, south) {
  const x = num(easting) - 500000;
  const y = num(northing) - (south ? 10000000 : 0);
  const z = Math.max(1, Math.min(60, Math.round(num(zone)) || 13));
  if (!x && !y) return null;
  const a = 6378137;
  const f = 1 / 298.257223563;
  const e2 = f * (2 - f);
  const k0 = 0.9996;
  const lon0 = ((z - 1) * 6 - 180 + 3) * Math.PI / 180;
  const M = y / k0;
  const mu = M / (a * (1 - e2 / 4 - 3 * e2 * e2 / 64 - 5 * e2 * e2 * e2 / 256));
  const e1 = (1 - Math.sqrt(1 - e2)) / (1 + Math.sqrt(1 - e2));
  const phi1 = mu +
    (3 * e1 / 2 - 27 * e1 ** 3 / 32) * Math.sin(2 * mu) +
    (21 * e1 * e1 / 16 - 55 * e1 ** 4 / 32) * Math.sin(4 * mu) +
    (151 * e1 ** 3 / 96) * Math.sin(6 * mu) +
    (1097 * e1 ** 4 / 512) * Math.sin(8 * mu);
  const C1 = e2 / (1 - e2) * Math.cos(phi1) ** 2;
  const T1 = Math.tan(phi1) ** 2;
  const N1 = a / Math.sqrt(1 - e2 * Math.sin(phi1) ** 2);
  const R1 = a * (1 - e2) / Math.pow(1 - e2 * Math.sin(phi1) ** 2, 1.5);
  const D = x / (N1 * k0);
  const lat = phi1 - (N1 * Math.tan(phi1) / R1) * (
    D * D / 2 -
    (5 + 3 * T1 + 10 * C1 - 4 * C1 * C1 - 9 * e2) * D ** 4 / 24 +
    (61 + 90 * T1 + 298 * C1 + 45 * T1 * T1 - 252 * e2 - 3 * C1 * C1) * D ** 6 / 720
  );
  const lon = lon0 + (
    D -
    (1 + 2 * T1 + C1) * D ** 3 / 6 +
    (5 - 2 * C1 + 28 * T1 - 3 * C1 * C1 + 8 * e2 + 24 * T1 * T1) * D ** 5 / 120
  ) / Math.cos(phi1);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  return { lat: lat * 180 / Math.PI, lng: lon * 180 / Math.PI };
}

/* Conversión inversa WGS84 → UTM (metros) para mostrar coordenadas en campo. */
function latLngToUtm(lat, lng, zone) {
  const a = 6378137;
  const f = 1 / 298.257223563;
  const e2 = f * (2 - f);
  const k0 = 0.9996;
  const latNum = num(lat), lngNum = num(lng);
  if (!Number.isFinite(latNum) || !Number.isFinite(lngNum)) return null;
  const z = Math.max(1, Math.min(60, Math.round(num(zone)) || (Math.floor((lngNum + 180) / 6) + 1)));
  const lon0 = ((z - 1) * 6 - 180 + 3) * Math.PI / 180;
  const phi = latNum * Math.PI / 180;
  const lam = lngNum * Math.PI / 180;
  const sinPhi = Math.sin(phi), cosPhi = Math.cos(phi), tanPhi = Math.tan(phi);
  const N = a / Math.sqrt(1 - e2 * sinPhi * sinPhi);
  const T = tanPhi * tanPhi;
  const C = (e2 / (1 - e2)) * cosPhi * cosPhi;
  const A = cosPhi * (lam - lon0);
  const M = a * (
    (1 - e2 / 4 - 3 * e2 * e2 / 64 - 5 * e2 * e2 * e2 / 256) * phi -
    (3 * e2 / 8 + 3 * e2 * e2 / 32 + 45 * e2 * e2 * e2 / 1024) * Math.sin(2 * phi) +
    (15 * e2 * e2 / 256 + 45 * e2 * e2 * e2 / 1024) * Math.sin(4 * phi) -
    (35 * e2 * e2 * e2 / 3072) * Math.sin(6 * phi)
  );
  const easting = k0 * N * (A + (1 - T + C) * A ** 3 / 6 + (5 - 18 * T + T * T + 72 * C - 58 * e2) * A ** 5 / 120) + 500000;
  let northing = k0 * (M + N * tanPhi * (A * A / 2 + (5 - T + 9 * C + 4 * C * C) * A ** 4 / 24 + (61 - 58 * T + T * T + 600 * C - 330 * e2) * A ** 6 / 720));
  if (latNum < 0) northing += 10000000;
  const band = 'CDEFGHJKLMNPQRSTUVWX'.charAt(Math.max(0, Math.min(19, Math.floor((latNum + 80) / 8))));
  return {
    zone: z,
    band,
    hemisphere: latNum < 0 ? 'S' : 'N',
    label: 'Zona ' + z + band,
    easting: round(easting, 2),
    northing: round(northing, 2)
  };
}

function geoCoordsText(lat, lng) {
  const a = Math.abs(num(lat)).toFixed(6);
  const b = Math.abs(num(lng)).toFixed(6);
  return 'Lat ' + a + '° ' + (num(lat) >= 0 ? 'N' : 'S') + ' · Lon ' + b + '° ' + (num(lng) >= 0 ? 'E' : 'W');
}

function utmCoordsText(lat, lng, zone) {
  const u = latLngToUtm(lat, lng, zone);
  if (!u) return '';
  return u.label + ' · E ' + fmt(u.easting, 0) + ' m · N ' + fmt(u.northing, 0) + ' m';
}

function polygonFromAuthVertices(vertices, zone) {
  const list = (Array.isArray(vertices) ? vertices : [])
    .map((v, i) => ({ n: Math.round(num(v && v.n)) || i + 1, x: num(v && v.x), y: num(v && v.y) }))
    .filter((v) => Number.isFinite(v.x) && Number.isFinite(v.y) && (v.x || v.y));
  if (list.length < 3) return null;
  list.sort((a, b) => a.n - b.n);
  /* Si ya vienen en grados (|x| ≤ 180 y |y| ≤ 90) se respetan; si no, son
     metros UTM y se convierten a WGS84. */
  const grados = list.every((v) => Math.abs(v.x) <= 180 && Math.abs(v.y) <= 90);
  const ring = list.map((v) => {
    if (grados) return [v.x, v.y];
    const ll = utmToLatLng(v.x, v.y, zone || 13, false);
    return ll ? [round(ll.lng, 8), round(ll.lat, 8)] : null;
  }).filter(Boolean);
  if (ring.length < 3) return null;
  return validGeometry({ type: 'Polygon', coordinates: [ring] });
}

function authGeometry(a) {
  if (!a) return null;
  return polygonFromAuthVertices(a.vertices, a.zonaUtm) || validGeometry(a.geometria);
}

/* Superficie calculada sobre los pares UTM originales (shoelace), para que
   coincida con la superficie oficial del oficio sin el error de la
   aproximación geodésica usada para los rodales dibujados en grados. */
function authAreaHa(a) {
  if (!a) return 0;
  const list = (a.vertices || [])
    .map((v) => ({ x: num(v && v.x), y: num(v && v.y) }))
    .filter((v) => Number.isFinite(v.x) && Number.isFinite(v.y));
  const grados = list.length >= 3 && list.every((v) => Math.abs(v.x) <= 180 && Math.abs(v.y) <= 90);
  if (list.length >= 3 && !grados) {
    let s = 0;
    for (let i = 0; i < list.length; i++) {
      const p1 = list[i], p2 = list[(i + 1) % list.length];
      s += p1.x * p2.y - p2.x * p1.y;
    }
    const ha = Math.abs(s) / 2 / 10000;
    if (ha > 0) return ha;
  }
  return areaHa(authGeometry(a));
}

function autorizacionById(id) {
  return visibleAutorizaciones().find((a) => a.id === id) || null;
}

function authForPredio(p) {
  if (!p) return null;
  const list = visibleAutorizaciones();
  let a = list.find((x) => x.id === p.autorizacionId);
  if (!a) a = list.find((x) => x.predioId === p.id);
  if (!a) {
    const n = stripAccents(p.nombre || '').toLowerCase().trim();
    if (n) a = list.find((x) => stripAccents(x.predio || '').toLowerCase().trim() === n);
  }
  return a || null;
}

function predioForAuth(a) {
  if (!a) return null;
  let p = a.predioId ? getPredio(a.predioId) : null;
  if (!p) p = visiblePredios().find((x) => x.autorizacionId === a.id) || null;
  return p;
}

/* La clave de anualidad es el año de inicio del periodo del oficio. Agrupa
   los rodales y marqueos de ese año y sirve de tope de volumen. */
function yearFromText(v) {
  const m = String(v == null ? '' : v).match(/(19|20|21)\d{2}/);
  return m ? num(m[0]) : 0;
}

/* Año de inicio del periodo. Es la base de la clave, sin tomar en cuenta
   una clave ya capturada (sirve para autocompletar el formulario). */
function authKeyFromPeriod(x) {
  x = x || {};
  const periodo = yearFromText(x.periodo);
  if (periodo) return periodo;
  const inicio = yearFromText(x.inicio);
  if (inicio) return inicio;
  const fin = yearFromText(x.fin);
  if (fin) return fin;
  const anualidad = Math.round(num(x.anualidad));
  if (anualidad > 0) return anualidad;
  return 0;
}

/* La clave guardada manda; si no existe se calcula del periodo. */
function authYearKey(x) {
  x = x || {};
  const clave = num(x.clave);
  if (clave >= 1900 && clave <= 2200) return clave;
  return authKeyFromPeriod(x);
}

function configGroupsSafe() {
  try {
    if (typeof db !== 'undefined' && db && db.config && db.config.grupos && db.config.grupos.length) return db.config.grupos;
  } catch (e) {}
  return GRUPOS_BASE;
}

function authEspecieNorm(especie) {
  return stripAccents(String(especie || '')).toLowerCase().replace(/[._]+/g, ' ').replace(/\s+/g, ' ').trim();
}

/* Mapea el texto del campo Especie del oficio al grupo base de captura
   (pino, oconif, hojosa), que controla el coeficiente y el cupo del rodal. */
function authSpeciesGroup(especie) {
  const s = authEspecieNorm(especie);
  if (/^pinus\b/.test(s) || /\bpino(s)?\b/.test(s)) return 'pino';
  if (/hojos|latifoli|quercus|encino/.test(s)) return 'hojosa';
  return 'oconif';
}

function authEspecieKey(nombre) {
  return 'esp-' + (slug(stripAccents(String(nombre || '').trim())) || 'sin_nombre');
}

/* Todas las especies capturadas en el campo Especie de las anualidades del oficio. */
function authEspecieNames(a) {
  const out = [];
  const seen = new Set();
  const push = (n) => {
    const name = String(n || '').trim();
    if (!name) return;
    const k = authEspecieKey(name);
    if (seen.has(k)) return;
    seen.add(k);
    out.push(name);
  };
  for (const r of (a && a.anualidades) || []) push(r && r.especie);
  for (const n of (a && a.especiesAnualidad) || []) push(n);
  return out;
}

function authEspecieDef(nombre) {
  const name = String(nombre || '').trim();
  const grupo = authSpeciesGroup(name);
  const list = configGroupsSafe();
  const base = list.find((g) => g.id === grupo) || GRUPOS_BASE.find((g) => g.id === grupo) || GRUPOS_BASE[0];
  return {
    id: authEspecieKey(name),
    nombre: name,
    especie: name,
    grupo,
    color: base ? base.color : '#3f7191',
    coef: base ? base.coef : 0.46
  };
}

function authEspecieGroups(a) {
  return authEspecieNames(a).map((n) => authEspecieDef(n));
}

function authEspecieById(id) {
  if (!id) return null;
  for (const a of (db && db.autorizaciones) || []) {
    for (const g of authEspecieGroups(a)) if (g.id === id) return g;
  }
  return null;
}

/* Especies del oficio para una anualidad: todas las del campo Especie con su
   volumen autorizado en esa clave (0 si la especie no aparece en el año). */
function authSpeciesOptions(p, year) {
  const a = p && p.anualidades ? p : authForPredio(p);
  if (!a) return [];
  const y = year ? authYear(a, year) : null;
  const by = (y && y.byEspecie) || {};
  return authEspecieGroups(a).map((g) => {
    const hit = by[g.id];
    return { ...g, auth: hit ? num(hit.volumenM3) : 0, supAuth: hit ? num(hit.superficieHa) : 0 };
  });
}

function marqueoSpeciesSelection(p, r) {
  const defs = authSpeciesOptions(p, r && r.anualidad);
  if (!defs.length) return null;
  const st = rodalEspecieStats(r, p, ui.verTodos ? null : ((r && r.activoMarqueo) || null));
  return defs.find((x) => x.id === ui.especie) || defs.find((x) => ((st.byKey[x.id] || {}).n || 0) > 0) || defs.find((x) => x.auth > 0) || defs[0];
}

function authSpeciesGroupDef(id) {
  const sp = authEspecieById(id);
  if (!sp) return null;
  const list = configGroupsSafe();
  const base = list.find((g) => g.id === sp.grupo) || GRUPOS_BASE.find((g) => g.id === sp.grupo) || GRUPOS_BASE[0];
  return { ...sp, color: base.color, coef: base.coef };
}

/* Volumen marcado por especie (campo Especie del oficio) en un rodal,
   conservando el mismo alcance (marqueo activo / todo el rodal) que stats(). */
function rodalEspecieStats(r, p, marqueoId) {
  const map = new Map();
  const legacy = {};
  const ensure = (nombre, baseFallback) => {
    const name = String(nombre || '').trim();
    if (!name) return null;
    const id = authEspecieKey(name);
    if (!map.has(id)) map.set(id, { id, nombre: name, grupo: authSpeciesGroup(name) || baseFallback || 'oconif', n: 0, vol: 0, auth: 0 });
    return map.get(id);
  };
  const auth = p ? authForPredio(p) : null;
  const year = r ? num(r.anualidad) : 0;
  if (auth) {
    const ay = year > 0 ? authYear(auth, year) : null;
    for (const g of authEspecieGroups(auth)) {
      const e = ensure(g.nombre);
      if (e) e.auth = ay ? num(ay.byEspecie[g.id] && ay.byEspecie[g.id].volumenM3) : 0;
    }
  }
  if (!r) return { list: [], byKey: {}, legacy: {} };
  const marqueos = r.marqueos || [];
  const mqById = new Map(marqueos.map((m) => [m.id, m]));
  const addLegacy = (gid, n, v) => {
    const k = gid || 'pino';
    if (!legacy[k]) legacy[k] = { grupo: k, n: 0, vol: 0 };
    legacy[k].n += n;
    legacy[k].vol += v;
  };
  for (const m of r.marcas || []) {
    if (marqueoId && m.marqueoId !== marqueoId) continue;
    const mm = mqById.get(m.marqueoId);
    if (mm && marqueoModo(mm) === 'resumen') continue;
    const mv = num(m.vol);
    if (!m.especie) { addLegacy(m.grupo, 1, mv); continue; }
    const e = ensure(m.especie, m.grupo);
    if (e) { e.n++; e.vol += mv; }
  }
  const sumMqs = marqueos.filter((mq) => marqueoModo(mq) === 'resumen' && (!marqueoId || mq.id === marqueoId));
  for (const mq of sumMqs) {
    for (const f of resumenRows(mq)) {
      const cnt = Math.max(0, Math.round(num(f.arboles)));
      if (!cnt) continue;
      if (!f.especie) { addLegacy(f.grupo, cnt, resumenRowVol(f, null, p)); continue; }
      const e = ensure(f.especie, f.grupo);
      if (e) { e.n += cnt; e.vol += resumenRowVol(f, null, p); }
    }
  }
  const list = Array.from(map.values());
  const byKey = {};
  for (const e of list) byKey[e.id] = e;
  return { list, byKey, legacy };
}

function predioEspecieMarked(p, year, especieName) {
  const id = authEspecieKey(especieName);
  const auth = p ? authForPredio(p) : null;
  const ay = auth && year ? authYear(auth, year) : null;
  let marked = 0;
  for (const r of (p && p.rodales) || []) {
    if (num(r.anualidad) !== num(year)) continue;
    const es = rodalEspecieStats(r, p);
    marked += num(es.byKey[id] && es.byKey[id].vol);
  }
  const authVol = ay && ay.byEspecie[id] ? num(ay.byEspecie[id].volumenM3) : 0;
  return { auth: authVol, marked };
}

function authRowsForKey(a, key) {
  const k = num(key);
  if (!k) return [];
  return (a && a.anualidades ? a.anualidades : []).filter((x) => authYearKey(x) === k);
}

function authYears(a) {
  const set = new Set((a && a.anualidades ? a.anualidades : []).map(authYearKey).filter(Boolean));
  return Array.from(set).sort((x, y) => y - x);
}

function authYear(a, year) {
  const yearNum = num(year);
  const rows = authRowsForKey(a, yearNum);
  const byGroup = {};
  for (const g of db.config.grupos) byGroup[g.id] = 0;
  const byEspecie = {};
  for (const r of rows) {
    const g = authSpeciesGroup(r.especie);
    if (!(g in byGroup)) byGroup[g] = 0;
    byGroup[g] += num(r.volumenM3);
    const name = String(r.especie || '').trim();
    if (!name) continue;
    const id = authEspecieKey(name);
    if (!byEspecie[id]) byEspecie[id] = { id, nombre: name, grupo: g, volumenM3: 0, superficieHa: 0, rows: [] };
    byEspecie[id].volumenM3 += num(r.volumenM3);
    byEspecie[id].superficieHa = Math.max(byEspecie[id].superficieHa, num(r.superficieHa));
    byEspecie[id].rows.push(r);
  }
  const especies = authEspecieGroups(a).map((g) => {
    if (!byEspecie[g.id]) byEspecie[g.id] = { id: g.id, nombre: g.nombre, grupo: g.grupo, volumenM3: 0, superficieHa: 0, rows: [] };
    const hit = byEspecie[g.id];
    return {
      ...g,
      volumenM3: hit.volumenM3,
      superficieHa: hit.superficieHa,
      rows: hit.rows
    };
  });
  return {
    year: yearNum,
    clave: yearNum,
    rows,
    byGroup,
    byEspecie,
    especies,
    total: sum(rows, (r) => r.volumenM3),
    superficieHa: rows.length ? Math.max(...rows.map((r) => num(r.superficieHa))) : 0,
    inicio: rows.length ? rows[0].inicio : '',
    fin: rows.length ? rows[0].fin : ''
  };
}

function authCurrentYear(a) {
  const rows = a && a.anualidades ? a.anualidades : [];
  const now = new Date().getFullYear();
  if (!rows.length) return now;
  const keys = authYears(a);
  if (keys.includes(now)) return now;
  const ends = rows.map((r) => yearFromText(r.fin)).filter((y) => y > 0);
  return ends.length ? Math.max(...ends) : (keys[0] || now);
}

/* Devuelve la clave (año de inicio) del periodo que cubre el año indicado. */
function authAnualidadForYear(a, year) {
  const y = num(year);
  const rows = a && a.anualidades ? a.anualidades : [];
  if (!rows.length) return null;
  if (rows.some((r) => authYearKey(r) === y)) return y;
  const ranges = {};
  for (const r of rows) {
    const ini = yearFromText(r.inicio);
    const fin = yearFromText(r.fin);
    if (ini && y >= ini && y <= fin) {
      const k = authYearKey(r);
      if (k) ranges[k] = { ini, fin };
    }
  }
  const keys = Object.keys(ranges).map(Number);
  if (!keys.length) return null;
  let pick = keys.find((k) => ranges[k].fin === y);
  if (pick == null) pick = keys.find((k) => ranges[k].ini === y);
  if (pick == null) pick = keys[0];
  return pick;
}

/* Control de una clave: volumen autorizado del periodo contra lo asignado a
   los rodales de ese año y lo realmente marcado. */
function authControlForYear(a, p, year, excludeRodalId) {
  const key = num(year);
  const auth = authYear(a, key);
  const rodales = (p && p.rodales ? p.rodales : []).filter((r) => num(r.anualidad) === key && r.id !== excludeRodalId);
  const assignedByGroup = {};
  const markedByGroup = {};
  for (const g of db.config.grupos) {
    assignedByGroup[g.id] = 0;
    markedByGroup[g.id] = 0;
  }
  const spDefs = authEspecieGroups(a);
  for (const r of rodales) {
    const s = stats(r);
    for (const g of db.config.grupos) {
      assignedByGroup[g.id] += num((r.autorizado || {})[g.id]);
      markedByGroup[g.id] += num(s.byGrupo[g.id] ? s.byGrupo[g.id].vol : 0);
    }
    /* Cupo capturado directamente por Especie (si existe): se suma a su grupo base. */
    for (const sp of spDefs) {
      const v = num((r.autorizado || {})[sp.id]);
      if (v) assignedByGroup[sp.grupo] = num(assignedByGroup[sp.grupo]) + v;
    }
  }
  const assignedTotal = sum(Object.values(assignedByGroup), (x) => x);
  const markedTotal = sum(Object.values(markedByGroup), (x) => x);
  const groups = db.config.grupos.map((g) => {
    const authG = num(auth.byGroup[g.id]);
    const assignedG = num(assignedByGroup[g.id]);
    const markedG = num(markedByGroup[g.id]);
    return {
      id: g.id,
      nombre: g.nombre,
      auth: authG,
      assigned: assignedG,
      marked: markedG,
      shortfall: volMissing(authG, assignedG),
      /* Solo se considera exceso de grupo cuando el oficio autorizó volumen
         para ese grupo; si no hay cupo capturado no se bloquea. */
      overAssigned: volOver(assignedG, authG),
      overMarked: volOver(markedG, authG),
      noQuota: authG <= 0 && (assignedG > 0.01 || markedG > 0.01)
    };
  });
  /* Desglose por cada Especie del oficio (campo Especie): autorizado del año
     y lo marcado con esa especie en los rodales de la clave. */
  const markedEspecie = {};
  const legacySpecies = {};
  for (const r of rodales) {
    const es = rodalEspecieStats(r, p);
    for (const e of es.list) {
      if (!markedEspecie[e.id]) markedEspecie[e.id] = { marked: 0, trees: 0 };
      markedEspecie[e.id].marked += num(e.vol);
      markedEspecie[e.id].trees += e.n;
    }
    for (const l of Object.values(es.legacy || {})) {
      if (!legacySpecies[l.grupo]) legacySpecies[l.grupo] = { grupo: l.grupo, marked: 0, trees: 0 };
      legacySpecies[l.grupo].marked += num(l.vol);
      legacySpecies[l.grupo].trees += l.n;
    }
  }
  /* El cupo de los rodales capturado por grupo base se distribuye entre las
     Especies de ese grupo según su volumen autorizado en el oficio (o en
     partes iguales si el oficio no trae volumen para ese grupo). El cupo
     capturado por Especie se usa directo. */
  const baseKeyAssigned = {};
  for (const r of rodales) for (const g of db.config.grupos) baseKeyAssigned[g.id] = num(baseKeyAssigned[g.id]) + num((r.autorizado || {})[g.id]);
  const spByBase = {};
  for (const sp of spDefs) (spByBase[sp.grupo] = spByBase[sp.grupo] || []).push(sp);
  const species = spDefs.map((g) => {
    const authHit = auth.byEspecie && auth.byEspecie[g.id];
    const authSp = num(authHit ? authHit.volumenM3 : 0);
    let assignedSp = 0;
    for (const r of rodales) assignedSp += num((r.autorizado || {})[g.id]);
    const baseList = spByBase[g.grupo] || [];
    const baseKeyVol = num(baseKeyAssigned[g.grupo]);
    if (baseKeyVol > 0 && baseList.length) {
      let baseAuth = num(auth.byGroup[g.grupo]);
      if (!(baseAuth > 0)) baseAuth = sum(baseList, (x) => num(auth.byEspecie[x.id] && auth.byEspecie[x.id].volumenM3));
      const share = baseAuth > 0 ? authSp / baseAuth : 1 / baseList.length;
      assignedSp += baseKeyVol * share;
    }
    const m = markedEspecie[g.id] || { marked: 0, trees: 0 };
    return {
      id: g.id,
      nombre: g.nombre,
      grupo: g.grupo,
      auth: authSp,
      assigned: assignedSp,
      marked: num(m.marked),
      trees: m.trees || 0,
      superficieHa: authHit ? num(authHit.superficieHa) : 0,
      diff: assignedSp - authSp,
      shortfall: volMissing(authSp, assignedSp),
      overAssigned: volOver(assignedSp, authSp),
      overMarked: volOver(m.marked, authSp),
      noQuota: authSp <= 0 && (assignedSp > 0.01 || m.marked > 0.01)
    };
  });
  const speciesLegacy = Object.values(legacySpecies);
  return {
    key,
    auth,
    rodales,
    assignedByGroup,
    markedByGroup,
    assignedTotal,
    markedTotal,
    groups,
    species,
    speciesLegacy,
    shortfall: volMissing(auth.total, assignedTotal),
    overAssigned: volOver(assignedTotal, auth.total),
    overMarked: volOver(markedTotal, auth.total),
    pct: auth.total > 0 ? assignedTotal / auth.total : 0
  };
}

function predioYearKeys(p) {
  const set = new Set();
  if (p && p.anualidad) set.add(num(p.anualidad));
  for (const r of (p && p.rodales) || []) if (r.anualidad) set.add(num(r.anualidad));
  const auth = p ? authForPredio(p) : null;
  if (auth) for (const y of authYears(auth)) set.add(y);
  return Array.from(set).filter(Boolean).sort((x, y) => y - x);
}

/* Anualidades para el resumen comparativo: incluye las del oficio, las de los
   rodales y la clave 0 (Sin anualidad) si hay rodales no programados. */
function predioSummaryYears(p) {
  const years = predioYearKeys(p);
  if (((p && p.rodales) || []).some((r) => !(num(r.anualidad) > 0))) years.push(0);
  return Array.from(new Set(years)).sort((a, b) => {
    if (a === 0) return 1;
    if (b === 0) return -1;
    return b - a;
  });
}

/* Resumen de una anualidad comparando el oficio de autorización con los
   rodales importados/capturados en esa clave. */
function predioAnualidadSummary(p, year) {
  const y = num(year);
  const auth = p ? authForPredio(p) : null;
  const ay = auth && y > 0 ? authYear(auth, y) : null;
  const authY = ay && ay.rows && ay.rows.length ? ay : null;
  const control = authControlForYear(auth, p, y);
  const rodales = ((p && p.rodales) || []).filter((r) => num(r.anualidad) === y)
    .slice()
    .sort((a, b) => String(a.numero).localeCompare(String(b.numero), 'es', { numeric: true }));
  const groups = db.config.grupos.map((g) => {
    const cg = (control.groups || []).find((x) => x.id === g.id) || {};
    const authVol = authY ? num(authY.byGroup[g.id]) : 0;
    const assigned = num(cg.assigned);
    const marked = num(cg.marked);
    return {
      id: g.id,
      nombre: g.nombre,
      color: g.color,
      auth: authVol,
      assigned,
      marked,
      shortfall: volMissing(authVol, assigned),
      overAssigned: volOver(assigned, authVol),
      overMarked: volOver(marked, authVol)
    };
  });
  const authTotal = authY ? num(authY.total) : 0;
  const authSup = authY ? num(authY.superficieHa) : 0;
  const rodalSup = sum(rodales, (r) => num(r.superficieHa) || areaHa(r.geometria));
  const assigned = num(control.assignedTotal);
  const marked = num(control.markedTotal);
  const exist = sum(rodales, (r) => stats(r).exist);
  const trees = sum(rodales, (r) => stats(r).n);
  const shortfall = authY ? volMissing(authTotal, assigned) : 0;
  const over = authY ? volOver(assigned, authTotal) : false;
  const overMarked = authY ? volOver(marked, authTotal) : false;
  let statusLabel = '';
  let statusClass = 'muted';
  if (y === 0) {
    statusLabel = 'Sin anualidad';
    statusClass = 'muted';
  } else if (!auth) {
    statusLabel = 'Sin oficio';
    statusClass = 'muted';
  } else if (!authY) {
    statusLabel = 'Sin clave en oficio';
    statusClass = 'warn';
  } else if (!rodales.length) {
    statusLabel = 'Sin rodales';
    statusClass = 'warn';
  } else if (over) {
    statusLabel = 'Asignado excedido';
    statusClass = 'bad';
  } else if (overMarked) {
    statusLabel = 'Marcado excedido';
    statusClass = 'bad';
  } else if (shortfall > 0) {
    statusLabel = 'Faltan ' + fmt(shortfall, 0) + ' m³';
    statusClass = 'warn';
  } else {
    statusLabel = 'Completo';
    statusClass = 'ok';
  }
  return {
    year: y,
    auth,
    authY,
    authTotal,
    authSup,
    authInicio: authY ? (authY.inicio || '') : '',
    authFin: authY ? (authY.fin || '') : '',
    rodales,
    rodalSup,
    assigned,
    marked,
    exist,
    trees,
    shortfall,
    over,
    overMarked,
    diff: authY ? assigned - authTotal : 0,
    groups,
    species: (control.species || []),
    speciesLegacy: (control.speciesLegacy || []),
    control,
    statusLabel,
    statusClass
  };
}

function authControlBadge(control, gid) {
  if (!control) return '<span class="tag muted">Sin predio</span>';
  const auth = gid ? num(control.auth.byGroup[gid]) : control.auth.total;
  const assigned = gid ? num(control.assignedByGroup[gid]) : control.assignedTotal;
  const marked = gid ? num(control.markedByGroup[gid]) : control.markedTotal;
  if (!auth && !assigned && !marked) return '<span class="tag muted">Sin volumen</span>';
  if (!auth) return '<span class="tag warn">Sin cupo</span>';
  if (!gid && control.overAssigned) return '<span class="tag bad">Asignado excedido</span>';
  if (!gid && control.overMarked) return '<span class="tag bad">Marcado excedido</span>';
  if (volOver(assigned, auth)) return '<span class="tag bad">Asignado excedido</span>';
  if (volOver(marked, auth)) return '<span class="tag bad">Marcado excedido</span>';
  if (assigned <= 0) return '<span class="tag warn">Sin asignar</span>';
  if (volMissing(auth, assigned) > 0) return '<span class="tag warn">Faltan ' + fmt(auth - assigned, 0) + ' m³</span>';
  return '<span class="tag ok">Completo</span>';
}

/* Tabla de control por grupo para una clave de anualidad. */
function authControlTableHTML(control) {
  if (!control) return '';
  const rows = control.groups.map((g) =>
    '<tr>' +
      '<td><i class="dot" style="background:' + esc((grupoById(g.id) || {}).color || '#888') + '"></i> ' + esc(g.nombre) + '</td>' +
      '<td class="num">' + fmt(g.auth, 0) + '</td>' +
      '<td class="num">' + fmt(g.assigned, 0) + '</td>' +
      '<td class="num">' + fmt(g.marked, 0) + '</td>' +
      '<td class="num">' + fmt(g.shortfall, 0) + '</td>' +
      '<td>' + authControlBadge(control, g.id) + '</td>' +
    '</tr>'
  ).join('');
  const totalRow = '<tr class="auth-total-row">' +
    '<td><b>Total</b></td>' +
    '<td class="num"><b>' + fmt(control.auth.total, 0) + '</b></td>' +
    '<td class="num"><b>' + fmt(control.assignedTotal, 0) + '</b></td>' +
    '<td class="num"><b>' + fmt(control.markedTotal, 0) + '</b></td>' +
    '<td class="num"><b>' + fmt(control.shortfall, 0) + '</b></td>' +
    '<td>' + authControlBadge(control) + '</td>' +
  '</tr>';
  return '<div class="auth-table-wrap"><table class="auth-table control-table">' +
    '<thead><tr><th>Grupo</th><th class="num">Autorizado</th><th class="num">Asignado</th><th class="num">Marcado</th><th class="num">Falta</th><th>Estado</th></tr></thead>' +
    '<tbody>' + rows + totalRow + '</tbody></table></div>';
}

function authSpeciesStatusBadge(sp) {
  if (!sp || !(sp.auth > 0)) {
    return sp && (sp.assigned > 0 || sp.marked > 0)
      ? '<span class="tag warn">Sin cupo</span>'
      : '<span class="tag muted">Sin cupo en la anualidad</span>';
  }
  if (sp.overAssigned) return '<span class="tag bad">Asignado excedido</span>';
  if (sp.overMarked) return '<span class="tag bad">Marcado excedido</span>';
  if (!(sp.assigned > 0)) return '<span class="tag warn">Sin asignar</span>';
  if (volMissing(sp.auth, sp.assigned) > 0) return '<span class="tag warn">Faltan ' + fmt(sp.auth - sp.assigned, 0) + ' m³</span>';
  return '<span class="tag ok">Completo</span>';
}

/* Control por cada Especie del oficio (campo Especie de las anualidades):
   autorizado del oficio, asignado en rodales, marcado, falta y estado. */
function authControlSpeciesHTML(control, opts) {
  opts = opts || {};
  if (!control || !Array.isArray(control.species) || !control.species.length) return '';
  const rows = control.species.map((sp) => {
    const gm = grupoById(sp.grupo);
    const pct = sp.auth > 0 ? fmt(Math.min(999, sp.marked / sp.auth * 100), 1) + ' %' : '—';
    return '<tr>' +
      '<td><i class="dot" style="background:' + esc(gm.color || '#888') + '"></i> ' + esc(sp.nombre) + '</td>' +
      '<td>' + esc(gm.nombre) + '</td>' +
      '<td class="num"><b>' + fmt(sp.auth, 2) + '</b></td>' +
      '<td class="num">' + fmt(sp.assigned, 2) + '</td>' +
      '<td class="num">' + fmt(sp.marked, 2) + '</td>' +
      '<td class="num">' + fmt(sp.shortfall, 2) + '</td>' +
      '<td class="num">' + fmt(sp.trees || 0) + '</td>' +
      '<td class="num">' + pct + '</td>' +
      '<td>' + authSpeciesStatusBadge(sp) + '</td>' +
    '</tr>';
  }).join('');
  const legacy = (control.speciesLegacy || []).filter((l) => num(l.marked) > 0.0001).map((l) => {
    const gm = grupoById(l.grupo);
    return '<tr><td><i class="dot" style="background:' + esc(gm.color || '#888') + '"></i> Sin desglose de especie (capturas por grupo)</td>' +
      '<td>' + esc(gm.nombre) + '</td><td class="num">—</td><td class="num">—</td><td class="num">' + fmt(l.marked, 2) + '</td>' +
      '<td class="num">—</td><td class="num">' + fmt(l.trees || 0) + '</td><td class="num">—</td><td><span class="tag muted">Por grupo</span></td></tr>';
  }).join('');
  const totalAuth = sum(control.species, (x) => x.auth);
  const totalAssigned = sum(control.species, (x) => x.assigned);
  const totalMarked = sum(control.species, (x) => x.marked) + sum(control.speciesLegacy || [], (x) => x.marked);
  const totalTrees = sum(control.species, (x) => x.trees || 0) + sum(control.speciesLegacy || [], (x) => x.trees || 0);
  const totalShortfall = volMissing(totalAuth, totalAssigned);
  const note = opts.note
    ? '<p class="micro-help" style="text-align:left;margin:6px 2px 0">El <b>asignado por Especie</b> usa directo el cupo capturado por Especie si existe; el cupo de los rodales capturado por grupo base se distribuye entre las Especies de ese grupo según su volumen autorizado en el oficio de esta anualidad.</p>'
    : '';
  return '<div class="section-head" style="margin-top:14px"><h2>Especies del oficio</h2><span class="hint">control por Especie · campo Especie · ' + control.species.length + ' especie' + (control.species.length === 1 ? '' : 's') + '</span></div>' +
    '<div class="auth-table-wrap"><table class="auth-table control-species-table">' +
      '<thead><tr><th>Especie</th><th>Grupo base</th><th class="num">Oficio (m³)</th><th class="num">Asignado (m³)</th><th class="num">Marcado (m³)</th><th class="num">Falta (m³)</th><th class="num">Árboles</th><th class="num">Avance</th><th>Estado</th></tr></thead>' +
      '<tbody>' + rows + legacy +
        '<tr class="auth-total-row"><td><b>Total</b></td><td></td><td class="num"><b>' + fmt(totalAuth, 2) + '</b></td><td class="num"><b>' + fmt(totalAssigned, 2) + '</b></td><td class="num"><b>' + fmt(totalMarked, 2) + '</b></td><td class="num"><b>' + fmt(totalShortfall, 2) + '</b></td><td class="num"><b>' + fmt(totalTrees) + '</b></td><td class="num"><b>' + (totalAuth > 0 ? fmt(totalMarked / totalAuth * 100, 1) + ' %' : '—') + '</b></td><td></td></tr>' +
      '</tbody></table></div>' + note;
}

/* Aviso de faltante o exceso de una clave. */
function authControlNoteHTML(control) {
  if (!control) return '';
  const overGroups = control.groups.filter((g) => g.overAssigned);
  const overMarkedGroups = control.groups.filter((g) => g.overMarked);
  let html = '';
  if (control.overAssigned || overGroups.length) {
    const detail = overGroups.map((g) => g.nombre + ' (' + fmt(g.assigned - g.auth, 0) + ' m³)').join(', ');
    html += '<div class="auth-note warn"><b>Volumen asignado excedido.</b> ' +
      (control.overAssigned ? 'El total de los rodales supera el autorizado del periodo.' : '') +
      (detail ? ' Grupos por arriba del cupo: ' + esc(detail) + '.' : '') +
      ' Ajusta el volumen autorizado de los rodales antes de continuar.</div>';
  } else if (control.shortfall > 0) {
    html += '<div class="auth-note"><b>Faltan ' + fmt(control.shortfall, 0) + ' m³ por asignar</b> en esta anualidad. ' +
      'Puedes seguir capturando rodales; el sistema no bloquea mientras no se exceda el volumen del periodo.</div>';
  } else if (control.auth.total > 0) {
    html += '<div class="auth-note"><b>Volumen completo.</b> La suma de los rodales coincide con el volumen autorizado del periodo.</div>';
  } else if (control.assignedTotal > 0 || control.markedTotal > 0) {
    html += '<div class="auth-note warn">La clave no tiene volumen autorizado capturado en el oficio; no se aplica tope de volumen.</div>';
  }
  if (control.overMarked || overMarkedGroups.length) {
    html += '<div class="auth-note warn"><b>Volumen marcado excedido.</b> Lo marcado supera el cupo autorizado del periodo' +
      (overMarkedGroups.length ? ' en: ' + esc(overMarkedGroups.map((g) => g.nombre).join(', ')) + '.' : '.') +
      ' Revisa los marqueos o solicita una ampliación.</div>';
  }
  return html;
}

/* ---------------- carga del oficio: QR, imagen, PDF o texto ---------------- */
let qrStream = null, qrRAF = 0;
let authFormCtx = null;
let predioFormCtx = null;

const qrScriptPromises = {};
let qrCameraBusy = false;
let qrStartSeq = 0;

function ensureScript(src) {
  const abs = new URL(src, document.baseURI).href;
  const wantsJsQr = /jsQR\.js(\?|$)/i.test(src);
  if (qrScriptPromises[abs]) return qrScriptPromises[abs];
  if (wantsJsQr && window.jsQR) return Promise.resolve();
  const found = Array.from(document.scripts).find((s) => {
    try {
      const raw = s.getAttribute('src') || s.src || '';
      return s.src === abs || new URL(raw, document.baseURI).href === abs;
    } catch (e) { return false; }
  });
  if (found) {
    qrScriptPromises[abs] = new Promise((resolve, reject) => {
      let done = false;
      const finish = (ok) => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        if (ok) { resolve(); return; }
        delete qrScriptPromises[abs];
        reject(new Error('No se pudo cargar ' + src));
      };
      const timer = setTimeout(() => finish(false), 15000);
      if (wantsJsQr && window.jsQR) { finish(true); return; }
      found.addEventListener('load', () => finish(!wantsJsQr || !!window.jsQR), { once: true });
      found.addEventListener('error', () => finish(false), { once: true });
    });
    return qrScriptPromises[abs];
  }
  qrScriptPromises[abs] = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    let done = false;
    const fail = (msg) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      delete qrScriptPromises[abs];
      try { s.remove(); } catch (e) {}
      reject(new Error(msg || ('No se pudo cargar ' + src)));
    };
    const timer = setTimeout(() => fail('Tiempo agotado al cargar ' + src), 15000);
    s.src = abs;
    s.onload = () => {
      if (done) return;
      if (wantsJsQr && !window.jsQR) { fail('Lector de QR vacío'); return; }
      done = true;
      clearTimeout(timer);
      resolve();
    };
    s.onerror = () => fail('No se pudo cargar ' + src);
    document.head.appendChild(s);
  });
  return qrScriptPromises[abs];
}

function stopQrCamera() {
  qrStartSeq++;
  qrCameraBusy = false;
  if (qrRAF) { cancelAnimationFrame(qrRAF); qrRAF = 0; }
  if (qrStream) {
    try { qrStream.getTracks().forEach((t) => { try { t.stop(); } catch (e) {} }); } catch (e) {}
    qrStream = null;
  }
  const v = $('#qr-video');
  if (v) {
    try { v.pause(); } catch (e) {}
    try { v.srcObject = null; } catch (e) {}
  }
}

function qrCameraHelpHTML(state, extra) {
  const parts = [];
  if (window.self !== window.top) {
    parts.push('<div class="auth-note warn"><b>La app está abierta dentro de otra página (marco).</b> Algunos navegadores bloquean la cámara en marcos aunque el permiso del sitio esté concedido. <a href="./" target="_blank" rel="noopener"><b>Abrir la app en una pestaña nueva</b></a> y vuelve a intentar.</div>');
  }
  if (extra) parts.push('<div class="auth-note warn">' + extra + '</div>');
  if (state === 'denied') {
    parts.push('<div class="auth-note warn"><b>Permiso de cámara bloqueado.</b> El navegador no está permitiendo la cámara para este sitio. ' +
      'Para habilitarla: <b>Chrome/Edge</b> → toca el candado o el icono de ajustes junto a la dirección → <b>Permisos del sitio</b> → <b>Cámara</b> → <b>Permitir</b> y recarga la página. ' +
      '<b>iPhone/iPad (Safari)</b> → <b>aA</b> → <b>Configuración del sitio web</b> → <b>Cámara</b> → <b>Permitir</b> (o Ajustes → Safari → Cámara → Permitir) y recarga. ' +
      'Mientras tanto puedes usar las pestañas <b>Imagen</b>, <b>PDF</b> o <b>Texto</b>.</div>');
  } else if (!extra && state === 'prompt') {
    parts.push('<div class="auth-note"><b>Permiso de cámara:</b> al tocar <b>Iniciar cámara</b> el navegador pedirá permiso; elige <b>Permitir</b>. Si no aparece el aviso, revisa el candado junto a la dirección.</div>');
  } else if (!extra && state === 'granted') {
    parts.push('<p class="micro-help" style="text-align:left;margin:0"><b>Permiso de cámara concedido.</b></p>');
  }
  return parts.join('');
}

async function refreshQrCameraHelp(extra) {
  const box = $('#qr-camera-help');
  if (!box) return;
  if (!window.isSecureContext) {
    box.innerHTML = '<div class="auth-note warn"><b>La cámara requiere una conexión segura (HTTPS).</b> Abre la app en <b>https://unecofaez.github.io/Simafor/</b> o en <b>localhost</b>; en una dirección http de red local el navegador bloquea la cámara. Mientras tanto usa las pestañas <b>Imagen</b>, <b>PDF</b> o <b>Texto</b>.</div>';
    return;
  }
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    box.innerHTML = '<div class="auth-note warn"><b>Este navegador no permite usar la cámara.</b> Abre la app en Chrome, Edge o Safari actualizado y en HTTPS; también puedes usar <b>Imagen</b>, <b>PDF</b> o <b>Texto</b>.</div>';
    return;
  }
  let state = '';
  try {
    if (navigator.permissions && navigator.permissions.query) {
      const p = await navigator.permissions.query({ name: 'camera' });
      state = p.state;
      try { p.onchange = () => { const b = $('#qr-camera-help'); if (b) refreshQrCameraHelp(); }; } catch (e) {}
    }
  } catch (e) {}
  box.innerHTML = qrCameraHelpHTML(state, extra);
}

function setQrCameraStatus(msg, warn) {
  const panelStatus = $('#qr-camera-status');
  if (panelStatus) {
    const txt = String(msg || '');
    panelStatus.textContent = txt;
    panelStatus.hidden = !txt;
    panelStatus.className = 'auth-note' + (warn ? ' warn' : '');
  }
  const status = $('#qr-status');
  if (status) status.textContent = msg || '';
}

function qrCameraErrorInfo(e) {
  const name = e && e.name ? e.name : '';
  if (name === 'NotAllowedError' || name === 'PermissionDeniedError' || name === 'SecurityError') {
    return { status: 'Permiso de cámara bloqueado.', help: 'No se concedió el permiso de cámara. Revisa el candado o los ajustes del sitio en el navegador y toca de nuevo Iniciar cámara.', toast: 'Permiso de cámara bloqueado. Habilítalo en el candado del navegador y reintenta.' };
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError' || name === 'OverconstrainedError') {
    return { status: 'No se encontró una cámara disponible.', help: 'No se encontró una cámara utilizable en este dispositivo.', toast: 'No se encontró una cámara en este dispositivo.' };
  }
  if (name === 'NotReadableError' || name === 'TrackStartError' || name === 'AbortError') {
    return { status: 'La cámara está ocupada o no se pudo iniciar.', help: 'Otra aplicación o pestaña puede estar usando la cámara. Ciérrala y toca Iniciar cámara de nuevo.', toast: 'La cámara está ocupada por otra aplicación o pestaña.' };
  }
  if (name === 'QrScriptError') {
    return { status: 'No se pudo cargar el lector de QR.', help: 'No se pudo cargar el lector de QR (jsQR). Revisa tu conexión y recarga la app; si estás sin conexión, ábrela una vez con internet para guardarla en la caché.', toast: 'No se pudo cargar el lector de QR. Recarga la app.' };
  }
  if (name === 'PlaybackError') {
    return { status: 'La cámara se abrió pero no se pudo mostrar el video.', help: 'El navegador no pudo reproducir la vista previa. Toca Iniciar cámara de nuevo; si continúa, recarga la app o prueba en Chrome, Edge o Safari actualizado.', toast: 'No se pudo mostrar la vista previa de la cámara. Reintenta.' };
  }
  return { status: 'No se pudo abrir la cámara.', help: 'Revisa los permisos de cámara del navegador o usa Imagen, PDF o Texto.', toast: 'No se pudo abrir la cámara. Revisa los permisos o usa una imagen o el PDF.' };
}

function qrGet2d(canvas) {
  if (!canvas) return null;
  try {
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (ctx) return ctx;
  } catch (e) {}
  try { return canvas.getContext('2d'); } catch (e) { return null; }
}

function qrDecodeCanvas(canvas, ctx, inversion) {
  if (!window.jsQR || !ctx || !canvas.width || !canvas.height) return null;
  try {
    const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
    return window.jsQR(img.data, img.width, img.height, { inversionAttempts: inversion || 'attemptBoth' });
  } catch (e) {
    return null;
  }
}

/* Las fotos de iPhone pueden medir 12, 48 MP o más: dibujarlas en un canvas a
   tamaño completo excede el límite de canvas de iOS Safari y getImageData falla.
   Se prueban varias escalas seguras (sin pasar de 2400 px de lado mayor) y se
   rellena el fondo de blanco para QR con transparencia. jsQR ya reconoce el QR
   en cualquier rotación. */
function qrFindCodeInImage(img) {
  if (!img || !window.jsQR) return null;
  const iw = img.naturalWidth || img.width || 0;
  const ih = img.naturalHeight || img.height || 0;
  if (!iw || !ih) return null;
  const canvas = document.createElement('canvas');
  const ctx = qrGet2d(canvas);
  if (!ctx) return null;
  const maxSide = Math.max(iw, ih);
  const seen = new Set();
  for (const target of [1600, 2400, 900, 640]) {
    const scale = Math.min(1, target / maxSide);
    const dw = Math.max(1, Math.round(iw * scale));
    const dh = Math.max(1, Math.round(ih * scale));
    const key = dw + 'x' + dh;
    if (seen.has(key)) continue;
    seen.add(key);
    try {
      canvas.width = dw;
      canvas.height = dh;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, dw, dh);
      ctx.drawImage(img, 0, 0, dw, dh);
    } catch (e) { continue; }
    const code = qrDecodeCanvas(canvas, ctx, 'attemptBoth');
    if (code && code.data) return code;
  }
  return null;
}

async function qrOpenStream() {
  const attempts = [
    { video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false },
    { video: { facingMode: 'environment' }, audio: false },
    { video: { facingMode: { ideal: 'environment' } }, audio: false },
    { video: true, audio: false }
  ];
  let lastErr = null;
  for (const c of attempts) {
    try { return await navigator.mediaDevices.getUserMedia(c); }
    catch (e) {
      lastErr = e;
      const n = e && e.name ? e.name : '';
      if (n === 'NotAllowedError' || n === 'PermissionDeniedError' || n === 'SecurityError') throw e;
    }
  }
  throw lastErr || new Error('No se pudo abrir la cámara');
}

function qrTab(tab) {
  ['camera', 'image', 'pdf', 'text'].forEach((t) => {
    const panel = $('#qr-panel-' + t);
    if (panel) panel.hidden = t !== tab;
    const btn = document.querySelector('[data-action="qr-tab"][data-tab="' + t + '"]');
    if (btn) btn.classList.toggle('on', t === tab);
  });
  if (tab !== 'camera') stopQrCamera();
  else refreshQrCameraHelp();
}

function qrSheet(mode, predioId, opts) {
  opts = opts || {};
  authFormCtx = { predioId: predioId || '', createPredio: !!opts.createPredio };
  const pending = predioId || '';
  const creating = !!opts.createPredio;
  openSheet(
    sheetHead('Cargar autorización SEMARNAT', 'Escanea el QR del oficio, carga el PDF o pega el texto. El análisis se hace en este dispositivo.') +
    '<div class="qr-tabs">' +
      '<button type="button" class="qr-tab" data-action="qr-tab" data-tab="camera">Cámara</button>' +
      '<button type="button" class="qr-tab" data-action="qr-tab" data-tab="image">Imagen</button>' +
      '<button type="button" class="qr-tab" data-action="qr-tab" data-tab="pdf">PDF</button>' +
      '<button type="button" class="qr-tab" data-action="qr-tab" data-tab="text">Texto</button>' +
    '</div>' +
    '<div id="qr-panel-camera" class="qr-panel">' +
      '<div id="qr-camera-status" class="auth-note" style="margin:0 0 10px;text-align:left" hidden></div>' +
      '<div id="qr-camera-help" style="margin:0 0 10px"></div>' +
      '<div class="qr-frame"><video id="qr-video" playsinline muted autoplay></video><span class="qr-frame-hint">Coloca el QR dentro del recuadro</span></div>' +
      '<div class="row-actions">' +
        '<button type="button" class="btn primary" data-action="qr-start">' + ICON.qr + ' Iniciar cámara</button>' +
        '<button type="button" class="btn" data-action="qr-stop">Detener</button>' +
      '</div>' +
      '<p class="micro-help" style="text-align:left">La cámara solo se usa para leer el QR; no se graba ni se sube nada. Si no abre, revisa el permiso de cámara del sitio o usa <b>Imagen</b>, <b>PDF</b> o <b>Texto</b>.</p>' +
    '</div>' +
    '<div id="qr-panel-image" class="qr-panel" hidden>' +
      '<label class="field"><span>Foto o captura del QR</span><input id="qr-image" type="file" accept="image/*"></label>' +
      '<p class="micro-help" style="text-align:left">Toma una foto, elige una captura de pantalla o una imagen donde se vea completo el código QR del oficio.</p>' +
    '</div>' +
    '<div id="qr-panel-pdf" class="qr-panel" hidden>' +
      '<label class="field"><span>PDF del oficio</span><input id="qr-pdf" type="file" accept="application/pdf,.pdf"></label>' +
      '<p class="micro-help" style="text-align:left">El PDF se lee localmente con pdf.js. Si el oficio está escaneado sin texto, usa “Texto” y pega el contenido.</p>' +
      '<label class="field" style="margin-top:10px"><span>Liga del PDF (descarga directa opcional)</span><input id="qr-pdf-url" type="url" inputmode="url" autocomplete="off" placeholder="https://…/Resolutivo….pdf"></label>' +
      '<div class="row-actions"><button type="button" class="btn" data-action="qr-fetch-pdf">' + ICON.down + ' Descargar e importar</button></div>' +
      '<p class="micro-help" style="text-align:left">Pega aquí la liga del QR o del oficio para descargarlo y llenar la ficha sin buscar el archivo. Requiere internet y sesión iniciada en Supabase; si la función de descarga del sitio no está disponible, usa <b>Abrir PDF oficial</b> y carga el archivo arriba.</p>' +
    '</div>' +
    '<div id="qr-panel-text" class="qr-panel" hidden>' +
      '<label class="field"><span>Texto del resolutivo</span><textarea id="qr-paste" rows="9" placeholder="Pega aquí el texto completo del oficio: predio, superficies, anualidades, marqueo…"></textarea></label>' +
      '<div class="row-actions"><button type="button" class="btn primary" data-action="qr-analyze">' + ICON.doc + ' Analizar texto</button></div>' +
    '</div>' +
    '<p id="qr-status" class="micro-help" style="text-align:left;margin:10px 0 0"></p>' +
    '<div id="qr-result"></div>' +
    (pending ? '<p class="micro-help" style="text-align:left">Al analizar el oficio se abrirá la ficha del predio seleccionado con los datos para revisar y guardar.</p>' :
      (creating ? '<p class="micro-help" style="text-align:left">Al analizar el oficio se abrirá la ficha del predio con los datos para revisar y guardar.</p>' : ''))
  );
  qrTab(mode || 'camera');
}

async function qrStartCamera() {
  if (qrCameraBusy) return;
  if (!window.isSecureContext) {
    setQrCameraStatus('La cámara requiere una conexión segura (HTTPS).', true);
    await refreshQrCameraHelp('La cámara solo funciona en conexiones seguras (HTTPS o localhost). Abre la app en https://unecofaez.github.io/Simafor/.');
    toast('La cámara requiere HTTPS (o localhost)');
    return;
  }
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    setQrCameraStatus('Este navegador no permite usar la cámara.', true);
    await refreshQrCameraHelp('Este navegador no expone la cámara (getUserMedia). Usa Chrome, Edge o Safari actualizado en HTTPS.');
    toast('Este navegador no permite usar la cámara');
    return;
  }
  const video = $('#qr-video');
  if (!video) return;
  stopQrCamera();
  const seq = qrStartSeq;
  qrCameraBusy = true;
  /* jsQR se carga en paralelo; getUserMedia se llama primero para no perder el
     gesto del usuario (necesario en Safari/iOS). */
  const scriptPromise = ensureScript('./vendor/jsqr/jsQR.js').catch(() => null);
  try {
    setQrCameraStatus('Solicitando permiso de cámara…');
    const stream = await qrOpenStream();
    if (seq !== qrStartSeq || !$('#qr-video')) {
      try { stream.getTracks().forEach((t) => t.stop()); } catch (e) {}
      return;
    }
    qrStream = stream;
    /* La vista previa se conecta enseguida, antes de esperar a jsQR, para
       conservar la activación del gesto en iOS Safari y mostrar la cámara sin
       demora aunque el lector tarde en cargar. */
    setQrCameraStatus('Preparando la vista previa…');
    video.setAttribute('playsinline', '');
    video.setAttribute('webkit-playsinline', '');
    video.setAttribute('autoplay', '');
    video.setAttribute('muted', '');
    video.muted = true;
    video.defaultMuted = true;
    video.autoplay = true;
    try { video.playsInline = true; } catch (e) {}
    video.srcObject = qrStream;
    const tryPlay = () => {
      try {
        const p = video.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      } catch (e) {}
    };
    tryPlay();
    /* En iOS Safari la promesa de play() puede rechazarse o quedar pendiente
       aunque el video sí muestre frames (playsinline + muted + autoplay). Por
       eso esperamos a que lleguen frames reales en lugar de exigir play(). */
    let framesReady = false;
    for (let i = 0; i < 24 && !framesReady; i++) {
      if (seq !== qrStartSeq || !qrStream) return;
      if (video.readyState >= 2 && video.videoWidth > 0 && video.videoHeight > 0) {
        framesReady = true;
        break;
      }
      await new Promise((r) => setTimeout(r, 250));
      if (i === 3 || i === 11) tryPlay();
    }
    if (!framesReady) { const err = new Error('No se pudo reproducir el video'); err.name = 'PlaybackError'; throw err; }
    setQrCameraStatus('Preparando el lector de QR…');
    await scriptPromise;
    if (seq !== qrStartSeq || !qrStream) return;
    if (!window.jsQR) { const err = new Error('jsQR no disponible'); err.name = 'QrScriptError'; throw err; }
    setQrCameraStatus('Cámara activa · buscando el QR…');
    refreshQrCameraHelp();
    const track = qrStream.getVideoTracks ? qrStream.getVideoTracks()[0] : null;
    if (track && track.addEventListener) {
      track.addEventListener('ended', () => {
        if (!qrStream) return;
        stopQrCamera();
        setQrCameraStatus('Cámara detenida.');
      });
    }
    const canvas = document.createElement('canvas');
    const ctx = qrGet2d(canvas);
    if (!ctx) { const err = new Error('Canvas no disponible'); err.name = 'PlaybackError'; throw err; }
    let lastScan = 0;
    const tick = (ts) => {
      if (!qrStream) return;
      /* readyState 2 (HAVE_CURRENT_DATA) o mayor: en iOS Safari el stream de
         cámara suele quedarse en 2/3 y no llegar a HAVE_ENOUGH_DATA (4). */
      if (video.readyState >= 2 && video.videoWidth && video.videoHeight) {
        const now = typeof ts === 'number' ? ts : Date.now();
        if (!lastScan || now - lastScan >= 90) {
          lastScan = now;
          const vw = video.videoWidth, vh = video.videoHeight;
          const scale = Math.min(1, 800 / Math.max(vw, vh));
          const cw = Math.max(1, Math.round(vw * scale));
          const ch = Math.max(1, Math.round(vh * scale));
          if (canvas.width !== cw) canvas.width = cw;
          if (canvas.height !== ch) canvas.height = ch;
          let drew = false;
          try { ctx.drawImage(video, 0, 0, cw, ch); drew = true; } catch (e) {}
          const code = drew ? qrDecodeCanvas(canvas, ctx, 'dontInvert') : null;
          if (code && code.data) {
            stopQrCamera();
            setQrCameraStatus('QR detectado.');
            handleQrPayload(code.data, 'qr');
            return;
          }
        }
      }
      qrRAF = requestAnimationFrame(tick);
    };
    qrRAF = requestAnimationFrame(tick);
  } catch (e) {
    stopQrCamera();
    const info = qrCameraErrorInfo(e);
    setQrCameraStatus(info.status, true);
    await refreshQrCameraHelp(info.help);
    toast(info.toast);
  } finally {
    if (seq === qrStartSeq) qrCameraBusy = false;
  }
}

async function qrFromImage(file) {
  if (!file) return;
  const status = $('#qr-status');
  if (status) status.textContent = 'Leyendo la imagen…';
  let url = '';
  try {
    try {
      await ensureScript('./vendor/jsqr/jsQR.js');
    } catch (e) {
      const err = new Error('jsQR no disponible');
      err.name = 'QrScriptError';
      throw err;
    }
    if (!window.jsQR) {
      const err = new Error('jsQR no disponible');
      err.name = 'QrScriptError';
      throw err;
    }
    url = URL.createObjectURL(file);
    const img = new Image();
    try { img.decoding = 'async'; } catch (e) {}
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('Tiempo agotado al abrir la imagen')), 20000);
      img.onload = () => { clearTimeout(timer); resolve(); };
      img.onerror = () => { clearTimeout(timer); reject(new Error('No se pudo abrir la imagen')); };
      img.src = url;
    });
    const code = qrFindCodeInImage(img);
    if (status) status.textContent = code ? 'QR detectado.' : '';
    if (!code || !code.data) {
      if (status) status.textContent = '';
      toast('No se encontró un QR legible en la imagen. Acerca o recorta la foto al código e inténtalo de nuevo.');
      return;
    }
    handleQrPayload(code.data, 'qr');
  } catch (e) {
    if (status) status.textContent = '';
    if (e && e.name === 'QrScriptError') {
      toast('No se pudo cargar el lector de QR. Revisa tu conexión o recarga la app.');
    } else {
      toast('No se pudo abrir la imagen. Prueba con una captura de pantalla o en formato JPG/PNG.');
    }
  } finally {
    if (url) { try { URL.revokeObjectURL(url); } catch (e) {} }
  }
}

async function extractPdfText(file) {
  await ensureScript('./vendor/pdfjs/pdf.min.js');
  const lib = window.pdfjsLib;
  if (!lib) throw new Error('pdf.js no está disponible');
  if (lib.GlobalWorkerOptions) lib.GlobalWorkerOptions.workerSrc = './vendor/pdfjs/pdf.worker.min.js';
  const buf = await file.arrayBuffer();
  const pdf = await lib.getDocument({ data: new Uint8Array(buf) }).promise;
  const parts = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    parts.push(content.items.map((it) => it.str + (it.hasEOL ? '\n' : ' ')).join(''));
  }
  return parts.join('\n');
}

async function qrFromPdf(file) {
  if (!file) return;
  const status = $('#qr-status');
  if (status) status.textContent = 'Leyendo el PDF… (puede tardar unos segundos)';
  try {
    const text = await extractPdfText(file);
    if (status) status.textContent = '';
    if (!text || !text.trim()) {
      toast('El PDF no tiene texto (parece escaneado). Pega el texto del oficio.');
      return;
    }
    handleAuthText(text, 'pdf');
  } catch (e) {
    if (status) status.textContent = '';
    console.warn(e);
    toast('No se pudo leer el PDF. Intenta pegar el texto del oficio.');
  }
}

/* ---------------- descarga directa del PDF oficial ----------------
 * En Vercel usa la función Serverless /api/descargar-resolutivo. En GitHub
 * Pages (sitio estático) usa la Edge Function de Supabase
 * (descargar-resolutivo o index). Si ninguna está disponible, la app guía a
 * Abrir PDF oficial y cargarlo en la pestaña PDF. */
let resolutivoBusy = false;

function resolutivoErrorText(e) {
  const code = String((e && e.code) || '');
  const raw = String((e && e.message) || '');
  if (code === 'SIN_NUBE') return 'Configura Supabase en Ajustes → Nube para descargar el PDF directo, o abre el PDF oficial y cárgalo en la pestaña PDF.';
  if (code === 'SIN_SESION' || /^SIN_SESION$/.test(raw)) return 'Inicia sesión en Supabase (Ajustes → Nube) para descargar el PDF directo, o abre el PDF oficial y cárgalo en la pestaña PDF.';
  if (code === 'FUNCION_NO_DESPLIEGUE' || code === 'SIN_DESCARGA') return 'La descarga automática del PDF no está disponible en este sitio. Abre el PDF oficial, descárgalo y cárgalo en la pestaña PDF.';
  if (code === 'CONFIG_FALTANTE') return 'El servidor de descarga no tiene configurada la conexión con Supabase. Abre el PDF oficial y cárgalo en la pestaña PDF.';
  if (code === 'AUTH_NO_DISPONIBLE') return 'No se pudo validar la sesión con Supabase. Intenta de nuevo o descarga el PDF manualmente.';
  if (code === 'URL_NO_PERMITIDA') return 'La liga no es de un dominio oficial de SEMARNAT (semarnat.gob.mx) o usa un puerto no permitido.';
  if (code === 'URL_INVALIDA' || code === 'URL_REQUERIDA') return 'Pega una liga válida del PDF del oficio.';
  if (code === 'PDF_GRANDE') return 'El PDF supera el tamaño máximo permitido (20 MB).';
  if (code === 'NO_ES_PDF') return 'El enlace no devolvió un PDF. Abre la liga y descárgalo manualmente.';
  if (code === 'PDF_NO_ENCONTRADO') return 'El servidor oficial no encontró el PDF. Abre la liga y verifica el enlace.';
  if (code === 'DESCARGA_RECHAZADA') return 'El servidor oficial rechazó la descarga. Abre la liga en el navegador.';
  if (code === 'TIEMPO_AGOTADO') return 'El servidor oficial tardó demasiado. Intenta de nuevo o descarga el PDF manualmente.';
  if (code === 'PDF_VACIO') return 'El PDF descargado está vacío.';
  if (code === 'DESCARGA_RED') return 'Sin conexión con la función de descarga. Revisa tu internet o abre el PDF oficial y cárgalo en la pestaña PDF.';
  if (/failed to fetch|networkerror|load failed/i.test(raw)) {
    return 'Sin conexión o la función no está disponible. Revisa tu internet o descarga el PDF manualmente.';
  }
  return 'No se pudo descargar el PDF. Abre la liga y descárgalo manualmente.';
}

const RESOLUTIVO_ENDPOINT = 'api/descargar-resolutivo';
const RESOLUTIVO_EDGE_FUNCTIONS = ['descargar-resolutivo', 'index'];

function usesVercelResolutivo() {
  const host = String((typeof location !== 'undefined' && location.hostname) || '').toLowerCase();
  /* GitHub Pages no ejecuta funciones serverless: va directo a Supabase. */
  return !(host === 'github.io' || host.endsWith('.github.io'));
}

async function readPdfBlob(res) {
  const blob = await res.blob();
  if (!blob || blob.size < 5) throw Object.assign(new Error('PDF_VACIO'), { code: 'PDF_VACIO' });
  const head = new Uint8Array(await blob.slice(0, 5).arrayBuffer());
  const magic = String.fromCharCode.apply(null, head);
  if (magic !== '%PDF-') throw Object.assign(new Error('NO_ES_PDF'), { code: 'NO_ES_PDF' });
  return blob;
}

async function resolutivoResponseError(res, missingCode) {
  let payload = null;
  try { payload = await res.json(); } catch (e) {}
  let code = '';
  let message = '';
  let gateway = '';
  if (payload && typeof payload === 'object') {
    code = String(payload.error || '');
    message = String(payload.message || '');
    gateway = String(payload.code || '');
  }
  const missing = (res.status === 404 && !code) || gateway === 'NOT_FOUND';
  if (missing && missingCode) code = missingCode;
  if (!code && (res.status === 401 || res.status === 403)) code = 'SIN_SESION';
  const err = new Error(code || message || ('HTTP ' + res.status));
  err.code = code;
  err.status = res.status;
  err.missing = missing;
  return err;
}

async function readResolutivoOk(res, missingCode) {
  if (!res.ok) throw await resolutivoResponseError(res, missingCode);
  const ctype = String(res.headers.get('content-type') || '').toLowerCase();
  if (ctype.includes('text/html')) {
    throw Object.assign(new Error(missingCode), { code: missingCode, status: res.status, missing: true });
  }
  return readPdfBlob(res);
}

function canFallbackResolutivo(e) {
  const code = String((e && e.code) || '');
  return !!(e && (e.missing || code === 'CONFIG_FALTANTE' || code === 'AUTH_NO_DISPONIBLE'));
}

async function fetchResolutivoVercel(url, retried) {
  const endpoint = RESOLUTIVO_ENDPOINT + '?url=' + encodeURIComponent(url);
  const res = await fetch(endpoint, {
    method: 'GET',
    headers: { Authorization: 'Bearer ' + cloudCfg.token }
  });
  if (res.status === 401 && !retried && cloudCfg.refresh) {
    if (await cloudRefresh()) return fetchResolutivoVercel(url, true);
  }
  return readResolutivoOk(res, 'FUNCION_NO_DESPLIEGUE');
}

async function fetchResolutivoEdge(url, name, retried) {
  const base = String(cloudCfg.url || '').replace(/\/+$/, '');
  const endpoint = base + '/functions/v1/' + encodeURIComponent(name) + '?url=' + encodeURIComponent(url);
  let res;
  try {
    res = await fetch(endpoint, {
      method: 'GET',
      headers: {
        apikey: cloudCfg.key,
        Authorization: 'Bearer ' + cloudCfg.token,
        Accept: 'application/pdf, application/json'
      }
    });
  } catch (e) {
    throw Object.assign(new Error('DESCARGA_RED'), { code: 'DESCARGA_RED' });
  }
  if (res.status === 401 && !retried && cloudCfg.refresh) {
    if (await cloudRefresh()) return fetchResolutivoEdge(url, name, true);
  }
  return readResolutivoOk(res, 'FUNCION_NO_DESPLIEGUE');
}

async function cloudFetchResolutivo(url) {
  if (!cloudReady()) throw Object.assign(new Error('SIN_NUBE'), { code: 'SIN_NUBE' });
  if (!cloudSignedIn()) throw Object.assign(new Error('SIN_SESION'), { code: 'SIN_SESION' });
  if (usesVercelResolutivo()) {
    try {
      return await fetchResolutivoVercel(url, false);
    } catch (e) {
      if (!canFallbackResolutivo(e)) throw e;
    }
  }
  for (const name of RESOLUTIVO_EDGE_FUNCTIONS) {
    try {
      return await fetchResolutivoEdge(url, name, false);
    } catch (e) {
      if (!canFallbackResolutivo(e)) throw e;
    }
  }
  throw Object.assign(new Error('SIN_DESCARGA'), { code: 'SIN_DESCARGA' });
}

function qrDownloadFallback(liga, mensaje) {
  qrResult(
    '<div class="auth-note warn" data-qr-fallback>' + esc(mensaje) + '</div>' +
    '<div class="row-actions" style="margin-top:10px">' +
      '<a class="btn primary" href="' + esc(liga) + '" target="_blank" rel="noopener">' + ICON.doc + ' Abrir PDF oficial</a>' +
      '<button type="button" class="btn" data-action="qr-tab" data-tab="pdf">' + ICON.up + ' Ir a la pestaña PDF</button>' +
    '</div>' +
    '<label class="file-drop compact" style="margin-top:10px">' +
      '<input type="file" id="qr-pdf-fallback" accept="application/pdf,.pdf">' +
      '<span class="file-ico">' + ICON.upload + '</span>' +
      '<b>Cargar el PDF ya descargado</b>' +
      '<small>Abre la liga oficial, descarga el oficio y elígelo aquí; se analiza en este dispositivo.</small>' +
    '</label>' +
    '<div class="auth-note">También puedes cargar el PDF en la pestaña <b>PDF</b>, o copiar su texto y usar la pestaña <b>Texto</b>.</div>'
  );
}

function qrFailDownload(liga, mensaje) {
  const status = $('#qr-status');
  if (status) status.textContent = '';
  toast(mensaje);
  qrDownloadFallback(liga, mensaje);
}

async function qrFromUrl(url) {
  const liga = String(url || '').trim();
  const status = $('#qr-status');
  if (!/^https?:\/\//i.test(liga)) { toast('Pega una liga válida del PDF del oficio'); return; }
  if (resolutivoBusy) return;
  if (!cloudReady()) { qrFailDownload(liga, resolutivoErrorText({ code: 'SIN_NUBE' })); return; }
  if (!cloudSignedIn()) { qrFailDownload(liga, resolutivoErrorText({ code: 'SIN_SESION' })); return; }
  if (!navigator.onLine) { qrFailDownload(liga, 'Sin conexión: abre el PDF oficial, descárgalo y cárgalo en la pestaña PDF.'); return; }
  resolutivoBusy = true;
  if (status) status.textContent = 'Descargando el PDF oficial…';
  try {
    const blob = await cloudFetchResolutivo(liga);
    if (status) status.textContent = 'Leyendo el PDF…';
    const text = await extractPdfText(blob);
    if (!text || !text.trim()) {
      if (status) status.textContent = '';
      toast('El PDF no tiene texto (parece escaneado). Pega el texto del oficio.');
      return;
    }
    const info = parseAuthUrl(liga);
    authFormCtx = authFormCtx || {};
    if (!authFormCtx.pendingUrl) authFormCtx.pendingUrl = liga;
    if (!authFormCtx.pendingResolutivo) authFormCtx.pendingResolutivo = info.resolutivoId;
    if (!authFormCtx.pendingFecha) authFormCtx.pendingFecha = info.fechaCarga;
    if (status) status.textContent = '';
    handleAuthText(text, 'pdf');
  } catch (e) {
    console.warn('No se pudo descargar el resolutivo', e);
    qrFailDownload(liga, resolutivoErrorText(e));
  } finally {
    resolutivoBusy = false;
  }
}

function qrResult(html) {
  const box = $('#qr-result');
  if (box) box.innerHTML = html;
}

function handleQrPayload(raw, source) {
  const text = String(raw || '').trim();
  const status = $('#qr-status');
  if (status) status.textContent = '';
  if (!text) { toast('El QR no contiene datos'); return; }

  const info = parseAuthUrl(text);
  const looksUrl = /^https?:\/\//i.test(text);

  /* Recuerda el enlace del QR para completar la ficha cuando el usuario
     cargue después el PDF o pegue el texto del mismo oficio. */
  if (looksUrl) {
    authFormCtx = authFormCtx || {};
    authFormCtx.pendingUrl = text;
    authFormCtx.pendingResolutivo = info.resolutivoId;
    authFormCtx.pendingFecha = info.fechaCarga;
  }

  /* Si el QR ya trae el texto del oficio, se analiza directo. */
  if (!looksUrl) {
    handleAuthText(text, source || 'qr');
    return;
  }

  const parsed = parseResolutivo(text);
  if (parsed.predio || parsed.anualidades.length) {
    const rec = normalizeAutorizacion({
      ...parsed,
      url: info.url,
      resolutivoId: info.resolutivoId,
      fechaCarga: info.fechaCarga,
      origen: 'qr',
      predioId: authFormCtx && authFormCtx.predioId ? authFormCtx.predioId : ''
    });
    openPredioFormFromAuth(rec, 'QR del oficio');
    return;
  }

  qrResult(
    '<div class="auth-detected">' +
      '<span class="auth-detected-label">QR leído · enlace al resolutivo</span>' +
      '<p class="auth-url">' + esc(text) + '</p>' +
      '<div class="kv"><span>Resolutivo</span><b>' + esc(info.resolutivoId || '—') + '</b></div>' +
      '<div class="kv"><span>Fecha del archivo</span><b>' + esc(info.fechaCarga || '—') + '</b></div>' +
    '</div>' +
    '<div class="row-actions" style="margin-top:10px">' +
      '<button type="button" class="btn primary" data-action="qr-fetch-pdf" data-url="' + esc(text) + '">' + ICON.down + ' Descargar e importar PDF</button>' +
      '<a class="btn" href="' + esc(text) + '" target="_blank" rel="noopener">' + ICON.doc + ' Abrir PDF oficial</a>' +
      '<button type="button" class="btn" data-action="qr-create" data-url="' + esc(text) + '" data-resolutivo="' + esc(info.resolutivoId) + '" data-fecha="' + esc(info.fechaCarga) + '">' + ICON.edit + ' Crear ficha con el QR</button>' +
    '</div>' +
    '<div class="auth-note">La descarga directa requiere internet, sesión iniciada en Supabase (Ajustes → Nube) y que la función de descarga esté disponible en el sitio. Si falla, pulsa <b>Abrir PDF oficial</b>, descarga el oficio y cárgalo en la pestaña <b>PDF</b>; también puedes copiar su texto y usar <b>Texto</b>.</div>'
  );
}

function handleAuthText(text, source) {
  const parsed = parseResolutivo(text);
  const hit = String(text).match(/https?:\/\/[^\s"']+/i);
  const info = hit ? parseAuthUrl(hit[0]) : { url: '', resolutivoId: '', fechaCarga: '' };
  const pending = authFormCtx || {};
  const keepLink = !pending.original;
  parsed.url = info.url || (keepLink ? (pending.pendingUrl || pending.url || '') : '') || parsed.url || '';
  parsed.resolutivoId = info.resolutivoId || (keepLink ? (pending.pendingResolutivo || pending.resolutivoId || '') : '') || parsed.resolutivoId || '';
  parsed.fechaCarga = info.fechaCarga || (keepLink ? (pending.pendingFecha || pending.fechaCarga || '') : '') || '';
  if (!parsed.predio && !parsed.anualidades.length && !parsed.oficio) {
    qrResult(
      '<div class="auth-note warn">No se reconocieron campos del resolutivo. Revisa que el texto incluya “Nombre del predio”, “Anualidad” y los volúmenes.</div>' +
      '<pre class="auth-snippet">' + esc(String(text).slice(0, 1500)) + '</pre>'
    );
    return;
  }
  parsed.origen = source || 'texto';
  parsed.predioId = authFormCtx && authFormCtx.predioId ? authFormCtx.predioId : '';
  openPredioFormFromAuth(normalizeAutorizacion(parsed), source === 'pdf' ? 'PDF del oficio' : source === 'qr' ? 'QR del oficio' : 'texto del oficio');
}

/* Abre la ficha unificada del predio con los datos leídos del oficio.
   Si el QR se lanzó desde un predio existente se edita ese predio; si no,
   se crea uno nuevo. Los campos son los mismos de la captura manual. */
function openPredioFormFromAuth(rec, sourceLabel) {
  const ctx = authFormCtx || {};
  const pid = ctx.predioId || (rec && rec.predioId) || '';
  const existing = pid ? getPredio(pid) : null;
  const a = normalizeAutorizacion({
    ...rec,
    predioId: existing ? existing.id : '',
    origen: (rec && rec.origen) || 'qr',
    url: (rec && rec.url) || ctx.pendingUrl || '',
    resolutivoId: (rec && rec.resolutivoId) || ctx.pendingResolutivo || '',
    fechaCarga: (rec && rec.fechaCarga) || ctx.pendingFecha || ''
  });
  predioForm(existing, {
    auth: a,
    origen: a.origen || 'qr',
    texto: a.texto || '',
    url: a.url || '',
    resolutivoId: a.resolutivoId || '',
    fechaCarga: a.fechaCarga || '',
    sourceLabel: sourceLabel || 'el oficio SEMARNAT'
  });
}

/* ---------------- formulario y edición de la autorización ---------------- */
function authYearRow(y) {
  y = y || {};
  const field = (name, label, value, attrs) =>
    '<label class="field"><span>' + label + '</span><input name="' + name + '" value="' + esc(value == null ? '' : value) + '" ' + (attrs || '') + '></label>';
  const derived = authKeyFromPeriod(y);
  const clave = num(y.clave) || derived;
  const auto = (!num(y.clave) || num(y.clave) === derived) ? ' data-auto="1"' : '';
  return '<div class="auth-year-edit" data-year-row>' +
    '<div class="field-row three">' +
      field('ay_anualidad', 'Anualidad', y.anualidad || '', 'type="number" inputmode="numeric" min="1"') +
      field('ay_clave', 'Clave (año)', clave || '', 'type="number" inputmode="numeric" min="1900" max="2200"' + auto) +
      field('ay_especie', 'Especie', y.especie || '', 'placeholder="Pinus spp."') +
    '</div>' +
    '<div class="field-row three">' +
      field('ay_inicio', 'Inicio del periodo', y.inicio || '', 'type="date"') +
      field('ay_fin', 'Fin del periodo', y.fin || '', 'type="date"') +
      field('ay_superficie', 'Superficie (ha)', y.superficieHa || '', 'type="number" step="0.01" inputmode="decimal"') +
    '</div>' +
    '<div class="field-row">' +
      field('ay_volumen', 'Volumen (m³)', y.volumenM3 || '', 'type="number" step="0.01" inputmode="decimal"') +
      field('ay_unidad', 'Unidad', y.unidad || 'Metros cúbicos v.t.a.') +
      '<div class="auth-year-del"><button type="button" class="link-btn danger" data-action="auth-del-year">Quitar</button></div>' +
    '</div>' +
    '<p class="hint-text">La clave se calcula del año de inicio del periodo. Agrúpala con las demás especies de la misma anualidad y ajústala solo si el oficio lo requiere.</p>' +
  '</div>';
}

function authForm(a) {
  const edit = !!(a && a.id && autorizacionById(a.id));
  a = a || normalizeAutorizacion({});
  const isNew = !edit;
  let selectedPredio = a.predioId || '';
  if (isNew && authFormCtx && authFormCtx.predioId) selectedPredio = authFormCtx.predioId;
  if (isNew && authFormCtx && authFormCtx.createPredio) selectedPredio = '__new';

  authFormCtx = {
    original: edit ? autorizacionById(a.id) : null,
    texto: a.texto || '',
    url: a.url || '',
    resolutivoId: a.resolutivoId || '',
    origen: a.origen || 'manual',
    fechaCarga: a.fechaCarga || '',
    vertices: a.vertices || [],
    predioId: authFormCtx && authFormCtx.predioId ? authFormCtx.predioId : '',
    createPredio: !!(authFormCtx && authFormCtx.createPredio)
  };

  const field = (name, label, value, attrs) =>
    '<label class="field"><span>' + label + '</span><input name="' + name + '" value="' + esc(value == null ? '' : value) + '" ' + (attrs || '') + '></label>';

  const predioOpts = ['<option value="">Sin vincular por ahora</option>']
    .concat(visiblePredios().map((p) => '<option value="' + esc(p.id) + '"' + (p.id === selectedPredio ? ' selected' : '') + '>' + esc(p.nombre) + ' · ' + p.anualidad + '</option>'))
    .concat(['<option value="__new"' + (selectedPredio === '__new' ? ' selected' : '') + '>➕ Crear un predio nuevo con estos datos</option>'])
    .join('');

  const years = (a.anualidades && a.anualidades.length) ? a.anualidades : [{}];
  const yearRows = years.map(authYearRow).join('');

  openSheet(
    sheetHead(edit ? 'Editar autorización' : 'Revisar y guardar autorización', 'Confirma los datos leídos del oficio. Puedes corregir cualquier campo antes de guardar.') +
    '<form data-form="autorizacion" data-id="' + (edit ? a.id : '') + '">' +
      '<div class="form-sub">Vinculación</div>' +
      '<label class="field"><span>Predio</span><select name="predioId">' + predioOpts + '</select></label>' +
      '<p class="hint-text">Si eliges “Crear un predio nuevo”, se dará de alta con el nombre, municipio y superficie del oficio.</p>' +

      '<div class="form-sub">Datos del oficio</div>' +
      field('predio', 'Nombre del predio', a.predio, 'placeholder="Ej. EJIDO QUEBRADA DE CEBOLLAS"') +
      '<div class="field-row">' +
        field('municipio', 'Municipio', a.municipio) +
        field('estado', 'Estado', a.estado) +
      '</div>' +
      '<div class="field-row">' +
        field('oficio', 'Oficio', a.oficio) +
        field('bitacora', 'Bitácora', a.bitacora) +
      '</div>' +
      '<div class="field-row">' +
        field('fecha', 'Fecha del oficio', a.fecha, 'type="date"') +
        field('vigencia', 'Vigencia al', a.vigencia, 'type="date"') +
      '</div>' +
      '<label class="field"><span>Titular</span><input name="titular" value="' + esc(a.titular) + '" placeholder="Titular o representante"></label>' +

      '<div class="form-sub">Superficies y volumen</div>' +
      '<div class="field-row">' +
        field('superficieTotalHa', 'Superficie total (ha)', a.superficieTotalHa, 'type="number" step="0.01" inputmode="decimal"') +
        field('superficieForestalHa', 'Superficie forestal (ha)', a.superficieForestalHa, 'type="number" step="0.01" inputmode="decimal"') +
      '</div>' +
      '<div class="field-row">' +
        field('superficieAprovecharHa', 'A aprovechar (ha)', a.superficieAprovecharHa, 'type="number" step="0.01" inputmode="decimal"') +
        field('superficieIntervenirHa', 'A intervenir (ha)', a.superficieIntervenirHa, 'type="number" step="0.01" inputmode="decimal"') +
      '</div>' +
      field('volumenTotalM3', 'Volumen total autorizado (m³)', a.volumenTotalM3, 'type="number" step="0.01" inputmode="decimal"') +

      '<div class="form-sub">Manejo forestal</div>' +
      '<div class="field-row">' +
        field('turno', 'Turno (años)', a.turno, 'type="number" inputmode="numeric"') +
        field('cicloCorta', 'Ciclo de corta (años)', a.cicloCorta, 'type="number" inputmode="numeric"') +
      '</div>' +
      '<div class="field-row">' +
        field('sistemaSilvicola', 'Sistema silvícola', a.sistemaSilvicola) +
        field('metodo', 'Método de manejo', a.metodo) +
      '</div>' +
      '<label class="field"><span>Responsable técnico</span><input name="responsable" value="' + esc(a.responsable) + '"></label>' +
      '<div class="field-row">' +
        field('registroForestal', 'Registro forestal', a.registroForestal) +
        field('codigoIdentificacion', 'Código de identificación', a.codigoIdentificacion) +
      '</div>' +
      '<div class="field-row">' +
        field('martillo', 'Marqueo / martillo', a.martillo) +
        field('monograma', 'Monograma', a.monograma) +
      '</div>' +
      '<div class="field-row">' +
        field('datum', 'Datum', a.datum || 'WGS84') +
        field('zonaUtm', 'Zona UTM', a.zonaUtm || 13, 'type="number" min="1" max="60" inputmode="numeric"') +
      '</div>' +
      '<p class="hint-text">Los vértices del oficio se interpretan como UTM (metros) en la zona indicada y se convierten a WGS84 para el mapa y el KML.</p>' +

      '<div class="form-sub">Especies y normas</div>' +
      '<label class="field"><span>Especies (separadas por coma)</span><textarea name="especies" rows="2">' + esc((a.especies || []).join(', ')) + '</textarea></label>' +
      '<label class="field"><span>Normas (separadas por coma)</span><textarea name="normas" rows="2">' + esc((a.normas || []).join(', ')) + '</textarea></label>' +

      '<div class="form-sub">Volúmenes por anualidad</div>' +
      '<div id="auth-years">' + yearRows + '</div>' +
      '<button type="button" class="btn small" data-action="auth-add-year">' + ICON.plus + ' Agregar anualidad</button>' +
      '<p class="hint-text">Cada fila es un registro del resolutivo (normalmente Pinus y Quercus por anualidad). La clave es el año de inicio del periodo (por ejemplo, 01/07/2026–30/06/2027 → 2026) y agrupa los rodales de esa anualidad.</p>' +

      '<div class="form-sub">Observaciones</div>' +
      '<label class="field"><span>Notas internas</span><textarea name="observaciones" rows="3" placeholder="Condicionantes, aclaraciones o datos por verificar">' + esc(a.observaciones) + '</textarea></label>' +
      (authFormCtx.texto ? '<p class="hint-text">Se conservará el texto original del oficio (' + authFormCtx.texto.length.toLocaleString('es-MX') + ' caracteres).</p>' : '') +

      '<div class="sheet-actions">' +
        '<button type="button" class="btn" data-action="close-sheet">Cancelar</button>' +
        '<button type="submit" class="btn primary">' + (edit ? 'Guardar cambios' : 'Guardar autorización') + '</button>' +
      '</div>' +
    '</form>'
  );
}

function setAuthPredio(rec, selected) {
  for (const p of visiblePredios()) {
    if (p.autorizacionId === rec.id && p.id !== selected) p.autorizacionId = '';
  }
  let p = null;
  const authGeom = authGeometry(rec);
  if (selected === '__new' || (!selected && !rec.predioId)) {
    if (selected === '__new') {
      p = {
        id: uid(),
        nombre: rec.predio || 'Predio SEMARNAT',
        municipio: rec.municipio || '',
        estado: rec.estado || '',
        anualidad: authCurrentYear(rec),
        superficieHa: rec.superficieAprovecharHa || rec.superficieTotalHa || 0,
        autorizacionId: rec.id,
        geometria: authGeom || null,
        limiteFuente: authGeom ? 'oficio' : '',
        rodales: []
      };
      db.predios.unshift(p);
      assignNewPredioToCurrentLocalUser(p.id);
    }
  } else if (selected) {
    p = getPredio(selected);
    if (p) {
      p.autorizacionId = rec.id;
      if (!p.geometria && authGeom) {
        p.geometria = authGeom;
        p.limiteFuente = 'oficio';
      }
    }
  }
  rec.predioId = p ? p.id : '';
}

function linkAuthSheet(predioId) {
  const p = getPredio(predioId);
  if (!p) return;
  const list = visibleAutorizaciones();
  const rows = list.map((a) => {
    const other = a.predioId && a.predioId !== p.id ? getPredio(a.predioId) : null;
    return '<button type="button" class="auth-item" data-action="link-auth-now" data-id="' + a.id + '" data-predio="' + p.id + '">' +
      '<span class="auth-seal">SEMARNAT</span>' +
      '<span class="auth-item-body">' +
        '<strong>' + esc(a.predio || 'Autorización sin predio') + '</strong>' +
        '<small>' + esc(a.resolutivoId || a.oficio || 'Resolutivo') + ' · ' + fmt(a.volumenTotalM3, 0) + ' m³</small>' +
        (other ? '<small class="auth-item-link warn">Actualmente vinculada a ' + esc(other.nombre) + '</small>' : '') +
      '</span>' +
      '<span class="chev">' + ICON.chev + '</span>' +
    '</button>';
  }).join('');
  openSheet(
    sheetHead('Vincular autorización', 'Elige la autorización SEMARNAT del predio ' + p.nombre + '.') +
    (rows ? '<div class="auth-list">' + rows + '</div>' : '<p class="sheet-sub">No hay autorizaciones cargadas todavía.</p>') +
    '<div class="row-actions" style="margin-top:12px">' +
      '<button type="button" class="btn primary" data-action="open-qr" data-predio="' + p.id + '">' + ICON.qr + ' Escanear QR del oficio</button>' +
      '<button type="button" class="btn" data-action="auth-manual" data-predio="' + p.id + '">' + ICON.plus + ' Captura manual</button>' +
    '</div>'
  );
}

function linkAuthNow(authId, predioId) {
  const a = autorizacionById(authId);
  const p = getPredio(predioId);
  if (!a || !p) return;
  setAuthPredio(a, p.id);
  a.actualizado = nowISO();
  save(); closeSheet(); render();
  toast('Autorización vinculada al predio');
}

function linkPredioSheet(authId) {
  const a = autorizacionById(authId);
  if (!a) return;
  const rows = visiblePredios().map((p) => '<button type="button" class="auth-item" data-action="link-auth-now" data-id="' + a.id + '" data-predio="' + p.id + '">' +
    '<span class="plot-badge">' + esc(p.nombre.charAt(0)) + '</span>' +
    '<span class="auth-item-body"><strong>' + esc(p.nombre) + '</strong><small>' + esc(p.municipio || 'Sin municipio') + ' · ' + p.anualidad + ' · ' + fmt(p.superficieHa, 1) + ' ha</small></span>' +
    '<span class="chev">' + ICON.chev + '</span>' +
  '</button>').join('');
  openSheet(
    sheetHead('Vincular a un predio', 'Elige un predio existente o créalo con los datos de la autorización.') +
    (rows ? '<div class="auth-list">' + rows + '</div>' : '<p class="sheet-sub">Aún no hay predios. Puedes crear uno desde esta autorización.</p>') +
    '<div class="row-actions" style="margin-top:12px">' +
      '<button type="button" class="btn primary" data-action="link-auth-new-predio" data-id="' + a.id + '">' + ICON.plus + ' Crear predio con estos datos</button>' +
    '</div>'
  );
}

function createPredioFromAuth(authId) {
  const a = autorizacionById(authId);
  if (!a) return;
  setAuthPredio(a, '__new');
  save(); closeSheet();
  toast('Predio creado y vinculado');
  go({ name: 'predio', id: a.predioId });
}

/* ---------------- SQL de la autorización ---------------- */
function sqlText(v) { return "'" + String(v == null ? '' : v).replace(/'/g, "''") + "'"; }
function sqlNum(v) { return String(num(v)); }
function sqlJson(v) { return "'" + JSON.stringify(v == null ? null : v).replace(/'/g, "''") + "'::jsonb"; }

function authSQL(a) {
  if (!a) return '';
  const authId = a.id || ('auth-' + slug(a.resolutivoId || a.predio || uid()));
  const predioId = a.predioId || ('auth-predio-' + slug(a.predio || 'semarnat'));
  const supPredio = a.superficieAprovecharHa || a.superficieTotalHa || 0;
  let out = '';
  out += '-- ============================================================================\n';
  out += '-- Autorización SEMARNAT cargada desde Control Forestal MX · Sistema de Trazabilidad para el marqueo de arbolado\n';
  out += '-- Predio: ' + (a.predio || '—') + '\n';
  out += '-- Resolutivo: ' + (a.resolutivoId || a.oficio || '—') + '\n';
  out += '-- Ejecutar completo en: Supabase → SQL Editor → New query → Run\n';
  out += '-- Requiere el esquema con tablas rodal_autorizaciones* (supabase/schema.sql).\n';
  out += '-- ============================================================================\n\n';
  out += 'do $$\n';
  out += 'declare\n';
  out += '  v_user   uuid := (select id from auth.users order by created_at limit 1);\n';
  out += '  v_predio text := ' + sqlText(predioId) + ';\n';
  out += '  v_auth   text := ' + sqlText(authId) + ';\n';
  out += 'begin\n';
  out += '  if v_user is null then\n';
  out += "    raise exception 'Crea un usuario en Authentication → Users antes de cargar la autorización';\n";
  out += '  end if;\n\n';
  out += '  insert into public.rodal_predios\n';
  out += '    (user_id, workspace, id, nombre, municipio, estado, anualidad, superficie_ha, autorizacion_id, updated_at)\n';
  out += '  values (v_user, \'principal\', v_predio, ' + sqlText(a.predio || 'Predio SEMARNAT') + ', ' + sqlText(a.municipio) + ', ' + sqlText(a.estado) + ', ' + sqlNum(authCurrentYear(a)) + ', ' + sqlNum(supPredio) + ', v_auth, now())\n';
  out += '  on conflict (user_id, workspace, id) do update set\n';
  out += '    nombre = excluded.nombre, municipio = excluded.municipio, estado = excluded.estado,\n';
  out += '    anualidad = excluded.anualidad, superficie_ha = excluded.superficie_ha,\n';
  out += '    autorizacion_id = excluded.autorizacion_id, updated_at = now();\n\n';
  out += '  insert into public.rodal_autorizaciones\n';
  out += '    (user_id, workspace, id, predio_id, resolutivo_id, url, folio, oficio, bitacora, fecha, fecha_carga,\n';
  out += '     predio, municipio, estado, titular, datum, turno, ciclo_corta, sistema_silvicola, metodo, vigencia,\n';
  out += '     superficie_total_ha, superficie_forestal_ha, superficie_aprovechar_ha, superficie_intervenir_ha,\n';
  out += '     volumen_total_m3, responsable, registro_forestal, martillo, monograma, codigo_identificacion,\n';
  out += '     especies, normas, areas_proteccion, observaciones, origen, texto, creado, updated_at)\n';
  out += '  values (v_user, \'principal\', v_auth, v_predio, ' + sqlText(a.resolutivoId) + ', ' + sqlText(a.url) + ', ' + sqlText(a.folio) + ', ' + sqlText(a.oficio) + ', ' + sqlText(a.bitacora) + ',\n';
  out += '    ' + (a.fecha ? sqlText(a.fecha) + '::date' : 'null') + ', ' + (a.fechaCarga ? sqlText(a.fechaCarga) + '::date' : 'null') + ',\n';
  out += '    ' + sqlText(a.predio) + ', ' + sqlText(a.municipio) + ', ' + sqlText(a.estado) + ', ' + sqlText(a.titular) + ', ' + sqlText(a.datum) + ',\n';
  out += '    ' + sqlNum(a.turno) + ', ' + sqlNum(a.cicloCorta) + ', ' + sqlText(a.sistemaSilvicola) + ', ' + sqlText(a.metodo) + ',\n';
  out += '    ' + (a.vigencia ? sqlText(a.vigencia) + '::date' : 'null') + ',\n';
  out += '    ' + sqlNum(a.superficieTotalHa) + ', ' + sqlNum(a.superficieForestalHa) + ', ' + sqlNum(a.superficieAprovecharHa) + ', ' + sqlNum(a.superficieIntervenirHa) + ',\n';
  out += '    ' + sqlNum(a.volumenTotalM3) + ', ' + sqlText(a.responsable) + ', ' + sqlText(a.registroForestal) + ', ' + sqlText(a.martillo) + ',\n';
  out += '    ' + sqlText(a.monograma) + ', ' + sqlText(a.codigoIdentificacion) + ', ' + sqlJson(a.especies || []) + ', ' + sqlJson(a.normas || []) + ',\n';
  out += '    ' + sqlJson(a.areasProteccion || {}) + ', ' + sqlText(a.observaciones) + ', ' + sqlText(a.origen || 'manual') + ', ' + sqlText(a.texto) + ',\n';
  out += '    ' + (a.creado ? sqlText(a.creado) + '::timestamptz' : 'now()') + ', now())\n';
  out += '  on conflict (user_id, workspace, id) do update set\n';
  out += '    predio_id = excluded.predio_id, resolutivo_id = excluded.resolutivo_id, url = excluded.url,\n';
  out += '    folio = excluded.folio, oficio = excluded.oficio, bitacora = excluded.bitacora, fecha = excluded.fecha, fecha_carga = excluded.fecha_carga,\n';
  out += '    predio = excluded.predio, municipio = excluded.municipio, estado = excluded.estado, titular = excluded.titular,\n';
  out += '    datum = excluded.datum, turno = excluded.turno, ciclo_corta = excluded.ciclo_corta,\n';
  out += '    sistema_silvicola = excluded.sistema_silvicola, metodo = excluded.metodo, vigencia = excluded.vigencia,\n';
  out += '    superficie_total_ha = excluded.superficie_total_ha, superficie_forestal_ha = excluded.superficie_forestal_ha,\n';
  out += '    superficie_aprovechar_ha = excluded.superficie_aprovechar_ha, superficie_intervenir_ha = excluded.superficie_intervenir_ha,\n';
  out += '    volumen_total_m3 = excluded.volumen_total_m3, responsable = excluded.responsable,\n';
  out += '    registro_forestal = excluded.registro_forestal, martillo = excluded.martillo, monograma = excluded.monograma,\n';
  out += '    codigo_identificacion = excluded.codigo_identificacion, especies = excluded.especies, normas = excluded.normas,\n';
  out += '    areas_proteccion = excluded.areas_proteccion, observaciones = excluded.observaciones,\n';
  out += '    origen = excluded.origen, texto = excluded.texto, updated_at = now();\n\n';
  out += '  delete from public.rodal_autorizacion_anualidades\n';
  out += "   where user_id = v_user and workspace = 'principal' and autorizacion_id = v_auth;\n";
  if ((a.anualidades || []).length) {
    out += '  insert into public.rodal_autorizacion_anualidades\n';
    out += '    (user_id, workspace, autorizacion_id, anualidad, clave, inicio, fin, especie, superficie_ha, volumen_m3, unidad)\n  values\n';
    out += (a.anualidades || []).map((y) =>
      '    (v_user, \'principal\', v_auth, ' + sqlNum(y.anualidad) + ', ' + sqlNum(authYearKey(y)) + ', ' + (y.inicio ? sqlText(y.inicio) + '::date' : 'null') + ', ' + (y.fin ? sqlText(y.fin) + '::date' : 'null') + ', ' +
      sqlText(y.especie) + ', ' + sqlNum(y.superficieHa) + ', ' + sqlNum(y.volumenM3) + ', ' + sqlText(y.unidad || 'Metros cúbicos v.t.a.') + ')'
    ).join(',\n') + ';\n\n';
  }
  out += '  delete from public.rodal_autorizacion_vertices\n';
  out += "   where user_id = v_user and workspace = 'principal' and autorizacion_id = v_auth;\n";
  if ((a.vertices || []).length) {
    out += '  insert into public.rodal_autorizacion_vertices\n';
    out += '    (user_id, workspace, autorizacion_id, n, x, y)\n  values\n';
    out += (a.vertices || []).map((v) => '    (v_user, \'principal\', v_auth, ' + sqlNum(v.n) + ', ' + sqlNum(v.x) + ', ' + sqlNum(v.y) + ')').join(',\n') + ';\n\n';
  }
  out += '  raise notice \'Autorización % cargada para el predio %\', v_auth, v_predio;\n';
  out += 'end $$;\n\n';
  out += '-- Verificación\n';
  out += 'select a.predio, a.resolutivo_id, a.vigencia, a.volumen_total_m3, count(y.*) as anualidades\n';
  out += 'from public.rodal_autorizaciones a\n';
  out += 'left join public.rodal_autorizacion_anualidades y\n';
  out += '  on y.user_id = a.user_id and y.workspace = a.workspace and y.autorizacion_id = a.id\n';
  out += 'where a.id = ' + sqlText(authId) + '\n';
  out += 'group by a.predio, a.resolutivo_id, a.vigencia, a.volumen_total_m3;\n';
  return out;
}


let idbSaveSeq = 0;
function save(opts) {
  opts = opts || {};
  /* Cualquier edición real del usuario convierte los datos demo en datos propios. */
  if (db.demo && !opts.skipCloud && !opts.keepDemo) db.demo = false;
  const seq = ++idbSaveSeq;
  let json = null;
  let localOk = false;
  try {
    json = JSON.stringify(db);
    localStorage.setItem(LS_KEY, json);
    localOk = true;
  } catch (e) {
    console.warn('localStorage sin espacio; se usará el respaldo ampliado (IndexedDB)', e && e.name ? e.name : e);
  }
  if (localOk) {
    storageMode = 'local';
    try { if (localStorage.getItem(IDB_META_KEY)) localStorage.removeItem(IDB_META_KEY); } catch (e) {}
  } else {
    storageMode = 'idb';
    const rec = { ts: Date.now(), data: db };
    idbPutRaw(IDB_STATE_KEY, rec).then(() => {
      if (seq !== idbSaveSeq) return;
      const meta = JSON.stringify({ ts: rec.ts, chars: json ? json.length : 0 });
      try { localStorage.setItem(IDB_META_KEY, meta); }
      catch (e2) {
        /* Si ni la marca cabe, se libera el estado viejo de localStorage. */
        try { localStorage.removeItem(LS_KEY); localStorage.setItem(IDB_META_KEY, meta); } catch (e3) {}
      }
      const el = document.querySelector('#storage-mode');
      if (el) el.textContent = storageModeLabel();
    }).catch((err) => {
      if (seq !== idbSaveSeq) return;
      storageMode = 'error';
      toast('No se pudo guardar en el dispositivo');
      console.error(err);
    });
  }
  if (!opts.skipCloud) scheduleCloudSync();
}

/* ---------------- nube (Supabase por REST) ----------------
   Sin SDK: se usa la API REST/Auth de Supabase con fetch. La app sigue
   siendo local-first; la nube es una copia opcional compartida.
   Sincronización colaborativa:
   • Cada espacio tiene un propietario (owner_id) y miembros con rol
     admin/campo (rodal_miembros).
   • La copia remota lleva una revisión. Si otro usuario publicó antes,
     rodal_sync responde CONFLICTO_REVISION; la app baja la revisión nueva,
     mezcla en tres vías (base, local, nube) y reintenta.
   • Los cambios en rodales distintos se combinan solos. Si ambos usuarios
     cambiaron el mismo dato de forma distinta, se pide elegir. */
function normalizeCloudUrl(v) {
  return String(v || '').trim()
    .replace(/\/+$/, '')
    .replace(/\/(?:rest|auth)\/v1(?:\/.*)?$/i, '')
    .replace(/\/+$/, '');
}

function loadCloudCfg() {
  try {
    const c = JSON.parse(localStorage.getItem(CLOUD_KEY) || '{}') || {};
    return {
      url: normalizeCloudUrl(c.url),
      key: String(c.key || ''),
      workspace: String(c.workspace || 'principal'),
      email: String(c.email || ''),
      token: String(c.token || ''),
      refresh: String(c.refresh || ''),
      userId: String(c.userId || ''),
      ownerId: String(c.ownerId || ''),
      role: c.role ? normalizeRole(c.role) : 'admin',
      usuario: String(c.usuario || ''),
      nombre: String(c.nombre || ''),
      rev: Number(c.rev) || 0,
      lastSync: c.lastSync || null,
      lastSyncBy: String(c.lastSyncBy || ''),
      auto: c.auto !== false
    };
  } catch (e) {
    return { url: '', key: '', workspace: 'principal', email: '', token: '', refresh: '', userId: '', ownerId: '', role: 'admin', usuario: '', nombre: '', rev: 0, lastSync: null, lastSyncBy: '', auto: true };
  }
}

function saveCloudCfg() {
  try { localStorage.setItem(CLOUD_KEY, JSON.stringify(cloudCfg)); } catch (e) {}
}

/* Roles del espacio:
   admin    → control total, incluido el panel de usuarios.
   tecnico  → Responsable Técnico: predios, autorizaciones, rodales y configuración.
   campo    → Auxiliar de campo: marqueo, rodales existentes, fauna, mapas y reportes.
   El rol solo restringe cuando hay una sesión de Supabase iniciada.
   Sin sesión, la app es local y el usuario del dispositivo tiene control total. */
const ROLE_LABELS = { admin: 'Administrador', tecnico: 'Responsable Técnico', campo: 'Auxiliar de campo' };
const ROLE_SHORT = { admin: 'Admin', tecnico: 'Responsable', campo: 'Auxiliar' };
function normalizeRole(rol) {
  const r = String(rol || '').toLowerCase();
  return r === 'admin' || r === 'tecnico' || r === 'campo' ? r : 'campo';
}
function roleLabel(rol) { return ROLE_LABELS[normalizeRole(rol)]; }
function roleCanEdit(rol) { const r = normalizeRole(rol); return r === 'admin' || r === 'tecnico'; }
const ROLE_RANK = { campo: 1, tecnico: 2, admin: 3 };
/* Usuario local autenticado en la pantalla de ingreso. */
function localCurrentUser() {
  if (typeof FOREST_USERS === 'undefined') return null;
  const ses = accessSession();
  if (!ses) return null;
  const u = FOREST_USERS.findByUsername(ses);
  return u && u.activo !== false ? u : null;
}
function currentActorName() {
  const u = localCurrentUser();
  if (u) return u.usuario;
  if (cloudSignedIn()) return cloudCfg.email || cloudCfg.userId;
  return 'sistema';
}
/* Rol efectivo: el más restrictivo entre la cuenta local y la sesión de Supabase.
   Sin sesión de Supabase manda el rol del usuario local. */
function effectiveRole() {
  const local = localCurrentUser();
  if (!local) return cloudSignedIn() ? normalizeRole(cloudCfg.role) : 'campo';
  let r = normalizeRole(local.rol);
  if (cloudSignedIn()) {
    const c = normalizeRole(cloudCfg.role);
    if (ROLE_RANK[c] < ROLE_RANK[r]) r = c;
  }
  return r;
}
function isAdminRole() { return effectiveRole() === 'admin'; }
function isTecnicoRole() { return effectiveRole() === 'tecnico'; }
function canManageData() { return roleCanEdit(effectiveRole()); }
function isCampoRole() { return effectiveRole() === 'campo'; }
function roleBadge(rol) {
  const r = normalizeRole(rol);
  return '<span class="role-badge ' + r + '">' + roleLabel(r) + '</span>';
}

/* Predios permitidos para el usuario actual. null = todos. */
function allowedPredioSet() {
  if (effectiveRole() === 'admin') return null;
  const sets = [];
  const u = localCurrentUser();
  if (u && normalizeRole(u.rol) !== 'admin' && u.prediosTodos !== true) {
    sets.push(new Set((u.predios || []).map(String)));
  }
  if (cloudSignedIn() && normalizeRole(cloudCfg.role) !== 'admin') {
    const member = ((cloudTeam && cloudTeam.miembros) || []).find((m) => m.user_id === cloudCfg.userId);
    if (member && !member.propietario && Array.isArray(member.predios) && member.prediosTodos !== true) {
      sets.push(new Set(member.predios.map(String)));
    }
  }
  if (!sets.length) return null;
  let out = sets[0];
  for (let i = 1; i < sets.length; i++) {
    const next = new Set();
    for (const id of out) if (sets[i].has(id)) next.add(id);
    out = next;
  }
  return out;
}
function canAccessPredio(id) {
  const set = allowedPredioSet();
  return !set || set.has(String(id || ''));
}
function visiblePredios() {
  return (db && Array.isArray(db.predios) ? db.predios : []).filter((p) => canAccessPredio(p.id));
}
function visiblePredioIds() { return visiblePredios().map((p) => p.id); }
function visibleAutorizaciones() {
  const set = allowedPredioSet();
  const list = (db && Array.isArray(db.autorizaciones) ? db.autorizaciones : []);
  if (!set) return list;
  return list.filter((a) => a.predioId && set.has(String(a.predioId)));
}
/* Si un usuario no administrador crea un predio, se le asigna para que pueda
   seguir trabajando en él sin perder el acceso por el filtro de predios. */
function assignNewPredioToCurrentLocalUser(predioId) {
  if (!predioId || isAdminRole()) return;
  const u = localCurrentUser();
  if (!u || u.prediosTodos) return;
  const list = Array.isArray(u.predios) ? u.predios.slice() : [];
  if (list.includes(predioId)) return;
  list.push(predioId);
  FOREST_USERS.assignCreatedPredio(predioId).then(() => { if (route.name === 'predios' || route.name === 'ajustes') render(); }).catch(() => {});
}

function getDeviceId() {
  try {
    let id = localStorage.getItem(DEVICE_KEY);
    if (!id) { id = 'dev-' + uid(); localStorage.setItem(DEVICE_KEY, id); }
    return id;
  } catch (e) { return 'dev-local'; }
}

function cloudReady() { return !!(cloudCfg.url && cloudCfg.key); }
function cloudSignedIn() { return !!(cloudCfg.token && cloudCfg.userId); }
function currentSpaceKey() {
  return (cloudCfg.ownerId || cloudCfg.userId || 'local') + '|' + (cloudCfg.workspace || 'principal');
}

/* ---------------- base de sincronización (último estado de la nube) ------- */
function loadCloudBase() {
  try {
    const b = JSON.parse(localStorage.getItem(CLOUD_BASE_KEY) || 'null');
    if (b && b.key && b.manifest && typeof b.manifest === 'object') return b;
  } catch (e) {}
  return null;
}
function saveCloudBase(b) {
  try { localStorage.setItem(CLOUD_BASE_KEY, JSON.stringify(b)); } catch (e) { console.warn('No se pudo guardar la base de sincronización', e); }
}
function clearCloudBase() {
  try { localStorage.removeItem(CLOUD_BASE_KEY); } catch (e) {}
}

/* ---------------- manifiesto y mezcla de tres vías ------------------------ */
function stableStringify(v) {
  if (v === null || typeof v !== 'object') {
    const s = JSON.stringify(v === undefined ? null : v);
    return s === undefined ? 'null' : s;
  }
  if (Array.isArray(v)) return '[' + v.map(stableStringify).join(',') + ']';
  const keys = Object.keys(v).filter((k) => v[k] !== undefined).sort();
  return '{' + keys.map((k) => JSON.stringify(k) + ':' + stableStringify(v[k])).join(',') + '}';
}
function hashStr(s) {
  let h1 = 0xdeadbeef ^ 0, h2 = 0x41c6ce57 ^ 0;
  for (let i = 0; i < s.length; i++) {
    const ch = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0');
}
function hv(v) { return hashStr(stableStringify(v)); }
function cloneData(v) { return JSON.parse(JSON.stringify(v)); }

function emptyManifest() {
  return { predios: {}, rodales: {}, marqueos: {}, marcas: {}, fauna: {}, sanidad: {}, autorizaciones: {}, config: {} };
}
function buildManifest(d) {
  d = d || {};
  const m = emptyManifest();
  m.config.config = { h: hv(d.config || {}) };
  for (const a of d.autorizaciones || []) m.autorizaciones[a.id] = { h: hv(a) };
  for (const p of d.predios || []) {
    m.predios[p.id] = {
      h: hv({
        id: p.id, nombre: p.nombre, municipio: p.municipio, estado: p.estado,
        anualidad: p.anualidad, superficieHa: p.superficieHa, autorizacionId: p.autorizacionId,
        umafor: p.umafor || '', umaforNombre: p.umaforNombre || '', volModo: p.volModo || '',
        geometria: p.geometria || null, limiteFuente: p.limiteFuente || ''
      })
    };
    for (const r of p.rodales || []) {
      m.rodales[r.id] = {
        p: p.id,
        h: hv({
          id: r.id, numero: r.numero, nombre: r.nombre, anualidad: r.anualidad,
          superficieHa: r.superficieHa, intensidad: r.intensidad,
          clasSup: r.clasSup || '', tratamiento: r.tratamiento || '',
          metodoManejo: r.metodoManejo || '', tratamientoSilvicola: r.tratamientoSilvicola || '',
          subclas: r.subclas || '', nsup: r.nsup || 0,
          autorizado: r.autorizado || {}, existencias: r.existencias || {},
          existTotal: r.existTotal, validacion: r.validacion || null, geometria: r.geometria || null
        })
      };
      for (const q of r.marqueos || []) m.marqueos[q.id] = { p: p.id, r: r.id, h: hv(q) };
      for (const x of r.marcas || []) m.marcas[x.id] = { p: p.id, r: r.id, h: hv(x) };
      for (const f of r.fauna || []) m.fauna[f.id] = { p: p.id, r: r.id, h: hv(f) };
      for (const s of r.sanidad || []) m.sanidad[s.id] = { p: p.id, r: r.id, h: hv(s) };
    }
  }
  return m;
}
function manifestsEqual(a, b) {
  if (!a || !b) return false;
  for (const kind of ['predios', 'rodales', 'marqueos', 'marcas', 'fauna', 'sanidad', 'autorizaciones', 'config']) {
    const ma = a[kind] || {}, mb = b[kind] || {};
    const ka = Object.keys(ma), kb = Object.keys(mb);
    if (ka.length !== kb.length) return false;
    for (const k of ka) {
      if (!mb[k] || ma[k].h !== mb[k].h) return false;
    }
  }
  return true;
}
function collectState(d) {
  const out = { predios: new Map(), rodales: new Map(), marqueos: new Map(), marcas: new Map(), fauna: new Map(), sanidad: new Map(), autorizaciones: new Map() };
  for (const a of d.autorizaciones || []) out.autorizaciones.set(a.id, a);
  for (const p of d.predios || []) {
    out.predios.set(p.id, p);
    for (const r of p.rodales || []) {
      out.rodales.set(r.id, { p: p.id, obj: r });
      for (const q of r.marqueos || []) out.marqueos.set(q.id, { p: p.id, r: r.id, obj: q });
      for (const x of r.marcas || []) out.marcas.set(x.id, { p: p.id, r: r.id, obj: x });
      for (const f of r.fauna || []) out.fauna.set(f.id, { p: p.id, r: r.id, obj: f });
      for (const s of r.sanidad || []) out.sanidad.set(s.id, { p: p.id, r: r.id, obj: s });
    }
  }
  return out;
}

/* Mezcla base (última nube conocida), local y remoto.
   Reglas por entidad (predio, rodal, marqueo, marca, fauna, autorización):
   • Si local y nube coinciden, se conserva.
   • Si solo un lado cambió respecto a la base, gana ese lado (incluye borrados).
   • Si ambos cambiaron distinto, es un conflicto: se elige con opts.choices
     ('local' o 'remote'); sin elección se conserva el lado que tenga datos. */
function mergeStates(baseManifest, localDb, remoteDb, opts) {
  opts = opts || {};
  const base = baseManifest || emptyManifest();
  const role = opts.role || (roleCanEdit(cloudCfg.role) ? 'admin' : 'campo');
  const choices = opts.choices || {};
  const localM = buildManifest(localDb);
  const remoteM = buildManifest(remoteDb);
  const L = collectState(localDb);
  const R = collectState(remoteDb);
  const conflicts = [];
  const mh = (m, kind, id) => (m[kind] && m[kind][id] ? m[kind][id].h : null);

  function pick(kind, id, label) {
    const bh = mh(base, kind, id), lh = mh(localM, kind, id), rh = mh(remoteM, kind, id);
    if (lh === rh) return lh === null ? null : 'local';
    if (lh === bh) return rh === null ? null : 'remote';
    if (rh === bh) return lh === null ? null : 'local';
    const def = lh === null ? (rh === null ? 'local' : 'remote') : 'local';
    const key = kind + ':' + id;
    const chosen = choices[key];
    if (chosen === 'remote' || chosen === 'local') {
      return chosen === 'remote' ? (rh === null ? null : 'remote') : (lh === null ? null : 'local');
    }
    conflicts.push({ key, kind, id, label: label || (kind + ' ' + id), localPresent: lh !== null, remotePresent: rh !== null, fallback: def });
    return def;
  }

  const data = { version: 5, demo: false, config: null, predios: [], autorizaciones: [] };

  /* Configuración: admin y responsable técnico la editan. */
  if (!roleCanEdit(role)) {
    data.config = cloneData(remoteDb.config || localDb.config);
  } else {
    const s = pick('config', 'config', 'Configuración (coeficientes y categorías)');
    data.config = cloneData(s === 'remote' ? remoteDb.config : (s === 'local' ? localDb.config : (remoteDb.config || localDb.config)));
  }

  /* Autorizaciones SEMARNAT: admin y responsable técnico. */
  if (!roleCanEdit(role)) {
    data.autorizaciones = cloneData(remoteDb.autorizaciones || []);
  } else {
    const out = [];
    const seen = new Set();
    for (const a of localDb.autorizaciones || []) {
      const lab = 'Autorización ' + (a.predio || a.resolutivoId || a.id);
      const s = pick('autorizaciones', a.id, lab);
      if (s === 'local' && L.autorizaciones.has(a.id)) out.push(cloneData(L.autorizaciones.get(a.id)));
      else if (s === 'remote' && R.autorizaciones.has(a.id)) out.push(cloneData(R.autorizaciones.get(a.id)));
      seen.add(a.id);
    }
    for (const a of remoteDb.autorizaciones || []) {
      if (seen.has(a.id)) continue;
      const lab = 'Autorización ' + (a.predio || a.resolutivoId || a.id);
      const s = pick('autorizaciones', a.id, lab);
      if (s === 'remote' && R.autorizaciones.has(a.id)) out.push(cloneData(R.autorizaciones.get(a.id)));
    }
    data.autorizaciones = out;
  }

  /* Índice de hijos por rodal (orden local y luego extras de la nube). */
  const childrenByRodal = { marqueos: {}, marcas: {}, fauna: {}, sanidad: {} };
  for (const kind of ['marqueos', 'marcas', 'fauna', 'sanidad']) {
    for (const [id, ref] of L[kind]) (childrenByRodal[kind][ref.r] = childrenByRodal[kind][ref.r] || []).push(id);
    for (const [id, ref] of R[kind]) {
      const arr = childrenByRodal[kind][ref.r] = childrenByRodal[kind][ref.r] || [];
      if (!arr.includes(id)) arr.push(id);
    }
  }
  const predioName = (pid) => (L.predios.get(pid) || R.predios.get(pid) || {}).nombre || '';

  /* Rodales + sus marqueos, marcas y fauna. */
  const mergedRodales = new Map();
  const rodalParent = new Map();
  const rodalIds = new Set();
  for (const id of L.rodales.keys()) rodalIds.add(id);
  for (const id of R.rodales.keys()) rodalIds.add(id);
  for (const rid of rodalIds) {
    const lref = L.rodales.get(rid), rref = R.rodales.get(rid);
    const numR = (lref && lref.obj.numero) || (rref && rref.obj.numero) || rid;
    const pname = predioName((lref && lref.p) || (rref && rref.p));
    const s0 = pick('rodales', rid, 'Rodal ' + numR + (pname ? ' · ' + pname : '') + ' (datos del rodal)');
    let s = s0;
    if (!s) {
      /* El rodal desapareció de un lado. Si el lado que lo conserva tiene
         trabajo nuevo (marqueos, marcas o fauna), no se borra en silencio:
         se pide elegir entre conservarlo o aceptar la eliminación. */
      const keep = lref ? 'local' : (rref ? 'remote' : null);
      const workM = keep === 'local' ? localM : remoteM;
      let work = false;
      for (const kind of ['marqueos', 'marcas', 'fauna', 'sanidad']) {
        for (const cid of childrenByRodal[kind][rid] || []) {
          if (mh(workM, kind, cid) !== mh(base, kind, cid)) { work = true; break; }
        }
        if (work) break;
      }
      if (keep && work) {
        const ckey = 'rodales:' + rid;
        const ch = choices[ckey];
        if (ch === 'remote') s = rref ? 'remote' : null;
        else if (ch === 'local') s = lref ? 'local' : null;
        else {
          conflicts.push({
            key: ckey, kind: 'rodales', id: rid,
            label: 'Rodal ' + numR + (pname ? ' · ' + pname : '') +
              (keep === 'local'
                ? ' (se eliminó en la nube y tienes trabajo sin publicar)'
                : ' (lo eliminaste aquí y la nube tiene trabajo nuevo)'),
            localPresent: !!lref, remotePresent: !!rref, fallback: keep
          });
          s = keep;
        }
      }
    }
    if (!s) continue;
    const ref = s === 'local' ? (lref || rref) : (rref || lref);
    if (!ref) continue;
    const obj = cloneData(ref.obj);
    obj.marqueos = [];
    obj.marcas = [];
    obj.fauna = [];
    obj.sanidad = [];
    for (const kind of ['marqueos', 'marcas', 'fauna', 'sanidad']) {
      for (const cid of childrenByRodal[kind][rid] || []) {
        const lc = L[kind].get(cid), rc = R[kind].get(cid);
        let lab;
        if (kind === 'marqueos') lab = 'Marqueo “' + ((lc && lc.obj.nombre) || (rc && rc.obj.nombre) || '') + '” · rodal ' + numR;
        else if (kind === 'marcas') lab = 'Marca ' + String(cid).slice(-4) + ' · rodal ' + numR;
        else if (kind === 'sanidad') lab = 'Ficha de sanidad ' + String(cid).slice(-4) + ' · rodal ' + numR;
        else lab = 'Registro de fauna ' + String(cid).slice(-4) + ' · rodal ' + numR;
        const cs = pick(kind, cid, lab);
        if (cs === 'local' && lc) obj[kind].push(cloneData(lc.obj));
        else if (cs === 'remote' && rc) obj[kind].push(cloneData(rc.obj));
      }
    }
    /* El marqueo activo es una preferencia del dispositivo, no un conflicto. */
    const validMq = new Set(obj.marqueos.map((m) => m.id));
    let act = null;
    if (lref && lref.obj.activoMarqueo) act = lref.obj.activoMarqueo;
    if (!validMq.has(act) && rref && rref.obj.activoMarqueo) act = rref.obj.activoMarqueo;
    if (!validMq.has(act)) act = obj.marqueos.length ? obj.marqueos[obj.marqueos.length - 1].id : null;
    obj.activoMarqueo = act;
    mergedRodales.set(rid, obj);
    rodalParent.set(rid, ref.p);
  }

  /* Predios y asignación de rodales. */
  const predioIds = [];
  const addPid = (pid) => { if (!predioIds.includes(pid)) predioIds.push(pid); };
  if (!roleCanEdit(role)) {
    for (const p of remoteDb.predios || []) addPid(p.id);
  } else {
    for (const p of localDb.predios || []) addPid(p.id);
    for (const p of remoteDb.predios || []) addPid(p.id);
  }
  const mergedPredios = new Map();
  for (const pid of predioIds) {
    let obj;
    if (!roleCanEdit(role)) {
      if (!R.predios.has(pid)) continue;
      obj = cloneData(R.predios.get(pid));
    } else {
      const src = L.predios.get(pid) || R.predios.get(pid) || {};
      const s = pick('predios', pid, 'Predio ' + (src.nombre || pid) + ' (datos generales)');
      if (!s) continue;
      const ref = s === 'local' ? L.predios.get(pid) : R.predios.get(pid);
      if (!ref) continue;
      obj = cloneData(ref);
    }
    obj.rodales = [];
    mergedPredios.set(pid, obj);
    data.predios.push(obj);
  }
  for (const [rid, obj] of mergedRodales) {
    const parent = mergedPredios.get(rodalParent.get(rid));
    if (parent) parent.rodales.push(obj);
  }

  return { data, conflicts, localManifest: localM, remoteManifest: remoteM };
}

/* ---------------- REST / Auth ---------------- */
async function cloudRequest(path, opts) {
  opts = opts || {};
  if (!cloudReady()) throw new Error('Falta la URL o la clave anon de Supabase');
  const headers = Object.assign({}, opts.headers || {});
  headers['apikey'] = cloudCfg.key;
  headers['Content-Type'] = 'application/json';
  if (!opts.noAuth && cloudCfg.token) headers['Authorization'] = 'Bearer ' + cloudCfg.token;
  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timeoutMs = num(opts.timeoutMs) || 30000;
  const timer = ctrl ? setTimeout(() => { try { ctrl.abort(); } catch (e) {} }, timeoutMs) : null;
  let res;
  try {
    res = await fetch(cloudCfg.url + path, {
      method: opts.method || 'GET',
      headers,
      body: opts.body,
      signal: ctrl ? ctrl.signal : undefined
    });
  } catch (e) {
    if (timer) clearTimeout(timer);
    if (e && e.name === 'AbortError') throw new Error('Tiempo de espera agotado al conectar con Supabase');
    throw e;
  }
  if (timer) clearTimeout(timer);
  const raw = await res.text();
  let body = null;
  if (raw) { try { body = JSON.parse(raw); } catch (e) { body = raw; } }
  if (res.status === 401 && !opts.retried && !opts.noAuth && cloudCfg.refresh) {
    const ok = await cloudRefresh();
    if (ok) return cloudRequest(path, Object.assign({}, opts, { retried: true }));
  }
  if (!res.ok) {
    let msg = body && (body.message || body.error_description || body.msg || body.hint || body.error);
    if (msg && typeof msg === 'object') msg = JSON.stringify(msg);
    throw new Error(msg ? String(msg) : 'HTTP ' + res.status);
  }
  return body;
}
function cloudRpc(fn, args, opts) {
  return cloudRequest('/rest/v1/rpc/' + fn, Object.assign({ method: 'POST', body: JSON.stringify(args || {}) }, opts || {}));
}
function cloudErrorText(e) {
  const raw = String(e && e.message ? e.message : e || '');
  const parts = raw.split('|');
  const code = parts[0];
  const detail = parts.slice(1).join('|');
  if (code === 'CONFLICTO_REVISION') return 'Otro usuario publicó cambios (revisión ' + detail + '). Vuelve a intentar la sincronización.';
  if (code === 'SIN_PERMISO') return detail || 'Tu rol no permite esta operación.';
  if (code === 'SIN_ACCESO') return detail || 'No tienes acceso a este espacio de trabajo.';
  if (code === 'USUARIO_NO_ENCONTRADO') return detail || 'No existe una cuenta de Supabase con ese correo.';
  if (code === 'ES_PROPIETARIO') return detail || 'El propietario del espacio no se puede modificar ni quitar.';
  if (code === 'ROL_INVALIDO') return detail || 'Rol no válido.';
  if (code === 'SIN_ESPACIO') return detail || 'El espacio aún no tiene datos publicados por un administrador.';
  if (code === 'MIEMBRO_NO_ENCONTRADO') return detail || 'El usuario ya no pertenece al equipo.';
  if (code === 'CORREO_REQUERIDO') return detail || 'Escribe el correo del usuario.';
  if (code === 'CORREO_INVALIDO') return detail || 'Escribe un correo válido.';
  if (code === 'CORREO_YA_EXISTE') return detail || 'Ya existe una cuenta con ese correo.';
  if (code === 'PASSWORD_DEBIL') return detail || 'La contraseña debe tener al menos 8 caracteres con letras y números.';
  if (code === 'SESION_INVALIDA') return detail || 'La sesión de Supabase no es válida; vuelve a iniciar sesión.';
  if (code === 'CUENTA_INACTIVA') return detail || 'Tu cuenta está desactivada o fue retirada del equipo. Contacta al administrador.';
  if (code === 'USUARIO_INVALIDO') return detail || 'El usuario debe tener de 3 a 32 caracteres: letras, números, punto, guion o guion bajo.';
  if (code === 'USUARIO_YA_EXISTE') return detail || 'Ese nombre de usuario ya está en uso; elige otro.';
  if (code === 'PERFIL_ERROR') return detail || 'No se pudo guardar el perfil de acceso.';
  if (code === 'MEMBRESIA_ERROR') return detail || 'No se pudo actualizar la membresía del espacio.';
  if (code === 'PREDIO_ERROR') return detail || 'No se pudieron guardar los predios asignados.';
  if (code === 'AUTH_ERROR') return detail || 'Supabase Auth rechazó la operación.';
  if (/invalid login credentials|invalid_grant/i.test(raw)) return 'Correo o contraseña incorrectos.';
  if (/expected 3 parts in jwt|invalid jwt|jwt expired/i.test(raw)) {
    return 'La sesión guardada no es válida. Cierra sesión y vuelve a iniciarla.';
  }
  if (/email not confirmed/i.test(raw)) return 'El correo aún no está confirmado en Supabase → Authentication → Users.';
  if (/invalid path|PGRST125/i.test(raw)) return 'La URL debe ser la del proyecto, sin /rest/v1/';
  if (/could not find the function|PGRST202/i.test(raw) && /rodal_/i.test(raw)) {
    return 'Falta ejecutar el supabase/schema.sql actualizado en Supabase (SQL Editor).';
  }
  if (/relation .* does not exist|could not find the table/i.test(raw)) {
    return 'Falta ejecutar supabase/schema.sql en el SQL Editor.';
  }
  if (/permission denied/i.test(raw)) {
    return 'Permiso denegado: ejecuta el supabase/schema.sql actualizado en Supabase o revisa tu sesión.';
  }
  return raw || 'Error de conexión';
}

async function cloudRefresh() {
  if (!cloudCfg.refresh) return false;
  try {
    const body = await cloudRequest('/auth/v1/token?grant_type=refresh_token', {
      method: 'POST',
      noAuth: true,
      body: JSON.stringify({ refresh_token: cloudCfg.refresh })
    });
    if (body && body.access_token) {
      cloudCfg.token = body.access_token;
      if (body.refresh_token) cloudCfg.refresh = body.refresh_token;
      if (body.user && body.user.id) cloudCfg.userId = body.user.id;
      saveCloudCfg();
      return true;
    }
  } catch (e) {
    console.warn('No se pudo renovar la sesión de Supabase', e);
  }
  return false;
}

function clearCloudSessionData() {
  cloudCfg.token = '';
  cloudCfg.refresh = '';
  cloudCfg.userId = '';
  cloudCfg.ownerId = '';
  cloudCfg.role = 'admin';
  cloudCfg.rev = 0;
  cloudCfg.lastSyncBy = '';
  cloudCfg.usuario = '';
  cloudCfg.nombre = '';
  cloudSpaces = [];
  cloudTeam = null;
  cloudTeamAt = 0;
  cloudFirstDismissed = '';
  clearCloudBase();
  saveCloudCfg();
}

function isNetworkFailure(e) {
  return /failed to fetch|fetch failed|networkerror|load failed|network request failed|tiempo de espera|timeout|aborted|abort|offline/i.test(String(e && e.message ? e.message : e || ''));
}

/* Inicio de sesión en Supabase Auth (pantalla de ingreso). Resuelve el perfil
   y el acceso del usuario (rol, espacio, predios) desde la base y guarda un
   espejo local cifrado para permitir el ingreso sin conexión en este equipo. */
async function cloudLoginEmail(email, password) {
  const body = await cloudRequest('/auth/v1/token?grant_type=password', {
    method: 'POST',
    noAuth: true,
    body: JSON.stringify({ email: email, password: password }),
    timeoutMs: 25000
  });
  if (!body || !body.access_token) throw new Error('Usuario o contraseña incorrectos.');
  const newUser = (body.user && body.user.id) || '';
  if (cloudCfg.userId && cloudCfg.userId !== newUser) {
    cloudCfg.ownerId = '';
    cloudCfg.role = 'admin';
    cloudCfg.rev = 0;
    cloudCfg.usuario = '';
    cloudCfg.nombre = '';
    clearCloudBase();
    cloudTeam = null;
    cloudTeamAt = 0;
  }
  cloudCfg.token = body.access_token;
  cloudCfg.refresh = body.refresh_token || '';
  cloudCfg.userId = newUser;
  cloudCfg.email = email;
  cloudCfg.lastSyncBy = '';
  cloudFirstDismissed = '';
  saveCloudCfg();

  const acc = await cloudRpc('rodal_acceso_actual', { p_owner: null, p_workspace: null }, { timeoutMs: 25000 });
  if (!acc || acc.ok !== true) {
    const msg = (acc && acc.message) || 'Tu cuenta está desactivada o fue retirada del equipo. Contacta al administrador.';
    clearCloudSessionData();
    const err = new Error('CUENTA_INACTIVA|' + msg);
    err.code = 'CUENTA_INACTIVA';
    throw err;
  }
  applyActiveSpace(acc.owner_id, acc.workspace, acc.rol, false);
  cloudCfg.usuario = String(acc.usuario || '');
  cloudCfg.nombre = String(acc.nombre || '');
  cloudCfg.email = String(acc.email || email);
  cloudCfg.role = normalizeRole(acc.rol);
  cloudCfg.ownerId = String(acc.owner_id || '');
  cloudCfg.workspace = String(acc.workspace || 'principal');
  saveCloudCfg();

  let mirror = null;
  try {
    mirror = await FOREST_USERS.upsertCloudUser({
      cloudUserId: acc.user_id || newUser,
      cloudOwnerId: acc.owner_id || '',
      cloudWorkspace: acc.workspace || 'principal',
      usuario: acc.usuario || email.split('@')[0],
      nombre: acc.nombre || acc.usuario || email.split('@')[0],
      email: acc.email || email,
      rol: acc.rol || 'campo',
      activo: true,
      predios: acc.predios || [],
      prediosTodos: acc.prediosTodos === true || acc.rol === 'admin',
      clave: password
    }, { actor: 'Supabase' });
    if (mirror) {
      try {
        sessionStorage.setItem(ACCESS_SESSION_KEY, mirror.usuario);
        localStorage.setItem(ACCESS_SEEN_KEY, '1');
      } catch (e) {}
    }
  } catch (e) {
    console.warn('No se pudo guardar el espejo local de la cuenta', e);
  }
  cloudFetchSpaces().catch(() => {});
  return { ok: true, user: mirror, access: acc };
}

/* Revalida la sesión de Supabase al abrir la app: si el administrador
   desactivó o retiró la cuenta, se cierra la sesión en este dispositivo. */
async function cloudVerifyAccess() {
  if (!cloudSignedIn() || !navigator.onLine || !cloudReady()) return { ok: true };
  let acc;
  try {
    acc = await cloudRpc('rodal_acceso_actual', { p_owner: null, p_workspace: null }, { timeoutMs: 20000 });
  } catch (e) {
    return { ok: true, error: cloudErrorText(e) };
  }
  if (acc && acc.ok === false) {
    const userId = cloudCfg.userId;
    if (typeof FOREST_USERS !== 'undefined' && userId) {
      try { await FOREST_USERS.updateCloudMirror(userId, { activo: false }, { actor: 'sistema' }); } catch (e) {}
    }
    const msg = acc.message || 'Tu cuenta está desactivada o fue retirada del equipo. Contacta al administrador.';
    clearCloudSessionData();
    return { ok: false, message: msg };
  }
  if (acc && acc.ok === true) {
    if (typeof FOREST_USERS !== 'undefined' && cloudCfg.userId) {
      try {
        await FOREST_USERS.updateCloudMirror(acc.user_id || cloudCfg.userId, {
          usuario: acc.usuario, nombre: acc.nombre, email: acc.email, rol: acc.rol,
          activo: true, predios: acc.predios || [],
          prediosTodos: acc.prediosTodos === true || acc.rol === 'admin'
        }, { actor: 'sistema' });
      } catch (e) {}
    }
    const prevRole = cloudCfg.role;
    cloudCfg.role = normalizeRole(acc.rol);
    cloudCfg.ownerId = String(acc.owner_id || cloudCfg.ownerId || '');
    cloudCfg.workspace = String(acc.workspace || cloudCfg.workspace || 'principal');
    cloudCfg.usuario = String(acc.usuario || cloudCfg.usuario || '');
    cloudCfg.nombre = String(acc.nombre || cloudCfg.nombre || '');
    cloudCfg.email = String(acc.email || cloudCfg.email || '');
    saveCloudCfg();
    if (prevRole !== cloudCfg.role && appStarted) render();
  }
  return { ok: true };
}

/* Cambio de contraseña propio para cuentas de Supabase. Verifica la
   contraseña actual reautenticando y actualiza la contraseña en Auth. */
async function cloudChangePassword(current, next) {
  if (!cloudSignedIn()) throw new Error('Inicia sesión con tu cuenta de Supabase');
  if (!navigator.onLine) throw new Error('Necesitas conexión a internet para cambiar tu contraseña en Supabase.');
  const email = cloudCfg.email || (localCurrentUser() && localCurrentUser().email) || '';
  if (!email) throw new Error('No se encontró el correo de tu cuenta de Supabase.');
  let body;
  try {
    body = await cloudRequest('/auth/v1/token?grant_type=password', {
      method: 'POST', noAuth: true,
      body: JSON.stringify({ email: email, password: current })
    });
  } catch (e) {
    throw new Error('La contraseña actual no coincide.');
  }
  if (!body || !body.access_token) throw new Error('La contraseña actual no coincide.');
  cloudCfg.token = body.access_token;
  if (body.refresh_token) cloudCfg.refresh = body.refresh_token;
  if (body.user && body.user.id) cloudCfg.userId = body.user.id;
  saveCloudCfg();
  await cloudRequest('/auth/v1/user', { method: 'PUT', body: JSON.stringify({ password: next }) });
  const u = localCurrentUser();
  if (u && u.cloudUserId && typeof FOREST_USERS !== 'undefined') {
    try { await FOREST_USERS.updateCloudMirror(u.cloudUserId, { clave: next }, { actor: u.usuario }); } catch (e) {}
  }
  return true;
}

async function cloudSignIn(email, password) {
  const actor = localCurrentUser();
  if (actor && normalizeRole(actor.rol) !== 'admin') throw new Error('Solo un administrador puede acceder a la nube y Supabase');
  const body = await cloudRequest('/auth/v1/token?grant_type=password', {
    method: 'POST',
    noAuth: true,
    body: JSON.stringify({ email: email, password: password })
  });
  if (!body || !body.access_token) throw new Error('Correo o contraseña incorrectos');
  const newUser = (body.user && body.user.id) || '';
  if (cloudCfg.userId && cloudCfg.userId !== newUser) {
    /* Otro usuario en el mismo dispositivo: no heredar espacio ni base. */
    cloudCfg.ownerId = '';
    cloudCfg.role = 'admin';
    cloudCfg.rev = 0;
    cloudCfg.usuario = '';
    cloudCfg.nombre = '';
    clearCloudBase();
    cloudTeam = null;
  }
  cloudCfg.token = body.access_token;
  cloudCfg.refresh = body.refresh_token || '';
  cloudCfg.userId = newUser;
  cloudCfg.email = email;
  cloudCfg.lastSyncBy = '';
  cloudFirstDismissed = '';
  saveCloudCfg();
  try {
    const acc = await cloudRpc('rodal_acceso_actual', { p_owner: null, p_workspace: null });
    if (acc && acc.ok === true) {
      cloudCfg.usuario = String(acc.usuario || '');
      cloudCfg.nombre = String(acc.nombre || '');
      cloudCfg.email = String(acc.email || email);
      saveCloudCfg();
    }
  } catch (e) {}
  try { await cloudDiscoverSpace(); } catch (e) { console.warn('No se pudieron consultar los espacios', e); }
  return body;
}

async function cloudSignOut() {
  try {
    if (cloudSignedIn()) {
      await cloudRequest('/auth/v1/logout', { method: 'POST', body: '' });
    }
  } catch (e) {}
  clearCloudSessionData();
}

async function cloudCreateMember(payload) {
  if (!cloudSignedIn()) throw new Error('Inicia sesión en Supabase');
  if (!isAdminRole()) throw new Error('SIN_PERMISO|Solo un administrador puede registrar usuarios');
  const body = await cloudRequest('/functions/v1/admin-usuario', {
    method: 'POST',
    body: JSON.stringify(Object.assign({
      workspace: cloudCfg.workspace || 'principal',
      owner_id: cloudCfg.ownerId || null
    }, payload || {})),
    timeoutMs: 30000
  });
  return body || { ok: true };
}

async function cloudTest() {
  if (!cloudReady()) throw new Error('Escribe la URL del proyecto y la clave anon');
  try {
    if (cloudSignedIn()) {
      const rows = await cloudRpc('rodal_mis_espacios', {});
      return Array.isArray(rows);
    }
    await cloudRequest('/auth/v1/settings');
    return true;
  } catch (e) {
    let msg = cloudErrorText(e);
    if (/No API key|invalid api key|apikey/i.test(String(e && e.message || ''))) {
      msg = 'La clave anon no es válida para este proyecto';
    }
    throw new Error(msg);
  }
}

/* ---------------- espacios y equipo ---------------- */
let cloudSpaces = [];
let cloudSpacesAt = 0;
let cloudSpacesBusy = false;
let cloudTeam = null;
let cloudTeamAt = 0;
let cloudTeamBusy = false;
const CLOUD_TEAM_KEY = 'rodal.team.v1';

function saveCloudTeamCache(team) {
  if (!team || !team.key) return;
  try {
    localStorage.setItem(CLOUD_TEAM_KEY, JSON.stringify({
      key: team.key, ownerId: team.ownerId || '', rol: team.rol || '',
      miembros: team.miembros || [], at: Date.now()
    }));
  } catch (e) {}
}
function loadCloudTeamCache(key) {
  try {
    const c = JSON.parse(localStorage.getItem(CLOUD_TEAM_KEY) || 'null');
    if (c && c.key === key && Array.isArray(c.miembros)) {
      return { key: c.key, ownerId: c.ownerId || '', rol: c.rol || '', miembros: c.miembros, at: c.at || 0, cached: true };
    }
  } catch (e) {}
  return null;
}
function syncMirrorsFromTeam(team) {
  if (!team || !Array.isArray(team.miembros) || typeof FOREST_USERS === 'undefined') return;
  team.miembros.forEach((m) => {
    if (!m || !m.user_id) return;
    const local = FOREST_USERS.findByCloudUserId(m.user_id);
    if (!local) return;
    const todos = !!m.propietario || normalizeRole(m.rol) === 'admin' || m.prediosTodos === true;
    FOREST_USERS.updateCloudMirror(m.user_id, {
      usuario: m.usuario || local.usuario,
      nombre: m.nombre || local.nombre,
      email: m.email || local.email,
      rol: m.rol,
      activo: m.activo !== false,
      predios: m.predios || [],
      prediosTodos: todos
    }, { actor: 'Supabase' }).catch(() => {});
  });
}

async function cloudFetchSpaces() {
  if (!cloudSignedIn()) { cloudSpaces = []; return []; }
  const list = await cloudRpc('rodal_mis_espacios', {});
  cloudSpaces = Array.isArray(list) ? list : [];
  cloudSpacesAt = Date.now();
  return cloudSpaces;
}

function applyActiveSpace(ownerId, workspace, rol, reset) {
  const changed = (ownerId || '') !== (cloudCfg.ownerId || '') || (workspace || 'principal') !== (cloudCfg.workspace || 'principal');
  if (changed || reset) {
    clearCloudBase();
    cloudCfg.rev = 0;
    cloudTeam = null;
    cloudTeamAt = 0;
    cloudFirstDismissed = '';
  }
  cloudCfg.ownerId = ownerId || '';
  cloudCfg.workspace = workspace || 'principal';
  if (rol) cloudCfg.role = normalizeRole(rol);
  saveCloudCfg();
}

async function cloudDiscoverSpace() {
  const list = await cloudFetchSpaces();
  const own = cloudCfg.userId;
  let cur = list.find((s) => s.owner_id === (cloudCfg.ownerId || '') && s.workspace === cloudCfg.workspace);
  if (!cur && cloudCfg.ownerId && cloudCfg.ownerId === own && !list.some((s) => s.owner_id === own && s.workspace === cloudCfg.workspace)) {
    /* Espacio propio nuevo (aún sin copia en la nube): conservarlo. */
    cur = { owner_id: own, workspace: cloudCfg.workspace || 'principal', rol: 'admin', propio: true, revision: 0, predios: 0 };
  }
  if (!cur) {
    const shared = list.filter((s) => !s.propio);
    const ownPrincipal = list.find((s) => s.propio && s.workspace === 'principal') || list.find((s) => s.propio);
    if (!cloudCfg.ownerId && cloudCfg.workspace && cloudCfg.workspace !== 'principal') {
      cur = { owner_id: own, workspace: cloudCfg.workspace, rol: 'admin', propio: true, revision: 0, predios: 0 };
    } else if (shared.length && (!cloudCfg.ownerId || db.demo || !(db.predios || []).length)) {
      cur = shared[0];
    } else {
      cur = ownPrincipal || shared[0] || { owner_id: own, workspace: 'principal', rol: 'admin', propio: true, revision: 0, predios: 0 };
    }
  }
  applyActiveSpace(cur.owner_id, cur.workspace, cur.rol || 'admin', false);
  fillCloudForm();
  return cur;
}

function spaceLabel(s) {
  return (s.propio ? 'Propio' : 'Compartido') + ' · ' + s.workspace;
}
function cloudSpacesHTML() {
  if (!cloudSignedIn()) return '';
  if (!cloudSpaces.length) return '<p class="micro-help" style="text-align:left;margin:8px 0 0">Buscando espacios de trabajo…</p>';
  const curOwner = cloudCfg.ownerId || cloudCfg.userId;
  return '<div class="space-list">' + cloudSpaces.map((s) => {
    const active = s.workspace === (cloudCfg.workspace || 'principal') && s.owner_id === curOwner;
    return '<button type="button" class="space-item' + (active ? ' active' : '') + '" data-action="cloud-use-space" data-owner="' + esc(s.owner_id) + '" data-workspace="' + esc(s.workspace) + '" data-rol="' + esc(s.rol) + '">' +
      '<span class="space-main"><strong>' + esc(s.workspace) + '</strong><small>' + (s.propio ? 'Propio' : 'Compartido') + '</small></span>' +
      '<span class="space-meta">' + roleBadge(s.rol) + '<small>' + fmt(s.predios, 0) + ' predios · rev ' + fmt(s.revision, 0) + '</small></span>' +
      (active ? '<span class="space-check">' + ICON.check + '</span>' : '') +
      '</button>';
  }).join('') + '</div>';
}
function updateSpacesDOM() {
  const el = $('#cloud-spaces');
  if (el) el.innerHTML = cloudSpacesHTML();
}

async function refreshCloudTeam(force) {
  if (!cloudSignedIn()) return;
  const key = currentSpaceKey();
  if (!navigator.onLine) {
    if (!cloudTeam || cloudTeam.key !== key) {
      const cache = loadCloudTeamCache(key);
      if (cache) cloudTeam = cache;
    }
    return;
  }
  if (cloudTeamBusy) return;
  if (!force && cloudTeam && cloudTeam.key === key && Date.now() - cloudTeamAt < 12000) return;
  if (!cloudTeam || cloudTeam.key !== key) {
    const cache = loadCloudTeamCache(key);
    if (cache) cloudTeam = cache;
  }
  cloudTeamBusy = true;
  cloudTeamAt = Date.now();
  try {
    const res = await cloudRpc('rodal_miembros_listar', { p_workspace: cloudCfg.workspace || 'principal', p_owner: cloudCfg.ownerId || null });
    cloudTeam = { key, ownerId: res.owner_id, rol: res.rol, miembros: res.miembros || [], cached: false, at: Date.now() };
    saveCloudTeamCache(cloudTeam);
    if (res.rol && cloudCfg.role !== normalizeRole(res.rol)) { cloudCfg.role = normalizeRole(res.rol); saveCloudCfg(); }
    syncMirrorsFromTeam(cloudTeam);
  } catch (e) {
    const cache = loadCloudTeamCache(key);
    cloudTeam = cache ? Object.assign({}, cache, { error: cloudErrorText(e) }) : { key, error: cloudErrorText(e), miembros: [] };
  } finally {
    cloudTeamAt = Date.now();
    cloudTeamBusy = false;
    updateTeamDOM();
    if (route.name === 'usuarios' && !sheetOpen) { try { render(); } catch (e) {} }
  }
}
function roleCountsHTML(miembros) {
  const counts = { admin: 0, tecnico: 0, campo: 0 };
  let activos = 0;
  (miembros || []).forEach((m) => {
    counts[normalizeRole(m.rol)] += 1;
    if (m.activo) activos += 1;
  });
  const total = (miembros || []).length;
  return '<div class="role-summary">' +
    '<div class="role-stat admin"><b>' + counts.admin + '</b><span>Admin</span></div>' +
    '<div class="role-stat tecnico"><b>' + counts.tecnico + '</b><span>Resp. Técnico</span></div>' +
    '<div class="role-stat campo"><b>' + counts.campo + '</b><span>Auxiliar</span></div>' +
    '<div class="role-stat total"><b>' + activos + '/' + total + '</b><span>Activos</span></div>' +
  '</div>';
}

function prediosLabelForList(ids, todos) {
  if (todos) return 'Todos los predios';
  const list = Array.isArray(ids) ? ids : [];
  if (!list.length) return 'Sin predios asignados';
  const names = list.map((id) => {
    const p = (db.predios || []).find((x) => x.id === id);
    return p ? p.nombre : id;
  });
  if (names.length <= 2) return names.join(', ');
  return names.slice(0, 2).join(', ') + ' +' + (names.length - 2);
}
function predioChecksHTML(opts) {
  opts = opts || {};
  const selected = new Set((opts.selected || []).map(String));
  const todos = opts.todos === true;
  const list = visiblePredios();
  if (!list.length) return '<p class="micro-help" style="text-align:left;margin:0">No hay predios registrados para asignar.</p>';
  const rows = list.map((p) =>
    '<label class="predio-check"><input type="checkbox" name="' + esc(opts.name || 'predios') + '" value="' + esc(p.id) + '"' +
    ((selected.has(String(p.id)) || todos) ? ' checked' : '') + (!opts.disabled ? '' : ' disabled') + '>' +
    '<span><b>' + esc(p.nombre || p.id) + '</b><small>' + esc(p.municipio || 'Sin municipio') + ' · ' + esc(p.anualidad || '') + ' · ' + ((p.rodales || []).length) + ' rodales</small></span></label>'
  ).join('');
  const todosInput = opts.allowTodos === false ? '' :
    '<label class="predio-check predio-check-all"><input type="checkbox" name="todos" value="1"' + (todos ? ' checked' : '') + '>' +
    '<span><b>Todos los predios</b><small>Incluye los predios que se creen después</small></span></label>';
  return '<div class="predio-checks" data-predio-checks data-selected="' + esc(Array.from(selected).join(',')) + '">' + todosInput + rows + '</div>';
}
function readPredioChecks(form) {
  const todos = !!(form.querySelector('input[name="todos"]') && form.querySelector('input[name="todos"]').checked);
  const ids = $$('input[name="predios"]:checked', form).map((x) => x.value).filter(Boolean);
  return { todos, predios: todos ? [] : ids };
}
function syncPredioChecks(form, changed) {
  if (!form) return;
  const todosBox = form.querySelector('input[name="todos"]');
  const boxes = $$('input[name="predios"]', form);
  if (changed && changed.name === 'todos' && todosBox) {
    boxes.forEach((b) => { b.checked = todosBox.checked; b.disabled = todosBox.checked; });
    return;
  }
  if (changed && changed.name === 'predios' && changed.checked && todosBox) todosBox.checked = false;
}
function localUsersSorted() {
  return FOREST_USERS.list().sort((a, b) => (Number(b.rol === 'admin') - Number(a.rol === 'admin')) || String(a.usuario).localeCompare(String(b.usuario), 'es'));
}
function userSearchText(u) {
  const prediosTxt = normalizeRole(u.rol) === 'admin' || u.prediosTodos ? 'todos los predios' : prediosLabelForList(u.predios, false);
  return stripAccents([u.nombre, u.usuario, u.email, roleLabel(u.rol), prediosTxt].join(' ')).toLowerCase();
}
function userMatchesFilter(u) {
  const f = ui.userFilter || 'todos';
  if (f === 'inactivos' && u.activo) return false;
  if (['admin', 'tecnico', 'campo'].includes(f) && normalizeRole(u.rol) !== f) return false;
  const q = stripAccents(String(ui.userQuery || '')).toLowerCase().trim();
  if (q && !userSearchText(u).includes(q)) return false;
  return true;
}
function applyUserFilter() {
  const card = $('#local-users-card');
  if (!card) return;
  let visible = 0;
  $$('.user-row', card).forEach((row) => {
    const show = String(row.dataset.rol || '') === 'todos' || true;
    const f = ui.userFilter || 'todos';
    const q = stripAccents(String(ui.userQuery || '')).toLowerCase().trim();
    let ok = true;
    if (f === 'inactivos' && row.dataset.activo === 'true') ok = false;
    if (['admin', 'tecnico', 'campo'].includes(f) && row.dataset.rol !== f) ok = false;
    if (q && !String(row.dataset.search || '').includes(q)) ok = false;
    row.hidden = !ok;
    if (ok) visible++;
  });
  const empty = $('#user-filter-empty');
  if (empty) empty.hidden = visible > 0;
  const count = $('#user-filter-count');
  if (count) count.textContent = visible + ' de ' + $$('.user-row', card).length;
  $$('[data-action="user-filter"]', card).forEach((b) => {
    const on = (b.dataset.filter || 'todos') === (ui.userFilter || 'todos');
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
}
function localUserRowHTML(u, me) {
  const admin = normalizeRole(u.rol) === 'admin';
  const base = !!u.base;
  const isMe = me && me.id === u.id;
  const prediosTxt = admin || u.prediosTodos ? 'Todos los predios' : prediosLabelForList(u.predios, false);
  const last = u.ultimoAcceso ? 'Último acceso ' + fechaCorta(u.ultimoAcceso) : 'Sin acceso aún';
  const actions =
    '<div class="user-actions">' +
      '<button type="button" class="btn small" data-action="edit-local-user" data-id="' + esc(u.id) + '">' + ICON.edit + ' Editar</button>' +
      '<button type="button" class="btn small" data-action="reset-local-pass" data-id="' + esc(u.id) + '">Contraseña</button>' +
      (isMe ? '' : '<button type="button" class="btn small" data-action="toggle-local-user" data-id="' + esc(u.id) + '" data-activo="' + (u.activo ? 'false' : 'true') + '">' + (u.activo ? 'Desactivar' : 'Activar') + '</button>') +
      (isMe ? '' : '<button type="button" class="btn small danger" data-action="del-local-user" data-id="' + esc(u.id) + '" data-usuario="' + esc(u.usuario) + '">Eliminar</button>') +
    '</div>';
  return '<div class="user-row' + (u.activo ? '' : ' inactive') + (isMe ? ' me' : '') + '" data-user-id="' + esc(u.id) + '" data-rol="' + esc(normalizeRole(u.rol)) + '" data-activo="' + (u.activo ? 'true' : 'false') + '" data-search="' + esc(userSearchText(u)) + '"' + (userMatchesFilter(u) ? '' : ' hidden') + '>' +
    '<div class="user-head"><span class="user-avatar" aria-hidden="true">' + esc((u.nombre || u.usuario).slice(0, 1).toUpperCase()) + '</span>' +
      '<span class="user-main"><strong>' + esc(u.nombre || u.usuario) + (isMe ? ' · tú' : '') + '</strong>' +
        '<small>@' + esc(u.usuario) + (u.email ? ' · ' + esc(u.email) : '') + (base ? ' · Cuenta base' : '') + '</small></span>' +
      '<span class="user-side">' + roleBadge(u.rol) + '<span class="user-state-dot ' + (u.activo ? 'ok' : 'off') + '" title="' + (u.activo ? 'Activo' : 'Desactivado') + '"></span></span></div>' +
    '<div class="user-meta"><span class="tag ' + (u.activo ? 'ok' : 'bad') + '">' + (u.activo ? 'Activo' : 'Desactivado') + '</span>' +
      '<span class="user-predios"><b>Predios:</b> ' + esc(prediosTxt) + '</span>' +
      '<span class="user-last">' + esc(last) + '</span></div>' + actions + '</div>';
}
function localAuditHTML() {
  const items = FOREST_USERS.auditList().slice(0, 12);
  if (!items.length) return '';
  return '<details class="audit-details"><summary>Bitácora de actividad reciente (' + FOREST_USERS.auditList().length + ')</summary>' +
    '<ul class="audit-list">' + items.map((x) =>
      '<li><b>' + esc(x.accion) + '</b> · ' + esc(x.detalle) + '<small>' + esc((x.actor ? x.actor + ' · ' : '') + (x.ts ? new Date(x.ts).toLocaleString('es-MX') : '')) + '</small></li>'
    ).join('') + '</ul></details>';
}
function localUsersSectionHTML() {
  if (!isAdminRole()) return '';
  const users = localUsersSorted();
  const me = localCurrentUser();
  const counts = { admin: 0, tecnico: 0, campo: 0, activos: 0 };
  users.forEach((u) => { counts[normalizeRole(u.rol)]++; if (u.activo) counts.activos++; });
  const visibleCount = users.filter(userMatchesFilter).length;
  const prediosCount = visiblePredios().length;
  const filters = [
    ['todos', 'Todos', users.length],
    ['admin', 'Admin', counts.admin],
    ['tecnico', 'Técnicos', counts.tecnico],
    ['campo', 'Campo', counts.campo],
    ['inactivos', 'Inactivos', users.filter((u) => !u.activo).length]
  ];
  const rows = users.map((u) => localUserRowHTML(u, me)).join('');
  const checks = predioChecksHTML({ selected: [], todos: false, allowTodos: true });
  const formOpen = !!ui.userFormOpen;
  const formHtml = formOpen
    ? '<div class="user-form-card" id="user-form-card">' +
        '<div class="user-form-head"><div><span class="panel-kicker">Nuevo acceso</span><b>Crear usuario</b></div>' +
          '<button type="button" class="icon-btn ghost" data-action="toggle-user-form" aria-label="Cerrar formulario">' + ICON.close + '</button></div>' +
        '<form class="team-add user-add" data-form="usuario-local" autocomplete="off" novalidate>' +
          '<div class="field-row"><label class="field"><span>Usuario *</span><input name="usuario" required pattern="[A-Za-z0-9._\\-]{3,32}" autocapitalize="none" autocomplete="off" placeholder="ej. jperez"></label>' +
          '<label class="field"><span>Nombre completo</span><input name="nombre" placeholder="Juan Pérez"></label></div>' +
          '<label class="field"><span>Correo (opcional)</span><input name="email" type="email" placeholder="jperez@ejemplo.mx"></label>' +
          '<label class="field"><span>Rol y privilegios</span><select name="rol">' +
            '<option value="campo">Auxiliar de campo · marqueo, rodales, fauna, mapas y reportes</option>' +
            '<option value="tecnico">Responsable Técnico · también predios, autorizaciones y configuración</option>' +
            '<option value="admin">Administrador · control total y gestión de usuarios</option>' +
          '</select></label>' +
          '<div class="field-row"><label class="field"><span>Contraseña *</span><input name="clave" type="password" required minlength="8" autocomplete="new-password" placeholder="Mín. 8 con letras y números"></label>' +
          '<label class="field"><span>Confirmar contraseña *</span><input name="clave2" type="password" required minlength="8" autocomplete="new-password" placeholder="Repite la contraseña"></label></div>' +
          '<p class="micro-help" style="text-align:left;margin:0 0 6px">La contraseña se guarda cifrada (PBKDF2-SHA256 con sal) en este dispositivo; nunca en texto plano. El administrador siempre ve todos los predios.</p>' +
          '<details class="predio-assign" open><summary>Predios asignados</summary>' + checks + '</details>' +
          '<div class="sheet-actions user-form-actions"><button type="button" class="btn" data-action="toggle-user-form">Cancelar</button><button type="submit" class="btn primary">' + ICON.check + ' Guardar usuario</button></div>' +
        '</form>' +
      '</div>'
    : '';
  return '<div class="user-panel-head"><div class="section-head" style="margin:0"><h2>Usuarios registrados</h2><span class="hint">' + users.length + ' cuentas locales · acceso a la app</span></div>' +
      '<button type="button" class="btn primary user-new-btn" data-action="toggle-user-form" aria-expanded="' + (formOpen ? 'true' : 'false') + '" aria-controls="user-form-card">' + ICON.plus + (formOpen ? ' Cerrar formulario' : ' Crear nuevo usuario') + '</button></div>' +
    '<div class="card user-panel" id="local-users-card">' +
      '<div class="user-summary user-stat-grid">' +
        '<div class="user-stat total"><span class="user-stat-ico">' + ICON.users + '</span><b>' + users.length + '</b><span>Usuarios</span></div>' +
        '<div class="user-stat activos"><span class="user-stat-ico">' + ICON.check + '</span><b>' + counts.activos + '</b><span>Activos</span></div>' +
        '<div class="user-stat admin"><span class="user-stat-ico">' + ICON.health + '</span><b>' + counts.admin + '</b><span>Administradores</span></div>' +
        '<div class="user-stat predios"><span class="user-stat-ico">' + ICON.tree + '</span><b>' + prediosCount + '</b><span>Predios</span></div>' +
      '</div>' +
      formHtml +
      '<div class="user-toolbar">' +
        '<label class="search-field user-search"><span aria-hidden="true">' + ICON.search + '</span>' +
          '<input id="user-search" type="search" inputmode="search" placeholder="Buscar usuario, nombre o predio…" value="' + esc(ui.userQuery || '') + '" aria-label="Buscar usuarios"></label>' +
        '<div class="user-filter-bar">' +
          '<div class="user-filter-chips" role="group" aria-label="Filtrar usuarios por rol o estado">' + filters.map((f) =>
            '<button type="button" class="filter-chip' + ((ui.userFilter || 'todos') === f[0] ? ' on' : '') + '" data-action="user-filter" data-filter="' + f[0] + '" aria-pressed="' + ((ui.userFilter || 'todos') === f[0] ? 'true' : 'false') + '">' + esc(f[1]) + ' <b>' + f[2] + '</b></button>'
          ).join('') + '</div>' +
          '<span class="user-filter-count" id="user-filter-count">' + visibleCount + ' de ' + users.length + '</span>' +
        '</div>' +
      '</div>' +
      '<div class="user-list">' + rows + '</div>' +
      '<p class="empty-inline" id="user-filter-empty"' + (visibleCount ? ' hidden' : '') + '>No hay usuarios que coincidan con el filtro o la búsqueda.</p>' +
      (users.some((u) => u.claveInicial) ? '<p class="micro-help" style="text-align:left;margin:8px 0 0"><b>Seguridad:</b> la cuenta base aún usa la contraseña inicial. Cámbiala desde Mi cuenta o con el botón Contraseña.</p>' : '') +
      localAuditHTML() +
    '</div>';
}
function openEditLocalUserSheet(id) {
  if (!isAdminRole()) { toast('Solo un administrador puede editar usuarios'); return; }
  const u = FOREST_USERS.find(id);
  if (!u) { toast('Usuario no encontrado'); return; }
  const me = localCurrentUser();
  const isMe = me && me.id === u.id;
  const checks = predioChecksHTML({ selected: u.predios, todos: u.prediosTodos, allowTodos: true });
  openSheet(
    sheetHead('Editar usuario', '@' + u.usuario + ' · ' + roleLabel(u.rol)) +
    '<form data-form="usuario-editar" data-id="' + esc(u.id) + '" autocomplete="off" novalidate>' +
      '<label class="field"><span>Usuario</span><input name="usuario" value="' + esc(u.usuario) + '"' + ((u.base || isMe) ? ' disabled' : '') + ' required pattern="[A-Za-z0-9._\\-]{3,32}" autocapitalize="none"></label>' +
      '<label class="field"><span>Nombre completo</span><input name="nombre" value="' + esc(u.nombre) + '"></label>' +
      '<label class="field"><span>Correo (opcional)</span><input name="email" type="email" value="' + esc(u.email) + '"></label>' +
      '<label class="field"><span>Rol y privilegios</span><select name="rol"' + (isMe ? ' disabled' : '') + '>' +
        '<option value="campo"' + (u.rol === 'campo' ? ' selected' : '') + '>Auxiliar de campo</option>' +
        '<option value="tecnico"' + (u.rol === 'tecnico' ? ' selected' : '') + '>Responsable Técnico</option>' +
        '<option value="admin"' + (u.rol === 'admin' ? ' selected' : '') + '>Administrador</option>' +
      '</select></label>' +
      '<label class="check-row"><input type="checkbox" name="activo"' + (u.activo ? ' checked' : '') + (isMe ? ' disabled' : '') + '> Cuenta activa (puede iniciar sesión)</label>' +
      '<div class="form-sub">Predios asignados</div>' + checks +
      '<div class="sheet-actions"><button type="button" class="btn" data-action="close-sheet">Cancelar</button>' +
      '<button type="submit" class="btn primary">Guardar cambios</button></div>' +
    '</form>'
  );
}
function openResetLocalPassSheet(id) {
  if (!isAdminRole()) { toast('Solo un administrador puede restablecer contraseñas'); return; }
  const u = FOREST_USERS.find(id);
  if (!u) return;
  openSheet(
    sheetHead('Restablecer contraseña', '@' + u.usuario + ' · ' + (u.nombre || roleLabel(u.rol))) +
    '<form data-form="reset-user-pass" data-id="' + esc(u.id) + '" autocomplete="off" novalidate>' +
      '<label class="field"><span>Nueva contraseña</span><input name="clave" type="password" required minlength="8" autocomplete="new-password" placeholder="Mín. 8 con letras y números"></label>' +
      '<label class="field"><span>Confirmar contraseña</span><input name="clave2" type="password" required minlength="8" autocomplete="new-password" placeholder="Repite la contraseña"></label>' +
      '<p class="micro-help" style="text-align:left">' + (cloudSignedIn() ? 'La contraseña anterior deja de funcionar de inmediato en todos los equipos. Se guarda en Supabase Auth.' : 'La contraseña anterior deja de funcionar de inmediato. Se guarda cifrada en este dispositivo.') + '</p>' +
      '<div class="sheet-actions"><button type="button" class="btn" data-action="close-sheet">Cancelar</button>' +
      '<button type="submit" class="btn primary">Guardar contraseña</button></div>' +
    '</form>'
  );
}
function openMyPasswordSheet() {
  const u = localCurrentUser();
  if (!u) { toast('Inicia sesión para cambiar tu contraseña'); return; }
  const cloud = cloudSignedIn() && (!!u.cloudUserId || !!cloudCfg.email);
  openSheet(
    sheetHead('Mi cuenta', '@' + u.usuario + ' · ' + roleLabel(u.rol)) +
    '<form data-form="mi-password" autocomplete="off" novalidate>' +
      '<p class="micro-help" style="text-align:left;margin:0 0 8px">' + (cloud ? 'Tu contraseña se guarda en <strong>Supabase Auth</strong> y aplica en todos los equipos.' : 'Tu contraseña se guarda cifrada en este dispositivo.') + '</p>' +
      '<label class="field"><span>Contraseña actual</span><input name="actual" type="password" required autocomplete="current-password"></label>' +
      '<label class="field"><span>Nueva contraseña</span><input name="clave" type="password" required minlength="8" autocomplete="new-password" placeholder="Mín. 8 con letras y números"></label>' +
      '<label class="field"><span>Confirmar contraseña nueva</span><input name="clave2" type="password" required minlength="8" autocomplete="new-password"></label>' +
      '<div class="sheet-actions"><button type="button" class="btn" data-action="close-sheet">Cancelar</button>' +
      '<button type="submit" class="btn primary">Cambiar contraseña</button></div>' +
    '</form>'
  );
}
function openCloudMemberPrediosSheet(userId, email) {
  if (!isAdminRole()) { toast('Solo un administrador puede asignar predios'); return; }
  const member = ((cloudTeam && cloudTeam.miembros) || []).find((m) => m.user_id === userId);
  if (!member) { toast('Miembro no encontrado'); return; }
  const checks = predioChecksHTML({ selected: member.predios || [], todos: member.prediosTodos === true || member.rol === 'admin', allowTodos: true });
  openSheet(
    sheetHead('Predios del miembro', (email || member.email || '') + ' · ' + roleLabel(member.rol)) +
    '<form data-form="miembro-predios" data-id="' + esc(userId) + '">' +
      '<p class="micro-help" style="text-align:left;margin:0 0 8px">El miembro solo verá y sincronizará los predios seleccionados. El propietario y los administradores del espacio siempre ven todos.</p>' +
      checks +
      '<div class="sheet-actions"><button type="button" class="btn" data-action="close-sheet">Cancelar</button>' +
      '<button type="submit" class="btn primary">Guardar predios</button></div>' +
    '</form>'
  );
}
function teamCardBody() {
  if (!cloudSignedIn()) return '<p class="hint-text" style="margin:0">Inicia sesión con tu cuenta de Supabase para ver y administrar el equipo. Las cuentas de acceso a la app se gestionan en el Panel de control de usuarios.</p>';
  const key = currentSpaceKey();
  if (!cloudTeam || cloudTeam.key !== key) return '<p class="hint-text" style="margin:0">Cargando equipo…</p>';
  if (cloudTeam.error) return '<p class="conflict-note">' + esc(cloudTeam.error) + '</p>';
  const admin = isAdminRole();
  const miembros = cloudTeam.miembros || [];
  const rows = miembros.map((m) => {
    const isOwner = !!m.propietario;
    const isMe = m.user_id === cloudCfg.userId;
    let actions = '';
    if (admin && !isOwner) {
      actions = '<span class="member-actions">' +
        '<select data-member-role="' + esc(m.user_id) + '" aria-label="Rol de ' + esc(m.email) + '">' +
          '<option value="admin"' + (normalizeRole(m.rol) === 'admin' ? ' selected' : '') + '>Admin</option>' +
          '<option value="tecnico"' + (normalizeRole(m.rol) === 'tecnico' ? ' selected' : '') + '>Responsable Técnico</option>' +
          '<option value="campo"' + (normalizeRole(m.rol) === 'campo' ? ' selected' : '') + '>Auxiliar de campo</option>' +
        '</select>' +
        '<button type="button" class="btn small" data-action="edit-cloud-predios" data-user="' + esc(m.user_id) + '" data-email="' + esc(m.email) + '">Predios</button>' +
        '<button type="button" class="btn small" data-action="member-toggle" data-user="' + esc(m.user_id) + '" data-activo="' + (m.activo ? 'false' : 'true') + '">' + (m.activo ? 'Desactivar' : 'Activar') + '</button>' +
        '<button type="button" class="btn small danger" data-action="member-remove" data-user="' + esc(m.user_id) + '" data-email="' + esc(m.email) + '">Quitar</button>' +
      '</span>';
    }
    const prediosTxt = m.propietario || normalizeRole(m.rol) === 'admin' ? 'Todos los predios' : prediosLabelForList(m.predios, m.prediosTodos === true);
    return '<div class="member-row' + (m.activo ? '' : ' inactive') + '">' +
      '<span class="member-main"><strong>' + esc(m.email || m.user_id) + (isMe ? ' · tú' : '') + '</strong>' +
        '<small>' + (isOwner ? 'Propietario · ' : '') + (m.activo ? 'Activo' : 'Desactivado') + ' · Predios: ' + esc(prediosTxt) + '</small></span>' +
      roleBadge(m.rol) + actions + '</div>';
  }).join('');
  const checksAdd = predioChecksHTML({ selected: [], todos: true, allowTodos: true });
  const checksNew = predioChecksHTML({ selected: [], todos: false, allowTodos: true });
  const addForm = admin
    ? '<form class="team-add" data-form="miembro">' +
        '<label class="field"><span>Agregar por correo (ya existe en Supabase Auth)</span><input name="email" type="email" placeholder="usuario@ejemplo.mx" required></label>' +
        '<label class="field"><span>Rol</span><select name="rol">' +
          '<option value="campo">Auxiliar de campo</option>' +
          '<option value="tecnico">Responsable Técnico</option>' +
          '<option value="admin">Administrador</option>' +
        '</select></label>' +
        '<p class="micro-help" style="text-align:left;margin:0 0 6px">Campo: marqueo, rodales existentes, fauna, mapas y reportes. Técnico: también predios, autorizaciones y configuración. Admin: además usuarios y equipo.</p>' +
        '<div class="form-sub">Predios permitidos</div>' + checksAdd +
        '<button type="submit" class="btn primary block" style="margin-top:8px">Agregar al equipo</button>' +
      '</form>' +
      '<details class="user-add-wrap" style="margin-top:12px"><summary>Registrar usuario nuevo en Supabase</summary>' +
        '<form class="team-add" data-form="miembro-crear" autocomplete="off" novalidate>' +
          '<label class="field"><span>Correo del nuevo usuario</span><input name="email" type="email" required placeholder="nuevo@ejemplo.mx"></label>' +
          '<div class="field-row"><label class="field"><span>Contraseña inicial</span><input name="clave" type="password" required minlength="8" autocomplete="new-password" placeholder="Mín. 8 con letras y números"></label>' +
          '<label class="field"><span>Rol</span><select name="rol"><option value="campo">Auxiliar de campo</option><option value="tecnico">Responsable Técnico</option><option value="admin">Administrador</option></select></label></div>' +
          '<div class="form-sub">Predios permitidos</div>' + checksNew +
          '<p class="micro-help" style="text-align:left;margin:6px 0">Crea la cuenta en Supabase Auth y la agrega al espacio mediante la función `admin-usuario` (requiere desplegarla una vez; ver DESPLIEGUE-GITHUB-SUPABASE.md).</p>' +
          '<button type="submit" class="btn primary block">Registrar en Supabase</button>' +
        '</form>' +
      '</details>'
    : '<p class="micro-help" style="text-align:left;margin:10px 0 0">Solo un administrador puede agregar, cambiar o quitar miembros.</p>';
  return roleCountsHTML(miembros) +
    (rows ? '<div class="member-list">' + rows + '</div>' : '<p class="hint-text" style="margin:0 0 10px">Aún no hay otros miembros en este espacio.</p>') +
    (admin ? addForm : '') +
    '<p class="micro-help" style="text-align:left;margin:8px 0 0">El miembro debe existir primero en Supabase → Authentication → Users o registrarse aquí con la función admin-usuario. El propietario del espacio siempre es administrador.</p>';
}
function updateTeamDOM() {
  const el = $('#team-body');
  if (el) el.innerHTML = teamCardBody();
  const st = $('#team-status');
  if (st) st.textContent = cloudSignedIn() ? roleLabel(cloudCfg.role) : 'sin sesión';
}

function maybeRefreshCloudData() {
  if (!cloudSignedIn() || !navigator.onLine || !isAdminRole() || route.name !== 'ajustes') return;
  const now = Date.now();
  if (!cloudSpacesBusy && now - cloudSpacesAt > 12000) {
    cloudSpacesBusy = true;
    cloudSpacesAt = now;
    cloudFetchSpaces()
      .then(() => { updateSpacesDOM(); })
      .catch(() => {})
      .then(() => { cloudSpacesBusy = false; });
  }
  if (!cloudTeamBusy && (!cloudTeam || cloudTeam.key !== currentSpaceKey() || now - cloudTeamAt > 12000)) {
    refreshCloudTeam(false);
  }
}

/* ---------------- jalar / empujar / sincronizar ---------------- */
async function cloudPull() {
  if (!cloudSignedIn()) throw new Error('Inicia sesión con tu usuario de Supabase');
  if (!navigator.onLine) throw new Error('Sin conexión: no se puede consultar la nube');
  const ws = cloudCfg.workspace || 'principal';
  const args = { p_workspace: ws };
  if (cloudCfg.ownerId) args.p_owner = cloudCfg.ownerId;
  const res = await cloudRpc('rodal_estado', args, { timeoutMs: 60000 });
  return res && res.data ? res : null;
}

/* Consulta ligera de revisión y rol. Si el SQL aún no tiene la función,
   devuelve { supported:false } y la app usa el flujo completo anterior. */
async function cloudEstadoMeta() {
  if (!cloudSignedIn()) throw new Error('Inicia sesión con tu usuario de Supabase');
  if (!navigator.onLine) throw new Error('Sin conexión: no se puede consultar la nube');
  const args = { p_workspace: cloudCfg.workspace || 'principal' };
  if (cloudCfg.ownerId) args.p_owner = cloudCfg.ownerId;
  let res;
  try {
    res = await cloudRpc('rodal_estado_meta', args, { timeoutMs: 20000 });
  } catch (e) {
    const msg = String(e && e.message ? e.message : e || '');
    if (/could not find the function|PGRST202|schema cache|rodal_estado_meta/i.test(msg)) return { supported: false };
    throw e;
  }
  if (!res || typeof res !== 'object' || (typeof res.exists !== 'boolean' && res.revision == null)) return { supported: false };
  return { supported: true, meta: res };
}

async function cloudPushRaw(stateDb, baseRev) {
  if (!cloudSignedIn()) throw new Error('Inicia sesión con tu usuario de Supabase');
  if (!navigator.onLine) throw new Error('Sin conexión: no se puede subir');
  const ws = cloudCfg.workspace || 'principal';
  const payload = {
    version: stateDb.version || 5,
    config: stateDb.config,
    predios: stateDb.predios,
    autorizaciones: stateDb.autorizaciones || [],
    workspace: ws
  };
  const args = { payload: payload, p_workspace: ws, p_device: getDeviceId(), p_base_revision: num(baseRev) };
  if (cloudCfg.ownerId) args.p_owner = cloudCfg.ownerId;
  return cloudRequest('/rest/v1/rpc/rodal_sync', { method: 'POST', body: JSON.stringify(args), timeoutMs: 120000 });
}

function isRevisionConflict(e) {
  return /CONFLICTO_REVISION/i.test(String(e && e.message ? e.message : e));
}

function isLocalDemoOrEmpty(d) {
  return !!d && (d.demo === true || !Array.isArray(d.predios) || d.predios.length === 0);
}

function afterPush(res, stateDb, key, manifest) {
  const rev = num(res && res.revision);
  if (res && res.rol) cloudCfg.role = normalizeRole(res.rol);
  cloudCfg.rev = rev;
  cloudCfg.lastSync = (res && res.updated_at) || nowISO();
  cloudCfg.lastSyncBy = (res && res.updated_by_email) || cloudCfg.email || '';
  saveCloudCfg();
  saveCloudBase({ key: key, rev: rev, manifest: manifest || buildManifest(stateDb) });
  cloudTeamAt = 0;
}

function adoptRemoteData(remote, remoteData, remoteM, key) {
  db = normalize(cloneData(remoteData));
  save({ skipCloud: true });
  const rev = num(remote.revision);
  if (remote.rol) cloudCfg.role = normalizeRole(remote.rol);
  cloudCfg.rev = rev;
  cloudCfg.lastSync = remote.updated_at || nowISO();
  cloudCfg.lastSyncBy = remote.updated_by_email || '';
  saveCloudCfg();
  saveCloudBase({ key: key, rev: rev, manifest: remoteM });
}

async function cloudSync(opts) {
  opts = opts || {};
  if (!cloudSignedIn()) throw new Error('Inicia sesión con tu usuario de Supabase');
  if (!navigator.onLine) throw new Error('Sin conexión a internet');
  let firstChoice = opts._firstChoice || null;
  let choices = opts._choices || null;

  for (let attempt = 0; attempt < 6; attempt++) {
    const key = currentSpaceKey();
    const base0 = loadCloudBase();
    const baseKnown = !!(base0 && base0.key === key && base0.manifest &&
      num(base0.rev) === num(cloudCfg.rev));

    /* Camino rápido: si la revisión de la nube no cambió, no hace falta
       descargar todo el estado (puede pesar varios MB con geometrías). */
    if (baseKnown && !opts._forcePull) {
      const metaRes = await cloudEstadoMeta();
      if (metaRes.supported) {
        const meta = metaRes.meta || {};
        if (meta.rol) {
          const rr = normalizeRole(meta.rol);
          if (cloudCfg.role !== rr) { cloudCfg.role = rr; saveCloudCfg(); }
        }
        if (meta.exists === false) {
          if (num(cloudCfg.rev) > 0) { cloudCfg.rev = 0; clearCloudBase(); saveCloudCfg(); }
          try {
            const res = await cloudPushRaw(db, 0);
            afterPush(res, db, key, buildManifest(db));
            return { status: 'pushed', revision: num(res.revision), initial: true };
          } catch (e) {
            if (isRevisionConflict(e)) continue;
            throw e;
          }
        }
        const metaRev = num(meta.revision);
        if (metaRev === num(cloudCfg.rev)) {
          const localM = buildManifest(db);
          if (manifestsEqual(base0.manifest, localM)) {
            cloudCfg.lastSync = meta.updated_at || cloudCfg.lastSync || nowISO();
            cloudCfg.lastSyncBy = meta.updated_by_email || cloudCfg.lastSyncBy || '';
            saveCloudCfg();
            return { status: 'synced', unchanged: true };
          }
          try {
            const push = await cloudPushRaw(db, metaRev);
            afterPush(push, db, key, localM);
            return { status: 'pushed', revision: num(push.revision) };
          } catch (e) {
            if (isRevisionConflict(e)) continue;
            throw e;
          }
        }
        /* La nube avanzó: se baja el estado completo para mezclar abajo. */
      }
    }

    const remote = await cloudPull();
    const remoteRev = remote ? num(remote.revision) : 0;
    if (remote && remote.rol) {
      const rr = normalizeRole(remote.rol);
      if (cloudCfg.role !== rr) { cloudCfg.role = rr; saveCloudCfg(); }
    }
    /* Sin fila remota: primera publicación de este espacio. */
    if (!remote) {
      if (num(cloudCfg.rev) > 0) { cloudCfg.rev = 0; clearCloudBase(); saveCloudCfg(); }
      try {
        const res = await cloudPushRaw(db, 0);
        afterPush(res, db, key, buildManifest(db));
        return { status: 'pushed', revision: num(res.revision), initial: true };
      } catch (e) {
        if (isRevisionConflict(e)) continue;
        throw e;
      }
    }

    const remoteData = normalize(cloneData(remote.data));
    const remoteM = buildManifest(remoteData);
    const base = loadCloudBase();
    const baseOk = !!(base && base.key === key && base.manifest &&
      num(base.rev) === num(cloudCfg.rev) && num(base.rev) <= remoteRev);

    if (!baseOk) {
      /* Primera vez en este espacio/dispositivo. */
      if (isLocalDemoOrEmpty(db)) {
        adoptRemoteData(remote, remoteData, remoteM, key);
        return { status: 'adopted' };
      }
      if (!firstChoice) {
        if (!opts.manual && cloudFirstDismissed === key) return { status: 'paused' };
        return { status: 'first', remote: remote, remoteData: remoteData, remoteM: remoteM, key: key };
      }
      if (firstChoice === 'adopt') {
        adoptRemoteData(remote, remoteData, remoteM, key);
        return { status: 'adopted' };
      }
      if (firstChoice === 'upload') {
        if (!isAdminRole()) throw new Error('SIN_PERMISO|Solo un administrador puede reemplazar la nube');
        /* La base pasa a ser la nube actual y en la siguiente vuelta se sube lo local. */
        saveCloudBase({ key: key, rev: remoteRev, manifest: remoteM });
        cloudCfg.rev = remoteRev;
        saveCloudCfg();
        firstChoice = null;
        continue;
      }
      if (firstChoice === 'combine') {
        firstChoice = null;
        const res = mergeStates(emptyManifest(), db, remoteData, { role: cloudCfg.role, choices: choices });
        if (res.conflicts.length && !choices) {
          return { status: 'conflicts', conflicts: res.conflicts, remote: remote, remoteData: remoteData, remoteM: remoteM, key: key, baseManifest: emptyManifest(), baseRev: remoteRev };
        }
        db = normalize(res.data);
        save({ skipCloud: true });
        saveCloudBase({ key: key, rev: remoteRev, manifest: remoteM });
        cloudCfg.rev = remoteRev;
        saveCloudCfg();
        const lm = buildManifest(db);
        if (manifestsEqual(remoteM, lm)) {
          cloudCfg.lastSync = nowISO(); saveCloudCfg();
          return { status: 'synced', merged: true };
        }
        try {
          const push = await cloudPushRaw(db, remoteRev);
          afterPush(push, db, key, lm);
          return { status: 'pushed', revision: num(push.revision), merged: true };
        } catch (e) {
          if (isRevisionConflict(e)) continue;
          throw e;
        }
      }
    }

    /* Base válida: si la nube no cambió, solo hay que subir lo local. */
    if (remoteRev === num(cloudCfg.rev)) {
      const localM = buildManifest(db);
      if (manifestsEqual(base.manifest, localM)) {
        cloudCfg.lastSync = remote.updated_at || cloudCfg.lastSync || nowISO();
        cloudCfg.lastSyncBy = remote.updated_by_email || cloudCfg.lastSyncBy || '';
        saveCloudCfg();
        return { status: 'synced', unchanged: true };
      }
      try {
        const push = await cloudPushRaw(db, remoteRev);
        afterPush(push, db, key, localM);
        return { status: 'pushed', revision: num(push.revision) };
      } catch (e) {
        if (isRevisionConflict(e)) continue;
        throw e;
      }
    }

    /* La nube avanzó: mezcla de tres vías contra la base conocida. */
    const merged = mergeStates(base.manifest, db, remoteData, { role: cloudCfg.role, choices: choices });
    if (merged.conflicts.length) {
      return { status: 'conflicts', conflicts: merged.conflicts, remote: remote, remoteData: remoteData, remoteM: remoteM, key: key, baseManifest: base.manifest, baseRev: remoteRev };
    }
    db = normalize(merged.data);
    save({ skipCloud: true });
    cloudCfg.rev = remoteRev;
    saveCloudCfg();
    saveCloudBase({ key: key, rev: remoteRev, manifest: remoteM });
    const lm = buildManifest(db);
    if (manifestsEqual(remoteM, lm)) {
      cloudCfg.lastSync = remote.updated_at || nowISO();
      cloudCfg.lastSyncBy = remote.updated_by_email || '';
      saveCloudCfg();
      return { status: 'synced', merged: true };
    }
    try {
      const push = await cloudPushRaw(db, remoteRev);
      afterPush(push, db, key, lm);
      return { status: 'pushed', revision: num(push.revision), merged: true };
    } catch (e) {
      if (isRevisionConflict(e)) continue;
      throw e;
    }
  }
  throw new Error('CONFLICTO_REVISION|La sincronización sigue en conflicto después de varios intentos');
}

/* Compatibilidad con llamadas anteriores. */
async function cloudPush() {
  const res = await cloudSync({});
  if (res && res.status === 'first') { pendingFirst = res; openFirstSyncSheet(res); }
  else if (res && res.status === 'conflicts') { pendingConflict = res; openConflictSheet(res); }
  return res;
}

/* ---------------- hojas de primera sincronización y conflictos ---------------- */
let pendingFirst = null;
let pendingConflict = null;
let cloudFirstDismissed = '';

function openFirstSyncSheet(state) {
  const r = state.remote || {};
  const rd = state.remoteData || {};
  const nCloud = (rd.predios || []).length;
  const nLocal = (db.predios || []).length;
  const when = r.updated_at ? new Date(r.updated_at).toLocaleString('es-MX') : '—';
  const admin = roleCanEdit(cloudCfg.role);
  openSheet(
    sheetHead('Primera sincronización', 'Este dispositivo y la nube tienen datos distintos. Elige cómo unirlos; nada se sobrescribe sin tu decisión.') +
    '<div class="card" style="margin:0 0 14px;box-shadow:none">' +
      '<div class="kv"><span>Predios en la nube</span><strong>' + nCloud + '</strong></div>' +
      '<div class="kv"><span>Predios en este dispositivo</span><strong>' + nLocal + '</strong></div>' +
      '<div class="kv"><span>Última actualización de la nube</span><strong>' + esc(when) + '</strong></div>' +
      '<div class="kv"><span>Publicó</span><strong>' + esc(r.updated_by_email || '—') + '</strong></div>' +
      '<div class="kv"><span>Revisión</span><strong>' + fmt(r.revision, 0) + '</strong></div>' +
      '<div class="kv"><span>Tu rol en este espacio</span><strong>' + roleBadge(cloudCfg.role) + '</strong></div>' +
    '</div>' +
    '<p class="micro-help" style="text-align:left;margin:0 0 12px">“Combinar” es lo recomendado: une lo que solo existe en un lado y pregunta si ambos cambiaron el mismo dato. “Usar la nube” reemplaza este dispositivo por la copia de Supabase.</p>' +
    '<div class="sheet-actions">' +
      '<button class="btn" data-action="close-sheet">Cancelar</button>' +
      '<button class="btn" data-action="first-adopt">Usar la nube</button>' +
      '<button class="btn primary" data-action="first-combine">Combinar ambos</button>' +
    '</div>' +
    (admin ? '<div class="row-actions" style="margin-top:8px"><button class="btn danger block" data-action="first-upload">' + ICON.up + ' Subir mis datos y reemplazar la nube</button></div>' : '')
  );
}

function conflictSideLabel(c, side) {
  const present = side === 'local' ? c.localPresent : c.remotePresent;
  const name = side === 'local' ? 'Mío' : 'Nube';
  return name + (present ? '' : ' (eliminado)');
}

function openConflictSheet(state) {
  pendingConflict = state;
  const rows = (state.conflicts || []).map((c) => {
    const def = c.fallback || (c.localPresent ? 'local' : 'remote');
    return '<label class="conflict-row">' +
      '<span class="conflict-label">' + esc(c.label) + '</span>' +
      '<select data-conflict-key="' + esc(c.key) + '">' +
        '<option value="local"' + (def === 'local' ? ' selected' : '') + '>' + esc(conflictSideLabel(c, 'local')) + '</option>' +
        '<option value="remote"' + (def === 'remote' ? ' selected' : '') + '>' + esc(conflictSideLabel(c, 'remote')) + '</option>' +
      '</select>' +
    '</label>';
  }).join('');
  openSheet(
    sheetHead('Cambios en conflicto', 'Tú y otro usuario cambiaron el mismo dato de forma distinta. Elige qué versión conservar para cada caso; el resto ya se combinó automáticamente.') +
    '<div class="conflict-list">' + rows + '</div>' +
    '<p class="micro-help" style="text-align:left;margin:0 0 12px">Los cambios en rodales distintos no aparecen aquí: se combinan sin preguntar. Si cancelas, tus datos locales no se modifican.</p>' +
    '<div class="sheet-actions">' +
      '<button class="btn" data-action="close-sheet">Cancelar</button>' +
      '<button class="btn primary" data-action="conflict-apply">Aplicar y sincronizar</button>' +
    '</div>'
  );
}

function resolveConflictsAndSync() {
  if (!pendingConflict) { toast('No hay conflictos pendientes'); return; }
  const st = pendingConflict;
  const choices = {};
  for (const sel of $$('[data-conflict-key]')) {
    choices[sel.dataset.conflictKey] = sel.value === 'remote' ? 'remote' : 'local';
  }
  const res = mergeStates(st.baseManifest || emptyManifest(), db, st.remoteData, { role: cloudCfg.role, choices: choices });
  if (res.conflicts.length) {
    openConflictSheet(Object.assign({}, st, { conflicts: res.conflicts, baseManifest: st.baseManifest || emptyManifest() }));
    return;
  }
  db = normalize(res.data);
  save({ skipCloud: true });
  cloudCfg.rev = num(st.remote.revision);
  saveCloudCfg();
  saveCloudBase({ key: currentSpaceKey(), rev: num(st.remote.revision), manifest: st.remoteM });
  pendingConflict = null;
  closeSheet();
  render();
  toast('Cambios combinados · sincronizando…');
  runCloudSync({ manual: true, toastErrors: true });
}

/* ---------------- ejecución y estado de la sincronización ---------------- */
async function runCloudSync(opts) {
  opts = opts || {};
  if (!cloudSignedIn()) { if (opts.manual) toast('Inicia sesión en Supabase primero'); return null; }
  if (!navigator.onLine) { if (opts.manual) toast('Sin conexión: los cambios quedan guardados en este dispositivo'); return null; }
  if (!opts.manual && (pendingFirst || pendingConflict)) return null;
  if (opts.manual) cloudFirstDismissed = '';
  if (cloudBusy) { cloudPending = true; kickCloudPending(800); return null; }
  cloudBusy = true;
  cloudPending = false;
  cloudRetrying = false;
  cloudRetryAttempt = 0;
  cloudLastError = '';
  refreshCloudStatus();
  let res = null;
  let lastErr = null;
  const attempts = opts.manual ? 3 : 2;
  try {
    for (let i = 0; i < attempts; i++) {
      try {
        res = await cloudSync(opts);
        lastErr = null;
        break;
      } catch (e) {
        lastErr = e;
        if (!isTransientCloudError(e) || i === attempts - 1 || !navigator.onLine) break;
        cloudRetrying = true;
        cloudRetryAttempt = i + 1;
        refreshCloudStatus();
        await cloudDelay(opts._retryDelay != null ? opts._retryDelay : [1500, 4000, 9000][i]);
        if (!navigator.onLine) break;
      }
    }
    if (lastErr) throw lastErr;
    if (res && res.status === 'first') {
      pendingFirst = res;
      openFirstSyncSheet(res);
    } else if (res && res.status === 'conflicts') {
      pendingConflict = res;
      openConflictSheet(res);
    } else if (res && res.status === 'adopted') {
      if (opts.manual) toast('Datos descargados de la nube');
    } else if (res && res.status === 'pushed') {
      if (opts.manual) toast(res.merged ? 'Cambios combinados y sincronizados · rev ' + fmt(res.revision, 0) : 'Datos sincronizados · rev ' + fmt(res.revision, 0));
    } else if (res && res.status === 'synced') {
      if (opts.manual) toast(res.merged ? 'Cambios de la nube integrados' : 'Todo al día con la nube');
    }
    if (route.name === 'ajustes') {
      updateSpacesDOM();
      updateTeamDOM();
      refreshCloudStatus();
    }
  } catch (e) {
    cloudLastError = cloudErrorText(e);
    console.warn('Sincronización falló', e);
    if (opts.manual || opts.toastErrors) toast('Error de sincronización: ' + cloudLastError);
  } finally {
    cloudBusy = false;
    cloudRetrying = false;
    cloudRetryAttempt = 0;
    refreshCloudStatus();
    if (cloudPending) {
      /* Llegaron cambios mientras se sincronizaba: se deja la bandera y se
         vuelve a empujar en cuanto el proceso actual libere cloudBusy. */
      kickCloudPending(500);
    }
  }
  return res;
}

function refreshCloudStatus() {
  const el = $('#cloud-status');
  if (el) {
    let txt = 'opcional';
    if (cloudSignedIn()) {
      txt = roleLabel(cloudCfg.role).toLowerCase() + ' · ' + (cloudCfg.workspace || 'principal');
      if (cloudBusy) txt += cloudRetrying ? ' · reintentando (' + cloudRetryAttempt + ')' : ' · sincronizando…';
      else if (cloudPending) txt += ' · cambios pendientes';
      else if (cloudLastError) txt += ' · error de sincronización';
    } else if (cloudReady()) txt = 'configurada';
    el.textContent = txt;
    el.style.color = cloudLastError ? 'var(--danger)' : cloudSignedIn() ? 'var(--accent)' : '';
  }
  const last = $('#cloud-last');
  if (last) {
    if (cloudLastError) {
      last.textContent = 'Último error: ' + cloudLastError + ' · los cambios siguen guardados en este dispositivo.';
    } else if (cloudCfg.lastSync) {
      const t = new Date(cloudCfg.lastSync).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
      last.textContent = 'Última sincronización: ' + fechaCorta(cloudCfg.lastSync) + ' ' + t +
        (cloudCfg.rev ? ' · rev ' + fmt(cloudCfg.rev, 0) : '') +
        (cloudCfg.lastSyncBy ? ' · ' + cloudCfg.lastSyncBy : '');
    } else {
      last.textContent = 'Aún no se ha sincronizado este dispositivo con el espacio.';
    }
  }
  const badge = $('#cloud-role-badge');
  if (badge) badge.innerHTML = cloudSignedIn() ? roleBadge(cloudCfg.role) : '';
}

function readCloudForm() {
  const prevWs = cloudCfg.workspace;
  for (const el of $$('[data-cloud]')) {
    const k = el.dataset.cloud;
    if (k === 'auto') cloudCfg.auto = !!el.checked;
    else cloudCfg[k] = String(el.value || '').trim();
  }
  cloudCfg.url = normalizeCloudUrl(cloudCfg.url);
  if (!cloudCfg.workspace) cloudCfg.workspace = 'principal';
  if (cloudCfg.workspace !== prevWs) {
    /* Cambió el nombre del espacio a mano: vuelve a ser espacio propio nuevo. */
    cloudCfg.ownerId = '';
    cloudCfg.role = 'admin';
    cloudCfg.rev = 0;
    clearCloudBase();
    cloudTeam = null;
    cloudTeamAt = 0;
    cloudFirstDismissed = '';
    if (cloudSignedIn()) cloudCfg.ownerId = cloudCfg.userId;
  }
  saveCloudCfg();
}

/* Refleja la configuración guardada en el formulario si ya está abierto. */
function fillCloudForm() {
  for (const el of $$('[data-cloud]')) {
    const k = el.dataset.cloud;
    if (k === 'auto') el.checked = !!cloudCfg.auto;
    else if (k !== 'key' || !el.value) el.value = cloudCfg[k] || '';
  }
}

function cloudDelay(ms) {
  return new Promise((resolve) => setTimeout(resolve, Math.max(0, num(ms))));
}
function isTransientCloudError(e) {
  const msg = String(e && e.message ? e.message : e || '');
  if (/CONFLICTO_REVISION|SIN_ACCESO|SIN_PERMISO|SIN_ESPACIO|ES_PROPIETARIO|ROL_INVALIDO|MIEMBRO_NO_ENCONTRADO|CORREO_REQUERIDO|invalid login|invalid_grant|credentials|email not confirmed|Falta ejecutar|permission denied|relation .* does not exist|could not find the function|invalid path|PGRST/i.test(msg)) return false;
  if (/HTTP (400|401|403|404|409|422)\b/i.test(msg)) return false;
  return true;
}
let cloudPendingTimer = null;
function kickCloudPending(delay) {
  if (!cloudSignedIn() || !navigator.onLine || pendingFirst || pendingConflict) return;
  if (cloudPendingTimer) return;
  cloudPendingTimer = setTimeout(() => {
    cloudPendingTimer = null;
    if (cloudBusy) { kickCloudPending(1200); return; }
    if (cloudPending) runCloudSync({});
  }, Math.max(0, num(delay)));
}

function scheduleCloudSync() {
  if (!cloudCfg.auto || !cloudSignedIn() || !navigator.onLine) return;
  if (pendingFirst || pendingConflict) return;
  if (cloudBusy) { cloudPending = true; kickCloudPending(1200); return; }
  if (cloudSyncTimer) clearTimeout(cloudSyncTimer);
  cloudSyncTimer = setTimeout(() => {
    cloudSyncTimer = null;
    runCloudSync({});
  }, 4000);
}

async function loadCloudDefaults() {
  try {
    const res = await fetch('cloud-config.json', { cache: 'no-store' });
    if (!res.ok) return;
    const cfg = await res.json();
    let changed = false;
    if (cfg.url && !cloudCfg.url) { cloudCfg.url = normalizeCloudUrl(cfg.url); changed = true; }
    if (cfg.key && !cloudCfg.key) { cloudCfg.key = String(cfg.key); changed = true; }
    if (cfg.workspace && !cloudCfg.workspace) { cloudCfg.workspace = String(cfg.workspace); changed = true; }
    if (changed) { saveCloudCfg(); fillCloudForm(); }
  } catch (e) {}
}

/* ---------------- datos de ejemplo ---------------- */
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function demoMarks(rnd, n, cfg, geom) {
  const pool = ['pino', 'pino', 'pino', 'pino', 'oconif', 'hojosa'];
  const out = [];
  const base = Date.now() - n * 9 * 60000;

  /* Centro del polígono para ubicar las marcas de ejemplo dentro del rodal. */
  let cLat = 29.238, cLng = -108.183, dLat = 0.004, dLng = 0.004;
  if (geom && geom.coordinates && geom.coordinates[0]) {
    const ring = geom.coordinates[0];
    let sLat = 0, sLng = 0, minLat = 90, maxLat = -90, minLng = 180, maxLng = -180;
    for (const [lng, lat] of ring) {
      sLat += lat; sLng += lng;
      minLat = Math.min(minLat, lat); maxLat = Math.max(maxLat, lat);
      minLng = Math.min(minLng, lng); maxLng = Math.max(maxLng, lng);
    }
    cLat = sLat / ring.length; cLng = sLng / ring.length;
    dLat = Math.max(0.002, (maxLat - minLat) * 0.9);
    dLng = Math.max(0.002, (maxLng - minLng) * 0.9);
  }

  for (let i = 0; i < n; i++) {
    const gid = pool[Math.floor(rnd() * pool.length)];
    const g = cfg.grupos.find((x) => x.id === gid) || cfg.grupos[0];
    const d = cfg.diametros[Math.max(0, cfg.diametros.length - 8) + Math.floor(rnd() * Math.min(8, cfg.diametros.length))] || cfg.diametros[0];
    const h = cfg.alturas[Math.max(0, cfg.alturas.length - 3) + Math.floor(rnd() * 3)] || cfg.alturas[0];
    const vol = round(volOf(d, h, g.coef), 3);
    /* ~88 % de las marcas de ejemplo se toman con GPS; el resto se captura a mano. */
    const conGps = rnd() < 0.88;
    out.push({
      id: uid(), grupo: gid, diametro: d, altura: h, vol,
      lat: conGps ? round(cLat + (rnd() - 0.5) * dLat, 6) : null,
      lng: conGps ? round(cLng + (rnd() - 0.5) * dLng, 6) : null,
      acc: conGps ? Math.round(3 + rnd() * 9) : null,
      marcador: 'R. Bustillos', ts: new Date(base + i * 9 * 60000).toISOString()
    });
  }
  return out;
}

function seed() {
  const rnd = mulberry32(20260214);
  const cfg = { ...DEFAULT_CONFIG };
  const g11 = demoGeometry('El Cajón', '1');
  const g21 = demoGeometry('La Ciénega', '1');
  const d1 = demoMarks(rnd, 62, cfg, g11);
  const d2 = demoMarks(rnd, 18, cfg, g21);

  const mq11 = {
    id: 'mq-elcajon-1a', nombre: 'Marqueo 1 · brigada norte', folio: 'MQ-2026-01',
    fecha: d1[0].ts, estado: 'cerrado', nota: 'Primera campaña dentro del rodal', creado: d1[0].ts
  };
  const mq12 = {
    id: 'mq-elcajon-1b', nombre: 'Marqueo 2 · brigada sur', folio: 'MQ-2026-02',
    fecha: d1[34].ts, estado: 'abierto', nota: '', creado: d1[34].ts
  };
  const mq21 = {
    id: 'mq-lacienega-1a', nombre: 'Marqueo 1', folio: '', fecha: d2[0].ts,
    estado: 'abierto', nota: '', creado: d2[0].ts
  };

  const d1a = d1.slice(0, 34).map((m) => ({ ...m, marqueoId: mq11.id }));
  const d1b = d1.slice(34).map((m) => ({ ...m, marqueoId: mq12.id }));
  const d2a = d2.map((m) => ({ ...m, marqueoId: mq21.id }));

  /* Predio de demostración para probar la escala: 300 rodales en dos anualidades. */
  const bigRodales = Array.from({ length: 300 }, (_, i) => {
    const anualidad = i % 3 === 0 ? 2025 : 2026;
    const sup = round(4 + (i % 17) * 0.7, 2);
    return {
      id: 'rodal-demo-' + (i + 1),
      numero: String(i + 1),
      anualidad,
      superficieHa: sup,
      intensidad: 30,
      autorizado: { pino: round(sup * 18, 1), oconif: round(sup * 2, 1), hojosa: round(sup * 1.5, 1) },
      geometria: null,
      marqueos: [],
      activoMarqueo: null,
      marcas: [],
      fauna: []
    };
  });

  /* Algunos rodales del predio grande con marqueo real, para que el reporte
     consolidado de anualidad sea ilustrativo y no solo una lista de ceros. */
  const bigRnd = mulberry32(778899);
  [0, 1, 2, 26, 27, 60].forEach((idx, k) => {
    const r = bigRodales[idx];
    if (!r) return;
    r.geometria = demoGeometry('El Cajón', String((idx % 3) + 1));
    const marks = demoMarks(bigRnd, 24 + k * 6, cfg, r.geometria);
    const mq = {
      id: 'mq-demo-' + (idx + 1) + 'a',
      nombre: 'Marqueo ' + r.anualidad + ' · brigada ' + (k + 1),
      folio: 'MQ-' + r.anualidad + '-' + String(idx + 1).padStart(3, '0'),
      fecha: marks[0].ts, estado: 'abierto', nota: '', creado: marks[0].ts
    };
    r.marqueos = [mq];
    r.activoMarqueo = mq.id;
    r.marcas = marks.map((m) => ({ ...m, marqueoId: mq.id }));
  });

  return {
    version: 5,
    demo: true,
    config: cfg,
    predios: [
      {
        id: uid(), nombre: 'El Cajón', municipio: 'Madera', estado: 'Chihuahua',
        anualidad: 2026, superficieHa: 48.6,
        rodales: [
          {
            id: uid(), numero: '1', anualidad: 2026, superficieHa: 12.5, intensidad: 35,
            geometria: g11,
            autorizado: { pino: 850, oconif: 120, hojosa: 80 },
            marqueos: [mq11, mq12],
            activoMarqueo: mq12.id,
            marcas: d1a.concat(d1b),
            fauna: [
              { id: uid(), grupo: 'ave', tipo: 'avistamiento', especie: 'Guajolote silvestre', nota: 'Parvada de 6 individuos', fecha: new Date(Date.now() - 2 * 864e5).toISOString() },
              { id: uid(), grupo: 'mamifero', tipo: 'indicio', especie: 'Oso negro', nota: 'Huella en vereda', fecha: new Date(Date.now() - 1 * 864e5).toISOString() }
            ]
          },
          {
            id: uid(), numero: '2', anualidad: 2026, superficieHa: 9.8, intensidad: 30,
            geometria: demoGeometry('El Cajón', '2'),
            autorizado: { pino: 640, oconif: 0, hojosa: 40 },
            marqueos: [], activoMarqueo: null, marcas: [], fauna: []
          },
          {
            id: uid(), numero: '3', anualidad: 2026, superficieHa: 6.2, intensidad: 25,
            geometria: demoGeometry('El Cajón', '3'),
            autorizado: { pino: 300, oconif: 60, hojosa: 0 },
            marqueos: [], activoMarqueo: null, marcas: [], fauna: []
          }
        ]
      },
      {
        id: uid(), nombre: 'La Ciénega', municipio: 'Bocoyna', estado: 'Chihuahua',
        anualidad: 2026, superficieHa: 31.4,
        rodales: [
          {
            id: uid(), numero: '1', anualidad: 2026, superficieHa: 14.2, intensidad: 40,
            geometria: demoGeometry('La Ciénega', '1'),
            autorizado: { pino: 910, oconif: 80, hojosa: 120 },
            marqueos: [mq21],
            activoMarqueo: mq21.id,
            marcas: d2a,
            fauna: [
              { id: uid(), grupo: 'mamifero', tipo: 'avistamiento', especie: 'Venado cola blanca', nota: 'Macho adulto', fecha: new Date(Date.now() - 3 * 864e5).toISOString() }
            ]
          },
          {
            id: uid(), numero: '2', anualidad: 2026, superficieHa: 8.6, intensidad: 30,
            geometria: demoGeometry('La Ciénega', '2'),
            autorizado: { pino: 420, oconif: 30, hojosa: 60 },
            marqueos: [], activoMarqueo: null, marcas: [], fauna: []
          }
        ]
      },
      {
        id: 'predio-demo-300', nombre: 'Ejido El Refugio (demo)', municipio: 'Tepehuanes', estado: 'Durango',
        anualidad: 2026, superficieHa: 9000,
        rodales: bigRodales
      }
    ]
  };
}

/* ---------------- cálculos ---------------- */
function marqueoById(r, id) {
  return (r && r.marqueos || []).find((m) => m.id === id) || null;
}
/* Modo de captura del marqueo: árbol por árbol (histórico) o resumen de
   libreta de campo. Los datos sin modo se consideran árbol por árbol. */
function marqueoModo(mq) {
  return mq && mq.modo === 'resumen' ? 'resumen' : 'arbol';
}
function resumenRows(mq) {
  const res = mq && mq.resumen;
  return res && Array.isArray(res.filas) ? res.filas : [];
}
function resumenRowVol(f, coef, p) {
  const cnt = Math.max(0, Math.round(num(f && f.arboles)));
  const d = num(f && f.diametro), h = num(f && f.altura);
  if (p) return cnt * calcTreeVol(p, f && f.grupo, f && f.especie, d, h).vol;
  const c = coef != null ? num(coef) : grupoById(f && f.grupo).coef;
  return cnt * volOf(d, h, c);
}
function resumenRowGroupKey(f) {
  return f && f.especie ? authEspecieKey(f.especie) : String((f && f.grupo) || '');
}
function rodalConDatos(r) {
  if (!r) return false;
  if ((r.marcas || []).length) return true;
  return (r.marqueos || []).some((m) => marqueoModo(m) === 'resumen' && resumenRows(m).length > 0);
}
function resumenRowsTotals(filas, p) {
  let n = 0, vol = 0;
  for (const f of filas || []) {
    const cnt = Math.max(0, Math.round(num(f && f.arboles)));
    if (!cnt) continue;
    n += cnt;
    vol += resumenRowVol(f, null, p);
  }
  return { n, vol };
}
/* Matriz Ø × altura: filas = categoría diamétrica, columnas = altura.
   Cada celda guarda el número de árboles del grupo seleccionado. */
function resumenMatrixShape(mq) {
  const cfg = db.config;
  const ds = new Set((cfg.diametros || []).map(num).filter((n) => n > 0));
  const hs = new Set((cfg.alturas || []).map(num).filter((n) => n > 0));
  for (const f of resumenRows(mq)) {
    const d = num(f && f.diametro), h = num(f && f.altura);
    if (d > 0) ds.add(d);
    if (h > 0) hs.add(h);
  }
  return {
    diametros: Array.from(ds).sort((a, b) => a - b),
    alturas: Array.from(hs).sort((a, b) => a - b)
  };
}
function resumenGroupDefsOverride(override) {
  if (!Array.isArray(override) || !override.length) return null;
  return override.map((d) => {
    if (d && d.especie) {
      const sp = authEspecieDef(d.especie);
      const base = (db.config.grupos || []).find((g) => g.id === sp.grupo) || { coef: 0.46, color: '#3f7191' };
      return { id: sp.id, nombre: sp.nombre, grupo: sp.grupo, especie: sp.nombre, color: base.color, coef: base.coef };
    }
    return { ...d };
  });
}
function resumenSpeciesExtra(f, base) {
  const sp = authEspecieDef(f.especie);
  const bm = (base || db.config.grupos || []).find((g) => g.id === (f.grupo || sp.grupo)) || (db.config.grupos || [])[0] || { coef: 0.45, color: '#8a9a8f' };
  return { id: sp.id, nombre: sp.nombre, grupo: f.grupo || sp.grupo, especie: sp.nombre, color: bm.color, coef: bm.coef };
}
function resumenMatrixGroups(mq, override) {
  const base = (db.config.grupos || []).slice();
  const rows = resumenRows(mq);
  const over = resumenGroupDefsOverride(override);
  if (over) {
    for (const f of rows) {
      const key = resumenRowGroupKey(f);
      if (!key || over.some((g) => g.id === key)) continue;
      if (f.especie) over.push(resumenSpeciesExtra(f, base));
      else {
        const bm = base.find((g) => g.id === key);
        if (bm) over.push({ ...bm });
      }
    }
    return over;
  }
  const groups = base;
  for (const f of rows) {
    const gid = resumenRowGroupKey(f);
    if (gid && !groups.some((g) => g.id === gid)) {
      if (f.especie) groups.push(resumenSpeciesExtra(f, base));
      else groups.push({ id: gid, nombre: gid, color: '#8a9a8f', coef: 0.45 });
    }
  }
  return groups.length ? groups : [{ id: 'pino', nombre: 'Pino', color: '#2f7d4f', coef: 0.5 }];
}
function resumenMatrixHTML(mq, override, p) {
  const shape = resumenMatrixShape(mq);
  const groups = resumenMatrixGroups(mq, override);
  const rows = resumenRows(mq);
  const cellMap = new Map();
  for (const f of rows) {
    const cnt = Math.max(0, Math.round(num(f && f.arboles)));
    if (!cnt) continue;
    const d = num(f.diametro), h = num(f.altura);
    const gid = resumenRowGroupKey(f) || groups[0].id;
    if (!(d > 0) || !(h > 0)) continue;
    const key = gid + '|' + d + '|' + h;
    const prev = cellMap.get(key);
    if (prev) prev.arboles += cnt;
    else cellMap.set(key, { id: f.id || '', arboles: cnt });
  }
  const activeGid = (groups.find((g) => rows.some((f) => resumenRowGroupKey(f) === g.id && num(f.arboles) > 0)) || groups[0]).id;
  const statsByGroup = {};
  let initN = 0, initVol = 0;
  for (const g of groups) {
    const rowTot = {}, colTot = {};
    let gn = 0, gv = 0;
    for (const d of shape.diametros) {
      for (const h of shape.alturas) {
        const cell = cellMap.get(g.id + '|' + d + '|' + h);
        const cnt = cell ? cell.arboles : 0;
        if (!cnt) continue;
        gn += cnt;
        gv += resumenRowVol({ grupo: g.grupo || g.id, especie: g.especie || '', diametro: d, altura: h, arboles: cnt }, g.coef, p);
        rowTot[String(d)] = (rowTot[String(d)] || 0) + cnt;
        colTot[String(h)] = (colTot[String(h)] || 0) + cnt;
      }
    }
    statsByGroup[g.id] = { n: gn, vol: gv, rowTot, colTot };
    initN += gn;
    initVol += gv;
  }
  const tabs = groups.map((g) => {
    const on = g.id === activeGid;
    return '<button type="button" role="tab" class="res-gtab' + (on ? ' on' : '') + '" aria-selected="' + on + '" data-action="res-grupo" data-res-gtab data-grupo="' + esc(g.id) + '" style="--c:' + g.color + '">' +
      '<i></i>' + esc(g.nombre) + ' <b data-res-tab-n="' + esc(g.id) + '">' + fmt(statsByGroup[g.id].n) + '</b></button>';
  }).join('');
  const panes = groups.map((g) => {
    const gs = statsByGroup[g.id];
    const head = '<tr><th class="res-corner">Ø \\ h</th>' +
      shape.alturas.map((h) => '<th>' + h + ' <small>m</small></th>').join('') +
      '<th class="res-tot">Total</th></tr>';
    const body = shape.diametros.map((d) => {
      const cells = shape.alturas.map((h) => {
        const cell = cellMap.get(g.id + '|' + d + '|' + h);
        const cnt = cell ? cell.arboles : 0;
        return '<td><input class="res-cell' + (cnt ? ' has' : '') + '" type="number" inputmode="numeric" min="0" step="1"' +
          ' data-res-cell data-grupo="' + esc(g.id) + '" data-grupo-base="' + esc(g.grupo || g.id) + '"' +
          (g.especie ? ' data-especie="' + esc(g.especie) + '"' : '') +
          ' data-diametro="' + d + '" data-altura="' + h + '"' +
          ' data-row-id="' + esc(cell ? cell.id : '') + '" value="' + (cnt || '') + '" placeholder="·"' +
          ' aria-label="' + esc(g.nombre + ' · Ø ' + d + ' cm · altura ' + h + ' m') + '"></td>';
      }).join('');
      return '<tr><th>' + d + ' <small>cm</small></th>' + cells +
        '<td class="res-tot" data-res-row-total="' + d + '">' + fmt(gs.rowTot[String(d)] || 0) + '</td></tr>';
    }).join('');
    const foot = '<tr><th class="res-tot">Total</th>' +
      shape.alturas.map((h) => '<td class="res-tot" data-res-col-total="' + h + '">' + fmt(gs.colTot[String(h)] || 0) + '</td>').join('') +
      '<td class="res-tot res-grand" data-res-group-total>' + fmt(gs.n) + '</td></tr>';
    return '<div class="res-pane" data-res-pane="' + esc(g.id) + '" data-grupo-base="' + esc(g.grupo || g.id) + '"' + (g.id === activeGid ? '' : ' hidden') + '>' +
      '<div class="res-matrix-wrap"><table class="res-matrix" data-res-matrix><thead>' + head + '</thead>' +
        '<tbody>' + body + '</tbody><tfoot>' + foot + '</tfoot></table></div>' +
      '<p class="micro-help res-group-vol">Volumen del grupo: <b data-res-group-vol="' + esc(g.id) + '">' + fmt(gs.vol, 3) + '</b> m³</p>' +
    '</div>';
  }).join('');
  const nota = mq && mq.resumen ? mq.resumen.nota || '' : '';
  return '<div class="res-editor" data-res-editor data-predio-id="' + esc(p && p.id ? p.id : '') + '">' +
    '<div class="res-gtabs" role="tablist" aria-label="Grupo de especie">' + tabs + '</div>' +
    '<div class="res-panes">' + panes + '</div>' +
    '<div class="res-totals">' +
      '<span>Total <b data-res-total-n>' + fmt(initN) + '</b> árboles</span>' +
      '<span><b data-res-total-vol>' + fmt(initVol, 3) + '</b> m³</span>' +
    '</div>' +
    '<label class="field"><span>Nota de la libreta (opcional)</span>' +
      '<input name="res_nota" data-res-nota value="' + esc(nota) + '" placeholder="Ej. Libreta 2 · brigada norte · páginas 14–18"></label>' +
  '</div>';
}
function resumenEditorHTML(mq, override, p) {
  return resumenMatrixHTML(mq, override, p);
}
function resumenEditorTotals(scope) {
  if (!scope) return { n: 0, vol: 0 };
  const editor = scope.matches && scope.matches('[data-res-editor]') ? scope : scope.querySelector('[data-res-editor]');
  if (!editor) return { n: 0, vol: 0 };
  let predioCtx = editor.dataset.predioId ? getPredio(editor.dataset.predioId) : null;
  if (!predioCtx) {
    const formEl = scope.closest ? (scope.closest('form') || scope.closest('[data-form]')) : null;
    const pid = (formEl && formEl.dataset && formEl.dataset.predio) || route.predioId || (route.name === 'predio' ? route.id : '');
    predioCtx = pid ? getPredio(pid) : null;
  }
  let totalN = 0, totalVol = 0;
  const groupTotals = {};
  for (const pane of $$('[data-res-pane]', editor)) {
    const gid = pane.dataset.resPane;
    const g = (db.config.grupos || []).find((x) => x.id === (pane.dataset.grupoBase || gid)) || (db.config.grupos || []).find((x) => x.id === gid) || { coef: 0.45 };
    const rowTot = {}, colTot = {};
    let gn = 0, gv = 0;
    for (const cell of $$('[data-res-cell]', pane)) {
      const a = Math.max(0, Math.round(num(cell.value)));
      cell.classList.toggle('has', a > 0);
      if (!a) continue;
      const d = num(cell.dataset.diametro), h = num(cell.dataset.altura);
      if (!(d > 0) || !(h > 0)) continue;
      gn += a;
      gv += resumenRowVol({ grupo: cell.dataset.grupoBase || gid, especie: cell.dataset.especie || '', diametro: d, altura: h, arboles: a }, g.coef, predioCtx);
      rowTot[String(d)] = (rowTot[String(d)] || 0) + a;
      colTot[String(h)] = (colTot[String(h)] || 0) + a;
    }
    groupTotals[gid] = { n: gn, vol: gv };
    totalN += gn;
    totalVol += gv;
    $$('[data-res-row-total]', pane).forEach((el) => { el.textContent = fmt(rowTot[el.dataset.resRowTotal] || 0); });
    $$('[data-res-col-total]', pane).forEach((el) => { el.textContent = fmt(colTot[el.dataset.resColTotal] || 0); });
    const gt = pane.querySelector('[data-res-group-total]');
    if (gt) gt.textContent = fmt(gn);
    const gvEl = pane.querySelector('[data-res-group-vol]');
    if (gvEl) gvEl.textContent = fmt(gv, 3);
  }
  $$('[data-res-tab-n]', editor).forEach((el) => {
    const t = groupTotals[el.dataset.resTabN];
    el.textContent = fmt(t ? t.n : 0);
  });
  const nEl = editor.querySelector('[data-res-total-n]');
  const vEl = editor.querySelector('[data-res-total-vol]');
  if (nEl) nEl.textContent = fmt(totalN);
  if (vEl) vEl.textContent = fmt(totalVol, 3);
  return { n: totalN, vol: totalVol };
}
function resumenSnapshot(filas) {
  return (filas || []).map((f) => [
    String((f && (f.especie ? authEspecieKey(f.especie) : f.grupo)) || ''),
    num(f && f.diametro),
    num(f && f.altura),
    Math.max(0, Math.round(num(f && f.arboles)))
  ].join('|')).filter(Boolean).sort().join(';');
}
function readResumenMatrix(editor) {
  const filas = [];
  if (!editor) return { filas, nota: '' };
  for (const cell of $$('[data-res-cell]', editor)) {
    const a = Math.max(0, Math.round(num(cell.value)));
    if (!a) continue;
    const g = String(cell.dataset.grupoBase || cell.dataset.grupo || '');
    const esp = String(cell.dataset.especie || '');
    const d = num(cell.dataset.diametro);
    const h = num(cell.dataset.altura);
    if (!g || !(d > 0) || !(h > 0)) continue;
    filas.push({ id: cell.dataset.rowId || uid(), grupo: g, especie: esp, diametro: d, altura: h, arboles: a });
  }
  const notaEl = editor.querySelector('[data-res-nota]');
  return { filas, nota: notaEl ? String(notaEl.value || '').trim() : '' };
}
function readResumenForm(form) {
  const editor = form.querySelector('[data-res-editor]') || form;
  const parsed = readResumenMatrix(editor);
  if (!parsed.filas.length) { toast('Captura al menos un árbol en la matriz Ø × altura'); return null; }
  return parsed;
}
/* Un rodal solo es programable para aprovechamiento si tiene volumen
   autorizado y una anualidad asignada. Si falta cualquiera de los dos se
   visualiza como referencia, pero no permite capturar marqueo. */
function rodalProgramado(r) {
  if (!r) return false;
  const aut = sum(db.config.grupos.map((g) => num((r.autorizado || {})[g.id])), (x) => x);
  return aut > 0 && num(r.anualidad) > 0;
}
function noProgramadoMSG(r) {
  const sinVol = !(sum(db.config.grupos.map((g) => num((r && r.autorizado || {})[g.id])), (x) => x) > 0);
  const sinAnio = !(num(r && r.anualidad) > 0);
  return 'No programado para aprovechamiento: el rodal no tiene ' +
    (sinVol && sinAnio ? 'volumen autorizado ni anualidad asignada' : sinVol ? 'volumen autorizado' : 'anualidad asignada') +
    '; solo se visualiza y no permite capturar marqueo.';
}
function marksFor(r, marqueoId) {
  const marks = (r && r.marcas) || [];
  return marqueoId ? marks.filter((m) => m.marqueoId === marqueoId) : marks;
}
function nextMarqueoName(r) {
  const nums = (r.marqueos || []).map((m) => {
    const hit = String(m.nombre || '').match(/(\d+)\s*$/);
    return hit ? num(hit[1]) : 0;
  });
  return 'Marqueo ' + (Math.max(0, ...nums) + 1);
}
function ensureMarqueo(r, nombre) {
  if (!Array.isArray(r.marqueos)) r.marqueos = [];
  let mq = marqueoById(r, r.activoMarqueo);
  if (mq && mq.estado !== 'cerrado') return mq;
  if (!mq) {
    const open = (r.marqueos || []).find((m) => m.estado !== 'cerrado');
    if (open) { r.activoMarqueo = open.id; return open; }
  }
  mq = {
    id: uid(),
    nombre: nombre || nextMarqueoName(r),
    folio: '',
    fecha: nowISO(),
    estado: 'abierto',
    nota: '',
    creado: nowISO(),
    modo: 'arbol',
    resumen: { filas: [], nota: '', actualizado: '' }
  };
  r.marqueos.push(mq);
  r.activoMarqueo = mq.id;
  return mq;
}
function predioForRodal(r) {
  if (!r) return null;
  for (const p of visiblePredios()) {
    if ((p.rodales || []).some((x) => x === r || x.id === r.id)) return p;
  }
  return null;
}
function stats(r, marqueoId) {
  const cfg = db.config;
  const predioCtx = predioForRodal(r);
  const allMarks = r.marcas || [];
  const marqueos = r.marqueos || [];
  const mqById = new Map(marqueos.map((m) => [m.id, m]));
  const marks = allMarks.filter((m) => {
    if (marqueoId && m.marqueoId !== marqueoId) return false;
    const mq = mqById.get(m.marqueoId);
    return !mq || marqueoModo(mq) !== 'resumen';
  });
  const sumMqs = marqueos.filter((mq) => marqueoModo(mq) === 'resumen' && (!marqueoId || mq.id === marqueoId));
  const coefs = Object.fromEntries(cfg.grupos.map((g) => [g.id, g.coef]));
  const autPorGrupo = {};
  const exiPorGrupo = {};
  for (const g of cfg.grupos) {
    autPorGrupo[g.id] = num((r.autorizado || {})[g.id]);
    exiPorGrupo[g.id] = num((r.existencias || {})[g.id]);
  }

  let vol = 0, ab = 0, nResumen = 0, resumenActualizado = '';
  const byGrupo = {}, byDiam = {}, byAlt = {}, byCell = {}, byProd = {};
  for (const g of cfg.grupos) byGrupo[g.id] = { n: 0, vol: 0, aut: autPorGrupo[g.id] || 0, exi: exiPorGrupo[g.id] || 0 };
  for (const p of cfg.productos) byProd[p.nombre] = { n: 0, vol: 0 };
  for (const d of cfg.diametros) byDiam[d] = { n: 0, vol: 0 };
  for (const h of cfg.alturas) byAlt[h] = { n: 0, vol: 0 };

  for (const m of marks) {
    const d = num(m.diametro), h = num(m.altura);
    const v = num(m.vol);
    vol += v;
    ab += (Math.PI / 4) * Math.pow(d / 100, 2);
    if (byGrupo[m.grupo]) { byGrupo[m.grupo].n++; byGrupo[m.grupo].vol += v; }
    if (byDiam[d]) { byDiam[d].n++; byDiam[d].vol += v; }
    if (byAlt[h]) { byAlt[h].n++; byAlt[h].vol += v; }
    const key = d + '|' + h;
    byCell[key] = (byCell[key] || 0) + 1;
    const prod = cfg.productos.find((p) => d >= p.min && d <= p.max);
    if (prod) { byProd[prod.nombre].n++; byProd[prod.nombre].vol += v; }
  }

  /* Filas del resumen de libreta: cada fila representa N árboles de un
     grupo, categoría diamétrica y altura, con el mismo volumen por árbol
     que la captura individual. Se integran a todas las distribuciones. */
  for (const mq of sumMqs) {
    if (mq.resumen && mq.resumen.actualizado) {
      if (!resumenActualizado || new Date(mq.resumen.actualizado) > new Date(resumenActualizado)) resumenActualizado = mq.resumen.actualizado;
    }
    for (const f of resumenRows(mq)) {
      const cnt = Math.max(0, Math.round(num(f.arboles)));
      if (!cnt) continue;
      const g = cfg.grupos.find((x) => x.id === f.grupo) || cfg.grupos[0];
      const d = num(f.diametro), h = num(f.altura);
      const v = resumenRowVol(f, null, predioCtx);
      nResumen += cnt;
      vol += v;
      ab += (Math.PI / 4) * Math.pow(d / 100, 2) * cnt;
      if (byGrupo[g.id]) { byGrupo[g.id].n += cnt; byGrupo[g.id].vol += v; }
      if (byDiam[d]) { byDiam[d].n += cnt; byDiam[d].vol += v; }
      if (byAlt[h]) { byAlt[h].n += cnt; byAlt[h].vol += v; }
      const key = d + '|' + h;
      byCell[key] = (byCell[key] || 0) + cnt;
      const prod = cfg.productos.find((p) => d >= p.min && d <= p.max);
      if (prod) { byProd[prod.nombre].n += cnt; byProd[prod.nombre].vol += v; }
    }
  }

  const n = marks.length + nResumen;
  let totalN = 0, totalVol = 0;
  for (const m of allMarks) {
    const mq = mqById.get(m.marqueoId);
    if (mq && marqueoModo(mq) === 'resumen') continue;
    totalN++;
    totalVol += num(m.vol);
  }
  for (const mq of marqueos) {
    if (marqueoModo(mq) !== 'resumen') continue;
    for (const f of resumenRows(mq)) {
      const cnt = Math.max(0, Math.round(num(f.arboles)));
      if (!cnt) continue;
      totalN += cnt;
      totalVol += resumenRowVol(f, null, predioCtx);
    }
  }

  const aut = sum(Object.values(autPorGrupo));
  const exist = sum(Object.values(exiPorGrupo));
  const sup = num(r.superficieHa);
  const pct = aut > 0 ? vol / aut : 0;
  return {
    n,
    vol,
    aut,
    exist,
    sup,
    pct,
    totalN,
    totalVol,
    nMarcas: marks.length,
    nResumen,
    modoResumen: nResumen > 0 && marks.length === 0,
    resumenActualizado,
    marqueoId: marqueoId || null,
    intAplicada: num(r.intensidad) * Math.min(pct, 1),
    abHa: sup > 0 ? ab / sup : 0,
    nHa: sup > 0 ? n / sup : 0,
    byGrupo, byDiam, byAlt, byCell, byProd,
    autPorGrupo,
    exiPorGrupo,
    sobrepasado: aut > 0 && vol > aut
  };
}

function predioStats(p) {
  let vol = 0, aut = 0, exist = 0, n = 0, sup = 0, intens = 0;
  for (const r of p.rodales || []) {
    const s = stats(r);
    vol += s.vol; aut += s.aut; exist += s.exist; n += s.n; sup += num(r.superficieHa);
    intens = Math.max(intens, num(r.intensidad));
  }
  return { vol, aut, exist, n, sup, intens, pct: aut > 0 ? vol / aut : 0 };
}

function globalStats() {
  const list = visiblePredios();
  const acc = { vol: 0, aut: 0, n: 0, predios: list.length, rodales: 0 };
  for (const p of list) {
    acc.rodales += (p.rodales || []).length;
    for (const r of p.rodales || []) {
      const s = stats(r);
      acc.vol += s.vol; acc.aut += s.aut; acc.n += s.n;
    }
  }
  acc.pct = acc.aut > 0 ? acc.vol / acc.aut : 0;
  return acc;
}

/* ---------------- navegación / estado ---------------- */
function getPredio(id) { return db.predios.find((p) => p.id === id && canAccessPredio(p.id)); }
function getRodal(predioId, rodalId) {
  const p = getPredio(predioId);
  return p ? (p.rodales || []).find((r) => r.id === rodalId) : null;
}
function go(next) {
  route = next;
  if (next.name === 'mapa') {
    ui.mapFiltersOpen = false;
    if (next.predioId) ui.mapRodal = '';
  }
  if (next.name === 'rodal') { ui.tab = 'marqueo'; ui.diam = null; ui.verTodos = false; }
  ui.editId = null;
  window.scrollTo(0, 0);
  render();
}

/* ---------------- vista ---------------- */
function render() {
  const top = $('#topbar');
  const view = $('#view');
  const isMap = route.name === 'mapa';
  view.classList.toggle('map-view', isMap);

  if (isMap) {
    top.innerHTML = topbarMapa();
    view.innerHTML = viewMapa();
  } else if (route.name === 'predios') {
    top.innerHTML = topbarPredios();
    view.innerHTML = viewPredios();
  } else if (route.name === 'marqueo') {
    top.innerHTML = topbarMarqueo();
    view.innerHTML = viewMarqueo();
  } else if (route.name === 'predio') {
    const p = getPredio(route.id);
    if (!p) { route = { name: 'predios' }; return render(); }
    top.innerHTML = topbarPredio(p);
    view.innerHTML = viewPredio(p);
  } else if (route.name === 'rodal') {
    const p = getPredio(route.predioId);
    const r = getRodal(route.predioId, route.id);
    if (!p || !r) { route = { name: 'predios' }; return render(); }
    top.innerHTML = topbarRodal(p, r);
    view.innerHTML = viewRodal(p, r);
  } else if (route.name === 'autorizacion') {
    const a = autorizacionById(route.id);
    if (!a) { route = { name: 'predios' }; return render(); }
    top.innerHTML = topbarAutorizacion(a);
    view.innerHTML = viewAutorizacion(a);
  } else if (route.name === 'usuarios') {
    top.innerHTML = topbarUsuarios();
    view.innerHTML = viewUsuarios();
  } else if (route.name === 'guia') {
    top.innerHTML = topbarSimple('Guía de campo', 'Marqueo, mapas, fauna, sanidad y SiBiFor');
    view.innerHTML = viewGuia();
  } else if (route.name === 'biodiversidad') {
    top.innerHTML = topbarBiodiversidad();
    view.innerHTML = viewBiodiversidad();
  } else if (route.name === 'sibifor') {
    ui.guiaTab = 'sibifor';
    top.innerHTML = topbarSimple('Guía de campo', 'Marqueo, mapas, fauna, sanidad y SiBiFor');
    view.innerHTML = viewGuia();
  } else {
    top.innerHTML = topbarSimple('Ajustes', 'Configuración y respaldo');
    view.innerHTML = viewAjustes();
  }

  if (isMap) mountMap();
  else destroyMap();

  renderTabbar();
  detectScroll();
  syncFab();
  refreshInstall();
  refreshTileStatus();
  if (!offlineRoadsLoaded) refreshOfflineRoadsUI();
  refreshCloudStatus();
  maybeRefreshCloudData();
}

function detectScroll() {
  const bar = $('#topbar');
  const onScroll = () => bar.classList.toggle('scrolled', window.scrollY > 6);
  onScroll();
  if (!detectScroll._bound) {
    window.addEventListener('scroll', onScroll, { passive: true });
    detectScroll._bound = true;
  }
}

function brandMark() {
  return '<div class="brand-mark">' + ICON.tree + '</div>';
}
/* Indicador real de conexión: navigator.onLine + comprobación del servidor. */
let netState = navigator.onLine ? 'online' : 'offline';
let netProbeSeq = 0;

function netStatusMarkup() {
  const on = netState === 'online';
  return '<span class="net-status ' + (on ? 'online' : 'offline') + '" data-net-status role="status" aria-live="polite">' +
    (on ? 'En línea' : 'Sin conexión') + '</span>';
}

function renderNetStatus() {
  const on = netState === 'online';
  document.querySelectorAll('[data-net-status]').forEach((el) => {
    el.textContent = on ? 'En línea' : 'Sin conexión';
    el.classList.toggle('online', on);
    el.classList.toggle('offline', !on);
    el.title = on ? 'Con conexión a internet' : 'Sin conexión a internet · la app funciona en modo offline';
  });
}

function setNetState(on) {
  const next = on ? 'online' : 'offline';
  if (next === netState) return;
  netState = next;
  renderNetStatus();
}

async function probeInternet() {
  if (!navigator.onLine || !/^https?:$/.test(location.protocol)) {
    setNetState(false);
    return;
  }
  const seq = ++netProbeSeq;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 4000);
  try {
    /* HEAD no lo intercepta el service worker: confirma que hay red real. */
    await fetch(location.origin + location.pathname, { method: 'HEAD', cache: 'no-store', signal: ctrl.signal });
    if (seq === netProbeSeq && navigator.onLine) setNetState(true);
  } catch (e) {
    if (seq === netProbeSeq) setNetState(false);
  } finally {
    clearTimeout(timer);
  }
}

window.addEventListener('online', () => {
  setNetState(true);
  probeInternet();
  if (roadRouteState.status === 'offline') {
    roadRouteState = { key: '', status: 'idle', data: null, error: '' };
    roadRouteInflight = { key: '', promise: null };
    refreshRouteViews();
  }
});
window.addEventListener('offline', () => {
  netProbeSeq++;
  setNetState(false);
});
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') probeInternet();
});

function topbarPredios() {
  return brandMark() +
    '<div class="titles"><h1>Control Forestal MX</h1><p>Sistema de Trazabilidad para el marqueo de arbolado · ' + netStatusMarkup() + ' · TVH</p></div>' +
    '<button class="icon-btn ghost" data-action="nav-ajustes" aria-label="Ajustes">' + ICON.gear + '</button>';
}
function topbarPredio(p) {
  return '<button class="icon-btn ghost" data-action="nav-predios" aria-label="Volver">' + ICON.back + '</button>' +
    '<div class="titles"><h1>' + esc(p.nombre) + '</h1><p>' + esc(p.municipio || 'Sin municipio') + ' · ' + p.anualidad + '</p></div>' +
    (canManageData() ? '<button class="icon-btn" data-action="edit-predio" data-id="' + p.id + '" aria-label="Editar predio">' + ICON.edit + '</button>' : roleBadge(cloudCfg.role));
}
function topbarRodal(p, r) {
  return '<button class="icon-btn ghost" data-action="nav-predio" data-id="' + p.id + '" aria-label="Volver">' + ICON.back + '</button>' +
    '<div class="titles"><h1>Rodal ' + esc(r.numero) + '</h1><p>' + esc(p.nombre) + ' · ' + esc(r.anualidad || p.anualidad) + ' · ' + fmt(r.superficieHa, 1) + ' ha</p></div>' +
    '<button class="icon-btn" data-action="edit-rodal" data-id="' + r.id + '" aria-label="Editar rodal">' + ICON.edit + '</button>';
}
function topbarSimple(title, sub) {
  return '<div class="brand-mark">' + ICON.tree + '</div>' +
    '<div class="titles"><h1>' + esc(title) + '</h1><p>' + esc(sub) + '</p></div>';
}
function topbarBiodiversidad() {
  return '<div class="brand-mark">' + ICON.paw + '</div>' +
    '<div class="titles"><h1>Biodiversidad</h1><p>Registros, fichas y territorio · NOM-059 · ' + netStatusMarkup() + '</p></div>';
}
function topbarMarqueo() {
  return '<div class="brand-mark">' + ICON.flag + '</div>' +
    '<div class="titles"><h1>Marqueo</h1><p>Predio, anualidad y rodales autorizados · ' + netStatusMarkup() + '</p></div>';
}
function topbarSibifor() {
  return '<button class="icon-btn ghost" data-action="nav-guia" aria-label="Volver a Guía">' + ICON.back + '</button>' +
    '<div class="titles"><h1>SiBiFor</h1><p>Parámetros por UMAFOR · vinculados al marqueo</p></div>';
}
function topbarAutorizacion(a) {
  return '<button class="icon-btn ghost" data-action="nav-predios" aria-label="Volver">' + ICON.back + '</button>' +
    '<div class="titles"><h1>Autorización</h1><p>' + esc(a.predio || 'SEMARNAT') + ' · ' + esc(a.vigencia || 'sin vigencia') + '</p></div>' +
    (canManageData() ? '<button class="icon-btn" data-action="edit-autorizacion" data-id="' + a.id + '" aria-label="Editar autorización">' + ICON.edit + '</button>' : roleBadge(cloudCfg.role));
}

function renderTabbar() {
  /* SiBiFor vive dentro de Guía: la barra marca Guía como activo. */
  const active = (route.name === 'ajustes' || route.name === 'usuarios') ? 'ajustes'
    : (route.name === 'guia' || route.name === 'sibifor') ? 'guia'
    : route.name === 'biodiversidad' ? 'biodiversidad'
    : route.name === 'mapa' ? 'mapa'
    : route.name === 'marqueo' ? 'marqueo'
    : 'predios';
  const item = (id, icon, label) =>
    '<button data-action="nav-' + id + '"' + (active === id ? ' aria-current="page"' : '') + '>' +
    icon + '<span>' + label + '</span></button>';
  $('#tabbar').innerHTML =
    item('predios', ICON.tree, 'Predios') +
    item('marqueo', ICON.flag, 'Marqueo') +
    item('mapa', ICON.map, 'Mapa') +
    item('biodiversidad', ICON.paw, 'Biodiversidad') +
    item('guia', ICON.book, 'Guía') +
    item('ajustes', ICON.gear, 'Ajustes');
}

function syncFab() {
  let old = $('#fab');
  if (old) old.remove();
  let action = null, label = '';
  if (route.name === 'predio') { action = 'add-rodal'; label = 'Nuevo rodal'; }
  if (route.name === 'biodiversidad' && ui.bioTab !== 'nom') { action = 'bio-add'; label = 'Nuevo registro de biodiversidad'; }
  if (((route.name === 'guia' && ui.guiaTab === 'sibifor') || route.name === 'sibifor') && canManageData()) { action = 'add-sibifor'; label = 'Nuevo parámetro SiBiFor'; }
  if (!action) return;
  const b = document.createElement('button');
  b.id = 'fab';
  b.className = 'fab';
  b.setAttribute('data-action', action);
  b.setAttribute('aria-label', label);
  b.innerHTML = ICON.plus;
  document.body.appendChild(b);
}

/* ---------------- vistas principales ---------------- */
function progressBar(pct, cls = '') {
  const w = Math.max(0, Math.min(pct * 100, 100));
  return '<div class="progress ' + cls + '"><i style="width:' + w.toFixed(2) + '%"></i></div>';
}

function viewPredios() {
  const predios = visiblePredios();
  if (!predios.length) {
    const editor = canManageData();
    return '<div class="empty" style="margin-top:28px">' +
      '<div class="empty-ico">' + ICON.tree + '</div>' +
      '<h3>' + (editor ? 'Empieza tu primer marqueo' : 'Sin predios en el espacio') + '</h3>' +
      '<p>' + (editor
        ? 'Agrega un predio desde el oficio SEMARNAT o con captura manual y empieza a marcar árboles aunque no tengas señal.'
        : 'Tu rol es Auxiliar de campo. Pide a un administrador o responsable técnico que cree los predios o que sincronice la nube.') + '</p>' +
      (editor
        ? '<button class="btn primary" data-action="add-predio">' + ICON.plus + ' Agregar predio</button>'
        : '') +
      '</div>';
  }

  const list = predios.map((p) => {
    const s = predioStats(p);
    return '<button class="plot-item" data-action="open-predio" data-id="' + p.id + '">' +
      '<span class="plot-badge">' + esc((p.nombre || 'P').slice(0, 2).toUpperCase()) + '</span>' +
      '<span class="plot-body">' +
        '<span class="plot-name">' + esc(p.nombre) + '</span>' +
        '<span class="plot-meta">' + esc(p.municipio || 'Sin municipio') + ' · ' + p.anualidad + ' · ' + (p.rodales || []).length + ' rodales</span>' +
      '</span>' +
      '<span class="plot-stat"><strong>' + fmt(s.vol, 1) + ' <small>m³</small></strong><span>' + fmt(s.pct * 100, 0) + '% de ' + fmt(s.aut, 0) + '</span></span>' +
      '<span class="chev">' + ICON.chev + '</span>' +
      '</button>';
  }).join('');

  return '<div class="section-head" style="margin-top:0;align-items:center"><h2>Predios</h2>' +
    '<div class="section-side">' +
      '<span class="hint">' + predios.length + ' registrados' + (isCampoRole() ? ' · solo lectura' : '') + '</span>' +
      (canManageData() ? '<button class="section-add" data-action="add-predio" aria-label="Agregar predio" title="Agregar predio">' + ICON.plus + '</button>' : '') +
    '</div></div>' +
    '<div class="card flush">' + list + '</div>';
}

function authModuleHTML() {
  const list = visibleAutorizaciones();
  const items = list.map((a) => {
    const p = predioForAuth(a);
    return '<button class="auth-item" data-action="open-autorizacion" data-id="' + a.id + '">' +
      '<span class="auth-seal">SEMARNAT</span>' +
      '<span class="auth-item-body">' +
        '<strong>' + esc(a.predio || 'Autorización sin predio') + '</strong>' +
        '<small>' + esc(a.resolutivoId || a.oficio || 'Resolutivo') + ' · ' + (a.anualidades || []).length + ' registros de anualidad · ' + fmt(a.volumenTotalM3, 0) + ' m³</small>' +
        '<small class="auth-item-link">' + (p ? 'Vinculada a ' + esc(p.nombre) : 'Sin vincular a un predio') + '</small>' +
      '</span>' +
      '<span class="chev">' + ICON.chev + '</span>' +
    '</button>';
  }).join('');

  const editor = canManageData();
  return '<section class="card auth-entry">' +
    '<div class="auth-entry-head">' +
      '<span class="auth-qr-ico">' + ICON.qr + '</span>' +
      '<div><strong>Autorización SEMARNAT</strong><span>' + (editor
        ? 'Carga el oficio desde el QR, el PDF o el texto y llena los campos automáticamente.'
        : 'Consulta las autorizaciones cargadas por el administrador o responsable técnico.') + '</span></div>' +
    '</div>' +
    (editor
      ? '<div class="row-actions">' +
          '<button class="btn primary" data-action="open-qr">' + ICON.qr + ' Escanear QR del oficio</button>' +
          '<button class="btn" data-action="open-qr" data-mode="pdf">' + ICON.upload + ' Cargar PDF o texto</button>' +
        '</div>' +
        '<p class="micro-help" style="text-align:left;margin:8px 2px 0">El QR de los resolutivos contiene el enlace al PDF oficial. Escanea el QR para descargarlo e importarlo directo (requiere internet y sesión en Supabase) o descarga el oficio y cárgalo aquí: el análisis se hace en el dispositivo.</p>'
      : '<p class="micro-help" style="text-align:left;margin:8px 2px 0">Solo un administrador o responsable técnico puede cargar, vincular o editar autorizaciones.</p>') +
    (items ? '<div class="auth-list">' + items + '</div>' : '') +
    '</section>';
}

/* ---------------- Marqueo: predio, anualidad, rodales autorizados y ruta ---------------- */
function marqueoPredios() {
  return visiblePredios().filter((p) => (p.rodales || []).length);
}

function marqueoYearsFor(p, auth) {
  const set = new Set();
  if (p) for (const y of predioYearKeys(p)) if (num(y) > 0) set.add(num(y));
  if (auth) for (const y of authYears(auth)) if (num(y) > 0) set.add(num(y));
  for (const r of (p && p.rodales) || []) if (num(r.anualidad) > 0) set.add(num(r.anualidad));
  return Array.from(set).filter(Boolean).sort((a, b) => b - a);
}

function rutaRodalInfo(p, r) {
  if (!r || !r.geometria || !gps.pos || !gps.active) return null;
  const inside = pointInGeometry(gps.pos.lng, gps.pos.lat, r.geometria);
  const closest = geometryClosestPoint(gps.pos.lat, gps.pos.lng, r.geometria);
  if (!closest) return null;
  if (inside) {
    const c = geometryCenter(r.geometria) || { lat: gps.pos.lat, lng: gps.pos.lng };
    return {
      inside: true, dist: 0, straightDist: 0,
      bearing: bearingDeg(gps.pos.lat, gps.pos.lng, c.lat, c.lng),
      dest: c, closest, gpsLat: gps.pos.lat, gpsLng: gps.pos.lng,
      predioId: p ? p.id : '', rodalId: r.id || ''
    };
  }
  const straight = haversineMeters(gps.pos.lat, gps.pos.lng, closest.lat, closest.lng);
  return {
    inside: false,
    dist: straight, straightDist: straight,
    bearing: bearingDeg(gps.pos.lat, gps.pos.lng, closest.lat, closest.lng),
    dest: closest, closest, gpsLat: gps.pos.lat, gpsLng: gps.pos.lng,
    predioId: p ? p.id : '', rodalId: r.id || ''
  };
}

function marqueoPredioOptionsHTML(list, selectedId) {
  return '<option value="">Selecciona un predio…</option>' +
    (list || []).map((p) => {
      const n = (p.rodales || []).length;
      return '<option value="' + esc(p.id) + '"' + (p.id === selectedId ? ' selected' : '') + '>' +
        esc(p.nombre) + ' · ' + (p.municipio || 'Sin municipio') + ' · ' + n + ' rodal' + (n === 1 ? '' : 'es') + '</option>';
    }).join('');
}

function marqueoContext() {
  const list = marqueoPredios();
  let p = getPredio(ui.marqueoPredio);
  if (!p || !(p.rodales || []).length) {
    p = null;
    ui.marqueoPredio = '';
  }
  if (!p) return { p: null, list, auth: null, years: [], year: '', rodales: [], selected: null, nearest: null, target: null, targetInfo: null, hasGps: !!(gps.active && gps.pos) };
  const auth = authForPredio(p);
  const years = marqueoYearsFor(p, auth);
  if (ui.marqueoAnualidad && !years.some((y) => String(y) === String(ui.marqueoAnualidad))) ui.marqueoAnualidad = '';
  if (!ui.marqueoAnualidad) {
    const cur = auth ? authCurrentYear(auth) : p.anualidad;
    const pick = years.find((y) => String(y) === String(cur)) || years[0] || '';
    ui.marqueoAnualidad = pick ? String(pick) : '';
  }
  const year = ui.marqueoAnualidad;
  const rodales = (p.rodales || [])
    .filter((r) => rodalProgramado(r) && String(r.anualidad) === String(year))
    .sort((a, b) => String(a.numero).localeCompare(String(b.numero), 'es', { numeric: true }));
  let selected = ui.marqueoRodalId ? rodales.find((r) => r.id === ui.marqueoRodalId) : null;
  if (!selected && ui.marqueoRodalId) ui.marqueoRodalId = '';
  let nearest = null;
  if (gps.active && gps.pos) {
    for (const r of rodales) {
      if (!r.geometria) continue;
      const info = rutaRodalInfo(p, r);
      if (!info) continue;
      if (!nearest || info.dist < nearest.info.dist) nearest = { r, info };
    }
  }
  const target = selected || (nearest ? nearest.r : null);
  const targetInfo = target ? rutaRodalInfo(p, target) : null;
  return { p, auth, years, year, rodales, selected, nearest, target, targetInfo, hasGps: !!(gps.active && gps.pos) };
}

function marqueoLiveHTML(ctx) {
  if (!ctx || !ctx.p) return '';
  const p = ctx.p;
  const target = ctx.target;
  const info = ctx.targetInfo;
  const inside = !!(target && info && info.inside);
  const disp = info ? routeDisplay(info) : null;
  const targetInList = target ? ctx.rodales.some((r) => r.id === target.id) : false;
  let html = '';
  if (!ctx.rodales.length) {
    html += '<section class="card marqueo-route-card" id="marqueo-route-card">' +
      '<div class="section-head"><h2>Ruta al rodal</h2></div>' +
      '<p class="hint-text" style="text-align:left">No hay rodales autorizados para la anualidad ' + esc(ctx.year) + '. Importa o edita los rodales de esta anualidad para poder trazar la ruta.</p>' +
      '<div class="row-actions" style="margin-top:8px"><button class="btn small" data-action="nav-predio" data-id="' + esc(p.id) + '">' + ICON.tree + ' Abrir predio</button></div>' +
      '</section>';
    return html;
  }
  html += '<section class="card marqueo-route-card' + (inside ? ' inside' : '') + '" id="marqueo-route-card">' +
    '<div class="section-head"><h2>' + (target ? (inside ? 'Dentro del rodal' : 'Ruta al rodal') : 'Ubicación y ruta') + '</h2>' +
      '<span class="hint">' + (target ? (ctx.selected ? 'rodal seleccionado' : 'rodal más cercano') : 'GPS') + '</span></div>';
  if (!gps.active || !gps.pos) {
    html += '<p class="hint-text" style="text-align:left;margin:0 0 8px">' +
      (gps.active ? 'Buscando señal GPS…' : 'Activa el GPS para calcular el rodal más cercano, la distancia y el rumbo de llegada.') +
      '</p>';
  }
  if (target) {
    const s = stats(target);
    html += '<div class="marqueo-target">' +
      '<div class="marqueo-target-main"><span class="plot-badge">' + esc(target.numero) + '</span>' +
        '<div><b>Rodal ' + esc(target.numero) + (target.nombre ? ' · ' + esc(target.nombre) : '') + '</b>' +
        '<span>' + esc(p.nombre) + ' · anualidad ' + esc(target.anualidad) + ' · ' + fmt(target.superficieHa, 1) + ' ha · ' + fmt(s.aut, 0) + ' m³ autorizados</span></div>' +
      '</div>';
    if (info) {
      html += '<div class="marqueo-route-metrics">' +
        '<div><span>Distancia</span><b>' + (inside ? '0 m' : distanciaTexto(disp.dist)) + '</b></div>' +
        '<div><span>Rumbo</span><b>' + (inside ? 'Dentro' : rumboTexto(info.bearing)) + '</b></div>' +
        '<div><span>Llegada</span><b>' + (inside ? 'Rodal alcanzado' : (disp.status === 'road' ? (disp.duration ? duracionTexto(disp.duration) : 'Por caminos') : 'Punto más cercano')) + '</b></div>' +
      '</div>' +
      '<p class="micro-help marqueo-route-note" data-route-status="' + esc(disp.status) + '" style="text-align:left;margin:6px 0 0">' + esc(routeStatusText(info, disp)) + '</p>';
    } else {
      html += '<p class="micro-help" style="text-align:left;margin:6px 0 0">' +
        (!target.geometria ? 'El rodal no tiene geometría: no es posible trazar la ruta ni validar la entrada con GPS.' : 'Activa el GPS para calcular la distancia y el rumbo.') + '</p>';
    }
    html += '<div class="row-actions" style="margin-top:10px">' +
      (target.geometria ? '<button class="btn small" data-action="marqueo-route-map" data-id="' + esc(target.id) + '" data-predio="' + esc(p.id) + '">' + ICON.map + ' Ver ruta en el mapa</button>' : '') +
      (ctx.selected && ctx.nearest && ctx.nearest.r.id !== target.id ? '<button class="btn small" data-action="marqueo-nearest">' + ICON.target + ' Usar rodal más cercano</button>' : '') +
      (!inside && !offlineRoads[p.id] && navigator.onLine ? '<button class="btn small" data-action="roads-download" data-id="' + esc(p.id) + '">' + ICON.down + ' Descargar caminos</button>' : '') +
    '</div>' +
    '<button class="btn primary block marqueo-start" style="margin-top:10px" data-action="open-rodal" data-require-gps="1" data-id="' + esc(target.id) + '" data-predio="' + esc(p.id) + '"' + (inside ? '' : ' disabled aria-disabled="true"') + '>' + ICON.check + ' Iniciar marqueo</button>' +
    '<p class="pop-gps-help' + (inside ? ' ok' : '') + '" style="margin:6px 0 0">' + (inside
      ? 'GPS dentro del rodal: marqueo habilitado.'
      : 'El marqueo se habilita únicamente cuando el GPS está dentro del rodal.') + '</p>' +
    '</div>';
  } else {
    html += '<p class="hint-text" style="text-align:left;margin:0">' +
      (ctx.hasGps ? 'No hay rodales autorizados con geometría para calcular la ruta.' : 'Sin señal GPS todavía. Activa el GPS para ubicar el rodal más cercano.') +
      '</p>' +
      '<button class="btn primary block marqueo-start" style="margin-top:10px" disabled aria-disabled="true">' + ICON.check + ' Iniciar marqueo</button>' +
      '<p class="pop-gps-help" style="margin:6px 0 0">El marqueo se habilita únicamente cuando el GPS está dentro del rodal.</p>';
  }
  html += '<div class="marqueo-gps-row">' +
    '<span class="marqueo-gps-state' + (ctx.hasGps ? ' ok' : '') + '">' + (ctx.hasGps
      ? 'GPS activo · ±' + fmt(gps.pos.accuracy || 0, 0) + ' m'
      : (gps.active ? 'Buscando señal GPS…' : 'GPS desactivado')) + '</span>' +
    (gps.active
      ? '<button class="btn small" data-action="gps-toggle">Detener GPS</button>'
      : '<button class="btn small primary" data-action="gps-toggle">' + ICON.target + ' Activar GPS</button>') +
  '</div></section>';

  html += '<div class="section-head" style="margin-top:18px"><h2>Rodales autorizados</h2>' +
    '<span class="hint">' + ctx.rodales.length + ' en anualidad ' + esc(ctx.year) + '</span></div>' +
    '<div class="marqueo-rodal-list">';
  for (const r of ctx.rodales) {
    const s = stats(r);
    const inf = rutaRodalInfo(p, r);
    const isTarget = target && target.id === r.id;
    const rInside = inf && inf.inside;
    const distTxt = inf ? (inf.inside ? 'Dentro del rodal' : distanciaTexto(inf.dist) + ' · ' + rumboTexto(inf.bearing)) : '';
    html += '<div class="marqueo-rodal-item' + (isTarget ? ' on' : '') + (rInside ? ' inside' : '') + '">' +
      '<div class="marqueo-rodal-main">' +
        '<span class="plot-badge">' + esc(r.numero) + '</span>' +
        '<span class="marqueo-rodal-body">' +
          '<b>Rodal ' + esc(r.numero) + (r.nombre ? ' · ' + esc(r.nombre) : '') + '</b>' +
          '<span>' + fmt(r.superficieHa, 1) + ' ha · ' + fmt(s.aut, 0) + ' m³ aut. · ' + fmt(s.vol, 1) + ' m³ marcados (' + fmt(s.pct * 100, 1) + '%)</span>' +
          (distTxt ? '<span class="marqueo-dist' + (rInside ? ' ok' : '') + '">' + (rInside ? '● ' : '') + esc(distTxt) + '</span>' : '') +
        '</span>' +
      '</div>' +
      '<div class="marqueo-rodal-actions">' +
        '<button class="btn small' + (isTarget ? ' primary' : '') + '" data-action="marqueo-select" data-id="' + esc(r.id) + '">' + (isTarget ? 'Destino' : 'Elegir ruta') + '</button>' +
        (r.geometria ? '<button class="btn small" data-action="marqueo-route-map" data-id="' + esc(r.id) + '" data-predio="' + esc(p.id) + '">' + ICON.map + ' Mapa</button>' : '<span class="tag muted">Sin geometría</span>') +
      '</div>' +
    '</div>';
  }
  html += '</div>';
  return html;
}

function viewMarqueo() {
  const ctx = marqueoContext();
  const list = ctx.list || marqueoPredios();
  if (!list.length) {
    return '<div class="empty" style="margin-top:28px">' +
      '<div class="empty-ico">' + ICON.flag + '</div>' +
      '<h3>Sin rodales para marcar</h3>' +
      '<p>Primero crea un predio con sus rodales autorizados y su anualidad. Aquí verás la ruta al rodal más cercano y podrás iniciar el marqueo.</p>' +
      (canManageData() ? '<button class="btn primary" data-action="add-predio">' + ICON.plus + ' Agregar predio</button>' : '') +
    '</div>';
  }
  if (!ctx.p) {
    return '<div class="section-head" style="margin-top:0"><h2>Selecciona el predio</h2><span class="hint">paso 1 · predio</span></div>' +
      '<section class="card marqueo-predio-picker" id="marqueo-predio-picker">' +
        '<p class="hint-text" style="text-align:left;margin:0 0 10px">Para iniciar, selecciona el predio. Al elegirlo se desplegarán su información, la anualidad, los rodales autorizados, la ruta GPS al rodal más cercano y el botón <b>Iniciar marqueo</b>.</p>' +
        '<label class="field" style="margin-bottom:0"><span>Predio</span><select id="marqueo-predio" aria-label="Seleccionar predio para marqueo">' + marqueoPredioOptionsHTML(list, '') + '</select></label>' +
        '<p class="micro-help" style="text-align:left;margin:8px 0 0">' + list.length + ' predio' + (list.length === 1 ? '' : 's') + ' con rodales disponibles.</p>' +
      '</section>';
  }
  const p = ctx.p;
  const auth = ctx.auth;
  const years = ctx.years;
  const yearOptions = years.length
    ? years.map((y) => '<option value="' + y + '"' + (String(y) === String(ctx.year) ? ' selected' : '') + '>' + y + '</option>').join('')
    : '<option value="">Sin anualidades</option>';
  const authY = auth ? authYear(auth, ctx.year) : null;
  const autRodales = ctx.rodales.length;
  const autTotal = sum(ctx.rodales, (r) => stats(r).aut);
  const marcadoTotal = sum(ctx.rodales, (r) => stats(r).vol);
  const predioPicker =
    '<div class="section-head" style="margin-top:0"><h2>Predio</h2><span class="hint">seleccionado</span></div>' +
    '<section class="card marqueo-predio-picker" id="marqueo-predio-picker">' +
      '<label class="field" style="margin-bottom:0"><span>Predio</span><select id="marqueo-predio" aria-label="Cambiar predio de marqueo">' + marqueoPredioOptionsHTML(list, p.id) + '</select></label>' +
    '</section>';
  const predioInfo =
    '<section class="card marqueo-predio-card" style="margin-top:10px">' +
      '<div class="auth-mini-row">' +
        '<span class="auth-seal' + (auth ? '' : ' muted') + '">' + (auth ? 'SEMARNAT' : 'PREDIO') + '</span>' +
        '<div class="auth-mini-body">' +
          '<strong>' + esc(p.nombre) + '</strong>' +
          '<span>' + esc(p.municipio || 'Sin municipio') + (p.estado ? ', ' + esc(p.estado) : '') + ' · ' + fmt(p.superficieHa, 1) + ' ha · anualidad base ' + esc(p.anualidad) + '</span>' +
          (auth
            ? '<span class="auth-res">Resolutivo ' + esc(auth.resolutivoId || auth.oficio || '—') + '</span>' +
              '<span>Vigencia ' + esc(auth.vigencia || '—') + ' · Turno ' + fmt(auth.turno) + ' años · Ciclo ' + fmt(auth.cicloCorta) + ' años</span>'
            : '<span>Sin autorización SEMARNAT vinculada; se muestran los rodales programados del predio.</span>') +
        '</div>' +
      '</div>' +
      '<div class="row-actions" style="margin-top:10px">' +
        '<button class="btn small" data-action="nav-predio" data-id="' + esc(p.id) + '">' + ICON.tree + ' Información del predio</button>' +
        (auth ? '<button class="btn small" data-action="open-autorizacion" data-id="' + esc(auth.id) + '">' + ICON.doc + ' Ver autorización</button>' : '') +
      '</div>' +
    '</section>';
  const anualidadInfo =
    '<div class="section-head" style="margin-top:18px"><h2>Anualidad y rodales autorizados</h2>' +
      '<span class="hint">' + esc(ctx.year || '—') + (authY && authY.inicio ? ' · ' + esc(authY.inicio) + ' – ' + esc(authY.fin) : '') + '</span></div>' +
    '<section class="card marqueo-anualidad-card">' +
      '<div class="marqueo-anualidad-picker"><label class="field"><span>Anualidad</span><select id="marqueo-anualidad">' + yearOptions + '</select></label></div>' +
      (authY
        ? '<div class="marqueo-anualidad-summary">' +
            '<div><span>Oficio de la anualidad</span><b>' + fmt(authY.total, 0) + ' m³</b></div>' +
            '<div><span>Superficie autorizada</span><b>' + (authY.superficieHa ? fmt(authY.superficieHa, 2) + ' ha' : '—') + '</b></div>' +
            '<div><span>Rodales autorizados</span><b>' + autRodales + '</b></div>' +
            '<div><span>Volumen en rodales</span><b>' + fmt(autTotal, 0) + ' m³</b></div>' +
          '</div>' +
          (authY.especies && authY.especies.length
            ? '<div class="auth-groups" style="margin-top:8px">' + authY.especies.map((sp) =>
                '<span class="auth-group">' + esc(sp.nombre) + ' <b>' + fmt(sp.volumenM3, 0) + '</b> m³</span>'
              ).join('') + '</div>'
            : '')
        : '<p class="micro-help" style="text-align:left;margin:8px 0 0">' +
            (auth ? 'La anualidad seleccionada no tiene cupo capturado en el oficio.' : 'Sin oficio vinculado: se listan los rodales programados de la anualidad.') + '</p>') +
      '<p class="micro-help" style="text-align:left;margin:8px 0 0">' + autRodales + ' rodal' + (autRodales === 1 ? '' : 'es') + ' autorizado' + (autRodales === 1 ? '' : 's') +
        ' · ' + fmt(marcadoTotal, 1) + ' m³ marcados en esta anualidad.</p>' +
    '</section>';
  return predioPicker + predioInfo + anualidadInfo + '<div id="marqueo-live">' + marqueoLiveHTML(ctx) + '</div>' +
    '<p class="micro-help" style="text-align:left;margin:10px 2px 0">La ruta se traza con la ubicación GPS actual por las <b>vías de comunicación</b> (OpenStreetMap/OSRM) hasta el punto más cercano del rodal; sin conexión se muestra una línea directa de respaldo. El botón <b>Iniciar marqueo</b> se habilita únicamente con el GPS dentro del rodal, igual que en el mapa.</p>';
}

function updateMarqueoLive() {
  if (route.name !== 'marqueo') return;
  const box = $('#marqueo-live');
  if (!box) return;
  box.innerHTML = marqueoLiveHTML(marqueoContext());
}

function openMarqueoRouteMap(predioId, rodalId) {
  const p = getPredio(predioId);
  const r = p && (p.rodales || []).find((x) => x.id === rodalId);
  if (!p || !r) return;
  if (!r.geometria) { toast('El rodal no tiene geometría para mostrar en el mapa'); return; }
  ui.rodalYear = r.anualidad ? String(r.anualidad) : '';
  ui.rodalStatus = 'all';
  ui.rodalQuery = '';
  ui.mapRodal = '';
  ui.mapPredio = '';
  if (sheetOpen) closeSheet();
  go({ name: 'mapa', predioId: p.id, rutaRodalId: r.id });
}

function predioVolumenCardHTML(p) {
  const u = predioUmafor(p);
  const modo = predioVolModo(p);
  const models = u ? sibiforModelsForUMAFOR(u.c) : [];
  const sps = Array.from(new Set(models.map((m) => m.especie)));
  const editor = canManageData();
  const kv = (k, v) => '<div class="kv"><span>' + esc(k) + '</span><strong>' + v + '</strong></div>';
  return '<section class="card vol-calc-card" id="predio-umafor-card" style="margin-top:10px">' +
    '<div class="section-head" style="margin:0 0 6px"><h2>UMAFOR y modelos de volumen</h2><span class="hint" data-vol-modo-actual>' + (modo === 'sibifor' ? 'SiBiFor UMAFOR' : 'Fórmula + coeficiente') + '</span></div>' +
    kv('UMAFOR', u ? 'UMAFOR ' + esc(u.c) + ' · ' + esc(u.n) + (u.e ? ' (' + esc(u.e) + ')' : '') : 'Sin detectar (agrega el límite del predio)') +
    kv('Modelos SiBiFor', u
      ? (models.length ? models.length + ' modelo(s) de volumen · ' + sps.length + ' especie(s): ' + esc(sps.slice(0, 4).join(', ')) + (sps.length > 4 ? '…' : '') : 'Sin modelos capturados para esta UMAFOR')
      : '—') +
    kv('Cálculo del volumen marcado', modo === 'sibifor'
      ? (models.length ? 'Modelos SiBiFor de la UMAFOR por especie capturada (Vf)' : 'Fórmula + coeficiente (sin modelos de la UMAFOR)')
      : 'Fórmula + coeficiente mórfico por grupo') +
    '<div class="row-actions" style="margin-top:8px">' +
      '<button class="btn small' + (modo === 'formula' ? ' primary' : '') + '" data-action="vol-modo" data-modo="formula" data-predio="' + esc(p.id) + '"' + (editor ? '' : ' disabled') + '>Fórmula + coeficiente</button>' +
      '<button class="btn small' + (modo === 'sibifor' ? ' primary' : '') + '" data-action="vol-modo" data-modo="sibifor" data-predio="' + esc(p.id) + '"' + (editor ? '' : ' disabled') + '>Modelos SiBiFor</button>' +
      '<button class="btn small" data-action="nav-guia-sibifor">' + ICON.calc + ' Ver SiBiFor</button>' +
      (editor ? '<button class="btn small" data-action="edit-predio" data-id="' + esc(p.id) + '">' + ICON.edit + ' Editar UMAFOR</button>' : '') +
    '</div>' +
    '<p class="micro-help" style="text-align:left;margin:6px 0 0">El marqueo usa esta configuración; las marcas existentes se recalculan al cambiarla. La fórmula de respaldo es V = (π/4)·(D/100)²·H·f.</p>' +
  '</section>';
}
function viewPredio(p) {
  const ps = predioStats(p);
  const rodales = p.rodales || [];
  const years = predioYearKeys(p);
  if (ui.rodalYear && !years.some((y) => String(y) === String(ui.rodalYear))) ui.rodalYear = '';
  const conGeo = rodales.filter((r) => r.geometria).length;
  const conMarcas = rodales.filter(rodalConDatos).length;
  const auth = authForPredio(p);
  const reportYear = ui.rodalYear || (auth ? authCurrentYear(auth) : p.anualidad);
  const authY = auth ? authYear(auth, reportYear) : null;
  const control = auth ? authControlForYear(auth, p, reportYear) : null;

  const header =
    '<section class="card predio-head">' +
      '<div class="kv"><span>Municipio</span><strong>' + esc(p.municipio || '—') + (p.estado ? ', ' + esc(p.estado) : '') + '</strong></div>' +
      '<div class="kv"><span>Anualidad base</span><strong>' + p.anualidad + '</strong></div>' +
      '<div class="kv"><span>Superficie del predio</span><strong>' + fmt(p.superficieHa, 1) + ' ha</strong></div>' +
      '<div class="kv"><span>Límite del predio</span><strong>' + (p.geometria ? fmt(predioLimitAreaHa(p), 2) + ' ha · ' + esc(limiteFuenteShort(p.limiteFuente || (auth ? 'oficio' : ''))) : 'Sin límite') + '</strong></div>' +
      '<div class="kv"><span>UMAFOR</span><strong>' + (() => { const u = predioUmafor(p); return u ? 'UMAFOR ' + esc(u.c) + ' · ' + esc(u.n) + (u.e ? ' (' + esc(u.e) + ')' : '') : 'Sin detectar'; })() + '</strong></div>' +
      '<div class="kv"><span>Rodales</span><strong>' + rodales.length + ' · ' + years.length + ' anualidad' + (years.length === 1 ? '' : 'es') + '</strong></div>' +
      '<div class="kv"><span>Volumen autorizado</span><strong>' + fmt(ps.aut, 0) + ' m³</strong></div>' +
      '<div class="kv"><span>Existencias reales</span><strong>' + fmt(ps.exist, 0) + ' m³</strong></div>' +
      (authY ? '<div class="kv"><span>Autorizado SEMARNAT ' + esc(reportYear) + '</span><strong>' + fmt(authY.total, 0) + ' m³</strong></div>' : '') +
      '<div class="kv"><span>Volumen marcado</span><strong>' + fmt(ps.vol, 1) + ' m³</strong></div>' +
      '<div class="kv"><span>Árboles marcados</span><strong>' + fmt(ps.n) + '</strong></div>' +
    '</section>' +
    predioVolumenCardHTML(p) +
    predioAuthCard(p, auth, reportYear, authY) +
    predioAuthPolygonTraceHTML(p, auth) +
    predioAnualidadesHTML(p) +
    predioControlCard(p, auth, reportYear, control) +
    '<div class="row-actions" style="margin-top:10px">' +
      '<button class="btn primary" data-action="add-rodal" data-predio="' + p.id + '">' + ICON.plus + ' Nuevo rodal</button>' +
      '<button class="btn" data-action="map-predio" data-id="' + p.id + '">' + ICON.map + (p.geometria ? ' Ver límite en mapa' : ' Ver mapa') + '</button>' +
    '</div>' +
    '<div class="row-actions" style="margin-top:8px">' +
      (canManageData() ? '<button class="btn" data-action="edit-predio" data-id="' + p.id + '">' + ICON.edit + (p.geometria ? ' Editar límite' : ' Agregar límite') + '</button>' : '') +
      '<button class="btn" data-action="import-geo" data-predio="' + p.id + '">' + ICON.upload + ' Importar KML/SHP</button>' +
      '<button class="btn" data-action="open-informe-anualidad" data-predio="' + p.id + '" data-year="' + esc(reportYear) + '">' + ICON.book + ' Reporte de anualidad ' + esc(reportYear) + '</button>' +
    '</div>' +
    '<p class="micro-help" style="text-align:left;margin:8px 2px 0">' +
      conGeo + ' de ' + rodales.length + ' rodales con geometría · ' + conMarcas + ' con marcas · ' +
      'el GPS muestra el rodal al entrar en él.' +
    '</p>';

  const yearOpts = '<option value="">Todas las anualidades</option>' + years.map((y) =>
    '<option value="' + y + '"' + (String(ui.rodalYear) === String(y) ? ' selected' : '') + '>' + y + '</option>'
  ).join('');
  const filters =
    '<div class="rodal-filters">' +
      '<label class="search-field"><span aria-hidden="true">' + ICON.search + '</span>' +
        '<input id="rodal-search" type="search" inputmode="search" placeholder="Buscar rodal por número…" value="' + esc(ui.rodalQuery) + '" aria-label="Buscar rodal"></label>' +
      '<div class="field-row">' +
        '<label class="field compact"><span>Anualidad</span><select id="rodal-year">' + yearOpts + '</select></label>' +
        '<label class="field compact"><span>Estado</span><select id="rodal-status">' +
          '<option value="all"' + (ui.rodalStatus === 'all' ? ' selected' : '') + '>Todos</option>' +
          '<option value="con"' + (ui.rodalStatus === 'con' ? ' selected' : '') + '>Con marcas</option>' +
          '<option value="sin"' + (ui.rodalStatus === 'sin' ? ' selected' : '') + '>Sin marcas</option>' +
          '<option value="sobre"' + (ui.rodalStatus === 'sobre' ? ' selected' : '') + '>Cupo excedido</option>' +
        '</select></label>' +
      '</div>' +
    '</div>';

  return header +
    '<div class="section-head" style="margin-top:20px"><h2>Rodales</h2><span class="hint" id="rodal-count">' + rodales.length + '</span></div>' +
    filters +
    '<div id="rodal-list">' + rodalRowsHTML(p) + '</div>' +
    (canManageData()
      ? '<div class="section foot-actions">' +
          '<button class="btn danger block" data-action="del-predio" data-id="' + p.id + '">' + ICON.trash + ' Eliminar predio</button>' +
        '</div>'
      : '');
}

function rodalYearList(p) {
  return predioYearKeys(p);
}

function rodalMatchesFilters(r) {
  if (!r) return false;
  if (ui.rodalYear && String(r.anualidad) !== String(ui.rodalYear)) return false;
  const st = ui.rodalStatus || 'all';
  if (st === 'con' && !rodalConDatos(r)) return false;
  if (st === 'sin' && rodalConDatos(r)) return false;
  if (st === 'sobre' && !stats(r).sobrepasado) return false;
  const q = normKey(ui.rodalQuery);
  if (q) {
    const hay = normKey(r.numero) + ' ' + normKey('rodal ' + r.numero) + ' ' + normKey(r.nombre || '');
    if (!hay.includes(q)) return false;
  }
  return true;
}

function rodalFiltered(p) {
  const list = (p.rodales || []).filter(rodalMatchesFilters);
  list.sort((a, b) => {
    if (Number(a.anualidad) !== Number(b.anualidad)) return Number(b.anualidad) - Number(a.anualidad);
    return String(a.numero).localeCompare(String(b.numero), 'es', { numeric: true });
  });
  return list;
}

function rodalRowsHTML(p) {
  const list = rodalFiltered(p);
  const total = (p.rodales || []).length;
  const count = document.getElementById('rodal-count');
  if (count) count.textContent = list.length === total ? String(total) : list.length + ' de ' + total;

  if (!list.length) {
    return '<div class="empty"><h3>' + (total ? 'Sin rodales para este filtro' : 'Sin rodales') + '</h3>' +
      '<p>' + (total ? 'Cambia la búsqueda, la anualidad o el estado.' : 'Agrega el primer rodal para empezar a marcar.') + '</p>' +
      (total ? '' : '<button class="btn primary" data-action="add-rodal" data-predio="' + p.id + '">' + ICON.plus + ' Agregar rodal</button>') +
      '</div>';
  }

  let out = '';
  let lastYear = null;
  for (const r of list) {
    if (String(r.anualidad) !== String(lastYear)) {
      lastYear = r.anualidad;
      if (out) out += '</div>';
      out += '<div class="rodal-year-head"><h3>' + (num(lastYear) > 0 ? esc(lastYear) : 'Sin anualidad') + '</h3><span>' +
        fmt(list.filter((x) => String(x.anualidad) === String(lastYear)).length) + ' rodales</span></div><div class="card flush">';
    }
    const s = stats(r);
    const prog = rodalProgramado(r);
    const mqCount = (r.marqueos || []).length;
    const yearTag = num(r.anualidad) && String(r.anualidad) !== String(p.anualidad)
      ? ' <small class="year-tag">' + esc(r.anualidad) + '</small>' : '';
    const manejoTxt = manejoShortText(r);
    out += '<div class="plot-wrap' + (prog ? '' : ' no-prog') + '">' +
      '<button class="plot-item compact' + (prog ? '' : ' no-prog') + '" data-action="open-rodal" data-id="' + r.id + '" data-predio="' + p.id + '">' +
        '<span class="plot-badge">' + esc(r.numero) + '</span>' +
        '<span class="plot-body">' +
          '<span class="plot-name">Rodal ' + esc(r.numero) + yearTag + '</span>' +
          (prog
            ? '<span class="plot-meta">' + fmt(r.superficieHa, 1) + ' ha · ' + fmt(s.aut, 0) + ' m³ aut. · ' + fmt(s.exist, 0) + ' m³ exist. · ' + fmt(r.intensidad, 0) + '% · ' + (mqCount ? mqCount + ' marqueo' + (mqCount === 1 ? '' : 's') : 'sin marqueos') + '</span>' +
              progressBar(s.pct, s.sobrepasado ? 'over' : '') +
              '<span class="plot-meta" style="margin-top:5px">' + fmt(s.vol, 1) + ' m³ marcados (' + fmt(s.pct * 100, 1) + '%) · ' + fmt(s.n) + ' árboles</span>'
            : '<span class="plot-meta">' + fmt(r.superficieHa, 1) + ' ha · ' + (num(r.anualidad) > 0 ? 'Clave ' + esc(r.anualidad) : 'Sin anualidad') + ' · ' + fmt(s.exist, 0) + ' m³ exist.</span>' +
              '<span class="tag muted noprog">No programado para aprovechamiento</span>') +
          (manejoTxt ? '<span class="plot-meta manejo-meta">Manejo: ' + esc(manejoTxt) + '</span>' : '') +
          (r.validacion && r.validacion.estado !== 'dentro' ? '<span class="plot-meta">' + validacionBadge(r.validacion, true) + '</span>' : '') +
        '</span>' +
        '<span class="chev">' + ICON.chev + '</span>' +
      '</button>' +
      (r.geometria
        ? '<button class="plot-map-link" data-action="locate-rodal" data-id="' + r.id + '" data-predio="' + p.id + '" aria-label="Ver rodal ' + esc(r.numero) + ' en el mapa">' + ICON.map + ' Ver en mapa</button>'
        : '') +
    '</div>';
  }
  out += '</div>';
  return out;
}

function predioAuthCard(p, auth, reportYear, authY) {
  if (!auth) {
    const any = visibleAutorizaciones().length;
    return '<section class="card auth-mini" style="margin-top:10px">' +
      '<div class="auth-mini-row"><span class="auth-qr-ico">' + ICON.qr + '</span>' +
        '<div><strong>Autorización SEMARNAT</strong><span>' +
          (any ? 'Hay ' + any + ' autorización' + (any === 1 ? '' : 'es') + ' cargada' + (any === 1 ? '' : 's') + '; vincula la de este predio.' : 'Escanea el QR del oficio para cargar volúmenes, vigencia y condicionantes.') +
        '</span></div>' +
      '</div>' +
      (canManageData()
        ? '<div class="row-actions">' +
            (any ? '<button class="btn" data-action="link-auth" data-predio="' + p.id + '">' + ICON.doc + ' Vincular autorización</button>' : '') +
            '<button class="btn ' + (any ? '' : 'primary') + '" data-action="open-qr" data-predio="' + p.id + '">' + ICON.qr + ' Escanear QR</button>' +
          '</div>'
        : '<p class="micro-help" style="text-align:left;margin:8px 2px 0">Sin autorización vinculada. Solo un administrador o responsable técnico puede cargarla o vincularla.</p>') +
    '</section>';
  }
  const grupos = db.config.grupos.map((g) => {
    const v = authY ? num(authY.byGroup[g.id]) : 0;
    return v > 0 ? '<span class="auth-group"><i class="dot" style="background:' + g.color + '"></i>' + esc(g.nombre) + ' <b>' + fmt(v, 0) + '</b> m³</span>' : '';
  }).filter(Boolean).join('');
  return '<section class="card auth-mini linked" style="margin-top:10px">' +
    '<div class="auth-mini-row"><span class="auth-seal">SEMARNAT</span>' +
      '<div class="auth-mini-body">' +
        '<strong>' + esc(auth.oficio || auth.resolutivoId || 'Autorización') + '</strong>' +
        (auth.oficio && auth.resolutivoId ? '<span class="auth-res">Resolutivo ' + esc(auth.resolutivoId) + '</span>' : '') +
        '<span>Vigencia ' + esc(auth.vigencia || '—') + ' · Turno ' + fmt(auth.turno) + ' años · Ciclo ' + fmt(auth.cicloCorta) + ' años</span>' +
        (authY ? '<span class="auth-year">Clave ' + esc(authY.clave || authY.year) + (authY.inicio ? ' · ' + esc(authY.inicio) + ' – ' + esc(authY.fin) : '') + ': <b>' + fmt(authY.total, 0) + ' m³</b> autorizados' + (authY.superficieHa ? ' en ' + fmt(authY.superficieHa, 2) + ' ha' : '') + '</span>' : '') +
        (grupos ? '<div class="auth-groups">' + grupos + '</div>' : '') +
      '</div>' +
    '</div>' +
    '<div class="row-actions">' +
      (authGeometry(auth) ? '<button class="btn small" data-action="auth-map" data-id="' + auth.id + '">' + ICON.map + ' Mapa</button>' : '') +
      (authGeometry(auth) ? '<button class="btn small" data-action="validate-rodales" data-predio="' + p.id + '">' + ICON.check + ' Validar rodales</button>' : '') +
      '<button class="btn small" data-action="open-autorizacion" data-id="' + auth.id + '">' + ICON.doc + ' Ver autorización</button>' +
      (canManageData() ? '<button class="btn small" data-action="open-qr" data-predio="' + p.id + '" data-mode="pdf">' + ICON.up + ' Reimportar oficio</button>' : '') +
      '<button class="btn small" data-action="download-auth-sql" data-id="' + auth.id + '">' + ICON.down + ' SQL</button>' +
    '</div>' +
  '</section>';
}

/* Polígono autorizado y origen/trazabilidad del oficio dentro del resumen del
   predio, inmediatamente después de la tarjeta de autorización. */
function predioAuthPolygonTraceHTML(p, auth) {
  if (!auth) return '';
  const geom = authGeometry(auth);
  const geoHa = geom ? authAreaHa(auth) : 0;
  const kvRow = (k, v) => '<div class="kv"><span>' + esc(k) + '</span><b>' + esc(v || '—') + '</b></div>';
  const origen = auth.origen === 'qr' ? 'QR del oficio'
    : auth.origen === 'pdf' ? 'PDF del oficio'
    : auth.origen === 'texto' ? 'Texto pegado' : 'Captura manual';
  return '<div class="section-head" style="margin-top:18px"><h2>Polígono autorizado</h2>' +
      '<span class="hint">' + (geom ? 'UTM ' + esc(auth.zonaUtm || 13) + 'N → WGS84' : 'sin vértices') + '</span></div>' +
    (geom
      ? '<section class="card" id="predio-poligono-autorizado">' +
          '<div class="auth-kv-grid">' +
            kvRow('Superficie del polígono', fmt(geoHa, 2) + ' ha') +
            kvRow('Superficie oficial', auth.superficieTotalHa ? fmt(auth.superficieTotalHa, 2) + ' ha' : '—') +
            kvRow('Vértices', String((auth.vertices || []).length)) +
            kvRow('Datum / zona', (auth.datum || 'WGS84') + ' · UTM ' + (auth.zonaUtm || 13) + 'N') +
          '</div>' +
          '<div class="row-actions" style="margin-top:10px">' +
            '<button class="btn primary" data-action="auth-map" data-id="' + auth.id + '">' + ICON.map + ' Ver en el mapa</button>' +
            '<button class="btn" data-action="auth-kml" data-id="' + auth.id + '">' + ICON.down + ' Descargar KML</button>' +
            '<button class="btn" data-action="auth-tiles" data-id="' + auth.id + '">' + ICON.sat + ' Mapas del área</button>' +
          '</div>' +
        '</section>'
      : '<section class="card" id="predio-poligono-autorizado"><p class="hint-text">El oficio no contiene vértices legibles. Puedes capturarlos al editar la autorización o importar el polígono como rodal.</p></section>') +
    '<div class="section-head" style="margin-top:18px"><h2>Origen y trazabilidad</h2></div>' +
    '<section class="card" id="predio-origen-trazabilidad">' +
      '<div class="auth-kv-grid">' +
        kvRow('Origen', origen) +
        kvRow('Resolutivo', auth.resolutivoId) +
        kvRow('Fecha de carga', auth.fechaCarga || auth.creado) +
        kvRow('Vértices', String((auth.vertices || []).length)) +
      '</div>' +
      (auth.observaciones ? '<p class="hint-text" style="margin:10px 0 0">' + esc(auth.observaciones) + '</p>' : '') +
    '</section>';
}

/* Control de volumen de la clave seleccionada en la ficha del predio:
   asignado a rodales y marcado contra lo autorizado por periodo y grupo. */
function predioControlCard(p, auth, reportYear, control) {
  if (!auth || !control) return '';
  if (!(control.auth.total > 0) && !(control.assignedTotal > 0) && !(control.markedTotal > 0)) return '';
  return '<section class="card control-card" style="margin-top:10px">' +
    '<div class="section-head"><h2>Control de la clave ' + esc(reportYear) + '</h2>' +
      authControlBadge(control) + '</div>' +
    '<p class="micro-help" style="text-align:left;margin:0 0 8px">Autorizado del periodo contra la suma capturada en los rodales de esta clave y el volumen marcado por grupo de especie.</p>' +
    authControlTableHTML(control) +
    authControlSpeciesHTML(control, { note: true }) +
    authControlNoteHTML(control) +
  '</section>';
}

/* Tabla resumen por anualidad (oficio vs. rodales importados). Cada fila se
   expande al tocarla para mostrar el resumen de cada rodal de esa clave. */
function anualidadGroupStatus(g) {
  if (!g.auth && !g.assigned && !g.marked) return '';
  if (!g.auth) return { label: 'Sin cupo', cls: 'warn' };
  if (g.overAssigned) return { label: 'Asignado excedido', cls: 'bad' };
  if (g.overMarked) return { label: 'Marcado excedido', cls: 'bad' };
  if (g.assigned <= 0) return { label: 'Sin asignar', cls: 'warn' };
  if (g.shortfall > 0) return { label: 'Faltan ' + fmt(g.shortfall, 0) + ' m³', cls: 'warn' };
  return { label: 'Completo', cls: 'ok' };
}

function predioAnualidadesBodyHTML(p) {
  const years = predioSummaryYears(p);
  if (!years.length) return '';
  const rows = years.map((y) => {
    const sm = predioAnualidadSummary(p, y);
    const open = String(ui.anualidadOpen) === String(y);
    const label = y > 0 ? esc(y) : 'Sin anualidad';
    const period = sm.authY && (sm.authInicio || sm.authFin)
      ? esc(sm.authInicio || '—') + ' – ' + esc(sm.authFin || '—')
      : '—';
    const diffCls = !sm.authY ? 'muted' : (sm.over ? 'bad' : (sm.shortfall > 0 ? 'warn' : 'ok'));
    const diffTxt = !sm.authY ? '—'
      : (sm.over ? '+' + fmt(sm.assigned - sm.authTotal, 0) + ' excede'
        : (sm.shortfall > 0 ? '−' + fmt(sm.shortfall, 0) + ' falta' : '0'));
    let html = '<tr class="anualidad-row' + (open ? ' open' : '') + '" data-action="toggle-anualidad" data-year="' + sm.year + '" aria-expanded="' + (open ? 'true' : 'false') + '" tabindex="0">' +
      '<td><span class="anualidad-toggle"><span class="anualidad-chev" aria-hidden="true">' + ICON.chev + '</span><b>' + label + '</b></span></td>' +
      '<td>' + period + '</td>' +
      '<td class="num">' + (sm.authY ? '<b>' + fmt(sm.authTotal, 0) + '</b>' : '—') + '</td>' +
      '<td class="num">' + (sm.authY && sm.authSup ? fmt(sm.authSup, 2) : '—') + '</td>' +
      '<td class="num">' + fmt(sm.rodales.length) + '</td>' +
      '<td class="num">' + fmt(sm.rodalSup, 2) + '</td>' +
      '<td class="num">' + fmt(sm.assigned, 0) + '</td>' +
      '<td class="num"><span class="anualidad-diff ' + diffCls + '">' + diffTxt + '</span></td>' +
      '<td class="num">' + fmt(sm.marked, 1) + '</td>' +
      '<td><span class="tag ' + sm.statusClass + '">' + esc(sm.statusLabel) + '</span></td>' +
      '<td>' + (sm.year > 0 && sm.species && sm.species.length
        ? sm.species.map((sp) => '<span class="tag" style="margin:1px 2px 1px 0' + (sp.auth > 0 ? '' : ';opacity:.55') + '" title="' + esc('Oficio ' + fmt(sp.auth, 2) + ' m³ · marcado ' + fmt(sp.marked, 2) + ' m³') + '">' + esc(sp.nombre) + '</span>').join(' ')
        : '—') + '</td>' +
    '</tr>';
    if (open) {
      const groupChips = sm.groups.map((g) => {
        const st = anualidadGroupStatus(g);
        if (!st) return '';
        return '<span class="anualidad-group-chip">' +
          '<i class="dot" style="background:' + esc(g.color) + '"></i>' +
          '<b>' + esc(g.nombre) + '</b> Oficio ' + fmt(g.auth, 0) +
          ' · Asignado ' + fmt(g.assigned, 0) +
          ' · Marcado ' + fmt(g.marked, 0) +
          ' <em class="' + st.cls + '">' + esc(st.label) + '</em></span>';
      }).filter(Boolean).join('');
      const rodalRows = sm.rodales.map((r) => {
        const s = stats(r);
        const prog = rodalProgramado(r);
        const state = prog
          ? (s.sobrepasado ? '<span class="tag bad">Cupo excedido</span>'
            : (s.n ? '<span class="tag ok">Con marcas</span>' : '<span class="tag muted">Sin marcas</span>'))
          : '<span class="tag muted">No programado</span>';
        return '<tr>' +
          '<td><b>' + esc(r.numero) + '</b>' + (r.nombre ? ' <span class="muted">' + esc(r.nombre) + '</span>' : '') + '</td>' +
          '<td class="num">' + fmt(r.superficieHa, 2) + '</td>' +
          '<td class="num">' + fmt(s.aut, 0) + '</td>' +
          '<td class="num">' + fmt(s.exist, 0) + '</td>' +
          '<td class="num">' + fmt(s.vol, 1) + '</td>' +
          '<td class="num">' + fmt(s.n) + '</td>' +
          '<td class="num">' + fmt(s.pct * 100, 1) + ' %</td>' +
          '<td>' + state + '</td>' +
          '<td><button class="btn small" data-action="open-rodal" data-id="' + esc(r.id) + '" data-predio="' + esc(p.id) + '">Abrir</button></td>' +
        '</tr>';
      }).join('');
      const totalPct = sm.assigned > 0 ? sm.marked / sm.assigned : 0;
      html += '<tr class="anualidad-detail"><td colspan="11">' +
        '<div class="anualidad-detail-head">' +
          '<strong>Resumen de rodales · ' + label + '</strong>' +
          '<span>' + sm.rodales.length + ' rodal' + (sm.rodales.length === 1 ? '' : 'es') +
            (sm.authY ? ' · Oficio ' + fmt(sm.authTotal, 0) + ' m³ · Rodales ' + fmt(sm.assigned, 0) + ' m³ · Diferencia ' + diffTxt : '') + '</span>' +
        '</div>' +
        (groupChips ? '<div class="anualidad-groups">' + groupChips + '</div>' : '') +
        (sm.authY ? authControlNoteHTML(sm.control) : '') +
        (sm.authY && sm.species && sm.species.length ? authControlSpeciesHTML({ species: sm.species, speciesLegacy: sm.speciesLegacy }, { note: true }) : '') +
        '<div class="auth-table-wrap"><table class="auth-table anualidad-detail-table">' +
          '<thead><tr><th>Rodal</th><th class="num">Superficie (ha)</th><th class="num">Autorizado (m³)</th><th class="num">Existencias (m³)</th><th class="num">Marcado (m³)</th><th class="num">Árboles</th><th class="num">% cupo</th><th>Estado</th><th></th></tr></thead>' +
          '<tbody>' +
            (rodalRows || '<tr><td colspan="9" class="muted">Sin rodales importados para esta anualidad.</td></tr>') +
            (sm.rodales.length
              ? '<tr class="auth-total-row"><td><b>Total anualidad</b></td>' +
                  '<td class="num"><b>' + fmt(sm.rodalSup, 2) + '</b></td>' +
                  '<td class="num"><b>' + fmt(sm.assigned, 0) + '</b></td>' +
                  '<td class="num"><b>' + fmt(sm.exist, 0) + '</b></td>' +
                  '<td class="num"><b>' + fmt(sm.marked, 1) + '</b></td>' +
                  '<td class="num"><b>' + fmt(sm.trees) + '</b></td>' +
                  '<td class="num"><b>' + fmt(totalPct * 100, 1) + ' %</b></td>' +
                  '<td colspan="2"></td></tr>'
              : '') +
          '</tbody></table></div>' +
      '</td></tr>';
    }
    return html;
  }).join('');
  return '<p class="micro-help" style="text-align:left;margin:0 0 8px">Compara el volumen y la superficie del oficio SEMARNAT con los rodales importados en cada clave. La columna <b>Especies del oficio</b> muestra las Especies del campo Especie de cada anualidad; toca una anualidad para ver el control por Especie y el resumen de cada rodal.</p>' +
    '<div class="auth-table-wrap"><table class="auth-table anualidad-table">' +
      '<thead><tr><th>Anualidad</th><th>Periodo</th><th class="num">Oficio (m³)</th><th class="num">Oficio (ha)</th><th class="num">Rodales</th><th class="num">Sup. rodales (ha)</th><th class="num">Asignado (m³)</th><th class="num">Diferencia</th><th class="num">Marcado (m³)</th><th>Estado</th><th>Especies del oficio</th></tr></thead>' +
      '<tbody>' + rows + '</tbody></table></div>' +
    '<div class="row-actions" style="margin-top:10px">' +
      '<button class="btn small" data-action="open-informe-anualidades" data-predio="' + esc(p.id) + '">' + ICON.book + ' Reporte comparativo por anualidad</button>' +
    '</div>';
}

function predioAnualidadesHTML(p) {
  const auth = p ? authForPredio(p) : null;
  if (!p || (!auth && !(p.rodales || []).length)) return '';
  const years = predioSummaryYears(p);
  if (!years.length) return '';
  const totalOficio = sum((auth && auth.anualidades) || [], (x) => num(x.volumenM3));
  return '<div class="section-head" style="margin-top:18px"><h2>Resumen por anualidad</h2><span class="hint">Oficio vs. rodales importados' + (totalOficio > 0 ? ' · Total del oficio: ' + fmt(totalOficio, 0) + ' m³' : '') + '</span></div>' +
    '<section class="card anualidad-card" id="anualidad-summary">' +
      '<div id="anualidad-summary-body">' + predioAnualidadesBodyHTML(p) + '</div>' +
    '</section>';
}

function openAnualidadesSheet(predioId) {
  const p = getPredio(predioId);
  if (!p) return;
  openSheet(
    sheetHead('Resumen por anualidad', 'Oficio SEMARNAT vs. rodales importados · toca una anualidad para ver cada rodal') +
    '<div id="anualidad-sheet-body">' + predioAnualidadesBodyHTML(p) + '</div>' +
    '<div class="sheet-actions" style="margin-top:10px"><button type="button" class="btn" data-action="close-sheet">Cerrar</button></div>'
  );
}

function refreshAnualidadSummary() {
  const body = document.getElementById('anualidad-summary-body');
  const sheetBody = document.getElementById('anualidad-sheet-body');
  if (!body && !sheetBody) return;
  let p = null;
  if (sheetBody) {
    const btn = sheetBody.querySelector('[data-predio]');
    p = btn ? getPredio(btn.dataset.predio) : null;
    if (!p && route.name === 'predio') p = getPredio(route.id);
  } else if (route.name === 'predio') {
    p = getPredio(route.id);
  }
  if (!p) return;
  const html = predioAnualidadesBodyHTML(p);
  if (body) body.innerHTML = html;
  if (sheetBody) sheetBody.innerHTML = html;
}

function updateRodalList() {
  if (route.name !== 'predio') return;
  const p = getPredio(route.id);
  const wrap = document.getElementById('rodal-list');
  if (!p || !wrap) return;
  wrap.innerHTML = rodalRowsHTML(p);
}

function viewAutorizacion(a) {
  const p = predioForAuth(a);
  const years = authYears(a).sort((x, y) => y - x);
  const now = new Date().getFullYear();
  const kvRow = (k, v) => '<div class="kv"><span>' + esc(k) + '</span><b>' + esc(v || '—') + '</b></div>';
  const areas = a.areasProteccion || {};
  const geom = authGeometry(a);
  const geoHa = geom ? authAreaHa(a) : 0;
  const areaRows = [
    ['fauna', 'Áreas de protección a fauna'],
    ['riberena', 'Franjas protectoras de vegetación ribereña'],
    ['caminos', 'Franjas protectoras de caminos'],
    ['conservacionSuelo', 'Áreas de conservación al suelo']
  ].filter(([k]) => num(areas[k]) > 0)
    .map(([k, lab]) => kvRow(lab, fmt(areas[k], 2) + ' ha')).join('');

  let annualityRows = '';
  let total = 0;
  const controlByYear = [];
  for (const y of years) {
    const ay = authYear(a, y);
    total += ay.total;
    const isNow = Number(y) === now;
    const ctl = p ? authControlForYear(a, p, y) : null;
    if (ctl) controlByYear.push({ y, ctl });
    const numAnualidad = ay.rows.length ? ay.rows[0].anualidad : '—';
    annualityRows += '<tr class="auth-year-row' + (isNow ? ' current' : '') + '">' +
      '<td><b>' + esc(y) + '</b>' + (isNow ? ' <span class="tag">actual</span>' : '') + '</td>' +
      '<td>' + esc(numAnualidad) + '</td>' +
      '<td>' + esc(ay.inicio || '—') + ' – ' + esc(ay.fin || '—') + '</td>' +
      '<td class="num">' + (ay.superficieHa ? fmt(ay.superficieHa, 2) : '—') + '</td>' +
      '<td class="num"><b>' + fmt(ay.total, 0) + '</b></td>' +
      '<td>' + (ctl ? authControlBadge(ctl) : '—') + '</td>' +
    '</tr>';
    for (const row of ay.rows) {
      annualityRows += '<tr class="auth-species-row">' +
        '<td></td><td></td><td>' + esc(row.especie || '—') + '</td>' +
        '<td class="num">' + (row.superficieHa ? fmt(row.superficieHa, 2) : '—') + '</td>' +
        '<td class="num">' + fmt(row.volumenM3, 0) + '</td><td></td>' +
      '</tr>';
    }
  }
  const controlSections = controlByYear.map(({ y, ctl }) =>
    '<div class="control-key">' +
      '<div class="section-head" style="margin-top:14px"><h2>Clave ' + esc(y) + '</h2>' + authControlBadge(ctl) + '</div>' +
      authControlTableHTML(ctl) +
      authControlSpeciesHTML(ctl) +
      authControlNoteHTML(ctl) +
    '</div>'
  ).join('');

  const especies = (a.especies || []).map((x) => '<span class="tag">' + esc(x) + '</span>').join(' ');
  const especiesAnualidad = authEspecieNames(a).map((x) => '<span class="tag">' + esc(x) + '</span>').join(' ');
  const normas = (a.normas || []).map((x) => '<span class="tag norm">' + esc(x) + '</span>').join(' ');

  return '' +
    '<section class="card auth-hero">' +
      '<div class="auth-hero-top">' +
        '<span class="auth-seal big">SEMARNAT</span>' +
        '<div><h2>' + esc(a.predio || 'Autorización forestal') + '</h2>' +
          '<p>' + esc(a.resolutivoId || a.oficio || 'Resolutivo') + '</p></div>' +
      '</div>' +
      '<div class="auth-hero-grid">' +
        kvRow('Oficio', a.oficio) +
        kvRow('Bitácora', a.bitacora) +
        kvRow('Fecha del oficio', a.fecha || a.fechaOficio) +
        kvRow('Vigencia', a.vigencia) +
        kvRow('Municipio', a.municipio) +
        kvRow('Estado', a.estado) +
        kvRow('Datum', a.datum) +
        kvRow('Predio vinculado', p ? p.nombre : 'Sin vincular') +
      '</div>' +
      '<div class="row-actions" style="margin-top:10px">' +
        (p
          ? '<button class="btn primary" data-action="nav-predio" data-id="' + p.id + '">' + ICON.tree + ' Abrir predio</button>'
          : (canManageData()
              ? '<button class="btn primary" data-action="link-auth-predio" data-id="' + a.id + '">' + ICON.tree + ' Vincular o crear predio</button>'
              : '<span class="micro-help">Sin predio vinculado · solo un administrador o responsable técnico puede vincularlo</span>')) +
        '<button class="btn" data-action="download-auth-sql" data-id="' + a.id + '">' + ICON.down + ' Descargar SQL</button>' +
      '</div>' +
      (a.url ? '<p class="micro-help" style="text-align:left;margin:8px 2px 0">QR: <a href="' + esc(a.url) + '" target="_blank" rel="noopener">' + esc(a.url) + '</a></p>' : '') +
    '</section>' +

    '<div class="section-head" style="margin-top:18px"><h2>Superficies y volumen</h2><span class="hint">' + fmt(total, 0) + ' m³ en ' + years.length + ' anualidades</span></div>' +
    '<section class="card">' +
      '<div class="auth-kv-grid">' +
        kvRow('Superficie total', fmt(a.superficieTotalHa, 2) + ' ha') +
        kvRow('Superficie forestal', fmt(a.superficieForestalHa, 2) + ' ha') +
        kvRow('Superficie a aprovechar', fmt(a.superficieAprovecharHa, 2) + ' ha') +
        kvRow('Superficie a intervenir', fmt(a.superficieIntervenirHa, 2) + ' ha') +
        kvRow('Volumen total autorizado', fmt(a.volumenTotalM3, 0) + ' m³') +
        kvRow('Titular', a.titular) +
      '</div>' +
    '</section>' +

    '<div class="section-head" style="margin-top:18px"><h2>Volúmenes por anualidad</h2><span class="hint">Clave por año de inicio y especie</span></div>' +
    '<section class="card flush auth-table-wrap">' +
      '<table class="auth-table"><thead><tr><th>Clave</th><th>Anualidad</th><th>Periodo</th><th class="num">Superficie (ha)</th><th class="num">Volumen (m³)</th><th>Control</th></tr></thead><tbody>' +
        (annualityRows || '<tr><td colspan="6">Sin anualidades capturadas</td></tr>') +
      '</tbody></table>' +
    '</section>' +

    (controlSections
      ? '<div class="section-head" style="margin-top:18px"><h2>Control de anualidades' + (p ? ' · ' + esc(p.nombre) : '') + '</h2><span class="hint">Asignado y marcado contra el periodo</span></div>' +
        '<section class="card control-card">' +
          (p ? controlSections : '<p class="hint-text">Vincula un predio para comparar el volumen de sus rodales con el autorizado.</p>') +
        '</section>'
      : '') +

    '<div class="section-head" style="margin-top:18px"><h2>Manejo y marqueo</h2></div>' +
    '<section class="card">' +
      '<div class="auth-kv-grid">' +
        kvRow('Turno', fmt(a.turno) + ' años') +
        kvRow('Ciclo de corta', fmt(a.cicloCorta) + ' años') +
        kvRow('Sistema silvícola', a.sistemaSilvicola) +
        kvRow('Método de manejo', a.metodo) +
        kvRow('Responsable técnico', a.responsable) +
        kvRow('Registro forestal', a.registroForestal) +
        kvRow('Marqueo', [a.martillo, a.monograma].filter(Boolean).join(' · ')) +
        kvRow('Código de identificación', a.codigoIdentificacion) +
      '</div>' +
    '</section>' +

    (especies || especiesAnualidad || normas
      ? '<div class="section-head" style="margin-top:18px"><h2>Especies y normas</h2></div>' +
        '<section class="card">' +
          (especies ? '<div class="auth-tags"><span class="auth-tags-label">Especies del oficio</span>' + especies + '</div>' : '') +
          (especiesAnualidad ? '<div class="auth-tags" style="margin-top:10px"><span class="auth-tags-label">Campo Especie (anualidades)</span>' + especiesAnualidad + '</div>' : '') +
          (normas ? '<div class="auth-tags" style="margin-top:10px"><span class="auth-tags-label">NOM</span>' + normas + '</div>' : '') +
        '</section>'
      : '') +

    (areaRows
      ? '<div class="section-head" style="margin-top:18px"><h2>Áreas segregadas</h2></div>' +
        '<section class="card"><div class="auth-kv-grid">' + areaRows + '</div></section>'
      : '') +

    '<div class="section-head" style="margin-top:18px"><h2>Polígono autorizado</h2>' +
      '<span class="hint">' + (geom ? 'UTM ' + esc(a.zonaUtm || 13) + 'N → WGS84' : 'sin vértices') + '</span></div>' +
    (geom
      ? '<section class="card">' +
          '<div class="auth-kv-grid">' +
            kvRow('Superficie del polígono', fmt(geoHa, 2) + ' ha') +
            kvRow('Superficie oficial', a.superficieTotalHa ? fmt(a.superficieTotalHa, 2) + ' ha' : '—') +
            kvRow('Vértices', String((a.vertices || []).length)) +
            kvRow('Datum / zona', (a.datum || 'WGS84') + ' · UTM ' + esc(a.zonaUtm || 13) + 'N') +
          '</div>' +
          '<div class="row-actions" style="margin-top:10px">' +
            '<button class="btn primary" data-action="auth-map" data-id="' + a.id + '">' + ICON.map + ' Ver en el mapa</button>' +
            '<button class="btn" data-action="auth-kml" data-id="' + a.id + '">' + ICON.down + ' Descargar KML</button>' +
            '<button class="btn" data-action="auth-tiles" data-id="' + a.id + '">' + ICON.sat + ' Mapas del área</button>' +
          '</div>' +
        '</section>'
      : '<section class="card"><p class="hint-text">El oficio no contiene vértices legibles. Puedes capturarlos al editar la autorización o importar el polígono como rodal.</p></section>') +

    '<div class="section-head" style="margin-top:18px"><h2>Origen y trazabilidad</h2></div>' +
    '<section class="card">' +
      '<div class="auth-kv-grid">' +
        kvRow('Origen', a.origen === 'qr' ? 'QR del oficio' : a.origen === 'pdf' ? 'PDF del oficio' : a.origen === 'texto' ? 'Texto pegado' : 'Captura manual') +
        kvRow('Resolutivo', a.resolutivoId) +
        kvRow('Fecha de carga', a.fechaCarga || a.creado) +
        kvRow('Vértices', String((a.vertices || []).length)) +
      '</div>' +
      (a.observaciones ? '<p class="hint-text" style="margin:10px 0 0">' + esc(a.observaciones) + '</p>' : '') +
    '</section>' +

    (canManageData()
      ? '<div class="row-actions" style="margin-top:14px">' +
          '<button class="btn" data-action="edit-autorizacion" data-id="' + a.id + '">' + ICON.edit + ' Editar datos</button>' +
          '<button class="btn danger" data-action="delete-autorizacion" data-id="' + a.id + '">' + ICON.trash + ' Eliminar</button>' +
        '</div>'
      : '') +

    (a.texto
      ? '<details class="card auth-fulltext" style="margin-top:14px"><summary>Texto completo del oficio</summary><pre>' + esc(a.texto) + '</pre></details>'
      : '');
}

function viewRodal(p, r) {
  const scope = ui.verTodos ? null : (r.activoMarqueo || null);
  const s = stats(r, scope);
  const noprog = !rodalProgramado(r);
  const tabs = [
    ['marqueo', 'Marqueo'],
    ['resumen', 'Resumen'],
    ['marqueos', 'Marqueos'],
    ['fauna', 'Fauna'],
    ['sanidad', 'Sanidad']
  ].map(([id, label]) =>
    '<button role="tab" data-action="tab" data-tab="' + id + '" aria-selected="' + (ui.tab === id) + '">' + label + '</button>'
  ).join('');

  let body = '';
  if (ui.tab === 'marqueo') body = tabMarqueo(p, r, s);
  else if (ui.tab === 'resumen') body = tabResumen(p, r, s);
  else if (ui.tab === 'marqueos') body = tabMarqueos(p, r);
  else if (ui.tab === 'sanidad') body = tabSanidad(p, r, s);
  else body = tabFauna(p, r, s);

  return '<div class="segmented five" role="tablist">' + tabs + '</div>' +
    (ui.tab === 'marqueo' ? '' : manejoRodalCardHTML(p, r)) + marqueoBar(p, r) +
    (noprog ? noprogBanner(r) : '') +
    (r.observaciones ? '<div class="auth-note" style="margin-bottom:10px"><b>Observación:</b> ' + esc(r.observaciones).replace(/\n/g, '<br>') + '</div>' : '') +
    body;
}

/* Aviso visible en la ficha y en la lista para rodales que no se pueden marcar. */
function noprogBanner(r) {
  return '<div class="auth-note noprog-note" id="rodal-no-programado" role="status">' +
    '<span class="noprog-ico" aria-hidden="true">' + ICON.info + '</span>' +
    '<div><b>No programado para aprovechamiento</b>' +
      '<p>' + esc(noProgramadoMSG(r).replace('No programado para aprovechamiento: ', '')) + '</p></div>' +
    '</div>';
}

/* Barra de contexto del marqueo parcial activo. */
function marqueoBar(p, r) {
  if (!rodalProgramado(r)) return '';
  const mqs = r.marqueos || [];
  const active = marqueoById(r, r.activoMarqueo);
  const all = stats(r);
  const opts = ['<option value="">Todo el rodal · ' + fmt(all.n) + ' marcas · ' + fmt(all.vol, 2) + ' m³</option>']
    .concat(mqs.map((m) => {
      const st = stats(r, m.id);
      const sel = (!ui.verTodos && m.id === r.activoMarqueo) ? ' selected' : '';
      return '<option value="' + esc(m.id) + '"' + sel + '>' + esc(m.nombre) + ' · ' + fmt(st.n) + ' marcas · ' + fmt(st.vol, 2) + ' m³' + (marqueoModo(m) === 'resumen' ? ' · Resumen de libreta' : '') + (m.estado === 'cerrado' ? ' · cerrado' : '') + '</option>';
    })).join('');

  const label = ui.verTodos ? 'Viendo todo el rodal' : (active ? 'Marqueo activo' : 'Sin marqueo parcial');
  return '<section class="mq-bar' + (ui.verTodos ? ' all' : '') + '">' +
    '<div class="mq-bar-head">' +
      '<span class="mq-label">' + esc(label) + '</span>' +
      '<div class="mq-actions">' +
        '<button class="link-btn" data-action="add-marqueo" data-predio="' + p.id + '" data-id="' + r.id + '">+ Nuevo marqueo</button>' +
        '<button class="link-btn" data-action="tab" data-tab="marqueos">Gestionar</button>' +
      '</div>' +
    '</div>' +
    '<select id="mq-select" class="mq-select" aria-label="Elegir marqueo parcial">' + opts + '</select>' +
    (active && !ui.verTodos
      ? '<div class="mq-meta"><span class="tag ' + (active.estado === 'cerrado' ? 'tag-closed' : 'tag-open') + '">' + (active.estado === 'cerrado' ? 'Cerrado' : 'En captura') + '</span>' +
        (marqueoModo(active) === 'resumen' ? '<span class="tag muted">Resumen de libreta</span>' : '') +
        (active.folio ? '<span class="micro-help">Folio ' + esc(active.folio) + '</span>' : '') +
        '<span class="micro-help">' + fmt(stats(r, active.id).n) + ' de ' + fmt(all.totalN) + ' marcas del rodal</span></div>'
      : '') +
    '</section>';
}

/* ---------------- marqueo ---------------- */
function volCalcInfo(p, grupo, especie) {
  const g = grupoById(grupo || (especie ? authSpeciesGroup(especie) : 'pino'));
  const u = predioUmafor(p);
  const modo = predioVolModo(p);
  if (modo === 'sibifor') {
    const m = sibiforVolumeModelFor(p, g.id, especie);
    if (m) {
      return {
        source: 'sibifor', model: m,
        text: m.especie + ' · ' + sibiforVolTipoLabel(m) + ' · UMAFOR ' + m.umafor
      };
    }
    const models = u ? sibiforModelsForUMAFOR(u.c) : [];
    return {
      source: 'formula', model: null,
      text: 'Sin modelo para ' + (especie || g.nombre) + (models.length ? '; respaldo fórmula + coeficiente' : ' (sin modelos SiBiFor de la UMAFOR)') +
        ' · fórmula + coeficiente ' + g.coef
    };
  }
  return { source: 'formula', model: null, text: 'Fórmula + coeficiente · ' + g.nombre + ' f = ' + g.coef };
}
function marqueoVolCardHTML(p, r, grupo, spSel) {
  const u = predioUmafor(p);
  const modo = predioVolModo(p);
  const models = u ? sibiforModelsForUMAFOR(u.c) : [];
  const info = volCalcInfo(p, grupo.id, spSel ? spSel.nombre : '');
  const editor = canManageData();
  return '<section class="card vol-calc-card" id="marqueo-vol-card">' +
    '<div class="section-head" style="margin:0 0 6px"><h2>Cálculo de volumen</h2><span class="hint" data-vol-modo-actual>' + (modo === 'sibifor' ? 'SiBiFor UMAFOR' : 'Fórmula + coeficiente') + '</span></div>' +
    '<div class="kv"><span>UMAFOR del predio</span><strong data-vol-umafor>' + (u ? 'UMAFOR ' + esc(u.c) + ' · ' + esc(u.n) + (u.e ? ' (' + esc(u.e) + ')' : '') : 'Sin identificar (agrega el límite del predio)') + '</strong></div>' +
    '<div class="kv"><span>Modelos SiBiFor de la UMAFOR</span><strong data-vol-models>' + (u ? (models.length ? models.length + ' modelo(s) de volumen' : 'Sin modelos capturados') : '—') + '</strong></div>' +
    '<div class="kv"><span>Modelo para ' + esc(spSel ? spSel.nombre : grupo.nombre) + '</span><strong data-vol-model-status>' + esc(info.text) + '</strong></div>' +
    '<div class="row-actions" style="margin-top:8px">' +
      '<button class="btn small' + (modo === 'formula' ? ' primary' : '') + '" data-action="vol-modo" data-modo="formula" data-predio="' + esc(p.id) + '"' + (editor ? '' : ' disabled') + '>Fórmula + coeficiente</button>' +
      '<button class="btn small' + (modo === 'sibifor' ? ' primary' : '') + '" data-action="vol-modo" data-modo="sibifor" data-predio="' + esc(p.id) + '"' + (editor ? '' : ' disabled') + '>Modelos SiBiFor</button>' +
      '<button class="btn small" data-action="nav-guia-sibifor">Ver SiBiFor</button>' +
    '</div>' +
    '<p class="micro-help" style="text-align:left;margin:6px 0 0">' + (modo === 'sibifor'
      ? 'El volumen de cada árbol se calcula con el modelo de la UMAFOR y la especie capturada (Vf de fuste; si no hay Vf, Vta). Si la especie no tiene modelo, se usa la fórmula con el coeficiente del grupo.'
      : 'El volumen usa V = (π/4)·(D/100)²·H·f con el coeficiente mórfico del grupo. Cambia a Modelos SiBiFor para usar las ecuaciones de la UMAFOR.') +
    '</p>' +
  '</section>';
}
function tabMarqueo(p, r, s) {
  const cfg = db.config;
  const activeMq = marqueoById(r, r.activoMarqueo);
  const modo = activeMq ? marqueoModo(activeMq) : 'arbol';
  const spDefs = authSpeciesOptions(p, r.anualidad);
  const useSp = spDefs.length > 0;
  const spSel = useSp ? marqueoSpeciesSelection(p, r) : null;
  const spMarked = useSp ? rodalEspecieStats(r, p, ui.verTodos ? null : (r.activoMarqueo || null)) : null;
  const grupo = (spSel ? cfg.grupos.find((g) => g.id === spSel.grupo) : cfg.grupos.find((g) => g.id === ui.grupo)) || cfg.grupos[0];
  const gha = r.geometria ? round(areaHa(r.geometria), 2) : 0;
  const geoHTML =
    '<div class="geo-strip">' +
      '<span class="geo-ico">' + ICON.map + '</span>' +
      '<span class="geo-info"><b>' + (r.geometria ? 'Rodal georreferenciado' : 'Sin geometría') + '</b>' +
        '<span>' + (r.geometria ? fmt(gha, 1) + ' ha · GPS y satélite disponibles' : 'Ubica el polígono para usar GPS y mapa satelital') + '</span>' +
      '</span>' +
      '<button class="btn small" data-action="map-rodal" data-id="' + r.id + '" data-predio="' + p.id + '">' + ICON.map + (r.geometria ? ' Mapa' : ' Ubicar') + '</button>' +
    '</div>';
  const sanidadCount = (r.sanidad || []).length;
  const sanidadEntry =
    '<section class="card sanidad-entry" style="margin-top:12px">' +
      '<div class="sanidad-entry-row">' +
        '<span class="sanidad-ico">' + ICON.health + '</span>' +
        '<span class="sanidad-entry-body"><b>Sanidad forestal</b>' +
          '<span>' + (sanidadCount ? sanidadCount + ' ficha' + (sanidadCount === 1 ? '' : 's') + ' de plagas y enfermedades' : 'Monitoreo de plagas y enfermedades · metodología CONAFOR') + '</span>' +
        '</span>' +
        '<button class="btn small" data-action="tab" data-tab="sanidad">' + (sanidadCount ? 'Ver fichas' : 'Abrir') + '</button>' +
      '</div>' +
    '</section>';

  if (!rodalProgramado(r)) {
    return '<section class="card noprog-summary">' +
        '<div class="kv"><span>Volumen autorizado</span><strong>0 m³</strong></div>' +
        '<div class="kv"><span>Anualidad</span><strong>' + (num(r.anualidad) > 0 ? esc(r.anualidad) : 'Sin asignar') + '</strong></div>' +
        '<div class="kv"><span>Existencias reales</span><strong>' + fmt(s.exist, 0) + ' m³</strong></div>' +
        '<p class="micro-help" style="text-align:left;margin:8px 0 0">Solo visualización. Para habilitar el marqueo, edita el rodal y asigna volumen autorizado y anualidad.</p>' +
      '</section>' + geoHTML + marqueoVolCardHTML(p, r, grupo, spSel) + sanidadEntry + manejoRodalCardHTML(p, r);
  }

  const modeHTML =
    '<div class="section-head" style="margin-top:14px"><h2>Modo de captura</h2><span class="hint">' +
      (activeMq ? esc(activeMq.nombre) : 'Se crea un marqueo al capturar') + '</span></div>' +
    '<div class="segmented two mode-seg" role="tablist" aria-label="Modo de captura">' +
      '<button type="button" role="tab" aria-selected="' + (modo === 'arbol') + '" data-action="set-modo" data-modo="arbol" data-id="' + r.id + '" data-predio="' + p.id + '">Árbol por árbol</button>' +
      '<button type="button" role="tab" aria-selected="' + (modo === 'resumen') + '" data-action="set-modo" data-modo="resumen" data-id="' + r.id + '" data-predio="' + p.id + '">Resumen de libreta</button>' +
    '</div>' +
    '<p class="micro-help mode-help">' + (modo === 'resumen'
      ? 'Captura los conteos de tu libreta de campo en la matriz Ø × altura por ' + (useSp ? 'especie del oficio' : 'grupo') + '; el volumen se calcula automáticamente con el coeficiente de cada grupo base.'
      : 'Captura árbol por árbol con diámetro, altura y GPS. Es el registro individual del marqueo.') + '</p>';

  const chips = useSp
    ? spDefs.map((sp) => {
        const gm = cfg.grupos.find((g) => g.id === sp.grupo) || grupo;
        const ms = spMarked.byKey[sp.id] || { n: 0, vol: 0 };
        const on = spSel && spSel.id === sp.id;
        const disabled = !(sp.auth > 0);
        return '<button class="chip' + (on ? ' on' : '') + (disabled ? ' muted' : '') + '" style="--c:' + gm.color + '" data-action="especie" data-id="' + esc(sp.id) + '" title="' + esc(sp.nombre + ' · oficio anualidad ' + r.anualidad + ': ' + fmt(sp.auth, 0) + ' m³') + '">' +
          '<i></i>' + esc(sp.nombre) +
          (sp.auth > 0 ? '<b>' + fmt(ms.vol, 1) + '/' + fmt(sp.auth, 0) + '</b>' : '<b>sin cupo</b>') +
          '</button>';
      }).join('')
    : cfg.grupos.map((g) => {
        const st = s.byGrupo[g.id] || { n: 0, vol: 0, aut: 0 };
        const disabled = st.aut === 0;
        return '<button class="chip' + (g.id === grupo.id ? ' on' : '') + (disabled ? ' muted' : '') + '" style="--c:' + g.color + '" data-action="grupo" data-id="' + g.id + '">' +
          '<i></i>' + esc(g.nombre) +
          (st.aut > 0 ? '<b>' + fmt(st.vol, 1) + '/' + fmt(st.aut, 0) + '</b>' : '<b>sin cupo</b>') +
          '</button>';
      }).join('');

  const diamBtns = cfg.diametros.map((d) =>
    '<button class="cat' + (ui.diam === d ? ' on' : '') + '" data-action="diam" data-v="' + d + '">' + d + '<small>cm</small></button>'
  ).join('');

  const altBtns = cfg.alturas.map((h) => {
    const v = ui.diam ? calcTreeVol(p, grupo.id, spSel ? spSel.nombre : '', ui.diam, h).vol : 0;
    return '<button class="cat' + (ui.diam ? '' : ' off') + '" data-action="altura" data-id="' + r.id + '" data-predio="' + p.id + '" data-v="' + h + '"' + (ui.diam ? '' : ' disabled') + '>' +
      h + '<small>m</small>' + (ui.diam ? '<em>' + fmt(v, 3) + ' m³</em>' : '') + '</button>';
  }).join('');

  const pctTxt = s.aut > 0 ? fmt(s.pct * 100, 1) + '%' : '—';

  const panel =
    '<section class="mark-panel' + (s.sobrepasado ? ' over' : '') + '">' +
      '<div class="mark-top">' +
        '<div><span class="label">Marcado</span><strong class="big">' + fmt(s.vol, 2) + '<small> m³</small></strong></div>' +
        '<div class="right"><span class="label">Autorizado</span><strong class="med">' + fmt(s.aut, 0) + '<small> m³</small></strong></div>' +
      '</div>' +
      progressBar(s.pct, s.sobrepasado ? 'over' : '') +
      '<div class="mark-facts">' +
        '<span><b>' + pctTxt + '</b> del volumen</span>' +
        '<span><b>' + fmt(s.n) + '</b> árboles</span>' +
        '<span><b>' + fmt(s.intAplicada, 1) + '%</b> intensidad aplicada</span>' +
      '</div>' +
    '</section>';

  if (modo === 'resumen') {
    const upd = activeMq && activeMq.resumen && activeMq.resumen.actualizado ? new Date(activeMq.resumen.actualizado) : null;
    const updTxt = upd && isFinite(upd.getTime())
      ? upd.toLocaleString('es-MX', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
      : '';
    const hasArbolMarks = activeMq && marksFor(r, activeMq.id).length > 0;
    const resumenBody =
      (ui.verTodos
        ? '<div class="auth-note" style="margin-bottom:10px">Estás viendo todo el rodal. El resumen que edites se guardará en el marqueo activo' + (activeMq ? ' “' + esc(activeMq.nombre) + '”' : '') + '.</div>'
        : '') +
      (hasArbolMarks
        ? '<div class="auth-note" style="margin-bottom:10px">Este marqueo conserva ' + fmt(marksFor(r, activeMq.id).length) + ' marcas árbol por árbol; en modo resumen solo se considera el conteo de la libreta.</div>'
        : '') +
      '<div class="section-head" style="margin-top:20px"><h2>Resumen de libreta de campo</h2><span class="hint">matriz Ø × altura</span></div>' +
      '<form class="card res-form" data-form="resumen" data-id="' + r.id + '" data-predio="' + p.id + '" data-marqueo="' + (activeMq ? activeMq.id : '') + '">' +
        resumenEditorHTML(activeMq, useSp ? spDefs : null, p) +
        '<div class="row-actions" style="margin-top:12px">' +
          '<button type="submit" class="btn primary">' + ICON.check + ' Guardar resumen</button>' +
          '<button type="button" class="btn" data-action="tab" data-tab="resumen">' + ICON.layers + ' Ver informe</button>' +
        '</div>' +
      '</form>' +
      '<p class="micro-help">' + (updTxt ? 'Última edición: ' + esc(updTxt) + '. ' : '') +
        'Cada celda de la matriz suma el número de árboles de la ' + (useSp ? 'especie' : 'grupo') + ', diámetro y altura indicados; el volumen usa el coeficiente mórfico del grupo base. Luego podrás corregirlo desde el informe.</p>';
    return modeHTML + panel + resumenBody + marqueoVolCardHTML(p, r, grupo, spSel) + geoHTML + sanidadEntry + manejoRodalCardHTML(p, r);
  }

  const spHint = useSp
    ? '<p class="micro-help" style="text-align:left;margin:-2px 0 10px">Especies y volumen autorizado tomados del campo <b>Especie</b> del oficio para la anualidad ' + esc(r.anualidad) + '. El cupo mostrado en cada especie es el del oficio; el cupo total del rodal se controla arriba.</p>'
    : '';
  const treeBody =
    '<div class="section-head"><h2>' + (useSp ? 'Especie autorizada' : 'Grupo de especie') + '</h2><span class="hint">' + (useSp ? 'Cupo del oficio · anualidad ' + esc(r.anualidad) : 'Cupo por grupo') + '</span></div>' +
    '<div class="chips">' + chips + '</div>' + spHint +

    '<div class="mark-steps">' +
      '<div class="mark-step">' +
        '<div class="step-head"><span class="step-num">1</span><span class="step-title">Categoría diamétrica</span>' +
          (ui.diam ? '<button class="link-btn" data-action="reset-diam">Cancelar</button>' : '<span class="step-hint">Toca el DAP del árbol</span>') +
        '</div>' +
        '<div class="cat-grid diam">' + diamBtns + '</div>' +
      '</div>' +
      '<div class="mark-step' + (ui.diam ? '' : ' waiting') + '">' +
        '<div class="step-head"><span class="step-num">2</span><span class="step-title">Categoría de altura</span>' +
          (ui.diam ? '<span class="step-hint">Se marca al tocar</span>' : '<span class="step-hint">Primero el diámetro</span>') +
        '</div>' +
        '<div class="cat-grid alt">' + altBtns + '</div>' +
      '</div>' +
    '</div>' +

    '<div class="mark-actions">' +
      '<button class="btn" data-action="undo" data-id="' + r.id + '" data-predio="' + p.id + '"' + (s.n ? '' : ' disabled') + '>' + ICON.undo + ' Revertir último</button>' +
      '<button class="btn" data-action="tab" data-tab="resumen">' + ICON.layers + ' Ver informe</button>' +
    '</div>' +

    '<p class="micro-help">' + (ui.diam
      ? 'Diámetro ' + (ui.diam) + ' cm' + (useSp && spSel ? ' · ' + esc(spSel.nombre) : '') + ' · elige la altura para registrar el árbol.'
      : 'Elige ' + (useSp ? 'la especie' : 'el grupo') + ', luego la categoría diamétrica y la altura. El volumen se calcula solo.') + '</p>';

  return modeHTML + panel + treeBody + marqueoVolCardHTML(p, r, grupo, spSel) + geoHTML + sanidadEntry + manejoRodalCardHTML(p, r);
}

/* ---------------- resumen ---------------- */
function resumenLibretaHTML(p, r, s, active) {
  const all = r.marqueos || [];
  const scopeMqs = active
    ? (marqueoModo(active) === 'resumen' ? [active] : [])
    : all.filter((m) => marqueoModo(m) === 'resumen' && resumenRows(m).length);
  if (!scopeMqs.length) return '';
  const firstRows = scopeMqs.find((m) => resumenRows(m).length);
  const editTarget = (active && marqueoModo(active) === 'resumen') ? active : (firstRows || scopeMqs[0]);
  const rows = [];
  let totalN = 0, totalVol = 0;
  for (const mq of scopeMqs) {
    for (const f of resumenRows(mq)) {
      const g = db.config.grupos.find((x) => x.id === f.grupo) || { nombre: f.grupo, color: '#8a9a8f' };
      const cnt = Math.max(0, Math.round(num(f.arboles)));
      if (!cnt) continue;
      const v = resumenRowVol(f, null, p);
      totalN += cnt; totalVol += v;
      rows.push('<tr><td>' + (scopeMqs.length > 1 ? '<small class="group-sub">' + esc(mq.nombre) + '</small> ' : '') +
        '<i class="dot" style="background:' + g.color + '"></i>' + esc(f.especie || g.nombre) + '</td>' +
        '<td>' + fmt(f.diametro, 0) + '</td><td>' + fmt(f.altura, 0) + '</td><td>' + fmt(cnt) + '</td><td>' + fmt(v, 3) + '</td></tr>');
    }
  }
  if (!rows.length && !(editTarget && marqueoModo(editTarget) === 'resumen')) return '';
  const notes = scopeMqs.map((mq) => {
    const res = mq.resumen || {};
    if (!res.nota && !res.actualizado) return '';
    const upd = res.actualizado ? new Date(res.actualizado) : null;
    const updTxt = upd && isFinite(upd.getTime())
      ? upd.toLocaleString('es-MX', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
      : '';
    return '<p class="micro-help" style="text-align:left;margin:8px 0 0">' +
      (res.nota ? '<b>' + esc(mq.nombre) + ':</b> ' + esc(res.nota) + (updTxt ? ' · ' : '') : '') +
      (updTxt ? 'Actualizado ' + esc(updTxt) : '') + '</p>';
  }).join('');
  return '<div class="section-head" style="margin-top:20px"><h2>Resumen de libreta de campo</h2><span class="hint">' +
      (rows.length ? fmt(totalN) + ' árboles · ' + fmt(totalVol, 3) + ' m³' : 'sin captura') + '</span></div>' +
    (rows.length
      ? '<div class="card flush table-wrap"><table class="table"><thead><tr><th>Grupo</th><th>Ø cm</th><th>Altura m</th><th>Árboles</th><th>m³</th></tr></thead><tbody>' +
          rows.join('') +
          '<tr><td colspan="3"><b>Total</b></td><td><b>' + fmt(totalN) + '</b></td><td><b>' + fmt(totalVol, 3) + '</b></td></tr>' +
        '</tbody></table></div>'
      : '<div class="card"><p class="micro-help" style="margin:0;text-align:left">Aún no hay conteos capturados en la libreta de campo para este marqueo.</p></div>') +
    notes +
    (editTarget && rodalProgramado(r)
      ? '<div class="row-actions" style="margin-top:10px"><button class="btn small" data-action="edit-resumen" data-id="' + r.id + '" data-predio="' + p.id + '" data-marqueo="' + editTarget.id + '">' + ICON.edit + ' Editar resumen de libreta</button></div>'
      : '');
}

function tabResumen(p, r, s) {
  const cfg = db.config;
  const active = !ui.verTodos ? marqueoById(r, r.activoMarqueo) : null;
  const scopeName = active ? active.nombre : 'Todo el rodal';
  const maxD = Math.max(1, ...cfg.diametros.map((d) => (s.byDiam[d] || {}).n || 0));
  const chart = cfg.diametros.map((d) => {
    const st = s.byDiam[d] || { n: 0, vol: 0 };
    const h = st.n ? Math.max(4, (st.n / maxD) * 100) : 0;
    return '<div class="bar-col" title="' + d + ' cm: ' + st.n + ' árboles, ' + fmt(st.vol, 2) + ' m³">' +
      '<div class="bar' + (st.n ? '' : ' zero') + '" style="height:' + h + '%">' + (st.n ? '<span class="bar-count">' + st.n + '</span>' : '') + '</div>' +
      '<span class="bar-label">' + d + '</span></div>';
  }).join('');

  const filas = cfg.diametros.map((d) => {
    const st = s.byDiam[d] || { n: 0, vol: 0 };
    if (!st.n) return '';
    return '<tr><th>' + d + ' cm</th><td>' + st.n + '</td><td>' + fmt(st.vol, 2) + '</td><td>' + fmt((st.vol / (s.vol || 1)) * 100, 1) + '%</td></tr>';
  }).join('') || '<tr><td colspan="4" class="empty-cell">Sin árboles marcados</td></tr>';

  const grupos = cfg.grupos.map((g) => {
    const st = s.byGrupo[g.id] || { n: 0, vol: 0, aut: 0, exi: 0 };
    return '<div class="kv"><span><i class="dot" style="background:' + g.color + '"></i>' + esc(g.nombre) + '</span>' +
      '<strong>' + fmt(st.vol, 2) + ' m³ · ' + st.n + ' árb.</strong>' +
      '<small class="group-sub">Autorizado ' + fmt(st.aut, 0) + ' m³ · Existencias ' + fmt(st.exi, 0) + ' m³</small></div>';
  }).join('');

  const spDefs = authSpeciesOptions(p, r.anualidad);
  const spStats = spDefs.length ? rodalEspecieStats(r, p, active ? active.id : null) : null;
  const especies = spDefs.length
    ? spDefs.map((sp) => {
        const gm = cfg.grupos.find((g) => g.id === sp.grupo) || cfg.grupos[0];
        const st = spStats.byKey[sp.id] || { n: 0, vol: 0 };
        const avance = sp.auth > 0 ? fmt(Math.min(999, st.vol / sp.auth * 100), 1) + ' % del oficio' : 'sin cupo en la anualidad';
        return '<div class="kv"><span><i class="dot" style="background:' + gm.color + '"></i>' + esc(sp.nombre) + '</span>' +
          '<strong>' + fmt(st.vol, 2) + ' m³ · ' + st.n + ' árb.</strong>' +
          '<small class="group-sub">Oficio ' + fmt(sp.auth, 0) + ' m³ · ' + avance + '</small></div>';
      }).join('')
    : '';

  const productos = cfg.productos.map((pr) => {
    const st = s.byProd[pr.nombre] || { n: 0, vol: 0 };
    return '<div class="kv"><span>' + esc(pr.nombre) + ' <small>(' + pr.min + '–' + (pr.max > 1000 ? '+' : pr.max) + ' cm)</small></span>' +
      '<strong>' + fmt(st.vol, 2) + ' m³</strong></div>';
  }).join('');

  const matrixHead = '<tr><th class="corner">Ø \\ h</th>' + cfg.alturas.map((h) => '<th>' + h + '</th>').join('') + '<th class="tot">Total</th></tr>';
  const matrixBody = cfg.diametros.map((d) => {
    const cells = cfg.alturas.map((h) => {
      const n = s.byCell[d + '|' + h] || 0;
      return '<td class="' + (n ? 'on' : '') + '">' + (n || '') + '</td>';
    }).join('');
    const tot = cfg.alturas.reduce((a, h) => a + (s.byCell[d + '|' + h] || 0), 0);
    return '<tr><th>' + d + '</th>' + cells + '<td class="tot">' + (tot || '') + '</td></tr>';
  }).join('');

  return '' +
    '<div class="metric-grid">' +
      '<div class="metric accent"><div class="label">Volumen marcado</div><div class="value">' + fmt(s.vol, 2) + '<small>m³</small></div><div class="sub">' + fmt(s.pct * 100, 1) + '% de ' + fmt(s.aut, 1) + ' m³</div></div>' +
      '<div class="metric"><div class="label">Árboles</div><div class="value">' + fmt(s.n) + '</div><div class="sub">' + fmt(s.nHa, 1) + ' por ha</div></div>' +
      '<div class="metric"><div class="label">Existencias reales</div><div class="value">' + fmt(s.exist, 0) + '<small>m³</small></div><div class="sub">inventario en pie</div></div>' +
      '<div class="metric"><div class="label">Área basal</div><div class="value">' + fmt(s.abHa, 2) + '<small>m²/ha</small></div><div class="sub">removida</div></div>' +
      '<div class="metric"><div class="label">Intensidad</div><div class="value">' + fmt(s.intAplicada, 1) + '<small>%</small></div><div class="sub">autorizada ' + fmt(r.intensidad, 0) + '%</div></div>' +
    '</div>' +

    '<div class="section-head" style="margin-top:20px"><h2>Distribución diamétrica</h2><span class="hint">n.º de árboles</span></div>' +
    '<div class="card"><div class="chart">' + chart + '</div></div>' +

    '<div class="section-head" style="margin-top:20px"><h2>Por categoría</h2><span class="hint">volumen</span></div>' +
    '<div class="card flush"><table class="table">' +
      '<thead><tr><th>Ø</th><th>Árboles</th><th>m³</th><th>%</th></tr></thead>' +
      '<tbody>' + filas + '</tbody>' +
    '</table></div>' +

    '<div class="section-head" style="margin-top:20px"><h2>Por grupo</h2><span class="hint">marcado / autorizado</span></div>' +
    '<div class="card">' + grupos + '</div>' +

    (especies
      ? '<div class="section-head" style="margin-top:20px"><h2>Por especie</h2><span class="hint">campo Especie del oficio · anualidad ' + esc(r.anualidad) + '</span></div>' +
        '<div class="card">' + especies + '</div>'
      : '') +

    '<div class="section-head" style="margin-top:20px"><h2>Distribución por producto</h2><span class="hint">estimada por Ø</span></div>' +
    '<div class="card">' + productos + '</div>' +

    '<div class="section-head" style="margin-top:20px"><h2>Matriz Ø × altura</h2><span class="hint">n.º de árboles</span></div>' +
    '<div class="card flush table-wrap"><table class="table matrix"><thead>' + matrixHead + '</thead><tbody>' + matrixBody + '</tbody></table></div>' +

    resumenLibretaHTML(p, r, s, active) +

    '<div class="section-head" style="margin-top:20px"><h2>Informe de marqueo</h2><span class="hint">' + esc(scopeName) + '</span></div>' +
    '<div class="card">' +
      '<div class="kv"><span>Predio</span><strong>' + esc(p.nombre) + '</strong></div>' +
      '<div class="kv"><span>Rodal</span><strong>' + esc(r.numero) + ' · ' + fmt(r.superficieHa, 1) + ' ha</strong></div>' +
      '<div class="kv"><span>Marqueo</span><strong>' + esc(scopeName) + (active && active.folio ? ' · ' + esc(active.folio) : '') + '</strong></div>' +
      '<div class="kv"><span>Origen de datos</span><strong>' + (s.nResumen > 0 ? (s.nMarcas > 0 ? 'Árbol por árbol + resumen de libreta' : 'Resumen de libreta de campo') : 'Árbol por árbol') + '</strong></div>' +
      '<div class="kv"><span>Volumen marcado</span><strong>' + fmt(s.vol, 3) + ' m³</strong></div>' +
      '<div class="kv"><span>Existencias reales</span><strong>' + fmt(s.exist, 0) + ' m³' + (s.exist ? ' · ' + fmt(s.vol / s.exist * 100, 1) + '% marcado' : '') + '</strong></div>' +
      '<div class="kv"><span>Intensidad aplicada</span><strong>' + fmt(s.intAplicada, 1) + ' %</strong></div>' +
      '<div class="kv"><span>Georreferencia</span><strong>' + (r.geometria ? 'Sí · ' + fmt(areaHa(r.geometria), 2) + ' ha' : 'Sin polígono') + '</strong></div>' +
      '<div class="row-actions" style="margin-top:14px">' +
        '<button class="btn primary block" data-action="open-informe" data-id="' + r.id + '" data-predio="' + p.id + '" data-marqueo="' + (active ? active.id : '') + '">' + ICON.book + ' Informe SEMARNAT / MRV</button>' +
      '</div>' +
      '<div class="row-actions" style="margin-top:10px">' +
        '<button class="btn" data-action="map-rodal" data-id="' + r.id + '" data-predio="' + p.id + '">' + ICON.map + ' Ver en mapa</button>' +
        '<button class="btn" data-action="export-csv" data-marqueo="' + (active ? active.id : '') + '">' + ICON.down + ' CSV de árboles</button>' +
      '</div>' +
      '<div class="row-actions" style="margin-top:10px">' +
        '<button class="btn" data-action="export-geojson" data-id="' + r.id + '" data-predio="' + p.id + '">' + ICON.down + ' GeoJSON</button>' +
        '<button class="btn" data-action="export-json">' + ICON.down + ' Respaldo</button>' +
      '</div>' +
    '</div>' +

    '<div class="section foot-actions">' +
      '<button class="btn danger block" data-action="del-rodal" data-id="' + r.id + '">' + ICON.trash + ' Eliminar rodal</button>' +
    '</div>';
}

/* ---------------- marqueos parciales ---------------- */
function tabMarqueos(p, r) {
  const mqs = (r.marqueos || []).slice().sort((a, b) => new Date(b.fecha || b.creado) - new Date(a.fecha || a.creado));
  const total = stats(r);
  const activo = marqueoById(r, r.activoMarqueo);
  const prog = rodalProgramado(r);

  const resumen =
    '<div class="metric-grid three">' +
      '<div class="metric"><div class="label">Marqueos</div><div class="value">' + mqs.length + '</div><div class="sub">parciales</div></div>' +
      '<div class="metric"><div class="label">Árboles</div><div class="value">' + fmt(total.n) + '</div><div class="sub">en el rodal</div></div>' +
      '<div class="metric"><div class="label">Volumen</div><div class="value">' + fmt(total.vol, 2) + '<small>m³</small></div><div class="sub">' + fmt(total.pct * 100, 1) + '% autorizado</div></div>' +
    '</div>';

  const cards = mqs.map((mq) => {
    const st = stats(r, mq.id);
    const isActive = mq.id === r.activoMarqueo && !ui.verTodos;
    return '<div class="mq-card' + (isActive ? ' on' : '') + '">' +
      '<div class="mq-card-top">' +
        '<div>' +
          '<div class="mq-card-name">' + esc(mq.nombre) + '</div>' +
          '<div class="mq-card-sub">' + (mq.folio ? 'Folio ' + esc(mq.folio) + ' · ' : '') + fechaCorta(mq.fecha) + ' · ' + (marqueoModo(mq) === 'resumen' ? 'Resumen de libreta' : 'Árbol por árbol') + '</div>' +
        '</div>' +
        '<span class="tag ' + (mq.estado === 'cerrado' ? 'tag-closed' : 'tag-open') + '">' + (mq.estado === 'cerrado' ? 'Cerrado' : 'En captura') + '</span>' +
      '</div>' +
      '<div class="mq-card-stats">' +
        '<span><b>' + fmt(st.n) + '</b> árboles</span>' +
        '<span><b>' + fmt(st.vol, 2) + '</b> m³</span>' +
        '<span><b>' + fmt(st.pct * 100, 1) + '%</b> del cupo</span>' +
      '</div>' +
      progressBar(st.pct, st.sobrepasado ? 'over' : '') +
      (mq.nota ? '<p class="mq-note">' + esc(mq.nota) + '</p>' : '') +
      '<div class="mq-card-actions">' +
        (prog
          ? (isActive
            ? '<span class="tag tag-active">Activo</span>'
            : '<button class="btn small" data-action="activate-marqueo" data-id="' + r.id + '" data-predio="' + p.id + '" data-marqueo="' + mq.id + '">Usar para captura</button>')
          : '<span class="tag muted">No programado</span>') +
        '<button class="btn small primary" data-action="open-informe" data-id="' + r.id + '" data-predio="' + p.id + '" data-marqueo="' + mq.id + '">' + ICON.book + ' Informe</button>' +
        (prog
          ? '<button class="btn small" data-action="edit-marqueo" data-id="' + r.id + '" data-predio="' + p.id + '" data-marqueo="' + mq.id + '">Editar</button>' +
            '<button class="btn small" data-action="toggle-marqueo" data-id="' + r.id + '" data-predio="' + p.id + '" data-marqueo="' + mq.id + '">' + (mq.estado === 'cerrado' ? 'Reabrir' : 'Cerrar') + '</button>' +
            '<button class="icon-btn ghost sm" data-action="del-marqueo" data-id="' + r.id + '" data-predio="' + p.id + '" data-marqueo="' + mq.id + '" aria-label="Eliminar marqueo">' + ICON.trash + '</button>'
          : '') +
      '</div>' +
    '</div>';
  }).join('');

  return resumen +
    '<div class="section-head" style="margin-top:20px"><h2>Marqueos parciales</h2><span class="hint">' + (activo ? 'activo: ' + esc(activo.nombre) : 'sin marqueo activo') + '</span></div>' +
    (mqs.length
      ? '<div class="mq-list">' + cards + '</div>'
      : '<div class="empty"><h3>' + (prog ? 'Sin marqueos parciales' : 'No programado para aprovechamiento') + '</h3><p>' +
        (prog ? 'Crea un marqueo para separar campañas, brigadas o fechas dentro del mismo rodal.' : 'Este rodal solo se visualiza; no permite crear marqueos.') + '</p>' +
        (prog ? '<button class="btn primary" data-action="add-marqueo" data-id="' + r.id + '" data-predio="' + p.id + '">' + ICON.plus + ' Crear marqueo</button>' : '') + '</div>') +
    '<div class="row-actions" style="margin-top:12px">' +
      (prog ? '<button class="btn" data-action="add-marqueo" data-id="' + r.id + '" data-predio="' + p.id + '">' + ICON.plus + ' Nuevo marqueo parcial</button>' : '') +
      '<button class="btn" data-action="open-informe" data-id="' + r.id + '" data-predio="' + p.id + '" data-marqueo="">' + ICON.book + ' Informe de todo el rodal</button>' +
    '</div>' +
    '<p class="micro-help">' + (prog
      ? 'Cada marqueo parcial tiene su propio nombre, folio, fechas y reporte. El volumen autorizado del rodal se comparte entre todos los marqueos.'
      : 'No programado para aprovechamiento: solo visualización, sin captura de marqueo.') + '</p>';
}

/* ---------------- fauna / biodiversidad ---------------- */
function faunaAllRecords() {
  const out = [];
  for (const p of visiblePredios()) {
    for (const r of p.rodales || []) {
      for (const f of r.fauna || []) out.push({ f, p, r });
    }
  }
  return out;
}

function findFaunaById(fid) {
  if (!fid) return null;
  for (const p of visiblePredios()) {
    for (const r of p.rodales || []) {
      const f = (r.fauna || []).find((x) => x.id === fid);
      if (f) return { f, p, r };
    }
  }
  return null;
}

function faunaRowHTML(f, mode) {
  const g = FAUNA_GRUPOS[f.grupo] ? f.grupo : 'ave';
  const detalle = [];
  if (f.tipo === 'indicio') detalle.push('Indicio' + (f.subtipo && FAUNA_SUBTIPOS[f.subtipo] ? ' · ' + FAUNA_SUBTIPOS[f.subtipo] : ''));
  else detalle.push('Avistamiento');
  if (num(f.cantidad) > 1) detalle.push('×' + Math.round(num(f.cantidad)));
  if (f.sexo && FAUNA_SEXOS[f.sexo]) detalle.push(FAUNA_SEXOS[f.sexo]);
  if (f.edad && FAUNA_EDADES[f.edad]) detalle.push(FAUNA_EDADES[f.edad]);
  const meta = [FAUNA_GRUPOS[g], ...detalle, fechaCorta(f.fecha) + (f.hora ? ' ' + f.hora : '')].join(' · ');
  const conGps = f.lat != null && f.lng != null;
  const gps = conGps
    ? 'GPS ' + Number(f.lat).toFixed(5) + ', ' + Number(f.lng).toFixed(5) + (f.acc != null ? ' (±' + fmt(f.acc, 0) + ' m)' : '')
    : '';
  const editAction = mode === 'bio' ? 'bio-edit' : 'edit-fauna';
  const delAction = mode === 'bio' ? 'bio-del' : 'del-fauna';
  const sp = bioEspecieByNombre(f.especie);
  return '<div class="fauna-row" data-fauna-id="' + esc(f.id) + '">' +
    '<span class="fauna-ico ' + g + '" aria-hidden="true">' + (FAUNA_GRUPO_ICON[g] || '🐾') + '</span>' +
    '<span class="fauna-body">' +
      '<span class="fauna-name">' + esc(f.especie || 'Sin especie') + '</span>' +
      '<span class="fauna-meta">' + esc(meta) + '</span>' +
      (f.nota ? '<span class="fauna-meta">' + esc(f.nota) + '</span>' : '') +
      (gps ? '<span class="fauna-meta">' + esc(gps) + '</span>' : '') +
      (f.foto ? '<span class="fauna-meta evidence-ok">Fotografía de evidencia</span>' : '') +
    '</span>' +
    (f.foto ? '<button type="button" class="fauna-thumb" data-action="fauna-foto" data-id="' + esc(f.id) + '" aria-label="Ver fotografía de evidencia"><img src="' + esc(f.foto) + '" alt="Evidencia fotográfica"></button>' : '') +
    '<span class="fauna-actions">' +
      (sp ? '<button class="icon-btn ghost sm" data-action="bio-ficha" data-id="' + esc(sp.id) + '" aria-label="Ver ficha técnica de ' + esc(sp.nombre) + '" title="Ver ficha técnica">' + ICON.book + '</button>' : '') +
      '<button class="icon-btn ghost sm" data-action="' + editAction + '" data-id="' + esc(f.id) + '" aria-label="Editar registro">' + ICON.edit + '</button>' +
      '<button class="icon-btn ghost sm" data-action="' + delAction + '" data-id="' + esc(f.id) + '" aria-label="Eliminar registro">' + ICON.trash + '</button>' +
    '</span>' +
  '</div>';
}

function tabFauna(p, r, s) {
  const lista = (r.fauna || []).slice().sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
  const counts = { ave: 0, mamifero: 0, reptil: 0 };
  const especies = new Set();
  lista.forEach((f) => {
    counts[f.grupo] = (counts[f.grupo] || 0) + 1;
    if (normKey(f.especie)) especies.add(normKey(f.especie));
  });

  const items = lista.map((f) => faunaRowHTML(f, 'rodal')).join('') ||
    '<div class="empty-cell" style="padding:22px">Aún no hay registros de biodiversidad en este rodal.</div>';

  return '' +
    '<div class="metric-grid three">' +
      '<div class="metric"><div class="label">Aves</div><div class="value">' + counts.ave + '</div></div>' +
      '<div class="metric"><div class="label">Mamíferos</div><div class="value">' + counts.mamifero + '</div></div>' +
      '<div class="metric"><div class="label">Reptiles</div><div class="value">' + counts.reptil + '</div></div>' +
    '</div>' +
    '<div class="section-head" style="margin-top:20px"><h2>Registros</h2><span class="hint">' + lista.length + ' registros · ' + especies.size + ' especies</span></div>' +
    '<div class="card flush">' + items + '</div>' +
    '<div class="section"><button class="btn primary block" data-action="add-fauna">' + ICON.paw + ' Registrar avistamiento o indicio</button></div>' +
    '<p class="micro-help">El registro de fauna aprovecha el recorrido del marqueo: aves, mamíferos y reptiles, con fecha, hora y coordenada opcional. También se consulta en el módulo Biodiversidad.</p>';
}

function bioSelectedPredio() {
  const p = getPredio(ui.bioPredio);
  return p && (p.rodales || []).length ? p : null;
}

function bioYears(predioId) {
  const ys = new Set();
  for (const { f, p } of faunaAllRecords()) {
    if (predioId && p.id !== predioId) continue;
    const d = new Date(f.fecha);
    if (!isNaN(d)) ys.add(String(d.getFullYear()));
  }
  return Array.from(ys).sort((a, b) => b.localeCompare(a));
}

function bioFilteredRecords() {
  const sel = bioSelectedPredio();
  if (!sel) return [];
  const q = normKey(ui.bioQuery);
  return faunaAllRecords().filter(({ f, p, r }) => {
    if (p.id !== sel.id) return false;
    if (ui.bioRodal && r.id !== ui.bioRodal) return false;
    if (ui.bioGrupo && f.grupo !== ui.bioGrupo) return false;
    if (ui.bioTipo && (f.tipo === 'indicio' ? 'indicio' : 'avistamiento') !== ui.bioTipo) return false;
    if (ui.bioAnio) {
      const d = new Date(f.fecha);
      if (isNaN(d) || String(d.getFullYear()) !== String(ui.bioAnio)) return false;
    }
    if (q) {
      const campos = [f.especie, f.nota, f.subtipo, FAUNA_GRUPOS[f.grupo], FAUNA_SUBTIPOS[f.subtipo], p.nombre, p.municipio, r.numero];
      if (!campos.some((x) => normKey(x).includes(q))) return false;
    }
    return true;
  });
}

/* Riqueza de especies, Shannon (H') y equidad de Pielou (J') calculados con
   la frecuencia de registros por especie (métrica sencilla de monitoreo). */
function biodiversidadStats(records) {
  const byGroup = {
    ave: { regs: 0, sp: new Set() },
    mamifero: { regs: 0, sp: new Set() },
    reptil: { regs: 0, sp: new Set() }
  };
  const spMap = new Map();
  let avistamientos = 0, indicios = 0, conGps = 0, individuos = 0;
  for (const { f } of records) {
    const g = byGroup[f.grupo] || byGroup.ave;
    g.regs++;
    const key = normKey(f.especie) || '__sin_especie__';
    g.sp.add(key);
    const cur = spMap.get(key);
    if (cur) cur.n++;
    else spMap.set(key, { nombre: String(f.especie || '(sin especie)'), n: 1 });
    if (f.tipo === 'indicio') indicios++; else avistamientos++;
    if (f.lat != null && f.lng != null) conGps++;
    individuos += Math.max(1, Math.round(num(f.cantidad)));
  }
  const riqueza = spMap.size;
  let h = 0;
  const total = records.length;
  for (const x of spMap.values()) {
    const pi = x.n / total;
    if (pi > 0) h -= pi * Math.log(pi);
  }
  const shannon = total ? h : 0;
  const equidad = riqueza > 1 ? shannon / Math.log(riqueza) : 0;
  return { total, avistamientos, indicios, conGps, individuos, riqueza, shannon, equidad, byGroup, spMap };
}

function bioRodalOptions() {
  const p = bioSelectedPredio();
  const opts = [];
  if (p) {
    for (const r of p.rodales || []) opts.push({ id: r.id, label: 'Rodal ' + r.numero });
  }
  return opts;
}

function bioResultsHTML() {
  const sel = bioSelectedPredio();
  if (!sel) return '';
  const recs = bioFilteredRecords();
  const st = biodiversidadStats(recs);
  const allTotal = faunaAllRecords().filter(({ p }) => p.id === sel.id).length;
  const metrics = '<div class="metric-grid">' +
    '<div class="metric"><div class="label">Registros</div><div class="value">' + st.total + '</div></div>' +
    '<div class="metric"><div class="label">Riqueza</div><div class="value">' + st.riqueza + '</div></div>' +
    '<div class="metric"><div class="label">Avistamientos</div><div class="value">' + st.avistamientos + '</div></div>' +
    '<div class="metric"><div class="label">Indicios</div><div class="value">' + st.indicios + '</div></div>' +
  '</div>';

  const grpRows = [
    ['Aves', st.byGroup.ave],
    ['Mamíferos', st.byGroup.mamifero],
    ['Reptiles', st.byGroup.reptil]
  ].map(([lab, g]) =>
    '<div class="kv"><span>' + lab + '</span><strong>' + g.sp.size + ' esp. · ' + g.regs + ' reg.</strong></div>'
  ).join('');
  const topSpecies = Array.from(st.spMap.values())
    .sort((a, b) => b.n - a.n || a.nombre.localeCompare(b.nombre, 'es'))
    .slice(0, 10);
  const richness = '<div class="card bio-richness">' +
    '<div class="form-sub">Riqueza de especies</div>' +
    grpRows +
    '<div class="kv"><span>Shannon (H′, por registros)</span><strong>' + fmt(st.shannon, 2) + '</strong></div>' +
    '<div class="kv"><span>Equidad de Pielou (J′)</span><strong>' + fmt(st.equidad, 2) + '</strong></div>' +
    (topSpecies.length
      ? '<div class="bio-species">' + topSpecies.map((x) =>
          '<span class="tag muted">' + esc(x.nombre) + ' <b>' + x.n + '</b></span>'
        ).join('') + '</div>'
      : '') +
  '</div>';

  let listHTML = '';
  if (!recs.length) {
    listHTML = '<div class="empty" style="margin-top:16px">' +
      '<div class="empty-ico">' + ICON.paw + '</div>' +
      '<h3>' + (allTotal ? 'Sin resultados con los filtros' : 'Aún no hay registros de biodiversidad') + '</h3>' +
      '<p>' + (allTotal
        ? 'Cambia o limpia los filtros para ver los ' + allTotal + ' registros disponibles.'
        : 'Registra avistamientos e indicios (huella, rasgo y signo, restos, piel, heces) durante tus recorridos por rodal.') + '</p>' +
      (allTotal
        ? '<button class="btn" data-action="bio-clear-filters">Limpiar filtros</button>'
        : '<button class="btn primary" data-action="bio-add">' + ICON.paw + ' Registrar fauna o indicio</button>') +
    '</div>';
  } else {
    const groups = new Map();
    for (const item of recs) {
      const key = item.p.id + '::' + item.r.id;
      if (!groups.has(key)) groups.set(key, { p: item.p, r: item.r, items: [] });
      groups.get(key).items.push(item.f);
    }
    const arr = Array.from(groups.values()).sort((a, b) =>
      String(a.p.nombre).localeCompare(String(b.p.nombre), 'es') ||
      String(a.r.numero).localeCompare(String(b.r.numero), 'es', { numeric: true })
    );
    listHTML = arr.map((g) => {
      const items = g.items.slice().sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
      const sp = new Set(items.map((f) => normKey(f.especie)).filter(Boolean)).size;
      return '<div class="bio-group-head"><strong>' + esc(g.p.nombre) + ' · Rodal ' + esc(g.r.numero) + '</strong>' +
        '<span>' + items.length + ' reg. · ' + sp + ' esp.</span></div>' +
        '<div class="card flush bio-group">' + items.map((f) => faunaRowHTML(f, 'bio')).join('') + '</div>';
    }).join('');
  }

  return metrics + richness +
    '<div class="section-head bio-list-head"><h2>Registros</h2><span class="hint">' + recs.length + ' de ' + allTotal + '</span></div>' +
    listHTML;
}

const BIO_TABS = [
  { id: 'registros', label: 'Registros' },
  { id: 'guia', label: 'Guía', full: 'Guía de especies' },
  { id: 'territorio', label: 'Territorio' },
  { id: 'nom', label: 'NOM-059', full: 'NOM-059-SEMARNAT-2026' }
];

function bioTabsHTML(active) {
  return '<div class="bio-tabs" role="tablist" aria-label="Secciones de biodiversidad">' +
    BIO_TABS.map((t) =>
      '<button type="button" role="tab" id="bio-tab-' + t.id + '" aria-label="' + esc(t.full || t.label) + '" aria-selected="' + (active === t.id ? 'true' : 'false') + '" aria-controls="bio-tabpanel" class="bio-tab' + (active === t.id ? ' on' : '') + '" data-action="bio-tab" data-tab="' + t.id + '">' + esc(t.label) + '</button>'
    ).join('') +
  '</div>';
}

function bioRegistrosHTML() {
  const predios = visiblePredios().filter((p) => (p.rodales || []).length);
  const sel = bioSelectedPredio();
  if (ui.bioPredio && !sel) { ui.bioPredio = ''; ui.bioRodal = ''; }
  const notice = '<div class="notice-card bio-notice">' +
      '<div><strong>Biodiversidad · unidad mínima de manejo: rodal.</strong> ' +
      'Registra avistamientos (individuos, parvadas, machos adultos) e indicios (huella, rasgo y signo, restos, piel, heces) de aves, mamíferos y reptiles, con fecha, hora y coordenada opcional. ' +
      'La riqueza de especies resume el muestreo anual (referencia SiMarFor: 1/10, 1/5 o 1/12 de la superficie aprovechable) y apoya auditorías técnicas preventivas y certificación.</div>' +
    '</div>';
  const predioOptions = '<option value="">Selecciona un predio…</option>' +
    predios.map((p) =>
      '<option value="' + esc(p.id) + '"' + (ui.bioPredio === p.id ? ' selected' : '') + '>' + esc(p.nombre) + ' · ' + (p.municipio || 'Sin municipio') + '</option>'
    ).join('');

  if (!sel) {
    return '<div class="section-head" style="margin-top:0"><h2>Selecciona el predio</h2><span class="hint">paso 1 · registros</span></div>' +
      '<section class="card bio-predio-gate" id="bio-predio-gate">' +
        '<p class="hint-text" style="text-align:left;margin:0 0 10px">Primero elige el <b>predio</b> para mostrar sus registros de fauna e indicios. Después podrás filtrar por rodal, año, grupo, tipo y texto.</p>' +
        '<label class="field" style="margin-bottom:0"><span>Predio</span><select id="bio-predio" aria-label="Seleccionar predio para ver registros">' + predioOptions + '</select></label>' +
        '<p class="micro-help" style="text-align:left;margin:8px 0 0">' + predios.length + ' predio' + (predios.length === 1 ? '' : 's') + ' con rodales disponibles.</p>' +
      '</section>' + notice;
  }

  const all = faunaAllRecords().filter(({ p }) => p.id === sel.id);
  const gCount = { ave: 0, mamifero: 0, reptil: 0 };
  const tCount = { avistamiento: 0, indicio: 0 };
  for (const { f } of all) {
    gCount[f.grupo] = (gCount[f.grupo] || 0) + 1;
    tCount[f.tipo === 'indicio' ? 'indicio' : 'avistamiento']++;
  }
  const rodalOpts = bioRodalOptions();
  if (ui.bioRodal && !rodalOpts.some((o) => o.id === ui.bioRodal)) ui.bioRodal = '';
  const years = bioYears(sel.id);
  if (ui.bioAnio && !years.includes(String(ui.bioAnio))) ui.bioAnio = '';
  const hasFilter = !!(ui.bioRodal || ui.bioGrupo || ui.bioTipo || ui.bioAnio || ui.bioQuery);

  const chipGroup = (value, label, n, on) =>
    '<button class="chip' + (on ? ' on' : '') + '" data-action="bio-grupo" data-grupo="' + value + '">' + label + ' <b>' + n + '</b></button>';
  const chipTipo = (value, label, n, on) =>
    '<button class="chip' + (on ? ' on' : '') + '" data-action="bio-tipo" data-tipo="' + value + '">' + label + ' <b>' + n + '</b></button>';

  const predioCard = '<div class="section-head" style="margin-top:0"><h2>Predio</h2><span class="hint">seleccionado</span></div>' +
    '<section class="card bio-predio-card" id="bio-predio-card">' +
      '<label class="field" style="margin-bottom:0"><span>Predio</span><select id="bio-predio" aria-label="Cambiar predio de registros">' + predioOptions + '</select></label>' +
      '<p class="micro-help" style="text-align:left;margin:8px 0 0">Mostrando <b>' + all.length + '</b> registro' + (all.length === 1 ? '' : 's') + ' de <b>' + esc(sel.nombre) + '</b> en ' + (sel.rodales || []).length + ' rodal' + ((sel.rodales || []).length === 1 ? '' : 'es') + '.</p>' +
    '</section>';
  const rodalSel = '<label class="field"><span>Rodal</span><select id="bio-rodal" aria-label="Filtrar por rodal"><option value="">Todos</option>' +
    rodalOpts.map((o) =>
      '<option value="' + esc(o.id) + '"' + (ui.bioRodal === o.id ? ' selected' : '') + '>' + esc(o.label) + '</option>'
    ).join('') + '</select></label>';
  const anioSel = '<label class="field"><span>Año</span><select id="bio-anio" aria-label="Filtrar por año"><option value="">Todos</option>' +
    years.map((y) =>
      '<option value="' + esc(y) + '"' + (String(ui.bioAnio) === y ? ' selected' : '') + '>' + esc(y) + '</option>'
    ).join('') + '</select></label>';

  return predioCard + notice +
    '<div class="chips bio-chips">' +
      chipGroup('', 'Todos', all.length, !ui.bioGrupo) +
      chipGroup('ave', 'Aves', gCount.ave, ui.bioGrupo === 'ave') +
      chipGroup('mamifero', 'Mamíferos', gCount.mamifero, ui.bioGrupo === 'mamifero') +
      chipGroup('reptil', 'Reptiles', gCount.reptil, ui.bioGrupo === 'reptil') +
    '</div>' +
    '<div class="chips bio-chips bio-chips-tipo">' +
      chipTipo('', 'Todo tipo', all.length, !ui.bioTipo) +
      chipTipo('avistamiento', 'Avistamientos', tCount.avistamiento, ui.bioTipo === 'avistamiento') +
      chipTipo('indicio', 'Indicios', tCount.indicio, ui.bioTipo === 'indicio') +
    '</div>' +
    '<div class="bio-tools">' +
      '<input id="bio-search" type="search" placeholder="Buscar especie, rodal o nota" value="' + esc(ui.bioQuery) + '" aria-label="Buscar en biodiversidad">' +
      (hasFilter ? '<button class="btn small" data-action="bio-clear-filters">Limpiar</button>' : '') +
      '<button class="btn small" data-action="bio-export-csv" title="Exportar CSV de los registros filtrados">' + ICON.down + ' CSV</button>' +
    '</div>' +
    '<div class="field-row bio-filters">' + rodalSel + anioSel + '</div>' +
    '<div id="bio-results">' + bioResultsHTML() + '</div>' +
    '<p class="micro-help">Los registros se comparten con la pestaña Fauna de cada rodal, el respaldo JSON y la sincronización. Coordenada GPS opcional; sin señal, captura solo fecha y hora.</p>';
}

function viewBiodiversidad() {
  const tab = BIO_TABS.some((t) => t.id === ui.bioTab) ? ui.bioTab : 'registros';
  const hasRodales = visiblePredios().some((p) => (p.rodales || []).length);
  let body = '';
  if (tab === 'guia') {
    body = bioGuiaHTML();
  } else if (tab === 'territorio') {
    body = bioTerritorioHTML();
  } else if (tab === 'nom') {
    body = bioNomHTML();
  } else if (!hasRodales) {
    body = '<div class="empty" style="margin-top:28px">' +
      '<div class="empty-ico">' + ICON.paw + '</div>' +
      '<h3>Sin rodales para muestrear</h3>' +
      '<p>El módulo de biodiversidad registra avistamientos e indicios de fauna por rodal, que es la unidad mínima de manejo. Primero agrega un predio con sus rodales. Mientras tanto puedes consultar la guía de especies, el acervo de territorio y la NOM-059-SEMARNAT-2026.</p>' +
      (canManageData() ? '<button class="btn primary" data-action="add-predio">' + ICON.plus + ' Agregar predio</button>' : '') +
    '</div>';
  } else {
    body = bioRegistrosHTML();
  }
  return bioTabsHTML(tab) + '<div id="bio-tabpanel" role="tabpanel" aria-labelledby="bio-tab-' + tab + '">' + body + '</div>';
}

function updateBiodiversidad() {
  const box = $('#bio-results');
  if (box) box.innerHTML = bioResultsHTML();
}

function bioExportCsv() {
  if (!bioSelectedPredio()) { toast('Selecciona un predio para exportar'); return; }
  const recs = bioFilteredRecords();
  if (!recs.length) { toast('No hay registros para exportar'); return; }
  const head = 'predio,rodal,anualidad,grupo,tipo,subtipo,especie,cantidad,sexo,edad,fecha,hora,lat,lng,precision_m,nota,foto_evidencia\n';
  const rows = recs.slice()
    .sort((a, b) => new Date(b.f.fecha) - new Date(a.f.fecha))
    .map(({ f, p, r }) => {
      const d = new Date(f.fecha);
      return [
        q(p.nombre), q(r.numero), r.anualidad || p.anualidad || '',
        q(FAUNA_GRUPOS[f.grupo] || f.grupo), f.tipo === 'indicio' ? 'indicio' : 'avistamiento',
        q(f.subtipo ? (FAUNA_SUBTIPOS[f.subtipo] || f.subtipo) : ''),
        q(f.especie), Math.max(1, Math.round(num(f.cantidad))),
        f.sexo ? (FAUNA_SEXOS[f.sexo] || f.sexo) : '', f.edad ? (FAUNA_EDADES[f.edad] || f.edad) : '',
        isNaN(d) ? '' : d.toISOString(), f.hora || '',
        f.lat != null ? f.lat : '', f.lng != null ? f.lng : '', f.acc != null ? f.acc : '',
        q(f.nota), f.foto ? 'sí' : ''
      ].join(',');
    });
  download('biodiversidad_registros.csv', head + rows.join('\n'), 'text/csv;charset=utf-8');
  toast(recs.length + ' registro(s) de biodiversidad exportados');
}

/* ---------------- biodiversidad · consulta de campo ---------------- */
function bioEspecieById(id) {
  return BIO_ESPECIES.find((sp) => sp.id === id) || null;
}

function bioEspecieByNombre(nombre) {
  const k = normKey(nombre);
  if (!k) return null;
  return BIO_ESPECIES.find((sp) =>
    normKey(sp.nombre) === k ||
    normKey(sp.cientifico) === k ||
    (sp.alias || []).some((a) => normKey(a) === k)
  ) || null;
}

function bioEspecieAmbientes(sp) {
  return (sp.ambientes || []).map((k) => (BIO_AMBIENTES[k] || {}).label || k);
}

function bioArteHTML(arte, large) {
  const inner = BIO_ARTE[arte] || BIO_ARTE.guajolote;
  return '<span class="bio-art-box' + (large ? ' lg' : '') + '" aria-hidden="true">' +
    '<svg viewBox="0 0 120 90" xmlns="http://www.w3.org/2000/svg" focusable="false">' + inner + '</svg></span>';
}

function bioEstatusClass(text) {
  const k = normKey(text);
  if (/peligro|amenaz/.test(k)) return 'bad';
  if (/proteccion|vulnerable|casi amenaz/.test(k)) return 'warn';
  if (/preocupacion menor/.test(k)) return 'ok';
  return 'muted';
}

function bioEstatusShort(text) {
  const k = normKey(text);
  if (/exotica/.test(k)) return 'Exótica';
  if (/peligro/.test(k)) return 'Peligro';
  if (/amenaz/.test(k)) return 'Amenaza';
  if (/proteccion/.test(k)) return 'Protección';
  return '';
}

function bioDatalistHTML() {
  const seen = new Set();
  const out = [];
  for (const n of FAUNA_ESPECIES) {
    const k = normKey(n);
    if (!k || seen.has(k)) continue;
    seen.add(k);
    const sp = bioEspecieByNombre(n);
    out.push('<option value="' + esc(n) + '">' + esc(sp ? sp.cientifico : '') + '</option>');
  }
  for (const sp of BIO_ESPECIES) {
    const k = normKey(sp.nombre);
    if (seen.has(k)) continue;
    seen.add(k);
    out.push('<option value="' + esc(sp.nombre) + '">' + esc(sp.cientifico) + '</option>');
  }
  return out.join('');
}

function bioEspecieEvidencias(sp) {
  const set = new Set(['avistamiento']);
  if (sp.grupo === 'ave') { set.add('sonido'); set.add('restos'); }
  if (sp.grupo === 'mamifero') { set.add('huella'); set.add('heces'); set.add('restos'); }
  if (sp.grupo === 'reptil') { set.add('piel'); set.add('restos'); }
  if (sp.id === 'vibora-cascabel') set.add('sonido');
  if (sp.id === 'coyote' || sp.id === 'lobo-mexicano') set.add('sonido');
  if (sp.id === 'guajolote-silvestre') { set.add('huella'); set.add('heces'); }
  if (sp.id === 'jabali' || sp.id === 'oso-negro' || sp.id === 'venado-cola-blanca' || sp.id === 'venado-bura' || sp.id === 'coati') set.add('heces');
  return set;
}

function bioGuiaFiltered() {
  const q = normKey(ui.bioGuiaQuery);
  return BIO_ESPECIES.filter((sp) => {
    if (ui.bioGuiaGrupo && sp.grupo !== ui.bioGuiaGrupo) return false;
    if (ui.bioGuiaAmbiente && !(sp.ambientes || []).includes(ui.bioGuiaAmbiente)) return false;
    if (!q) return true;
    const campos = [
      sp.nombre, sp.cientifico, sp.tamano, sp.altitud, sp.actividad, sp.dieta,
      sp.estatusNom, nomGuiaInfo(sp).resumen, nomGuiaInfo(sp).detalle, sp.estatusUicn, sp.huellas, sp.rasgosCampo, sp.notas, sp.similares,
      ...(sp.alias || []), ...(sp.rasgos || []), ...bioEspecieAmbientes(sp)
    ];
    return campos.some((x) => normKey(x).includes(q));
  });
}

function bioSpCardHTML(sp) {
  const amb = bioEspecieAmbientes(sp).slice(0, 2).join(', ');
  return '<button type="button" class="bio-sp-card" data-action="bio-ficha" data-id="' + esc(sp.id) + '">' +
    bioArteHTML(sp.arte) +
    '<span class="bio-sp-main">' +
      '<span class="bio-sp-name">' + esc(sp.nombre) + '</span>' +
      '<span class="bio-sp-sci">' + esc(sp.cientifico) + '</span>' +
      '<span class="bio-sp-tags">' +
        '<span class="tag muted">' + esc(FAUNA_GRUPOS[sp.grupo] || sp.grupo) + '</span>' +
        nomGuiaTagHTML(sp) +
      '</span>' +
      '<span class="bio-sp-meta">' + esc(sp.altitud) + ' · ' + esc(amb) + '</span>' +
    '</span>' +
    '<span class="chev" aria-hidden="true">' + ICON.chev + '</span>' +
  '</button>';
}

function bioSpRowHTML(sp) {
  return '<button type="button" class="bio-sp-row" data-action="bio-ficha" data-id="' + esc(sp.id) + '">' +
    bioArteHTML(sp.arte) +
    '<span class="bio-sp-row-body"><strong>' + esc(sp.nombre) + '</strong><small>' + esc(sp.cientifico) + '</small></span>' +
    '<span class="bio-sp-row-meta">' + esc(sp.altitud) + '</span>' +
    '<span class="chev" aria-hidden="true">' + ICON.chev + '</span>' +
  '</button>';
}

function bioGuiaListHTML() {
  const list = bioGuiaFiltered();
  if (!list.length) {
    return '<div class="empty">' +
      '<div class="empty-ico">' + ICON.book + '</div>' +
      '<h3>Sin fichas con esos filtros</h3>' +
      '<p>Prueba con otro nombre común, nombre científico, rasgo o ambiente.</p>' +
      '<button type="button" class="btn" data-action="bio-guia-limpiar">Limpiar filtros</button>' +
    '</div>';
  }
  return '<div class="bio-sp-list">' + list.map(bioSpCardHTML).join('') + '</div>';
}

function updateBioGuiaList() {
  const box = $('#bio-guia-list');
  if (box) box.innerHTML = bioGuiaListHTML();
  const count = $('#bio-guia-count');
  if (count) count.textContent = bioGuiaFiltered().length + ' de ' + BIO_ESPECIES.length;
}

function bioGuiaHTML() {
  const counts = { ave: 0, mamifero: 0, reptil: 0 };
  BIO_ESPECIES.forEach((sp) => { counts[sp.grupo] = (counts[sp.grupo] || 0) + 1; });
  const hasFilter = !!(ui.bioGuiaQuery || ui.bioGuiaGrupo || ui.bioGuiaAmbiente);
  const chipG = (value, label, n, on) =>
    '<button type="button" class="chip' + (on ? ' on' : '') + '" data-action="bio-guia-grupo" data-grupo="' + value + '">' + label + ' <b>' + n + '</b></button>';
  const chipA = (value, label, on) =>
    '<button type="button" class="chip' + (on ? ' on' : '') + '" data-action="bio-guia-ambiente" data-ambiente="' + value + '">' + label + '</button>';

  return '' +
    '<div class="notice-card bio-notice">' +
      '<div><strong>Guía de campo sin conexión.</strong> ' +
      'Fichas técnicas de ' + BIO_ESPECIES.length + ' especies comunes de la Sierra Madre Occidental (Chihuahua, Durango y Sinaloa), con rasgos diagnósticos, huellas e indicios, hábitat y su estatus en la NOM-059-SEMARNAT-2026. ' +
      'Úsala para orientar la identificación en campo y registra siempre la evidencia observada.</div>' +
    '</div>' +
    '<div class="nom-link-row"><button type="button" class="btn small" data-action="nom-open">' + ICON.book + ' Consultar NOM-059-SEMARNAT-2026</button></div>' +
    '<div class="card bio-id-cta">' +
      '<div class="bio-id-cta-body">' +
        '<span class="bio-id-kicker">Herramienta de campo</span>' +
        '<h3>Identificador guiado</h3>' +
        '<p>Responde 5 preguntas sobre grupo, tamaño, ambiente, actividad y evidencia. La app propone especies probables y abre su ficha.</p>' +
      '</div>' +
      '<button type="button" class="btn primary" data-action="bio-id-open">' + ICON.target + ' Iniciar identificación</button>' +
    '</div>' +
    '<div class="bio-tools">' +
      '<input id="bio-guide-search" type="search" placeholder="Buscar especie, rasgo o hábitat" value="' + esc(ui.bioGuiaQuery) + '" aria-label="Buscar en la guía de especies">' +
      (hasFilter ? '<button type="button" class="btn small" data-action="bio-guia-limpiar">Limpiar</button>' : '') +
    '</div>' +
    '<div class="chips bio-chips">' +
      chipG('', 'Todos', BIO_ESPECIES.length, !ui.bioGuiaGrupo) +
      chipG('ave', 'Aves', counts.ave, ui.bioGuiaGrupo === 'ave') +
      chipG('mamifero', 'Mamíferos', counts.mamifero, ui.bioGuiaGrupo === 'mamifero') +
      chipG('reptil', 'Reptiles', counts.reptil, ui.bioGuiaGrupo === 'reptil') +
    '</div>' +
    '<div class="chips bio-chips bio-chips-tipo">' +
      chipA('', 'Todos los ambientes', !ui.bioGuiaAmbiente) +
      Object.keys(BIO_AMBIENTES).map((k) => chipA(k, BIO_AMBIENTES[k].label, ui.bioGuiaAmbiente === k)).join('') +
    '</div>' +
    '<div class="section-head bio-list-head"><h2>Fichas de especies</h2><span class="hint" id="bio-guia-count">' + bioGuiaFiltered().length + ' de ' + BIO_ESPECIES.length + '</span></div>' +
    '<div id="bio-guia-list">' + bioGuiaListHTML() + '</div>' +
    '<div class="section-head bio-list-head"><h2>Lectura rápida de indicios</h2><span class="hint">huella · rasgo · heces · restos · piel</span></div>' +
    '<div class="bio-indicios">' +
      BIO_INDICIOS.map((it, i) =>
        '<details class="card bio-fold bio-indicio"' + (i === 0 ? ' open' : '') + '>' +
          '<summary><span class="bio-fold-title"><strong>' + it.icono + ' ' + esc(it.titulo) + '</strong><small>Qué mirar y cómo registrarlo</small></span><span class="chev" aria-hidden="true">' + ICON.chev + '</span></summary>' +
          '<div class="bio-fold-body"><p>' + esc(it.claves) + '</p><p class="bio-piso-nota"><b>Tip de campo:</b> ' + esc(it.tip) + '</p></div>' +
        '</details>'
      ).join('') +
    '</div>' +
    '<p class="micro-help">Contenido de consulta offline. Los estatus de conservación son orientativos: verifica la NOM-059-SEMARNAT vigente y la Lista Roja UICN antes de usarlos en trámites.</p>';
}

function bioFichaHTML(sp) {
  const grupo = FAUNA_GRUPOS[sp.grupo] || sp.grupo || 'Fauna';
  const amb = bioEspecieAmbientes(sp).join(' · ');
  return '' +
    sheetHead(sp.nombre, sp.cientifico + ' · ' + grupo) +
    '<div class="bio-ficha-hero">' +
      bioArteHTML(sp.arte, true) +
      '<div class="bio-ficha-tags">' +
        '<span class="tag muted">' + esc(grupo) + '</span>' +
        '<span class="tag ' + (nomGuiaInfo(sp).listed ? nomGuiaInfo(sp).clase : 'muted') + '">NOM-059: ' + esc(nomGuiaInfo(sp).listed ? (nomGuiaInfo(sp).scope === 'especie' ? nomCatShort(nomGuiaInfo(sp).cat) : nomCatShort(nomGuiaInfo(sp).cat) + ' (subesp.)') : 'No listada') + '</span>' +
        '<span class="tag ' + bioEstatusClass(sp.estatusUicn) + '">UICN: ' + esc(sp.estatusUicn) + '</span>' +
      '</div>' +
    '</div>' +
    nomGuiaBoxHTML(sp) +
    '<p class="bio-ficha-lead">' + esc(sp.tamano) + ' · ' + esc(sp.altitud) + '</p>' +
    '<div class="form-sub">Claves de identificación</div>' +
    '<ul class="bio-ficha-list">' + (sp.rasgos || []).map((r) => '<li>' + esc(r) + '</li>').join('') + '</ul>' +
    '<div class="form-sub">Huellas e indicios</div>' +
    '<p class="bio-ficha-p">' + esc(sp.huellas) + '</p>' +
    (sp.rasgosCampo ? '<p class="bio-ficha-p bio-ficha-tip"><b>En campo:</b> ' + esc(sp.rasgosCampo) + '</p>' : '') +
    '<div class="bio-ficha-facts">' +
      '<div class="bio-fact"><span>Ambiente</span><strong>' + esc(amb || 'General') + '</strong></div>' +
      '<div class="bio-fact"><span>Altitud</span><strong>' + esc(sp.altitud) + '</strong></div>' +
      '<div class="bio-fact"><span>Actividad</span><strong>' + esc(sp.actividad) + '</strong></div>' +
      '<div class="bio-fact"><span>Dieta</span><strong>' + esc(sp.dieta) + '</strong></div>' +
    '</div>' +
    '<div class="form-sub">Especies similares</div>' +
    '<p class="bio-ficha-p">' + esc(sp.similares) + '</p>' +
    '<div class="form-sub">Notas de campo</div>' +
    '<p class="bio-ficha-p">' + esc(sp.notas) + '</p>' +
    '<p class="bio-ficha-nota">Estatus de conservación orientativo: la categoría NOM corresponde a la Lista de Especies en Riesgo 2026 y el estado UICN es global (puede no coincidir con el nacional). Verifica la normatividad vigente antes de usarla en trámites. Silueta esquemática propia; la identificación definitiva puede requerir una guía especializada.</p>' +
    '<div class="sheet-actions">' +
      '<button type="button" class="btn" data-action="close-sheet">Cerrar</button>' +
      '<button type="button" class="btn" data-action="bio-registrar-especie" data-id="' + esc(sp.id) + '" data-tipo="indicio">Registrar indicio</button>' +
      '<button type="button" class="btn primary" data-action="bio-registrar-especie" data-id="' + esc(sp.id) + '" data-tipo="avistamiento">' + ICON.paw + ' Registrar esta especie</button>' +
    '</div>';
}

function openBioFicha(sp) {
  if (!sp) { toast('Ficha no encontrada'); return; }
  openSheet(bioFichaHTML(sp));
}

/* ---------------- biodiversidad · identificador guiado ---------------- */
const BIO_ID_PASOS = [
  {
    key: 'grupo', titulo: '¿Qué grupo observaste?', ayuda: 'Elige el grupo principal. Si solo encontraste un rastro sin ver al animal, usa “No estoy seguro”.',
    opciones: [
      { v: 'ave', l: 'Ave', d: 'Plumas, alas, pico, canto', icon: '🐦' },
      { v: 'mamifero', l: 'Mamífero', d: 'Pelaje, huellas, heces, aullidos', icon: '🦌' },
      { v: 'reptil', l: 'Reptil', d: 'Escamas, piel mudada, cuerpo alargado', icon: '🦎' },
      { v: '', l: 'No estoy seguro', d: 'Solo vi un rastro o no pude distinguir el grupo', icon: '❓' }
    ]
  },
  {
    key: 'tamano', titulo: '¿Qué tamaño tenía?', ayuda: 'Usa el tamaño del animal o, si es huella, su largo aproximado.',
    opciones: [
      { v: 'pequeno', l: 'Pequeño', d: 'Menos de 30 cm, o huella menor de 5 cm' },
      { v: 'mediano', l: 'Mediano', d: 'Entre 30 y 100 cm, o huella de 5 a 10 cm' },
      { v: 'grande', l: 'Grande', d: 'Más de 1 m, o huella mayor de 10 cm' },
      { v: '', l: 'No estoy seguro', d: 'No pude estimar el tamaño' }
    ]
  },
  {
    key: 'ambiente', titulo: '¿En qué ambiente estaba?', ayuda: 'Piensa en la vegetación y el lugar donde encontraste la evidencia.',
    opciones: Object.keys(BIO_AMBIENTES).map((k) => ({ v: k, l: BIO_AMBIENTES[k].label, d: BIO_AMBIENTES[k].desc }))
      .concat([{ v: '', l: 'No estoy seguro', d: 'No reconozco el ambiente o estaba en un ecotono' }])
  },
  {
    key: 'actividad', titulo: '¿A qué hora lo viste o encontraste el rastro?', ayuda: 'La actividad ayuda a separar especies diurnas, crepusculares y nocturnas.',
    opciones: [
      { v: 'diurna', l: 'De día', d: 'Entre el amanecer y el atardecer' },
      { v: 'crepuscular', l: 'Al amanecer o atardecer', d: 'Con luz tenue, al inicio o final del día' },
      { v: 'nocturna', l: 'De noche', d: 'Con poca luz o después de oscurecer' },
      { v: '', l: 'No estoy seguro', d: 'No recuerdo la hora o el rastro es viejo' }
    ]
  },
  {
    key: 'evidencia', titulo: '¿Qué evidencia tienes?', ayuda: 'Elige la evidencia principal que observaste o recolectaste.',
    opciones: [
      { v: 'avistamiento', l: 'Avistamiento', d: 'Vi al animal, vivo o muerto' },
      { v: 'huella', l: 'Huella o pisada', d: 'Marcas en barro, arena o polvo' },
      { v: 'heces', l: 'Heces', d: 'Excrementos frescos o secos' },
      { v: 'restos', l: 'Restos', d: 'Huesos, plumas, restos de comida' },
      { v: 'piel', l: 'Piel o exuvia', d: 'Piel mudada de serpiente o lagartija' },
      { v: 'sonido', l: 'Sonido', d: 'Canto, aullido, cascabeleo u otro llamado' },
      { v: '', l: 'No estoy seguro', d: 'Solo sé que había algún rastro' }
    ]
  }
];

function bioIdReset() {
  ui.bioId = { paso: 1, grupo: null, tamano: null, ambiente: null, actividad: null, evidencia: null };
  return ui.bioId;
}

function bioIdValorLabel(key, val) {
  if (!val) return '';
  if (key === 'grupo') return FAUNA_GRUPOS[val] || val;
  if (key === 'tamano') return { pequeno: 'Pequeño', mediano: 'Mediano', grande: 'Grande' }[val] || val;
  if (key === 'ambiente') return (BIO_AMBIENTES[val] || {}).label || val;
  if (key === 'actividad') return { diurna: 'Diurna', crepuscular: 'Crepuscular', nocturna: 'Nocturna' }[val] || val;
  if (key === 'evidencia') return { avistamiento: 'Avistamiento', huella: 'Huella', heces: 'Heces', restos: 'Restos', piel: 'Piel o exuvia', sonido: 'Sonido' }[val] || val;
  return val;
}

function bioIdMatch(sp) {
  const sel = ui.bioId || {};
  if (sel.grupo && sp.grupo !== sel.grupo) return null;
  let asked = 0, matched = 0;
  const hits = [];
  if (sel.grupo) { asked++; if (sp.grupo === sel.grupo) { matched++; hits.push('Grupo'); } }
  if (sel.tamano) { asked++; if (sp.tamanoClase === sel.tamano) { matched++; hits.push('Tamaño'); } }
  if (sel.ambiente) { asked++; if ((sp.ambientes || []).includes(sel.ambiente)) { matched++; hits.push('Ambiente'); } }
  if (sel.actividad) { asked++; if ((sp.actividadClase || []).includes(sel.actividad)) { matched++; hits.push('Actividad'); } }
  if (sel.evidencia) { asked++; if (bioEspecieEvidencias(sp).has(sel.evidencia)) { matched++; hits.push('Evidencia'); } }
  return { sp, asked, matched, pct: asked ? Math.round(matched / asked * 100) : 0, hits };
}

function bioIdPasoHTML(paso) {
  const step = BIO_ID_PASOS[paso - 1];
  const cur = ui.bioId || {};
  const bars = '<div class="bio-id-progress" aria-hidden="true">' +
    [1, 2, 3, 4, 5].map((n) => '<i class="' + (n <= paso ? 'on' : '') + '"></i>').join('') + '</div>';
  const opts = step.opciones.map((o) =>
    '<button type="button" class="bio-id-opt' + (cur[step.key] === o.v && cur[step.key] !== undefined && (o.v !== '' || cur[step.key] === '') ? ' on' : '') + '" data-action="bio-id-pick" data-key="' + step.key + '" data-value="' + esc(o.v) + '">' +
      (o.icon ? '<span class="bio-id-emoji" aria-hidden="true">' + o.icon + '</span>' : '') +
      '<span class="bio-id-opt-body"><strong>' + esc(o.l) + '</strong>' + (o.d ? '<small>' + esc(o.d) + '</small>' : '') + '</span>' +
    '</button>'
  ).join('');
  const actions = paso > 1
    ? '<div class="sheet-actions">' +
        '<button type="button" class="btn" data-action="bio-id-back">Atrás</button>' +
        '<button type="button" class="btn" data-action="bio-id-reset">Reiniciar</button>' +
        '<button type="button" class="btn" data-action="close-sheet">Cerrar</button>' +
      '</div>'
    : '<div class="sheet-actions"><button type="button" class="btn" data-action="close-sheet">Cancelar</button></div>';
  return bars +
    '<p class="bio-id-help">' + esc(step.ayuda || '') + '</p>' +
    '<div class="bio-id-opts">' + opts + '</div>' +
    actions;
}

function bioIdResultadosHTML() {
  const sel = ui.bioId || {};
  const all = BIO_ESPECIES.map(bioIdMatch).filter(Boolean).sort((a, b) =>
    b.matched - a.matched || b.pct - a.pct || a.sp.nombre.localeCompare(b.sp.nombre, 'es')
  );
  const top = all.slice(0, 8);
  const chips = ['grupo', 'tamano', 'ambiente', 'actividad', 'evidencia']
    .map((k) => sel[k] ? '<span class="tag muted">' + esc(bioIdValorLabel(k, sel[k])) + '</span>' : '').join('');
  const resumen = '<div class="bio-id-resumen">' + (chips || '<span class="hint-text">Sin criterios seleccionados</span>') + '</div>';

  if (!top.length) {
    return resumen +
      '<div class="empty" style="margin-top:12px"><p>No hay especies en la guía que coincidan con esos criterios. Vuelve atrás y ajusta el grupo o el ambiente.</p></div>' +
      '<div class="sheet-actions">' +
        '<button type="button" class="btn" data-action="bio-id-back">Atrás</button>' +
        '<button type="button" class="btn" data-action="bio-id-reset">Reiniciar</button>' +
      '</div>';
  }

  const cards = top.map((r) => {
    const sp = r.sp;
    const label = r.asked === 0 ? 'Orientativa' : r.pct >= 75 ? 'Alta' : r.pct >= 50 ? 'Media' : 'Baja';
    const cls = r.asked > 0 && r.pct >= 75 ? 'ok' : r.asked > 0 && r.pct >= 50 ? 'warn' : 'muted';
    const reason = r.asked === 0
      ? 'Sin criterios seleccionados; vuelve atrás y elige al menos un grupo o rasgo.'
      : 'Coincide en ' + r.matched + ' de ' + r.asked + ' criterio' + (r.asked === 1 ? '' : 's') + (r.hits.length ? ' · ' + r.hits.join(', ') : '');
    return '<div class="card bio-id-res" data-especie="' + esc(sp.id) + '">' +
      '<div class="bio-id-res-head">' + bioArteHTML(sp.arte) +
        '<div class="bio-id-res-title">' +
          '<strong>' + esc(sp.nombre) + '</strong>' +
          '<small>' + esc(sp.cientifico) + '</small>' +
          '<span class="bio-id-res-tags"><span class="tag ' + cls + '">' + label + '</span><span class="tag muted">' + esc(sp.altitud) + '</span></span>' +
        '</div>' +
      '</div>' +
      '<p class="bio-id-why">' + esc(reason) + '</p>' +
      '<div class="row-actions bio-id-actions">' +
        '<button type="button" class="btn small" data-action="bio-ficha" data-id="' + esc(sp.id) + '">' + ICON.book + ' Ver ficha</button>' +
        '<button type="button" class="btn small primary" data-action="bio-registrar-especie" data-id="' + esc(sp.id) + '" data-tipo="avistamiento">' + ICON.paw + ' Registrar</button>' +
      '</div>' +
    '</div>';
  }).join('');

  return resumen +
    '<div class="bio-id-results">' + cards + '</div>' +
    (all.length > top.length ? '<p class="micro-help">Se muestran ' + top.length + ' de ' + all.length + ' especies compatibles. Afina las respuestas para acotar la lista.</p>' : '') +
    '<div class="sheet-actions">' +
      '<button type="button" class="btn" data-action="bio-id-back">Atrás</button>' +
      '<button type="button" class="btn" data-action="bio-id-reset">Reiniciar</button>' +
      '<button type="button" class="btn" data-action="close-sheet">Cerrar</button>' +
    '</div>';
}

function openBioIdSheet() {
  const id = ui.bioId || bioIdReset();
  const paso = Math.max(1, Math.min(6, Number(id.paso) || 1));
  id.paso = paso;
  if (paso <= 5) {
    const step = BIO_ID_PASOS[paso - 1];
    openSheet(sheetHead('Identificador guiado', 'Paso ' + paso + ' de 5 · ' + step.titulo) + bioIdPasoHTML(paso));
  } else {
    openSheet(sheetHead('Especies probables', 'Resultados según tus respuestas. Abre una ficha o registra el hallazgo.') + bioIdResultadosHTML());
  }
}

/* ---------------- biodiversidad · herramientas geográficas ---------------- */
function bioDms(val, hemiPos, hemiNeg) {
  const n = num(val);
  const abs = Math.abs(n);
  const total = Math.round(abs * 3600);
  const deg = Math.floor(total / 3600);
  const min = Math.floor((total % 3600) / 60);
  const sec = total % 60;
  return deg + '°' + String(min).padStart(2, '0') + "'" + String(sec).padStart(2, '0') + '"' + (n >= 0 ? hemiPos : hemiNeg);
}

function bioGeoEstadoList(lat, lng) {
  return BIO_ESTADOS.filter((e) => lat >= e.latMin && lat <= e.latMax && lng >= e.lngMin && lng <= e.lngMax);
}

function bioGeoAltValue() {
  const raw = String(ui.bioGeoAlt == null ? '' : ui.bioGeoAlt).trim();
  if (raw === '') return null;
  const n = num(raw);
  return Number.isFinite(n) ? n : null;
}

function bioProbablesList(ambiente, alt) {
  return BIO_ESPECIES.filter((sp) => {
    if (ambiente && !(sp.ambientes || []).includes(ambiente)) return false;
    if (alt != null) return alt >= sp.altMin && alt <= sp.altMax;
    return true;
  });
}

function bioGeoOutHTML() {
  if (ui.geoError) return '<div class="bio-geo-err">' + esc(ui.geoError) + '</div>';
  if (!ui.geoShow) return '<p class="hint-text">Captura latitud y longitud y pulsa Convertir, o usa el GPS. Acepta signo negativo para oeste y sur.</p>';
  const lat = num(ui.geoLat), lng = num(ui.geoLng);
  const uAuto = latLngToUtm(lat, lng);
  const u12 = latLngToUtm(lat, lng, 12);
  const u13 = latLngToUtm(lat, lng, 13);
  const pref = ui.geoZone === '12' ? 12 : ui.geoZone === '13' ? 13 : (lng < -108 ? 12 : 13);
  const estado = bioGeoEstadoList(lat, lng);
  const utmLine = (label, u, key) =>
    '<div class="bio-geo-line' + (key === pref ? ' pref' : '') + '">' +
      '<span>' + esc(label) + (key === pref ? ' <em>preferida</em>' : '') + '</span>' +
      '<strong>' + esc(u ? (u.label + ' · E ' + fmt(u.easting, 0) + ' m · N ' + fmt(u.northing, 0) + ' m') : '—') + '</strong>' +
    '</div>';
  return '' +
    '<div class="bio-geo-line"><span>Grados decimales</span><strong>' + lat.toFixed(6) + ', ' + lng.toFixed(6) + '</strong></div>' +
    '<div class="bio-geo-line"><span>Grados, minutos y segundos</span><strong>' + esc(bioDms(lat, 'N', 'S') + ' ' + bioDms(lng, 'E', 'W')) + '</strong></div>' +
    utmLine('UTM automática', uAuto, 0) +
    utmLine('UTM 12N', u12, 12) +
    utmLine('UTM 13N', u13, 13) +
    '<div class="bio-geo-line"><span>Zona sugerida (108° W)</span><strong>' + (lng < -108 ? '12N · poniente de 108° W' : '13N · oriente de 108° W') + '</strong></div>' +
    '<div class="bio-geo-line"><span>Estados posibles</span><strong>' + (estado.length ? esc(estado.map((e) => e.nombre).join(', ')) : 'Fuera de los recuadros de Chihuahua, Durango y Sinaloa') + '</strong></div>' +
    (estado.length ? '<p class="micro-help">Recuadros estatales aproximados: el límite real no es rectangular. Confirma en campo.</p>' : '');
}

function updateGeoToolUI() {
  const latEl = $('#geo-lat'), lngEl = $('#geo-lng');
  if (latEl && document.activeElement !== latEl) latEl.value = ui.geoLat || '';
  if (lngEl && document.activeElement !== lngEl) lngEl.value = ui.geoLng || '';
  const out = $('#geo-out');
  if (out) out.innerHTML = bioGeoOutHTML();
}

function geoConvertFromInputs() {
  const latEl = $('#geo-lat'), lngEl = $('#geo-lng');
  const rawLat = latEl ? latEl.value.trim() : String(ui.geoLat || '').trim();
  const rawLng = lngEl ? lngEl.value.trim() : String(ui.geoLng || '').trim();
  ui.geoLat = rawLat; ui.geoLng = rawLng;
  const lat = num(rawLat), lng = num(rawLng);
  if (rawLat === '' || rawLng === '' || !Number.isFinite(lat) || !Number.isFinite(lng)) {
    ui.geoShow = false;
    ui.geoError = 'Escribe latitud y longitud numéricas. Ejemplo: 29.241144 y -108.173278.';
  } else if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
    ui.geoShow = false;
    ui.geoError = 'Latitud fuera de -90 a 90 o longitud fuera de -180 a 180.';
  } else {
    ui.geoError = ''; ui.geoShow = true;
  }
  updateGeoToolUI();
}

function geoApplyPos(pos) {
  if (!pos || !Number.isFinite(Number(pos.lat)) || !Number.isFinite(Number(pos.lng))) {
    toast('Sin señal GPS disponible');
    return;
  }
  ui.geoLat = Number(pos.lat).toFixed(6);
  ui.geoLng = Number(pos.lng).toFixed(6);
  ui.geoShow = true; ui.geoError = '';
  updateGeoToolUI();
  toast('Ubicación GPS convertida');
}

function bioGeoHerramientaHTML() {
  return '' +
    '<div class="card bio-geo-card">' +
      '<span class="bio-id-kicker">Herramienta de campo</span>' +
      '<h3>Coordenadas, DMS y UTM</h3>' +
      '<p class="hint-text">Convierte latitud/longitud a grados decimales, grados-minutos-segundos y UTM (WGS84). Funciona sin conexión.</p>' +
      '<div class="field-row">' +
        '<label class="field"><span>Latitud (°)</span><input id="geo-lat" type="number" step="any" inputmode="decimal" placeholder="29.241144" value="' + esc(ui.geoLat || '') + '"></label>' +
        '<label class="field"><span>Longitud (°)</span><input id="geo-lng" type="number" step="any" inputmode="decimal" placeholder="-108.173278" value="' + esc(ui.geoLng || '') + '"></label>' +
      '</div>' +
      '<div class="field-row">' +
        '<label class="field"><span>Zona UTM preferida</span><select id="geo-zone" aria-label="Zona UTM preferida">' +
          '<option value="auto"' + ((ui.geoZone || 'auto') === 'auto' ? ' selected' : '') + '>Automática</option>' +
          '<option value="12"' + (ui.geoZone === '12' ? ' selected' : '') + '>12N</option>' +
          '<option value="13"' + (ui.geoZone === '13' ? ' selected' : '') + '>13N</option>' +
        '</select></label>' +
      '</div>' +
      '<div class="bio-gps-row bio-geo-btns">' +
        '<button type="button" class="btn primary" data-action="geo-convert">' + ICON.calc + ' Convertir</button>' +
        '<button type="button" class="btn" data-action="geo-use-gps">' + ICON.target + ' Usar GPS</button>' +
        '<button type="button" class="btn" data-action="geo-clear">Limpiar</button>' +
      '</div>' +
      '<div id="geo-out" class="bio-geo-out" aria-live="polite">' + bioGeoOutHTML() + '</div>' +
      '<p class="micro-help">' + esc(BIO_UTM_NOTA) + '</p>' +
    '</div>';
}

function bioGeoProbablesHTML() {
  const list = bioProbablesList(ui.bioGeoAmbiente || '', bioGeoAltValue());
  if (!list.length) {
    return '<div class="empty-cell" style="padding:18px">Sin especies de la guía para ese ambiente y altitud. Prueba con otro ambiente o rango.</div>';
  }
  return list.map(bioSpRowHTML).join('');
}

function updateGeoProbables() {
  const box = $('#geo-prob-list');
  if (box) box.innerHTML = bioGeoProbablesHTML();
  const cnt = $('#geo-prob-count');
  if (cnt) cnt.textContent = bioProbablesList(ui.bioGeoAmbiente || '', bioGeoAltValue()).length + ' de ' + BIO_ESPECIES.length;
}

function bioTerritorioHTML() {
  const spLink = (id) => {
    const sp = bioEspecieById(id);
    return sp ? '<button type="button" class="bio-sp-chip" data-action="bio-ficha" data-id="' + esc(sp.id) + '">' + esc(sp.nombre) + '</button>' : '';
  };
  const ambOptions = Object.keys(BIO_AMBIENTES).map((k) =>
    '<option value="' + esc(k) + '"' + (ui.bioGeoAmbiente === k ? ' selected' : '') + '>' + esc(BIO_AMBIENTES[k].label) + '</option>'
  ).join('');
  const altVal = ui.bioGeoAlt == null ? '' : String(ui.bioGeoAlt);
  const probCount = bioProbablesList(ui.bioGeoAmbiente || '', bioGeoAltValue()).length;

  const estadosHTML = '<div class="bio-estados">' + BIO_ESTADOS.map((e) =>
    '<div class="bio-estado"><strong>' + esc(e.nombre) + ' <small>' + esc(e.abbr) + '</small></strong><span>' + esc(e.region) + '</span></div>'
  ).join('') + '</div>';

  const pisosHTML = BIO_PISOS.map((p, i) => {
    const sps = (p.especies || []).map(bioEspecieById).filter(Boolean);
    return '<details class="card bio-fold bio-piso"' + (i === 3 ? ' open' : '') + '>' +
      '<summary><span class="bio-fold-title"><strong>' + esc(p.rango) + ' · ' + esc(p.titulo) + '</strong><small>' + esc(p.estados) + '</small></span><span class="chev" aria-hidden="true">' + ICON.chev + '</span></summary>' +
      '<div class="bio-fold-body">' +
        '<p>' + esc(p.vegetacion) + '</p>' +
        '<div class="bio-species-chips">' + sps.map((sp) => spLink(sp.id)).join('') + '</div>' +
        '<p class="bio-piso-nota"><b>Ambientes:</b> ' + esc((p.ambientes || []).map((k) => (BIO_AMBIENTES[k] || {}).label || k).join(' · ')) + '</p>' +
        (p.nota ? '<p class="bio-piso-nota">' + esc(p.nota) + '</p>' : '') +
      '</div>' +
    '</details>';
  }).join('');

  const regionesHTML = BIO_REGIONES.map((rg) => {
    const sps = (rg.especies || []).map(bioEspecieById).filter(Boolean);
    return '<details class="card bio-fold bio-region">' +
      '<summary><span class="bio-fold-title"><strong>' + esc(rg.nombre) + '</strong><small>' + esc(rg.tipo) + ' · ' + esc(rg.estado) + ' · ' + esc(rg.altitud) + '</small></span><span class="chev" aria-hidden="true">' + ICON.chev + '</span></summary>' +
      '<div class="bio-fold-body">' +
        '<p>' + esc(rg.desc) + '</p>' +
        '<div class="bio-ficha-facts">' +
          '<div class="bio-fact"><span>Municipios y zona</span><strong>' + esc(rg.municipios) + '</strong></div>' +
          '<div class="bio-fact"><span>Altitud</span><strong>' + esc(rg.altitud) + '</strong></div>' +
          '<div class="bio-fact"><span>Ambientes</span><strong>' + esc((rg.ambientes || []).map((k) => (BIO_AMBIENTES[k] || {}).label || k).join(' · ')) + '</strong></div>' +
        '</div>' +
        '<div class="bio-species-chips">' + sps.map((sp) => spLink(sp.id)).join('') + '</div>' +
        (rg.nota ? '<p class="bio-piso-nota"><b>Nota:</b> ' + esc(rg.nota) + '</p>' : '') +
      '</div>' +
    '</details>';
  }).join('');

  const cuencasHTML = BIO_CUENCAS.map((cu) =>
    '<details class="card bio-fold bio-cuenca">' +
      '<summary><span class="bio-fold-title"><strong>' + esc(cu.nombre) + '</strong><small>' + esc(cu.estados) + ' · ' + esc(cu.desembocadura) + '</small></span><span class="chev" aria-hidden="true">' + ICON.chev + '</span></summary>' +
      '<div class="bio-fold-body">' +
        '<p>' + esc(cu.desc) + '</p>' +
        '<p class="bio-piso-nota"><b>Región:</b> ' + esc(cu.region) + '</p>' +
      '</div>' +
    '</details>'
  ).join('');

  return '' +
    '<div class="notice-card bio-notice">' +
      '<div><strong>Territorio y paisaje de la Sierra Madre Occidental.</strong> ' +
      'Consulta coordenadas, pisos altitudinales, regiones y áreas naturales protegidas de referencia, cuencas hidrográficas y especies probables por ambiente y altitud en Chihuahua, Durango y Sinaloa. ' +
      'La delimitación de las áreas protegidas y los rangos de especies son orientativos: confirma con CONANP, CONABIO y las autoridades ambientales.</div>' +
    '</div>' +
    bioGeoHerramientaHTML() +
    '<div class="card bio-prob-card">' +
      '<span class="bio-id-kicker">Consulta rápida</span>' +
      '<h3>Especies probables por ambiente y altitud</h3>' +
      '<p class="hint-text">Elige el ambiente y escribe una altitud (m s.n.m.) para filtrar las fichas compatibles.</p>' +
      '<div class="field-row">' +
        '<label class="field"><span>Ambiente</span><select id="geo-ambiente" aria-label="Ambiente para especies probables">' + ambOptions + '</select></label>' +
        '<label class="field"><span>Altitud (m)</span><input id="geo-alt" type="number" step="50" inputmode="numeric" min="0" max="4500" placeholder="2200" value="' + esc(altVal) + '"></label>' +
      '</div>' +
      '<div class="section-head bio-list-head"><h2>Coincidencias</h2><span class="hint" id="geo-prob-count">' + probCount + ' de ' + BIO_ESPECIES.length + '</span></div>' +
      '<div id="geo-prob-list" class="bio-sp-rows">' + bioGeoProbablesHTML() + '</div>' +
    '</div>' +
    '<div class="section-head bio-list-head"><h2>Estados de referencia</h2><span class="hint">recuadros aproximados</span></div>' +
    estadosHTML +
    '<div class="section-head bio-list-head"><h2>Pisos altitudinales</h2><span class="hint">' + BIO_PISOS.length + ' pisos · 0 a más de 3,200 m</span></div>' +
    '<div class="bio-folds">' + pisosHTML + '</div>' +
    '<div class="section-head bio-list-head"><h2>Regiones y áreas naturales protegidas</h2><span class="hint">' + BIO_REGIONES.length + ' de referencia</span></div>' +
    '<div class="bio-folds">' + regionesHTML + '</div>' +
    '<div class="section-head bio-list-head"><h2>Cuencas hidrográficas</h2><span class="hint">' + BIO_CUENCAS.length + ' cuencas</span></div>' +
    '<div class="bio-folds">' + cuencasHTML + '</div>' +
    '<p class="micro-help">Acervo geográfico curado sin conexión. Las categorías de las áreas naturales protegidas y sus límites pueden cambiar: verifica con CONANP y las gacetas ecológicas oficiales antes de usarlos en trámites.</p>';
}

/* ---------------- guía ---------------- */
/* ---------------- SiBiFor: validación, formulario y calculadora ---------------- */
function sibiforValidateParams(tipo, params, tref) {
  const p = params || {};
  if (tipo === 'volumen') {
    if (!(num(p.a0) > 0 && num(p.a1) > 0 && num(p.a2) > 0)) return 'a0, a1 y a2 deben ser mayores a 0';
    if (num(p.b0) < 0) return 'b0 no puede ser negativo';
    if (num(p.g2) < 0) return 'g2 no puede ser negativo';
    return '';
  }
  if (tipo === 'ahusamiento') {
    if (!(num(p.a0) > 0 && num(p.a1) > 0 && num(p.a2) > 0)) return 'a0, a1 y a2 deben ser mayores a 0';
    if (!(num(p.b1) > 0 && num(p.b2) > 0 && num(p.b3) > 0)) return 'b1, b2 y b3 deben ser mayores a 0';
    if (!(num(p.p1) > 0 && num(p.p2) > num(p.p1) && num(p.p2) < 1)) return 'Debe cumplirse 0 < p1 < p2 < 1';
    if (!(num(p.g1) > 0 && num(p.g2) > 0)) return 'g1 y g2 deben ser mayores a 0';
    return '';
  }
  if (!(num(p.a) > 0)) return 'El parámetro a debe ser mayor a 0';
  if (num(p.b1) === 0) return 'El parámetro b1 no puede ser 0';
  if (!(num(tref) > 0)) return 'La edad de referencia t_ref debe ser mayor a 0 años';
  return '';
}

function sibiforFiltered() {
  const q = normKey(ui.sibiforQuery);
  const est = ui.sibiforEstado;
  return sibiforList().filter((r) => {
    if (est && r.estado !== est) return false;
    if (!q) return true;
    return [r.especie, r.sp, r.umafor, r.umaforNombre, r.estado, sibiforEstadoNombre(r.estado), r.fuente, sibiforTipoInfo(r.tipo).label]
      .some((x) => normKey(x).includes(q));
  }).sort((a, b) => (a.estado + a.umafor + a.tipo + a.especie).localeCompare(b.estado + b.umafor + b.tipo + b.especie, 'es'));
}

function sibiforCardHTML(rec) {
  const eNom = sibiforEstadoNombre(rec.estado) || ('Estado ' + rec.estado);
  const tipo = sibiforTipoInfo(rec.tipo);
  const stats = [];
  if (rec.tipo === 'sitio' && rec.tref > 0) stats.push('t_ref ' + sibiforNumFmt(rec.tref) + ' años');
  if (rec.stats && rec.stats.n > 0) stats.push('n = ' + fmt(rec.stats.n, 0));
  if (rec.stats && rec.stats.r2 > 0) stats.push('R² = ' + sibiforNumFmt(rec.stats.r2));
  if (rec.stats && rec.stats.remc > 0) stats.push('REMC = ' + sibiforNumFmt(rec.stats.remc));
  const editor = canManageData();
  return '<div class="card sib-card" data-sib-id="' + esc(rec.id) + '" data-sib-tipo="' + esc(rec.tipo) + '" data-sib-estado="' + esc(rec.estado) + '">' +
    '<div class="sib-card-top">' +
      '<div class="sib-species"><strong>' + esc(rec.especie) + '</strong>' +
        '<span class="sib-sub">' + esc(eNom) + ' · UMAFOR ' + esc(rec.umafor) + (rec.umaforNombre ? ' ' + esc(rec.umaforNombre) : '') + (rec.sp ? ' · sp ' + esc(rec.sp) : '') + '</span>' +
      '</div>' +
      '<span class="tag sib-tipo ' + esc(rec.tipo) + '">' + esc(tipo.label) + '</span>' +
    '</div>' +
    '<div class="sib-badges">' +
      (SIBIFOR_PILOTO.includes(rec.estado) ? '<span class="tag ok">piloto</span>' : '') +
      (rec.origen === 'umafor1005' ? '<span class="tag ok">UMAFOR 1005</span>' : '') +
      (rec.esEjemplo ? '<span class="tag warn">ejemplo del manual</span>' : (rec.origen === 'umafor1005' ? '' : '<span class="tag muted">capturado</span>')) +
      '<span class="tag muted">' + esc(grupoById(rec.grupo).nombre) + '</span>' +
      (rec.tipo === 'volumen' ? '<span class="tag muted">' + esc(sibiforVolTipoLabel(rec)) + '</span>' : '') +
    '</div>' +
    '<div class="sib-params">' + esc(sibiforParamSummary(rec)) + '</div>' +
    (stats.length ? '<div class="sib-stats">' + esc(stats.join(' · ')) + '</div>' : '') +
    (rec.fuente ? '<div class="sib-meta"><b>Fuente:</b> ' + esc(rec.fuente) + '</div>' : '') +
    (rec.notas ? '<div class="sib-meta"><b>Notas:</b> ' + esc(rec.notas) + '</div>' : '') +
    '<div class="sib-actions">' +
      '<button class="btn small primary" data-action="calc-sibifor" data-id="' + esc(rec.id) + '">' + ICON.calc + ' Calcular</button>' +
      (editor
        ? '<button class="btn small" data-action="edit-sibifor" data-id="' + esc(rec.id) + '">' + ICON.edit + ' Editar</button>' +
          '<button class="btn small" data-action="del-sibifor" data-id="' + esc(rec.id) + '" aria-label="Eliminar parámetro">' + ICON.trash + '</button>'
        : '') +
    '</div>' +
  '</div>';
}

function sibiforListHTML() {
  const list = sibiforFiltered();
  if (!list.length) {
    const any = sibiforList().length;
    return '<div class="empty" style="margin-top:16px">' +
      '<div class="empty-ico">' + ICON.calc + '</div>' +
      '<h3>' + (any ? 'Sin resultados' : 'Sin parámetros SiBiFor') + '</h3>' +
      '<p>' + (any
        ? 'Prueba con otro estado, UMAFOR o especie.'
        : 'Captura las ecuaciones por UMAFOR que te entregue CONAFOR o tu prestador de servicios técnicos. Los ejemplos del manual son solo demostrativos.') + '</p>' +
      (canManageData() && !any ? '<button class="btn primary" data-action="add-sibifor">' + ICON.plus + ' Capturar parámetro</button>' : '') +
    '</div>';
  }
  return list.map(sibiforCardHTML).join('');
}

function updateSibiforList() {
  const box = $('#sibifor-list');
  if (box) box.innerHTML = sibiforListHTML();
  const cnt = $('#sibifor-count');
  if (cnt) cnt.textContent = sibiforFiltered().length + ' de ' + sibiforList().length;
}

function viewSibifor() {
  const all = sibiforList();
  const editor = canManageData();
  const estado = ui.sibiforEstado;
  const chips =
    '<button class="chip' + (!estado ? ' on' : '') + '" data-action="sibifor-estado" data-estado="">Todos <b>' + all.length + '</b></button>' +
    SIBIFOR_PILOTO.map((c) => {
      const n = all.filter((r) => r.estado === c).length;
      return '<button class="chip' + (estado === c ? ' on' : '') + '" data-action="sibifor-estado" data-estado="' + c + '">' +
        esc(sibiforEstadoNombre(c)) + ' <b>' + n + '</b></button>';
    }).join('');
  const ejDisponibles = sibiforEjemplos().filter((e) => !all.some((r) => r.id === e.id)).length;
  return '' +
    '<div class="notice-card sib-notice">' +
      '<div><strong>SiBiFor · parámetros biométricos por UMAFOR.</strong> ' +
      'Estados piloto: <strong>Chihuahua, Durango y Sinaloa</strong>. Las ecuaciones oficiales por UMAFOR y especie (6,414 modelos) vienen en el CD-ROM anexo al manual CONAFOR (2018), que no está incluido en el PDF: captura y valida aquí las tablas oficiales que tengas. Los registros marcados <em>ejemplo del manual</em> son solo demostrativos y no sustituyen los parámetros oficiales.</div>' +
    '</div>' +
    '<div class="card sib-umafor-note" style="margin-bottom:10px"><strong>UMAFOR 1005 · modelos regionales incluidos.</strong> ' +
      'Para predios dentro de la UMAFOR 1005 “Santiago Papasquiaro y Anexos” se incluyen los 16 modelos Schumacher-Hall publicados por Quiñonez-Barraza (INIFAP, 2015): Vf (fuste) y Vta (total árbol) para 8 especies. ' +
      'El predio se vincula por su UMAFOR detectada con el límite geográfico y en <strong>Marqueo</strong> eliges fórmula + coeficiente o modelos SiBiFor.</div>' +
    '<div class="chips sib-chips">' + chips + '</div>' +
    '<div class="sib-tools">' +
      '<input id="sibifor-search" type="search" placeholder="Buscar UMAFOR, especie o fuente" value="' + esc(ui.sibiforQuery) + '" aria-label="Buscar parámetro SiBiFor">' +
      (editor ? '<button class="btn small primary" data-action="add-sibifor">' + ICON.plus + ' Nuevo</button>' : '') +
    '</div>' +
    '<div class="section-head" style="margin-top:12px"><h2>Parámetros capturados</h2><span class="hint" id="sibifor-count">' + sibiforFiltered().length + ' de ' + all.length + '</span></div>' +
    '<div id="sibifor-list" class="sib-list">' + sibiforListHTML() + '</div>' +
    (ejDisponibles > 0 && editor
      ? '<div class="card sib-ejemplos-card"><p class="hint-text" style="margin:0 0 10px">Hay ' + ejDisponibles + ' ejemplo(s) del manual CONAFOR para la UMAFOR 0801 (Casas Grandes, Chihuahua) que puedes cargar como referencia editable. Verifica siempre contra tus tablas oficiales.</p>' +
        '<button class="btn small" data-action="sibifor-ejemplos">' + ICON.down + ' Cargar ejemplos del manual (0801 Chihuahua)</button></div>'
      : '') +
    '<p class="micro-help">Modelos: Schumacher-Hall (volumen), Fang et al. 2000 (ahusamiento-volumen) e índice de sitio GADA Chapman-Richards. Fuente: Manual SiBiFor 2018, CONAFOR-CONACYT, Vargas-Larreta et al.</p>';
}

function sibiforEstadoOptions(sel) {
  return '<option value="">Selecciona…</option>' + SIBIFOR_ESTADOS.map((e) =>
    '<option value="' + e.c + '"' + (sel === e.c ? ' selected' : '') + '>' + e.c + ' · ' + esc(e.n) + (SIBIFOR_PILOTO.includes(e.c) ? ' (piloto)' : '') + '</option>'
  ).join('');
}
function sibiforTipoOptions(sel) {
  const labels = {
    volumen: 'Volumen (Schumacher-Hall)',
    ahusamiento: 'Ahusamiento-volumen (Fang et al. 2000)',
    sitio: 'Índice de sitio (GADA Chapman-Richards)'
  };
  return Object.keys(SIBIFOR_TIPOS).map((k) =>
    '<option value="' + k + '"' + (sel === k ? ' selected' : '') + '>' + esc(labels[k] || SIBIFOR_TIPOS[k].label) + '</option>'
  ).join('');
}
function sibiforNumField(name, label, value, placeholder) {
  const val = (value === '' || value == null) ? '' : String(value);
  return '<label class="field"><span>' + esc(label) + '</span>' +
    '<input name="' + name + '" inputmode="decimal" autocomplete="off" placeholder="' + esc(placeholder || '') + '" value="' + esc(val) + '"></label>';
}

function openSibiforSheet(rec) {
  if (!canManageData()) { toast('Solo un administrador o responsable técnico puede editar los parámetros SiBiFor'); return; }
  const isNew = !rec;
  const r = rec || {
    id: '', tipo: 'volumen', estado: '', umafor: '', umaforNombre: '', sp: '', especie: '', grupo: 'pino',
    volTipo: 'fuste', params: {}, stats: {}, tref: 0, fuente: '', notas: '', esEjemplo: false, origen: 'capturado'
  };
  const p = r.params || {};
  const st = r.stats || {};
  const grupos = db.config.grupos.map((g) =>
    '<option value="' + esc(g.id) + '"' + (r.grupo === g.id ? ' selected' : '') + '>' + esc(g.nombre) + '</option>'
  ).join('');
  const hiddenGroup = (t) => (r.tipo === t ? '' : ' hidden');
  const val = (x) => (x === '' || x == null ? '' : x);
  openSheet(
    sheetHead(isNew ? 'Nuevo parámetro SiBiFor' : 'Editar parámetro SiBiFor',
      'Captura por estado, UMAFOR y especie. Los campos se validan antes de guardar.') +
    '<form data-form="sibifor" data-id="' + esc(r.id || '') + '" novalidate>' +
      '<label class="field"><span>Tipo de modelo</span><select name="sb_tipo">' + sibiforTipoOptions(r.tipo) + '</select></label>' +
      '<div class="field-row">' +
        '<label class="field"><span>Estado</span><select name="sb_estado">' + sibiforEstadoOptions(r.estado) + '</select></label>' +
        '<label class="field"><span>Clave de UMAFOR (4 dígitos)</span><input name="sb_umafor" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="0801" value="' + esc(val(r.umafor)) + '"></label>' +
      '</div>' +
      '<label class="field"><span>Nombre de la UMAFOR (opcional)</span><input name="sb_umafor_nombre" autocomplete="off" placeholder="Casas Grandes" value="' + esc(val(r.umaforNombre)) + '"></label>' +
      '<div class="field-row">' +
        '<label class="field"><span>Código de especie sp (opcional)</span><input name="sb_sp" inputmode="numeric" autocomplete="off" placeholder="3" value="' + esc(val(r.sp)) + '"></label>' +
        '<label class="field"><span>Grupo de especie</span><select name="sb_grupo">' + grupos + '</select></label>' +
      '</div>' +
      '<label class="field"><span>Especie</span><input name="sb_especie" autocomplete="off" placeholder="Pinus durangensis" value="' + esc(r.especie || '') + '"></label>' +
      '<div class="sib-params-group" data-sib-params="volumen"' + hiddenGroup('volumen') + '>' +
        '<div class="form-sub">Parámetros · volumen (Schumacher-Hall)</div>' +
        '<label class="field"><span>Tipo de volumen</span><select name="sb_vol_tipo">' +
          '<option value="fuste"' + (r.volTipo !== 'total' ? ' selected' : '') + '>Fuste (Vf) · volumen de fuste con corteza</option>' +
          '<option value="total"' + (r.volTipo === 'total' ? ' selected' : '') + '>Total árbol (Vta) · incluye ramas</option>' +
        '</select></label>' +
        '<div class="field-row three">' +
          sibiforNumField('sb_a0', 'a0', val(p.a0), '0.000055') +
          sibiforNumField('sb_a1', 'a1', val(p.a1), '1.956748') +
          sibiforNumField('sb_a2', 'a2', val(p.a2), '0.945138') +
        '</div>' +
        '<div class="field-row">' +
          sibiforNumField('sb_b0', 'b0 (ramas: b0·d²)', val(p.b0), '0.000068') +
          sibiforNumField('sb_g2', 'g2 (δ1: vrtasc = vrtacc·δ1)', val(p.g2), 'opcional') +
        '</div>' +
        '<p class="hint-text">vrtacc = a0·d^a1·h^a2 · vramascc = b0·d² · vtacc = vrtacc + vramascc · vrtasc = vrtacc·g2. Aplica a d > 7.5 cm. Para Vta usa a0, a1, a2 de la ecuación total y b0 = 0.</p>' +
      '</div>' +
      '<div class="sib-params-group" data-sib-params="ahusamiento"' + hiddenGroup('ahusamiento') + '>' +
        '<div class="form-sub">Parámetros · ahusamiento-volumen (Fang et al. 2000)</div>' +
        '<div class="field-row three">' +
          sibiforNumField('sb_f_a0', 'a0', val(p.a0), '0.000044') +
          sibiforNumField('sb_f_a1', 'a1', val(p.a1), '2.052745') +
          sibiforNumField('sb_f_a2', 'a2', val(p.a2), '0.897032') +
        '</div>' +
        '<div class="field-row three">' +
          sibiforNumField('sb_f_b1', 'b1', val(p.b1), '0.000008') +
          sibiforNumField('sb_f_b2', 'b2', val(p.b2), '0.000037') +
          sibiforNumField('sb_f_b3', 'b3', val(p.b3), '0.000029') +
        '</div>' +
        '<div class="field-row">' +
          sibiforNumField('sb_f_p1', 'p1 (punto de inflexión)', val(p.p1), '0.045209') +
          sibiforNumField('sb_f_p2', 'p2 (cambio de tramo)', val(p.p2), '0.639983') +
        '</div>' +
        '<div class="field-row">' +
          sibiforNumField('sb_f_g1', 'g1 (corteza en diámetro)', val(p.g1), '0.883794') +
          sibiforNumField('sb_f_g2', 'g2 (δ1 de volumen)', val(p.g2), '0.796097') +
        '</div>' +
        '<p class="hint-text">Sistema compatible: deben cumplirse a0,a1,a2,b1,b2,b3,g1,g2 &gt; 0 y 0 &lt; p1 &lt; p2 &lt; 1.</p>' +
      '</div>' +
      '<div class="sib-params-group" data-sib-params="sitio"' + hiddenGroup('sitio') + '>' +
        '<div class="form-sub">Parámetros · índice de sitio (GADA Chapman-Richards)</div>' +
        '<div class="field-row three">' +
          sibiforNumField('sb_s_a', 'a', val(p.a), '0.054606') +
          sibiforNumField('sb_s_b0', 'b0', val(p.b0), '-1.04135') +
          sibiforNumField('sb_s_b1', 'b1', val(p.b1), '11.93028') +
        '</div>' +
        '<div class="field-row">' +
          sibiforNumField('sb_s_tref', 'Edad de referencia t_ref (años)', r.tref > 0 ? r.tref : '', '40') +
        '</div>' +
        '<p class="hint-text">IS = H1·[f(t_ref)/f(t1)]^(b0 + b1/X), con f(t) = 1 − e^(−a·t).</p>' +
      '</div>' +
      '<div class="form-sub">Estadísticos de ajuste (opcional)</div>' +
      '<div class="field-row three">' +
        sibiforNumField('sb_n', 'n', st.n > 0 ? st.n : '', '151') +
        sibiforNumField('sb_remc', 'REMC', st.remc > 0 ? st.remc : '', '0.119') +
        sibiforNumField('sb_r2', 'R²', st.r2 > 0 ? st.r2 : '', '0.98') +
      '</div>' +
      '<label class="field"><span>Fuente (documento, tabla, página)</span><input name="sb_fuente" autocomplete="off" placeholder="Manual SiBiFor 2018, Cuadro 6 (2)" value="' + esc(r.fuente || '') + '"></label>' +
      '<label class="field"><span>Notas</span><textarea name="sb_notas" placeholder="Observaciones, erratas, unidad de volumen...">' + esc(r.notas || '') + '</textarea></label>' +
      '<label class="check-row"><input type="checkbox" name="sb_ejemplo"' + (r.esEjemplo ? ' checked' : '') + '> Marcar como ejemplo o demostración (no oficial)</label>' +
      '<div class="sheet-actions">' +
        '<button type="button" class="btn" data-action="close-sheet">Cancelar</button>' +
        '<button type="submit" class="btn primary">' + (isNew ? 'Guardar parámetro' : 'Guardar cambios') + '</button>' +
      '</div>' +
    '</form>'
  );
}

function sibiforCalcDefaults(rec) {
  if (rec.tipo === 'volumen') return { d: '30', h: '20' };
  if (rec.tipo === 'ahusamiento') return { d: '30', h: '20', hst: '0.3', hi: '10' };
  return { H1: '18', t1: '10', tref: String(rec.tref > 0 ? rec.tref : 40), t2: '' };
}
function sibiforCalcFieldsHTML(rec, vals) {
  const f = (name, label, value) =>
    '<label class="field"><span>' + esc(label) + '</span><input type="number" step="any" inputmode="decimal" data-sib-calc-field="' + name + '" value="' + esc(value) + '"></label>';
  if (rec.tipo === 'volumen') {
    return '<div class="field-row">' + f('d', 'Diámetro normal d (cm)', vals.d) + f('h', 'Altura total h (m)', vals.h) + '</div>' +
      '<p class="hint-text">Válido para d &gt; 7.5 cm.</p>';
  }
  if (rec.tipo === 'ahusamiento') {
    return '<div class="field-row">' + f('d', 'Diámetro normal d (cm)', vals.d) + f('h', 'Altura total h (m)', vals.h) + '</div>' +
      '<div class="field-row three">' + f('hst', 'Altura del tocón (m)', vals.hst) + f('hi', 'Altura de interés (m)', vals.hi) + '</div>' +
      '<p class="hint-text">d &gt; 7.5 cm · 0 ≤ tocón &lt; h · tocón ≤ altura de interés ≤ h.</p>';
  }
  return '<div class="field-row three">' + f('H1', 'Altura dominante H1 (m)', vals.H1) + f('t1', 'Edad actual t1 (años)', vals.t1) + f('tref', 'Edad de referencia (años)', vals.tref) + '</div>' +
    '<div class="field-row">' + f('t2', 'Edad futura t2 (años, opcional)', vals.t2) + '</div>';
}
function sibiforCalcOutputsHTML(rec, vals) {
  if (rec.tipo === 'volumen') {
    const res = sibiforCalcVolumen(rec, vals.d, vals.h);
    if (!res.ok) return '<div class="sib-err">' + esc(res.error) + '</div>';
    if (rec.volTipo === 'total') {
      return '<div class="kv"><span>Volumen total árbol · Vta</span><strong>' + fmt(res.vrtacc, 4) + ' m³</strong></div>' +
        '<div class="kv"><span>Ecuación</span><strong>Vta = β0·d^β1·h^β2</strong></div>';
    }
    const p = rec.params || {};
    let html = '<div class="kv"><span>Volumen de fuste con corteza · vrtacc</span><strong>' + fmt(res.vrtacc, 4) + ' m³</strong></div>';
    if (num(p.b0) > 0) {
      html += '<div class="kv"><span>Volumen de ramas con corteza · vramascc</span><strong>' + fmt(res.vramas, 4) + ' m³</strong></div>' +
        '<div class="kv"><span>Volumen total árbol con corteza · vtacc</span><strong>' + fmt(res.vtacc, 4) + ' m³</strong></div>';
    }
    html += res.vrtasc != null
      ? '<div class="kv"><span>Volumen de fuste sin corteza · vrtasc</span><strong>' + fmt(res.vrtasc, 4) + ' m³</strong></div>'
      : '<div class="kv"><span>Volumen sin corteza · vrtasc</span><strong>Sin g2 capturado</strong></div>';
    return html;
  }
  if (rec.tipo === 'ahusamiento') {
    const res = sibiforCalcFang(rec, vals.d, vals.h, vals.hst, vals.hi);
    if (!res.ok) return '<div class="sib-err">' + esc(res.error) + '</div>';
    const tramo = res.I2 ? 'superior (q ≥ p2)' : res.I1 ? 'medio (p1 ≤ q &lt; p2)' : 'base (q &lt; p1)';
    return '<div class="kv"><span>Diámetro a la altura de interés · di</span><strong>' + fmt(res.di, 2) + ' cm</strong></div>' +
      '<div class="kv"><span>Diámetro con corteza · di·g1</span><strong>' + fmt(res.disc, 2) + ' cm</strong></div>' +
      '<div class="kv"><span>Volumen total del fuste · V</span><strong>' + fmt(res.V, 3) + ' m³</strong></div>' +
      '<div class="kv"><span>Volumen hasta la altura de interés · vi</span><strong>' + fmt(res.vi, 3) + ' m³</strong></div>' +
      '<div class="kv"><span>Altura relativa q = hi/h · tramo</span><strong>' + fmt(res.q, 3) + ' · ' + tramo + '</strong></div>';
  }
  const res = sibiforCalcSitio(rec, vals.H1, vals.t1, vals.t2, vals.tref);
  if (!res.ok) return '<div class="sib-err">' + esc(res.error) + '</div>';
  let html = '<div class="kv"><span>Índice de sitio · IS a t_ref = ' + fmt(res.tref, 0) + ' años</span><strong>' + fmt(res.IS, 2) + ' m</strong></div>';
  if (res.H2 != null) {
    html += '<div class="kv"><span>Altura dominante esperada a t2 = ' + fmt(res.t2, 0) + ' años</span><strong>' + fmt(res.H2, 2) + ' m</strong></div>';
  }
  html += '<div class="kv"><span>X · exponente (b0 + b1/X)</span><strong>' + fmt(res.X, 4) + ' · ' + fmt(res.expo, 4) + '</strong></div>';
  return html;
}
function sibiforCalcRefresh(scope) {
  if (!scope) return;
  const rec = sibiforById(scope.dataset.sibCalc);
  const out = scope.querySelector('[data-sib-out]');
  if (!rec || !out) return;
  const vals = {};
  scope.querySelectorAll('[data-sib-calc-field]').forEach((inp) => { vals[inp.dataset.sibCalcField] = inp.value; });
  out.innerHTML = sibiforCalcOutputsHTML(rec, vals);
}
function openSibiforCalc(rec) {
  if (!rec) { toast('Selecciona un parámetro SiBiFor'); return; }
  const eNom = sibiforEstadoNombre(rec.estado);
  const vals = sibiforCalcDefaults(rec);
  openSheet(
    sheetHead('Calculadora · ' + sibiforTipoInfo(rec.tipo).label,
      rec.especie + ' · UMAFOR ' + rec.umafor + (rec.umaforNombre ? ' ' + rec.umaforNombre : '') + ' · ' + eNom) +
    (rec.esEjemplo ? '<div class="notice-card sib-notice" style="margin-bottom:12px"><div>Registro marcado como <strong>ejemplo del manual</strong>: úsalo solo para validar fórmulas, no como parámetro oficial.</div></div>' : '') +
    '<form data-sib-calc="' + esc(rec.id) + '" data-tipo="' + esc(rec.tipo) + '" novalidate>' +
      sibiforCalcFieldsHTML(rec, vals) +
      '<div class="sib-out" data-sib-out aria-live="polite">' + sibiforCalcOutputsHTML(rec, vals) + '</div>' +
    '</form>' +
    '<div class="sheet-actions"><button type="button" class="btn" data-action="close-sheet">Cerrar</button></div>'
  );
}

function guiaGeneralHTML() {
  return '' +
    '<div class="card guide">' +
      guiaFigHTML('flujo', 'Flujo de trabajo', 'Del predio al informe: cada paso deja datos listos para el siguiente.') +
      '<h3>¿Qué es el marqueo forestal?</h3>' +
      '<p>Es la aplicación en campo de los tratamientos silvícolas: se señala con pintura, martillo u otra marca el arbolado que se cortará para aprovechamiento, saneamiento o comercialización.</p>' +
      '<p>El sistema reproduce el flujo de <strong>SiMarFor</strong>: se autoriza un volumen por rodal y por grupo de especie, y en campo se marca cada árbol por su categoría diamétrica y de altura; el volumen se calcula y se acumula al instante.</p>' +

      '<h3>Flujo de trabajo</h3>' +
      '<ul>' +
        '<li><strong>Predio</strong> → anualidad, superficie y rodales.</li>' +
        '<li><strong>Rodal</strong> → polígono en el mapa, volumen autorizado por grupo (pino, otras coníferas, hojosas) e intensidad de corta.</li>' +
        '<li><strong>Marqueo</strong> → elige grupo, categoría diamétrica (cm) y categoría de altura (m).</li>' +
        '<li><strong>Control</strong> → volumen marcado vs. autorizado, intensidad aplicada y avance del rodal.</li>' +
        '<li><strong>Informe</strong> → relación de marqueo, distribución diamétrica y por producto.</li>' +
      '</ul>' +

      '<h3>Módulo geográfico y GPS</h3>' +
      '<ul>' +
        '<li><strong>Importa</strong> KML, KMZ o shapefile con los polígonos de los rodales y sus volúmenes autorizados.</li>' +
        '<li>Si el archivo trae columnas como <em>volumen</em>, <em>pino</em>, <em>otras</em> u <em>hojosas</em>, la app las detecta; también puedes ajustar el volumen antes de importar.</li>' +
        '<li><strong>GPS del teléfono</strong>: al entrar al polígono, la app muestra el rodal, su volumen autorizado y su avance. Funciona sin datos móviles.</li>' +
        '<li><strong>Satélite sin conexión</strong>: descarga las imágenes de la zona desde el módulo Mapa → “Descargar zona”. Los predios de ejemplo ya incluyen su mosaico.</li>' +
        '<li>Si un rodal no tiene polígono, usa <strong>Ubicar</strong> y dibújalo tocando el mapa.</li>' +
      '</ul>' +

      '<h3>Cómo se calcula el volumen</h3>' +
      '<div class="formula">V = (π / 4) · (D / 100)² · H · f</div>' +
      '<p>D en cm, H en metros y <em>f</em> el coeficiente mórfico del grupo. Con D = 30 cm, H = 15 m y f = 0.50 resultan ≈ 0.530 m³ por árbol, el orden de magnitud del ejemplo del video.</p>' +
      '<p><strong>Dos opciones vinculadas a Marqueo:</strong> 1) fórmula + coeficiente mórfico del grupo (la de siempre), o 2) <strong>modelos SiBiFor</strong> de la UMAFOR del predio para la especie capturada (Schumacher-Hall <em>V = β0 · Dn^β1 · H^β2</em>).</p>' +
      '<ul>' +
        '<li>Al guardar el predio con su límite, la app identifica su <strong>UMAFOR</strong> con la capa geográfica UMAFORES_2013 y la guarda en la ficha del predio.</li>' +
        '<li>Para la <strong>UMAFOR 1005 “Santiago Papasquiaro y Anexos”</strong> se incluyen los modelos regionales de 8 especies (Vf fuste y Vta total árbol) de Quiñonez-Barraza (INIFAP, 2015).</li>' +
        '<li>En <strong>Marqueo</strong> puedes cambiar entre <strong>Fórmula + coeficiente</strong> y <strong>Modelos SiBiFor</strong>; si una especie no tiene modelo aplicable, se usa la fórmula como respaldo y se avisa en pantalla.</li>' +
        '<li>El módulo <strong>SiBiFor</strong> está en la pestaña de esta Guía: consulta, captura y calcula modelos por UMAFOR y especie.</li>' +
      '</ul>' +
      '<button type="button" class="btn small" data-action="guia-tab" data-tab="sibifor">' + ICON.calc + ' Abrir SiBiFor</button>' +

      '<h3>Categorías y superficies</h3>' +
      '<ul>' +
        '<li>Las categorías son configurables (paso de 5 cm y alturas de 5 m por defecto).</li>' +
        '<li>La superficie del rodal se toma del polígono importado; si el archivo trae un campo de superficie, se respeta ese valor.</li>' +
        '<li>Cada marca guarda grupo, Ø, altura, volumen, marcador y fecha: la base sirve para auditoría y para el informe anual.</li>' +
      '</ul>' +

      '<h3>Manejo forestal: base técnica del marqueo</h3>' +
      '<p>Cada rodal tiene un <strong>método de manejo</strong> (MMOBI, MDS, SICODESI, SICOSUP, etc.) y un <strong>tratamiento silvícola</strong> (cortas de selección, regeneración con árboles padres, liberación, aclareos, saneamiento…). El método y el tratamiento del programa de manejo definen <strong>qué árboles se marcan y cuáles se dejan</strong>.</p>' +
      '<button type="button" class="btn small" data-action="guia-tab" data-tab="manejo">' + ICON.book + ' Ver resumen de manejo forestal</button>' +

      '<h3>Buenas prácticas en campo</h3>' +
      '<ul>' +
        '<li>Mide el DAP a 1.30 m sobre el terreno; usa categorías constantes en todo el rodal.</li>' +
        '<li>Verifica el cupo del grupo antes de marcar; el sistema avisa si te excedes.</li>' +
        '<li>Si te equivocas, usa <strong>Revertir</strong>: toda marca es reversible.</li>' +
        '<li>Activa el GPS al entrar al rodal y confirma que el polígono coincide con el terreno.</li>' +
        '<li>La app funciona sin señal; exporta el respaldo y las imágenes al volver a la oficina.</li>' +
      '</ul>' +
    '</div>' +
    '<div class="card credit">' +
      '<div class="credit-title">Fuente del flujo</div>' +
      '<p>“El SiMarFor, una herramienta tecnológica innovadora para el marqueo forestal” — Academia Nacional de Ciencias Forestales.</p>' +
      '<a class="btn small" href="https://youtu.be/cwfifr8s7Gw" target="_blank" rel="noopener">Ver video en YouTube</a>' +
    '</div>';
}

const GUIA_TABS = [
  { id: 'general', label: 'Guía general' },
  { id: 'manejo', label: 'Manejo forestal' },
  { id: 'fauna', label: 'Registro de fauna' },
  { id: 'sanidad', label: 'Sanidad forestal' },
  { id: 'sibifor', label: 'SiBiFor' }
];

function guiaFigHTML(key, title, caption) {
  const art = (window.GUIA_ARTE && window.GUIA_ARTE[key]) || '';
  if (!art) return '';
  return '<figure class="guide-fig" data-guia-fig="' + esc(key) + '">' +
    '<div class="guide-fig-art">' + art + '</div>' +
    '<figcaption><b>' + esc(title) + '</b> ' + esc(caption) + '</figcaption>' +
  '</figure>';
}

function guiaTabsHTML(active) {
  return '<div class="bio-tabs guia-tabs" role="tablist" aria-label="Temas de la guía de campo">' +
    GUIA_TABS.map((t) =>
      '<button type="button" role="tab" id="guia-tab-' + t.id + '" aria-selected="' + (active === t.id ? 'true' : 'false') + '" aria-controls="guia-panel" class="bio-tab guia-tab' + (active === t.id ? ' on' : '') + '" data-action="guia-tab" data-tab="' + t.id + '">' + esc(t.label) + '</button>'
    ).join('') +
  '</div>';
}

function guiaFaunaHTML() {
  return '' +
    '<div class="card guide" id="guia-fauna">' +
      '<h3>Registro de fauna e indicios: guía de llenado</h3>' +
      '<p>Este registro documenta <b>avistamientos</b> (animales vivos observados) e <b>indicios</b> (huellas, rasguños, restos, piel, heces u otros) de aves, mamíferos y reptiles durante el recorrido del rodal. El <b>rodal</b> es la unidad mínima de manejo y toda captura queda disponible en la pestaña <b>Fauna</b> del rodal y en <b>Biodiversidad → Registros</b>.</p>' +
      '<p><b>¿Dónde se captura?</b> En <b>Rodal → Fauna → Registrar avistamiento o indicio</b>, desde <b>Biodiversidad → Registros</b> con el botón <b>+</b> después de elegir el predio, o desde una ficha de la <b>Guía de especies</b> o de <b>NOM-059</b> con <b>Registrar avistamiento</b>.</p>' +
      guiaFigHTML('faunaTipos', 'Avistamiento o indicio', 'Si viste al animal es un avistamiento; si solo encontraste huella, rasgo, restos, piel o heces es un indicio.') +

      '<h3>Antes de empezar</h3>' +
      '<ul>' +
        '<li>Confirma que estás en el <b>predio</b> y <b>rodal</b> correctos; el rodal organiza el registro y permite calcular riqueza y esfuerzo de muestreo.</li>' +
        '<li>Si usarás GPS, activa la ubicación y verifica la precisión (<b>± metros</b>). El GPS requiere HTTPS o localhost; sin señal puedes guardar el registro sin coordenada.</li>' +
        '<li>Observa sin molestar ni capturar al animal. Mantén distancia, evita ruido y no manipules restos o heces sin protección.</li>' +
        '<li>Si no reconoces la especie, describe lo que ves y apóyate en la <b>Guía de 26 especies</b> y en el <b>identificador guiado</b>; si tienes duda, usa una descripción clara en el campo Especie.</li>' +
      '</ul>' +

      '<h3>Paso a paso</h3>' +
      '<ol>' +
        '<li><b>Predio y rodal.</b> Elige el predio; el selector de rodal se llena solo con sus rodales. Si editas un registro puedes cambiarlo de predio o rodal: el registro se mueve y conserva su identificador.</li>' +
        '<li><b>Grupo.</b> Marca <b>Ave</b>, <b>Mamífero</b> o <b>Reptil</b> según el animal o el tipo de indicio asociado.</li>' +
        '<li><b>Tipo de registro.</b> Elige <b>Avistamiento</b> si viste al animal (individuos, parvada, macho adulto, cría) o <b>Indicio</b> si encontraste evidencia de su presencia.</li>' +
        '<li><b>Tipo de indicio</b> (solo si elegiste Indicio). Selecciona: <b>Huella</b> (pisada en suelo blando o nieve); <b>Rasgo y signo</b> (rasguños en árboles, marcas, madrigueras, nidos); <b>Restos</b> (huesos, plumas, pelo, cornamenta); <b>Piel o exuvia</b> (muda de reptil); <b>Heces</b>; u <b>Otro</b>.</li>' +
        '<li><b>Especie o descripción.</b> Escribe el nombre común o científico (por ejemplo <i>Venado cola blanca</i>, <i>Oso negro</i>, <i>Carpintero bellotero</i>). Si no la identificas, describe tamaño, color, forma, canto o tipo de huella; el campo es obligatorio. Puedes elegir una opción de la lista de sugerencias.</li>' +
        '<li><b>Cantidad, sexo y edad.</b> Anota cuántos individuos observaste (o cuántos indicios distintos). Sexo: Macho, Hembra, Mixto o déjalo vacío si no se distingue. Edad: Cría, Juvenil, Adulto, Mixto o vacío. Si hay duda, deja el campo vacío en lugar de suponer.</li>' +
        '<li><b>Fecha y hora.</b> Se proponen la fecha y hora actuales; corrígelas si el avistamiento fue antes. La hora usa formato de 24 horas.</li>' +
        '<li><b>Nota.</b> Resume lo que no cabe en los demás campos: comportamiento (alimentándose, en parvada, huyendo), sustrato (suelo, árbol, roca), rumbo, condiciones del clima o detalles de la huella. Máximo 240 caracteres.</li>' +
        '<li><b>GPS del avistamiento (opcional).</b> Toca <b>Usar mi ubicación</b> para llenar latitud, longitud y precisión; o escríbelas manualmente. Deben capturarse <b>ambas</b> coordenadas o ninguna. <b>Quitar</b> las borra. La coordenada es una ayuda de ubicación, no sustituye la descripción del sitio.</li>' +
        '<li><b>Fotografía de evidencia (opcional).</b> Toca <b>Tomar fotografía</b>, captura o elige la imagen y revisa la <b>vista previa</b>. La app reduce la foto a JPEG (lado mayor 1280 px, calidad 0.72) y la guarda dentro del registro; mientras procesa, el botón de guardar se desactiva. Usa <b>Quitar foto</b> para cambiarla y procura encuadrar el animal, la huella o el rasgo con una referencia de tamaño. Evita fotos borrosas o tomas de riesgo.</li>' +
        '<li><b>Guardar y revisar.</b> Pulsa <b>Guardar registro</b>. El registro aparece en el listado con su miniatura; toca la miniatura para abrir la foto en grande. Usa los botones de editar o eliminar según corresponda; eliminar pide confirmación.</li>' +
      '</ol>' +
      guiaFigHTML('faunaForm', 'Cómo llenar el formulario', 'Sigue el orden: predio y rodal, grupo y tipo, especie y datos, GPS y foto opcionales, guardar.') +
      guiaFigHTML('faunaIndicios', 'Tipos de indicio', 'Elige el subtipo correcto y describe en la nota el tamaño, la cantidad y el sustrato.') +
      guiaFigHTML('faunaFoto', 'Fotografía de evidencia', 'Acércate o usa zoom sin perder el motivo; incluye una referencia de tamaño y evita sombras o movimiento.') +

      '<h3>Qué significa cada campo</h3>' +
      '<ul>' +
        '<li><b>Avistamiento:</b> observación directa de uno o más individuos vivos. Anota cantidad real y edad aproximada.</li>' +
        '<li><b>Indicio:</b> evidencia indirecta. Un mismo animal puede dejar varias huellas; registra el hallazgo como un registro y explica en la nota si hay un rastro o varios.</li>' +
        '<li><b>Riqueza de especies:</b> cuenta especies distintas por grupo en los registros filtrados; <b>Shannon (H′)</b> y <b>Pielou (J′)</b> resumen diversidad y equidad a partir de la frecuencia de registros. Son indicadores descriptivos, no un censo poblacional.</li>' +
        '<li><b>CSV:</b> la exportación descarga los registros filtrados; la columna final <b>foto_evidencia</b> indica <b>sí</b> cuando hay fotografía guardada.</li>' +
      '</ul>' +

      '<h3>Errores frecuentes</h3>' +
      '<ul>' +
        '<li>Confundir un indicio con un avistamiento: si no viste al animal, marca <b>Indicio</b> y elige el subtipo.</li>' +
        '<li>Escribir solo “ave” o “animal”: mejor da una descripción que permita identificar el registro después.</li>' +
        '<li>Capturar solo latitud o solo longitud: el formulario bloquea el guardado; completa ambas o pulsa <b>Quitar</b>.</li>' +
        '<li>Guardar antes de que termine la fotografía: espera el aviso <b>Fotografía lista para guardar como evidencia</b>.</li>' +
        '<li>Elegir mal el predio o rodal: revisa ambos selectores antes de guardar; al editar puedes mover el registro.</li>' +
      '</ul>' +
    '</div>' +
    '<div class="card credit">' +
      '<div class="credit-title">Apoyo de campo</div>' +
      '<p>Registra solo lo que observaste y verifica especies dudosas con el responsable técnico. Los estatus de la NOM-059 y la guía son apoyo de consulta; no sustituyen la identificación experta ni los formatos oficiales.</p>' +
    '</div>';
}

function guiaSanidadHTML() {
  return '' +
    '<div class="card guide" id="guia-sanidad">' +
      '<h3>Sanidad forestal: guía de llenado de la ficha CONAFOR</h3>' +
      '<p>La ficha de <b>Sanidad forestal</b> documenta la presencia de <b>plagas, enfermedades y daños abióticos</b> en el rodal. Está alineada a las metodologías de muestreo y registro de plagas y enfermedades forestales de la <b>CONAFOR</b> (muestreo dirigido, sistemático, transecto, parcelas y diagnóstico visual), pero es una adaptación práctica de apoyo: <b>no sustituye los formatos oficiales</b> que solicite la autoridad.</p>' +
      '<p><b>¿Dónde se captura?</b> En <b>Rodal → Sanidad → Nueva ficha de sanidad</b>, o desde la tarjeta <b>Sanidad forestal</b> de la pestaña <b>Marqueo</b> del rodal. Cada ficha queda asociada al rodal y su anualidad.</p>' +

      '<h3>Antes de empezar</h3>' +
      '<ul>' +
        '<li>Identifica el <b>rodal</b>, la <b>anualidad</b> y la especie hospedante. Si hay varias especies en el rodal, registra la que muestra el daño.</li>' +
        '<li>Lleva GPS o teléfono con ubicación, libreta, lupa, navaja y bolsas o frascos para muestras; usa casco y botas en pie de árbol o zona de riesgo.</li>' +
        '<li>No confundas daño por viento, sequía, fuego o intervención humana con plagas o enfermedades. Si no estás seguro, usa categoría <b>No determinado</b> o agente <b>Otro</b> y explica en observaciones.</li>' +
        '<li>Antes de recomendar control químico o cortas, consulta al responsable técnico. La ficha es un registro de campo, no una receta de tratamiento.</li>' +
      '</ul>' +

      '<h3>Paso a paso</h3>' +
      '<ol>' +
        '<li><b>Fecha, hora y técnico.</b> Se proponen la fecha y hora actuales; anota el nombre del técnico o la brigada responsable del recorrido.</li>' +
        '<li><b>Ubicación del sitio.</b> Pulsa <b>Usar mi ubicación</b> para latitud, longitud, altitud y precisión; o captura los datos. Deben llenarse ambas coordenadas o ninguna. La app muestra la coordenada UTM calculada como referencia. Si no hay GPS, puedes continuar con la ubicación del rodal y explicar en observaciones.</li>' +
        '<li><b>Categoría y agente.</b> Elige el agente y la app deriva la categoría: los insectos defoliadores, descortezadores, barrenadores, chupadores y el muérdago se registran como <b>Plaga</b>; royas, marchitez, pudrición, cancro y mancha foliar como <b>Enfermedad</b>; sequía, viento o fuego como <b>Daño abiótico</b>. Si no sabes, usa <b>Otro agente</b> y categoría <b>No determinado</b>; puedes escribir el nombre común o científico en el campo de texto (por ejemplo <i>Dendroctonus spp.</i>, <i>Arceuthobium spp.</i>, <i>Cronartium spp.</i>).</li>' +
        '<li><b>Hospedante, estrato y distribución.</b> Escribe la especie afectada (Pinus spp., Quercus spp., Otras hojosas, etc.), el estrato donde está el daño (<b>Regeneración/brinzal</b>, <b>Latizal</b>, <b>Fustal</b> o <b>Mixto</b>) y su distribución: <b>Focal</b> (un árbol o mancha pequeña), <b>Grupal</b> (grupo de árboles), <b>Dispersa</b> (árboles aislados en el rodal) o <b>Generalizada</b> (la mayor parte del rodal).</li>' +
        '<li><b>Metodología de muestreo CONAFOR.</b> Selecciona la que realmente aplicaste: <b>Dirigido</b> cuando buscas árboles con síntomas; <b>Sistemático</b> cuando recorres en red o transecto predefinido; <b>Transecto lineal</b> si sigues una línea con puntos fijos; <b>Parcelas circulares</b> si estableciste parcelas de radio conocido; o <b>Diagnóstico visual rápido</b> si solo recorriste y observaste. Anota el número de <b>sitios o parcelas</b>, el <b>tipo</b> (circular, cuadrada, transecto o no aplica) y el <b>radio o tamaño</b> en metros.</li>' +
        '<li><b>Árboles evaluados y afectados.</b> Escribe cuántos árboles revisaste y cuántos presentan daño. La <b>incidencia</b> se calcula sola: <b>afectados ÷ evaluados × 100</b>. Ejemplo: 50 árboles evaluados y 12 afectados = <b>24.0 %</b>. Si no evaluaste una muestra, deja los campos vacíos o usa el diagnóstico visual.</li>' +
        '<li><b>Superficie afectada, severidad y defoliación.</b> Estima la superficie afectada en hectáreas (puedes usar la superficie del rodal como referencia). La <b>severidad</b> describe la intensidad del daño: <b>Leve</b> (síntomas incipientes o pocos árboles), <b>Moderada</b> (daño visible sin comprometer toda la copa), <b>Severa</b> (defoliación o daño importante) y <b>Muy severa</b> (árboles muertos o daño generalizado). La <b>defoliación (%)</b> es la proporción de copa sin follaje observada en los árboles afectados (0–100 %).</li>' +
        '<li><b>Signos y síntomas.</b> Marca todos los que observes: <b>Defoliación</b> (pérdida de follaje), <b>Clorosis</b> (amarillamiento), <b>Necrosis</b> (tejido muerto), <b>Cancros</b> (lesiones en tronco o ramas), <b>Exudados o resina</b>, <b>Galerías o perforaciones</b> (orificios, túneles bajo corteza), <b>Muerte apical</b>, <b>Pudrición</b>, <b>Muérdago visible</b>, <b>Esporulación/signos</b> del hongo y <b>Otros</b>.</li>' +
        '<li><b>Evidencia y espécimen.</b> Indica si viste el agente (<b>Sí</b>, <b>No</b> o <b>No determinado</b>) y si colectaste muestra (<b>Sí</b> o <b>No</b>). Si colectas, etiqueta fecha, rodal, hospedante y responsable, y entrégala al técnico para identificación.</li>' +
        '<li><b>Acción recomendada y notas.</b> Elige la acción principal: <b>Continuar monitoreo</b>, <b>Saneamiento sanitario</b>, <b>Corta sanitaria</b>, <b>Poda fitosanitaria</b>, <b>Control biológico</b>, <b>Control químico</b>, <b>Trampas o cebos</b>, <b>Sin acción por ahora</b> u <b>Otra acción</b>. Escribe recomendaciones concretas (por ejemplo “retirar árboles con descortezador y monitorear trampas”) y observaciones del sitio.</li>' +
        '<li><b>Fotografía de evidencia (opcional).</b> Adjunta una foto del daño, del signo o del agente: primero un plano general del árbol o mancha y, si puedes, un acercamiento. Revisa la vista previa y usa <b>Quitar foto</b> si no sirve. Se guarda comprimida en el registro.</li>' +
        '<li><b>Guardar y revisar.</b> Pulsa <b>Guardar ficha</b>. La ficha aparece en la lista con severidad, incidencia y miniatura. Puedes editarla, eliminarla, abrir la foto o exportar el <b>CSV</b>; el informe del rodal incluye la sección <b>SANIDAD FORESTAL · CONAFOR</b>.</li>' +
      '</ol>' +
      guiaFigHTML('sanidadIncidencia', 'Incidencia', 'Divide árboles afectados entre evaluados y multiplica por 100. Ejemplo: 12 de 50 = 24 %.') +
      guiaFigHTML('sanidadMetodos', 'Metodologías de muestreo CONAFOR', 'Elige la que realmente aplicaste y anota sitios, tipo de unidad y radio o tamaño.') +
      guiaFigHTML('sanidadSeveridad', 'Severidad del daño', 'Combina defoliación, síntomas y proporción de árboles afectados para ubicar la severidad.') +
      guiaFigHTML('sanidadSignos', 'Signos y síntomas frecuentes', 'Marca todos los que observes. También puedes registrar pudrición y esporulación o signos del hongo.') +
      guiaFigHTML('sanidadFoto', 'Fotografía del daño', 'Toma un plano general, un acercamiento al signo o agente y una referencia de escala.') +

      '<h3>Guía rápida de metodologías CONAFOR</h3>' +
      '<ul>' +
        '<li><b>Muestreo dirigido:</b> ideal para detectar brotes incipientes; se camina buscando árboles con síntomas y se registra cada uno. No sirve para estimar incidencia del rodal si solo se revisan árboles afectados.</li>' +
        '<li><b>Muestreo sistemático:</b> se recorre el rodal en red, transecto o líneas equidistantes; útil para estimar incidencia y distribución.</li>' +
        '<li><b>Transecto lineal:</b> se sigue una línea y se registran los árboles o signos dentro de una franja; anota longitud y ancho si los usas.</li>' +
        '<li><b>Parcelas circulares:</b> se establecen parcelas de radio conocido (por ejemplo 5, 10 o 15 m); anota radio, número de parcelas y todos los árboles evaluados.</li>' +
        '<li><b>Diagnóstico visual rápido:</b> recorrido general para detectar problemas evidentes; úsalo como primera alerta y complementa con muestreo si encuentras daño.</li>' +
      '</ul>' +

      '<h3>Cómo interpretar la severidad</h3>' +
      '<ul>' +
        '<li><b>Leve:</b> síntomas iniciales, pocos árboles o defoliación baja; normalmente procede monitoreo.</li>' +
        '<li><b>Moderada:</b> daño claro en varios árboles o copa parcialmente afectada; revisa saneamiento o seguimiento.</li>' +
        '<li><b>Severa:</b> defoliación importante, árboles debilitados o mortalidad incipiente; requiere valoración técnica.</li>' +
        '<li><b>Muy severa:</b> árboles muertos o daño extenso; prioriza evaluación y acciones sanitarias con el responsable técnico.</li>' +
      '</ul>' +

      '<h3>Errores frecuentes</h3>' +
      '<ul>' +
        '<li>Elegir una categoría que no corresponde al agente: al seleccionar el agente la categoría se ajusta sola; revísala antes de guardar.</li>' +
        '<li>Anotar árboles afectados mayores que los evaluados: el formulario lo bloquea; corrige los conteos.</li>' +
        '<li>Confundir incidencia (proporción de árboles afectados) con severidad (intensidad del daño) o con superficie afectada (hectáreas).</li>' +
        '<li>Usar solo el diagnóstico visual cuando ya hay un brote evidente: si puedes, establece parcelas o transecto para respaldar la incidencia.</li>' +
        '<li>Recomendar cortas o control químico sin respaldo técnico: registra la observación y consulta al responsable.</li>' +
      '</ul>' +

      '<h3>Buenas prácticas en campo</h3>' +
      '<ul>' +
        '<li>Recorre primero el perímetro y luego el interior; anota rumbo y puntos de referencia si no tienes GPS.</li>' +
        '<li>Toma fotos con luz suficiente, una general y otra de detalle; incluye una escala (mano, libreta o cinta) cuando ayude.</li>' +
        '<li>No muevas leña, madera ni muestras entre rodales sin autorización: evita propagar plagas o patógenos.</li>' +
        '<li>Si detectas árboles con riesgo de caída, mantente fuera del alcance y reporta al responsable técnico.</li>' +
      '</ul>' +
    '</div>' +
    '<div class="card credit">' +
      '<div class="credit-title">Apoyo normativo</div>' +
      '<p>Contenido de apoyo para el personal de campo, alineado a las metodologías de plagas y enfermedades forestales de la CONAFOR. Verifica formatos, umbrales de acción y trámites con el responsable técnico y las disposiciones vigentes.</p>' +
    '</div>';
}

function guiaSeleccionHTML() {
  const art = (k) => {
    const a = window.MANEJO_ARTE && window.MANEJO_ARTE[k];
    if (!a) return '';
    const cap = {
      seleccion: 'Corta de selección en bosque irregular: se marcan maduros y mal formados; se dejan los mejores dominantes sanos.',
      seleccion_semaforo: 'Semáforo de decisión: qué marcar/cortar, qué dejar y qué no marcar.',
      seleccion_ejemplo: 'Ejemplo de 8 árboles numerados: 1, 3, 5 y 6 se marcan; 2, 4 y 7 se dejan; 8 está en protección y no se marca.',
      seleccion_estructura: 'Estructura diamétrica De Liocourt: se cosecha el excedente por clases sin vaciar la estructura irregular.',
      seleccion_grupos: 'Selección en grupos: claros pequeños para regenerar especies intolerantes, con árboles vecinos como semilla.'
    }[k] || '';
    return '<figure class="manejo-fig manejo-fig-seleccion" data-manejo-fig="' + esc(k) + '">' + a + '<figcaption>' + esc(cap) + '</figcaption></figure>';
  };
  return '<section class="card manejo-selection" id="manejo-seleccion">' +
    '<div class="manejo-selection-head"><span class="tag ok">Selección · >80 % de los predios</span><h3>Corta de selección: el tratamiento más usado</h3></div>' +
    '<p>La <b>corta de selección</b> es el tratamiento más extendido en México: se aplica en <b>más del 80 % de los predios forestales</b> bajo manejo, principalmente con el <b>MMOBI</b> y variantes como <b>SISISE</b>. Se corta árbol por árbol (o en pequeños grupos) para cosechar los árboles maduros y mejorar la masa sin perder la cubierta forestal ni la estructura irregular; se imita el disturbio natural de pequeños claros.</p>' +
    '<div class="manejo-selection-grid">' + art('seleccion') + art('seleccion_semaforo') + '</div>' +
    '<h4>Ejemplo práctico: 8 árboles en un rodal irregular</h4>' +
    '<div class="manejo-selection-grid">' + art('seleccion_ejemplo') + art('seleccion_estructura') + '</div>' +
    '<div class="manejo-table-wrap"><table class="manejo-table"><thead><tr><th>#</th><th>Situación observada</th><th>Acción</th></tr></thead><tbody>' +
      '<tr><td><b>1</b></td><td>Pino dominante maduro o sobremaduro, fuste grueso</td><td><span class="tag bad">Marcar</span> cosecha</td></tr>' +
      '<tr><td><b>2</b></td><td>Pino dominante sano, copa completa y buen fuste</td><td><span class="tag ok">Dejar</span> futura cosecha / semillero</td></tr>' +
      '<tr><td><b>3</b></td><td>Árbol bifurcado, torcido o con fuste mal formado</td><td><span class="tag bad">Marcar</span> mejora de la masa</td></tr>' +
      '<tr><td><b>4</b></td><td>Juvenil vigoroso bien distribuido</td><td><span class="tag ok">Dejar</span></td></tr>' +
      '<tr><td><b>5</b></td><td>Suprimido o intermedio indeseable que compite</td><td><span class="tag bad">Marcar</span> corta por lo bajo</td></tr>' +
      '<tr><td><b>6</b></td><td>Árbol plagado, con daño o muerto</td><td><span class="tag bad">Marcar</span> saneamiento · registrar Sanidad</td></tr>' +
      '<tr><td><b>7</b></td><td>Árbol semillero de buena forma y copa</td><td><span class="tag ok">Dejar</span></td></tr>' +
      '<tr><td><b>8</b></td><td>Árbol dentro de área de protección o exclusión</td><td><span class="tag warn">No marcar</span> respetar el plan</td></tr>' +
    '</tbody></table></div>' +
    '<h4>Cuándo y cómo marcar en selección</h4>' +
    '<ul>' +
      '<li><b>Da prioridad a:</b> árboles maduros/sobremaduros, dominantes de mala forma, bifurcados, plagados o con daño, y suprimidos o intermedios indeseables.</li>' +
      '<li><b>Deja siempre:</b> los mejores dominantes sanos, árboles semilleros y arbolado de futura cosecha. <b>No cortes los mejores árboles</b>: son la base genética y productiva del siguiente ciclo.</li>' +
      '<li><b>Estructura meta De Liocourt:</b> muchos árboles pequeños y pocos grandes; la cosecha se calcula por clases diamétricas y la posibilidad con interés compuesto (MMOBI). Para otros grupos de especies se usa una composición meta (en SiPlaFor, por ejemplo: 75 % pinos, 20 % encinos, 3 % otras coníferas y 2 % otras hojosas).</li>' +
      '<li><b>Criterios de SiPlaFor:</b> propone <b>corta de selección</b> si la pendiente es > 70 %, el índice de deterioro edáfico (>15), el índice de Reineke (<310), la calidad de estación no es 1 ni 2, la composición de pináceas es ≤ 66.7 % o la edad > 100 años; si la pendiente ≥ 100 %, la altitud ≥ 3,000 m, el deterioro edáfico > 20 o el volumen < 30 m³/ha, propone <b>no corta</b>. El responsable técnico confirma la prescripción.</li>' +
      '<li><b>Selección en grupos:</b> en especies intolerantes o unidades pequeñas corta algunos árboles grandes en grupos para abrir claros que permitan la regeneración; cuida que los árboles vecinos aporten semilla y que el claro se cultive.</li>' +
      '<li><b>Respetar:</b> cupo autorizado por especie o grupo, diámetro mínimo, áreas de protección/exclusión y árboles de valor para fauna o semilla.</li>' +
    '</ul>' +
    '<div class="manejo-selection-grid manejo-selection-single">' + art('seleccion_grupos') + '</div>' +
    '<h4>Errores frecuentes en selección</h4>' +
    '<ul class="manejo-errors">' +
      '<li>Cortar los mejores dominantes sanos: degrada la genética y la productividad de la masa.</li>' +
      '<li>Dejar árboles plagados, mal formados o suprimidos que compiten con los buenos.</li>' +
      '<li>Marcar sin abrir claros o abrir claros demasiado grandes sin plan de regeneración.</li>' +
      '<li>Confundir la corta de selección con un aclareo: en selección se cosechan árboles maduros y se renueva la masa, no solo se regula densidad.</li>' +
      '<li>No respetar el cupo, la especie autorizada, el diámetro mínimo o las áreas de protección.</li>' +
    '</ul>' +
  '</section>';
}
function guiaManejoHTML() {
  const c = manejoCatalog();
  const metodos = (c.ordenMetodos || []).map((k) => c.metodos[k]).filter(Boolean);
  const tratamientos = (c.ordenTratamientos || []).map((k) => c.tratamientos[k]).filter(Boolean);
  const refs = c.refs || {};
  const methodHtml = metodos.map((m) =>
    '<div class="card manejo-guide-card" data-manejo-metodo="' + esc(m.id) + '">' +
      '<div class="manejo-guide-head"><span class="tag ok">' + esc(m.corto) + '</span><h3>' + esc(m.nombre) + '</h3></div>' +
      '<p class="micro-help manejo-guide-tipo">' + esc(m.tipo) + '</p>' +
      '<p>' + esc(m.descripcion) + '</p>' +
      '<p class="manejo-field-tip"><b>En campo:</b> ' + esc(m.guia) + '</p>' +
      (m.tratamientos && m.tratamientos.length
        ? '<p class="micro-help"><b>Tratamientos frecuentes:</b> ' + esc(m.tratamientos.map((k) => manejoTratamientoLabel(k)).filter(Boolean).join('; ')) + '</p>'
        : '') +
      '<p class="micro-help">' + esc(m.fuente) + '</p>' +
    '</div>').join('');
  const otrosTratamientos = tratamientos.filter((t) => t.id !== 'seleccion');
  const treatHtml = otrosTratamientos.map((t) => {
    const art = (window.MANEJO_ARTE && window.MANEJO_ARTE[t.id]) || '';
    return '<div class="card manejo-guide-card manejo-treat-card" data-manejo-tratamiento="' + esc(t.id) + '">' +
      '<div class="manejo-guide-head"><span class="tag muted">' + esc(t.grupo) + '</span><h3>' + esc(t.nombre) + '</h3></div>' +
      (art ? '<figure class="manejo-fig" data-manejo-fig="' + esc(t.id) + '">' + art + '<figcaption>Esquema · ' + esc(t.nombre) + '</figcaption></figure>' : '') +
      '<p>' + esc(t.descripcion) + '</p>' +
      '<p class="manejo-field-tip"><b>Marcar:</b> ' + esc(t.marcar) + '</p>' +
      '<p class="manejo-field-tip"><b>Dejar:</b> ' + esc(t.dejar) + '</p>' +
      (t.nota ? '<p class="micro-help"><b>Ojo:</b> ' + esc(t.nota) + '</p>' : '') +
    '</div>';
  }).join('');
  return '<div class="card guide" id="guia-manejo">' +
    '<h3>Manejo forestal: base técnica y teórica del marqueo</h3>' +
    '<p>El marqueo no es solo contar árboles: es la aplicación en campo de los <b>tratamientos silvícolas</b> del programa de manejo. El <b>método de manejo</b> define la estructura que se busca (bosque irregular o regular) y el <b>tratamiento</b> indica qué árboles se cortan y cuáles se dejan. Antes de marcar, revisa en la ficha del rodal el método y el tratamiento registrados; si faltan, pídelos al responsable técnico y captúralos en <b>Editar rodal</b>.</p>' +

    '<h3>SiPlaFor y el programa de manejo</h3>' +
    '<div class="manejo-callout"><b>SiPlaFor · Sistema de Planeación Forestal para Bosque Templado</b> (CONAFOR–UJED, Durango, 2013; manual v2.0, 2015). Es una herramienta en línea y gratuita para elaborar y dar seguimiento a programas de manejo forestal sustentable (NOM-152-SEMARNAT-2006): integra rodalización y unidades de manejo, inventario, modelos dasométricos y de crecimiento, tratamientos silvícolas, posibilidad, intensidad de corta e informes. Distingue <b>manejo irregular</b> (cortas de selección tipo MMOBI, curva guía de De Liocourt y composición meta) y <b>manejo regular</b> (corta de regeneración, liberación con preaclareo y aclareos 1.º a 4.º). Su árbol de decisión propone tratamiento según pendiente, altitud, calidad de estación, edad, densidad, composición y volumen; el responsable técnico confirma la prescripción.</div>' +

    '<h3>Métodos de manejo forestal aplicados en México</h3>' +
    '<p>Los métodos más usados en bosques templados de México son el <b>MMOBI</b> (bosque irregular, cortas de selección) y el <b>MDS</b> (bosque regular, secuencia de cortas). También se usan el <b>SICODESI</b>, el <b>SICOSUP</b>, el <b>SISISE</b>, el <b>SISCOMA</b> y métodos mixtos regionales. Elige en el rodal el que corresponde a su programa de manejo.</p>' +
    '<div class="manejo-guide-list">' + methodHtml + '</div>' +

    '<h3>Tratamientos silvícolas: qué marcar y qué dejar</h3>' +
    '<p>El tratamiento es la intervención concreta del ciclo. Marca solo los árboles que correspondan al tratamiento prescrito y respeta el cupo autorizado por especie o grupo.</p>' +
    guiaSeleccionHTML() +
    '<h3>Otros tratamientos silvícolas</h3>' +
    '<div class="manejo-guide-list">' + treatHtml + '</div>' +

    '<h3>Resumen para el marqueo en campo</h3>' +
    '<ol class="manejo-steps">' +
      '<li><b>Confirma el método y el tratamiento</b> en la ficha del rodal. Si no aparecen, anótalos con el responsable técnico antes de marcar.</li>' +
      '<li><b>Identifica el objetivo de la corta:</b> selección (MMOBI/SISISE), regeneración con árboles padres, liberación con preaclareo, aclareos 1.º a 4.º, saneamiento, matarrasa o no corta.</li>' +
      '<li><b>En selección:</b> corta árboles maduros, sobremaduros, dominantes de mala forma, bifurcados, plagados y suprimidos o intermedios indeseables; <b>no cortes los mejores dominantes sanos</b> y conserva la estructura irregular.</li>' +
      '<li><b>En regeneración:</b> retira la mayor parte del dosel maduro, pero deja <b>árboles padres o semilleros</b> sanos, vigorosos y bien distribuidos. En la liberación retira los padres que compiten con la regeneración; en los aclareos retira suprimidos, intermedios malos y dominantes dañados.</li>' +
      '<li><b>En saneamiento:</b> retira muertos, moribundos, plagados o con daño; si detectas brote, registra la ficha en <b>Sanidad</b> y no muevas leña ni muestras entre rodales.</li>' +
      '<li><b>En matarrasa:</b> solo si el programa y la autorización lo indican; respeta exclusiones, áreas de protección y medidas contra la erosión.</li>' +
      '<li><b>Verifica cupo y identificación:</b> respeta especie/grupo y volumen autorizado; identifica cada árbol con martillo, pintura o plantilla según la NOM-152-SEMARNAT-2006 (marca visible al menos 3 años en bosques) y registra la marca en la app.</li>' +
      '<li><b>Ante duda, no marques:</b> consulta al responsable técnico y anota la observación en el rodal.</li>' +
    '</ol>' +

    '<div class="credit" style="margin-top:12px"><div class="credit-title">Fuentes de apoyo</div>' +
      '<p>' + esc(refs.manual || '') + '</p>' +
      '<p>' + esc(refs.siplafor || '') + '</p>' +
      '<p>' + esc(refs.nom || '') + '</p>' +
      '<p>' + esc(refs.marcado || '') + '</p>' +
      '<p>Resumen de apoyo para el personal de campo: prevalece el programa de manejo autorizado y la indicación del responsable técnico.</p>' +
    '</div>' +
  '</div>';
}
function viewGuia() {
  const tab = GUIA_TABS.some((t) => t.id === ui.guiaTab) ? ui.guiaTab : 'general';
  let body = '';
  if (tab === 'fauna') body = guiaFaunaHTML();
  else if (tab === 'sanidad') body = guiaSanidadHTML();
  else if (tab === 'sibifor') body = viewSibifor();
  else if (tab === 'manejo') body = guiaManejoHTML();
  else body = guiaGeneralHTML();
  return guiaTabsHTML(tab) + '<div id="guia-panel" role="tabpanel" aria-labelledby="guia-tab-' + tab + '">' + body + '</div>';
}

/* ---------------- ajustes ---------------- */
function topbarUsuarios() {
  const local = localCurrentUser();
  return '<button class="icon-btn ghost" data-action="nav-ajustes" aria-label="Volver">' + ICON.back + '</button>' +
    '<div class="titles"><h1>Usuarios</h1><p>' + (local ? esc(local.usuario) + ' · ' + esc(roleLabel(effectiveRole())) : 'Sin sesión') +
      (cloudSignedIn() ? ' · Supabase · ' + esc(cloudCfg.workspace || 'principal') : ' · modo local') + '</p></div>';
}

function rolePermissionMatrix() {
  const rows = [
    ['Ver predios, rodales, mapa y reportes', true, true, true],
    ['Marcar árboles, marqueos y fauna', true, true, true],
    ['Crear y editar rodales e importar geometrías', true, true, true],
    ['Crear, editar y eliminar predios', true, true, false],
    ['Cargar, editar y vincular autorizaciones SEMARNAT', true, true, false],
    ['Ajustar categorías de marqueo y coeficiente mórfico', true, true, false],
    ['Sincronizar con Supabase', true, true, true],
    ['Importar respaldo o restablecer demo', true, false, false],
    ['Reemplazar la nube con los datos del dispositivo', true, false, false],
    ['Agregar, cambiar rol, desactivar o quitar usuarios', true, false, false],
    ['Registrar usuarios, asignar predios y restablecer contraseñas', true, false, false],
    ['Ver solo los predios asignados a su cuenta', true, true, true]
  ];
  const cell = (ok) => '<td class="' + (ok ? 'perm-yes' : 'perm-no') + '">' + (ok ? '✓' : '—') + '</td>';
  return '<div class="card perm-card"><table class="perm-table">' +
    '<thead><tr><th>Acción</th><th>Admin</th><th>Resp.<br>Técnico</th><th>Auxiliar<br>de campo</th></tr></thead>' +
    '<tbody>' + rows.map((r) =>
      '<tr><td>' + r[0] + '</td>' + cell(r[1]) + cell(r[2]) + cell(r[3]) + '</tr>'
    ).join('') + '</tbody>' +
  '</table></div>';
}

function cloudMemberModel(m) {
  const email = String((m && m.email) || '');
  const rol = normalizeRole(m && m.rol);
  return {
    id: String((m && m.user_id) || ''),
    usuario: String((m && m.usuario) || (email ? email.split('@')[0] : 'usuario')),
    nombre: String((m && m.nombre) || ''),
    email,
    rol,
    activo: !m || m.activo !== false,
    propietario: !!(m && m.propietario),
    predios: Array.isArray(m && m.predios) ? m.predios.map(String) : [],
    prediosTodos: !!(m && m.propietario) || rol === 'admin' || !!(m && m.prediosTodos === true),
    creado: (m && m.creado) || '',
    cloud: true
  };
}
function cloudMembersView() {
  return ((cloudTeam && cloudTeam.miembros) || []).map(cloudMemberModel).sort((a, b) =>
    (Number(b.propietario) - Number(a.propietario)) ||
    (Number(b.rol === 'admin') - Number(a.rol === 'admin')) ||
    String(a.usuario).localeCompare(String(b.usuario), 'es'));
}
function localPendingUsers() {
  if (typeof FOREST_USERS === 'undefined') return [];
  return FOREST_USERS.list().filter((u) => !u.cloudUserId).sort((a, b) =>
    (Number(b.rol === 'admin') - Number(a.rol === 'admin')) ||
    String(a.usuario).localeCompare(String(b.usuario), 'es'));
}
function cloudUserRowHTML(m, meCloudId) {
  const admin = m.rol === 'admin';
  const isMe = !!meCloudId && m.id === meCloudId;
  const prediosTxt = admin || m.prediosTodos ? 'Todos los predios' : prediosLabelForList(m.predios, false);
  const last = m.propietario ? 'Propietario del espacio' : (m.creado ? 'Cuenta Supabase · ' + fechaCorta(m.creado) : 'Cuenta Supabase');
  let actions = '';
  if (!m.propietario) {
    actions = '<div class="user-actions">' +
      '<button type="button" class="btn small" data-action="edit-cloud-user" data-id="' + esc(m.id) + '">' + ICON.edit + ' Editar</button>' +
      (isMe ? '' : '<button type="button" class="btn small" data-action="reset-cloud-pass" data-id="' + esc(m.id) + '">Contraseña</button>') +
      (isMe ? '' : '<button type="button" class="btn small" data-action="toggle-cloud-user" data-id="' + esc(m.id) + '" data-activo="' + (m.activo ? 'false' : 'true') + '">' + (m.activo ? 'Desactivar' : 'Activar') + '</button>') +
      (isMe ? '' : '<button type="button" class="btn small danger" data-action="del-cloud-user" data-id="' + esc(m.id) + '" data-usuario="' + esc(m.usuario) + '">Eliminar</button>') +
      '</div>';
  }
  return '<div class="user-row' + (m.activo ? '' : ' inactive') + (isMe ? ' me' : '') + '" data-cloud-user-id="' + esc(m.id) + '" data-rol="' + esc(m.rol) + '" data-activo="' + (m.activo ? 'true' : 'false') + '" data-search="' + esc(userSearchText(m)) + '">' +
    '<div class="user-head"><span class="user-avatar" aria-hidden="true">' + esc((m.nombre || m.usuario).slice(0, 1).toUpperCase()) + '</span>' +
      '<span class="user-main"><strong>' + esc(m.nombre || m.usuario) + (isMe ? ' · tú' : '') + '</strong>' +
        '<small>@' + esc(m.usuario) + (m.email ? ' · ' + esc(m.email) : '') + (m.propietario ? ' · Propietario' : '') + '</small></span>' +
      '<span class="user-side">' + roleBadge(m.rol) + '<span class="user-state-dot ' + (m.activo ? 'ok' : 'off') + '" title="' + (m.activo ? 'Activo' : 'Desactivado') + '"></span></span></div>' +
    '<div class="user-meta"><span class="tag ' + (m.activo ? 'ok' : 'bad') + '">' + (m.activo ? 'Activo' : 'Desactivado') + '</span>' +
      '<span class="user-predios"><b>Predios:</b> ' + esc(prediosTxt) + '</span>' +
      '<span class="user-last">' + esc(last) + '</span></div>' + actions + '</div>';
}
function cloudUsersSectionHTML() {
  const members = cloudMembersView();
  const meCloudId = cloudCfg.userId || '';
  const counts = { admin: 0, tecnico: 0, campo: 0, activos: 0 };
  members.forEach((u) => { counts[u.rol]++; if (u.activo) counts.activos++; });
  const visibleCount = members.filter(userMatchesFilter).length;
  const prediosCount = visiblePredios().length;
  const filters = [
    ['todos', 'Todos', members.length],
    ['admin', 'Admin', counts.admin],
    ['tecnico', 'Técnicos', counts.tecnico],
    ['campo', 'Campo', counts.campo],
    ['inactivos', 'Inactivos', members.filter((u) => !u.activo).length]
  ];
  const rows = members.map((u) => cloudUserRowHTML(u, meCloudId)).join('');
  const checks = predioChecksHTML({ selected: [], todos: false, allowTodos: true });
  const formOpen = !!ui.userFormOpen;
  const formHtml = formOpen
    ? '<div class="user-form-card" id="user-form-card">' +
        '<div class="user-form-head"><div><span class="panel-kicker">Nuevo acceso · Supabase</span><b>Crear usuario</b></div>' +
          '<button type="button" class="icon-btn ghost" data-action="toggle-user-form" aria-label="Cerrar formulario">' + ICON.close + '</button></div>' +
        '<form class="team-add user-add" data-form="usuario-cloud" autocomplete="off" novalidate>' +
          '<div class="field-row"><label class="field"><span>Usuario *</span><input name="usuario" required pattern="[A-Za-z0-9._\\-]{3,32}" autocapitalize="none" autocomplete="off" placeholder="ej. jperez"></label>' +
          '<label class="field"><span>Nombre completo</span><input name="nombre" placeholder="Juan Pérez"></label></div>' +
          '<label class="field"><span>Correo (inicio de sesión) *</span><input name="email" type="email" required autocomplete="off" placeholder="jperez@ejemplo.mx"></label>' +
          '<label class="field"><span>Rol y privilegios</span><select name="rol">' +
            '<option value="campo">Auxiliar de campo · marqueo, rodales, fauna, mapas y reportes</option>' +
            '<option value="tecnico">Responsable Técnico · también predios, autorizaciones y configuración</option>' +
            '<option value="admin">Administrador · control total y gestión de usuarios</option>' +
          '</select></label>' +
          '<div class="field-row"><label class="field"><span>Contraseña inicial *</span><input name="clave" type="password" required minlength="8" autocomplete="new-password" placeholder="Mín. 8 con letras y números"></label>' +
          '<label class="field"><span>Confirmar contraseña *</span><input name="clave2" type="password" required minlength="8" autocomplete="new-password" placeholder="Repite la contraseña"></label></div>' +
          '<p class="micro-help" style="text-align:left;margin:0 0 6px">La cuenta se crea en <strong>Supabase Auth</strong> y podrá ingresar desde cualquier equipo con su usuario/correo y contraseña. En este dispositivo se guarda solo un espejo cifrado para uso sin conexión. El administrador siempre ve todos los predios.</p>' +
          '<details class="predio-assign" open><summary>Predios asignados</summary>' + checks + '</details>' +
          '<div class="sheet-actions user-form-actions"><button type="button" class="btn" data-action="toggle-user-form">Cancelar</button><button type="submit" class="btn primary">' + ICON.check + ' Guardar en Supabase</button></div>' +
        '</form>' +
      '</div>'
    : '';
  const notice = cloudTeam && (cloudTeam.cached || cloudTeam.error)
    ? '<div class="notice-card" style="margin-bottom:10px">' + (cloudTeam.error ? 'No se pudo consultar Supabase ahora: ' + esc(cloudTeam.error) + '. Se muestra la última lista guardada en este dispositivo.' : 'Sin conexión: se muestra la última lista guardada en este dispositivo. Los cambios se podrán guardar al recuperar internet.') + '</div>'
    : '';
  return '<div class="user-panel-head"><div class="section-head" style="margin:0"><h2>Usuarios registrados</h2><span class="hint">' + members.length + ' cuentas en Supabase · acceso desde cualquier equipo</span></div>' +
      '<button type="button" class="btn primary user-new-btn" data-action="toggle-user-form" aria-expanded="' + (formOpen ? 'true' : 'false') + '" aria-controls="user-form-card">' + ICON.plus + (formOpen ? ' Cerrar formulario' : ' Crear nuevo usuario') + '</button></div>' +
    '<div class="card user-panel" id="cloud-users-card">' +
      notice +
      '<div class="user-summary user-stat-grid">' +
        '<div class="user-stat total"><span class="user-stat-ico">' + ICON.users + '</span><b>' + members.length + '</b><span>Usuarios</span></div>' +
        '<div class="user-stat activos"><span class="user-stat-ico">' + ICON.check + '</span><b>' + counts.activos + '</b><span>Activos</span></div>' +
        '<div class="user-stat admin"><span class="user-stat-ico">' + ICON.health + '</span><b>' + counts.admin + '</b><span>Administradores</span></div>' +
        '<div class="user-stat predios"><span class="user-stat-ico">' + ICON.tree + '</span><b>' + prediosCount + '</b><span>Predios</span></div>' +
      '</div>' +
      formHtml +
      '<div class="user-toolbar">' +
        '<label class="search-field user-search"><span aria-hidden="true">' + ICON.search + '</span>' +
          '<input id="user-search" type="search" inputmode="search" placeholder="Buscar usuario, nombre o predio…" value="' + esc(ui.userQuery || '') + '" aria-label="Buscar usuarios"></label>' +
        '<div class="user-filter-bar">' +
          '<div class="user-filter-chips" role="group" aria-label="Filtrar usuarios por rol o estado">' + filters.map((f) =>
            '<button type="button" class="filter-chip' + ((ui.userFilter || 'todos') === f[0] ? ' on' : '') + '" data-action="user-filter" data-filter="' + f[0] + '" aria-pressed="' + ((ui.userFilter || 'todos') === f[0] ? 'true' : 'false') + '">' + esc(f[1]) + ' <b>' + f[2] + '</b></button>'
          ).join('') + '</div>' +
          '<span class="user-filter-count" id="user-filter-count">' + visibleCount + ' de ' + members.length + '</span>' +
        '</div>' +
      '</div>' +
      '<div class="user-list">' + rows + '</div>' +
      '<p class="empty-inline" id="user-filter-empty"' + (visibleCount ? ' hidden' : '') + '>No hay usuarios que coincidan con el filtro o la búsqueda.</p>' +
      '<p class="micro-help" style="text-align:left;margin:8px 0 0"><b>Control centralizado:</b> las cuentas, roles, contraseñas y predios se guardan en Supabase. Para desactivar o retirar a alguien, usa las acciones de su fila; el cambio aplica al siguiente inicio de sesión en cualquier equipo.</p>' +
    '</div>';
}
function localPendingRowHTML(u) {
  return '<div class="user-row" data-local-id="' + esc(u.id) + '">' +
    '<div class="user-head"><span class="user-avatar" aria-hidden="true">' + esc((u.nombre || u.usuario).slice(0, 1).toUpperCase()) + '</span>' +
      '<span class="user-main"><strong>' + esc(u.nombre || u.usuario) + (u.base ? ' · Cuenta base' : '') + '</strong>' +
        '<small>@' + esc(u.usuario) + (u.email ? ' · ' + esc(u.email) : '') + ' · solo local</small></span>' +
      '<span class="user-side">' + roleBadge(u.rol) + '</span></div>' +
    '<div class="user-meta"><span class="tag ' + (u.activo ? 'ok' : 'bad') + '">' + (u.activo ? 'Activo' : 'Desactivado') + '</span>' +
      '<span class="user-predios"><b>Predios:</b> ' + esc(normalizeRole(u.rol) === 'admin' || u.prediosTodos ? 'Todos los predios' : prediosLabelForList(u.predios, false)) + '</span></div>' +
    '<div class="user-actions">' +
      '<button type="button" class="btn small primary" data-action="import-local-user" data-id="' + esc(u.id) + '">' + ICON.up + ' Migrar a Supabase</button>' +
      '<button type="button" class="btn small danger" data-action="del-local-pending" data-id="' + esc(u.id) + '" data-usuario="' + esc(u.usuario) + '">Eliminar local</button>' +
    '</div></div>';
}
function localPendingSectionHTML() {
  const pending = localPendingUsers();
  if (!pending.length) return '';
  return '<div class="section-head" style="margin-top:20px"><h2>Cuentas locales pendientes</h2><span class="hint">solo este dispositivo</span></div>' +
    '<div class="card user-panel" id="local-pending-card">' +
      '<p class="hint-text" style="margin:0 0 10px">Estas cuentas todavía existen solo en este dispositivo. Migrarlas a Supabase permite que la persona ingrese desde cualquier equipo; se pedirá un correo y una contraseña inicial para crear su cuenta en Supabase Auth.</p>' +
      '<div class="user-list">' + pending.map(localPendingRowHTML).join('') + '</div>' +
    '</div>';
}
function openEditCloudUserSheet(userId) {
  if (!isAdminRole()) { toast('Solo un administrador puede editar usuarios'); return; }
  const m = cloudMembersView().find((x) => x.id === userId);
  if (!m) { toast('Usuario no encontrado en Supabase'); return; }
  if (m.propietario) { toast('La cuenta propietaria se administra desde Mi cuenta'); return; }
  const isMe = cloudCfg.userId === m.id;
  const checks = predioChecksHTML({ selected: m.predios, todos: m.prediosTodos, allowTodos: true });
  openSheet(
    sheetHead('Editar usuario', '@' + m.usuario + ' · ' + roleLabel(m.rol)) +
    '<form data-form="usuario-cloud-editar" data-id="' + esc(m.id) + '" autocomplete="off" novalidate>' +
      '<label class="field"><span>Usuario</span><input name="usuario" value="' + esc(m.usuario) + '"' + (isMe ? ' disabled' : '') + ' required pattern="[A-Za-z0-9._\\-]{3,32}" autocapitalize="none"></label>' +
      '<label class="field"><span>Nombre completo</span><input name="nombre" value="' + esc(m.nombre) + '"></label>' +
      '<label class="field"><span>Correo (cuenta Supabase Auth)</span><input type="email" value="' + esc(m.email) + '" disabled></label>' +
      '<label class="field"><span>Rol y privilegios</span><select name="rol"' + (isMe ? ' disabled' : '') + '>' +
        '<option value="campo"' + (m.rol === 'campo' ? ' selected' : '') + '>Auxiliar de campo</option>' +
        '<option value="tecnico"' + (m.rol === 'tecnico' ? ' selected' : '') + '>Responsable Técnico</option>' +
        '<option value="admin"' + (m.rol === 'admin' ? ' selected' : '') + '>Administrador</option>' +
      '</select></label>' +
      '<label class="check-row"><input type="checkbox" name="activo"' + (m.activo ? ' checked' : '') + (isMe ? ' disabled' : '') + '> Cuenta activa (puede iniciar sesión)</label>' +
      '<div class="form-sub">Predios asignados</div>' + checks +
      '<p class="micro-help" style="text-align:left;margin:8px 0 0">' + (isMe ? 'No puedes cambiar tu propio rol ni desactivar tu cuenta.' : 'Si desactivas la cuenta, no podrá ingresar desde ningún equipo.') + '</p>' +
      '<div class="sheet-actions"><button type="button" class="btn" data-action="close-sheet">Cancelar</button>' +
      '<button type="submit" class="btn primary">Guardar cambios</button></div>' +
    '</form>'
  );
}
function openResetCloudPassSheet(userId) {
  if (!isAdminRole()) { toast('Solo un administrador puede restablecer contraseñas'); return; }
  const m = cloudMembersView().find((x) => x.id === userId);
  if (!m) { toast('Usuario no encontrado en Supabase'); return; }
  if (m.propietario) { toast('La contraseña del propietario se cambia desde Mi cuenta'); return; }
  openSheet(
    sheetHead('Restablecer contraseña', '@' + m.usuario + ' · ' + (m.nombre || roleLabel(m.rol))) +
    '<form data-form="cloud-reset-pass" data-id="' + esc(m.id) + '" autocomplete="off" novalidate>' +
      '<label class="field"><span>Nueva contraseña</span><input name="clave" type="password" required minlength="8" autocomplete="new-password" placeholder="Mín. 8 con letras y números"></label>' +
      '<label class="field"><span>Confirmar contraseña</span><input name="clave2" type="password" required minlength="8" autocomplete="new-password" placeholder="Repite la contraseña"></label>' +
      '<p class="micro-help" style="text-align:left">La contraseña anterior deja de funcionar de inmediato en todos los equipos. Se guarda en Supabase Auth.</p>' +
      '<div class="sheet-actions"><button type="button" class="btn" data-action="close-sheet">Cancelar</button>' +
      '<button type="submit" class="btn primary">Guardar contraseña</button></div>' +
    '</form>'
  );
}
function openImportLocalUserSheet(localId) {
  if (!isAdminRole()) { toast('Solo un administrador puede migrar usuarios'); return; }
  if (!cloudSignedIn()) { toast('Inicia sesión en Supabase para migrar usuarios'); return; }
  const u = FOREST_USERS.find(localId);
  if (!u) { toast('Usuario local no encontrado'); return; }
  const checks = predioChecksHTML({ selected: u.predios, todos: u.prediosTodos, allowTodos: true });
  openSheet(
    sheetHead('Migrar cuenta local a Supabase', '@' + u.usuario + ' · ' + roleLabel(u.rol)) +
    '<form data-form="usuario-importar" data-id="' + esc(u.id) + '" autocomplete="off" novalidate>' +
      '<p class="micro-help" style="text-align:left;margin:0 0 8px">Se creará una cuenta nueva en Supabase Auth con el correo indicado. La persona podrá ingresar desde cualquier equipo con ese correo y la contraseña inicial.</p>' +
      '<div class="field-row"><label class="field"><span>Usuario *</span><input name="usuario" value="' + esc(u.usuario) + '" required pattern="[A-Za-z0-9._\\-]{3,32}" autocapitalize="none"></label>' +
      '<label class="field"><span>Nombre completo</span><input name="nombre" value="' + esc(u.nombre) + '"></label></div>' +
      '<label class="field"><span>Correo de la cuenta *</span><input name="email" type="email" required value="' + esc(u.email) + '" placeholder="usuario@ejemplo.mx"></label>' +
      '<label class="field"><span>Rol y privilegios</span><select name="rol">' +
        '<option value="campo"' + (u.rol === 'campo' ? ' selected' : '') + '>Auxiliar de campo</option>' +
        '<option value="tecnico"' + (u.rol === 'tecnico' ? ' selected' : '') + '>Responsable Técnico</option>' +
        '<option value="admin"' + (u.rol === 'admin' ? ' selected' : '') + '>Administrador</option>' +
      '</select></label>' +
      '<div class="field-row"><label class="field"><span>Contraseña inicial *</span><input name="clave" type="password" required minlength="8" autocomplete="new-password" placeholder="Mín. 8 con letras y números"></label>' +
      '<label class="field"><span>Confirmar contraseña *</span><input name="clave2" type="password" required minlength="8" autocomplete="new-password" placeholder="Repite la contraseña"></label></div>' +
      '<div class="form-sub">Predios asignados</div>' + checks +
      '<div class="sheet-actions"><button type="button" class="btn" data-action="close-sheet">Cancelar</button>' +
      '<button type="submit" class="btn primary">' + ICON.up + ' Crear en Supabase</button></div>' +
    '</form>'
  );
}
function openCloudUsersPanel() {
  const key = currentSpaceKey();
  if (cloudSignedIn() && navigator.onLine) {
    refreshCloudTeam(true).then(() => { if (route.name === 'usuarios' && !sheetOpen) render(); }).catch(() => {});
  } else if (cloudSignedIn()) {
    const cache = loadCloudTeamCache(key);
    if (cache) cloudTeam = cache;
  }
}
function viewUsuarios() {
  const admin = isAdminRole();
  const local = localCurrentUser();
  const cloudMode = cloudSignedIn() && cloudReady();
  if (!admin) {
    return '<section class="panel-hero root-denied">' +
        '<div class="panel-hero-main"><span class="panel-kicker">Acceso restringido</span>' +
          '<h2>Panel de control de usuarios</h2>' +
          '<p>Solo un administrador puede gestionar los accesos a la aplicación.</p></div>' +
        '<div class="panel-hero-side">' + (local ? roleBadge(effectiveRole()) : '') + '</div>' +
      '</section>' +
      '<div class="card"><div class="root-banner denied"><span class="root-banner-ico">' + ICON.health + '</span><div><b>Área exclusiva del administrador</b><p>Tu rol actual es <strong>' + esc(local ? roleLabel(effectiveRole()) : 'sin sesión') + '</strong>. El panel de usuarios solo está disponible para administradores.</p></div></div></div>';
  }
  if (cloudMode) {
    const key = currentSpaceKey();
    if (navigator.onLine && !cloudTeamBusy && (!cloudTeam || cloudTeam.key !== key || Date.now() - cloudTeamAt > 12000)) {
      setTimeout(() => { openCloudUsersPanel(); }, 0);
    } else if (!cloudTeam) {
      const cache = loadCloudTeamCache(key);
      if (cache) cloudTeam = cache;
    }
    if (!cloudTeam || cloudTeam.key !== key) {
      return '<section class="panel-hero root-hero">' +
          '<div class="panel-hero-main"><span class="panel-kicker">Administración de acceso · Supabase</span>' +
            '<h2>Panel de control de usuarios</h2>' +
            '<p>Cuentas de la aplicación administradas en Supabase. Sesión de <strong>@' + esc(local ? local.usuario : (cloudCfg.usuario || 'admin')) + '</strong> · ' + esc(roleLabel(effectiveRole())) + ' · ' + esc(cloudCfg.workspace || 'principal') + '</p></div>' +
          '<div class="panel-hero-side">' + (local ? roleBadge(effectiveRole()) : '') + '</div>' +
        '</section>' +
        '<div class="card user-panel" id="cloud-users-card"><p class="hint-text" style="margin:0">Cargando usuarios de Supabase…</p>' +
          '<div class="row-actions" style="margin-top:10px"><button type="button" class="btn" data-action="refresh-team">Actualizar</button></div></div>';
    }
    const team = cloudTeam || {};
    if (team.error && !(team.miembros || []).length) {
      return '<section class="panel-hero root-hero">' +
          '<div class="panel-hero-main"><span class="panel-kicker">Administración de acceso · Supabase</span>' +
            '<h2>Panel de control de usuarios</h2>' +
            '<p>Cuentas de la aplicación administradas en Supabase.</p></div>' +
          '<div class="panel-hero-side">' + (local ? roleBadge(effectiveRole()) : '') + '</div>' +
        '</section>' +
        '<div class="card user-panel" id="cloud-users-card"><p class="conflict-note" style="margin:0 0 10px">' + esc(team.error) + '</p>' +
          '<p class="hint-text" style="margin:0 0 10px">Revisa la conexión y vuelve a intentar. Si el esquema de Supabase aún no está actualizado, ejecuta <code>supabase/schema.sql</code>.</p>' +
          '<button type="button" class="btn primary" data-action="refresh-team">Reintentar</button></div>';
    }
    return '<section class="panel-hero root-hero">' +
        '<div class="panel-hero-main"><span class="panel-kicker">Administración de acceso · Supabase · solo administrador</span>' +
          '<h2>Panel de control de usuarios</h2>' +
          '<p>Cuentas, roles, contraseñas y predios centralizados en <strong>Supabase</strong>. Sesión de <strong>@' + esc(local ? local.usuario : (cloudCfg.usuario || 'admin')) + '</strong> · ' + esc(roleLabel(effectiveRole())) + ' · espacio ' + esc(cloudCfg.workspace || 'principal') + '</p></div>' +
        '<div class="panel-hero-side">' + (local ? roleBadge(effectiveRole()) : '') + '</div>' +
      '</section>' +
      '<div class="root-banner"><span class="root-banner-ico">' + ICON.health + '</span><div><b>Acceso centralizado</b><p>Los usuarios creados aquí se guardan en <strong>Supabase Auth</strong> y su perfil en <strong>rodal_perfiles</strong>. Pueden iniciar sesión desde cualquier equipo con internet; este dispositivo conserva un espejo cifrado para ingresar sin conexión después de su primer acceso.</p></div></div>' +
      cloudUsersSectionHTML() +
      localPendingSectionHTML() +
      '<div class="section-head" style="margin-top:20px"><h2>Privilegios por rol</h2><span class="hint">referencia</span></div>' +
      rolePermissionMatrix() +
      '<p class="micro-help" style="text-align:left;margin:8px 0 0">El administrador siempre ve todos los predios. En Supabase, los cambios de rol, estado o contraseña aplican al siguiente inicio de sesión de la persona en cualquier equipo.</p>';
  }
  return '<section class="panel-hero root-hero">' +
      '<div class="panel-hero-main"><span class="panel-kicker">Administración de acceso · modo local</span>' +
        '<h2>Panel de control de usuarios</h2>' +
        '<p>Cuentas locales que pueden iniciar sesión en la aplicación. Sesión de <strong>@' + esc(local ? local.usuario : 'admin') + '</strong> · ' + esc(roleLabel(effectiveRole())) + ' · dispositivo local.</p></div>' +
      '<div class="panel-hero-side">' + (local ? roleBadge(effectiveRole()) : '') + '</div>' +
    '</section>' +
    '<div class="root-banner"><span class="root-banner-ico">' + ICON.health + '</span><div><b>Acceso de administrador</b><p>Sin sesión de Supabase activa, este panel administra <strong>únicamente los accesos locales</strong> a la aplicación. Para administrar las cuentas centralizadas, inicia sesión con tu cuenta de Supabase.</p></div></div>' +
    localUsersSectionHTML() +
    '<div class="section-head" style="margin-top:20px"><h2>Privilegios por rol</h2><span class="hint">referencia</span></div>' +
    rolePermissionMatrix() +
    '<p class="micro-help" style="text-align:left;margin:8px 0 0">Los usuarios locales inician sesión en la pantalla de ingreso de la app. La asignación de predios limita lo que cada usuario no administrador puede ver y trabajar.</p>';
}
const AJUSTES_TABS = [
  { id: 'general', label: 'General' },
  { id: 'marqueo', label: 'Marqueo' },
  { id: 'datos', label: 'Datos' },
  { id: 'nube', label: 'Nube' },
  { id: 'app', label: 'App' }
];

function visibleAjustesTabs() {
  return AJUSTES_TABS.filter((t) => t.id !== 'nube' || isAdminRole());
}
function ajustesTabsHTML(active) {
  return '<div class="bio-tabs ajustes-tabs" role="tablist" aria-label="Secciones de Ajustes">' +
    visibleAjustesTabs().map((t) =>
      '<button type="button" role="tab" id="ajustes-tab-' + t.id + '" aria-selected="' + (active === t.id ? 'true' : 'false') + '" aria-controls="ajustes-panel" class="bio-tab ajustes-tab' + (active === t.id ? ' on' : '') + '" data-action="ajustes-tab" data-tab="' + t.id + '">' + esc(t.label) + '</button>'
    ).join('') +
  '</div>';
}

function myAccountCardHTML() {
  const u = localCurrentUser();
  if (!u) return '';
  const admin = isAdminRole();
  const cloud = cloudSignedIn() && !!u.cloudUserId;
  return '<div class="section-head" style="margin-top:18px"><h2>Mi cuenta</h2><span class="hint">' + (cloud ? 'Supabase · acceso en cualquier equipo' : 'acceso local') + '</span></div>' +
    '<div class="card account-card">' +
      '<div class="user-head"><span class="user-avatar" aria-hidden="true">' + esc((u.nombre || u.usuario).slice(0, 1).toUpperCase()) + '</span>' +
        '<span class="user-main"><strong>' + esc(u.nombre || u.usuario) + '</strong><small>@' + esc(u.usuario) + (u.email ? ' · ' + esc(u.email) : '') + '</small></span>' +
        roleBadge(effectiveRole()) + '</div>' +
      '<div class="kv"><span>Predios visibles</span><strong>' + esc(admin || u.prediosTodos ? 'Todos los predios' : prediosLabelForList(u.predios, false)) + '</strong></div>' +
      (cloud ? '<div class="kv"><span>Cuenta</span><strong>Supabase · ' + esc(cloudCfg.workspace || 'principal') + '</strong></div>' : '') +
      '<div class="row-actions" style="margin-top:10px"><button class="btn" data-action="my-password">Cambiar mi contraseña</button><button class="btn" data-action="logout-local">Cerrar sesión</button></div>' +
      (u.claveInicial && !cloud ? '<p class="micro-help" style="text-align:left;margin:8px 0 0"><b>Contraseña inicial:</b> cambia la contraseña de la cuenta base antes de usar la app en campo.</p>' : '') +
      '<p class="micro-help" style="text-align:left;margin:8px 0 0">' + (cloud
        ? 'Tu contraseña se valida en Supabase. En este dispositivo se guarda un espejo cifrado para poder ingresar sin conexión; cierra la sesión al terminar en equipos compartidos.'
        : 'La sesión local se guarda en este navegador hasta cerrar sesión. Ciérrala al terminar en dispositivos compartidos.') + '</p>' +
    '</div>';
}
function ajustesGeneralHTML() {
  const admin = isAdminRole();
  const signed = cloudSignedIn();
  const u = localCurrentUser();
  const canUsers = admin;
  const cloudTxt = signed ? ('Conectado · ' + (cloudCfg.workspace || 'principal')) : (cloudReady() ? 'Supabase configurado' : 'Sin configurar');
  const tiles = [
    { tab: 'marqueo', ico: ICON.calc, title: 'Marqueo', desc: 'Categorías, alturas y coeficiente mórfico', meta: db.config.diametros.length + ' Ø · ' + db.config.alturas.length + ' alturas' },
    { tab: 'datos', ico: ICON.down, title: 'Datos y mapas', desc: 'Respaldos JSON/CSV y mapas sin conexión', meta: visiblePredios().length + ' predios · mapas offline' },
    { tab: 'app', ico: ICON.info, title: 'App', desc: 'Versión, instalación, sesión y créditos', meta: 'Versión 3.36' }
  ];
  if (admin) tiles.splice(2, 0, { tab: 'nube', ico: ICON.layers, title: 'Nube', desc: 'Supabase, sincronización y espacios (solo administrador)', meta: cloudTxt });
  return '<section class="card settings-hero">' +
      '<div class="settings-hero-main">' +
        '<span class="user-avatar big" aria-hidden="true">' + esc((u ? (u.nombre || u.usuario) : 'A').slice(0, 1).toUpperCase()) + '</span>' +
        '<div class="settings-hero-text"><span class="panel-kicker">' + (signed && u && u.cloudUserId ? 'Sesión Supabase' : 'Sesión local') + '</span>' +
          '<h2>' + esc(u ? (u.nombre || u.usuario) : 'Usuario') + '</h2>' +
          '<p>@' + esc(u ? u.usuario : 'admin') + (u && u.email ? ' · ' + esc(u.email) : '') + ' · ' + esc(roleLabel(effectiveRole())) + (signed ? ' · Supabase (' + esc(cloudCfg.workspace || 'principal') + ')' : '') + '</p>' +
        '</div>' +
        roleBadge(effectiveRole()) +
      '</div>' +
      '<div class="settings-hero-actions">' +
        (canUsers ? '<button class="btn primary" data-action="nav-usuarios">' + ICON.users + ' Panel de control de usuarios</button>' : '') +
        '<button class="btn" data-action="ajustes-tab" data-tab="app">' + ICON.gear + ' Aplicación y sesión</button>' +
      '</div>' +
      '<div class="settings-status-row' + (admin ? '' : ' two') + '">' +
        (admin ? '<button type="button" class="settings-status' + (signed ? ' ok' : '') + '" data-action="ajustes-tab" data-tab="nube"><span>Nube</span><b>' + esc(signed ? 'Conectada' : 'Opcional') + '</b></button>' : '') +
        '<button type="button" class="settings-status" data-action="ajustes-tab" data-tab="datos"><span>Mapas</span><b>Sin conexión</b></button>' +
        '<button type="button" class="settings-status" data-action="ajustes-tab" data-tab="app"><span>Datos</span><b>' + esc(storageModeLabel() === 'Local del dispositivo' ? 'Local' : storageModeLabel()) + '</b></button>' +
      '</div>' +
    '</section>' +
    myAccountCardHTML() +
    '<div class="section-head" style="margin-top:20px"><h2>Accesos rápidos</h2><span class="hint">elige una sección</span></div>' +
    '<div class="settings-tiles">' + tiles.map((t) =>
      '<button type="button" class="settings-tile" data-action="ajustes-tab" data-tab="' + t.tab + '">' +
        '<span class="settings-tile-ico">' + t.ico + '</span>' +
        '<span class="settings-tile-body"><b>' + esc(t.title) + '</b><small>' + esc(t.desc) + '</small><em>' + esc(t.meta) + '</em></span>' +
        '<span class="chev">' + ICON.chev + '</span>' +
      '</button>'
    ).join('') + '</div>';
}

function ajustesMarqueoHTML() {
  const cfg = db.config;
  const editor = canManageData();
  const ro = editor ? '' : ' disabled';
  const grupos = cfg.grupos.map((g) =>
    '<label class="field coef-row"><span><i class="dot" style="background:' + g.color + '"></i>' + esc(g.nombre) + '</span>' +
      '<input type="number" step="0.01" min="0.2" max="0.8" value="' + g.coef + '" data-coef="' + g.id + '" inputmode="decimal"' + ro + '>' +
    '</label>'
  ).join('');
  return '<div class="settings-intro">' + (editor ? 'Define las categorías con las que se captura el marqueo y el coeficiente mórfico por grupo. Los cambios aplican a los nuevos cálculos del dispositivo.' : 'Tu rol es de solo lectura en la configuración de marqueo.') + '</div>' +
    '<div class="section-head"><h2>Categorías de marqueo</h2><span class="hint">' + (editor ? 'separadas por coma' : 'solo lectura') + '</span></div>' +
    '<div class="card">' +
      '<label class="field"><span>Diámetros (cm)</span><input value="' + cfg.diametros.join(', ') + '" data-cfg="diametros" inputmode="numeric"' + ro + '></label>' +
      '<label class="field" style="margin-bottom:0"><span>Alturas (m)</span><input value="' + cfg.alturas.join(', ') + '" data-cfg="alturas" inputmode="numeric"' + ro + '></label>' +
    '</div>' +
    '<div class="section-head" style="margin-top:20px"><h2>Coeficiente mórfico</h2><span class="hint">volumen por grupo</span></div>' +
    '<div class="card">' + grupos + '</div>';
}

function ajustesDatosHTML() {
  const admin = isAdminRole();
  return '<div class="settings-intro">Respalda tu trabajo, comparte una copia o descarga los mapas de la zona antes de salir a campo.</div>' +
    '<div class="section-head"><h2>Respaldos y datos</h2><span class="hint">' + visiblePredios().length + ' predios</span></div>' +
    '<div class="card">' +
      '<div class="row-actions">' +
        '<button class="btn" data-action="export-all-json">' + ICON.down + ' Respaldo JSON</button>' +
        '<button class="btn" data-action="export-all-csv">' + ICON.down + ' Todo en CSV</button>' +
      '</div>' +
      (admin
        ? '<div class="row-actions" style="margin-top:10px">' +
            '<button class="btn" data-action="import-json">' + ICON.up + ' Importar respaldo</button>' +
            '<button class="btn danger" data-action="reset-demo">Restablecer demo</button>' +
          '</div>' +
          '<input type="file" id="import-file" accept="application/json,.json" hidden>'
        : '') +
      '<p class="micro-help" style="text-align:left;margin:10px 0 0">El respaldo JSON guarda predios, rodales, marqueos, fauna, sanidad y configuración. El CSV exporta el desglose de marcas para hojas de cálculo.</p>' +
    '</div>' +
    '<div class="section-head" style="margin-top:20px"><h2>Caminos para ruta sin conexión</h2><span class="hint" id="roads-offline-summary">' + esc(roadsOfflineSummary()) + '</span></div>' +
    '<div class="card" id="roads-offline-card"><div id="roads-offline-body">' + roadsOfflineBodyHTML() + '</div></div>' +
    '<div class="section-head" style="margin-top:20px"><h2>Mapa sin conexión</h2><span class="hint" id="tile-status">calculando…</span></div>' +
    '<div class="card">' +
      '<p class="hint-text" style="margin:0 0 10px">Las imágenes satelitales se guardan en este dispositivo. Descarga la zona de tus predios antes de salir a campo; luego el mapa y el GPS funcionan sin señal.</p>' +
      '<div class="row-actions">' +
        '<button class="btn" data-action="download-all-tiles">' + ICON.down + ' Descargar mapas</button>' +
        '<button class="btn" data-action="clear-tiles">' + ICON.trash + ' Borrar mapas</button>' +
      '</div>' +
      '<p class="micro-help" style="text-align:left;margin:10px 0 0">Imágenes © Esri, Maxar, Earthstar Geographics. Uso sujeto a los términos del proveedor; para producción usa una fuente licenciada.</p>' +
    '</div>';
}

function ajustesNubeHTML() {
  if (!isAdminRole()) return '<div class="card"><p class="hint-text" style="margin:0">Solo un administrador puede configurar la nube y Supabase.</p></div>';
  const signed = cloudSignedIn();
  return '<div class="settings-intro"><b>Solo administrador.</b> La sesión de Supabase se inicia en la pantalla de ingreso de la app y es la fuente de las cuentas de usuario. Esta pestaña sirve para revisar la conexión, el espacio de trabajo, la sincronización y el equipo.</div>' +
    '<div class="section-head"><h2>Nube · Supabase</h2><span class="hint" id="cloud-status">' + (signed ? roleLabel(cloudCfg.role).toLowerCase() + ' · ' + esc(cloudCfg.workspace || 'principal') : (cloudReady() ? 'configurada' : 'opcional')) + '</span></div>' +
    cloudSettingsCard() +
    '<div class="section-head" style="margin-top:20px"><h2>Equipo</h2><span class="hint" id="team-status">' + (signed ? roleLabel(effectiveRole()) : 'sin sesión') + '</span></div>' +
    '<div class="row-actions" style="margin-bottom:10px"><button class="btn primary" data-action="nav-usuarios">' + ICON.users + ' Panel de control de usuarios</button></div>' +
    '<div class="card" id="team-card"><div id="team-body">' + teamCardBody() + '</div></div>';
}

function ajustesAppHTML() {
  return '<div class="settings-intro">Información de esta instalación, opciones para instalar la app en el dispositivo y cierre de sesión.</div>' +
    '<div class="section-head"><h2>Aplicación</h2><span class="hint">dispositivo</span></div>' +
    '<div class="card">' +
      '<div class="kv"><span>Modo sin conexión</span><strong>' + (navigator.onLine ? 'Disponible' : 'Activo') + '</strong></div>' +
      '<div class="kv"><span>Almacenamiento</span><strong id="storage-mode">' + esc(storageModeLabel()) + '</strong></div>' +
      '<div class="kv"><span>GPS</span><strong>' + (window.isSecureContext ? 'Disponible' : 'Requiere HTTPS') + '</strong></div>' +
      '<div class="kv"><span>Acceso</span><strong>' + esc((localCurrentUser() && localCurrentUser().usuario) || getAccess().usuario) + (cloudSignedIn() ? ' · Supabase' : ' · local') + '</strong></div>' +
      '<div class="kv"><span>Versión</span><strong>3.36</strong></div>' +
      '<div class="kv"><span>Formato de datos</span><strong>v5</strong></div>' +
      '<div id="install-wrap" style="margin-top:12px"></div>' +
      '<button type="button" class="btn danger block" style="margin-top:12px" data-action="logout-local">Cerrar sesión</button>' +
    '</div>' +
    '<div class="card credit" style="margin-top:20px">' +
      '<div class="credit-title">Sobre esta app</div>' +
      '<p>Adaptación web independiente del flujo de marqueo presentado en el video “El SiMarFor” (Academia Nacional de Ciencias Forestales). No es el software oficial SiMarFor.</p>' +
      '<a class="btn small" href="https://youtu.be/cwfifr8s7Gw" target="_blank" rel="noopener">Ver el video</a>' +
    '</div>' +
    '<p class="footnote">Hecho para campo: sin señal, con guantes y a pleno sol.</p>';
}

function viewAjustes() {
  const editor = canManageData();
  const tabs = visibleAjustesTabs();
  const tab = tabs.some((t) => t.id === ui.ajustesTab) ? ui.ajustesTab : 'general';
  let body = ajustesGeneralHTML();
  if (tab === 'marqueo') body = ajustesMarqueoHTML();
  else if (tab === 'datos') body = ajustesDatosHTML();
  else if (tab === 'nube') body = ajustesNubeHTML();
  else if (tab === 'app') body = ajustesAppHTML();
  return '<div class="settings-head"><div class="section-head" style="margin:0"><h2>Ajustes</h2><span class="hint">' + (tab === 'general' ? 'resumen y accesos' : tab === 'marqueo' ? 'configuración de captura' : tab === 'datos' ? 'respaldos y mapas' : tab === 'nube' ? 'sincronización opcional' : 'aplicación y sesión') + '</span></div></div>' +
    (editor ? '' : '<div class="notice-card">' + roleBadge('campo') + ' <span>Tu rol es <strong>Auxiliar de campo</strong>: puedes marcar árboles, rodales, fauna, mapas y reportes. Predios, autorizaciones y configuración los edita un administrador o un responsable técnico.</span></div>') +
    ajustesTabsHTML(tab) +
    '<div id="ajustes-panel" role="tabpanel" aria-labelledby="ajustes-tab-' + tab + '">' + body + '</div>';
}

function cloudSettingsCard() {
  const c = cloudCfg;
  const signed = cloudSignedIn();
  const last = c.lastSync
    ? 'Última sincronización: ' + fechaCorta(c.lastSync) + ' ' + new Date(c.lastSync).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }) +
      (c.rev ? ' · rev ' + fmt(c.rev, 0) : '') + (c.lastSyncBy ? ' · ' + c.lastSyncBy : '')
    : 'Aún no se ha sincronizado este dispositivo con el espacio.';
  return '<div class="card">' +
    '<p class="hint-text" style="margin:0 0 12px">' + (signed
      ? 'Sesión activa como <strong>' + esc(c.usuario || c.email || 'usuario') + '</strong>' + (c.email ? ' (' + esc(c.email) + ')' : '') + '. La cuenta y su rol vienen de Supabase; las cuentas se administran en el Panel de control de usuarios.'
      : 'Proyecto de Supabase para respaldar y compartir el espacio de trabajo. La sesión de la app se inicia en la pantalla de ingreso con una cuenta de Supabase; aquí puedes configurar el proyecto y probar la conexión.') + '</p>' +
    '<label class="field"><span>URL del proyecto (sin /rest/v1/)</span><input id="cloud-url" data-cloud="url" inputmode="url" placeholder="https://xxxx.supabase.co" value="' + esc(c.url) + '"></label>' +
    '<label class="field"><span>Clave anon (pública)</span><input id="cloud-key" data-cloud="key" type="password" autocomplete="off" placeholder="eyJhbGciOi…" value="' + esc(c.key) + '"></label>' +
    '<div class="field-row">' +
      '<label class="field"><span>Espacio de trabajo</span><input id="cloud-workspace" data-cloud="workspace" placeholder="principal" value="' + esc(c.workspace) + '"></label>' +
      '<label class="field"><span>Tu rol en el espacio</span><div class="role-field" id="cloud-role-badge">' + (signed ? roleBadge(c.role) : '') + '</div></label>' +
    '</div>' +
    (signed ? '' :
    '<div class="field-row">' +
      '<label class="field"><span>Correo</span><input id="cloud-email" data-cloud="email" type="email" autocomplete="username" placeholder="campo@ejemplo.mx" value="' + esc(c.email) + '"></label>' +
      '<label class="field"><span>Contraseña</span><input id="cloud-pass" type="password" autocomplete="current-password" placeholder="••••••••"></label>' +
    '</div>') +
    '<div class="row-actions" style="margin-top:10px">' +
      (signed
        ? '<button class="btn" data-action="cloud-signout">Cerrar sesión</button>'
        : '<button class="btn primary" data-action="cloud-signin">Iniciar sesión</button>') +
      '<button class="btn" data-action="cloud-test">Probar conexión</button>' +
    '</div>' +
    (signed
      ? '<div class="sync-box">' +
          '<div class="sync-box-head"><span>Sincronización segura</span>' + roleBadge(c.role) + '</div>' +
          '<p class="micro-help" style="text-align:left;margin:0 0 8px">Sube tus cambios y trae los de otros usuarios sin pisarlos. Si hay conflicto, se abre una hoja para elegir.</p>' +
          '<div class="row-actions">' +
            '<button class="btn primary" data-action="cloud-sync"' + (cloudBusy ? ' disabled' : '') + '>' + ICON.up + ' Sincronizar ahora</button>' +
          '</div>' +
          '<div class="form-sub" style="margin-top:14px">Espacios disponibles</div>' +
          '<div id="cloud-spaces">' + cloudSpacesHTML() + '</div>' +
        '</div>'
      : '') +
    '<label class="check-row" style="margin-top:10px"><input type="checkbox" id="cloud-auto" data-cloud="auto"' + (c.auto ? ' checked' : '') + '> Sincronizar automáticamente al guardar</label>' +
    '<p class="micro-help" id="cloud-last" style="text-align:left;margin:10px 0 0">' + esc(last) + '</p>' +
  '</div>';
}

/* =====================================================================
   NOM-059-SEMARNAT-2026 · norma amigable, especies, fichas y zonas
   Datos offline: nom059-2026-norma.js y nom059-2026-especies.js
   ===================================================================== */
const NOM_CAT_IDS = ['E', 'P', 'A', 'Pr'];
const NOM_PILOT = ['CHIH', 'DGO', 'SIN'];
const NOM_PILOT_NAME = { CHIH: 'Chihuahua', DGO: 'Durango', SIN: 'Sinaloa' };
const NOM_GRUPO_LIST = [
  { id: 'hongo', label: 'Hongos' }, { id: 'planta', label: 'Plantas' },
  { id: 'invertebrado', label: 'Invertebrados' }, { id: 'pez', label: 'Peces' },
  { id: 'anfibio', label: 'Anfibios' }, { id: 'reptil', label: 'Reptiles' },
  { id: 'ave', label: 'Aves' }, { id: 'mamifero', label: 'Mamíferos' }
];
const NOM_IUCN_LABEL = {
  LC: 'Preocupación menor (LC)', NT: 'Casi amenazada (NT)', VU: 'Vulnerable (VU)', EN: 'En peligro (EN)',
  CR: 'En peligro crítico (CR)', EW: 'Extinta en estado silvestre (EW)', EX: 'Extinta (EX)',
  DD: 'Datos insuficientes (DD)', NE: 'No evaluada (NE)'
};
const NOM_CAT_PRIORITY = { E: 0, P: 1, A: 2, Pr: 3 };
let _nomIdxCache = null;
let _nomBibMap = null;
let _nomGuideByNom = null;

function nomIdx() {
  if (!_nomIdxCache) {
    const byId = new Map();
    const byBase = new Map();
    for (const r of NOM_ESPECIES) {
      byId.set(r.id, r);
      const bk = normKey(r.baseKey);
      if (!byBase.has(bk)) byBase.set(bk, []);
      byBase.get(bk).push(r);
    }
    _nomIdxCache = { byId, byBase };
  }
  return _nomIdxCache;
}
function nomById(id) { return nomIdx().byId.get(id) || null; }
function nomCap(s) { s = String(s || ''); return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
function nomEstadoName(code) {
  const e = (NOM_ESTADOS || []).find((x) => x.c === code);
  return e ? e.n : code;
}
function nomCatInfo(id) {
  return (NOM_NORMA.resumen.categorias || []).find((c) => c.id === id) || { id: id, nombre: id, corto: id, desc: '', puntos: '' };
}
function nomCatNombre(id) { return nomCatInfo(id).nombre; }
function nomCatShort(id) { return ({ E: 'Extinta', P: 'Peligro', A: 'Amenaza', Pr: 'Protección' })[id] || id; }
function nomCatDesc(id) { return nomCatInfo(id).desc; }
function nomCatClass(id) { return 'nom-cat-' + id; }
function nomBibMap() {
  if (!_nomBibMap) {
    _nomBibMap = new Map();
    for (const b of NOM_NORMA.bibliografia) _nomBibMap.set(b.n, b);
  }
  return _nomBibMap;
}
function nomBibByN(n) { return nomBibMap().get(n) || null; }
function nomBlob(r) {
  if (r._sb == null) r._sb = normKey([r.cientifico, r.nombreComun, r.nombresComunes, r.familia, r.genero, r.grupoLabel, r.subgrupo, r.autor, r.notaPoblacion].join(' '));
  return r._sb;
}

/* ---------------- NOM · fichas y vínculo con la guía de campo ---------------- */
function nomGuiaInfo(sp) {
  if (sp._nomInfo) return sp._nomInfo;
  const idx = nomIdx();
  const gk = normKey(sp.cientifico);
  let hits = idx.byBase.get(gk) || [];
  if (!hits.length) {
    for (const [bk, arr] of idx.byBase) {
      if (bk.length >= 8 && gk.startsWith(bk)) {
        const filtered = arr.filter((r) => !r.catInfra || gk.endsWith(normKey(r.infra)));
        if (filtered.length) { hits = filtered; break; }
      }
    }
  }
  const spRec = hits.find((r) => !r.catInfra);
  const infra = hits.filter((r) => r.catInfra).sort((a, b) => (NOM_CAT_PRIORITY[a.categoria] ?? 9) - (NOM_CAT_PRIORITY[b.categoria] ?? 9));
  let info;
  if (spRec) {
    info = {
      listed: true, scope: 'especie', cat: spRec.categoria, clase: 'nom-cat-' + spRec.categoria,
      records: [spRec].concat(infra), primary: spRec,
      resumen: 'NOM-059-SEMARNAT-2026: ' + nomCatNombre(spRec.categoria) + ' (' + spRec.categoria + ')',
      detalle: 'Listada a nivel de especie en la Lista de Especies en Riesgo 2026.' + (infra.length ? ' También se listan ' + infra.length + ' taxa infraespecíficos.' : '')
    };
  } else if (infra.length) {
    const first = infra[0];
    info = {
      listed: true, scope: 'infra', cat: first.categoria, clase: 'nom-cat-' + first.categoria,
      records: infra, primary: first,
      resumen: 'NOM-059-SEMARNAT-2026: no listada a nivel de especie; solo ' + infra.map((r) => (r.catInfra ? r.catInfra + ' ' : '') + (r.infra || 'población') + ' (' + r.categoria + ')').join(', '),
      detalle: 'La especie no está listada como tal; la norma incluye únicamente ' + (infra.length === 1 ? 'el taxón ' : 'los taxa ') + infra.map((r) => r.cientifico + ' (' + nomCatNombre(r.categoria) + ')').join('; ') + '.'
    };
  } else {
    info = {
      listed: false, scope: 'none', cat: '', clase: 'muted', records: [], primary: null,
      resumen: 'No listada en NOM-059-SEMARNAT-2026',
      detalle: 'No aparece a nivel de especie ni de subespecie o población en la Lista de Especies en Riesgo 2026. Verifica la norma vigente antes de usarla en trámites.'
    };
  }
  sp._nomInfo = info;
  return info;
}
function nomGuiaTagHTML(sp) {
  const ni = nomGuiaInfo(sp);
  if (!ni.listed) return '';
  const short = ni.scope === 'especie' ? nomCatShort(ni.cat) : 'Solo subesp.';
  return '<span class="tag ' + ni.clase + '">NOM: ' + esc(short) + '</span>';
}
function nomGuiaForNom(r) {
  if (!_nomGuideByNom) {
    _nomGuideByNom = new Map();
    for (const sp of BIO_ESPECIES) {
      const ni = nomGuiaInfo(sp);
      for (const rec of ni.records) if (!_nomGuideByNom.has(rec.id)) _nomGuideByNom.set(rec.id, sp);
    }
  }
  return _nomGuideByNom.get(r.id) || null;
}
function nomGuiaBoxHTML(sp) {
  const ni = nomGuiaInfo(sp);
  return '<div class="nom-guia-box">' +
    '<div class="nom-guia-head">' +
      '<span class="tag ' + (ni.listed ? ni.clase : 'muted') + '">NOM-059-SEMARNAT-2026</span>' +
      '<strong>' + esc(ni.listed ? (ni.scope === 'especie' ? nomCatNombre(ni.cat) + ' (' + ni.cat + ')' : 'Solo subespecie o población (' + ni.cat + ')') : 'No listada') + '</strong>' +
    '</div>' +
    '<p>' + esc(ni.detalle) + '</p>' +
    (ni.listed ? '<button type="button" class="btn small" data-action="nom-guia-open" data-id="' + esc(sp.id) + '">' + ICON.book + (ni.scope === 'infra' && ni.records.length > 1 ? ' Ver coincidencias NOM 2026' : ' Ver ficha NOM 2026') + '</button>' : '') +
  '</div>';
}
function openNomGuiaSheet(spId) {
  const sp = bioEspecieById(spId);
  if (!sp) return;
  const ni = nomGuiaInfo(sp);
  if (!ni.listed) { toast('No listada en NOM-059-SEMARNAT-2026'); return; }
  if (ni.scope === 'especie' || ni.records.length === 1) { openNomFicha(ni.primary.id); return; }
  const cards = ni.records.map((rec) =>
    '<button type="button" class="nom-card" data-action="nom-ficha" data-id="' + esc(rec.id) + '">' +
      '<span class="nom-cat-badge nom-cat-' + rec.categoria + '">' + rec.categoria + '</span>' +
      '<span class="nom-card-main">' +
        '<span class="nom-card-name">' + esc(rec.nombreComun || rec.cientifico) + '</span>' +
        '<span class="nom-card-sci">' + esc(rec.cientifico) + '</span>' +
        '<span class="nom-card-meta">' + esc(nomCatNombre(rec.categoria)) + ' (' + rec.categoria + ')</span>' +
      '</span>' +
      '<span class="nom-card-chev" aria-hidden="true">' + ICON.chev + '</span>' +
    '</button>'
  ).join('');
  openSheet(sheetHead('NOM-059-SEMARNAT-2026', sp.nombre + ' · ' + sp.cientifico) +
    '<p class="bio-ficha-p">' + esc(ni.detalle) + '</p>' +
    '<div class="nom-list">' + cards + '</div>' +
    '<div class="sheet-actions"><button type="button" class="btn" data-action="close-sheet">Cerrar</button></div>');
}

/* ---------------- NOM · referencia bibliográfica por especie ---------------- */
function nomRefsFor(r) {
  const seen = new Set();
  const out = [];
  const add = (n) => {
    if (!n || seen.has(n)) return;
    const b = nomBibByN(n);
    if (!b) return;
    seen.add(n);
    out.push(b);
  };
  const f = NOM_FICHAS[r.id];
  if (f && f.refs) f.refs.forEach(add);
  (NOM_NORMA.refsGrupo[r.grupo] || []).forEach(add);
  if (r.subgrupo) (NOM_NORMA.refsSubgrupo[r.subgrupo] || []).forEach(add);
  (NOM_NORMA.refsFamilia[r.familia] || []).forEach(add);
  const gen = normKey(r.genero);
  const ep = normKey(r.especie);
  if (gen.length >= 4 || ep.length >= 5) {
    for (const b of NOM_NORMA.bibliografia) {
      if (seen.has(b.n)) continue;
      if (b._t == null) b._t = normKey(b.texto);
      if ((gen.length >= 4 && b._t.includes(gen)) || (ep.length >= 5 && b._t.includes(ep))) add(b.n);
    }
  }
  return out;
}

/* ---------------- NOM · vista La norma ---------------- */
function nomSegHTML() {
  const view = ['norma', 'especies', 'zonas'].includes(ui.nomView) ? ui.nomView : 'norma';
  const item = (id, label, icon) =>
    '<button type="button" role="tab" aria-selected="' + (view === id ? 'true' : 'false') + '" class="' + (view === id ? 'on' : '') + '" data-action="nom-view" data-view="' + id + '">' + (icon || '') + esc(label) + '</button>';
  return '<div class="nom-seg" role="tablist" aria-label="Consulta de la NOM-059-SEMARNAT-2026">' +
    item('norma', 'La norma') + item('especies', 'Especies') + item('zonas', 'Zonas') +
  '</div>';
}
function nomHeroHTML() {
  const m = NOM_NORMA.meta;
  return '<section class="nom-hero">' +
    '<div class="nom-hero-kicker">NOM-059-SEMARNAT-2026</div>' +
    '<h2>Especies en riesgo de México</h2>' +
    '<p>Guía ciudadana y de campo de la norma que protege la flora y fauna silvestres en riesgo: qué dice, cómo se clasifica y qué especies están listadas.</p>' +
    '<div class="nom-hero-chips">' +
      '<span class="nom-hero-chip">' + fmt(NOM_META.total) + ' taxa listados</span>' +
      '<span class="nom-hero-chip">4 categorías</span>' +
      '<span class="nom-hero-chip">' + fmt(NOM_NORMA.bibliografia.length) + ' referencias</span>' +
    '</div>' +
    '<p class="nom-hero-meta">Publicada el ' + esc(m.publicacion) + '. Entra en vigor ' + esc(m.vigencia) + '. Sustituye a la NOM-059-SEMARNAT-2010.</p>' +
    '<div class="nom-hero-actions">' +
      '<button type="button" class="btn nom-btn-light" data-action="nom-view" data-view="especies">' + ICON.search + ' Explorar especies</button>' +
      '<button type="button" class="btn nom-btn-outline" data-action="nom-view" data-view="zonas">' + ICON.target + ' Match territorial</button>' +
    '</div>' +
  '</section>';
}
function nomBibListHTML() {
  if (ui.nomBiblioLimit == null) ui.nomBiblioLimit = 20;
  const q = normKey(ui.nomBiblioQuery || '');
  const all = NOM_NORMA.bibliografia.filter((b) => {
    if (!q) return true;
    if (b._q == null) b._q = normKey(b.n + ' ' + b.texto);
    return b._q.includes(q);
  });
  if (!all.length) return '<div class="empty"><h3>Sin referencias con esa búsqueda</h3><p>Prueba con autor, tema o año.</p></div>';
  const shown = all.slice(0, ui.nomBiblioLimit);
  return '<div class="nom-bib-items">' + shown.map((b) =>
    '<div class="nom-bib-item"><span class="nom-bib-n">' + esc(b.n) + '</span><p>' + esc(b.texto) + '</p></div>'
  ).join('') + '</div>' +
    (all.length > shown.length ? '<button type="button" class="btn block nom-more" data-action="nom-bib-more">Mostrar más (' + (all.length - shown.length) + ' restantes)</button>' : '') +
    '<p class="nom-foot">Mostrando ' + fmt(shown.length) + ' de ' + fmt(all.length) + ' referencias.</p>';
}
function updateNomBiblio() {
  const box = $('#nom-biblio-list');
  if (box) box.innerHTML = nomBibListHTML();
  const cnt = $('#nom-biblio-count');
  if (cnt) cnt.textContent = 'Apartado 9 · ' + NOM_NORMA.bibliografia.length + ' referencias';
  const clr = $('#nom-bib-clear');
  if (clr) clr.style.display = (ui.nomBiblioQuery || '') ? '' : 'none';
}
function nomNormaHTML() {
  const R = NOM_NORMA.resumen;
  const S = NOM_NORMA.seccionesResumen || {};
  const cats = R.categorias.map((c) => {
    const n = NOM_META.categorias[c.id] || 0;
    return '<details class="card nom-cat-card nom-cat-' + c.id + '">' +
      '<summary>' +
        '<span class="nom-cat-badge">' + c.id + '</span>' +
        '<span class="nom-cat-sum"><strong>' + esc(c.nombre) + '</strong><small>' + fmt(n) + ' taxa en la Lista 2026</small></span>' +
        '<span class="chev" aria-hidden="true">' + ICON.chev + '</span>' +
      '</summary>' +
      '<div class="nom-cat-body">' +
        '<p>' + esc(c.desc) + '</p>' +
        '<p class="nom-cat-pts"><b>Cómo se asigna:</b> ' + esc(c.puntos) + '</p>' +
      '</div>' +
    '</details>';
  }).join('');
  const keys = R.claves.map((k) =>
    '<div class="nom-key"><div class="nom-key-ico">' + (ICON[k.icon] || ICON.info) + '</div><div><strong>' + esc(k.titulo) + '</strong><span>' + esc(k.texto) + '</span></div></div>'
  ).join('');
  const como = R.comoSeLista.map((x, i) =>
    '<div class="nom-mini"><span class="nom-mini-n">' + (i + 1) + '</span><div><strong>' + esc(x.titulo) + '</strong><p>' + esc(x.texto) + '</p></div></div>'
  ).join('');
  const merFaunaCrit = R.merFauna.criterios.map((c) =>
    '<div class="nom-mer-crit"><span class="nom-mer-letter">' + c.id + '</span><div><strong>' + esc(c.nombre) + '</strong><small>' + esc(c.rango) + '</small>' +
      '<ul>' + c.niveles.map((n) => '<li>' + esc(n) + '</li>').join('') + '</ul>' +
      (c.nota ? '<p class="micro-help">' + esc(c.nota) + '</p>' : '') +
    '</div></div>'
  ).join('');
  const merPlantasCrit = R.merPlantas.criterios.map((c) =>
    '<div class="nom-mer-crit"><span class="nom-mer-letter">' + c.id + '</span><div><strong>' + esc(c.nombre) + '</strong><p>' + esc(c.detalle) + '</p></div></div>'
  ).join('');
  const mer = '<div class="card nom-mer">' +
    '<details class="nom-mer-fold" open>' +
      '<summary><strong>Anexo I · Fauna, hongos e invertebrados</strong><span>MER</span></summary>' +
      '<div class="nom-mer-body">' +
        '<p>' + esc(R.merFauna.intro) + '</p>' + merFaunaCrit +
        '<div class="nom-rules"><b>Puntaje total</b><ul>' + R.merFauna.reglas.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul></div>' +
      '</div>' +
    '</details>' +
    '<details class="nom-mer-fold">' +
      '<summary><strong>Anexo II · Plantas</strong><span>MER-Plantas</span></summary>' +
      '<div class="nom-mer-body">' +
        '<p>' + esc(R.merPlantas.intro) + '</p>' + merPlantasCrit +
        '<div class="nom-rules"><b>Categorías</b><ul>' + R.merPlantas.reglas.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul></div>' +
      '</div>' +
    '</details>' +
  '</div>';
  const cambios = '<div class="card nom-cambios"><ul>' + R.cambios2026.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul></div>';
  const campo = '<div class="nom-campo">' + R.enCampo.map((x) =>
    '<div class="nom-campo-item"><span class="nom-campo-ico">' + (ICON[x.icon] || ICON.info) + '</span><div><strong>' + esc(x.titulo) + '</strong><p>' + esc(x.texto) + '</p></div></div>'
  ).join('') + '</div>';
  const secs = NOM_NORMA.secciones.map((s) => {
    const sum = S[s.id] || '';
    let inner = '';
    if (sum) inner += '<p class="nom-sec-sum">' + esc(sum) + '</p>';
    if (s.id === 'definiciones') {
      inner += '<div class="nom-defs">' + NOM_NORMA.definiciones.map((d) =>
        '<div class="nom-def"><strong>' + esc(d.titulo) + '</strong>' + (d.texto ? '<p>' + esc(d.texto) + '</p>' : '') + '</div>'
      ).join('') + '</div>';
    }
    if (s.id === 'anexo2' && NOM_NORMA.anexo2Tabla && NOM_NORMA.anexo2Tabla.length) {
      inner += '<div class="nom-table">' + NOM_NORMA.anexo2Tabla.map((row) =>
        '<div class="nom-table-row"><strong>' + esc(row[0]) + '</strong><p>' + esc(row[1]).replace(/\n/g, '<br>') + '</p></div>'
      ).join('') + '</div>';
    }
    inner += '<details class="nom-fulltext"><summary>Texto completo del apartado (' + s.paras.length + ' párrafos)</summary>' +
      '<div class="nom-fulltext-body">' + s.paras.map((p) => '<p>' + esc(p) + '</p>').join('') + '</div></details>';
    return '<details class="card bio-fold nom-sec">' +
      '<summary><span class="nom-sec-num">' + esc(s.num) + '</span><span class="bio-fold-title"><strong>' + esc(s.titulo) + '</strong></span><span class="chev" aria-hidden="true">' + ICON.chev + '</span></summary>' +
      '<div class="bio-fold-body">' + inner + '</div>' +
    '</details>';
  }).join('');
  const biblio = '<details class="card bio-fold nom-bib">' +
    '<summary><span class="bio-fold-title"><strong>Bibliografía de la NOM</strong><small>' + NOM_NORMA.bibliografia.length + ' referencias del apartado 9</small></span><span class="chev" aria-hidden="true">' + ICON.chev + '</span></summary>' +
    '<div class="bio-fold-body">' +
      '<div class="bio-tools">' +
        '<input id="nom-biblio-search" type="search" placeholder="Buscar autor, tema o año…" value="' + esc(ui.nomBiblioQuery || '') + '" aria-label="Buscar en la bibliografía de la NOM" autocomplete="off">' +
        '<button type="button" class="btn small" id="nom-bib-clear" data-action="nom-bib-clear" style="' + ((ui.nomBiblioQuery || '') ? '' : 'display:none') + '">Limpiar</button>' +
      '</div>' +
      '<div id="nom-biblio-count" class="hint-text nom-bib-count">Apartado 9 · ' + NOM_NORMA.bibliografia.length + ' referencias</div>' +
      '<div id="nom-biblio-list">' + nomBibListHTML() + '</div>' +
    '</div>' +
  '</details>';
  const considerandos = '<details class="card bio-fold nom-sec">' +
    '<summary><span class="nom-sec-num">·</span><span class="bio-fold-title"><strong>Considerandos</strong><small>Antecedentes y motivación de la norma</small></span><span class="chev" aria-hidden="true">' + ICON.chev + '</span></summary>' +
    '<div class="bio-fold-body"><div class="nom-fulltext-body">' + NOM_NORMA.considerandos.map((p) => '<p>' + esc(p) + '</p>').join('') + '</div></div>' +
  '</details>';
  const prefacio = (NOM_NORMA.prefacio && NOM_NORMA.prefacio.length) ? '<details class="card bio-fold nom-sec">' +
    '<summary><span class="nom-sec-num">·</span><span class="bio-fold-title"><strong>Prefacio</strong><small>Instituciones y personas participantes</small></span><span class="chev" aria-hidden="true">' + ICON.chev + '</span></summary>' +
    '<div class="bio-fold-body"><div class="nom-fulltext-body">' + NOM_NORMA.prefacio.map((p) => '<p>' + esc(p) + '</p>').join('') + '</div></div>' +
  '</details>': '';
  return nomHeroHTML() +
    '<div class="nom-section-title">En 30 segundos</div>' +
    '<div class="card nom-30s"><p>' + esc(R.queEs) + '</p><p>' + esc(R.paraQue) + '</p><div class="nom-keys">' + keys + '</div></div>' +
    '<div class="nom-section-title">Las 4 categorías de riesgo</div>' + cats +
    '<div class="nom-section-title">¿Cómo se integra la Lista?</div><div class="card">' + como + '</div>' +
    '<div class="nom-section-title">¿Cómo se evalúa el riesgo?</div>' + mer +
    '<div class="nom-section-title">Cambios clave de la edición 2026</div>' + cambios +
    '<div class="nom-section-title">En campo y en trámites</div>' + campo +
    '<div class="nom-section-title">Texto completo de la norma</div>' + secs + biblio + considerandos + prefacio +
    '<div class="card nom-aviso"><strong>Fuente y aviso.</strong> ' + esc(R.aviso) + ' Texto base: ' + esc(NOM_NORMA.meta.fuente) + ' · firma ' + esc(NOM_NORMA.meta.firma) + '.</div>';
}

/* ---------------- NOM · vista Especies ---------------- */
function nomSearchScore(r, q) {
  const name = normKey(r.nombreComun || '');
  const sci = normKey(r.cientifico);
  if (name === q) return 0;
  if (name.startsWith(q)) return 1;
  if (name.includes(q)) return 2;
  if (sci.startsWith(q)) return 3;
  if (sci.includes(q)) return 4;
  return 5;
}
function nomSortSearch(list, q) {
  if (!q) return list;
  return list.slice().sort((a, b) =>
    (nomSearchScore(a, q) - nomSearchScore(b, q)) ||
    ((b.endemica ? 1 : 0) - (a.endemica ? 1 : 0)) ||
    String(a.nombreComun || a.cientifico).localeCompare(String(b.nombreComun || b.cientifico), 'es')
  );
}
function nomFiltered() {
  const q = normKey(ui.nomQuery || '');
  const out = NOM_ESPECIES.filter((r) => {
    if (ui.nomGrupo && r.grupo !== ui.nomGrupo) return false;
    if (ui.nomCat && r.categoria !== ui.nomCat) return false;
    if (ui.nomZona && !(r.estados && r.estados[ui.nomZona])) return false;
    if (ui.nomEndemic && !r.endemica) return false;
    if (!q) return true;
    return nomBlob(r).includes(q);
  });
  return nomSortSearch(out, q);
}
function nomCardHTML(r, opts) {
  opts = opts || {};
  const pilot = NOM_PILOT.filter((c) => r.estados && r.estados[c]);
  const nStates = r.estados ? Object.keys(r.estados).length : 0;
  const name = r.nombreComun || r.cientifico;
  const sci = r.nombreComun ? r.cientifico : '';
  const zoneHTML = r.catInfra ? '' : (pilot.length
    ? pilot.map((c) => '<span class="nom-zchip pilot">' + esc(NOM_PILOT_NAME[c]) + '</span>').join('')
    : (nStates ? '<span class="nom-zchip">' + nStates + ' estado' + (nStates === 1 ? '' : 's') + ' con registros</span>' : ''));
  const countHTML = (!r.catInfra && opts.zoneCount && r.estados && r.estados[opts.zoneCount])
    ? '<span class="nom-zcount">' + fmt(r.estados[opts.zoneCount]) + ' reg. en ' + esc(NOM_PILOT_NAME[opts.zoneCount] || opts.zoneCount) + '</span>'
    : '';
  return '<button type="button" class="nom-card" data-action="nom-ficha" data-id="' + esc(r.id) + '">' +
    '<span class="nom-cat-badge nom-cat-' + r.categoria + '">' + r.categoria + '</span>' +
    '<span class="nom-card-main">' +
      '<span class="nom-card-name">' + esc(name) + '</span>' +
      (sci ? '<span class="nom-card-sci">' + esc(sci) + '</span>' : '') +
      '<span class="nom-card-meta">' + esc(r.grupoLabel) + (r.subgrupo ? ' · ' + esc(r.subgrupo) : '') + ' · ' + esc(r.familia) + (r.endemica ? ' · <em>Endémica</em>' : '') + '</span>' +
      ((zoneHTML || countHTML) ? '<span class="nom-card-zones">' + zoneHTML + countHTML + '</span>' : '') +
    '</span>' +
    '<span class="nom-card-chev" aria-hidden="true">' + ICON.chev + '</span>' +
  '</button>';
}
function nomListHTML() {
  if (ui.nomLimit == null) ui.nomLimit = 30;
  const all = nomFiltered();
  if (!all.length) {
    return '<div class="empty">' +
      '<div class="empty-ico">' + ICON.search + '</div>' +
      '<h3>Sin especies con esos filtros</h3>' +
      '<p>Prueba con otro nombre común o científico, o quita algún filtro.</p>' +
      '<button type="button" class="btn" data-action="nom-clear">Limpiar filtros</button>' +
    '</div>';
  }
  const shown = all.slice(0, ui.nomLimit);
  return '<div class="nom-list">' + shown.map((r) => nomCardHTML(r)).join('') + '</div>' +
    (all.length > shown.length ? '<button type="button" class="btn block nom-more" data-action="nom-more">Mostrar más (' + (all.length - shown.length) + ' restantes)</button>' : '') +
    '<p class="nom-foot">Registros por entidad: GBIF (consulta de apoyo, puede estar incompleta). Verifica la categoría en el DOF y consulta la ficha de cada especie.</p>';
}
function updateNomList() {
  const all = nomFiltered();
  const box = $('#nom-list');
  if (box) box.innerHTML = nomListHTML();
  const cnt = $('#nom-count');
  if (cnt) cnt.textContent = 'Mostrando ' + fmt(Math.min(all.length, ui.nomLimit || 30)) + ' de ' + fmt(all.length) + ' taxa';
  const clr = $('#nom-clear');
  if (clr) clr.style.display = (ui.nomQuery || ui.nomGrupo || ui.nomCat || ui.nomZona || ui.nomEndemic) ? '' : 'none';
}
function nomEspeciesHTML() {
  const hasFilter = !!(ui.nomQuery || ui.nomGrupo || ui.nomCat || ui.nomZona || ui.nomEndemic);
  const chipG = '<button type="button" class="chip' + (!ui.nomGrupo ? ' on' : '') + '" data-action="nom-grupo" data-grupo="">Todos <b>' + fmt(NOM_META.total) + '</b></button>' +
    NOM_GRUPO_LIST.map((g) =>
      '<button type="button" class="chip' + (ui.nomGrupo === g.id ? ' on' : '') + '" data-action="nom-grupo" data-grupo="' + g.id + '">' + esc(g.label) + ' <b>' + fmt(NOM_META.grupos[g.id].total) + '</b></button>'
    ).join('');
  const chipC = '<button type="button" class="chip' + (!ui.nomCat ? ' on' : '') + '" data-action="nom-cat" data-cat="">Todas</button>' +
    NOM_CAT_IDS.map((c) =>
      '<button type="button" class="chip nom-chip-cat nom-cat-' + c + (ui.nomCat === c ? ' on' : '') + '" data-action="nom-cat" data-cat="' + c + '">' + c + ' <b>' + fmt(NOM_META.categorias[c]) + '</b></button>'
    ).join('');
  const chipZ = '<button type="button" class="chip' + (!ui.nomZona ? ' on' : '') + '" data-action="nom-zona" data-zona="">Todo México</button>' +
    NOM_PILOT.map((c) =>
      '<button type="button" class="chip' + (ui.nomZona === c ? ' on' : '') + '" data-action="nom-zona" data-zona="' + c + '">' + esc(NOM_PILOT_NAME[c]) + ' <b>' + fmt(NOM_META.zonas[c] || 0) + '</b></button>'
    ).join('') +
    '<button type="button" class="chip' + (ui.nomEndemic ? ' on' : '') + '" data-action="nom-endemic">Solo endémicas <b>' + fmt(NOM_META.endemicas) + '</b></button>';
  const all = nomFiltered();
  return '' +
    '<div class="section-head bio-list-head"><h2>Lista de Especies en Riesgo</h2><span class="hint">NOM-059-SEMARNAT-2026</span></div>' +
    '<div class="bio-tools nom-search-row">' +
      '<input id="nom-search" type="search" placeholder="Buscar nombre común o científico…" value="' + esc(ui.nomQuery || '') + '" aria-label="Buscar especies en la NOM 2026" autocomplete="off">' +
      '<button type="button" class="btn small" id="nom-clear" data-action="nom-clear" style="' + (hasFilter ? '' : 'display:none') + '">Limpiar</button>' +
    '</div>' +
    '<div class="nom-frow"><span class="nom-flabel">Grupo</span><div class="chips nom-chips">' + chipG + '</div></div>' +
    '<div class="nom-frow"><span class="nom-flabel">Categoría</span><div class="chips nom-chips">' + chipC + '</div></div>' +
    '<div class="nom-frow"><span class="nom-flabel">Zona</span><div class="chips nom-chips">' + chipZ + '</div></div>' +
    '<div class="section-head bio-list-head nom-list-head"><h2 id="nom-count">Mostrando ' + fmt(Math.min(all.length, ui.nomLimit || 30)) + ' de ' + fmt(all.length) + ' taxa</h2><span class="hint">' + fmt(NOM_META.total) + ' en total</span></div>' +
    '<div id="nom-list">' + nomListHTML() + '</div>' +
    '<div class="card nom-help-cta"><p><b>¿Sabes dónde estás?</b> En <b>Zonas</b> cruzas la Lista 2026 (nivel especie) con los registros por entidad de Chihuahua, Durango y Sinaloa y ves las fichas regionales de la Sierra Madre Occidental.</p><button type="button" class="btn small" data-action="nom-view" data-view="zonas">' + ICON.target + ' Ir a Zonas</button></div>';
}

/* ---------------- NOM · ficha de especie ---------------- */
function nomFichaZonasHTML(r) {
  const entries = Object.entries(r.estados || {}).map(([c, n]) => ({ c: c, n: n, pilot: NOM_PILOT.includes(c) }))
    .sort((a, b) => (Number(b.pilot) - Number(a.pilot)) || (b.n - a.n));
  if (!entries.length) {
    return '<p class="bio-ficha-p">Sin registros públicos de GBIF para este taxón en México. Puede deberse a falta de datos o a que el nombre científico no coincidió; consulta SNIB-Enciclovida y la bibliografía de la norma.</p>';
  }
  const pilot = entries.filter((e) => e.pilot);
  const top = entries.slice(0, 12);
  const rest = entries.slice(12);
  const chip = (e) => '<span class="nom-state-chip' + (e.pilot ? ' pilot' : '') + '">' + esc(nomEstadoName(e.c)) + ' <b>' + fmt(e.n) + '</b></span>';
  const total = entries.reduce((a, e) => a + e.n, 0);
  return '<div class="nom-states">' + top.map(chip).join('') + '</div>' +
    (rest.length ? '<details class="nom-more-states"><summary>Ver los ' + entries.length + ' estados con registros</summary><div class="nom-states">' + rest.map(chip).join('') + '</div></details>' : '') +
    '<p class="micro-help" style="text-align:left;margin:6px 0 0">' +
      (pilot.length ? '<b>Coincide con la región de la app:</b> ' + esc(pilot.map((e) => NOM_PILOT_NAME[e.c]).join(', ')) + '. ' : '') +
      'Registros públicos de GBIF en México (' + fmt(total) + '). Son un apoyo de consulta, no un mapa oficial de distribución potencial.' +
    '</p>' +
    (r.catInfra ? '<p class="micro-help" style="text-align:left;margin:4px 0 0"><b>Nota:</b> para subespecies o poblaciones, los registros de GBIF corresponden al nombre base de la especie y pueden no reflejar su distribución particular.</p>' : '');
}
function nomFichaRefsHTML(r) {
  const refs = nomRefsFor(r);
  if (!refs.length) return '';
  const item = (b) => '<li><span class="nom-ref-n">' + esc(b.n) + '</span><span>' + esc(b.texto) + '</span></li>';
  const primary = refs.slice(0, 5);
  return '<div class="form-sub">Referencias de la NOM</div>' +
    '<ul class="nom-refs">' + primary.map(item).join('') + '</ul>' +
    (refs.length > 5 ? '<details class="nom-more-refs"><summary>Ver las ' + refs.length + ' referencias relacionadas</summary><ul class="nom-refs">' + refs.slice(5).map(item).join('') + '</ul></details>' : '') +
    '<p class="micro-help" style="text-align:left;margin:4px 0 0">Apartado 9 de la NOM y referencias de la ficha regional; se incluyen las que mencionan el género o el epíteto de la especie.</p>';
}
function nomFichaRegionalHTML(r, f) {
  const amb = (f.zonas.ambientes || []).map((k) => (BIO_AMBIENTES[k] || {}).label || k).join(' · ');
  return '<div class="nom-regional">' +
    '<div class="nom-regional-head"><span class="nom-regional-kicker">Ficha regional ampliada</span><h3>' + esc(f.alias || r.nombreComun || r.cientifico) + '</h3></div>' +
    '<p class="bio-ficha-p">' + esc(f.resumen) + '</p>' +
    '<div class="form-sub">Rasgos para identificarla</div>' +
    '<ul class="bio-ficha-list">' + (f.rasgos || []).map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul>' +
    '<div class="form-sub">Hábitat y ambiente</div>' +
    '<p class="bio-ficha-p">' + esc(f.habitat) + '</p>' +
    '<div class="nom-facts">' +
      '<div class="nom-fact"><span>Piso altitudinal</span><strong>' + esc((f.zonas && f.zonas.piso) || '—') + '</strong></div>' +
      '<div class="nom-fact"><span>Ambientes</span><strong>' + esc(amb || '—') + '</strong></div>' +
    '</div>' +
    ((f.estados && f.estados.length) ? '<p class="nom-region-line"><b>Posible coincidencia regional:</b> ' + esc(f.estados.map((c) => NOM_PILOT_NAME[c] || c).join(' · ')) + ' <span class="nom-soft-note">(ficha regional y registros públicos)</span></p>' : '') +
    ((f.zonas && f.zonas.regiones && f.zonas.regiones.length) ? '<p class="nom-region-line"><b>Regiones y ANP de referencia:</b> ' + esc(f.zonas.regiones.join(' · ')) + '</p>' : '') +
    '<div class="form-sub">Situación y categoría</div>' +
    '<ul class="bio-ficha-list">' + (f.situacion || []).map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul>' +
    '<div class="form-sub">Qué hacer en campo</div>' +
    '<ul class="bio-ficha-list">' + (f.campo || []).map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul>' +
  '</div>';
}
function nomFichaHTML(r) {
  const f = NOM_FICHAS[r.id];
  const cat = nomCatNombre(r.categoria);
  const guide = nomGuiaForNom(r);
  const iucn = r.iucn && NOM_IUCN_LABEL[r.iucn] ? NOM_IUCN_LABEL[r.iucn] : '';
  const canRegister = ['ave', 'mamifero', 'reptil'].includes(r.grupo);
  const tags = '<span class="tag muted">' + esc(r.grupoLabel) + (r.subgrupo ? ' · ' + esc(r.subgrupo) : '') + '</span>' +
    '<span class="tag ' + nomCatClass(r.categoria) + '">NOM-2026: ' + r.categoria + '</span>' +
    (r.endemica ? '<span class="tag ok">Endémica de México</span>' : '') +
    (iucn ? '<span class="tag muted">UICN: ' + esc(iucn) + '</span>' : '');
  const kv = [
    ['Nombre común', r.nombresComunes || '—'],
    ['Nombre científico', r.cientifico],
    ['Autoridad', r.autor || '—'],
    ['Familia', r.familia],
    ['Género', r.genero],
    ['Especie', r.especie + (r.catInfra ? ' ' + r.catInfra + ' ' + (r.infra || '') : '')],
    ['Grupo', r.grupoLabel + (r.subgrupo ? ' · ' + r.subgrupo : '')],
    ['Categoría', cat + ' (' + r.categoria + ')'],
    ['Endemismo', r.endemica ? 'Endémica de México' : 'No endémica (nativa de México)']
  ];
  let html = sheetHead(f ? (f.alias || nomCap(r.nombreComun) || r.cientifico) : (nomCap(r.nombreComun) || r.cientifico), r.cientifico + ' · ' + r.grupoLabel + (r.subgrupo ? ' · ' + r.subgrupo : ''));
  html += '<div class="nom-ficha-banner nom-cat-' + r.categoria + '">' +
    '<span class="nom-cat-badge big">' + r.categoria + '</span>' +
    '<div><strong>' + esc(cat) + '</strong><span>NOM-059-SEMARNAT-2026 · Lista de Especies en Riesgo</span></div>' +
  '</div>';
  html += '<p class="nom-ficha-def">' + esc(nomCatDesc(r.categoria)) + '</p>';
  html += '<div class="bio-ficha-tags nom-ficha-tags">' + tags + '</div>';
  if (r.notaPoblacion) html += '<div class="nom-pop-note"><b>Aplica a:</b> ' + esc(r.notaPoblacion) + '</div>';
  if (f) html += nomFichaRegionalHTML(r, f);
  html += '<div class="form-sub">Ficha técnica</div><dl class="nom-kv">' + kv.map((p) => '<dt>' + esc(p[0]) + '</dt><dd>' + esc(p[1]) + '</dd>').join('') + '</dl>';
  if (r.sinonimia) html += '<details class="nom-fold"><summary>Sinónimos</summary><p class="bio-ficha-p">' + esc(r.sinonimia) + '</p></details>';
  html += '<div class="form-sub">Zonas con registros en México</div>' + nomFichaZonasHTML(r);
  html += nomFichaRefsHTML(r);
  html += '<p class="bio-ficha-nota">Ficha informativa de apoyo elaborada a partir de la NOM-059-SEMARNAT-2026 y su bibliografía. Los registros por entidad provienen de GBIF (pueden estar incompletos). No sustituye el DOF, dictámenes ni verificaciones oficiales.</p>';
  let actions = '';
  if (canRegister) actions += '<button type="button" class="btn primary" data-action="nom-registrar" data-id="' + esc(r.id) + '">' + ICON.paw + ' Registrar avistamiento</button>';
  actions += '<div class="nom-act-row">' +
    '<button type="button" class="btn" data-action="close-sheet">Cerrar</button>' +
    (guide ? '<button type="button" class="btn" data-action="bio-ficha" data-id="' + esc(guide.id) + '">' + ICON.book + ' Ficha de campo</button>' : '') +
  '</div>';
  html += '<div class="nom-sheet-actions">' + actions + '</div>';
  return html;
}
function openNomFicha(id) {
  const r = nomById(id);
  if (!r) { toast('Ficha NOM no encontrada'); return; }
  openSheet(nomFichaHTML(r));
}

/* ---------------- NOM · vista Zonas (match territorial) ---------------- */
function nomZoneFiltered() {
  const estado = ui.nomZonaEstado || 'CHIH';
  const q = normKey(ui.nomZonaQuery || '');
  const out = NOM_ESPECIES.filter((r) => {
    if (r.catInfra) return false;
    if (!(r.estados && r.estados[estado])) return false;
    if (ui.nomZonaCat && r.categoria !== ui.nomZonaCat) return false;
    if (!q) return true;
    return nomBlob(r).includes(q);
  });
  return nomSortSearch(out, q);
}
function nomZoneListHTML() {
  if (ui.nomZonaLimit == null) ui.nomZonaLimit = 30;
  const estado = ui.nomZonaEstado || 'CHIH';
  const all = nomZoneFiltered();
  if (!all.length) {
    return '<div class="empty"><div class="empty-ico">' + ICON.target + '</div><h3>Sin especies con esos filtros</h3><p>Prueba con otra categoría o limpia la búsqueda.</p>' +
      '<button type="button" class="btn" data-action="nom-zona-clear">Limpiar</button></div>';
  }
  const shown = all.slice(0, ui.nomZonaLimit);
  return '<div class="nom-list">' + shown.map((r) => nomCardHTML(r, { zoneCount: estado })).join('') + '</div>' +
    (all.length > shown.length ? '<button type="button" class="btn block nom-more" data-action="nom-zona-more">Mostrar más (' + (all.length - shown.length) + ' restantes)</button>' : '') +
    '<p class="nom-foot">Especies (sin subespecies ni variedades) con registros públicos de GBIF en ' + esc(NOM_PILOT_NAME[estado] || estado) + '. No es un mapa oficial de distribución potencial; confirma con SNIB-Enciclovida, CONABIO y CONANP.</p>';
}
function updateNomZoneList() {
  const box = $('#nom-zone-list');
  if (box) box.innerHTML = nomZoneListHTML();
  const cnt = $('#nom-zone-count');
  if (cnt) cnt.textContent = 'Mostrando ' + fmt(Math.min(nomZoneFiltered().length, ui.nomZonaLimit || 30)) + ' de ' + fmt(nomZoneFiltered().length) + ' especies';
  const clr = $('#nom-zone-clear');
  if (clr) clr.style.display = (ui.nomZonaQuery || ui.nomZonaCat) ? '' : 'none';
}
function nomGuiaResumenHTML() {
  const esp = [], infra = [], no = [];
  for (const sp of BIO_ESPECIES) {
    const ni = nomGuiaInfo(sp);
    if (ni.scope === 'especie') esp.push({ sp, ni });
    else if (ni.scope === 'infra') infra.push({ sp, ni });
    else no.push({ sp, ni });
  }
  const chip = (x) => '<button type="button" class="nom-guia-chip ' + (x.ni.scope === 'especie' ? 'nom-cat-' + x.ni.cat : (x.ni.scope === 'infra' ? 'nom-cat-' + x.ni.cat : '')) + '" data-action="nom-guia-open" data-id="' + esc(x.sp.id) + '">' + esc(x.sp.nombre) + (x.ni.listed ? ' <b>' + x.ni.cat + '</b>' : '') + '</button>';
  return '<details class="card bio-fold nom-guia-res">' +
    '<summary><span class="bio-fold-title"><strong>Guía de campo (26 especies) frente a la NOM 2026</strong><small>' + esp.length + ' a nivel de especie · ' + infra.length + ' solo subespecie · ' + no.length + ' no listadas</small></span><span class="chev" aria-hidden="true">' + ICON.chev + '</span></summary>' +
    '<div class="bio-fold-body">' +
      '<div class="form-sub">Listadas a nivel de especie</div><div class="nom-guia-chips">' + esp.map(chip).join('') + '</div>' +
      '<div class="form-sub">Solo alguna subespecie o población</div><div class="nom-guia-chips">' + infra.map(chip).join('') + '</div>' +
      '<div class="form-sub">No listadas en la NOM 2026</div><div class="nom-guia-chips">' + no.map(chip).join('') + '</div>' +
      '<p class="micro-help" style="text-align:left">Toca un nombre para ver la ficha NOM 2026. La guía de campo conserva sus 26 fichas; la categoría que muestra ahora proviene de la Lista 2026.</p>' +
    '</div>' +
  '</details>';
}
function nomZonasHTML() {
  const sel = NOM_PILOT.includes(ui.nomZonaEstado) ? ui.nomZonaEstado : 'CHIH';
  ui.nomZonaEstado = sel;
  const stateName = NOM_PILOT_NAME[sel];
  const inState = NOM_ESPECIES.filter((r) => !r.catInfra && r.estados && r.estados[sel]);
  const cats = { E: 0, P: 0, A: 0, Pr: 0 };
  let totalReg = 0, endem = 0;
  for (const r of inState) { cats[r.categoria] = (cats[r.categoria] || 0) + 1; totalReg += r.estados[sel]; if (r.endemica) endem++; }
  const stateChips = NOM_PILOT.map((c) =>
    '<button type="button" class="chip' + (sel === c ? ' on' : '') + '" data-action="nom-zona-estado" data-estado="' + c + '">' + esc(NOM_PILOT_NAME[c]) + ' <b>' + fmt((NOM_META.zonas || {})[c] || 0) + '</b></button>'
  ).join('');
  const catChips = '<button type="button" class="chip' + (!ui.nomZonaCat ? ' on' : '') + '" data-action="nom-zona-cat" data-cat="">Todas</button>' +
    NOM_CAT_IDS.map((c) =>
      '<button type="button" class="chip nom-chip-cat nom-cat-' + c + (ui.nomZonaCat === c ? ' on' : '') + '" data-action="nom-zona-cat" data-cat="' + c + '">' + c + ' <b>' + fmt(cats[c] || 0) + '</b></button>'
    ).join('');
  const regions = (BIO_REGIONES || []).filter((rg) => rg.estado === stateName);
  const regionHTML = regions.map((rg, i) => {
    const guide = (rg.especies || []).map((id) => bioEspecieById(id)).filter(Boolean);
    const guideChips = guide.map((sp) => {
      const ni = nomGuiaInfo(sp);
      return '<button type="button" class="nom-region-chip' + (ni.listed ? ' nom-cat-' + ni.cat : '') + '" data-action="bio-ficha" data-id="' + esc(sp.id) + '">' + esc(sp.nombre) + '</button>';
    }).join('');
    const curated = Object.entries(NOM_FICHAS).filter(([id, f]) => {
      if (!f.zonas || !(f.zonas.regiones || []).includes(rg.nombre)) return false;
      const rec = nomById(id);
      return rec && (!f.estados || f.estados.includes(sel));
    }).map(([id]) => {
      const rec = nomById(id);
      return '<button type="button" class="nom-region-chip nom-region-cur" data-action="nom-ficha" data-id="' + esc(id) + '">' + esc((NOM_FICHAS[id].alias || rec.nombreComun || rec.cientifico)) + ' <b>' + rec.categoria + '</b></button>';
    }).join('');
    return '<details class="card bio-fold nom-region"' + (i === 0 ? ' open' : '') + '>' +
      '<summary><span class="bio-fold-title"><strong>' + esc(rg.nombre) + '</strong><small>' + esc(rg.tipo) + ' · ' + esc(rg.altitud) + '</small></span><span class="chev" aria-hidden="true">' + ICON.chev + '</span></summary>' +
      '<div class="bio-fold-body">' +
        '<p>' + esc(rg.desc || '') + '</p>' +
        '<p class="micro-help" style="text-align:left;margin:0 0 8px"><b>Municipios:</b> ' + esc(rg.municipios || '—') + ' · <b>Ambientes:</b> ' + esc((rg.ambientes || []).map((k) => (BIO_AMBIENTES[k] || {}).label || k).join(', ')) + '</p>' +
        (curated ? '<div class="form-sub">Fichas regionales NOM en esta región</div><div class="nom-region-chips">' + curated + '</div>' : '') +
        '<div class="form-sub">Especies de la guía de campo en esta región</div><div class="nom-region-chips">' + guideChips + '</div>' +
        (rg.nota ? '<p class="micro-help" style="text-align:left;margin-top:8px">' + esc(rg.nota) + '</p>' : '') +
      '</div>' +
    '</details>';
  }).join('');
  const featured = Object.entries(NOM_FICHAS).filter(([id, f]) => {
    const rec = nomById(id);
    if (!rec) return false;
    if (f.estados && f.estados.length) return f.estados.includes(sel);
    return !!(rec.estados && rec.estados[sel]);
  });
  const featHTML = featured.length ? '<div class="nom-section-title">Fichas regionales destacadas · ' + esc(stateName) + '</div><div class="nom-featured">' +
    featured.map(([id, f]) => {
      const rec = nomById(id);
      return '<button type="button" class="nom-feat nom-cat-' + rec.categoria + '" data-action="nom-ficha" data-id="' + esc(id) + '">' +
        '<span class="nom-cat-badge">' + rec.categoria + '</span>' +
        '<span class="nom-feat-body"><strong>' + esc(f.alias || rec.nombreComun) + '</strong><em>' + esc(rec.cientifico) + '</em><small>' + esc((f.zonas && f.zonas.piso) || rec.grupoLabel) + '</small></span>' +
      '</button>';
    }).join('') + '</div>' : '';
  const hasFilter = !!(ui.nomZonaQuery || ui.nomZonaCat);
  return '' +
    '<div class="card nom-zone-intro">' +
      '<span class="bio-id-kicker">Match territorial</span>' +
      '<h3>¿Qué especies listadas coinciden con tu zona?</h3>' +
      '<p>Cruce de la Lista NOM 2026 con <b>registros públicos de México (GBIF)</b> a nivel de especie por entidad y con las fichas regionales de la Sierra Madre Occidental. Elige una entidad para ver especies, regiones y ANP de referencia.</p>' +
      '<p class="micro-help" style="text-align:left;margin:6px 0 0">Orientativo: no es distribución potencial oficial. Verifica con SNIB-Enciclovida, CONABIO y CONANP.</p>' +
    '</div>' +
    '<div class="nom-frow"><span class="nom-flabel">Entidad</span><div class="chips nom-chips">' + stateChips + '</div></div>' +
    '<div class="nom-zone-stats">' +
      '<div class="nom-stat"><strong>' + fmt(inState.length) + '</strong><span>especies listadas con registros en ' + esc(stateName) + '</span></div>' +
      '<div class="nom-stat"><strong>' + fmt(endem) + '</strong><span>endémicas de México</span></div>' +
      '<div class="nom-stat"><strong>' + fmt(totalReg) + '</strong><span>registros públicos (GBIF)</span></div>' +
    '</div>' +
    '<div class="nom-frow"><span class="nom-flabel">Categoría</span><div class="chips nom-chips">' + catChips + '</div></div>' +
    featHTML +
    (regionHTML ? '<div class="nom-section-title">Regiones y ANP de referencia · ' + esc(stateName) + '</div><div class="bio-folds">' + regionHTML + '</div>' : '') +
    '<div class="section-head bio-list-head nom-list-head"><h2 id="nom-zone-count">Mostrando ' + fmt(Math.min(nomZoneFiltered().length, ui.nomZonaLimit || 30)) + ' de ' + fmt(nomZoneFiltered().length) + ' especies</h2><span class="hint">con registros en ' + esc(stateName) + '</span></div>' +
    '<div class="bio-tools nom-search-row">' +
      '<input id="nom-zone-search" type="search" placeholder="Buscar en las especies de ' + esc(stateName) + '…" value="' + esc(ui.nomZonaQuery || '') + '" aria-label="Buscar especies listadas con registros en la entidad" autocomplete="off">' +
      '<button type="button" class="btn small" id="nom-zone-clear" data-action="nom-zona-clear" style="' + (hasFilter ? '' : 'display:none') + '">Limpiar</button>' +
    '</div>' +
    '<div id="nom-zone-list">' + nomZoneListHTML() + '</div>' +
    nomGuiaResumenHTML() +
    '<div class="card nom-help-cta"><p><b>¿Necesitas coordenadas o pisos altitudinales?</b> La sub-pestaña <b>Territorio</b> convierte DMS/UTM y consulta especies probables por ambiente y altitud.</p><button type="button" class="btn small" data-action="bio-tab" data-tab="territorio">' + ICON.compass + ' Abrir Territorio</button></div>';
}

/* ---------------- NOM · contenedor de la sub-pestaña ---------------- */
function bioNomHTML() {
  const view = ['norma', 'especies', 'zonas'].includes(ui.nomView) ? ui.nomView : 'norma';
  const body = view === 'especies' ? nomEspeciesHTML() : view === 'zonas' ? nomZonasHTML() : nomNormaHTML();
  return nomSegHTML() + '<div id="nom-view-panel" role="tabpanel">' + body + '</div>';
}


/* ---------------- hojas (sheets) ---------------- */
let sheetOpen = false;

function openSheet(html) {
  stopQrCamera();
  const sheet = $('#sheet');
  const back = $('#backdrop');
  sheet.innerHTML = '<div class="grabber"></div>' + html;
  sheet.hidden = false;
  back.hidden = false;
  sheet.scrollTop = 0;
  requestAnimationFrame(() => {
    sheet.classList.add('open');
    back.classList.add('open');
  });
  sheetOpen = true;
  const first = sheet.querySelector('form input:not([type=hidden]):not([type=file]), form select, form textarea, .sheet > input:not([type=hidden]):not([type=file]), .sheet > select, .sheet > textarea');
  if (first) setTimeout(() => {
    if (!sheetOpen || !sheet.contains(first)) return;
    /* No robar el foco si el usuario (o una prueba) ya está capturando en el formulario. */
    const active = document.activeElement;
    if (active && active !== document.body && sheet.contains(active)) return;
    try { first.focus({ preventScroll: true }); } catch (e) {}
  }, 120);
}

function closeSheet() {
  stopQrCamera();
  const sheet = $('#sheet');
  const back = $('#backdrop');
  sheet.classList.remove('open');
  back.classList.remove('open');
  sheetOpen = false;
  setTimeout(() => {
    if (!sheetOpen) { sheet.hidden = true; back.hidden = true; sheet.innerHTML = ''; }
  }, 260);
}

function sheetHead(title, sub) {
  return '<h2 id="sheet-title">' + esc(title) + '</h2>' + (sub ? '<p class="sheet-sub">' + esc(sub) + '</p>' : '');
}

function confirmSheet({ title, body, label, action, id, danger = true, extra = {} }) {
  const attrs = Object.keys(extra).map((k) => ' data-' + k + '="' + esc(extra[k]) + '"').join('');
  openSheet(
    sheetHead(title, '') +
    '<p class="sheet-sub">' + body + '</p>' +
    '<div class="sheet-actions">' +
      '<button class="btn" data-action="close-sheet">Cancelar</button>' +
      '<button class="btn ' + (danger ? 'danger' : 'primary') + '" data-action="' + action + '" data-id="' + (id || '') + '"' + attrs + '>' + esc(label) + '</button>' +
    '</div>'
  );
}

function newPredioSheet() {
  openSheet(
    sheetHead('Nuevo predio', 'Elige cómo quieres agregar el predio.') +
    '<div class="source-choices">' +
      '<button type="button" class="source-choice" data-action="new-predio-oficio">' +
        '<span class="source-ico qr">' + ICON.qr + '</span>' +
        '<span class="source-body"><strong>Desde oficio SEMARNAT</strong><small>Escanea el QR, carga el PDF o pega el texto del oficio y llena los datos automáticamente.</small></span>' +
        '<span class="chev">' + ICON.chev + '</span>' +
      '</button>' +
      '<button type="button" class="source-choice" data-action="new-predio-manual">' +
        '<span class="source-ico manual">' + ICON.edit + '</span>' +
        '<span class="source-body"><strong>Captura manual</strong><small>Escribe nombre, municipio, estado, anualidad y superficie del predio.</small></span>' +
        '<span class="chev">' + ICON.chev + '</span>' +
      '</button>' +
    '</div>' +
    '<div class="sheet-actions">' +
      '<button type="button" class="btn" data-action="close-sheet">Cancelar</button>' +
    '</div>'
  );
}

function limiteFuenteLabel(src) {
  const s = String(src || '');
  if (s === 'oficio') return 'Polígono del oficio SEMARNAT';
  if (s === 'archivo') return 'Archivo KML/SHP/GeoJSON importado';
  if (s === 'manual') return 'Vértices capturados';
  if (s === 'demo') return 'Límite de ejemplo';
  return s || 'Geometría del predio';
}
function limiteFuenteShort(src) {
  const s = String(src || '');
  if (s === 'oficio') return 'Polígono del oficio';
  if (s === 'archivo') return 'Archivo importado';
  if (s === 'manual') return 'Vértices capturados';
  if (s === 'demo') return 'Ejemplo';
  return s || 'Geometría';
}

/* Une los polígonos de un KML/SHP/GeoJSON en una sola geometría del predio. */
function combineGeometries(geoms) {
  const polys = [];
  for (const g0 of geoms || []) {
    const g = validGeometry(g0);
    if (!g) continue;
    if (g.type === 'Polygon') polys.push(g.coordinates);
    else polys.push(...g.coordinates);
  }
  if (!polys.length) return null;
  return validGeometry(polys.length === 1 ? { type: 'Polygon', coordinates: polys[0] } : { type: 'MultiPolygon', coordinates: polys });
}

/* Vértices pegados: un renglón por vértice con “lat, lon”. */
function verticesTextToGeometry(text) {
  const pts = String(text || '').split(/\n+/).map((line) => line.trim()).filter(Boolean)
    .map((line) => line.split(/[,;\s]+/).map(num).filter((n) => Number.isFinite(n)))
    .filter((a) => a.length >= 2 && Math.abs(a[0]) <= 90 && Math.abs(a[1]) <= 180);
  if (pts.length < 3) return null;
  const ring = pts.map((a) => [a[1], a[0]]);
  ring.push([ring[0][0], ring[0][1]]);
  return validGeometry({ type: 'Polygon', coordinates: [ring] });
}

/* Superficie del límite del predio: si viene del polígono del oficio se
   muestra la calculada sobre los vértices UTM originales (igual que en la
   ficha de la autorización), para no confundir con la aproximación geodésica. */
function predioLimitAreaHa(p) {
  if (!p) return 0;
  if (p.limiteFuente === 'oficio') {
    const a = authForPredio(p);
    const ha = a ? authAreaHa(a) : 0;
    if (ha > 0) return ha;
  }
  return areaHa(p.geometria);
}

function predioLimitStatusHTML() {
  const ctx = predioFormCtx || {};
  const geom = ctx.quitarLimite ? null : validGeometry(ctx.geometria);
  if (!geom) {
    return '<div class="limit-status empty" id="predio-limit-status">' +
      '<b>Sin límite definido</b>' +
      '<span>Importa un KML, KMZ, SHP o GeoJSON del predio, o pega sus vértices.</span>' +
    '</div>';
  }
  let nVert = 0;
  let area = areaHa(geom);
  if (ctx.limiteFuente === 'oficio') {
    const polys = geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates;
    nVert = sum(polys, (poly) => Math.max(0, ((poly && poly[0]) || []).length - 1));
    const authHa = ctx.originalAuth ? authAreaHa(ctx.originalAuth) : 0;
    if (authHa > 0) area = authHa;
  }
  return '<div class="limit-status" id="predio-limit-status">' +
    '<b>Límite definido · ' + fmt(area, 2) + ' ha</b>' +
    '<span>' + esc(limiteFuenteLabel(ctx.limiteFuente)) + (nVert ? ' · ' + nVert + ' vértices' : '') + (ctx.limiteNombre ? ' · ' + esc(ctx.limiteNombre) : '') + '</span>' +
  '</div>';
}

function updateLimitStatusUI() {
  const box = $('#predio-limit-box');
  if (box) box.innerHTML = predioLimitStatusHTML();
  const btn = $('#predio-limit-clear');
  if (btn) btn.hidden = !(predioFormCtx && predioFormCtx.geometria && !predioFormCtx.quitarLimite);
}
function updatePredioFormUmaforUI(force) {
  const ctx = predioFormCtx;
  const box = document.getElementById('predio-umafor-box');
  if (!ctx || !box) return;
  const geom = ctx.quitarLimite ? null : validGeometry(ctx.geometria);
  const det = geom ? umaforDetectGeometry(geom) : null;
  const inp = document.getElementById('predio-umafor');
  const nom = document.getElementById('predio-umafor-nombre');
  if (inp && nom) {
    if (force) {
      if (det) { inp.value = det.c; nom.value = det.n; nom.dataset.auto = '1'; ctx.umaforTouched = false; }
      else if (!ctx.umaforTouched) { inp.value = ''; nom.value = ''; delete nom.dataset.auto; }
    } else if (!inp.value && det) { inp.value = det.c; nom.value = det.n; nom.dataset.auto = '1'; }
  }
  const c = String((inp && inp.value) || '').replace(/\D/g, '').slice(0, 4);
  const f = c.length === 4 ? umaforFeatureByClave(c) : null;
  if (f && nom && (!nom.value || nom.dataset.auto === '1')) { nom.value = f.n; nom.dataset.auto = '1'; }
  const models = c.length === 4 ? sibiforModelsForUMAFOR(c, false) : [];
  const spCount = new Set(models.map((m) => m.especie)).size;
  let status = '';
  if (det) status = '<b>UMAFOR detectada del límite: ' + esc(det.c + ' · ' + det.n + ' (' + det.e + ')') + '</b>';
  else if (c.length === 4 && f) status = '<b>UMAFOR capturada: ' + esc(f.c + ' · ' + f.n + ' (' + f.e + ')') + '</b>';
  else if (c.length === 4) status = '<b>UMAFOR ' + esc(c) + ' (no figura en la capa UMAFORES_2013; verifica la clave)</b>';
  else if (!geom) status = '<b>Sin límite geográfico todavía</b><span>Importa el límite del predio (KML/KMZ/SHP/GeoJSON) o pega vértices para detectar la UMAFOR; también puedes capturarla a mano.</span>';
  else status = '<b>Límite fuera de la capa UMAFORES_2013</b><span>Revisa el polígono o captura la clave UMAFOR manualmente.</span>';
  const modelTxt = c.length === 4
    ? (models.length
      ? models.length + ' modelos SiBiFor de volumen (' + spCount + ' especies) para UMAFOR ' + c
      : (c === '1005'
        ? 'Modelos de la UMAFOR 1005 no cargados; restaura la semilla o captúralos en Guía → SiBiFor'
        : 'Sin modelos SiBiFor de volumen; se usará fórmula + coeficiente o captúralos en Guía → SiBiFor'))
    : '';
  box.innerHTML = '<div class="umafor-status">' + status + (modelTxt ? '<em' + (models.length ? ' class="ok"' : '') + '>' + esc(modelTxt) + '</em>' : '') + '</div>';
  const sel = document.getElementById('predio-vol-modo');
  if (sel && force && !ctx.volModoTouched) sel.value = models.length ? 'sibifor' : 'formula';
}

async function importPredioLimitFiles(fileList) {
  const files = Array.from(fileList || []);
  if (!files.length) return;
  predioFormCtx = predioFormCtx || {};
  const box = $('#predio-limit-box');
  if (box) box.innerHTML = '<div class="limit-status loading" id="predio-limit-status"><b>Leyendo ' + esc(files.map((f) => f.name).join(', ')) + '…</b><span>KML · KMZ · SHP/ZIP · GeoJSON</span></div>';
  try {
    const features = await parseGeoFiles(files);
    const geom = combineGeometries(features.map((f) => f.geometria));
    if (!geom) throw new Error('No se encontraron polígonos válidos');
    predioFormCtx.geometria = geom;
    predioFormCtx.limiteFuente = 'archivo';
    predioFormCtx.limiteNombre = files.map((f) => f.name).join(', ');
    predioFormCtx.quitarLimite = false;
    updateLimitStatusUI();
    updatePredioFormUmaforUI(true);
    toast('Límite importado · ' + features.length + ' polígono' + (features.length === 1 ? '' : 's') + ' · ' + fmt(areaHa(geom), 2) + ' ha');
  } catch (err) {
    console.error(err);
    updateLimitStatusUI();
    toast('No se pudo leer el límite: ' + (err && err.message ? err.message : 'formato no compatible'));
  } finally {
    const input = $('#predio-limit-file');
    if (input) input.value = '';
  }
}

function predioForm(p, opts) {
  opts = opts || {};
  const edit = !!p;
  const importing = !!opts.auth;
  const auth = opts.auth || (p ? authForPredio(p) : null);
  const a = auth || normalizeAutorizacion({});
  const ownGeom = p ? validGeometry(p.geometria) : null;
  const authGeom = auth ? authGeometry(auth) : null;
  /* Al importar un oficio con vértices, su polígono tiene prioridad sobre un
     límite anterior tomado del propio oficio o vacío; un límite importado de
     archivo o capturado a mano se respeta. */
  const preferAuthGeom = !!(importing && authGeom && (!ownGeom || !p.limiteFuente || p.limiteFuente === 'oficio'));
  const geom = preferAuthGeom ? authGeom : (ownGeom || authGeom);
  const geomSource = preferAuthGeom ? 'oficio'
    : (ownGeom ? (p.limiteFuente || (auth ? 'oficio' : '')) : (authGeom ? 'oficio' : ''));
  const initialDet = geom ? umaforDetectGeometry(geom) : null;
  const umaforInit = edit ? String(p.umafor || '') : (initialDet ? initialDet.c : '');
  const umaforNomInit = edit
    ? String(p.umaforNombre || (initialDet && initialDet.c === p.umafor ? initialDet.n : ''))
    : (initialDet ? initialDet.n : '');
  const initialModels = umaforInit ? sibiforHasModelsForUMAFOR(umaforInit) : (initialDet ? sibiforHasModelsForUMAFOR(initialDet.c) : false);
  const volModoInit = edit && (p.volModo === 'sibifor' || p.volModo === 'formula') ? p.volModo : (initialModels ? 'sibifor' : 'formula');
  predioFormCtx = {
    predioId: edit ? p.id : '',
    authId: auth ? auth.id : '',
    originalAuth: auth || null,
    geometria: geom || null,
    limiteFuente: geom ? geomSource : '',
    quitarLimite: false,
    limiteNombre: '',
    umafor: umaforInit,
    umaforNombre: umaforNomInit,
    umaforTouched: false,
    volModoTouched: !!(edit && (p.volModo === 'sibifor' || p.volModo === 'formula')),
    texto: opts.texto || (auth && auth.texto) || '',
    url: opts.url || (auth && auth.url) || '',
    resolutivoId: opts.resolutivoId || (auth && auth.resolutivoId) || '',
    fechaCarga: opts.fechaCarga || (auth && auth.fechaCarga) || '',
    origen: opts.origen || (auth && auth.origen) || 'manual',
    sourceLabel: opts.sourceLabel || ''
  };
  const nombre = (importing && a.predio) ? a.predio : (edit ? (p.nombre || '') : (a.predio || ''));
  const municipio = (importing && a.municipio) ? a.municipio : (edit ? (p.municipio || '') : (a.municipio || ''));
  const estado = (importing && a.estado) ? a.estado : (edit ? (p.estado || '') : (a.estado || 'Chihuahua'));
  const anualidad = importing && auth ? authCurrentYear(a) : (edit ? p.anualidad : (auth ? authCurrentYear(a) : new Date().getFullYear()));
  const supAuth = a.superficieAprovecharHa || a.superficieTotalHa || '';
  const supGeo = geom ? round(areaHa(geom), 2) : '';
  const superficieHa = importing && supAuth ? supAuth : (edit ? (p.superficieHa || supAuth || supGeo) : (supAuth || supGeo));
  const field = (name, label, value, attrs) =>
    '<label class="field"><span>' + label + '</span><input name="' + name + '" value="' + esc(value == null ? '' : value) + '" ' + (attrs || '') + '></label>';
  const years = (a.anualidades && a.anualidades.length) ? a.anualidades : [{}];
  const yearRows = years.map(authYearRow).join('');
  const sourceNote = predioFormCtx.sourceLabel
    ? '<p class="hint-text" style="margin-top:-6px">Datos leídos de ' + esc(predioFormCtx.sourceLabel) + '. Revisa y corrige lo que haga falta antes de guardar.</p>'
    : '';
  const sub = edit
    ? 'Datos generales, límite del predio y (si existe) la autorización SEMARNAT vinculada.'
    : 'Datos generales y límite del predio. Si escaneaste o cargaste el oficio, sus campos vienen en esta misma ficha.';
  openSheet(
    sheetHead(edit ? 'Editar predio' : 'Nuevo predio', sub) +
    '<form data-form="predio" data-id="' + (edit ? p.id : '') + '">' +
      sourceNote +
      '<div class="form-sub">Datos generales</div>' +
      '<label class="field"><span>Nombre del predio</span><input name="nombre" value="' + esc(nombre) + '" required placeholder="Ej. El Cajón"></label>' +
      '<div class="field-row">' +
        '<label class="field"><span>Municipio</span><input name="municipio" value="' + esc(municipio) + '" placeholder="Madera"></label>' +
        '<label class="field"><span>Estado</span><input name="estado" value="' + esc(estado) + '"></label>' +
      '</div>' +
      '<div class="field-row">' +
        '<label class="field"><span>Anualidad</span><input name="anualidad" type="number" inputmode="numeric" value="' + anualidad + '"></label>' +
        '<label class="field"><span>Superficie (ha)</span><input name="superficieHa" type="number" step="0.01" inputmode="decimal" value="' + (superficieHa || '') + '" placeholder="' + (geom ? fmt(areaHa(geom), 2) : '') + '"></label>' +
      '</div>' +
      '<p class="hint-text">Si dejas la superficie vacía se calcula del límite del predio.</p>' +

      '<div class="form-sub">Límite del predio</div>' +
      '<div id="predio-limit-box">' + predioLimitStatusHTML() + '</div>' +
      '<label class="file-drop compact">' +
        '<input type="file" id="predio-limit-file" accept=".kml,.kmz,.zip,.geojson,.json,.shp,.shx,.dbf,.prj" multiple>' +
        '<span class="file-ico">' + ICON.upload + '</span>' +
        '<b>Importar límite (KML, KMZ, SHP o GeoJSON)</b>' +
        '<small>Para SHP elige .shp + .dbf + .prj o un .zip con el shapefile</small>' +
      '</label>' +
      '<div class="row-actions" style="margin-top:8px">' +
        '<button type="button" class="btn small" id="predio-limit-clear" data-action="predio-limit-clear"' + (geom ? '' : ' hidden') + '>' + ICON.trash + ' Quitar límite</button>' +
      '</div>' +
      '<label class="field" style="margin-top:10px"><span>O pega los vértices del límite (lat, lon por línea)</span><textarea name="limiteVertices" rows="3" placeholder="24.9180, -105.8020&#10;24.9180, -105.7980&#10;24.9220, -105.7980"></textarea></label>' +
      '<p class="hint-text">El polígono importado o el del oficio se guarda como límite del predio y se muestra en el mapa. Si pegas vértices, se usan en lugar del límite actual.</p>' +

      '<div class="form-sub">UMAFOR y cálculo de volumen</div>' +
      '<div id="predio-umafor-box" class="umafor-box"></div>' +
      '<div class="field-row">' +
        '<label class="field"><span>Clave UMAFOR (4 dígitos)</span><input name="umafor" id="predio-umafor" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="Ej. 1005" value="' + esc(umaforInit) + '"></label>' +
        '<label class="field"><span>Nombre de la UMAFOR</span><input name="umaforNombre" id="predio-umafor-nombre" autocomplete="off" placeholder="Santiago Papasquiaro y anexos" value="' + esc(umaforNomInit) + '"' + (umaforNomInit ? ' data-auto="1"' : '') + '></label>' +
      '</div>' +
      '<label class="field"><span>Cálculo del volumen en Marqueo</span><select name="volModo" id="predio-vol-modo">' +
        '<option value="formula"' + (volModoInit === 'formula' ? ' selected' : '') + '>Fórmula + coeficiente mórfico</option>' +
        '<option value="sibifor"' + (volModoInit === 'sibifor' ? ' selected' : '') + '>Modelos SiBiFor de la UMAFOR</option>' +
      '</select></label>' +
      '<p class="hint-text">La UMAFOR se detecta automáticamente con el límite del predio (capa UMAFORES_2013) y vincula el predio con los modelos SiBiFor de esa UMAFOR. En la UMAFOR 1005 se incluyen los modelos Vf/Vta de 8 especies. Puedes corregir la clave si lo necesitas.</p>' +

      '<div class="form-sub">Oficio SEMARNAT (opcional)</div>' +
      '<p class="hint-text" style="margin-top:-4px">Estos campos se llenan solos al leer el QR, el PDF o el texto del oficio; también puedes capturarlos a mano. Si los dejas vacíos solo se guarda el predio.</p>' +
      '<div class="field-row">' +
        field('oficio', 'Oficio', a.oficio) +
        field('bitacora', 'Bitácora', a.bitacora) +
      '</div>' +
      '<div class="field-row">' +
        field('fecha', 'Fecha del oficio', a.fecha, 'type="date"') +
        field('vigencia', 'Vigencia al', a.vigencia, 'type="date"') +
      '</div>' +
      '<label class="field"><span>Titular</span><input name="titular" value="' + esc(a.titular) + '" placeholder="Titular o representante"></label>' +

      '<div class="form-sub">Superficies y volumen</div>' +
      '<div class="field-row">' +
        field('superficieTotalHa', 'Superficie total (ha)', a.superficieTotalHa || '', 'type="number" step="0.01" inputmode="decimal"') +
        field('superficieForestalHa', 'Superficie forestal (ha)', a.superficieForestalHa || '', 'type="number" step="0.01" inputmode="decimal"') +
      '</div>' +
      '<div class="field-row">' +
        field('superficieAprovecharHa', 'A aprovechar (ha)', a.superficieAprovecharHa || '', 'type="number" step="0.01" inputmode="decimal"') +
        field('superficieIntervenirHa', 'A intervenir (ha)', a.superficieIntervenirHa || '', 'type="number" step="0.01" inputmode="decimal"') +
      '</div>' +
      field('volumenTotalM3', 'Volumen total autorizado (m³)', a.volumenTotalM3 || '', 'type="number" step="0.01" inputmode="decimal"') +

      '<div class="form-sub">Manejo forestal</div>' +
      '<div class="field-row">' +
        field('turno', 'Turno (años)', a.turno || '', 'type="number" inputmode="numeric"') +
        field('cicloCorta', 'Ciclo de corta (años)', a.cicloCorta || '', 'type="number" inputmode="numeric"') +
      '</div>' +
      '<div class="field-row">' +
        field('sistemaSilvicola', 'Sistema silvícola', a.sistemaSilvicola) +
        field('metodo', 'Método de manejo', a.metodo) +
      '</div>' +
      '<label class="field"><span>Responsable técnico</span><input name="responsable" value="' + esc(a.responsable) + '"></label>' +
      '<div class="field-row">' +
        field('registroForestal', 'Registro forestal', a.registroForestal) +
        field('codigoIdentificacion', 'Código de identificación', a.codigoIdentificacion) +
      '</div>' +
      '<div class="field-row">' +
        field('martillo', 'Marqueo / martillo', a.martillo) +
        field('monograma', 'Monograma', a.monograma) +
      '</div>' +
      '<div class="field-row">' +
        field('datum', 'Datum', a.datum || 'WGS84') +
        field('zonaUtm', 'Zona UTM', a.zonaUtm || 13, 'type="number" min="1" max="60" inputmode="numeric"') +
      '</div>' +
      '<p class="hint-text">Los vértices del oficio se interpretan como UTM (metros) en la zona indicada y se convierten a WGS84 para el mapa y el KML.</p>' +

      '<div class="form-sub">Especies y normas</div>' +
      '<label class="field"><span>Especies (separadas por coma)</span><textarea name="especies" rows="2">' + esc((a.especies || []).join(', ')) + '</textarea></label>' +
      '<label class="field"><span>Normas (separadas por coma)</span><textarea name="normas" rows="2">' + esc((a.normas || []).join(', ')) + '</textarea></label>' +

      '<div class="form-sub">Volúmenes por anualidad</div>' +
      '<div id="predio-years">' + yearRows + '</div>' +
      '<button type="button" class="btn small" data-action="predio-add-year">' + ICON.plus + ' Agregar anualidad</button>' +
      '<p class="hint-text">Cada fila es un registro del resolutivo con su campo <b>Especie</b> (p. ej. Pinus spp., Pinus muerto, Juniperus spp., Otras hojosas, Quercus spp.). La clave se calcula del año de inicio del periodo; las especies de las anualidades se guardan en la autorización y son las que habilitan la selección de especie en el marqueo y el desglose de todos los resúmenes por anualidad.</p>' +

      '<div class="form-sub">Observaciones</div>' +
      '<label class="field"><span>Notas internas</span><textarea name="observaciones" rows="3" placeholder="Condicionantes, aclaraciones o datos por verificar">' + esc(a.observaciones) + '</textarea></label>' +
      (predioFormCtx.texto ? '<p class="hint-text">Se conservará el texto original del oficio (' + predioFormCtx.texto.length.toLocaleString('es-MX') + ' caracteres).</p>' : '') +

      '<div class="sheet-actions">' +
        '<button type="button" class="btn" data-action="close-sheet">Cancelar</button>' +
        '<button type="submit" class="btn primary">' + (edit ? 'Guardar cambios' : 'Crear predio') + '</button>' +
      '</div>' +
    '</form>'
  );
  updatePredioFormUmaforUI(false);
}

function predioDefaultYear(p) {
  const keys = rodalYearList(p);
  if (ui.rodalYear && keys.some((k) => String(k) === String(ui.rodalYear))) return num(ui.rodalYear);
  if (keys.includes(num(p.anualidad))) return num(p.anualidad);
  const auth = authForPredio(p);
  if (auth) return authCurrentYear(auth);
  return keys[0] || new Date().getFullYear();
}

/* Cupo disponible de una clave para capturar o editar un rodal. */
function rodalCupoHTML(p, year, excludeId) {
  if (!(num(year) > 0)) return '<span class="muted">Sin anualidad asignada: el rodal se mostrará como no programado hasta asignar una clave.</span>';
  const auth = authForPredio(p);
  if (!auth) return '<span class="muted">Sin autorización SEMARNAT vinculada.</span>';
  const ay = authYear(auth, year);
  if (!(ay.total > 0)) return '<span class="muted">La clave ' + esc(year) + ' no tiene volumen autorizado capturado en el oficio.</span>';
  const ctl = authControlForYear(auth, p, year, excludeId);
  const parts = ctl.groups.map((g) => {
    if (!(g.auth > 0)) return esc(g.nombre) + ': sin cupo';
    const avail = Math.max(0, g.auth - g.assigned);
    return esc(g.nombre) + ': <b>' + fmt(avail, 0) + '</b> m³';
  }).join(' · ');
  const spParts = (ctl.species || []).filter((sp) => sp.auth > 0)
    .map((sp) => esc(sp.nombre) + ': <b>' + fmt(sp.auth, 0) + '</b> m³').join(' · ');
  return 'Cupo disponible por grupo en la clave ' + esc(year) + ': ' + parts +
    ' · Total: <b>' + fmt(Math.max(0, ay.total - ctl.assignedTotal), 0) + '</b> m³' +
    (ctl.overAssigned ? ' <span class="tag bad">Excedido</span>' : '') +
    (spParts ? '<br>Especies del oficio en la clave ' + esc(year) + ': ' + spParts : '');
}

/* Mensajes de exceso al asignar autorizado a un rodal (excluye el rodal que se edita). */
function rodalExcessMessages(p, year, autorizado, excludeId) {
  const auth = authForPredio(p);
  if (!auth) return [];
  const ay = authYear(auth, year);
  if (!(ay.total > 0)) return [];
  const ctl = authControlForYear(auth, p, year, excludeId);
  const msgs = [];
  let totalAdd = 0;
  for (const g of db.config.grupos) {
    const add = num(autorizado[g.id]);
    totalAdd += add;
    const gAuth = num(ay.byGroup[g.id]);
    const assigned = num(ctl.assignedByGroup[g.id]);
    if (volOver(assigned + add, gAuth)) {
      msgs.push(g.nombre + ': asignas ' + fmt(add, 0) + ' m³ y solo quedan ' + fmt(Math.max(0, gAuth - assigned), 0) + ' m³ disponibles (exceso de ' + fmt(assigned + add - gAuth, 0) + ' m³)');
    }
  }
  if (volOver(ctl.assignedTotal + totalAdd, ay.total)) {
    msgs.push('Total: asignas ' + fmt(totalAdd, 0) + ' m³ y solo quedan ' + fmt(Math.max(0, ay.total - ctl.assignedTotal), 0) + ' m³ del periodo (exceso de ' + fmt(ctl.assignedTotal + totalAdd - ay.total, 0) + ' m³)');
  }
  return msgs;
}

function manejoOptionsHTML(kind, selected) {
  const c = manejoCatalog();
  const order = kind === 'metodo' ? c.ordenMetodos : c.ordenTratamientos;
  const map = kind === 'metodo' ? c.metodos : c.tratamientos;
  const head = '<option value="">Sin especificar…</option>';
  return head + (order || []).map((k) => {
    const x = map && map[k];
    if (!x) return '';
    const label = kind === 'metodo' ? (x.corto + ' · ' + x.nombre) : (x.grupo + ' · ' + x.nombre);
    return '<option value="' + esc(k) + '"' + (selected === k ? ' selected' : '') + '>' + esc(label) + '</option>';
  }).join('');
}
function manejoInfoHTML(metodoId, tratamientoId) {
  const m = manejoMetodoInfo(metodoId);
  const t = manejoTratamientoInfo(tratamientoId);
  if (!m && !t) {
    return '<p class="micro-help" style="margin:0;text-align:left">Elige el método de manejo y el tratamiento silvícola del rodal. Si no los conoces, consúltalos en el programa de manejo o con el responsable técnico; son la base para decidir qué árboles marcar.</p>';
  }
  let html = '';
  if (m) {
    html += '<div class="manejo-info-block"><b>' + esc(m.corto) + ' · ' + esc(m.nombre) + '</b><span class="tag muted">' + esc(m.tipo) + '</span>' +
      '<p>' + esc(m.descripcion) + '</p>' +
      '<p class="manejo-field-tip"><b>En campo:</b> ' + esc(m.guia) + '</p>' +
      (m.tratamientos && m.tratamientos.length
        ? '<p class="micro-help">Tratamientos frecuentes: ' + esc(m.tratamientos.map((k) => manejoTratamientoLabel(k)).filter(Boolean).join('; ')) + '.</p>'
        : '') +
      '<p class="micro-help">' + esc(m.fuente) + '</p></div>';
  }
  if (t) {
    html += '<div class="manejo-info-block manejo-treat"><b>' + esc(t.nombre) + '</b><span class="tag muted">' + esc(t.grupo) + '</span>' +
      '<p>' + esc(t.descripcion) + '</p>' +
      '<p class="manejo-field-tip"><b>Marcar:</b> ' + esc(t.marcar) + '</p>' +
      '<p class="manejo-field-tip"><b>Dejar:</b> ' + esc(t.dejar) + '</p>' +
      (t.nota ? '<p class="micro-help"><b>Ojo:</b> ' + esc(t.nota) + '</p>' : '') + '</div>';
  }
  return html;
}
function manejoRodalCardHTML(p, r) {
  const m = manejoMetodoInfo(r && r.metodoManejo);
  const t = manejoTratamientoInfo(r && r.tratamientoSilvicola);
  const missing = !m && !t;
  return '<section class="card manejo-card' + (missing ? ' missing' : '') + '" id="rodal-manejo-card">' +
    '<div class="manejo-card-head">' +
      '<span class="manejo-badge">' + esc(m ? m.corto : 'Manejo') + '</span>' +
      '<span class="manejo-card-titles"><b>' + esc(m ? m.nombre : 'Método de manejo sin especificar') + '</b>' +
        '<span>' + esc(t ? t.nombre : 'Tratamiento silvícola sin especificar') + '</span></span>' +
      '<button type="button" class="btn small" data-action="nav-guia-manejo">' + ICON.book + ' Guía</button>' +
    '</div>' +
    (missing
      ? '<p class="micro-help" style="text-align:left;margin:6px 0 0">Edita el rodal para registrar el método de manejo y el tratamiento silvícola; son la base técnica del marqueo.</p>'
      : (t
        ? '<p class="manejo-card-guide"><b>Marcar:</b> ' + esc(t.marcar) + ' <b>Dejar:</b> ' + esc(t.dejar) + '</p>'
        : (m ? '<p class="manejo-card-guide">' + esc(m.guia) + '</p>' : ''))) +
  '</section>';
}
function rodalForm(p, r) {
  const edit = !!r;
  r = r || { numero: '', superficieHa: '', intensidad: 30, autorizado: {}, existencias: {}, anualidad: predioDefaultYear(p) };
  const autorizado = r.autorizado || {};
  const existencias = r.existencias || {};
  const grupos = db.config.grupos.map((g) =>
    '<label class="field"><span>' + esc(g.nombre) + ' (m³)</span>' +
      '<input name="auto_' + g.id + '" type="number" step="0.1" inputmode="decimal" value="' + (num(autorizado[g.id]) || '') + '" placeholder="0"></label>'
  ).join('');
  const existenciasFields = db.config.grupos.map((g) =>
    '<label class="field"><span>' + esc(g.nombre) + ' (m³)</span>' +
      '<input name="exi_' + g.id + '" type="number" step="0.1" inputmode="decimal" value="' + (num(existencias[g.id]) || '') + '" placeholder="0"></label>'
  ).join('');
  const geoHa = r.geometria ? round(areaHa(r.geometria), 2) : 0;
  const years = rodalYearList(p);
  const sinAnualidad = edit && !(num(r.anualidad) > 0);
  const current = sinAnualidad ? 0 : (num(r.anualidad) || predioDefaultYear(p));
  if (current > 0 && !years.includes(current)) years.push(current);
  const yearOpts = (sinAnualidad ? '<option value="" selected>Sin asignar</option>' : '') +
    years.map((y) => '<option value="' + y + '"' + (String(y) === String(current) ? ' selected' : '') + '>' + y + '</option>').join('');
  const authManejo = authForPredio(p);
  const refManejo = [authManejo && authManejo.sistemaSilvicola, authManejo && authManejo.metodo].filter(Boolean).join(' · ');
  const manejoGuess = guessManejoFromText([r.metodoManejo, r.tratamientoSilvicola, r.tratamiento, refManejo].filter(Boolean).join(' '));
  const metodoSel = normalizeManejoMetodo(r.metodoManejo) || manejoGuess.metodo || '';
  const tratSel = normalizeManejoTratamiento(r.tratamientoSilvicola) || manejoGuess.tratamiento || '';

  openSheet(
    sheetHead(edit ? 'Editar rodal ' + r.numero : 'Nuevo rodal', 'Clave de anualidad, manejo forestal, volumen autorizado por grupo, existencias reales e intensidad de corta.') +
    '<form data-form="rodal" data-id="' + (edit ? r.id : '') + '" data-predio="' + p.id + '">' +
      '<div class="field-row three">' +
        '<label class="field"><span>Número de rodal</span><input name="numero" value="' + esc(r.numero) + '" required placeholder="1"></label>' +
        '<label class="field"><span>Clave de anualidad</span><select name="anualidad">' + yearOpts + '</select></label>' +
        '<label class="field"><span>Superficie (ha)</span><input name="superficieHa" type="number" step="0.01" inputmode="decimal" value="' + (r.superficieHa || '') + '" placeholder="' + (geoHa ? fmt(geoHa, 2) : '') + '"></label>' +
      '</div>' +
      '<p class="hint-text" id="rodal-cupo">' + rodalCupoHTML(p, current, edit ? r.id : '') + '</p>' +
      '<label class="field"><span>Intensidad autorizada (%)</span><input name="intensidad" type="number" step="1" min="0" max="100" inputmode="numeric" value="' + (r.intensidad || 0) + '"></label>' +
      '<div class="form-sub">Manejo forestal (base técnica del marqueo)</div>' +
      '<div class="field-row">' +
        '<label class="field"><span>Método de manejo</span><select name="metodo_manejo" id="rodal-metodo">' + manejoOptionsHTML('metodo', metodoSel) + '</select></label>' +
        '<label class="field"><span>Tratamiento silvícola</span><select name="tratamiento_silvicola" id="rodal-tratamiento">' + manejoOptionsHTML('tratamiento', tratSel) + '</select></label>' +
      '</div>' +
      '<div id="rodal-manejo-info" class="manejo-info-box">' + manejoInfoHTML(metodoSel, tratSel) + '</div>' +
      (refManejo ? '<p class="hint-text">Referencia del oficio: ' + esc(refManejo) + '.</p>' : '') +
      '<p class="hint-text">El método y el tratamiento definen qué árboles se marcan. Consulta el resumen en <b>Guía → Manejo forestal</b>.</p>' +
      (edit && r.validacion ? '<div class="valid-line">' + validacionBadge(r.validacion) +
        (r.validacion.fecha ? '<small> · ' + esc(String(r.validacion.fecha).slice(0, 10)) + '</small>' : '') +
        '<button type="button" class="btn small" data-action="validate-rodales" data-predio="' + p.id + '">Revalidar</button></div>' : '') +
      '<p class="hint-text">Si dejas la superficie vacía se usa la del polígono' + (geoHa ? ' (' + fmt(geoHa, 2) + ' ha)' : '') + '. Para ubicar el rodal usa “Mapa → Ubicar”.</p>' +
      '<div class="form-sub">Volumen autorizado por grupo</div>' +
      grupos +
      '<div class="form-sub">Existencias reales por grupo (inventario)</div>' +
      existenciasFields +
      '<p class="hint-text">Las existencias reales son el volumen del inventario en pie; el volumen autorizado es el cupo de la anualidad. Si el archivo KML/SHP ya trae ambos campos, se cargan automáticamente.</p>' +
      '<div class="sheet-actions">' +
        '<button type="button" class="btn" data-action="close-sheet">Cancelar</button>' +
        '<button type="submit" class="btn primary">' + (edit ? 'Guardar cambios' : 'Crear rodal') + '</button>' +
      '</div>' +
    '</form>'
  );
}

function marqueoForm(p, r, mq) {
  const edit = !!mq;
  mq = mq || { nombre: nextMarqueoName(r), folio: '', fecha: new Date().toISOString().slice(0, 10), estado: 'abierto', nota: '' };
  const fecha = String(mq.fecha || '').slice(0, 10);
  const modoRes = edit && marqueoModo(mq) === 'resumen';
  const resumenBlock = edit
    ? '<div class="form-sub">Resumen de libreta de campo</div>' +
      '<p class="hint-text">' + (modoRes
        ? 'Corrige los conteos de la libreta en la matriz Ø × altura. El volumen se recalcula con el coeficiente de cada grupo.'
        : 'Opcional: captura conteos en la matriz Ø × altura para cambiar este marqueo a modo Resumen de libreta; sus marcas árbol por árbol se conservan sin sumarse.') + '</p>' +
      resumenEditorHTML(mq, authSpeciesOptions(p, r.anualidad), p)
    : '';
  openSheet(
    sheetHead(edit ? 'Editar marqueo' : 'Nuevo marqueo parcial', 'Identifica la campaña, brigada o fecha de este marqueo dentro del rodal ' + r.numero + '.') +
    '<form data-form="marqueo" data-id="' + (edit ? mq.id : '') + '" data-predio="' + p.id + '" data-rodal="' + r.id + '">' +
      '<label class="field"><span>Nombre del marqueo</span><input name="nombre" value="' + esc(mq.nombre) + '" required placeholder="Ej. Marqueo 1 · brigada norte"></label>' +
      '<div class="field-row">' +
        '<label class="field"><span>Folio (opcional)</span><input name="folio" value="' + esc(mq.folio) + '" placeholder="Ej. MQ-2026-01"></label>' +
        '<label class="field"><span>Fecha</span><input name="fecha" type="date" value="' + esc(fecha) + '"></label>' +
      '</div>' +
      '<div class="form-sub">Estado</div>' +
      '<div class="seg-input" style="margin-bottom:14px">' +
        '<input type="radio" id="mq-open" name="estado" value="abierto"' + (mq.estado !== 'cerrado' ? ' checked' : '') + '><label for="mq-open">En captura</label>' +
        '<input type="radio" id="mq-closed" name="estado" value="cerrado"' + (mq.estado === 'cerrado' ? ' checked' : '') + '><label for="mq-closed">Cerrado</label>' +
      '</div>' +
      '<label class="field"><span>Nota (opcional)</span><input name="nota" value="' + esc(mq.nota) + '" placeholder="Brigada, zona o condiciones del marqueo"></label>' +
      resumenBlock +
      '<div class="sheet-actions">' +
        '<button type="button" class="btn" data-action="close-sheet">Cancelar</button>' +
        '<button type="submit" class="btn primary">' + (edit ? 'Guardar cambios' : 'Crear y activar') + '</button>' +
      '</div>' +
    '</form>'
  );
  const form = $('#sheet form[data-form="marqueo"]');
  if (form && form.querySelector('[data-res-editor]')) resumenEditorTotals(form);
}

function resumenForm(p, r, mq) {
  const active = mq || marqueoById(r, r.activoMarqueo);
  const target = active || { nombre: 'Nuevo marqueo', resumen: { filas: [], nota: '' } };
  const hayMarcas = active && marqueoModo(active) !== 'resumen' && marksFor(r, active.id).length > 0;
  openSheet(
    sheetHead('Editar resumen de libreta de campo', 'Rodal ' + r.numero + (active ? ' · ' + active.nombre : '') + '. Corrige los conteos en la matriz Ø × altura; el volumen se calcula con el coeficiente de cada grupo.') +
    (hayMarcas
      ? '<div class="auth-note" style="margin-bottom:10px">Este marqueo tiene marcas árbol por árbol; al guardar el resumen se usará el conteo de libreta para el informe y las marcas individuales se conservarán sin sumarse.</div>'
      : '') +
    '<form data-form="resumen" data-id="' + r.id + '" data-predio="' + p.id + '" data-marqueo="' + (active ? active.id : '') + '">' +
      resumenEditorHTML(target, authSpeciesOptions(p, r.anualidad), p) +
      '<div class="sheet-actions">' +
        '<button type="button" class="btn" data-action="close-sheet">Cancelar</button>' +
        '<button type="submit" class="btn primary">Guardar resumen</button>' +
      '</div>' +
    '</form>'
  );
  const form = $('#sheet form[data-form="resumen"]');
  if (form) resumenEditorTotals(form);
}

function syncFaunaForm(form) {
  if (!form) return;
  const tipoEl = form.querySelector('input[name="tipo"]:checked');
  const tipo = tipoEl ? tipoEl.value : 'avistamiento';
  const ind = form.querySelector('[data-fauna-indicio]');
  if (ind) ind.hidden = tipo !== 'indicio';
  const sel = form.querySelector('select[name="fauna_predio"]');
  const rodSel = form.querySelector('select[name="fauna_rodal"]');
  if (sel && rodSel) {
    const p = getPredio(sel.value);
    const rods = (p && p.rodales) || [];
    const prev = rodSel.dataset.selected || '';
    const keep = rods.some((r) => r.id === prev) ? prev : (rods[0] ? rods[0].id : '');
    rodSel.innerHTML = rods.map((r) => '<option value="' + esc(r.id) + '">Rodal ' + esc(r.numero) + '</option>').join('') ||
      '<option value="">Sin rodales</option>';
    if (keep) rodSel.value = keep;
    rodSel.dataset.selected = keep;
  }
}

function fillFaunaGps(pos) {
  const form = $('#sheet form[data-form="fauna"]');
  if (!form) return;
  if (!pos || !Number.isFinite(Number(pos.lat)) || !Number.isFinite(Number(pos.lng))) {
    toast('Sin señal GPS disponible');
    return;
  }
  const latEl = form.querySelector('[name="fauna_lat"]');
  const lngEl = form.querySelector('[name="fauna_lng"]');
  const accEl = form.querySelector('[name="fauna_acc"]');
  if (latEl) latEl.value = Number(pos.lat).toFixed(6);
  if (lngEl) lngEl.value = Number(pos.lng).toFixed(6);
  if (accEl) accEl.value = pos.accuracy != null && Number.isFinite(Number(pos.accuracy)) ? String(Math.round(Number(pos.accuracy))) : '';
  const info = $('#fauna-gps-info');
  if (info) info.textContent = pos.accuracy != null ? 'Precisión ±' + fmt(Math.round(num(pos.accuracy)), 0) + ' m' : '';
  toast('Ubicación GPS agregada al registro');
}

function faunaForm(p, r, f, prefill) {
  const rec = f ? normalizeFauna(f) : null;
  const pre = (!rec && prefill) ? prefill : {};
  const withRodales = visiblePredios().filter((x) => (x.rodales || []).length);
  if (!withRodales.length) { toast('Primero crea un predio con rodales'); return; }
  let curPredio = p && (p.rodales || []).length ? p : null;
  if (!curPredio && !rec) {
    const filtP = getPredio(ui.bioPredio);
    curPredio = filtP && (filtP.rodales || []).length ? filtP : withRodales[0];
  }
  if (!curPredio) curPredio = withRodales[0];
  let curRodal = r || null;
  if (!curRodal) {
    const list = curPredio.rodales || [];
    curRodal = list.find((x) => x.id === ui.bioRodal) || list[0] || null;
  }
  if (!curPredio || !curRodal) { toast('Primero crea un predio con rodales'); return; }

  const isEdit = !!rec;
  const grupoPref = pre.grupo && FAUNA_GRUPOS[pre.grupo] ? pre.grupo : '';
  const grupo = rec ? rec.grupo : (grupoPref || (FAUNA_GRUPOS[ui.bioGrupo] ? ui.bioGrupo : 'ave'));
  const tipoDefault = ui.bioTipo === 'indicio' ? 'indicio' : (ui.bioTipo === 'avistamiento' ? 'avistamiento' : 'avistamiento');
  const tipoPref = pre.tipo === 'indicio' ? 'indicio' : (pre.tipo === 'avistamiento' ? 'avistamiento' : '');
  const tipo = rec ? rec.tipo : (tipoPref || tipoDefault);
  const subtipo = rec ? rec.subtipo : (pre.subtipo || '');
  const sexo = rec ? rec.sexo : '';
  const edad = rec ? rec.edad : '';
  const now = new Date();
  const fechaVal = rec ? localDateInput(new Date(rec.fecha)) : localDateInput(now);
  const horaVal = rec ? rec.hora : localTimeInput(now);
  const cantidadVal = rec ? rec.cantidad : 1;
  const latVal = rec && rec.lat != null ? rec.lat : '';
  const lngVal = rec && rec.lng != null ? rec.lng : '';
  const accVal = rec && rec.acc != null ? rec.acc : '';
  const predioOptions = withRodales.map((x) =>
    '<option value="' + esc(x.id) + '"' + (x.id === curPredio.id ? ' selected' : '') + '>' + esc(x.nombre) + '</option>'
  ).join('');
  const rodalOptions = (curPredio.rodales || []).map((x) =>
    '<option value="' + esc(x.id) + '"' + (x.id === curRodal.id ? ' selected' : '') + '>Rodal ' + esc(x.numero) + '</option>'
  ).join('');
  const radio = (name, value, cur, id, label) =>
    '<input type="radio" id="' + id + '" name="' + name + '" value="' + value + '"' + (cur === value ? ' checked' : '') + '>' +
    '<label for="' + id + '">' + label + '</label>';
  const opt = (map, cur) => '<option value="">Sin especificar</option>' + Object.keys(map).map((k) =>
    '<option value="' + k + '"' + (cur === k ? ' selected' : '') + '>' + esc(map[k]) + '</option>'
  ).join('');
  const datalist = bioDatalistHTML();
  const gpsInfo = latVal !== '' && lngVal !== ''
    ? 'Precisión ±' + fmt(Math.round(num(accVal)), 0) + ' m'
    : 'La coordenada es opcional; usa el GPS del dispositivo o escríbela.';

  openSheet(
    sheetHead(isEdit ? 'Editar registro de biodiversidad' : 'Registrar biodiversidad',
      isEdit ? 'Actualiza los datos del avistamiento o indicio.' : 'Avistamiento o indicio durante el recorrido del rodal (unidad mínima de manejo).') +
    '<form data-form="fauna" data-edit="' + (isEdit ? esc(rec.id) : '') + '" data-id="' + esc(curRodal.id) + '" data-predio="' + esc(curPredio.id) + '">' +
      '<div class="field-row">' +
        '<label class="field"><span>Predio</span><select name="fauna_predio" aria-label="Predio">' + predioOptions + '</select></label>' +
        '<label class="field"><span>Rodal</span><select name="fauna_rodal" data-selected="' + esc(curRodal.id) + '" aria-label="Rodal">' + rodalOptions + '</select></label>' +
      '</div>' +
      '<div class="form-sub">Grupo</div>' +
      '<div class="seg-input" style="margin-bottom:12px">' +
        radio('grupo', 'ave', grupo, 'fg-ave', 'Ave') +
        radio('grupo', 'mamifero', grupo, 'fg-mam', 'Mamífero') +
        radio('grupo', 'reptil', grupo, 'fg-rep', 'Reptil') +
      '</div>' +
      '<div class="form-sub">Tipo de registro</div>' +
      '<div class="seg-input" style="margin-bottom:12px">' +
        radio('tipo', 'avistamiento', tipo, 'ft-avi', 'Avistamiento') +
        radio('tipo', 'indicio', tipo, 'ft-ind', 'Indicio') +
      '</div>' +
      '<div data-fauna-indicio' + (tipo === 'indicio' ? '' : ' hidden') + '>' +
        '<label class="field"><span>Tipo de indicio</span><select name="subtipo">' + opt(FAUNA_SUBTIPOS, subtipo) + '</select></label>' +
        '<p class="hint-text">Huella; rasgo y signo (rasguños, marcas, madrigueras); restos; piel o exuvia; heces u otro.</p>' +
      '</div>' +
      '<label class="field"><span>Especie o descripción</span><input name="especie" required maxlength="80" placeholder="Ej. Guajolote silvestre" list="fauna-list" value="' + esc(rec ? rec.especie : (pre.especie || '')) + '"></label>' +
      '<datalist id="fauna-list">' + datalist + '</datalist>' +
      '<div class="field-row three">' +
        '<label class="field"><span>Cantidad</span><input name="cantidad" type="number" min="1" step="1" inputmode="numeric" value="' + esc(cantidadVal) + '"></label>' +
        '<label class="field"><span>Sexo</span><select name="sexo">' + opt(FAUNA_SEXOS, sexo) + '</select></label>' +
        '<label class="field"><span>Edad</span><select name="edad">' + opt(FAUNA_EDADES, edad) + '</select></label>' +
      '</div>' +
      '<div class="field-row">' +
        '<label class="field"><span>Fecha</span><input name="fauna_fecha" type="date" value="' + esc(fechaVal) + '"></label>' +
        '<label class="field"><span>Hora</span><input name="fauna_hora" type="time" value="' + esc(horaVal) + '"></label>' +
      '</div>' +
      '<label class="field"><span>Nota (opcional)</span><input name="nota" maxlength="240" placeholder="Ej. Parvada de 6 individuos" value="' + esc(rec ? rec.nota : (pre.nota || '')) + '"></label>' +
      '<div class="form-sub">GPS del avistamiento <span class="bio-opt">(opcional)</span></div>' +
      '<div class="field-row">' +
        '<label class="field"><span>Latitud</span><input name="fauna_lat" inputmode="decimal" type="number" step="any" placeholder="29.241144" value="' + esc(latVal) + '"></label>' +
        '<label class="field"><span>Longitud</span><input name="fauna_lng" inputmode="decimal" type="number" step="any" placeholder="-108.173278" value="' + esc(lngVal) + '"></label>' +
      '</div>' +
      '<input type="hidden" name="fauna_acc" value="' + esc(accVal) + '">' +
      '<div class="bio-gps-row">' +
        '<button type="button" class="btn small" data-action="fauna-use-gps">' + ICON.target + ' Usar mi ubicación</button>' +
        '<button type="button" class="btn small" data-action="fauna-clear-gps">Quitar</button>' +
      '</div>' +
      '<p class="hint-text bio-gps-info" id="fauna-gps-info">' + esc(gpsInfo) + '</p>' +
      evidencePhotoFieldHTML('fauna', 'Fotografía de evidencia', rec ? rec.foto : '', 'Toma una fotografía del avistamiento o indicio; se guarda como evidencia dentro del registro.') +
      '<div class="sheet-actions">' +
        '<button type="button" class="btn" data-action="close-sheet">Cancelar</button>' +
        '<button type="submit" class="btn primary">' + (isEdit ? 'Guardar cambios' : 'Guardar registro') + '</button>' +
      '</div>' +
    '</form>'
  );
}

/* Fotografía de evidencia reutilizable para fauna y sanidad forestal. */
function evidencePhotoFieldHTML(prefix, label, foto, hint) {
  const has = !!(foto && /^data:image\//i.test(foto));
  return '<div class="form-sub">' + esc(label) + ' <span class="bio-opt">(opcional)</span></div>' +
    '<div class="evidence-field">' +
      '<input type="hidden" name="' + prefix + '_foto" id="' + prefix + '-foto-data" value="' + esc(has ? foto : '') + '">' +
      '<div class="evidence-actions">' +
        '<label class="btn small evidence-pick">' + ICON.camera + ' Tomar fotografía' +
          '<input type="file" id="' + prefix + '-foto-input" accept="image/*" capture="environment">' +
        '</label>' +
        '<button type="button" class="btn small" data-action="' + prefix + '-foto-clear"' + (has ? '' : ' hidden') + '>Quitar foto</button>' +
      '</div>' +
      '<div class="evidence-preview" id="' + prefix + '-foto-preview"' + (has ? '' : ' hidden') + '>' +
        '<img id="' + prefix + '-foto-preview-img" src="' + esc(has ? foto : '') + '" alt="Fotografía de evidencia">' +
      '</div>' +
      '<p class="hint-text" id="' + prefix + '-foto-status">' + (has ? 'Fotografía guardada como evidencia.' : esc(hint || 'La fotografía se guarda como evidencia dentro del registro.')) + '</p>' +
    '</div>';
}

async function handleEvidenceInput(input, prefix) {
  const file = input && input.files && input.files[0];
  if (!file) return;
  const status = $('#' + prefix + '-foto-status');
  const form = input.closest ? input.closest('form') : null;
  const submit = form ? form.querySelector('button[type="submit"]') : null;
  if (status) status.textContent = 'Preparando fotografía…';
  if (submit) submit.disabled = true;
  try {
    const dataUrl = await imageFileToDataUrl(file);
    const hidden = $('#' + prefix + '-foto-data');
    const img = $('#' + prefix + '-foto-preview-img');
    const prev = $('#' + prefix + '-foto-preview');
    if (hidden) hidden.value = dataUrl;
    if (img) img.src = dataUrl;
    if (prev) prev.hidden = false;
    const clear = document.querySelector('[data-action="' + prefix + '-foto-clear"]');
    if (clear) clear.hidden = false;
    if (status) status.textContent = 'Fotografía lista para guardar como evidencia.';
  } catch (e) {
    if (status) status.textContent = 'No se pudo procesar la fotografía. Inténtalo de nuevo.';
    toast('No se pudo procesar la fotografía');
  } finally {
    try { input.value = ''; } catch (e) {}
    if (submit) submit.disabled = false;
  }
}

function clearEvidencePhoto(prefix) {
  const hidden = $('#' + prefix + '-foto-data');
  const img = $('#' + prefix + '-foto-preview-img');
  const prev = $('#' + prefix + '-foto-preview');
  const clear = document.querySelector('[data-action="' + prefix + '-foto-clear"]');
  const status = $('#' + prefix + '-foto-status');
  if (hidden) hidden.value = '';
  if (img) img.removeAttribute('src');
  if (prev) prev.hidden = true;
  if (clear) clear.hidden = true;
  if (status) status.textContent = 'Sin fotografía de evidencia.';
}

function openEvidenceSheet(foto, title, meta) {
  if (!foto) { toast('Sin fotografía de evidencia'); return; }
  openSheet(
    sheetHead(title || 'Fotografía de evidencia', meta || '') +
    '<div class="evidence-full"><img src="' + esc(foto) + '" alt="Fotografía de evidencia"></div>' +
    '<div class="sheet-actions"><button type="button" class="btn" data-action="close-sheet">Cerrar</button></div>'
  );
}

/* ---------------- sanidad forestal (CONAFOR · plagas y enfermedades) ---------------- */
function findSanidadById(sid) {
  if (!sid) return null;
  for (const p of visiblePredios()) {
    for (const r of p.rodales || []) {
      const s = (r.sanidad || []).find((x) => x.id === sid);
      if (s) return { s, p, r };
    }
  }
  return null;
}

function sanidadRowHTML(s) {
  const sev = SANIDAD_SEVERIDADES[s.severidad] || 'Sin severidad';
  const sevCls = s.severidad === 'muy_severa' || s.severidad === 'severa' ? 'bad'
    : s.severidad === 'moderada' ? 'warn' : s.severidad === 'leve' ? 'ok' : 'muted';
  const agente = s.nombreAgente || SANIDAD_AGENTES[s.agente] || 'Agente no especificado';
  const meta = [
    s.categoria ? SANIDAD_CATEGORIAS[s.categoria] : '',
    s.fecha ? fechaCorta(s.fecha) + (s.hora ? ' ' + s.hora : '') : '',
    s.metodologia ? SANIDAD_METODOLOGIAS[s.metodologia] : ''
  ].filter(Boolean).join(' · ');
  const datos = [
    s.incidenciaPct != null ? 'Incidencia ' + fmt(s.incidenciaPct, 1) + ' %' : '',
    s.superficieAfectadaHa != null ? fmt(s.superficieAfectadaHa, 2) + ' ha afectadas' : '',
    s.arbolesEvaluados != null ? fmt(s.arbolesAfectados || 0) + '/' + fmt(s.arbolesEvaluados) + ' árboles' : '',
    s.defoliacionPct != null ? 'Defoliación ' + fmt(s.defoliacionPct, 0) + ' %' : ''
  ].filter(Boolean).join(' · ');
  return '<div class="sanidad-row" data-sanidad-id="' + esc(s.id) + '">' +
    '<span class="sanidad-ico" aria-hidden="true">' + ICON.health + '</span>' +
    '<span class="fauna-body">' +
      '<span class="fauna-name">' + esc(agente) + '</span>' +
      '<span class="fauna-meta">' + esc(meta || 'Sin fecha') + '</span>' +
      (datos ? '<span class="fauna-meta">' + esc(datos) + '</span>' : '') +
      (s.especieAfectada ? '<span class="fauna-meta">Hospedante: ' + esc(s.especieAfectada) + (s.estrato ? ' · ' + esc(SANIDAD_ESTRATOS[s.estrato] || s.estrato) : '') + '</span>' : '') +
      '<span class="sanidad-tags"><span class="tag ' + sevCls + '">' + esc(sev) + '</span>' +
        (s.accion ? '<span class="tag muted">' + esc(SANIDAD_ACCIONES[s.accion] || s.accion) + '</span>' : '') +
        (s.foto ? '<span class="tag ok">Fotografía</span>' : '') + '</span>' +
    '</span>' +
    (s.foto ? '<button type="button" class="fauna-thumb" data-action="sanidad-foto" data-id="' + esc(s.id) + '" aria-label="Ver fotografía de evidencia"><img src="' + esc(s.foto) + '" alt="Evidencia fotográfica"></button>' : '') +
    '<span class="fauna-actions">' +
      '<button class="icon-btn ghost sm" data-action="edit-sanidad" data-id="' + esc(s.id) + '" aria-label="Editar ficha de sanidad">' + ICON.edit + '</button>' +
      '<button class="icon-btn ghost sm" data-action="del-sanidad" data-id="' + esc(s.id) + '" aria-label="Eliminar ficha de sanidad">' + ICON.trash + '</button>' +
    '</span>' +
  '</div>';
}

function tabSanidad(p, r) {
  const lista = (r.sanidad || []).slice().sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
  const supAfectada = sum(lista, (s) => num(s.superficieAfectadaHa));
  const severas = lista.filter((s) => s.severidad === 'severa' || s.severidad === 'muy_severa').length;
  const items = lista.map((s) => sanidadRowHTML(s)).join('') ||
    '<div class="empty-cell" style="padding:22px">Aún no hay fichas de sanidad forestal en este rodal.</div>';
  return '<div class="metric-grid three">' +
      '<div class="metric"><div class="label">Fichas de sanidad</div><div class="value">' + lista.length + '</div></div>' +
      '<div class="metric"><div class="label">Superficie afectada</div><div class="value">' + fmt(supAfectada, 2) + '<small>ha</small></div></div>' +
      '<div class="metric"><div class="label">Severas / muy severas</div><div class="value">' + severas + '</div></div>' +
    '</div>' +
    '<section class="card sanidad-intro" style="margin-top:12px">' +
      '<div class="section-head"><h2>Monitoreo de sanidad forestal</h2><span class="hint">CONAFOR · plagas y enfermedades</span></div>' +
      '<p class="micro-help" style="text-align:left;margin:0 0 8px">Ficha de campo alineada a las metodologías de plagas y enfermedades forestales de la CONAFOR: muestreo dirigido, sistemático, transecto lineal o parcelas circulares; registra agente, hospedante, daños, incidencia, severidad, defoliación, evidencia y acción recomendada.</p>' +
      '<div class="row-actions">' +
        '<button class="btn primary" data-action="add-sanidad">' + ICON.plus + ' Nueva ficha de sanidad</button>' +
        (lista.length ? '<button class="btn" data-action="sanidad-export-csv" data-id="' + esc(r.id) + '" data-predio="' + esc(p.id) + '">' + ICON.down + ' Exportar CSV</button>' : '') +
      '</div>' +
    '</section>' +
    '<div class="section-head" style="margin-top:20px"><h2>Fichas de registro</h2><span class="hint">' + lista.length + ' registro' + (lista.length === 1 ? '' : 's') + '</span></div>' +
    '<div class="card flush">' + items + '</div>' +
    '<p class="micro-help">Cada ficha queda asociada al rodal, la anualidad y la evidencia fotográfica opcional. La captura funciona sin conexión y se incluye en el respaldo y la sincronización.</p>';
}

function updateSanidadFormCalc(form) {
  if (!form) return;
  const ev = num((form.querySelector('[name="san_arboles_evaluados"]') || {}).value);
  const af = num((form.querySelector('[name="san_arboles_afectados"]') || {}).value);
  const el = document.querySelector('#san-incidencia');
  if (el) el.textContent = ev > 0 ? fmt(Math.min(100, (af / ev) * 100), 1) + ' %' : '—';
  const info = document.querySelector('#san-gps-info');
  if (info) {
    const lat = num((form.querySelector('[name="san_lat"]') || {}).value);
    const lng = num((form.querySelector('[name="san_lng"]') || {}).value);
    const accRaw = String((form.querySelector('[name="san_acc"]') || {}).value || '');
    const parts = [];
    if (accRaw !== '') parts.push('Precisión ±' + fmt(Math.round(num(accRaw)), 0) + ' m');
    if (lat && lng) {
      const zone = Math.max(1, Math.min(60, Math.floor((lng + 180) / 6) + 1));
      parts.push(utmCoordsText(lat, lng, zone));
    }
    info.textContent = parts.length ? parts.join(' · ') : 'La coordenada es opcional; usa el GPS del dispositivo o escríbela.';
  }
}

function fillSanidadGps(pos) {
  const form = $('#sheet form[data-form="sanidad"]');
  if (!form) return;
  if (!pos || !Number.isFinite(Number(pos.lat)) || !Number.isFinite(Number(pos.lng))) {
    toast('Sin señal GPS disponible');
    return;
  }
  const set = (name, val) => { const el = form.querySelector('[name="' + name + '"]'); if (el) el.value = val; };
  set('san_lat', Number(pos.lat).toFixed(6));
  set('san_lng', Number(pos.lng).toFixed(6));
  set('san_acc', pos.accuracy != null && Number.isFinite(Number(pos.accuracy)) ? String(Math.round(Number(pos.accuracy))) : '');
  if (pos.altitude != null && Number.isFinite(Number(pos.altitude))) set('san_altitud', String(Math.round(Number(pos.altitude))));
  updateSanidadFormCalc(form);
  toast('Ubicación GPS agregada a la ficha de sanidad');
}

function sanidadForm(p, r, s) {
  const rec = s ? normalizeSanidad(s) : null;
  const edit = !!rec;
  const now = new Date();
  const fechaVal = rec ? localDateInput(new Date(rec.fecha)) : localDateInput(now);
  const horaVal = rec ? rec.hora : localTimeInput(now);
  const sintomas = rec ? rec.sintomas : [];
  const opt = (map, cur, placeholder) =>
    '<option value="">' + esc(placeholder || 'Selecciona…') + '</option>' +
    Object.keys(map).map((k) => '<option value="' + k + '"' + (cur === k ? ' selected' : '') + '>' + esc(map[k]) + '</option>').join('');
  const check = (key, label) =>
    '<label class="san-check"><input type="checkbox" name="san_sintomas" value="' + key + '"' + (sintomas.includes(key) ? ' checked' : '') + '><span>' + esc(label) + '</span></label>';
  const hospedantes = ["Pino", "Pinus spp.", "Pinus arizonica", "Quercus spp.", "Encino", "Otras hojosas", "Juniperus spp.", "Otras coníferas"];
  const extraHosp = authEspecieNames(p ? authForPredio(p) : null);
  const datalistHosp = Array.from(new Set([...hospedantes, ...extraHosp])).map((x) => '<option value="' + esc(x) + '"></option>').join('');
  const datalistAgentes = SANIDAD_AGENTES_SUGERIDOS.map((x) => '<option value="' + esc(x) + '"></option>').join('');
  openSheet(
    sheetHead(edit ? 'Editar ficha de sanidad forestal' : 'Nueva ficha de sanidad forestal',
      'Rodal ' + r.numero + ' · ' + p.nombre + ' · anualidad ' + (r.anualidad || p.anualidad) + '. Metodología de plagas y enfermedades forestales CONAFOR.') +
    '<form data-form="sanidad" data-edit="' + (edit ? esc(rec.id) : '') + '" data-id="' + esc(r.id) + '" data-predio="' + esc(p.id) + '">' +
      '<div class="field-row three">' +
        '<label class="field"><span>Fecha</span><input name="san_fecha" type="date" value="' + esc(fechaVal) + '" required></label>' +
        '<label class="field"><span>Hora</span><input name="san_hora" type="time" value="' + esc(horaVal) + '"></label>' +
        '<label class="field"><span>Técnico / brigada</span><input name="san_tecnico" maxlength="100" placeholder="Nombre o brigada" value="' + esc(rec ? rec.tecnico : '') + '"></label>' +
      '</div>' +
      '<div class="form-sub">Ubicación del sitio</div>' +
      '<div class="field-row three">' +
        '<label class="field"><span>Latitud</span><input name="san_lat" inputmode="decimal" type="number" step="any" placeholder="29.241144" value="' + esc(rec && rec.lat != null ? rec.lat : '') + '"></label>' +
        '<label class="field"><span>Longitud</span><input name="san_lng" inputmode="decimal" type="number" step="any" placeholder="-108.173278" value="' + esc(rec && rec.lng != null ? rec.lng : '') + '"></label>' +
        '<label class="field"><span>Altitud (m)</span><input name="san_altitud" inputmode="decimal" type="number" step="any" placeholder="2200" value="' + esc(rec && rec.altitud != null ? rec.altitud : '') + '"></label>' +
      '</div>' +
      '<input type="hidden" name="san_acc" value="' + esc(rec && rec.acc != null ? rec.acc : '') + '">' +
      '<div class="bio-gps-row">' +
        '<button type="button" class="btn small" data-action="sanidad-use-gps">' + ICON.target + ' Usar mi ubicación</button>' +
        '<button type="button" class="btn small" data-action="sanidad-clear-gps">Quitar</button>' +
      '</div>' +
      '<p class="hint-text bio-gps-info" id="san-gps-info">La coordenada es opcional; usa el GPS del dispositivo o escríbela.</p>' +
      '<div class="form-sub">Agente, hospedante y daño</div>' +
      '<div class="field-row">' +
        '<label class="field"><span>Categoría</span><select name="san_categoria" id="san-categoria">' + opt(SANIDAD_CATEGORIAS, rec ? rec.categoria : '', 'Según el agente') + '</select></label>' +
        '<label class="field"><span>Agente</span><select name="san_agente" id="san-agente">' + opt(SANIDAD_AGENTES, rec ? rec.agente : '', 'Selecciona el agente') + '</select></label>' +
      '</div>' +
      '<label class="field"><span>Nombre común o científico del agente</span><input name="san_nombre_agente" maxlength="120" list="san-agentes-list" placeholder="Ej. Dendroctonus spp. (descortezador del pino)" value="' + esc(rec ? rec.nombreAgente : '') + '"></label>' +
      '<datalist id="san-agentes-list">' + datalistAgentes + '</datalist>' +
      '<div class="field-row three">' +
        '<label class="field"><span>Especie afectada (hospedante)</span><input name="san_especie_afectada" maxlength="80" list="san-hospedantes-list" placeholder="Ej. Pinus spp." value="' + esc(rec ? rec.especieAfectada : '') + '"></label>' +
        '<label class="field"><span>Estrato</span><select name="san_estrato">' + opt(SANIDAD_ESTRATOS, rec ? rec.estrato : '', 'Selecciona…') + '</select></label>' +
        '<label class="field"><span>Distribución del daño</span><select name="san_distribucion">' + opt(SANIDAD_DISTRIBUCIONES, rec ? rec.distribucion : '', 'Selecciona…') + '</select></label>' +
      '</div>' +
      '<datalist id="san-hospedantes-list">' + datalistHosp + '</datalist>' +
      '<div class="form-sub">Metodología de muestreo CONAFOR</div>' +
      '<label class="field"><span>Metodología aplicada</span><select name="san_metodologia">' + opt(SANIDAD_METODOLOGIAS, rec ? rec.metodologia : '', 'Selecciona la metodología') + '</select></label>' +
      '<div class="field-row three">' +
        '<label class="field"><span>Sitios / parcelas</span><input name="san_sitios" type="number" min="0" step="1" inputmode="numeric" value="' + esc(rec && rec.sitios != null ? rec.sitios : '') + '"></label>' +
        '<label class="field"><span>Tipo de sitio</span><select name="san_sitio_tipo">' + opt(SANIDAD_SITIO_TIPOS, rec ? rec.sitioTipo : '', 'Selecciona…') + '</select></label>' +
        '<label class="field"><span>Radio / tamaño (m)</span><input name="san_sitio_radio_m" type="number" min="0" step="0.1" inputmode="decimal" value="' + esc(rec && rec.sitioRadioM != null ? rec.sitioRadioM : '') + '"></label>' +
      '</div>' +
      '<div class="field-row three">' +
        '<label class="field"><span>Árboles evaluados</span><input name="san_arboles_evaluados" type="number" min="0" step="1" inputmode="numeric" value="' + esc(rec && rec.arbolesEvaluados != null ? rec.arbolesEvaluados : '') + '"></label>' +
        '<label class="field"><span>Árboles afectados</span><input name="san_arboles_afectados" type="number" min="0" step="1" inputmode="numeric" value="' + esc(rec && rec.arbolesAfectados != null ? rec.arbolesAfectados : '') + '"></label>' +
        '<div class="field"><span>Incidencia calculada</span><strong class="san-incidencia" id="san-incidencia">' + (rec && rec.incidenciaPct != null ? fmt(rec.incidenciaPct, 1) + ' %' : '—') + '</strong></div>' +
      '</div>' +
      '<div class="field-row three">' +
        '<label class="field"><span>Superficie afectada (ha)</span><input name="san_superficie_afectada_ha" type="number" min="0" step="0.01" inputmode="decimal" value="' + esc(rec && rec.superficieAfectadaHa != null ? rec.superficieAfectadaHa : '') + '"></label>' +
        '<label class="field"><span>Severidad</span><select name="san_severidad">' + opt(SANIDAD_SEVERIDADES, rec ? rec.severidad : '', 'Selecciona…') + '</select></label>' +
        '<label class="field"><span>Defoliación (%)</span><input name="san_defoliacion_pct" type="number" min="0" max="100" step="1" inputmode="numeric" value="' + esc(rec && rec.defoliacionPct != null ? rec.defoliacionPct : '') + '"></label>' +
      '</div>' +
      '<div class="form-sub">Signos y síntomas observados</div>' +
      '<div class="san-checks">' + Object.keys(SANIDAD_SINTOMAS).map((k) => check(k, SANIDAD_SINTOMAS[k])).join('') + '</div>' +
      '<div class="field-row">' +
        '<label class="field"><span>Evidencia del agente</span><select name="san_evidencia">' + opt(SANIDAD_EVIDENCIA, rec ? rec.evidencia : '', 'Selecciona…') + '</select></label>' +
        '<label class="field"><span>Colecta de espécimen</span><select name="san_especimen">' + opt(SANIDAD_ESPECIMEN, rec ? rec.especimen : '', 'Selecciona…') + '</select></label>' +
      '</div>' +
      '<div class="form-sub">Acción recomendada y notas</div>' +
      '<label class="field"><span>Acción principal</span><select name="san_accion">' + opt(SANIDAD_ACCIONES, rec ? rec.accion : '', 'Selecciona…') + '</select></label>' +
      '<label class="field"><span>Recomendaciones (opcional)</span><textarea name="san_recomendaciones" rows="2" placeholder="Prácticas de saneamiento, monitoreo o control sugeridas">' + esc(rec ? rec.recomendaciones : '') + '</textarea></label>' +
      '<label class="field"><span>Observaciones (opcional)</span><textarea name="san_observaciones" rows="2" placeholder="Notas del sitio, rodal o condiciones del daño">' + esc(rec ? rec.observaciones : '') + '</textarea></label>' +
      evidencePhotoFieldHTML('sanidad', 'Fotografía de evidencia', rec ? rec.foto : '', 'Adjunta una fotografía del daño, signos o síntomas observados en campo.') +
      '<div class="sheet-actions">' +
        '<button type="button" class="btn" data-action="close-sheet">Cancelar</button>' +
        '<button type="submit" class="btn primary">' + (edit ? 'Guardar cambios' : 'Guardar ficha') + '</button>' +
      '</div>' +
    '</form>'
  );
  const form = $('#sheet form[data-form="sanidad"]');
  if (form) updateSanidadFormCalc(form);
}

function sanidadExportCsv(predioId, rodalId) {
  const p = getPredio(predioId);
  const r = p && (p.rodales || []).find((x) => x.id === rodalId);
  if (!p || !r) return;
  const list = (r.sanidad || []).slice().sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
  if (!list.length) { toast('No hay fichas de sanidad para exportar'); return; }
  const head = 'predio,rodal,anualidad,fecha,hora,tecnico,categoria,agente,nombre_agente,especie_afectada,estrato,metodologia,sitios,sitio_tipo,sitio_radio_m,arboles_evaluados,arboles_afectados,incidencia_pct,superficie_afectada_ha,severidad,defoliacion_pct,distribucion,sintomas,evidencia,especimen,accion,recomendaciones,observaciones,lat,lng,precision_m,altitud,foto_evidencia\n';
  const rows = list.map((s) => {
    const d = new Date(s.fecha);
    return [
      q(p.nombre), q(r.numero), r.anualidad || p.anualidad || '',
      isNaN(d) ? '' : d.toISOString(), s.hora || '', q(s.tecnico),
      q(SANIDAD_CATEGORIAS[s.categoria] || s.categoria || ''), q(SANIDAD_AGENTES[s.agente] || s.agente || ''), q(s.nombreAgente),
      q(s.especieAfectada), q(SANIDAD_ESTRATOS[s.estrato] || s.estrato || ''),
      q(SANIDAD_METODOLOGIAS[s.metodologia] || s.metodologia || ''),
      s.sitios != null ? s.sitios : '', q(SANIDAD_SITIO_TIPOS[s.sitioTipo] || s.sitioTipo || ''), s.sitioRadioM != null ? s.sitioRadioM : '',
      s.arbolesEvaluados != null ? s.arbolesEvaluados : '', s.arbolesAfectados != null ? s.arbolesAfectados : '',
      s.incidenciaPct != null ? s.incidenciaPct : '', s.superficieAfectadaHa != null ? s.superficieAfectadaHa : '',
      q(SANIDAD_SEVERIDADES[s.severidad] || s.severidad || ''), s.defoliacionPct != null ? s.defoliacionPct : '',
      q(SANIDAD_DISTRIBUCIONES[s.distribucion] || s.distribucion || ''),
      q((s.sintomas || []).map((k) => SANIDAD_SINTOMAS[k] || k).join('; ')),
      q(SANIDAD_EVIDENCIA[s.evidencia] || s.evidencia || ''), q(SANIDAD_ESPECIMEN[s.especimen] || s.especimen || ''),
      q(SANIDAD_ACCIONES[s.accion] || s.accion || ''), q(s.recomendaciones), q(s.observaciones),
      s.lat != null ? s.lat : '', s.lng != null ? s.lng : '', s.acc != null ? s.acc : '', s.altitud != null ? s.altitud : '',
      s.foto ? 'sí' : ''
    ].join(',');
  });
  download('sanidad_forestal_rodal_' + r.numero + '.csv', head + rows.join('\n'), 'text/csv;charset=utf-8');
  toast(list.length + ' ficha(s) de sanidad exportadas');
}

function revertSheet(p, r, s) {
  const scope = ui.verTodos ? null : r.activoMarqueo;
  let last = null;
  for (let i = (r.marcas || []).length - 1; i >= 0; i--) {
    if (!scope || r.marcas[i].marqueoId === scope) { last = r.marcas[i]; break; }
  }
  if (!last) return;
  const g = grupoById(last.grupo);
  const mq = marqueoById(r, last.marqueoId);
  openSheet(
    sheetHead('Revertir último marqueo', 'Se eliminará la última marca del rodal ' + r.numero + (mq ? ' en “' + esc(mq.nombre) + '”' : '') + '.') +
    '<div class="card" style="margin:0 0 16px;box-shadow:none">' +
      '<div class="kv"><span>Grupo</span><strong>' + esc(g.nombre) + '</strong></div>' +
      '<div class="kv"><span>Diámetro</span><strong>' + last.diametro + ' cm</strong></div>' +
      '<div class="kv"><span>Altura</span><strong>' + last.altura + ' m</strong></div>' +
      '<div class="kv"><span>Volumen</span><strong>' + fmt(last.vol, 3) + ' m³</strong></div>' +
      '<div class="kv"><span>Marcador</span><strong>' + esc(last.marcador || '—') + '</strong></div>' +
    '</div>' +
    '<div class="sheet-actions">' +
      '<button class="btn" data-action="close-sheet">Cancelar</button>' +
      '<button class="btn danger" data-action="confirm-revert" data-id="' + r.id + '" data-predio="' + p.id + '">Revertir marca</button>' +
    '</div>'
  );
}

/* =====================================================================
   Módulo geográfico: mapa, GPS, KML/SHP y satélite sin conexión
   ===================================================================== */

const TILE_CACHE = 'rodal-tiles-v1';
const TILE_SEED_KEY = 'rodal.tiles.seeded.v2';
const MAP_PREF_KEY = 'rodal.map.base';
const TILE_EST_BYTES = 26 * 1024;      // tamaño medio de una tesela JPEG de Esri
const TILE_HARD_MAX = 150000;           // tope de seguridad por descarga
let wakeLock = null;

const BASES = {
  sat: {
    nombre: 'Satélite',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Imágenes © Esri, Maxar, Earthstar Geographics',
    maxZoom: 19
  },
  calles: {
    nombre: 'Calles',
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '© OpenStreetMap',
    maxZoom: 19
  },
  terreno: {
    nombre: 'Terreno',
    url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
    attribution: '© OpenTopoMap (CC-BY-SA)',
    maxZoom: 17,
    subdomains: 'abc'
  }
};

const ZOOM_SETS = {
  rapido: { min: 14, max: 16, nombre: 'Rápido · z14–16' },
  detalle: { min: 15, max: 17, nombre: 'Detalle · z15–17' },
  maximo: { min: 16, max: 18, nombre: 'Máximo · z16–18' }
};

const gps = { watchId: null, active: false, pos: null, error: null, insideId: null, centered: false };
let mapState = null;
let drawState = null;
let tileJob = null;
let geoFiles = [];
let geoDraft = null;
let showTreeMarkers = false;

function countGeoref(predioId) {
  let n = 0;
  for (const p of visiblePredios()) {
    if (predioId && p.id !== predioId) continue;
    for (const r of p.rodales || []) if (r.geometria) n++;
  }
  return n;
}

function collectRodales(predioId) {
  const out = [];
  for (const p of visiblePredios()) {
    if (predioId && p.id !== predioId) continue;
    for (const r of p.rodales || []) if (r.geometria) out.push({ p, r });
  }
  return out;
}

/* Selección efectiva de los filtros de Predio y Rodal del mapa. En el mapa de un
   predio (route.predioId) el predio es fijo; en el mapa principal se filtra por
   ui.mapPredio y luego por un rodal de ese predio. */
function mapFilterContext() {
  const fixed = route && route.name === 'mapa' && route.predioId ? route.predioId : '';
  const selected = ui.mapPredio && getPredio(ui.mapPredio) ? ui.mapPredio : '';
  const pid = fixed || selected;
  let rid = ui.mapRodal || '';
  if (rid) {
    const owner = visiblePredios().find((p) => (p.rodales || []).some((r) => r.id === rid));
    if (!owner || (pid && owner.id !== pid)) rid = '';
  }
  return { fixed, pid, rid };
}

function mapRodalesOfPredio(p) {
  return ((p && p.rodales) || []).filter((r) => r.geometria).slice().sort((a, b) => {
    if (Number(a.anualidad) !== Number(b.anualidad)) return Number(b.anualidad) - Number(a.anualidad);
    return String(a.numero).localeCompare(String(b.numero), 'es', { numeric: true });
  });
}

function mapPredioOptionsHTML(fixedPid, selectedPid) {
  if (fixedPid) {
    const p = getPredio(fixedPid);
    return '<option value="' + esc(fixedPid) + '" selected>' + esc(p ? p.nombre : 'Predio') + '</option>';
  }
  const opts = ['<option value="">Todos los predios</option>'];
  for (const p of visiblePredios()) {
    const n = mapRodalesOfPredio(p).length;
    opts.push('<option value="' + esc(p.id) + '"' + (p.id === selectedPid ? ' selected' : '') + '>' +
      esc(p.nombre) + (n ? ' · ' + n + ' rodal' + (n === 1 ? '' : 'es') : ' · sin rodales en el mapa') + '</option>');
  }
  return opts.join('');
}

function mapRodalLabel(r) {
  return 'Rodal ' + r.numero + (r.nombre ? ' · ' + r.nombre : '') + (num(r.anualidad) > 0 ? ' · ' + r.anualidad : '');
}

function mapRodalOptionsHTML(pid, selectedRid, year) {
  const y = num(year);
  const inYear = (p) => mapRodalesOfPredio(p).filter((r) => !y || num(r.anualidad) === y);
  const opts = ['<option value="">' + (pid ? 'Todos los rodales del predio' + (y ? ' · ' + y : '') : 'Todos los rodales' + (y ? ' · ' + y : '')) + '</option>'];
  if (pid) {
    const p = getPredio(pid);
    const list = inYear(p);
    for (const r of list) opts.push('<option value="' + esc(r.id) + '"' + (r.id === selectedRid ? ' selected' : '') + '>' + esc(mapRodalLabel(r)) + '</option>');
    if (!list.length) opts.push('<option value="" disabled>' + (y ? 'Sin rodales en la anualidad ' + y : 'Sin rodales georreferenciados') + '</option>');
    return opts.join('');
  }
  for (const p of visiblePredios()) {
    const list = inYear(p);
    if (!list.length) continue;
    opts.push('<optgroup label="' + esc(p.nombre) + '">');
    for (const r of list) opts.push('<option value="' + esc(r.id) + '"' + (r.id === selectedRid ? ' selected' : '') + '>' + esc(mapRodalLabel(r)) + '</option>');
    opts.push('</optgroup>');
  }
  return opts.join('');
}

function mapVisibleRodales() {
  const all = collectRodales(route.predioId);
  const mf = mapFilterContext();
  const visible = all.filter(({ p, r }) =>
    (!mf.pid || p.id === mf.pid) && (!mf.rid || r.id === mf.rid) && rodalMatchesFilters(r)
  );
  return { all, visible, mf };
}

function mapRodalOwner(rodalId) {
  if (!rodalId) return null;
  for (const p of visiblePredios()) {
    const r = (p.rodales || []).find((x) => x.id === rodalId);
    if (r) return { p, r };
  }
  return null;
}

function boundsOfRodales(items) {
  let s = 90, w = 180, n = -90, e = -180;
  for (const { r } of items) {
    const b = geometryBounds(r.geometria);
    if (!b) continue;
    s = Math.min(s, b.south); w = Math.min(w, b.west);
    n = Math.max(n, b.north); e = Math.max(e, b.east);
  }
  return s <= n ? { south: s, west: w, north: n, east: e } : null;
}

function topbarMapa() {
  const auth = route.authId ? autorizacionById(route.authId) : null;
  if (auth) {
    const geom = authGeometry(auth);
    return '<button class="icon-btn ghost" data-action="open-autorizacion" data-id="' + auth.id + '" aria-label="Volver">' + ICON.back + '</button>' +
      '<div class="titles"><h1>' + esc(auth.predio || 'Polígono autorizado') + '</h1>' +
      '<p>Polígono autorizado · ' + (auth.vertices || []).length + ' vértices' + (geom ? ' · ' + fmt(authAreaHa(auth), 2) + ' ha' : '') + '</p></div>' +
      (geom
        ? '<button class="icon-btn" data-action="auth-kml" data-id="' + auth.id + '" aria-label="Descargar KML">' + ICON.down + '</button>'
        : '<button class="icon-btn" data-action="auth-tiles" data-id="' + auth.id + '" aria-label="Descargar mapas">' + ICON.sat + '</button>');
  }
  const p = route.predioId ? getPredio(route.predioId) : null;
  const n = countGeoref(p ? p.id : null);
  const back = p
    ? '<button class="icon-btn ghost" data-action="nav-predio" data-id="' + p.id + '" aria-label="Volver">' + ICON.back + '</button>'
    : '<button class="icon-btn ghost" data-action="nav-predios" aria-label="Volver">' + ICON.back + '</button>';
  return back +
    '<div class="titles"><h1>' + (p ? esc(p.nombre) : 'Mapa') + '</h1>' +
    '<p>' + n + ' rodales georreferenciados' + (p && p.municipio ? ' · ' + esc(p.municipio) : '') + '</p></div>' +
    (p && (p.rodales || []).length
      ? '<button class="icon-btn" data-action="open-anualidades-sheet" data-predio="' + esc(p.id) + '" aria-label="Resumen por anualidad" title="Resumen por anualidad">' + ICON.book + '</button>'
      : '') +
    '<button class="icon-btn" data-action="map-layers" aria-label="Capas">' + ICON.layers + '</button>';
}

function viewMapa() {
  const auth = route.authId ? autorizacionById(route.authId) : null;
  const predioLimit = !auth && route.predioId ? getPredio(route.predioId) : null;
  const legend = auth
    ? '<span><i style="background:#0e7490"></i> Polígono autorizado</span>' +
      '<span><i style="background:#b08d3c"></i> Vértices del oficio</span>'
    : (predioLimit && predioLimit.geometria ? '<span><i style="background:#1d4ed8"></i> Límite del predio</span>' : '') +
      '<span><i style="background:#2f7d4f"></i> &lt;80 %</span>' +
      '<span><i style="background:#c98a2e"></i> 80–100 %</span>' +
      '<span><i style="background:#b3261e"></i> &gt;100 %</span>';
  let filterBar = '';
  if (!auth) {
    const mf = mapFilterContext();
    const years = new Set();
    const yearList = [];
    if (predioLimit) yearList.push(predioLimit);
    else if (mf.pid) { const pp = getPredio(mf.pid); if (pp) yearList.push(pp); }
    if (yearList.length) {
      for (const p of yearList) for (const y of predioYearKeys(p)) years.add(y);
    } else {
      for (const p of visiblePredios()) for (const r of p.rodales || []) if (r.anualidad) years.add(num(r.anualidad));
    }
    const yList = Array.from(years).filter(Boolean).sort((a, b) => b - a);
    if (ui.rodalYear) yList.push(num(ui.rodalYear));
    const uniqYears = Array.from(new Set(yList)).sort((a, b) => b - a);
    filterBar = '<div class="map-filters' + (ui.mapFiltersOpen ? ' open' : '') + '" id="map-filters" role="search" aria-label="Filtrar rodales en el mapa">' +
      '<button type="button" class="map-filter-toggle" data-action="map-filters-toggle" aria-expanded="' + (ui.mapFiltersOpen ? 'true' : 'false') + '" aria-controls="map-filter-panel">' +
        '<span class="map-filter-ico" aria-hidden="true">' + ICON.filter + '</span>' +
        '<span class="map-filter-label">Filtros</span>' +
        '<span class="map-filter-count" id="map-filter-count"></span>' +
        '<span class="map-filter-chev" aria-hidden="true">' + ICON.chev + '</span>' +
      '</button>' +
      '<div class="map-filter-panel" id="map-filter-panel"' + (ui.mapFiltersOpen ? '' : ' hidden') + '>' +
        '<div class="map-filter-stack">' +
          '<label class="field compact"><span>Predio</span><select id="map-predio-filter"' + (mf.fixed ? ' disabled' : '') + '>' +
            mapPredioOptionsHTML(mf.fixed, mf.pid) +
          '</select></label>' +
          '<label class="field compact"><span>Anualidad</span><select id="map-rodal-year">' +
            '<option value="">Todas</option>' +
            uniqYears.map((y) => '<option value="' + y + '"' + (String(ui.rodalYear) === String(y) ? ' selected' : '') + '>' + y + '</option>').join('') +
          '</select></label>' +
          '<label class="field compact"><span>Rodal</span><select id="map-rodal-filter">' +
            mapRodalOptionsHTML(mf.pid, mf.rid, ui.rodalYear) +
          '</select></label>' +
        '</div>' +
        '<div class="map-filter-row one">' +
          '<label class="field compact"><span>Estado</span><select id="map-rodal-status">' +
            '<option value="all"' + (ui.rodalStatus === 'all' ? ' selected' : '') + '>Todos</option>' +
            '<option value="con"' + (ui.rodalStatus === 'con' ? ' selected' : '') + '>Con marcas</option>' +
            '<option value="sin"' + (ui.rodalStatus === 'sin' ? ' selected' : '') + '>Sin marcas</option>' +
            '<option value="sobre"' + (ui.rodalStatus === 'sobre' ? ' selected' : '') + '>Cupo excedido</option>' +
          '</select></label>' +
        '</div>' +
        '<label class="search-field map-search"><span aria-hidden="true">' + ICON.search + '</span>' +
          '<input id="map-rodal-search" type="search" inputmode="search" placeholder="Buscar rodal por número…" value="' + esc(ui.rodalQuery) + '" aria-label="Buscar rodal en el mapa"></label>' +
        '<div class="map-filter-foot">' +
          '<span class="map-filter-detail" id="map-filter-detail"></span>' +
        '</div>' +
        '<div class="map-filter-actions">' +
          '<button type="button" class="btn small" id="map-filter-clear" data-action="map-filters-clear">Limpiar</button>' +
          '<button type="button" class="btn small primary" data-action="map-filters-close">Listo</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  }
  return '<div class="map-shell">' +
    '<div id="map" class="map-canvas" aria-label="' + (auth ? 'Polígono autorizado' : 'Mapa de rodales') + '"></div>' +
    filterBar +
    '<div class="map-legend">' + legend + '</div>' +
    '<div class="map-tools">' +
      (auth
        ? '<button class="map-fab" data-action="auth-kml" data-id="' + auth.id + '" aria-label="Descargar KML del polígono">' + ICON.down + '</button>' +
          '<button class="map-fab" data-action="map-download" aria-label="Descargar mapa sin conexión">' + ICON.sat + '</button>'
        : '<button class="map-fab" data-action="map-draw" aria-label="Dibujar polígono de rodal">' + ICON.draw + '</button>' +
          '<button class="map-fab" data-action="map-import" aria-label="Importar KML o shapefile">' + ICON.upload + '</button>' +
          '<button class="map-fab" data-action="map-download" aria-label="Descargar mapa sin conexión">' + ICON.sat + '</button>') +
      '<button class="map-fab" id="gps-fab" data-action="gps-toggle" aria-label="Activar GPS">' + ICON.target + '</button>' +
    '</div>' +
    '<div class="gps-card" id="gps-card"></div>' +
    '<div class="draw-bar" id="draw-bar" hidden>' +
      '<div class="draw-info"><b>Dibujar rodal</b><span id="draw-count">Toca el mapa para agregar vértices</span></div>' +
      '<div class="draw-actions">' +
        '<button class="btn small" data-action="draw-undo">Deshacer</button>' +
        '<button class="btn small" data-action="draw-cancel">Cancelar</button>' +
        '<button class="btn small primary" data-action="draw-save">Guardar</button>' +
      '</div>' +
    '</div>' +
  '</div>';
}

function destroyMap() {
  if (mapState && mapState.map) {
    const m = mapState.map;
    /* Cierra la animación de zoom antes de desmontar el mapa: si el usuario
       sale durante un zoom animado, Leaflet intenta mover un pane ya eliminado. */
    try { if (m._animatingZoom) m._onZoomTransitionEnd(); } catch (e) {}
    try { m.remove(); } catch (e) {}
  }
  mapState = null;
}

function mountMap() {
  destroyMap();
  const el = $('#map');
  if (!el) return;
  if (!window.L) {
    el.innerHTML = '<div class="map-error">No se pudo cargar el motor de mapas.</div>';
    return;
  }
  const map = L.map(el, {
    zoomControl: false,
    attributionControl: true,
    minZoom: 4,
    maxZoom: 19,
    zoomSnap: 0.5,
    preferCanvas: false
  });
  mapState = {
    map,
    rodalLayers: new Map(),
    authLayer: null,
    predioLimitLayer: null,
    baseLayer: null,
    baseId: null,
    gpsMarker: null,
    gpsAccuracy: null,
    drawLayer: null,
    markersLayer: null,
    markersOn: showTreeMarkers,
    fitDone: false
  };
  L.control.zoom({ position: 'topright' }).addTo(map);
  L.control.scale({ position: 'bottomleft', imperial: false, maxWidth: 100 }).addTo(map);
  map.on('click', () => { if (ui.mapFiltersOpen) setMapFiltersOpen(false); });
  setBaseLayer(localStorage.getItem(MAP_PREF_KEY) || 'sat', true);
  renderRodalLayers();
  fitMap();
  renderAuthLayer();
  renderPredioLimitLayer();
  renderTreeMarkers();
  restoreGps();
  renderMapRoute();
  bindDraw();
  if (route.draw && route.rodalId) {
    drawState = { predioId: route.predioId, rodalId: route.rodalId, points: [] };
    delete route.draw;
    updateDrawLayer();
    setTimeout(() => toast('Toca el mapa para dibujar el polígono del rodal'), 350);
  }
  updateGpsCard();
  updateGpsUi();
  setTimeout(() => { try { map.invalidateSize(); } catch (e) {} }, 120);
}

function setBaseLayer(id, initial) {
  if (!mapState || !mapState.map) return;
  const key = BASES[id] ? id : 'sat';
  const base = BASES[key];
  if (mapState.baseLayer) mapState.map.removeLayer(mapState.baseLayer);
  const opts = { maxZoom: base.maxZoom, attribution: base.attribution };
  if (base.subdomains) opts.subdomains = base.subdomains;
  mapState.baseLayer = L.tileLayer(base.url, opts).addTo(mapState.map);
  mapState.baseId = key;
  try { localStorage.setItem(MAP_PREF_KEY, key); } catch (e) {}
  if (!initial) toast('Capa: ' + base.nombre);
}

function styleFor(r, active) {
  if (!rodalProgramado(r)) {
    return {
      color: '#8b9490',
      weight: active ? 4 : 2,
      opacity: 0.95,
      dashArray: '6 5',
      fillColor: '#8b9490',
      fillOpacity: active ? 0.18 : 0.08
    };
  }
  const s = stats(r);
  const color = s.aut > 0 && s.vol > s.aut ? '#b3261e' : s.pct >= 0.8 ? '#c98a2e' : s.vol > 0 ? '#2f7d4f' : '#4f7d66';
  return {
    color,
    weight: active ? 4 : 2,
    opacity: 1,
    fillColor: color,
    fillOpacity: active ? 0.34 : 0.16
  };
}

/* El GPS está activo y la posición cae dentro del polígono de este rodal. */
function gpsInsideRodal(r) {
  if (!r || !r.geometria || !gps.active || !gps.pos) return false;
  return pointInGeometry(gps.pos.lng, gps.pos.lat, r.geometria);
}

/* Botón Abrir marqueo del popup: solo se habilita con el GPS dentro del rodal. */
function popupGpsGateInner(p, r) {
  const inside = gpsInsideRodal(r);
  return '<button class="btn primary small block" style="margin-top:10px" data-action="open-rodal" data-require-gps="1" data-id="' + r.id + '" data-predio="' + p.id + '"' +
    (inside ? '' : ' disabled aria-disabled="true"') + '>Abrir marqueo</button>' +
    (inside
      ? '<p class="pop-gps-help ok">GPS dentro del rodal: marqueo habilitado.</p>'
      : '<p class="pop-gps-help">Activa el GPS y ubícate dentro del rodal para habilitar el marqueo.</p>');
}

function popupGpsGateHTML(p, r) {
  return '<div class="pop-gps-gate" data-rodal-gps="' + esc(r.id) + '" data-predio="' + esc(p.id) + '" data-gps-state="' + (gpsInsideRodal(r) ? 'on' : 'off') + '">' +
    popupGpsGateInner(p, r) + '</div>';
}

/* Actualiza en vivo los botones de los popups abiertos cuando cambia el GPS. */
function refreshRodalGpsGates() {
  document.querySelectorAll('.pop-gps-gate[data-rodal-gps]').forEach((gate) => {
    const p = getPredio(gate.dataset.predio);
    const r = p && (p.rodales || []).find((x) => x.id === gate.dataset.rodalGps);
    if (!p || !r) return;
    const state = gpsInsideRodal(r) ? 'on' : 'off';
    if (gate.dataset.gpsState === state) return;
    gate.dataset.gpsState = state;
    gate.innerHTML = popupGpsGateInner(p, r);
  });
}

function popupHTML(p, r) {
  const s = stats(r);
  const tratInfo = manejoTratamientoInfo(r && r.tratamientoSilvicola);
  const tratPopup = tratInfo ? tratInfo.nombre : 'Sin especificar';
  if (!rodalProgramado(r)) {
    return '<div class="map-pop">' +
      '<div class="pop-kicker">' + esc(p.nombre) + '</div>' +
      '<h3>Rodal ' + esc(r.numero) + '</h3>' +
      '<div class="pop-noprog"><span aria-hidden="true">' + ICON.info + '</span><b>No programado para aprovechamiento</b></div>' +
      '<div class="pop-row"><span>Superficie</span><b>' + fmt(r.superficieHa, 2) + ' ha</b></div>' +
      '<div class="pop-row"><span>Anualidad</span><b>' + (num(r.anualidad) > 0 ? esc(r.anualidad) : 'Sin asignar') + '</b></div>' +
      '<div class="pop-row pop-trat"><span>Tratamiento silvícola</span><b data-pop-tratamiento>' + esc(tratPopup) + '</b></div>' +
      '<div class="pop-row"><span>Volumen autorizado</span><b>' + fmt(s.aut, 2) + ' m³</b></div>' +
      (s.exist ? '<div class="pop-row"><span>Existencias reales</span><b>' + fmt(s.exist, 0) + ' m³</b></div>' : '') +
      '<p class="pop-noprog-help">Solo visualización: no permite capturar marqueo.</p>' +
      '<button class="btn small block" style="margin-top:10px" data-action="open-rodal" data-id="' + r.id + '" data-predio="' + p.id + '">Ver rodal</button>' +
      '</div>';
  }
  const grupos = db.config.grupos.map((g) => {
    const st = s.byGrupo[g.id] || { vol: 0, aut: 0, n: 0 };
    if (!st.aut && !st.n) return '';
    return '<div class="pop-row"><span><i class="dot" style="background:' + g.color + '"></i>' + esc(g.nombre) + '</span>' +
      '<b>' + fmt(st.vol, 1) + ' / ' + fmt(st.aut, 0) + ' m³</b></div>';
  }).join('');
  return '<div class="map-pop">' +
    '<div class="pop-kicker">' + esc(p.nombre) + '</div>' +
    '<h3>Rodal ' + esc(r.numero) + '</h3>' +
    '<div class="pop-metrics">' +
      '<div><b>' + fmt(s.vol, 1) + '</b><span>m³ marcados</span></div>' +
      '<div><b>' + fmt(s.aut, 0) + '</b><span>m³ autorizados</span></div>' +
      '<div><b>' + fmt(s.pct * 100, 1) + '%</b><span>avance</span></div>' +
    '</div>' +
    '<div class="pop-row"><span>Superficie</span><b>' + fmt(r.superficieHa, 2) + ' ha</b></div>' +
    '<div class="pop-row"><span>Intensidad</span><b>' + fmt(r.intensidad, 0) + ' %</b></div>' +
    '<div class="pop-row pop-trat"><span>Tratamiento silvícola</span><b data-pop-tratamiento>' + esc(tratPopup) + '</b></div>' +
    '<div class="pop-row"><span>Árboles</span><b>' + fmt(s.n) + '</b></div>' +
    grupos +
    popupGpsGateHTML(p, r) +
    '</div>';
}

function renderRodalLayers() {
  if (!mapState) return;
  for (const item of mapState.rodalLayers.values()) {
    try { mapState.map.removeLayer(item.layer); } catch (e) {}
  }
  mapState.rodalLayers.clear();
  const { all, visible, mf } = mapVisibleRodales();
  /* Los rodales no programados se dibujan primero para que los programados
     queden encima cuando dos polígonos se solapan en el mapa. Así un clic
     sobre el traslape abre el rodal programado y no el no programado. */
  const ordered = visible.slice().sort((a, b) =>
    Number(rodalProgramado(a.r)) - Number(rodalProgramado(b.r))
  );
  for (const { p, r } of ordered) {
    if (!r.geometria) continue;
    const layer = L.geoJSON(r.geometria, {
      style: () => styleFor(r, r.id === route.rodalId || r.id === route.rutaRodalId),
      bubblingMouseEvents: false
    });
    layer.bindTooltip('Rodal ' + esc(r.numero) + (rodalProgramado(r) ? '' : ' · No programado para aprovechamiento'), { sticky: true, direction: 'top', className: 'rodal-tip' });
    layer.bindPopup(popupHTML(p, r), { maxWidth: 310, minWidth: 230, className: 'rodal-pop', autoPan: true });
    layer.on('popupopen', (e) => {
      try { e.popup.setContent(popupHTML(p, r)); } catch (err) {}
      refreshRodalGpsGates();
    });
    layer.on('click', () => highlightRodal(r.id));
    layer.addTo(mapState.map);
    mapState.rodalLayers.set(r.id, { layer, p, r });
  }
  const count = $('#map-filter-count');
  if (count) {
    const total = all.length;
    const shown = visible.length;
    const predioFilter = !route.predioId && mf.pid;
    const active = !!(predioFilter || mf.rid || ui.rodalYear || ui.rodalStatus !== 'all' || normKey(ui.rodalQuery));
    const brief = active ? shown + ' de ' + total + ' rodales' : total + ' rodales';
    const bits = [];
    if (predioFilter) { const pp = getPredio(mf.pid); if (pp) bits.push('predio ' + pp.nombre); }
    if (mf.rid) { const own = mapRodalOwner(mf.rid); if (own) bits.push('rodal ' + own.r.numero + ' de ' + own.p.nombre); }
    if (ui.rodalYear) bits.push('anualidad ' + ui.rodalYear);
    if (ui.rodalStatus !== 'all') bits.push('estado ' + ({ con: 'con marcas', sin: 'sin marcas', sobre: 'cupo excedido' }[ui.rodalStatus] || ui.rodalStatus));
    if (normKey(ui.rodalQuery)) bits.push('búsqueda «' + ui.rodalQuery.trim() + '»');
    const full = active
      ? shown + ' de ' + total + ' rodales visibles' + (bits.length ? ' · ' + bits.join(' · ') : '')
      : total + ' rodales en el mapa';
    count.textContent = brief;
    const detail = $('#map-filter-detail');
    if (detail) detail.textContent = full;
    const filters = $('#map-filters');
    if (filters) {
      filters.classList.toggle('active', active);
      const toggle = $('.map-filter-toggle', filters);
      if (toggle) toggle.setAttribute('aria-label', 'Filtros: ' + full);
    }
    const clearBtn = $('#map-filter-clear');
    if (clearBtn) clearBtn.disabled = !active;
  }
}

function setMapFiltersOpen(open) {
  ui.mapFiltersOpen = !!open;
  const box = $('#map-filters');
  if (!box) return;
  box.classList.toggle('open', ui.mapFiltersOpen);
  const panel = $('#map-filter-panel', box);
  if (panel) panel.hidden = !ui.mapFiltersOpen;
  const toggle = $('.map-filter-toggle', box);
  if (toggle) toggle.setAttribute('aria-expanded', ui.mapFiltersOpen ? 'true' : 'false');
}

function refreshMapFilters() {
  if (route.name !== 'mapa' || !mapState) return;
  renderRodalLayers();
  fitMap();
  if (route.rodalId) {
    const item = mapState.rodalLayers.get(route.rodalId);
    if (item) {
      highlightRodal(route.rodalId);
      setTimeout(() => { try { item.layer.openPopup(); } catch (e) {} }, 260);
    }
  }
}
let mapFilterTimer = null;
function scheduleMapFilterRefresh() {
  if (mapFilterTimer) clearTimeout(mapFilterTimer);
  mapFilterTimer = setTimeout(() => {
    mapFilterTimer = null;
    refreshMapFilters();
  }, 260);
}

function highlightRodal(id) {
  if (!mapState) return;
  for (const [rid, item] of mapState.rodalLayers) {
    item.layer.setStyle(styleFor(item.r, rid === id));
  }
}

/* Polígono que viene en el oficio: se dibuja con trazo punteado y sus
   vértices numerados para revisar que la conversión UTM → WGS84 sea correcta. */
function renderAuthLayer() {
  if (!mapState || !route.authId) return;
  const a = autorizacionById(route.authId);
  const geom = authGeometry(a);
  if (!geom) return;
  const layer = L.geoJSON(geom, {
    style: () => ({ color: '#0e7490', weight: 3, dashArray: '7 5', fillColor: '#0e7490', fillOpacity: 0.14 }),
    bubblingMouseEvents: false
  });
  const ha = authAreaHa(a);
  layer.bindTooltip('Polígono autorizado · ' + fmt(ha, 2) + ' ha', { sticky: true, direction: 'top' });
  layer.bindPopup(
    '<div class="map-pop"><div class="pop-kicker">SEMARNAT · polígono autorizado</div>' +
    '<h3>' + esc(a.predio || 'Predio') + '</h3>' +
    '<div class="pop-row"><span>Superficie del polígono</span><b>' + fmt(ha, 2) + ' ha</b></div>' +
    '<div class="pop-row"><span>Oficio</span><b>' + esc(a.oficio || a.resolutivoId || '—') + '</b></div>' +
    '<div class="pop-row"><span>Vértices</span><b>' + (a.vertices || []).length + '</b></div>' +
    '<button class="btn primary small block" style="margin-top:10px" data-action="auth-kml" data-id="' + a.id + '">' + ICON.down + ' Descargar KML</button>' +
    '</div>',
    { maxWidth: 300, minWidth: 230 }
  );
  layer.addTo(mapState.map);
  mapState.authLayer = layer;
  for (const v of a.vertices || []) {
    const ll = /UTM/i.test(a.datum || '') || Math.abs(num(v.x)) > 1000
      ? utmToLatLng(v.x, v.y, a.zonaUtm || 13, false)
      : { lng: num(v.x), lat: num(v.y) };
    if (!ll) continue;
    L.circleMarker([ll.lat, ll.lng], {
      radius: 5, color: '#7a5f22', weight: 2, fillColor: '#e9d8a6', fillOpacity: 0.95
    }).bindTooltip('Vértice ' + v.n, { direction: 'top' }).addTo(mapState.map);
  }
}

/* Límite del predio: se dibuja como trazo continuo azul, distinto del
   punteado del polígono del oficio, y encuadra el mapa del predio. */
const PREDIO_LIMIT_COLOR = '#1d4ed8';

function renderPredioLimitLayer() {
  if (!mapState) return;
  if (mapState.predioLimitLayer) {
    try { mapState.map.removeLayer(mapState.predioLimitLayer); } catch (e) {}
    mapState.predioLimitLayer = null;
  }
  if (route.authId) return;
  const pid = route.predioId || (route.name === 'predio' ? route.id : '');
  const p = pid ? getPredio(pid) : null;
  if (!p) return;
  const geom = validGeometry(p.geometria);
  if (!geom) return;
  /* Si ya hay rodales cargados en el mapa, el límite del predio queda como
     referencia visual y no captura clics ni popup: al tocar se muestra el
     rodal. Solo muestra su propio popup cuando el predio aún no tiene rodales. */
  const soloReferencia = mapState.rodalLayers.size > 0;
  const layer = L.geoJSON(geom, {
    interactive: !soloReferencia,
    style: () => ({ color: PREDIO_LIMIT_COLOR, weight: 3.5, opacity: 0.95, fillColor: PREDIO_LIMIT_COLOR, fillOpacity: 0.06 }),
    bubblingMouseEvents: false
  });
  const ha = predioLimitAreaHa(p);
  const src = limiteFuenteLabel(p.limiteFuente || (authForPredio(p) ? 'oficio' : ''));
  if (!soloReferencia) {
    layer.bindTooltip('Límite del predio · ' + fmt(ha, 2) + ' ha', { sticky: true, direction: 'top' });
    layer.bindPopup(
      '<div class="map-pop"><div class="pop-kicker">Límite del predio</div>' +
      '<h3>' + esc(p.nombre) + '</h3>' +
      '<div class="pop-row"><span>Superficie</span><b>' + fmt(ha, 2) + ' ha</b></div>' +
      '<div class="pop-row"><span>Fuente</span><b>' + esc(src) + '</b></div>' +
      '</div>',
      { maxWidth: 300, minWidth: 230 }
    );
  }
  layer.addTo(mapState.map);
  mapState.predioLimitLayer = layer;
}

function fitMap() {
  if (!mapState || !mapState.map) return;
  /* Si el usuario cambia de filtro mientras el mapa aún se está animando,
     detenemos la animación anterior para que el nuevo encuadre sí se aplique. */
  try { if (mapState.map.stop) mapState.map.stop(); } catch (e) {}
  if (route.authId) {
    const a = autorizacionById(route.authId);
    const geom = authGeometry(a);
    if (geom) {
      const bounds = L.latLngBounds([]);
      for (const ring of geomLatLngs(geom)) for (const ll of ring) bounds.extend(ll);
      if (bounds.isValid()) {
        mapState.map.fitBounds(bounds, { padding: [28, 28], maxZoom: 17 });
        mapState.fitDone = true;
      }
      return;
    }
  }
  if (route.rutaRodalId) {
    const r = getRodal(route.predioId, route.rutaRodalId);
    if (r && r.geometria) {
      const b = L.latLngBounds([]);
      for (const ring of geomLatLngs(r.geometria)) for (const ll of ring) b.extend(ll);
      if (gps.active && gps.pos) b.extend([gps.pos.lat, gps.pos.lng]);
      if (b.isValid()) {
        mapState.map.fitBounds(b, { padding: [48, 48], maxZoom: 17 });
        mapState.fitDone = true;
      }
      highlightRodal(route.rutaRodalId);
      return;
    }
  }
  if (route.rodalId) {
    const r = getRodal(route.predioId, route.rodalId);
    if (r && r.geometria) {
      const b = L.latLngBounds([]);
      for (const ring of geomLatLngs(r.geometria)) for (const ll of ring) b.extend(ll);
      if (b.isValid()) {
        mapState.map.fitBounds(b, { padding: [48, 48], maxZoom: 17 });
        mapState.fitDone = true;
      }
      highlightRodal(route.rodalId);
      const item = mapState.rodalLayers.get(route.rodalId);
      if (item) setTimeout(() => { try { item.layer.openPopup(); } catch (e) {} }, 380);
      return;
    }
  }
  const { visible: items } = mapVisibleRodales();
  const bounds = L.latLngBounds([]);
  const pFit = route.predioId ? getPredio(route.predioId) : null;
  for (const { r } of items) {
    for (const ring of geomLatLngs(r.geometria)) for (const ll of ring) bounds.extend(ll);
  }
  if (bounds.isValid()) {
    mapState.map.fitBounds(bounds, { padding: [28, 28], maxZoom: items.length === 1 ? 17 : 16 });
    mapState.fitDone = true;
  } else if (pFit && pFit.geometria) {
    for (const ring of geomLatLngs(pFit.geometria)) for (const ll of ring) bounds.extend(ll);
    if (bounds.isValid()) {
      mapState.map.fitBounds(bounds, { padding: [28, 28], maxZoom: 16 });
      mapState.fitDone = true;
    }
  } else if (!mapState.fitDone) {
    if (gps.pos) mapState.map.setView([gps.pos.lat, gps.pos.lng], 16);
    else mapState.map.setView([28.6, -106.5], 6);
  }
  if (route.rodalId) {
    const item = mapState.rodalLayers.get(route.rodalId);
    if (item) {
      highlightRodal(route.rodalId);
      setTimeout(() => { try { item.layer.openPopup(); } catch (e) {} }, 380);
    }
  }
}

function mapFitAll() {
  if (!mapState) return;
  const bounds = L.latLngBounds([]);
  if (mapState.predioLimitLayer) {
    try { bounds.extend(mapState.predioLimitLayer.getBounds()); } catch (e) {}
  }
  for (const { layer } of mapState.rodalLayers.values()) {
    try { bounds.extend(layer.getBounds()); } catch (e) {}
  }
  if (bounds.isValid()) mapState.map.fitBounds(bounds, { padding: [28, 28], maxZoom: 17 });
}

/* ---------------- GPS ---------------- */
function updateGpsMarker() {
  if (!mapState || !gps.pos) return;
  const ll = [gps.pos.lat, gps.pos.lng];
  if (!mapState.gpsMarker) {
    const icon = L.divIcon({
      className: 'gps-live',
      html: '<span class="gps-halo"></span><span class="gps-pin"></span>',
      iconSize: [30, 30],
      iconAnchor: [15, 15]
    });
    mapState.gpsMarker = L.marker(ll, { icon, interactive: false, zIndexOffset: 1000 }).addTo(mapState.map);
    mapState.gpsAccuracy = L.circle(ll, {
      radius: gps.pos.accuracy || 0, color: '#2f7d4f', weight: 1, opacity: 0.55,
      fillColor: '#2f7d4f', fillOpacity: 0.08, interactive: false
    }).addTo(mapState.map);
  } else {
    mapState.gpsMarker.setLatLng(ll);
    mapState.gpsAccuracy.setLatLng(ll).setRadius(gps.pos.accuracy || 0);
  }
}

function removeGpsMarker() {
  if (!mapState) return;
  if (mapState.gpsMarker) { try { mapState.map.removeLayer(mapState.gpsMarker); } catch (e) {} }
  if (mapState.gpsAccuracy) { try { mapState.map.removeLayer(mapState.gpsAccuracy); } catch (e) {} }
  mapState.gpsMarker = null;
  mapState.gpsAccuracy = null;
}

function restoreGps() {
  if (gps.pos) updateGpsMarker();
}

function toggleGps() {
  if (gps.watchId != null) {
    try { navigator.geolocation.clearWatch(gps.watchId); } catch (e) {}
    gps.watchId = null;
    gps.active = false;
    gps.pos = null;
    gps.insideId = null;
    gps.centered = false;
    removeGpsMarker();
    renderMapRoute();
    updateGpsUi();
    updateGpsCard();
    refreshRodalGpsGates();
    updateMarqueoLive();
    toast('GPS desactivado');
    return;
  }
  if (!navigator.geolocation) { toast('Este dispositivo no ofrece GPS al navegador'); return; }
  if (!window.isSecureContext) { toast('El GPS requiere HTTPS o localhost'); return; }
  gps.active = true;
  gps.error = null;
  gps.centered = false;
  gps.insideId = null;
  updateGpsUi();
  updateGpsCard();
  updateMarqueoLive();
  try {
    gps.watchId = navigator.geolocation.watchPosition(onGps, onGpsError, {
      enableHighAccuracy: true, maximumAge: 2000, timeout: 20000
    });
    toast('Buscando señal GPS…');
  } catch (e) {
    gps.active = false;
    toast('No se pudo activar el GPS');
    updateGpsCard();
    updateMarqueoLive();
  }
}

function onGps(pos) {
  const c = pos.coords;
  gps.pos = {
    lat: c.latitude,
    lng: c.longitude,
    accuracy: c.accuracy || 0,
    heading: c.heading,
    speed: c.speed,
    ts: pos.timestamp || Date.now()
  };
  gps.active = true;
  gps.error = null;
  updateGpsMarker();
  renderMapRoute();
  updateGpsCard();
  updateGpsUi();
  refreshRodalGpsGates();
  updateMarqueoLive();
  if (!gps.centered && mapState) {
    try {
      if (route.rutaRodalId) {
        fitMap();
      } else {
        mapState.map.setView([gps.pos.lat, gps.pos.lng], Math.max(mapState.map.getZoom(), 16));
      }
      gps.centered = true;
    } catch (e) {}
  }
}

function onGpsError(err) {
  gps.active = false;
  gps.watchId = null;
  gps.pos = null;
  gps.insideId = null;
  gps.centered = false;
  removeGpsMarker();
  gps.error = err && err.code === 1
    ? 'Permiso de ubicación denegado. Habilítalo en el navegador.'
    : err && err.code === 3
      ? 'La señal GPS tardó demasiado. Sal a un espacio abierto.'
      : 'No se pudo obtener la ubicación.';
  renderMapRoute();
  updateGpsUi();
  updateGpsCard();
  refreshRodalGpsGates();
  updateMarqueoLive();
  toast(gps.error);
}

function updateGpsUi() {
  const fab = $('#gps-fab');
  if (fab) {
    fab.classList.toggle('on', gps.active);
    fab.setAttribute('aria-label', gps.active ? 'Desactivar GPS' : 'Activar GPS');
  }
}

function gpsCoordsHTML(lat, lng) {
  const zone = Math.max(1, Math.min(60, Math.floor((num(lng) + 180) / 6) + 1));
  const u = latLngToUtm(lat, lng, zone);
  return '<div class="gps-coords" id="gps-coords">' +
    '<div><span>Coordenadas geográficas</span><b>' + esc(geoCoordsText(lat, lng)) + '</b></div>' +
    '<div><span>Coordenadas UTM' + (u ? ' · ' + esc(u.label) + ' · ' + esc(u.hemisphere) : '') + '</span><b>' + esc(utmCoordsText(lat, lng, zone)) + '</b></div>' +
  '</div>';
}

function mapRouteContext() {
  if (!route || route.name !== 'mapa' || !route.rutaRodalId) return null;
  const p = getPredio(route.predioId);
  const r = p && (p.rodales || []).find((x) => x.id === route.rutaRodalId);
  if (!p || !r) return null;
  return { p, r, info: rutaRodalInfo(p, r) };
}

function mapRoutePanelHTML() {
  const ctx = mapRouteContext();
  if (!ctx) return '';
  const { p, r, info } = ctx;
  const inside = !!(info && info.inside);
  const disp = info ? routeDisplay(info) : null;
  const activeGps = !!(gps.active && gps.pos);
  const hasOfflineGraph = !!(p && offlineRoads[p.id]);
  let html = '<div class="gps-route-head"><span class="pop-kicker">Ruta de marqueo</span>' +
    '<b>Rodal ' + esc(r.numero) + (r.nombre ? ' · ' + esc(r.nombre) : '') + '</b>' +
    '<span>' + esc(p.nombre) + ' · anualidad ' + esc(r.anualidad) + '</span></div>';
  if (info) {
    html += '<div class="gps-metrics gps-route-metrics" data-route-status="' + esc(disp.status) + '">' +
      '<div><b>' + (inside ? '0 m' : distanciaTexto(disp.dist)) + '</b><span>distancia</span></div>' +
      '<div><b>' + (inside ? 'Dentro' : rumboTexto(info.bearing)) + '</b><span>rumbo</span></div>' +
      '<div><b>' + (inside ? 'Rodal alcanzado' : (disp.status === 'road' ? (disp.duration ? duracionTexto(disp.duration) : 'Por caminos') : 'Punto más cercano')) + '</b><span>llegada</span></div>' +
    '</div>' +
    '<div class="gps-sub">' + esc(routeStatusText(info, disp)) + '</div>';
  } else {
    html += '<div class="gps-sub">' + (activeGps
      ? 'No se pudo calcular la ruta: el rodal no tiene geometría.'
      : (gps.active ? 'Buscando señal GPS…' : 'Activa el GPS para calcular la distancia y el rumbo al rodal.')) + '</div>';
  }
  html += '<div class="gps-actions">' +
    '<button class="btn small primary" data-action="open-rodal" data-require-gps="1" data-id="' + esc(r.id) + '" data-predio="' + esc(p.id) + '"' + (inside ? '' : ' disabled aria-disabled="true"') + '>' + ICON.check + ' Iniciar marqueo</button>' +
    '<button class="btn small" data-action="nav-marqueo">' + ICON.flag + ' Volver a Marqueo</button>' +
  '</div>' +
  '<div class="gps-actions">' +
    (gps.active
      ? '<button class="btn small" data-action="gps-center">' + ICON.target + ' Centrar GPS</button>' +
        '<button class="btn small" data-action="gps-toggle">Detener GPS</button>'
      : '<button class="btn small primary" data-action="gps-toggle">' + ICON.target + ' Activar GPS</button>') +
    (!inside && disp && disp.status !== 'pending' ? '<button class="btn small" data-action="route-refresh">' + ICON.undo + ' Recalcular ruta</button>' : '') +
    (!inside && p && !hasOfflineGraph && navigator.onLine ? '<button class="btn small" data-action="roads-download" data-id="' + esc(p.id) + '">' + ICON.down + ' Descargar caminos</button>' : '') +
  '</div>' +
  '<p class="pop-gps-help' + (inside ? ' ok' : '') + '" style="margin:6px 0 0">' + (inside
    ? 'GPS dentro del rodal: marqueo habilitado.'
    : 'El marqueo se habilita únicamente con el GPS dentro del rodal.') + '</p>';
  return html;
}

function renderMapRoute() {
  if (!mapState || !mapState.map) return;
  if (mapState.routeLayer) {
    try { mapState.map.removeLayer(mapState.routeLayer); } catch (e) {}
    mapState.routeLayer = null;
  }
  const ctx = mapRouteContext();
  if (!ctx || !ctx.info || !gps.pos) return;
  const { p, r, info } = ctx;
  const group = L.layerGroup();
  const start = [gps.pos.lat, gps.pos.lng];
  if (info.inside) {
    L.circleMarker(start, {
      radius: 6, color: '#ffffff', weight: 2, fillColor: '#2f7d4f', fillOpacity: 1
    }).bindTooltip('Dentro del rodal ' + esc(r.numero) + ' · 0 m · marqueo habilitado', {
      permanent: true, direction: 'top', offset: [0, -8], className: 'rodal-tip route-tip'
    }).addTo(group);
  } else if (info.dest) {
    const end = [info.dest.lat, info.dest.lng];
    const disp = routeDisplay(info);
    const road = disp.status === 'road' && disp.road && Array.isArray(disp.road.pts) && disp.road.pts.length >= 2;
    if (road) {
      L.polyline(disp.road.pts, {
        color: '#f59e0b', weight: 5, opacity: 0.95, lineCap: 'round', lineJoin: 'round'
      }).bindTooltip('Ruta por caminos' + (disp.road.offline ? ' sin conexión' : '') + ' · Rodal ' + esc(r.numero) + ' · ' + distanciaTexto(disp.dist) + (disp.duration ? ' · ' + duracionTexto(disp.duration) : '') + ' · rumbo ' + rumboTexto(info.bearing), {
        permanent: true, direction: 'top', className: 'rodal-tip route-tip'
      }).addTo(group);
    } else {
      const prefix = disp.status === 'pending' ? 'Calculando ruta por caminos · ' : 'Línea directa sin ruta por caminos · ';
      L.polyline([start, end], {
        color: '#f59e0b', weight: 5, opacity: 0.95, dashArray: '10 7', lineCap: 'round'
      }).bindTooltip(prefix + 'Rodal ' + esc(r.numero) + ' · ' + distanciaTexto(disp.dist) + ' · rumbo ' + rumboTexto(info.bearing), {
        permanent: true, direction: 'top', className: 'rodal-tip route-tip'
      }).addTo(group);
    }
    L.circleMarker(end, {
      radius: 6, color: '#ffffff', weight: 2, fillColor: '#f59e0b', fillOpacity: 1
    }).bindTooltip('Llegada · Rodal ' + esc(r.numero), { direction: 'top', className: 'rodal-tip' }).addTo(group);
  }
  group.addTo(mapState.map);
  mapState.routeLayer = group;
}

function updateGpsCard() {
  const card = $('#gps-card');
  if (!card) return;
  if (drawState) { card.hidden = true; return; }
  card.hidden = false;
  if (route.rutaRodalId) {
    card.innerHTML = mapRoutePanelHTML();
    return;
  }

  if (!gps.active && !gps.pos) {
    card.innerHTML =
      '<div class="gps-prompt">' +
        '<span class="gps-prompt-ico">' + ICON.target + '</span>' +
        '<span class="gps-prompt-body"><b>Ubicación en campo</b><span>Activa el GPS para saber en qué rodal estás.</span></span>' +
        '<button class="btn primary small" data-action="gps-toggle">Activar</button>' +
      '</div>';
    return;
  }

  if (!gps.pos) {
    card.innerHTML =
      '<div class="gps-head"><span class="gps-dot wait"></span> Buscando señal GPS…</div>' +
      '<div class="gps-sub">Puede tardar unos segundos en el monte.</div>' +
      '<div class="gps-actions"><button class="btn small" data-action="gps-toggle">Detener</button></div>';
    return;
  }

  const hit = findRodalAt(gps.pos.lat, gps.pos.lng);
  const acc = '±' + fmt(gps.pos.accuracy || 0, 0) + ' m';
  if (hit) {
    if (gps.insideId !== hit.r.id) {
      gps.insideId = hit.r.id;
      highlightRodal(hit.r.id);
      toast('Dentro del rodal ' + hit.r.numero);
    }
    const s = stats(hit.r);
    card.innerHTML =
      '<div class="gps-head"><span class="gps-dot"></span> Dentro del rodal ' + esc(hit.r.numero) + '<span class="gps-acc">' + acc + '</span></div>' +
      '<div class="gps-sub">' + esc(hit.p.nombre) + ' · ' + fmt(hit.r.superficieHa, 1) + ' ha · intensidad ' + fmt(hit.r.intensidad, 0) + ' %</div>' +
      '<div class="gps-metrics">' +
        '<div><b>' + fmt(s.vol, 1) + '</b><span>m³ marcados</span></div>' +
        '<div><b>' + fmt(s.aut, 0) + '</b><span>m³ autorizados</span></div>' +
        '<div><b>' + fmt(s.pct * 100, 1) + '%</b><span>avance</span></div>' +
      '</div>' +
      gpsCoordsHTML(gps.pos.lat, gps.pos.lng) +
      '<div class="gps-actions">' +
        '<button class="btn small primary" data-action="open-rodal" data-id="' + hit.r.id + '" data-predio="' + hit.p.id + '">Abrir marqueo</button>' +
        '<button class="btn small" data-action="gps-center">Centrar GPS</button>' +
      '</div>';
    return;
  }

  const near = nearestRodal(gps.pos.lat, gps.pos.lng);
  if (gps.insideId) {
    gps.insideId = null;
    for (const [rid, item] of mapState ? mapState.rodalLayers : []) item.layer.setStyle(styleFor(item.r, false));
  }
  card.innerHTML =
    '<div class="gps-head"><span class="gps-dot off"></span> Fuera de rodal<span class="gps-acc">' + acc + '</span></div>' +
    (near
      ? '<div class="gps-sub">A ' + fmt(near.dist, 0) + ' m del rodal ' + esc(near.r.numero) + ' · ' + esc(near.p.nombre) + '</div>'
      : '<div class="gps-sub">Aún no hay rodales georreferenciados. Importa un KML o dibuja un polígono.</div>') +
    gpsCoordsHTML(gps.pos.lat, gps.pos.lng) +
    '<div class="gps-actions">' +
      (near ? '<button class="btn small" data-action="map-rodal" data-id="' + near.r.id + '" data-predio="' + near.p.id + '">Ver rodal</button>' : '') +
      '<button class="btn small" data-action="gps-center">Centrar GPS</button>' +
    '</div>';
}

function centerOnGps() {
  if (gps.pos && mapState) {
    try { mapState.map.setView([gps.pos.lat, gps.pos.lng], Math.max(mapState.map.getZoom(), 17)); } catch (e) {}
    return;
  }
  toggleGps();
}

function findRodalAt(lat, lng) {
  for (const p of visiblePredios()) {
    for (const r of p.rodales || []) {
      if (r.geometria && pointInGeometry(lng, lat, r.geometria)) {
        return { p, r, layer: mapState && mapState.rodalLayers.get(r.id) };
      }
    }
  }
  return null;
}

function nearestRodal(lat, lng) {
  let best = null;
  for (const p of visiblePredios()) {
    for (const r of p.rodales || []) {
      if (!r.geometria) continue;
      const d = distanceToGeometry(lat, lng, r.geometria);
      if (d != null && (!best || d < best.dist)) best = { p, r, dist: d };
    }
  }
  return best;
}

/* ---------------- marcadores de árboles ---------------- */
function marksWithCoords() {
  const out = [];
  for (const p of visiblePredios()) for (const r of p.rodales || []) {
    for (const m of r.marcas || []) {
      if (m.lat && m.lng) {
        const mq = marqueoById(r, m.marqueoId);
        if (mq && marqueoModo(mq) === 'resumen') continue;
        out.push({ p, r, m });
      }
    }
  }
  return out;
}

function renderTreeMarkers() {
  if (!mapState) return;
  if (mapState.markersLayer) {
    try { mapState.map.removeLayer(mapState.markersLayer); } catch (e) {}
    mapState.markersLayer = null;
  }
  if (!showTreeMarkers) return;
  const group = L.layerGroup();
  for (const { r, m } of marksWithCoords()) {
    const g = grupoById(m.grupo);
    L.circleMarker([m.lat, m.lng], {
      radius: 3.5, color: '#ffffff', weight: 1, fillColor: g.color, fillOpacity: 0.95
    }).bindTooltip(g.nombre + ' · ' + m.diametro + ' cm · ' + m.altura + ' m · ' + fmt(m.vol, 3) + ' m³', {
      direction: 'top', className: 'rodal-tip'
    }).addTo(group);
  }
  group.addTo(mapState.map);
  mapState.markersLayer = group;
}

function toggleTreeMarkers() {
  if (!marksWithCoords().length) {
    toast('Aún no hay árboles con GPS. Activa el GPS al marcar.');
    return;
  }
  showTreeMarkers = !showTreeMarkers;
  renderTreeMarkers();
  toast(showTreeMarkers ? 'Árboles marcados visibles' : 'Árboles marcados ocultos');
}

/* ---------------- dibujar polígono ---------------- */
function drawPickerSheet() {
  const rows = [];
  for (const p of visiblePredios()) {
    for (const r of p.rodales || []) {
      rows.push(
        '<button class="layer-row" data-action="draw-start" data-id="' + r.id + '" data-predio="' + p.id + '">' +
          '<span class="layer-ico">' + ICON.draw + '</span>' +
          '<span class="layer-body"><b>Rodal ' + esc(r.numero) + '</b><small>' + esc(p.nombre) + ' · ' +
            (r.geometria ? 'redibujar polígono actual' : 'sin polígono') + '</small></span>' +
          '<span class="layer-check">' + ICON.chev + '</span>' +
        '</button>'
      );
    }
  }
  if (!rows.length) { toast('Crea un rodal antes de dibujar su polígono'); return; }
  openSheet(
    sheetHead('Dibujar polígono', 'Elige el rodal y toca el mapa para marcar sus vértices.') +
    '<div class="layer-list">' + rows.join('') + '</div>' +
    '<p class="hint-text">Puedes usar el GPS como referencia, pero el polígono se dibuja tocando el mapa. Al guardar se calcula la superficie automáticamente.</p>'
  );
}

function startDraw(predioId, rodalId) {
  const p = getPredio(predioId);
  const r = p && (p.rodales || []).find((x) => x.id === rodalId);
  if (!p || !r) return;
  if (sheetOpen) closeSheet();
  drawState = { predioId, rodalId, points: [] };
  go({ name: 'mapa', predioId, rodalId });
  toast(r.geometria ? 'Dibuja el nuevo polígono; reemplazará al actual' : 'Toca el mapa para agregar vértices');
}

function bindDraw() {
  if (!mapState) return;
  mapState.map.on('click', (e) => {
    if (!drawState) return;
    drawState.points.push([e.latlng.lng, e.latlng.lat]);
    updateDrawLayer();
  });
  if (drawState) updateDrawLayer();
}

function updateDrawLayer() {
  if (!mapState) return;
  if (mapState.drawLayer) {
    try { mapState.map.removeLayer(mapState.drawLayer); } catch (e) {}
    mapState.drawLayer = null;
  }
  const bar = $('#draw-bar');
  if (!drawState) {
    if (bar) bar.hidden = true;
    return;
  }
  if (bar) bar.hidden = false;
  const pts = drawState.points;
  const layered = [];
  if (pts.length >= 2) {
    const latlngs = pts.map((p) => [p[1], p[0]]);
    layered.push(L.polyline(latlngs, { color: '#c98a2e', weight: 3, dashArray: '6 5' }));
  }
  if (pts.length >= 3) {
    const latlngs = pts.map((p) => [p[1], p[0]]);
    layered.push(L.polygon(latlngs, { color: '#c98a2e', weight: 2, fillColor: '#c98a2e', fillOpacity: 0.2 }));
  }
  for (const p of pts) {
    layered.push(L.circleMarker([p[1], p[0]], {
      radius: 5, color: '#ffffff', weight: 2, fillColor: '#c98a2e', fillOpacity: 1
    }));
  }
  mapState.drawLayer = L.layerGroup(layered).addTo(mapState.map);
  const count = $('#draw-count');
  if (count) {
    count.textContent = pts.length < 3
      ? pts.length + ' vértice' + (pts.length === 1 ? '' : 's') + ' · toca el mapa para continuar'
      : pts.length + ' vértices · ' + fmt(areaHa({ type: 'Polygon', coordinates: [pts.concat([pts[0]])] }), 2) + ' ha';
  }
}

function drawUndo() {
  if (!drawState) return;
  drawState.points.pop();
  updateDrawLayer();
}

function drawCancel() {
  if (!drawState) return;
  drawState = null;
  render();
  toast('Dibujo cancelado');
}

function drawSave() {
  if (!drawState) return;
  const p = getPredio(drawState.predioId);
  const r = p && (p.rodales || []).find((x) => x.id === drawState.rodalId);
  if (!p || !r) return;
  if (drawState.points.length < 3) { toast('Agrega al menos 3 vértices'); return; }
  const ring = drawState.points.map((x) => [x[0], x[1]]);
  const a = ring[0], b = ring[ring.length - 1];
  if (a[0] !== b[0] || a[1] !== b[1]) ring.push([a[0], a[1]]);
  const geom = { type: 'Polygon', coordinates: [ring] };
  r.geometria = geom;
  r.superficieHa = round(areaHa(geom), 2);
  save();
  drawState = null;
  render();
  toast('Polígono guardado · ' + fmt(r.superficieHa, 2) + ' ha');
}

/* ---------------- importación KML / SHP / GeoJSON ---------------- */
function fileBase(name) {
  return String(name || 'Predio').replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim() || 'Predio';
}

function parseNumFlexible(v) {
  if (typeof v === 'number') return Number.isFinite(v) ? v : 0;
  let s = String(v ?? '').trim().replace(/\s/g, '').replace(/[^\d.,\-]/g, '');
  if (!s) return 0;
  if (s.includes(',') && s.includes('.')) s = s.replace(/,/g, '');
  else if (s.includes(',')) {
    const parts = s.split(',');
    s = parts.length === 2 && parts[1].length === 3 ? parts.join('') : s.replace(',', '.');
  }
  const n = parseFloat(s);
  return Number.isFinite(n) ? n : 0;
}

function firstKV(obj, regexes) {
  for (const re of regexes) {
    for (const [k, v] of Object.entries(obj)) {
      if (re.test(k) && v != null && String(v).trim() !== '') return { k, v };
    }
  }
  return null;
}

function firstKVExcluding(obj, regexes, excluders) {
  for (const re of regexes) {
    for (const [k, v] of Object.entries(obj)) {
      if (!re.test(k) || v == null || String(v).trim() === '') continue;
      if (excluders.some((ex) => ex.test(k))) continue;
      return { k, v };
    }
  }
  return null;
}

/* Los campos de KML/SHP/GeoJSON llegan con nombres muy variados
   (NUMERO, NUM_RODAL, RODAL, No. Rodal, etc.). Estas expresiones cubren
   los alias más comunes en los programas de manejo. */
const GEO_FIELDS = {
  numero: [
    /^(num(ero)?|n|no)[._\s-]*(de[._\s-]*)?(rodal|pol[ií]gono|parcela)/i,
    /^(rodal|pol[ií]gono|parcela)[._\s-]*(num(ero)?|n|no)?$/i,
    /^(num(ero)?|n|no|clave|id)[._\s-]*rodal/i,
    /^(num(ero)?|n|no|clave|id)$/i,
    /(rodal|parcela|pol[ií]gono)/i
  ],
  nombre: [/^(nombre|name|descripcion|descripción)$/i, /(nombre|name)/i],
  sup: [/(superficie|sup[._\s-]|hect|area[._\s-]*ha|area\b|ha$)/i, /^nsup$/i],
  intens: [/(intens)/i]
};

function geoProp(props, names) {
  const wanted = new Set(names.map((n) => normKey(n)));
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || String(v).trim() === '') continue;
    if (wanted.has(normKey(k))) return v;
  }
  return null;
}

/* ANUALIDAD puede venir como año (2026) o como periodo (01/07/2026–...). */
function geoYearValue(v) {
  if (v == null) return 0;
  const direct = Math.round(parseNumFlexible(v));
  if (direct >= 1900 && direct <= 2200) return direct;
  const m = String(v).match(/(19|20|21)\d{2}/);
  return m ? Number(m[0]) : 0;
}

const GEO_EXIST_EXCLUDE = [/aut|autoriz|oficial|aprov|program/i];
const GEO_AUT_EXCLUDE = [/exist|real|invent|crec|actual|residual/i];

function geoGroupTokens(gid) {
  if (gid === 'pino') return '(pin(o|os|us)?|pinus)';
  if (gid === 'oconif') return '(oconif|ocon|otras?[._\\s-]*(con[ií]fer(a|as)?)?|con[ií]fer(a|as)?|otros?|pinus[._\\s-]*spp)';
  if (gid === 'hojosa') return '(hojosa|hojosas|hoj|latifoli\\w*|hoja|enc(ino|inos)?|quercus)';
  const g = db.config.grupos.find((x) => x.id === gid);
  return g ? stripAccents(g.nombre).toLowerCase().replace(/[^a-z0-9]+/g, '[._\\s-]*') : gid;
}

function geoGroupNum(props, gid, kind) {
  const tok = geoGroupTokens(gid);
  const kindRe = kind === 'existencias'
    ? '(exist(encia|encias)?|real(es)?|inventario|vol[._\\s-]*(real|exist))'
    : '(aut|autorizad[oa]|oficial|aprov|vol[._\\s-]*aut)';
  const re1 = new RegExp('^(vol|volumen|exist(encia|encias)?)?[._\\s-]*' + kindRe + '[._\\s-]*' + tok + '$', 'i');
  const re2 = new RegExp('^' + tok + '[._\\s-]*(vol|volumen)?[._\\s-]*' + kindRe + '$', 'i');
  const re3 = new RegExp('^' + tok + '$', 'i');
  const re0 = new RegExp('^' + kindRe + '[._\\s-]*' + tok + '$', 'i');
  /* Shapefiles de programas de manejo suelen traer VOL_PINO, VOL_ENC y
     VOL_TOTAL sin la palabra AUT: se aceptan como volumen autorizado. */
  const reVol = new RegExp('^(vol|volumen)[._\\s-]*' + tok + '$', 'i');
  const excluders = kind === 'existencias' ? GEO_EXIST_EXCLUDE : GEO_AUT_EXCLUDE;
  const list = kind === 'existencias' ? [re0, re1, re2, re3] : [re0, re1, re2, re3, reVol];
  const hit = firstKVExcluding(props, list, excluders);
  return hit ? parseNumFlexible(hit.v) : 0;
}

function geoTotalNum(props, kind) {
  const re = kind === 'existencias'
    ? [/^(existencias?|exist(encia)?s?|vol[._\s-]*(real|exist)|volumen[._\s-]*(real|exist|total))/i, /(existencias?|vol[._\s-]*real)/i]
    : [/^(vol|volumen)?[._\s-]*(aut|autorizado|total)[._\s-]*(total)?$/i, /(autorizado|vol[._\s-]*aut|volumen[._\s-]*total)/i, /^(vol|volumen|m3|m³)$/i];
  const excluders = kind === 'existencias' ? GEO_EXIST_EXCLUDE : GEO_AUT_EXCLUDE;
  const hit = firstKVExcluding(props, re, excluders);
  return hit ? parseNumFlexible(hit.v) : 0;
}

function stripHtml(html) {
  const d = document.createElement('div');
  d.innerHTML = html || '';
  return (d.textContent || '').replace(/\s+/g, ' ').trim();
}

function kmlRing(container) {
  const c = container.getElementsByTagName('coordinates')[0];
  if (!c) return null;
  const pts = c.textContent.trim().split(/\s+/).map((t) => t.split(',').map(Number))
    .filter((a) => a.length >= 2 && Number.isFinite(a[0]) && Number.isFinite(a[1]))
    .map((a) => [a[0], a[1]]);
  if (pts.length < 3) return null;
  const a = pts[0], b = pts[pts.length - 1];
  if (a[0] !== b[0] || a[1] !== b[1]) pts.push([a[0], a[1]]);
  return pts;
}

function kmlPolygonGeometry(poly) {
  const outer = poly.getElementsByTagName('outerBoundaryIs')[0];
  if (!outer) return null;
  const ring = kmlRing(outer);
  if (!ring) return null;
  const rings = [ring];
  for (const inner of Array.from(poly.getElementsByTagName('innerBoundaryIs'))) {
    const r = kmlRing(inner);
    if (r) rings.push(r);
  }
  return { type: 'Polygon', coordinates: rings };
}

function parseKml(text) {
  const doc = new DOMParser().parseFromString(text, 'application/xml');
  if (doc.getElementsByTagName('parsererror').length) throw new Error('KML con errores de formato');
  const features = [];
  const add = (pm) => {
    const props = {};
    const nameEl = pm.getElementsByTagName('name')[0];
    if (nameEl) props.nombre = nameEl.textContent.trim();
    const descEl = pm.getElementsByTagName('description')[0];
    if (descEl) props.descripcion = stripHtml(descEl.textContent).slice(0, 800);
    for (const d of Array.from(pm.getElementsByTagName('Data'))) {
      const k = d.getAttribute('name');
      const v = d.getElementsByTagName('value')[0];
      if (k && v) props[k] = v.textContent.trim();
    }
    for (const s of Array.from(pm.getElementsByTagName('SimpleData'))) {
      const k = s.getAttribute('name');
      if (k) props[k] = s.textContent.trim();
    }
    const polys = Array.from(pm.getElementsByTagName('Polygon'));
    const geoms = polys.map(kmlPolygonGeometry).filter(Boolean);
    if (!geoms.length) return;
    const geometry = geoms.length === 1 ? geoms[0] : { type: 'MultiPolygon', coordinates: geoms.flatMap((g) => g.coordinates) };
    features.push({ type: 'Feature', properties: props, geometry });
  };
  const placemarks = Array.from(doc.getElementsByTagName('Placemark'));
  if (placemarks.length) placemarks.forEach(add);
  else {
    const docName = doc.getElementsByTagName('name')[0];
    const base = docName ? docName.textContent.trim() : 'Rodal';
    const polys = Array.from(doc.getElementsByTagName('Polygon'));
    polys.forEach((poly, i) => {
      const g = kmlPolygonGeometry(poly);
      if (g) features.push({ type: 'Feature', properties: { nombre: base + (polys.length > 1 ? ' ' + (i + 1) : '') }, geometry: g });
    });
  }
  return { type: 'FeatureCollection', features };
}

function normalizeGeoFeatures(obj) {
  let feats = [];
  if (!obj) return [];
  if (obj.type === 'FeatureCollection') feats = obj.features || [];
  else if (obj.type === 'Feature') feats = [obj];
  else if (Array.isArray(obj)) feats = obj;
  else if (obj.type === 'Polygon' || obj.type === 'MultiPolygon') feats = [{ type: 'Feature', properties: {}, geometry: obj }];
  const out = [];
  for (const f of feats) {
    if (!f) continue;
    let g = f.type === 'Feature' ? f.geometry : f;
    if (g && g.type === 'GeometryCollection') {
      const polys = (g.geometries || []).filter((x) => x && (x.type === 'Polygon' || x.type === 'MultiPolygon'));
      if (polys.length === 1) g = polys[0];
      else if (polys.length > 1) g = { type: 'MultiPolygon', coordinates: polys.flatMap((x) => x.type === 'Polygon' ? [x.coordinates] : x.coordinates) };
    }
    g = validGeometry(g);
    if (!g) continue;
    /* Redondeo a 6 decimales (~11 cm): reduce mucho el JSON del shapefile
       real sin afectar el dibujo ni la validación del polígono. */
    g = roundGeometry(g, 6) || g;
    const raw = f.properties || {};
    const props = {};
    for (const [k, v] of Object.entries(raw)) props[stripAccents(String(k).toLowerCase().trim())] = v;
    const calc = round(areaHa(g), 2);
    const nk = firstKV(props, GEO_FIELDS.numero);
    const rawRod = geoProp(props, ['RODAL', 'NUMERO', 'NUM_RODAL', 'NUM', 'RODAL_NUM']);
    const nomk = firstKV(props, GEO_FIELDS.nombre);
    const rawNom = geoProp(props, ['NOMBRE', 'NOM', 'DESCRIPCION']);
    const nombre = rawNom != null ? String(rawNom).trim() : (nomk ? String(nomk.v).trim() : '');
    let numero = rawRod != null ? String(rawRod).trim() : (nk ? String(nk.v).trim() : nombre);
    numero = numero.replace(/^(rodal|pol[ií]gono|parcela)\s*[#:.\-]?\s*/i, '').trim();
    if (!numero) numero = String(out.length + 1);
    const sk = firstKV(props, GEO_FIELDS.sup);
    const rawSup = geoProp(props, ['SUPERFICIE', 'SUP_HA', 'SUPERFICIE_HA']);
    let superficie = rawSup != null ? parseNumFlexible(rawSup) : (sk ? parseNumFlexible(sk.v) : calc);
    if (rawSup == null && sk && /m2|m²|metros/i.test(sk.k)) superficie = superficie / 10000;
    if (!superficie || superficie > calc * 8) superficie = calc;
    const ik = firstKV(props, GEO_FIELDS.intens);
    const rawInt = geoProp(props, ['INTENSIDAD']);
    const intensidad = rawInt != null ? parseNumFlexible(rawInt) : (ik ? parseNumFlexible(ik.v) : 0);

    /* Campos del shapefile real de programas de manejo (pmf_rodal_utm):
       RODAL, SUPERFICIE, ANUALIDAD, CLAS_SUP, TRAT_SILV, SUBCLAS,
       VOL_PINO, VOL_ENC y VOL_TOTAL. El volumen de otras coníferas es el
       remanente del total después de pino y encino/hojosa. */
    const rawYear = geoProp(props, ['ANUALIDAD', 'ANIO', 'ANO', 'EJERCICIO']);
    const hasYearField = rawYear != null;
    const anualidad = hasYearField ? geoYearValue(rawYear) : 0;
    const clasSup = String(geoProp(props, ['CLAS_SUP', 'CLASIFICACION', 'CLAS']) ?? '').trim();
    const tratamiento = String(geoProp(props, ['TRAT_SILV', 'TRATAMIENTO', 'TRAT']) ?? '').trim();
    const subclas = String(geoProp(props, ['SUBCLAS', 'SUBCLASE']) ?? '').trim();
    const nsup = parseNumFlexible(geoProp(props, ['NSUP', 'NUM_ARBOLES', 'ARBOLES']));

    let autorizado = {};
    let existencias = {};
    const vPinoRaw = geoProp(props, ['VOL_PINO']);
    const vEncRaw = geoProp(props, ['VOL_ENC', 'VOL_ENCINO', 'VOL_HOJOSA', 'VOL_HOJOSAS', 'VOL_LATIFOLIADA']);
    const vTotRaw = geoProp(props, ['VOL_TOTAL']);
    const hasShpVols = vPinoRaw != null || vEncRaw != null || vTotRaw != null;
    if (hasShpVols) {
      let pinoV = Math.max(0, parseNumFlexible(vPinoRaw));
      let hojV = Math.max(0, parseNumFlexible(vEncRaw));
      let totV = Math.max(0, parseNumFlexible(vTotRaw));
      if (totV <= 0) totV = pinoV + hojV;
      if (totV < pinoV + hojV) totV = pinoV + hojV;
      if (!pinoV && !hojV && totV > 0) pinoV = totV;
      const oconV = Math.max(0, round(totV - pinoV - hojV, 6));
      autorizado = { pino: pinoV, oconif: oconV, hojosa: hojV };
      /* Grupos adicionales configurados por el usuario quedan en cero. */
      for (const gg of db.config.grupos) if (!(gg.id in autorizado)) autorizado[gg.id] = 0;
      existencias = {};
      for (const gg of db.config.grupos) existencias[gg.id] = 0;
    } else {
      for (const gg of db.config.grupos) {
        autorizado[gg.id] = geoGroupNum(props, gg.id, 'autorizado');
        existencias[gg.id] = geoGroupNum(props, gg.id, 'existencias');
      }
      let autTotal = geoTotalNum(props, 'autorizado');
      const exiTotal = geoTotalNum(props, 'existencias');
      if (!autTotal && props.descripcion) {
        const m = String(props.descripcion).match(/(?:volumen(?:\s+autorizado)?|autorizado|vol\.?)[^\d]{0,24}([\d.,]+)/i);
        if (m) autTotal = parseNumFlexible(m[1]);
      }
      const autSum = sum(Object.values(autorizado));
      if (!autSum && autTotal) autorizado.pino = autTotal;
      else if (autTotal > autSum + 0.01) {
        /* Si el archivo trae total y sólo algunos grupos, el resto es otras coníferas. */
        const extra = autTotal - autSum;
        autorizado.oconif = num(autorizado.oconif) + extra;
      }
      if (!sum(Object.values(existencias)) && exiTotal) existencias.pino = exiTotal;
    }
    const autSum = sum(Object.values(autorizado));
    const exSum = sum(Object.values(existencias));
    const volAny = autSum + exSum;
    const include = volAny > 0.000001 && (!hasYearField || anualidad > 0);

    out.push({
      numero, nombre, geometria: g, areaHa: calc,
      superficieHa: Math.max(0, superficie || calc),
      anualidad: anualidad || 0,
      hasYearField,
      autorizado,
      existencias,
      clasSup, tratamiento,
      metodoManejo: guessManejoFromText(tratamiento).metodo,
      tratamientoSilvicola: guessManejoFromText(tratamiento).tratamiento,
      subclas, nsup,
      autTotal: autSum,
      existTotal: exSum,
      /* Compatibilidad con la vista previa anterior. */
      pino: num(autorizado.pino), oconif: num(autorizado.oconif), hojosa: num(autorizado.hojosa),
      exPino: num(existencias.pino), exOconif: num(existencias.oconif), exHojosa: num(existencias.hojosa),
      intensidad: intensidad || 30,
      include, props: raw,
      validacion: null
    });
  }
  return out;
}

async function parseShpBuffers(shpBuf, dbfBuf, prjText) {
  if (!window.shp) throw new Error('No se cargó el lector de shapefiles');
  const parsed = window.shp.parseShp(shpBuf, prjText || undefined);
  const dbf = dbfBuf ? window.shp.parseDbf(dbfBuf, prjText || undefined) : null;
  const geojson = dbf ? window.shp.combine([parsed, dbf]) : parsed;
  return normalizeGeoFeatures(geojson);
}

async function parseShpZip(zip) {
  const names = Object.keys(zip.files);
  const shpName = names.find((n) => /\.shp$/i.test(n));
  if (!shpName) throw new Error('El ZIP no contiene un archivo .shp');
  const base = shpName.replace(/\.shp$/i, '');
  const escBase = base.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const dbfName = names.find((n) => new RegExp('^' + escBase + '\\.dbf$', 'i').test(n));
  const prjName = names.find((n) => new RegExp('^' + escBase + '\\.prj$', 'i').test(n));
  const shpBuf = await zip.file(shpName).async('arraybuffer');
  const dbfBuf = dbfName ? await zip.file(dbfName).async('arraybuffer') : null;
  const prj = prjName ? await zip.file(prjName).async('string') : null;
  return parseShpBuffers(shpBuf, dbfBuf, prj);
}

async function parseGeoFiles(files) {
  const first = files[0];
  const ext = String(first.name || '').split('.').pop().toLowerCase();
  if (ext === 'kml' || ext === 'xml') {
    return normalizeGeoFeatures(parseKml(await first.text()));
  }
  if (ext === 'kmz') {
    if (!window.JSZip) throw new Error('No se cargó el lector KMZ');
    const zip = await JSZip.loadAsync(await first.arrayBuffer());
    const kml = Object.keys(zip.files).find((n) => /\.kml$/i.test(n));
    if (!kml) throw new Error('El KMZ no contiene un KML');
    return normalizeGeoFeatures(parseKml(await zip.file(kml).async('string')));
  }
  if (ext === 'geojson' || ext === 'json') {
    return normalizeGeoFeatures(JSON.parse(await first.text()));
  }
  if (ext === 'zip') {
    if (!window.JSZip) throw new Error('No se cargó el lector de ZIP');
    return parseShpZip(await JSZip.loadAsync(await first.arrayBuffer()));
  }
  const shpFile = files.find((f) => /\.shp$/i.test(f.name));
  if (shpFile) {
    const base = shpFile.name.replace(/\.shp$/i, '');
    const dbfFile = files.find((f) => f.name.toLowerCase() === (base + '.dbf').toLowerCase());
    const prjFile = files.find((f) => f.name.toLowerCase() === (base + '.prj').toLowerCase());
    return parseShpBuffers(
      await shpFile.arrayBuffer(),
      dbfFile ? await dbfFile.arrayBuffer() : null,
      prjFile ? await prjFile.text() : null
    );
  }
  throw new Error('Formato no compatible');
}

function geoImportSheet(predioId) {
  geoFiles = [];
  geoDraft = null;
  const allowNew = canManageData();
  if (!allowNew && !visiblePredios().length) { toast('No hay predios; pide a un administrador o responsable técnico que cree uno'); return; }
  const options = visiblePredios().map((p) =>
    '<option value="' + p.id + '"' + (p.id === predioId ? ' selected' : '') + '>' + esc(p.nombre) + '</option>'
  ).join('');
  openSheet(
    sheetHead('Importar rodales', 'KML, KMZ, shapefile o GeoJSON con polígonos y volumen autorizado.') +
    '<div class="file-drop" id="geo-drop">' +
      '<input type="file" id="geo-file" accept=".kml,.kmz,.zip,.geojson,.json,.shp,.shx,.dbf,.prj" multiple>' +
      '<span class="file-ico">' + ICON.upload + '</span>' +
      '<b>Elegir archivos</b>' +
      '<small>KML · KMZ · SHP (.zip o .shp + .dbf + .prj) · GeoJSON</small>' +
    '</div>' +
    '<div class="file-list" id="geo-file-list"></div>' +
    '<label class="field" style="margin-top:14px"><span>Predio destino</span><select id="geo-predio">' +
      (allowNew ? '<option value="__new"' + (!predioId ? ' selected' : '') + '>＋ Crear predio nuevo</option>' : '') + options +
    '</select></label>' +
    '<label class="field" id="geo-new-wrap"' + (predioId || !allowNew ? ' hidden' : '') + '><span>Nombre del nuevo predio</span><input id="geo-new-name" placeholder="Ej. El Cajón"></label>' +
    '<p class="hint-text">Si el archivo trae campos como <em>volumen</em>, <em>pino</em>, <em>otras</em> u <em>hojosas</em>, se usan automáticamente. Puedes revisarlos antes de importar.</p>' +
    '<div class="template-box">' +
      '<div class="template-info"><b>Plantilla shapefile para rodales</b>' +
        '<span>ZIP de ejemplo en WGS84 con los campos NUMERO, NOMBRE, ANUALIDAD, SUP_HA, INTENSIDAD y volúmenes autorizados y reales.</span></div>' +
      '<div class="row-actions">' +
        '<a class="btn small" href="plantillas/plantilla_rodales_shp.zip" download>' + ICON.upload + ' Descargar plantilla (.zip)</a>' +
        '<a class="btn small" href="plantillas/LEEME.txt" target="_blank" rel="noopener">' + ICON.doc + ' Léeme</a>' +
      '</div>' +
    '</div>' +
    '<div class="sheet-actions">' +
      '<button class="btn" data-action="close-sheet">Cancelar</button>' +
      '<button class="btn primary" data-action="parse-geo" id="geo-parse-btn" disabled>Analizar archivo</button>' +
    '</div>'
  );
}

const GEO_PAGE_SIZE = 40;

function geoFeatureYear(f) {
  if (geoDraft && geoDraft.useFileYear && f) {
    if (num(f.anualidad) > 0) return num(f.anualidad);
    /* ANUALIDAD vacía o 0: el rodal se importa sin clave y queda como
       “No programado para aprovechamiento” (solo visualización). */
    if (f.hasYearField) return 0;
  }
  return num(geoDraft && geoDraft.year) || new Date().getFullYear();
}

function geoControlGroups(sel) {
  const map = new Map();
  for (const f of sel) {
    const y = geoFeatureYear(f);
    if (!map.has(y)) map.set(y, { year: y, features: [] });
    map.get(y).features.push(f);
  }
  return Array.from(map.values()).sort((a, b) => b.year - a.year);
}

function geoPageCount() {
  if (!geoDraft) return 1;
  return Math.max(1, Math.ceil((geoDraft.features || []).length / GEO_PAGE_SIZE));
}

function renderGeoPreview() {
  if (!geoDraft) return;
  const p = geoDraft.target !== '__new' ? getPredio(geoDraft.target) : null;
  const year = num(geoDraft.year) || new Date().getFullYear();
  const fileYears = Array.from(new Set(geoDraft.features.map((f) => num(f.anualidad)).filter((y) => y >= 1900 && y <= 2200)));
  const keySet = new Set(p ? rodalYearList(p) : []);
  for (const y of fileYears) keySet.add(y);
  keySet.add(year);
  const keys = Array.from(keySet).sort((a, b) => b - a);
  const yearOpts = keys.map((y) =>
    '<option value="' + y + '"' + (String(y) === String(year) ? ' selected' : '') + '>' + y + '</option>'
  ).join('');
  geoDraft.page = Math.max(0, Math.min(geoPageCount() - 1, num(geoDraft.page)));
  const start = geoDraft.page * GEO_PAGE_SIZE;
  const pageRows = geoDraft.features.slice(start, start + GEO_PAGE_SIZE);
  const rows = pageRows.map((f, j) => {
    const i = start + j;
    const fy = geoFeatureYear(f);
    const fNoProg = !(num(f.autTotal) > 0) || !(num(fy) > 0);
    const extra = [f.clasSup, f.tratamiento, f.subclas ? 'Subclase ' + f.subclas : ''].filter(Boolean).join(' · ');
    return '<div class="import-row" data-idx="' + i + '">' +
      '<div class="import-head">' +
        '<input type="checkbox" data-inc' + (f.include ? ' checked' : '') + ' aria-label="Incluir">' +
        '<label class="import-num"><span>N.º rodal</span>' +
          '<input class="import-name" data-field="numero" value="' + esc(f.numero || '') + '" aria-label="Número de rodal"></label>' +
        '<span class="import-area">' + fmt(f.superficieHa, 2) + ' ha</span>' +
        (f.anualidad || f.hasYearField ? '<span class="tag ' + (f.include && !fNoProg ? 'ok' : 'muted') + '">' + (num(fy) > 0 ? esc(fy) : 'Sin anualidad') + '</span>' : '') +
        (fNoProg ? '<span class="tag muted noprog">No programado para aprovechamiento</span>' : '') +
        '<span class="import-valid">' + validacionBadge(f.validacion) + '</span>' +
      '</div>' +
      (extra ? '<div class="import-meta">' + esc(extra) + '</div>' : '') +
      '<div class="import-vols">' +
        '<label>Pino aut.<input type="number" min="0" step="1" inputmode="decimal" data-field="pino" value="' + (f.pino || '') + '" placeholder="0"></label>' +
        '<label>Otras aut.<input type="number" min="0" step="1" inputmode="decimal" data-field="oconif" value="' + (f.oconif || '') + '" placeholder="0"></label>' +
        '<label>Hojosas aut.<input type="number" min="0" step="1" inputmode="decimal" data-field="hojosa" value="' + (f.hojosa || '') + '" placeholder="0"></label>' +
        '<label class="real">Pino real<input type="number" min="0" step="1" inputmode="decimal" data-field="exPino" value="' + (f.exPino || '') + '" placeholder="0"></label>' +
        '<label class="real">Otras real<input type="number" min="0" step="1" inputmode="decimal" data-field="exOconif" value="' + (f.exOconif || '') + '" placeholder="0"></label>' +
        '<label class="real">Hojosas real<input type="number" min="0" step="1" inputmode="decimal" data-field="exHojosa" value="' + (f.exHojosa || '') + '" placeholder="0"></label>' +
        '<label>Int. %<input type="number" min="0" max="100" step="1" inputmode="numeric" data-field="intensidad" value="' + (f.intensidad || 30) + '"></label>' +
      '</div>' +
    '</div>';
  }).join('');
  const pageCount = geoPageCount();
  const pager = pageCount > 1
    ? '<div class="geo-pager">' +
        '<button class="btn small" data-action="geo-page-prev"' + (geoDraft.page <= 0 ? ' disabled' : '') + '>‹ Anterior</button>' +
        '<span>' + (start + 1) + '–' + (start + pageRows.length) + ' de ' + geoDraft.features.length + '</span>' +
        '<button class="btn small" data-action="geo-page-next"' + (geoDraft.page >= pageCount - 1 ? ' disabled' : '') + '>Siguiente ›</button>' +
      '</div>'
    : '';
  const useYear = geoDraft.useFileYear && fileYears.length > 0;
  openSheet(
    sheetHead('Revisar importación', geoDraft.features.length + ' polígonos detectados en ' + geoDraft.fileName) +
    '<div class="import-summary" id="geo-summary"></div>' +
    (p
      ? '<div class="geo-year-row">' +
          '<label class="field"><span>Clave de anualidad (respaldo)</span><select id="geo-year">' + yearOpts + '</select></label>' +
          '<label class="check-row geo-use-year"><input type="checkbox" id="geo-use-year"' + (useYear ? ' checked' : '') + (fileYears.length ? '' : ' disabled') + '> Usar ANUALIDAD del archivo</label>' +
        '</div>'
      : '<p class="hint-text">Predio nuevo: la clave de anualidad de cada rodal saldrá del campo ANUALIDAD del archivo (o de la anualidad base del predio).</p>') +
    '<div id="geo-control"></div>' +
    '<p class="hint-text" id="geo-validation-note"></p>' +
    '<div class="geo-list-tools">' +
      '<span>Las filas sin volumen o sin ANUALIDAD se excluyen por defecto; si las incluyes quedan como No programado para aprovechamiento (solo visualización, sin marqueo).</span>' +
      '<div class="row-actions">' +
        '<button class="btn small" data-action="geo-select-vol">Seleccionar con volumen</button>' +
        '<button class="btn small" data-action="geo-select-none">Quitar selección</button>' +
      '</div>' +
    '</div>' +
    pager +
    '<div class="import-list" id="geo-preview">' + rows + '</div>' +
    pager +
    '<label class="check-row"><input type="checkbox" id="geo-download"' + (navigator.onLine ? ' checked' : '') + (navigator.onLine ? '' : ' disabled') + '> Descargar imágenes satelitales de esta zona</label>' +
    '<div class="sheet-actions">' +
      '<button class="btn" data-action="close-sheet">Cancelar</button>' +
      '<button class="btn primary" data-action="confirm-import-geo">Importar seleccionados</button>' +
    '</div>'
  );
  updateGeoSummary();
}

function geoFeatureAut(f, gid) {
  if (f && f.autorizado && f.autorizado[gid] != null) return num(f.autorizado[gid]);
  return num(f && f[gid]);
}

/* Escala proporcionalmente una lista de entradas {v} para que su suma no
   exceda el límite autorizado. Redondea a 0.01 m³ y reparte el residuo. */
function geoScaleEntries(entries, limit) {
  const total = sum(entries, (e) => e.v);
  const target = Math.max(0, Math.round(num(limit) * 100) / 100);
  if (total <= 0 || total <= target + 1e-9) return false;
  const factor = target / total;
  let used = 0;
  let largest = null;
  for (const e of entries) {
    e.finalV = Math.floor(e.v * factor * 100 + 1e-6) / 100;
    used += e.finalV;
    if (!largest || e.v > largest.v) largest = e;
  }
  const rest = Math.round((target - used) * 100) / 100;
  if (rest > 0 && largest) {
    largest.finalV = round(largest.finalV + rest, 2);
    used = round(used + rest, 2);
  }
  if (used > target + 1e-9 && largest) {
    largest.finalV = Math.max(0, round(largest.finalV - (used - target), 2));
  }
  return true;
}

/* Calcula los volúmenes ajustados al límite autorizado de la clave para la
   importación y las observaciones que se guardan en autorización y rodales. */
function geoAuthorizedLimits(p, sel) {
  if (!p) return null;
  const auth = authForPredio(p);
  if (!auth) return null;
  const values = new Map();
  const original = new Map();
  for (const f of sel) {
    const o = {};
    for (const g of db.config.grupos) o[g.id] = geoFeatureAut(f, g.id);
    values.set(f, { ...o });
    original.set(f, { ...o });
  }
  const yearObs = [];
  let changed = false;
  for (const grp of geoControlGroups(sel)) {
    const year = grp.year;
    const ay = authYear(auth, year);
    if (!(ay.total > 0)) continue;
    const ctl = authControlForYear(auth, p, year);
    const lines = [];
    for (const g of db.config.grupos) {
      const gAuth = Math.max(0, num(ay.byGroup[g.id]));
      const add = sum(grp.features, (f) => num(values.get(f)[g.id]));
      const assigned = num(ctl.assignedByGroup[g.id]);
      if (!volOver(assigned + add, gAuth)) continue;
      const allowed = Math.max(0, gAuth - assigned);
      const entries = grp.features
        .map((f) => ({ f, gid: g.id, v: num(values.get(f)[g.id]) }))
        .filter((e) => e.v > 0);
      if (!entries.length) continue;
      geoScaleEntries(entries, allowed);
      for (const e of entries) values.get(e.f)[g.id] = round(e.finalV, 2);
      const finalAdd = sum(entries, (e) => e.finalV);
      changed = true;
      lines.push({
        gid: g.id, nombre: g.nombre,
        original: add, assigned, cupo: gAuth, final: finalAdd, excess: Math.max(0, add - finalAdd), entries
      });
    }
    const totalAdd = sum(grp.features, (f) => sum(db.config.grupos.map((g) => num(values.get(f)[g.id]))));
    const assignedTotal = num(ctl.assignedTotal);
    if (volOver(assignedTotal + totalAdd, ay.total)) {
      const allowed = Math.max(0, ay.total - assignedTotal);
      const entries = [];
      for (const f of grp.features) {
        for (const g of db.config.grupos) {
          const v = num(values.get(f)[g.id]);
          if (v > 0) entries.push({ f, gid: g.id, v });
        }
      }
      if (entries.length) {
        geoScaleEntries(entries, allowed);
        for (const e of entries) values.get(e.f)[e.gid] = round(e.finalV, 2);
        const finalAdd = sum(entries, (e) => e.finalV);
        changed = true;
        lines.push({
          gid: '', nombre: 'Total',
          original: totalAdd, assigned: assignedTotal, cupo: ay.total, final: finalAdd, excess: Math.max(0, totalAdd - finalAdd)
        });
      }
    }
    for (const l of lines) {
      if (l.entries) {
        l.final = sum(grp.features, (f) => num(values.get(f)[l.gid]));
        l.excess = Math.max(0, l.original - l.final);
      }
    }
    if (lines.length) yearObs.push({ year, lines });
  }
  if (!changed) return { changed: false, values, featureNotes: new Map(), authNote: '' };
  const stamp = nowISO().slice(0, 10);
  const featureNotes = new Map();
  for (const f of sel) {
    const a = original.get(f);
    const b = values.get(f);
    const parts = [];
    for (const g of db.config.grupos) {
      if (Math.abs(num(b[g.id]) - num(a[g.id])) >= 0.005) {
        parts.push(g.nombre + ': ' + fmt(a[g.id], 2) + ' → ' + fmt(b[g.id], 2) + ' m³');
      }
    }
    if (parts.length) featureNotes.set(f, '[' + stamp + '] Ajuste automático al límite autorizado del oficio: ' + parts.join(' · ') + '.');
  }
  const authLines = yearObs.map((y) =>
    'Clave ' + y.year + ': ' + y.lines.map((l) =>
      l.nombre + ' — archivo ' + fmt(l.original, 2) + ' m³, ya asignado ' + fmt(l.assigned, 2) + ' m³, autorizado ' + fmt(l.cupo, 2) + ' m³; se asignan ' + fmt(l.final, 2) + ' m³ (exceso ' + fmt(l.excess, 2) + ' m³)'
    ).join('; ') + '.'
  ).join(' ');
  const authNote = '[' + stamp + '] Importación de rodales con ajuste al límite autorizado. ' + authLines +
    ' Rodales ajustados: ' + featureNotes.size + '.';
  return { changed: true, values, featureNotes, authNote };
}

/* Compara la importación seleccionada con el cupo autorizado de la clave. */
function geoImportControl(p, year, sel) {
  if (!p) return null;
  const auth = authForPredio(p);
  if (!auth) return null;
  const ay = authYear(auth, year);
  if (!(ay.total > 0)) return null;
  const ctl = authControlForYear(auth, p, year);
  const addBy = {};
  let addTotal = 0;
  for (const g of db.config.grupos) addBy[g.id] = 0;
  for (const f of sel) {
    for (const g of db.config.grupos) {
      const v = geoFeatureAut(f, g.id);
      addBy[g.id] += v;
      addTotal += v;
    }
  }
  const msgs = [];
  const groups = db.config.grupos.map((g) => {
    const gAuth = num(ay.byGroup[g.id]);
    const assigned = num(ctl.assignedByGroup[g.id]);
    const add = addBy[g.id];
    const after = assigned + add;
    const avail = gAuth > 0 ? Math.max(0, gAuth - assigned) : 0;
    const over = volOver(after, gAuth);
    if (over) msgs.push(g.nombre + ': se asignan ' + fmt(add, 0) + ' m³ y solo quedan ' + fmt(avail, 0) + ' m³ disponibles (exceso de ' + fmt(after - gAuth, 0) + ' m³)');
    return { id: g.id, nombre: g.nombre, auth: gAuth, assigned, add, after, avail, over, noQuota: gAuth <= 0 && after > 0.01 };
  });
  const totalAfter = ctl.assignedTotal + addTotal;
  const totalOver = volOver(totalAfter, ay.total);
  const totalAvail = Math.max(0, ay.total - ctl.assignedTotal);
  if (totalOver) msgs.push('Total: se asignan ' + fmt(addTotal, 0) + ' m³ y solo quedan ' + fmt(totalAvail, 0) + ' m³ del periodo (exceso de ' + fmt(totalAfter - ay.total, 0) + ' m³)');
  return {
    year, ay, ctl, addBy, addTotal, groups, totalAfter, totalOver, totalAvail, msgs,
    shortfallAfter: volMissing(ay.total, totalAfter)
  };
}

function geoControlBlockHTML(year, info) {
  if (!info) {
    return '<div class="geo-control-year"><p class="hint-text">La clave ' + esc(year) + ' no tiene volumen autorizado capturado en el oficio; no se aplicará tope de volumen para esa anualidad.</p></div>';
  }
  const rows = info.groups.map((g) => {
    const state = g.noQuota ? '<span class="tag warn">Sin cupo</span>'
      : g.over ? '<span class="tag warn">Excede · se ajusta</span>'
      : g.after <= 0 ? '<span class="tag muted">Sin asignar</span>'
      : volMissing(g.auth, g.after) > 0 ? '<span class="tag warn">Faltan ' + fmt(g.auth - g.after, 0) + ' m³</span>'
      : '<span class="tag ok">Completo</span>';
    return '<tr><td>' + esc(g.nombre) + '</td>' +
      '<td class="num">' + fmt(g.auth, 0) + '</td>' +
      '<td class="num">' + fmt(g.assigned, 0) + '</td>' +
      '<td class="num">' + fmt(g.add, 0) + '</td>' +
      '<td class="num">' + fmt(g.avail, 0) + '</td>' +
      '<td>' + state + '</td></tr>';
  }).join('');
  const totalState = info.totalOver ? '<span class="tag warn">Excede · se ajusta</span>'
    : info.shortfallAfter > 0 ? '<span class="tag warn">Faltan ' + fmt(info.shortfallAfter, 0) + ' m³</span>'
    : '<span class="tag ok">Completo</span>';
  return '<div class="geo-control-year">' +
    '<div class="section-head" style="margin-top:10px"><h2>Control de la clave ' + esc(year) + '</h2>' + totalState + '</div>' +
    '<div class="auth-table-wrap"><table class="auth-table control-table"><thead><tr><th>Grupo</th><th class="num">Autorizado</th><th class="num">Ya asignado</th><th class="num">Importa</th><th class="num">Disponible</th><th>Estado</th></tr></thead><tbody>' +
      rows +
      '<tr class="auth-total-row"><td><b>Total</b></td><td class="num"><b>' + fmt(info.ay.total, 0) + '</b></td><td class="num"><b>' + fmt(info.ctl.assignedTotal, 0) + '</b></td><td class="num"><b>' + fmt(info.addTotal, 0) + '</b></td><td class="num"><b>' + fmt(info.totalAvail, 0) + '</b></td><td>' + totalState + '</td></tr>' +
    '</tbody></table></div>' +
    (info.msgs.length
      ? '<div class="auth-note warn"><b>Observación:</b> la selección excede el volumen autorizado. Al importar se tomará el límite autorizado del oficio y se ajustarán proporcionalmente los volúmenes de los rodales seleccionados para poder continuar.<br>' + info.msgs.map((m) => esc(m)).join('<br>') + '</div>'
      : '<div class="auth-note">La importación cabe en el volumen autorizado de la clave ' + esc(year) + '. ' +
        (info.shortfallAfter > 0 ? 'Después de importar faltarán <b>' + fmt(info.shortfallAfter, 0) + ' m³</b> por asignar.' : 'El cupo queda completo.') + '</div>') +
    '</div>';
}

function updateGeoSummary() {
  if (!geoDraft) return;
  const el = $('#geo-summary');
  if (!el) return;
  const sel = geoDraft.features.filter((f) => f.include);
  const ha = sum(sel, (f) => f.superficieHa);
  const vol = sum(sel, (f) => num(f.pino) + num(f.oconif) + num(f.hojosa));
  const exi = sum(sel, (f) => num(f.exPino) + num(f.exOconif) + num(f.exHojosa));
  const counts = { dentro: 0, parcial: 0, fuera: 0, sin_autorizacion: 0 };
  for (const f of sel) counts[(f.validacion && f.validacion.estado) || 'sin_autorizacion']++;
  const groups = geoControlGroups(sel);
  el.innerHTML = '<b>' + sel.length + '</b> de ' + geoDraft.features.length + ' rodales · <b>' + fmt(ha, 2) + ' ha</b>' +
    ' · <b>' + fmt(vol, 0) + ' m³</b> autorizados · <b>' + fmt(exi, 0) + ' m³</b> de existencias reales' +
    (groups.length ? ' · <b>' + groups.length + '</b> anualidad' + (groups.length === 1 ? '' : 'es') : '') +
    '<div class="valid-counts">' +
      '<span class="valid-tag ok">' + counts.dentro + ' dentro</span>' +
      '<span class="valid-tag warn">' + counts.parcial + ' parciales</span>' +
      '<span class="valid-tag bad">' + counts.fuera + ' fuera</span>' +
      (counts.sin_autorizacion ? '<span class="valid-tag muted">' + counts.sin_autorizacion + ' sin validar</span>' : '') +
    '</div>';

  const ctlEl = $('#geo-control');
  if (ctlEl) {
    const p = geoDraft.target !== '__new' ? getPredio(geoDraft.target) : null;
    const auth = p ? authForPredio(p) : null;
    if (!p) {
      ctlEl.innerHTML = '<p class="hint-text">Predio nuevo: el control de volumen se aplicará al vincular el oficio SEMARNAT.</p>';
    } else if (!auth) {
      ctlEl.innerHTML = '<p class="hint-text">Este predio no tiene autorización vinculada; no se aplicará tope de volumen.</p>';
    } else if (!sel.length) {
      ctlEl.innerHTML = '<p class="hint-text">Selecciona al menos un rodal para calcular el control de volumen.</p>';
    } else {
      ctlEl.innerHTML = groups.map((g) => geoControlBlockHTML(g.year, geoImportControl(p, g.year, g.features))).join('');
    }
  }

  const note = $('#geo-validation-note');
  if (note) {
    const auth = geoDraft.auth;
    note.innerHTML = auth
      ? 'Validación contra la poligonal de <b>' + esc(auth.predio || auth.oficio || 'la autorización') + '</b>' +
        (authAreaHa(auth) ? ' (' + fmt(authAreaHa(auth), 2) + ' ha)' : '') +
        '. Los rodales marcados como <b>fuera</b> se desactivaron; revísalos antes de importar.'
      : geoDraft.target === '__new'
        ? 'El predio nuevo todavía no tiene poligonal autorizada. Podrás validar los rodales al vincular el oficio SEMARNAT.'
        : 'Este predio no tiene una poligonal autorizada vinculada. Carga el oficio para validar la ubicación de los rodales.';
  }
  const btn = document.querySelector('[data-action="confirm-import-geo"]');
  if (btn) btn.disabled = !sel.length;
}

function parseGeoImport() {
  if (!geoFiles.length) { toast('Elige un archivo KML, SHP o GeoJSON'); return; }
  const target = ($('#geo-predio') && $('#geo-predio').value) || '__new';
  let newName = ($('#geo-new-name') && $('#geo-new-name').value || '').trim();
  if (target === '__new' && !newName) newName = fileBase(geoFiles[0].name);
  const btn = $('#geo-parse-btn');
  if (btn) { btn.disabled = true; btn.textContent = 'Analizando…'; }
  parseGeoFiles(geoFiles).then((features) => {
    if (!features.length) {
      toast('No se encontraron polígonos en el archivo');
      if (btn) { btn.disabled = false; btn.textContent = 'Analizar archivo'; }
      return;
    }
    const p = target !== '__new' ? getPredio(target) : null;
    const auth = p ? authForPredio(p) : null;
    const authGeom = auth ? authGeometry(auth) : null;
    for (const f of features) {
      f.validacion = authGeom
        ? { ...geometryWithin(f.geometria, authGeom), authId: auth.id, fecha: nowISO() }
        : { estado: 'sin_autorizacion', pct: 0, n: 0, dentro: 0, authId: auth ? auth.id : '', fecha: nowISO() };
      /* Los rodales que caen fuera del oficio quedan desactivados por
         seguridad; el usuario puede activarlos con una confirmación. */
      if (f.validacion.estado === 'fuera') f.include = false;
    }
    geoDraft = {
      features,
      target,
      newName,
      fileName: geoFiles[0].name,
      auth,
      useFileYear: features.some((f) => num(f.anualidad) > 0),
      year: p ? predioDefaultYear(p) : (features.find((f) => num(f.anualidad) > 0) || {}).anualidad || new Date().getFullYear(),
      page: 0
    };
    renderGeoPreview();
  }).catch((err) => {
    console.error(err);
    toast('No se pudo leer: ' + (err && err.message ? err.message : 'formato no compatible'));
    if (btn) { btn.disabled = false; btn.textContent = 'Analizar archivo'; }
  });
}

function confirmGeoImport() {
  if (!geoDraft) return;
  const sel = geoDraft.features.filter((f) => f.include);
  if (!sel.length) { toast('Selecciona al menos un rodal'); return; }
  const risk = sel.filter((f) => f.validacion && (f.validacion.estado === 'fuera' || f.validacion.estado === 'parcial'));
  if (risk.length) { geoImportWarning(risk, sel); return; }
  commitGeoImport();
}

function geoImportWarning(risk, sel) {
  const rows = risk.slice(0, 12).map((f) =>
    '<div class="kv"><span>Rodal ' + esc(f.numero) + ' · ' + fmt(f.superficieHa, 2) + ' ha</span>' +
    '<b>' + validacionBadge(f.validacion) + '</b></div>'
  ).join('');
  openSheet(
    sheetHead('Revisar ubicación', risk.length + ' de ' + sel.length + ' rodales no están completamente dentro de la poligonal autorizada.') +
    '<div class="callout warn">La poligonal del oficio es el límite del aprovechamiento. Importar un rodal fuera de ella puede invalidar el informe y la trazabilidad ante la SEMARNAT.</div>' +
    '<div class="card">' + rows + (risk.length > 12 ? '<p class="hint-text">y ' + (risk.length - 12) + ' más…</p>' : '') + '</div>' +
    '<p class="hint-text">Vuelve a la revisión para desmarcar los rodales, corrige el archivo o confirma la importación bajo tu responsabilidad.</p>' +
    '<div class="sheet-actions">' +
      '<button class="btn" data-action="back-geo-preview">Volver a revisar</button>' +
      '<button class="btn danger" data-action="confirm-import-geo-force">Importar de todos modos</button>' +
    '</div>'
  );
}

function commitGeoImport() {
  if (!geoDraft) return;
  const sel = geoDraft.features.filter((f) => f.include);
  if (!sel.length) { toast('Selecciona al menos un rodal'); return; }
  const download = $('#geo-download') && $('#geo-download').checked;
  let p;
  let target = geoDraft.target;
  const firstYear = (sel.find((f) => num(f.anualidad) > 0) || {}).anualidad;
  const baseYear = (geoDraft.useFileYear && firstYear) || num(geoDraft.year) || new Date().getFullYear();
  if (target === '__new' && !canManageData()) { toast('Solo un administrador o responsable técnico puede crear predios nuevos'); return; }
  let limits = null;
  if (target !== '__new') {
    p = getPredio(target);
    if (!p) { toast('Predio no encontrado'); return; }
    limits = geoAuthorizedLimits(p, sel);
  } else {
    p = {
      id: uid(), nombre: geoDraft.newName || fileBase(geoDraft.fileName),
      municipio: '', estado: 'Durango', anualidad: baseYear,
      superficieHa: round(sum(sel, (f) => f.superficieHa), 2), rodales: []
    };
    db.predios.unshift(p);
    assignNewPredioToCurrentLocalUser(p.id);
  }
  const usedYears = new Set();
  for (const f of sel) {
    const year = geoFeatureYear(f);
    usedYears.add(year);
    const autorizado = {};
    const existencias = {};
    const limVals = limits && limits.changed ? limits.values.get(f) : null;
    for (const g of db.config.grupos) {
      autorizado[g.id] = limVals
        ? num(limVals[g.id])
        : num((f.autorizado || {})[g.id] != null ? f.autorizado[g.id] : f[g.id]);
      existencias[g.id] = num((f.existencias || {})[g.id] != null
        ? f.existencias[g.id]
        : f['ex' + g.id.charAt(0).toUpperCase() + g.id.slice(1)]);
    }
    const existTotal = sum(Object.values(existencias), (x) => x);
    const obs = limits && limits.changed ? (limits.featureNotes.get(f) || '') : '';
    const sameYear = p.rodales.filter((x) => String(x.anualidad) === String(year));
    p.rodales.push({
      id: uid(),
      numero: uniqueNumero(sameYear, f.numero || f.nombre || String(p.rodales.length + 1)),
      nombre: f.nombre || '',
      anualidad: year,
      superficieHa: num(f.superficieHa) || round(areaHa(f.geometria), 2),
      intensidad: Math.max(0, Math.min(100, num(f.intensidad) || 30)),
      clasSup: f.clasSup || '',
      tratamiento: f.tratamiento || '',
      metodoManejo: f.metodoManejo || guessManejoFromText(f.tratamiento || '').metodo,
      tratamientoSilvicola: f.tratamientoSilvicola || guessManejoFromText(f.tratamiento || '').tratamiento,
      subclas: f.subclas || '',
      nsup: num(f.nsup),
      autorizado,
      existencias,
      existTotal,
      observaciones: obs,
      validacion: f.validacion || null,
      geometria: f.geometria,
      marqueos: [],
      activoMarqueo: null,
      marcas: [],
      fauna: []
    });
  }
  if (limits && limits.changed && limits.authNote) {
    const auth = authForPredio(p);
    if (auth) {
      auth.observaciones = (auth.observaciones ? String(auth.observaciones).replace(/\s+$/, '') + '\n' : '') + limits.authNote;
    }
  }
  if (!p.superficieHa) p.superficieHa = round(sum(p.rodales, (r) => r.superficieHa), 2);
  save();
  const adjCount = limits && limits.changed ? limits.featureNotes.size : 0;
  const bounds = boundsOfRodales(sel.map((f) => ({ r: { geometria: f.geometria } })));
  const label = p.nombre;
  const ha = sum(sel, (f) => num(f.superficieHa) || round(areaHa(f.geometria), 2));
  const fuera = sel.filter((f) => f.validacion && f.validacion.estado === 'fuera').length;
  const yearKeys = Array.from(usedYears).filter((y) => y > 0);
  ui.anualidadOpen = String(yearKeys.length ? Math.max(...yearKeys) : (baseYear || ''));
  geoDraft = null;
  geoFiles = [];
  closeSheet();
  go({ name: 'mapa', predioId: p.id });
  toast(sel.length + ' rodales importados' +
    (yearKeys.length > 1 ? ' en ' + yearKeys.length + ' anualidades' : yearKeys.length ? ' · clave ' + yearKeys[0] : '') +
    (adjCount ? ' · ' + adjCount + ' ajustado' + (adjCount === 1 ? '' : 's') + ' al límite autorizado (ver observación)' : '') +
    (fuera ? ' · ' + fuera + ' fuera de la poligonal' : ''),
    { label: 'Ver resumen', action: 'open-anualidades-sheet', predio: p.id });
  if (download && bounds && navigator.onLine) {
    setTimeout(() => downloadTilesSheet({ areas: [{ bounds, ha, label }], label }), 650);
  }
}

/* ---------------- descarga de teselas ---------------- */
function lon2tile(lon, z) { return Math.floor((lon + 180) / 360 * Math.pow(2, z)); }
function lat2tile(lat, z) {
  const r = lat * Math.PI / 180;
  return Math.floor((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * Math.pow(2, z));
}
function tileUrl(z, x, y) {
  return 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/' + z + '/' + y + '/' + x;
}
function expandBounds(b, meters) {
  if (!b) return b;
  const m = num(meters);
  if (!m) return b;
  const dLat = m / 111320;
  const mid = (b.north + b.south) / 2;
  const dLng = m / (111320 * Math.max(0.2, Math.cos(mid * Math.PI / 180)));
  return { south: b.south - dLat, north: b.north + dLat, west: b.west - dLng, east: b.east + dLng };
}
function tilesForBounds(b, minZ, maxZ) {
  const out = [];
  for (let z = minZ; z <= maxZ; z++) {
    const x0 = lon2tile(b.west, z), x1 = lon2tile(b.east, z);
    const y0 = lat2tile(b.north, z), y1 = lat2tile(b.south, z);
    for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) out.push({ z, x, y, url: tileUrl(z, x, y) });
  }
  return out;
}

/* Varias zonas: se descargan por separado para no cubrir el vacío entre predios.
   El margen (m) amplía cada polígono para poder navegar alrededor del rodal. */
function tilesForAreas(areas, minZ, maxZ, margin) {
  const seen = new Map();
  for (const a of areas) {
    const b = expandBounds(a.bounds, margin);
    for (const t of tilesForBounds(b, minZ, maxZ)) {
      /* Si la zona trae polígono, se descartan las teselas que sólo caen en
         el rectángulo envolvente. Con margen se conserva el rectángulo para
         poder navegar alrededor del polígono. */
      if (a.geom && !num(margin) && !tileTouchesGeometry(t, a.geom)) continue;
      seen.set(t.url, t);
    }
  }
  return Array.from(seen.values());
}

function tileBounds(t) {
  const n = Math.pow(2, t.z);
  const west = t.x / n * 360 - 180;
  const east = (t.x + 1) / n * 360 - 180;
  const lat = (y) => {
    const m = Math.PI - 2 * Math.PI * y / n;
    return 180 / Math.PI * Math.atan(0.5 * (Math.exp(m) - Math.exp(-m)));
  };
  return { north: lat(t.y), south: lat(t.y + 1), west, east };
}

function segmentHitsRect(a, b, r) {
  let t0 = 0, t1 = 1;
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const p = [-dx, dx, -dy, dy];
  const q = [a[0] - r.west, r.east - a[0], a[1] - r.south, r.north - a[1]];
  for (let i = 0; i < 4; i++) {
    if (p[i] === 0) { if (q[i] < 0) return false; continue; }
    const t = q[i] / p[i];
    if (p[i] < 0) { if (t > t1) return false; if (t > t0) t0 = t; }
    else { if (t < t0) return false; if (t < t1) t1 = t; }
  }
  return true;
}

/* Una tesela entra si su centro está dentro del polígono, si algún vértice
   del polígono cae dentro de la tesela o si un borde la cruza. */
function tileTouchesGeometry(t, geom) {
  const r = tileBounds(t);
  const gb = geometryBounds(geom);
  if (!gb || r.north < gb.south || r.south > gb.north || r.east < gb.west || r.west > gb.east) return false;
  const centerLng = (r.west + r.east) / 2, centerLat = (r.south + r.north) / 2;
  if (pointInGeometry(centerLng, centerLat, geom)) return true;
  for (const { ring } of geometryRings(geom)) {
    for (const p of ring) {
      if (p[0] >= r.west && p[0] <= r.east && p[1] >= r.south && p[1] <= r.north) return true;
    }
    for (let i = 0; i < ring.length; i++) {
      if (segmentHitsRect(ring[i], ring[(i + 1) % ring.length], r)) return true;
    }
  }
  return false;
}

function estimateStorage() {
  if (navigator.storage && navigator.storage.estimate) {
    return navigator.storage.estimate().catch(() => null);
  }
  return Promise.resolve(null);
}

function humanBytes(n) {
  n = num(n);
  if (!n) return '—';
  if (n >= 1073741824) return fmt(n / 1073741824, 1) + ' GB';
  if (n >= 1048576) return fmt(n / 1048576, 0) + ' MB';
  return fmt(n / 1024, 0) + ' KB';
}

async function ensurePersistentStorage() {
  try {
    if (navigator.storage && navigator.storage.persist && navigator.storage.persisted) {
      const has = await navigator.storage.persisted();
      if (!has) await navigator.storage.persist();
    }
  } catch (e) {}
}

async function acquireWakeLock() {
  try {
    if ('wakeLock' in navigator) {
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => { wakeLock = null; });
    }
  } catch (e) {}
}

function releaseWakeLock() {
  try { if (wakeLock) wakeLock.release(); } catch (e) {}
  wakeLock = null;
}

function areasForPredios(predios) {
  const areas = [];
  for (const p of predios) {
    const items = collectRodales(p.id);
    const bounds = boundsOfRodales(items);
    if (bounds) {
      const ha = sum(items, (x) => x.r.superficieHa);
      areas.push({ bounds, ha, label: p.nombre + ' (' + items.length + ' rodales)' });
    }
  }
  return areas;
}

function downloadTilesSheetForRoute() {
  if (route.authId) {
    const a = autorizacionById(route.authId);
    const geom = authGeometry(a);
    if (!geom) { toast('La autorización no tiene un polígono válido'); return; }
    const bounds = geometryBounds(geom);
    if (!bounds) { toast('No se pudo calcular el área del polígono'); return; }
    const ha = authAreaHa(a);
    downloadTilesSheet({ areas: [{ bounds, ha, geom, label: 'la poligonal autorizada' }], label: 'la poligonal autorizada (' + fmt(ha, 0) + ' ha)' });
    return;
  }
  const p = route.predioId ? getPredio(route.predioId) : null;
  if (route.rodalId) {
    const items = collectRodales(route.predioId).filter((x) => x.r.id === route.rodalId);
    const bounds = boundsOfRodales(items);
    if (!bounds) { toast('Este rodal no tiene polígono'); return; }
    const ha = sum(items, (x) => x.r.superficieHa);
    downloadTilesSheet({ areas: [{ bounds, ha, label: 'el rodal ' + items[0].r.numero }], label: 'el rodal ' + items[0].r.numero });
    return;
  }
  const areas = areasForPredios(p ? [p] : visiblePredios());
  if (!areas.length) { toast('No hay rodales georreferenciados en esta vista'); return; }
  downloadTilesSheet({
    areas,
    label: p ? 'el predio ' + p.nombre : 'todos los predios (' + areas.length + ' zonas)'
  });
}

function downloadAllTilesSheet() {
  const areas = areasForPredios(visiblePredios());
  if (!areas.length) { toast('No hay rodales georreferenciados'); return; }
  const rodales = collectRodales(null).length;
  downloadTilesSheet({ areas, label: 'todos los predios (' + areas.length + ' zonas, ' + rodales + ' rodales)' });
}

function downloadTilesSheet({ areas, bounds, label }) {
  if (!navigator.onLine) { toast('Conéctate para descargar las imágenes'); return; }
  if (!areas) areas = bounds ? [{ bounds, ha: 0, label }] : [];
  if (!areas.length) { toast('No hay zonas para descargar'); return; }
  const totalHa = sum(areas, (a) => a.ha || 0);
  const defaultSet = totalHa > 10000 ? 'rapido' : 'detalle';
  tileJob = { areas, label, set: defaultSet, margin: 0, running: false, controller: null };
  const options = Object.entries(ZOOM_SETS).map(([id, set]) => {
    const n = tilesForAreas(areas, set.min, set.max, 0).length;
    const mb = n * TILE_EST_BYTES / 1048576;
    return '<option value="' + id + '"' + (id === defaultSet ? ' selected' : '') + '>' +
      set.nombre + ' · ' + fmt(n, 0) + ' teselas · ~' + fmt(mb, 0) + ' MB</option>';
  }).join('');
  openSheet(
    sheetHead('Mapa sin conexión', 'Guarda las imágenes satelitales de ' + label + ' antes de salir a campo.') +
    '<div class="field-row">' +
      '<label class="field"><span>Nivel de detalle</span><select id="tile-zoom">' + options + '</select></label>' +
      '<label class="field"><span>Margen alrededor</span><select id="tile-margin">' +
        '<option value="0" selected>Sin margen</option>' +
        '<option value="250">250 m</option>' +
        '<option value="500">500 m</option>' +
        '<option value="1000">1 km</option>' +
      '</select></label>' +
    '</div>' +
    '<div class="tile-summary" id="tile-summary"></div>' +
    '<p class="micro-help" id="tile-quota" style="text-align:left;margin:-4px 0 10px"></p>' +
    '<div class="progress lite" id="tile-progress-wrap" hidden><i id="tile-progress" style="width:0%"></i></div>' +
    '<p class="micro-help" id="tile-progress-text" style="text-align:left"></p>' +
    '<p class="hint-text">Se reanuda solo: las teselas ya guardadas se omiten. Para 50 000 ha usa “Rápido” (z14–16) o descarga por predio. Mantén la app abierta y el equipo conectado a la corriente; puede tardar según la señal.</p>' +
    '<div class="sheet-actions">' +
      '<button class="btn" id="tile-cancel" data-action="close-sheet">Cancelar</button>' +
      '<button class="btn primary" data-action="start-tile-download" id="tile-start">Descargar</button>' +
    '</div>'
  );
  updateTileSummary();
  refreshTileQuota();
}

function refreshTileQuota() {
  const el = $('#tile-quota');
  if (!el) return;
  estimateStorage().then((est) => {
    if (!el.isConnected) return;
    if (!est || !est.quota) { el.textContent = 'Tope de seguridad: ' + fmt(TILE_HARD_MAX, 0) + ' teselas por descarga.'; return; }
    const free = Math.max(0, est.quota - (est.usage || 0));
    el.textContent = 'Espacio libre para mapas: ' + humanBytes(free) + ' · tope por descarga: ' + fmt(TILE_HARD_MAX, 0) + ' teselas.';
  });
}

function updateTileSummary() {
  const el = $('#tile-summary');
  if (!el || !tileJob) return;
  const sel = $('#tile-zoom');
  if (sel) tileJob.set = sel.value;
  const mSel = $('#tile-margin');
  if (mSel) tileJob.margin = num(mSel.value);
  const set = ZOOM_SETS[tileJob.set] || ZOOM_SETS.detalle;
  const n = tilesForAreas(tileJob.areas, set.min, set.max, tileJob.margin).length;
  const mb = n * TILE_EST_BYTES / 1048576;
  if (sel) {
    for (const opt of sel.options) {
      const s = ZOOM_SETS[opt.value];
      if (!s) continue;
      const on = tilesForAreas(tileJob.areas, s.min, s.max, tileJob.margin).length;
      opt.textContent = s.nombre + ' · ' + fmt(on, 0) + ' teselas · ~' + fmt(on * TILE_EST_BYTES / 1048576, 0) + ' MB';
    }
  }
  const ha = sum(tileJob.areas, (a) => a.ha || 0);
  el.innerHTML = (ha ? '<b>' + fmt(ha, 0) + ' ha</b> · ' : '') +
    '<b>' + fmt(n, 0) + '</b> teselas · aprox. <b>' + fmt(mb, 1) + ' MB</b>' +
    (n > TILE_HARD_MAX ? '<span class="warn-text"> · se limitará a ' + fmt(TILE_HARD_MAX, 0) + '</span>' : '');
  const btn = $('#tile-start');
  if (btn && !tileJob.running) btn.textContent = 'Descargar ' + fmt(Math.min(n, TILE_HARD_MAX), 0) + ' teselas';
}

async function startTileDownload(el) {
  if (!tileJob || tileJob.running) return;
  const set = ZOOM_SETS[tileJob.set] || ZOOM_SETS.detalle;
  const all = tilesForAreas(tileJob.areas, set.min, set.max, tileJob.margin);
  if (!all.length) { toast('No hay teselas para descargar'); return; }

  await ensurePersistentStorage();
  const est = await estimateStorage();
  const free = est && est.quota ? Math.max(0, est.quota - (est.usage || 0)) : Infinity;
  const maxBySpace = free === Infinity ? all.length : Math.floor((free * 0.92) / TILE_EST_BYTES);
  const limit = Math.min(all.length, TILE_HARD_MAX, Math.max(0, maxBySpace));
  if (!limit) { toast('No hay espacio libre suficiente; libera espacio o borra mapas'); return; }
  const list = all.slice(0, limit);
  const truncated = limit < all.length;

  tileJob.running = true;
  tileJob.controller = new AbortController();
  acquireWakeLock();
  const btn = el || $('#tile-start');
  if (btn) { btn.disabled = true; btn.textContent = 'Descargando…'; }
  const cancel = $('#tile-cancel');
  if (cancel) { cancel.textContent = 'Detener'; cancel.dataset.action = 'cancel-tile-download'; }
  const wrap = $('#tile-progress-wrap');
  if (wrap) wrap.hidden = false;
  const bar = $('#tile-progress');
  const txt = $('#tile-progress-text');

  let done = 0, ok = 0, fail = 0, skipped = 0;
  const update = () => {
    if (bar) bar.style.width = ((done / list.length) * 100).toFixed(1) + '%';
    if (txt) {
      txt.textContent = fmt(done, 0) + ' de ' + fmt(list.length, 0) + ' · ' + fmt(ok, 0) + ' nuevas' +
        (skipped ? ' · ' + fmt(skipped, 0) + ' ya estaban' : '') +
        (fail ? ' · ' + fmt(fail, 0) + ' fallidas' : '');
    }
  };

  try {
    const cache = await caches.open(TILE_CACHE);
    const have = new Set((await cache.keys()).map((r) => r.url));
    const signal = tileJob.controller.signal;
    const CONCURRENCY = 8;

    for (let i = 0; i < list.length; i += CONCURRENCY) {
      if (signal.aborted) break;
      await Promise.all(list.slice(i, i + CONCURRENCY).map(async (t) => {
        try {
          if (have.has(t.url)) { skipped++; done++; return; }
          let res = null;
          try { res = await fetch(t.url, { signal }); }
          catch (e) {
            try { res = await fetch(t.url, { mode: 'no-cors', signal }); } catch (e2) { res = null; }
          }
          if (res && (res.ok || res.type === 'opaque')) {
            try { await cache.put(t.url, res.clone()); ok++; have.add(t.url); } catch (e) { fail++; }
          } else fail++;
        } catch (e) { fail++; }
        done++;
      }));
      update();
      if (i % (CONCURRENCY * 40) === 0) refreshTileStatus();
    }

    done = list.length;
    update();
    if (btn) { btn.disabled = false; btn.textContent = truncated ? 'Listo · ' + fmt(limit, 0) + ' de ' + fmt(all.length, 0) : 'Listo'; }
    if (txt) {
      txt.textContent = signal.aborted
        ? 'Descarga detenida · ' + fmt(ok, 0) + ' nuevas · ' + fmt(skipped, 0) + ' ya estaban'
        : 'Listo · ' + fmt(ok, 0) + ' nuevas · ' + fmt(skipped, 0) + ' ya estaban' + (fail ? ' · ' + fmt(fail, 0) + ' fallidas' : '') +
          (truncated ? '. Se guardó lo que cabía en el espacio libre; borra mapas o descarga por predio y vuelve a ejecutar.' : '');
    }
    tileJob.running = false;
    tileJob.controller = null;
    releaseWakeLock();
    refreshTileStatus();
    refreshTileQuota();
    if (cancel) { cancel.textContent = 'Cerrar'; cancel.dataset.action = 'close-sheet'; }
    if (!signal.aborted) {
      toast('Mapa sin conexión listo · ' + fmt(ok, 0) + ' teselas nuevas' + (truncated ? ' (incompleto)' : ''));
      if (!truncated) setTimeout(() => { if (sheetOpen) closeSheet(); }, 1200);
    }
  } catch (e) {
    console.error(e);
    tileJob.running = false;
    tileJob.controller = null;
    releaseWakeLock();
    if (btn) { btn.disabled = false; btn.textContent = 'Reintentar'; }
    if (cancel) { cancel.textContent = 'Cerrar'; cancel.dataset.action = 'close-sheet'; }
    toast('La descarga se interrumpió');
  }
}

function abortTileDownload() {
  if (tileJob && tileJob.controller) {
    tileJob.controller.abort();
    const cancel = $('#tile-cancel');
    if (cancel) cancel.textContent = 'Deteniendo…';
    toast('Cancelando descarga…');
  }
}

async function clearTiles() {
  try {
    await caches.delete(TILE_CACHE);
    try { localStorage.setItem(TILE_SEED_KEY, '1'); } catch (e) {}
    closeSheet();
    refreshTileStatus();
    toast('Mapas sin conexión borrados');
  } catch (e) {
    toast('No se pudieron borrar los mapas');
  }
}

async function refreshTileStatus() {
  const el = $('#tile-status');
  if (!el) return;
  try {
    const cache = await caches.open(TILE_CACHE);
    const keys = await cache.keys();
    let usage = 0;
    const est = await estimateStorage();
    if (est) usage = est.usage || 0;
    el.textContent = fmt(keys.length, 0) + ' teselas' + (usage ? ' · ' + humanBytes(usage) + ' usados' : '');
  } catch (e) {
    el.textContent = '—';
  }
}

async function seedBundledTiles() {
  if (!navigator.onLine) return;
  try {
    const res = await fetch('vendor/offline/manifest.json', { cache: 'no-cache' });
    if (!res.ok) return;
    const man = await res.json();
    const tiles = man.tiles || [];
    if (!tiles.length) return;
    const cache = await caches.open(TILE_CACHE);
    const first = await cache.match(tiles[0].u);
    if (first && localStorage.getItem(TILE_SEED_KEY) === '1') return;
    let ok = 0;
    for (let i = 0; i < tiles.length; i += 5) {
      await Promise.all(tiles.slice(i, i + 5).map(async (t) => {
        try {
          if (await cache.match(t.u)) { ok++; return; }
          const r = await fetch('vendor/offline/' + t.f);
          if (r.ok) { await cache.put(t.u, r); ok++; }
        } catch (e) {}
      }));
      if (i % 25 === 0) await new Promise((r) => setTimeout(r, 0));
    }
    if (ok) {
      localStorage.setItem(TILE_SEED_KEY, '1');
      refreshTileStatus();
    }
  } catch (e) {
    console.warn('Mapa offline de ejemplo no disponible', e);
  }
}

/* ---------------- capas ---------------- */
function mapLayersSheet() {
  const base = (mapState && mapState.baseId) || localStorage.getItem(MAP_PREF_KEY) || 'sat';
  const trees = marksWithCoords().length;
  const rows = Object.entries(BASES).map(([id, b]) =>
    '<button class="layer-row' + (id === base ? ' on' : '') + '" data-action="map-layer" data-layer="' + id + '">' +
      '<span class="layer-ico">' + (id === 'sat' ? ICON.sat : id === 'calles' ? ICON.map : ICON.layers) + '</span>' +
      '<span class="layer-body"><b>' + b.nombre + '</b><small>' + (id === 'sat' ? 'Imágenes satelitales · disponible sin conexión' : id === 'calles' ? 'Calles y caminos · requiere conexión' : 'Relieve y curvas · requiere conexión') + '</small></span>' +
      '<span class="layer-check">' + (id === base ? ICON.check : '') + '</span>' +
    '</button>'
  ).join('');
  openSheet(
    sheetHead('Capas del mapa', 'Imagen base y herramientas de trabajo.') +
    '<div class="layer-list">' + rows + '</div>' +
    '<label class="check-row"><input type="checkbox" id="tree-toggle"' + (showTreeMarkers ? ' checked' : '') + '> Árboles marcados con GPS (' + trees + ')</label>' +
    '<p class="hint-text">Las imágenes satelitales se guardan desde “Descargar zona”. Los predios de ejemplo ya traen su mosaico.</p>' +
    '<div class="row-actions">' +
      '<button class="btn" data-action="map-download">' + ICON.sat + ' Descargar zona</button>' +
      '<button class="btn" data-action="map-fit">' + ICON.target + ' Ver todo</button>' +
    '</div>' +
    '<p class="micro-help" style="text-align:left">Imágenes © Esri, Maxar, Earthstar Geographics. Uso sujeto a los términos del proveedor.</p>'
  );
}

function authKmlText(a) {
  const geom = authGeometry(a);
  if (!geom) return '';
  const polys = geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates;
  const coords = (ring) => ring.map((p) => round(p[0], 8) + ',' + round(p[1], 8) + ',0').join(' ');
  const name = a.predio || a.resolutivoId || 'Polígono autorizado';
  const desc = [
    a.oficio ? 'Oficio: ' + a.oficio : '',
    a.bitacora ? 'Bitácora: ' + a.bitacora : '',
    a.vigencia ? 'Vigencia: ' + a.vigencia : '',
    'Superficie del polígono: ' + fmt(authAreaHa(a), 2) + ' ha',
    'Superficie oficial: ' + (a.superficieTotalHa ? fmt(a.superficieTotalHa, 2) + ' ha' : '—'),
    'Vértices: ' + (a.vertices || []).length,
    'Origen: ' + (a.datum || 'WGS84') + ' · UTM ' + (a.zonaUtm || 13) + 'N convertido a WGS84'
  ].filter(Boolean).join(' · ');
  const placemarks = polys.map((poly, i) =>
    '<Placemark><name>' + esc(name) + (polys.length > 1 ? ' ' + (i + 1) : '') + '</name>' +
    '<description>' + esc(desc) + '</description>' +
    '<Style><LineStyle><color>ff8a5a00</color><width>2</width></LineStyle>' +
    '<PolyStyle><color>248a5a00</color></PolyStyle></Style>' +
    '<Polygon><outerBoundaryIs><LinearRing><coordinates>' + coords(poly[0]) + '</coordinates></LinearRing></outerBoundaryIs></Polygon>' +
    '</Placemark>'
  ).join('');
  return '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<kml xmlns="http://www.opengis.net/kml/2.2"><Document>' +
    '<name>' + esc(name) + ' · polígono autorizado</name>' +
    '<description>' + esc(desc) + '</description>' + placemarks +
    '</Document></kml>';
}

function exportAuthKml(a) {
  if (!a) return;
  const kml = authKmlText(a);
  if (!kml) { toast('La autorización no tiene vértices suficientes para el KML'); return; }
  download('poligono_' + slug(a.predio || a.resolutivoId || 'semarnat') + '.kml', kml, 'application/vnd.google-earth.kml+xml');
  toast('KML del polígono descargado');
}

function exportGeoJSON(rodalId, predioId) {
  const p = getPredio(predioId);
  const r = p && (p.rodales || []).find((x) => x.id === rodalId);
  if (!p || !r) return;
  if (!r.geometria) { toast('El rodal no tiene geometría'); return; }
  const s = stats(r);
  const props = {
    predio: p.nombre, rodal: r.numero, superficie_ha: r.superficieHa,
    intensidad_pct: r.intensidad, volumen_marcado_m3: round(s.vol, 3),
    arboles: s.n
  };
  for (const g of db.config.grupos) props['vol_' + g.id] = num((r.autorizado || {})[g.id]);
  const fc = { type: 'FeatureCollection', features: [{ type: 'Feature', properties: props, geometry: r.geometria }] };
  download('rodal_' + slug(p.nombre) + '_' + slug(r.numero) + '.geojson', JSON.stringify(fc, null, 2), 'application/geo+json');
  toast('GeoJSON descargado');
}

const DATA_ACTIONS = new Set([
  'add-predio', 'new-predio-oficio', 'new-predio-manual', 'edit-predio', 'del-predio', 'confirm-del-predio',
  'open-qr', 'qr-start', 'qr-analyze', 'qr-create', 'qr-fetch-pdf', 'auth-manual',
  'edit-autorizacion', 'delete-autorizacion', 'confirm-delete-autorizacion',
  'link-auth', 'link-auth-now', 'link-auth-predio', 'link-auth-new-predio',
  'auth-add-year', 'auth-del-year', 'predio-add-year', 'predio-limit-clear',
  'add-sibifor', 'edit-sibifor', 'del-sibifor', 'confirm-del-sibifor', 'sibifor-ejemplos',
  'vol-modo'
]);
const ADMIN_ACTIONS = new Set([
  'reset-demo', 'confirm-reset', 'import-json',
  'cloud-signin', 'cloud-signout', 'cloud-test', 'cloud-sync', 'cloud-use-space', 'refresh-team',
  'member-toggle', 'member-remove', 'confirm-member-remove', 'edit-cloud-predios',
  'first-adopt', 'first-combine', 'first-upload', 'confirm-first-upload', 'conflict-apply'
]);

function onAction(action, el) {
  const id = el.dataset.id;
  const predioId = el.dataset.predio;
  const marqueoId = el.dataset.marqueo || '';

  if (DATA_ACTIONS.has(action) && !canManageData()) {
    toast('Solo un administrador o responsable técnico puede hacer esta operación');
    return;
  }
  if (ADMIN_ACTIONS.has(action) && !isAdminRole()) {
    toast('Solo un administrador puede hacer esta operación');
    return;
  }

  switch (action) {
    case 'nav-predios': go({ name: 'predios' }); break;
    case 'nav-predio': if (id) ui.heroPredioId = id; go({ name: 'predio', id }); break;
    case 'nav-guia': go({ name: 'guia' }); break;
    case 'guia-tab': {
      const gt = el.dataset.tab || 'general';
      ui.guiaTab = ['general', 'manejo', 'fauna', 'sanidad', 'sibifor'].includes(gt) ? gt : 'general';
      render();
      break;
    }
    case 'nav-ajustes': go({ name: 'ajustes' }); break;
    case 'ajustes-tab': {
      const at = el.dataset.tab || 'general';
      ui.ajustesTab = visibleAjustesTabs().some((t) => t.id === at) ? at : 'general';
      render();
      break;
    }
    case 'toggle-user-form': {
      if (!isAdminRole()) { toast('Solo un administrador puede gestionar usuarios'); break; }
      ui.userFormOpen = !ui.userFormOpen;
      render();
      break;
    }
    case 'user-filter': {
      ui.userFilter = el.dataset.filter || 'todos';
      applyUserFilter();
      break;
    }
    case 'render-users': render(); break;
    case 'nav-usuarios':
      if (!isAdminRole()) { toast('Solo un administrador puede acceder al panel de usuarios'); break; }
      go({ name: 'usuarios' });
      break;
    case 'nav-biodiversidad': go({ name: 'biodiversidad' }); break;
    case 'nav-marqueo':
      go({ name: 'marqueo' });
      if (gps.watchId == null && marqueoContext().p) toggleGps();
      break;
    case 'nav-sibifor': ui.guiaTab = 'sibifor'; go({ name: 'guia' }); break;
    case 'nav-guia-sibifor': ui.guiaTab = 'sibifor'; go({ name: 'guia' }); break;
    case 'nav-guia-manejo': ui.guiaTab = 'manejo'; go({ name: 'guia' }); break;
    case 'vol-modo': {
      const pv = getPredio(el.dataset.predio || predioId || route.predioId || (route.name === 'predio' ? route.id : ''));
      if (!pv) break;
      const nextModo = el.dataset.modo === 'sibifor' ? 'sibifor' : 'formula';
      pv.volModo = nextModo;
      const u = predioUmafor(pv);
      if (nextModo === 'sibifor' && u && !sibiforModelsForUMAFOR(u.c).length) {
        toast('Sin modelos SiBiFor para UMAFOR ' + u.c + ': se usará fórmula + coeficiente');
      }
      const nUpd = recalcPredioVolumes(pv, true);
      save(); render();
      toast('Cálculo de volumen: ' + (nextModo === 'sibifor' ? 'Modelos SiBiFor UMAFOR' : 'Fórmula + coeficiente') + (nUpd ? ' · ' + nUpd + ' marcas recalculadas' : ''));
      break;
    }
    case 'marqueo-select': {
      const ctx = marqueoContext();
      if (ctx.rodales.some((r) => r.id === id)) { ui.marqueoRodalId = id; updateMarqueoLive(); }
      break;
    }
    case 'marqueo-nearest': ui.marqueoRodalId = ''; updateMarqueoLive(); break;
    case 'marqueo-route-map': openMarqueoRouteMap(el.dataset.predio || route.predioId || '', id); break;
    case 'roads-download': downloadOfflineRoads(id || ''); break;
    case 'roads-download-all': downloadOfflineRoads(''); break;
    case 'roads-delete': {
      if (!window.RUTAS_OFFLINE || !id) break;
      window.RUTAS_OFFLINE.deletePredio(id).then(() => {
        delete offlineRoads[id];
        offlineRoadsMsg = '';
        updateRoadsOfflineDOM();
        toast('Caminos eliminados del dispositivo');
      }).catch(() => toast('No se pudieron eliminar los caminos'));
      break;
    }
    case 'route-refresh': {
      if (roadRouteState.key) {
        const cache = loadRoadRouteCache();
        delete cache[roadRouteState.key];
        saveRoadRouteCache(cache);
      }
      roadRouteState = { key: '', status: 'idle', data: null, error: '' };
      roadRouteInflight = { key: '', promise: null };
      refreshRouteViews();
      toast('Recalculando ruta por caminos…');
      break;
    }
    case 'bio-grupo': ui.bioGrupo = el.dataset.grupo || ''; render(); break;
    case 'bio-tipo': ui.bioTipo = el.dataset.tipo || ''; render(); break;
    case 'bio-clear-filters': {
      ui.bioRodal = ''; ui.bioGrupo = ''; ui.bioTipo = ''; ui.bioAnio = ''; ui.bioQuery = '';
      render();
      break;
    }
    case 'bio-export-csv': bioExportCsv(); break;
    /* NOM-059-SEMARNAT-2026 */
    case 'nom-open': ui.bioTab = 'nom'; ui.nomView = 'norma'; render(); break;
    case 'nom-view': ui.nomView = ['norma', 'especies', 'zonas'].includes(el.dataset.view) ? el.dataset.view : 'norma'; render(); break;
    case 'nom-grupo': ui.nomGrupo = el.dataset.grupo || ''; ui.nomLimit = 30; render(); break;
    case 'nom-cat': ui.nomCat = el.dataset.cat || ''; ui.nomLimit = 30; render(); break;
    case 'nom-zona': ui.nomZona = el.dataset.zona || ''; ui.nomLimit = 30; render(); break;
    case 'nom-endemic': ui.nomEndemic = !ui.nomEndemic; ui.nomLimit = 30; render(); break;
    case 'nom-clear': ui.nomQuery = ''; ui.nomGrupo = ''; ui.nomCat = ''; ui.nomZona = ''; ui.nomEndemic = false; ui.nomLimit = 30; render(); break;
    case 'nom-more': ui.nomLimit = (ui.nomLimit || 30) + 30; updateNomList(); break;
    case 'nom-ficha': openNomFicha(id); break;
    case 'nom-guia-open': openNomGuiaSheet(id); break;
    case 'nom-registrar': {
      const nr = nomById(id);
      if (!nr) break;
      faunaForm(null, null, null, { grupo: nr.grupo, tipo: 'avistamiento', subtipo: '', especie: nr.nombreComun || nr.cientifico, nota: '' });
      break;
    }
    case 'nom-zona-estado': ui.nomZonaEstado = el.dataset.estado || 'CHIH'; ui.nomZonaCat = ''; ui.nomZonaQuery = ''; ui.nomZonaLimit = 30; render(); break;
    case 'nom-zona-cat': ui.nomZonaCat = el.dataset.cat || ''; ui.nomZonaLimit = 30; render(); break;
    case 'nom-zona-clear': ui.nomZonaCat = ''; ui.nomZonaQuery = ''; ui.nomZonaLimit = 30; render(); break;
    case 'nom-zona-more': ui.nomZonaLimit = (ui.nomZonaLimit || 30) + 30; updateNomZoneList(); break;
    case 'nom-bib-more': ui.nomBiblioLimit = (ui.nomBiblioLimit || 20) + 20; updateNomBiblio(); break;
    case 'nom-bib-clear': {
      ui.nomBiblioQuery = ''; ui.nomBiblioLimit = 20;
      const inp = $('#nom-biblio-search');
      if (inp) inp.value = '';
      updateNomBiblio();
      break;
    }
    case 'bio-tab': ui.bioTab = el.dataset.tab || 'registros'; render(); break;
    case 'bio-guia-grupo': ui.bioGuiaGrupo = el.dataset.grupo || ''; render(); break;
    case 'bio-guia-ambiente': ui.bioGuiaAmbiente = el.dataset.ambiente || ''; render(); break;
    case 'bio-guia-limpiar': ui.bioGuiaQuery = ''; ui.bioGuiaGrupo = ''; ui.bioGuiaAmbiente = ''; render(); break;
    case 'bio-ficha': openBioFicha(bioEspecieById(id)); break;
    case 'bio-registrar-especie': {
      const sp = bioEspecieById(id);
      if (!sp) break;
      faunaForm(null, null, null, {
        grupo: sp.grupo,
        tipo: el.dataset.tipo === 'indicio' ? 'indicio' : 'avistamiento',
        subtipo: '',
        especie: sp.nombre,
        nota: ''
      });
      break;
    }
    case 'bio-id-open': bioIdReset(); openBioIdSheet(); break;
    case 'bio-id-pick': {
      const cur = ui.bioId || bioIdReset();
      const key = el.dataset.key || '';
      if (key) cur[key] = el.dataset.value || '';
      cur.paso = Math.min(6, (Number(cur.paso) || 1) + 1);
      openBioIdSheet();
      break;
    }
    case 'bio-id-back': {
      const cur = ui.bioId || bioIdReset();
      cur.paso = Math.max(1, (Number(cur.paso) || 1) - 1);
      openBioIdSheet();
      break;
    }
    case 'bio-id-reset': bioIdReset(); openBioIdSheet(); break;
    case 'geo-convert': geoConvertFromInputs(); break;
    case 'geo-use-gps': {
      if (gps.pos && Number.isFinite(Number(gps.pos.lat)) && Number.isFinite(Number(gps.pos.lng))) {
        geoApplyPos(gps.pos);
        break;
      }
      if (!navigator.geolocation) { toast('Este dispositivo no ofrece GPS al navegador'); break; }
      if (!window.isSecureContext) { toast('El GPS requiere HTTPS o localhost'); break; }
      toast('Buscando señal GPS…');
      navigator.geolocation.getCurrentPosition(
        (pos) => geoApplyPos({ lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: pos.coords.accuracy || 0 }),
        () => toast('No se pudo obtener la ubicación GPS'),
        { enableHighAccuracy: true, maximumAge: 2000, timeout: 15000 }
      );
      break;
    }
    case 'geo-clear': ui.geoLat = ''; ui.geoLng = ''; ui.geoShow = false; ui.geoError = ''; updateGeoToolUI(); break;
    case 'sibifor-estado': ui.sibiforEstado = el.dataset.estado || ''; render(); break;
    case 'add-sibifor': openSibiforSheet(null); break;
    case 'edit-sibifor': openSibiforSheet(sibiforById(id)); break;
    case 'calc-sibifor': openSibiforCalc(sibiforById(id)); break;
    case 'del-sibifor': {
      const recSb = sibiforById(id);
      if (!recSb) break;
      confirmSheet({
        title: 'Eliminar parámetro SiBiFor',
        body: '¿Eliminar <strong>' + esc(recSb.especie) + '</strong> · ' + esc(sibiforTipoInfo(recSb.tipo).label) +
          ' · UMAFOR ' + esc(recSb.umafor) + '? Esta acción no se puede deshacer.',
        label: 'Eliminar',
        action: 'confirm-del-sibifor',
        id: recSb.id
      });
      break;
    }
    case 'confirm-del-sibifor': {
      const listSb = sibiforList();
      const idxSb = listSb.findIndex((x) => x.id === id);
      if (idxSb < 0) { closeSheet(); break; }
      const recSb = listSb.splice(idxSb, 1)[0];
      db.config.sibifor = normalizeSibifor({ ...(db.config.sibifor || {}), parametros: listSb });
      recalcAllMarkVolumes();
      save(); closeSheet(); render();
      toast('Parámetro eliminado · ' + recSb.especie);
      break;
    }
    case 'sibifor-ejemplos': {
      const listSb = sibiforList().slice();
      let addedSb = 0;
      for (const ej of sibiforEjemplos()) {
        if (!listSb.some((x) => x.id === ej.id)) { listSb.push(ej); addedSb++; }
      }
      db.config.sibifor = normalizeSibifor({ ...(db.config.sibifor || {}), parametros: listSb });
      recalcAllMarkVolumes();
      if (addedSb) { save(); render(); }
      toast(addedSb ? addedSb + ' ejemplo(s) del manual cargados' : 'Los ejemplos del manual ya están cargados');
      break;
    }
    case 'logout-local': logoutLocal(); break;
    case 'refresh-team': refreshCloudTeam(true).then(() => { if (route.name === 'usuarios' && !sheetOpen) render(); }); toast('Actualizando equipo…'); break;
    case 'open-predio': ui.heroPredioId = id; go({ name: 'predio', id }); break;
    case 'open-rodal': {
      const p = getPredio(predioId);
      const r = p && (p.rodales || []).find((x) => x.id === id);
      if (el.dataset.requireGps) {
        if (!r || !gpsInsideRodal(r)) {
          toast('Activa el GPS y ubícate dentro del rodal para abrir el marqueo');
          return;
        }
      }
      if (sheetOpen) closeSheet();
      go({ name: 'rodal', predioId: el.dataset.predio, id });
      break;
    }
    case 'locate-rodal': {
      const p = predioId ? getPredio(predioId) : null;
      const r = p ? (p.rodales || []).find((x) => x.id === id) : null;
      if (!p || !r) return;
      if (!r.geometria) { toast('El rodal no tiene geometría para mostrar en el mapa'); return; }
      /* El listado y el mapa comparten los filtros: se ajustan para que el
         rodal elegido quede visible, resaltado y encuadrado. */
      ui.rodalYear = r.anualidad ? String(r.anualidad) : '';
      ui.rodalStatus = 'all';
      ui.rodalQuery = '';
      ui.mapRodal = '';
      ui.selectedRodalId = r.id;
      go({ name: 'mapa', predioId: p.id, rodalId: r.id });
      break;
    }
    case 'back': history.length > 1 ? history.back() : go({ name: 'predios' }); break;

    case 'tab': ui.tab = el.dataset.tab; ui.diam = null; render(); break;
    case 'grupo':
      ui.grupo = id; ui.especie = ''; ui.diam = null; render();
      break;
    case 'especie': {
      const sp = authEspecieById(id);
      ui.especie = id;
      if (sp) ui.grupo = sp.grupo;
      ui.diam = null;
      render();
      break;
    }
    case 'diam':
      ui.diam = num(el.dataset.v); render();
      break;
    case 'reset-diam':
      ui.diam = null; render();
      break;
    case 'altura': {
      const r = getRodal(predioId, id);
      if (!r || !ui.diam) return;
      if (!rodalProgramado(r)) {
        ui.diam = null;
        toast(noProgramadoMSG(r));
        render();
        return;
      }
      const p = getPredio(predioId);
      const spSel = marqueoSpeciesSelection(p, r);
      const g = spSel
        ? (db.config.grupos.find((x) => x.id === spSel.grupo) || grupoById(spSel.grupo))
        : grupoById(ui.grupo);
      const h = num(el.dataset.v);
      const calcVol = calcTreeVol(p, g.id, spSel ? spSel.nombre : '', ui.diam, h);
      const vol = round(calcVol.vol, 3);
      const mq = ensureMarqueo(r);
      ui.verTodos = false;
      const marca = {
        id: uid(), grupo: g.id, diametro: ui.diam, altura: h, vol,
        marqueoId: mq.id, marcador: '', ts: nowISO()
      };
      if (spSel) marca.especie = spSel.nombre;
      if (gps.pos && r.geometria && pointInGeometry(gps.pos.lng, gps.pos.lat, r.geometria)) {
        marca.lat = round(gps.pos.lat, 7);
        marca.lng = round(gps.pos.lng, 7);
        marca.acc = round(gps.pos.accuracy || 0, 1);
      }
      r.marcas.push(marca);
      save();
      const st = stats(r, mq.id);
      const spVol = spSel ? predioEspecieMarked(p, r.anualidad, spSel.nombre) : null;
      if (st.aut > 0 && st.vol > st.aut) {
        toast('⚠ Superaste el cupo del rodal: ' + fmt(stats(r).vol, 1) + ' / ' + fmt(st.aut, 0) + ' m³');
      } else if (spVol && spVol.auth > 0 && spVol.marked > spVol.auth + 0.5) {
        toast('⚠ ' + spSel.nombre + ' supera el volumen autorizado del oficio en ' + r.anualidad + ': ' + fmt(spVol.marked, 1) + ' / ' + fmt(spVol.auth, 0) + ' m³');
      } else {
        toast(mq.nombre + ' · ' + (spSel ? spSel.nombre : g.nombre) + ' · ' + ui.diam + ' cm · ' + h + ' m → ' + fmt(vol, 3) + ' m³' +
          (calcVol.source === 'sibifor' && calcVol.model ? ' · SiBiFor ' + calcVol.model.sp : '') + (marca.lat ? ' · GPS' : ''));
      }
      if (navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive) {
        try { navigator.vibrate(12); } catch (e) {}
      }
      ui.diam = null;
      render();
      break;
    }
    case 'undo': {
      const r = getRodal(predioId, id);
      const p = getPredio(predioId);
      if (!r) return;
      if (!r.marcas.length) { toast('No hay marcas que revertir'); return; }
      revertSheet(p, r, stats(r, ui.verTodos ? null : r.activoMarqueo));
      break;
    }
    case 'confirm-revert': {
      const r = getRodal(predioId, id);
      if (!r) return;
      const scope = ui.verTodos ? null : r.activoMarqueo;
      let idx = -1;
      for (let i = r.marcas.length - 1; i >= 0; i--) {
        if (!scope || r.marcas[i].marqueoId === scope) { idx = i; break; }
      }
      if (idx < 0) { toast('No hay marcas que revertir'); return; }
      const last = r.marcas.splice(idx, 1)[0];
      save(); closeSheet(); render();
      toast('Marca revertida · −' + fmt(last.vol, 3) + ' m³');
      break;
    }
    case 'nav-mapa': go({ name: 'mapa' }); break;
    case 'map-predio': go({ name: 'mapa', predioId: id }); break;
    case 'map-rodal': {
      const rr = getRodal(predioId, id);
      go({ name: 'mapa', predioId, rodalId: id, draw: !!(rr && !rr.geometria) });
      break;
    }
    case 'map-draw': drawPickerSheet(); break;
    case 'map-import':
      geoImportSheet(el.dataset.predio || route.predioId || null);
      break;
    case 'import-geo':
      geoImportSheet(el.dataset.predio || (route.name === 'predio' ? route.id : null));
      break;
    case 'parse-geo': parseGeoImport(); break;
    case 'geo-page-prev':
      if (geoDraft) { geoDraft.page = Math.max(0, num(geoDraft.page) - 1); renderGeoPreview(); }
      break;
    case 'geo-page-next':
      if (geoDraft) { geoDraft.page = Math.min(geoPageCount() - 1, num(geoDraft.page) + 1); renderGeoPreview(); }
      break;
    case 'geo-select-vol':
      if (geoDraft) {
        for (const f of geoDraft.features) {
          f.include = (f.autTotal + f.existTotal > 0.000001 || num(f.pino) + num(f.oconif) + num(f.hojosa) > 0.000001) &&
            (!f.hasYearField || num(f.anualidad) > 0) &&
            (!(f.validacion && f.validacion.estado === 'fuera'));
        }
        renderGeoPreview();
      }
      break;
    case 'geo-select-none':
      if (geoDraft) { for (const f of geoDraft.features) f.include = false; renderGeoPreview(); }
      break;
    case 'confirm-import-geo': confirmGeoImport(); break;
    case 'confirm-import-geo-force': commitGeoImport(); break;
    case 'back-geo-preview': renderGeoPreview(); break;
    case 'validate-rodales': validateRodalesSheet(el.dataset.predio || route.id); break;
    case 'gps-toggle': toggleGps(); break;
    case 'gps-center': centerOnGps(); break;
    case 'map-filters-toggle': setMapFiltersOpen(!ui.mapFiltersOpen); break;
    case 'map-filters-close': setMapFiltersOpen(false); break;
    case 'map-filters-clear': {
      ui.rodalYear = '';
      ui.rodalStatus = 'all';
      ui.rodalQuery = '';
      ui.mapPredio = '';
      ui.mapRodal = '';
      if (route.rodalId) delete route.rodalId;
      const q = $('#map-rodal-search'); if (q) q.value = '';
      const y = $('#map-rodal-year'); if (y) y.value = '';
      const st = $('#map-rodal-status'); if (st) st.value = 'all';
      const pf = $('#map-predio-filter'); if (pf && !pf.disabled) pf.value = '';
      const rf = $('#map-rodal-filter'); if (rf) rf.innerHTML = mapRodalOptionsHTML(mapFilterContext().pid, '', '');
      refreshMapFilters();
      break;
    }
    case 'map-layers': mapLayersSheet(); break;
    case 'map-layer': setBaseLayer(el.dataset.layer); closeSheet(); break;
    case 'map-download': downloadTilesSheetForRoute(); break;
    case 'download-all-tiles': downloadAllTilesSheet(); break;
    case 'start-tile-download': startTileDownload(el); break;
    case 'cancel-tile-download': abortTileDownload(); break;
    case 'clear-tiles': {
      confirmSheet({
        title: 'Borrar mapas sin conexión',
        body: 'Se eliminarán las imágenes satelitales guardadas en este dispositivo. La app y los datos de marqueo no se tocan.',
        label: 'Borrar mapas',
        action: 'confirm-clear-tiles'
      });
      break;
    }
    case 'confirm-clear-tiles': clearTiles(); break;
    case 'draw-start': startDraw(predioId, id); break;
    case 'draw-undo': drawUndo(); break;
    case 'draw-cancel': drawCancel(); break;
    case 'draw-save': drawSave(); break;
    case 'export-geojson': exportGeoJSON(id, predioId); break;
    case 'toggle-tree-markers': toggleTreeMarkers(); break;
    case 'map-fit': mapFitAll(); break;

    case 'add-predio': newPredioSheet(); break;
    case 'new-predio-oficio': qrSheet('camera', '', { createPredio: true }); break;
    case 'new-predio-manual': predioForm(null); break;
    case 'open-qr': qrSheet(el.dataset.mode || 'camera', el.dataset.predio || ''); break;
    case 'qr-tab': qrTab(el.dataset.tab); break;
    case 'qr-start': qrStartCamera(); break;
    case 'qr-stop': { stopQrCamera(); setQrCameraStatus('Cámara detenida.'); break; }
    case 'qr-analyze': {
      const box = $('#qr-paste');
      const text = box ? box.value : '';
      if (!String(text).trim()) { toast('Pega primero el texto del oficio'); return; }
      handleAuthText(text, 'texto');
      break;
    }
    case 'qr-fetch-pdf': {
      const fromBtn = el.dataset.url || '';
      const box = $('#qr-pdf-url');
      const fromInput = box ? box.value.trim() : '';
      const liga = fromBtn || fromInput;
      if (!liga) { toast('Pega la liga del PDF del oficio'); return; }
      qrFromUrl(liga);
      break;
    }
    case 'qr-create': {
      const url = el.dataset.url || '';
      const info = parseAuthUrl(url);
      openPredioFormFromAuth(normalizeAutorizacion({
        url,
        resolutivoId: el.dataset.resolutivo || info.resolutivoId,
        fechaCarga: el.dataset.fecha || info.fechaCarga,
        origen: 'qr',
        predioId: authFormCtx && authFormCtx.predioId ? authFormCtx.predioId : ''
      }), 'QR del oficio');
      break;
    }
    case 'predio-add-year': {
      const wrap = $('#predio-years');
      if (wrap) wrap.insertAdjacentHTML('beforeend', authYearRow({}));
      break;
    }
    case 'predio-limit-clear': {
      if (!predioFormCtx) break;
      predioFormCtx.geometria = null;
      predioFormCtx.limiteFuente = '';
      predioFormCtx.limiteNombre = '';
      predioFormCtx.quitarLimite = true;
      const input = $('#predio-limit-file');
      if (input) input.value = '';
      updateLimitStatusUI();
      updatePredioFormUmaforUI(true);
      toast('Límite quitado; guarda el predio para aplicarlo');
      break;
    }
    case 'auth-add-year': {
      const wrap = $('#auth-years');
      if (wrap) wrap.insertAdjacentHTML('beforeend', authYearRow({}));
      break;
    }
    case 'auth-del-year': {
      const row = el.closest('[data-year-row]');
      if (row) row.remove();
      break;
    }
    case 'auth-manual': {
      const p = el.dataset.predio ? getPredio(el.dataset.predio) : null;
      predioForm(p, { origen: 'manual' });
      break;
    }
    case 'open-autorizacion': go({ name: 'autorizacion', id }); break;
    case 'edit-autorizacion': {
      const a = autorizacionById(id);
      if (a) authForm(a);
      break;
    }
    case 'link-auth': linkAuthSheet(el.dataset.predio || ''); break;
    case 'link-auth-now': linkAuthNow(id, el.dataset.predio || ''); break;
    case 'link-auth-predio': linkPredioSheet(id); break;
    case 'link-auth-new-predio': createPredioFromAuth(id); break;
    case 'download-auth-sql': {
      const a = autorizacionById(id);
      if (!a) return;
      download('autorizacion_' + slug(a.predio || a.resolutivoId || 'semarnat') + '.sql', authSQL(a), 'application/sql;charset=utf-8');
      toast('SQL de la autorización descargado');
      break;
    }
    case 'auth-map': {
      const a = autorizacionById(id);
      if (!a) return;
      if (!authGeometry(a)) { toast('La autorización no tiene vértices suficientes'); return; }
      go({ name: 'mapa', authId: a.id, predioId: a.predioId || '' });
      break;
    }
    case 'auth-kml': {
      const a = autorizacionById(id);
      if (a) exportAuthKml(a);
      break;
    }
    case 'auth-tiles': {
      const a = autorizacionById(id);
      if (!a) return;
      const geom = authGeometry(a);
      if (!geom) { toast('La autorización no tiene vértices suficientes'); return; }
      const bounds = geometryBounds(geom);
      const ha = authAreaHa(a);
      downloadTilesSheet({ areas: [{ bounds, ha, geom, label: 'la poligonal autorizada' }], label: 'la poligonal autorizada (' + fmt(ha, 0) + ' ha)' });
      break;
    }
    case 'delete-autorizacion': {
      const a = autorizacionById(id);
      if (!a) return;
      confirmSheet({
        title: 'Eliminar autorización',
        body: 'Se eliminará la ficha de la autorización y se desvinculará del predio. Los rodales y marcas no se tocan.',
        label: 'Eliminar',
        action: 'confirm-delete-autorizacion',
        id
      });
      break;
    }
    case 'confirm-delete-autorizacion': {
      const a = autorizacionById(id);
      if (!a) return;
      db.autorizaciones = (db.autorizaciones || []).filter((x) => x.id !== id);
      for (const p of db.predios) if (p.autorizacionId === id) p.autorizacionId = '';
      save(); closeSheet();
      toast('Autorización eliminada');
      go({ name: 'predios' });
      break;
    }
    case 'edit-predio': {
      const p = getPredio(id);
      if (p) predioForm(p);
      break;
    }
    case 'add-rodal': {
      const p = getPredio(el.dataset.predio || route.id);
      if (p) rodalForm(p, null);
      break;
    }
    case 'edit-rodal': {
      const p = getPredio(route.predioId);
      const r = p && (p.rodales || []).find((x) => x.id === id);
      if (p && r) rodalForm(p, r);
      break;
    }
    case 'add-marqueo': {
      const r = getRodal(predioId, id);
      const p = getPredio(predioId);
      if (r && !rodalProgramado(r)) { toast(noProgramadoMSG(r)); return; }
      if (p && r) marqueoForm(p, r, null);
      break;
    }
    case 'edit-marqueo': {
      const p = getPredio(predioId);
      const r = getRodal(predioId, id);
      const mq = r && marqueoById(r, marqueoId);
      if (p && r && mq) marqueoForm(p, r, mq);
      break;
    }
    case 'set-modo': {
      const p = getPredio(predioId);
      const r = p && (p.rodales || []).find((x) => x.id === id);
      if (!r) return;
      if (!rodalProgramado(r)) { toast(noProgramadoMSG(r)); return; }
      const mq = ensureMarqueo(r);
      const modo = el.dataset.modo === 'resumen' ? 'resumen' : 'arbol';
      mq.modo = modo;
      mq.resumen = normalizeResumen(mq.resumen);
      r.activoMarqueo = mq.id;
      ui.verTodos = false;
      ui.diam = null;
      save();
      render();
      toast(modo === 'resumen'
        ? 'Modo resumen de libreta de campo' + (marksFor(r, mq.id).length ? ' · las marcas individuales se conservan' : '')
        : 'Modo árbol por árbol');
      break;
    }
    case 'edit-resumen': {
      const p = getPredio(predioId);
      const r = p && (p.rodales || []).find((x) => x.id === id);
      if (!p || !r) return;
      if (!rodalProgramado(r)) { toast(noProgramadoMSG(r)); return; }
      const mq = marqueoById(r, marqueoId) || marqueoById(r, r.activoMarqueo) || null;
      resumenForm(p, r, mq);
      break;
    }
    case 'res-grupo': {
      const editor = el.closest('[data-res-editor]');
      if (!editor) break;
      const gid = el.dataset.grupo;
      $$('[data-res-pane]', editor).forEach((pane) => { pane.hidden = pane.dataset.resPane !== gid; });
      $$('[data-res-gtab]', editor).forEach((tab) => {
        const on = tab.dataset.grupo === gid;
        tab.classList.toggle('on', on);
        tab.setAttribute('aria-selected', String(on));
      });
      resumenEditorTotals(editor);
      break;
    }
    case 'activate-marqueo': {
      const r = getRodal(predioId, id);
      const mq = r && marqueoById(r, marqueoId);
      if (!r || !mq) return;
      if (!rodalProgramado(r)) { toast(noProgramadoMSG(r)); return; }
      r.activoMarqueo = mq.id;
      ui.verTodos = false;
      ui.diam = null;
      save(); render();
      toast('Captura en “' + mq.nombre + '”');
      break;
    }
    case 'toggle-marqueo': {
      const r = getRodal(predioId, id);
      const mq = r && marqueoById(r, marqueoId);
      if (!r || !mq) return;
      mq.estado = mq.estado === 'cerrado' ? 'abierto' : 'cerrado';
      if (mq.estado === 'cerrado' && r.activoMarqueo === mq.id) {
        const next = (r.marqueos || []).find((x) => x.estado === 'abierto');
        r.activoMarqueo = next ? next.id : mq.id;
      }
      save(); render();
      toast(mq.nombre + ' · ' + (mq.estado === 'cerrado' ? 'cerrado' : 'reabierto'));
      break;
    }
    case 'del-marqueo': {
      const r = getRodal(predioId, id);
      const p = getPredio(predioId);
      const mq = r && marqueoById(r, marqueoId);
      if (!r || !p || !mq) return;
      const n = stats(r, mq.id).n;
      confirmSheet({
        title: 'Eliminar marqueo',
        body: 'Se eliminará "' + esc(mq.nombre) + '" y sus ' + n + ' marcas. Las demás marcas del rodal no se tocan. Esta acción no se puede deshacer.',
        label: 'Eliminar marqueo',
        action: 'confirm-del-marqueo',
        id: r.id,
        extra: { predio: p.id, marqueo: mq.id }
      });
      break;
    }
    case 'confirm-del-marqueo': {
      const r = getRodal(predioId, id);
      if (!r) return;
      r.marcas = (r.marcas || []).filter((m) => m.marqueoId !== marqueoId);
      r.marqueos = (r.marqueos || []).filter((m) => m.id !== marqueoId);
      if (r.activoMarqueo === marqueoId) {
        r.activoMarqueo = (r.marqueos || [])[(r.marqueos || []).length - 1]?.id || null;
      }
      ui.verTodos = false;
      save(); closeSheet(); render();
      toast('Marqueo eliminado');
      break;
    }
    case 'add-fauna': {
      const p = getPredio(route.predioId);
      const r = p && (p.rodales || []).find((x) => x.id === route.id);
      if (p && r) faunaForm(p, r);
      break;
    }
    case 'edit-fauna': {
      const r = getRodal(route.predioId, route.id);
      const p = r ? getPredio(route.predioId) : null;
      if (!p || !r) break;
      const f = (r.fauna || []).find((x) => x.id === id);
      if (f) faunaForm(p, r, f);
      break;
    }
    case 'del-fauna': {
      const r = getRodal(route.predioId, route.id);
      if (!r) return;
      r.fauna = r.fauna.filter((f) => f.id !== id);
      save(); render();
      toast('Registro eliminado');
      break;
    }
    case 'fauna-foto': {
      const hit = findFaunaById(id);
      if (hit) openEvidenceSheet(hit.f.foto, 'Evidencia fotográfica · ' + (hit.f.especie || 'Fauna'), 'Rodal ' + hit.r.numero + ' · ' + hit.p.nombre + (hit.f.fecha ? ' · ' + fechaCorta(hit.f.fecha) : ''));
      break;
    }
    case 'fauna-foto-clear': clearEvidencePhoto('fauna'); break;
    case 'sanidad-foto-clear': clearEvidencePhoto('sanidad'); break;
    case 'add-sanidad': {
      const p = getPredio(route.predioId);
      const r = p && (p.rodales || []).find((x) => x.id === route.id);
      if (p && r) sanidadForm(p, r);
      break;
    }
    case 'edit-sanidad': {
      const hit = findSanidadById(id);
      if (hit) sanidadForm(hit.p, hit.r, hit.s);
      break;
    }
    case 'del-sanidad': {
      const hit = findSanidadById(id);
      if (!hit) break;
      confirmSheet({
        title: 'Eliminar ficha de sanidad forestal',
        body: 'Se eliminará la ficha de <strong>' + esc(hit.s.nombreAgente || SANIDAD_AGENTES[hit.s.agente] || 'sanidad') + '</strong> del rodal ' + esc(hit.r.numero) + ' de ' + esc(hit.p.nombre) + '. Esta acción no se puede deshacer.',
        label: 'Eliminar ficha',
        action: 'confirm-del-sanidad',
        id: hit.s.id
      });
      break;
    }
    case 'confirm-del-sanidad': {
      const hit = findSanidadById(id);
      if (!hit) { closeSheet(); break; }
      hit.r.sanidad = (hit.r.sanidad || []).filter((x) => x.id !== id);
      save(); closeSheet(); render();
      toast('Ficha de sanidad eliminada');
      break;
    }
    case 'sanidad-use-gps': {
      if (gps.pos && Number.isFinite(Number(gps.pos.lat)) && Number.isFinite(Number(gps.pos.lng))) {
        fillSanidadGps(gps.pos);
        break;
      }
      if (!navigator.geolocation) { toast('Este dispositivo no ofrece GPS al navegador'); break; }
      if (!window.isSecureContext) { toast('El GPS requiere HTTPS o localhost'); break; }
      toast('Buscando señal GPS…');
      navigator.geolocation.getCurrentPosition(
        (pos) => fillSanidadGps({ lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: pos.coords.accuracy || 0, altitude: pos.coords.altitude }),
        () => toast('No se pudo obtener la ubicación GPS'),
        { enableHighAccuracy: true, maximumAge: 2000, timeout: 15000 }
      );
      break;
    }
    case 'sanidad-clear-gps': {
      const form = $('#sheet form[data-form="sanidad"]');
      if (form) {
        ['san_lat', 'san_lng', 'san_acc'].forEach((n) => { const el = form.querySelector('[name="' + n + '"]'); if (el) el.value = ''; });
        updateSanidadFormCalc(form);
      }
      break;
    }
    case 'sanidad-export-csv': sanidadExportCsv(el.dataset.predio || route.predioId, id); break;
    case 'sanidad-foto': {
      const hit = findSanidadById(id);
      if (hit) openEvidenceSheet(hit.s.foto, 'Evidencia fotográfica · Sanidad forestal', 'Rodal ' + hit.r.numero + ' · ' + hit.p.nombre + (hit.s.fecha ? ' · ' + fechaCorta(hit.s.fecha) : ''));
      break;
    }
    case 'bio-add': {
      const filtP = getPredio(ui.bioPredio);
      const filtR = filtP ? (filtP.rodales || []).find((x) => x.id === ui.bioRodal) : null;
      faunaForm(filtP || null, filtR || null, null);
      break;
    }
    case 'bio-edit': {
      const hit = findFaunaById(id);
      if (hit) faunaForm(hit.p, hit.r, hit.f);
      break;
    }
    case 'bio-del': {
      const hit = findFaunaById(id);
      if (!hit) break;
      confirmSheet({
        title: 'Eliminar registro de biodiversidad',
        body: 'Se eliminará <strong>' + esc(hit.f.especie) + '</strong> (' + esc(FAUNA_GRUPOS[hit.f.grupo] || 'fauna') + ') del rodal ' + esc(hit.r.numero) + ' de ' + esc(hit.p.nombre) + '. Esta acción no se puede deshacer.',
        label: 'Eliminar registro',
        action: 'confirm-del-bio',
        id: hit.f.id
      });
      break;
    }
    case 'confirm-del-bio': {
      const hit = findFaunaById(id);
      if (!hit) { closeSheet(); break; }
      hit.r.fauna = (hit.r.fauna || []).filter((x) => x.id !== id);
      save(); closeSheet(); render();
      toast('Registro de biodiversidad eliminado');
      break;
    }
    case 'fauna-use-gps': {
      if (gps.pos && Number.isFinite(Number(gps.pos.lat)) && Number.isFinite(Number(gps.pos.lng))) {
        fillFaunaGps(gps.pos);
        break;
      }
      if (!navigator.geolocation) { toast('Este dispositivo no ofrece GPS al navegador'); break; }
      if (!window.isSecureContext) { toast('El GPS requiere HTTPS o localhost'); break; }
      toast('Buscando señal GPS…');
      navigator.geolocation.getCurrentPosition(
        (pos) => fillFaunaGps({ lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: pos.coords.accuracy || 0 }),
        () => toast('No se pudo obtener la ubicación GPS'),
        { enableHighAccuracy: true, maximumAge: 2000, timeout: 15000 }
      );
      break;
    }
    case 'fauna-clear-gps': {
      const form = $('#sheet form[data-form="fauna"]');
      if (form) {
        ['fauna_lat', 'fauna_lng', 'fauna_acc'].forEach((n) => {
          const el = form.querySelector('[name="' + n + '"]');
          if (el) el.value = '';
        });
        const info = $('#fauna-gps-info');
        if (info) info.textContent = 'La coordenada es opcional; usa el GPS del dispositivo o escríbela.';
      }
      break;
    }
    case 'del-predio': {
      const p = getPredio(id);
      if (!p) return;
      confirmSheet({
        title: 'Eliminar predio',
        body: 'Se borrarán “' + esc(p.nombre) + '”, sus ' + (p.rodales || []).length + ' rodales y todas sus marcas. Esta acción no se puede deshacer.',
        label: 'Eliminar definitivamente',
        action: 'confirm-del-predio',
        id
      });
      break;
    }
    case 'confirm-del-predio': {
      db.predios = db.predios.filter((p) => p.id !== id);
      save(); closeSheet(); go({ name: 'predios' });
      toast('Predio eliminado');
      break;
    }
    case 'del-rodal': {
      confirmSheet({
        title: 'Eliminar rodal',
        body: 'Se borrarán las marcas, los registros de fauna y las fichas de sanidad forestal de este rodal. Esta acción no se puede deshacer.',
        label: 'Eliminar rodal',
        action: 'confirm-del-rodal',
        id
      });
      break;
    }
    case 'confirm-del-rodal': {
      const p = getPredio(route.predioId);
      if (!p) return;
      p.rodales = p.rodales.filter((r) => r.id !== id);
      save(); closeSheet(); go({ name: 'predio', id: p.id });
      toast('Rodal eliminado');
      break;
    }

    case 'open-informe': {
      const p = getPredio(predioId);
      const rr = p && (p.rodales || []).find((x) => x.id === id);
      if (!p || !rr) return;
      let qs = '?predio=' + encodeURIComponent(p.id) + '&rodal=' + encodeURIComponent(rr.id);
      if (marqueoId) qs += '&marqueo=' + encodeURIComponent(marqueoId);
      window.open('informe.html' + qs, '_blank');
      break;
    }
    case 'open-informe-anualidad': {
      const p = getPredio(predioId);
      if (!p) return;
      const y = el.dataset.year || ui.rodalYear || p.anualidad;
      const qs = '?predio=' + encodeURIComponent(p.id) + '&anualidad=' + encodeURIComponent(y);
      window.open('informe.html' + qs, '_blank');
      break;
    }
    case 'open-anualidades-sheet': {
      openAnualidadesSheet(predioId);
      break;
    }
    case 'open-informe-anualidades': {
      const p = getPredio(predioId);
      if (!p) return;
      window.open('informe.html?predio=' + encodeURIComponent(p.id) + '&anualidades=1', '_blank');
      break;
    }
    case 'toggle-anualidad': {
      const y = String(el.dataset.year || '');
      ui.anualidadOpen = String(ui.anualidadOpen) === y ? '' : y;
      refreshAnualidadSummary();
      break;
    }
    case 'export-csv': {
      const p = getPredio(route.predioId);
      const r = p && (p.rodales || []).find((x) => x.id === route.id);
      if (!r) return;
      const mq = marqueoId ? marqueoById(r, marqueoId) : null;
      const head = 'predio,rodal,marqueo,grupo,diametro_cm,altura_m,volumen_m3,lat,lon,precision_m,marcador,fecha,arboles,origen\n';
      const lines = [];
      const resMqs = marqueoId
        ? (mq && marqueoModo(mq) === 'resumen' ? [mq] : [])
        : (r.marqueos || []).filter((x) => marqueoModo(x) === 'resumen');
      if (!(mq && marqueoModo(mq) === 'resumen')) {
        const scoped = marqueoId ? marksFor(r, marqueoId) : (r.marcas || []);
        for (const m of scoped) {
          const mm = marqueoById(r, m.marqueoId);
          if (mm && marqueoModo(mm) === 'resumen') continue;
          lines.push([
            q(p.nombre), q(r.numero), q(mm ? mm.nombre : ''), q(m.especie || grupoById(m.grupo).nombre), m.diametro, m.altura,
            m.vol.toFixed(3), m.lat || '', m.lng || '', m.acc || '', q(m.marcador), new Date(m.ts).toISOString(), 1, 'arbol'
          ].join(','));
        }
      }
      for (const rmq of resMqs) {
        const ts = rmq.resumen && rmq.resumen.actualizado ? new Date(rmq.resumen.actualizado).toISOString() : new Date(rmq.creado || Date.now()).toISOString();
        for (const f of resumenRows(rmq)) {
          const cnt = Math.max(0, Math.round(num(f.arboles)));
          if (!cnt) continue;
          const g = grupoById(f.grupo);
          lines.push([
            q(p.nombre), q(r.numero), q(rmq.nombre), q(f.especie || g.nombre), f.diametro, f.altura,
            resumenRowVol(f, null, p).toFixed(3), '', '', '', 'Resumen de libreta', ts, cnt, 'resumen'
          ].join(','));
        }
      }
      const suffix = mq ? '_' + slug(mq.nombre) : '_rodal';
      download('marqueo_' + slug(p.nombre) + '_rodal_' + slug(r.numero) + suffix + '.csv', head + lines.join('\n'), 'text/csv;charset=utf-8');
      toast('CSV de marqueo descargado');
      break;
    }
    case 'export-json': {
      const p = getPredio(route.predioId);
      const r = p && (p.rodales || []).find((x) => x.id === route.id);
      if (!r) return;
      download('rodal_' + slug(r.numero) + '.json', JSON.stringify({ predio: p.nombre, rodal: r }, null, 2), 'application/json');
      toast('Respaldo del rodal descargado');
      break;
    }
    case 'export-all-json': {
      download('rodal_respaldo_' + new Date().toISOString().slice(0, 10) + '.json', JSON.stringify(db, null, 2), 'application/json');
      toast('Respaldo completo descargado');
      break;
    }
    case 'export-all-csv': {
      const head = 'predio,anualidad,rodal,marqueo,municipio,superficie_ha,grupo,diametro_cm,altura_m,volumen_m3,lat,lon,precision_m,marcador,fecha,arboles,origen\n';
      const rows = [];
      for (const p of visiblePredios()) for (const r of p.rodales || []) {
        for (const m of r.marcas || []) {
          const mm = marqueoById(r, m.marqueoId);
          if (mm && marqueoModo(mm) === 'resumen') continue;
          rows.push([q(p.nombre), r.anualidad || p.anualidad, q(r.numero), q(mm ? mm.nombre : ''), q(p.municipio), r.superficieHa,
            q(m.especie || grupoById(m.grupo).nombre), m.diametro, m.altura, m.vol.toFixed(3), m.lat || '', m.lng || '', m.acc || '',
            q(m.marcador), new Date(m.ts).toISOString(), 1, 'arbol'].join(','));
        }
        for (const mq of r.marqueos || []) {
          if (marqueoModo(mq) !== 'resumen') continue;
          const ts = mq.resumen && mq.resumen.actualizado ? new Date(mq.resumen.actualizado).toISOString() : new Date(mq.creado || Date.now()).toISOString();
          for (const f of resumenRows(mq)) {
            const cnt = Math.max(0, Math.round(num(f.arboles)));
            if (!cnt) continue;
            rows.push([q(p.nombre), r.anualidad || p.anualidad, q(r.numero), q(mq.nombre), q(p.municipio), r.superficieHa,
              q(f.especie || grupoById(f.grupo).nombre), f.diametro, f.altura, resumenRowVol(f, null, p).toFixed(3), '', '', '',
              'Resumen de libreta', ts, cnt, 'resumen'].join(','));
          }
        }
      }
      download('rodal_marqueo_completo.csv', head + rows.join('\n'), 'text/csv;charset=utf-8');
      toast('Marqueo completo exportado');
      break;
    }
    case 'import-json': {
      const inp = $('#import-file');
      if (inp) inp.click();
      break;
    }
    case 'reset-demo': {
      confirmSheet({
        title: 'Restablecer datos de ejemplo',
        body: 'Se reemplazará todo el contenido actual por los predios de demostración. Descarga un respaldo antes si lo necesitas.',
        label: 'Restablecer',
        action: 'confirm-reset'
      });
      break;
    }
    case 'confirm-reset': {
      db = normalize(seed());
      ensureUMAFORData();
      recalcAllMarkVolumes();
      save({ skipCloud: true, keepDemo: true }); closeSheet(); go({ name: 'predios' });
      toast('Datos de ejemplo restablecidos');
      break;
    }
    case 'cloud-signin': {
      readCloudForm();
      const email = ($('#cloud-email') && $('#cloud-email').value || '').trim();
      const pass = ($('#cloud-pass') && $('#cloud-pass').value || '');
      if (!cloudReady()) { toast('Escribe la URL y la clave anon de Supabase'); break; }
      if (!email || !pass) { toast('Escribe el correo y la contraseña'); break; }
      if (cloudBusy) break;
      cloudBusy = true;
      if (el) { el.disabled = true; el.textContent = 'Conectando…'; }
      cloudSignIn(email, pass)
        .then(() => {
          toast('Sesión iniciada en Supabase');
          render();
          cloudBusy = false;
          refreshCloudTeam(true);
          runCloudSync({ manual: true, toastErrors: true });
        })
        .catch((e) => { cloudBusy = false; toast('No se pudo iniciar sesión: ' + cloudErrorText(e)); })
        .then(() => { if (el && document.body.contains(el)) { el.disabled = false; el.textContent = 'Iniciar sesión'; } });
      break;
    }
    case 'cloud-signout': {
      logoutLocal();
      toast('Sesión cerrada · los datos locales siguen en este dispositivo');
      break;
    }
    case 'cloud-test': {
      readCloudForm();
      toast('Probando conexión…');
      cloudTest()
        .then(() => toast('Conexión correcta con Supabase'))
        .catch((e) => toast('Error de conexión: ' + e.message));
      break;
    }
    case 'cloud-sync': {
      readCloudForm();
      if (!cloudSignedIn()) { toast('Inicia sesión primero'); break; }
      runCloudSync({ manual: true });
      break;
    }
    case 'cloud-use-space': {
      if (cloudBusy) break;
      const owner = el.dataset.owner || '';
      const ws = el.dataset.workspace || 'principal';
      const rol = el.dataset.rol || 'admin';
      applyActiveSpace(owner, ws, rol, false);
      updateSpacesDOM();
      refreshCloudStatus();
      toast('Espacio “' + ws + '” seleccionado · sincronizando…');
      refreshCloudTeam(true);
      runCloudSync({ manual: true, toastErrors: true });
      break;
    }
    case 'first-adopt': {
      if (!pendingFirst) return;
      const st = pendingFirst;
      pendingFirst = null;
      adoptRemoteData(st.remote, st.remoteData, st.remoteM, st.key);
      closeSheet(); render();
      toast('Datos de la nube cargados en este dispositivo');
      break;
    }
    case 'first-combine': {
      if (!pendingFirst) return;
      pendingFirst = null;
      closeSheet();
      runCloudSync({ manual: true, toastErrors: true, _firstChoice: 'combine' });
      break;
    }
    case 'first-upload': {
      if (!pendingFirst) return;
      if (!isAdminRole()) { toast('Solo un administrador puede reemplazar la nube'); break; }
      confirmSheet({
        title: 'Reemplazar la nube con mis datos',
        body: 'Se sobrescribirá la copia de Supabase de este espacio con el contenido de este dispositivo. Los demás usuarios recibirán estos datos en su próxima sincronización.',
        label: 'Subir y reemplazar',
        action: 'confirm-first-upload'
      });
      break;
    }
    case 'confirm-first-upload': {
      if (!pendingFirst) return;
      pendingFirst = null;
      closeSheet();
      runCloudSync({ manual: true, toastErrors: true, _firstChoice: 'upload' });
      break;
    }
    case 'conflict-apply': {
      resolveConflictsAndSync();
      break;
    }
    case 'edit-cloud-user': {
      if (!isAdminRole()) { toast('Solo un administrador puede editar usuarios'); break; }
      openEditCloudUserSheet(id);
      break;
    }
    case 'reset-cloud-pass': {
      if (!isAdminRole()) { toast('Solo un administrador puede restablecer contraseñas'); break; }
      openResetCloudPassSheet(id);
      break;
    }
    case 'toggle-cloud-user': {
      if (!isAdminRole()) { toast('Solo un administrador puede cambiar usuarios'); break; }
      const activo = el.dataset.activo === 'true';
      if (cloudBusy) break;
      cloudBusy = true;
      cloudCreateMember({ action: 'actualizar', user_id: id, activo })
        .then(async () => {
          try { await FOREST_USERS.updateCloudMirror(id, { activo }, { actor: currentActorName() }); } catch (e) {}
          toast(activo ? 'Usuario activado' : 'Usuario desactivado');
          refreshCloudTeam(true).then(() => { if (route.name === 'usuarios' && !sheetOpen) render(); });
        })
        .catch((e) => toast('No se pudo actualizar: ' + cloudErrorText(e)))
        .then(() => { cloudBusy = false; });
      break;
    }
    case 'del-cloud-user': {
      if (!isAdminRole()) { toast('Solo un administrador puede eliminar usuarios'); break; }
      confirmSheet({
        title: 'Eliminar usuario',
        body: 'Se quitará el acceso de <strong>@' + esc(el.dataset.usuario || '') + '</strong>. Si la cuenta fue creada desde este espacio, también se eliminará de Supabase Auth; si ya existía, solo se le retirará el acceso. Los datos de predios y rodales no se borran.',
        label: 'Eliminar usuario',
        action: 'confirm-del-cloud-user',
        id: id
      });
      break;
    }
    case 'confirm-del-cloud-user': {
      if (!isAdminRole() || !id) break;
      if (cloudBusy) break;
      cloudBusy = true;
      cloudCreateMember({ action: 'eliminar', user_id: id })
        .then(async (res) => {
          try {
            if (res && res.cuenta_eliminada) FOREST_USERS.removeCloudMirror(id);
            else await FOREST_USERS.updateCloudMirror(id, { activo: false }, { actor: currentActorName() });
          } catch (e) {}
          closeSheet();
          toast('Usuario eliminado del acceso');
          refreshCloudTeam(true).then(() => { if (route.name === 'usuarios' && !sheetOpen) render(); });
        })
        .catch((e) => { closeSheet(); toast('No se pudo eliminar: ' + cloudErrorText(e)); })
        .then(() => { cloudBusy = false; });
      break;
    }
    case 'import-local-user': {
      if (!isAdminRole()) { toast('Solo un administrador puede migrar usuarios'); break; }
      openImportLocalUserSheet(id);
      break;
    }
    case 'del-local-pending': {
      if (!isAdminRole()) { toast('Solo un administrador puede eliminar usuarios locales'); break; }
      confirmSheet({
        title: 'Eliminar cuenta local',
        body: 'Se eliminará la cuenta local de <strong>@' + esc(el.dataset.usuario || '') + '</strong> de este dispositivo. No afecta cuentas de Supabase.',
        label: 'Eliminar cuenta local',
        action: 'confirm-del-local-pending',
        id: id
      });
      break;
    }
    case 'confirm-del-local-pending': {
      if (!isAdminRole() || !id) break;
      const me = localCurrentUser();
      FOREST_USERS.remove(id, { selfId: me && me.id, actor: currentActorName() })
        .then(() => { closeSheet(); render(); toast('Cuenta local eliminada'); })
        .catch((err) => { closeSheet(); toast(err.message || 'No se pudo eliminar la cuenta local'); });
      break;
    }
    case 'edit-local-user': {
      if (!isAdminRole()) { toast('Solo un administrador puede editar usuarios'); break; }
      openEditLocalUserSheet(id);
      break;
    }
    case 'reset-local-pass': {
      if (!isAdminRole()) { toast('Solo un administrador puede restablecer contraseñas'); break; }
      openResetLocalPassSheet(id);
      break;
    }
    case 'toggle-local-user': {
      if (!isAdminRole()) { toast('Solo un administrador puede cambiar usuarios'); break; }
      const activo = el.dataset.activo === 'true';
      const me = localCurrentUser();
      FOREST_USERS.update(id, { activo: activo }, { selfId: me && me.id, actor: currentActorName() })
        .then((u) => { render(); toast((activo ? 'Usuario activado · @' : 'Usuario desactivado · @') + u.usuario); })
        .catch((err) => toast(err.message || 'No se pudo actualizar el usuario'));
      break;
    }
    case 'del-local-user': {
      if (!isAdminRole()) { toast('Solo un administrador puede eliminar usuarios'); break; }
      confirmSheet({
        title: 'Eliminar usuario',
        body: 'Se eliminará la cuenta local de <strong>@' + esc(el.dataset.usuario || '') + '</strong>. No podrá iniciar sesión en este dispositivo. Los datos de predios y rodales no se borran.',
        label: 'Eliminar usuario',
        action: 'confirm-del-local-user',
        id: id
      });
      break;
    }
    case 'confirm-del-local-user': {
      if (!isAdminRole()) break;
      const me = localCurrentUser();
      FOREST_USERS.remove(id, { selfId: me && me.id, actor: currentActorName() })
        .then(() => { closeSheet(); render(); toast('Usuario eliminado'); })
        .catch((err) => { closeSheet(); toast(err.message || 'No se pudo eliminar el usuario'); });
      break;
    }
    case 'my-password': openMyPasswordSheet(); break;
    case 'edit-cloud-predios': {
      if (!isAdminRole()) { toast('Solo un administrador puede asignar predios'); break; }
      openCloudMemberPrediosSheet(el.dataset.user || '', el.dataset.email || '');
      break;
    }
    case 'member-remove': {
      if (!isAdminRole()) { toast('Solo un administrador puede quitar miembros'); break; }
      confirmSheet({
        title: 'Quitar del equipo',
        body: 'Se quitará el acceso de <strong>' + esc(el.dataset.email || 'este usuario') + '</strong> a este espacio. Sus datos ya sincronizados no se borran.',
        label: 'Quitar acceso',
        action: 'confirm-member-remove',
        id: el.dataset.user || ''
      });
      break;
    }
    case 'confirm-member-remove': {
      if (!isAdminRole()) return;
      if (!id) return;
      cloudRpc('rodal_miembro_quitar', { p_workspace: cloudCfg.workspace || 'principal', p_user_id: id, p_owner: cloudCfg.ownerId || null })
        .then(() => { closeSheet(); toast('Acceso retirado'); refreshCloudTeam(true); })
        .catch((e) => toast('No se pudo quitar: ' + cloudErrorText(e)));
      break;
    }
    case 'member-toggle': {
      if (!isAdminRole()) { toast('Solo un administrador puede cambiar miembros'); break; }
      const uidTarget = el.dataset.user || '';
      const activo = el.dataset.activo === 'true';
      cloudRpc('rodal_miembro_actualizar', { p_workspace: cloudCfg.workspace || 'principal', p_user_id: uidTarget, p_rol: null, p_activo: activo, p_owner: cloudCfg.ownerId || null })
        .then(() => { toast(activo ? 'Miembro activado' : 'Miembro desactivado'); refreshCloudTeam(true); })
        .catch((e) => toast('No se pudo actualizar: ' + cloudErrorText(e)));
      break;
    }
    case 'install': {
      if (deferredPrompt) {
        deferredPrompt.prompt();
        deferredPrompt.userChoice.then(() => { deferredPrompt = null; render(); });
      }
      break;
    }
    case 'close-sheet':
      if (pendingFirst) cloudFirstDismissed = currentSpaceKey();
      pendingFirst = null; pendingConflict = null;
      closeSheet();
      break;
    default: break;
  }
}

function q(v) {
  const s = String(v ?? '');
  return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}
function slug(s) {
  return String(s || 'x').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, '').toLowerCase();
}

/* ---------------- formularios ---------------- */
function readAuthYearRows(form) {
  return $$('[data-year-row]', form).map((row) => {
    const g = (n) => {
      const el = row.querySelector('[name="' + n + '"]');
      return el ? el.value : '';
    };
    const anualidad = num(g('ay_anualidad'));
    const inicio = String(g('ay_inicio') || '').trim();
    const fin = String(g('ay_fin') || '').trim();
    const claveRaw = num(g('ay_clave'));
    const clave = (claveRaw >= 1900 && claveRaw <= 2200) ? claveRaw : authKeyFromPeriod({ anualidad, inicio, fin });
    return {
      anualidad,
      clave,
      inicio,
      fin,
      especie: String(g('ay_especie') || '').trim(),
      superficieHa: num(g('ay_superficie')),
      volumenM3: num(g('ay_volumen')),
      unidad: String(g('ay_unidad') || '').trim() || 'Metros cúbicos v.t.a.'
    };
  }).filter((x) => x.anualidad || x.clave || x.especie || x.volumenM3);
}

function onSubmit(e) {
  const form = e.target;
  if (!form.matches('form[data-form]')) return;
  e.preventDefault();
  const data = new FormData(form);
  const type = form.dataset.form;
  const id = form.dataset.id;
  const predioId = form.dataset.predio;

  if ((type === 'predio' || type === 'autorizacion') && !canManageData()) {
    toast('Solo un administrador o responsable técnico puede modificar ' + (type === 'predio' ? 'predios' : 'autorizaciones'));
    return;
  }

  if (type === 'miembro') {
    if (!isAdminRole()) { toast('Solo un administrador puede agregar miembros'); return; }
    if (!cloudSignedIn()) { toast('Inicia sesión en Supabase'); return; }
    const email = String(data.get('email') || '').trim();
    const rol = normalizeRole(data.get('rol'));
    if (!email) { toast('Escribe el correo del usuario'); return; }
    if (cloudBusy) return;
    cloudBusy = true;
    const pred = readPredioChecks(form);
    cloudRpc('rodal_miembro_agregar', {
      p_workspace: cloudCfg.workspace || 'principal', p_email: email, p_rol: rol, p_owner: cloudCfg.ownerId || null,
      p_predios: pred.todos ? null : pred.predios, p_todos: pred.todos
    })
      .then(() => {
        toast('Miembro agregado · ' + email);
        form.reset();
        refreshCloudTeam(true);
      })
      .catch((e) => toast('No se pudo agregar: ' + cloudErrorText(e)))
      .then(() => { cloudBusy = false; });
    return;
  }

  if (type === 'usuario-cloud') {
    if (!isAdminRole()) { toast('Solo un administrador puede registrar usuarios'); return; }
    if (!cloudSignedIn()) { toast('Inicia sesión en Supabase para registrar usuarios'); return; }
    const usuario = String(data.get('usuario') || '').trim();
    const nombre = String(data.get('nombre') || '').trim();
    const email = String(data.get('email') || '').trim().toLowerCase();
    const rol = normalizeRole(data.get('rol'));
    const clave = String(data.get('clave') || '');
    const clave2 = String(data.get('clave2') || '');
    const errU = FOREST_USERS.validateUsername(usuario);
    if (errU) { toast(errU); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { toast('Escribe un correo válido para la cuenta'); return; }
    const errP = FOREST_USERS.validatePassword(clave);
    if (errP) { toast(errP); return; }
    if (clave !== clave2) { toast('Las contraseñas no coinciden'); return; }
    if (cloudBusy) return;
    const pred = readPredioChecks(form);
    cloudBusy = true;
    cloudCreateMember({
      action: 'crear', email, password: clave, usuario, nombre, rol,
      predios: pred.todos ? [] : pred.predios, todos: rol === 'admin' ? true : pred.todos
    })
      .then(() => {
        ui.userFormOpen = false;
        toast('Usuario registrado en Supabase · @' + usuario);
        form.reset();
        refreshCloudTeam(true).then(() => { if (route.name === 'usuarios' && !sheetOpen) render(); });
      })
      .catch((e) => {
        const raw = String(e && e.message ? e.message : e);
        toast(/404|not found|Failed to fetch|no encontrada/i.test(raw)
          ? 'Despliega la función admin-usuario en Supabase (ver guía de despliegue)'
          : 'No se pudo registrar: ' + cloudErrorText(e));
      })
      .then(() => { cloudBusy = false; });
    return;
  }

  if (type === 'usuario-cloud-editar') {
    if (!isAdminRole()) { toast('Solo un administrador puede editar usuarios'); return; }
    const targetId = String(id || '');
    const prev = cloudMembersView().find((x) => x.id === targetId);
    if (!prev) { toast('Usuario no encontrado en Supabase'); return; }
    if (prev.propietario) { toast('La cuenta propietaria se administra desde Mi cuenta'); return; }
    const isMe = cloudCfg.userId === targetId;
    const usuario = isMe ? prev.usuario : String(data.get('usuario') || '').trim();
    const errU = FOREST_USERS.validateUsername(usuario);
    if (errU) { toast(errU); return; }
    const nombre = String(data.get('nombre') || '').trim();
    const rol = isMe ? prev.rol : normalizeRole(data.get('rol'));
    const activo = isMe ? prev.activo : !!data.get('activo');
    const pred = readPredioChecks(form);
    const todos = rol === 'admin' ? true : pred.todos;
    const predios = todos ? [] : pred.predios;
    if (cloudBusy) return;
    cloudBusy = true;
    cloudCreateMember({ action: 'actualizar', user_id: targetId, usuario, nombre, rol, activo, predios, todos })
      .then(async () => {
        try {
          await FOREST_USERS.updateCloudMirror(targetId, {
            usuario, nombre, rol, activo, predios, prediosTodos: todos
          }, { actor: currentActorName() });
        } catch (e) {}
        closeSheet();
        toast('Usuario actualizado · @' + usuario);
        refreshCloudTeam(true).then(() => { if (route.name === 'usuarios' && !sheetOpen) render(); });
      })
      .catch((e) => toast('No se pudo actualizar: ' + cloudErrorText(e)))
      .then(() => { cloudBusy = false; });
    return;
  }

  if (type === 'cloud-reset-pass') {
    if (!isAdminRole()) { toast('Solo un administrador puede restablecer contraseñas'); return; }
    const clave = String(data.get('clave') || '');
    const clave2 = String(data.get('clave2') || '');
    const errP = FOREST_USERS.validatePassword(clave);
    if (errP) { toast(errP); return; }
    if (clave !== clave2) { toast('Las contraseñas no coinciden'); return; }
    if (cloudBusy) return;
    cloudBusy = true;
    cloudCreateMember({ action: 'password', user_id: String(id || ''), password: clave })
      .then(async () => {
        try { await FOREST_USERS.updateCloudMirror(String(id || ''), { clave }, { actor: currentActorName() }); } catch (e) {}
        closeSheet();
        toast('Contraseña actualizada en Supabase');
      })
      .catch((e) => toast('No se pudo cambiar la contraseña: ' + cloudErrorText(e)))
      .then(() => { cloudBusy = false; });
    return;
  }

  if (type === 'usuario-importar') {
    if (!isAdminRole()) { toast('Solo un administrador puede migrar usuarios'); return; }
    if (!cloudSignedIn()) { toast('Inicia sesión en Supabase para migrar usuarios'); return; }
    const usuario = String(data.get('usuario') || '').trim();
    const nombre = String(data.get('nombre') || '').trim();
    const email = String(data.get('email') || '').trim().toLowerCase();
    const rol = normalizeRole(data.get('rol'));
    const clave = String(data.get('clave') || '');
    const clave2 = String(data.get('clave2') || '');
    const errU = FOREST_USERS.validateUsername(usuario);
    if (errU) { toast(errU); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { toast('Escribe un correo válido para la cuenta'); return; }
    const errP = FOREST_USERS.validatePassword(clave);
    if (errP) { toast(errP); return; }
    if (clave !== clave2) { toast('Las contraseñas no coinciden'); return; }
    if (cloudBusy) return;
    const pred = readPredioChecks(form);
    const todos = rol === 'admin' ? true : pred.todos;
    const predios = todos ? [] : pred.predios;
    cloudBusy = true;
    cloudCreateMember({ action: 'crear', email, password: clave, usuario, nombre, rol, predios, todos })
      .then(async (res) => {
        const cloudId = (res && (res.user_id || res.id)) || '';
        if (cloudId) {
          try {
            await FOREST_USERS.upsertCloudUser({
              cloudUserId: cloudId,
              cloudOwnerId: cloudCfg.ownerId || cloudCfg.userId || '',
              cloudWorkspace: cloudCfg.workspace || 'principal',
              usuario: (res && res.usuario) || usuario,
              nombre: (res && res.nombre) || nombre || usuario,
              email: (res && res.email) || email,
              rol: (res && res.rol) || rol,
              activo: true,
              predios: Array.isArray(res && res.predios) ? res.predios : predios,
              prediosTodos: (res && res.prediosTodos === true) || rol === 'admin',
              clave
            }, { actor: currentActorName() });
          } catch (e) { console.warn('No se pudo enlazar el espejo local', e); }
        }
        closeSheet();
        toast('Cuenta migrada a Supabase · @' + usuario);
        refreshCloudTeam(true).then(() => { if (route.name === 'usuarios' && !sheetOpen) render(); });
      })
      .catch((e) => {
        const raw = String(e && e.message ? e.message : e);
        toast(/404|not found|Failed to fetch|no encontrada/i.test(raw)
          ? 'Despliega la función admin-usuario en Supabase (ver guía de despliegue)'
          : 'No se pudo migrar: ' + cloudErrorText(e));
      })
      .then(() => { cloudBusy = false; });
    return;
  }

  if (type === 'usuario-local') {
    if (!isAdminRole()) { toast('Solo un administrador puede registrar usuarios'); return; }
    const usuario = String(data.get('usuario') || '').trim();
    const nombre = String(data.get('nombre') || '').trim();
    const email = String(data.get('email') || '').trim();
    const rol = normalizeRole(data.get('rol'));
    const clave = String(data.get('clave') || '');
    const clave2 = String(data.get('clave2') || '');
    const errU = FOREST_USERS.validateUsername(usuario);
    if (errU) { toast(errU); return; }
    const errP = FOREST_USERS.validatePassword(clave);
    if (errP) { toast(errP); return; }
    if (clave !== clave2) { toast('Las contraseñas no coinciden'); return; }
    const pred = readPredioChecks(form);
    FOREST_USERS.create({ usuario, nombre, email, rol, clave, predios: pred.predios, prediosTodos: rol === 'admin' ? true : pred.todos }, { actor: currentActorName() })
      .then((u) => {
        ui.userFormOpen = false;
        toast('Usuario registrado · @' + u.usuario);
        render();
      })
      .catch((err) => toast(err.message || 'No se pudo registrar el usuario'));
    return;
  }

  if (type === 'usuario-editar') {
    if (!isAdminRole()) { toast('Solo un administrador puede editar usuarios'); return; }
    const targetId = String(id || '');
    const prev = FOREST_USERS.find(targetId);
    if (!prev) { toast('Usuario no encontrado'); return; }
    const me = localCurrentUser();
    const isMe = me && me.id === targetId;
    const rol = isMe ? prev.rol : normalizeRole(data.get('rol'));
    const activo = isMe ? prev.activo : !!data.get('activo');
    const pred = readPredioChecks(form);
    FOREST_USERS.update(targetId, {
      usuario: data.get('usuario') != null && !prev.base && !isMe ? String(data.get('usuario') || '') : prev.usuario,
      nombre: String(data.get('nombre') || ''),
      email: String(data.get('email') || ''),
      rol, activo,
      predios: pred.predios, prediosTodos: rol === 'admin' ? true : pred.todos
    }, { selfId: me && me.id, actor: currentActorName() })
      .then((u) => { closeSheet(); render(); toast('Usuario actualizado · @' + u.usuario); })
      .catch((err) => toast(err.message || 'No se pudo actualizar el usuario'));
    return;
  }

  if (type === 'reset-user-pass') {
    if (!isAdminRole()) { toast('Solo un administrador puede restablecer contraseñas'); return; }
    const clave = String(data.get('clave') || '');
    const clave2 = String(data.get('clave2') || '');
    if (clave !== clave2) { toast('Las contraseñas no coinciden'); return; }
    FOREST_USERS.setPassword(String(id || ''), clave, { actor: currentActorName() })
      .then(() => { closeSheet(); toast('Contraseña actualizada'); })
      .catch((err) => toast(err.message || 'No se pudo cambiar la contraseña'));
    return;
  }

  if (type === 'mi-password') {
    const me = localCurrentUser();
    if (!me) { toast('Inicia sesión para cambiar tu contraseña'); return; }
    const actual = String(data.get('actual') || '');
    const clave = String(data.get('clave') || '');
    const clave2 = String(data.get('clave2') || '');
    const errP = FOREST_USERS.validatePassword(clave);
    if (errP) { toast(errP); return; }
    if (clave !== clave2) { toast('Las contraseñas no coinciden'); return; }
    if (clave === actual) { toast('La nueva contraseña debe ser diferente a la actual'); return; }
    if (cloudSignedIn() && (me.cloudUserId || cloudCfg.email)) {
      if (!navigator.onLine) { toast('Necesitas conexión a internet para cambiar tu contraseña en Supabase'); return; }
      if (cloudBusy) return;
      cloudBusy = true;
      cloudChangePassword(actual, clave)
        .then(() => { closeSheet(); toast('Contraseña actualizada en Supabase'); })
        .catch((err) => toast(err.message || 'No se pudo cambiar la contraseña'))
        .then(() => { cloudBusy = false; });
      return;
    }
    FOREST_USERS.changeOwnPassword(me.id, actual, clave)
      .then(() => { closeSheet(); toast('Contraseña actualizada'); })
      .catch((err) => toast(err.message || 'No se pudo cambiar la contraseña'));
    return;
  }

  if (type === 'miembro-crear') {
    if (!isAdminRole()) { toast('Solo un administrador puede registrar usuarios'); return; }
    if (!cloudSignedIn()) { toast('Inicia sesión en Supabase'); return; }
    const email = String(data.get('email') || '').trim().toLowerCase();
    const pass = String(data.get('clave') || '');
    const rol = normalizeRole(data.get('rol'));
    const errP = FOREST_USERS.validatePassword(pass);
    if (!email) { toast('Escribe el correo del nuevo usuario'); return; }
    if (errP) { toast(errP); return; }
    const pred = readPredioChecks(form);
    if (cloudBusy) return;
    cloudBusy = true;
    cloudCreateMember({ email, password: pass, rol, predios: pred.todos ? [] : pred.predios, todos: pred.todos })
      .then(() => {
        toast('Usuario registrado en Supabase · ' + email);
        form.reset();
        refreshCloudTeam(true);
      })
      .catch((e) => {
        const raw = String(e && e.message ? e.message : e);
        toast(/404|not found|Failed to fetch|no encontrada/i.test(raw)
          ? 'Despliega la función admin-usuario en Supabase (ver guía de despliegue)'
          : 'No se pudo registrar: ' + cloudErrorText(e));
      })
      .then(() => { cloudBusy = false; });
    return;
  }

  if (type === 'miembro-predios') {
    if (!isAdminRole()) { toast('Solo un administrador puede asignar predios'); return; }
    const pred = readPredioChecks(form);
    cloudRpc('rodal_miembro_actualizar', {
      p_workspace: cloudCfg.workspace || 'principal', p_user_id: String(id || ''),
      p_rol: null, p_activo: null, p_owner: cloudCfg.ownerId || null,
      p_predios: pred.todos ? null : pred.predios, p_todos: pred.todos
    })
      .then(() => { closeSheet(); toast('Predios del miembro actualizados'); refreshCloudTeam(true); })
      .catch((e) => toast('No se pudieron guardar los predios: ' + cloudErrorText(e)));
    return;
  }

  if (type === 'predio') {
    const ctx = predioFormCtx || {};
    const nombre = String(data.get('nombre') || '').trim();
    const municipio = String(data.get('municipio') || '').trim();
    const estado = String(data.get('estado') || '').trim();
    const anualidad = num(data.get('anualidad')) || new Date().getFullYear();
    if (!nombre) { toast('Escribe el nombre del predio'); return; }
    const list = (v) => String(v || '').split(/[,;\n]/).map((x) => x.trim()).filter(Boolean);
    const years = readAuthYearRows(form);
    const oficio = {
      oficio: String(data.get('oficio') || '').trim(),
      bitacora: String(data.get('bitacora') || '').trim(),
      fecha: String(data.get('fecha') || '').trim(),
      vigencia: String(data.get('vigencia') || '').trim(),
      titular: String(data.get('titular') || '').trim(),
      datum: String(data.get('datum') || 'WGS84').trim(),
      zonaUtm: Math.max(1, Math.min(60, Math.round(num(data.get('zonaUtm'))) || 13)),
      turno: num(data.get('turno')),
      cicloCorta: num(data.get('cicloCorta')),
      sistemaSilvicola: String(data.get('sistemaSilvicola') || '').trim(),
      metodo: String(data.get('metodo') || '').trim(),
      superficieTotalHa: num(data.get('superficieTotalHa')),
      superficieForestalHa: num(data.get('superficieForestalHa')),
      superficieAprovecharHa: num(data.get('superficieAprovecharHa')),
      superficieIntervenirHa: num(data.get('superficieIntervenirHa')),
      volumenTotalM3: num(data.get('volumenTotalM3')),
      responsable: String(data.get('responsable') || '').trim(),
      registroForestal: String(data.get('registroForestal') || '').trim(),
      martillo: String(data.get('martillo') || '').trim(),
      monograma: String(data.get('monograma') || '').trim(),
      codigoIdentificacion: String(data.get('codigoIdentificacion') || '').trim(),
      especies: list(data.get('especies')),
      normas: list(data.get('normas')),
      especiesAnualidad: authEspecieNames({ anualidades: years }),
      observaciones: String(data.get('observaciones') || '').trim(),
      anualidades: years
    };
    const oficioHasData = Object.keys(oficio).some((k) => {
      if (k === 'datum' || k === 'zonaUtm') return false;
      if (k === 'anualidades') return oficio.anualidades.length > 0;
      if (k === 'especies' || k === 'normas') return oficio[k].length > 0;
      if (typeof oficio[k] === 'number') return oficio[k] > 0;
      return String(oficio[k] || '').trim() !== '';
    });
    const hasAuth = !!(ctx.originalAuth || ctx.origen === 'qr' || ctx.origen === 'pdf' ||
      ctx.resolutivoId || ctx.url || ctx.texto || oficioHasData);

    /* Límite: archivo importado → vértices pegados → polígono del oficio → existente. */
    let geom = ctx.quitarLimite ? null : (validGeometry(ctx.geometria) || null);
    let limitSource = geom ? (ctx.limiteFuente || '') : '';
    const pasted = String(data.get('limiteVertices') || '').trim();
    if (!ctx.quitarLimite && pasted) {
      const pg = verticesTextToGeometry(pasted);
      if (!pg) { toast('Revisa los vértices: usa un renglón por vértice con lat, lon'); return; }
      geom = pg;
      limitSource = 'manual';
    }

    const formDet = geom ? umaforDetectGeometry(geom) : null;
    let umafor = String(data.get('umafor') || '').replace(/\D/g, '').slice(0, 4);
    let umaforNombre = String(data.get('umaforNombre') || '').trim();
    let umaforEntidad = '';
    if (umafor.length !== 4) umafor = '';
    if (!umafor && formDet) { umafor = formDet.c; umaforNombre = formDet.n; umaforEntidad = formDet.e; }
    else if (umafor) {
      const fUma = umaforFeatureByClave(umafor);
      if (fUma) { if (!umaforNombre) umaforNombre = fUma.n; umaforEntidad = fUma.e; }
    }
    if (!umafor) umaforNombre = '';
    const existingPredio = id ? getPredio(id) : null;
    if (id && !existingPredio) { toast('Predio no encontrado'); return; }
    const rawVolModo = String(data.get('volModo') || '');
    let volModo = rawVolModo === 'sibifor' ? 'sibifor' : 'formula';
    if (!ctx.volModoTouched && umafor && sibiforHasModelsForUMAFOR(umafor) && !(existingPredio && existingPredio.volModo)) volModo = 'sibifor';

    /* Autorización: solo se crea/actualiza si hay datos del oficio. */
    let authRec = null;
    if (hasAuth) {
      const orig = ctx.originalAuth || null;
      let baseRec = orig ? autorizacionById(orig.id) : null;
      /* Al reimportar un PDF local sin liga QR (sin resolutivoId), reutiliza la
         autorización ya vinculada al predio si coincide el oficio o la bitácora
         para no duplicarla. */
      if (!baseRec && orig && existingPredio && existingPredio.autorizacionId) {
        const linked = autorizacionById(existingPredio.autorizacionId);
        const sameDoc = linked && (
          (orig.resolutivoId && linked.resolutivoId && orig.resolutivoId === linked.resolutivoId) ||
          (!orig.resolutivoId && (
            (orig.oficio && linked.oficio && orig.oficio === linked.oficio) ||
            (orig.bitacora && linked.bitacora && orig.bitacora === linked.bitacora)
          ))
        );
        if (sameDoc) baseRec = linked;
      }
      const hasAreas = (o) => !!(o && typeof o === 'object' && Object.keys(o).length > 0);
      const payload = {
        ...(baseRec || {}),
        ...oficio,
        predio: nombre,
        municipio,
        estado,
        resolutivoId: ctx.resolutivoId || (orig && orig.resolutivoId) || (baseRec && baseRec.resolutivoId) || '',
        url: ctx.url || (orig && orig.url) || (baseRec && baseRec.url) || '',
        fechaCarga: ctx.fechaCarga || (orig && orig.fechaCarga) || (baseRec && baseRec.fechaCarga) || '',
        origen: ctx.origen || (orig && orig.origen) || (baseRec && baseRec.origen) || 'manual',
        texto: ctx.texto || (orig && orig.texto) || (baseRec && baseRec.texto) || '',
        folio: (baseRec && baseRec.folio) || (orig && orig.folio) || '',
        areasProteccion: hasAreas(orig && orig.areasProteccion) ? orig.areasProteccion
          : ((baseRec && baseRec.areasProteccion) || (orig && orig.areasProteccion) || {}),
        vertices: (orig && orig.vertices && orig.vertices.length ? orig.vertices : (baseRec && baseRec.vertices) || [])
      };
      if (baseRec) { payload.id = baseRec.id; payload.creado = baseRec.creado; }
      else if (orig) { payload.id = orig.id; payload.creado = orig.creado; }
      authRec = normalizeAutorizacion(payload);
      if (!baseRec) {
        const dup = autorizacionById(authRec.id);
        if (dup) { authRec.id = dup.id; authRec.creado = dup.creado; }
      }
    }

    if (!geom && !ctx.quitarLimite && authRec) {
      const ag = authGeometry(authRec);
      if (ag) { geom = ag; limitSource = 'oficio'; }
    }

    let p;
    if (existingPredio) {
      p = existingPredio;
    } else {
      p = { id: uid(), rodales: [] };
      db.predios.unshift(p);
      assignNewPredioToCurrentLocalUser(p.id);
    }
    p.nombre = nombre;
    p.municipio = municipio;
    p.estado = estado;
    p.anualidad = anualidad;

    if (authRec) {
      authRec.predioId = p.id;
      if (p.autorizacionId && p.autorizacionId !== authRec.id) {
        const old = autorizacionById(p.autorizacionId);
        if (old && old.predioId === p.id) old.predioId = '';
      }
      for (const other of db.predios) {
        if (other.id !== p.id && other.autorizacionId === authRec.id) other.autorizacionId = '';
      }
      const idx = (db.autorizaciones || []).findIndex((x) => x.id === authRec.id);
      if (idx >= 0) db.autorizaciones[idx] = authRec;
      else { db.autorizaciones = db.autorizaciones || []; db.autorizaciones.unshift(authRec); }
      p.autorizacionId = authRec.id;
    }
    p.geometria = geom || null;
    p.limiteFuente = geom ? (limitSource || 'archivo') : '';
    p.umafor = umafor;
    p.umaforNombre = umafor ? umaforNombre : '';
    p.umaforEntidad = umafor ? umaforEntidad : '';
    p.volModo = volModo;
    recalcPredioVolumes(p, true);
    let sup = num(data.get('superficieHa'));
    if (!sup && geom) sup = round(areaHa(geom), 2);
    if (!sup && authRec) sup = num(authRec.superficieAprovecharHa) || num(authRec.superficieTotalHa);
    p.superficieHa = round(sup, 2) || 0;

    predioFormCtx = null;
    save(); closeSheet();
    if (existingPredio) {
      toast('Predio actualizado' + (authRec ? ' con autorización' : ''));
      render();
    } else {
      toast('Predio creado' + (authRec ? ' con autorización' : ''));
      go({ name: 'predio', id: p.id });
    }
    return;
  }

  if (type === 'rodal') {
    const p = getPredio(predioId);
    if (!p) return;
    const autorizado = {};
    const existencias = {};
    for (const g of db.config.grupos) {
      autorizado[g.id] = num(data.get('auto_' + g.id));
      existencias[g.id] = num(data.get('exi_' + g.id));
    }
    const rawYear = data.get('anualidad');
    const year = rawYear === '' || rawYear == null
      ? (id ? 0 : num(p.anualidad))
      : (num(rawYear) || (id ? 0 : num(p.anualidad)));
    const excess = rodalExcessMessages(p, year, autorizado, id || '');
    if (excess.length) {
      toast('Excede el volumen autorizado de la clave ' + year + ' · ' + excess[0]);
      return;
    }
    const payload = {
      numero: String(data.get('numero') || '').trim(),
      anualidad: year,
      superficieHa: num(data.get('superficieHa')),
      intensidad: Math.max(0, Math.min(100, num(data.get('intensidad')))),
      metodoManejo: String(data.get('metodo_manejo') || ''),
      tratamientoSilvicola: String(data.get('tratamiento_silvicola') || ''),
      autorizado,
      existencias,
      existTotal: sum(Object.values(existencias), (x) => x)
    };
    if (!payload.numero) { toast('Escribe el número de rodal'); return; }
    if (id) {
      const r = p.rodales.find((x) => x.id === id);
      Object.assign(r, payload);
      if (!r.superficieHa && r.geometria) r.superficieHa = round(areaHa(r.geometria), 2);
      toast('Rodal actualizado');
    } else {
      p.rodales.push({
        id: uid(), ...payload, observaciones: '', geometria: null, validacion: null,
        marqueos: [], activoMarqueo: null, marcas: [], fauna: []
      });
      toast('Rodal creado');
      save(); closeSheet(); render();
      go({ name: 'predio', id: p.id });
      return;
    }
  }

  if (type === 'resumen') {
    const p = getPredio(predioId);
    const r = p && (p.rodales || []).find((x) => x.id === id);
    if (!p || !r) return;
    if (!rodalProgramado(r)) { toast(noProgramadoMSG(r)); return; }
    const parsed = readResumenForm(form);
    if (!parsed) return;
    let mq = marqueoById(r, form.dataset.marqueo) || marqueoById(r, r.activoMarqueo);
    if (!mq) mq = ensureMarqueo(r);
    mq.modo = 'resumen';
    mq.resumen = normalizeResumen({ filas: parsed.filas, nota: parsed.nota, actualizado: nowISO() });
    r.activoMarqueo = mq.id;
    ui.verTodos = false;
    ui.diam = null;
    save();
    const inSheet = !!form.closest('#sheet');
    if (inSheet) closeSheet();
    render();
    const st = stats(r, mq.id);
    const over = st.aut > 0 && st.vol > st.aut + 0.5;
    toast((inSheet ? 'Resumen actualizado' : 'Resumen guardado') + ' · ' + fmt(st.n) + ' árboles · ' + fmt(st.vol, 3) + ' m³' +
      (over ? ' · ⚠ supera el cupo del rodal' : ''));
    return;
  }

  if (type === 'marqueo') {
    const p = getPredio(predioId);
    const r = p && (p.rodales || []).find((x) => x.id === form.dataset.rodal);
    if (!p || !r) return;
    if (!id && !rodalProgramado(r)) { toast(noProgramadoMSG(r)); return; }
    const nombre = String(data.get('nombre') || '').trim();
    if (!nombre) { toast('Escribe el nombre del marqueo'); return; }
    const fecha = String(data.get('fecha') || '').trim();
    const base = {
      nombre,
      folio: String(data.get('folio') || '').trim(),
      fecha: fecha ? new Date(fecha + 'T12:00:00').toISOString() : nowISO(),
      estado: String(data.get('estado') || 'abierto') === 'cerrado' ? 'cerrado' : 'abierto',
      nota: String(data.get('nota') || '').trim()
    };
    if (id) {
      const mq = marqueoById(r, id);
      if (!mq) return;
      const editor = form.querySelector('[data-res-editor]');
      const parsedRes = editor ? readResumenMatrix(editor) : null;
      const wasResumen = marqueoModo(mq) === 'resumen';
      const oldSnap = resumenSnapshot(resumenRows(mq));
      const oldNote = (mq.resumen && mq.resumen.nota) || '';
      if (parsedRes && wasResumen) {
        const newSnap = resumenSnapshot(parsedRes.filas);
        const changed = newSnap !== oldSnap || parsedRes.nota !== oldNote;
        if (changed && !parsedRes.filas.length) {
          toast('Captura al menos un árbol en la matriz Ø × altura');
          return;
        }
      }
      Object.assign(mq, base);
      let resumenChanged = false;
      if (parsedRes) {
        const newSnap = resumenSnapshot(parsedRes.filas);
        const changed = newSnap !== oldSnap || parsedRes.nota !== oldNote;
        if (wasResumen && changed) {
          mq.modo = 'resumen';
          mq.resumen = normalizeResumen({ filas: parsedRes.filas, nota: parsedRes.nota, actualizado: nowISO() });
          resumenChanged = true;
        } else if (!wasResumen && parsedRes.filas.length > 0 && newSnap !== oldSnap) {
          mq.modo = 'resumen';
          mq.resumen = normalizeResumen({ filas: parsedRes.filas, nota: parsedRes.nota, actualizado: nowISO() });
          resumenChanged = true;
        }
      }
      toast(resumenChanged ? 'Marqueo y libreta actualizados' : 'Marqueo actualizado');
    } else {
      const mq = { id: uid(), ...base, creado: nowISO(), modo: 'arbol', resumen: { filas: [], nota: '', actualizado: '' } };
      if (!Array.isArray(r.marqueos)) r.marqueos = [];
      r.marqueos.push(mq);
      r.activoMarqueo = mq.id;
      ui.verTodos = false;
      toast('Marqueo creado y activado');
    }
  }

  if (type === 'autorizacion') {
    const ctx = authFormCtx || {};
    const original = ctx.original || (id ? autorizacionById(id) : null);
    const years = readAuthYearRows(form);

    const list = (v) => String(v || '').split(/[,;\n]/).map((x) => x.trim()).filter(Boolean);
    const payload = {
      resolutivoId: ctx.resolutivoId || '',
      url: ctx.url || '',
      folio: original && original.folio ? original.folio : '',
      oficio: String(data.get('oficio') || '').trim(),
      bitacora: String(data.get('bitacora') || '').trim(),
      fecha: String(data.get('fecha') || '').trim(),
      fechaCarga: ctx.fechaCarga || '',
      predio: String(data.get('predio') || '').trim(),
      municipio: String(data.get('municipio') || '').trim(),
      estado: String(data.get('estado') || '').trim(),
      titular: String(data.get('titular') || '').trim(),
      datum: String(data.get('datum') || 'WGS84').trim(),
      zonaUtm: Math.max(1, Math.min(60, Math.round(num(data.get('zonaUtm'))) || 13)),
      turno: num(data.get('turno')),
      cicloCorta: num(data.get('cicloCorta')),
      sistemaSilvicola: String(data.get('sistemaSilvicola') || '').trim(),
      metodo: String(data.get('metodo') || '').trim(),
      vigencia: String(data.get('vigencia') || '').trim(),
      superficieTotalHa: num(data.get('superficieTotalHa')),
      superficieForestalHa: num(data.get('superficieForestalHa')),
      superficieAprovecharHa: num(data.get('superficieAprovecharHa')),
      superficieIntervenirHa: num(data.get('superficieIntervenirHa')),
      volumenTotalM3: num(data.get('volumenTotalM3')),
      responsable: String(data.get('responsable') || '').trim(),
      registroForestal: String(data.get('registroForestal') || '').trim(),
      martillo: String(data.get('martillo') || '').trim(),
      monograma: String(data.get('monograma') || '').trim(),
      codigoIdentificacion: String(data.get('codigoIdentificacion') || '').trim(),
      especies: list(data.get('especies')),
      normas: list(data.get('normas')),
      especiesAnualidad: authEspecieNames({ anualidades: years }),
      areasProteccion: (original && original.areasProteccion) || {},
      observaciones: String(data.get('observaciones') || '').trim(),
      origen: ctx.origen || 'manual',
      texto: ctx.texto || '',
      anualidades: years,
      vertices: ctx.vertices || (original && original.vertices) || []
    };
    if (!payload.predio) { toast('Escribe el nombre del predio'); return; }
    const rec = normalizeAutorizacion({
      ...(original || {}),
      ...payload,
      id: original ? original.id : undefined,
      creado: original ? original.creado : undefined
    });
    if (!original) {
      const dup = autorizacionById(rec.id);
      if (dup) { rec.id = dup.id; rec.creado = dup.creado; }
    }
    const fromNewPredioFlow = !!(ctx.createPredio && !original);
    const selectedPredio = String(data.get('predioId') || '');
    const creandoPredio = fromNewPredioFlow && (selectedPredio === '__new' || !selectedPredio);
    setAuthPredio(rec, selectedPredio);
    const idx = (db.autorizaciones || []).findIndex((x) => x.id === rec.id);
    if (idx >= 0) db.autorizaciones[idx] = rec;
    else db.autorizaciones.unshift(rec);
    const linked = rec.predioId ? getPredio(rec.predioId) : null;
    if (linked && (!linked.geometria || linked.limiteFuente === 'oficio')) {
      const ag = authGeometry(rec);
      if (ag) { linked.geometria = ag; linked.limiteFuente = 'oficio'; }
    }
    save(); closeSheet();
    if (creandoPredio && rec.predioId) {
      toast('Predio creado y autorización guardada');
      go({ name: 'predio', id: rec.predioId });
      return;
    }
    toast(original ? 'Autorización actualizada' : 'Autorización guardada');
    go({ name: 'autorizacion', id: rec.id });
    return;
  }

  if (type === 'sibifor') {
    if (!canManageData()) { toast('Solo un administrador o responsable técnico puede editar los parámetros SiBiFor'); return; }
    const tipoRaw = String(data.get('sb_tipo') || '');
    const tipo = SIBIFOR_TIPOS[tipoRaw] ? tipoRaw : 'volumen';
    let estado = String(data.get('sb_estado') || '').trim();
    if (/^\d{1,2}$/.test(estado)) estado = estado.padStart(2, '0');
    if (!SIBIFOR_ESTADOS.some((x) => x.c === estado)) { toast('Selecciona el estado de la UMAFOR'); return; }
    const umafor = String(data.get('sb_umafor') || '').replace(/\D/g, '').slice(0, 4);
    if (umafor.length !== 4) { toast('La clave de UMAFOR debe tener 4 dígitos (por ejemplo 0801)'); return; }
    if (!umafor.startsWith(estado)) {
      toast('La UMAFOR ' + umafor + ' no corresponde a ' + sibiforEstadoNombre(estado) + ': debe iniciar con ' + estado);
      return;
    }
    const especie = String(data.get('sb_especie') || '').trim();
    if (!especie) { toast('Escribe el nombre de la especie'); return; }
    const raw = (k) => String(data.get(k) == null ? '' : data.get(k)).trim();
    const need = (keys, label) => {
      for (const k of keys) {
        if (raw(k) === '') {
          toast('Completa los parámetros de ' + label + ': falta ' + k.replace(/^sb_(f_|s_)?/, ''));
          return false;
        }
      }
      return true;
    };
    let params;
    let tref = 0;
    if (tipo === 'volumen') {
      if (!need(['sb_a0', 'sb_a1', 'sb_a2', 'sb_b0'], 'volumen')) return;
      params = {
        a0: num(raw('sb_a0')), a1: num(raw('sb_a1')), a2: num(raw('sb_a2')),
        b0: num(raw('sb_b0')), g2: raw('sb_g2') === '' ? 0 : num(raw('sb_g2'))
      };
    } else if (tipo === 'ahusamiento') {
      if (!need(['sb_f_a0', 'sb_f_a1', 'sb_f_a2', 'sb_f_b1', 'sb_f_b2', 'sb_f_b3', 'sb_f_p1', 'sb_f_p2', 'sb_f_g1', 'sb_f_g2'], 'ahusamiento')) return;
      params = {
        a0: num(raw('sb_f_a0')), a1: num(raw('sb_f_a1')), a2: num(raw('sb_f_a2')),
        b1: num(raw('sb_f_b1')), b2: num(raw('sb_f_b2')), b3: num(raw('sb_f_b3')),
        p1: num(raw('sb_f_p1')), p2: num(raw('sb_f_p2')),
        g1: num(raw('sb_f_g1')), g2: num(raw('sb_f_g2'))
      };
    } else {
      if (!need(['sb_s_a', 'sb_s_b0', 'sb_s_b1', 'sb_s_tref'], 'índice de sitio')) return;
      params = { a: num(raw('sb_s_a')), b0: num(raw('sb_s_b0')), b1: num(raw('sb_s_b1')) };
      tref = num(raw('sb_s_tref'));
    }
    const vErr = sibiforValidateParams(tipo, params, tref);
    if (vErr) { toast(vErr); return; }
    const remcRaw = raw('sb_remc');
    const r2Raw = raw('sb_r2');
    if (remcRaw !== '' && num(remcRaw) < 0) { toast('REMC no puede ser negativa'); return; }
    if (r2Raw !== '' && (num(r2Raw) < 0 || num(r2Raw) > 1)) { toast('R² debe estar entre 0 y 1'); return; }
    const prevSb = id ? sibiforById(id) : null;
    if (id && !prevSb) { toast('Parámetro SiBiFor no encontrado'); return; }
    const esEjemploSb = data.get('sb_ejemplo') === 'on';
    const origenSb = esEjemploSb ? 'ejemplo' : (prevSb && prevSb.origen === 'umafor1005' ? 'umafor1005' : 'capturado');
    const recSb = normalizeSibiforParam({
      ...(prevSb || {}),
      id: prevSb ? prevSb.id : '',
      tipo, estado, umafor,
      umaforNombre: raw('sb_umafor_nombre') || SIBIFOR_UMAFOR_REF[umafor] || (umaforFeatureByClave(umafor) || {}).n || '',
      sp: raw('sb_sp'),
      especie,
      grupo: String(data.get('sb_grupo') || 'pino'),
      volTipo: tipo === 'volumen' ? (String(data.get('sb_vol_tipo') || 'fuste') === 'total' ? 'total' : 'fuste') : '',
      params, tref,
      stats: { n: num(raw('sb_n')), remc: num(remcRaw), r2: num(r2Raw) },
      fuente: raw('sb_fuente'),
      notas: raw('sb_notas'),
      esEjemplo: esEjemploSb,
      origen: origenSb,
      creado: prevSb ? prevSb.creado : nowISO(),
      actualizado: nowISO()
    });
    if (!recSb) { toast('Revisa los datos del parámetro'); return; }
    const listSb = sibiforList().slice();
    const idxSb = listSb.findIndex((x) => x.id === recSb.id);
    if (idxSb >= 0) listSb[idxSb] = recSb; else listSb.push(recSb);
    db.config.sibifor = normalizeSibifor({ ...(db.config.sibifor || {}), parametros: listSb });
    recalcAllMarkVolumes();
    toast('Parámetro SiBiFor guardado · ' + sibiforTipoInfo(tipo).label + ' · ' + especie);
  }

  if (type === 'fauna') {
    const fp = getPredio(String(data.get('fauna_predio') || predioId || ''));
    const fr = fp && (fp.rodales || []).find((x) => x.id === String(data.get('fauna_rodal') || id || ''));
    if (!fp || !fr) { toast('Selecciona un predio y un rodal válidos'); return; }
    const especie = String(data.get('especie') || '').trim();
    if (!especie) { toast('Escribe la especie o descripción'); return; }
    const grupo = FAUNA_GRUPOS[String(data.get('grupo') || '')] ? String(data.get('grupo')) : 'ave';
    const tipo = String(data.get('tipo') || '') === 'indicio' ? 'indicio' : 'avistamiento';
    const subtipoRaw = String(data.get('subtipo') || '');
    const subtipo = tipo === 'indicio' && FAUNA_SUBTIPOS[subtipoRaw] ? subtipoRaw : '';
    const cantidad = Math.max(1, Math.round(num(data.get('cantidad')) || 1));
    const sexoRaw = String(data.get('sexo') || '');
    const sexo = FAUNA_SEXOS[sexoRaw] ? sexoRaw : '';
    const edadRaw = String(data.get('edad') || '');
    const edad = FAUNA_EDADES[edadRaw] ? edadRaw : '';
    const fdate = String(data.get('fauna_fecha') || '').trim();
    let ftime = String(data.get('fauna_hora') || '').trim().slice(0, 5);
    if (!/^\d{2}:\d{2}$/.test(ftime)) ftime = '';
    let iso = nowISO();
    if (/^\d{4}-\d{2}-\d{2}$/.test(fdate)) {
      const parts = fdate.split('-').map(Number);
      let hh = 12, mm = 0;
      if (ftime) { hh = Number(ftime.slice(0, 2)); mm = Number(ftime.slice(3, 5)); }
      const dt = new Date(parts[0], parts[1] - 1, parts[2], hh, mm, 0, 0);
      if (!isNaN(dt)) iso = dt.toISOString();
    }
    const latRaw = String(data.get('fauna_lat') || '').trim();
    const lngRaw = String(data.get('fauna_lng') || '').trim();
    let lat = null, lng = null, acc = null;
    if (latRaw || lngRaw) {
      if (!latRaw || !lngRaw) { toast('Escribe latitud y longitud, o deja ambas vacías'); return; }
      const la = Number(latRaw.replace(',', '.'));
      const lo = Number(lngRaw.replace(',', '.'));
      if (!isFinite(la) || !isFinite(lo) || la < -90 || la > 90 || lo < -180 || lo > 180) {
        toast('Coordenadas GPS inválidas');
        return;
      }
      lat = round(la, 7); lng = round(lo, 7);
      const aRaw = String(data.get('fauna_acc') || '').trim();
      const a = Number(aRaw.replace(',', '.'));
      acc = aRaw !== '' && isFinite(a) && a >= 0 ? round(a, 1) : null;
    }
    const values = {
      grupo, tipo, subtipo, especie, cantidad, sexo, edad,
      nota: String(data.get('nota') || '').trim(),
      fecha: iso, hora: ftime, lat, lng, acc,
      foto: String(data.get('fauna_foto') || '')
    };
    const editId = form.dataset.edit || '';
    const prev = editId ? findFaunaById(editId) : null;
    if (prev) {
      if (prev.r.id !== fr.id) {
        prev.r.fauna = (prev.r.fauna || []).filter((x) => x.id !== editId);
        fr.fauna = fr.fauna || [];
        fr.fauna.push(normalizeFauna({ id: editId, ...values }));
      } else {
        const idx = (prev.r.fauna || []).findIndex((x) => x.id === editId);
        if (idx >= 0) prev.r.fauna[idx] = normalizeFauna({ id: editId, ...values });
        else { fr.fauna = fr.fauna || []; fr.fauna.push(normalizeFauna({ id: editId, ...values })); }
      }
      toast('Registro de biodiversidad actualizado');
    } else {
      fr.fauna = fr.fauna || [];
      fr.fauna.push(normalizeFauna({ ...values }));
      toast('Registro de biodiversidad guardado');
    }
    if (route.name === 'biodiversidad') ui.bioPredio = fp.id;
  }

  if (type === 'sanidad') {
    const sp = getPredio(String(predioId || ''));
    const sr = sp && (sp.rodales || []).find((x) => x.id === String(id || ''));
    if (!sp || !sr) { toast('Selecciona un predio y un rodal válidos'); return; }
    const agente = String(data.get('san_agente') || '');
    const nombreAgente = String(data.get('san_nombre_agente') || '').trim();
    if (!agente && !nombreAgente) { toast('Selecciona el agente o escribe su nombre'); return; }
    const fdate = String(data.get('san_fecha') || '').trim();
    let ftime = String(data.get('san_hora') || '').trim().slice(0, 5);
    if (!/^\d{2}:\d{2}$/.test(ftime)) ftime = '';
    let iso = nowISO();
    if (/^\d{4}-\d{2}-\d{2}$/.test(fdate)) {
      const parts = fdate.split('-').map(Number);
      let hh = 12, mm = 0;
      if (ftime) { hh = Number(ftime.slice(0, 2)); mm = Number(ftime.slice(3, 5)); }
      const dt = new Date(parts[0], parts[1] - 1, parts[2], hh, mm, 0, 0);
      if (!isNaN(dt)) iso = dt.toISOString();
    }
    const ev = String(data.get('san_arboles_evaluados') || '').trim();
    const af = String(data.get('san_arboles_afectados') || '').trim();
    if (ev !== '' && af !== '' && num(af) > num(ev)) { toast('Los árboles afectados no pueden superar a los evaluados'); return; }
    const latRaw = String(data.get('san_lat') || '').trim();
    const lngRaw = String(data.get('san_lng') || '').trim();
    let lat = null, lng = null, acc = null;
    if (latRaw || lngRaw) {
      if (!latRaw || !lngRaw) { toast('Escribe latitud y longitud, o deja ambas vacías'); return; }
      const la = Number(latRaw.replace(',', '.'));
      const lo = Number(lngRaw.replace(',', '.'));
      if (!isFinite(la) || !isFinite(lo) || la < -90 || la > 90 || lo < -180 || lo > 180) {
        toast('Coordenadas GPS inválidas');
        return;
      }
      lat = round(la, 7); lng = round(lo, 7);
      const aRaw = String(data.get('san_acc') || '').trim();
      const a = Number(aRaw.replace(',', '.'));
      acc = aRaw !== '' && isFinite(a) && a >= 0 ? round(a, 1) : null;
    }
    const values = {
      fecha: iso, hora: ftime,
      tecnico: String(data.get('san_tecnico') || '').trim(),
      categoria: String(data.get('san_categoria') || ''),
      agente, nombreAgente,
      especieAfectada: String(data.get('san_especie_afectada') || '').trim(),
      estrato: String(data.get('san_estrato') || ''),
      metodologia: String(data.get('san_metodologia') || ''),
      sitios: data.get('san_sitios'),
      sitioTipo: String(data.get('san_sitio_tipo') || ''),
      sitioRadioM: data.get('san_sitio_radio_m'),
      arbolesEvaluados: data.get('san_arboles_evaluados'),
      arbolesAfectados: data.get('san_arboles_afectados'),
      superficieAfectadaHa: data.get('san_superficie_afectada_ha'),
      severidad: String(data.get('san_severidad') || ''),
      defoliacionPct: data.get('san_defoliacion_pct'),
      distribucion: String(data.get('san_distribucion') || ''),
      sintomas: data.getAll('san_sintomas'),
      evidencia: String(data.get('san_evidencia') || ''),
      especimen: String(data.get('san_especimen') || ''),
      accion: String(data.get('san_accion') || ''),
      recomendaciones: String(data.get('san_recomendaciones') || '').trim(),
      observaciones: String(data.get('san_observaciones') || '').trim(),
      lat, lng, acc,
      altitud: data.get('san_altitud'),
      foto: String(data.get('sanidad_foto') || '')
    };
    const editSId = form.dataset.edit || '';
    const prev = editSId ? findSanidadById(editSId) : null;
    if (prev) {
      const idx = (prev.r.sanidad || []).findIndex((x) => x.id === editSId);
      if (idx >= 0) prev.r.sanidad[idx] = normalizeSanidad({ id: editSId, ...values });
      else { sr.sanidad = sr.sanidad || []; sr.sanidad.push(normalizeSanidad({ id: editSId, ...values })); }
      toast('Ficha de sanidad actualizada');
    } else {
      sr.sanidad = sr.sanidad || [];
      sr.sanidad.push(normalizeSanidad({ ...values }));
      toast('Ficha de sanidad guardada');
    }
  }

  save();
  closeSheet();
  render();
}

/* ---------------- eventos ---------------- */
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (!el) {
    if (ui.mapFiltersOpen && !e.target.closest('#map-filters')) setMapFiltersOpen(false);
    return;
  }
  if (el.disabled) return;
  e.preventDefault();
  onAction(el.dataset.action, el);
});

document.addEventListener('submit', onSubmit);

document.addEventListener('input', (e) => {
  const t = e.target;
  if (t.form && t.form.dataset.form === 'sanidad' && /^san_(lat|lng|acc|altitud|arboles_evaluados|arboles_afectados)$/.test(t.name || '')) {
    updateSanidadFormCalc(t.form);
    return;
  }
  if (t.form && ['usuario-local', 'usuario-editar', 'miembro', 'miembro-crear', 'miembro-predios'].includes(t.form.dataset.form) && (t.name === 'todos' || t.name === 'predios')) {
    syncPredioChecks(t.form, t);
    return;
  }
  if (t.id === 'user-search') {
    ui.userQuery = t.value;
    applyUserFilter();
    return;
  }
  if (t.id === 'bio-search') {
    ui.bioQuery = t.value;
    updateBiodiversidad();
    return;
  }
  if (t.id === 'bio-guide-search') {
    ui.bioGuiaQuery = t.value;
    updateBioGuiaList();
    return;
  }
  if (t.id === 'nom-search') {
    ui.nomQuery = t.value;
    ui.nomLimit = 30;
    updateNomList();
    return;
  }
  if (t.id === 'nom-zone-search') {
    ui.nomZonaQuery = t.value;
    ui.nomZonaLimit = 30;
    updateNomZoneList();
    return;
  }
  if (t.id === 'nom-biblio-search') {
    ui.nomBiblioQuery = t.value;
    ui.nomBiblioLimit = 20;
    updateNomBiblio();
    return;
  }
  if (t.id === 'geo-lat') { ui.geoLat = t.value; return; }
  if (t.id === 'geo-lng') { ui.geoLng = t.value; return; }
  if (t.id === 'geo-alt') { ui.bioGeoAlt = t.value; updateGeoProbables(); return; }
  if (t.id === 'predio-umafor') {
    if (predioFormCtx) predioFormCtx.umaforTouched = true;
    updatePredioFormUmaforUI(false);
    return;
  }
  if (t.id === 'predio-umafor-nombre') {
    if (predioFormCtx) predioFormCtx.umaforTouched = true;
    delete t.dataset.auto;
    return;
  }
  if (t.id === 'predio-vol-modo') {
    if (predioFormCtx) predioFormCtx.volModoTouched = true;
    return;
  }
  if (t.id === 'rodal-metodo' || t.id === 'rodal-tratamiento') {
    const formR = t.closest('form[data-form="rodal"]') || t.closest('form');
    const boxR = document.getElementById('rodal-manejo-info');
    if (formR && boxR) {
      const ms = formR.querySelector('[name="metodo_manejo"]');
      const ts = formR.querySelector('[name="tratamiento_silvicola"]');
      boxR.innerHTML = manejoInfoHTML(ms ? ms.value : '', ts ? ts.value : '');
    }
    return;
  }
  if (t.closest('[data-res-editor]')) {
    const scope = t.closest('form') || t.closest('[data-res-editor]');
    if (scope) resumenEditorTotals(scope);
    return;
  }
  if (t.closest('[data-sib-calc]')) {
    sibiforCalcRefresh(t.closest('[data-sib-calc]'));
    return;
  }
  if (t.closest('form[data-form="sibifor"]') && t.name === 'sb_umafor') {
    const formSb = t.closest('form');
    const estSb = (formSb && formSb.querySelector('[name="sb_estado"]') || {}).value || '';
    const codeSb = String(t.value || '').replace(/\D/g, '').slice(0, 4);
    const featSb = codeSb.length === 4 ? umaforFeatureByClave(codeSb) : null;
    const ref = codeSb.length === 4
      ? ((!estSb || codeSb.startsWith(estSb)) && (SIBIFOR_UMAFOR_REF[codeSb] || (featSb && featSb.n)) || '')
      : '';
    const nombreSb = formSb && formSb.querySelector('[name="sb_umafor_nombre"]');
    if (nombreSb) {
      if (ref && (!nombreSb.value || nombreSb.dataset.auto === '1')) {
        nombreSb.value = ref;
        nombreSb.dataset.auto = '1';
      } else if (nombreSb.dataset.auto === '1') {
        nombreSb.value = '';
        delete nombreSb.dataset.auto;
      }
    }
    return;
  }
  if (t.id === 'sibifor-search') {
    ui.sibiforQuery = t.value;
    updateSibiforList();
    return;
  }
  if (t.id === 'rodal-search') {
    ui.rodalQuery = t.value;
    updateRodalList();
    return;
  }
  if (t.id === 'map-rodal-search') {
    ui.rodalQuery = t.value;
    if (route.rodalId) delete route.rodalId;
    scheduleMapFilterRefresh();
  }
});

document.addEventListener('change', (e) => {
  const t = e.target;

  if (t.id === 'san-agente') {
    const cat = $('#san-categoria');
    if (cat) cat.value = SANIDAD_AGENTE_CATEGORIA[t.value] || '';
    return;
  }
  if (t.id === 'predio-vol-modo') {
    if (predioFormCtx) predioFormCtx.volModoTouched = true;
    return;
  }
  if (t.id === 'predio-umafor') {
    if (predioFormCtx) predioFormCtx.umaforTouched = true;
    updatePredioFormUmaforUI(false);
    return;
  }
  if (t.id === 'geo-ambiente') {
    ui.bioGeoAmbiente = t.value || '';
    updateGeoProbables();
    return;
  }
  if (t.id === 'geo-zone') {
    ui.geoZone = t.value || 'auto';
    if (ui.geoShow) updateGeoToolUI();
    return;
  }
  if (t.id === 'bio-predio') {
    ui.bioPredio = t.value || '';
    ui.bioRodal = '';
    render();
    return;
  }
  if (t.id === 'bio-rodal') {
    ui.bioRodal = t.value || '';
    render();
    return;
  }
  if (t.id === 'bio-anio') {
    ui.bioAnio = t.value || '';
    render();
    return;
  }
  if (t.closest && t.closest('form[data-form="fauna"]')) {
    const formFauna = t.closest('form[data-form="fauna"]');
    if (t.name === 'fauna_predio') {
      const rodSel = formFauna.querySelector('select[name="fauna_rodal"]');
      if (rodSel) rodSel.dataset.selected = '';
      syncFaunaForm(formFauna);
      return;
    }
    if (t.name === 'fauna_rodal') {
      t.dataset.selected = t.value;
      return;
    }
    if (t.name === 'tipo') {
      syncFaunaForm(formFauna);
      return;
    }
  }

  if (t.closest('[data-res-editor]')) {
    const scope = t.closest('form') || t.closest('[data-res-editor]');
    if (scope) resumenEditorTotals(scope);
    return;
  }

  if ((t.name === 'ay_inicio' || t.name === 'ay_fin') && t.closest('[data-year-row]')) {
    const row = t.closest('[data-year-row]');
    const claveEl = row.querySelector('[name="ay_clave"]');
    if (claveEl && (claveEl.dataset.auto === '1' || !claveEl.value)) {
      const derived = authKeyFromPeriod({
        inicio: (row.querySelector('[name="ay_inicio"]') || {}).value,
        fin: (row.querySelector('[name="ay_fin"]') || {}).value
      });
      if (derived) { claveEl.value = derived; claveEl.dataset.auto = '1'; }
    }
    return;
  }
  if (t.name === 'ay_clave' && t.closest('[data-year-row]')) {
    delete t.dataset.auto;
    return;
  }
  if (t.name === 'sb_tipo' && t.closest('form[data-form="sibifor"]')) {
    const formSb = t.closest('form');
    formSb.querySelectorAll('[data-sib-params]').forEach((g) => { g.hidden = g.dataset.sibParams !== t.value; });
    return;
  }
  if (t.name === 'sb_estado' && t.closest('form[data-form="sibifor"]')) {
    const formSb = t.closest('form');
    const nombreSb = formSb.querySelector('[name="sb_umafor_nombre"]');
    const umfSb = formSb.querySelector('[name="sb_umafor"]');
    if (nombreSb && nombreSb.dataset.auto === '1' && umfSb) {
      const codeSb = String(umfSb.value || '').replace(/\D/g, '').slice(0, 4);
      const ref = SIBIFOR_UMAFOR_REF[codeSb];
      if (!codeSb.startsWith(t.value)) { nombreSb.value = ''; delete nombreSb.dataset.auto; }
      else if (ref) { nombreSb.value = ref; }
    }
    return;
  }
  if (t.name === 'anualidad' && t.tagName === 'SELECT' && t.closest('form[data-form="rodal"]')) {
    const form = t.closest('form');
    const p = getPredio(form.dataset.predio);
    const cupo = $('#rodal-cupo');
    if (p && cupo) cupo.innerHTML = rodalCupoHTML(p, num(t.value), form.dataset.id || '');
    return;
  }

  if (t.id === 'hero-predio') {
    ui.heroPredioId = t.value;
    render();
    return;
  }

  if (t.id === 'mq-select') {
    if (route.name !== 'rodal') return;
    const r = getRodal(route.predioId, route.id);
    if (!r) return;
    const val = t.value;
    if (!val) {
      ui.verTodos = true;
    } else {
      r.activoMarqueo = val;
      ui.verTodos = false;
      ui.diam = null;
    }
    save(); render();
    return;
  }

  if (t.id === 'rodal-year') {
    ui.rodalYear = t.value;
    /* La anualidad elegida también actualiza el control de la clave y su
       desglose por Especie del oficio en la ficha del predio. */
    render();
    return;
  }
  if (t.id === 'rodal-status') {
    ui.rodalStatus = t.value;
    updateRodalList();
    return;
  }

  if (t.id === 'marqueo-predio') {
    ui.marqueoPredio = t.value || '';
    ui.marqueoAnualidad = '';
    ui.marqueoRodalId = '';
    render();
    if (ui.marqueoPredio && gps.watchId == null) toggleGps();
    else if (!ui.marqueoPredio && gps.watchId != null) toggleGps();
    return;
  }
  if (t.id === 'marqueo-anualidad') {
    ui.marqueoAnualidad = t.value || '';
    ui.marqueoRodalId = '';
    render();
    return;
  }
  if (t.id === 'map-predio-filter') {
    ui.mapPredio = t.value || '';
    ui.mapRodal = '';
    if (route.rodalId) delete route.rodalId;
    const rf = $('#map-rodal-filter');
    if (rf) rf.innerHTML = mapRodalOptionsHTML(mapFilterContext().pid, '', ui.rodalYear);
    refreshMapFilters();
    return;
  }
  if (t.id === 'map-rodal-filter') {
    ui.mapRodal = t.value || '';
    if (route.rodalId) delete route.rodalId;
    refreshMapFilters();
    return;
  }
  if (t.id === 'map-rodal-year') {
    ui.rodalYear = t.value;
    ui.mapRodal = '';
    if (route.rodalId) delete route.rodalId;
    const rf = $('#map-rodal-filter');
    if (rf) rf.innerHTML = mapRodalOptionsHTML(mapFilterContext().pid, '', ui.rodalYear);
    refreshMapFilters();
    return;
  }
  if (t.id === 'map-rodal-status') {
    ui.rodalStatus = t.value;
    if (route.rodalId) delete route.rodalId;
    refreshMapFilters();
    return;
  }

  if (t.id === 'fauna-foto-input') {
    handleEvidenceInput(t, 'fauna');
    return;
  }
  if (t.id === 'sanidad-foto-input') {
    handleEvidenceInput(t, 'sanidad');
    return;
  }
  if (t.id === 'qr-image') {
    const f = t.files && t.files[0];
    /* Limpia el input al terminar para poder volver a elegir la misma foto
       (iOS no dispara change si el valor no cambia), sin soltar el archivo
       antes de que termine de leerse. */
    if (f) qrFromImage(f).finally(() => { try { t.value = ''; } catch (e) {} });
    return;
  }
  if (t.id === 'qr-pdf') {
    const f = t.files && t.files[0];
    if (f) qrFromPdf(f);
    return;
  }
  if (t.id === 'qr-pdf-fallback') {
    const f = t.files && t.files[0];
    if (f) qrFromPdf(f);
    return;
  }

  if (t.id === 'predio-limit-file') {
    if (t.files && t.files.length) importPredioLimitFiles(t.files);
    return;
  }

  if (t.id === 'geo-file') {
    geoFiles = Array.from(t.files || []);
    renderGeoFileList();
    return;
  }

  if (t.id === 'geo-predio') {
    const wrap = $('#geo-new-wrap');
    if (wrap) wrap.hidden = t.value !== '__new';
    return;
  }

  if (t.id === 'geo-year' && geoDraft) {
    geoDraft.year = num(t.value) || geoDraft.year;
    updateGeoSummary();
    return;
  }

  if (t.id === 'geo-use-year' && geoDraft) {
    geoDraft.useFileYear = !!t.checked;
    updateGeoSummary();
    return;
  }

  if (t.closest('#geo-preview') && geoDraft) {
    syncGeoDraft(t);
    updateGeoSummary();
    return;
  }

  if (t.id === 'tree-toggle') {
    showTreeMarkers = t.checked;
    renderTreeMarkers();
    return;
  }

  if (t.id === 'tile-zoom') {
    updateTileSummary();
    return;
  }

  if (t.id === 'tile-margin') {
    updateTileSummary();
    return;
  }

  if (t.dataset && t.dataset.memberRole) {
    if (!isAdminRole()) { toast('Solo un administrador puede cambiar roles'); render(); return; }
    const targetUser = t.dataset.memberRole;
    const rol = normalizeRole(t.value);
    cloudRpc('rodal_miembro_actualizar', { p_workspace: cloudCfg.workspace || 'principal', p_user_id: targetUser, p_rol: rol, p_activo: null, p_owner: cloudCfg.ownerId || null })
      .then(() => { toast('Rol actualizado'); refreshCloudTeam(true); })
      .catch((e) => { toast('No se pudo cambiar el rol: ' + cloudErrorText(e)); refreshCloudTeam(true); });
    return;
  }

  if (t.dataset && t.dataset.cloud) {
    readCloudForm();
    return;
  }

  if (t.dataset && (t.dataset.cfg || t.dataset.coef) && !canManageData()) {
    toast('Solo un administrador o responsable técnico puede cambiar la configuración');
    render();
    return;
  }

  if (t.id === 'import-file' && t.files && t.files[0]) {
    if (!isAdminRole()) { toast('Solo un administrador puede importar respaldos'); t.value = ''; return; }
    const file = t.files[0];
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result).replace(/^\ufeff/, ''));
        if (!parsed || !Array.isArray(parsed.predios)) throw new Error('formato');
        db = normalize(parsed);
        save();
        closeSheet();
        go({ name: 'predios' });
        toast('Respaldo importado');
      } catch (err) {
        toast('Archivo no válido');
      }
    };
    reader.readAsText(file);
    t.value = '';
    return;
  }

  if (t.dataset.cfg) {
    const list = String(t.value || '').split(/[;,\s]+/).map(num).filter((n) => n > 0);
    const uniq = Array.from(new Set(list)).sort((a, b) => a - b);
    if (!uniq.length) { render(); toast('La lista no puede quedar vacía'); return; }
    db.config[t.dataset.cfg] = uniq;
    if (!db.config.diametros.includes(ui.diam)) ui.diam = null;
    save(); render();
    toast('Categorías actualizadas');
    return;
  }

  if (t.dataset.coef) {
    const g = db.config.grupos.find((x) => x.id === t.dataset.coef);
    if (!g) return;
    g.coef = Math.max(0.2, Math.min(0.8, num(t.value) || 0.45));
    save();
    toast('Coeficiente de ' + g.nombre + ' actualizado');
  }
});

/* Actualiza el borrador de importación mientras se escribe. */
function syncGeoDraft(t) {
  if (!geoDraft) return;
  const row = t.closest('.import-row');
  if (!row) return;
  const f = geoDraft.features[Number(row.dataset.idx)];
  if (!f) return;
  if (t.hasAttribute('data-inc')) { f.include = !!t.checked; return; }
  const field = t.dataset.field;
  if (!field) return;
  if (field === 'numero') { f.numero = t.value; return; }
  const autMap = { pino: 'pino', oconif: 'oconif', hojosa: 'hojosa' };
  if (autMap[field]) {
    f[field] = parseNumFlexible(t.value);
    f.autorizado[autMap[field]] = f[field];
    f.autTotal = sum(Object.values(f.autorizado));
    return;
  }
  const exMap = { exPino: 'pino', exOconif: 'oconif', exHojosa: 'hojosa' };
  if (exMap[field]) {
    f[field] = parseNumFlexible(t.value);
    f.existencias[exMap[field]] = f[field];
    f.existTotal = sum(Object.values(f.existencias));
    return;
  }
  if (field === 'intensidad') { f.intensidad = parseNumFlexible(t.value); return; }
  f[field] = parseNumFlexible(t.value);
}

function renderGeoFileList() {
  const el = $('#geo-file-list');
  if (el) {
    el.innerHTML = geoFiles.map((f) =>
      '<span class="file-chip"><b>' + esc(f.name) + '</b><small>' + fmt(f.size / 1024, 0) + ' KB</small></span>'
    ).join('');
  }
  const btn = $('#geo-parse-btn');
  if (btn) btn.disabled = !geoFiles.length;
}

document.addEventListener('input', (e) => {
  const t = e.target;
  if (t.closest('#geo-preview') && geoDraft) {
    syncGeoDraft(t);
    updateGeoSummary();
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    const row = e.target.closest && e.target.closest('tr.anualidad-row[data-action]');
    if (row && e.target === row) { e.preventDefault(); onAction(row.dataset.action, row); return; }
  }
  if (e.key !== 'Escape') return;
  if (sheetOpen) closeSheet();
  else if (ui.mapFiltersOpen) setMapFiltersOpen(false);
});

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && tileJob && tileJob.running) acquireWakeLock();
});

$('#backdrop').addEventListener('click', closeSheet);

/* ---------------- PWA ---------------- */
let deferredPrompt = null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  refreshInstall();
});
window.addEventListener('appinstalled', () => {
  deferredPrompt = null;
  refreshInstall();
  toast('App instalada');
});

function refreshInstall() {
  const wrap = $('#install-wrap');
  if (!wrap) return;
  if (deferredPrompt) {
    wrap.innerHTML = '<button class="btn primary block" data-action="install">' + ICON.down + ' Instalar en el dispositivo</button>';
  } else if (window.matchMedia('(display-mode: standalone)').matches) {
    wrap.innerHTML = '<p class="micro-help" style="margin:0">Ya corre como app instalada.</p>';
  } else {
    wrap.innerHTML = '<p class="micro-help" style="margin:0">Abre el menú del navegador y elige “Instalar app” para usarla a pantalla completa.</p>';
  }
}

/* Al recuperar internet, sube automáticamente si el usuario lo activó. */
window.addEventListener('online', () => {
  if (cloudCfg.auto && cloudSignedIn()) {
    toast('Conexión restablecida · sincronizando…');
    runCloudSync({});
  }
});

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  const ensureSW = () => {
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' })
      .then((reg) => { reg.update().catch(() => {}); })
      .catch(() => {});
  };
  window.addEventListener('load', () => {
    /* Si ya está controlada, el navegador revisa actualizaciones por su cuenta.
       Evita un intento de red (y su error en consola) al abrir sin conexión. */
    if (!navigator.serviceWorker.controller) ensureSW();
  });
  window.addEventListener('online', ensureSW);
}

/* ---------------- acceso local ---------------- */
let appStarted = false;

function getAccess() {
  /* Compatibilidad: ya no se guardan contraseñas en claro. Devuelve el
     usuario administrador activo para etiquetas de la interfaz. */
  try {
    if (typeof FOREST_USERS !== 'undefined') {
      const admins = FOREST_USERS.list().filter((u) => u.rol === 'admin' && u.activo);
      if (admins.length) return { usuario: admins[0].usuario, clave: '' };
    }
  } catch (e) {}
  return { usuario: DEFAULT_ACCESS.usuario, clave: '' };
}

function accessSession() {
  try { return sessionStorage.getItem(ACCESS_SESSION_KEY) || ''; } catch (e) { return ''; }
}

function accessGranted() {
  const ses = accessSession();
  if (!ses || typeof FOREST_USERS === 'undefined') return false;
  const u = FOREST_USERS.findByUsername(ses);
  return !!(u && u.activo !== false);
}

function setLoginError(message) {
  const err = $('#login-error');
  if (!err) return;
  err.textContent = message || '';
  err.hidden = !message;
}

function updateLoginHint() {
  /* Sin credenciales visibles: las cuentas se asignan desde Supabase. */
  const hint = $('#login-hint');
  if (hint) { hint.textContent = ''; hint.hidden = true; }
}

function showLoginScreen(message) {
  const app = document.querySelector('.app');
  const gate = $('#login-screen');
  if (app) app.hidden = true;
  if (gate) gate.hidden = false;
  updateLoginHint();
  const pass = $('#login-pass');
  if (pass) pass.value = '';
  setLoginError(message || '');
  const focusEl = ($('#login-user') && !$('#login-user').value) ? $('#login-user') : (pass || $('#login-user'));
  if (focusEl) setTimeout(() => { try { focusEl.focus(); } catch (e) {} }, 60);
}

function hideLoginScreen() {
  const app = document.querySelector('.app');
  const gate = $('#login-screen');
  if (gate) gate.hidden = true;
  if (app) app.hidden = false;
}

async function attemptLogin(identifier, pass) {
  const id = String(identifier || '').trim();
  const online = navigator.onLine !== false;
  let cloudReachable = false;
  if (online && cloudReady()) {
    let email = '';
    try {
      if (id.includes('@')) email = id.toLowerCase();
      else {
        const res = await cloudRpc('rodal_usuario_email', { p_usuario: id }, { noAuth: true, timeoutMs: 15000 });
        if (typeof res === 'string' && res) email = res.toLowerCase();
      }
      cloudReachable = true;
    } catch (e) {
      if (isNetworkFailure(e)) {
        cloudReachable = false;
      } else if (/could not find the function|PGRST202|schema cache/i.test(String(e && e.message || ''))) {
        cloudReachable = false;
      } else {
        cloudReachable = true;
        if (id.includes('@')) email = id.toLowerCase();
        else return { ok: false, error: cloudErrorText(e) };
      }
    }
    if (email) {
      try {
        return await cloudLoginEmail(email, pass);
      } catch (e) {
        if (isNetworkFailure(e)) {
          cloudReachable = false;
        } else {
          return { ok: false, error: cloudErrorText(e) };
        }
      }
    }
  }
  if (typeof FOREST_USERS === 'undefined') return { ok: false, error: 'Usuario o contraseña incorrectos.' };
  let localName = id;
  if (!FOREST_USERS.findByUsername(localName) && id.includes('@')) {
    const byMail = FOREST_USERS.list().find((x) => String(x.email || '').toLowerCase() === id.toLowerCase());
    if (byMail) localName = byMail.usuario;
  }
  const res = await FOREST_USERS.authenticate(localName, pass);
  if (!res.ok) return res;
  const u = res.user;
  if (cloudReachable && online && cloudReady()) {
    if (u.cloudUserId) {
      return { ok: false, error: 'Tu cuenta de Supabase ya no está disponible. Contacta al administrador.' };
    }
    if (u.base) {
      let hasProfiles = true;
      try {
        const r = await cloudRpc('rodal_hay_perfiles', {}, { noAuth: true, timeoutMs: 12000 });
        hasProfiles = r === true || r === 'true';
      } catch (e) {
        if (isNetworkFailure(e) || /could not find the function|PGRST202|schema cache/i.test(String(e && e.message || ''))) hasProfiles = false;
      }
      if (hasProfiles) {
        return { ok: false, error: 'La cuenta base local ya no está habilitada. Ingresa con tu cuenta de Supabase.' };
      }
    }
  }
  if (cloudSignedIn() && (!u.cloudUserId || cloudCfg.userId !== u.cloudUserId)) clearCloudSessionData();
  try {
    sessionStorage.setItem(ACCESS_SESSION_KEY, u.usuario);
    localStorage.setItem(ACCESS_SEEN_KEY, '1');
  } catch (e) {}
  return { ok: true, user: u, offline: true };
}

function logoutLocal() {
  try { sessionStorage.removeItem(ACCESS_SESSION_KEY); } catch (e) {}
  /* Al cambiar de usuario se limpia la sesión de Supabase y el espacio. */
  try { clearCloudSessionData(); } catch (e) {}
  appStarted = false;
  route = { name: 'predios' };
  ui.editId = null;
  if (sheetOpen) closeSheet();
  const user = $('#login-user');
  if (user) user.value = '';
  showLoginScreen('');
  try { window.scrollTo(0, 0); } catch (e) {}
}

function startApp() {
  if (appStarted) return;
  appStarted = true;
  const boot = () => {
    ui.grupo = (db.config.grupos[0] && db.config.grupos[0].id) || 'pino';
    const umaChanged = ensureUMAFORData();
    recalcAllMarkVolumes();
    if (umaChanged) save({ skipCloud: true, keepDemo: true });
    render();
    renderNetStatus();
    probeInternet();
    refreshInstall();
    loadCloudDefaults();
    if (cloudSignedIn() && cloudCfg.auto && navigator.onLine) {
      setTimeout(() => { if (cloudSignedIn() && navigator.onLine) runCloudSync({}); }, 900);
    }
    if (cloudSignedIn() && navigator.onLine) {
      setTimeout(() => {
        cloudVerifyAccess().then((r) => {
          if (r && r.ok === false) {
            logoutLocal();
            setLoginError(r.message || 'Tu cuenta ya no tiene acceso activo.');
            toast(r.message || 'Tu cuenta ya no tiene acceso activo.');
          } else if (appStarted && r && r.ok) {
            render();
          }
        }).catch(() => {});
      }, 600);
    }
    setTimeout(() => { seedBundledTiles(); }, 1200);
  };
  /* Si el último guardado no cupo en localStorage, el estado completo vive
     en IndexedDB. Se hidrata antes del primer render para no mostrar una
     versión vieja ni perder geometrías. */
  if (readIdbMeta()) {
    idbHydrate().then(boot).catch((e) => {
      console.warn('No se pudo hidratar el respaldo ampliado', e);
      boot();
    });
  } else {
    boot();
  }
}

let loginBusy = false;
async function initAccess() {
  try { await loadCloudDefaults(); } catch (e) {}
  try {
    if (typeof FOREST_USERS !== 'undefined') await FOREST_USERS.ensure();
  } catch (e) {
    console.warn('No se pudo inicializar el registro de usuarios', e);
  }
  updateLoginHint();
  const form = $('#login-form');
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (loginBusy) return;
      const user = ($('#login-user') || {}).value || '';
      const pass = ($('#login-pass') || {}).value || '';
      if (!String(user).trim() || !String(pass)) {
        setLoginError('Escribe usuario y contraseña.');
        return;
      }
      loginBusy = true;
      const btn = form.querySelector('button[type="submit"]');
      if (btn) { btn.disabled = true; btn.textContent = 'Entrando…'; }
      let res;
      try {
        res = await attemptLogin(user, pass);
      } catch (err) {
        res = { ok: false, error: 'No se pudo validar el acceso en este navegador.' };
      }
      loginBusy = false;
      if (btn && document.body.contains(btn)) { btn.disabled = false; btn.textContent = 'Entrar'; }
      if (!res || !res.ok) {
        setLoginError((res && res.error) || 'Usuario o contraseña incorrectos.');
        const p = $('#login-pass');
        if (p) { p.value = ''; try { p.focus(); } catch (err) {} }
        return;
      }
      hideLoginScreen();
      startApp();
    });
    const u = $('#login-user');
    if (u) {
      u.addEventListener('input', () => { if (!$('#login-error').hidden) setLoginError(''); });
    }
  }
  if (accessGranted()) {
    hideLoginScreen();
    startApp();
  } else {
    showLoginScreen('');
  }
}

/* ---------------- inicio ---------------- */
initAccess();

/* API mínima para pruebas de campo y diagnóstico (no altera datos). */
window.Rodal = {
  get estado() { return db; },
  gps: (lat, lng, accuracy = 8) => {
    onGps({ coords: { latitude: lat, longitude: lng, accuracy, heading: null, speed: null }, timestamp: Date.now() });
  },
  rodalEn: (lat, lng) => findRodalAt(lat, lng),
  irA: (name, opts) => go({ name, ...(opts || {}) }),
  estimarTeselas: (bounds, setId, margin) => {
    const set = ZOOM_SETS[setId] || ZOOM_SETS.detalle;
    const b = expandBounds(bounds, num(margin));
    const out = {};
    for (const [id, s] of Object.entries(ZOOM_SETS)) {
      const n = tilesForBounds(b, s.min, s.max).length;
      out[id] = { teselas: n, mb: round(n * TILE_EST_BYTES / 1048576, 1) };
    }
    out.pedido = { setId: set.min + '-' + set.max, teselas: tilesForBounds(b, set.min, set.max).length };
    return out;
  },
  nube: {
    configurar: (url, key, workspace) => {
      cloudCfg.url = normalizeCloudUrl(url);
      cloudCfg.key = String(key || '');
      if (workspace && String(workspace) !== cloudCfg.workspace) {
        cloudCfg.workspace = String(workspace);
        cloudCfg.ownerId = '';
        cloudCfg.rev = 0;
        clearCloudBase();
      }
      saveCloudCfg();
      return cloudCfg;
    },
    sesion: async (email, pass) => { await cloudSignIn(email, pass); return cloudCfg.userId; },
    salir: () => cloudSignOut(),
    subir: () => runCloudSync({ manual: true, toastErrors: true }),
    bajar: () => cloudPull(),
    sincronizar: (opts) => cloudSync(opts || {}),
    espacios: () => cloudFetchSpaces(),
    equipo: (force) => refreshCloudTeam(!!force),
    manifiesto: (d) => buildManifest(d || db),
    mezcla: (base, local, remoto, opts) => mergeStates(base, local, remoto, opts || {}),
    adoptar: (remoto) => { const rd = normalize(cloneData(remoto.data || remoto)); adoptRemoteData(remoto, rd, buildManifest(rd), currentSpaceKey()); return true; },
    estado: () => ({ ready: cloudReady(), signedIn: cloudSignedIn(), userId: cloudCfg.userId, ownerId: cloudCfg.ownerId, workspace: cloudCfg.workspace, role: cloudCfg.role, rev: cloudCfg.rev, lastSync: cloudCfg.lastSync, lastSyncBy: cloudCfg.lastSyncBy })
  }
};
