import { TopicStory } from '../types/curriculum';

const IMG_REAL_ALTO = '/src/assets/images/scene_valdivia_real_alto_1797460151642.jpg';
const IMG_VOLC_CER = '/src/assets/images/story_volcanes_ceramica_1797459651396.jpg';
const IMG_COTOPAXI_PREV = '/src/assets/images/scene_cotopaxi_prevencion_1797460154518.jpg';
const IMG_U4_NOM_ALDEAS = '/src/assets/images/scene_u4_nom1_aldeas_1797462200629.jpg';
const IMG_U4_NOM_TRUEQUE = '/src/assets/images/scene_u4_nom5_trueque_spondylus_1797462201200.jpg';
const IMG_U4_NOM_CUENCAS = '/src/assets/images/scene_u4_nom2_cuencas_corrientes_1797463631337.jpg';
const IMG_U4_NOM_MAIZ_SILOS = '/src/assets/images/scene_u4_nom4_maiz_metates_silos_1797463631585.jpg';
const IMG_U4_CER_CESTAS = '/src/assets/images/scene_u4_cer1_cestas_barro_1797464241406.jpg';
const IMG_U4_CER_LITORAL = '/src/assets/images/scene_u4_cer4_litoral_estilos_1797464428394.jpg';
const IMG_U4_CER_SIERRA_ORIENTE = '/src/assets/images/scene_u4_cer5_sierra_oriente_1797464427831.jpg';
const IMG_U4_SOC_OFICIOS = '/src/assets/images/scene_u4_soc1_oficios_chamanes_1797464427757.jpg';
const IMG_U4_CER_HORNOS = '/src/assets/images/scene_u4_cer2_hornos_brunido_1797497012400.jpg';
const IMG_U4_SOC_PUJILI = '/src/assets/images/scene_u4_soc2_pujili_quito_1797497012330.jpg';
const IMG_U4_SOC_TEJIDO = '/src/assets/images/scene_u4_soc3_nacimiento_tejido_1797497011956.jpg';
const IMG_U4_SOC_FIBRAS = '/src/assets/images/scene_u4_soc4_fibras_textiles_1797497013808.jpg';
const IMG_U4_SOC_VICUS = '/src/assets/images/scene_u4_soc5_vicus_peru_1797497016218.jpg';
const IMG_U4_VOL_CORDILLERAS = '/src/assets/images/scene_u4_vol1_cordilleras_volcanes_1797497014558.jpg';
const IMG_U4_VOL_CUENCAS = '/src/assets/images/scene_u4_vol2_cuencas_al_mar_1797497097498.jpg';
const IMG_U4_VOL_PISOS = '/src/assets/images/scene_u4_vol3_pisos_el_nino_1797497096041.jpg';
const IMG_U4_VOL_ALBERGUE = '/src/assets/images/scene_u4_vol5_plan_albergue_1797497097039.jpg';
const IMG_U4_CUID_FRAGILES = '/src/assets/images/scene_u4_cuid1_ecosistemas_fragiles_1797497097592.jpg';
const IMG_U4_CUID_TALA = '/src/assets/images/scene_u4_cuid2_tala_ciudad_1797497099462.jpg';
const IMG_U4_CUID_PETROLEO = '/src/assets/images/scene_u4_cuid3_petroleo_amazonia_1797497098665.jpg';
const IMG_U4_CUID_GALAPAGOS = '/src/assets/images/scene_u4_cuid4_galapagos_tiburones_1797498078421.jpg';
const IMG_U4_CUID_VISITANTE = '/src/assets/images/scene_u4_cuid5_buen_visitante_1797498078123.jpg';

