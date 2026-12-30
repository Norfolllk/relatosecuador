import { TopicStory } from '../types/curriculum';

const IMG_INCAS_CAPAC = '/src/assets/images/story_incas_ingapirca_1797459649492.jpg';
const IMG_CAJAMARCA = '/src/assets/images/scene_atahualpa_cajamarca_1797460153524.jpg';
const IMG_INGAPIRCA = '/src/assets/images/scene_ingapirca_ecuador_1797460811090.jpg';
const IMG_U6_IMP_MORAY = '/src/assets/images/scene_u6_imp1_moray_pacaritambo_1797463074050.jpg';
const IMG_U6_IMP_TIAHUANACO = '/src/assets/images/scene_u6_imp2_tiahuanaco_huari_1797463075290.jpg';
const IMG_U6_IMP_CUSCO = '/src/assets/images/scene_u6_imp3_cusco_ayllu_1797463075573.jpg';
const IMG_U6_IMP_SUYOS = '/src/assets/images/scene_u6_imp4_cuatro_suyos_1797463632644.jpg';
const IMG_U6_CRI_REGALOS = '/src/assets/images/scene_u6_cri1_regalos_incas_1797498079101.jpg';
const IMG_U6_CRI_TOMEBAMBA = '/src/assets/images/scene_u6_cri2_tomebamba_acllahuasi_1797498079110.jpg';
const IMG_U6_CRI_MITMAJ = '/src/assets/images/scene_u6_cri3_sistema_mitmaj_1797498079370.jpg';
const IMG_U6_CRI_GUERRA = '/src/assets/images/scene_u6_cri4_guerra_huascar_atahualpa_1797498079173.jpg';
const IMG_U6_HUE_OBEREM = '/src/assets/images/scene_u6_hue1_ruta_oberem_1797498327526.jpg';
const IMG_U6_HUE_CARANQUI = '/src/assets/images/scene_u6_hue2_caranqui_imbabura_1797498328760.jpg';
const IMG_U6_HUE_CALLO = '/src/assets/images/scene_u6_hue3_san_agustin_callo_1797498329661.jpg';
const IMG_U6_HUE_ACONCAGUA = '/src/assets/images/scene_u6_hue5_momia_aconcagua_1797498329765.jpg';
const IMG_U6_POB_NACIONALIDADES = '/src/assets/images/scene_u6_pob1_nacionalidades_selva_1797498330755.jpg';
const IMG_U6_POB_MONTUBIO = '/src/assets/images/scene_u6_pob2_montubio_cacao_tren_1797498330968.jpg';
const IMG_U6_POB_MARIMBA = '/src/assets/images/u6_pob3_marimba_1797498468456.jpg';
const IMG_U6_POB_MOVILIDAD = '/src/assets/images/u6_pob4_movilidad_1797498468896.jpg';
const IMG_U6_POB_INTERCULTURALIDAD = '/src/assets/images/u6_pob5_interculturalidad_1797498469349.jpg';
const IMG_U6_CLI_GLACIARES = '/src/assets/images/u6_cli1_glaciares_1797498469952.jpg';
const IMG_U6_CLI_INCENDIOS = '/src/assets/images/u6_cli2_incendios_1797498471149.jpg';
const IMG_U6_CLI_LLUVIAS = '/src/assets/images/u6_cli3_lluvias_1797498472610.jpg';
const IMG_U6_CLI_SALUD = '/src/assets/images/u6_cli4_salud_1797498564931.jpg';
const IMG_U6_CLI_RECICLAJE = '/src/assets/images/u6_cli5_reciclaje_1797498564483.jpg';

