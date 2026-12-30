import { TopicStory } from '../types/curriculum';

const IMG_AGRI_CAMELLONES = '/src/assets/images/story_ecuador_agricultura_1797459649396.jpg';
const IMG_LUCY = '/src/assets/images/scene_lucy_prehistoria_1797460153289.jpg';
const IMG_AMAZ_FAUNA = '/src/assets/images/story_amazonia_galapagos_1797459648387.jpg';
const IMG_GAL_MARINA = '/src/assets/images/scene_galapagos_marina_1797460153726.jpg';
const IMG_PUYANGO = '/src/assets/images/scene_puyango_bosque_1797460155097.jpg';
const IMG_U3_SEMILLAS = '/src/assets/images/scene_u3_semillas_1797461603878.jpg';
const IMG_U3_VOLCANES_GAL = '/src/assets/images/scene_u3_volcanes_galapagos_1797461605283.jpg';
const IMG_U3_AGRI_NOMADAS = '/src/assets/images/scene_u3_agri1_nomadas_1797461917636.jpg';
const IMG_U3_AGRI_MAIZ = '/src/assets/images/scene_u3_agri3_maiz_ceramica_1797461918914.jpg';
const IMG_U3_AGRI_CONUCO = '/src/assets/images/scene_u3_agri4_conuco_milpa_1797461918950.jpg';
const IMG_U3_TRANS_CAMPAMENTO = '/src/assets/images/scene_u3_trans1_campamento_rio_1797461919191.jpg';
const IMG_U3_TRANS_LAS_VEGAS = '/src/assets/images/scene_u3_trans2_las_vegas_1797461919153.jpg';
const IMG_U3_TRANS_VALDIVIA = '/src/assets/images/scene_u3_trans3_valdivia_ceramica_1797461920929.jpg';
const IMG_U3_TRANS_REBANOS = '/src/assets/images/scene_u3_trans4_rebanos_aldeas_1797463629878.jpg';
const IMG_U3_AMAZ_RIOS = '/src/assets/images/scene_u3_amaz2_rios_lagunas_1797463965656.jpg';
const IMG_U3_AMAZ_CHACRAS = '/src/assets/images/scene_u3_amaz3_chacras_guayusa_1797463966520.jpg';
const IMG_U3_AMAZ_PETROLEO = '/src/assets/images/scene_u3_amaz4_petroleo_selva_1797463966987.jpg';
const IMG_U3_AMAZ_PUEBLOS = '/src/assets/images/scene_u3_amaz5_ocho_pueblos_1797463968404.jpg';
const IMG_U3_GAL_TURISMO = '/src/assets/images/scene_u3_gal3_turismo_altura_1797463967667.jpg';
const IMG_U3_GAL_LEY = '/src/assets/images/scene_u3_gal4_ley_marina_1797463968918.jpg';
const IMG_U3_GAL_PESCA = '/src/assets/images/scene_u3_gal5_pesca_artesanal_1797464239156.jpg';
const IMG_U3_AREA_MAE = '/src/assets/images/scene_u3_area1_mae_territorio_1797464238568.jpg';
const IMG_U3_AREA_OSO = '/src/assets/images/scene_u3_area2_reservas_oso_1797464239611.jpg';
const IMG_U3_AREA_PARQUES = '/src/assets/images/scene_u3_area3_parques_nacionales_1797464239906.jpg';
const IMG_U3_AREA_CONDOR = '/src/assets/images/scene_u3_area5_condor_darwin_1797464239542.jpg';

