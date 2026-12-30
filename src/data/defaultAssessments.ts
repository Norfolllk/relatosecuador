import {
  AcademicQuiz,
  ArcsDimension,
  ArcsItem,
  CurriculumEje,
  PerformanceLevel,
  ReferenceArcsItemStats,
} from '../types/assessments';

export const EJE_META: Record<CurriculumEje, { label: string; short: string; color: string }> = {
  eje1: {
    label: 'Eje 1: Historia e identidad',
    short: 'Historia e identidad',
    color: '#B45309',
  },
  eje2: {
    label: 'Eje 2: El Ecuador en el espacio',
    short: 'Ecuador en el espacio',
    color: '#0369A1',
  },
  eje3: {
    label: 'Eje 3: Diversidad y convivencia',
    short: 'Diversidad y convivencia',
    color: '#047857',
  },
};

export const ARCS_DIMENSION_META: Record<
  ArcsDimension,
  { label: string; color: string; bgClass: string; textClass: string; borderClass: string }
> = {
  atencion: {
    label: 'Atención',
    color: '#B45309',
    bgClass: 'bg-amber-50',
    textClass: 'text-amber-800',
    borderClass: 'border-amber-200',
  },
  relevancia: {
    label: 'Relevancia',
    color: '#0369A1',
    bgClass: 'bg-sky-50',
    textClass: 'text-sky-800',
    borderClass: 'border-sky-200',
  },
  confianza: {
    label: 'Confianza',
    color: '#7C3AED',
    bgClass: 'bg-violet-50',
    textClass: 'text-violet-800',
    borderClass: 'border-violet-200',
  },
  satisfaccion: {
    label: 'Satisfacción',
    color: '#047857',
    bgClass: 'bg-emerald-50',
    textClass: 'text-emerald-800',
    borderClass: 'border-emerald-200',
  },
};

export const PERFORMANCE_LEVEL_META: Record<
  PerformanceLevel,
  {
    code: PerformanceLevel;
    label: string;
    range: string;
    color: string;
    badgeClass: string;
  }
> = {
  DAR: {
    code: 'DAR',
    label: 'Domina los aprendizajes requeridos',
    range: '9.00 – 10.00',
    color: '#047857',
    badgeClass: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  },
  AAR: {
    code: 'AAR',
    label: 'Alcanza los aprendizajes requeridos',
    range: '7.00 – 8.99',
    color: '#0369A1',
    badgeClass: 'bg-sky-100 text-sky-900 border-sky-300',
  },
  PAAR: {
    code: 'PAAR',
    label: 'Está próximo a alcanzar los aprendizajes requeridos',
    range: '4.01 – 6.99',
    color: '#B45309',
    badgeClass: 'bg-amber-100 text-amber-900 border-amber-300',
  },
  NAAR: {
    code: 'NAAR',
    label: 'No alcanza los aprendizajes requeridos',
    range: '4.00 o menos',
    color: '#BE123C',
    badgeClass: 'bg-rose-100 text-rose-900 border-rose-300',
  },
};

export function classifyPerformanceLevel(grade10: number): PerformanceLevel {
  if (grade10 >= 9) return 'DAR';
  if (grade10 >= 7) return 'AAR';
  if (grade10 >= 4.01) return 'PAAR';
  return 'NAAR';
}

export const OBSERVATION_DEFAULT_INDICATORS = [
  { id: 'obs-1', label: 'Mantiene la atención mientras resuelve los retos de la plataforma web' },
  { id: 'obs-2', label: 'Interactúa y colabora con sus compañeros' },
  {
    id: 'obs-3',
    label: 'Reacciona de forma positiva ante la retroalimentación inmediata y corrige sus errores',
  },
  { id: 'obs-4', label: 'Participa de forma activa y por iniciativa propia' },
  { id: 'obs-5', label: 'Resuelve los retos con autonomía' },
  { id: 'obs-6', label: 'Usa la plataforma sin dificultades' },
  { id: 'obs-7', label: 'Permanece en la tarea durante toda la sesión' },
];