export const UNIT4_STORIES: TopicStory[] = [
  {
    id: 'u4-nomadismo-valdivia',
    unitId: 'u4',
    sectionId: 'historia',
    chapterTitle: 'Unidad 4 · Conociendo mi país',
    sectionTitle: 'Historia e identidad',
    pages: 'Págs. 84–87',
    dcd: 'CS.3.1.2',
    title: 'La aldea de Real Alto y las conchas viajeras',
    subtitle: 'Sedentarismo, geografía propicia, Real Alto, maíz de 8 hileras y trueque',
    summary:
      'Amaru explora en cinco capítulos cómo surgieron las casas fijas, por qué Real Alto brilló en Santa Elena y cómo nació el trueque con concha Spondylus.',
    leadCharacter: 'amaru',
    coverKey: 'cover-u4-nomadismo',
    coverImage: '/src/assets/images/cover_u4_real_alto_1797462198323.jpg',
    scenes: [
      {
        id: 'u4-nom-1',
        title: 'Casas duraderas y vida en aldea',
        character: 'amaru',
        characterLine:
          'Cuando ya no había que mudarse cada estación, las familias levantaron casas resistentes y empezaron a vivir juntas en comunidad.',
        narration:
          'Pasar del nomadismo al sedentarismo significó construir viviendas firmes, criar animales cerca del hogar y organizar trabajos compartidos. Con alimento constante durante todo el año, creció la población y surgieron las primeras aldeas estables.',
        keyConcepts: [
          'El sedentarismo trajo viviendas fijas, crianza de animales y aumento poblacional.',
          'Las aldeas permitieron planificar siembras y proteger a las familias.',
        ],
        glossaryTerms: ['Hábitat'],
        illustrationKey: 'u4-nom-1',
        artworkSrc: IMG_U4_NOM_ALDEAS,
        artworkCaption: 'Aldea sedentaria con chozas firmes rodeadas de cultivos.',
      },
      {
        id: 'u4-nom-2',
        title: 'Geografía fértil entre cuencas y corrientes',
        character: 'killa',
        characterLine:
          'La cordillera de los Andes, las cuencas del Guayas y Amazónica y dos corrientes marinas convirtieron al Ecuador en un jardín natural.',
        narration:
          'Nuestro país ofrecía condiciones excepcionales para asentarse: la cordillera de los Andes divide las lluvias hacia las grandes cuencas del Guayas y Amazónica, mientras las corrientes oceánicas de Humboldt (fría) y El Niño (cálida) crean climas ideales. En el mapa de la península de Santa Elena destacan Loma Alta, Real Alto y Las Vegas como sitios clave de la zona de la cultura Valdivia.',
        keyConcepts: [
          'Cuencas del Guayas y Amazónica, y corrientes de Humboldt y El Niño regulan el clima.',
          'En la península de Santa Elena destacan Loma Alta, Real Alto y Las Vegas (zona Valdivia).',
        ],
        glossaryTerms: ['Fértil'],
        illustrationKey: 'u4-nom-2',
        artworkSrc: IMG_U4_NOM_CUENCAS,
        artworkCaption: 'Cordillera andina junto a las corrientes marinas de Humboldt y El Niño.',
      },
      {
        id: 'u4-nom-3',
        title: 'Real Alto: casas elípticas y plaza matriarcal',
        character: 'amaru',
        characterLine:
          '¡Bienvenidos a Real Alto en Santa Elena! Aquí vivían cerca de mil personas en ciento veinte casas ovaladas alrededor de una gran plaza.',
        narration:
          'En el valle de Chanduy, la Cultura Valdivia levantó el poblado de Real Alto (4500–2000 a. C.) con alrededor de 120 viviendas elípticas de bahareque y techo vegetal. En su plaza central existía un montículo ceremonial y un osario donde se honró especialmente a una mujer líder, señal de prestigio femenino en la comunidad.',
        keyConcepts: [
          'Real Alto (Chanduy, Santa Elena): ~120 casas elípticas alrededor de una plaza central.',
          'Su osario ceremonial muestra la importancia del liderazgo femenino en Valdivia.',
        ],
        glossaryTerms: ['Fértil', 'Concha Spondylus'],
        illustrationKey: 'u4-nom-3',
        artworkSrc: IMG_REAL_ALTO,
        artworkCaption: 'Vida cotidiana en Real Alto: casas elípticas, metate y conchas Spondylus.',
        diagramType: 'sedentarismo-trueque',
        diagramTitle: 'Del sedentarismo en Real Alto al trueque',
        hotspots: [
          {
            id: 'hs-real-alto-casas',
            label: 'Casas elípticas',
            x: 34,
            y: 44,
            concept: 'Urbanismo temprano',
            detail: 'Alrededor de 1000 habitantes compartían plazas ceremoniales y áreas de cultivo.',
          },
        ],
      },
      {
        id: 'u4-nom-4',
        title: 'Maíz de ocho hileras, metates y silos',
        character: 'sisa',
        characterLine:
          'Mira cómo molían el maíz ecuatoriano de ocho hileras en piedras metates y guardaban los granos en pozos bajo tierra.',
        narration:
          'En Real Alto cultivaban un maíz propio de ocho hileras junto con fréjol, ají, maní, zapallo, papa china y achira. Para preparar harinas usaban piedras planas llamadas metates con manos de moler, y almacenaban la reserva en pozos subterráneos sellados para enfrentar épocas secas.',
        keyConcepts: [
          'Cultivo de maíz de 8 hileras, fréjol, ají, maní, zapallo y achira.',
          'Metates para moler granos y pozos subterráneos para conservar alimentos.',
        ],
        glossaryTerms: ['Metate'],
        illustrationKey: 'u4-nom-4',
        artworkSrc: IMG_U4_NOM_MAIZ_SILOS,
        artworkCaption: 'Molienda de maíz sobre metate de piedra y pozos de almacenamiento.',
      },
      {
        id: 'u4-nom-5',
        title: 'Excedentes, urbanismo y trueque con Spondylus',
        character: 'sisa',
        characterLine:
          'Cuando sobró maíz en los graneros, ¡empezó el trueque entre regiones usando semillas de cacao y valiosas conchas Spondylus!',
        narration:
          'Producir más comida de la que consumían generó el excedente agrícola. Surgieron graneros comunales, cruces de caminos convertidos en centros poblados y el intercambio directo llamado trueque: las conchas rojas Spondylus del mar y las semillas de cacao funcionaron como valiosos medios de intercambio por productos de la Sierra y Amazonía.',
        keyConcepts: [
          'Excedente agrícola: cosecha sobrante que permite guardar reservas y comerciar.',
          'Trueque: intercambio usando conchas Spondylus y cacao como bienes valiosos.',
        ],
        glossaryTerms: ['Excedente agrícola', 'Concha Spondylus'],
        illustrationKey: 'u4-nom-5',
        artworkSrc: IMG_U4_NOM_TRUEQUE,
        artworkCaption: 'Intercambio por trueque entre concha Spondylus marina y cacao.',
        quiz: {
          question:
            '¿Qué elementos naturales utilizaban los pueblos antiguos del Ecuador como valor especial en el trueque?',
          options: [
            'Conchas Spondylus y semillas de cacao',
            'Monedas de papel impresas',
            'Fragmentos de hielo de los glaciares',
          ],
          correctIndex: 0,
          feedbackCorrect:
            '¡Exacto! Las conchas Spondylus y las semillas de cacao eran apreciadísimas para el intercambio entre regiones.',
          feedbackIncorrect:
            'Recuerda la escena 5: buscaban productos naturales valiosos del mar cálido y de las huertas tropicales.',
        },
      },
    ],
  },
  {
    id: 'u4-ceramica',
    unitId: 'u4',
    sectionId: 'historia',
    chapterTitle: 'Unidad 4 · Conociendo mi país',
    sectionTitle: 'Historia e identidad',
    pages: 'Págs. 88–90',
    dcd: 'CS.3.1.2',
    title: 'Barro, fuego y arte en seis culturas',
    subtitle: 'Origen de la cerámica, bruñido, usos cotidianos y tradiciones por región',
    summary:
      'Seguimos paso a paso el nacimiento de la alfarería en cinco escenas: desde cestas recubiertas de barro hasta las seis grandes culturas cerámicas.',
    leadCharacter: 'amaru',
    coverKey: 'cover-u4-ceramica',
    coverImage: '/src/assets/images/cover_u4_ceramica_1797462201052.jpg',
    scenes: [
      {
        id: 'u4-cer-1',
        title: 'De cestas y zapallos al barro cocido',
        character: 'amaru',
        characterLine:
          'Antes usaban canastas tejidas y mates de zapallo, pero ¡el agua se filtraba! Al recubrir cestos con arcilla y acercarlos al fuego, nació la cerámica.',
        narration:
          'Los primeros pobladores necesitaban recipientes resistentes al calor y al agua. Al notar que la arcilla húmeda puesta sobre el fuego se endurecía como piedra, empezaron a moldear vasijas directas de barro, dejando atrás las frágiles cestas y cáscaras vegetales.',
        keyConcepts: [
          'Cestas y zapallos precedieron a los recipientes impermeables de arcilla.',
          'El calor del fuego transformó el barro blando en cerámica dura.',
        ],
        glossaryTerms: ['Bruñido'],
        illustrationKey: 'u4-cer-1',
        artworkSrc: IMG_U4_CER_CESTAS,
        artworkCaption: 'Transición de canastas tejidas hacia ollas de barro endurecidas al fuego.',
      },
      {
        id: 'u4-cer-2',
        title: 'Hornos cerrados y el secreto del bruñido',
        character: 'sisa',
        characterLine:
          '¿Cómo lograban que no escapara ni una gota de agua? ¡Frotando la arcilla seca con una piedra lisa de río antes de hornearla!',
        narration:
          'Para cocer mejor sus piezas usaron fogatas abiertas con aventadores de aire y hornos cerrados sin oxígeno que daban un elegante color negro ahumado. Además inventaron el bruñido: pulir pacientemente la pieza seca con una piedra dura para cerrar los poros y darle brillo natural.',
        keyConcepts: [
          'Hornos cerrados producían cerámica negra; las fogatas con aventadores daban tonos rojizos.',
          'El bruñido cerraba los poros del barro al alisarlo con una piedra antes de la cocción.',
        ],
        glossaryTerms: ['Bruñido'],
        illustrationKey: 'u4-cer-2',
        artworkSrc: IMG_U4_CER_HORNOS,
        artworkCaption: 'Horno de barro abovedado y piedra de río bruñendo cerámica negra.',
      },
      {
        id: 'u4-cer-3',
        title: 'Guardar agua, cocinar y crear figuras humanas',
        character: 'amaru',
        characterLine:
          '¡La cerámica mejoró la alimentación! Ya podían hervir granos, guardar agua lejos del río y modelar figuras llenas de simbolismo.',
        narration:
          'Tener ollas resistentes permitió almacenar agua limpia en casa, conservar semillas secas y preparar sopas nutritivas con carnes y granos. Al mismo tiempo nacieron piezas antropomorfas (con forma humana) y zoomorfas (de animales), decoradas con pigmentos minerales o incisiones.',
        keyConcepts: [
          'Permitió hervir alimentos, almacenar granos y conservar agua potable.',
          'Crearon figuras antropomorfas y zoomorfas ligadas a rituales de fertilidad.',
        ],
        glossaryTerms: ['Antropomorfa', 'Bruñido'],
        illustrationKey: 'u4-cer-3',
        artworkSrc: IMG_VOLC_CER,
        artworkCaption: 'Artesana ecuatoriana moldeando figurillas antropomorfas y ollas bruñidas.',
        diagramType: 'ceramica-regiones',
        diagramTitle: 'Mapa de las 6 culturas cerámicas del Ecuador',
        hotspots: [
          {
            id: 'hs-antropomorfa-3',
            label: 'Figura antropomorfa',
            x: 75,
            y: 64,
            concept: 'Arte y fertilidad',
            detail: 'Las esculturas con rostro humano simbolizaban vida y gratitud por las cosechas.',
          },
        ],
      },
      {
        id: 'u4-cer-4',
        title: 'Estilos del Litoral: Valdivia, Machalilla y Chorrera',
        character: 'killa',
        characterLine:
          'En la Costa puedes reconocer cada cultura con solo mirar los ojos y colores de sus vasijas.',
        narration:
          'En el Litoral destacaron tres tradiciones: Valdivia cubría sus figuras con polvo rojo de óxido de hierro; Machalilla diseñó botellas con asa de estribo, engobe rojo (una capa de arcilla coloreada sobre la pieza) y rostros de ojos rasgados en forma de "grano de café" (mientras en la Sierra Cotocollao usaba engobe rojo o gris muy pulido); y Chorrera fabricó figuras huecas moldeadas en dos mitades con cabezas amplias y colores brillantes.',
        keyConcepts: [
          'Valdivia: figurillas con óxido de hierro rojo; Chorrera: figuras moldeadas en dos mitades.',
          'Engobe: capa de arcilla coloreada; Machalilla usó engobe rojo y ojos "grano de café", y Cotocollao engobe rojo o gris muy pulido.',
        ],
        glossaryTerms: ['Antropomorfa', 'Engobe'],
        illustrationKey: 'u4-cer-4',
        artworkSrc: IMG_U4_CER_LITORAL,
        artworkCaption: 'Tres vasijas costeras comparando los rasgos de Valdivia, Machalilla y Chorrera.',
      },
      {
        id: 'u4-cer-5',
        title: 'Sierra y Amazonía: Cotocollao, Cerro Narrío y Pastaza',
        character: 'sisa',
        characterLine:
          '¡En los Andes y la selva también hubo grandes maestros! Desde la piedra pómez de Quito hasta los cuencos finos del río Pastaza.',
        narration:
          'En la Sierra brillaron Cotocollao (al norte de Quito, que mezclaba piedra pómez molida y hacía asas de estribo) y Cerro Narrío en Cañar (gran puente comercial entre Costa, Sierra y Oriente desde ~2850 a. C.). En la Amazonía destacó la cultura Pastaza con cuencos negros y cafés de base curva decorados con puntos e incisiones.',
        keyConcepts: [
          'Cotocollao (Quito): uso de piedra pómez molida; Cerro Narrío (Cañar): centro comercial interregional.',
          'Pastaza (Amazonía): cuencos curvos oscuros con punteado fino.',
        ],
        glossaryTerms: ['Bruñido'],
        illustrationKey: 'u4-cer-5',
        artworkSrc: IMG_U4_CER_SIERRA_ORIENTE,
        artworkCaption: 'Vasijas características de Cotocollao, Cerro Narrío y Pastaza.',
        quiz: {
          question:
            '¿Qué cultura cerámica de la Sierra se ubicó en Cañar y sirvió como puente comercial entre Costa, Sierra y Amazonía?',
          options: ['Cerro Narrío', 'Machalilla', 'Pastaza'],
          correctIndex: 0,
          feedbackCorrect:
            '¡Correcto! Cerro Narrío conectó el comercio entre las tres regiones continentales del Ecuador.',
          feedbackIncorrect:
            'Pista: estuvo en la provincia de Cañar, en la Región Interandina.',
        },
      },
    ],
  },
  {
    id: 'u4-sociedades-textil',
    unitId: 'u4',
    sectionId: 'historia',
    chapterTitle: 'Unidad 4 · Conociendo mi país',
    sectionTitle: 'Historia e identidad',
    pages: 'Págs. 91–94',
    dcd: 'CS.3.1.2',
    title: 'Oficios, textiles y el eco de los Andes',
    subtitle: 'Especialización, Pujilí, industria textil y cultura vicús en Perú',
    summary:
      'En cinco escenas vemos cómo se dividió el trabajo, cómo nació el tejido con algodón y lana, y viajamos al norte peruano para conocer el oro vicús.',
    leadCharacter: 'amaru',
    coverKey: 'cover-u4-sociedades',
    coverImage: '/src/assets/images/cover_telar_andino_1797461264117.jpg',
    worldConnection: {
      title: 'Mientras tanto en el mundo: Cultura vicús en Perú',
      page: 'Pág. 94',
      note: 'Entre 500 a. C. y 500 d. C., la cultura vicús en Piura destacó por su cerámica con pintura negativa y su maestría trabajando oro, plata y cobre.',
    },
    scenes: [
      {
        id: 'u4-soc-1',
        title: 'Especialización del trabajo y líderes chamanes',
        character: 'amaru',
        characterLine:
          'Con suficiente maíz para todos, ¡no todos debían sembrar! Unos se volvieron alfareros, otros tejedores y otros guías espirituales.',
        narration:
          'En el Período de Desarrollo Regional surgieron sociedades más complejas con división del trabajo y jerarquías. Mientras agricultores garantizaban alimentos, artesanos y comerciantes se especializaban, y los chamanes o caciques coordinaban ceremonias y obras comunitarias.',
        keyConcepts: [
          'La agricultura liberó tiempo para que surgieran oficios especializados.',
          'Chamanes y caciques dirigían ceremonias y organizaban el trabajo colectivo.',
        ],
        glossaryTerms: ['Excedente agrícola'],
        illustrationKey: 'u4-soc-1',
        artworkSrc: IMG_U4_SOC_OFICIOS,
        artworkCaption: 'Aldea donde trabajan alfareros, tejedoras y agricultores en equipo.',
      },
      {
        id: 'u4-soc-2',
        title: 'Real Alto, Los Tayos, Quito y La Victoria en Pujilí',
        character: 'sisa',
        characterLine:
          '¡Desde Loja hasta Quito circulaban productos lejanos! Y en Pujilí todavía hoy moldean el barro como hace siglos.',
        narration:
          'El intercambio dejó huellas asombrosas: en Real Alto resaltó la organización comunitaria; en Los Tayos (Loja) se hallaron conchas traídas del mar; Quito funcionó como mercado multirregional entre Costa y Oriente; y Pujilí (en quichua, «posada de juguetes»), situado en Cotopaxi en las laderas del monte Sinchihuaín y fundado en 1657, dedica a más de la mitad de su población a la alfarería. Su pueblo La Victoria es el más conocido y el oficio pasa de generación en generación.',
        keyConcepts: [
          'Quito fue un cruce comercial natural entre Costa, Sierra y Oriente.',
          'Pujilí («posada de juguetes», monte Sinchihuaín, 1657): más de la mitad de su población es alfarera, destacando La Victoria.',
        ],
        glossaryTerms: ['Tianguez', 'Concha Spondylus'],
        illustrationKey: 'u4-soc-2',
        artworkSrc: IMG_U4_SOC_PUJILI,
        artworkCaption: 'Taller alfarero en Pujilí y cruce comercial andino en Quito.',
      },
      {
        id: 'u4-soc-3',
        title: 'Nacimiento del tejido: abrigo y ceremonias',
        character: 'sisa',
        characterLine:
          'La ropa no solo servía para protegerse del frío andino: ¡también mostraba el rango en fiestas y ceremonias sagradas!',
        narration:
          'Al combinarse agricultura y ganadería, surgieron los primeros textiles. Primero trenzaron fibras a mano y luego armaron telares de madera para tejer mantas, faldas y fajas, a menudo decoradas con plumas coloridas y pigmentos naturales para abrigarse y celebrar rituales.',
        keyConcepts: [
          'Los textiles nacieron para abrigar en climas fríos y lucir en ceremonias.',
          'Evolucionaron del trenzado manual hacia telares artesanales.',
        ],
        glossaryTerms: ['Bruñido'],
        illustrationKey: 'u4-soc-3',
        artworkSrc: IMG_U4_SOC_TEJIDO,
        artworkCaption: 'Manta tejida con franjas de colores y tocado ceremonial de plumas.',
        diagramType: 'sociedades-textil',
        diagramTitle: 'De fibras naturales al textil moderno',
      },
      {
        id: 'u4-soc-4',
        title: 'Fibras vegetales, animales y telas actuales',
        character: 'killa',
        characterLine:
          '¿De qué se hacían las telas antiguas? ¡De plantas como algodón y cáñamo o de animales como ovejas y llamas, antes de los plásticos modernos!',
        narration:
          'Nuestros antepasados aprovechaban fibras vegetales (algodón, yute, cáñamo) y fibras animales (lana y cuero). Hoy en las fábricas muchas prendas usan fibras sintéticas derivadas del petróleo, aunque el algodón y la lana artesanal siguen siendo muy valorados por su calidad y cuidado ambiental.',
        keyConcepts: [
          'Fibras vegetales: algodón, yute y cáñamo; fibras animales: lana y cuero.',
          'La industria moderna incorporó telas sintéticas derivadas del petróleo.',
        ],
        glossaryTerms: ['Fértil'],
        illustrationKey: 'u4-soc-4',
        artworkSrc: IMG_U4_SOC_FIBRAS,
        artworkCaption: 'Capullos de algodón junto a camélido proveedor de lana.',
      },
      {
        id: 'u4-soc-5',
        title: 'Mientras tanto en el mundo: Cultura vicús en Perú',
        character: 'inti',
        characterLine:
          'Al mismo tiempo en el norte del Perú, ¡los artistas vicús fertilizaban el desierto con guano marino y brillaban con oro y plata!',
        narration:
          'Entre 500 a. C. y 500 d. C., la cultura vicús floreció en Piura (Perú). Usaron el guano de las islas para abonar campos secos, crearon cerámicas con pintura negativa en tonos oscuros y claros, y se destacaron como finos orfebres que trabajaron el oro, la plata y el cobre en pectorales y coronas.',
        keyConcepts: [
          'Cultura vicús (Piura, Perú, 500 a. C.–500 d. C.): agricultura abonada con guano.',
          'Cerámica con pintura negativa y notable orfebrería en oro, plata y cobre.',
        ],
        glossaryTerms: ['Antropomorfa'],
        illustrationKey: 'u4-soc-5',
        artworkSrc: IMG_U4_SOC_VICUS,
        artworkCaption: 'Pectoral dorado y vasija con pintura negativa de la cultura vicús.',
        quiz: {
          question:
            '¿Cuáles de estas materias primas corresponden a fibras vegetales usadas por los pueblos antiguos para tejer?',
          options: ['Algodón, yute y cáñamo', 'Plástico y petróleo', 'Lana y cuero'],
          correctIndex: 0,
          feedbackCorrect:
            '¡Muy bien! El algodón, el yute y el cáñamo son fibras vegetales, mientras la lana y el cuero son de origen animal.',
          feedbackIncorrect:
            'Recuerda: las fibras vegetales vienen de plantas cultivadas, no de animales ni del petróleo.',
        },
      },
    ],
  },
  {
    id: 'u4-volcanes-climas',
    unitId: 'u4',
    sectionId: 'espacio',
    chapterTitle: 'Unidad 4 · Conociendo mi país',
    sectionTitle: 'Los seres humanos en el espacio',
    pages: 'Págs. 95–99',
    dcd: 'CS.3.2.6 / CS.3.2.7 / CS.3.2.8',
    title: 'Gigantes nevados, ríos y mochila lista',
    subtitle: 'Cordilleras, volcanes, ríos del altiplano, climas y prevención volcánica',
    summary:
      'Inti y Killa recorren los Andes en cinco escenas: las dos cordilleras, las cuencas fluviales, los pisos climáticos, la mochila de emergencia y el plan de 5 pasos.',
    leadCharacter: 'inti',
    coverKey: 'cover-u4-volcanes',
    coverImage: '/src/assets/images/cover_u4_volcanes_1797462200818.jpg',
    scenes: [
      {
        id: 'u4-vol-1',
        title: 'Cordilleras Occidental y Oriental y sus volcanes',
        character: 'inti',
        characterLine:
          'Los Andes cruzan el país en dos grandes columnas de piedra y nieve: ¡mira cómo se elevan el Chimborazo y el Cotopaxi!',
        narration:
          'La Cordillera Occidental mira hacia el Pacífico y la Cordillera Oriental hacia la Amazonía. Entre ellas coronan gigantes nevados como el Chimborazo (6310 m), el Cotopaxi (5943 m), el Cayambe (5840 m), el Antisana (5756 m), El Altar (5405 m), el Sangay (5323 m) y el Tungurahua (5087 m).',
        keyConcepts: [
          'Dos cadenas paralelas: Cordillera Occidental y Cordillera Oriental.',
          'Volcanes mayores: Chimborazo (6310 m), Cotopaxi (5943 m) y Cayambe (5840 m).',
        ],
        glossaryTerms: ['Hábitat'],
        illustrationKey: 'u4-vol-1',
        artworkSrc: IMG_U4_VOL_CORDILLERAS,
        artworkCaption: 'Cumbres nevadas del Chimborazo y el Cotopaxi coronando los Andes.',
        diagramType: 'volcanes-pisos',
        diagramTitle: 'Altitudes de volcanes y pisos climáticos',
      },
      {
        id: 'u4-vol-2',
        title: 'Cuencas y ríos que corren al Pacífico o al Amazonas',
        character: 'killa',
        characterLine:
          'Cada hoya del altiplano manda sus aguas hacia un océano diferente: unas viajan al Pacífico y otras bajan hacia el río Amazonas.',
        narration:
          'En el altiplano destacan cuatro cuencas principales: en Ibarra, los ríos Chota y Mira corren al Pacífico; en Quito, el río Guayllabamba se une al Esmeraldas rumbo al océano; y más al sur, el Cutuche en Latacunga y el Chambo en Riobamba se juntan para formar el gran río Pastaza hacia el Amazonas.',
        keyConcepts: [
          'Hacia el Pacífico: Chota-Mira (Ibarra) y Guayllabamba-Esmeraldas (Quito).',
          'Hacia el Amazonas: Cutuche (Latacunga) + Chambo (Riobamba) forman el río Pastaza.',
        ],
        glossaryTerms: ['Fértil'],
        illustrationKey: 'u4-vol-2',
        artworkSrc: IMG_U4_VOL_CUENCAS,
        artworkCaption: 'Cuencas del altiplano drenando hacia dos vertientes opuestas.',
      },
      {
        id: 'u4-vol-3',
        title: 'Pisos climáticos y el Fenómeno de El Niño',
        character: 'killa',
        characterLine:
          'Por nuestra altura y corrientes marinas, en pocas horas pasas del calor tropical playero al viento helado del páramo.',
        narration:
          'Ecuador tiene pisos climáticos diversos en sus cuatro regiones: en la Costa va del tropical seco al lluvioso; en la Sierra de tropical interandino y templado hasta piso glacial; en la Amazonía domina el húmedo ecuatorial; y en Galápagos cuatro fajas según la altura. A veces el Fenómeno de El Niño calienta el mar e intensifica lluvias e inundaciones.',
        keyConcepts: [
          'Cada altura determina un piso climático con distintos cultivos y paisajes.',
          'El Niño altera lluvias, pesca y provoca deslaves o inundaciones si no prevenimos.',
        ],
        glossaryTerms: ['Fértil', 'Hábitat'],
        illustrationKey: 'u4-vol-3',
        artworkSrc: IMG_U4_VOL_PISOS,
        artworkCaption: 'Pisos climáticos desde la costa cálida hasta el hielo andino bajo lluvia.',
      },
      {
        id: 'u4-vol-4',
        title: 'Amenazas volcánicas y la mochila de emergencia',
        character: 'inti',
        characterLine:
          'Vivir cerca de volcanes activos requiere calma y preparación: ¡toda familia debe tener lista su mochila de emergencia!',
        narration:
          'Las amenazas volcánicas incluyen flujos de lava, domos de lava, gases volcánicos, sismos volcánicos, flujos piroclásticos (nubes ardientes), lluvia de ceniza y piroclastos, lahares (flujos de lodo y escombros) y avalanchas de escombros. Por eso debemos armar una mochila resistente con botiquín, mascarillas y gafas contra ceniza, linterna y radio con pilas, agua embotellada, alimentos no perecibles, ropa abrigada impermeable, copia de documentos y alimento para mascotas.',
        keyConcepts: [
          'Todas las amenazas: flujos y domos de lava, gases, sismos, flujos piroclásticos (nubes ardientes), ceniza y piroclastos, lahares y avalanchas de escombros.',
          'Mochila lista: agua, víveres, botiquín, mascarilla, gafas, radio, linterna y documentos.',
        ],
        glossaryTerms: ['Hábitat', 'Lahares'],
        illustrationKey: 'u4-vol-4',
        artworkSrc: IMG_COTOPAXI_PREV,
        artworkCaption: 'Familia frente al Cotopaxi alistando la mochila de emergencia y mapa de ruta.',
        diagramType: 'mochila-emergencia',
        diagramTitle: 'Inspecciona cada objeto de la mochila de emergencia',
        hotspots: [
          {
            id: 'hs-mochila-4',
            label: 'Mochila equipada',
            x: 52,
            y: 66,
            concept: 'Prevención familiar',
            detail: 'Debe guardarse en un lugar de fácil acceso cerca de la puerta de salida.',
          },
        ],
      },
      {
        id: 'u4-vol-5',
        title: 'Plan de cinco pasos y limpieza tras la ceniza',
        character: 'inti',
        characterLine:
          'Si cae ceniza, primero tapa el agua y ponte mascarilla; después nunca la eches al desagüe: ¡recógela en bolsas para no tapar las alcantarillas!',
        narration:
          'El plan familiar tiene 5 pasos: 1) conocer el plan local y zonas seguras, 2) tapar depósitos de agua y proteger nariz, boca y ojos ante ceniza, 3) memorizar rutas de evacuación, 4) acudir al albergue si la autoridad lo dispone y 5) informarse en canales oficiales. Al terminar, se barre la ceniza seca de techos y patios sin lavarla hacia alcantarillas ni reposaderas.',
        keyConcepts: [
          'Cinco pasos: plan local, cubrir agua/boca, rutas seguras, albergue e información oficial.',
          'Después de la caída de ceniza: barrer y recoger en bolsas sin arrojar al desagüe.',
        ],
        glossaryTerms: ['Hábitat'],
        illustrationKey: 'u4-vol-5',
        artworkSrc: IMG_U4_VOL_ALBERGUE,
        artworkCaption: 'Señalización de albergue seguro y ruta de evacuación comunitaria.',
        quiz: {
          question:
            'Si empieza a caer ceniza volcánica sobre tu barrio o escuela, ¿qué debes hacer primero según el plan familiar?',
          options: [
            'Cubrir los depósitos de agua y usar mascarilla para proteger boca y nariz',
            'Echar agua con manguera hacia las alcantarillas mientras cae',
            'Salir corriendo sin radio ni punto de encuentro',
          ],
          correctIndex: 0,
          feedbackCorrect:
            '¡Excelente respuesta! Proteger el agua y nuestras vías respiratorias es fundamental ante la ceniza.',
          feedbackIncorrect:
            'Recuerda el paso 2: primero cubrimos agua potable y protegemos vías respiratorias y ojos.',
        },
      },
    ],
  },
  {
    id: 'u4-cuidado-areas',
    unitId: 'u4',
    sectionId: 'convivencia',
    chapterTitle: 'Unidad 4 · Conociendo mi país',
    sectionTitle: 'La convivencia',
    pages: 'Pág. 100',
    dcd: 'CS.3.3.3',
    title: 'Seis compromisos para proteger nuestro hogar',
    subtitle: 'Fragilidad ambiental, amenazas por región y las seis reglas de cuidado',
    summary:
      'Sisa analiza en cinco pasos por qué los ecosistemas tardan décadas en sanar y qué amenazas enfrentan la Costa, Sierra, Amazonía y Galápagos.',
    leadCharacter: 'sisa',
    coverKey: 'cover-u4-cuidado',
    coverImage: '/src/assets/images/cover_u4_cuidado_1797462200212.jpg',
    scenes: [
      {
        id: 'u4-cuid-1',
        title: 'Ecosistemas frágiles que tardan décadas en sanar',
        character: 'sisa',
        characterLine:
          'Un bosque quemado o un río envenenado no se recupera en una semana: ¡pueden pasar cincuenta años antes de volver a florecer!',
        narration:
          'Cada ecosistema funciona como un reloj delicado donde plantas, suelo, agua y animales dependen unos de otros. Cuando el ser humano altera ese equilibrio, la regeneración tarda décadas o se pierde para siempre, por lo que prevenir el daño es siempre mejor que reparar.',
        keyConcepts: [
          'Los ecosistemas son frágiles y su regeneración natural tarda muchos años.',
          'Prevenir el deterioro evita pérdidas irreemplazables de especies.',
        ],
        glossaryTerms: ['Hábitat'],
        illustrationKey: 'u4-cuid-1',
        artworkSrc: IMG_U4_CUID_FRAGILES,
        artworkCaption: 'Equilibrio delicado entre brote verde, agua pura y suelo sano.',
      },
      {
        id: 'u4-cuid-2',
        title: 'Tala y crecimiento urbano desordenado en Costa y Sierra',
        character: 'killa',
        characterLine:
          'Cuando las ciudades crecen sin orden y talan bosques sin sembrar nuevos árboles, ¡los animales pierden su casa y los ríos se secan!',
        narration:
          'En la Costa y la Sierra, la tala indiscriminada para madera o cultivos sin control y la expansión urbana desordenada destruyen bosques nativos, humedales y páramos que producen agua para millones de ecuatorianos.',
        keyConcepts: [
          'Tala indiscriminada y urbanización sin planificación amenazan Costa y Sierra.',
          'Destruir páramos y bosques reduce el agua disponible para las ciudades.',
        ],
        glossaryTerms: ['Hábitat'],
        illustrationKey: 'u4-cuid-2',
        artworkSrc: IMG_U4_CUID_TALA,
        artworkCaption: 'Contraste entre árboles talados y avance desordenado de edificios.',
      },
      {
        id: 'u4-cuid-3',
        title: 'Derrames de petróleo y deforestación en la Amazonía',
        character: 'amaru',
        characterLine:
          'En la selva, una fuga de petróleo puede contaminar kilómetros de río y afectar a peces, plantas y pueblos enteros.',
        narration:
          'La Amazonía sufre principalmente por derrames accidentales de hidrocarburos, apertura descontrolada de carreteras y deforestación. Proteger sus cuencas significa exigir mantenimiento estricto, remediación inmediata y respeto a las zonas intangibles.',
        keyConcepts: [
          'Derrames de petróleo contaminan ríos y suelos amazónicos.',
          'La deforestación fragmenta el hábitat de especies selváticas.',
        ],
        glossaryTerms: ['Hábitat'],
        illustrationKey: 'u4-cuid-3',
        artworkSrc: IMG_U4_CUID_PETROLEO,
        artworkCaption: 'Alerta ambiental por derrame petrolero cerca del bosque amazónico.',
      },
      {
        id: 'u4-cuid-4',
        title: 'Pesca de tiburones y sobrecarga turística en Galápagos',
        character: 'killa',
        characterLine:
          'En las islas encantadas el peligro viene por mar y aire: ¡la caza ilegal de aletas de tiburón y demasiados visitantes al mismo tiempo!',
        narration:
          'Galápagos enfrenta la pesca ilegal (especialmente el aleteo de tiburones), la llegada de especies invasoras en barcos o maletas y la sobrecarga turística cuando no se respetan los límites diarios de visitantes en cada sendero.',
        keyConcepts: [
          'Amenazas insulares: pesca ilegal de aletas de tiburón y exceso de turistas.',
          'Las especies introducidas compiten con la fauna endémica de las islas.',
        ],
        glossaryTerms: ['Archipiélago', 'Hábitat'],
        illustrationKey: 'u4-cuid-4',
        artworkSrc: IMG_U4_CUID_GALAPAGOS,
        artworkCaption: 'Señal de alerta contra la caza ilegal de tiburones en Galápagos.',
      },
      {
        id: 'u4-cuid-5',
        title: 'Las seis reglas del buen visitante ecuatoriano',
        character: 'sisa',
        characterLine:
          '¡Aquí están los seis mandamientos verdes! Si todos los cumplimos en paseos y reservas, la naturaleza nos sonreirá siempre.',
        narration:
          'Las 6 medidas concretas de cuidado son: 1) cuidar la flora, fauna y sitios arqueológicos, 2) no molestar ni alimentar animales silvestres, 3) no introducir plantas ni mascotas ajenas, 4) clasificar y llevarse los desechos sin contaminar aguas, 5) jamás comprar especies en peligro de extinción y 6) evitar la sobrecarga turística.',
        keyConcepts: [
          'No introducir especies foráneas ni comprar animales o plantas silvestres.',
          'Manejar desechos adecuadamente y respetar la capacidad de carga turística.',
        ],
        glossaryTerms: ['Hábitat'],
        illustrationKey: 'u4-cuid-5',
        artworkSrc: IMG_U4_CUID_VISITANTE,
        artworkCaption: 'Estudiantes clasificando desechos y protegiendo la naturaleza en equipo.',
        quiz: {
          question:
            'Al visitar un parque nacional o reserva ecológica, ¿cuál de estas acciones cumple las reglas de cuidado ambiental?',
          options: [
            'Llevarse de regreso toda la basura y no llevar plantas ni mascotas de fuera',
            'Alimentar a los animales silvestres con dulces y pan',
            'Arrancar orquídeas para plantarlas en casa',
          ],
          correctIndex: 0,
          feedbackCorrect:
            '¡Correcto! No dejar basura ni introducir especies foráneas protege el equilibrio natural.',
          feedbackIncorrect:
            'Cuidado: alimentar animales silvestres o introducir especies ajenas daña gravemente el ecosistema.',
        },
      },
    ],
  },
];