export const UNIT3_STORIES: TopicStory[] = [
  {
    id: 'u3-agricultura',
    unitId: 'u3',
    sectionId: 'historia',
    chapterTitle: 'Unidad 3 · Ecuador precolombino',
    sectionTitle: 'Historia e identidad',
    pages: 'Págs. 62–64',
    dcd: 'CS.3.1.2',
    title: 'El secreto de la semilla dorada',
    subtitle: 'Cómo surgió la agricultura, el maíz y los cuatro sistemas de cultivo americanos',
    summary:
      'Amaru acompaña a una joven recolectora en cinco escenas para descubrir cómo nacieron los cultivos, el maíz y las ingeniosas técnicas de siembra en América.',
    leadCharacter: 'amaru',
    coverKey: 'cover-u3-agricultura',
    coverImage: '/src/assets/images/cover_u3_agricultura_1797461602253.jpg',
    scenes: [
      {
        id: 'u3-agri-1',
        title: 'Bandas nómadas: cazar, pescar y recolectar',
        character: 'amaru',
        characterLine:
          'Antes de tener huertos ni casas fijas, las familias caminaban de un bosque a otro siguiendo a los animales y buscando frutos maduros.',
        narration:
          'En la prehistoria, los primeros habitantes eran nómadas que vivían en bandas pequeñas. Se alimentaban de la caza, la pesca y la recolección de frutos silvestres, raíces y tubérculos. Cuando la comida de un lugar se terminaba, levantaban su campamento y caminaban hacia nuevos valles en busca de agua y alimento.',
        keyConcepts: [
          'Las bandas nómadas dependían de la caza, pesca y recolección.',
          'Se trasladaban constantemente cuando escaseaban los frutos o animales.',
        ],
        glossaryTerms: ['Hábitat'],
        illustrationKey: 'u3-agri-1',
        artworkSrc: IMG_U3_AGRI_NOMADAS,
        artworkCaption: 'Campamento nómada con fogata, caza y recolección de frutos.',
        hotspots: [
          {
            id: 'hs-nómada',
            label: 'Campamento temporal',
            x: 26,
            y: 72,
            concept: 'Vida en movimiento',
            detail: 'Las tiendas livianas se armaban rápido para seguir las manadas y estaciones de fruta.',
          },
        ],
      },
      {
        id: 'u3-agri-2',
        title: 'Las mujeres observan el secreto de las semillas',
        character: 'sisa',
        characterLine:
          '¡Fueron las mujeres recolectoras quienes notaron que cada semilla caída en tierra húmeda hacía brotar una nueva planta!',
        narration:
          'Mientras recogían frutos y tubérculos cada día, las mujeres observaron pacientemente el ciclo vital de las plantas. Guardaron semillas, las enterraron en tierra húmeda y las cuidaron hasta cosecharlas. Poco después aprendieron a domesticar animales para tener carne, leche y ayuda segura sin enfrentar tantos peligros al cazar.',
        keyConcepts: [
          'Las mujeres observaron cómo germinaban las semillas e iniciaron la agricultura.',
          'La domesticación de animales dio seguridad alimentaria y fuerza de trabajo.',
        ],
        glossaryTerms: ['Fértil', 'Hábitat'],
        illustrationKey: 'u3-agri-2',
        artworkSrc: IMG_U3_SEMILLAS,
        artworkCaption: 'Mujeres recolectoras sembrando las primeras semillas en tierra fértil.',
        hotspots: [
          {
            id: 'hs-semillas',
            label: 'Semillas en brote',
            x: 45,
            y: 86,
            concept: 'Nacimiento de la agricultura',
            detail: 'Guardar y plantar semillas transformó para siempre la vida humana.',
          },
        ],
      },
      {
        id: 'u3-agri-3',
        title: 'Zea mays: el regalo del maíz y la cerámica',
        character: 'amaru',
        characterLine:
          'El maíz empezó siendo una plantita pequeña; con siglos de cuidado indígena se volvió el alimento rey de América.',
        narration:
          'Los pueblos antiguos probaron cientos de plantas silvestres para distinguir las curativas de las alimenticias. La estrella fue el maíz (Zea mays), cuyos granos crecieron hasta alimentar aldeas enteras. Con las cosechas llegaron la cerámica para cocinar granos, mejores herramientas de piedra e intercambio de productos sobrantes.',
        keyConcepts: [
          'El maíz (Zea mays) fue domesticado por los pueblos indígenas americanos.',
          'Las cosechas impulsaron la cerámica, herramientas de molienda y el trueque.',
        ],
        glossaryTerms: ['Metate'],
        illustrationKey: 'u3-agri-3',
        artworkSrc: IMG_U3_AGRI_MAIZ,
        artworkCaption: 'Mazorcas de maíz maduras junto a vasijas y piedra de moler.',
        hotspots: [
          {
            id: 'hs-maiz-3',
            label: 'Zea mays',
            x: 28,
            y: 64,
            concept: 'Cultivo esencial',
            detail: 'Seleccionando las mejores semillas cada año lograron mazorcas grandes y nutritivas.',
          },
        ],
      },
      {
        id: 'u3-agri-4',
        title: 'Conuco en la selva y milpa en los valles',
        character: 'killa',
        characterLine:
          'En la selva dejaban los árboles para cuidar el suelo, mientras en los grandes campos de maíz dejaban descansar la tierra.',
        narration:
          'Cada paisaje exigía un sistema distinto. En el trópico húmedo inventaron el conuco: sembraban yuca, camote, fréjol y papaya entre los árboles para que las hojas caídas nutran el suelo. En terrenos amplios crearon la milpa: grandes cultivos de maíz que rotaban y dejaban descansar la tierra tras cada cosecha.',
        keyConcepts: [
          'Conuco: siembra variada bajo los árboles del trópico húmedo.',
          'Milpa: cultivo extensivo de maíz respetando períodos de descanso de la tierra.',
        ],
        glossaryTerms: ['Conuco', 'Milpa'],
        illustrationKey: 'u3-agri-4',
        artworkSrc: IMG_U3_AGRI_CONUCO,
        artworkCaption: 'Comparación entre parcela de conuco selvático y filas de milpa.',
        diagramType: 'cultivos-americanos',
        diagramTitle: 'Los 4 sistemas de cultivo americanos',
      },
      {
        id: 'u3-agri-5',
        title: 'Camellones en el Guayas y terrazas andinas',
        character: 'amaru',
        characterLine:
          '¡Mira estos canales de agua! En zonas que se inundaban levantaban camas de tierra y en las montañas tallaban gradas verdes.',
        narration:
          'Para evitar inundaciones en la cuenca del río Guayas y la Sierra, construyeron canales camellones: elevaban la tierra de cultivo rodeada de agua que conservaba la humedad y criaba peces. En las laderas empinadas de los Andes tallaron terrazas escalonadas que frenaban derrumbes y aprovechaban la garúa. ¡Así nació un continente productor!',
        keyConcepts: [
          'Camellones: plataformas elevadas rodeadas de canales de agua en zonas inundables.',
          'Terrazas: gradas agrícolas en las laderas andinas para aprovechar la humedad.',
        ],
        glossaryTerms: ['Camellones', 'Fértil'],
        illustrationKey: 'u3-agri-5',
        artworkSrc: IMG_AGRI_CAMELLONES,
        artworkCaption: 'Canales camellones y cultivos ancestrales junto a la aldea ecuatoriana.',
        diagramType: 'cultivos-americanos',
        diagramTitle: 'Compara conuco, milpa, camellones y terrazas',
        hotspots: [
          {
            id: 'hs-camellones-5',
            label: 'Canales de riego',
            x: 42,
            y: 52,
            concept: 'Ingeniería hidráulica',
            detail: 'Evitaban que las raíces se pudrieran y guardaban agua para los días secos.',
          },
        ],
        quiz: {
          question:
            'Si un pueblo vivía cerca del río Guayas, donde llovía mucho y el suelo se inundaba, ¿qué sistema agrícola protegía sus cultivos?',
          options: [
            'Canales camellones (camas elevadas rodeadas de agua)',
            'Dejar la tierra sin sembrar durante cien años',
            'Cazar únicamente en el páramo',
          ],
          correctIndex: 0,
          feedbackCorrect:
            '¡Exacto! Los canales camellones elevaban la tierra de cultivo sobre el nivel del agua y mantenían la humedad justa.',
          feedbackIncorrect:
            'Pista: recuerda el sistema con plataformas elevadas y canales de agua usado en la cuenca del Guayas.',
        },
      },
    ],
  },
  {
    id: 'u3-transicion-ecuador',
    unitId: 'u3',
    sectionId: 'historia',
    chapterTitle: 'Unidad 3 · Ecuador precolombino',
    sectionTitle: 'Historia e identidad',
    pages: 'Págs. 65–67',
    dcd: 'CS.3.1.2',
    title: 'Del viaje sin descanso a los primeros pueblos',
    subtitle: 'Culturas Las Vegas, Valdivia, Machalilla, Chorrera y el hallazgo de Lucy',
    summary:
      'Recorremos la Costa antigua del Ecuador en cinco capítulos: desde el regreso a viejos campamentos junto al río hasta el fósil de Lucy en Etiopía.',
    leadCharacter: 'amaru',
    coverKey: 'cover-u3-transicion',
    coverImage: '/src/assets/images/cover_las_vegas_costa_1797461263391.jpg',
    worldConnection: {
      title: 'Mientras tanto en el mundo: Lucy en el cielo con diamantes',
      page: 'Pág. 67',
      note: 'En 1974, en Hadar (Etiopía), Donald Johanson descubrió el 40 % del esqueleto de Lucy, una Australopithecus afarensis de hace 3,2 millones de años que caminaba erguida.',
    },
    scenes: [
      {
        id: 'u3-trans-1',
        title: 'Regresar al campamento y ver brotar la vida',
        character: 'amaru',
        characterLine:
          'Cuando volvieron a antiguos campamentos junto al río, ¡vieron crecer nuevas plantas justo donde habían dejado semillas!',
        narration:
          'En Ecuador, los grupos migraban cada vez que se agotaban los alimentos de un sitio. Pero al volver después de meses a sus refugios cerca de ríos y lagunas, descubrieron matas nuevas naciendo de semillas desechadas. Desde entonces prefirieron quedarse junto al agua dulce para beber, pescar y regar sus primeros cultivos.',
        keyConcepts: [
          'El regreso a antiguos campamentos reveló que las semillas germinaban solas.',
          'Se asentaron cerca de ríos y lagunas para asegurar riego y agua potable.',
        ],
        glossaryTerms: ['Hábitat', 'Fértil'],
        illustrationKey: 'u3-trans-1',
        artworkSrc: IMG_U3_TRANS_CAMPAMENTO,
        artworkCaption: 'Familias estableciendo sus primeras chozas junto a un río costero.',
        hotspots: [
          {
            id: 'hs-agua-1',
            label: 'Río de agua dulce',
            x: 52,
            y: 78,
            concept: 'Fuente de vida',
            detail: 'Sin agua cercana para beber y regar, no habría sido posible dejar el nomadismo.',
          },
        ],
      },
      {
        id: 'u3-trans-2',
        title: 'Las Vegas (9000 a. C.) y los amantes de Sumpa',
        character: 'sisa',
        characterLine:
          'En la península de Santa Elena vivió una de las culturas más antiguas del Ecuador: ¡pescaban en el mar y daban sus primeros pasos agrícolas!',
        narration:
          'Hacia el año 9000 a. C. habitó en Santa Elena la cultura Las Vegas. Combinaban caza, pesca y una agricultura incipiente de calabazas y maíz temprano. En sus sitios arqueológicos se hallaron numerosos entierros, entre ellos la famosa pareja abrazada conocida como los "Amantes de Sumpa", símbolo de afecto ancestral.',
        keyConcepts: [
          'Las Vegas (9000 a. C.) es la cultura temprana más antigua de Santa Elena.',
          'Allí se encontraron los restos arqueológicos llamados los "Amantes de Sumpa".',
        ],
        glossaryTerms: ['Hábitat'],
        illustrationKey: 'u3-trans-2',
        artworkSrc: IMG_U3_TRANS_LAS_VEGAS,
        artworkCaption: 'Costa de Santa Elena con redes de pesca y memoria de los Amantes de Sumpa.',
      },
      {
        id: 'u3-trans-3',
        title: 'Valdivia, Machalilla y Chorrera en la Costa',
        character: 'sisa',
        characterLine:
          '¡Estas tres culturas llenaron el litoral de figurillas femeninas, vasijas rojas y botellas ceremoniales de gran belleza!',
        narration:
          'Hacia 3500 a. C. nació Valdivia, nuestra primera sociedad agrícola consolidada, célebre por las pequeñas venus de cerámica. Luego brilló Machalilla (1800–1500 a. C.) en Manabí y Guayas con su cerámica roja característica. Más tarde Chorrera (1500 a. C.–500 d. C.) perfeccionó figuras y botellas silvadoras desde Los Ríos hasta Alausí en la Sierra.',
        keyConcepts: [
          'Valdivia (3500 a. C.): primera sociedad agrícola del Ecuador y sus venus de barro.',
          'Machalilla (1800–1500 a. C.): cerámica roja; Chorrera (1500 a. C.–500 d. C.): gran expansión alfarera.',
        ],
        glossaryTerms: ['Antropomorfa'],
        illustrationKey: 'u3-trans-3',
        artworkSrc: IMG_U3_TRANS_VALDIVIA,
        artworkCaption: 'Venus de Valdivia junto a vasijas rojas de Machalilla y Chorrera.',
        diagramType: 'culturas-tempranas',
        diagramTitle: 'Línea temporal: Las Vegas, Valdivia, Machalilla y Chorrera',
      },
      {
        id: 'u3-trans-4',
        title: 'Rebaños domésticos e intercambio entre aldeas',
        character: 'inti',
        characterLine:
          'Con el paso del tiempo, cultivar la tierra y criar animales permitió producir alimentos variados y cambiarlos con pueblos vecinos.',
        narration:
          'Las aldeas agrícolas aprendieron a cuidar rebaños y animales de corral (como con el tiempo ocurrieron con cabras, vacas y cerdos introducidos o especies locales como cuyes y camélidos), además de cultivar maíz y quinua. Al tener productos distintos según el clima de cada valle, iniciaron rutas de intercambio pacífico entre comunidades.',
        keyConcepts: [
          'Combinar agricultura y domesticación garantizó alimento constante todo el año.',
          'El intercambio de granos y artesanías conectó aldeas de distintas zonas.',
        ],
        glossaryTerms: ['Excedente agrícola'],
        illustrationKey: 'u3-trans-4',
        artworkSrc: IMG_U3_TRANS_REBANOS,
        artworkCaption: 'Cuidado de animales domésticos junto a campos de cultivo.',
      },
      {
        id: 'u3-trans-5',
        title: 'Mientras tanto en el mundo: El fósil de Lucy',
        character: 'killa',
        characterLine:
          'Viajemos a Etiopía en 1974: allí encontraron el esqueleto de Lucy, ¡una antepasada de hace 3,2 millones de años que ya caminaba en dos pies!',
        narration:
          'En noviembre de 1974, en Hadar (Etiopía), el científico Donald Johanson descubrió el 40 % del esqueleto de "Lucy", una Australopithecus afarensis que vivió hace unos 3,2 millones de años. Su cadera y rodillas mostraron que caminaba erguida por la sabana africana, liberando las manos que miles de milenios después permitirían a la humanidad crear herramientas y agricultura.',
        keyConcepts: [
          'Lucy (Hadar, Etiopía, 1974): fósil de 3,2 millones de años hallado por Donald Johanson.',
          'Demostró la marcha erguida en dos pies en la evolución humana.',
        ],
        glossaryTerms: ['Hábitat'],
        illustrationKey: 'u3-trans-5',
        artworkSrc: IMG_LUCY,
        artworkCaption: 'Excavación científica del fósil de Lucy (Australopithecus afarensis) en Etiopía.',
        hotspots: [
          {
            id: 'hs-lucy-esquel',
            label: '40 % del esqueleto',
            x: 50,
            y: 54,
            concept: 'Hallazgo excepcional',
            detail: 'Conservar casi la mitad de los huesos permitió reconstruir su estatura y postura erguida.',
          },
        ],
        quiz: {
          question:
            '¿Cuál de estas culturas del Ecuador es reconocida como la primera sociedad agrícola y creadora de las venus de barro?',
          options: ['Cultura Valdivia', 'Cultura Las Vegas', 'Cultura Chorrera'],
          correctIndex: 0,
          feedbackCorrect:
            '¡Muy bien! Valdivia (3500 a. C.) es nuestra primera sociedad agrícola consolidada y creó las venus de Valdivia.',
          feedbackIncorrect:
            'Recuerda: Las Vegas practicó agricultura incipiente, pero Valdivia fue la primera sociedad agrícola consolidada.',
        },
      },
    ],
  },
  {
    id: 'u3-amazonia',
    unitId: 'u3',
    sectionId: 'espacio',
    chapterTitle: 'Unidad 3 · Ecuador precolombino',
    sectionTitle: 'Los seres humanos en el espacio',
    pages: 'Págs. 68–73',
    dcd: 'CS.3.2.4',
    title: 'Aventura por la selva y los ríos de la Amazonía',
    subtitle: 'Relieve, grandes ríos, cultivos, petróleo y ocho nacionalidades amazónicas',
    summary:
      'Sisa y Killa exploran el Oriente ecuatoriano en cinco paradas: cordilleras y selva, ríos caudalosos, cacao y guayusa, petróleo y pueblos originarios.',
    leadCharacter: 'sisa',
    coverKey: 'cover-u3-amazonia',
    coverImage: '/src/assets/images/cover_u3_amazonia_1797461602941.jpg',
    scenes: [
      {
        id: 'u3-amaz-1',
        title: 'El tesoro verde del Oriente y su relieve',
        character: 'sisa',
        characterLine:
          '¡Bienvenidos a la Región Amazónica! Sus 115 613 km² y 666 912 habitantes guardan la mayor biodiversidad de plantas, aves y felinos del Ecuador.',
        narration:
          'Al este de los Andes se extiende la Región Amazónica u Oriental (115 613 km² y 666 912 habitantes). Su relieve tiene tres zonas: las cordilleras orientales (del Cóndor, Cutucú y Napo Galeras, con volcanes como el Sumaco y el Reventador), el Alto Oriente o Región Subandina (Macas, Archidona, Zamora) y la enorme llanura del Bajo Oriente.',
        keyConcepts: [
          'Superficie de 115 613 km² y 666 912 habitantes, con enorme riqueza de flora y fauna.',
          'Tres zonas de relieve: cordilleras (Cóndor, Cutucú, Napo Galeras), Alto Oriente y Bajo Oriente.',
        ],
        glossaryTerms: ['Hábitat'],
        illustrationKey: 'u3-amaz-1',
        artworkSrc: IMG_AMAZ_FAUNA,
        artworkCaption: 'Fauna amazónica, árboles de cacao y selva biodiversa del Ecuador.',
        diagramType: 'amazonia-rios',
        diagramTitle: 'Relieve y sistemas fluviales de la Amazonía',
        hotspots: [
          {
            id: 'hs-ocelote-1',
            label: 'Ocelote amazónico',
            x: 19,
            y: 72,
            concept: 'Biodiversidad única',
            detail: 'La selva húmeda alberga mamíferos, tucanes y miles de especies vegetales.',
          },
        ],
      },
      {
        id: 'u3-amaz-2',
        title: 'Ríos viajeros: Napo, Pastaza, Santiago y lagunas',
        character: 'killa',
        characterLine:
          'En la selva, los ríos reemplazan a las carreteras: ¡por sus aguas navegan canoas conectando aldeas y llevando vida hacia el Amazonas!',
        narration:
          'La red hidrográfica amazónica forma tres grandes cuencas que desaguan hacia el Amazonas: el río Napo (alimentado por el Coca, Aguarico, Curaray y Yasuní), el río Pastaza (nacido de la unión del Chambo y el Patate, junto al Tigre) y el río Santiago (con el Upano y el Zamora). También brillan lagunas mágicas como Cuyabeno, Lagartococha, Limoncocha, Yanacocha, Lago Agrio y Jatuncocha.',
        keyConcepts: [
          'Tres grandes sistemas fluviales: Napo, Pastaza (y Tigre) y Santiago.',
          'Lagunas amazónicas principales: Cuyabeno, Lagartococha, Limoncocha, Yanacocha, Lago Agrio y Jatuncocha.',
        ],
        glossaryTerms: ['Hábitat'],
        illustrationKey: 'u3-amaz-2',
        artworkSrc: IMG_U3_AMAZ_RIOS,
        artworkCaption: 'Red de los ríos Napo, Pastaza y Santiago rumbo al Amazonas.',
      },
      {
        id: 'u3-amaz-3',
        title: 'Chacras de cacao, yuca y medicina ancestral',
        character: 'sisa',
        characterLine:
          'En sus chacras las familias cultivan yuca, plátano y cacao, y preparan infusiones curativas con plantas sabias como la guayusa.',
        narration:
          'Las comunidades amazónicas practican una agricultura variada de yuca, plátano verde, café, vainilla y cacao fino, pesca artesanal de pirañas y aprovechan recursos madereros como cedro, laurel, puca, caspi, chisputocota, capirona, guayacán y tagua (aunque la tala excesiva de árboles es un problema de la región). También conservan la medicina ancestral basada en plantas del bosque como la guayusa, la ayahuasca y extractos tradicionales como el curare.',
        keyConcepts: [
          'Productos agrícolas clave: yuca, plátano verde, cacao, café y vainilla; medicina con guayusa.',
          'Maderas aprovechadas: cedro, laurel, puca, caspi, chisputocota, capirona, guayacán y tagua (la tala es un problema regional).',
        ],
        glossaryTerms: ['Conuco', 'Fértil'],
        illustrationKey: 'u3-amaz-3',
        artworkSrc: IMG_U3_AMAZ_CHACRAS,
        artworkCaption: 'Cultivo de cacao y plantas medicinales bajo el dosel amazónico.',
      },
      {
        id: 'u3-amaz-4',
        title: 'Bloques petroleros: riqueza y desafío ambiental',
        character: 'inti',
        characterLine:
          'Aunque la selva es hogar de cultivos y pesca, hoy la actividad económica más grande del Oriente es extraer petróleo del subsuelo.',
        narration:
          'En el subsuelo amazónico se descubrieron importantes reservas de crudo organizadas en bloques petroleros. En ellos figuran, entre otras, Petroamazonas, Petrooriental, Andes Petroleum, Agip Oil, Repsol, Enap Sipetrol, Pacipetrol, Orion y Tecpecuador, además de consorcios como Pegaso y Petrosud-Petroriva. Esta actividad aporta grandes recursos al país, pero exige tecnología limpia y vigilancia ciudadana para evitar derrames.',
        keyConcepts: [
          'La extracción de petróleo es la principal fuente económica actual de la Amazonía.',
          'Operan empresas y consorcios como Petroamazonas, Petrooriental, Andes Petroleum, Agip Oil, Repsol, Enap Sipetrol, Pacipetrol, Orion, Tecpecuador, Pegaso y Petrosud-Petroriva.',
        ],
        glossaryTerms: ['Hábitat'],
        illustrationKey: 'u3-amaz-4',
        artworkSrc: IMG_U3_AMAZ_PETROLEO,
        artworkCaption: 'Convivencia tensa entre infraestructura petrolera y selva tropical.',
      },
      {
        id: 'u3-amaz-5',
        title: 'Ocho pueblos guardianes de la selva',
        character: 'sisa',
        characterLine:
          'En la Amazonía ecuatoriana suenan muchos idiomas distintos: ¡cada pueblo defiende su lengua, su música y su territorio!',
        narration:
          'El Oriente es hogar de ocho pueblos indígenas: los Siona y Secoya (hablan paicoca), Cofán (a’inagae), Shuar (shuar chicham, numerosos en Morona Santiago y Zamora Chinchipe), Achuar, Záparo (cuya lengua ancestral necesita urgente protección), Quichuas del Napo y Pastaza (unos 60 000 habitantes) y Huaorani (wao terero), entre quienes viven grupos aislados como los llamados "pies colorados".',
        keyConcepts: [
          'Ocho nacionalidades amazónicas: Siona, Secoya, Cofán, Shuar, Achuar, Záparo, Quichuas y Huaorani.',
          'Cada pueblo posee lengua propia, tradiciones y cuidado territorial.',
        ],
        glossaryTerms: ['Interculturalidad'],
        illustrationKey: 'u3-amaz-5',
        artworkSrc: IMG_U3_AMAZ_PUEBLOS,
        artworkCaption: 'Encuentro respetuoso de representantes de las culturas amazónicas.',
        quiz: {
          question:
            '¿Cuál es la actividad económica que hoy genera mayor volumen de extracción e ingresos en la Región Amazónica, exigiendo gran cuidado ambiental?',
          options: [
            'La extracción de petróleo',
            'La pesca de bacalao oceánico',
            'La construcción de molinos de viento nevados',
          ],
          correctIndex: 0,
          feedbackCorrect:
            '¡Correcto! La extracción de petróleo es la principal actividad económica actual y requiere cuidar rigurosamente la selva.',
          feedbackIncorrect:
            'Pista: observa el mapa de bloques económicos en la página 71 del libro.',
        },
      },
    ],
  },
  {
    id: 'u3-galapagos',
    unitId: 'u3',
    sectionId: 'espacio',
    chapterTitle: 'Unidad 3 · Ecuador precolombino',
    sectionTitle: 'Los seres humanos en el espacio',
    pages: 'Págs. 74–77',
    dcd: 'CS.3.2.4',
    title: 'Las islas encantadas de fuego y mar',
    subtitle: 'Volcanes de Galápagos, laguna El Junco, turismo y artes de pesca',
    summary:
      'Exploramos el archipiélago en cinco momentos: su nacimiento volcánico, la laguna El Junco, el turismo, la Ley Especial y la pesca artesanal.',
    leadCharacter: 'killa',
    coverKey: 'cover-u3-galapagos',
    coverImage: '/src/assets/images/cover_u3_galapagos_1797461602556.jpg',
    scenes: [
      {
        id: 'u3-gal-1',
        title: 'Volcanes que emergieron del Pacífico',
        character: 'killa',
        characterLine:
          '¡Estas islas nunca estuvieron pegadas al continente! Nacieron hace millones de años cuando volcanes submarinos arrojaron lava hasta salir del mar.',
        narration:
          'La Región Insular o Galápagos cubre 7880 km² en el océano Pacífico, a casi mil kilómetros de la costa, y tiene 26 640 habitantes. Está integrada por 13 islas mayores (como Isabela, Santa Cruz, Fernandina, Santiago, San Cristóbal y Floreana, de 172 km²), 6 islas menores y 42 islotes volcánicos llenos de cráteres y playas de arena clara y roca negra.',
        keyConcepts: [
          'Archipiélago volcánico de 7880 km² y 26 640 habitantes: 13 islas mayores, 6 menores y 42 islotes.',
          'Entre sus islas principales destacan Isabela, Santa Cruz, Fernandina, Santiago, San Cristóbal y Floreana (172 km²).',
        ],
        glossaryTerms: ['Archipiélago'],
        illustrationKey: 'u3-gal-1',
        artworkSrc: IMG_U3_VOLCANES_GAL,
        artworkCaption: 'Volcán isleño emergiendo del océano Pacífico rodeado de islotes.',
        diagramType: 'galapagos-islas',
        diagramTitle: 'Ficha geográfica de la Región Insular',
      },
      {
        id: 'u3-gal-2',
        title: 'Volcán Wolf y la única laguna de agua dulce',
        character: 'killa',
        characterLine:
          '¿Sabías que en todo Galápagos casi no hay ríos? ¡El único reservorio natural de agua dulce es la laguna El Junco en San Cristóbal!',
        narration:
          'Los volcanes más altos están en el oeste: el volcán Wolf (1707 m) y Cerro Azul (1640 m) en Isabela, y el volcán Fernandina (1476 m). En la isla San Cristóbal brilla la laguna El Junco en el cráter de un antiguo volcán: es la única fuente natural permanente de agua dulce del archipiélago y hogar de aves, tortugas marinas y mantarrayas en sus costas.',
        keyConcepts: [
          'Elevaciones mayores: volcán Wolf (1707 m), Cerro Azul (1640 m) y Fernandina (1476 m).',
          'La laguna El Junco en San Cristóbal es la única fuente natural de agua dulce.',
        ],
        glossaryTerms: ['Archipiélago', 'Hábitat'],
        illustrationKey: 'u3-gal-2',
        artworkSrc: IMG_GAL_MARINA,
        artworkCaption: 'Laguna El Junco en San Cristóbal junto a botes, tortugas marinas y mantarrayas.',
        hotspots: [
          {
            id: 'hs-el-junco',
            label: 'Laguna El Junco',
            x: 24,
            y: 34,
            concept: 'Única agua dulce',
            detail: 'Se alimenta de las garúas y lluvias en lo alto de la isla San Cristóbal.',
          },
        ],
      },
      {
        id: 'u3-gal-3',
        title: 'Turismo sostenible y cultivos de altura',
        character: 'sisa',
        characterLine:
          'El suelo volcánico no permite grandes plantaciones, así que la gente vive sobre todo del turismo y de pequeños huertos en las zonas altas.',
        narration:
          'El turismo ecológico es la principal actividad económica de Galápagos: viajeros de todo el mundo llegan a observar iguanas, piqueros y lobos marinos. En las partes altas y húmedas de las islas habitadas se cultiva de manera artesanal caña de azúcar, café, algodón y frutas, y se cría ganado vacuno.',
        keyConcepts: [
          'El turismo de naturaleza es la mayor fuente de trabajo en Galápagos.',
          'En zonas altas se cultiva café, caña, algodón y se cría ganado en pequeña escala.',
        ],
        glossaryTerms: ['Archipiélago'],
        illustrationKey: 'u3-gal-3',
        artworkSrc: IMG_U3_GAL_TURISMO,
        artworkCaption: 'Embarcación turística y cafetales en las laderas húmedas de las islas.',
      },
      {
        id: 'u3-gal-4',
        title: 'La Ley Especial de Galápagos de 1998',
        character: 'sisa',
        characterLine:
          'Para que no desaparezcan los tiburones ni las tortugas marinas, la ley puso reglas estrictas sobre qué se puede pescar y en qué temporada.',
        narration:
          'La Ley Especial de Galápagos (1998) creó la Reserva Marina y permite capturar únicamente especies autorizadas como bacalao, atún o albacora, y langosta o pepino de mar solo durante períodos de veda controlada. Queda totalmente prohibido cazar o capturar tiburones, mantarrayas, ballenas y tortugas marinas.',
        keyConcepts: [
          'Ley Especial de 1998: autoriza pesca artesanal regulada con períodos de veda.',
          'Prohibición estricta de pescar tiburones, mantarrayas y tortugas marinas.',
        ],
        glossaryTerms: ['Hábitat', 'Archipiélago'],
        illustrationKey: 'u3-gal-4',
        artworkSrc: IMG_U3_GAL_LEY,
        artworkCaption: 'Zona marina protegida donde viven libres tortugas y tiburones.',
      },
      {
        id: 'u3-gal-5',
        title: 'Artes de pesca artesanales permitidas',
        character: 'inti',
        characterLine:
          'Nada de enormes redes industriales que arrasen el fondo marino: ¡en Galápagos solo se usan artes artesanales selectivas!',
        narration:
          'Los pescadores con licencia —hasta 2013 se registraban 1092 pescadores artesanales y 61 botes con licencia— únicamente pueden emplear herramientas selectivas que evitan atrapar especies prohibidas: troleo, caña de pescar, empate o línea de mano, atarraya circular, chinchorro costero, red lisera y vara hawaiana para langosta. Así el mar sigue lleno de vida para las futuras generaciones.',
        keyConcepts: [
          'Hasta 2013: 1092 pescadores artesanales y 61 botes con licencia en Galápagos.',
          'Artes permitidas: troleo, caña, empate, atarraya, chinchorro, red lisera y vara hawaiana.',
        ],
        glossaryTerms: ['Archipiélago'],
        illustrationKey: 'u3-gal-5',
        artworkSrc: IMG_U3_GAL_PESCA,
        artworkCaption: 'Pescador artesanal con caña y red manual cuidando el mar insular.',
        quiz: {
          question:
            '¿Cuál es la única fuente natural de agua dulce que existe en todo el archipiélago de Galápagos?',
          options: [
            'La laguna El Junco en la isla San Cristóbal',
            'El río Pastaza en la isla Isabela',
            'El cráter ardiente del volcán Fernandina',
          ],
          correctIndex: 0,
          feedbackCorrect:
            '¡Excelente memoria! La laguna El Junco, ubicada en San Cristóbal, es la única fuente natural de agua dulce.',
          feedbackIncorrect:
            'Revisa la escena 2: está en la isla San Cristóbal y se llama El Junco.',
        },
      },
    ],
  },
  {
    id: 'u3-areas-protegidas',
    unitId: 'u3',
    sectionId: 'convivencia',
    chapterTitle: 'Unidad 3 · Ecuador precolombino',
    sectionTitle: 'La convivencia',
    pages: 'Págs. 78–80',
    dcd: 'CS.3.3.3',
    title: 'Los guardianes del 20 % del Ecuador',
    subtitle: 'MAE, reservas ecológicas, parques nacionales, Puyango, El Cóndor y Charles Darwin',
    summary:
      'Recorremos las categorías de áreas protegidas del Ecuador en cinco visitas: desde el 20 % del país bajo ley hasta los troncos de piedra de Puyango.',
    leadCharacter: 'sisa',
    coverKey: 'cover-u3-areas',
    coverImage: '/src/assets/images/cover_u3_areas_1797461604181.jpg',
    scenes: [
      {
        id: 'u3-area-1',
        title: '¿Qué protege el Ministerio del Ambiente?',
        character: 'sisa',
        characterLine:
          'Imagina guardar en un cofre legal una quinta parte de todo nuestro territorio: ¡cerca del 20 % del Ecuador está protegido por ley!',
        narration:
          'El Ministerio del Ambiente (MAE) define un área protegida como un espacio geográfico reconocido y gestionado mediante leyes para conservar la naturaleza, sus fuentes de agua y su cultura. Abarcan cerca del 20 % del país y benefician tanto a comunidades campesinas como a las ciudades con agua limpia y turismo responsable.',
        keyConcepts: [
          'Cerca del 20 % del territorio ecuatoriano forma parte del sistema de áreas protegidas.',
          'Garantizan agua limpia, biodiversidad y recreación educativa.',
        ],
        glossaryTerms: ['Hábitat'],
        illustrationKey: 'u3-area-1',
        artworkSrc: IMG_U3_AREA_MAE,
        artworkCaption: 'Indicador del 20 % del territorio ecuatoriano conservado por el MAE.',
        diagramType: 'areas-protegidas',
        diagramTitle: 'Categorías de áreas protegidas en Ecuador',
      },
      {
        id: 'u3-area-2',
        title: 'Reservas ecológicas y osos de anteojos',
        character: 'killa',
        characterLine:
          'En lugares como Cotacachi-Cayapas, Antisana o Cayambe-Coca, el objetivo es recuperar bosques dañados y cuidar animales únicos.',
        narration:
          'Una Reserva ecológica protege grandes extensiones de naturaleza y busca restaurar ecosistemas afectados para preservar la fauna silvestre, como el oso de anteojos y el cóndor andino. Ejemplos emblemáticos son Cotacachi-Cayapas, Antisana, Cayambe-Coca, Los Ilinizas, El Ángel y Manglares Cayapas Mataje.',
        keyConcepts: [
          'Reserva ecológica: conserva y recupera ecosistemas con especies amenazadas.',
          'Ejemplos: Cotacachi-Cayapas, Antisana, Cayambe-Coca y Manglares Cayapas Mataje.',
        ],
        glossaryTerms: ['Hábitat'],
        illustrationKey: 'u3-area-2',
        artworkSrc: IMG_U3_AREA_OSO,
        artworkCaption: 'Oso de anteojos protegido en bosques nublados de reserva ecológica.',
      },
      {
        id: 'u3-area-3',
        title: 'Bosques protectores y parques nacionales',
        character: 'amaru',
        characterLine:
          'Desde las lagunas heladas del Cajas hasta la selva profunda del Yasuní, ¡los parques nacionales guardan paisajes irrepetibles!',
        narration:
          'Mientras un Bosque protector resguarda toda la vegetación y agua impidiendo la tala destructiva, un Parque Nacional conserva muestras representativas de la geografía y vida del Ecuador: Yasuní en la Amazonía, Sangay y Cotopaxi entre volcanes nevados, El Cajas con cientos de lagunas, Machalilla en la costa y Llanganates.',
        keyConcepts: [
          'Bosque protector: prohíbe el deterioro de bosques, cuencas y fauna.',
          'Parques nacionales clave: Yasuní, Sangay, El Cajas, Cotopaxi y Machalilla.',
        ],
        glossaryTerms: ['Hábitat'],
        illustrationKey: 'u3-area-3',
        artworkSrc: IMG_U3_AREA_PARQUES,
        artworkCaption: 'Paisaje conjunto de volcán nevado Sangay y selva del Parque Yasuní.',
      },
      {
        id: 'u3-area-4',
        title: 'Bosque petrificado de Puyango: madera hecha piedra',
        character: 'killa',
        characterLine:
          '¡Ven a El Oro y Loja! Aquí caminamos junto a gigantescos troncos que se convirtieron en piedra sólida hace cien millones de años.',
        narration:
          'Único en el país y tesoro mundial, el Bosque petrificado de Puyango conserva enormes troncos de antiguos árboles (relacionados con madera del tipo Putumayo) cubiertos por ceniza volcánica hace unos cien millones de años hasta fosilizarse en roca. Caminar entre ellos permite estudiar cómo era la Tierra prehistórica junto a osos y aves actuales.',
        keyConcepts: [
          'Puyango conserva troncos fosilizados de aproximadamente 100 millones de años.',
          'Es una joya paleontológica y natural compartida entre El Oro y Loja.',
        ],
        glossaryTerms: ['Hábitat'],
        illustrationKey: 'u3-area-4',
        artworkSrc: IMG_PUYANGO,
        artworkCaption: 'Estudiantes observando troncos fosilizados de cien millones de años en Puyango.',
        hotspots: [
          {
            id: 'hs-tronco-puyango',
            label: 'Tronco petrificado',
            x: 42,
            y: 68,
            concept: '100 millones de años',
            detail: 'Los minerales reemplazaron lentamente cada fibra de madera hasta volverla piedra.',
          },
        ],
      },
      {
        id: 'u3-area-5',
        title: 'Refugios, Parque El Cóndor y Estación Darwin',
        character: 'sisa',
        characterLine:
          'La naturaleza no conoce fronteras: por eso Ecuador y Perú crearon un parque por la paz y las islas tienen un gran laboratorio científico.',
        narration:
          'Completan la red tres figuras clave: el Refugio de vida silvestre (como Isla Santa Clara o Pasochoa) para especies residentes o migratorias; el Parque binacional El Cóndor en la frontera entre Ecuador y Perú como símbolo de paz y conservación; y las Estaciones científicas como la Charles Darwin en Galápagos, dedicada a investigar clima, flora y fauna.',
        keyConcepts: [
          'Refugios de vida silvestre cuidan aves y mamíferos residentes y migratorios.',
          'Parque binacional El Cóndor (paz Ecuador-Perú) y Estación científica Charles Darwin.',
        ],
        glossaryTerms: ['Archipiélago', 'Hábitat'],
        illustrationKey: 'u3-area-5',
        artworkSrc: IMG_U3_AREA_CONDOR,
        artworkCaption: 'Banderas de paz binacional en El Cóndor y laboratorio Charles Darwin.',
        quiz: {
          question:
            '¿Qué área protegida del Ecuador conserva troncos de árboles convertidos en piedra hace unos cien millones de años?',
          options: [
            'El Bosque petrificado de Puyango',
            'La Estación científica Charles Darwin',
            'El Parque binacional El Cóndor',
          ],
          correctIndex: 0,
          feedbackCorrect:
            '¡Así es! El Bosque petrificado de Puyango es el único bosque fosilizado del país y un tesoro paleontológico.',
          feedbackIncorrect:
            'Pista: "petrificado" significa convertido en piedra; está en el suroeste del Ecuador.',
        },
      },
    ],
  },
];