export const DEFAULT_ARCS_ITEMS: ArcsItem[] = [
  {
    id: 'arcs-1',
    number: 1,
    dimension: 'atencion',
    prompt:
      '¿Te parecen novedosas y divertidas las actividades presentadas por el profesor en la clase de Ciencias Sociales?',
    active: true,
  },
  {
    id: 'arcs-2',
    number: 2,
    dimension: 'atencion',
    prompt: '¿Las imágenes, mapas interactivos y juegos de la pantalla captan rápidamente tu interés?',
    active: true,
  },
  {
    id: 'arcs-3',
    number: 3,
    dimension: 'atencion',
    prompt:
      '¿Sientes que el tiempo de la clase transcurre rápido porque las actividades son variadas y dinámicas?',
    active: true,
  },
  {
    id: 'arcs-4',
    number: 4,
    dimension: 'relevancia',
    prompt: '¿Entiendes cómo lo que aprendes en Ciencias Sociales se relaciona con tu vida cotidiana y tu país?',
    active: true,
  },
  {
    id: 'arcs-5',
    number: 5,
    dimension: 'relevancia',
    prompt:
      '¿Los ejemplos de provincias, héroes e historia que se muestran en los juegos son claros e interesantes para ti?',
    active: true,
  },
  {
    id: 'arcs-6',
    number: 6,
    dimension: 'relevancia',
    prompt:
      '¿Te resulta fácil recordar los contenidos cuando los relacionas con las actividades de la pantalla?',
    active: true,
  },
  {
    id: 'arcs-7',
    number: 7,
    dimension: 'confianza',
    prompt: '¿Te sientes seguro y confiado al resolver las preguntas y retos de las Ciencias Sociales?',
    active: true,
  },
  {
    id: 'arcs-8',
    number: 8,
    dimension: 'confianza',
    prompt: '¿Las instrucciones del profesor y de las aplicaciones web son sencillas y fáciles de seguir?',
    active: true,
  },
  {
    id: 'arcs-9',
    number: 9,
    dimension: 'confianza',
    prompt: '¿Sientes que puedes superar las dificultades cuando te equivocas en una actividad digital?',
    active: true,
  },
  {
    id: 'arcs-10',
    number: 10,
    dimension: 'satisfaccion',
    prompt:
      '¿Te sientes feliz y orgulloso cuando logras completar con éxito un juego o reto de Ciencias Sociales?',
    active: true,
  },
  {
    id: 'arcs-11',
    number: 11,
    dimension: 'satisfaccion',
    prompt:
      '¿Sientes que tu esfuerzo en clase es recompensado con felicitaciones, puntos e insignias interactivas?',
    active: true,
  },
  {
    id: 'arcs-12',
    number: 12,
    dimension: 'satisfaccion',
    prompt:
      '¿Te gustaría seguir aprendiendo Ciencias Sociales con juegos interactivos web en las siguientes clases?',
    active: true,
  },
];

