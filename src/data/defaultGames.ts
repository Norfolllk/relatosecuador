import { CustomGame } from '../types/studio';

export const DEFAULT_GAMES: CustomGame[] = [
  {
    id: 'game-culturas-ecuador',
    title: 'Culturas y territorios del Ecuador antiguo',
    description:
      'Relaciona cada cultura precolombina o región con su rasgo principal aprendido en las Unidades 3 y 4.',
    kind: 'emparejar',
    unitId: 'u4',
    guideCharacter: 'amaru',
    createdBy: 'sistema',
    updatedAt: '2026-12-10T15:00:00.000Z',
    matchPairs: [
      {
        id: 'p1',
        left: 'Cultura Valdivia (Real Alto)',
        right: 'Primeras aldeas sedentarias, maíz y figurillas Venus',
      },
      {
        id: 'p2',
        left: 'Cultura Las Vegas',
        right: 'Transición temprana de caza y pesca a primeros cultivos en Santa Elena',
      },
      {
        id: 'p3',
        left: 'Concha Spondylus',
        right: 'Intercambio ceremonial por obsidiana, oro y tejidos entre Costa y Sierra',
      },
      {
        id: 'p4',
        left: 'Cultura Cotocollao',
        right: 'Aldeas tempranas en el valle de Quito con cerámica fina e intercambio',
      },
    ],
  },
  {
    id: 'game-prevencion-volcanica',
    title: 'Ordena el plan familiar ante caída de ceniza',
    description:
      'Coloca en el orden correcto los pasos de prevención y respuesta frente a una erupción volcánica.',
    kind: 'secuencia',
    unitId: 'u4',
    guideCharacter: 'inti',
    createdBy: 'sistema',
    updatedAt: '2026-12-11T10:30:00.000Z',
    sequenceSteps: [
      {
        id: 's1',
        label: 'Conocer el plan local y zonas seguras del barrio',
        detail: 'Identificar puntos de encuentro y preparar la mochila de emergencia familiar.',
      },
      {
        id: 's2',
        label: 'Tapar depósitos de agua y proteger nariz, boca y ojos',
        detail: 'Usar mascarilla y gafas ante las primeras señales de caída de ceniza.',
      },
      {
        id: 's3',
        label: 'Seguir las rutas de evacuación establecidas',
        detail: 'Desplazarse con calma hacia lugares altos alejados de quebradas y lahares.',
      },
      {
        id: 's4',
        label: 'Acudir al albergue oficial si la autoridad lo dispone',
        detail: 'Mantenerse informado mediante radio con pilas y boletines oficiales.',
      },
      {
        id: 's5',
        label: 'Barrer la ceniza seca en bolsas sin arrojarla al desagüe',
        detail: 'Evitar taponar alcantarillas y reposaderas cuando termine la caída.',
      },
    ],
  },
  {
    id: 'game-desafio-5egb',
    title: 'Desafío relámpago: Historia, geografía y convivencia',
    description:
      'Responde preguntas clave desde el origen de la agricultura hasta el Tahuantinsuyo y el cuidado del planeta.',
    kind: 'trivia',
    unitId: 'all',
    guideCharacter: 'sisa',
    createdBy: 'sistema',
    updatedAt: '2026-12-12T09:15:00.000Z',
    triviaItems: [
      {
        id: 't1',
        question: '¿Qué cultivo mesoamericano y andino transformó la alimentación temprana junto al fréjol y la calabaza?',
        options: ['El maíz', 'El trigo europeo', 'La caña de azúcar'],
        correctIndex: 0,
        explanation: 'El maíz permitió almacenar excedentes y sostener aldeas permanentes en América.',
      },
      {
        id: 't2',
        question: '¿Cuál es el volcán más alto del Ecuador con 6310 metros sobre el nivel del mar?',
        options: ['Cotopaxi', 'Chimborazo', 'Tungurahua'],
        correctIndex: 1,
        explanation: 'El Chimborazo alcanza los 6310 m y corona la Cordillera Occidental.',
      },
      {
        id: 't3',
        question: '¿Qué entidad realiza los censos oficiales de población y vivienda en el Ecuador?',
        options: ['El INEC', 'La FAO', 'La UNESCO'],
        correctIndex: 0,
        explanation: 'El Instituto Nacional de Estadística y Censos (INEC) registra datos de población del país.',
      },
      {
        id: 't4',
        question: '¿Cómo se llamó la red de caminos que conectaba los cuatro suyos del Tahuantinsuyo?',
        options: ['Cápac Ñan', 'Canal del Guayas', 'Ruta de la Seda'],
        correctIndex: 0,
        explanation: 'El Cápac Ñan permitió comunicar el Cusco con Quito y todo el territorio andino.',
      },
      {
        id: 't5',
        question: '¿Qué ciudad de Cotopaxi, cuyo nombre en quichua significa «posada de juguetes», destaca por la alfarería de La Victoria?',
        options: ['Pujilí', 'Otavalo', 'Guaranda'],
        correctIndex: 0,
        explanation: 'Pujilí (fundada en 1657 en las laderas del monte Sinchihuaín) dedica a más de la mitad de su población a la alfarería.',
      },
      {
        id: 't6',
        question: '¿Cuál de estos grupos contiene únicamente gases de efecto invernadero?',
        options: ['CO₂, metano (CH₄) y óxido nitroso (N₂O)', 'Oro, plata y cobre', 'Granito, arena y lava'],
        correctIndex: 0,
        explanation: 'Junto al vapor de agua, HFC, PFC y SF₆, estos gases retienen calor en la atmósfera.',
      },
      {
        id: 't7',
        question: '¿Dónde quedaron las piedras que Huayna Cápac hizo traer del Cusco para Tomebamba?',
        options: ['En Paquishapa, Saraguro', 'En Puerto López', 'En la laguna El Junco'],
        correctIndex: 0,
        explanation: 'Esas piedras no llegaron a Tomebamba y se quedaron en Paquishapa, en Saraguro.',
      },
      {
        id: 't8',
        question: '¿Qué cronista relató el naufragio de 1553 y la toma del pueblo de Pidí en la costa norte?',
        options: ['Miguel Cabello Balboa', 'Alexander von Humboldt', 'Pedro Vicente Maldonado'],
        correctIndex: 0,
        explanation: 'Cabello Balboa contó que personas esclavizadas de un barco de Panamá escaparon hacia Pidí, origen de las primeras poblaciones afroecuatorianas.',
      },
    ],
  },
];
