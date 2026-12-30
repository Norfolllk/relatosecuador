import { TopicStory } from '../types/curriculum';

const IMG_SENORIOS = '/src/assets/images/story_senorios_diversidad_1797459649370.jpg';
const IMG_PLANETA = '/src/assets/images/story_convivencia_planeta_1797459650153.jpg';
const IMG_U5_SEN_BALSAS = '/src/assets/images/scene_u5_sen2_balsas_costa_1797462498139.jpg';
const IMG_U5_SEN_PUKARAS = '/src/assets/images/scene_u5_sen3_pukaras_oriente_1797462496996.jpg';
const IMG_U5_SEN_YAHUARCOCHA = '/src/assets/images/scene_u5_sen4_yahuarcocha_1797462498946.jpg';
const IMG_U5_SEN_GUARANIES = '/src/assets/images/scene_u5_sen5_guaranies_sur_1797462499301.jpg';
const IMG_U5_DIV_ORIGENES = '/src/assets/images/scene_u5_div1_origenes_1797462499928.jpg';
const IMG_U5_DIV_CENSO = '/src/assets/images/scene_u5_div2_censo_inec_1797462943143.jpg';
const IMG_U5_DIV_REGIONES = '/src/assets/images/scene_u5_div3_regiones_poblacion_1797462942638.jpg';
const IMG_U5_DIV_VESTIMENTA = '/src/assets/images/scene_u5_div4_vestimenta_sabores_1797462942348.jpg';
const IMG_U5_DIV_FIESTAS = '/src/assets/images/scene_u5_div5_fiestas_provincias_1797462943442.jpg';
const IMG_U5_CAL_INVERNADERO = '/src/assets/images/scene_u5_cal1_efecto_invernadero_1797462944275.jpg';
const IMG_U5_CAL_KIOTO = '/src/assets/images/scene_u5_cal2_gases_kioto_1797462944265.jpg';
const IMG_U5_CAL_CLIMA = '/src/assets/images/scene_u5_cal3_clima_mosquitos_1797463630475.jpg';
const IMG_U5_CAL_CORALES = '/src/assets/images/scene_u5_cal4_sequia_corales_1797463630000.jpg';