export const DEFAULT_ACADEMIC_QUIZZES: AcademicQuiz[] = [
  {
    id: 'quiz-pretest-q1',
    title: 'Prueba diagnóstica · Primer quimestre (Pretest)',
    subtitle: '10 reactivos sobre 10 puntos · Ejes 1, 2 y 3',
    description:
      'Evaluación diagnóstica inicial basada en el Anexo E. Incluye 4 preguntas de Historia e identidad, 3 de El Ecuador en el espacio y 3 de Diversidad y convivencia.',
    category: 'pretest',
    unitId: 'all',
    active: true,
    sourceRef: 'Anexo E',
    updatedAt: '2026-12-30T00:00:00.000Z',
    questions: [
      {
        id: 'pre-1',
        eje: 'eje1',
        unitId: 'u3',
        contentLabel: 'Modo de vida de los primeros pobladores',
        prompt: 'Los primeros pobladores del territorio que hoy es Ecuador vivían principalmente de:',
        options: [
          'la agricultura en grandes ciudades',
          'la caza, la pesca y la recolección',
          'el comercio con los incas',
          'la crianza de ganado europeo',
        ],
        correctIndex: 1,
        explanation:
          'Antes de domesticar plantas y formar aldeas estables, las bandas nómadas vivían de la caza, la pesca y la recolección.',
      },
      {
        id: 'pre-2',
        eje: 'eje1',
        unitId: 'u5',
        contentLabel: 'Autoridad en los señoríos étnicos',
        prompt: 'Los señoríos étnicos de la Sierra estaban gobernados por:',
        options: [
          'un virrey enviado desde España',
          'un presidente elegido por voto',
          'un cacique o curaca',
          'un alcalde',
        ],
        correctIndex: 2,
        explanation:
          'Cada señorío étnico estaba dirigido por un cacique o curaca que organizaba el trabajo, el trueque y la defensa comunitaria.',
      },
      {
        id: 'pre-3',
        eje: 'eje1',
        unitId: 'u6',
        contentLabel: 'Capital del Tahuantinsuyo',
        prompt: '¿Cuál fue la capital del Tahuantinsuyo, el imperio inca?',
        options: ['Quito', 'Cusco', 'Guayaquil', 'Cuenca'],
        correctIndex: 1,
        explanation:
          'Cusco fue la capital política y religiosa del Tahuantinsuyo, desde donde se articulaban los cuatro suyos.',
      },
      {
        id: 'pre-4',
        eje: 'eje1',
        unitId: 'u6',
        contentLabel: 'Fundación de Quito en 1534',
        prompt: '¿Quién fundó la ciudad de San Francisco de Quito en 1534?',
        options: [
          'Sebastián de Benalcázar',
          'Simón Bolívar',
          'Antonio José de Sucre',
          'Atahualpa',
        ],
        correctIndex: 0,
        explanation:
          'Sebastián de Benalcázar realizó la fundación española de San Francisco de Quito el 6 de diciembre de 1534.',
      },
      {
        id: 'pre-5',
        eje: 'eje2',
        unitId: 'u3',
        contentLabel: 'Regiones naturales del Ecuador continental',
        prompt: '¿Cuáles son las tres regiones naturales del Ecuador continental?',
        options: [
          'Costa, Sierra y Amazonía',
          'Costa, Sierra y Pampa',
          'Sierra, Selva y Desierto',
          'Costa, Valle y Amazonía',
        ],
        correctIndex: 0,
        explanation:
          'El Ecuador continental se divide en Costa (Litoral), Sierra (Interandina) y Amazonía (Oriente), además de la región Insular (Galápagos).',
      },
      {
        id: 'pre-6',
        eje: 'eje2',
        unitId: 'u4',
        contentLabel: 'Capitales de la Sierra',
        prompt: 'La capital de la provincia de Tungurahua es:',
        options: ['Riobamba', 'Latacunga', 'Ambato', 'Guaranda'],
        correctIndex: 2,
        explanation:
          'Ambato es la capital de Tungurahua, ubicada en el centro de la Sierra ecuatoriana.',
      },
      {
        id: 'pre-7',
        eje: 'eje2',
        unitId: 'u3',
        contentLabel: 'Vertientes hidrográficas',
        prompt: 'Los ríos que nacen en la Sierra y bajan hacia el oriente pertenecen a la vertiente:',
        options: ['del Pacífico', 'del Caribe', 'del Amazonas', 'de ningún océano'],
        correctIndex: 2,
        explanation:
          'Ríos como el Napo, Pastaza y Santiago nacen en la cordillera y desembocan en la vertiente del Amazonas.',
      },
      {
        id: 'pre-8',
        eje: 'eje3',
        unitId: 'u3',
        contentLabel: 'Diversidad natural y cultural',
        prompt: 'El Ecuador es un país megadiverso porque tiene:',
        options: [
          'gran variedad de culturas, plantas y animales',
          'un solo clima en todo el país',
          'una sola región natural',
          'muy pocas especies de animales',
        ],
        correctIndex: 0,
        explanation:
          'La combinación de cordillera, costas, selva amazónica e islas Galápagos genera una enorme biodiversidad y riqueza cultural.',
      },
      {
        id: 'pre-9',
        eje: 'eje3',
        unitId: 'u5',
        contentLabel: 'Plurinacionalidad',
        prompt: 'Decimos que el Ecuador es un país plurinacional porque:',
        options: [
          'en él viven varios pueblos y nacionalidades con su propia cultura',
          'solo tiene una lengua',
          'está dividido en tres regiones',
          'tiene muchas provincias',
        ],
        correctIndex: 0,
        explanation:
          'Ecuador reconoce la convivencia de diversas nacionalidades y pueblos indígenas, afroecuatorianos, montubios y mestizos.',
      },
      {
        id: 'pre-10',
        eje: 'eje3',
        unitId: 'u6',
        contentLabel: 'Gobierno cantonal',
        prompt: 'La autoridad que dirige el gobierno de un cantón es:',
        options: ['el prefecto', 'el alcalde', 'el presidente', 'el gobernador'],
        correctIndex: 1,
        explanation:
          'El alcalde o alcaldesa preside el Gobierno Autónomo Descentralizado municipal de cada cantón.',
      },
    ],
  },
  {
    id: 'quiz-postest-q2',
    title: 'Prueba pedagógica · Segundo quimestre (Postest)',
    subtitle: '10 reactivos equivalentes sobre 10 puntos · Ejes 1, 2 y 3',
    description:
      'Evaluación sumativa de dificultad equivalente al pretest basada en el Anexo I, con reactivos distintos para medir el aprendizaje real.',
    category: 'postest',
    unitId: 'all',
    active: true,
    sourceRef: 'Anexo I',
    updatedAt: '2026-12-30T00:00:00.000Z',
    questions: [
      {
        id: 'post-1',
        eje: 'eje1',
        unitId: 'u3',
        contentLabel: 'Herramientas de los primeros pobladores',
        prompt: 'Los primeros pobladores fabricaban sus herramientas principalmente con:',
        options: ['hierro', 'plástico', 'piedra tallada, como la obsidiana', 'cemento'],
        correctIndex: 2,
        explanation:
          'La obsidiana y otras piedras talladas permitieron fabricar puntas, raspadores y cuchillos para sobrevivir.',
      },
      {
        id: 'post-2',
        eje: 'eje1',
        unitId: 'u5',
        contentLabel: 'Señoríos étnicos de la Sierra norte',
        prompt: '¿Cuál de estos fue un señorío étnico de la Sierra norte?',
        options: ['los Caranquis', 'los Incas', 'los españoles', 'los holandeses'],
        correctIndex: 0,
        explanation:
          'Los Caranquis habitaron la Sierra norte (actuales Imbabura y parte de Pichincha) y resistieron junto a Cayambis.',
      },
      {
        id: 'post-3',
        eje: 'eje1',
        unitId: 'u6',
        contentLabel: 'Último Inca antes de la conquista',
        prompt: '¿Quién fue el último Inca que gobernó antes de la llegada de los españoles?',
        options: ['Huayna Cápac', 'Pachacútec', 'Atahualpa', 'Túpac Yupanqui'],
        correctIndex: 2,
        explanation:
          'Tras la guerra civil frente a Huáscar, Atahualpa asumió el mando justo antes del encuentro en Cajamarca.',
      },
      {
        id: 'post-4',
        eje: 'eje1',
        unitId: 'u6',
        contentLabel: 'Fundación de Cuenca en 1557',
        prompt: '¿Qué ciudad fundó Gil Ramírez Dávalos en 1557?',
        options: ['Loja', 'Cuenca', 'Ambato', 'Riobamba'],
        correctIndex: 1,
        explanation:
          'Cuenca (Santa Ana de los Ríos de Cuenca) fue fundada en 1557 sobre el antiguo valle de Tomebamba.',
      },
      {
        id: 'post-5',
        eje: 'eje2',
        unitId: 'u3',
        contentLabel: 'Región Insular',
        prompt: '¿En qué región natural están las islas Galápagos?',
        options: ['Costa', 'Sierra', 'Amazonía', 'Insular'],
        correctIndex: 3,
        explanation:
          'Las islas Galápagos conforman la Región Insular, de origen volcánico y reconocida como Patrimonio Natural.',
      },
      {
        id: 'post-6',
        eje: 'eje2',
        unitId: 'u4',
        contentLabel: 'Capitales de la Sierra',
        prompt: 'La capital de la provincia de Imbabura es:',
        options: ['Ibarra', 'Tulcán', 'Azogues', 'Loja'],
        correctIndex: 0,
        explanation: 'Ibarra, la “Ciudad Blanca”, es la capital de la provincia de Imbabura.',
      },
      {
        id: 'post-7',
        eje: 'eje2',
        unitId: 'u4',
        contentLabel: 'Región Sierra y la cordillera de los Andes',
        prompt: 'La cordillera de los Andes atraviesa el Ecuador y forma la región:',
        options: ['Costa', 'Sierra', 'Amazonía', 'Insular'],
        correctIndex: 1,
        explanation:
          'Los Andes dividen el país en tres grandes regiones continentales y dan origen a la región Sierra o Interandina.',
      },
      {
        id: 'post-8',
        eje: 'eje3',
        unitId: 'u3',
        contentLabel: 'Diversidad natural del Ecuador',
        prompt: '¿Cuál de estos es un ejemplo de la diversidad natural del Ecuador?',
        options: [
          'un solo tipo de clima',
          'la ausencia de especies propias',
          'las selvas, los páramos y las islas Galápagos',
          'una única región natural',
        ],
        correctIndex: 2,
        explanation:
          'La coexistencia de selvas, páramos, costas y Galápagos refleja la enorme riqueza de ecosistemas del Ecuador.',
      },
      {
        id: 'post-9',
        eje: 'eje3',
        unitId: 'u6',
        contentLabel: 'Interculturalidad',
        prompt: 'Respetar y compartir con personas de pueblos y culturas distintas se llama:',
        options: ['discriminación', 'interculturalidad', 'aislamiento', 'competencia'],
        correctIndex: 1,
        explanation:
          'La interculturalidad promueve el diálogo, el respeto mutuo y la convivencia entre todas las culturas del país.',
      },
      {
        id: 'post-10',
        eje: 'eje3',
        unitId: 'u5',
        contentLabel: 'Gobierno provincial',
        prompt: 'El gobierno de una provincia lo dirige:',
        options: ['el alcalde', 'el presidente', 'el prefecto', 'el concejal'],
        correctIndex: 2,
        explanation:
          'El prefecto o prefecta encabeza el Gobierno Autónomo Descentralizado provincial.',
      },
    ],
  },
  {
    id: 'quiz-u3',
    title: 'Evaluación de cierre · Unidad 3',
    subtitle: 'Ecuador precolombino, Amazonía y Galápagos',
    description:
      'Cuestionario corto para comprobar tus aprendizajes al finalizar la Unidad 3 (calificación automática sobre 10 puntos).',
    category: 'unidad',
    unitId: 'u3',
    active: true,
    sourceRef: 'Cierre de Unidad 3',
    updatedAt: '2026-12-30T00:00:00.000Z',
    questions: [
      {
        id: 'u3-q1',
        eje: 'eje1',
        unitId: 'u3',
        contentLabel: 'Origen de la agricultura',
        prompt: '¿Qué permitió que los primeros grupos nómadas formaran aldeas estables?',
        options: [
          'la construcción de ferrocarriles',
          'el descubrimiento de la agricultura y el cuidado de semillas',
          'la minería industrial',
          'el uso de computadoras',
        ],
        correctIndex: 1,
        explanation:
          'Al cultivar maíz, yuca y zapallo, las comunidades pudieron quedarse en un solo lugar y levantar aldeas.',
      },
      {
        id: 'u3-q2',
        eje: 'eje2',
        unitId: 'u3',
        contentLabel: 'Ríos amazónicos',
        prompt: '¿Cuáles son ríos principales de la Región Amazónica ecuatoriana?',
        options: [
          'Guayas, Esmeraldas y Chone',
          'Napo, Pastaza y Santiago',
          'Portoviejo y Jubones',
          'Mataje y Mira',
        ],
        correctIndex: 1,
        explanation: 'Los ríos Napo, Pastaza y Santiago forman parte de la cuenca del Amazonas.',
      },
      {
        id: 'u3-q3',
        eje: 'eje2',
        unitId: 'u3',
        contentLabel: 'Islas Galápagos',
        prompt: '¿Cuál es el origen geológico de las islas Galápagos?',
        options: ['volcánico', 'glacial', 'artificial', 'desértico'],
        correctIndex: 0,
        explanation:
          'Las islas Galápagos emergieron del océano Pacífico por actividad volcánica y siguen formándose.',
      },
      {
        id: 'u3-q4',
        eje: 'eje3',
        unitId: 'u3',
        contentLabel: 'Áreas protegidas',
        prompt: '¿Por qué existen parques nacionales como Yasuní, Cotopaxi y Machalilla?',
        options: [
          'para talar bosques más rápido',
          'para conservar la biodiversidad, el agua y los ecosistemas',
          'para construir carreteras sin control',
          'para impedir la ciencia',
        ],
        correctIndex: 1,
        explanation:
          'El Sistema Nacional de Áreas Protegidas (SNAP) cuida especies únicas y fuentes de agua para todo el país.',
      },
      {
        id: 'u3-q5',
        eje: 'eje3',
        unitId: 'u3',
        contentLabel: 'Pesca artesanal sostenible',
        prompt: 'Una práctica responsable para proteger las islas Galápagos es:',
        options: [
          'dejar basura en las playas',
          'respetar la pesca artesanal permitida y las áreas protegidas',
          'llevar animales ajenos a las islas',
          'alimentar a la fauna silvestre',
        ],
        correctIndex: 1,
        explanation:
          'El turismo sostenible y la pesca artesanal regulada ayudan a conservar el equilibrio marino y terrestre.',
      },
    ],
  },
  {
    id: 'quiz-u4',
    title: 'Evaluación de cierre · Unidad 4',
    subtitle: 'Conociendo mi país: culturas tempranas y prevención volcánica',
    description:
      'Repaso sobre Real Alto, cerámica temprana, oficios andinos, pisos climáticos y prevención ante ceniza volcánica.',
    category: 'unidad',
    unitId: 'u4',
    active: true,
    sourceRef: 'Cierre de Unidad 4',
    updatedAt: '2026-12-30T00:00:00.000Z',
    questions: [
      {
        id: 'u4-q1',
        eje: 'eje1',
        unitId: 'u4',
        contentLabel: 'Cultura Valdivia y Real Alto',
        prompt: 'La aldea de Real Alto en la península de Santa Elena pertenece a la cultura:',
        options: ['Valdivia', 'Inca', 'Manteño-Huancavilca', 'Cañari'],
        correctIndex: 0,
        explanation:
          'Real Alto fue uno de los centros ceremoniales y agrícolas más tempranos de la cultura Valdivia.',
      },
      {
        id: 'u4-q2',
        eje: 'eje1',
        unitId: 'u4',
        contentLabel: 'Cerámica del Litoral',
        prompt: '¿Qué material valorado se intercambiaba entre la Costa, la Sierra y la Amazonía?',
        options: ['concha Spondylus', 'plástico reciclado', 'vidrio templado', 'papel moneda'],
        correctIndex: 0,
        explanation:
          'La concha Spondylus (mullu) era clave en ceremonias y redes de intercambio de larga distancia.',
      },
      {
        id: 'u4-q3',
        eje: 'eje2',
        unitId: 'u4',
        contentLabel: 'Pisos climáticos',
        prompt: '¿Qué cordillera origina la variedad de pisos climáticos en el Ecuador?',
        options: ['los Alpes', 'los Andes', 'el Himalaya', 'los Pirineos'],
        correctIndex: 1,
        explanation:
          'La cordillera de los Andes crea microclimas desde los valles cálidos hasta los páramos y nevados.',
      },
      {
        id: 'u4-q4',
        eje: 'eje3',
        unitId: 'u4',
        contentLabel: 'Prevención ante caída de ceniza',
        prompt: 'Ante una lluvia de ceniza volcánica, lo correcto es:',
        options: [
          'salir a correr sin protección',
          'usar mascarilla, proteger ojos y cubrir depósitos de agua',
          'lavar la ceniza con mucha agua hacia la alcantarilla',
          'ignorar las alertas oficiales',
        ],
        correctIndex: 1,
        explanation:
          'Proteger vías respiratorias, ojos y agua potable, además de barrer la ceniza en seco, reduce riesgos de salud.',
      },
    ],
  },
  {
    id: 'quiz-u5',
    title: 'Evaluación de cierre · Unidad 5',
    subtitle: 'Señoríos étnicos, diversidad y calentamiento global',
    description:
      'Evalúa lo aprendido al cerrar la Unidad 5 sobre confederaciones, tianguez, plurinacionalidad y cuidado del clima.',
    category: 'unidad',
    unitId: 'u5',
    active: true,
    sourceRef: 'Cierre de Unidad 5',
    updatedAt: '2026-12-30T00:00:00.000Z',
    questions: [
      {
        id: 'u5-q1',
        eje: 'eje1',
        unitId: 'u5',
        contentLabel: 'Mercados prehispánicos',
        prompt: '¿Qué era el tianguez en las sociedades prehispánicas?',
        options: [
          'un mercado de intercambio o trueque',
          'un barco de madera',
          'una fortaleza de piedra',
          'una escuela colonial',
        ],
        correctIndex: 0,
        explanation:
          'El tianguez reunía productos de distintos pisos ecológicos (Costa, Sierra y Amazonía) mediante el trueque.',
      },
      {
        id: 'u5-q2',
        eje: 'eje1',
        unitId: 'u5',
        contentLabel: 'Resistencia en Yahuarcocha',
        prompt: '¿Qué confederación lideró la resistencia norteña frente al avance inca en Yahuarcocha?',
        options: [
          'Caranquis y Cayambis junto a pueblos aliados',
          'los primeros pobladores de Las Vegas',
          'los habitantes de Galápagos',
          'ningún grupo organizado',
        ],
        correctIndex: 0,
        explanation:
          'Los señoríos del norte se unieron en confederaciones para defender su territorio durante varios años.',
      },
      {
        id: 'u5-q3',
        eje: 'eje3',
        unitId: 'u5',
        contentLabel: 'Gases de efecto invernadero',
        prompt: '¿Cuál de los siguientes es un gas de efecto invernadero relacionado con el calentamiento global?',
        options: ['dióxido de carbono (CO₂)', 'oxígeno puro', 'helio', 'oro en polvo'],
        correctIndex: 0,
        explanation:
          'El exceso de CO₂ y metano (CH₄) retiene más calor en la atmósfera y acelera el calentamiento global.',
      },
      {
        id: 'u5-q4',
        eje: 'eje3',
        unitId: 'u5',
        contentLabel: 'Acciones cotidianas',
        prompt: '¿Qué hábito escolar ayuda a cuidar el ambiente y reducir residuos?',
        options: [
          'usar bolsas de tela reutilizables y reciclar',
          'quemar basura plástica en el patio',
          'desperdiciar agua potable',
          'usar más envases desechables',
        ],
        correctIndex: 0,
        explanation:
          'Reducir, reutilizar y reciclar disminuye la contaminación y protege la salud de la comunidad.',
      },
    ],
  },
  {
    id: 'quiz-u6',
    title: 'Evaluación de cierre · Unidad 6',
    subtitle: 'El Imperio inca, monumentos de piedra e interculturalidad',
    description:
      'Cierre final de la Unidad 6: Tahuantinsuyo, Caranqui, Callo, Ingapirca, mestizaje e historia afroecuatoriana.',
    category: 'unidad',
    unitId: 'u6',
    active: true,
    sourceRef: 'Cierre de Unidad 6',
    updatedAt: '2026-12-30T00:00:00.000Z',
    questions: [
      {
        id: 'u6-q1',
        eje: 'eje1',
        unitId: 'u6',
        contentLabel: 'Camino inca y chasquis',
        prompt: '¿Quiénes eran los chasquis dentro del Tahuantinsuyo?',
        options: [
          'mensajeros corredores del Qhapaq Ñan',
          'navegantes de Galápagos',
          'arquitectos españoles',
          'comerciantes europeos',
        ],
        correctIndex: 0,
        explanation:
          'Los chasquis recorrían tramos en relevos para llevar mensajes rápidos a lo largo del camino imperial.',
      },
      {
        id: 'u6-q2',
        eje: 'eje1',
        unitId: 'u6',
        contentLabel: 'Ingapirca en Cañar',
        prompt: '¿Qué sitio arqueológico destaca por unir arquitectura cañari e inca en su Templo del Sol?',
        options: ['Ingapirca', 'Real Alto', 'Puerto Ayora', 'Machalilla'],
        correctIndex: 0,
        explanation:
          'Ingapirca, en la provincia del Cañar, conserva el famoso Templo del Sol de forma elíptica.',
      },
      {
        id: 'u6-q3',
        eje: 'eje2',
        unitId: 'u6',
        contentLabel: 'Tomebamba',
        prompt: '¿En qué ciudad actual se ubicó el centro inca de Tomebamba?',
        options: ['Cuenca', 'Manta', 'Esmeraldas', 'Puyo'],
        correctIndex: 0,
        explanation:
          'Tomebamba se levantó en el actual territorio de Cuenca (complejo Pumapungo), en el Azuay.',
      },
      {
        id: 'u6-q4',
        eje: 'eje3',
        unitId: 'u6',
        contentLabel: 'Raíces afroecuatorianas',
        prompt: 'Según el cronista Miguel Cabello Balboa, ¿dónde nacieron las primeras comunidades libres afroecuatorianas hacia 1553?',
        options: ['Esmeraldas', 'Galápagos', 'Loja', 'Tungurahua'],
        correctIndex: 0,
        explanation:
          'Tras el naufragio de un barco en la costa norte, personas esclavizadas escaparon en Esmeraldas y formaron comunidades libres.',
      },
    ],
  },
];