export const UNIT6_STORIES: TopicStory[] = [
  {
    id: 'u6-imperio-inca',
    unitId: 'u6',
    sectionId: 'historia',
    chapterTitle: 'Unidad 6 · El Ecuador de las conquistas',
    sectionTitle: 'Historia e identidad',
    pages: 'Págs. 126–131',
    dcd: 'CS.3.1.4',
    title: 'El Imperio inca, sus cuatro Suyos y el chasqui corredor',
    subtitle: 'Mito de Pacaritambo, herencia Tiahuanaco y Huari, Cusco, Suyos y Cápac Ñan',
    summary:
      'Inti recorre en cinco escenas el origen mítico del Cusco, lo heredado de Tiahuanaco y Huari, la pirámide social, los cuatro Suyos y el Cápac Ñan.',
    leadCharacter: 'inti',
    coverKey: 'cover-u6-imperio',
    coverImage: '/src/assets/images/cover_u6_imperio_inca_1797463074395.jpg',
    scenes: [
      {
        id: 'u6-imp-1',
        title: 'Mito de Viracocha, Pacaritambo y andenes de Moray',
        character: 'inti',
        characterLine:
          'Antes de ser un imperio gigante, los incas contaban que el dios Viracocha guió a Manco Cápac desde Pacaritambo hasta el valle del Cusco.',
        narration:
          'Según el mito fundacional, Viracocha hizo salir de Pacaritambo a cuatro hombres y cuatro mujeres. Uno de los hermanos pasó a llamarse Manco Cápac, otro regresó a la tierra y otro quedó convertido en ídolo de piedra en el cerro Huanacaure. Manco Cápac y Mama Ocllo son la pareja fundadora que se estableció en el Cusco y enseñó a sembrar papa, maíz, ají y coca en andenes como las terrazas circulares de Moray.',
        keyConcepts: [
          'Mito de Pacaritambo: Manco Cápac y Mama Ocllo fundaron Cusco; otro hermano quedó como ídolo de piedra en el cerro Huanacaure.',
          'Andenes de Moray: terrazas circulares para experimentar cultivos en distintas alturas.',
        ],
        glossaryTerms: ['Cápac Ñan'],
        illustrationKey: 'u6-imp-1',
        artworkSrc: IMG_U6_IMP_MORAY,
        artworkCaption: 'Andenes circulares verdes de Moray inspirados en el origen cusqueño.',
      },
      {
        id: 'u6-imp-2',
        title: 'Herencia Tiahuanaco y Huari: piedra, caminos y quipus',
        character: 'amaru',
        characterLine:
          'Los incas no inventaron todo desde cero: ¡aprendieron a tallar piedras gigantes de los tiahuanaco y a hacer caminos y quipus de los huari!',
        narration:
          'De la cultura Tiahuanaco heredaron la ingeniería en bloques de piedra y la crianza de llamas y alpacas en el altiplano. De la cultura Huari tomaron la organización del ejército, la red de caminos y puentes, el sistema de mensajeros y el registro contable en nudos llamado quipus.',
        keyConcepts: [
          'Herencia Tiahuanaco: arquitectura en piedra y ganadería de llamas.',
          'Herencia Huari: ejércitos, correos, caminos y registro numérico con quipus.',
        ],
        glossaryTerms: ['Quipus'],
        illustrationKey: 'u6-imp-2',
        artworkSrc: IMG_U6_IMP_TIAHUANACO,
        artworkCaption: 'Portada lítica estilo Tiahuanaco junto a rebaño de llamas andinas.',
      },
      {
        id: 'u6-imp-3',
        title: 'Cusco y la pirámide social del Imperio',
        character: 'inti',
        characterLine:
          'En Cusco vivían trescientas mil personas organizadas en tres niveles: Realeza, Nobleza y el pueblo trabajador llamado Ayllu.',
        narration:
          'Los incas defendieron el Cusco del ataque de los chancas e iniciaron su expansión con Pachacútec, hasta alcanzar cerca de 300 000 habitantes en la capital. En la cima social estaba la Realeza (el Inca, su esposa Koya y el príncipe Auki); debajo la Nobleza de sangre —formada por la panaca o grupo de parientes del Inca— y de privilegio; y en la base el Ayllu comunitario (hatun runa, mitmaj, yanacunas y prisioneros esclavizados).',
        keyConcepts: [
          'Defensa del Cusco frente a los chancas dio paso a la expansión iniciada por Pachacútec.',
          'La panaca (parientes del Inca) integraba la nobleza de sangre en la pirámide social.',
        ],
        glossaryTerms: ['Mitmaj', 'Panaca'],
        illustrationKey: 'u6-imp-3',
        artworkSrc: IMG_U6_IMP_CUSCO,
        artworkCaption: 'Pirámide social inca: Realeza (Inca/Koya/Auki), Nobleza y Ayllu.',
        diagramType: 'tahuantinsuyo-suyos',
        diagramTitle: 'Los 4 Suyos del Tahuantinsuyo y su organización social',
      },
      {
        id: 'u6-imp-4',
        title: 'Los cuatro Suyos del Tahuantinsuyo',
        character: 'sisa',
        characterLine:
          'Tahuantinsuyo significa "las cuatro regiones unidas": ¡nuestro territorio en Ecuador formó parte del Chinchaysuyo al noroeste!',
        narration:
          'Bajo los gobernantes Pachacútec, Túpac Yupanqui y Huayna Cápac, el imperio creció mediante diplomacia o fuerza militar en cuatro cuadrantes llamados Suyos: Chinchaysuyo (noroeste, incluyendo la Sierra ecuatoriana), Antisuyo (hacia la selva), Contisuyo (costa sur) y Collasuyo (sur andino).',
        keyConcepts: [
          'Cuatro Suyos: Chinchaysuyo, Antisuyo, Contisuyo y Collasuyo.',
          'Ecuador andino perteneció al Chinchaysuyo desde el gobierno de Túpac Yupanqui.',
        ],
        glossaryTerms: ['Cápac Ñan'],
        illustrationKey: 'u6-imp-4',
        artworkSrc: IMG_U6_IMP_SUYOS,
        artworkCaption: 'Rosa de los cuatro Suyos mostrando al Chinchaysuyo hacia el Ecuador.',
      },
      {
        id: 'u6-imp-5',
        title: 'El Cápac Ñan (30 000 km) y los chasquis corredores',
        character: 'inti',
        characterLine:
          '¡Corre con el chasqui! Cada veinte kilómetros otro corredor tomaba la posta llevando su túnica uncu, su bolso quepi y los nudos quipus.',
        narration:
          'Una red de 30 000 km de calzadas empedradas y puentes colgantes —el Cápac Ñan— unía todo el imperio. Los mensajeros chasquis corrían por relevos cada 20 km vestidos con su uncu, cargando encomiendas en su quepi y llevando mensajes cifrados en quipus de cuerdas anudadas.',
        keyConcepts: [
          'Cápac Ñan: 30 000 km de caminos empedrados y puentes colgantes.',
          'Chasquis: corredores de posta cada 20 km con uncu, quepi y quipus.',
        ],
        glossaryTerms: ['Cápac Ñan', 'Chasqui', 'Quipus'],
        illustrationKey: 'u6-imp-5',
        artworkSrc: IMG_INCAS_CAPAC,
        artworkCaption: 'Chasqui corriendo por el Cápac Ñan con quipus junto a muros de piedra.',
        hotspots: [
          {
            id: 'hs-chasqui-5',
            label: 'Chasqui con quipus',
            x: 72,
            y: 62,
            concept: 'Correo imperial',
            detail: 'Podían llevar noticias desde Quito hasta Cusco en apenas unos días por relevos.',
          },
        ],
        quiz: {
          question:
            '¿En cuál de los cuatro Suyos del Tahuantinsuyo quedó ubicado el territorio del actual Ecuador?',
          options: ['Chinchaysuyo', 'Collasuyo', 'Contisuyo'],
          correctIndex: 0,
          feedbackCorrect:
            '¡Correcto! Chinchaysuyo era el cuadrante noroeste e incluía el territorio andino ecuatoriano.',
          feedbackIncorrect:
            'Pista: observa el mapa de la escena 4; hacia el norte desde Cusco se extendía Chinchaysuyo.',
        },
      },
    ],
  },
  {
    id: 'u6-crisis-incario',
    unitId: 'u6',
    sectionId: 'historia',
    chapterTitle: 'Unidad 6 · El Ecuador de las conquistas',
    sectionTitle: 'Historia e identidad',
    pages: 'Págs. 132–136',
    dcd: 'CS.3.1.5',
    title: 'Los incas en el norte y la historia de Atahualpa',
    subtitle: 'Regalos y conquista, tambos y acllahuasi, sistema mitmaj, Huáscar vs. Atahualpa y 1533',
    summary:
      'Analizamos en cinco momentos cómo avanzaron los incas en Ecuador, cómo trasladaron pueblos mitmaj y cómo terminó la guerra entre Huáscar y Atahualpa.',
    leadCharacter: 'inti',
    coverKey: 'cover-u6-crisis',
    coverImage: '/src/assets/images/cover_u6_crisis_incario_1797463073096.jpg',
    scenes: [
      {
        id: 'u6-cri-1',
        title: 'Regalos, malentendidos y territorios libres',
        character: 'inti',
        characterLine:
          'Los incas llegaban con regalos lujosos: para nuestros pueblos eran amistad igualitaria, ¡pero para los incas significaban sumisión!',
        narration:
          'La expansión inca tuvo dos fases: primero ofrecían presentes diplomáticos (reciprocidad para los locales, obediencia para el Inca) y, si no obedecían, usaban la fuerza militar. Aunque controlaron la Sierra, el golfo de Guayaquil hasta Puná y ocuparon el centro religioso y de comercio marítimo de la Isla de la Plata (en Manabí su influencia fue indirecta), nunca dominaron Esmeraldas ni la Amazonía.',
        keyConcepts: [
          'Los incas ocuparon la Isla de la Plata (centro religioso y comercial); en Manabí su influencia fue indirecta.',
          'Esmeraldas y la Amazonía permanecieron fuera del dominio incaico.',
        ],
        glossaryTerms: ['Llactas'],
        illustrationKey: 'u6-cri-1',
        artworkSrc: IMG_U6_CRI_REGALOS,
        artworkCaption: 'Intercambio inicial de obsequios entre emisarios incas y caciques locales.',
      },
      {
        id: 'u6-cri-2',
        title: 'Tambos reales como Tomebamba y los acllahuasi',
        character: 'sisa',
        characterLine:
          'A lo largo del camino levantaron tambos con comida y habitaciones reales, además de acllahuasi donde tejían telas finas.',
        narration:
          'Para administrar la región construyeron tambos —posadas, bodegas y centros políticos como Tomebamba en Cuenca, residencia favorita de Huayna Cápac— y edificios llamados acllahuasi donde mujeres seleccionadas confeccionaban textiles ceremoniales y preparaban chicha para las fiestas.',
        keyConcepts: [
          'Tambos (como Tomebamba) guardaban tributos y alojaban al ejército y autoridades.',
          'Acllahuasi: talleres dedicados a tejidos finos y rituales del Estado.',
        ],
        glossaryTerms: ['Tambo'],
        illustrationKey: 'u6-cri-2',
        artworkSrc: IMG_U6_CRI_TOMEBAMBA,
        artworkCaption: 'Palacio y almacenes del tambo real de Tomebamba con techumbre andina.',
      },
      {
        id: 'u6-cri-3',
        title: 'El sistema mitmaj: pueblos trasladados por el imperio',
        character: 'amaru',
        characterLine:
          'Para evitar rebeliones, los incas mudaron familias enteras: ¡llevaron cañaris al Cusco y trajeron gente del sur a Cotocollao y Los Chillos!',
        narration:
          'Mediante el sistema mitmaj, el Imperio trasladaba por la fuerza a comunidades enteras de una región a otra. Así debilitaron resistencias y difundieron técnicas agrícolas: grupos cañaris fueron llevados al Perú, mientras pueblos cusqueños y bolivianos fueron reubicados en Chillos, Cotocollao y Chimbo.',
        keyConcepts: [
          'Mitmaj: traslado forzoso de poblaciones para asegurar control político y cultural.',
          'Cañaris fueron trasladados al Cusco; pueblos sureños llegaron a Los Chillos y Cotocollao.',
        ],
        glossaryTerms: ['Mitmaj'],
        illustrationKey: 'u6-cri-3',
        artworkSrc: IMG_U6_CRI_MITMAJ,
        artworkCaption: 'Caravanas de familias mitmaj recorriendo senderos entre valles andinos.',
      },
      {
        id: 'u6-cri-4',
        title: 'Muerte de Huayna Cápac (1525) y guerra civil',
        character: 'amaru',
        characterLine:
          'Cuando murió Huayna Cápac, el imperio se partió entre dos hermanos: Huáscar en Cusco y Atahualpa en Quito.',
        narration:
          'Tras la muerte de Huayna Cápac en 1525 estalló una feroz guerra sucesoria. Atahualpa escapó de prisión en Tomebamba, venció en Molleambato y sus generales Quisquis y Chalcuchímac tomaron Cusco en 1532, dejando un imperio exhausto y dividido (incluso con resentimiento en territorio cañari).',
        keyConcepts: [
          '1525: muerte de Huayna Cápac desata guerra civil entre Huáscar y Atahualpa.',
          'Atahualpa triunfa con Quisquis y Chalcuchímac en 1532, pero el imperio queda dividido.',
        ],
        glossaryTerms: ['Tambo'],
        illustrationKey: 'u6-cri-4',
        artworkSrc: IMG_U6_CRI_GUERRA,
        artworkCaption: 'Enfrentamiento de bandos entre Quito (Atahualpa) y Cusco (Huáscar).',
        diagramType: 'crisis-incario',
        diagramTitle: 'Cronología de la crisis del incario (1525–1533)',
      },
      {
        id: 'u6-cri-5',
        title: 'Pizarro, el rescate dorado y Cajamarca (1533)',
        character: 'inti',
        characterLine:
          'En medio de esa división llegaron Pizarro y Almagro: apresaron a Atahualpa en Cajamarca y, pese a entregar oro y plata, fue ejecutado en 1533.',
        narration:
          'Atahualpa supo en Cajamarca que los españoles habían llegado a Tumbes. Aprovechando la guerra civil, Francisco Pizarro y Diego de Almagro capturaron al Inca en 1532. Preso, fue acusado de traición, idolatría, poligamia, incesto y fratricidio; entregó dos habitaciones de plata y una de oro, y a su esposa Cucsirimay Ocllo a Pizarro. Aun así fue ejecutado en 1533, marcando el fin del Tahuantinsuyo.',
        keyConcepts: [
          'Atahualpa supo en Cajamarca del arribo español a Tumbes; fue acusado de traición, idolatría, poligamia, incesto y fratricidio.',
          'Rescate: dos habitaciones de plata y una de oro (además entregó a Cucsirimay Ocllo); ejecutado en 1533.',
        ],
        glossaryTerms: ['Quipus'],
        illustrationKey: 'u6-cri-5',
        artworkSrc: IMG_CAJAMARCA,
        artworkCaption: 'Atahualpa en la plaza empedrada de Cajamarca junto a vasijas doradas y quipus.',
        hotspots: [
          {
            id: 'hs-atahualpa-5',
            label: 'Rescate en Cajamarca',
            x: 50,
            y: 55,
            concept: 'Fin del Tahuantinsuyo',
            detail: 'La división entre seguidores de Huáscar y Atahualpa facilitó el avance español.',
          },
        ],
        quiz: {
          question:
            '¿Por qué muchos cañaris apoyaron luego a los conquistadores españoles frente a Atahualpa?',
          options: [
            'Por los conflictos y represalias sufridos durante la guerra civil en Tomebamba',
            'Porque querían construir el Camino Real en España',
            'Porque vivían aislados en Galápagos',
          ],
          correctIndex: 0,
          feedbackCorrect:
            '¡Muy bien! Durante la guerra civil, los cañaris apoyaron a Huáscar y sufrieron duras represalias tras la victoria de Atahualpa.',
          feedbackIncorrect:
            'Recuerda la escena 4: la división empezó en territorio cañari y Tomebamba.',
        },
      },
    ],
  },
  {
    id: 'u6-huellas-incas',
    unitId: 'u6',
    sectionId: 'historia',
    chapterTitle: 'Unidad 6 · El Ecuador de las conquistas',
    sectionTitle: 'Historia e identidad',
    pages: 'Págs. 137–140',
    dcd: 'CS.3.1.4',
    title: 'Piedras que cuentan historia: Caranqui, Callo e Ingapirca',
    subtitle: 'La ruta de Udo Oberem, Caranqui, Callo, Tomebamba, Ingapirca y momia del Aconcagua',
    summary:
      'Seguimos las huellas de piedra de norte a sur en cinco escenas y cerramos estudiando cómo las momias andinas revelan nuestra genética antigua.',
    leadCharacter: 'amaru',
    coverKey: 'cover-u6-huellas',
    coverImage: '/src/assets/images/cover_huellas_san_agustin_1797461265506.jpg',
    worldConnection: {
      title: 'Mientras tanto en el mundo: Una momia inca en el Aconcagua',
      page: 'Pág. 140',
      note: 'Además de una momia cañari en Ecuador, científicos estudiaron la momia congelada de un niño inca de 500 años hallada a 5300 m en el Aconcagua, identificando el linaje C1bi.',
    },
    scenes: [
      {
        id: 'u6-hue-1',
        title: 'El viaje arqueológico de Udo Oberem',
        character: 'amaru',
        characterLine:
          'El investigador Udo Oberem trazó un mapa de norte a sur buscando las grandes construcciones incas escondidas en nuestro callejón andino.',
        narration:
          'Aunque muchas ciudades coloniales se levantaron encima de palacios incas, el arqueólogo Udo Oberem identificó tres grandes áreas de vestigios en la Sierra ecuatoriana: norte (Imbabura), centro (Cotopaxi) y sur (Azuay y Cañar).',
        keyConcepts: [
          'Udo Oberem clasificó los vestigios incas del Ecuador en norte, centro y sur.',
          'Muchos muros incas fueron base para edificaciones posteriores.',
        ],
        glossaryTerms: ['Tambo'],
        illustrationKey: 'u6-hue-1',
        artworkSrc: IMG_U6_HUE_OBEREM,
        artworkCaption: 'Ruta arqueológica de norte a sur siguiendo los sitios estudiados por Udo Oberem.',
        diagramType: 'huellas-ingapirca',
        diagramTitle: 'Mapa interactivo de los vestigios incas en Ecuador',
      },
      {
        id: 'u6-hue-2',
        title: 'Templo del Sol de Caranqui en Imbabura',
        character: 'inti',
        characterLine:
          'En el norte, cerca de Ibarra, el Templo del Sol de Caranqui cubría mil quinientos metros cuadrados —¡y allí habría nacido Atahualpa!',
        narration:
          'El Templo del Sol de Caranqui (Imbabura) fue un importante centro ceremonial de unos 1500 m² con piedra pulida y puertas trapezoidales. Sus cimientos permanecen en parte bajo casas e iglesia actuales, conservando la memoria del nacimiento de Atahualpa.',
        keyConcepts: [
          'Caranqui (Imbabura): complejo ceremonial inca de ~1500 m² en el norte.',
          'Lugar tradicionalmente vinculado al nacimiento de Atahualpa.',
        ],
        glossaryTerms: ['Tambo'],
        illustrationKey: 'u6-hue-2',
        artworkSrc: IMG_U6_HUE_CARANQUI,
        artworkCaption: 'Muro con puerta trapezoidal del Templo del Sol en Caranqui.',
      },
      {
        id: 'u6-hue-3',
        title: 'San Agustín de Callo a los pies del Cotopaxi',
        character: 'killa',
        characterLine:
          '¡Mira el color oscuro de estas piedras! En Latacunga construyeron muros incas usando roca volcánica negra lanzada por el Cotopaxi.',
        narration:
          'En el centro andino (Latacunga, Cotopaxi), San Agustín de Callo conserva muros imperiales hechos con bloques volcánicos oscuros tallados con precisión e increíbles hornacinas trapezoidales para colocar ofrendas, integrados hoy en una histórica hacienda.',
        keyConcepts: [
          'San Agustín de Callo (Cotopaxi): construido con bloques volcánicos oscuros del Cotopaxi.',
          'Destacan sus hornacinas y vanos trapezoidales antisísmicos.',
        ],
        glossaryTerms: ['Tambo'],
        illustrationKey: 'u6-hue-3',
        artworkSrc: IMG_U6_HUE_CALLO,
        artworkCaption: 'Muros de piedra volcánica negra con hornacinas trapezoidales en Callo.',
      },
      {
        id: 'u6-hue-4',
        title: 'Tomebamba en Cuenca e Ingapirca en Cañar',
        character: 'inti',
        characterLine:
          'En el sur brillaron dos joyas: el palacio de Tomebamba sobre Guapondélig en Pumapungo y el templo redondo del Sol en Ingapirca.',
        narration:
          'Sobre la antigua ciudad cañari de Guapondélig se erigió el palacio de Tomebamba (conservado hoy en el Museo Pumapungo de Cuenca); incluso las piedras que Huayna Cápac hizo traer del Cusco para esta ciudad no llegaron y quedaron en Paquishapa, Saraguro. Más al norte, en Cañar, se alza Ingapirca, famoso por su Templo del Sol de planta elíptica hecho con sillares almohadillados y puertas trapezoidales.',
        keyConcepts: [
          'Pumapungo (Cuenca) conserva Tomebamba; piedras traídas del Cusco quedaron en Paquishapa (Saraguro).',
          'Ingapirca (Cañar): Templo del Sol elíptico con piedras almohadilladas.',
        ],
        glossaryTerms: ['Tambo', 'Cápac Ñan'],
        illustrationKey: 'u6-hue-4',
        artworkSrc: IMG_INGAPIRCA,
        artworkCaption: 'Templo elíptico del Sol en Ingapirca construido con sillares pulidos.',
      },
      {
        id: 'u6-hue-5',
        title: 'Mientras tanto en el mundo: La momia del Aconcagua',
        character: 'killa',
        characterLine:
          'En lo más alto del cerro Aconcagua, el frío eterno conservó a un niño inca de hace quinientos años, ¡ayudando a leer el ADN de nuestros ancestros!',
        narration:
          'En el cerro Aconcagua (5300 m) se descubrió una momia inca de 500 años perteneciente a la ceremonia capacocha, cuyos análisis genéticos identificaron el raro haplogrupo C1bi. En Ecuador, el libro propone además investigar la momia de Guano: cómo se descubrió y qué concluyeron los científicos (datos que se invitan a consultar fuera del texto).',
        keyConcepts: [
          'Cerro Aconcagua (5300 m): momia inca de 500 años del ritual capacocha (linaje genético C1bi).',
          'Actividad de investigación del libro: averiguar cómo se descubrió la momia de Guano y qué hallaron los científicos.',
        ],
        glossaryTerms: ['Cápac Ñan'],
        illustrationKey: 'u6-hue-5',
        artworkSrc: IMG_U6_HUE_ACONCAGUA,
        artworkCaption: 'Estudio científico de momia preservada en las nieves del cerro Aconcagua.',
        quiz: {
          question:
            '¿Qué característica arquitectónica distingue al Templo del Sol de Ingapirca en la provincia de Cañar?',
          options: [
            'Su planta elíptica de sillares almohadillados y puertas trapezoidales',
            'Torres modernas de vidrio y hormigón',
            'Cimientos construidos únicamente con madera de balsa',
          ],
          correctIndex: 0,
          feedbackCorrect:
            '¡Exacto! El templo elíptico de Ingapirca combina la ingeniería cañari con sillares pulidos cusqueños.',
          feedbackIncorrect:
            'Revisa la escena 4: recuerda su forma curva elíptica y piedras encajadas.',
        },
      },
    ],
  },
  {
    id: 'u6-poblaciones-movilidad',
    unitId: 'u6',
    sectionId: 'espacio',
    chapterTitle: 'Unidad 6 · El Ecuador de las conquistas',
    sectionTitle: 'Los seres humanos en el espacio',
    pages: 'Págs. 141–150',
    dcd: 'CS.3.2.13 / CS.3.2.14 / CS.3.2.15',
    title: 'Raíces, luchas, viajes y respeto mutuo',
    subtitle: '13 nacionalidades, montubios, afroecuatorianos, migración e interculturalidad',
    summary:
      'Sisa presenta en cinco escenas la fuerza histórica de las 13 nacionalidades, el agro montubio, el legado afroecuatoriano, la migración y la interculturalidad.',
    leadCharacter: 'sisa',
    coverKey: 'cover-u6-poblaciones',
    coverImage: '/src/assets/images/cover_movilidad_pueblos_1797461266229.jpg',
    scenes: [
      {
        id: 'u6-pob-1',
        title: '13 nacionalidades indígenas y pueblos en aislamiento',
        character: 'sisa',
        characterLine:
          'En América Latina existen 522 pueblos indígenas, y en Ecuador conviven trece nacionalidades junto a pueblos que deciden vivir aislados en la selva.',
        narration:
          'Ecuador reconoce 13 nacionalidades indígenas con lengua e historia propias, pueblos costeños en recuperación identitaria (Manta, Huancavilca, Puná) y grupos en aislamiento voluntario en la Amazonía —Tagaeri, Taromenane y Oñamenane— cuyos territorios deben respetarse intactos.',
        keyConcepts: [
          '13 nacionalidades indígenas reconocidas en Ecuador (522 pueblos en América Latina).',
          'Pueblos amazónicos en aislamiento voluntario: Tagaeri, Taromenane y Oñamenane.',
        ],
        glossaryTerms: ['Interculturalidad'],
        illustrationKey: 'u6-pob-1',
        artworkSrc: IMG_U6_POB_NACIONALIDADES,
        artworkCaption: 'Representación plural de nacionalidades indígenas y selva protegida.',
        diagramType: 'movilidad-pueblos',
        diagramTitle: 'Pueblos del Ecuador, movilidad humana e interculturalidad',
      },
      {
        id: 'u6-pob-2',
        title: 'Mestizaje, pueblo montubio y luchas sociales',
        character: 'amaru',
        characterLine:
          'En el campo costeño, el pueblo montubio impulsó el cacao, el banano y la Revolución liberal luchando por justicia e igualdad.',
        narration:
          'Durante la Colonia se clasificó injustamente la mezcla humana en castas que sirvieron para discriminar: español con india (mestizo), mestizo con española (castizo), español con mora (mulato), mulato con española (morisco), además de zambaigo, lobo, jíbaro y cambujo. A pesar de ello, indígenas y montubios lucharon por sus derechos; el pueblo montubio impulsó el cacao, el banano y la ganadería, y apoyó la Revolución liberal de Eloy Alfaro.',
        keyConcepts: [
          'Castas coloniales (mestizo, castizo, mulato, morisco, zambaigo, lobo, jíbaro, cambujo): usadas para discriminar.',
          'El pueblo montubio forjó la cultura agraria del litoral (cacao, banano y ganadería).',
        ],
        glossaryTerms: ['Castas coloniales', 'Fértil'],
        illustrationKey: 'u6-pob-2',
        artworkSrc: IMG_U6_POB_MONTUBIO,
        artworkCaption: 'Trabajador montubio junto a cultivos de cacao y el tren histórico de la Revolución.',
      },
      {
        id: 'u6-pob-3',
        title: 'Historia afroecuatoriana: Esmeraldas, libertad y marimba',
        character: 'sisa',
        characterLine:
          'Desde 1553 en Esmeraldas hasta la construcción del ferrocarril, ¡el pueblo afroecuatoriano llenó nuestro país de libertad, fuerza y música de marimba!',
        narration:
          'Según el cronista Miguel Cabello Balboa, hacia 1553 un barco que venía de Panamá naufragó en la costa norte (Esmeraldas); personas africanas esclavizadas escaparon, tomaron el pueblo de Pidí y se mezclaron con indígenas formando comunidades libres junto a líderes como Alonso de Illescas. Tras la abolición definitiva hacia 1860 llegaron también trabajadores de Jamaica para construir el ferrocarril andino, legándonos la marimba y una firme defensa de derechos.',
        keyConcepts: [
          'Miguel Cabello Balboa relata que hacia 1553 sobrevivientes de un barco de Panamá tomaron el pueblo de Pidí.',
          '~1860: libertad legal y aportes de migrantes de Jamaica en el ferrocarril; patrimonio de la marimba.',
        ],
        glossaryTerms: ['Cimarrones', 'Interculturalidad'],
        illustrationKey: 'u6-pob-3',
        artworkSrc: IMG_U6_POB_MARIMBA,
        artworkCaption: 'Marimba esmeraldeña celebrando la libertad y cultura afroecuatoriana.',
      },
      {
        id: 'u6-pob-4',
        title: 'Movilidad humana, crisis del 2000 y remesas',
        character: 'killa',
        characterLine:
          'La movilidad humana ocurre cuando las personas viajan buscando bienestar; ¡muchas familias enviaron remesas desde España o Estados Unidos!',
        narration:
          'La movilidad humana es el cambio temporal o definitivo de residencia por motivos económicos, educativos o familiares. Tras la crisis del año 2000 muchos ecuatorianos viajaron a España, Estados Unidos y Canadá enviando remesas para apoyar a sus seres queridos, surgiendo programas de apoyo como la Senami y el principio de ciudadanía universal.',
        keyConcepts: [
          'Movilidad humana: migración por trabajo o estudios (auge hacia España, EE. UU. y Canadá en 2000).',
          'Las remesas ayudan a los hogares, aunque la distancia familiar plantea desafíos.',
        ],
        glossaryTerms: ['Movilidad humana', 'Remesas'],
        illustrationKey: 'u6-pob-4',
        artworkSrc: IMG_U6_POB_MOVILIDAD,
        artworkCaption: 'Familias conectadas entre continentes mediante viajes y remesas.',
      },
      {
        id: 'u6-pob-5',
        title: 'Diversidad cultural e interculturalidad sin discriminación',
        character: 'sisa',
        characterLine:
          'No basta vivir en el mismo mapa: ¡la interculturalidad es dialogar con respeto, valorar todas las lenguas y decir no a cualquier burla!',
        narration:
          'La diversidad étnica y cultural del Ecuador —donde conviven nacionalidades y pueblos como los tsáchilas y los awá-coaiquer, junto a pueblos serranos, amazónicos, montubios, afroecuatorianos y mestizos— es nuestra mayor fortaleza. Practicar la interculturalidad significa tratar a todas las personas con igual dignidad, aprender de cada tradición y rechazar cualquier forma de racismo, xenofobia o discriminación.',
        keyConcepts: [
          'Entre las nacionalidades y pueblos que conviven en Ecuador están los tsáchilas y los awá-coaiquer.',
          'Interculturalidad: convivencia respetuosa y recíproca, rechazando el racismo y la discriminación.',
        ],
        glossaryTerms: ['Interculturalidad'],
        illustrationKey: 'u6-pob-5',
        artworkSrc: IMG_U6_POB_INTERCULTURALIDAD,
        artworkCaption: 'Círculo de amistad entre niños y niñas de todas las culturas ecuatorianas.',
        quiz: {
          question:
            '¿Qué significa vivir la interculturalidad en el Ecuador según lo aprendido en la unidad?',
          options: [
            'Respetar, valorar y dialogar en igualdad con todas las culturas rechazando la discriminación',
            'Exigir que todos los pueblos abandonen su idioma y tradiciones',
            'Tratar distinto a las personas según su lugar de origen',
          ],
          correctIndex: 0,
          feedbackCorrect:
            '¡Exacto! La interculturalidad se construye con respeto mutuo, igualdad y valoración de todas las culturas.',
          feedbackIncorrect:
            'Revisa la escena 5: la interculturalidad es una relación recíproca basada en el respeto.',
        },
      },
    ],
  },
  {
    id: 'u6-cambio-climatico-ec',
    unitId: 'u6',
    sectionId: 'convivencia',
    chapterTitle: 'Unidad 6 · El Ecuador de las conquistas',
    sectionTitle: 'La convivencia',
    pages: 'Págs. 151–152',
    dcd: 'CS.3.3.6 / CS.3.3.7',
    title: 'Ecuador frente al cambio climático',
    subtitle: 'Retroceso de glaciares, incendios en Quito, lluvias, salud y adiós al plástico',
    summary:
      'Cerramos el texto con Killa y Sisa observando en cinco escenas los cambios reales del clima en Ecuador y cómo actuar desde la escuela y el hogar.',
    leadCharacter: 'killa',
    coverKey: 'cover-u6-clima',
    coverImage: '/src/assets/images/cover_u6_cambio_climatico_1797463074230.jpg',
    scenes: [
      {
        id: 'u6-cli-1',
        title: 'Glaciares en retroceso y subida de +0,8 °C',
        character: 'killa',
        characterLine:
          '¡No ocurre solo en los polos! Los glaciares ecuatorianos perdieron un 28 % en diez años y el Cotopaxi retrocede cincuenta metros por año.',
        narration:
          'Entre 1960 y 2006 la temperatura promedio en Ecuador aumentó 0,8 °C. Esta subida acelera el derretimiento de nuestros nevados: la masa glaciar cayó un 28 % en una década y el hielo del volcán Cotopaxi retrocede unos 50 metros anuales, reduciendo reservas futuras de agua dulce.',
        keyConcepts: [
          '+0,8 °C entre 1960 y 2006 en el Ecuador.',
          'Pérdida del 28 % de glaciares en 10 años; el Cotopaxi retrocede ~50 m al año.',
        ],
        glossaryTerms: ['Efecto invernadero', 'Acuífero'],
        illustrationKey: 'u6-cli-1',
        artworkSrc: IMG_U6_CLI_GLACIARES,
        artworkCaption: 'Medición del retroceso del glaciar del Cotopaxi (-28 % en diez años).',
        diagramType: 'ecuador-clima',
        diagramTitle: 'Datos climáticos del Ecuador y soluciones ciudadanas',
      },
      {
        id: 'u6-cli-2',
        title: 'El largo verano de 2011 e incendios forestales',
        character: 'inti',
        characterLine:
          'En 2011 Quito vivió un verano larguísimo de mayo a noviembre: ¡los bosques secos ardieron con facilidad y el humo cubrió los valles!',
        narration:
          'Las sequías prolongadas vuelven muy vulnerables a los bosques cercanos a las ciudades. El intenso verano de 2011 en Quito (de mayo a noviembre) mostró cómo la falta de lluvias y el calor multiplican los incendios forestales, destruyendo fauna y contaminando el aire.',
        keyConcepts: [
          'Veranos extremos y secos (como Quito en 2011) disparan incendios forestales.',
          'Prevención: nunca quemar basura ni pastizales ni dejar fogatas sin apagar.',
        ],
        glossaryTerms: ['Hábitat'],
        illustrationKey: 'u6-cli-2',
        artworkSrc: IMG_U6_CLI_INCENDIOS,
        artworkCaption: 'Incendio forestal en laderas secas próximas a la ciudad durante sequía.',
      },
      {
        id: 'u6-cli-3',
        title: 'Lluvias desfasadas y desafíos para sembrar',
        character: 'amaru',
        characterLine:
          'Nuestros abuelos sabían en qué mes llegaban las lluvias para sembrar maíz; hoy los aguaceros llegan tarde o caen todos de golpe.',
        narration:
          'En el noroccidente llueve menos días pero con tormentas intensas; en la Costa sur y Oriente aumentan las noches calurosas. Este desfase de estaciones desorienta a los agricultores sobre cuándo sembrar y cosechar, poniendo en riesgo los alimentos diarios.',
        keyConcepts: [
          'Menos días de lluvia pero aguaceros más bruscos y noches más cálidas.',
          'Desfase estacional dificulta la planificación agrícola tradicional.',
        ],
        glossaryTerms: ['Fértil'],
        illustrationKey: 'u6-cli-3',
        artworkSrc: IMG_U6_CLI_LLUVIAS,
        artworkCaption: 'Agricultor observando lluvias irregulares sobre su parcela de maíz.',
      },
      {
        id: 'u6-cli-4',
        title: 'Riesgos en la salud: dengue, malaria y Chagas',
        character: 'killa',
        characterLine:
          'El cambio climático también cuida o enferma nuestra salud: ¡las lluvias estancadas y el calor aumentan infecciones y mosquitos!',
        narration:
          'Las variaciones extremas de calor y humedad incrementan enfermedades respiratorias, infecciones diarreicas y padecimientos transmitidos por insectos (dengue, malaria y mal de Chagas), exigiendo agua segura, vacunas y evitar charcos donde se crían mosquitos.',
        keyConcepts: [
          'Aumento de enfermedades respiratorias, diarreicas y transmitidas por vectores.',
          'Prevenir eliminando agua estancada y cuidando la higiene del agua potable.',
        ],
        glossaryTerms: ['Acuífero'],
        illustrationKey: 'u6-cli-4',
        artworkSrc: IMG_U6_CLI_SALUD,
        artworkCaption: 'Centro de prevención sanitaria cuidando la salud comunitaria ante el clima.',
      },
      {
        id: 'u6-cli-5',
        title: 'Reciclaje escolar y adiós a las fundas plásticas',
        character: 'sisa',
        characterLine:
          '¡Terminamos el viaje con acción! En casa y en la escuela podemos reciclar, exigir cuidado industrial y cambiar fundas plásticas por bolsas de tela.',
        narration:
          'Frente al cambio climático, Ecuador impulsa responsabilidad ambiental en las industrias, proyectos escolares de reciclaje e impuestos a las fundas plásticas de un solo uso para proteger ríos y océanos. Llevar bolsas de tela y termos reutilizables convierte a cada estudiante en guardián del planeta.',
        keyConcepts: [
          'Responsabilidad industrial y campañas escolares de reciclaje en tres tachos.',
          'Sustituir fundas plásticas de un solo uso por bolsas de tela reutilizables.',
        ],
        glossaryTerms: ['Fotosíntesis'],
        illustrationKey: 'u6-cli-5',
        artworkSrc: IMG_U6_CLI_RECICLAJE,
        artworkCaption: 'Bolsa de tela reutilizable junto a tachos de reciclaje escolar.',
        quiz: {
          question:
            '¿Qué alternativa práctica puedes aplicar todos los días para reducir las fundas plásticas de un solo uso?',
          options: [
            'Llevar bolsas de tela reutilizables y canastas al hacer compras',
            'Pedir doble funda plástica para cada fruta',
            'Quemar los envases plásticos en el patio',
          ],
          correctIndex: 0,
          feedbackCorrect:
            '¡Excelente cierre de libro! Las bolsas de tela reutilizables evitan toneladas de plástico en ríos y océanos.',
          feedbackIncorrect:
            'Piensa en algo duradero y reutilizable como la tela o canastas de fibras naturales.',
        },
      },
    ],
  },
];
