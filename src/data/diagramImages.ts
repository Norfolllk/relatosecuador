import { DiagramType, UnitId } from '../types/curriculum';

export interface DiagramVisualMeta {
  type: DiagramType;
  unitId: UnitId;
  title: string;
  caption: string;
  artworkSrc?: string;
}

export const DIAGRAM_VISUALS: Record<DiagramType, DiagramVisualMeta> = {
  'cultivos-americanos': {
    type: 'cultivos-americanos',
    unitId: 'u3',
    title: 'Sistemas agrícolas ancestrales: conuco, milpa, camellones y terrazas',
    caption: 'Esquema comparativo ilustrado de los cuatro sistemas agrícolas ancestrales del Ecuador.',
    artworkSrc: '/src/assets/images/diag_u3_cultivos_1797499334614.jpg',
  },
  'culturas-tempranas': {
    type: 'culturas-tempranas',
    unitId: 'u3',
    title: 'Línea de tiempo ilustrada: Las Vegas, Valdivia, Machalilla y Chorrera',
    caption: 'Friso cronológico de las culturas tempranas del litoral ecuatoriano.',
    artworkSrc: '/src/assets/images/diag_u3_culturas_1797499336367.jpg',
  },
  'amazonia-rios': {
    type: 'amazonia-rios',
    unitId: 'u3',
    title: 'Mapa hidrográfico de la Amazonía: sistemas Napo, Pastaza y Santiago',
    caption: 'Cuencas fluviales amazónicas que descienden desde la cordillera oriental.',
    artworkSrc: '/src/assets/images/diag_u3_amazonia_1797499340083.jpg',
  },
  'galapagos-islas': {
    type: 'galapagos-islas',
    unitId: 'u3',
    title: 'Atlas ilustrado del archipiélago de Galápagos y sus islas volcánicas',
    caption: 'Mapa pictórico de Isabela, Santa Cruz, Fernandina, San Cristóbal y corrientes marinas.',
    artworkSrc: '/src/assets/images/diag_u3_galapagos_1797499335918.jpg',
  },
  'areas-protegidas': {
    type: 'areas-protegidas',
    unitId: 'u3',
    title: 'Las seis categorías de áreas protegidas del Ecuador',
    caption: 'Panorama ecológico de reservas, bosques protectores, Puyango, El Cóndor y estación científica.',
    artworkSrc: '/src/assets/images/diag_u3_areas_1797499337326.jpg',
  },
  'sedentarismo-trueque': {
    type: 'sedentarismo-trueque',
    unitId: 'u4',
    title: 'Ciclo de transformación en Real Alto: maíz, silos, aldea y trueque',
    caption: 'Esquema circular desde el cultivo de maíz de ocho hileras hasta el trueque de Spondylus.',
    artworkSrc: '/src/assets/images/diag_u4_sedentarismo_1797499339709.jpg',
  },
  'ceramica-regiones': {
    type: 'ceramica-regiones',
    unitId: 'u4',
    title: 'Culturas cerámicas de la Costa, Sierra y Amazonía',
    caption: 'Esquema regional de tradiciones alfareras desde Valdivia hasta Pastaza.',
    artworkSrc: '/src/assets/images/diag_u4_ceramica_1797499724619.jpg',
  },
  'sociedades-textil': {
    type: 'sociedades-textil',
    unitId: 'u4',
    title: 'Evolución de las fibras textiles: vegetales, animales y modernas',
    caption: 'Esquema de fibras, telares manuales e historia textil del antiguo Ecuador.',
    artworkSrc: '/src/assets/images/diag_u4_textil_1797499723209.jpg',
  },
  'volcanes-pisos': {
    type: 'volcanes-pisos',
    unitId: 'u4',
    title: 'Altitud de los volcanes andinos y pisos climáticos',
    caption: 'Perfil altitudinal comparativo de Chimborazo, Cotopaxi, Cayambe, Antisana, Tungurahua y Pichincha.',
    artworkSrc: '/src/assets/images/diag_u4_volcanes_1797499725187.jpg',
  },
  'mochila-emergencia': {
    type: 'mochila-emergencia',
    unitId: 'u4',
    title: 'Mochila familiar de emergencia ante erupciones volcánicas',
    caption: 'Guía visual interactiva de artículos esenciales de prevención y albergue.',
    artworkSrc: '/src/assets/images/diag_u4_mochila_1797499725591.jpg',
  },
  'senorios-estructura': {
    type: 'senorios-estructura',
    unitId: 'u5',
    title: 'Organización social y comercio tianguez en los señoríos étnicos',
    caption: 'Esquema de caciques, ayllus, camayuj, mindalaes y confederaciones.',
    artworkSrc: '/src/assets/images/diag_u5_senorios_1797499727145.jpg',
  },
  'censo-diversidad': {
    type: 'censo-diversidad',
    unitId: 'u5',
    title: 'Diversidad poblacional del Ecuador por autoidentificación y regiones',
    caption: 'Gráfico visual de datos censales INEC y distribución regional.',
    artworkSrc: '/src/assets/images/diag_u5_censo_1797499726075.jpg',
  },
  'efecto-invernadero': {
    type: 'efecto-invernadero',
    unitId: 'u5',
    title: 'Comparación: efecto invernadero natural frente al calentamiento global',
    caption: 'Esquema atmosférico interactivo sobre el equilibrio térmico del planeta.',
    artworkSrc: '/src/assets/images/diag_u5_invernadero_1797500105875.jpg',
  },
  'tahuantinsuyo-suyos': {
    type: 'tahuantinsuyo-suyos',
    unitId: 'u6',
    title: 'Rosa de los cuatro Suyos del Tahuantinsuyo',
    caption: 'Ubicación de Chinchaysuyo, Antisuyo, Contisuyo y Collasuyo desde Cusco.',
    artworkSrc: '/src/assets/images/diag_u6_suyos_1797500107870.jpg',
  },
  'crisis-incario': {
    type: 'crisis-incario',
    unitId: 'u6',
    title: 'Cronología de la expansión inca y la crisis de 1525–1533',
    caption: 'Esquema histórico de regalos diplomáticos, mitmaj, guerra civil y Cajamarca.',
    artworkSrc: '/src/assets/images/diag_u6_crisis_1797500107772.jpg',
  },
  'huellas-ingapirca': {
    type: 'huellas-ingapirca',
    unitId: 'u6',
    title: 'Ruta norte-sur de vestigios incas en la Sierra ecuatoriana',
    caption: 'Recorrido por Caranqui, San Agustín de Callo, Tomebamba e Ingapirca.',
    artworkSrc: '/src/assets/images/diag_u6_huellas_1797500109913.jpg',
  },
  'movilidad-pueblos': {
    type: 'movilidad-pueblos',
    unitId: 'u6',
    title: 'Pueblos del Ecuador, movilidad humana e interculturalidad',
    caption: 'Esquema de nacionalidades indígenas, legado afroecuatoriano, montubios y migración.',
    artworkSrc: '/src/assets/images/diag_u6_movilidad_1797500108370.jpg',
  },
  'ecuador-clima': {
    type: 'ecuador-clima',
    unitId: 'u6',
    title: 'Indicadores del cambio climático en Ecuador y acciones escolares',
    caption: 'Esquema visual del retroceso glaciar, incendios, lluvias, salud y reciclaje.',
    artworkSrc: '/src/assets/images/diag_u6_clima_1797500110246.jpg',
  },
};

export const DIAGRAM_VISUAL_LIST: DiagramVisualMeta[] = Object.values(DIAGRAM_VISUALS);