// Exact published reference cohort statistics from Anexo K (n = 35 students)
export const REFERENCE_ANEXO_K_SUMMARY = {
  cohortSize: 35,
  globalPretest: 1.66,
  globalPostest: 2.89,
  dimensions: {
    atencion: { pretest: 1.54, postest: 2.9 },
    relevancia: { pretest: 1.67, postest: 2.85 },
    confianza: { pretest: 1.68, postest: 2.86 },
    satisfaccion: { pretest: 1.74, postest: 2.96 },
  },
};

export const REFERENCE_ANEXO_K_ITEMS: ReferenceArcsItemStats[] = [
  {
    number: 1,
    dimension: 'atencion',
    prompt:
      '¿Te parecen novedosas y divertidas las actividades presentadas por el profesor en la clase de Ciencias Sociales?',
    pretest: { siempre: 4, aveces: 11, nunca: 20 },
    postest: { siempre: 31, aveces: 4, nunca: 0 },
    interpretation:
      'En el pretest, 20 de 35 niños respondieron Nunca; en el postest, 31 de 35 afirmaron que las actividades Siempre son novedosas (+27).',
  },
  {
    number: 2,
    dimension: 'atencion',
    prompt: '¿Las imágenes, mapas interactivos y juegos de la pantalla captan rápidamente tu interés?',
    pretest: { siempre: 5, aveces: 10, nunca: 20 },
    postest: { siempre: 33, aveces: 2, nunca: 0 },
    interpretation:
      '33 de 35 niños respondieron Siempre en el postest (+28), confirmando el alto interés visual y cartográfico.',
  },
  {
    number: 3,
    dimension: 'atencion',
    prompt:
      '¿Sientes que el tiempo de la clase transcurre rápido porque las actividades son variadas y dinámicas?',
    pretest: { siempre: 3, aveces: 12, nunca: 20 },
    postest: { siempre: 30, aveces: 5, nunca: 0 },
    interpretation:
      'Se erradicó la percepción de monotonía (0 niños en Nunca). 30 de 35 sienten que la clase pasa rápido (+27).',
  },
  {
    number: 4,
    dimension: 'relevancia',
    prompt:
      '¿Entiendes cómo lo que aprendes en Ciencias Sociales se relaciona con tu vida cotidiana y tu país?',
    pretest: { siempre: 6, aveces: 12, nunca: 17 },
    postest: { siempre: 29, aveces: 6, nunca: 0 },
    interpretation:
      '29 de 35 niños reconocen Siempre la conexión práctica de los temas con su entorno y país (+23).',
  },
  {
    number: 5,
    dimension: 'relevancia',
    prompt:
      '¿Los ejemplos de provincias, héroes e historia que se muestran en los juegos son claros e interesantes para ti?',
    pretest: { siempre: 7, aveces: 11, nunca: 17 },
    postest: { siempre: 32, aveces: 3, nunca: 0 },
    interpretation:
      '32 de 35 estudiantes valoraron positivamente los contenidos históricos y geográficos adaptados (+25).',
  },
  {
    number: 6,
    dimension: 'relevancia',
    prompt:
      '¿Te resulta fácil recordar los contenidos cuando los relacionas con las actividades de la pantalla?',
    pretest: { siempre: 4, aveces: 13, nunca: 18 },
    postest: { siempre: 28, aveces: 7, nunca: 0 },
    interpretation:
      'El aprendizaje visual e interactivo facilitó la retención en 28 de 35 niños (+24).',
  },
  {
    number: 7,
    dimension: 'confianza',
    prompt: '¿Te sientes seguro y confiado al resolver las preguntas y retos de las Ciencias Sociales?',
    pretest: { siempre: 5, aveces: 10, nunca: 20 },
    postest: { siempre: 27, aveces: 8, nunca: 0 },
    interpretation:
      'La confianza se elevó a Siempre en 27 niños (+22) al poder reintentar los juegos sin penalización punitiva.',
  },
  {
    number: 8,
    dimension: 'confianza',
    prompt: '¿Las instrucciones del profesor y de las aplicaciones web son sencillas y fáciles de seguir?',
    pretest: { siempre: 8, aveces: 12, nunca: 15 },
    postest: { siempre: 33, aveces: 2, nunca: 0 },
    interpretation:
      '33 de 35 estudiantes comprendieron Siempre las instrucciones desde el primer intento (+25).',
  },
  {
    number: 9,
    dimension: 'confianza',
    prompt: '¿Sientes que puedes superar las dificultades cuando te equivocas en una actividad digital?',
    pretest: { siempre: 6, aveces: 11, nunca: 18 },
    postest: { siempre: 30, aveces: 5, nunca: 0 },
    interpretation:
      '30 de 35 niños desarrollaron resiliencia académica al poder corregir errores en pantalla (+24).',
  },
  {
    number: 10,
    dimension: 'satisfaccion',
    prompt:
      '¿Te sientes feliz y orgulloso cuando logras completar con éxito un juego o reto de Ciencias Sociales?',
    pretest: { siempre: 8, aveces: 10, nunca: 17 },
    postest: { siempre: 34, aveces: 1, nunca: 0 },
    interpretation:
      '34 de 35 estudiantes experimentan Siempre orgullo y satisfacción al completar los retos (+26).',
  },
  {
    number: 11,
    dimension: 'satisfaccion',
    prompt:
      '¿Sientes que tu esfuerzo en clase es recompensado con felicitaciones, puntos e insignias interactivas?',
    pretest: { siempre: 5, aveces: 12, nunca: 18 },
    postest: { siempre: 32, aveces: 3, nunca: 0 },
    interpretation:
      'La retroalimentación positiva y las insignias motivaron a 32 de 35 niños (+27).',
  },
  {
    number: 12,
    dimension: 'satisfaccion',
    prompt:
      '¿Te gustaría seguir aprendiendo Ciencias Sociales con juegos interactivos web en las siguientes clases?',
    pretest: { siempre: 10, aveces: 10, nunca: 15 },
    postest: { siempre: 35, aveces: 0, nunca: 0 },
    interpretation:
      'Respuesta unánime: los 35 estudiantes solicitaron Siempre continuar con juegos interactivos web (+25).',
  },
];
