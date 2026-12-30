// Auto-generated & synced with public/assets/aistudio/atlas-culturas-lugares_61a999cd.html
// Includes all 160 records (122 base + 38 add-11..add-48 textbook records).
import { UnitId } from '../types/curriculum';

export type BaseAtlasKind =
  | 'principal'
  | 'cultura'
  | 'pueblo'
  | 'lugar'
  | 'area-protegida'
  | 'hito';

export type BaseAtlasEraId =
  | 'geologico_arcaico'
  | 'preceramico'
  | 'formativo'
  | 'integracion'
  | 'incario'
  | 'colonia_republica'
  | 'hitos_leyes'
  | 'geografia_actualidad';

export interface BaseAtlasGeo {
  era: BaseAtlasEraId;
  sortYear: number;
  scope: 'ecuador' | 'mundo';
  lon: number;
  lat: number;
  isGalapagos?: boolean;
  regionLabel: string;
}

export type BaseAtlasFicha = [
  string, // lugar
  string, // provincia o departamento
  string, // capital
  string, // latitud texto
  string, // longitud texto
  string, // precisión
  string[], // 3 escenas [vista superior, isométrica, nivel del suelo]
  string[], // 4 límites [N, S, E, O]
  string, // fidelidad
];

export interface BaseAtlasEntry {
  id: string;
  unitId: UnitId;
  units?: UnitId[];
  storyId: string;
  sceneId: string;
  kind: BaseAtlasKind;
  name: string;
  location: string;
  period: string;
  summary: string;
  tags: string[];
  geo: BaseAtlasGeo;
  isGalapagos?: boolean;
  linkedSiteId?: string;
  eras: BaseAtlasEraId[];
  ficha: BaseAtlasFicha | null;
}

export interface BaseAtlasEra {
  id: BaseAtlasEraId;
  label: string;
  range: string;
  accent: string;
  bg: string;
  border: string;
}

export interface BaseAtlasUnitMeta {
  id: UnitId;
  number: number;
  title: string;
  pages: string;
}

export interface BaseAtlasStoryMeta {
  id: string;
  unitId: UnitId;
  title: string;
  sceneCount: number;
}

export interface SouthAmericaPoly {
  n: string;
  r: [number, number][];
}

export const BASE_ATLAS_HTML_URL = '/assets/aistudio/atlas-culturas-lugares_61a999cd.html';

export const BASE_ATLAS_GENERATED_AT: string = "28 de diciembre de 2026";

export const BASE_ATLAS_UNITS: BaseAtlasUnitMeta[] = [
  {
    "id": "u3",
    "number": 3,
    "title": "Ecuador precolombino",
    "pages": "Págs. 60–81"
  },
  {
    "id": "u4",
    "number": 4,
    "title": "Conociendo mi país",
    "pages": "Págs. 82–101"
  },
  {
    "id": "u5",
    "number": 5,
    "title": "Una nueva historia",
    "pages": "Págs. 102–123"
  },
  {
    "id": "u6",
    "number": 6,
    "title": "El Ecuador de las conquistas",
    "pages": "Págs. 124–153"
  }
];

export const BASE_ATLAS_STORIES: BaseAtlasStoryMeta[] = [
  {
    "id": "u3-agricultura",
    "unitId": "u3",
    "title": "El secreto de la semilla dorada",
    "sceneCount": 5
  },
  {
    "id": "u3-transicion-ecuador",
    "unitId": "u3",
    "title": "Del viaje sin descanso a los primeros pueblos",
    "sceneCount": 5
  },
  {
    "id": "u3-amazonia",
    "unitId": "u3",
    "title": "Aventura por la selva y los ríos de la Amazonía",
    "sceneCount": 5
  },
  {
    "id": "u3-galapagos",
    "unitId": "u3",
    "title": "Las islas encantadas de fuego y mar",
    "sceneCount": 5
  },
  {
    "id": "u3-areas-protegidas",
    "unitId": "u3",
    "title": "Los guardianes del 20 % del Ecuador",
    "sceneCount": 5
  },
  {
    "id": "u4-nomadismo-valdivia",
    "unitId": "u4",
    "title": "La aldea de Real Alto y las conchas viajeras",
    "sceneCount": 5
  },
  {
    "id": "u4-ceramica",
    "unitId": "u4",
    "title": "Barro, fuego y arte en seis culturas",
    "sceneCount": 5
  },
  {
    "id": "u4-sociedades-textil",
    "unitId": "u4",
    "title": "Oficios, textiles y el eco de los Andes",
    "sceneCount": 5
  },
  {
    "id": "u4-volcanes-climas",
    "unitId": "u4",
    "title": "Gigantes nevados, ríos y mochila lista",
    "sceneCount": 5
  },
  {
    "id": "u4-cuidado-areas",
    "unitId": "u4",
    "title": "Seis compromisos para proteger nuestro hogar",
    "sceneCount": 5
  },
  {
    "id": "u5-senorios",
    "unitId": "u5",
    "title": "Los señoríos étnicos y el gran mercado tianguez",
    "sceneCount": 5
  },
  {
    "id": "u5-diversidad-censo",
    "unitId": "u5",
    "title": "Somos muchos colores, músicas y sabores",
    "sceneCount": 5
  },
  {
    "id": "u5-calentamiento",
    "unitId": "u5",
    "title": "La Tierra con fiebre: el calentamiento global",
    "sceneCount": 5
  },
  {
    "id": "u6-imperio-inca",
    "unitId": "u6",
    "title": "El Imperio inca, sus cuatro Suyos y el chasqui corredor",
    "sceneCount": 5
  },
  {
    "id": "u6-crisis-incario",
    "unitId": "u6",
    "title": "Los incas en el norte y la historia de Atahualpa",
    "sceneCount": 5
  },
  {
    "id": "u6-huellas-incas",
    "unitId": "u6",
    "title": "Piedras que cuentan historia: Caranqui, Callo e Ingapirca",
    "sceneCount": 5
  },
  {
    "id": "u6-poblaciones-movilidad",
    "unitId": "u6",
    "title": "Raíces, luchas, viajes y respeto mutuo",
    "sceneCount": 5
  },
  {
    "id": "u6-cambio-climatico-ec",
    "unitId": "u6",
    "title": "Ecuador frente al cambio climático",
    "sceneCount": 5
  }
];

export const BASE_ATLAS_KIND_LABELS: Record<BaseAtlasKind, string> = {
  "principal": "Lugar principal",
  "cultura": "Cultura",
  "pueblo": "Pueblo / Nacionalidad",
  "lugar": "Lugar / Sitio",
  "area-protegida": "Área protegida",
  "hito": "Hito"
};

export const BASE_ATLAS_KIND_COLORS: Record<
  BaseAtlasKind,
  { hex: string; bg: string; text: string; border: string; chip: string }
> = {
  principal: {
    hex: '#BE123C',
    bg: '#FFE4E6',
    text: '#881337',
    border: '#FDA4AF',
    chip: 'bg-rose-100 text-rose-900 border-rose-300',
  },
  cultura: {
    hex: '#B45309',
    bg: '#FEF3C7',
    text: '#78350F',
    border: '#FCD34D',
    chip: 'bg-amber-100 text-amber-900 border-amber-300',
  },
  pueblo: {
    hex: '#7E22CE',
    bg: '#F3E8FF',
    text: '#581C87',
    border: '#D8B4FE',
    chip: 'bg-purple-100 text-purple-900 border-purple-300',
  },
  lugar: {
    hex: '#0369A1',
    bg: '#E0F2FE',
    text: '#0C4A6E',
    border: '#7DD3FC',
    chip: 'bg-sky-100 text-sky-900 border-sky-300',
  },
  'area-protegida': {
    hex: '#047857',
    bg: '#D1FAE5',
    text: '#064E3B',
    border: '#6EE7B7',
    chip: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  },
  hito: {
    hex: '#57534E',
    bg: '#F5F5F4',
    text: '#292524',
    border: '#D6D3D1',
    chip: 'bg-stone-100 text-stone-800 border-stone-300',
  },
};

export const BASE_ATLAS_ERAS: BaseAtlasEra[] = [
  {
    "id": "geologico_arcaico",
    "label": "Geología y Arcaico",
    "range": "~100 M – 2 M años",
    "accent": "#44403C",
    "bg": "#F5F5F4",
    "border": "#A8A29E"
  },
  {
    "id": "preceramico",
    "label": "Precerámico y orígenes",
    "range": "Antes de 3500 a. C.",
    "accent": "#92400E",
    "bg": "#FEF3C7",
    "border": "#F59E0B"
  },
  {
    "id": "formativo",
    "label": "Período Formativo",
    "range": "3500–300 a. C.",
    "accent": "#9A3412",
    "bg": "#FFEDD5",
    "border": "#EA580C"
  },
  {
    "id": "integracion",
    "label": "Integración y Señoríos",
    "range": "300 a. C.–1465 d. C.",
    "accent": "#6B21A8",
    "bg": "#F3E8FF",
    "border": "#9333EA"
  },
  {
    "id": "incario",
    "label": "Imperio Inca y conquista",
    "range": "1465–1533",
    "accent": "#991B1B",
    "bg": "#FEE2E2",
    "border": "#DC2626"
  },
  {
    "id": "colonia_republica",
    "label": "Colonia y República",
    "range": "1534–1900",
    "accent": "#854D0E",
    "bg": "#FEF9C3",
    "border": "#EAB308"
  },
  {
    "id": "hitos_leyes",
    "label": "Hitos y leyes",
    "range": "1960–2011",
    "accent": "#075985",
    "bg": "#E0F2FE",
    "border": "#0284C7"
  },
  {
    "id": "geografia_actualidad",
    "label": "Geografía y actualidad",
    "range": "Hoy y 2050",
    "accent": "#065F46",
    "bg": "#D1FAE5",
    "border": "#059669"
  }
];

export const BASE_ATLAS_ENTRIES: BaseAtlasEntry[] = [
  {
    "id": "u3-a-01",
    "unitId": "u3",
    "storyId": "u3-agricultura",
    "sceneId": "u3-agri-1",
    "kind": "hito",
    "name": "Bandas nómadas (caza, pesca y recolección)",
    "location": "Costa, Sierra y Amazonía del actual Ecuador",
    "period": "c. 11 000–9000 a. C.",
    "summary": "Primeros pobladores que se desplazaban siguiendo animales, frutos y peces antes de la agricultura.",
    "tags": [
      "Nomadismo",
      "Caza",
      "Recolección"
    ],
    "geo": {
      "era": "preceramico",
      "sortYear": -11000,
      "scope": "ecuador",
      "lon": -80.87,
      "lat": -2.22,
      "regionLabel": "Costa, Sierra y Oriente"
    },
    "isGalapagos": false,
    "eras": [
      "preceramico"
    ],
    "ficha": [
      "Sitio Amantes de Sumpa, ciudad de Santa Elena",
      "Santa Elena",
      "Santa Elena",
      "-2.22",
      "-80.87",
      "punto del sitio",
      [
        "Mapa de la península con campamentos, rutas estacionales, zonas de caza, pesca y recolección.",
        "Campamento desmontable entre bosque y río.",
        "Pequeña banda familiar caminando con lanzas, cestas y pieles, entre bosque y río, hacia un nuevo campamento."
      ],
      [
        "costa norte de la península de Santa Elena",
        "costa hacia Anconcito",
        "tierras secas hacia Zapotal",
        "océano Pacífico (Salinas)"
      ],
      ""
    ]
  },
  {
    "id": "u3-a-02",
    "unitId": "u3",
    "storyId": "u3-agricultura",
    "sceneId": "u3-agri-2",
    "kind": "hito",
    "name": "Observación femenina y domesticación de semillas",
    "location": "América y tierras bajas tropicales",
    "period": "c. 8000–4000 a. C.",
    "summary": "Las mujeres descubrieron el ciclo de germinación al cuidar las semillas cerca de los campamentos.",
    "tags": [
      "Revolución agrícola",
      "Semillas",
      "Mujeres"
    ],
    "geo": {
      "era": "preceramico",
      "sortYear": -7500,
      "scope": "ecuador",
      "lon": -80.87,
      "lat": -2.22,
      "regionLabel": "Tierras bajas tropicales"
    },
    "isGalapagos": false,
    "eras": [
      "preceramico"
    ],
    "ficha": [
      "Sitio Amantes de Sumpa, ciudad de Santa Elena",
      "Santa Elena",
      "Santa Elena",
      "-2.22",
      "-80.87",
      "punto del sitio",
      [
        "Mapa del campamento con la orilla húmeda donde caen semillas y brotan plantas.",
        "Corte del suelo con semillas germinando junto a las chozas.",
        "Mujeres agachadas observando brotes nuevos en tierra húmeda junto al campamento, con semillas en la mano."
      ],
      [
        "costa norte de la península de Santa Elena",
        "costa hacia Anconcito",
        "tierras secas hacia Zapotal",
        "océano Pacífico (Salinas)"
      ],
      ""
    ]
  },
  {
    "id": "u3-a-03",
    "unitId": "u3",
    "storyId": "u3-agricultura",
    "sceneId": "u3-agri-3",
    "kind": "hito",
    "name": "Cultivo del maíz (Zea mays) y cerámica temprana",
    "location": "Costa y valles interandinos del Ecuador",
    "period": "c. 3500 a. C.",
    "summary": "El maíz impulsó la alimentación sedentaria junto a vasijas para almacenar granos y cocinar.",
    "tags": [
      "Zea mays",
      "Cerámica",
      "Excedente"
    ],
    "geo": {
      "era": "formativo",
      "sortYear": -3500,
      "scope": "ecuador",
      "lon": -80.73,
      "lat": -1.94,
      "regionLabel": "Costa y valles"
    },
    "isGalapagos": false,
    "linkedSiteId": "cuenca_guayas",
    "eras": [
      "formativo"
    ],
    "ficha": [
      "Valle de Chanduy y sitio tipo Valdivia",
      "Santa Elena",
      "Santa Elena",
      "-1.94",
      "-80.73",
      "punto de referencia de una zona amplia",
      [
        "Mapa del valle con maizales en la vega y talleres en la aldea.",
        "Aldea con parcela de maíz y alfarería al aire libre.",
        "Familia desgranando maíz junto a vasijas de barro sobre un fogón."
      ],
      [
        "sur de Manabí",
        "El Oro",
        "cuenca baja del Guayas",
        "océano Pacífico"
      ],
      ""
    ]
  },
  {
    "id": "u3-a-04",
    "unitId": "u3",
    "storyId": "u3-agricultura",
    "sceneId": "u3-agri-4",
    "kind": "lugar",
    "name": "Conuco amazónico y milpa de los valles",
    "location": "Amazonía y valles interandinos",
    "period": "Época precolombina (vigente)",
    "summary": "Sistemas agrícolas ancestrales: policultivo rotativo en la selva (conuco) y asociación maíz-fréjol-calabaza (milpa).",
    "tags": [
      "Conuco",
      "Milpa",
      "Sistemas agrícolas"
    ],
    "geo": {
      "era": "integracion",
      "sortYear": 200,
      "scope": "ecuador",
      "lon": -77.8,
      "lat": -1,
      "regionLabel": "Amazonía y valles"
    },
    "isGalapagos": false,
    "eras": [
      "integracion"
    ],
    "ficha": [
      "Valles interandinos y Amazonía",
      "Varias",
      "Quito (capital nacional)",
      "-1.00",
      "-77.80",
      "punto de referencia de una zona amplia",
      [
        "Comparación en planta: claro circular mezclado en la selva y parcelas de maíz en un valle.",
        "Dos bloques: cultivo en capas bajo árboles y campo de maíz, fréjol y zapallo.",
        "Dentro de la chacra, familia cosechando yuca y, al lado, fréjol trepando en maíz."
      ],
      [
        "Amazonía norte (Napo)",
        "valles interandinos del sur",
        "llanura amazónica",
        "estribaciones occidentales"
      ],
      "Media (datos parciales, con reconstrucción)"
    ]
  },
  {
    "id": "u3-a-05",
    "unitId": "u3",
    "storyId": "u3-agricultura",
    "sceneId": "u3-agri-5",
    "kind": "lugar",
    "name": "Camellones del Guayas y terrazas andinas",
    "location": "Cuenca del río Guayas (Guayas) y Sierra andina",
    "period": "Época precolombina",
    "summary": "Plataformas elevadas rodeadas de canales en zonas inundables (camellones) y escalones en laderas (terrazas).",
    "tags": [
      "Camellones",
      "Terrazas",
      "Ingeniería agrícola"
    ],
    "geo": {
      "era": "integracion",
      "sortYear": 500,
      "scope": "ecuador",
      "lon": -79.7,
      "lat": -2,
      "regionLabel": "Cuenca del Guayas"
    },
    "isGalapagos": false,
    "linkedSiteId": "cuenca_guayas",
    "eras": [
      "integracion"
    ],
    "ficha": [
      "Llanura del Guayas; terrazas de la Sierra",
      "Guayas y provincias andinas",
      "Guayaquil",
      "-2.00",
      "-79.70",
      "punto de referencia de una zona amplia",
      [
        "Franjas elevadas y canales en la llanura del Guayas; aparte, terrazas siguiendo curvas de nivel en la Sierra.",
        "Corte con camellón, canal y peces, junto a muros de terraza con riego.",
        "A ras del agua, entre camellones sembrados, con una canoa."
      ],
      [
        "llanuras de Los Ríos",
        "golfo de Guayaquil",
        "terrazas de la Sierra",
        "cordillera Chongón-Colonche"
      ],
      "Media (datos parciales, con reconstrucción)"
    ]
  },
  {
    "id": "u3-t-01",
    "unitId": "u3",
    "storyId": "u3-transicion-ecuador",
    "sceneId": "u3-trans-1",
    "kind": "hito",
    "name": "Transición del nomadismo al semisedentarismo",
    "location": "Territorio ecuatoriano",
    "period": "c. 9000–3500 a. C.",
    "summary": "Los grupos regresaban cada estación al campamento para cosechar las plantas que brotaban.",
    "tags": [
      "Semisedentarismo",
      "Aldeas tempranas"
    ],
    "geo": {
      "era": "preceramico",
      "sortYear": -6500,
      "scope": "ecuador",
      "lon": -80.87,
      "lat": -2.22,
      "regionLabel": "Litoral temprano"
    },
    "isGalapagos": false,
    "eras": [
      "preceramico"
    ],
    "ficha": [
      "Sitio Amantes de Sumpa, ciudad de Santa Elena",
      "Santa Elena",
      "Santa Elena",
      "-2.22",
      "-80.87",
      "punto del sitio",
      [
        "Mapa que compara rutas nómadas con un campamento que se vuelve permanente.",
        "Dos bloques: refugio temporal y aldea pequeña con huerto.",
        "Familias que regresan a un campamento con chozas y encuentran plantas listas para cosechar."
      ],
      [
        "costa norte de la península de Santa Elena",
        "costa hacia Anconcito",
        "tierras secas hacia Zapotal",
        "océano Pacífico (Salinas)"
      ],
      ""
    ]
  },
  {
    "id": "u3-t-02",
    "unitId": "u3",
    "storyId": "u3-transicion-ecuador",
    "sceneId": "u3-trans-2",
    "kind": "cultura",
    "name": "Cultura Las Vegas y los Amantes de Sumpa",
    "location": "Península de Santa Elena (prov. Santa Elena)",
    "period": "9000–6000 a. C.",
    "summary": "Asentamiento costero más antiguo del Ecuador; destaca el entierro ritual de los Amantes de Sumpa y los primeros huertos.",
    "tags": [
      "Amantes de Sumpa",
      "Santa Elena",
      "Precerámico"
    ],
    "geo": {
      "era": "preceramico",
      "sortYear": -9000,
      "scope": "ecuador",
      "lon": -80.87,
      "lat": -2.22,
      "regionLabel": "Santa Elena (península)"
    },
    "isGalapagos": false,
    "linkedSiteId": "las_vegas_sumpa",
    "eras": [
      "preceramico"
    ],
    "ficha": [
      "Sitio Amantes de Sumpa, ciudad de Santa Elena",
      "Santa Elena",
      "Santa Elena",
      "-2.22",
      "-80.87",
      "punto del sitio",
      [
        "Península seca con quebrada, manglar cercano, pocas chozas dispersas, pequeños huertos y área de entierros.",
        "Claro con chozas pequeñas de ramas, fogones, huerto de calabazas y sendero al mar.",
        "Frente a una choza, familia preparando pescado y conchas; redes secándose y vegetación seca."
      ],
      [
        "costa norte de la península de Santa Elena",
        "costa hacia Anconcito",
        "tierras secas hacia Zapotal",
        "océano Pacífico (Salinas)"
      ],
      "Media (datos parciales, con reconstrucción)"
    ]
  },
  {
    "id": "u3-t-03",
    "unitId": "u3",
    "storyId": "u3-transicion-ecuador",
    "sceneId": "u3-trans-3",
    "kind": "cultura",
    "name": "Cultura Valdivia",
    "location": "Valle de Chanduy y península de Santa Elena (Santa Elena / Guayas / Manabí)",
    "period": "3500–1800 a. C.",
    "summary": "Primera cultura alfarera del Litoral ecuatoriano y de América del Sur; célebre por sus Venus de cerámica y vida aldeana.",
    "tags": [
      "Valle de Chanduy",
      "Venus de Valdivia",
      "Formativo temprano"
    ],
    "geo": {
      "era": "formativo",
      "sortYear": -3500,
      "scope": "ecuador",
      "lon": -80.73,
      "lat": -1.94,
      "regionLabel": "Chanduy, Santa Elena"
    },
    "isGalapagos": false,
    "linkedSiteId": "valdivia_chanduy",
    "eras": [
      "formativo"
    ],
    "ficha": [
      "Valle de Chanduy y sitio tipo Valdivia",
      "Santa Elena",
      "Santa Elena",
      "-1.94",
      "-80.73",
      "punto de referencia de una zona amplia",
      [
        "Valle del río Verde y costa de Santa Elena, con aldeas sobre lomas, huertos en la vega y senderos al mar.",
        "Aldea de casas elípticas de techo vegetal, cultivos de maíz junto al río y alfarería al aire libre.",
        "Alfarera modelando una figurilla junto a su casa, vasijas, metate y humo de fogón."
      ],
      [
        "sur de Manabí",
        "El Oro",
        "cuenca baja del Guayas",
        "océano Pacífico"
      ],
      "Media (datos parciales, con reconstrucción)"
    ]
  },
  {
    "id": "u3-t-04",
    "unitId": "u3",
    "storyId": "u3-transicion-ecuador",
    "sceneId": "u3-trans-3",
    "kind": "cultura",
    "name": "Cultura Machalilla",
    "location": "Costa de Santa Elena, Guayas y sur de Manabí",
    "period": "1800–1000 a. C.",
    "summary": "Continuadora de Valdivia; innovó las botellas con asa de estribo y la decoración geométrica en franjas rojas.",
    "tags": [
      "Santa Elena",
      "Manabí",
      "Asa de estribo"
    ],
    "geo": {
      "era": "formativo",
      "sortYear": -1800,
      "scope": "ecuador",
      "lon": -80.77,
      "lat": -1.48,
      "regionLabel": "Manabí / Santa Elena"
    },
    "isGalapagos": false,
    "linkedSiteId": "machalilla_chorrera",
    "eras": [
      "formativo"
    ],
    "ficha": [
      "Sitio de Machalilla, cantón Puerto López",
      "Manabí",
      "Portoviejo",
      "-1.48",
      "-80.77",
      "aproximada, por confirmar",
      [
        "Aldeas costeras de Santa Elena y sur de Manabí, con huertos, playa y senderos entre ellas.",
        "Grupo de casas sobre pilotes bajos o a ras de suelo, taller de cerámica y balsas en la playa.",
        "Alfarero pintando una botella de asa de estribo, con vasijas rojas y el mar detrás."
      ],
      [
        "centro de Manabí",
        "península de Santa Elena",
        "cordillera Chongón-Colonche",
        "océano Pacífico"
      ],
      "Baja (mayormente hipotética)"
    ]
  },
  {
    "id": "u3-t-05",
    "unitId": "u3",
    "storyId": "u3-transicion-ecuador",
    "sceneId": "u3-trans-3",
    "kind": "cultura",
    "name": "Cultura Chorrera",
    "location": "Costa de Santa Elena, Guayas, Los Ríos, Manabí y Esmeraldas",
    "period": "1000–300 a. C.",
    "summary": "Maestra de las botellas silbato, la pintura iridiscente y las figurillas naturalistas de animales y personas.",
    "tags": [
      "Santa Elena",
      "Botella silbato",
      "Formativo tardío"
    ],
    "geo": {
      "era": "formativo",
      "sortYear": -1000,
      "scope": "ecuador",
      "lon": -79.55,
      "lat": -1.8,
      "regionLabel": "Los Ríos / Guayas / Sta. Elena"
    },
    "isGalapagos": false,
    "linkedSiteId": "machalilla_chorrera",
    "eras": [
      "formativo"
    ],
    "ficha": [
      "Cerro de Chorrera, cuenca del río Babahoyo",
      "Los Ríos",
      "Babahoyo",
      "-1.80",
      "-79.55",
      "aproximada, por confirmar",
      [
        "Litoral y cuenca baja con aldeas ribereñas, campos de maíz y rutas fluviales.",
        "Aldea junto a un río con casas de techo inclinado, huertos, hornos y canoas.",
        "Artesana soplando una botella silbato, rodeada de figuras de animales en barro."
      ],
      [
        "sur de Esmeraldas",
        "golfo de Guayaquil",
        "cuenca del Guayas, Los Ríos",
        "océano Pacífico (Manabí)"
      ],
      "Baja (mayormente hipotética)"
    ]
  },
  {
    "id": "u3-t-06",
    "unitId": "u3",
    "storyId": "u3-transicion-ecuador",
    "sceneId": "u3-trans-4",
    "kind": "hito",
    "name": "Domesticación animal e intercambio interaldeano",
    "location": "Costa y Sierra del Ecuador",
    "period": "c. 3000–1000 a. C.",
    "summary": "Crianza de llamas, alpacas y cuyes, más redes de trueque de alimentos, conchas y herramientas entre aldeas.",
    "tags": [
      "Rebaños",
      "Trueque",
      "Llamas"
    ],
    "geo": {
      "era": "formativo",
      "sortYear": -2200,
      "scope": "ecuador",
      "lon": -80.72,
      "lat": -2.37,
      "regionLabel": "Sierra y Costa"
    },
    "isGalapagos": false,
    "eras": [
      "formativo"
    ],
    "ficha": [
      "Sitio Real Alto, valle de Chanduy",
      "Santa Elena",
      "Santa Elena",
      "-2.37",
      "-80.72",
      "aproximada, por confirmar",
      [
        "Mapa de aldeas vecinas, corrales y senderos de intercambio.",
        "Corrales y área de trueque entre dos caseríos.",
        "Pastores con llamas y alpacas, cuyes en un corral y dos familias intercambiando productos."
      ],
      [
        "lomas y vega alta del río Verde",
        "curso bajo del valle de Chanduy y el mar",
        "interior del valle, hacia Guayaquil",
        "península de Santa Elena"
      ],
      ""
    ]
  },
  {
    "id": "u3-t-07",
    "unitId": "u3",
    "storyId": "u3-transicion-ecuador",
    "sceneId": "u3-trans-5",
    "kind": "hito",
    "name": "Hallazgo del fósil de Lucy (Australopithecus afarensis)",
    "location": "Etiopía (África oriental · sección \"Mientras tanto en el mundo\")",
    "period": "3,2 millones de años (hallada en 1974)",
    "summary": "Esqueleto homínido bipedista descubierto en 1974, estudiado como referencia mundial de evolución humana.",
    "tags": [
      "1974",
      "Evolución",
      "Mientras tanto en el mundo"
    ],
    "geo": {
      "era": "hitos_leyes",
      "sortYear": 1974,
      "scope": "mundo",
      "lon": 40.58,
      "lat": 11.1,
      "regionLabel": "Etiopía (África)"
    },
    "isGalapagos": false,
    "eras": [
      "hitos_leyes"
    ],
    "ficha": [
      "Hadar, región de Afar, Etiopía",
      "Afar",
      "Semera",
      "11.10",
      "40.58",
      "punto de referencia",
      [
        "Mapa de África con Hadar destacado.",
        "Sitio de excavación en barranco seco, con el hallazgo señalado.",
        "Reconstrucción de Lucy caminando erguida en la sabana, con un recuadro de sus restos fósiles."
      ],
      [
        "depresión de Afar",
        "valle medio del río Awash",
        "río Awash y tierras bajas",
        "escarpe de la meseta etíope"
      ],
      ""
    ]
  },
  {
    "id": "u3-am-01",
    "unitId": "u3",
    "storyId": "u3-amazonia",
    "sceneId": "u3-amaz-1",
    "kind": "lugar",
    "name": "Región Amazónica (Oriente) y estribaciones orientales",
    "location": "Sucumbíos, Orellana, Napo, Pastaza, Morona Santiago y Zamora Chinchipe",
    "period": "Geografía actual",
    "summary": "Bosque húmedo tropical que alberga enorme biodiversidad y desciende desde la cordillera Oriental.",
    "tags": [
      "Oriente",
      "Biodiversidad",
      "Relieve"
    ],
    "geo": {
      "era": "geografia_actualidad",
      "sortYear": 2024,
      "scope": "ecuador",
      "lon": -77.81,
      "lat": -0.99,
      "regionLabel": "Oriente amazónico"
    },
    "isGalapagos": false,
    "linkedSiteId": "cuenca_amazonica",
    "eras": [
      "geografia_actualidad"
    ],
    "ficha": [
      "Región Amazónica; referencia en Tena",
      "Seis provincias",
      "Varía por provincia",
      "-0.99",
      "-77.81",
      "punto de referencia de una zona amplia",
      [
        "Seis provincias, ríos, áreas protegidas y el piedemonte andino.",
        "Gradiente desde la cordillera hasta la selva baja con comunidades.",
        "Desde la canoa, selva alta en ambas orillas y guacamayos."
      ],
      [
        "río Putumayo, frontera con Colombia",
        "Zamora Chinchipe",
        "frontera con Perú",
        "cordillera Oriental"
      ],
      "Alta (restos o datos documentados)"
    ]
  },
  {
    "id": "u3-am-02",
    "unitId": "u3",
    "storyId": "u3-amazonia",
    "sceneId": "u3-amaz-2",
    "kind": "lugar",
    "name": "Ríos Napo, Pastaza, Santiago y lagunas amazónicas",
    "location": "Cuenca amazónica del Ecuador",
    "period": "Geografía actual",
    "summary": "Principales arterias fluviales que nacen en los Andes y nutren la cuenca del Amazonas, junto a lagunas y humedales.",
    "tags": [
      "Napo",
      "Pastaza",
      "Santiago",
      "Hidrografía"
    ],
    "geo": {
      "era": "geografia_actualidad",
      "sortYear": 2024,
      "scope": "ecuador",
      "lon": -76.99,
      "lat": -0.46,
      "regionLabel": "Ríos Napo, Pastaza, Santiago"
    },
    "isGalapagos": false,
    "linkedSiteId": "cuenca_amazonica",
    "eras": [
      "geografia_actualidad"
    ],
    "ficha": [
      "Confluencia del río Napo en Coca, como referencia",
      "Orellana",
      "Puerto Francisco de Orellana",
      "-0.46",
      "-76.99",
      "punto de referencia de una zona amplia",
      [
        "Los tres ríos rotulados desde los Andes hasta la frontera, con lagunas.",
        "Meandros, islas de arena, laguna de aguas oscuras y muelle comunitario.",
        "Laguna al amanecer con reflejos, canoa y aves."
      ],
      [
        "Napo: nororiente",
        "Santiago: suroriente",
        "curso hacia Perú y el Amazonas",
        "nacimientos en los Andes"
      ],
      "Alta (restos o datos documentados)"
    ]
  },
  {
    "id": "u3-am-03",
    "unitId": "u3",
    "storyId": "u3-amazonia",
    "sceneId": "u3-amaz-3",
    "kind": "hito",
    "name": "Chacra amazónica: cacao, yuca y medicina ancestral",
    "location": "Comunidades amazónicas del Ecuador",
    "period": "Tradición ancestral (vigente)",
    "summary": "Sistema sostenible que combina cultivos alimenticios (yuca, plátano, cacao, guayusa) y plantas medicinales.",
    "tags": [
      "Chacra",
      "Guayusa",
      "Cacao"
    ],
    "geo": {
      "era": "geografia_actualidad",
      "sortYear": 2024,
      "scope": "ecuador",
      "lon": -77.81,
      "lat": -0.99,
      "regionLabel": "Comunidades amazónicas"
    },
    "isGalapagos": false,
    "eras": [
      "geografia_actualidad"
    ],
    "ficha": [
      "Región Amazónica; referencia en Tena",
      "Seis provincias",
      "Varía por provincia",
      "-0.99",
      "-77.81",
      "punto de referencia de una zona amplia",
      [
        "Plano de la chacra con cacao, yuca y plantas medicinales.",
        "Huerto en capas bajo árboles, con la casa.",
        "Chacra amazónica con yuca, plátano, cacao y guayusa, cuidada por una familia."
      ],
      [
        "río Putumayo, frontera con Colombia",
        "Zamora Chinchipe",
        "frontera con Perú",
        "cordillera Oriental"
      ],
      ""
    ]
  },
  {
    "id": "u3-am-04",
    "unitId": "u3",
    "storyId": "u3-amazonia",
    "sceneId": "u3-amaz-4",
    "kind": "hito",
    "name": "Bloques petroleros y desafío ambiental amazónico",
    "location": "Nororiente amazónico (Sucumbíos y Orellana)",
    "period": "Siglo XX–XXI",
    "summary": "Análisis de la actividad petrolera como recurso económico frente a la necesidad de conservar la selva y sus aguas.",
    "tags": [
      "Petróleo",
      "Conservación",
      "Ambiente"
    ],
    "geo": {
      "era": "hitos_leyes",
      "sortYear": 1995,
      "scope": "ecuador",
      "lon": -77.81,
      "lat": -0.99,
      "regionLabel": "Sucumbíos y Orellana"
    },
    "isGalapagos": false,
    "eras": [
      "hitos_leyes"
    ],
    "ficha": [
      "Región Amazónica; referencia en Tena",
      "Seis provincias",
      "Varía por provincia",
      "-0.99",
      "-77.81",
      "punto de referencia de una zona amplia",
      [
        "Mapa de bloques petroleros y áreas protegidas amazónicas.",
        "Selva en corte con plataforma, oleoducto, río y comunidad.",
        "Selva y río con una instalación petrolera delimitada, y una comunidad que cuida el agua."
      ],
      [
        "río Putumayo, frontera con Colombia",
        "Zamora Chinchipe",
        "frontera con Perú",
        "cordillera Oriental"
      ],
      ""
    ]
  },
  {
    "id": "u3-am-05",
    "unitId": "u3",
    "storyId": "u3-amazonia",
    "sceneId": "u3-amaz-5",
    "kind": "pueblo",
    "name": "Ocho pueblos y nacionalidades guardianes de la Amazonía",
    "location": "Región Amazónica del Ecuador",
    "period": "Actualidad",
    "summary": "Kichwa, Shuar, Achuar, Waorani, Siona, Secoya, Cofán y Zápara (junto a pueblos indígenas amazónicos).",
    "tags": [
      "Shuar",
      "Waorani",
      "Kichwa",
      "Cofán"
    ],
    "geo": {
      "era": "geografia_actualidad",
      "sortYear": 2024,
      "scope": "ecuador",
      "lon": -77.81,
      "lat": -0.99,
      "regionLabel": "Amazonía (8 pueblos)"
    },
    "isGalapagos": false,
    "eras": [
      "geografia_actualidad"
    ],
    "ficha": [
      "Región Amazónica; referencia en Tena",
      "Seis provincias",
      "Varía por provincia",
      "-0.99",
      "-77.81",
      "punto de referencia de una zona amplia",
      [
        "Mapa de la Amazonía con los ocho pueblos ubicados según fuentes verificadas.",
        "Maloca y chacras junto a un río.",
        "Representantes de los ocho pueblos amazónicos en una maloca, cada uno con su nombre y vestimenta verificada."
      ],
      [
        "río Putumayo, frontera con Colombia",
        "Zamora Chinchipe",
        "frontera con Perú",
        "cordillera Oriental"
      ],
      ""
    ]
  },
  {
    "id": "u3-ga-01",
    "unitId": "u3",
    "storyId": "u3-galapagos",
    "sceneId": "u3-gal-1",
    "kind": "lugar",
    "name": "Archipiélago de Galápagos (origen volcánico)",
    "location": "Océano Pacífico, a ~1000 km de la costa ecuatoriana",
    "period": "Formación geológica volcánica",
    "summary": "Islas formadas por erupciones submarinas sobre un punto caliente; fauna y flora únicas en el planeta.",
    "tags": [
      "Islas Encantadas",
      "Volcanes",
      "Endemismo"
    ],
    "geo": {
      "era": "geologico_arcaico",
      "sortYear": 2024,
      "scope": "ecuador",
      "lon": -90.55,
      "lat": -0.67,
      "isGalapagos": true,
      "regionLabel": "Galápagos"
    },
    "isGalapagos": true,
    "linkedSiteId": "galapagos_origen",
    "eras": [
      "geologico_arcaico",
      "geografia_actualidad"
    ],
    "ficha": [
      "Archipiélago de Galápagos",
      "Galápagos",
      "Puerto Baquerizo Moreno",
      "-0.67",
      "-90.55",
      "punto de referencia de una zona amplia",
      [
        "Archipiélago sobre el punto caliente, con islas jóvenes al oeste y antiguas al este, y flecha del movimiento de la placa.",
        "Corte del océano con penacho de magma, islas emergentes y antiguas erosionadas.",
        "Costa de lava negra recién enfriada, fumarolas, aves marinas e iguanas."
      ],
      [
        "isla Darwin",
        "isla Española",
        "isla San Cristóbal",
        "isla Fernandina"
      ],
      "Media (datos parciales, con reconstrucción)"
    ]
  },
  {
    "id": "u3-ga-02",
    "unitId": "u3",
    "storyId": "u3-galapagos",
    "sceneId": "u3-gal-2",
    "kind": "lugar",
    "name": "Volcán Wolf y laguna de agua dulce El Junco",
    "location": "Isla Isabela (Wolf) e Isla San Cristóbal (El Junco), Galápagos",
    "period": "Geografía actual",
    "summary": "Wolf es la mayor elevación de Galápagos (1707 m); El Junco es la única laguna permanente de agua dulce.",
    "tags": [
      "Volcán Wolf",
      "Isla Isabela",
      "El Junco"
    ],
    "geo": {
      "era": "geografia_actualidad",
      "sortYear": 2024,
      "scope": "ecuador",
      "lon": -91.35,
      "lat": 0.02,
      "isGalapagos": true,
      "regionLabel": "Isabela (Wolf) / S. Cristóbal"
    },
    "isGalapagos": true,
    "linkedSiteId": "galapagos_actualidad",
    "eras": [
      "geografia_actualidad"
    ],
    "ficha": [
      "Volcán Wolf (Isabela); El Junco (San Cristóbal, -0.89,-89.48)",
      "Galápagos",
      "Puerto Baquerizo Moreno",
      "0.02",
      "-91.35",
      "punto del sitio",
      [
        "Isabela con el volcán Wolf y San Cristóbal con El Junco, en dos recuadros.",
        "Caldera del volcán junto a cráter con laguna rodeada de helechos.",
        "Borde de El Junco con fragatas y neblina."
      ],
      [
        "volcán Wolf, norte de Isabela",
        "laguna El Junco, al sureste en San Cristóbal",
        "isla San Cristóbal",
        "costa occidental de Isabela"
      ],
      "Alta (restos o datos documentados)"
    ]
  },
  {
    "id": "u3-ga-03",
    "unitId": "u3",
    "storyId": "u3-galapagos",
    "sceneId": "u3-gal-3",
    "kind": "hito",
    "name": "Turismo sostenible y cultivos de altura en Galápagos",
    "location": "Zonas altas de Santa Cruz, San Cristóbal e Isabela",
    "period": "Actualidad",
    "summary": "Equilibrio entre ecoturismo controlado, agricultura local de café y cítricos, y protección de especies.",
    "tags": [
      "Ecoturismo",
      "Agricultura insular"
    ],
    "geo": {
      "era": "geografia_actualidad",
      "sortYear": 2024,
      "scope": "ecuador",
      "lon": -90.31,
      "lat": -0.74,
      "isGalapagos": true,
      "regionLabel": "Santa Cruz (zonas altas)"
    },
    "isGalapagos": true,
    "linkedSiteId": "galapagos_actualidad",
    "eras": [
      "geografia_actualidad"
    ],
    "ficha": [
      "Puerto Ayora, isla Santa Cruz",
      "Galápagos",
      "Puerto Baquerizo Moreno",
      "-0.74",
      "-90.31",
      "punto del sitio",
      [
        "Mapa de la zona agrícola de Santa Cruz y sus senderos.",
        "Finca de altura con café y cítricos.",
        "Zona alta de Galápagos con café y cítricos, y turistas en un sendero con guía."
      ],
      [
        "isla Pinta y alrededores",
        "isla Española",
        "isla San Cristóbal",
        "isla Fernandina"
      ],
      ""
    ]
  },
  {
    "id": "u3-ga-04",
    "unitId": "u3",
    "storyId": "u3-galapagos",
    "sceneId": "u3-gal-4",
    "kind": "hito",
    "name": "Ley Especial de Galápagos de 1998",
    "location": "Provincia de Galápagos",
    "period": "1998",
    "summary": "Normativa clave que creó la Reserva Marina, reguló la residencia y priorizó la conservación insular.",
    "tags": [
      "1998",
      "Reserva Marina",
      "Legislación"
    ],
    "geo": {
      "era": "hitos_leyes",
      "sortYear": 1998,
      "scope": "ecuador",
      "lon": -90.31,
      "lat": -0.74,
      "isGalapagos": true,
      "regionLabel": "Galápagos (Ley 1998)"
    },
    "isGalapagos": true,
    "linkedSiteId": "galapagos_actualidad",
    "eras": [
      "hitos_leyes"
    ],
    "ficha": [
      "Puerto Ayora, isla Santa Cruz",
      "Galápagos",
      "Puerto Baquerizo Moreno",
      "-0.74",
      "-90.31",
      "punto del sitio",
      [
        "Mapa de la Reserva Marina y las islas pobladas.",
        "Puerto con control de guardaparques y barcos pequeños.",
        "Galápagos desde el mar con límites de la Reserva Marina, guardaparque, tortugas y barcos pequeños."
      ],
      [
        "isla Pinta y alrededores",
        "isla Española",
        "isla San Cristóbal",
        "isla Fernandina"
      ],
      ""
    ]
  },
  {
    "id": "u3-ga-05",
    "unitId": "u3",
    "storyId": "u3-galapagos",
    "sceneId": "u3-gal-5",
    "kind": "hito",
    "name": "Artes de pesca artesanal permitidas",
    "location": "Reserva Marina de Galápagos",
    "period": "Actualidad",
    "summary": "Prácticas selectivas (línea de mano, empate, buceo) que protegen tiburones, tortugas y peces juveniles.",
    "tags": [
      "Pesca artesanal",
      "Reserva Marina"
    ],
    "geo": {
      "era": "geografia_actualidad",
      "sortYear": 2024,
      "scope": "ecuador",
      "lon": -90.31,
      "lat": -0.74,
      "isGalapagos": true,
      "regionLabel": "Reserva Marina Galápagos"
    },
    "isGalapagos": true,
    "linkedSiteId": "galapagos_actualidad",
    "eras": [
      "geografia_actualidad"
    ],
    "ficha": [
      "Puerto Ayora, isla Santa Cruz",
      "Galápagos",
      "Puerto Baquerizo Moreno",
      "-0.74",
      "-90.31",
      "punto del sitio",
      [
        "Mapa de zonas de pesca permitida y prohibida.",
        "Lancha artesanal en corte sobre aguas con fauna libre.",
        "Pescadores artesanales usando línea de mano en una lancha pequeña, con tiburones nadando libres."
      ],
      [
        "isla Pinta y alrededores",
        "isla Española",
        "isla San Cristóbal",
        "isla Fernandina"
      ],
      ""
    ]
  },
  {
    "id": "u3-ar-01",
    "unitId": "u3",
    "storyId": "u3-areas-protegidas",
    "sceneId": "u3-area-1",
    "kind": "hito",
    "name": "Sistema Nacional de Áreas Protegidas (~20 % del país)",
    "location": "Todo el Ecuador (Costa, Sierra, Amazonía y Galápagos)",
    "period": "Actualidad",
    "summary": "Categorías de conservación administradas para resguardar biodiversidad, fuentes de agua y patrimonio natural.",
    "tags": [
      "20 % del territorio",
      "SNAP",
      "Conservación"
    ],
    "geo": {
      "era": "geografia_actualidad",
      "sortYear": 2024,
      "scope": "ecuador",
      "lon": -79.22,
      "lat": -2.8,
      "regionLabel": "Red nacional (~20 %)"
    },
    "isGalapagos": false,
    "linkedSiteId": "ecuador_1998_2050",
    "eras": [
      "geografia_actualidad"
    ],
    "ficha": [
      "Parque Nacional Cajas, como referencia",
      "Azuay",
      "Cuenca",
      "-2.80",
      "-79.22",
      "punto de referencia de una zona amplia",
      [
        "Mapa nacional con las áreas protegidas en verde.",
        "Relieve del país con un ícono por área.",
        "Mapa del Ecuador con las áreas protegidas en verde y un ícono de especie en cada región."
      ],
      [
        "Cayapas Mataje (Esmeraldas)",
        "Podocarpus (Loja y Zamora)",
        "Yasuní (Amazonía)",
        "Machalilla (Manabí)"
      ],
      ""
    ]
  },
  {
    "id": "u3-ar-02",
    "unitId": "u3",
    "storyId": "u3-areas-protegidas",
    "sceneId": "u3-area-2",
    "kind": "area-protegida",
    "name": "Reservas ecológicas y refugio del oso de anteojos",
    "location": "Sierra y estribaciones (p. ej. Cayambe-Coca, El Ángel)",
    "period": "Actualidad",
    "summary": "Protegen páramos, frailejones, fuentes hídricas y fauna emblemática como el oso andino.",
    "tags": [
      "Oso de anteojos",
      "Páramo",
      "Reserva ecológica"
    ],
    "geo": {
      "era": "geografia_actualidad",
      "sortYear": 2024,
      "scope": "ecuador",
      "lon": -77.9,
      "lat": 0.7,
      "regionLabel": "Cayambe-Coca / El Ángel"
    },
    "isGalapagos": false,
    "eras": [
      "geografia_actualidad"
    ],
    "ficha": [
      "Reserva Ecológica El Ángel, como referencia",
      "Carchi",
      "Tulcán",
      "0.70",
      "-77.90",
      "punto de referencia de una zona amplia",
      [
        "Reservas de la Sierra, como Cayambe-Coca y El Ángel, con hábitat del oso.",
        "Páramo con lagunas, frailejones y bosque andino en las quebradas.",
        "Oso de anteojos entre frailejones, visto de lejos."
      ],
      [
        "El Ángel (Carchi)",
        "Cayambe-Coca",
        "estribaciones amazónicas",
        "páramos y valles interandinos"
      ],
      "Alta (restos o datos documentados)"
    ]
  },
  {
    "id": "u3-ar-03",
    "unitId": "u3",
    "storyId": "u3-areas-protegidas",
    "sceneId": "u3-area-3",
    "kind": "area-protegida",
    "name": "Bosques protectores y parques nacionales",
    "location": "Ecuador continental e insular (p. ej. Yasuní, Cajas, Cotopaxi)",
    "period": "Actualidad",
    "summary": "Áreas de alto valor ecológico que regulan el clima, cuidan cuencas fluviales y permiten investigación y educación.",
    "tags": [
      "Parque nacional",
      "Bosque protector"
    ],
    "geo": {
      "era": "geografia_actualidad",
      "sortYear": 2024,
      "scope": "ecuador",
      "lon": -79.22,
      "lat": -2.8,
      "regionLabel": "Yasuní / Cajas / Cotopaxi"
    },
    "isGalapagos": false,
    "eras": [
      "geografia_actualidad"
    ],
    "ficha": [
      "Parque Nacional Cajas, como referencia",
      "Azuay",
      "Cuenca",
      "-2.80",
      "-79.22",
      "punto de referencia de una zona amplia",
      [
        "Parques como Yasuní, Cajas y Cotopaxi señalados por región.",
        "Tres bloques: selva, lagunas altoandinas y volcán con páramo.",
        "Guardaparque en un sendero con vista a una laguna."
      ],
      [
        "Cayapas Mataje (Esmeraldas)",
        "Podocarpus (Loja y Zamora)",
        "Yasuní (Amazonía)",
        "Machalilla (Manabí)"
      ],
      "Alta (restos o datos documentados)"
    ]
  },
  {
    "id": "u3-ar-04",
    "unitId": "u3",
    "storyId": "u3-areas-protegidas",
    "sceneId": "u3-area-4",
    "kind": "area-protegida",
    "name": "Bosque Petrificado de Puyango",
    "location": "Frontera entre El Oro y Loja (cantones Puyango y Las Lajas)",
    "period": "Fósiles de ~100 millones de años",
    "summary": "Árboles gigantes mineralizados bajo ceniza volcánica prehistórica; yacimiento paleontológico único en Sudamérica.",
    "tags": [
      "Puyango",
      "El Oro / Loja",
      "Fósiles"
    ],
    "geo": {
      "era": "geologico_arcaico",
      "sortYear": -100000000,
      "scope": "ecuador",
      "lon": -80.08,
      "lat": -3.88,
      "regionLabel": "Puyango (El Oro / Loja)"
    },
    "isGalapagos": false,
    "linkedSiteId": "puyango_geologico",
    "eras": [
      "geologico_arcaico",
      "preceramico"
    ],
    "ficha": [
      "Bosque Petrificado de Puyango, cantones Puyango y Las Lajas",
      "Loja y El Oro",
      "Loja / Machala",
      "-3.88",
      "-80.08",
      "punto del sitio",
      [
        "Cuenca fluvial con ríos sinuosos, bosque denso de coníferas y helechos, y un volcán lejano; zonas donde la ceniza cubre los troncos.",
        "Bloque de terreno en corte: árboles altos, río y capas de ceniza y sedimento sepultando troncos caídos.",
        "Desde la orilla, entre helechos, araucarias gigantes bajo un cielo con ceniza; ningún ser humano."
      ],
      [
        "río Puyango (El Oro)",
        "cantones Puyango y Las Lajas, hacia Macará",
        "estribaciones andinas de Loja",
        "frontera con Perú"
      ],
      "Baja (mayormente hipotética)"
    ]
  },
  {
    "id": "u3-ar-05",
    "unitId": "u3",
    "storyId": "u3-areas-protegidas",
    "sceneId": "u3-area-5",
    "kind": "area-protegida",
    "name": "Refugios de vida silvestre (Isla Santa Clara y Pasochoa)",
    "location": "Isla Santa Clara (El Oro) y volcán Pasochoa (Pichincha)",
    "period": "Actualidad",
    "summary": "Resguardan colonias de aves marinas, lobos marinos y bosque nublado andino para especies residentes y migratorias.",
    "tags": [
      "Isla Santa Clara",
      "Pasochoa",
      "Refugio"
    ],
    "geo": {
      "era": "geografia_actualidad",
      "sortYear": 2024,
      "scope": "ecuador",
      "lon": -78.5,
      "lat": -0.42,
      "regionLabel": "Santa Clara / Pasochoa"
    },
    "isGalapagos": false,
    "eras": [
      "geografia_actualidad"
    ],
    "ficha": [
      "Volcán Pasochoa; isla Santa Clara (-3.17,-80.44)",
      "Pichincha y El Oro",
      "Quito / Machala",
      "-0.42",
      "-78.50",
      "punto del sitio",
      [
        "Dos recuadros: isla Santa Clara en el golfo y cráter abierto del Pasochoa.",
        "Isla rocosa con faro y aves, junto a ladera de bosque nublado.",
        "Lobos marinos y piqueros en la roca; en recuadro, colibrí en el bosque."
      ],
      [
        "Pasochoa (Pichincha)",
        "Santa Clara (El Oro, golfo de Guayaquil)",
        "Pasochoa, en la Sierra",
        "Santa Clara, en el mar"
      ],
      "Alta (restos o datos documentados)"
    ]
  },
  {
    "id": "u3-ar-06",
    "unitId": "u3",
    "storyId": "u3-areas-protegidas",
    "sceneId": "u3-area-5",
    "kind": "area-protegida",
    "name": "Parque binacional El Cóndor",
    "location": "Cordillera del Cóndor (frontera Ecuador–Perú)",
    "period": "Actualidad",
    "summary": "Símbolo de paz y conservación entre Ecuador y Perú que protege ecosistemas de montaña amazónica.",
    "tags": [
      "El Cóndor",
      "Frontera Ecuador–Perú",
      "Paz"
    ],
    "geo": {
      "era": "geografia_actualidad",
      "sortYear": 2024,
      "scope": "ecuador",
      "lon": -78.35,
      "lat": -3.5,
      "regionLabel": "Cordillera del Cóndor"
    },
    "isGalapagos": false,
    "eras": [
      "geografia_actualidad"
    ],
    "ficha": [
      "Cordillera del Cóndor",
      "Morona Santiago y Zamora Chinchipe",
      "Macas / Zamora",
      "-3.50",
      "-78.35",
      "punto de referencia de una zona amplia",
      [
        "Cordillera del Cóndor con la frontera y las áreas protegidas de ambos países.",
        "Mesetas de arenisca, cascadas y bosque de montaña.",
        "Mirador entre neblina con cascada y aves."
      ],
      [
        "valle del río Santiago",
        "confluencia con el río Marañón (Perú)",
        "lado peruano de la cordillera",
        "lado ecuatoriano (Morona Santiago y Zamora)"
      ],
      "Media (datos parciales, con reconstrucción)"
    ]
  },
  {
    "id": "u3-ar-07",
    "unitId": "u3",
    "storyId": "u3-areas-protegidas",
    "sceneId": "u3-area-5",
    "kind": "lugar",
    "name": "Estación científica Charles Darwin",
    "location": "Puerto Ayora, Isla Santa Cruz (Galápagos)",
    "period": "Actualidad",
    "summary": "Centro de investigación dedicado a estudiar clima, flora, fauna y recuperación de tortugas gigantes.",
    "tags": [
      "Charles Darwin",
      "Santa Cruz",
      "Ciencia"
    ],
    "geo": {
      "era": "geografia_actualidad",
      "sortYear": 2024,
      "scope": "ecuador",
      "lon": -90.304,
      "lat": -0.743,
      "isGalapagos": true,
      "regionLabel": "Puerto Ayora, Santa Cruz"
    },
    "isGalapagos": true,
    "linkedSiteId": "galapagos_actualidad",
    "eras": [
      "geografia_actualidad"
    ],
    "ficha": [
      "Estación Científica Charles Darwin, Puerto Ayora",
      "Galápagos",
      "Puerto Baquerizo Moreno",
      "-0.743",
      "-90.304",
      "punto del sitio",
      [
        "Predio en Puerto Ayora con laboratorios, corrales de crianza, senderos y costa.",
        "Edificios bajos entre cactus, corrales de tortugas y visitantes.",
        "Cuidadora alimentando tortugas juveniles en el corral."
      ],
      [
        "zona alta de Santa Cruz",
        "bahía Academia",
        "centro de Puerto Ayora",
        "costa de la isla Santa Cruz"
      ],
      "Media (datos parciales, con reconstrucción)"
    ]
  },
  {
    "id": "u4-n-01",
    "unitId": "u4",
    "storyId": "u4-nomadismo-valdivia",
    "sceneId": "u4-nom-1",
    "kind": "hito",
    "name": "Aldeas estables y viviendas duraderas",
    "location": "Costa ecuatoriana (Santa Elena y Guayas)",
    "period": "c. 3500–1800 a. C.",
    "summary": "Paso de refugios temporales a casas de madera, bahareque y palma alrededor de tierras cultivables.",
    "tags": [
      "Sedentarismo",
      "Aldeas",
      "Bahareque"
    ],
    "geo": {
      "era": "formativo",
      "sortYear": -3200,
      "scope": "ecuador",
      "lon": -80.72,
      "lat": -2.37,
      "regionLabel": "Santa Elena / Guayas"
    },
    "isGalapagos": false,
    "eras": [
      "formativo"
    ],
    "ficha": [
      "Sitio Real Alto, valle de Chanduy",
      "Santa Elena",
      "Santa Elena",
      "-2.37",
      "-80.72",
      "aproximada, por confirmar",
      [
        "Plano de la aldea con casas permanentes y plaza.",
        "Casa en corte: postes, paredes de bahareque y techo de palma.",
        "Construcción de una casa de madera, bahareque y techo de palma junto a una parcela sembrada."
      ],
      [
        "lomas y vega alta del río Verde",
        "curso bajo del valle de Chanduy y el mar",
        "interior del valle, hacia Guayaquil",
        "península de Santa Elena"
      ],
      ""
    ]
  },
  {
    "id": "u4-n-02",
    "unitId": "u4",
    "storyId": "u4-nomadismo-valdivia",
    "sceneId": "u4-nom-2",
    "kind": "lugar",
    "name": "Cuencas fértiles y corrientes marinas del Pacífico",
    "location": "Litoral de Santa Elena y Guayas",
    "period": "Geografía histórica",
    "summary": "Encuentro de ríos fértiles y corrientes marinas (Humboldt y cálida de El Niño) ideal para agricultura y pesca.",
    "tags": [
      "Corrientes marinas",
      "Cuencas",
      "Spondylus"
    ],
    "geo": {
      "era": "formativo",
      "sortYear": -3000,
      "scope": "ecuador",
      "lon": -79.75,
      "lat": -1.9,
      "regionLabel": "Corrientes del Pacífico"
    },
    "isGalapagos": false,
    "linkedSiteId": "corrientes_humboldt_nino",
    "eras": [
      "formativo"
    ],
    "ficha": [
      "Cuenca baja del río Guayas",
      "Guayas y Los Ríos",
      "Guayaquil / Babahoyo",
      "-1.90",
      "-79.75",
      "punto de referencia de una zona amplia",
      [
        "Red de ríos hacia el golfo, llanuras inundables, manglares, campos y aldeas en partes altas.",
        "Sector inundado con campos elevados, canales, canoas y viviendas sobre montículos.",
        "Desde una canoa en un canal, maíz a los lados, aves y montañas lejanas."
      ],
      [
        "cuencas de los ríos Daule y Babahoyo",
        "golfo de Guayaquil",
        "estribaciones de la cordillera Occidental",
        "cordillera Chongón-Colonche"
      ],
      "Media (datos parciales, con reconstrucción)"
    ]
  },
  {
    "id": "u4-n-03",
    "unitId": "u4",
    "storyId": "u4-nomadismo-valdivia",
    "sceneId": "u4-nom-3",
    "kind": "lugar",
    "name": "Real Alto (Cultura Valdivia)",
    "location": "Valle de Chanduy, prov. de Santa Elena",
    "period": "c. 3500–1800 a. C.",
    "summary": "Uno de los centros urbanos más antiguos de América: casas elípticas, plaza central y liderazgo comunitario matriarcal.",
    "tags": [
      "Real Alto",
      "Valle de Chanduy",
      "Santa Elena",
      "Valdivia"
    ],
    "geo": {
      "era": "formativo",
      "sortYear": -3400,
      "scope": "ecuador",
      "lon": -80.72,
      "lat": -2.37,
      "regionLabel": "Real Alto (Chanduy)"
    },
    "isGalapagos": false,
    "linkedSiteId": "valdivia_chanduy",
    "eras": [
      "formativo"
    ],
    "ficha": [
      "Sitio Real Alto, valle de Chanduy",
      "Santa Elena",
      "Santa Elena",
      "-2.37",
      "-80.72",
      "aproximada, por confirmar",
      [
        "Trazado rectangular con unas 90–100 casas alrededor de una plaza central alargada y montículos dentro de ella, sobre una loma.",
        "Plaza con montículos y edificios públicos (casa de reuniones y casa osario), casas de bahareque y techo de paja.",
        "En la plaza, comunidad reunida en un festín frente al montículo, con casas grandes alrededor."
      ],
      [
        "lomas y vega alta del río Verde",
        "curso bajo del valle de Chanduy y el mar",
        "interior del valle, hacia Guayaquil",
        "península de Santa Elena"
      ],
      "Alta (restos o datos documentados)"
    ]
  },
  {
    "id": "u4-n-04",
    "unitId": "u4",
    "storyId": "u4-nomadismo-valdivia",
    "sceneId": "u4-nom-4",
    "kind": "hito",
    "name": "Maíz de ocho hileras, metates y silos",
    "location": "Real Alto y aldeas Valdivia (Santa Elena)",
    "period": "c. 3000–1800 a. C.",
    "summary": "Almacenamiento en silos subterráneos y molienda en piedra (metates) que aseguraron alimento todo el año.",
    "tags": [
      "Maíz",
      "Metate",
      "Silos"
    ],
    "geo": {
      "era": "formativo",
      "sortYear": -2800,
      "scope": "ecuador",
      "lon": -80.72,
      "lat": -2.37,
      "regionLabel": "Santa Elena"
    },
    "isGalapagos": false,
    "eras": [
      "formativo"
    ],
    "ficha": [
      "Sitio Real Alto, valle de Chanduy",
      "Santa Elena",
      "Santa Elena",
      "-2.37",
      "-80.72",
      "aproximada, por confirmar",
      [
        "Plano con casas, áreas de molienda y silos.",
        "Vivienda en corte con silo subterráneo y metate.",
        "Mujer moliendo maíz en un metate, con mazorcas de ocho hileras y un silo subterráneo visto en corte."
      ],
      [
        "lomas y vega alta del río Verde",
        "curso bajo del valle de Chanduy y el mar",
        "interior del valle, hacia Guayaquil",
        "península de Santa Elena"
      ],
      ""
    ]
  },
  {
    "id": "u4-n-05",
    "unitId": "u4",
    "storyId": "u4-nomadismo-valdivia",
    "sceneId": "u4-nom-5",
    "kind": "hito",
    "name": "Excedentes y trueque de concha Spondylus",
    "location": "Costa ecuatoriana hasta Sierra y Andes centrales",
    "period": "Formativo y períodos posteriores",
    "summary": "La concha Spondylus (\"mullu\") se intercambió por obsidiana, textiles y metales a largas distancias.",
    "tags": [
      "Spondylus",
      "Mullu",
      "Trueque"
    ],
    "geo": {
      "era": "formativo",
      "sortYear": -1900,
      "scope": "ecuador",
      "lon": -80.72,
      "lat": -2.37,
      "regionLabel": "Ruta del Spondylus"
    },
    "isGalapagos": false,
    "eras": [
      "formativo"
    ],
    "ficha": [
      "Sitio Real Alto, valle de Chanduy",
      "Santa Elena",
      "Santa Elena",
      "-2.37",
      "-80.72",
      "aproximada, por confirmar",
      [
        "Mapa de rutas del Spondylus desde la Costa hacia la Sierra.",
        "Mercado costero con balsas, conchas y cargadores.",
        "Comerciantes cargando conchas Spondylus rojas e intercambiándolas por textiles y obsidiana."
      ],
      [
        "lomas y vega alta del río Verde",
        "curso bajo del valle de Chanduy y el mar",
        "interior del valle, hacia Guayaquil",
        "península de Santa Elena"
      ],
      ""
    ]
  },
  {
    "id": "u4-c-01",
    "unitId": "u4",
    "storyId": "u4-ceramica",
    "sceneId": "u4-cer-2",
    "kind": "hito",
    "name": "Hornos cerrados y técnica del bruñido",
    "location": "Talleres alfareros ancestrales del Ecuador",
    "period": "Período Formativo",
    "summary": "Cocción controlada y pulido con piedra lisa para dar brillo e impermeabilidad a vasijas y figurillas.",
    "tags": [
      "Alfarería",
      "Bruñido",
      "Hornos"
    ],
    "geo": {
      "era": "formativo",
      "sortYear": -2600,
      "scope": "ecuador",
      "lon": -80.73,
      "lat": -1.94,
      "regionLabel": "Talleres del Litoral"
    },
    "isGalapagos": false,
    "eras": [
      "formativo"
    ],
    "ficha": [
      "Valle de Chanduy y sitio tipo Valdivia",
      "Santa Elena",
      "Santa Elena",
      "-1.94",
      "-80.73",
      "punto de referencia de una zona amplia",
      [
        "Mapa de la aldea con la zona de hornos.",
        "Taller con horno cerrado en corte y vasijas en proceso.",
        "Horno de barro cerrado y manos que pulen una vasija con una piedra lisa."
      ],
      [
        "sur de Manabí",
        "El Oro",
        "cuenca baja del Guayas",
        "océano Pacífico"
      ],
      ""
    ]
  },
  {
    "id": "u4-cer-1-t",
    "unitId": "u4",
    "storyId": "u4-ceramica",
    "sceneId": "u4-cer-1",
    "kind": "hito",
    "name": "De cestas y zapallos al barro cocido",
    "location": "Costa del Ecuador",
    "period": "Período Formativo",
    "summary": "Los primeros pobladores necesitaban recipientes resistentes al calor y al agua, pues las canastas tejidas y los mates de zapallo se filtraban o quemaban con facilidad.",
    "tags": [
      "Costa del Ecuador"
    ],
    "geo": {
      "era": "formativo",
      "sortYear": -3400,
      "scope": "ecuador",
      "lat": -1.94,
      "lon": -80.73,
      "regionLabel": "Costa del Ecuador"
    },
    "isGalapagos": false,
    "eras": [
      "formativo"
    ],
    "ficha": [
      "Valle de Chanduy y sitio tipo Valdivia",
      "Santa Elena",
      "Santa Elena",
      "-1.94",
      "-80.73",
      "punto de referencia de una zona amplia",
      [
        "Mapa de la costa con zonas de zapallo, arcilla y aldeas.",
        "Taller con mates, cestas, arcilla y fogón.",
        "Comparación lado a lado: cesta y mate de zapallo que gotean frente a una olla de barro al fuego."
      ],
      [
        "sur de Manabí",
        "El Oro",
        "cuenca baja del Guayas",
        "océano Pacífico"
      ],
      ""
    ]
  },
  {
    "id": "u4-cer-3-t",
    "unitId": "u4",
    "storyId": "u4-ceramica",
    "sceneId": "u4-cer-3",
    "kind": "hito",
    "name": "Guardar agua, cocinar y crear figuras humanas",
    "location": "Costa y Sierra",
    "period": "Período Formativo",
    "summary": "Tener ollas resistentes permitió almacenar agua limpia en casa, conservar semillas secas y preparar sopas nutritivas con carnes y granos.",
    "tags": [
      "Costa y Sierra"
    ],
    "geo": {
      "era": "formativo",
      "sortYear": -2500,
      "scope": "ecuador",
      "lat": -1.48,
      "lon": -80.77,
      "regionLabel": "Costa y Sierra"
    },
    "isGalapagos": false,
    "eras": [
      "formativo"
    ],
    "ficha": [
      "Sitio de Machalilla, cantón Puerto López",
      "Manabí",
      "Portoviejo",
      "-1.48",
      "-80.77",
      "aproximada, por confirmar",
      [
        "Plano de una casa con depósitos de agua, fogón y rincón ritual.",
        "Interior sin techo con ollas, fogón y figurillas.",
        "Interior de una casa con ollas de agua, semillas guardadas, sopa al fuego y una figurilla de barro."
      ],
      [
        "centro de Manabí",
        "península de Santa Elena",
        "cordillera Chongón-Colonche",
        "océano Pacífico"
      ],
      ""
    ]
  },
  {
    "id": "u4-soc-4-t",
    "unitId": "u4",
    "storyId": "u4-sociedades-textil",
    "sceneId": "u4-soc-4",
    "kind": "hito",
    "name": "Fibras vegetales, animales y telas actuales",
    "location": "Sierra y Costa",
    "period": "Época precolombina",
    "summary": "Nuestros antepasados aprovechaban fibras vegetales como algodón, yute y cáñamo, junto a fibras animales como lana y cuero.",
    "tags": [
      "Sierra y Costa"
    ],
    "geo": {
      "era": "formativo",
      "sortYear": -900,
      "scope": "ecuador",
      "lat": -2.56,
      "lon": -78.93,
      "regionLabel": "Sierra y Costa"
    },
    "isGalapagos": false,
    "eras": [
      "formativo"
    ],
    "ficha": [
      "Cerro Narrío, junto a la ciudad de Cañar",
      "Cañar",
      "Azogues",
      "-2.56",
      "-78.93",
      "aproximada, por confirmar",
      [
        "Mapa de dónde se obtienen algodón, cabuya, lana y cuero.",
        "Taller con hilado, teñido y telares.",
        "Mesa con algodón, cabuya, lana y cuero junto a las telas que se hacen con cada uno."
      ],
      [
        "Cañar (El Tambo)",
        "norte de Loja",
        "cordillera Oriental hacia la Amazonía",
        "estribaciones hacia la Costa"
      ],
      ""
    ]
  },
  {
    "id": "u4-vol-5-t",
    "unitId": "u4",
    "storyId": "u4-volcanes-climas",
    "sceneId": "u4-vol-5",
    "kind": "hito",
    "name": "Plan de cinco pasos y limpieza tras la ceniza",
    "location": "Zonas volcánicas de la Sierra",
    "period": "Actualidad",
    "summary": "El plan familiar tiene cinco pasos: conocer el plan local y zonas seguras, tapar depósitos de agua y proteger nariz, boca y ojos ante ceniza, memorizar rutas de evacuación, acudir al albergue si la autoridad lo dispone e informarse en canales oficiales.",
    "tags": [
      "Zonas volcánicas de la Sierra"
    ],
    "geo": {
      "era": "geografia_actualidad",
      "sortYear": 2024,
      "scope": "ecuador",
      "lat": -1.469,
      "lon": -78.817,
      "regionLabel": "Zonas volcánicas de la Sierra"
    },
    "isGalapagos": false,
    "eras": [
      "geografia_actualidad"
    ],
    "ficha": [
      "Cordilleras de los Andes; referencia en el volcán Chimborazo",
      "Sierra (varias)",
      "Quito (capital nacional)",
      "-1.469",
      "-78.817",
      "punto de referencia de una zona amplia",
      [
        "Mapa de zonas de caída de ceniza y puntos de encuentro.",
        "Casa con familia limpiando techo y cubriendo agua.",
        "Familia en cinco viñetas: plan, mochila, tapar el agua, proteger nariz y ojos, y limpiar la ceniza."
      ],
      [
        "Nudo de Pasto, Colombia",
        "Nudo de Loja, hacia Perú",
        "estribaciones amazónicas",
        "llanuras de la Costa"
      ],
      ""
    ]
  },
  {
    "id": "u4-cuid-2-t",
    "unitId": "u4",
    "storyId": "u4-cuidado-areas",
    "sceneId": "u4-cuid-2",
    "kind": "hito",
    "name": "Tala y crecimiento urbano desordenado en Costa y Sierra",
    "location": "Bosques y ciudades",
    "period": "Actualidad",
    "summary": "En la Costa y la Sierra, la tala indiscriminada para madera o cultivos sin control y la expansión urbana desordenada destruyen bosques nativos, humedales y páramos que producen agua limpia para millones de ecuatorianos.",
    "tags": [
      "Bosques y ciudades"
    ],
    "geo": {
      "era": "geografia_actualidad",
      "sortYear": 2024,
      "scope": "ecuador",
      "lat": -0.22,
      "lon": -78.51,
      "regionLabel": "Bosques y ciudades"
    },
    "isGalapagos": false,
    "eras": [
      "geografia_actualidad"
    ],
    "ficha": [
      "Todo el Ecuador",
      "Nacional",
      "Quito",
      "-0.22",
      "-78.51",
      "punto de referencia",
      [
        "Mapa comparando bosque y ciudad en dos fechas.",
        "Borde urbano en corte junto al bosque.",
        "Borde de bosque talado junto a una ciudad que crece sin orden, contrastado con un área verde cuidada."
      ],
      [
        "frontera con Colombia",
        "frontera con Perú",
        "Amazonía y frontera con Perú",
        "océano Pacífico y Galápagos"
      ],
      ""
    ]
  },
  {
    "id": "u4-cuid-3-t",
    "unitId": "u4",
    "storyId": "u4-cuidado-areas",
    "sceneId": "u4-cuid-3",
    "kind": "hito",
    "name": "Derrames de petróleo y deforestación en la Amazonía",
    "location": "Amazonía",
    "period": "Actualidad",
    "summary": "La Amazonía sufre principalmente por derrames accidentales de hidrocarburos, apertura descontrolada de carreteras y deforestación.",
    "tags": [
      "Amazonía"
    ],
    "geo": {
      "era": "geografia_actualidad",
      "sortYear": 2024,
      "scope": "ecuador",
      "lat": -0.99,
      "lon": -77.81,
      "regionLabel": "Amazonía"
    },
    "isGalapagos": false,
    "eras": [
      "geografia_actualidad"
    ],
    "ficha": [
      "Región Amazónica; referencia en Tena",
      "Seis provincias",
      "Varía por provincia",
      "-0.99",
      "-77.81",
      "punto de referencia de una zona amplia",
      [
        "Mapa de zonas amazónicas con derrames y deforestación.",
        "Río con vía, claro talado y brigada de limpieza.",
        "Orilla amazónica afectada por un derrame y brigadas limpiando, con carretera al fondo."
      ],
      [
        "río Putumayo, frontera con Colombia",
        "Zamora Chinchipe",
        "frontera con Perú",
        "cordillera Oriental"
      ],
      ""
    ]
  },
  {
    "id": "u4-cuid-4-t",
    "unitId": "u4",
    "storyId": "u4-cuidado-areas",
    "sceneId": "u4-cuid-4",
    "kind": "hito",
    "name": "Pesca de tiburones y sobrecarga turística en Galápagos",
    "location": "Galápagos",
    "period": "Actualidad",
    "summary": "Galápagos enfrenta la pesca ilegal, especialmente el aleteo de tiburones, la llegada de especies invasoras en barcos o maletas y la sobrecarga turística cuando no se respetan los límites diarios de visitantes en cada sendero.",
    "tags": [
      "Galápagos"
    ],
    "geo": {
      "era": "geografia_actualidad",
      "sortYear": 2024,
      "scope": "ecuador",
      "lat": -0.74,
      "lon": -90.31,
      "regionLabel": "Galápagos",
      "isGalapagos": true
    },
    "isGalapagos": true,
    "eras": [
      "geografia_actualidad"
    ],
    "ficha": [
      "Puerto Ayora, isla Santa Cruz",
      "Galápagos",
      "Puerto Baquerizo Moreno",
      "-0.74",
      "-90.31",
      "punto del sitio",
      [
        "Mapa de rutas turísticas y zonas de protección de tiburones.",
        "Puerto con embarcaciones y guardaparques.",
        "Mar de Galápagos con un guardaparque vigilando, tiburones protegidos y muchas embarcaciones turísticas."
      ],
      [
        "isla Pinta y alrededores",
        "isla Española",
        "isla San Cristóbal",
        "isla Fernandina"
      ],
      ""
    ]
  },
  {
    "id": "u5-div-1-t",
    "unitId": "u5",
    "storyId": "u5-diversidad-censo",
    "sceneId": "u5-div-1",
    "kind": "hito",
    "name": "Nuestros orígenes diversos y solidarios",
    "location": "Todo el Ecuador",
    "period": "Actualidad",
    "summary": "Hace unos doce mil años llegaron los primeros pueblos indígenas; desde mil cuatrocientos noventa y dos surgió el mestizaje; y personas africanas —entre ellas valientes cimarrones que escaparon hacia la libertad— formaron comunidades afroecuatorianas en Esmeraldas y el Chota, sumándose luego migrantes de Europa, Asia y América.",
    "tags": [
      "Todo el Ecuador"
    ],
    "geo": {
      "era": "geografia_actualidad",
      "sortYear": 2024,
      "scope": "ecuador",
      "lat": -0.22,
      "lon": -78.51,
      "regionLabel": "Todo el Ecuador"
    },
    "isGalapagos": false,
    "eras": [
      "geografia_actualidad"
    ],
    "ficha": [
      "Todo el Ecuador",
      "Nacional",
      "Quito",
      "-0.22",
      "-78.51",
      "punto de referencia",
      [
        "Mapa de las raíces culturales por región.",
        "Plaza con grupos diversos conviviendo.",
        "Personas indígenas, mestizas y afroecuatorianas conviviendo en una plaza, con vestimenta respetuosa."
      ],
      [
        "frontera con Colombia",
        "frontera con Perú",
        "Amazonía y frontera con Perú",
        "océano Pacífico y Galápagos"
      ],
      ""
    ]
  },
  {
    "id": "u5-div-3-t",
    "unitId": "u5",
    "storyId": "u5-diversidad-censo",
    "sceneId": "u5-div-3",
    "kind": "hito",
    "name": "¿Cuántos somos y dónde vivimos? (15,74 M)",
    "location": "Cuatro regiones",
    "period": "Actualidad",
    "summary": "Según las cifras estudiadas, Ecuador suma quince millones setecientos cuarenta mil habitantes: setenta y uno coma nueve por ciento mestizos, siete coma cuatro montubios, siete coma dos afroecuatorianos, siete por ciento indígenas y seis coma uno blancos.",
    "tags": [
      "Cuatro regiones"
    ],
    "geo": {
      "era": "geografia_actualidad",
      "sortYear": 2024,
      "scope": "ecuador",
      "lat": -0.22,
      "lon": -78.51,
      "regionLabel": "Cuatro regiones"
    },
    "isGalapagos": false,
    "eras": [
      "geografia_actualidad"
    ],
    "ficha": [
      "Todo el Ecuador",
      "Nacional",
      "Quito",
      "-0.22",
      "-78.51",
      "punto de referencia",
      [
        "Mapa de población por provincia con colores.",
        "Cuatro bloques regionales con figuras proporcionales.",
        "Infografía con mapa de las cuatro regiones y figuras que representen la población por región."
      ],
      [
        "frontera con Colombia",
        "frontera con Perú",
        "Amazonía y frontera con Perú",
        "océano Pacífico y Galápagos"
      ],
      ""
    ]
  },
  {
    "id": "u5-div-5-t",
    "unitId": "u5",
    "storyId": "u5-diversidad-censo",
    "sceneId": "u5-div-5",
    "kind": "hito",
    "name": "Fiestas y costumbres de nuestras provincias",
    "location": "Provincias del Ecuador",
    "period": "Actualidad",
    "summary": "Las fiestas unen a pueblos enteros durante todo el año: el Carnaval de Guaranda en Bolívar, el Inti Raymi del Sol en Cañar e Imbabura, La Mama Negra en Latacunga, el Yamor en Otavalo, la romería de la Virgen del Cisne en Loja y la Fiesta de las Flores y las Frutas en Ambato.",
    "tags": [
      "Provincias del Ecuador"
    ],
    "geo": {
      "era": "geografia_actualidad",
      "sortYear": 2024,
      "scope": "ecuador",
      "lat": -0.22,
      "lon": -78.51,
      "regionLabel": "Provincias del Ecuador"
    },
    "isGalapagos": false,
    "eras": [
      "geografia_actualidad"
    ],
    "ficha": [
      "Todo el Ecuador",
      "Nacional",
      "Quito",
      "-0.22",
      "-78.51",
      "punto de referencia",
      [
        "Mapa de fiestas por provincia con íconos.",
        "Plaza con tres comparsas diferenciadas.",
        "Collage de fiestas: Carnaval de Guaranda, Inti Raymi y la Mama Negra."
      ],
      [
        "frontera con Colombia",
        "frontera con Perú",
        "Amazonía y frontera con Perú",
        "océano Pacífico y Galápagos"
      ],
      ""
    ]
  },
  {
    "id": "u5-cal-3-t",
    "unitId": "u5",
    "storyId": "u5-calentamiento",
    "sceneId": "u5-cal-3",
    "kind": "hito",
    "name": "Efectos en el clima, aguas y enfermedades",
    "location": "Costa del Ecuador",
    "period": "Actualidad",
    "summary": "El calentamiento global intensifica tormentas e inundaciones extremas, reduce el caudal de aguas superficiales concentrando contaminantes y amplía las zonas cálidas donde se reproducen mosquitos transmisores de enfermedades como el dengue y la malaria en nuevas ciudades.",
    "tags": [
      "Costa del Ecuador"
    ],
    "geo": {
      "era": "geografia_actualidad",
      "sortYear": 2024,
      "scope": "ecuador",
      "lat": -0.22,
      "lon": -78.51,
      "regionLabel": "Costa del Ecuador"
    },
    "isGalapagos": false,
    "eras": [
      "geografia_actualidad"
    ],
    "ficha": [
      "Todo el Ecuador",
      "Nacional",
      "Quito",
      "-0.22",
      "-78.51",
      "punto de referencia",
      [
        "Mapa de lluvias, sequías y zonas con mosquitos.",
        "Barrio en corte con agua estancada y drenaje.",
        "Calle costera inundada por lluvias y, en recuadro, un cauce con poca agua."
      ],
      [
        "frontera con Colombia",
        "frontera con Perú",
        "Amazonía y frontera con Perú",
        "océano Pacífico y Galápagos"
      ],
      ""
    ]
  },
  {
    "id": "u5-cal-4-t",
    "unitId": "u5",
    "storyId": "u5-calentamiento",
    "sceneId": "u5-cal-4",
    "kind": "hito",
    "name": "Impacto en agricultura, acuíferos, manglares y corales",
    "location": "Campos y arrecifes",
    "period": "Actualidad",
    "summary": "También sufren los suelos agrícolas por sequías, la tundra y taiga se descongelan, los acuíferos subterráneos se salinizan al subir el nivel del mar, y los manglares y arrecifes de coral pierden su capacidad de realizar fotosíntesis bajo aguas más turbias y cálidas.",
    "tags": [
      "Campos y arrecifes"
    ],
    "geo": {
      "era": "geografia_actualidad",
      "sortYear": 2024,
      "scope": "ecuador",
      "lat": -0.22,
      "lon": -78.51,
      "regionLabel": "Campos y arrecifes"
    },
    "isGalapagos": false,
    "eras": [
      "geografia_actualidad"
    ],
    "ficha": [
      "Todo el Ecuador",
      "Nacional",
      "Quito",
      "-0.22",
      "-78.51",
      "punto de referencia",
      [
        "Mapa de campos, acuíferos, manglares y arrecifes.",
        "Corte de tierra a mar con los cuatro impactos.",
        "Cuatro cuadros: suelo agrietado, deshielo de tundra, pozo salinizado y coral blanqueado."
      ],
      [
        "frontera con Colombia",
        "frontera con Perú",
        "Amazonía y frontera con Perú",
        "océano Pacífico y Galápagos"
      ],
      ""
    ]
  },
  {
    "id": "u5-cal-5-t",
    "unitId": "u5",
    "storyId": "u5-calentamiento",
    "sceneId": "u5-cal-5",
    "kind": "hito",
    "name": "Hábitos cotidianos y las 4 metas del NRDC",
    "location": "Todo el Ecuador",
    "period": "Actualidad",
    "summary": "En casa podemos usar bicicleta, secar la ropa al sol, llevar bolsas de tela, desenchufar aparatos y plantar árboles.",
    "tags": [
      "Todo el Ecuador"
    ],
    "geo": {
      "era": "geografia_actualidad",
      "sortYear": 2024,
      "scope": "ecuador",
      "lat": -0.22,
      "lon": -78.51,
      "regionLabel": "Todo el Ecuador"
    },
    "isGalapagos": false,
    "eras": [
      "geografia_actualidad"
    ],
    "ficha": [
      "Todo el Ecuador",
      "Nacional",
      "Quito",
      "-0.22",
      "-78.51",
      "punto de referencia",
      [
        "Plano de barrio con ciclovía, árboles y reciclaje.",
        "Casa y calle con las cuatro acciones.",
        "Niños usando bicicleta, secando ropa al sol, llevando bolsa de tela y plantando un árbol."
      ],
      [
        "frontera con Colombia",
        "frontera con Perú",
        "Amazonía y frontera con Perú",
        "océano Pacífico y Galápagos"
      ],
      ""
    ]
  },
  {
    "id": "u6-cri-1-t",
    "unitId": "u6",
    "storyId": "u6-crisis-incario",
    "sceneId": "u6-cri-1",
    "kind": "hito",
    "name": "Regalos, malentendidos y territorios libres",
    "location": "Sierra norte y sur",
    "period": "Siglo XV",
    "summary": "La expansión inca tuvo dos fases: primero ofrecían presentes diplomáticos —que para nuestros pueblos significaban amistad igualitaria, pero para los incas obediencia— y, si no aceptaban, usaban la fuerza militar.",
    "tags": [
      "Sierra norte y sur"
    ],
    "geo": {
      "era": "incario",
      "sortYear": 1470,
      "scope": "ecuador",
      "lat": 0.05,
      "lon": -78.3,
      "regionLabel": "Sierra norte y sur"
    },
    "isGalapagos": false,
    "eras": [
      "incario"
    ],
    "ficha": [
      "Parque Arqueológico Cochasquí, como sitio representativo",
      "Pichincha",
      "Quito",
      "0.05",
      "-78.30",
      "punto del sitio",
      [
        "Mapa del avance inca y los territorios que se mantuvieron libres.",
        "Recinto donde enviados y caciques intercambian regalos.",
        "Enviados incas entregando telas y conchas a un cacique, con gestos que muestren dos interpretaciones distintas."
      ],
      [
        "río Chota y frontera con Colombia",
        "valle de Loja (Cañaris y Paltas)",
        "Amazonía alta",
        "estribaciones hacia la Costa"
      ],
      ""
    ]
  },
  {
    "id": "u6-pob-5-t",
    "unitId": "u6",
    "storyId": "u6-poblaciones-movilidad",
    "sceneId": "u6-pob-5",
    "kind": "hito",
    "name": "Diversidad cultural e interculturalidad sin discriminación",
    "location": "Todo el Ecuador",
    "period": "Actualidad",
    "summary": "La diversidad étnica y cultural del Ecuador es nuestra mayor fortaleza.",
    "tags": [
      "Todo el Ecuador"
    ],
    "geo": {
      "era": "geografia_actualidad",
      "sortYear": 2024,
      "scope": "ecuador",
      "lat": -0.22,
      "lon": -78.51,
      "regionLabel": "Todo el Ecuador"
    },
    "isGalapagos": false,
    "eras": [
      "geografia_actualidad"
    ],
    "ficha": [
      "Todo el Ecuador",
      "Nacional",
      "Quito",
      "-0.22",
      "-78.51",
      "punto de referencia",
      [
        "Mapa del Ecuador con sus culturas.",
        "Patio escolar con actividades compartidas.",
        "Ronda de niñas y niños de distintas culturas compartiendo juegos y comida."
      ],
      [
        "frontera con Colombia",
        "frontera con Perú",
        "Amazonía y frontera con Perú",
        "océano Pacífico y Galápagos"
      ],
      ""
    ]
  },
  {
    "id": "u6-cli-3-t",
    "unitId": "u6",
    "storyId": "u6-cambio-climatico-ec",
    "sceneId": "u6-cli-3",
    "kind": "hito",
    "name": "Lluvias desfasadas y desafíos para sembrar",
    "location": "Costa y Sierra",
    "period": "Actualidad",
    "summary": "En el noroccidente llueve menos días pero con tormentas intensas; en la Costa sur y Oriente aumentan las noches calurosas.",
    "tags": [
      "Costa y Sierra"
    ],
    "geo": {
      "era": "geografia_actualidad",
      "sortYear": 2024,
      "scope": "ecuador",
      "lat": -0.22,
      "lon": -78.51,
      "regionLabel": "Costa y Sierra"
    },
    "isGalapagos": false,
    "eras": [
      "geografia_actualidad"
    ],
    "ficha": [
      "Todo el Ecuador",
      "Nacional",
      "Quito",
      "-0.22",
      "-78.51",
      "punto de referencia",
      [
        "Mapa del calendario de lluvias por región.",
        "Parcela dividida entre sequía e inundación.",
        "Agricultor mirando un cielo con nubes de tormenta, con parte del sembrío seco y parte anegado."
      ],
      [
        "frontera con Colombia",
        "frontera con Perú",
        "Amazonía y frontera con Perú",
        "océano Pacífico y Galápagos"
      ],
      ""
    ]
  },
  {
    "id": "u6-cli-5-t",
    "unitId": "u6",
    "storyId": "u6-cambio-climatico-ec",
    "sceneId": "u6-cli-5",
    "kind": "hito",
    "name": "Reciclaje escolar y adiós a las fundas plásticas",
    "location": "Todo el Ecuador",
    "period": "Hoy y 2050",
    "summary": "Frente al cambio climático, Ecuador impulsa responsabilidad ambiental en las industrias, proyectos escolares de reciclaje e impuestos a las fundas plásticas de un solo uso para proteger ríos y océanos.",
    "tags": [
      "Todo el Ecuador"
    ],
    "geo": {
      "era": "geografia_actualidad",
      "sortYear": 2050,
      "scope": "ecuador",
      "lat": -0.22,
      "lon": -78.51,
      "regionLabel": "Todo el Ecuador"
    },
    "isGalapagos": false,
    "eras": [
      "geografia_actualidad"
    ],
    "ficha": [
      "Todo el Ecuador",
      "Nacional",
      "Quito",
      "-0.22",
      "-78.51",
      "punto de referencia",
      [
        "Plano de la escuela con estaciones de reciclaje.",
        "Patio con tachos de colores y bolsas de tela.",
        "Patio escolar con tachos de colores y estudiantes usando bolsas de tela."
      ],
      [
        "frontera con Colombia",
        "frontera con Perú",
        "Amazonía y frontera con Perú",
        "océano Pacífico y Galápagos"
      ],
      ""
    ]
  },
  {
    "id": "u4-c-02",
    "unitId": "u4",
    "storyId": "u4-ceramica",
    "sceneId": "u4-cer-4",
    "kind": "cultura",
    "name": "Estilos cerámicos del Litoral: Valdivia, Machalilla y Chorrera",
    "location": "Santa Elena, Guayas, Manabí y Los Ríos",
    "period": "3500–300 a. C.",
    "summary": "Evolución de las figurillas Venus (Valdivia), asas de estribo (Machalilla) y botellas silbato (Chorrera).",
    "tags": [
      "Valdivia",
      "Machalilla",
      "Chorrera",
      "Santa Elena"
    ],
    "geo": {
      "era": "formativo",
      "sortYear": -1500,
      "scope": "ecuador",
      "lon": -80.3,
      "lat": -1.8,
      "regionLabel": "Manabí / Santa Elena"
    },
    "isGalapagos": false,
    "linkedSiteId": "machalilla_chorrera",
    "eras": [
      "formativo"
    ],
    "ficha": [
      "Litoral central",
      "Santa Elena, Guayas, Manabí y Los Ríos",
      "Guayaquil / Portoviejo",
      "-1.80",
      "-80.30",
      "punto de referencia de una zona amplia",
      [
        "Mapa de la costa con tres zonas señaladas: Valdivia, Machalilla y Chorrera.",
        "Tres talleres en línea, cada uno con sus piezas y herramientas propias.",
        "Mesa a la altura de los ojos con figurilla Valdivia, asa de estribo y botella silbato, en ese orden."
      ],
      [
        "costa de Manabí",
        "El Oro",
        "Los Ríos y Guayas",
        "océano Pacífico"
      ],
      "Media (datos parciales, con reconstrucción)"
    ]
  },
  {
    "id": "u4-c-03",
    "unitId": "u4",
    "storyId": "u4-ceramica",
    "sceneId": "u4-cer-5",
    "kind": "cultura",
    "name": "Cultura Cotocollao",
    "location": "Valle de Quito (prov. de Pichincha)",
    "period": "c. 1500–500 a. C.",
    "summary": "Aldea serrana del Formativo famosa por su fina cerámica pulida de paredes delgadas y comercio con la Costa.",
    "tags": [
      "Quito",
      "Pichincha",
      "Sierra norte"
    ],
    "geo": {
      "era": "formativo",
      "sortYear": -1200,
      "scope": "ecuador",
      "lon": -78.49,
      "lat": -0.11,
      "regionLabel": "Quito (Pichincha)"
    },
    "isGalapagos": false,
    "eras": [
      "formativo"
    ],
    "ficha": [
      "Cotocollao, norte de Quito",
      "Pichincha",
      "Quito",
      "-0.11",
      "-78.49",
      "aproximada, por confirmar",
      [
        "Aldea en la meseta norte de Quito, con quebradas, casas agrupadas, área de entierros, cultivos y el Pichincha al oeste.",
        "Casas rectangulares de bahareque y paja, patios, parcelas de maíz y papa, y lagunas cercanas.",
        "Familia puliendo cuencos finos en un patio, con el Pichincha al fondo."
      ],
      [
        "Pomasqui y la línea equinoccial",
        "sur de Quito",
        "estribaciones hacia Tumbaco",
        "laderas del Pichincha"
      ],
      "Media (datos parciales, con reconstrucción)"
    ]
  },
  {
    "id": "u4-c-04",
    "unitId": "u4",
    "storyId": "u4-ceramica",
    "sceneId": "u4-cer-5",
    "kind": "cultura",
    "name": "Cultura Cerro Narrío",
    "location": "Cañar y Azuay (Sierra sur)",
    "period": "c. 2000–400 a. C.",
    "summary": "Cerámica de engobe rojo pulido y conchas trabajadas; importante nudo comercial entre Costa, Sierra y Amazonía.",
    "tags": [
      "Cañar",
      "Azuay",
      "Sierra sur"
    ],
    "geo": {
      "era": "formativo",
      "sortYear": -1400,
      "scope": "ecuador",
      "lon": -78.93,
      "lat": -2.56,
      "regionLabel": "Cañar y Azuay"
    },
    "isGalapagos": false,
    "eras": [
      "formativo"
    ],
    "ficha": [
      "Cerro Narrío, junto a la ciudad de Cañar",
      "Cañar",
      "Azogues",
      "-2.56",
      "-78.93",
      "aproximada, por confirmar",
      [
        "Loma junto a ríos en Cañar, casas en la cima y laderas, caminos hacia Costa y Amazonía.",
        "Cerro habitado con viviendas en terrazas sencillas, corrales y área de intercambio.",
        "Comerciantes entregando conchas y recibiendo cerámica roja pulida frente a las casas."
      ],
      [
        "Cañar (El Tambo)",
        "norte de Loja",
        "cordillera Oriental hacia la Amazonía",
        "estribaciones hacia la Costa"
      ],
      "Baja (mayormente hipotética)"
    ]
  },
  {
    "id": "u4-c-05",
    "unitId": "u4",
    "storyId": "u4-ceramica",
    "sceneId": "u4-cer-5",
    "kind": "cultura",
    "name": "Tradición cerámica Pastaza",
    "location": "Cuenca del río Pastaza (Amazonía ecuatoriana)",
    "period": "c. 2000–1000 a. C.",
    "summary": "Una de las cerámicas amazónicas más antiguas, con incisiones geométricas y formas adaptadas al bosque húmedo.",
    "tags": [
      "Pastaza",
      "Amazonía",
      "Cerámica"
    ],
    "geo": {
      "era": "formativo",
      "sortYear": -1600,
      "scope": "ecuador",
      "lon": -77.8,
      "lat": -1.8,
      "regionLabel": "Cuenca del Pastaza"
    },
    "isGalapagos": false,
    "eras": [
      "formativo"
    ],
    "ficha": [
      "Cuenca alta y media del río Pastaza",
      "Pastaza y Morona Santiago",
      "Puyo / Macas",
      "-1.80",
      "-77.80",
      "punto de referencia de una zona amplia",
      [
        "Río ancho con meandros, pequeñas aldeas en orillas altas y chacras abiertas en la selva.",
        "Claro con casas comunales ovaladas, chacra de yuca y canoas amarradas.",
        "Mujer grabando incisiones geométricas en una vasija a la sombra, con el río detrás."
      ],
      [
        "cuenca del río Curaray",
        "cuenca del río Morona",
        "llanura amazónica hacia Perú",
        "estribaciones de los Andes (Puyo)"
      ],
      "Baja (mayormente hipotética)"
    ]
  },
  {
    "id": "u4-s-01",
    "unitId": "u4",
    "storyId": "u4-sociedades-textil",
    "sceneId": "u4-soc-1",
    "kind": "hito",
    "name": "Especialización del trabajo y liderazgo chamánico",
    "location": "Aldeas agroalfareras del Ecuador",
    "period": "Período Formativo",
    "summary": "Aparición de oficios diferenciados: alfareros, tejedores, agricultores, comerciantes y chamanes.",
    "tags": [
      "Oficios",
      "Chamanes",
      "Organización social"
    ],
    "geo": {
      "era": "formativo",
      "sortYear": -900,
      "scope": "ecuador",
      "lon": -78.3,
      "lat": 0.05,
      "regionLabel": "Aldeas agroalfareras"
    },
    "isGalapagos": false,
    "eras": [
      "formativo"
    ],
    "ficha": [
      "Parque Arqueológico Cochasquí, como sitio representativo",
      "Pichincha",
      "Quito",
      "0.05",
      "-78.30",
      "punto del sitio",
      [
        "Plano de la aldea con talleres separados y casa del chamán.",
        "Barrio de oficios con un espacio ceremonial.",
        "Aldea con oficios a la vez: alfarero, tejedora, agricultor, comerciante y chamán, rotulados."
      ],
      [
        "río Chota y frontera con Colombia",
        "valle de Loja (Cañaris y Paltas)",
        "Amazonía alta",
        "estribaciones hacia la Costa"
      ],
      ""
    ]
  },
  {
    "id": "u4-s-02",
    "unitId": "u4",
    "storyId": "u4-sociedades-textil",
    "sceneId": "u4-soc-2",
    "kind": "lugar",
    "name": "Cueva de los Tayos",
    "location": "Cordillera del Cóndor, Morona Santiago (Amazonía)",
    "period": "Hallazgos arqueológicos antiguos",
    "summary": "Impresionante sistema de cavernas amazónicas con evidencia de uso ritual y comercio de Spondylus.",
    "tags": [
      "Los Tayos",
      "Morona Santiago",
      "Spondylus"
    ],
    "geo": {
      "era": "formativo",
      "sortYear": -1100,
      "scope": "ecuador",
      "lon": -78.21,
      "lat": -3.05,
      "regionLabel": "Morona Santiago"
    },
    "isGalapagos": false,
    "linkedSiteId": "cuenca_amazonica",
    "eras": [
      "formativo"
    ],
    "ficha": [
      "Cueva de los Tayos, cordillera del Cóndor",
      "Morona Santiago",
      "Macas",
      "-3.05",
      "-78.21",
      "aproximada, por confirmar",
      [
        "Planta esquemática de la caverna con pozo de entrada, galerías y salas, en la cordillera del Cóndor.",
        "Corte de la montaña con el pozo vertical, grandes salas y nidos de tayos.",
        "Desde el fondo del pozo, luz cenital, paredes de roca, aves y personas con antorchas."
      ],
      [
        "río Santiago",
        "cordillera del Cóndor, hacia el sur",
        "frontera con Perú",
        "valle del río Zamora"
      ],
      "Media (datos parciales, con reconstrucción)"
    ]
  },
  {
    "id": "u4-s-03",
    "unitId": "u4",
    "storyId": "u4-sociedades-textil",
    "sceneId": "u4-soc-2",
    "kind": "lugar",
    "name": "Quito y La Victoria en Pujilí",
    "location": "Quito (Pichincha) y Pujilí (Cotopaxi)",
    "period": "Tradición alfarera ancestral (vigente)",
    "summary": "Centros andinos clave de intercambio, identidad cultural y continuidad alfarera (La Victoria en Pujilí).",
    "tags": [
      "Quito",
      "Pujilí",
      "Cotopaxi",
      "Cerámica"
    ],
    "geo": {
      "era": "integracion",
      "sortYear": 400,
      "scope": "ecuador",
      "lon": -78.51,
      "lat": -0.22,
      "regionLabel": "Pujilí (Cotopaxi) / Quito"
    },
    "isGalapagos": false,
    "eras": [
      "integracion"
    ],
    "ficha": [
      "Centro de Quito; La Victoria en Pujilí",
      "Pichincha y Cotopaxi",
      "Quito / Latacunga",
      "-0.22",
      "-78.51",
      "punto del sitio",
      [
        "Meseta de Quito con la plaza de mercado, barrios dispersos, caminos de mindalaes y, en recuadro, La Victoria (Pujilí).",
        "Plaza abierta con puestos sobre esteras, casas con techo de paja y laderas cultivadas.",
        "Entre los puestos: algodón, sal, coca, cerámica y gente de Sierra y Oriente intercambiando."
      ],
      [
        "río Guayllabamba",
        "Latacunga y Pujilí",
        "cordillera Oriental, paso hacia el Oriente",
        "laderas del Pichincha"
      ],
      "Baja (mayormente hipotética)"
    ]
  },
  {
    "id": "u4-s-04",
    "unitId": "u4",
    "storyId": "u4-sociedades-textil",
    "sceneId": "u4-soc-3",
    "kind": "hito",
    "name": "Nacimiento del tejido y fibras textiles",
    "location": "Costa y Sierra del Ecuador",
    "period": "Época precolombina hasta la actualidad",
    "summary": "Uso de fibras vegetales (algodón, cabuya) y animales (lana de llama, alpaca) en telares de cintura y ceremonias.",
    "tags": [
      "Textiles",
      "Algodón",
      "Cabuya",
      "Telar"
    ],
    "geo": {
      "era": "integracion",
      "sortYear": 600,
      "scope": "ecuador",
      "lon": -78.51,
      "lat": -0.22,
      "regionLabel": "Costa y Sierra"
    },
    "isGalapagos": false,
    "eras": [
      "integracion"
    ],
    "ficha": [
      "Centro de Quito; La Victoria en Pujilí",
      "Pichincha y Cotopaxi",
      "Quito / Latacunga",
      "-0.22",
      "-78.51",
      "punto del sitio",
      [
        "Mapa de fibras por región y lugares de tejido.",
        "Patio con huso, telar de cintura y madejas.",
        "Mujer tejiendo en telar de cintura, con madejas de algodón, cabuya y lana."
      ],
      [
        "río Guayllabamba",
        "Latacunga y Pujilí",
        "cordillera Oriental, paso hacia el Oriente",
        "laderas del Pichincha"
      ],
      ""
    ]
  },
  {
    "id": "u4-s-05",
    "unitId": "u4",
    "storyId": "u4-sociedades-textil",
    "sceneId": "u4-soc-5",
    "kind": "cultura",
    "name": "Cultura Vicús",
    "location": "Piura, norte del Perú (\"Mientras tanto en el mundo\")",
    "period": "c. 100–400 d. C.",
    "summary": "Sociedad vecina contemporánea destacada por su orfebrería en oro y cobre y sus vasijas silbato.",
    "tags": [
      "Perú",
      "Orfebrería",
      "Mientras tanto en el mundo"
    ],
    "geo": {
      "era": "integracion",
      "sortYear": 250,
      "scope": "mundo",
      "lon": -80.17,
      "lat": -5.1,
      "regionLabel": "Piura (Perú)"
    },
    "isGalapagos": false,
    "eras": [
      "integracion"
    ],
    "ficha": [
      "Alto Piura, Perú",
      "Departamento de Piura",
      "Piura",
      "-5.10",
      "-80.17",
      "aproximada, por confirmar",
      [
        "Alto Piura con río, algarrobal, aldeas dispersas, canales y cementerios.",
        "Poblado hipotético de casas de caña y barro, taller de metal y tumbas de pozo.",
        "Orfebre martillando una lámina junto a vasijas silbato, con desierto y algarrobos."
      ],
      [
        "sierra de Ayabaca y Huancabamba hacia la frontera con Ecuador",
        "desierto de Sechura",
        "estribaciones andinas de Piura",
        "bajo Piura, hacia la costa"
      ],
      "Baja (mayormente hipotética)"
    ]
  },
  {
    "id": "u4-v-01",
    "unitId": "u4",
    "storyId": "u4-volcanes-climas",
    "sceneId": "u4-vol-1",
    "kind": "lugar",
    "name": "Cordilleras Occidental y Oriental y volcanes andinos",
    "location": "Sierra ecuatoriana (Chimborazo, Cotopaxi, Cayambe, Antisana, Tungurahua, Pichincha)",
    "period": "Geografía actual",
    "summary": "Doble cadena montañosa que forma la Avenida de los Volcanes y divide el drenaje fluvial del Ecuador.",
    "tags": [
      "Avenida de los Volcanes",
      "Chimborazo",
      "Cotopaxi"
    ],
    "geo": {
      "era": "geologico_arcaico",
      "sortYear": 2024,
      "scope": "ecuador",
      "lon": -78.817,
      "lat": -1.469,
      "regionLabel": "Avenida de los Volcanes"
    },
    "isGalapagos": false,
    "linkedSiteId": "cordillera_andes",
    "eras": [
      "geologico_arcaico",
      "geografia_actualidad"
    ],
    "ficha": [
      "Cordilleras de los Andes; referencia en el volcán Chimborazo",
      "Sierra (varias)",
      "Quito (capital nacional)",
      "-1.469",
      "-78.817",
      "punto de referencia de una zona amplia",
      [
        "Dos cordilleras paralelas norte-sur, callejón interandino al centro, volcanes rotulados y ríos hacia Pacífico y Amazonía.",
        "Bloque en relieve con costa, cordillera Occidental, valle, cordillera Oriental y Amazonía.",
        "Desde el valle, conos volcánicos activos y nevados a ambos lados, con páramo sin construcciones."
      ],
      [
        "Nudo de Pasto, Colombia",
        "Nudo de Loja, hacia Perú",
        "estribaciones amazónicas",
        "llanuras de la Costa"
      ],
      "Media (datos parciales, con reconstrucción)"
    ]
  },
  {
    "id": "u4-v-02",
    "unitId": "u4",
    "storyId": "u4-volcanes-climas",
    "sceneId": "u4-vol-2",
    "kind": "lugar",
    "name": "Vertientes del Pacífico y del Amazonas",
    "location": "Todo el Ecuador continental",
    "period": "Geografía actual",
    "summary": "Los ríos nacidos en los Andes corren hacia el océano Pacífico (Guayas, Esmeraldas) o hacia el Amazonas (Napo, Pastaza).",
    "tags": [
      "Cuencas hidrográficas",
      "Pacífico",
      "Amazonas"
    ],
    "geo": {
      "era": "geografia_actualidad",
      "sortYear": 2024,
      "scope": "ecuador",
      "lon": -78.2,
      "lat": -0.33,
      "regionLabel": "Pacífico / Amazonas"
    },
    "isGalapagos": false,
    "eras": [
      "geografia_actualidad"
    ],
    "ficha": [
      "Divisoria andina; referencia en el paso de Papallacta",
      "Napo y Pichincha",
      "Quito / Tena",
      "-0.33",
      "-78.20",
      "punto de referencia de una zona amplia",
      [
        "Divisoria de aguas sobre los Andes y ríos principales en dos colores.",
        "Relieve con flechas de agua bajando a ambos lados.",
        "Desde un páramo, dos arroyos corriendo en direcciones opuestas."
      ],
      [
        "ríos que nacen en el norte andino",
        "ríos hacia el golfo y Loja",
        "vertiente amazónica (Napo, Pastaza)",
        "vertiente del Pacífico (Guayas, Esmeraldas)"
      ],
      "Alta (restos o datos documentados)"
    ]
  },
  {
    "id": "u4-v-03",
    "unitId": "u4",
    "storyId": "u4-volcanes-climas",
    "sceneId": "u4-vol-3",
    "kind": "hito",
    "name": "Pisos climáticos y Fenómeno de El Niño",
    "location": "Costa, Sierra y Amazonía",
    "period": "Ciclo climático recurrente",
    "summary": "Relación entre altitud, temperatura y lluvias extraordinarias causadas por el calentamiento del océano Pacífico.",
    "tags": [
      "Pisos climáticos",
      "El Niño",
      "Clima"
    ],
    "geo": {
      "era": "geografia_actualidad",
      "sortYear": 2024,
      "scope": "ecuador",
      "lon": -78.51,
      "lat": -0.22,
      "regionLabel": "Costa (El Niño)"
    },
    "isGalapagos": false,
    "eras": [
      "geografia_actualidad"
    ],
    "ficha": [
      "Todo el Ecuador",
      "Nacional",
      "Quito",
      "-0.22",
      "-78.51",
      "punto de referencia",
      [
        "Mapa de pisos climáticos y corrientes del Pacífico.",
        "Corte Costa–Sierra–Amazonía con franjas climáticas.",
        "Corte de Costa, Sierra y Amazonía con pisos climáticos y el calentamiento del Pacífico señalado."
      ],
      [
        "frontera con Colombia",
        "frontera con Perú",
        "Amazonía y frontera con Perú",
        "océano Pacífico y Galápagos"
      ],
      ""
    ]
  },
  {
    "id": "u4-v-04",
    "unitId": "u4",
    "storyId": "u4-volcanes-climas",
    "sceneId": "u4-vol-4",
    "kind": "hito",
    "name": "Prevención volcánica: mochila y plan de 5 pasos",
    "location": "Zonas de influencia volcánica (Cotopaxi, Pichincha, Tungurahua)",
    "period": "Actualidad",
    "summary": "Preparación familiar ante caída de ceniza y lahares: agua, mascarillas, gafas, linterna y rutas de evacuación.",
    "tags": [
      "Mochila de emergencia",
      "Ceniza",
      "Prevención"
    ],
    "geo": {
      "era": "geografia_actualidad",
      "sortYear": 2024,
      "scope": "ecuador",
      "lon": -78.51,
      "lat": -0.22,
      "regionLabel": "Cotopaxi / Pichincha"
    },
    "isGalapagos": false,
    "eras": [
      "geografia_actualidad"
    ],
    "ficha": [
      "Todo el Ecuador",
      "Nacional",
      "Quito",
      "-0.22",
      "-78.51",
      "punto de referencia",
      [
        "Mapa de evacuación con volcanes y puntos seguros.",
        "Casa y ruta de evacuación hacia el punto de encuentro.",
        "Mochila abierta con agua, mascarillas, gafas y linterna, junto a un mapa de evacuación."
      ],
      [
        "frontera con Colombia",
        "frontera con Perú",
        "Amazonía y frontera con Perú",
        "océano Pacífico y Galápagos"
      ],
      ""
    ]
  },
  {
    "id": "u4-cu-01",
    "unitId": "u4",
    "storyId": "u4-cuidado-areas",
    "sceneId": "u4-cuid-1",
    "kind": "hito",
    "name": "Fragilidad de ecosistemas en las cuatro regiones",
    "location": "Costa, Sierra, Amazonía y Galápagos",
    "period": "Actualidad",
    "summary": "Identificación de amenazas: tala, urbanización desordenada, derrames petroleros, aleteo de tiburones y turismo masivo.",
    "tags": [
      "Ecosistemas frágiles",
      "Tiburones",
      "Deforestación"
    ],
    "geo": {
      "era": "geografia_actualidad",
      "sortYear": 2024,
      "scope": "ecuador",
      "lon": -78.51,
      "lat": -0.22,
      "regionLabel": "Cuatro regiones"
    },
    "isGalapagos": false,
    "eras": [
      "geografia_actualidad"
    ],
    "ficha": [
      "Todo el Ecuador",
      "Nacional",
      "Quito",
      "-0.22",
      "-78.51",
      "punto de referencia",
      [
        "Mapa de ecosistemas frágiles por región.",
        "Cuatro bloques con su amenaza.",
        "Cuatro paneles, uno por región, con un ecosistema y su principal amenaza."
      ],
      [
        "frontera con Colombia",
        "frontera con Perú",
        "Amazonía y frontera con Perú",
        "océano Pacífico y Galápagos"
      ],
      ""
    ]
  },
  {
    "id": "u4-cu-02",
    "unitId": "u4",
    "storyId": "u4-cuidado-areas",
    "sceneId": "u4-cuid-5",
    "kind": "hito",
    "name": "Las seis reglas del buen visitante",
    "location": "Áreas protegidas del Ecuador",
    "period": "Actualidad",
    "summary": "Compromisos ciudadanos para no dejar basura, respetar senderos, no extraer flora/fauna y cuidar el agua.",
    "tags": [
      "Turismo responsable",
      "Ciudadanía ambiental"
    ],
    "geo": {
      "era": "geografia_actualidad",
      "sortYear": 2024,
      "scope": "ecuador",
      "lon": -78.51,
      "lat": -0.22,
      "regionLabel": "Áreas protegidas"
    },
    "isGalapagos": false,
    "eras": [
      "geografia_actualidad"
    ],
    "ficha": [
      "Todo el Ecuador",
      "Nacional",
      "Quito",
      "-0.22",
      "-78.51",
      "punto de referencia",
      [
        "Plano de un sendero con seis puntos señalados.",
        "Área natural en relieve con las seis reglas.",
        "Seis íconos en un sendero: basura, camino marcado, flora, fauna, agua y respeto."
      ],
      [
        "frontera con Colombia",
        "frontera con Perú",
        "Amazonía y frontera con Perú",
        "océano Pacífico y Galápagos"
      ],
      ""
    ]
  },
  {
    "id": "u5-se-01",
    "unitId": "u5",
    "storyId": "u5-senorios",
    "sceneId": "u5-sen-1",
    "kind": "hito",
    "name": "Señoríos étnicos: llactas, caciques, microverticalidad y tianguez",
    "location": "Costa, Sierra y Amazonía del Ecuador",
    "period": "c. 500–1465 d. C. (Integración)",
    "summary": "Cacicazgos regionales organizados en llactas que aprovechaban distintos pisos ecológicos y comerciaban en el tianguez.",
    "tags": [
      "Llactas",
      "Caciques",
      "Tianguez",
      "Microverticalidad"
    ],
    "geo": {
      "era": "integracion",
      "sortYear": 850,
      "scope": "ecuador",
      "lon": -78.3,
      "lat": 0.05,
      "regionLabel": "Sierra, Costa y Oriente"
    },
    "isGalapagos": false,
    "linkedSiteId": "senorios_etnicos",
    "eras": [
      "integracion"
    ],
    "ficha": [
      "Parque Arqueológico Cochasquí, como sitio representativo",
      "Pichincha",
      "Quito",
      "0.05",
      "-78.30",
      "punto del sitio",
      [
        "Mapa de llactas en distintos pisos ecológicos, unidas al tianguez.",
        "Ladera en escalones ecológicos con llactas y mercado.",
        "Pirámide ilustrada del señorío: cacique, especialistas y familias, con pisos ecológicos y tianguez."
      ],
      [
        "río Chota y frontera con Colombia",
        "valle de Loja (Cañaris y Paltas)",
        "Amazonía alta",
        "estribaciones hacia la Costa"
      ],
      ""
    ]
  },
  {
    "id": "u5-se-02",
    "unitId": "u5",
    "storyId": "u5-senorios",
    "sceneId": "u5-sen-2",
    "kind": "cultura",
    "name": "Señoríos de la Costa: navegantes manteños y monedas-hacha",
    "location": "Manabí, Santa Elena, Guayas y Esmeraldas",
    "period": "c. 800–1532 d. C.",
    "summary": "Liga de mercaderes en balsas con vela triangular; comerciaban Spondylus y cobre con forma de hacha-moneda.",
    "tags": [
      "Manteño-Huancavilca",
      "Balsas",
      "Monedas-hacha"
    ],
    "geo": {
      "era": "integracion",
      "sortYear": 1050,
      "scope": "ecuador",
      "lon": -80.72,
      "lat": -0.95,
      "regionLabel": "Manabí / Santa Elena"
    },
    "isGalapagos": false,
    "linkedSiteId": "senorios_etnicos",
    "eras": [
      "integracion"
    ],
    "ficha": [
      "Jocay (actual Manta) y cerro Jaboncillo",
      "Manabí",
      "Portoviejo",
      "-0.95",
      "-80.72",
      "aproximada, por confirmar",
      [
        "Poblado portuario en Manabí con plataformas y cimientos rectangulares de piedra, playa con balsas y cerros interiores.",
        "Edificios sobre bases de piedra, sillas en forma de U en un recinto, talleres y embarcadero.",
        "Desde la playa, balsa de vela triangular cargando Spondylus, con el poblado detrás."
      ],
      [
        "Bahía de Caráquez",
        "golfo de Guayaquil e isla Puná",
        "cuenca del Guayas",
        "océano Pacífico"
      ],
      "Media (datos parciales, con reconstrucción)"
    ]
  },
  {
    "id": "u5-se-03",
    "unitId": "u5",
    "storyId": "u5-senorios",
    "sceneId": "u5-sen-3",
    "kind": "cultura",
    "name": "Señoríos de la Sierra y del Oriente amazónico",
    "location": "Imbabura–Pichincha (Caranqui, Cayambe), Azuay–Cañar (Cañari) y Oriente",
    "period": "c. 500–1500 d. C.",
    "summary": "Fortalezas en lomas (pukaras), redes de mindalaes y conexión comercial con pueblos amazónicos.",
    "tags": [
      "Pukaras",
      "Caranqui",
      "Cañari",
      "Oriente"
    ],
    "geo": {
      "era": "integracion",
      "sortYear": 1150,
      "scope": "ecuador",
      "lon": -78.3,
      "lat": 0.05,
      "regionLabel": "Caranqui / Cañari / Oriente"
    },
    "isGalapagos": false,
    "linkedSiteId": "senorios_etnicos",
    "eras": [
      "integracion"
    ],
    "ficha": [
      "Parque Arqueológico Cochasquí, como sitio representativo",
      "Pichincha",
      "Quito",
      "0.05",
      "-78.30",
      "punto del sitio",
      [
        "Sierra norte con tolas y pirámides truncadas con rampa (tipo Cochasquí), pukaras en lomas y senderos a la Amazonía.",
        "Pirámide de tierra con rampa larga y casa en la cima, rodeada de campos y bohíos.",
        "Subiendo la rampa, con pobladores, fogones y nevados al fondo."
      ],
      [
        "río Chota y frontera con Colombia",
        "valle de Loja (Cañaris y Paltas)",
        "Amazonía alta",
        "estribaciones hacia la Costa"
      ],
      "Media (datos parciales, con reconstrucción)"
    ]
  },
  {
    "id": "u5-se-04",
    "unitId": "u5",
    "storyId": "u5-senorios",
    "sceneId": "u5-sen-4",
    "kind": "hito",
    "name": "Confederaciones y resistencia de Yahuarcocha",
    "location": "Laguna de Yahuarcocha, Ibarra (prov. de Imbabura)",
    "period": "Finales siglo XV / inicios siglo XVI",
    "summary": "Alianza de los señoríos del norte (Caranqui, Cayambe, Otavalo, Cochasquí) para defender su territorio ante la expansión inca.",
    "tags": [
      "Yahuarcocha",
      "Imbabura",
      "Resistencia"
    ],
    "geo": {
      "era": "incario",
      "sortYear": 1495,
      "scope": "ecuador",
      "lon": -78.12,
      "lat": 0.33,
      "regionLabel": "Yahuarcocha (Imbabura)"
    },
    "isGalapagos": false,
    "linkedSiteId": "caranqui_imbabura",
    "eras": [
      "incario"
    ],
    "ficha": [
      "Caranqui, ciudad de Ibarra",
      "Imbabura",
      "Ibarra",
      "0.33",
      "-78.12",
      "punto del sitio",
      [
        "Mapa de los señoríos aliados alrededor de Yahuarcocha.",
        "Orilla de la laguna con fortalezas en las lomas.",
        "Laguna de Yahuarcocha al amanecer con guerreros de varios señoríos reunidos en la orilla."
      ],
      [
        "río Chota",
        "río Guayllabamba",
        "cordillera Oriental (Cayambe)",
        "estribaciones de Intag"
      ],
      ""
    ]
  },
  {
    "id": "u5-se-05",
    "unitId": "u5",
    "storyId": "u5-senorios",
    "sceneId": "u5-sen-5",
    "kind": "pueblo",
    "name": "Comparación: Guaraníes y Huaoranis",
    "location": "Sudamérica (Paraguay/Brasil/Argentina) y Amazonía ecuatoriana",
    "period": "Mientras tanto en el mundo (1492)",
    "summary": "Reflexión sobre el respeto a la selva y la organización comunitaria de pueblos originarios de América.",
    "tags": [
      "Guaraníes",
      "Huaorani",
      "Mientras tanto en el mundo"
    ],
    "geo": {
      "era": "incario",
      "sortYear": 1492,
      "scope": "mundo",
      "lon": -57.6,
      "lat": -25.3,
      "regionLabel": "Guaraníes / Huaorani"
    },
    "isGalapagos": false,
    "eras": [
      "incario"
    ],
    "ficha": [
      "Región Amazónica; referencia en Tena",
      "Seis provincias",
      "Varía por provincia",
      "-0.99",
      "-77.81",
      "punto de referencia de una zona amplia",
      [
        "Mapa de Paraguay, Bolivia y la Amazonía ecuatoriana señalando ambos pueblos.",
        "Dos viviendas comunales en su selva, lado a lado.",
        "Dos grupos comunitarios en sus selvas, guaraníes y waorani, con vivienda y actividades cotidianas, sin caricaturas."
      ],
      [
        "río Putumayo, frontera con Colombia",
        "Zamora Chinchipe",
        "frontera con Perú",
        "cordillera Oriental"
      ],
      ""
    ]
  },
  {
    "id": "u5-di-01",
    "unitId": "u5",
    "storyId": "u5-diversidad-censo",
    "sceneId": "u5-div-2",
    "kind": "hito",
    "name": "Censo nacional, INEC, Registro Civil y PEA",
    "location": "Ecuador",
    "period": "Actualidad (referencia histórica 15,74 M)",
    "summary": "Cómo el Estado cuenta a la población, mide la autoidentificación cultural y la Población Económicamente Activa.",
    "tags": [
      "INEC",
      "Censo",
      "PEA",
      "Registro Civil"
    ],
    "geo": {
      "era": "geografia_actualidad",
      "sortYear": 2024,
      "scope": "ecuador",
      "lon": -78.51,
      "lat": -0.22,
      "regionLabel": "Ecuador (INEC)"
    },
    "isGalapagos": false,
    "linkedSiteId": "ecuador_1998_2050",
    "eras": [
      "geografia_actualidad"
    ],
    "ficha": [
      "Todo el Ecuador",
      "Nacional",
      "Quito",
      "-0.22",
      "-78.51",
      "punto de referencia",
      [
        "Mapa censal por provincias y ciudades.",
        "Barrio con encuestadores casa por casa.",
        "Encuestador del censo en una puerta, tabletas y un gráfico sencillo de población."
      ],
      [
        "frontera con Colombia",
        "frontera con Perú",
        "Amazonía y frontera con Perú",
        "océano Pacífico y Galápagos"
      ],
      ""
    ]
  },
  {
    "id": "u5-di-02",
    "unitId": "u5",
    "storyId": "u5-diversidad-censo",
    "sceneId": "u5-div-4",
    "kind": "hito",
    "name": "Diversidad regional: vestimenta, sabores y fiestas provinciales",
    "location": "Todas las provincias de Costa, Sierra, Amazonía y Galápagos",
    "period": "Actualidad",
    "summary": "Reconocimiento de las tradiciones, gastronomía, música y celebraciones propias de cada provincia ecuatoriana.",
    "tags": [
      "Cultura popular",
      "Fiestas",
      "Gastronomía"
    ],
    "geo": {
      "era": "geografia_actualidad",
      "sortYear": 2024,
      "scope": "ecuador",
      "lon": -78.51,
      "lat": -0.22,
      "regionLabel": "Todas las provincias"
    },
    "isGalapagos": false,
    "eras": [
      "geografia_actualidad"
    ],
    "ficha": [
      "Todo el Ecuador",
      "Nacional",
      "Quito",
      "-0.22",
      "-78.51",
      "punto de referencia",
      [
        "Mapa de trajes y platos por región.",
        "Feria con cuatro puestos regionales.",
        "Mesa con trajes, platos típicos e instrumentos de las cuatro regiones."
      ],
      [
        "frontera con Colombia",
        "frontera con Perú",
        "Amazonía y frontera con Perú",
        "océano Pacífico y Galápagos"
      ],
      ""
    ]
  },
  {
    "id": "u5-ca-01",
    "unitId": "u5",
    "storyId": "u5-calentamiento",
    "sceneId": "u5-cal-1",
    "kind": "hito",
    "name": "Efecto invernadero natural vs. calentamiento global",
    "location": "Escala planetaria",
    "period": "Actualidad",
    "summary": "Diferencia entre el abrigo térmico natural de la atmósfera y el sobrecalentamiento por gases de actividad humana.",
    "tags": [
      "CO₂",
      "Metano",
      "Atmósfera"
    ],
    "geo": {
      "era": "geografia_actualidad",
      "sortYear": 2024,
      "scope": "mundo",
      "lon": 0,
      "lat": 20,
      "regionLabel": "Escala planetaria"
    },
    "isGalapagos": false,
    "eras": [
      "geografia_actualidad"
    ],
    "ficha": [
      "Todo el Ecuador",
      "Nacional",
      "Quito",
      "-0.22",
      "-78.51",
      "punto de referencia",
      [
        "Diagrama superior del planeta con la distribución de gases.",
        "Dos globos en corte comparando el efecto.",
        "Dos planetas comparados: invernadero natural equilibrado y atmósfera con exceso de gases."
      ],
      [
        "frontera con Colombia",
        "frontera con Perú",
        "Amazonía y frontera con Perú",
        "océano Pacífico y Galápagos"
      ],
      ""
    ]
  },
  {
    "id": "u5-ca-02",
    "unitId": "u5",
    "storyId": "u5-calentamiento",
    "sceneId": "u5-cal-2",
    "kind": "hito",
    "name": "Tratado de Kioto y metas del NRDC",
    "location": "Kioto (Japón) y alcance global",
    "period": "Protocolo internacional y acción escolar",
    "summary": "Acuerdos para reducir emisiones de CO₂ y metano (CH₄) y hábitos diarios para cuidar manglares, corales y cultivos.",
    "tags": [
      "Kioto",
      "NRDC",
      "Manglares",
      "Corales"
    ],
    "geo": {
      "era": "hitos_leyes",
      "sortYear": 1997,
      "scope": "mundo",
      "lon": 135.76,
      "lat": 35.01,
      "regionLabel": "Kioto (Japón)"
    },
    "isGalapagos": false,
    "eras": [
      "hitos_leyes"
    ],
    "ficha": [
      "Todo el Ecuador",
      "Nacional",
      "Quito",
      "-0.22",
      "-78.51",
      "punto de referencia",
      [
        "Mapa del mundo que une Kioto con Ecuador.",
        "Sala de acuerdos junto a un bosque y un manglar protegidos.",
        "Representantes reunidos ante un globo terráqueo y una familia plantando un manglar."
      ],
      [
        "frontera con Colombia",
        "frontera con Perú",
        "Amazonía y frontera con Perú",
        "océano Pacífico y Galápagos"
      ],
      ""
    ]
  },
  {
    "id": "u6-im-01",
    "unitId": "u6",
    "storyId": "u6-imperio-inca",
    "sceneId": "u6-imp-1",
    "kind": "lugar",
    "name": "Pacaritambo y andenes circulares de Moray",
    "location": "Cusco (Perú)",
    "period": "Mito de origen y expansión inca",
    "summary": "Relato mítico de Viracocha y los hermanos Ayar junto al laboratorio agrícola en terrazas concéntricas de Moray.",
    "tags": [
      "Viracocha",
      "Pacaritambo",
      "Moray",
      "Cusco"
    ],
    "geo": {
      "era": "incario",
      "sortYear": 1465,
      "scope": "mundo",
      "lon": -72.197,
      "lat": -13.33,
      "regionLabel": "Moray / Cusco (Perú)"
    },
    "isGalapagos": false,
    "eras": [
      "incario"
    ],
    "ficha": [
      "Andenes de Moray, distrito de Maras",
      "Departamento del Cusco, Perú",
      "Cusco",
      "-13.330",
      "-72.197",
      "punto del sitio",
      [
        "Anillos concéntricos de terrazas en varias hondonadas, con escaleras y canales.",
        "Depresión circular escalonada con agricultores probando cultivos en distintos niveles.",
        "Desde el fondo, muros circulares subiendo alrededor y montañas."
      ],
      [
        "altiplano de Maras",
        "valle sagrado del Urubamba",
        "pueblo de Maras y Urubamba",
        "pampas de Chinchero"
      ],
      "Alta (restos o datos documentados)"
    ]
  },
  {
    "id": "u6-im-02",
    "unitId": "u6",
    "storyId": "u6-imperio-inca",
    "sceneId": "u6-imp-2",
    "kind": "cultura",
    "name": "Culturas Tiahuanaco y Huari (herencia previa)",
    "location": "Altiplano boliviano y sierra del Perú",
    "period": "c. 500–1000 d. C.",
    "summary": "Civilizaciones antecesoras de las que los incas heredaron arquitectura en piedra, caminos y uso de quipus.",
    "tags": [
      "Tiahuanaco",
      "Huari",
      "Quipus",
      "Piedra"
    ],
    "geo": {
      "era": "integracion",
      "sortYear": 700,
      "scope": "mundo",
      "lon": -68.673,
      "lat": -16.555,
      "regionLabel": "Tiahuanaco / Huari"
    },
    "isGalapagos": false,
    "eras": [
      "integracion"
    ],
    "ficha": [
      "Tiahuanaco (Bolivia) y Huari (Ayacucho, Perú)",
      "La Paz y Ayacucho",
      "La Paz (sede de gobierno) / Ayacucho",
      "-16.555",
      "-68.673",
      "punto del sitio",
      [
        "Dos planos lado a lado: centro de Tiahuanaco (Akapana, Kalasasaya, templo semihundido) y ciudad Huari de recintos amurallados.",
        "Plataformas de piedra y patio hundido frente a manzanas de muros altos.",
        "Ante la Puerta del Sol en el altiplano, con caravana de llamas."
      ],
      [
        "Tiahuanaco: lago Titicaca; Huari: hasta la sierra norte del Perú",
        "norte de Chile y altiplano boliviano",
        "vertiente amazónica",
        "costa del Pacífico"
      ],
      "Media (datos parciales, con reconstrucción)"
    ]
  },
  {
    "id": "u6-im-03",
    "unitId": "u6",
    "storyId": "u6-imperio-inca",
    "sceneId": "u6-imp-3",
    "kind": "lugar",
    "name": "Cusco y la pirámide social inca",
    "location": "Cusco (Perú)",
    "period": "Siglos XV–XVI",
    "summary": "Capital del imperio; organización jerárquica desde el Sapa Inca y la nobleza hasta el ayllu comunitario.",
    "tags": [
      "Cusco",
      "Sapa Inca",
      "Ayllu"
    ],
    "geo": {
      "era": "incario",
      "sortYear": 1475,
      "scope": "mundo",
      "lon": -71.978,
      "lat": -13.517,
      "regionLabel": "Cusco (Perú)"
    },
    "isGalapagos": false,
    "eras": [
      "incario"
    ],
    "ficha": [
      "Plaza de Armas del Cusco",
      "Departamento del Cusco, Perú",
      "Cusco",
      "-13.517",
      "-71.978",
      "punto del sitio",
      [
        "Ciudad entre dos ríos con plaza central, Coricancha, barrios de cancha y Sacsayhuamán al norte.",
        "Manzanas de muros de piedra, techos de paja empinados y calles estrechas.",
        "Calle con muro de sillares ajustados, personas de distinta jerarquía y cerros."
      ],
      [
        "Sacsayhuamán",
        "unión de los ríos Huatanay y Tullumayo (Pumachupan)",
        "río Tullumayo",
        "río Huatanay"
      ],
      "Media (datos parciales, con reconstrucción)"
    ]
  },
  {
    "id": "u6-im-04",
    "unitId": "u6",
    "storyId": "u6-imperio-inca",
    "sceneId": "u6-imp-4",
    "kind": "lugar",
    "name": "Los cuatro Suyos del Tahuantinsuyo",
    "location": "Andes sudamericanos (Chinchaysuyo incluye al actual Ecuador)",
    "period": "Siglos XV–XVI",
    "summary": "División territorial imperial: Chinchaysuyo (norte), Antisuyo (este), Contisuyo (oeste) y Collasuyo (sur).",
    "tags": [
      "Tahuantinsuyo",
      "Chinchaysuyo",
      "Cuatro Suyos"
    ],
    "geo": {
      "era": "incario",
      "sortYear": 1485,
      "scope": "mundo",
      "lon": -71.978,
      "lat": -13.517,
      "regionLabel": "Cuatro Suyos (Andes)"
    },
    "isGalapagos": false,
    "eras": [
      "incario"
    ],
    "ficha": [
      "Centro del Tahuantinsuyo: Cusco",
      "Departamento del Cusco, Perú",
      "Cusco",
      "-13.517",
      "-71.978",
      "punto de referencia de una zona amplia",
      [
        "Mapa del Tahuantinsuyo en cuatro colores, Cusco al centro y el actual Ecuador en Chinchaysuyo.",
        "Relieve andino con los cuatro caminos partiendo de la plaza del Cusco.",
        "Desde la plaza, cuatro caminos con viajeros de cada región."
      ],
      [
        "sur de Colombia (Pasto)",
        "centro de Chile y oeste de Argentina",
        "Amazonía alta",
        "océano Pacífico"
      ],
      "Alta (restos o datos documentados)"
    ]
  },
  {
    "id": "u6-im-05",
    "unitId": "u6",
    "storyId": "u6-imperio-inca",
    "sceneId": "u6-imp-5",
    "kind": "lugar",
    "name": "El Cápac Ñan (30 000 km) y los chasquis",
    "location": "De Colombia a Chile/Argentina pasando por la Sierra ecuatoriana",
    "period": "Siglos XV–XVI",
    "summary": "Red vial andina recorrida por mensajeros relevos (chasquis) para unir tambos, noticias y productos.",
    "tags": [
      "Cápac Ñan",
      "Chasquis",
      "Caminos incas"
    ],
    "geo": {
      "era": "incario",
      "sortYear": 1490,
      "scope": "ecuador",
      "lon": -78.8,
      "lat": -2.4,
      "regionLabel": "Cápac Ñan (Sierra)"
    },
    "isGalapagos": false,
    "eras": [
      "incario"
    ],
    "ficha": [
      "Tramo ecuatoriano visible en Achupallas–Ingapirca",
      "Chimborazo y Cañar",
      "Riobamba / Azogues",
      "-2.40",
      "-78.80",
      "punto de referencia de una zona amplia",
      [
        "Trazado norte-sur por la Sierra con ramales, tambos y puentes.",
        "Tramo empedrado con escalones, drenaje, tambo y puente colgante.",
        "Chasqui con pututo y quipu llegando al relevo."
      ],
      [
        "río Ancasmayo (Colombia)",
        "Argentina y Chile",
        "piedemonte amazónico",
        "océano Pacífico"
      ],
      "Alta (restos o datos documentados)"
    ]
  },
  {
    "id": "u6-cr-01",
    "unitId": "u6",
    "storyId": "u6-crisis-incario",
    "sceneId": "u6-cri-2",
    "kind": "lugar",
    "name": "Tomebamba y los acllahuasi",
    "location": "Cuenca (prov. de Azuay)",
    "period": "Finales siglo XV – inicios siglo XVI",
    "summary": "Segundo centro imperial del Tahuantinsuyo en tierras cañaris; sede de tambos reales y casas de mujeres escogidas (acllahuasi).",
    "tags": [
      "Tomebamba",
      "Cuenca",
      "Azuay",
      "Acllahuasi"
    ],
    "geo": {
      "era": "incario",
      "sortYear": 1500,
      "scope": "ecuador",
      "lon": -78.997,
      "lat": -2.906,
      "regionLabel": "Tomebamba (Cuenca)"
    },
    "isGalapagos": false,
    "linkedSiteId": "tomebamba_acllahuasi",
    "eras": [
      "incario"
    ],
    "ficha": [
      "Parque Arqueológico Pumapungo, Cuenca",
      "Azuay",
      "Cuenca",
      "-2.906",
      "-78.997",
      "punto del sitio",
      [
        "Sector Pumapungo sobre el río: templo, plaza, aposentos de las acllas, terrazas, canal y estanque.",
        "Edificios largos de piedra y paja sobre plataformas, con jardines aterrazados bajando al río.",
        "Patio del acllahuasi con mujeres tejiendo, vanos trapezoidales y montañas."
      ],
      [
        "centro de Cuenca",
        "río Tomebamba y El Ejido",
        "río Yanuncay abajo, hacia el valle",
        "barranco y centro histórico"
      ],
      "Media (datos parciales, con reconstrucción)"
    ]
  },
  {
    "id": "u6-cr-02",
    "unitId": "u6",
    "storyId": "u6-crisis-incario",
    "sceneId": "u6-cri-3",
    "kind": "hito",
    "name": "Sistema mitmaj (traslado de pueblos)",
    "location": "Tahuantinsuyo (incluido el actual Ecuador)",
    "period": "Siglos XV–XVI",
    "summary": "Política imperial de reubicar comunidades para poblar zonas recién anexadas y asegurar lealtad y producción.",
    "tags": [
      "Mitmaj",
      "Colonización inca"
    ],
    "geo": {
      "era": "incario",
      "sortYear": 1505,
      "scope": "ecuador",
      "lon": -78.6,
      "lat": -2.25,
      "regionLabel": "Sierra ecuatoriana"
    },
    "isGalapagos": false,
    "eras": [
      "incario"
    ],
    "ficha": [
      "Centro del Tahuantinsuyo: Cusco",
      "Departamento del Cusco, Perú",
      "Cusco",
      "-13.517",
      "-71.978",
      "punto de referencia de una zona amplia",
      [
        "Mapa con flechas de los traslados mitmaj.",
        "Aldea nueva con familias instalándose y terrazas.",
        "Familias con llamas y pertenencias caminando hacia nuevas tierras por una ladera andina."
      ],
      [
        "sur de Colombia (Pasto)",
        "centro de Chile y oeste de Argentina",
        "Amazonía alta",
        "océano Pacífico"
      ],
      ""
    ]
  },
  {
    "id": "u6-cr-03",
    "unitId": "u6",
    "storyId": "u6-crisis-incario",
    "sceneId": "u6-cri-4",
    "kind": "hito",
    "name": "Muerte de Huayna Cápac y guerra civil Atahualpa vs. Huáscar",
    "location": "Entre Quito/Tomebamba (Ecuador) y Cusco (Perú)",
    "period": "1525–1532",
    "summary": "La sucesión dividida debilitó al imperio justo antes del arribo de las expediciones españolas.",
    "tags": [
      "Huayna Cápac",
      "Atahualpa",
      "Huáscar",
      "1525"
    ],
    "geo": {
      "era": "incario",
      "sortYear": 1525,
      "scope": "ecuador",
      "lon": -78.51,
      "lat": -0.22,
      "regionLabel": "Quito / Tomebamba / Cusco"
    },
    "isGalapagos": false,
    "linkedSiteId": "huayna_capac_guerra_civil",
    "eras": [
      "incario"
    ],
    "ficha": [
      "Centro histórico de Quito (la sede del palacio es incierta)",
      "Pichincha",
      "Quito",
      "-0.22",
      "-78.51",
      "aproximada, por confirmar",
      [
        "Mapa de los bandos de Quito y Cusco y su avance.",
        "Camino andino entre dos ciudades, sin combate.",
        "Imagen dividida: Atahualpa en Quito y Huáscar en Cusco, unidos por un camino en el mapa."
      ],
      [
        "Quito",
        "Cusco (Perú)",
        "estribaciones amazónicas",
        "costa del Pacífico"
      ],
      ""
    ]
  },
  {
    "id": "u6-cr-04",
    "unitId": "u6",
    "storyId": "u6-crisis-incario",
    "sceneId": "u6-cri-5",
    "kind": "lugar",
    "name": "Cajamarca: captura y rescate de Atahualpa",
    "location": "Cajamarca (sierra norte del Perú)",
    "period": "1532–1533",
    "summary": "Encuentro con Francisco Pizarro, promesa de la sala llena de oro y plata, y fin del imperio inca en 1533.",
    "tags": [
      "Cajamarca",
      "1533",
      "Atahualpa",
      "Pizarro"
    ],
    "geo": {
      "era": "incario",
      "sortYear": 1533,
      "scope": "mundo",
      "lon": -78.517,
      "lat": -7.157,
      "regionLabel": "Cajamarca (Perú)"
    },
    "isGalapagos": false,
    "linkedSiteId": "cajamarca_pizarro",
    "eras": [
      "incario"
    ],
    "ficha": [
      "Plaza de Armas de Cajamarca",
      "Departamento de Cajamarca, Perú",
      "Cajamarca",
      "-7.157",
      "-78.517",
      "punto del sitio",
      [
        "Gran plaza rodeada de largos galpones, fortaleza cercana, camino a los baños termales y campamento inca.",
        "Plaza cerrada con accesos estrechos, galpones de techo de paja y cerros.",
        "Desde la plaza, la litera de Atahualpa entrando con su séquito; sin violencia."
      ],
      [
        "galpones del lado norte de la plaza",
        "valle y baños de Pultumarca hacia el sureste",
        "campamento inca y cerros",
        "cerro Santa Apolonia"
      ],
      "Media (datos parciales, con reconstrucción)"
    ]
  },
  {
    "id": "u6-hu-01",
    "unitId": "u6",
    "storyId": "u6-huellas-incas",
    "sceneId": "u6-hue-1",
    "kind": "hito",
    "name": "Ruta arqueológica de Udo Oberem",
    "location": "Sierra del Ecuador",
    "period": "Siglo XX (estudios arqueológicos)",
    "summary": "Recorrido de investigación que documentó los principales vestigios incas y cañaris en Ecuador.",
    "tags": [
      "Udo Oberem",
      "Arqueología"
    ],
    "geo": {
      "era": "hitos_leyes",
      "sortYear": 1965,
      "scope": "ecuador",
      "lon": -78.12,
      "lat": 0.33,
      "regionLabel": "Ruta Udo Oberem"
    },
    "isGalapagos": false,
    "eras": [
      "hitos_leyes"
    ],
    "ficha": [
      "Caranqui, ciudad de Ibarra",
      "Imbabura",
      "Ibarra",
      "0.33",
      "-78.12",
      "punto del sitio",
      [
        "Mapa de la Sierra con los sitios estudiados por Udo Oberem.",
        "Excavación con cuadrículas, carpas y muros de piedra.",
        "Arqueólogo con mapas y cuaderno recorriendo vestigios de piedra en la Sierra."
      ],
      [
        "río Chota",
        "río Guayllabamba",
        "cordillera Oriental (Cayambe)",
        "estribaciones de Intag"
      ],
      ""
    ]
  },
  {
    "id": "u6-hu-02",
    "unitId": "u6",
    "storyId": "u6-huellas-incas",
    "sceneId": "u6-hue-2",
    "kind": "lugar",
    "name": "Templo del Sol de Caranqui",
    "location": "Caranqui, Ibarra (prov. de Imbabura)",
    "period": "Inicios siglo XVI",
    "summary": "Vestigio arquitectónico inca asociado a la infancia de Atahualpa y al culto solar en el norte andino.",
    "tags": [
      "Caranqui",
      "Imbabura",
      "Ibarra",
      "Atahualpa"
    ],
    "geo": {
      "era": "incario",
      "sortYear": 1510,
      "scope": "ecuador",
      "lon": -78.12,
      "lat": 0.33,
      "regionLabel": "Caranqui (Imbabura)"
    },
    "isGalapagos": false,
    "linkedSiteId": "caranqui_imbabura",
    "eras": [
      "incario"
    ],
    "ficha": [
      "Caranqui, ciudad de Ibarra",
      "Imbabura",
      "Ibarra",
      "0.33",
      "-78.12",
      "punto del sitio",
      [
        "Centro inca en Ibarra: plaza, recintos, piscina ritual con canales; el templo, ubicado como hipótesis. Volcán Imbabura al sureste.",
        "Recinto de piedra con piscina hundida, desagües y edificios de techo de paja.",
        "Al borde de la piscina ceremonial, agua corriendo por canales y el Imbabura detrás."
      ],
      [
        "río Chota",
        "río Guayllabamba",
        "cordillera Oriental (Cayambe)",
        "estribaciones de Intag"
      ],
      "Media (datos parciales, con reconstrucción)"
    ]
  },
  {
    "id": "u6-hu-03",
    "unitId": "u6",
    "storyId": "u6-huellas-incas",
    "sceneId": "u6-hue-3",
    "kind": "lugar",
    "name": "San Agustín de Callo",
    "location": "Lasso, faldas del volcán Cotopaxi (prov. de Cotopaxi)",
    "period": "Siglo XV",
    "summary": "Hacienda levantada sobre muros incas de piedra volcánica tallada con trapecios imperiales.",
    "tags": [
      "San Agustín de Callo",
      "Cotopaxi",
      "Arquitectura inca"
    ],
    "geo": {
      "era": "incario",
      "sortYear": 1502,
      "scope": "ecuador",
      "lon": -78.6,
      "lat": -0.73,
      "regionLabel": "S. Agustín de Callo (Cotopaxi)"
    },
    "isGalapagos": false,
    "linkedSiteId": "san_agustin_callo",
    "eras": [
      "incario"
    ],
    "ficha": [
      "Hacienda San Agustín de Callo, cerca de Lasso",
      "Cotopaxi",
      "Latacunga",
      "-0.73",
      "-78.60",
      "aproximada, por confirmar",
      [
        "Complejo inca pequeño: recintos rectangulares alrededor de patios, junto al Cápac Ñan, con el Cotopaxi al este.",
        "Muros de sillares de piedra volcánica, vanos trapezoidales y techos de paja.",
        "En el patio, frente a un vano trapezoidal, con chasqui y llamas; Cotopaxi nevado."
      ],
      [
        "río Cutuchi, hacia Machachi",
        "Latacunga",
        "volcán Cotopaxi",
        "cordillera Occidental"
      ],
      "Media (datos parciales, con reconstrucción)"
    ]
  },
  {
    "id": "u6-hu-04",
    "unitId": "u6",
    "storyId": "u6-huellas-incas",
    "sceneId": "u6-hue-4",
    "kind": "lugar",
    "name": "Ingapirca (Cañar) · complejo solar y lunar",
    "location": "Ingapirca (prov. de Cañar)",
    "period": "Siglos XV–XVI",
    "summary": "Mayor complejo arqueológico inca-cañari del Ecuador, célebre por el Templo del Sol (El Castillo) de planta elíptica y mampostería de almohadillado.",
    "tags": [
      "Tomebamba",
      "Cuenca",
      "Ingapirca",
      "Cañar"
    ],
    "geo": {
      "era": "incario",
      "sortYear": 1508,
      "scope": "ecuador",
      "lon": -78.874,
      "lat": -2.545,
      "regionLabel": "Ingapirca (Cañar) / Cuenca"
    },
    "isGalapagos": false,
    "linkedSiteId": "ingapirca_canar",
    "eras": [
      "incario"
    ],
    "ficha": [
      "Complejo Arqueológico Ingapirca",
      "Cañar",
      "Azogues",
      "-2.545",
      "-78.874",
      "punto del sitio",
      [
        "Seguir el mapa del sitio: templo elíptico al oeste, aposentos, bodegas, terrazas, baños y la zona cañari de Pilaloma.",
        "Plataforma elíptica de sillares con recinto de doble cuarto arriba, plaza, collcas y escalinatas.",
        "Desde la plaza, el muro curvo del templo, sacerdote en la entrada y cultivos en terrazas."
      ],
      [
        "río Cañar",
        "río Silante y lomas de Ingapirca",
        "cordillera Oriental",
        "pueblo de Ingapirca y estribaciones"
      ],
      "Alta (restos o datos documentados)"
    ]
  },
  {
    "id": "u6-hu-05",
    "unitId": "u6",
    "storyId": "u6-huellas-incas",
    "sceneId": "u6-hue-5",
    "kind": "hito",
    "name": "La momia del Aconcagua",
    "location": "Cerro Aconcagua, Andes (Argentina · \"Mientras tanto en el mundo\")",
    "period": "c. 1500 d. C.",
    "summary": "Ofrenda ritual inca de altura (Capacocha) que muestra el alcance espiritual y territorial del Tahuantinsuyo.",
    "tags": [
      "Aconcagua",
      "Argentina",
      "Mientras tanto en el mundo"
    ],
    "geo": {
      "era": "incario",
      "sortYear": 1500,
      "scope": "mundo",
      "lon": -70.011,
      "lat": -32.653,
      "regionLabel": "Aconcagua (Argentina)"
    },
    "isGalapagos": false,
    "eras": [
      "incario"
    ],
    "ficha": [
      "Cerro Aconcagua",
      "Mendoza, Argentina",
      "Mendoza",
      "-32.653",
      "-70.011",
      "punto de referencia",
      [
        "Mapa de los Andes desde el Ecuador hasta el Aconcagua.",
        "Santuario de altura con muro de piedra y ofrendas, sin restos humanos.",
        "Cumbre nevada del Aconcagua con una pequeña ofrenda ritual de piedras y textiles; no mostrar el cuerpo."
      ],
      [
        "cordillera de la Ramada",
        "valle del río Mendoza",
        "precordillera de Mendoza",
        "frontera con Chile"
      ],
      ""
    ]
  },
  {
    "id": "u6-po-01",
    "unitId": "u6",
    "storyId": "u6-poblaciones-movilidad",
    "sceneId": "u6-pob-1",
    "kind": "pueblo",
    "name": "13 nacionalidades indígenas y pueblos en aislamiento",
    "location": "Costa, Sierra y Amazonía del Ecuador",
    "period": "Actualidad",
    "summary": "Reconocimiento de las lenguas, territorios y saberes indígenas, incluidos pueblos en aislamiento voluntario.",
    "tags": [
      "Nacionalidades",
      "Interculturalidad",
      "Aislamiento"
    ],
    "geo": {
      "era": "geografia_actualidad",
      "sortYear": 2024,
      "scope": "ecuador",
      "lon": -78.51,
      "lat": -0.22,
      "regionLabel": "13 nacionalidades"
    },
    "isGalapagos": false,
    "eras": [
      "geografia_actualidad"
    ],
    "ficha": [
      "Todo el Ecuador",
      "Nacional",
      "Quito",
      "-0.22",
      "-78.51",
      "punto de referencia",
      [
        "Mapa de nacionalidades por región; sin ubicar puntos exactos de pueblos en aislamiento.",
        "Mosaico de viviendas de Costa, Sierra y Amazonía.",
        "Mosaico de las nacionalidades en Costa, Sierra y Amazonía; para los pueblos en aislamiento, solo selva vista de lejos."
      ],
      [
        "frontera con Colombia",
        "frontera con Perú",
        "Amazonía y frontera con Perú",
        "océano Pacífico y Galápagos"
      ],
      ""
    ]
  },
  {
    "id": "u6-po-02",
    "unitId": "u6",
    "storyId": "u6-poblaciones-movilidad",
    "sceneId": "u6-pob-2",
    "kind": "pueblo",
    "name": "Pueblo mestizo y pueblo montubio",
    "location": "Ecuador (montubio en el agro litoral: Guayas, Los Ríos, Manabí, El Oro)",
    "period": "Historia republicana hasta hoy",
    "summary": "Identidad del agro costero, tradición del cacao, rodeos, amorfinos y luchas sociales históricas.",
    "tags": [
      "Montubio",
      "Mestizaje",
      "Cacao"
    ],
    "geo": {
      "era": "colonia_republica",
      "sortYear": 2024,
      "scope": "ecuador",
      "lon": -78.51,
      "lat": -0.22,
      "regionLabel": "Agro litoral (Montubio)"
    },
    "isGalapagos": false,
    "eras": [
      "colonia_republica",
      "geografia_actualidad"
    ],
    "ficha": [
      "Todo el Ecuador",
      "Nacional",
      "Quito",
      "-0.22",
      "-78.51",
      "punto de referencia",
      [
        "Mapa de fincas montubias en la Costa y ciudades mestizas.",
        "Finca de cacao junto a un río y plaza de pueblo.",
        "Familia montubia en una finca de cacao y, al lado, escena de convivencia mestiza en una plaza."
      ],
      [
        "frontera con Colombia",
        "frontera con Perú",
        "Amazonía y frontera con Perú",
        "océano Pacífico y Galápagos"
      ],
      ""
    ]
  },
  {
    "id": "u6-po-03",
    "unitId": "u6",
    "storyId": "u6-poblaciones-movilidad",
    "sceneId": "u6-pob-3",
    "kind": "pueblo",
    "name": "Pueblo afroecuatoriano: Esmeraldas, libertad y marimba",
    "location": "Esmeraldas y Valle del Chota (Imbabura / Carchi)",
    "period": "Desde 1553 hasta hoy",
    "summary": "Llegada histórica desde 1553, lucha por la libertad (palenques) y patrimonio musical de la marimba.",
    "tags": [
      "Esmeraldas",
      "Marimba",
      "1553",
      "Valle del Chota"
    ],
    "geo": {
      "era": "colonia_republica",
      "sortYear": 1553,
      "scope": "ecuador",
      "lon": -80.05,
      "lat": 0.8,
      "regionLabel": "Esmeraldas / Chota"
    },
    "isGalapagos": false,
    "linkedSiteId": "esmeraldas_1553",
    "eras": [
      "colonia_republica",
      "incario"
    ],
    "ficha": [
      "Costa de Esmeraldas; naufragio hacia Portete",
      "Esmeraldas",
      "Esmeraldas",
      "0.80",
      "-80.05",
      "aproximada, por confirmar",
      [
        "Mapa de Esmeraldas y el valle del Chota.",
        "Comunidad con casa, marimba y plaza.",
        "Fiesta afroecuatoriana con marimba, tambores y baile, en Esmeraldas y el Chota."
      ],
      [
        "río Santiago",
        "río Esmeraldas y bahía de San Mateo",
        "estribaciones andinas",
        "océano Pacífico"
      ],
      ""
    ]
  },
  {
    "id": "u6-po-04",
    "unitId": "u6",
    "storyId": "u6-poblaciones-movilidad",
    "sceneId": "u6-pob-4",
    "kind": "hito",
    "name": "Movilidad humana, crisis del 2000 y remesas",
    "location": "Ecuador → España, Italia, EE. UU. y otros destinos",
    "period": "1960–2000 y actualidad",
    "summary": "Procesos migratorios por la crisis económica del año 2000, aporte de remesas y convivencia intercultural.",
    "tags": [
      "2000",
      "Migración",
      "Remesas"
    ],
    "geo": {
      "era": "hitos_leyes",
      "sortYear": 2000,
      "scope": "mundo",
      "lon": -3.7,
      "lat": 40.4,
      "regionLabel": "España / Italia / EE. UU."
    },
    "isGalapagos": false,
    "eras": [
      "hitos_leyes"
    ],
    "ficha": [
      "Todo el Ecuador",
      "Nacional",
      "Quito",
      "-0.22",
      "-78.51",
      "punto de referencia",
      [
        "Mapa de rutas migratorias a España, Estados Unidos y Canadá.",
        "Aeropuerto y hogar conectados por videollamada.",
        "Familia despidiéndose en un aeropuerto y, al lado, la misma familia en videollamada."
      ],
      [
        "frontera con Colombia",
        "frontera con Perú",
        "Amazonía y frontera con Perú",
        "océano Pacífico y Galápagos"
      ],
      ""
    ]
  },
  {
    "id": "u6-cl-01",
    "unitId": "u6",
    "storyId": "u6-cambio-climatico-ec",
    "sceneId": "u6-cli-1",
    "kind": "hito",
    "name": "Retroceso glaciar (+0,8 °C) en nevados ecuatorianos",
    "location": "Chimborazo, Cotopaxi, Cayambe y Antisana",
    "period": "Siglo XX–XXI",
    "summary": "Pérdida de masa glacial por el aumento de la temperatura media que afecta reservas de agua dulce.",
    "tags": [
      "Glaciares",
      "+0,8 °C",
      "Cambio climático"
    ],
    "geo": {
      "era": "hitos_leyes",
      "sortYear": 2006,
      "scope": "ecuador",
      "lon": -78.6,
      "lat": -0.73,
      "regionLabel": "Chimborazo / Cotopaxi"
    },
    "isGalapagos": false,
    "linkedSiteId": "ecuador_1998_2050",
    "eras": [
      "hitos_leyes"
    ],
    "ficha": [
      "Hacienda San Agustín de Callo, cerca de Lasso",
      "Cotopaxi",
      "Latacunga",
      "-0.73",
      "-78.60",
      "aproximada, por confirmar",
      [
        "Mapa de nevados con el contorno del hielo antes y ahora.",
        "Nevado en relieve con las dos líneas de glaciar.",
        "El mismo nevado comparado antes y ahora, con el hielo retrocediendo."
      ],
      [
        "río Cutuchi, hacia Machachi",
        "Latacunga",
        "volcán Cotopaxi",
        "cordillera Occidental"
      ],
      ""
    ]
  },
  {
    "id": "u6-cl-02",
    "unitId": "u6",
    "storyId": "u6-cambio-climatico-ec",
    "sceneId": "u6-cli-2",
    "kind": "hito",
    "name": "El largo verano de 2011 e incendios forestales",
    "location": "Sierra y bosques secos del Ecuador",
    "period": "2011",
    "summary": "Sequía prolongada que elevó los incendios forestales y evidenció la vulnerabilidad climática del país.",
    "tags": [
      "2011",
      "Sequía",
      "Incendios forestales"
    ],
    "geo": {
      "era": "hitos_leyes",
      "sortYear": 2011,
      "scope": "ecuador",
      "lon": -78.51,
      "lat": -0.22,
      "regionLabel": "Sierra y bosque seco"
    },
    "isGalapagos": false,
    "linkedSiteId": "ecuador_1998_2050",
    "eras": [
      "hitos_leyes"
    ],
    "ficha": [
      "Todo el Ecuador",
      "Nacional",
      "Quito",
      "-0.22",
      "-78.51",
      "punto de referencia",
      [
        "Mapa de zonas afectadas por sequía e incendios en la Sierra.",
        "Ladera seca con cortafuegos y brigadas.",
        "Bosque seco de la Sierra con humo lejano, bomberos forestales y comunidad apoyando."
      ],
      [
        "frontera con Colombia",
        "frontera con Perú",
        "Amazonía y frontera con Perú",
        "océano Pacífico y Galápagos"
      ],
      ""
    ]
  },
  {
    "id": "u6-cl-03",
    "unitId": "u6",
    "storyId": "u6-cambio-climatico-ec",
    "sceneId": "u6-cli-4",
    "kind": "hito",
    "name": "Riesgos en salud y reciclaje escolar sin fundas plásticas",
    "location": "Zonas tropicales y escuelas del Ecuador",
    "period": "Actualidad",
    "summary": "Aumento de vectores (dengue, malaria, Chagas) por clima más cálido y respuesta escolar mediante reciclaje.",
    "tags": [
      "Dengue",
      "Malaria",
      "Reciclaje escolar"
    ],
    "geo": {
      "era": "geografia_actualidad",
      "sortYear": 2024,
      "scope": "ecuador",
      "lon": -78.51,
      "lat": -0.22,
      "regionLabel": "Costa y escuelas"
    },
    "isGalapagos": false,
    "linkedSiteId": "ecuador_1998_2050",
    "eras": [
      "geografia_actualidad"
    ],
    "ficha": [
      "Todo el Ecuador",
      "Nacional",
      "Quito",
      "-0.22",
      "-78.51",
      "punto de referencia",
      [
        "Plano de la escuela con puntos de agua estancada y tachos.",
        "Aulas y patio en corte con las acciones.",
        "Escolares eliminando agua estancada contra mosquitos y separando residuos sin fundas plásticas."
      ],
      [
        "frontera con Colombia",
        "frontera con Perú",
        "Amazonía y frontera con Perú",
        "océano Pacífico y Galápagos"
      ],
      ""
    ]
  },
  {
    "id": "lp-puyango_geologico",
    "unitId": "u3",
    "units": [
      "u3"
    ],
    "storyId": "lp",
    "sceneId": "Lugar principal",
    "kind": "principal",
    "name": "Puyango",
    "location": "Bosque Petrificado de Puyango, cantones Puyango y Las Lajas",
    "period": "~100 millones de años atrás",
    "summary": "Bosque Petrificado de Puyango",
    "tags": [],
    "ficha": [
      "Bosque Petrificado de Puyango, cantones Puyango y Las Lajas",
      "Loja y El Oro",
      "Loja / Machala",
      "-3.88",
      "-80.08",
      "punto del sitio",
      [
        "Cuenca fluvial con ríos sinuosos, bosque denso de coníferas y helechos, y un volcán lejano; zonas donde la ceniza cubre los troncos.",
        "Bloque de terreno en corte: árboles altos, río y capas de ceniza y sedimento sepultando troncos caídos.",
        "Desde la orilla, entre helechos, araucarias gigantes bajo un cielo con ceniza; ningún ser humano."
      ],
      [
        "río Puyango (El Oro)",
        "cantones Puyango y Las Lajas, hacia Macará",
        "estribaciones andinas de Loja",
        "frontera con Perú"
      ],
      "Baja (mayormente hipotética)"
    ],
    "eras": [
      "geologico_arcaico"
    ],
    "isGalapagos": false,
    "geo": {
      "era": "geologico_arcaico",
      "sortYear": 1,
      "scope": "ecuador",
      "lat": -3.88,
      "lon": -80.08,
      "regionLabel": "Entre El Oro y Loja"
    }
  },
  {
    "id": "lp-cordillera_andes",
    "unitId": "u4",
    "units": [
      "u4"
    ],
    "storyId": "lp",
    "sceneId": "Lugar principal",
    "kind": "principal",
    "name": "Los Andes",
    "location": "Cordilleras de los Andes; referencia en el volcán Chimborazo",
    "period": "Hace 65 – 2 millones de años",
    "summary": "Formación de la Cordillera de los Andes",
    "tags": [],
    "ficha": [
      "Cordilleras de los Andes; referencia en el volcán Chimborazo",
      "Sierra (varias)",
      "Quito (capital nacional)",
      "-1.469",
      "-78.817",
      "punto de referencia de una zona amplia",
      [
        "Dos cordilleras paralelas norte-sur, callejón interandino al centro, volcanes rotulados y ríos hacia Pacífico y Amazonía.",
        "Bloque en relieve con costa, cordillera Occidental, valle, cordillera Oriental y Amazonía.",
        "Desde el valle, conos volcánicos activos y nevados a ambos lados, con páramo sin construcciones."
      ],
      [
        "Nudo de Pasto, Colombia",
        "Nudo de Loja, hacia Perú",
        "estribaciones amazónicas",
        "llanuras de la Costa"
      ],
      "Media (datos parciales, con reconstrucción)"
    ],
    "eras": [
      "geologico_arcaico"
    ],
    "isGalapagos": false,
    "geo": {
      "era": "geologico_arcaico",
      "sortYear": 2,
      "scope": "ecuador",
      "lat": -1.469,
      "lon": -78.817,
      "regionLabel": "Eje Occidental y Real (Chimborazo · Cotopaxi · Cayambe)"
    }
  },
  {
    "id": "lp-galapagos_origen",
    "unitId": "u3",
    "units": [
      "u3"
    ],
    "storyId": "lp",
    "sceneId": "Lugar principal",
    "kind": "principal",
    "name": "Galápagos",
    "location": "Archipiélago de Galápagos",
    "period": "Hace millones de años",
    "summary": "Emergencia de las Islas Galápagos",
    "tags": [],
    "ficha": [
      "Archipiélago de Galápagos",
      "Galápagos",
      "Puerto Baquerizo Moreno",
      "-0.67",
      "-90.55",
      "punto de referencia de una zona amplia",
      [
        "Archipiélago sobre el punto caliente, con islas jóvenes al oeste y antiguas al este, y flecha del movimiento de la placa.",
        "Corte del océano con penacho de magma, islas emergentes y antiguas erosionadas.",
        "Costa de lava negra recién enfriada, fumarolas, aves marinas e iguanas."
      ],
      [
        "isla Darwin",
        "isla Española",
        "isla San Cristóbal",
        "isla Fernandina"
      ],
      "Media (datos parciales, con reconstrucción)"
    ],
    "eras": [
      "geologico_arcaico"
    ],
    "isGalapagos": true,
    "geo": {
      "era": "geologico_arcaico",
      "sortYear": 3,
      "scope": "ecuador",
      "lat": -0.67,
      "lon": -90.55,
      "regionLabel": "Océano Pacífico (~1.000 km al oeste)",
      "isGalapagos": true
    }
  },
  {
    "id": "lp-las_vegas_sumpa",
    "unitId": "u3",
    "units": [
      "u3"
    ],
    "storyId": "lp",
    "sceneId": "Lugar principal",
    "kind": "principal",
    "name": "Las Vegas",
    "location": "Sitio Amantes de Sumpa, ciudad de Santa Elena",
    "period": "9000 – 6000 a. C.",
    "summary": "Primeros Habitantes, Las Vegas y Amantes de Sumpa",
    "tags": [],
    "ficha": [
      "Sitio Amantes de Sumpa, ciudad de Santa Elena",
      "Santa Elena",
      "Santa Elena",
      "-2.22",
      "-80.87",
      "punto del sitio",
      [
        "Península seca con quebrada, manglar cercano, pocas chozas dispersas, pequeños huertos y área de entierros.",
        "Claro con chozas pequeñas de ramas, fogones, huerto de calabazas y sendero al mar.",
        "Frente a una choza, familia preparando pescado y conchas; redes secándose y vegetación seca."
      ],
      [
        "costa norte de la península de Santa Elena",
        "costa hacia Anconcito",
        "tierras secas hacia Zapotal",
        "océano Pacífico (Salinas)"
      ],
      "Media (datos parciales, con reconstrucción)"
    ],
    "eras": [
      "preceramico"
    ],
    "isGalapagos": false,
    "geo": {
      "era": "preceramico",
      "sortYear": 4,
      "scope": "ecuador",
      "lat": -2.22,
      "lon": -80.87,
      "regionLabel": "Península de Santa Elena"
    }
  },
  {
    "id": "lp-cuenca_guayas",
    "unitId": "u3",
    "units": [
      "u3"
    ],
    "storyId": "lp",
    "sceneId": "Lugar principal",
    "kind": "principal",
    "name": "Cuenca del Guayas",
    "location": "Cuenca baja del río Guayas",
    "period": "Prehistoria temprana – Formativo",
    "summary": "Revolución Agrícola y Cuenca Fértil del Guayas",
    "tags": [],
    "ficha": [
      "Cuenca baja del río Guayas",
      "Guayas y Los Ríos",
      "Guayaquil / Babahoyo",
      "-1.90",
      "-79.75",
      "punto de referencia de una zona amplia",
      [
        "Red de ríos hacia el golfo, llanuras inundables, manglares, campos y aldeas en partes altas.",
        "Sector inundado con campos elevados, canales, canoas y viviendas sobre montículos.",
        "Desde una canoa en un canal, maíz a los lados, aves y montañas lejanas."
      ],
      [
        "cuencas de los ríos Daule y Babahoyo",
        "golfo de Guayaquil",
        "estribaciones de la cordillera Occidental",
        "cordillera Chongón-Colonche"
      ],
      "Media (datos parciales, con reconstrucción)"
    ],
    "eras": [
      "formativo"
    ],
    "isGalapagos": false,
    "geo": {
      "era": "formativo",
      "sortYear": 5,
      "scope": "ecuador",
      "lat": -1.9,
      "lon": -79.75,
      "regionLabel": "Llanura de Daule, Babahoyo y Guayas"
    }
  },
  {
    "id": "lp-valdivia_chanduy",
    "unitId": "u3",
    "units": [
      "u3",
      "u4"
    ],
    "storyId": "lp",
    "sceneId": "Lugar principal",
    "kind": "principal",
    "name": "Valdivia · Chanduy",
    "location": "Valle de Chanduy y sitio tipo Valdivia",
    "period": "3500 – 1800 a. C.",
    "summary": "Valle de Chanduy · Cultura Valdivia (Real Alto)",
    "tags": [],
    "ficha": [
      "Valle de Chanduy y sitio tipo Valdivia",
      "Santa Elena",
      "Santa Elena",
      "-1.94",
      "-80.73",
      "punto de referencia de una zona amplia",
      [
        "Valle del río Verde y costa de Santa Elena, con aldeas sobre lomas, huertos en la vega y senderos al mar.",
        "Aldea de casas elípticas de techo vegetal, cultivos de maíz junto al río y alfarería al aire libre.",
        "Alfarera modelando una figurilla junto a su casa, vasijas, metate y humo de fogón."
      ],
      [
        "sur de Manabí",
        "El Oro",
        "cuenca baja del Guayas",
        "océano Pacífico"
      ],
      "Media (datos parciales, con reconstrucción)"
    ],
    "eras": [
      "formativo"
    ],
    "isGalapagos": false,
    "geo": {
      "era": "formativo",
      "sortYear": 6,
      "scope": "ecuador",
      "lat": -1.94,
      "lon": -80.73,
      "regionLabel": "Valle de Chanduy, Santa Elena"
    }
  },
  {
    "id": "lp-machalilla_chorrera",
    "unitId": "u3",
    "units": [
      "u3",
      "u4"
    ],
    "storyId": "lp",
    "sceneId": "Lugar principal",
    "kind": "principal",
    "name": "Machalilla–Chorrera",
    "location": "Sitio de Machalilla, cantón Puerto López",
    "period": "1800 – 300 a. C. (Machalilla 1800–1000 · Chorrera 1000–300 a. C.)",
    "summary": "Machalilla, Chorrera, Cotocollao, Cerro Narrío y Pastaza",
    "tags": [],
    "ficha": [
      "Sitio de Machalilla, cantón Puerto López",
      "Manabí",
      "Portoviejo",
      "-1.48",
      "-80.77",
      "aproximada, por confirmar",
      [
        "Aldeas costeras de Santa Elena y sur de Manabí, con huertos, playa y senderos entre ellas.",
        "Grupo de casas sobre pilotes bajos o a ras de suelo, taller de cerámica y balsas en la playa.",
        "Alfarero pintando una botella de asa de estribo, con vasijas rojas y el mar detrás."
      ],
      [
        "centro de Manabí",
        "península de Santa Elena",
        "cordillera Chongón-Colonche",
        "océano Pacífico"
      ],
      "Baja (mayormente hipotética)"
    ],
    "eras": [
      "formativo"
    ],
    "isGalapagos": false,
    "geo": {
      "era": "formativo",
      "sortYear": 7,
      "scope": "ecuador",
      "lat": -1.48,
      "lon": -80.77,
      "regionLabel": "Costa, Sierra (Quito/Cañar) y Amazonía"
    }
  },
  {
    "id": "lp-cultura_cotocollao",
    "unitId": "u4",
    "units": [
      "u4"
    ],
    "storyId": "lp",
    "sceneId": "Lugar principal",
    "kind": "principal",
    "name": "Cotocollao",
    "location": "Cotocollao, norte de Quito",
    "period": "c. 1500 – 500 a. C.",
    "summary": "Cultura Cotocollao",
    "tags": [],
    "ficha": [
      "Cotocollao, norte de Quito",
      "Pichincha",
      "Quito",
      "-0.11",
      "-78.49",
      "aproximada, por confirmar",
      [
        "Aldea en la meseta norte de Quito, con quebradas, casas agrupadas, área de entierros, cultivos y el Pichincha al oeste.",
        "Casas rectangulares de bahareque y paja, patios, parcelas de maíz y papa, y lagunas cercanas.",
        "Familia puliendo cuencos finos en un patio, con el Pichincha al fondo."
      ],
      [
        "Pomasqui y la línea equinoccial",
        "sur de Quito",
        "estribaciones hacia Tumbaco",
        "laderas del Pichincha"
      ],
      "Media (datos parciales, con reconstrucción)"
    ],
    "eras": [
      "formativo"
    ],
    "isGalapagos": false,
    "geo": {
      "era": "formativo",
      "sortYear": 8,
      "scope": "ecuador",
      "lat": -0.11,
      "lon": -78.49,
      "regionLabel": "Valle de Quito, Pichincha"
    }
  },
  {
    "id": "lp-cultura_cerro_narrio",
    "unitId": "u4",
    "units": [
      "u4"
    ],
    "storyId": "lp",
    "sceneId": "Lugar principal",
    "kind": "principal",
    "name": "Cerro Narrío",
    "location": "Cerro Narrío, junto a la ciudad de Cañar",
    "period": "c. 2000 – 400 a. C.",
    "summary": "Cultura Cerro Narrío",
    "tags": [],
    "ficha": [
      "Cerro Narrío, junto a la ciudad de Cañar",
      "Cañar",
      "Azogues",
      "-2.56",
      "-78.93",
      "aproximada, por confirmar",
      [
        "Loma junto a ríos en Cañar, casas en la cima y laderas, caminos hacia Costa y Amazonía.",
        "Cerro habitado con viviendas en terrazas sencillas, corrales y área de intercambio.",
        "Comerciantes entregando conchas y recibiendo cerámica roja pulida frente a las casas."
      ],
      [
        "Cañar (El Tambo)",
        "norte de Loja",
        "cordillera Oriental hacia la Amazonía",
        "estribaciones hacia la Costa"
      ],
      "Baja (mayormente hipotética)"
    ],
    "eras": [
      "formativo"
    ],
    "isGalapagos": false,
    "geo": {
      "era": "formativo",
      "sortYear": 9,
      "scope": "ecuador",
      "lat": -2.56,
      "lon": -78.93,
      "regionLabel": "Cañar y Azuay"
    }
  },
  {
    "id": "lp-cultura_pastaza",
    "unitId": "u4",
    "units": [
      "u4"
    ],
    "storyId": "lp",
    "sceneId": "Lugar principal",
    "kind": "principal",
    "name": "Pastaza",
    "location": "Cuenca alta y media del río Pastaza",
    "period": "c. 2000 – 1000 a. C.",
    "summary": "Tradición cerámica Pastaza",
    "tags": [],
    "ficha": [
      "Cuenca alta y media del río Pastaza",
      "Pastaza y Morona Santiago",
      "Puyo / Macas",
      "-1.80",
      "-77.80",
      "punto de referencia de una zona amplia",
      [
        "Río ancho con meandros, pequeñas aldeas en orillas altas y chacras abiertas en la selva.",
        "Claro con casas comunales ovaladas, chacra de yuca y canoas amarradas.",
        "Mujer grabando incisiones geométricas en una vasija a la sombra, con el río detrás."
      ],
      [
        "cuenca del río Curaray",
        "cuenca del río Morona",
        "llanura amazónica hacia Perú",
        "estribaciones de los Andes (Puyo)"
      ],
      "Baja (mayormente hipotética)"
    ],
    "eras": [
      "formativo"
    ],
    "isGalapagos": false,
    "geo": {
      "era": "formativo",
      "sortYear": 10,
      "scope": "ecuador",
      "lat": -1.8,
      "lon": -77.8,
      "regionLabel": "Cuenca del río Pastaza, Amazonía"
    }
  },
  {
    "id": "lp-corrientes_humboldt_nino",
    "unitId": "u4",
    "units": [
      "u4"
    ],
    "storyId": "lp",
    "sceneId": "Lugar principal",
    "kind": "principal",
    "name": "Humboldt y El Niño",
    "location": "Océano Pacífico frente al Ecuador",
    "period": "Ciclo oceánico permanente",
    "summary": "Corrientes de Humboldt y El Niño",
    "tags": [],
    "ficha": [
      "Océano Pacífico frente al Ecuador",
      "Mar, sin provincia",
      "No aplica",
      "-1.00",
      "-82.00",
      "punto de referencia de una zona amplia",
      [
        "Pacífico oriental con la corriente fría de Humboldt y el calentamiento de El Niño, con flechas y temperaturas.",
        "Corte del océano y la costa: afloramiento frío frente a un año cálido con lluvias.",
        "Playa dividida: pesca abundante con cielo gris fresco y, al lado, lluvia intensa e inundación."
      ],
      [
        "aguas frente a Esmeraldas (El Niño llega desde el norte)",
        "costa del Perú (origen de Humboldt)",
        "litoral ecuatoriano",
        "Galápagos y Pacífico abierto"
      ],
      "Alta (restos o datos documentados)"
    ],
    "eras": [
      "formativo"
    ],
    "isGalapagos": false,
    "geo": {
      "era": "formativo",
      "sortYear": 11,
      "scope": "mundo",
      "lat": -1,
      "lon": -82,
      "regionLabel": "Océano Pacífico Ecuatorial"
    }
  },
  {
    "id": "lp-cuenca_amazonica",
    "unitId": "u3",
    "units": [
      "u3",
      "u4"
    ],
    "storyId": "lp",
    "sceneId": "Lugar principal",
    "kind": "principal",
    "name": "Amazonía y Upano",
    "location": "Sitios Sangay y Kilamope, valle del Upano",
    "period": "500 a. C. – 1450 d. C.",
    "summary": "Cuenca Amazónica, Valle del Upano, Quijos y Cofanes",
    "tags": [],
    "ficha": [
      "Sitios Sangay y Kilamope, valle del Upano",
      "Morona Santiago",
      "Macas",
      "-2.13",
      "-78.11",
      "punto del sitio",
      [
        "Grupos de plataformas rectangulares de tierra alrededor de plazas, calzadas rectas excavadas, campos drenados y el río Upano.",
        "Plataformas con casas de madera y palma, plaza central, caminos hundidos entre bordes de tierra y huertos de maíz y yuca.",
        "Dentro de una calzada, personas cargando cestos entre taludes, plataformas arriba y el volcán Sangay al fondo."
      ],
      [
        "faldas del volcán Sangay",
        "valle medio del Upano, hacia Sucúa y Macas",
        "cordillera del Cutucú",
        "cordillera Oriental"
      ],
      "Alta (restos o datos documentados)"
    ],
    "eras": [
      "integracion"
    ],
    "isGalapagos": false,
    "geo": {
      "era": "integracion",
      "sortYear": 12,
      "scope": "ecuador",
      "lat": -2.13,
      "lon": -78.11,
      "regionLabel": "Napo, Pastaza y Valle del Upano"
    }
  },
  {
    "id": "lp-senorios_etnicos",
    "unitId": "u5",
    "units": [
      "u5"
    ],
    "storyId": "lp",
    "sceneId": "Lugar principal",
    "kind": "principal",
    "name": "Señoríos (Tianguez)",
    "location": "Centro de Quito; La Victoria en Pujilí",
    "period": "500 a. C. – 1450 d. C.",
    "summary": "Señoríos Étnicos, Llactas y Mercado Tianguez",
    "tags": [],
    "ficha": [
      "Centro de Quito; La Victoria en Pujilí",
      "Pichincha y Cotopaxi",
      "Quito / Latacunga",
      "-0.22",
      "-78.51",
      "punto del sitio",
      [
        "Meseta de Quito con la plaza de mercado, barrios dispersos, caminos de mindalaes y, en recuadro, La Victoria (Pujilí).",
        "Plaza abierta con puestos sobre esteras, casas con techo de paja y laderas cultivadas.",
        "Entre los puestos: algodón, sal, coca, cerámica y gente de Sierra y Oriente intercambiando."
      ],
      [
        "río Guayllabamba",
        "Latacunga y Pujilí",
        "cordillera Oriental, paso hacia el Oriente",
        "laderas del Pichincha"
      ],
      "Baja (mayormente hipotética)"
    ],
    "eras": [
      "integracion"
    ],
    "isGalapagos": false,
    "geo": {
      "era": "integracion",
      "sortYear": 13,
      "scope": "ecuador",
      "lat": -0.22,
      "lon": -78.51,
      "regionLabel": "Costa, Sierra y Oriente"
    }
  },
  {
    "id": "lp-cultura_manteno",
    "unitId": "u5",
    "units": [
      "u5"
    ],
    "storyId": "lp",
    "sceneId": "Lugar principal",
    "kind": "principal",
    "name": "Manteño",
    "location": "Jocay (actual Manta) y cerro Jaboncillo",
    "period": "c. 800 – 1532 d. C.",
    "summary": "Cultura Manteño-Huancavilca",
    "tags": [],
    "ficha": [
      "Jocay (actual Manta) y cerro Jaboncillo",
      "Manabí",
      "Portoviejo",
      "-0.95",
      "-80.72",
      "aproximada, por confirmar",
      [
        "Poblado portuario en Manabí con plataformas y cimientos rectangulares de piedra, playa con balsas y cerros interiores.",
        "Edificios sobre bases de piedra, sillas en forma de U en un recinto, talleres y embarcadero.",
        "Desde la playa, balsa de vela triangular cargando Spondylus, con el poblado detrás."
      ],
      [
        "Bahía de Caráquez",
        "golfo de Guayaquil e isla Puná",
        "cuenca del Guayas",
        "océano Pacífico"
      ],
      "Media (datos parciales, con reconstrucción)"
    ],
    "eras": [
      "integracion"
    ],
    "isGalapagos": false,
    "geo": {
      "era": "integracion",
      "sortYear": 14,
      "scope": "ecuador",
      "lat": -0.95,
      "lon": -80.72,
      "regionLabel": "Manabí, Santa Elena y Guayas"
    }
  },
  {
    "id": "lp-cultura_vicus",
    "unitId": "u4",
    "units": [
      "u4"
    ],
    "storyId": "lp",
    "sceneId": "Lugar principal",
    "kind": "principal",
    "name": "Vicús",
    "location": "Alto Piura, Perú",
    "period": "c. 100 – 400 d. C.",
    "summary": "Cultura Vicús (norte del Perú)",
    "tags": [],
    "ficha": [
      "Alto Piura, Perú",
      "Departamento de Piura",
      "Piura",
      "-5.10",
      "-80.17",
      "aproximada, por confirmar",
      [
        "Alto Piura con río, algarrobal, aldeas dispersas, canales y cementerios.",
        "Poblado hipotético de casas de caña y barro, taller de metal y tumbas de pozo.",
        "Orfebre martillando una lámina junto a vasijas silbato, con desierto y algarrobos."
      ],
      [
        "sierra de Ayabaca y Huancabamba hacia la frontera con Ecuador",
        "desierto de Sechura",
        "estribaciones andinas de Piura",
        "bajo Piura, hacia la costa"
      ],
      "Baja (mayormente hipotética)"
    ],
    "eras": [
      "integracion"
    ],
    "isGalapagos": false,
    "geo": {
      "era": "integracion",
      "sortYear": 15,
      "scope": "mundo",
      "lat": -5.1,
      "lon": -80.17,
      "regionLabel": "Piura, norte del Perú"
    }
  },
  {
    "id": "lp-caranqui_imbabura",
    "unitId": "u5",
    "units": [
      "u5",
      "u6"
    ],
    "storyId": "lp",
    "sceneId": "Lugar principal",
    "kind": "principal",
    "name": "Caranqui",
    "location": "Caranqui, ciudad de Ibarra",
    "period": "c. 1480 – 1525 d. C.",
    "summary": "Templo del Sol de Caranqui y Yahuarcocha",
    "tags": [],
    "ficha": [
      "Caranqui, ciudad de Ibarra",
      "Imbabura",
      "Ibarra",
      "0.33",
      "-78.12",
      "punto del sitio",
      [
        "Centro inca en Ibarra: plaza, recintos, piscina ritual con canales; el templo, ubicado como hipótesis. Volcán Imbabura al sureste.",
        "Recinto de piedra con piscina hundida, desagües y edificios de techo de paja.",
        "Al borde de la piscina ceremonial, agua corriendo por canales y el Imbabura detrás."
      ],
      [
        "río Chota",
        "río Guayllabamba",
        "cordillera Oriental (Cayambe)",
        "estribaciones de Intag"
      ],
      "Media (datos parciales, con reconstrucción)"
    ],
    "eras": [
      "incario"
    ],
    "isGalapagos": false,
    "geo": {
      "era": "incario",
      "sortYear": 16,
      "scope": "ecuador",
      "lat": 0.33,
      "lon": -78.12,
      "regionLabel": "Imbabura (Sierra Norte)"
    }
  },
  {
    "id": "lp-san_agustin_callo",
    "unitId": "u6",
    "units": [
      "u6"
    ],
    "storyId": "lp",
    "sceneId": "Lugar principal",
    "kind": "principal",
    "name": "Callo · Cotopaxi",
    "location": "Hacienda San Agustín de Callo, cerca de Lasso",
    "period": "c. 1490 – 1525 d. C.",
    "summary": "San Agustín de Callo al pie del Cotopaxi",
    "tags": [],
    "ficha": [
      "Hacienda San Agustín de Callo, cerca de Lasso",
      "Cotopaxi",
      "Latacunga",
      "-0.73",
      "-78.60",
      "aproximada, por confirmar",
      [
        "Complejo inca pequeño: recintos rectangulares alrededor de patios, junto al Cápac Ñan, con el Cotopaxi al este.",
        "Muros de sillares de piedra volcánica, vanos trapezoidales y techos de paja.",
        "En el patio, frente a un vano trapezoidal, con chasqui y llamas; Cotopaxi nevado."
      ],
      [
        "río Cutuchi, hacia Machachi",
        "Latacunga",
        "volcán Cotopaxi",
        "cordillera Occidental"
      ],
      "Media (datos parciales, con reconstrucción)"
    ],
    "eras": [
      "incario"
    ],
    "isGalapagos": false,
    "geo": {
      "era": "incario",
      "sortYear": 17,
      "scope": "ecuador",
      "lat": -0.73,
      "lon": -78.6,
      "regionLabel": "Cotopaxi · Avenida de los Volcanes"
    }
  },
  {
    "id": "lp-ingapirca_canar",
    "unitId": "u6",
    "units": [
      "u6"
    ],
    "storyId": "lp",
    "sceneId": "Lugar principal",
    "kind": "principal",
    "name": "Ingapirca",
    "location": "Complejo Arqueológico Ingapirca",
    "period": "c. 1485 – 1532 d. C.",
    "summary": "Ingapirca · Templo del Sol (El Castillo)",
    "tags": [],
    "ficha": [
      "Complejo Arqueológico Ingapirca",
      "Cañar",
      "Azogues",
      "-2.545",
      "-78.874",
      "punto del sitio",
      [
        "Seguir el mapa del sitio: templo elíptico al oeste, aposentos, bodegas, terrazas, baños y la zona cañari de Pilaloma.",
        "Plataforma elíptica de sillares con recinto de doble cuarto arriba, plaza, collcas y escalinatas.",
        "Desde la plaza, el muro curvo del templo, sacerdote en la entrada y cultivos en terrazas."
      ],
      [
        "río Cañar",
        "río Silante y lomas de Ingapirca",
        "cordillera Oriental",
        "pueblo de Ingapirca y estribaciones"
      ],
      "Alta (restos o datos documentados)"
    ],
    "eras": [
      "incario"
    ],
    "isGalapagos": false,
    "geo": {
      "era": "incario",
      "sortYear": 18,
      "scope": "ecuador",
      "lat": -2.545,
      "lon": -78.874,
      "regionLabel": "Cañar (3.160 m s. n. m.)"
    }
  },
  {
    "id": "lp-tomebamba_acllahuasi",
    "unitId": "u6",
    "units": [
      "u6"
    ],
    "storyId": "lp",
    "sceneId": "Lugar principal",
    "kind": "principal",
    "name": "Tomebamba",
    "location": "Parque Arqueológico Pumapungo, Cuenca",
    "period": "c. 1470 – 1530 d. C.",
    "summary": "Tomebamba · Tambo Real y Acllahuasi",
    "tags": [],
    "ficha": [
      "Parque Arqueológico Pumapungo, Cuenca",
      "Azuay",
      "Cuenca",
      "-2.906",
      "-78.997",
      "punto del sitio",
      [
        "Sector Pumapungo sobre el río: templo, plaza, aposentos de las acllas, terrazas, canal y estanque.",
        "Edificios largos de piedra y paja sobre plataformas, con jardines aterrazados bajando al río.",
        "Patio del acllahuasi con mujeres tejiendo, vanos trapezoidales y montañas."
      ],
      [
        "centro de Cuenca",
        "río Tomebamba y El Ejido",
        "río Yanuncay abajo, hacia el valle",
        "barranco y centro histórico"
      ],
      "Media (datos parciales, con reconstrucción)"
    ],
    "eras": [
      "incario"
    ],
    "isGalapagos": false,
    "geo": {
      "era": "incario",
      "sortYear": 19,
      "scope": "ecuador",
      "lat": -2.906,
      "lon": -78.997,
      "regionLabel": "Cuenca (sobre la antigua Guapondélig)"
    }
  },
  {
    "id": "lp-huayna_capac_guerra_civil",
    "unitId": "u6",
    "units": [
      "u6"
    ],
    "storyId": "lp",
    "sceneId": "Lugar principal",
    "kind": "principal",
    "name": "Huayna Cápac 1525",
    "location": "Centro histórico de Quito (la sede del palacio es incierta)",
    "period": "1525 – 1532",
    "summary": "Muerte de Huayna Cápac y Guerra Civil",
    "tags": [],
    "ficha": [
      "Centro histórico de Quito (la sede del palacio es incierta)",
      "Pichincha",
      "Quito",
      "-0.22",
      "-78.51",
      "aproximada, por confirmar",
      [
        "Mapa con Quito, Tomebamba y Cusco unidos por el Cápac Ñan y los bandos señalados.",
        "Palacio inca hipotético en Quito, con patios, guardias y séquito.",
        "Interior de un salón de piedra con nobles reunidos en duelo, sin mostrar el cuerpo."
      ],
      [
        "Quito",
        "Cusco (Perú)",
        "estribaciones amazónicas",
        "costa del Pacífico"
      ],
      "Baja (mayormente hipotética)"
    ],
    "eras": [
      "incario"
    ],
    "isGalapagos": false,
    "geo": {
      "era": "incario",
      "sortYear": 20,
      "scope": "ecuador",
      "lat": -0.22,
      "lon": -78.51,
      "regionLabel": "Quito · Molleambato · Tomebamba · Cusco"
    }
  },
  {
    "id": "lp-cajamarca_pizarro",
    "unitId": "u6",
    "units": [
      "u6"
    ],
    "storyId": "lp",
    "sceneId": "Lugar principal",
    "kind": "principal",
    "name": "Cajamarca 1532",
    "location": "Plaza de Armas de Cajamarca",
    "period": "Nov 1532 – Jul 1533",
    "summary": "Pizarro, el Rescate Dorado y Cajamarca",
    "tags": [],
    "ficha": [
      "Plaza de Armas de Cajamarca",
      "Departamento de Cajamarca, Perú",
      "Cajamarca",
      "-7.157",
      "-78.517",
      "punto del sitio",
      [
        "Gran plaza rodeada de largos galpones, fortaleza cercana, camino a los baños termales y campamento inca.",
        "Plaza cerrada con accesos estrechos, galpones de techo de paja y cerros.",
        "Desde la plaza, la litera de Atahualpa entrando con su séquito; sin violencia."
      ],
      [
        "galpones del lado norte de la plaza",
        "valle y baños de Pultumarca hacia el sureste",
        "campamento inca y cerros",
        "cerro Santa Apolonia"
      ],
      "Media (datos parciales, con reconstrucción)"
    ],
    "eras": [
      "incario"
    ],
    "isGalapagos": false,
    "geo": {
      "era": "incario",
      "sortYear": 21,
      "scope": "mundo",
      "lat": -7.157,
      "lon": -78.517,
      "regionLabel": "Plaza de Cajamarca (Norte del Perú)"
    }
  },
  {
    "id": "lp-esmeraldas_1553",
    "unitId": "u6",
    "units": [
      "u6"
    ],
    "storyId": "lp",
    "sceneId": "Lugar principal",
    "kind": "principal",
    "name": "Esmeraldas 1553",
    "location": "Costa de Esmeraldas; naufragio hacia Portete",
    "period": "1553 – Época Colonial",
    "summary": "Alonso de Illescas y las Comunidades Libres",
    "tags": [],
    "ficha": [
      "Costa de Esmeraldas; naufragio hacia Portete",
      "Esmeraldas",
      "Esmeraldas",
      "0.80",
      "-80.05",
      "aproximada, por confirmar",
      [
        "Costa con ríos, manglar, selva, lugar del naufragio y poblados libres.",
        "Aldea protegida por la selva, casas sobre pilotes, huertos y canoas.",
        "En la orilla, africanos libres e indígenas conversando en igualdad."
      ],
      [
        "río Santiago",
        "río Esmeraldas y bahía de San Mateo",
        "estribaciones andinas",
        "océano Pacífico"
      ],
      "Baja (mayormente hipotética)"
    ],
    "eras": [
      "colonia_republica"
    ],
    "isGalapagos": false,
    "geo": {
      "era": "colonia_republica",
      "sortYear": 22,
      "scope": "ecuador",
      "lat": 0.8,
      "lon": -80.05,
      "regionLabel": "Costa de Esmeraldas y Valle del Chota"
    }
  },
  {
    "id": "lp-ferrocarril_1860",
    "unitId": "u6",
    "units": [
      "u6"
    ],
    "storyId": "lp",
    "sceneId": "Lugar principal",
    "kind": "principal",
    "name": "Ferrocarril 1860",
    "location": "Nariz del Diablo, cerca de Alausí",
    "period": "~1860 – Fines del siglo XIX",
    "summary": "Ferrocarril Andino y Revolución Liberal",
    "tags": [],
    "ficha": [
      "Nariz del Diablo, cerca de Alausí",
      "Chimborazo",
      "Riobamba",
      "-2.23",
      "-78.87",
      "punto del sitio",
      [
        "Línea de Durán a Quito con estaciones y el zigzag de la Nariz del Diablo.",
        "Montaña con los niveles del zigzag, puente y campamento de obreros.",
        "Obreros tendiendo rieles y una locomotora de vapor al pie del peñón."
      ],
      [
        "estación de Quito (Chimbacalle)",
        "Durán, junto a Guayaquil, extremo suroeste",
        "Sierra central (Riobamba, Ambato)",
        "llanura del Guayas"
      ],
      "Alta (restos o datos documentados)"
    ],
    "eras": [
      "colonia_republica"
    ],
    "isGalapagos": false,
    "geo": {
      "era": "colonia_republica",
      "sortYear": 23,
      "scope": "ecuador",
      "lat": -2.23,
      "lon": -78.87,
      "regionLabel": "Costa–Sierra (Guayaquil / Durán → Quito)"
    }
  },
  {
    "id": "lp-ecuador_1998_2050",
    "unitId": "u3",
    "units": [
      "u3",
      "u5",
      "u6"
    ],
    "storyId": "lp",
    "sceneId": "Lugar principal",
    "kind": "principal",
    "name": "Clima y 2050",
    "location": "Todo el Ecuador; referencia en Quito",
    "period": "1960 – 2011 – Proyección 2050",
    "summary": "Conservación, Retroceso Glaciar y Ecuador 2050",
    "tags": [],
    "ficha": [
      "Todo el Ecuador; referencia en Quito",
      "Nacional",
      "Quito",
      "-0.22",
      "-78.51",
      "punto de referencia de una zona amplia",
      [
        "Mapa de Ecuador con glaciares, zonas de inundación y sequía, y áreas protegidas.",
        "Corte de costa a Amazonía comparando hoy y 2050.",
        "Calle de una ciudad con árboles, bicicletas y paneles solares, y un nevado reducido."
      ],
      [
        "frontera con Colombia",
        "frontera con Perú",
        "Amazonía",
        "océano Pacífico y Galápagos"
      ],
      "Baja (mayormente hipotética)"
    ],
    "eras": [
      "hitos_leyes"
    ],
    "isGalapagos": false,
    "geo": {
      "era": "hitos_leyes",
      "sortYear": 24,
      "scope": "ecuador",
      "lat": -0.22,
      "lon": -78.51,
      "regionLabel": "Todo el Ecuador (15,74 M hab. · 20 % protegido)"
    }
  },
  {
    "id": "lp-galapagos_actualidad",
    "unitId": "u3",
    "units": [
      "u3"
    ],
    "storyId": "lp",
    "sceneId": "Lugar principal",
    "kind": "principal",
    "name": "Galápagos hoy",
    "location": "Puerto Ayora, isla Santa Cruz",
    "period": "1998 – Actualidad",
    "summary": "Puerto Ayora y la Reserva Marina de Galápagos",
    "tags": [],
    "ficha": [
      "Puerto Ayora, isla Santa Cruz",
      "Galápagos",
      "Puerto Baquerizo Moreno",
      "-0.74",
      "-90.31",
      "punto del sitio",
      [
        "Islas habitadas y protegidas, puertos, Reserva Marina y sitios de visita.",
        "Puerto Ayora con muelle, estación científica y manglar.",
        "Sendero con guía, visitantes a distancia, iguanas y lobos marinos."
      ],
      [
        "isla Pinta y alrededores",
        "isla Española",
        "isla San Cristóbal",
        "isla Fernandina"
      ],
      "Alta (restos o datos documentados)"
    ],
    "eras": [
      "geografia_actualidad"
    ],
    "isGalapagos": true,
    "geo": {
      "era": "geografia_actualidad",
      "sortYear": 25,
      "scope": "ecuador",
      "lat": -0.74,
      "lon": -90.31,
      "regionLabel": "Isla Santa Cruz · Archipiélago de Galápagos",
      "isGalapagos": true
    }
  },
  {
    "id": "add-11",
    "unitId": "u5",
    "storyId": "u5-senorios",
    "sceneId": "u5-sen-1",
    "kind": "cultura",
    "name": "Atacames",
    "location": "Ubicación aproximada · pág. 107",
    "period": "400–1532 d. C.",
    "summary": "Señorío del norte de la Costa (Esmeraldas). Construyó tolas para plazas, viviendas, bodegas y mercado; hizo vasijas de tres patas y máscaras de oro y platino.",
    "tags": [],
    "geo": {
      "era": "integracion",
      "sortYear": 850,
      "scope": "ecuador",
      "lon": -79.85,
      "lat": 0.87,
      "regionLabel": "Sierra, Costa y Oriente"
    },
    "isGalapagos": false,
    "linkedSiteId": "senorios_etnicos",
    "eras": [
      "integracion"
    ],
    "ficha": null
  },
  {
    "id": "add-12",
    "unitId": "u5",
    "storyId": "u5-senorios",
    "sceneId": "u5-sen-1",
    "kind": "cultura",
    "name": "Milagro-Quevedo",
    "location": "Ubicación aproximada · pág. 107",
    "period": "500–1532 d. C.",
    "summary": "Llegó de Quevedo a la frontera con Perú. Hizo camellones contra las inundaciones, orfebrería de oro, cobre y plata, monedas-hacha y tolas en filas.",
    "tags": [],
    "geo": {
      "era": "integracion",
      "sortYear": 850,
      "scope": "ecuador",
      "lon": -79.5,
      "lat": -1.6,
      "regionLabel": "Sierra, Costa y Oriente"
    },
    "isGalapagos": false,
    "linkedSiteId": "senorios_etnicos",
    "eras": [
      "integracion"
    ],
    "ficha": null
  },
  {
    "id": "add-13",
    "unitId": "u5",
    "storyId": "u5-senorios",
    "sceneId": "u5-sen-1",
    "kind": "cultura",
    "name": "Pastos y Quillacingas",
    "location": "Ubicación aproximada · pág. 108",
    "period": "750–1532 d. C.",
    "summary": "Sur de Colombia y Carchi. Cultivaban en surcos, comerciaban textiles y construían mausoleos.",
    "tags": [],
    "geo": {
      "era": "integracion",
      "sortYear": 850,
      "scope": "ecuador",
      "lon": -77.7,
      "lat": 0.8,
      "regionLabel": "Sierra, Costa y Oriente"
    },
    "isGalapagos": false,
    "linkedSiteId": "senorios_etnicos",
    "eras": [
      "integracion"
    ],
    "ficha": null
  },
  {
    "id": "add-14",
    "unitId": "u5",
    "storyId": "u5-senorios",
    "sceneId": "u5-sen-1",
    "kind": "cultura",
    "name": "Quitus",
    "location": "Ubicación aproximada · pág. 109",
    "period": "400–1532 d. C.",
    "summary": "Zona de Quito, núcleo del comercio (tianguez) y residencia de los mindalaes.",
    "tags": [],
    "geo": {
      "era": "integracion",
      "sortYear": 850,
      "scope": "ecuador",
      "lon": -78.51,
      "lat": -0.22,
      "regionLabel": "Sierra, Costa y Oriente"
    },
    "isGalapagos": false,
    "linkedSiteId": "senorios_etnicos",
    "eras": [
      "integracion"
    ],
    "ficha": null
  },
  {
    "id": "add-15",
    "unitId": "u5",
    "storyId": "u5-senorios",
    "sceneId": "u5-sen-1",
    "kind": "cultura",
    "name": "Yumbos",
    "location": "Ubicación aproximada · pág. 109",
    "period": "Integración",
    "summary": "Noroeste tropical de Pichincha. En Tulipe hay siete piscinas ceremoniales.",
    "tags": [],
    "geo": {
      "era": "integracion",
      "sortYear": 850,
      "scope": "ecuador",
      "lon": -78.75,
      "lat": 0.02,
      "regionLabel": "Sierra, Costa y Oriente"
    },
    "isGalapagos": false,
    "linkedSiteId": "senorios_etnicos",
    "eras": [
      "integracion"
    ],
    "ficha": null
  },
  {
    "id": "add-16",
    "unitId": "u5",
    "storyId": "u5-senorios",
    "sceneId": "u5-sen-1",
    "kind": "cultura",
    "name": "Panzaleos",
    "location": "Ubicación aproximada · pág. 109",
    "period": "400–1532 d. C.",
    "summary": "Cotopaxi. Cerámica delgada roja y blanca; tomaban cabezas enemigas como trofeo.",
    "tags": [],
    "geo": {
      "era": "integracion",
      "sortYear": 850,
      "scope": "ecuador",
      "lon": -78.62,
      "lat": -0.93,
      "regionLabel": "Sierra, Costa y Oriente"
    },
    "isGalapagos": false,
    "linkedSiteId": "senorios_etnicos",
    "eras": [
      "integracion"
    ],
    "ficha": null
  },
  {
    "id": "add-17",
    "unitId": "u5",
    "storyId": "u5-senorios",
    "sceneId": "u5-sen-1",
    "kind": "cultura",
    "name": "Puruháes",
    "location": "Ubicación aproximada · pág. 109",
    "period": "1250–1532 d. C.",
    "summary": "Chimborazo, su dios protector. Enterraban a sus muertos en posición fetal.",
    "tags": [],
    "geo": {
      "era": "integracion",
      "sortYear": 850,
      "scope": "ecuador",
      "lon": -78.65,
      "lat": -1.67,
      "regionLabel": "Sierra, Costa y Oriente"
    },
    "isGalapagos": false,
    "linkedSiteId": "senorios_etnicos",
    "eras": [
      "integracion"
    ],
    "ficha": null
  },
  {
    "id": "add-18",
    "unitId": "u6",
    "storyId": "u6-imperio-inca",
    "sceneId": "u6-imp-1",
    "kind": "hito",
    "name": "Gobernantes incas",
    "location": "Libro, pág. 126, 129",
    "period": "Mito de origen y expansión inca",
    "summary": "Manco Cápac es el fundador mítico; Pachacútec inició la expansión; Túpac Yupanqui llegó hasta Tucumán y Chile; Huayna Cápac consolidó el Ecuador andino.",
    "tags": [],
    "geo": {
      "era": "incario",
      "sortYear": 1465,
      "scope": "mundo",
      "lon": -72.197,
      "lat": -13.33,
      "regionLabel": "Moray / Cusco (Perú)"
    },
    "isGalapagos": false,
    "eras": [
      "incario"
    ],
    "ficha": null
  },
  {
    "id": "add-19",
    "unitId": "u6",
    "storyId": "u6-crisis-incario",
    "sceneId": "u6-cri-1",
    "kind": "hito",
    "name": "Protagonistas de Cajamarca",
    "location": "Libro, pág. 135",
    "period": "Siglo XV",
    "summary": "Quisquis y Chalcuchímac, generales de Atahualpa, tomaron el Cusco en 1532. Francisco Pizarro apresó al Inca y Diego de Almagro llegó con 200 hombres.",
    "tags": [],
    "geo": {
      "era": "incario",
      "sortYear": 1470,
      "scope": "ecuador",
      "lat": 0.05,
      "lon": -78.3,
      "regionLabel": "Sierra norte y sur"
    },
    "isGalapagos": false,
    "eras": [
      "incario"
    ],
    "ficha": null
  },
  {
    "id": "add-20",
    "unitId": "u5",
    "storyId": "u5-diversidad-censo",
    "sceneId": "u5-div-1",
    "kind": "hito",
    "name": "Población por etnia y región",
    "location": "Libro, pág. 114",
    "period": "Actualidad",
    "summary": "Total 15,74 millones: mestizos 71,9 %, montubios 7,4 %, afroecuatorianos 7,2 %, indígenas 7 %, blancos 6,1 %, otros 0,4 %. Costa 50,1 %, Sierra 44,6 %, Oriente 5,1 %, Galápagos 0,2 %.",
    "tags": [],
    "geo": {
      "era": "geografia_actualidad",
      "sortYear": 2024,
      "scope": "ecuador",
      "lat": -0.22,
      "lon": -78.51,
      "regionLabel": "Todo el Ecuador"
    },
    "isGalapagos": false,
    "eras": [
      "geografia_actualidad"
    ],
    "ficha": null
  },
  {
    "id": "add-21",
    "unitId": "u5",
    "storyId": "u5-diversidad-censo",
    "sceneId": "u5-div-1",
    "kind": "hito",
    "name": "Vestimenta saraguro y shuar",
    "location": "Libro, pág. 116",
    "period": "Actualidad",
    "summary": "Saraguros: sombrero, poncho o reboso y anaco o pantalón corto negros. Shuar: la mujer viste karachi y el hombre itip, con coronas de plumas.",
    "tags": [],
    "geo": {
      "era": "geografia_actualidad",
      "sortYear": 2024,
      "scope": "ecuador",
      "lat": -0.22,
      "lon": -78.51,
      "regionLabel": "Todo el Ecuador"
    },
    "isGalapagos": false,
    "eras": [
      "geografia_actualidad"
    ],
    "ficha": null
  },
  {
    "id": "add-22",
    "unitId": "u6",
    "storyId": "u6-poblaciones-movilidad",
    "sceneId": "u6-pob-5",
    "kind": "hito",
    "name": "Pueblos indígenas de América Latina",
    "location": "Libro, pág. 141",
    "period": "Actualidad",
    "summary": "Hay 522 pueblos: Brasil 241, Colombia 83, México 67 y Perú 43; El Salvador 3, Belice 4 y Surinam 5.",
    "tags": [],
    "geo": {
      "era": "geografia_actualidad",
      "sortYear": 2024,
      "scope": "ecuador",
      "lat": -0.22,
      "lon": -78.51,
      "regionLabel": "Todo el Ecuador"
    },
    "isGalapagos": false,
    "eras": [
      "geografia_actualidad"
    ],
    "ficha": null
  },
  {
    "id": "add-23",
    "unitId": "u3",
    "storyId": "u3-amazonia",
    "sceneId": "u3-amaz-1",
    "kind": "hito",
    "name": "Ríos y lagunas amazónicas",
    "location": "Libro, pág. 69, 70",
    "period": "Geografía actual",
    "summary": "Ríos como Napo, Coca, Aguarico, Curaray, Pastaza, Tigre, Santiago y Zamora; lagunas como Cuyabeno, Lagartococha, Yanacocha y Lago Agrio. Pesca: piraña.",
    "tags": [],
    "geo": {
      "era": "geografia_actualidad",
      "sortYear": 2024,
      "scope": "ecuador",
      "lon": -77.81,
      "lat": -0.99,
      "regionLabel": "Oriente amazónico"
    },
    "isGalapagos": false,
    "linkedSiteId": "cuenca_amazonica",
    "eras": [
      "geografia_actualidad"
    ],
    "ficha": null
  },
  {
    "id": "add-24",
    "unitId": "u3",
    "storyId": "u3-galapagos",
    "sceneId": "u3-gal-1",
    "kind": "hito",
    "name": "Pesca en Galápagos",
    "location": "Libro, pág. 76",
    "period": "Formación geológica volcánica",
    "summary": "Se pesca sobre todo bacalao y atún; langosta y pepino de mar solo en temporada. Está prohibido pescar tiburones, mantarrayas y tortugas marinas.",
    "tags": [],
    "geo": {
      "era": "geologico_arcaico",
      "sortYear": 2024,
      "scope": "ecuador",
      "lon": -90.55,
      "lat": -0.67,
      "isGalapagos": true,
      "regionLabel": "Galápagos"
    },
    "isGalapagos": true,
    "linkedSiteId": "galapagos_origen",
    "eras": [
      "geologico_arcaico",
      "geografia_actualidad"
    ],
    "ficha": null
  },
  {
    "id": "add-25",
    "unitId": "u6",
    "storyId": "u6-cambio-climatico-ec",
    "sceneId": "u6-cli-3",
    "kind": "hito",
    "name": "Glaciares",
    "location": "Libro, pág. 151",
    "period": "Actualidad",
    "summary": "Se redujeron un 28 % en diez años; en el Cotopaxi, 50 metros por año.",
    "tags": [],
    "geo": {
      "era": "geografia_actualidad",
      "sortYear": 2024,
      "scope": "ecuador",
      "lat": -0.22,
      "lon": -78.51,
      "regionLabel": "Costa y Sierra"
    },
    "isGalapagos": false,
    "eras": [
      "geografia_actualidad"
    ],
    "ficha": null
  },
  {
    "id": "add-26",
    "unitId": "u3",
    "storyId": "u3-amazonia",
    "sceneId": "u3-amaz-1",
    "kind": "hito",
    "name": "Recursos madereros",
    "location": "Libro, pág. 70",
    "period": "Geografía actual",
    "summary": "En la Amazonía se aprovechan sobre todo cedro, laurel, puca, caspi, chisputocota, capirona, guayacán y tagua. La tala de árboles es un problema de la región.",
    "tags": [],
    "geo": {
      "era": "geografia_actualidad",
      "sortYear": 2024,
      "scope": "ecuador",
      "lon": -77.81,
      "lat": -0.99,
      "regionLabel": "Oriente amazónico"
    },
    "isGalapagos": false,
    "linkedSiteId": "cuenca_amazonica",
    "eras": [
      "geografia_actualidad"
    ],
    "ficha": null
  },
  {
    "id": "add-27",
    "unitId": "u3",
    "storyId": "u3-amazonia",
    "sceneId": "u3-amaz-1",
    "kind": "hito",
    "name": "Empresas y bloques petroleros",
    "location": "Libro, pág. 71",
    "period": "Geografía actual",
    "summary": "La extracción de petróleo es la principal actividad. En los bloques figuran, entre otras, Petroamazonas, Petrooriental, Andes Petroleum, Agip Oil, Repsol, Enap Sipetrol, Pacipetrol, Orion y Tecpecuador, además de consorcios como Pegaso y Petrosud-Petroriva.",
    "tags": [],
    "geo": {
      "era": "geografia_actualidad",
      "sortYear": 2024,
      "scope": "ecuador",
      "lon": -77.81,
      "lat": -0.99,
      "regionLabel": "Oriente amazónico"
    },
    "isGalapagos": false,
    "linkedSiteId": "cuenca_amazonica",
    "eras": [
      "geografia_actualidad"
    ],
    "ficha": null
  },
  {
    "id": "add-28",
    "unitId": "u3",
    "storyId": "u3-amazonia",
    "sceneId": "u3-amaz-1",
    "kind": "hito",
    "name": "Población y superficie amazónica",
    "location": "Libro, pág. 68",
    "period": "Geografía actual",
    "summary": "La Región Amazónica tiene 115 613 km² y 666 912 habitantes.",
    "tags": [],
    "geo": {
      "era": "geografia_actualidad",
      "sortYear": 2024,
      "scope": "ecuador",
      "lon": -77.81,
      "lat": -0.99,
      "regionLabel": "Oriente amazónico"
    },
    "isGalapagos": false,
    "linkedSiteId": "cuenca_amazonica",
    "eras": [
      "geografia_actualidad"
    ],
    "ficha": null
  },
  {
    "id": "add-29",
    "unitId": "u3",
    "storyId": "u3-galapagos",
    "sceneId": "u3-gal-1",
    "kind": "hito",
    "name": "Islas y población",
    "location": "Libro, pág. 74",
    "period": "Formación geológica volcánica",
    "summary": "El archipiélago mide 7880 km², tiene 26 640 habitantes y 13 islas mayores, 6 menores y 42 islotes. Floreana (172 km²) es una de las principales, junto con Isabela, Santa Cruz, Fernandina, Santiago y San Cristóbal.",
    "tags": [],
    "geo": {
      "era": "geologico_arcaico",
      "sortYear": 2024,
      "scope": "ecuador",
      "lon": -90.55,
      "lat": -0.67,
      "isGalapagos": true,
      "regionLabel": "Galápagos"
    },
    "isGalapagos": true,
    "linkedSiteId": "galapagos_origen",
    "eras": [
      "geologico_arcaico",
      "geografia_actualidad"
    ],
    "ficha": null
  },
  {
    "id": "add-30",
    "unitId": "u3",
    "storyId": "u3-galapagos",
    "sceneId": "u3-gal-1",
    "kind": "hito",
    "name": "Pescadores artesanales",
    "location": "Libro, pág. 76",
    "period": "Formación geológica volcánica",
    "summary": "Hasta 2013 había 1092 pescadores artesanales y 61 botes con licencia.",
    "tags": [],
    "geo": {
      "era": "geologico_arcaico",
      "sortYear": 2024,
      "scope": "ecuador",
      "lon": -90.55,
      "lat": -0.67,
      "isGalapagos": true,
      "regionLabel": "Galápagos"
    },
    "isGalapagos": true,
    "linkedSiteId": "galapagos_origen",
    "eras": [
      "geologico_arcaico",
      "geografia_actualidad"
    ],
    "ficha": null
  },
  {
    "id": "add-31",
    "unitId": "u4",
    "storyId": "u4-nomadismo-valdivia",
    "sceneId": "u4-nom-1",
    "kind": "hito",
    "name": "Loma Alta",
    "location": "Libro, pág. 85",
    "period": "c. 3500–1800 a. C.",
    "summary": "Junto con Real Alto y Las Vegas, Loma Alta es uno de los sitios del mapa de la península de Santa Elena, en la zona de la cultura Valdivia.",
    "tags": [],
    "geo": {
      "era": "formativo",
      "sortYear": -3200,
      "scope": "ecuador",
      "lon": -80.72,
      "lat": -2.37,
      "regionLabel": "Santa Elena / Guayas"
    },
    "isGalapagos": false,
    "eras": [
      "formativo"
    ],
    "ficha": null
  },
  {
    "id": "add-32",
    "unitId": "u4",
    "storyId": "u4-ceramica",
    "sceneId": "u4-cer-2",
    "kind": "hito",
    "name": "Engobe",
    "location": "Libro, pág. 90",
    "period": "Período Formativo",
    "summary": "Machalilla decoraba con engobe rojo (una capa de arcilla coloreada sobre la pieza); Cotocollao usaba engobe rojo o gris muy pulido.",
    "tags": [],
    "geo": {
      "era": "formativo",
      "sortYear": -2600,
      "scope": "ecuador",
      "lon": -80.73,
      "lat": -1.94,
      "regionLabel": "Talleres del Litoral"
    },
    "isGalapagos": false,
    "eras": [
      "formativo"
    ],
    "ficha": null
  },
  {
    "id": "add-33",
    "unitId": "u4",
    "storyId": "u4-sociedades-textil",
    "sceneId": "u4-soc-4",
    "kind": "hito",
    "name": "Alfarería de Pujilí",
    "location": "Libro, pág. 92",
    "period": "Época precolombina",
    "summary": "Pujilí (en quichua, «posada de juguetes») está en Cotopaxi, en las laderas del monte Sinchihuaín, y fue fundada en 1657. La alfarería ocupa a más de la mitad de su población; La Victoria es el pueblo más conocido y el oficio pasa de generación en generación.",
    "tags": [],
    "geo": {
      "era": "formativo",
      "sortYear": -900,
      "scope": "ecuador",
      "lat": -2.56,
      "lon": -78.93,
      "regionLabel": "Sierra y Costa"
    },
    "isGalapagos": false,
    "eras": [
      "formativo"
    ],
    "ficha": null
  },
  {
    "id": "add-34",
    "unitId": "u4",
    "storyId": "u4-volcanes-climas",
    "sceneId": "u4-vol-5",
    "kind": "hito",
    "name": "Todas las amenazas volcánicas",
    "location": "Libro, pág. 98",
    "period": "Actualidad",
    "summary": "Flujos de lava, domos de lava, gases volcánicos, sismos volcánicos, flujos piroclásticos (nubes ardientes), lluvia de ceniza y piroclastos, lahares (flujos de lodo y escombros) y avalanchas de escombros.",
    "tags": [],
    "geo": {
      "era": "geografia_actualidad",
      "sortYear": 2024,
      "scope": "ecuador",
      "lat": -1.469,
      "lon": -78.817,
      "regionLabel": "Zonas volcánicas de la Sierra"
    },
    "isGalapagos": false,
    "eras": [
      "geografia_actualidad"
    ],
    "ficha": null
  },
  {
    "id": "add-35",
    "unitId": "u5",
    "storyId": "u5-senorios",
    "sceneId": "u5-sen-1",
    "kind": "hito",
    "name": "La Tolita, Jocay, Salango y Agua Blanca",
    "location": "Libro, pág. 104, 107",
    "period": "desde c. 550 a. C. hasta 1532 d. C.",
    "summary": "El mapa de señoríos une Atacames con La Tolita en la costa norte. Los Manteño-Huancavilcas tuvieron como ciudad principal Jocay, y como complejos urbanos destacados Salango, Puerto López, Machalilla y Agua Blanca, con asientos en forma de U.",
    "tags": [],
    "geo": {
      "era": "integracion",
      "sortYear": 850,
      "scope": "ecuador",
      "lon": -78.3,
      "lat": 0.05,
      "regionLabel": "Sierra, Costa y Oriente"
    },
    "isGalapagos": false,
    "linkedSiteId": "senorios_etnicos",
    "eras": [
      "integracion"
    ],
    "ficha": null
  },
  {
    "id": "add-36",
    "unitId": "u5",
    "storyId": "u5-senorios",
    "sceneId": "u5-sen-1",
    "kind": "hito",
    "name": "Quillacingas, cráneo y bodoquera",
    "location": "Libro, pág. 108, 110",
    "period": "desde c. 550 a. C. hasta 1532 d. C.",
    "summary": "Pastos y Quillacingas (750–1532 d. C.) vivieron en Carchi y el sur de Colombia. En la Sierra se deformaba el cráneo a niños menores de tres años como distinción social. Los Quijos cazaban con bodoquera o cerbatana, que lanzaba flechas envenenadas.",
    "tags": [],
    "geo": {
      "era": "integracion",
      "sortYear": 850,
      "scope": "ecuador",
      "lon": -78.3,
      "lat": 0.05,
      "regionLabel": "Sierra, Costa y Oriente"
    },
    "isGalapagos": false,
    "linkedSiteId": "senorios_etnicos",
    "eras": [
      "integracion"
    ],
    "ficha": null
  },
  {
    "id": "add-37",
    "unitId": "u5",
    "storyId": "u5-senorios",
    "sceneId": "u5-sen-1",
    "kind": "hito",
    "name": "Duración del dominio inca",
    "location": "Libro, pág. 111",
    "period": "desde c. 550 a. C. hasta 1532 d. C.",
    "summary": "Los incas estuvieron unos 80 años en el sur y 40 en el norte del actual Ecuador, tiempo suficiente para imponer idioma, religión y organización económica, política y social.",
    "tags": [],
    "geo": {
      "era": "integracion",
      "sortYear": 850,
      "scope": "ecuador",
      "lon": -78.3,
      "lat": 0.05,
      "regionLabel": "Sierra, Costa y Oriente"
    },
    "isGalapagos": false,
    "linkedSiteId": "senorios_etnicos",
    "eras": [
      "integracion"
    ],
    "ficha": null
  },
  {
    "id": "add-38",
    "unitId": "u5",
    "storyId": "u5-diversidad-censo",
    "sceneId": "u5-div-1",
    "kind": "hito",
    "name": "Origen de los primeros pobladores",
    "location": "Libro, pág. 113",
    "period": "Actualidad",
    "summary": "Una teoría dice que llegaron hace unos 12 000 años desde Asia y Oceanía.",
    "tags": [],
    "geo": {
      "era": "geografia_actualidad",
      "sortYear": 2024,
      "scope": "ecuador",
      "lat": -0.22,
      "lon": -78.51,
      "regionLabel": "Todo el Ecuador"
    },
    "isGalapagos": false,
    "eras": [
      "geografia_actualidad"
    ],
    "ficha": null
  },
  {
    "id": "add-39",
    "unitId": "u5",
    "storyId": "u5-calentamiento",
    "sceneId": "u5-cal-3",
    "kind": "hito",
    "name": "Gases de efecto invernadero",
    "location": "Libro, pág. 118",
    "period": "Actualidad",
    "summary": "Vapor de agua, dióxido de carbono (CO₂), metano (CH₄), óxido nitroso (N₂O), hidrofluorocarbonos (HFC), perfluorocarbonos (PFC) y hexafluoruro de azufre (SF₆).",
    "tags": [],
    "geo": {
      "era": "geografia_actualidad",
      "sortYear": 2024,
      "scope": "ecuador",
      "lat": -0.22,
      "lon": -78.51,
      "regionLabel": "Costa del Ecuador"
    },
    "isGalapagos": false,
    "eras": [
      "geografia_actualidad"
    ],
    "ficha": null
  },
  {
    "id": "add-40",
    "unitId": "u6",
    "storyId": "u6-imperio-inca",
    "sceneId": "u6-imp-1",
    "kind": "hito",
    "name": "Mama Ocllo y Huanacaure",
    "location": "Libro, pág. 126",
    "period": "Mito de origen y expansión inca",
    "summary": "Según el mito, Viracocha hizo salir de Pacaritambo a cuatro hombres y cuatro mujeres. Uno de los hermanos pasó a llamarse Manco Cápac, otro regresó a la tierra y otro quedó convertido en ídolo de piedra en el cerro Huanacaure. Manco Cápac y Mama Ocllo son la pareja fundadora, y el grupo se estableció en el Cusco.",
    "tags": [],
    "geo": {
      "era": "incario",
      "sortYear": 1465,
      "scope": "mundo",
      "lon": -72.197,
      "lat": -13.33,
      "regionLabel": "Moray / Cusco (Perú)"
    },
    "isGalapagos": false,
    "eras": [
      "incario"
    ],
    "ficha": null
  },
  {
    "id": "add-41",
    "unitId": "u6",
    "storyId": "u6-imperio-inca",
    "sceneId": "u6-imp-1",
    "kind": "hito",
    "name": "Chancas y panaca",
    "location": "Libro, pág. 128, 129",
    "period": "Mito de origen y expansión inca",
    "summary": "Los incas defendieron el Cusco del ataque de los chancas e iniciaron su expansión con Pachacútec. La panaca era el grupo de parientes del Inca y formaba la nobleza de sangre.",
    "tags": [],
    "geo": {
      "era": "incario",
      "sortYear": 1465,
      "scope": "mundo",
      "lon": -72.197,
      "lat": -13.33,
      "regionLabel": "Moray / Cusco (Perú)"
    },
    "isGalapagos": false,
    "eras": [
      "incario"
    ],
    "ficha": null
  },
  {
    "id": "add-42",
    "unitId": "u6",
    "storyId": "u6-crisis-incario",
    "sceneId": "u6-cri-1",
    "kind": "hito",
    "name": "Isla de la Plata",
    "location": "Libro, pág. 132",
    "period": "Siglo XV",
    "summary": "Los incas ocuparon el centro religioso y de comercio marítimo que los señoríos tenían en la Isla de la Plata; en Manabí su influencia fue indirecta.",
    "tags": [],
    "geo": {
      "era": "incario",
      "sortYear": 1470,
      "scope": "ecuador",
      "lat": 0.05,
      "lon": -78.3,
      "regionLabel": "Sierra norte y sur"
    },
    "isGalapagos": false,
    "eras": [
      "incario"
    ],
    "ficha": null
  },
  {
    "id": "add-43",
    "unitId": "u6",
    "storyId": "u6-crisis-incario",
    "sceneId": "u6-cri-1",
    "kind": "hito",
    "name": "Tumbes y la acusación contra Atahualpa",
    "location": "Libro, pág. 135, 136",
    "period": "Siglo XV",
    "summary": "Atahualpa supo en Cajamarca que los españoles habían llegado a Tumbes. Preso, fue acusado de traición, idolatría, poligamia, incesto y fratricidio; entregó dos habitaciones de plata y una de oro, y a su esposa Cucsirimay Ocllo a Pizarro. Fue ejecutado en 1533.",
    "tags": [],
    "geo": {
      "era": "incario",
      "sortYear": 1470,
      "scope": "ecuador",
      "lat": 0.05,
      "lon": -78.3,
      "regionLabel": "Sierra norte y sur"
    },
    "isGalapagos": false,
    "eras": [
      "incario"
    ],
    "ficha": null
  },
  {
    "id": "add-44",
    "unitId": "u6",
    "storyId": "u6-huellas-incas",
    "sceneId": "u6-hue-1",
    "kind": "hito",
    "name": "Piedras de Paquishapa",
    "location": "Libro, pág. 138",
    "period": "Siglo XX (estudios arqueológicos)",
    "summary": "Las piedras que Huayna Cápac hizo traer del Cusco para Tomebamba no llegaron: se quedaron en Paquishapa, Saraguro.",
    "tags": [],
    "geo": {
      "era": "hitos_leyes",
      "sortYear": 1965,
      "scope": "ecuador",
      "lon": -78.12,
      "lat": 0.33,
      "regionLabel": "Ruta Udo Oberem"
    },
    "isGalapagos": false,
    "eras": [
      "hitos_leyes"
    ],
    "ficha": null
  },
  {
    "id": "add-45",
    "unitId": "u6",
    "storyId": "u6-huellas-incas",
    "sceneId": "u6-hue-1",
    "kind": "hito",
    "name": "La momia de Guano",
    "location": "Libro, pág. 140",
    "period": "Siglo XX (estudios arqueológicos)",
    "summary": "El libro propone investigar la momia de Guano: cómo se descubrió y qué concluyeron los científicos. No desarrolla esos datos.",
    "tags": [],
    "geo": {
      "era": "hitos_leyes",
      "sortYear": 1965,
      "scope": "ecuador",
      "lon": -78.12,
      "lat": 0.33,
      "regionLabel": "Ruta Udo Oberem"
    },
    "isGalapagos": false,
    "eras": [
      "hitos_leyes"
    ],
    "ficha": null
  },
  {
    "id": "add-46",
    "unitId": "u6",
    "storyId": "u6-poblaciones-movilidad",
    "sceneId": "u6-pob-5",
    "kind": "hito",
    "name": "Castas coloniales",
    "location": "Libro, pág. 143",
    "period": "Actualidad",
    "summary": "En la Colonia se clasificaba la mezcla: español con india, mestizo; mestizo con española, castizo; español con mora, mulato; mulato con española, morisco. También había zambaigo, lobo, jíbaro, cambujo y otras. Sirvió para discriminar.",
    "tags": [],
    "geo": {
      "era": "geografia_actualidad",
      "sortYear": 2024,
      "scope": "ecuador",
      "lat": -0.22,
      "lon": -78.51,
      "regionLabel": "Todo el Ecuador"
    },
    "isGalapagos": false,
    "eras": [
      "geografia_actualidad"
    ],
    "ficha": null
  },
  {
    "id": "add-47",
    "unitId": "u6",
    "storyId": "u6-poblaciones-movilidad",
    "sceneId": "u6-pob-5",
    "kind": "hito",
    "name": "Cabello Balboa",
    "location": "Libro, pág. 145",
    "period": "Actualidad",
    "summary": "El cronista Miguel Cabello Balboa cuenta que hacia 1553 un barco que venía de Panamá naufragó en la costa norte; personas esclavizadas escaparon, tomaron el pueblo de Pidí y se mezclaron con los indígenas, origen de las primeras poblaciones afroecuatorianas.",
    "tags": [],
    "geo": {
      "era": "geografia_actualidad",
      "sortYear": 2024,
      "scope": "ecuador",
      "lat": -0.22,
      "lon": -78.51,
      "regionLabel": "Todo el Ecuador"
    },
    "isGalapagos": false,
    "eras": [
      "geografia_actualidad"
    ],
    "ficha": null
  },
  {
    "id": "add-48",
    "unitId": "u6",
    "storyId": "u6-poblaciones-movilidad",
    "sceneId": "u6-pob-5",
    "kind": "hito",
    "name": "Tsáchilas y awá",
    "location": "Libro, pág. 150",
    "period": "Actualidad",
    "summary": "Entre las nacionalidades y pueblos que conviven en Ecuador están los tsáchilas y los awá-coaiquer.",
    "tags": [],
    "geo": {
      "era": "geografia_actualidad",
      "sortYear": 2024,
      "scope": "ecuador",
      "lat": -0.22,
      "lon": -78.51,
      "regionLabel": "Todo el Ecuador"
    },
    "isGalapagos": false,
    "eras": [
      "geografia_actualidad"
    ],
    "ficha": null
  }
];

export const ECUADOR_OUTLINE: [number, number][] = [[-78.88,1.44],[-77.82,1.05],[-77.45,0.45],[-76.25,0.12],[-75.2,-0.45],[-75.4,-1.02],[-76.45,-1.62],[-76.95,-2.55],[-77.85,-3.2],[-78.42,-3.95],[-78.95,-4.98],[-79.48,-4.75],[-80.28,-4.15],[-80.42,-3.45],[-79.88,-2.92],[-80.02,-2.35],[-80.52,-2.52],[-80.98,-2.22],[-80.82,-1.52],[-80.88,-0.96],[-80.38,-0.45],[-80.12,0.38],[-79.68,0.98],[-78.88,1.44]];

export const ANDES_SPINE: [number, number][] = [[-77.85,0.95],[-78.28,0.12],[-78.52,-0.42],[-78.68,-1.42],[-78.92,-2.58],[-79.15,-3.88],[-79.35,-4.65]];

export const ECUADOR_RIVERS: [number, number][][] = [[[-77.82,-0.95],[-76.95,-0.46],[-75.35,-0.92]],[[-78.45,-1.4],[-77.52,-1.78],[-76.72,-2.35]],[[-79.55,-0.85],[-79.72,-1.65],[-79.88,-2.22]]];

export const GALAPAGOS_ISLANDS: [number, number][][] = [[[-91.5,0.12],[-91.15,0.08],[-91.02,-0.42],[-90.88,-0.88],[-91.35,-0.95],[-91.48,-0.45]],[[-91.68,-0.28],[-91.46,-0.25],[-91.45,-0.48],[-91.66,-0.46]],[[-90.85,-0.15],[-90.58,-0.18],[-90.62,-0.34],[-90.84,-0.3]],[[-90.52,-0.52],[-90.16,-0.54],[-90.18,-0.76],[-90.5,-0.72]],[[-89.62,-0.72],[-89.26,-0.74],[-89.3,-0.95],[-89.64,-0.92]],[[-90.52,-1.22],[-90.35,-1.22],[-90.36,-1.35],[-90.52,-1.34]]];

export const SOUTH_AMERICA_POLYS: SouthAmericaPoly[] = [{"n":"Venezuela","r":[[-63.85,11.13],[-63.92,10.89],[-64.1,10.9],[-64.36,10.96],[-64.21,11.09],[-64.03,11],[-63.89,11.17]]},{"n":"Venezuela","r":[[-60.02,8.55],[-59.83,8.31],[-59.99,8.16],[-60.18,7.99],[-60.35,7.85],[-60.56,7.77],[-60.65,7.6],[-60.62,7.36],[-60.58,7.16],[-60.39,7.17],[-60.4,6.94],[-60.59,6.86],[-60.82,6.79],[-61.01,6.73],[-61.18,6.65],[-61.15,6.45],[-61.13,6.21],[-61.3,6.05],[-61.17,5.67],[-60.95,5.44],[-60.74,5.2],[-60.6,5],[-60.68,4.83],[-60.83,4.73],[-60.96,4.57],[-61.21,4.51],[-61.48,4.4],[-61.82,4.2],[-62.08,4.13],[-62.41,4.16],[-62.61,4.04],[-62.76,3.67],[-62.97,3.59],[-63.14,3.76],[-63.29,3.92],[-63.53,3.89],[-63.75,3.93],[-64.02,3.93],[-64.15,4.1],[-64.53,4.14],[-64.72,4.27],[-64.7,4.09],[-64.57,3.9],[-64.28,3.66],[-64.23,3.34],[-64.14,3.01],[-64.04,2.8],[-64.03,2.58],[-63.71,2.43],[-63.39,2.41],[-63.39,2.22],[-63.57,2.12],[-63.84,1.98],[-64.04,1.91],[-64.11,1.62],[-64.31,1.46],[-64.49,1.45],[-64.67,1.29],[-64.91,1.22],[-65.1,1.11],[-65.26,0.93],[-65.41,0.79],[-65.57,0.93],[-65.81,0.94],[-66,0.81],[-66.19,0.76],[-66.43,0.82],[-66.62,0.99],[-66.88,1.22],[-66.93,1.46],[-66.99,1.68],[-67.09,1.94],[-67.16,2.14],[-67.2,2.33],[-67.39,2.56],[-67.53,2.68],[-67.67,2.8],[-67.86,2.79],[-67.51,3.19],[-67.35,3.32],[-67.5,3.69],[-67.66,3.86],[-67.73,4.09],[-67.8,4.28],[-67.82,4.46],[-67.86,4.67],[-67.82,4.93],[-67.8,5.13],[-67.79,5.38],[-67.64,5.56],[-67.57,5.83],[-67.44,6.03],[-67.57,6.24],[-67.86,6.29],[-68.14,6.2],[-68.47,6.16],[-68.74,6.16],[-68.94,6.2],[-69.19,6.11],[-69.43,6.12],[-69.59,6.32],[-69.74,6.5],[-69.9,6.7],[-70.09,6.94],[-70.27,6.95],[-70.47,7.01],[-70.66,7.08],[-71.01,6.99],[-71.22,6.98],[-71.46,7.03],[-71.81,7.01],[-72.01,7.03],[-72.16,7.25],[-72.3,7.39],[-72.47,7.52],[-72.47,7.76],[-72.45,7.97],[-72.36,8.15],[-72.42,8.38],[-72.66,8.63],[-72.73,8.85],[-72.8,9.11],[-73.01,9.24],[-73.19,9.19],[-73.37,9.19],[-73.22,9.44],[-73.06,9.67],[-72.97,10.03],[-72.87,10.49],[-72.74,10.73],[-72.57,10.98],[-72.25,11.2],[-72.01,11.6],[-71.72,11.73],[-71.53,11.77],[-71.35,11.85],[-71.49,11.72],[-71.87,11.63],[-71.95,11.41],[-71.83,11.19],[-71.64,11.01],[-71.6,10.73],[-71.66,10.44],[-71.88,10.17],[-72.11,9.82],[-71.99,9.64],[-71.87,9.43],[-71.78,9.25],[-71.69,9.07],[-71.3,9.13],[-71.08,9.35],[-71.05,9.71],[-71.21,10.01],[-71.39,10.26],[-71.46,10.47],[-71.55,10.78],[-71.47,10.96],[-71.26,11],[-70.82,11.21],[-70.54,11.26],[-70.23,11.37],[-70.1,11.52],[-69.89,11.44],[-69.82,11.67],[-70.19,11.62],[-70.29,11.89],[-70.2,12.1],[-70,12.18],[-69.86,12.05],[-69.81,11.84],[-69.71,11.56],[-69.53,11.5],[-69.23,11.52],[-69.05,11.46],[-68.83,11.43],[-68.61,11.31],[-68.4,11.16],[-68.32,10.95],[-68.3,10.69],[-68.14,10.49],[-67.87,10.47],[-67.58,10.52],[-67.13,10.57],[-66.25,10.63],[-66.09,10.52],[-65.85,10.26],[-65.66,10.23],[-65.49,10.16],[-65.13,10.07],[-64.94,10.1],[-64.19,10.46],[-63.83,10.45],[-64.16,10.58],[-63.87,10.66],[-63.5,10.64],[-63.19,10.71],[-62.95,10.71],[-62.7,10.75],[-62.24,10.7],[-61.88,10.74],[-62.04,10.65],[-62.23,10.63],[-62.69,10.56],[-62.91,10.53],[-62.78,10.4],[-62.66,10.2],[-62.4,9.92],[-62.22,9.88],[-62.02,9.95],[-61.84,9.78],[-61.74,9.63],[-61.77,9.81],[-61.59,9.89],[-61.31,9.63],[-61.01,9.56],[-60.79,9.36],[-60.97,9.22],[-61.05,9.03],[-61.12,8.84],[-61.25,8.6],[-61.62,8.6],[-61.44,8.51],[-61.2,8.49],[-60.86,8.58],[-60.48,8.55],[-60.17,8.62]]},{"n":"Uruguay","r":[[-53.37,-33.74],[-53.53,-34.02],[-53.74,-34.25],[-54.01,-34.52],[-54.17,-34.67],[-54.37,-34.73],[-54.9,-34.93],[-55.1,-34.89],[-55.37,-34.81],[-55.67,-34.77],[-55.86,-34.81],[-56.12,-34.91],[-56.39,-34.86],[-56.85,-34.68],[-57.17,-34.45],[-57.54,-34.45],[-57.83,-34.48],[-57.96,-34.31],[-58.21,-34.11],[-58.4,-33.91],[-58.44,-33.72],[-58.41,-33.51],[-58.35,-33.26],[-58.22,-33.13],[-58.09,-32.97],[-58.13,-32.76],[-58.16,-32.57],[-58.12,-32.32],[-58.18,-32.12],[-58.19,-31.92],[-58.04,-31.77],[-57.99,-31.58],[-57.95,-31.3],[-57.87,-31.11],[-57.83,-30.92],[-57.82,-30.71],[-57.83,-30.5],[-57.65,-30.29],[-57.38,-30.28],[-57.19,-30.26],[-57.03,-30.11],[-56.83,-30.11],[-56.41,-30.45],[-56.18,-30.63],[-56.04,-30.78],[-56.02,-30.99],[-55.81,-31.04],[-55.67,-30.92],[-55.45,-30.96],[-55.31,-31.14],[-55.17,-31.28],[-54.9,-31.39],[-54.59,-31.49],[-54.37,-31.75],[-54.22,-31.86],[-53.98,-31.93],[-53.8,-32.04],[-53.7,-32.19],[-53.6,-32.4],[-53.36,-32.58],[-53.16,-32.68],[-53.31,-32.93],[-53.48,-33.07],[-53.53,-33.5],[-53.52,-33.68]]},{"n":"Falkland Is.","r":[[-58.85,-51.27],[-58.51,-51.31],[-58.47,-51.51],[-58.27,-51.57],[-58.21,-51.4],[-57.98,-51.39],[-57.81,-51.52],[-57.84,-51.71],[-58.15,-51.77],[-58.34,-51.86],[-58.68,-51.94],[-59.13,-52.01],[-59.16,-52.2],[-59.34,-52.2],[-59.53,-52.24],[-59.65,-52.08],[-59.31,-51.78],[-59.1,-51.7],[-59.1,-51.49],[-58.89,-51.36]]},{"n":"Falkland Is.","r":[[-60.29,-51.46],[-60.01,-51.41],[-59.79,-51.45],[-59.49,-51.4],[-59.27,-51.43],[-59.44,-51.59],[-59.72,-51.81],[-59.92,-51.97],[-60.13,-51.99],[-60.35,-52.14],[-60.69,-52.19],[-60.96,-52.06],[-60.76,-51.95],[-60.45,-51.88],[-60.24,-51.77],[-60.5,-51.76],[-60.28,-51.66],[-60.51,-51.49],[-60.29,-51.46]]},{"n":"Suriname","r":[[-54.16,5.36],[-54.33,5.19],[-54.45,5.01],[-54.47,4.75],[-54.45,4.48],[-54.39,4.24],[-54.35,4.05],[-54.25,3.9],[-54.11,3.77],[-54.01,3.62],[-54.06,3.35],[-54.19,3.18],[-54.17,2.99],[-54.26,2.71],[-54.4,2.46],[-54.54,2.34],[-54.72,2.44],[-54.93,2.5],[-55.11,2.54],[-55.29,2.5],[-55.66,2.42],[-55.89,2.49],[-56.04,2.37],[-56.02,2.16],[-55.92,1.98],[-56.23,1.89],[-56.45,1.93],[-56.63,2.02],[-56.82,2.23],[-56.93,2.39],[-57.02,2.61],[-57.11,2.77],[-57.21,2.96],[-57.25,3.14],[-57.29,3.35],[-57.49,3.35],[-57.66,3.42],[-57.72,3.59],[-57.87,3.79],[-58.03,4],[-58.01,4.24],[-57.93,4.45],[-57.85,4.67],[-57.88,4.88],[-57.71,4.99],[-57.41,5],[-57.27,5.16],[-57.32,5.34],[-57.2,5.55],[-57.13,5.74],[-57.06,5.94],[-56.46,5.94],[-56.23,5.89],[-55.94,5.8],[-55.83,5.96],[-55.65,5.99],[-55.38,5.95],[-55.15,5.99],[-54.83,5.99],[-54.36,5.91],[-54.14,5.86],[-54.05,5.61],[-54.16,5.36]]},{"n":"Peru","r":[[-69.96,-4.24],[-70.18,-4.3],[-70.34,-4.19],[-70.53,-4.17],[-70.72,-4.16],[-70.92,-4.3],[-71.15,-4.39],[-71.44,-4.44],[-71.67,-4.49],[-71.94,-4.55],[-72.26,-4.75],[-72.47,-4.9],[-72.7,-5.07],[-72.89,-5.12],[-72.92,-5.3],[-72.96,-5.5],[-73.07,-5.79],[-73.21,-6.03],[-73.17,-6.26],[-73.14,-6.47],[-73.32,-6.58],[-73.5,-6.68],[-73.69,-6.83],[-73.81,-7.08],[-73.72,-7.26],[-73.89,-7.37],[-73.98,-7.54],[-73.82,-7.74],[-73.78,-7.94],[-73.64,-8.07],[-73.57,-8.25],[-73.44,-8.43],[-73.3,-8.65],[-73.12,-8.81],[-72.97,-8.99],[-73.09,-9.27],[-73.21,-9.41],[-73.01,-9.41],[-72.81,-9.41],[-72.6,-9.45],[-72.38,-9.51],[-72.27,-9.69],[-72.17,-9.84],[-71.89,-10.01],[-71.61,-10.01],[-71.34,-9.99],[-71.12,-9.85],[-70.88,-9.67],[-70.67,-9.52],[-70.57,-9.71],[-70.64,-9.97],[-70.64,-10.18],[-70.64,-10.59],[-70.64,-10.84],[-70.45,-11.02],[-70.22,-11.05],[-69.96,-10.93],[-69.67,-10.95],[-69.45,-11.17],[-69.36,-11.33],[-69.26,-11.51],[-69.05,-11.88],[-68.94,-12.07],[-68.82,-12.27],[-68.69,-12.5],[-68.76,-12.69],[-68.94,-12.82],[-68.97,-13.38],[-69.02,-13.59],[-69.02,-13.78],[-68.97,-13.98],[-68.87,-14.17],[-69.01,-14.38],[-69.16,-14.53],[-69.28,-14.75],[-69.37,-14.96],[-69.19,-15.2],[-69.3,-15.4],[-69.42,-15.6],[-69.22,-16.15],[-69.05,-16.22],[-68.85,-16.31],[-69.01,-16.43],[-69.02,-16.64],[-69.2,-16.77],[-69.38,-17],[-69.63,-17.2],[-69.52,-17.39],[-69.59,-17.57],[-69.81,-17.66],[-69.8,-17.9],[-69.84,-18.09],[-70.06,-18.28],[-70.28,-18.32],[-70.49,-18.28],[-70.82,-18.05],[-71.06,-17.88],[-71.34,-17.68],[-71.4,-17.42],[-71.78,-17.2],[-71.97,-17.06],[-72.27,-16.88],[-72.47,-16.71],[-72.79,-16.61],[-72.96,-16.52],[-73.26,-16.39],[-73.73,-16.2],[-74.15,-15.91],[-74.37,-15.83],[-74.55,-15.7],[-75.11,-15.41],[-75.27,-15.18],[-75.53,-14.9],[-75.74,-14.78],[-75.93,-14.63],[-76.14,-14.32],[-76.29,-14.13],[-76.3,-13.95],[-76.18,-13.52],[-76.43,-13.11],[-76.56,-12.82],[-76.76,-12.53],[-76.83,-12.35],[-77,-12.22],[-77.15,-12.06],[-77.22,-11.66],[-77.63,-11.29],[-77.67,-11.02],[-77.74,-10.84],[-78.09,-10.26],[-78.19,-10.09],[-78.28,-9.81],[-78.45,-9.37],[-78.58,-9.16],[-78.67,-8.97],[-78.76,-8.74],[-78.93,-8.41],[-79.01,-8.21],[-79.16,-8.05],[-79.31,-7.92],[-79.59,-7.42],[-79.76,-7.07],[-79.9,-6.9],[-80.11,-6.65],[-80.81,-6.28],[-81.06,-6.13],[-81.18,-5.94],[-80.99,-5.86],[-80.88,-5.63],[-81.17,-5.17],[-81.19,-4.88],[-81.34,-4.67],[-81.28,-4.32],[-80.89,-3.88],[-80.65,-3.64],[-80.5,-3.5],[-80.33,-3.39],[-80.24,-3.58],[-80.22,-3.79],[-80.3,-4],[-80.49,-4.01],[-80.46,-4.21],[-80.49,-4.39],[-80.29,-4.42],[-80.14,-4.3],[-79.96,-4.39],[-79.8,-4.48],[-79.58,-4.5],[-79.5,-4.67],[-79.4,-4.84],[-79.19,-4.96],[-78.99,-4.91],[-78.91,-4.71],[-78.74,-4.59],[-78.66,-4.42],[-78.6,-4.16],[-78.51,-3.95],[-78.42,-3.78],[-78.4,-3.59],[-78.35,-3.4],[-78.19,-3.49],[-78.13,-3.28],[-77.94,-3.05],[-77.66,-2.91],[-77.36,-2.81],[-77.16,-2.74],[-76.88,-2.64],[-76.68,-2.56],[-76.5,-2.43],[-76.24,-2.24],[-76.09,-2.13],[-75.89,-1.89],[-75.74,-1.73],[-75.57,-1.53],[-75.51,-1.32],[-75.45,-1.07],[-75.27,-0.97],[-75.28,-0.71],[-75.33,-0.51],[-75.47,-0.32],[-75.63,-0.16],[-75.4,-0.15],[-75.22,-0.04],[-75,-0.16],[-74.8,-0.2],[-74.62,-0.37],[-74.46,-0.52],[-74.37,-0.69],[-74.28,-0.93],[-74.05,-1.03],[-73.86,-1.2],[-73.67,-1.25],[-73.52,-1.45],[-73.53,-1.64],[-73.35,-1.78],[-73.18,-1.88],[-73.13,-2.08],[-73.15,-2.28],[-72.94,-2.39],[-72.72,-2.39],[-72.5,-2.4],[-72.3,-2.41],[-72.05,-2.32],[-71.87,-2.23],[-71.67,-2.18],[-71.49,-2.28],[-71.3,-2.33],[-71.11,-2.25],[-70.92,-2.22],[-70.71,-2.34],[-70.52,-2.45],[-70.3,-2.55],[-70.09,-2.66],[-70.15,-2.86],[-70.29,-3.09],[-70.42,-3.29],[-70.62,-3.61],[-70.74,-3.78],[-70.53,-3.87],[-70.34,-3.82],[-70.2,-4],[-70.02,-4.16]]},{"n":"Paraguay","r":[[-58.16,-20.16],[-58.09,-20.33],[-58.01,-20.52],[-57.92,-20.69],[-57.9,-20.87],[-57.83,-21.13],[-57.89,-21.3],[-57.94,-21.49],[-57.92,-21.7],[-57.93,-21.91],[-57.96,-22.11],[-57.76,-22.11],[-57.57,-22.18],[-57.39,-22.2],[-57.14,-22.22],[-56.94,-22.27],[-56.7,-22.23],[-56.52,-22.1],[-56.35,-22.18],[-56.19,-22.28],[-55.99,-22.28],[-55.8,-22.35],[-55.71,-22.59],[-55.65,-22.81],[-55.62,-23.03],[-55.55,-23.25],[-55.54,-23.46],[-55.46,-23.69],[-55.44,-23.87],[-55.29,-24],[-55.08,-24],[-54.82,-23.89],[-54.63,-23.81],[-54.44,-23.9],[-54.24,-24.05],[-54.28,-24.31],[-54.31,-24.53],[-54.41,-24.87],[-54.45,-25.07],[-54.61,-25.43],[-54.63,-26.01],[-54.68,-26.31],[-54.75,-26.53],[-54.89,-26.67],[-55.01,-26.81],[-55.21,-26.96],[-55.43,-27.01],[-55.56,-27.15],[-55.63,-27.36],[-55.86,-27.36],[-56.07,-27.31],[-56.24,-27.37],[-56.37,-27.54],[-56.61,-27.47],[-56.81,-27.49],[-57.11,-27.47],[-57.39,-27.43],[-57.81,-27.32],[-58.17,-27.27],[-58.6,-27.31],[-58.62,-27.13],[-58.48,-26.97],[-58.32,-26.86],[-58.24,-26.68],[-58.2,-26.48],[-58.15,-26.26],[-57.94,-26.05],[-57.78,-25.78],[-57.63,-25.6],[-57.59,-25.41],[-57.82,-25.14],[-58.14,-24.98],[-58.37,-24.96],[-58.52,-24.84],[-58.73,-24.79],[-59.19,-24.56],[-59.37,-24.45],[-59.61,-24.27],[-59.89,-24.09],[-60.11,-24.01],[-60.5,-23.96],[-60.84,-23.86],[-61.03,-23.75],[-61.21,-23.56],[-61.4,-23.46],[-61.57,-23.32],[-61.8,-23.18],[-62.07,-22.87],[-62.21,-22.61],[-62.37,-22.44],[-62.54,-22.35],[-62.63,-22.18],[-62.57,-21.99],[-62.48,-21.7],[-62.39,-21.41],[-62.28,-21.07],[-62.28,-20.82],[-62.28,-20.56],[-62.12,-20.35],[-62.01,-20.2],[-61.82,-19.81],[-61.51,-19.61],[-61.09,-19.52],[-60.89,-19.48],[-60.45,-19.39],[-60.01,-19.3],[-59.54,-19.29],[-59.09,-19.29],[-58.74,-19.49],[-58.47,-19.65],[-58.18,-19.82],[-58.14,-20]]},{"n":"Panama","r":[[-77.37,8.66],[-77.48,8.5],[-77.38,8.35],[-77.28,8.19],[-77.2,7.97],[-77.34,7.84],[-77.54,7.57],[-77.7,7.69],[-77.77,7.48],[-77.9,7.23],[-78.17,7.54],[-78.38,7.9],[-78.32,8.07],[-78.28,8.25],[-78.14,8.39],[-77.95,8.23],[-77.76,8.13],[-78.01,8.32],[-78.1,8.5],[-78.35,8.46],[-78.51,8.63],[-78.67,8.74],[-78.85,8.84],[-79.09,9],[-79.44,9.01],[-79.69,8.85],[-79.81,8.64],[-80.12,8.35],[-80.37,8.29],[-80.47,8.14],[-80.26,7.85],[-80.07,7.67],[-80.01,7.5],[-80.29,7.43],[-80.44,7.27],[-80.67,7.23],[-80.9,7.28],[-81.04,7.71],[-81.06,7.9],[-81.2,7.67],[-81.5,7.72],[-81.68,8.02],[-81.86,8.17],[-82.1,8.22],[-82.36,8.27],[-82.68,8.32],[-82.87,8.25],[-82.88,8.07],[-82.95,8.26],[-82.86,8.45],[-82.86,8.64],[-82.81,8.86],[-82.88,9.06],[-82.94,9.25],[-82.94,9.45],[-82.8,9.59],[-82.61,9.52],[-82.37,9.43],[-82.34,9.21],[-82.24,9.03],[-82.08,8.93],[-81.9,8.96],[-81.71,9.02],[-81.55,8.83],[-81.36,8.78],[-81.06,8.81],[-80.84,8.89],[-80.68,9.02],[-80.13,9.21],[-79.98,9.34],[-79.72,9.48],[-79.58,9.6],[-79.35,9.57],[-79.11,9.54],[-78.93,9.43],[-78.7,9.43],[-78.5,9.41],[-78.08,9.24],[-77.83,9.07],[-77.7,8.89],[-77.37,8.66]]},{"n":"Guyana","r":[[-60.74,5.2],[-60.95,5.44],[-61.17,5.67],[-61.38,5.91],[-61.22,6.13],[-61.15,6.39],[-61.2,6.59],[-61.01,6.73],[-60.82,6.79],[-60.59,6.86],[-60.4,6.94],[-60.32,7.13],[-60.52,7.14],[-60.6,7.32],[-60.72,7.5],[-60.61,7.65],[-60.51,7.81],[-60.28,7.92],[-60.03,8.05],[-59.85,8.25],[-60.02,8.55],[-59.84,8.37],[-59.48,8.25],[-59.2,8.07],[-58.81,7.74],[-58.63,7.55],[-58.51,7.4],[-58.48,7.04],[-58.58,6.84],[-58.61,6.5],[-58.5,6.73],[-58.3,6.88],[-58.07,6.82],[-57.79,6.6],[-57.61,6.45],[-57.34,6.27],[-57.19,6.1],[-57.17,5.89],[-57.21,5.56],[-57.29,5.37],[-57.21,5.19],[-57.33,5.02],[-57.57,5],[-57.75,4.96],[-57.92,4.82],[-57.88,4.58],[-57.95,4.35],[-58.06,4.17],[-57.91,3.86],[-57.83,3.68],[-57.65,3.52],[-57.55,3.35],[-57.3,3.38],[-57.28,3.16],[-57.21,2.96],[-57.12,2.77],[-57.02,2.61],[-56.93,2.39],[-56.82,2.23],[-56.71,2.04],[-56.52,1.97],[-56.69,1.91],[-56.97,1.92],[-57.19,1.98],[-57.37,1.94],[-57.5,1.77],[-57.69,1.71],[-57.87,1.67],[-58.01,1.54],[-58.23,1.56],[-58.47,1.47],[-58.51,1.29],[-58.69,1.28],[-58.86,1.2],[-59.1,1.34],[-59.32,1.46],[-59.48,1.63],[-59.67,1.75],[-59.75,1.96],[-59.76,2.27],[-59.96,2.59],[-60,2.77],[-59.97,2.99],[-59.87,3.28],[-59.83,3.46],[-59.73,3.67],[-59.6,3.82],[-59.62,4.02],[-59.72,4.19],[-59.7,4.38],[-59.91,4.48],[-60.11,4.51],[-60.03,4.74],[-60,4.99],[-60.1,5.19],[-60.33,5.2],[-60.58,5.19]]},{"n":"France","r":[[-54.62,2.33],[-54.4,2.46],[-54.26,2.71],[-54.19,2.88],[-54.2,3.14],[-54.06,3.35],[-54.01,3.53],[-54.08,3.71],[-54.25,3.9],[-54.35,4.05],[-54.39,4.24],[-54.44,4.43],[-54.44,4.69],[-54.47,4.92],[-54.33,5.19],[-54.16,5.36],[-53.99,5.68],[-53.46,5.56],[-53.27,5.54],[-52.9,5.43],[-52.76,5.27],[-52.45,5.02],[-52.29,4.88],[-52.06,4.72],[-51.96,4.51],[-51.83,4.64],[-51.7,4.29],[-51.66,4.1],[-51.81,3.93],[-51.93,3.78],[-52.12,3.45],[-52.23,3.27],[-52.36,3.12],[-52.42,2.9],[-52.56,2.65],[-52.65,2.43],[-52.87,2.27],[-53.08,2.2],[-53.29,2.3],[-53.51,2.25],[-53.74,2.31],[-53.94,2.23],[-54.13,2.12],[-54.43,2.21],[-54.59,2.31]]},{"n":"Ecuador","r":[[-75.29,-0.11],[-75.48,-0.16],[-75.43,-0.41],[-75.26,-0.55],[-75.25,-0.95],[-75.45,-1.07],[-75.51,-1.32],[-75.57,-1.53],[-75.74,-1.73],[-75.89,-1.89],[-76.09,-2.13],[-76.24,-2.24],[-76.5,-2.43],[-76.68,-2.56],[-76.88,-2.64],[-77.16,-2.74],[-77.36,-2.81],[-77.66,-2.91],[-77.86,-2.98],[-78.07,-3.21],[-78.19,-3.38],[-78.4,-3.59],[-78.42,-3.78],[-78.51,-3.95],[-78.6,-4.16],[-78.68,-4.33],[-78.67,-4.52],[-78.86,-4.67],[-78.92,-4.86],[-79.08,-4.99],[-79.27,-4.96],[-79.45,-4.77],[-79.52,-4.54],[-79.71,-4.47],[-79.96,-4.39],[-80.14,-4.3],[-80.29,-4.42],[-80.48,-4.43],[-80.35,-4.21],[-80.51,-4.07],[-80.3,-4],[-80.22,-3.79],[-80.22,-3.61],[-80.27,-3.42],[-80.1,-3.27],[-79.92,-3.09],[-79.82,-2.78],[-79.73,-2.58],[-79.82,-2.36],[-79.84,-2.17],[-79.88,-2.42],[-79.99,-2.58],[-80.01,-2.35],[-80.13,-2.53],[-80.29,-2.71],[-80.69,-2.4],[-80.93,-2.27],[-80.77,-2.08],[-80.76,-1.82],[-80.83,-1.63],[-80.8,-1.38],[-80.9,-1.08],[-80.62,-0.9],[-80.51,-0.68],[-80.28,-0.62],[-80.47,-0.44],[-80.32,-0.17],[-80.14,-0.01],[-80.05,0.16],[-80.02,0.41],[-80.06,0.59],[-80.09,0.79],[-79.9,0.86],[-79.74,0.98],[-79.47,1.06],[-79.23,1.1],[-78.9,1.21],[-78.86,1.46],[-78.68,1.28],[-78.51,1.2],[-78.31,1.05],[-78.04,0.9],[-77.83,0.83],[-77.65,0.72],[-77.48,0.65],[-77.42,0.42],[-77.16,0.35],[-76.92,0.27],[-76.74,0.25],[-76.5,0.23],[-76.39,0.41],[-76.07,0.35],[-75.88,0.15],[-75.62,0.06],[-75.47,-0.04],[-75.29,-0.11]]},{"n":"Colombia","r":[[-71.32,11.86],[-71.53,11.77],[-71.72,11.73],[-71.96,11.67],[-72.25,11.2],[-72.45,11.11],[-72.69,10.84],[-72.87,10.49],[-72.94,10.2],[-73.01,9.79],[-73.14,9.55],[-73.29,9.32],[-73.14,9.22],[-72.96,9.14],[-72.73,8.85],[-72.66,8.63],[-72.52,8.49],[-72.39,8.29],[-72.36,8.09],[-72.46,7.81],[-72.48,7.61],[-72.39,7.42],[-72.21,7.37],[-72.09,7.1],[-71.89,6.99],[-71.62,7.03],[-71.22,6.98],[-71.01,6.99],[-70.81,7.08],[-70.54,7.04],[-70.27,6.95],[-70.09,6.94],[-69.9,6.7],[-69.74,6.5],[-69.59,6.32],[-69.44,6.14],[-69.19,6.11],[-68.94,6.2],[-68.74,6.16],[-68.47,6.16],[-68.14,6.2],[-67.94,6.24],[-67.73,6.28],[-67.48,6.18],[-67.47,5.93],[-67.63,5.71],[-67.69,5.45],[-67.83,5.27],[-67.82,4.93],[-67.86,4.67],[-67.82,4.46],[-67.8,4.28],[-67.73,4.09],[-67.66,3.86],[-67.5,3.69],[-67.35,3.46],[-67.51,3.19],[-67.83,2.89],[-67.67,2.8],[-67.53,2.68],[-67.39,2.56],[-67.25,2.43],[-67.16,2.14],[-67.09,1.94],[-66.99,1.68],[-66.93,1.46],[-66.88,1.22],[-67.07,1.18],[-67.09,1.4],[-67.09,1.62],[-67.21,1.84],[-67.32,2.03],[-67.5,2.11],[-67.71,1.92],[-67.88,1.76],[-68.08,1.86],[-68.24,1.72],[-68.44,1.72],[-68.68,1.72],[-68.91,1.72],[-69.12,1.72],[-69.32,1.72],[-69.54,1.77],[-69.74,1.73],[-69.85,1.54],[-69.85,1.31],[-69.85,1.06],[-69.62,1.07],[-69.44,1.04],[-69.26,1.02],[-69.16,0.86],[-69.15,0.66],[-69.36,0.65],[-69.53,0.72],[-69.72,0.65],[-69.93,0.59],[-70.06,0.45],[-70.07,0.19],[-70.07,-0.14],[-69.92,-0.32],[-69.75,-0.45],[-69.6,-0.6],[-69.58,-0.8],[-69.49,-0.97],[-69.41,-1.15],[-69.44,-1.42],[-69.48,-1.62],[-69.55,-2.02],[-69.6,-2.31],[-69.67,-2.67],[-69.73,-3.02],[-69.8,-3.36],[-69.85,-3.66],[-69.91,-4],[-69.95,-4.2],[-70.17,-4.05],[-70.24,-3.88],[-70.42,-3.85],[-70.71,-3.79],[-70.62,-3.61],[-70.42,-3.29],[-70.29,-3.09],[-70.15,-2.86],[-70.09,-2.66],[-70.3,-2.55],[-70.52,-2.45],[-70.71,-2.34],[-70.92,-2.22],[-71.11,-2.25],[-71.3,-2.33],[-71.49,-2.28],[-71.67,-2.18],[-71.87,-2.23],[-72.05,-2.32],[-72.22,-2.4],[-72.5,-2.4],[-72.72,-2.39],[-72.94,-2.39],[-73.15,-2.28],[-73.13,-2.08],[-73.18,-1.88],[-73.35,-1.78],[-73.53,-1.64],[-73.52,-1.45],[-73.67,-1.25],[-73.86,-1.2],[-74.05,-1.03],[-74.25,-0.97],[-74.35,-0.77],[-74.42,-0.58],[-74.55,-0.43],[-74.76,-0.3],[-74.94,-0.19],[-75.14,-0.05],[-75.47,-0.04],[-75.62,0.06],[-75.88,0.15],[-76.03,0.31],[-76.27,0.44],[-76.42,0.3],[-76.6,0.24],[-76.83,0.25],[-77.11,0.35],[-77.29,0.36],[-77.47,0.64],[-77.65,0.72],[-77.83,0.83],[-78.04,0.9],[-78.31,1.05],[-78.51,1.2],[-78.68,1.28],[-78.83,1.43],[-79.03,1.62],[-78.79,1.85],[-78.58,1.77],[-78.63,2.06],[-78.62,2.31],[-78.46,2.47],[-78.12,2.49],[-77.93,2.63],[-77.78,2.79],[-77.7,3.01],[-77.52,3.16],[-77.42,3.34],[-77.24,3.59],[-77.08,3.91],[-77.26,3.89],[-77.43,4.06],[-77.41,4.25],[-77.33,4.47],[-77.29,4.72],[-77.37,5.08],[-77.37,5.32],[-77.54,5.54],[-77.32,5.68],[-77.34,6],[-77.47,6.18],[-77.36,6.5],[-77.44,6.69],[-77.6,6.84],[-77.8,7.14],[-77.83,7.44],[-77.77,7.67],[-77.62,7.56],[-77.35,7.71],[-77.28,7.91],[-77.28,8.19],[-77.38,8.35],[-77.48,8.5],[-77.37,8.66],[-77.26,8.49],[-76.99,8.25],[-76.85,8.09],[-76.77,8.31],[-76.87,8.51],[-76.69,8.69],[-76.28,8.99],[-76.14,9.27],[-75.9,9.43],[-75.64,9.45],[-75.63,9.66],[-75.64,9.84],[-75.6,10.12],[-75.55,10.33],[-75.49,10.53],[-75.28,10.73],[-75.12,10.87],[-74.92,11.06],[-74.45,10.99],[-74.46,10.79],[-74.3,10.95],[-74.2,11.27],[-73.91,11.31],[-73.68,11.27],[-73.31,11.3],[-72.72,11.71],[-72.45,11.8],[-72.28,11.89],[-72.16,12.06],[-72.06,12.24],[-71.71,12.42],[-71.49,12.43],[-71.26,12.33],[-71.16,12.16],[-71.28,11.92]]},{"n":"Chile","r":[[-70.42,-18.35],[-70.18,-18.32],[-69.93,-18.21],[-69.8,-17.99],[-69.84,-17.78],[-69.68,-17.65],[-69.51,-17.51],[-69.36,-17.77],[-69.28,-17.97],[-69.09,-18.05],[-69.09,-18.28],[-69.04,-18.55],[-68.98,-18.81],[-68.93,-19.03],[-68.76,-19.16],[-68.62,-19.3],[-68.47,-19.41],[-68.58,-19.56],[-68.7,-19.72],[-68.58,-19.86],[-68.6,-20.05],[-68.73,-20.23],[-68.76,-20.42],[-68.5,-20.61],[-68.57,-20.85],[-68.31,-21.13],[-68.2,-21.3],[-68.19,-21.62],[-68.1,-21.86],[-67.99,-22.06],[-67.95,-22.28],[-67.88,-22.49],[-67.89,-22.73],[-67.79,-22.88],[-67.58,-22.89],[-67.36,-22.86],[-67.01,-23],[-67.09,-23.24],[-67.22,-23.63],[-67.32,-23.94],[-67.57,-24.12],[-67.89,-24.24],[-68.25,-24.39],[-68.42,-24.54],[-68.56,-24.75],[-68.47,-24.92],[-68.38,-25.09],[-68.54,-25.24],[-68.59,-25.42],[-68.54,-25.65],[-68.43,-26.07],[-68.53,-26.28],[-68.59,-26.47],[-68.49,-26.67],[-68.37,-26.81],[-68.34,-27.03],[-68.54,-27.08],[-68.77,-27.12],[-68.94,-27.41],[-69.04,-27.57],[-69.12,-27.74],[-69.17,-27.92],[-69.34,-28.07],[-69.49,-28.2],[-69.66,-28.41],[-69.73,-28.64],[-69.81,-29.05],[-70,-29.25],[-69.98,-29.55],[-69.93,-29.77],[-69.95,-30.02],[-69.84,-30.17],[-69.96,-30.36],[-70.15,-30.36],[-70.27,-30.68],[-70.35,-30.9],[-70.39,-31.12],[-70.56,-31.32],[-70.58,-31.57],[-70.45,-31.84],[-70.28,-31.92],[-70.34,-32.18],[-70.23,-32.43],[-70.18,-32.63],[-70.12,-32.81],[-70.09,-33.03],[-70.02,-33.27],[-69.82,-33.28],[-69.84,-33.47],[-69.89,-33.73],[-69.88,-33.93],[-69.86,-34.18],[-70.05,-34.3],[-70.14,-34.49],[-70.25,-34.67],[-70.31,-34.85],[-70.39,-35.15],[-70.56,-35.25],[-70.46,-35.45],[-70.38,-35.77],[-70.4,-35.97],[-70.56,-36.15],[-70.72,-36.28],[-70.85,-36.41],[-71.06,-36.52],[-71.16,-36.76],[-71.12,-37.06],[-71.2,-37.3],[-71.16,-37.56],[-71.17,-37.76],[-71.03,-38.04],[-71,-38.31],[-70.9,-38.5],[-70.95,-38.74],[-71.2,-38.81],[-71.4,-38.93],[-71.41,-39.21],[-71.47,-39.4],[-71.54,-39.6],[-71.72,-39.64],[-71.67,-39.83],[-71.66,-40.02],[-71.82,-40.18],[-71.7,-40.34],[-71.84,-40.52],[-71.93,-40.69],[-71.87,-40.89],[-71.89,-41.29],[-71.87,-41.56],[-71.84,-41.77],[-71.77,-41.97],[-71.86,-42.15],[-72.06,-42.21],[-72.05,-42.47],[-72.13,-42.65],[-72.15,-42.99],[-71.9,-43.15],[-71.76,-43.3],[-71.91,-43.44],[-71.75,-43.59],[-71.71,-43.86],[-71.77,-44.07],[-71.83,-44.24],[-71.33,-44.43],[-71.15,-44.49],[-71.26,-44.76],[-71.46,-44.75],[-71.65,-44.77],[-71.96,-44.79],[-71.81,-44.93],[-71.6,-44.98],[-71.44,-45.17],[-71.35,-45.33],[-71.51,-45.51],[-71.69,-45.53],[-71.77,-45.72],[-71.68,-45.88],[-71.81,-46.1],[-71.78,-46.28],[-71.7,-46.58],[-71.85,-46.79],[-71.96,-46.94],[-71.9,-47.14],[-72.1,-47.34],[-72.28,-47.45],[-72.41,-47.69],[-72.52,-47.88],[-72.33,-48.11],[-72.36,-48.37],[-72.58,-48.48],[-72.59,-48.66],[-72.65,-48.84],[-72.87,-48.94],[-73.09,-49.1],[-73.14,-49.3],[-73.46,-49.31],[-73.58,-49.58],[-73.47,-49.79],[-73.51,-50.03],[-73.38,-50.23],[-73.27,-50.47],[-73.18,-50.67],[-72.96,-50.7],[-72.62,-50.65],[-72.39,-50.64],[-72.28,-50.91],[-72.38,-51.1],[-72.3,-51.3],[-72.37,-51.47],[-72.27,-51.69],[-72.03,-51.82],[-71.92,-51.99],[-71.72,-51.99],[-71.42,-51.99],[-70.94,-52],[-70.48,-52],[-69.96,-52.01],[-69.71,-52.08],[-69.49,-52.14],[-69.21,-52.14],[-68.92,-52.21],[-68.72,-52.25],[-68.46,-52.29],[-69.01,-52.26],[-69.24,-52.21],[-69.45,-52.27],[-69.56,-52.42],[-69.76,-52.5],[-70.39,-52.66],[-70.68,-52.71],[-70.84,-52.89],[-70.95,-53.23],[-70.98,-53.45],[-70.99,-53.78],[-71.3,-53.88],[-71.69,-53.8],[-71.87,-53.72],[-72.1,-53.67],[-72.38,-53.47],[-72.3,-53.25],[-72.08,-53.25],[-71.85,-53.29],[-71.9,-53.5],[-71.74,-53.23],[-71.4,-53.11],[-71.18,-52.92],[-71.39,-52.76],[-71.9,-53],[-72.13,-53.06],[-72.46,-53.25],[-72.55,-53.46],[-72.73,-53.42],[-73,-53.29],[-72.92,-53.12],[-72.91,-52.94],[-72.73,-52.76],[-72.45,-52.81],[-72.12,-52.65],[-71.8,-52.68],[-71.59,-52.66],[-71.81,-52.54],[-72.23,-52.52],[-72.44,-52.63],[-72.64,-52.53],[-72.8,-52.71],[-73.02,-52.89],[-73.12,-53.07],[-73.34,-53.06],[-73.51,-52.9],[-73.35,-52.75],[-73.14,-52.6],[-73.38,-52.6],[-73.59,-52.69],[-73.91,-52.69],[-74,-52.51],[-74.15,-52.38],[-74.24,-52.2],[-74.04,-52.16],[-73.83,-52.23],[-73.68,-52.08],[-73.46,-52.15],[-73.26,-52.16],[-72.94,-52.05],[-72.79,-51.95],[-72.65,-52.1],[-72.69,-52.33],[-72.52,-52.25],[-72.61,-52.04],[-72.5,-51.85],[-72.76,-51.57],[-73.13,-51.44],[-72.79,-51.61],[-72.58,-51.74],[-72.93,-51.86],[-73.19,-51.99],[-73.38,-52.07],[-73.58,-51.96],[-73.75,-51.79],[-73.97,-51.78],[-74.15,-51.71],[-73.93,-51.62],[-73.9,-51.33],[-74.12,-51.2],[-74.33,-51.2],[-74.51,-51.15],[-74.69,-51.09],[-74.98,-50.88],[-75.09,-50.68],[-74.84,-50.68],[-74.65,-50.62],[-74.77,-50.47],[-74.57,-50.38],[-74.36,-50.49],[-74.19,-50.78],[-73.85,-50.94],[-73.74,-50.7],[-73.65,-50.49],[-73.89,-50.78],[-74.1,-50.72],[-74.18,-50.49],[-73.95,-50.51],[-74.31,-50.4],[-74.52,-50.27],[-74.43,-50.07],[-74.02,-50.02],[-74.17,-49.91],[-74.32,-49.78],[-74.29,-49.6],[-74.1,-49.56],[-73.89,-49.62],[-74.09,-49.43],[-74.02,-49.24],[-73.99,-49.06],[-74.14,-49.25],[-74.22,-49.5],[-74.37,-49.4],[-74.38,-49.05],[-74.38,-48.79],[-74.34,-48.6],[-74.18,-48.49],[-74.48,-48.46],[-74.58,-48.27],[-74.58,-48],[-74.4,-48.01],[-73.85,-48.04],[-73.53,-48.2],[-73.57,-48.02],[-73.72,-47.66],[-73.85,-47.87],[-74.08,-47.95],[-74.35,-47.94],[-74.57,-47.77],[-74.53,-47.57],[-74.32,-47.67],[-74.13,-47.59],[-74.32,-47.53],[-74.48,-47.43],[-74.22,-47.21],[-74.15,-46.97],[-74.31,-46.79],[-74.49,-46.84],[-74.69,-46.86],[-75,-46.74],[-74.98,-46.51],[-75.15,-46.6],[-75.34,-46.65],[-75.54,-46.7],[-75.39,-46.86],[-75.63,-46.86],[-75.66,-46.61],[-75.44,-46.48],[-75.25,-46.37],[-75.07,-46.23],[-75.07,-46.01],[-74.76,-45.82],[-74.46,-45.84],[-74.16,-45.77],[-74.1,-45.6],[-74.04,-45.42],[-73.82,-45.45],[-73.96,-45.84],[-74.02,-46.06],[-74.36,-46.21],[-74.09,-46.22],[-73.93,-46.05],[-73.88,-45.85],[-73.69,-45.86],[-73.71,-46.07],[-73.81,-46.38],[-73.95,-46.53],[-73.77,-46.5],[-73.66,-46.3],[-73.63,-45.99],[-73.59,-45.78],[-73.76,-45.7],[-73.73,-45.48],[-73.55,-45.48],[-73.38,-45.38],[-73.2,-45.35],[-72.98,-45.45],[-73.23,-45.26],[-73.45,-45.24],[-73.36,-44.98],[-73.08,-44.92],[-72.74,-44.73],[-72.66,-44.44],[-73,-44.29],[-73.27,-44.17],[-73.22,-43.9],[-73,-43.63],[-73.1,-43.46],[-72.94,-43.21],[-72.76,-43.04],[-72.84,-42.81],[-72.77,-42.51],[-72.78,-42.3],[-72.63,-42.2],[-72.43,-42.43],[-72.46,-42.21],[-72.5,-41.98],[-72.74,-42],[-72.74,-41.8],[-72.48,-41.72],[-72.32,-41.5],[-72.43,-41.65],[-72.67,-41.66],[-72.81,-41.54],[-73.01,-41.54],[-73.17,-41.75],[-73.52,-41.8],[-73.73,-41.74],[-73.62,-41.58],[-73.81,-41.52],[-73.87,-41.32],[-73.96,-41.12],[-73.92,-40.87],[-73.78,-40.47],[-73.74,-40.26],[-73.67,-40.08],[-73.48,-39.85],[-73.25,-39.42],[-73.23,-39.22],[-73.48,-38.62],[-73.53,-38.37],[-73.47,-38.13],[-73.52,-37.91],[-73.66,-37.7],[-73.6,-37.48],[-73.63,-37.26],[-73.37,-37.22],[-73.17,-37.05],[-73.14,-36.8],[-73.01,-36.64],[-72.87,-36.39],[-72.78,-35.98],[-72.59,-35.76],[-72.56,-35.51],[-72.46,-35.34],[-72.22,-35.1],[-72.18,-34.92],[-72.06,-34.62],[-72.03,-34.42],[-72,-34.17],[-71.85,-33.89],[-71.66,-33.65],[-71.7,-33.43],[-71.74,-33.09],[-71.59,-32.97],[-71.45,-32.66],[-71.42,-32.39],[-71.51,-32.21],[-71.53,-31.81],[-71.58,-31.5],[-71.66,-31.17],[-71.65,-30.99],[-71.71,-30.76],[-71.67,-30.33],[-71.4,-30.14],[-71.35,-29.93],[-71.31,-29.65],[-71.33,-29.44],[-71.48,-29.2],[-71.52,-28.93],[-71.38,-28.78],[-71.27,-28.51],[-71.15,-28.06],[-71.09,-27.81],[-70.94,-27.62],[-70.92,-27.31],[-70.81,-26.95],[-70.71,-26.6],[-70.69,-26.42],[-70.66,-26.23],[-70.63,-25.99],[-70.71,-25.78],[-70.63,-25.55],[-70.49,-25.38],[-70.44,-25.17],[-70.56,-24.78],[-70.55,-24.33],[-70.51,-24.13],[-70.51,-23.89],[-70.41,-23.66],[-70.51,-23.48],[-70.59,-23.25],[-70.56,-23.06],[-70.39,-22.97],[-70.26,-22.56],[-70.23,-22.19],[-70.18,-21.98],[-70.13,-21.64],[-70.08,-21.36],[-70.2,-20.73],[-70.2,-20.53],[-70.15,-20.23],[-70.15,-19.81],[-70.2,-19.61],[-70.27,-19.27],[-70.34,-18.83],[-70.34,-18.6],[-70.36,-18.4]]},{"n":"Chile","r":[[-68.63,-52.65],[-68.63,-52.95],[-68.63,-53.24],[-68.64,-53.52],[-68.64,-53.79],[-68.64,-54.05],[-68.64,-54.32],[-68.65,-54.63],[-68.65,-54.85],[-68.85,-54.88],[-69.08,-54.91],[-69.49,-54.86],[-69.72,-54.71],[-69.9,-54.78],[-70.14,-54.82],[-70.5,-54.81],[-70.74,-54.75],[-70.93,-54.71],[-71.23,-54.69],[-71.44,-54.62],[-71.83,-54.63],[-71.8,-54.43],[-71.61,-54.5],[-71.39,-54.4],[-71.16,-54.45],[-70.97,-54.42],[-70.8,-54.33],[-70.7,-54.49],[-70.42,-54.5],[-70.54,-54.3],[-70.76,-54.24],[-70.86,-54],[-70.65,-53.82],[-70.53,-53.63],[-70.44,-53.89],[-70.63,-54],[-70.38,-54.18],[-70.24,-54.35],[-69.99,-54.38],[-69.81,-54.32],[-69.62,-54.36],[-69.42,-54.41],[-69.31,-54.57],[-69.13,-54.46],[-69.99,-54.11],[-70.15,-53.89],[-70.09,-53.72],[-69.69,-53.6],[-69.39,-53.5],[-69.51,-53.34],[-69.76,-53.34],[-70.09,-53.42],[-70.33,-53.38],[-70.46,-53.21],[-70.39,-53.03],[-70.2,-52.99],[-70.3,-52.82],[-70.09,-52.77],[-69.88,-52.8],[-69.66,-52.65],[-69.5,-52.49],[-69.17,-52.67],[-68.79,-52.58]]},{"n":"Chile","r":[[-67.08,-55.15],[-67.26,-55.28],[-67.44,-55.2],[-67.69,-55.24],[-68.07,-55.22],[-68.18,-55.07],[-67.87,-54.93],[-67.42,-54.97],[-67.11,-55.06]]},{"n":"Chile","r":[[-73.77,-43.35],[-73.99,-43.36],[-74.24,-43.32],[-74.37,-43.19],[-74.21,-42.88],[-74.16,-42.59],[-74.17,-42.38],[-74.07,-42.11],[-74.02,-41.89],[-73.73,-41.88],[-73.53,-41.9],[-73.45,-42.17],[-73.53,-42.39],[-73.65,-42.53],[-73.67,-42.71],[-73.51,-42.85],[-73.54,-43.07],[-73.75,-43.16],[-73.77,-43.35]]},{"n":"Chile","r":[[-74.48,-49.15],[-74.48,-49.44],[-74.52,-49.62],[-74.5,-49.86],[-74.7,-50.02],[-74.82,-49.88],[-74.88,-49.69],[-74.8,-49.52],[-74.98,-49.56],[-74.99,-49.75],[-75.17,-49.86],[-75.45,-49.77],[-75.31,-49.49],[-75.47,-49.36],[-75.27,-49.26],[-75.09,-49.27],[-75.18,-49.08],[-74.95,-48.96],[-74.9,-48.73],[-74.65,-48.75],[-74.48,-49.15]]},{"n":"Chile","r":[[-75.51,-48.76],[-75.65,-48.59],[-75.52,-48.33],[-75.57,-48.1],[-75.39,-48.02],[-75.27,-48.22],[-75.16,-48.43],[-75.16,-48.62],[-75.43,-48.72]]},{"n":"Chile","r":[[-74.39,-52.92],[-74.07,-52.96],[-73.88,-53.01],[-73.65,-53.07],[-73.45,-53.14],[-73.3,-53.26],[-73.14,-53.35],[-73.41,-53.32],[-73.6,-53.25],[-73.79,-53.12],[-73.99,-53.08],[-74.24,-53.08],[-74.41,-52.99],[-74.62,-52.83],[-74.42,-52.86]]},{"n":"Chile","r":[[-74.57,-48.59],[-74.92,-48.63],[-75.05,-48.39],[-75.16,-48.23],[-75.24,-48.05],[-74.98,-47.92],[-74.81,-48.08],[-74.66,-48.3],[-74.57,-48.59]]},{"n":"Chile","r":[[-72.92,-53.48],[-72.69,-53.56],[-72.48,-53.59],[-72.3,-53.73],[-72.37,-53.94],[-72.56,-54.07],[-72.79,-54.1],[-72.76,-53.86],[-72.99,-53.86],[-73.12,-54.01],[-73.31,-53.94],[-73.31,-53.73],[-73.58,-53.66],[-73.85,-53.55],[-73.69,-53.43],[-73.45,-53.41],[-73.1,-53.51],[-72.92,-53.48]]},{"n":"Chile","r":[[-74.82,-51.63],[-74.78,-51.82],[-74.54,-51.96],[-74.67,-52.16],[-74.85,-52.27],[-75.02,-52.04],[-75.11,-51.79],[-74.91,-51.74]]},{"n":"Chile","r":[[-69.7,-54.92],[-68.9,-55.02],[-68.65,-54.96],[-68.46,-54.96],[-68.6,-55.13],[-68.38,-55.19],[-68.31,-55.36],[-68.09,-55.48],[-68.23,-55.6],[-68.47,-55.49],[-68.69,-55.45],[-68.87,-55.45],[-68.89,-55.26],[-69.15,-55.18],[-69.36,-55.27],[-69.18,-55.48],[-69.41,-55.44],[-69.61,-55.34],[-69.82,-55.24],[-69.98,-55.15],[-69.89,-54.88],[-69.7,-54.92]]},{"n":"Chile","r":[[-71.39,-54.03],[-71.17,-54.11],[-71.01,-54.25],[-71.3,-54.31],[-71.47,-54.23],[-71.67,-54.23],[-71.95,-54.3],[-72.09,-54.12],[-72.15,-53.94],[-71.7,-53.92],[-71.39,-54.03]]},{"n":"Chile","r":[[-73.73,-44.39],[-73.98,-44.49],[-73.88,-44.73],[-73.79,-44.95],[-73.73,-45.12],[-73.83,-45.28],[-74.01,-45.35],[-74.19,-45.14],[-74.35,-44.91],[-74.5,-44.75],[-74.5,-44.47],[-74.3,-44.4],[-74.1,-44.39],[-74.08,-44.19],[-73.9,-44.14],[-73.7,-44.27]]},{"n":"Chile","r":[[-72.99,-44.78],[-73.23,-44.86],[-73.4,-44.77],[-73.32,-44.53],[-73.26,-44.35],[-73.03,-44.38],[-72.84,-44.46],[-72.9,-44.71]]},{"n":"Chile","r":[[-75.11,-48.84],[-75.26,-49.07],[-75.51,-49.23],[-75.52,-49.01],[-75.3,-48.81],[-75.12,-48.77]]},{"n":"Chile","r":[[-74.56,-51.28],[-74.73,-51.37],[-74.94,-51.43],[-75.15,-51.52],[-75.15,-51.28],[-74.88,-51.28],[-74.61,-51.21]]},{"n":"Chile","r":[[-75.06,-50.3],[-75.25,-50.38],[-75.45,-50.34],[-75.38,-50.17],[-75.21,-50.04],[-75,-50.09],[-74.84,-50.2],[-75.06,-50.3]]},{"n":"Chile","r":[[-74.31,-45.69],[-74.56,-45.72],[-74.56,-45.53],[-74.5,-45.28],[-74.31,-45.17],[-74.31,-45.46],[-74.25,-45.65]]},{"n":"Chile","r":[[-70.99,-54.87],[-70.8,-54.97],[-70.62,-54.95],[-70.42,-54.91],[-70.28,-55.07],[-70.48,-55.18],[-70.64,-55.08],[-70.94,-55.06],[-71.12,-54.94],[-71.3,-54.89],[-71.09,-54.87]]},{"n":"Brazil","r":[[-66.88,1.22],[-66.62,0.99],[-66.43,0.82],[-66.19,0.76],[-66,0.81],[-65.81,0.94],[-65.57,0.93],[-65.56,0.75],[-65.36,0.87],[-65.17,1.02],[-65.03,1.16],[-64.82,1.26],[-64.58,1.37],[-64.41,1.45],[-64.2,1.53],[-64.07,1.77],[-63.97,1.95],[-63.68,2.05],[-63.46,2.14],[-63.37,2.34],[-63.59,2.43],[-63.92,2.45],[-64.01,2.67],[-64.14,3.01],[-64.22,3.21],[-64.23,3.49],[-64.57,3.9],[-64.7,4.09],[-64.82,4.23],[-64.62,4.16],[-64.26,4.14],[-64.07,3.97],[-63.75,3.93],[-63.53,3.89],[-63.34,3.94],[-63.14,3.76],[-62.97,3.59],[-62.76,3.67],[-62.74,3.94],[-62.55,4.08],[-62.15,4.1],[-61.82,4.2],[-61.56,4.29],[-61.37,4.43],[-61.1,4.5],[-60.91,4.69],[-60.74,4.77],[-60.6,4.95],[-60.67,5.16],[-60.46,5.19],[-60.24,5.26],[-60.08,5.14],[-60.01,4.91],[-60.07,4.67],[-59.96,4.5],[-59.74,4.42],[-59.74,4.23],[-59.62,4.02],[-59.6,3.82],[-59.73,3.67],[-59.83,3.46],[-59.87,3.28],[-59.95,3.09],[-60,2.77],[-59.96,2.59],[-59.89,2.36],[-59.74,2.12],[-59.76,1.9],[-59.6,1.72],[-59.38,1.53],[-59.23,1.38],[-58.97,1.3],[-58.82,1.2],[-58.61,1.28],[-58.51,1.44],[-58.36,1.56],[-58.17,1.55],[-57.99,1.58],[-57.8,1.7],[-57.6,1.7],[-57.41,1.91],[-57.19,1.98],[-57.01,1.92],[-56.77,1.89],[-56.56,1.91],[-56.23,1.89],[-56.02,1.84],[-55.91,2.04],[-56.07,2.24],[-55.99,2.5],[-55.73,2.41],[-55.38,2.44],[-55.19,2.55],[-55.01,2.59],[-54.88,2.45],[-54.7,2.4],[-54.55,2.29],[-54.29,2.16],[-54.09,2.15],[-53.88,2.28],[-53.68,2.29],[-53.43,2.28],[-53.25,2.23],[-53.01,2.18],[-52.78,2.32],[-52.58,2.53],[-52.45,2.86],[-52.36,3.05],[-52.27,3.24],[-52.12,3.45],[-52,3.65],[-51.88,3.83],[-51.77,3.99],[-51.56,4.23],[-51.33,4.22],[-51.08,3.67],[-51.05,3.28],[-50.99,3.08],[-50.83,2.65],[-50.74,2.38],[-50.68,2.21],[-50.58,2],[-50.46,1.83],[-50.19,1.79],[-49.96,1.66],[-49.88,1.42],[-49.9,1.16],[-50.05,1.05],[-50.29,0.84],[-50.46,0.64],[-50.58,0.42],[-50.76,0.22],[-50.97,0.13],[-51.1,-0.03],[-51.28,-0.08],[-51.4,-0.39],[-51.55,-0.55],[-51.7,-0.76],[-51.72,-1.02],[-51.92,-1.18],[-51.98,-1.37],[-52.23,-1.36],[-52.56,-1.51],[-52.31,-1.56],[-51.95,-1.59],[-51.65,-1.4],[-51.3,-1.22],[-51.03,-1.03],[-50.84,-1],[-50.85,-1.23],[-50.79,-1.49],[-50.68,-1.64],[-50.64,-1.82],[-50.4,-2.01],[-50.17,-1.9],[-50,-1.83],[-49.72,-1.93],[-49.32,-1.73],[-49.4,-1.97],[-49.46,-2.19],[-49.55,-2.52],[-49.41,-2.34],[-49.21,-1.92],[-48.99,-1.83],[-48.71,-1.49],[-48.53,-1.57],[-48.35,-1.48],[-48.48,-1.32],[-48.31,-1.04],[-48.2,-0.83],[-48.03,-0.71],[-47.81,-0.66],[-47.56,-0.67],[-47.27,-0.65],[-47.03,-0.75],[-46.81,-0.78],[-46.64,-0.92],[-46.42,-1.03],[-46.22,-1.03],[-46.05,-1.1],[-45.78,-1.25],[-45.56,-1.33],[-45.35,-1.57],[-45.18,-1.51],[-44.92,-1.59],[-44.79,-1.72],[-44.59,-1.84],[-44.54,-2.05],[-44.66,-2.23],[-44.44,-2.17],[-44.38,-2.37],[-44.56,-2.52],[-44.64,-2.76],[-44.72,-3.14],[-44.44,-2.94],[-44.38,-2.74],[-44.31,-2.54],[-44.11,-2.49],[-44.19,-2.7],[-44.01,-2.64],[-43.73,-2.52],[-43.45,-2.5],[-43.23,-2.39],[-42.94,-2.46],[-42.68,-2.59],[-42.25,-2.79],[-42,-2.81],[-41.72,-2.81],[-41.48,-2.92],[-41.19,-2.89],[-40.88,-2.87],[-40.47,-2.8],[-40.24,-2.81],[-39.97,-2.86],[-39.77,-2.99],[-39.51,-3.13],[-39.02,-3.39],[-38.69,-3.65],[-38.48,-3.72],[-38.36,-3.88],[-38.05,-4.22],[-37.79,-4.4],[-37.63,-4.59],[-37.3,-4.71],[-37.18,-4.91],[-36.96,-4.94],[-36.75,-5.05],[-36.39,-5.08],[-36.16,-5.09],[-35.98,-5.05],[-35.55,-5.13],[-35.39,-5.25],[-35.24,-5.57],[-35.14,-5.92],[-35.09,-6.18],[-34.99,-6.39],[-34.93,-6.79],[-34.88,-7],[-34.81,-7.29],[-34.86,-7.53],[-34.88,-7.75],[-34.84,-7.97],[-34.97,-8.41],[-35.16,-8.93],[-35.34,-9.23],[-35.6,-9.54],[-35.76,-9.7],[-35.89,-9.85],[-36.06,-10.08],[-36.22,-10.22],[-36.4,-10.48],[-36.64,-10.59],[-36.94,-10.82],[-37.09,-11.05],[-37.32,-11.38],[-37.47,-11.65],[-37.69,-12.1],[-37.96,-12.48],[-38.24,-12.84],[-38.4,-12.97],[-38.53,-12.76],[-38.69,-12.62],[-38.79,-12.78],[-38.83,-13.03],[-38.96,-13.27],[-39.07,-13.48],[-39,-13.67],[-39.03,-13.99],[-39.06,-14.65],[-39.01,-14.94],[-39,-15.25],[-38.94,-15.56],[-38.89,-15.84],[-38.96,-16.19],[-39.06,-16.5],[-39.12,-16.76],[-39.16,-17.04],[-39.22,-17.32],[-39.17,-17.64],[-39.28,-17.85],[-39.49,-17.99],[-39.65,-18.25],[-39.74,-18.64],[-39.74,-18.85],[-39.7,-19.28],[-39.78,-19.57],[-40,-19.74],[-40.14,-19.97],[-40.2,-20.21],[-40.32,-20.43],[-40.6,-20.78],[-40.79,-20.91],[-40.96,-21.24],[-41.05,-21.5],[-40.99,-21.92],[-41.12,-22.08],[-41.58,-22.24],[-41.98,-22.58],[-41.94,-22.79],[-42.04,-22.95],[-42.58,-22.94],[-42.83,-22.97],[-43.02,-22.94],[-43.09,-22.72],[-43.24,-22.83],[-43.37,-23],[-43.74,-23.07],[-43.97,-23.06],[-43.79,-23.05],[-44.05,-22.94],[-44.37,-23],[-44.64,-23.06],[-44.57,-23.27],[-44.95,-23.38],[-45.21,-23.58],[-45.42,-23.69],[-45.66,-23.77],[-45.84,-23.76],[-46.63,-24.11],[-46.87,-24.24],[-47.14,-24.49],[-47.59,-24.78],[-47.83,-24.95],[-47.99,-25.04],[-48.02,-25.24],[-48.2,-25.42],[-48.4,-25.27],[-48.48,-25.44],[-48.73,-25.37],[-48.51,-25.52],[-48.54,-25.82],[-48.62,-26.18],[-48.7,-26.35],[-48.68,-26.61],[-48.62,-26.88],[-48.6,-27.06],[-48.6,-27.26],[-48.64,-27.56],[-48.61,-27.83],[-48.62,-28.08],[-48.69,-28.31],[-48.8,-28.58],[-49.02,-28.7],[-49.27,-28.87],[-49.5,-29.08],[-49.75,-29.36],[-50.04,-29.8],[-50.3,-30.43],[-50.62,-30.9],[-50.75,-31.07],[-50.92,-31.26],[-51.15,-31.48],[-51.46,-31.7],[-51.8,-31.9],[-52.04,-32.12],[-52.06,-31.91],[-51.84,-31.83],[-51.45,-31.56],[-51.27,-31.48],[-51.16,-31.27],[-51.1,-31.08],[-50.94,-30.9],[-50.77,-30.81],[-50.72,-30.43],[-50.55,-30.32],[-50.93,-30.37],[-51.18,-30.21],[-51.3,-30.04],[-51.28,-30.24],[-51.19,-30.41],[-51.29,-30.59],[-51.38,-30.85],[-51.46,-31.05],[-51.72,-31.24],[-51.93,-31.34],[-52.03,-31.6],[-52.2,-31.89],[-52.17,-32.09],[-52.27,-32.32],[-52.51,-32.88],[-52.65,-33.14],[-52.92,-33.4],[-53.37,-33.74],[-53.54,-33.62],[-53.53,-33.17],[-53.39,-33.01],[-53.21,-32.82],[-53.23,-32.63],[-53.49,-32.5],[-53.65,-32.3],[-53.75,-32.1],[-53.92,-31.95],[-54.1,-31.9],[-54.37,-31.75],[-54.53,-31.54],[-54.9,-31.39],[-55.09,-31.31],[-55.26,-31.22],[-55.37,-31.05],[-55.56,-30.88],[-55.76,-30.99],[-55.95,-31.08],[-56,-30.84],[-56.18,-30.63],[-56.41,-30.45],[-56.72,-30.19],[-56.94,-30.1],[-57.12,-30.15],[-57.38,-30.28],[-57.61,-30.19],[-57.4,-30.03],[-57.3,-29.86],[-57.09,-29.72],[-56.94,-29.59],[-56.77,-29.42],[-56.64,-29.2],[-56.48,-29.09],[-56.32,-28.85],[-56.1,-28.65],[-55.99,-28.49],[-55.86,-28.35],[-55.67,-28.34],[-55.58,-28.12],[-55.41,-28.04],[-55.24,-27.9],[-55.06,-27.84],[-54.91,-27.71],[-54.78,-27.53],[-54.55,-27.45],[-54.33,-27.42],[-54.2,-27.29],[-53.93,-27.16],[-53.76,-26.98],[-53.75,-26.75],[-53.72,-26.44],[-53.67,-26.23],[-53.82,-25.96],[-53.87,-25.75],[-54.01,-25.58],[-54.21,-25.53],[-54.38,-25.59],[-54.61,-25.58],[-54.47,-25.22],[-54.41,-24.87],[-54.31,-24.53],[-54.28,-24.31],[-54.32,-24.13],[-54.44,-23.9],[-54.63,-23.81],[-54.82,-23.89],[-54.98,-23.98],[-55.19,-24.02],[-55.37,-23.99],[-55.44,-23.79],[-55.54,-23.58],[-55.53,-23.36],[-55.56,-23.15],[-55.62,-22.96],[-55.63,-22.74],[-55.75,-22.51],[-55.85,-22.31],[-56.07,-22.28],[-56.25,-22.27],[-56.4,-22.09],[-56.58,-22.18],[-56.77,-22.26],[-57.03,-22.24],[-57.24,-22.2],[-57.48,-22.19],[-57.72,-22.1],[-57.96,-22.11],[-57.93,-21.91],[-57.92,-21.7],[-57.94,-21.49],[-57.89,-21.3],[-57.83,-21.13],[-57.86,-20.92],[-57.92,-20.69],[-58.01,-20.52],[-58.09,-20.33],[-58.16,-20.16],[-57.96,-20.04],[-58.03,-19.83],[-58.07,-19.62],[-57.97,-19.42],[-57.88,-19.23],[-57.78,-19.05],[-57.72,-18.73],[-57.64,-18.48],[-57.57,-18.28],[-57.66,-17.95],[-57.78,-17.67],[-57.9,-17.53],[-58.21,-17.36],[-58.39,-17.23],[-58.46,-16.91],[-58.48,-16.7],[-58.35,-16.49],[-58.34,-16.28],[-58.54,-16.33],[-58.96,-16.31],[-59.43,-16.3],[-59.83,-16.28],[-60.18,-16.27],[-60.21,-15.9],[-60.24,-15.48],[-60.38,-15.32],[-60.53,-15.14],[-60.27,-15.09],[-60.3,-14.62],[-60.37,-14.42],[-60.46,-14.26],[-60.4,-14.02],[-60.51,-13.79],[-60.72,-13.67],[-60.91,-13.56],[-61.08,-13.49],[-61.41,-13.53],[-61.79,-13.53],[-61.94,-13.41],[-62.1,-13.24],[-62.26,-13.14],[-62.53,-13.06],[-62.76,-13],[-62.96,-12.85],[-63.07,-12.67],[-63.25,-12.71],[-63.47,-12.6],[-63.69,-12.48],[-63.94,-12.53],[-64.26,-12.48],[-64.48,-12.33],[-64.61,-12.2],[-64.78,-12.06],[-64.99,-11.98],[-65.09,-11.74],[-65.21,-11.58],[-65.32,-11.36],[-65.39,-11.18],[-65.34,-10.89],[-65.4,-10.71],[-65.45,-10.51],[-65.31,-10.25],[-65.32,-10.03],[-65.34,-9.79],[-65.56,-9.8],[-65.93,-9.79],[-66.26,-9.83],[-66.48,-9.89],[-66.73,-9.98],[-67.11,-10.27],[-67.33,-10.36],[-67.58,-10.51],[-67.72,-10.68],[-67.99,-10.67],[-68.16,-10.79],[-68.31,-10.97],[-68.5,-11.05],[-68.68,-11.11],[-68.85,-11.01],[-69.23,-10.96],[-69.46,-10.95],[-69.67,-10.95],[-69.96,-10.93],[-70.22,-11.05],[-70.45,-11.02],[-70.64,-11.01],[-70.64,-10.59],[-70.64,-10.36],[-70.64,-9.97],[-70.59,-9.77],[-70.59,-9.54],[-70.81,-9.63],[-70.97,-9.77],[-71.24,-9.97],[-71.61,-10.01],[-71.89,-10.01],[-72.14,-10.01],[-72.26,-9.77],[-72.32,-9.56],[-72.6,-9.45],[-72.81,-9.41],[-73.01,-9.41],[-73.21,-9.41],[-73.09,-9.27],[-72.97,-9.12],[-73.07,-8.88],[-73.2,-8.72],[-73.36,-8.57],[-73.49,-8.39],[-73.61,-8.19],[-73.68,-8.02],[-73.72,-7.83],[-73.9,-7.66],[-73.95,-7.46],[-73.81,-7.34],[-73.79,-7.13],[-73.76,-6.91],[-73.5,-6.68],[-73.32,-6.58],[-73.14,-6.47],[-73.17,-6.26],[-73.21,-6.03],[-73.07,-5.79],[-72.98,-5.63],[-72.92,-5.3],[-72.89,-5.12],[-72.7,-5.07],[-72.47,-4.9],[-72.26,-4.75],[-72.08,-4.64],[-71.84,-4.5],[-71.52,-4.47],[-71.32,-4.42],[-70.97,-4.35],[-70.8,-4.17],[-70.53,-4.17],[-70.34,-4.19],[-70.18,-4.3],[-70,-4.33],[-69.91,-4],[-69.85,-3.66],[-69.8,-3.36],[-69.73,-3.02],[-69.67,-2.67],[-69.6,-2.31],[-69.55,-2.02],[-69.51,-1.78],[-69.44,-1.42],[-69.4,-1.2],[-69.45,-1],[-69.58,-0.84],[-69.59,-0.64],[-69.75,-0.45],[-69.92,-0.32],[-70.07,-0.14],[-70.07,0.19],[-70.06,0.45],[-69.93,0.59],[-69.72,0.65],[-69.53,0.72],[-69.36,0.65],[-69.17,0.64],[-69.16,0.86],[-69.26,1.02],[-69.44,1.04],[-69.62,1.07],[-69.8,1.08],[-69.85,1.31],[-69.85,1.54],[-69.74,1.73],[-69.54,1.77],[-69.32,1.72],[-69.12,1.72],[-68.91,1.72],[-68.68,1.72],[-68.44,1.72],[-68.24,1.72],[-68.22,1.96],[-68.03,1.79],[-67.82,1.79],[-67.61,2.04],[-67.4,2.12],[-67.21,1.84],[-67.09,1.62],[-67.09,1.4],[-67.09,1.21],[-66.88,1.22]]},{"n":"Brazil","r":[[-49.63,-0.23],[-49.4,-0.21],[-49.21,-0.16],[-48.79,-0.22],[-48.59,-0.23],[-48.39,-0.3],[-48.47,-0.53],[-48.57,-0.69],[-48.57,-0.89],[-48.7,-1.11],[-48.84,-1.23],[-48.93,-1.48],[-49.17,-1.41],[-49.23,-1.6],[-49.41,-1.55],[-49.59,-1.71],[-49.8,-1.79],[-50.01,-1.71],[-50.34,-1.76],[-50.6,-1.7],[-50.67,-1.52],[-50.76,-1.24],[-50.6,-1.15],[-50.78,-1.01],[-50.78,-0.69],[-50.72,-0.47],[-50.65,-0.27],[-50.46,-0.16],[-50.25,-0.12],[-49.63,-0.23]]},{"n":"Brazil","r":[[-49.74,0.27],[-49.84,0.01],[-50.11,0.03],[-50.34,0.04],[-50.27,0.23],[-49.88,0.3]]},{"n":"Brazil","r":[[-50.43,0.14],[-50.63,0.05],[-50.52,0.25],[-50.43,0.42],[-50.37,0.59],[-50.34,0.38],[-50.43,0.14]]},{"n":"Brazil","r":[[-51.83,-1.43],[-51.8,-1.2],[-51.68,-0.86],[-51.55,-0.65],[-51.26,-0.54],[-51.28,-1.02],[-51.46,-1.21],[-51.64,-1.34],[-51.83,-1.43]]},{"n":"Bolivia","r":[[-69.51,-17.51],[-69.57,-17.33],[-69.5,-17.1],[-69.27,-16.86],[-69.13,-16.71],[-69.04,-16.54],[-68.93,-16.39],[-69.05,-16.22],[-69.22,-16.15],[-69.39,-15.74],[-69.3,-15.4],[-69.17,-15.24],[-69.33,-15.04],[-69.36,-14.8],[-69.23,-14.6],[-69.05,-14.42],[-68.97,-14.23],[-68.94,-14.01],[-69.02,-13.78],[-69.02,-13.59],[-68.97,-13.38],[-68.98,-12.96],[-68.87,-12.76],[-68.76,-12.61],[-68.82,-12.27],[-68.94,-12.07],[-69.05,-11.88],[-69.17,-11.65],[-69.36,-11.33],[-69.45,-11.17],[-69.58,-10.95],[-69.23,-10.96],[-69,-10.99],[-68.78,-11.04],[-68.5,-11.05],[-68.31,-10.97],[-68.16,-10.79],[-67.99,-10.67],[-67.79,-10.69],[-67.58,-10.51],[-67.42,-10.39],[-67.19,-10.31],[-66.73,-9.98],[-66.48,-9.89],[-66.26,-9.83],[-65.93,-9.79],[-65.71,-9.77],[-65.49,-9.73],[-65.31,-9.87],[-65.3,-10.15],[-65.4,-10.39],[-65.44,-10.59],[-65.34,-10.89],[-65.37,-11.11],[-65.34,-11.31],[-65.28,-11.51],[-65.19,-11.71],[-65.04,-11.83],[-64.91,-12.01],[-64.69,-12.15],[-64.51,-12.25],[-64.42,-12.44],[-64.06,-12.51],[-63.79,-12.47],[-63.59,-12.52],[-63.35,-12.68],[-63.12,-12.65],[-63.02,-12.81],[-62.84,-12.95],[-62.53,-13.06],[-62.35,-13.13],[-62.12,-13.16],[-61.94,-13.41],[-61.79,-13.53],[-61.58,-13.52],[-61.13,-13.5],[-60.91,-13.56],[-60.72,-13.67],[-60.51,-13.79],[-60.4,-14.02],[-60.46,-14.26],[-60.37,-14.42],[-60.3,-14.62],[-60.27,-15.09],[-60.58,-15.1],[-60.38,-15.32],[-60.24,-15.48],[-60.22,-15.74],[-60.19,-16.13],[-59.83,-16.28],[-59.43,-16.3],[-58.96,-16.31],[-58.54,-16.33],[-58.34,-16.28],[-58.35,-16.49],[-58.47,-16.65],[-58.46,-16.91],[-58.39,-17.23],[-58.21,-17.36],[-57.99,-17.51],[-57.79,-17.57],[-57.66,-17.95],[-57.59,-18.12],[-57.64,-18.48],[-57.72,-18.73],[-57.78,-18.91],[-57.88,-19.23],[-57.97,-19.42],[-58.07,-19.62],[-58.03,-19.83],[-57.86,-19.98],[-58.07,-20.11],[-58.16,-19.85],[-58.47,-19.65],[-58.74,-19.49],[-59.09,-19.29],[-59.54,-19.29],[-60.01,-19.3],[-60.45,-19.39],[-60.89,-19.48],[-61.09,-19.52],[-61.51,-19.61],[-61.76,-19.65],[-61.92,-20.06],[-62.12,-20.35],[-62.28,-20.56],[-62.28,-20.82],[-62.28,-21.07],[-62.39,-21.41],[-62.48,-21.7],[-62.57,-21.99],[-62.63,-22.18],[-62.82,-22.05],[-63.27,-22],[-63.68,-22],[-63.86,-22.01],[-64.13,-22.37],[-64.27,-22.6],[-64.31,-22.79],[-64.45,-22.58],[-64.53,-22.37],[-64.7,-22.19],[-64.99,-22.11],[-65.49,-22.1],[-65.68,-22.11],[-65.86,-22.02],[-66.06,-21.88],[-66.25,-21.83],[-66.32,-22.05],[-66.51,-22.16],[-66.71,-22.22],[-66.8,-22.41],[-66.99,-22.51],[-67.16,-22.77],[-67.36,-22.86],[-67.58,-22.89],[-67.79,-22.88],[-67.89,-22.73],[-67.88,-22.49],[-67.95,-22.28],[-67.99,-22.06],[-68.1,-21.86],[-68.19,-21.62],[-68.2,-21.3],[-68.31,-21.13],[-68.43,-20.95],[-68.57,-20.77],[-68.69,-20.49],[-68.73,-20.23],[-68.6,-20.05],[-68.58,-19.86],[-68.7,-19.72],[-68.58,-19.56],[-68.47,-19.41],[-68.62,-19.3],[-68.76,-19.16],[-68.93,-19.03],[-68.98,-18.81],[-69.04,-18.55],[-69.08,-18.36],[-69.14,-18.14],[-69.28,-17.97],[-69.36,-17.77],[-69.49,-17.62]]},{"n":"Argentina","r":[[-57.61,-30.19],[-57.71,-30.38],[-57.87,-30.59],[-57.81,-30.86],[-57.87,-31.03],[-57.95,-31.3],[-58.05,-31.5],[-58.01,-31.68],[-58.17,-31.87],[-58.16,-32.05],[-58.12,-32.25],[-58.2,-32.47],[-58.17,-32.96],[-58.31,-33.08],[-58.46,-33.29],[-58.55,-33.66],[-58.46,-33.9],[-58.39,-34.19],[-58.47,-34.46],[-58.28,-34.68],[-57.76,-34.89],[-57.55,-35.02],[-57.3,-35.19],[-57.17,-35.36],[-57.35,-35.72],[-57.38,-35.9],[-57.26,-36.14],[-57.08,-36.3],[-56.75,-36.35],[-56.67,-36.73],[-56.73,-36.96],[-57.09,-37.45],[-57.4,-37.75],[-57.51,-37.91],[-57.55,-38.09],[-58.18,-38.44],[-59.01,-38.67],[-59.68,-38.8],[-60.9,-38.97],[-61.11,-38.99],[-61.38,-38.98],[-61.6,-39],[-61.85,-38.96],[-62.07,-38.92],[-62.34,-38.8],[-62.3,-38.99],[-62.3,-39.24],[-62.13,-39.31],[-62.08,-39.57],[-62.13,-39.83],[-62.33,-39.95],[-62.4,-40.2],[-62.39,-40.46],[-62.25,-40.67],[-62.39,-40.89],[-62.8,-41.05],[-63.21,-41.15],[-63.62,-41.16],[-64.12,-41.01],[-64.38,-40.92],[-64.62,-40.85],[-64.85,-40.81],[-65.07,-40.81],[-65.16,-41.11],[-65.02,-41.57],[-65.01,-41.75],[-65.06,-41.97],[-64.9,-42.16],[-64.7,-42.22],[-64.51,-42.27],[-64.42,-42.43],[-64.1,-42.39],[-64.25,-42.25],[-64.08,-42.18],[-63.89,-42.13],[-63.69,-42.19],[-63.6,-42.41],[-63.62,-42.7],[-64.04,-42.88],[-64.22,-42.76],[-64.32,-42.57],[-64.49,-42.51],[-64.81,-42.63],[-65.03,-42.76],[-64.63,-42.91],[-64.44,-42.95],[-64.72,-43.14],[-64.99,-43.29],[-65.19,-43.52],[-65.31,-43.79],[-65.24,-44.05],[-65.27,-44.28],[-65.36,-44.48],[-65.65,-44.66],[-65.6,-44.88],[-65.76,-45.01],[-66.19,-44.97],[-66.49,-45.12],[-66.88,-45.23],[-67.26,-45.58],[-67.39,-45.78],[-67.56,-45.97],[-67.61,-46.17],[-67.56,-46.35],[-67.39,-46.55],[-66.78,-47.01],[-66,-47.09],[-65.77,-47.26],[-65.77,-47.57],[-66.04,-47.78],[-66.22,-47.83],[-65.93,-47.83],[-65.94,-48.02],[-66.39,-48.34],[-66.6,-48.42],[-66.78,-48.52],[-67.03,-48.63],[-67.26,-48.81],[-67.47,-48.95],[-67.69,-49.25],[-67.78,-49.86],[-68.15,-50.09],[-68.41,-50.04],[-68.57,-49.87],[-68.91,-49.97],[-68.6,-50.01],[-68.42,-50.16],[-68.59,-50.23],[-68.94,-50.38],[-69.09,-50.58],[-69.15,-50.86],[-69.36,-51.03],[-69.14,-51.1],[-69.06,-51.3],[-69.04,-51.49],[-69.22,-51.56],[-69.46,-51.58],[-69.18,-51.66],[-68.96,-51.68],[-68.69,-52.01],[-68.49,-52.2],[-68.72,-52.25],[-68.92,-52.21],[-69.21,-52.14],[-69.49,-52.14],[-69.71,-52.08],[-69.96,-52.01],[-70.48,-52],[-70.94,-52],[-71.42,-51.99],[-71.72,-51.99],[-71.92,-51.99],[-72.03,-51.82],[-72.27,-51.69],[-72.41,-51.54],[-72.3,-51.3],[-72.38,-51.1],[-72.28,-50.91],[-72.34,-50.68],[-72.51,-50.61],[-72.81,-50.64],[-73.08,-50.76],[-73.22,-50.61],[-73.31,-50.36],[-73.5,-50.12],[-73.53,-49.91],[-73.5,-49.7],[-73.55,-49.46],[-73.14,-49.3],[-73.09,-49.1],[-72.87,-48.94],[-72.65,-48.84],[-72.59,-48.66],[-72.58,-48.48],[-72.36,-48.37],[-72.33,-48.11],[-72.51,-47.97],[-72.47,-47.78],[-72.34,-47.57],[-72.1,-47.34],[-71.91,-47.2],[-71.96,-47.02],[-71.94,-46.83],[-71.73,-46.71],[-71.73,-46.43],[-71.83,-46.21],[-71.69,-46.04],[-71.75,-45.84],[-71.75,-45.58],[-71.51,-45.51],[-71.35,-45.33],[-71.44,-45.17],[-71.6,-44.98],[-71.81,-44.93],[-72.04,-44.9],[-71.78,-44.77],[-71.56,-44.76],[-71.36,-44.78],[-71.22,-44.63],[-71.21,-44.44],[-71.82,-44.38],[-71.81,-44.15],[-71.71,-43.98],[-71.79,-43.75],[-71.83,-43.53],[-71.91,-43.35],[-71.75,-43.24],[-72.05,-43.1],[-72.11,-42.78],[-72.14,-42.58],[-72.08,-42.36],[-72.03,-42.15],[-71.76,-42.1],[-71.84,-41.77],[-71.87,-41.56],[-71.89,-41.29],[-71.88,-41],[-71.94,-40.79],[-71.88,-40.62],[-71.8,-40.44],[-71.8,-40.25],[-71.7,-40.09],[-71.64,-39.89],[-71.7,-39.71],[-71.54,-39.6],[-71.47,-39.4],[-71.41,-39.21],[-71.43,-38.98],[-71.29,-38.85],[-71.09,-38.76],[-70.9,-38.68],[-70.97,-38.45],[-71.02,-38.19],[-71.1,-37.91],[-71.19,-37.63],[-71.13,-37.44],[-71.16,-37.23],[-71.16,-36.92],[-71.11,-36.68],[-70.98,-36.49],[-70.79,-36.41],[-70.62,-36.21],[-70.4,-36.06],[-70.41,-35.88],[-70.42,-35.61],[-70.45,-35.38],[-70.47,-35.19],[-70.34,-34.92],[-70.29,-34.73],[-70.14,-34.49],[-70.05,-34.3],[-69.85,-34.22],[-69.88,-33.93],[-69.89,-33.73],[-69.84,-33.47],[-69.82,-33.28],[-70.02,-33.27],[-70.09,-33.03],[-70.12,-32.81],[-70.18,-32.63],[-70.23,-32.43],[-70.32,-32.27],[-70.36,-32.08],[-70.33,-31.88],[-70.53,-31.67],[-70.57,-31.43],[-70.53,-31.22],[-70.35,-31.06],[-70.32,-30.83],[-70.2,-30.5],[-69.96,-30.36],[-69.84,-30.17],[-69.95,-30.02],[-69.93,-29.77],[-69.98,-29.55],[-70.03,-29.32],[-69.9,-29.15],[-69.74,-28.78],[-69.69,-28.56],[-69.53,-28.29],[-69.34,-28.07],[-69.17,-27.92],[-69.12,-27.74],[-69.04,-27.57],[-68.94,-27.41],[-68.85,-27.15],[-68.65,-27.15],[-68.41,-27.05],[-68.32,-26.88],[-68.49,-26.67],[-68.59,-26.47],[-68.53,-26.28],[-68.43,-26.07],[-68.51,-25.74],[-68.6,-25.49],[-68.54,-25.24],[-68.4,-25.12],[-68.47,-24.92],[-68.56,-24.75],[-68.45,-24.6],[-68.3,-24.46],[-68.05,-24.31],[-67.57,-24.12],[-67.35,-24.03],[-67.22,-23.63],[-67.09,-23.24],[-67.01,-23],[-67.2,-22.82],[-67.06,-22.65],[-66.8,-22.41],[-66.71,-22.22],[-66.51,-22.16],[-66.32,-22.05],[-66.25,-21.83],[-66.06,-21.88],[-65.86,-22.02],[-65.68,-22.11],[-65.49,-22.1],[-65.06,-22.1],[-64.84,-22.14],[-64.6,-22.23],[-64.48,-22.49],[-64.37,-22.76],[-64.27,-22.6],[-64.13,-22.37],[-63.97,-22.07],[-63.78,-22.03],[-63.27,-22],[-62.84,-22],[-62.74,-22.16],[-62.54,-22.35],[-62.37,-22.44],[-62.21,-22.61],[-62.07,-22.87],[-61.93,-23.06],[-61.68,-23.27],[-61.51,-23.36],[-61.21,-23.56],[-61.03,-23.75],[-60.84,-23.86],[-60.5,-23.96],[-60.26,-24.01],[-59.89,-24.09],[-59.61,-24.27],[-59.43,-24.39],[-59.19,-24.56],[-58.73,-24.79],[-58.52,-24.84],[-58.37,-24.96],[-58.14,-24.98],[-57.96,-25.05],[-57.65,-25.33],[-57.57,-25.53],[-57.72,-25.67],[-57.87,-25.91],[-58.08,-26.14],[-58.18,-26.31],[-58.19,-26.59],[-58.27,-26.77],[-58.44,-26.92],[-58.55,-27.08],[-58.6,-27.31],[-58.17,-27.27],[-57.81,-27.32],[-57.39,-27.43],[-57.11,-27.47],[-56.87,-27.44],[-56.61,-27.47],[-56.44,-27.55],[-56.24,-27.37],[-56.07,-27.31],[-55.86,-27.36],[-55.63,-27.36],[-55.56,-27.15],[-55.43,-27.01],[-55.21,-26.96],[-55.01,-26.81],[-54.89,-26.67],[-54.75,-26.53],[-54.68,-26.31],[-54.63,-26.01],[-54.61,-25.58],[-54.38,-25.59],[-54.21,-25.53],[-54.01,-25.58],[-53.87,-25.75],[-53.82,-25.96],[-53.67,-26.23],[-53.72,-26.44],[-53.74,-26.67],[-53.72,-26.88],[-53.84,-27.12],[-54.04,-27.24],[-54.26,-27.38],[-54.45,-27.45],[-54.66,-27.53],[-54.88,-27.6],[-55.04,-27.77],[-55.24,-27.9],[-55.41,-28.04],[-55.58,-28.12],[-55.74,-28.26],[-55.89,-28.37],[-56.02,-28.53],[-56.23,-28.74],[-56.39,-29],[-56.57,-29.14],[-56.67,-29.29],[-56.94,-29.59],[-57.09,-29.72],[-57.3,-29.86],[-57.4,-30.03],[-57.56,-30.14]]},{"n":"Argentina","r":[[-68.65,-54.85],[-68.65,-54.63],[-68.64,-54.32],[-68.64,-54.05],[-68.64,-53.79],[-68.64,-53.52],[-68.63,-53.24],[-68.63,-52.95],[-68.63,-52.65],[-68.34,-52.9],[-68.24,-53.08],[-68.43,-53.06],[-68.52,-53.22],[-68.16,-53.31],[-68.01,-53.56],[-67.86,-53.66],[-67.68,-53.79],[-67.5,-53.92],[-67.29,-54.05],[-67.07,-54.15],[-66.87,-54.22],[-66.67,-54.31],[-66.46,-54.44],[-66.24,-54.53],[-65.99,-54.6],[-65.75,-54.65],[-65.37,-54.63],[-65.18,-54.68],[-65.35,-54.88],[-65.6,-54.93],[-65.84,-54.91],[-66.06,-54.96],[-66.29,-54.98],[-66.51,-55.03],[-66.93,-54.92],[-67.13,-54.9],[-67.79,-54.87],[-68.01,-54.85],[-68.22,-54.82],[-68.49,-54.84]]},{"n":"Argentina","r":[[-64.55,-54.72],[-64.22,-54.72],[-64.03,-54.74],[-63.82,-54.73],[-64.03,-54.79],[-64.32,-54.8],[-64.51,-54.84],[-64.73,-54.86],[-64.58,-54.75]]}];

/** Secondary real-world sites for grouped entries that describe two places in one record. */
export const SECONDARY_SITE_PINS: Record<
  string,
  { label: string; lon: number; lat: number; isGalapagos?: boolean }[]
> = {
  'u3-ga-02': [
    { label: 'Laguna El Junco (San Cristóbal)', lon: -89.48, lat: -0.89, isGalapagos: true },
  ],
  'u3-ar-05': [
    { label: 'Isla Santa Clara (El Oro)', lon: -80.44, lat: -3.17 },
  ],
  'u3-am-02': [
    { label: 'Río Pastaza', lon: -77.45, lat: -1.9 },
    { label: 'Río Santiago', lon: -77.95, lat: -2.98 },
  ],
  'u3-ar-02': [
    { label: 'Reserva Cayambe-Coca', lon: -77.995, lat: -0.175 },
  ],
  'u3-ar-03': [
    { label: 'Parque Nacional Yasuní', lon: -75.82, lat: -0.98 },
    { label: 'Parque Nacional Cotopaxi', lon: -78.437, lat: -0.683 },
  ],
  'u4-s-03': [
    { label: 'La Victoria (Pujilí, Cotopaxi)', lon: -78.698, lat: -0.96 },
  ],
  'u6-po-03': [
    { label: 'Valle del Chota (Imbabura / Carchi)', lon: -78.079, lat: 0.483 },
  ],
};