export const UNIT5_STORIES: TopicStory[] = [
  {
    id: 'u5-senorios',
    unitId: 'u5',
    sectionId: 'historia',
    chapterTitle: 'Unidad 5 · Una nueva historia',
    sectionTitle: 'Historia e identidad',
    pages: 'Págs. 104–112',
    dcd: 'CS.3.1.3',
    title: 'Los señoríos étnicos y el gran mercado tianguez',
    subtitle: 'Llactas, Costa, Sierra y Oriente, confederaciones y los guaraníes en el mundo',
    summary:
      'Amaru recorre en cinco escenas la organización de las llactas, el comercio mindalae, los señoríos de cada región, Yahuarcocha y el contraste con los guaraníes.',
    leadCharacter: 'amaru',
    coverKey: 'cover-u5-senorios',
    coverImage: '/src/assets/images/cover_u5_senorios_1797462497343.jpg',
    worldConnection: {
      title: 'Mientras tanto en el mundo: ¿Guaraníes o huaoranis?',
      page: 'Pág. 112',
      note: 'Aunque sus nombres suenan parecido, los huaoranis viven en la Amazonía ecuatoriana y los guaraníes ("guerrero") habitan en Uruguay, Argentina, Brasil y Bolivia, adorando a Tupáo y Añanga.',
    },
    scenes: [
      {
        id: 'u5-sen-1',
        title: 'Llactas, caciques, microverticalidad y tianguez',
        character: 'amaru',
        characterLine:
          'Desde el año 550 a. C., los pueblos formaron comunidades llamadas llactas, donde el pueblo trabajaba en mingas y los mindalaes viajaban al gran mercado tianguez.',
        narration:
          'En el Período de Integración surgieron los señoríos étnicos: llactas gobernadas por un cacique o curaca que repartía tierras. Para conseguir alimentos de distintos climas practicaban la microverticalidad y enviaban delegados (camayuj) y comerciantes especializados (mindalaes) a los grandes mercados llamados tianguez.',
        keyConcepts: [
          'Llactas dirigidas por un cacique o curaca y trabajo colectivo en mingas.',
          'Microverticalidad, delegados camayuj y comerciantes mindalaes en los tianguez.',
        ],
        glossaryTerms: ['Llactas', 'Microverticalidad', 'Mindalaes', 'Tianguez', 'Camayuj'],
        illustrationKey: 'u5-sen-1',
        artworkSrc: IMG_SENORIOS,
        artworkCaption: 'Gran mercado tianguez reuniendo productos de Costa, Sierra y Oriente.',
        diagramType: 'senorios-estructura',
        diagramTitle: 'Estructura y reciprocidad de los señoríos étnicos',
        hotspots: [
          {
            id: 'hs-mindala-1',
            label: 'Comercio mindalae',
            x: 34,
            y: 66,
            concept: 'Intercambio interregional',
            detail: 'Llevaban tejidos andinos y regresaban con sal, pescado, ají y concha Spondylus.',
          },
        ],
      },
      {
        id: 'u5-sen-2',
        title: 'Señoríos de la Costa: navegantes y monedas-hacha',
        character: 'sisa',
        characterLine:
          '¡En la Costa navegaron en enormes balsas de palo de balsa con velas triangulares llevando concha Spondylus hasta México y Perú!',
        narration:
          'En el Litoral florecieron Atacames (unido a La Tolita en la costa norte y famoso por su orfebrería en oro y platino), Manteño-Huancavilca (grandes navegantes con ciudad principal Jocay y complejos urbanos en Salango, Puerto López, Machalilla y Agua Blanca, donde levantaron albarradas y asientos de piedra en forma de U) y Milagro-Quevedo (constructores de montículos o tolas, camellones y monedas-hacha de cobre).',
        keyConcepts: [
          'Atacames–La Tolita (oro y platino) y Milagro-Quevedo (tolas en fila y monedas-hacha).',
          'Manteño-Huancavilca: ciudad principal Jocay, complejos Salango, Puerto López, Machalilla y Agua Blanca, y asientos en U.',
        ],
        glossaryTerms: ['Albarradas', 'Concha Spondylus', 'Camellones'],
        illustrationKey: 'u5-sen-2',
        artworkSrc: IMG_U5_SEN_BALSAS,
        artworkCaption: 'Balsa manteño-huancavilca navegando el Pacífico con velas y Spondylus.',
      },
      {
        id: 'u5-sen-3',
        title: 'Señoríos de la Sierra y del Oriente amazónico',
        character: 'inti',
        characterLine:
          'En los Andes levantaron pirámides truncadas llamadas pucarás, ¡y en la selva los Quijos y Cofanes defendieron su libertad!',
        narration:
          'En la Sierra vivieron Pastos y Quillacingas (750–1532 d. C., en Carchi y el sur de Colombia), Caranquis, Cochasquíes (constructoras de pirámides pucarás), Quitus (famoso centro tianguez), Yumbos (piscinas ceremoniales de Tulipe), Panzaleos, Puruháes, Cañaris (terrazas de piedra) y Paltas; en la Sierra se deformaba el cráneo a niños menores de tres años como distinción social. En el Oriente sobresalieron los Quijos —que cazaban con bodoquera o cerbatana de flechas envenenadas— y los guerreros Cofanes.',
        keyConcepts: [
          'Pastos y Quillacingas (750–1532 d. C., Carchi y sur de Colombia); en la Sierra se deformaba el cráneo antes de los tres años como distinción social.',
          'Oriente: Quijos (cazaban con bodoquera o cerbatana y flechas envenenadas) y Cofanes.',
        ],
        glossaryTerms: ['Tianguez', 'Llactas', 'Bodoquera'],
        illustrationKey: 'u5-sen-3',
        artworkSrc: IMG_U5_SEN_PUKARAS,
        artworkCaption: 'Pirámides pucarás de Cochasquí y terrazas de piedra andinas.',
      },
      {
        id: 'u5-sen-4',
        title: 'Confederaciones y la resistencia de Yahuarcocha',
        character: 'inti',
        characterLine:
          'Cuando el ejército inca avanzó desde el sur hacia 1465, los señoríos del norte se unieron en una valiente confederación.',
        narration:
          'Para defender sus tierras o comerciar mejor, varios señoríos formaban confederaciones bajo un jefe común. La confederación Cayambi-Otavalo-Caranqui resistió años frente a Túpac Yupanqui y Huayna Cápac hasta la batalla de Yahuarcocha. En total, los incas estuvieron unos 80 años en el sur y 40 en el norte del actual Ecuador, tiempo suficiente para imponer idioma, religión y organización económica, política y social.',
        keyConcepts: [
          'La confederación Cayambi-Otavalo-Caranqui resistió hasta Yahuarcocha.',
          'Dominio inca: unos 80 años en el sur y 40 en el norte del actual Ecuador.',
        ],
        glossaryTerms: ['Llactas'],
        illustrationKey: 'u5-sen-4',
        artworkSrc: IMG_U5_SEN_YAHUARCOCHA,
        artworkCaption: 'Alianza de jefes cayambis y caranquis junto al lago Yahuarcocha.',
      },
      {
        id: 'u5-sen-5',
        title: 'Mientras tanto en el mundo: ¿Guaraníes o huaoranis?',
        character: 'killa',
        characterLine:
          '¡No confundas los nombres! Los huaoranis son de nuestra Amazonía, mientras los guaraníes vivieron miles de kilómetros al sureste.',
        narration:
          'Entre 1300 y 1527, en Uruguay, Argentina, Brasil y Bolivia vivieron los guaraníes (cuyo nombre significa "guerrero"), agricultores de maíz y mandioca que veneraban a las deidades Tupáo (dios supremo) y Añanga (espíritu protector). Su nombre suena parecido al de nuestros huaoranis amazónicos, pero pertenecen a regiones muy distintas de Sudamérica.',
        keyConcepts: [
          'Guaraníes (Uruguay, Argentina, Brasil, Bolivia) vs. Huaoranis (Amazonía ecuatoriana).',
          'Los guaraníes adoraban a Tupáo y Añanga y resistieron largo tiempo.',
        ],
        glossaryTerms: ['Interculturalidad'],
        illustrationKey: 'u5-sen-5',
        artworkSrc: IMG_U5_SEN_GUARANIES,
        artworkCaption: 'Aldea selvática del sur del continente donde habitaron los pueblos guaraníes.',
        quiz: {
          question:
            '¿Cómo se llamaban los comerciantes especializados que acudían a los grandes mercados llamados tianguez?',
          options: ['Mindalaes', 'Chasquis', 'Mitmaj'],
          correctIndex: 0,
          feedbackCorrect:
            '¡Exacto! Los mindalaes eran los comerciantes que conectaban los tianguez de Costa, Sierra y Oriente.',
          feedbackIncorrect:
            'Pista: los chasquis eran mensajeros incas y los mitmaj colonos trasladados; busca el término de la escena 1.',
        },
      },
    ],
  },
  {
    id: 'u5-diversidad-censo',
    unitId: 'u5',
    sectionId: 'espacio',
    chapterTitle: 'Unidad 5 · Una nueva historia',
    sectionTitle: 'Los seres humanos en el espacio',
    pages: 'Págs. 113–116',
    dcd: 'CS.3.2.10 / CS.3.2.11 / CS.3.2.12',
    title: 'Somos muchos colores, músicas y sabores',
    subtitle: 'Raíces diversas, el censo del INEC, datos regionales, vestimenta y fiestas',
    summary:
      'Sisa revisa en cinco paradas cómo nació la diversidad ecuatoriana, qué hace el INEC, cuántos vivimos en cada región y cómo vestimos y celebramos.',
    leadCharacter: 'sisa',
    coverKey: 'cover-u5-diversidad',
    coverImage: '/src/assets/images/cover_censo_fiestas_1797461265050.jpg',
    scenes: [
      {
        id: 'u5-div-1',
        title: 'Nuestros orígenes diversos y solidarios',
        character: 'sisa',
        characterLine:
          'Somos un país tejido con raíces indígenas, mestizas, afroecuatorianas, montubias y de familias llegadas de todo el planeta.',
        narration:
          'Una teoría indica que hace unos 12 000 años llegaron los primeros pueblos indígenas desde Asia y Oceanía; desde 1492 surgió el mestizaje; y personas africanas —entre ellas valientes cimarrones que escaparon hacia la libertad— formaron comunidades afroecuatorianas en Esmeraldas, el Chota y todo el país, sumándose migrantes de Europa, Asia y América.',
        keyConcepts: [
          'Teoría de poblamiento: primeros habitantes llegados hace unos 12 000 años desde Asia y Oceanía.',
          'Los cimarrones conquistaron su libertad y forjaron comunidades afroecuatorianas.',
        ],
        glossaryTerms: ['Cimarrones', 'Interculturalidad'],
        illustrationKey: 'u5-div-1',
        artworkSrc: IMG_U5_DIV_ORIGENES,
        artworkCaption: 'Encuentro solidario de las múltiples raíces culturales del Ecuador.',
      },
      {
        id: 'u5-div-2',
        title: 'El censo, el INEC, el Registro Civil y la PEA',
        character: 'killa',
        characterLine:
          'Para construir escuelas y hospitales donde más hacen falta, ¡el INEC realiza censos contando cuántos somos y cómo vivimos!',
        narration:
          'El Instituto Nacional de Estadísticas y Censos (INEC), junto con el Registro Civil, mide periódicamente la población del Ecuador: edad, género, esperanza de vida y Población Económicamente Activa (PEA), es decir, quienes están en edad y capacidad de trabajar.',
        keyConcepts: [
          'El INEC y el Registro Civil recopilan datos oficiales mediante el censo.',
          'La PEA indica cuántas personas aportan trabajo y producción al país.',
        ],
        glossaryTerms: ['Interculturalidad'],
        illustrationKey: 'u5-div-2',
        artworkSrc: IMG_U5_DIV_CENSO,
        artworkCaption: 'Tabla de registro estadístico del INEC midiendo población y servicios.',
        diagramType: 'censo-diversidad',
        diagramTitle: 'Gráficos de autoidentificación y regiones del censo',
      },
      {
        id: 'u5-div-3',
        title: '¿Cuántos somos y dónde vivimos? (15,74 M)',
        character: 'killa',
        characterLine:
          'Casi la mitad vive en la Costa y otro tanto en la Sierra, mientras la Amazonía y Galápagos tienen menos habitantes para cuidar su naturaleza.',
        narration:
          'Según las cifras del libro, Ecuador suma 15,74 millones de habitantes: 71,9 % mestizos, 7,4 % montubios, 7,2 % afroecuatorianos, 7 % indígenas, 6,1 % blancos y 0,4 % otros. Por regiones: 50,1 % habita en la Costa, 44,6 % en la Sierra, 5,1 % en la Amazonía y 0,2 % en Galápagos.',
        keyConcepts: [
          'Autoidentificación: 71,9 % mestizos, 7,4 % montubios, 7,2 % afroecuatorianos, 7 % indígenas, 6,1 % blancos.',
          'Distribución regional: Costa 50,1 %, Sierra 44,6 %, Oriente 5,1 %, Galápagos 0,2 %.',
        ],
        glossaryTerms: ['Archipiélago'],
        illustrationKey: 'u5-div-3',
        artworkSrc: IMG_U5_DIV_REGIONES,
        artworkCaption: 'Barras proporcionales de población entre Costa, Sierra, Oriente e Insular.',
      },
      {
        id: 'u5-div-4',
        title: 'Vestimenta típica y sabores de cada región',
        character: 'sisa',
        characterLine:
          'Mira el anaco negro de las mujeres saraguro, la guayabera ligera montubia y el itip tejido del pueblo shuar: ¡cada traje cuenta su historia!',
        narration:
          'Nuestra gastronomía regional mezcla frutos del mar en el encebollado costeño, granos y papas en el locro andino y maito de pescado amazónico. En vestimenta destacan el sombrero blanco y anaco de los Saraguros, la guayabera y falda floreada montubia, y el karachi e itip tradicional shuar.',
        keyConcepts: [
          'Vestimentas emblemáticas: Saraguro (anaco y sombrero), Montubio (guayabera) y Shuar (karachi e itip).',
          'Cada región aporta platos típicos con ingredientes propios de su piso climático.',
        ],
        glossaryTerms: ['Interculturalidad'],
        illustrationKey: 'u5-div-4',
        artworkSrc: IMG_U5_DIV_VESTIMENTA,
        artworkCaption: 'Trajes tradicionales de los pueblos Saraguro, Montubio y Shuar.',
      },
      {
        id: 'u5-div-5',
        title: 'Fiestas y costumbres de nuestras provincias',
        character: 'inti',
        characterLine:
          '¡Todo el año celebramos música y gratitud! Desde el Carnaval de Guaranda y el Inti Raymi hasta la Mama Negra y las Flores y Frutas.',
        narration:
          'Las fiestas unen a pueblos enteros: el Carnaval de Guaranda en Bolívar, el Inti Raymi del Sol en Cañar e Imbabura, La Mama Negra en Latacunga, el Yamor en Otavalo, la romería de la Virgen del Cisne en Loja y la Fiesta de las Flores y las Frutas en Ambato.',
        keyConcepts: [
          'Fiestas principales: Guaranda, Inti Raymi, Mama Negra, Yamor, Virgen del Cisne y Flores y Frutas.',
          'Las celebraciones fortalecen la memoria colectiva y el turismo cultural.',
        ],
        glossaryTerms: ['Interculturalidad'],
        illustrationKey: 'u5-div-5',
        artworkSrc: IMG_U5_DIV_FIESTAS,
        artworkCaption: 'Desfile nocturno colorido de comparsas tradicionales ecuatorianas.',
        quiz: {
          question:
            '¿Cuál es la institución ecuatoriana encargada de organizar el censo periódico de la población?',
          options: [
            'El Instituto Nacional de Estadísticas y Censos (INEC)',
            'La Reserva Marina de Galápagos',
            'El Consejo del Camino Real',
          ],
          correctIndex: 0,
          feedbackCorrect:
            '¡Correcto! El INEC realiza los censos con apoyo del Registro Civil para conocer cómo vive el país.',
          feedbackIncorrect:
            'Revisa la escena 2: sus siglas oficiales son INEC.',
        },
      },
    ],
  },
  {
    id: 'u5-calentamiento',
    unitId: 'u5',
    sectionId: 'convivencia',
    chapterTitle: 'Unidad 5 · Una nueva historia',
    sectionTitle: 'La convivencia',
    pages: 'Págs. 117–122',
    dcd: 'CS.3.3.5 / CS.3.3.7',
    title: 'La Tierra con fiebre: el calentamiento global',
    subtitle: 'Efecto invernadero natural, CO₂ y metano, efectos globales y metas del NRDC',
    summary:
      'Killa explica en cinco pasos por qué el efecto invernadero natural nos da vida, qué gases provocan fiebre planetaria y cómo frenarla juntos.',
    leadCharacter: 'killa',
    coverKey: 'cover-u5-calentamiento',
    coverImage: '/src/assets/images/cover_calentamiento_tierra_1797461265311.jpg',
    scenes: [
      {
        id: 'u5-cal-1',
        title: 'Efecto invernadero natural vs. calentamiento global',
        character: 'killa',
        characterLine:
          'El efecto invernadero natural es una cobija delgada que permite la vida; ¡el calentamiento global es poner demasiadas cobijas y darle fiebre a la Tierra!',
        narration:
          'Los gases naturales de la atmósfera retienen parte del calor solar para evitar que el planeta sea una bola de hielo: eso es el efecto invernadero natural. El calentamiento global, en cambio, es el aumento rápido de temperatura causado desde fines del siglo XIX por el exceso de gases humanos.',
        keyConcepts: [
          'Efecto invernadero natural: fenómeno benéfico e indispensable para la vida.',
          'Calentamiento global: recalentamiento excesivo causado por actividades humanas.',
        ],
        glossaryTerms: ['Efecto invernadero'],
        illustrationKey: 'u5-cal-1',
        artworkSrc: IMG_U5_CAL_INVERNADERO,
        artworkCaption: 'Rayos solares equilibrados por la capa atmosférica natural de la Tierra.',
        diagramType: 'efecto-invernadero',
        diagramTitle: 'Efecto invernadero natural vs. Calentamiento global',
      },
      {
        id: 'u5-cal-2',
        title: 'CO₂, metano (CH₄) y el Tratado de Kioto',
        character: 'killa',
        characterLine:
          'Autos, fábricas, incendios y basura liberan dióxido de carbono y metano que atrapan calor extra; ¡por eso muchos países firmaron Kioto!',
        narration:
          'El transporte, la generación de energía con petróleo o carbón, la quema de bosques y los rellenos de desechos emiten gases de efecto invernadero: vapor de agua, dióxido de carbono (CO₂), metano (CH₄), óxido nitroso (N₂O), hidrofluorocarbonos (HFC), perfluorocarbonos (PFC) y hexafluoruro de azufre (SF₆). Para reducirlos, numerosas naciones impulsaron acuerdos internacionales como el Tratado de Kioto.',
        keyConcepts: [
          'Gases de efecto invernadero: vapor de agua, CO₂, CH₄, N₂O, HFC, PFC y SF₆.',
          'Fuentes mayores: transporte, industria energética, deforestación y desechos.',
        ],
        glossaryTerms: ['Efecto invernadero'],
        illustrationKey: 'u5-cal-2',
        artworkSrc: IMG_U5_CAL_KIOTO,
        artworkCaption: 'Chimeneas industriales emitiendo gases junto al compromiso del Tratado de Kioto.',
      },
      {
        id: 'u5-cal-3',
        title: 'Efectos en el clima, aguas y enfermedades',
        character: 'sisa',
        characterLine:
          'Cuando el aire se calienta más de la cuenta, las lluvias se vuelven extremas, los ríos evaporan más y los mosquitos suben a nuevas ciudades.',
        narration:
          'El calentamiento global intensifica tormentas e inundaciones, reduce el caudal de aguas superficiales concentrando contaminantes y amplía las zonas cálidas donde se reproducen mosquitos transmisores de dengue y malaria.',
        keyConcepts: [
          'Lluvias extremas, inundaciones y mayor evaporación de ríos y lagunas.',
          'Expansión de mosquitos transmisores de enfermedades como dengue y malaria.',
        ],
        glossaryTerms: ['Hábitat'],
        illustrationKey: 'u5-cal-3',
        artworkSrc: IMG_U5_CAL_CLIMA,
        artworkCaption: 'Viviendas inundadas y alerta sanitaria por proliferación de mosquitos.',
      },
      {
        id: 'u5-cal-4',
        title: 'Impacto en agricultura, acuíferos, manglares y corales',
        character: 'amaru',
        characterLine:
          'La tierra se agrieta, el agua salada del mar invade pozos subterráneos ¡y los corales pierden la luz que necesitan para la fotosíntesis!',
        narration:
          'También sufren los suelos agrícolas por sequías, la tundra y taiga se descongelan, los acuíferos subterráneos se salinizan al subir el nivel del mar, y los manglares y arrecifes de coral pierden su capacidad de realizar fotosíntesis bajo aguas más turbias y cálidas.',
        keyConcepts: [
          'Sequías agrícolas y salinización de acuíferos subterráneos costeros.',
          'Afectación grave a tundra, manglares y arrecifes de coral.',
        ],
        glossaryTerms: ['Acuífero', 'Fotosíntesis'],
        illustrationKey: 'u5-cal-4',
        artworkSrc: IMG_U5_CAL_CORALES,
        artworkCaption: 'Suelo agrícola agrietado y blanqueamiento de arrecifes de coral.',
      },
      {
        id: 'u5-cal-5',
        title: 'Hábitos cotidianos y las 4 metas del NRDC',
        character: 'sisa',
        characterLine:
          '¡Ir en bici, secar la ropa al sol, plantar árboles y usar energía del viento pueden reducir el impacto climático en un 60 % para 2050!',
        narration:
          'En casa podemos usar bicicleta, secar la ropa al sol, llevar bolsas de tela, desenchufar aparatos y plantar árboles. A escala mundial, el NRDC propone cuatro metas para bajar un 60 % el impacto al 2050: mayor eficiencia energética, capturar carbono del carbón, vehículos híbridos/eléctricos y energías limpias como la eólica.',
        keyConcepts: [
          'Hábitos diarios: bicicleta, secado al sol, bolsas de tela, desenchufar equipos, reforestar.',
          '4 metas NRDC: eficiencia, menos carbón, autos limpios y energías renovables.',
        ],
        glossaryTerms: ['Efecto invernadero', 'Fotosíntesis'],
        illustrationKey: 'u5-cal-5',
        artworkSrc: IMG_PLANETA,
        artworkCaption: 'Estudiantes sembrando árboles frente a nevados andinos y turbinas eólicas.',
        hotspots: [
          {
            id: 'hs-eolica-5',
            label: 'Energía eólica limpia',
            x: 86,
            y: 28,
            concept: 'Renovables NRDC',
            detail: 'Aprovechar el viento genera electricidad sin liberar dióxido de carbono.',
          },
        ],
        quiz: {
          question:
            '¿Cuál de estas acciones cotidianas ayuda directamente a combatir el calentamiento global según la unidad?',
          options: [
            'Secar la ropa al sol, usar bicicleta, desenchufar aparatos y plantar árboles',
            'Dejar encendidos todos los televisores y luces de casa',
            'Talar bosques para construir más carreteras',
          ],
          correctIndex: 0,
          feedbackCorrect:
            '¡Genial! Ahorrar energía, moverse sin humo y plantar árboles ayudan a enfriar el planeta.',
          feedbackIncorrect:
            'Recuerda: buscamos hábitos que ahorren electricidad y absorban CO₂.',
        },
      },
    ],
  },
];
