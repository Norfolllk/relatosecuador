import { UnitId } from '../types/curriculum';

export interface UnitMuralZoneNote {
  storyId: string;
  positionLabel: string;
  sceneHint: string;
}

export interface UnitMuralConfig {
  unitId: UnitId;
  unitNumber: number;
  title: string;
  shortTitle: string;
  subtitle: string;
  imageUrl: string;
  aspectClass: string;
  imgClass: string;
  /** Exact left-to-right story order aligned to the painted zones of this unit mural. */
  storyOrder: string[];
  /** Human-friendly hint for where each relic appears in the panoramic illustration. */
  zoneNotes: UnitMuralZoneNote[];
  /** Horizontal slice description inside the unified Grand Ecuador Mural. */
  grandBandLabel: string;
  grandBandHint: string;
  fallbackGradient: string;
}

export const UNIT_MURALS: UnitMuralConfig[] = [
  {
    unitId: 'u3',
    unitNumber: 3,
    title: 'Unidad 3: Ecuador precolombino',
    shortTitle: 'Unidad 3',
    subtitle: 'Del origen del maíz a las costas, la selva amazónica, Galápagos y las cumbres protegidas.',
    imageUrl: '/src/assets/images/mural_u3_precolombino_1797880595133.jpg',
    aspectClass: 'aspect-[16/9]',
    imgClass: 'w-full h-full object-cover',
    storyOrder: [
      'u3-agricultura',
      'u3-transicion-ecuador',
      'u3-amazonia',
      'u3-galapagos',
      'u3-areas-protegidas',
    ],
    zoneNotes: [
      {
        storyId: 'u3-agricultura',
        positionLabel: 'Zona 1 · Extremo izquierdo',
        sceneHint: 'Terrazas andinas de maíz dorado',
      },
      {
        storyId: 'u3-transicion-ecuador',
        positionLabel: 'Zona 2 · Costa antigua',
        sceneHint: 'Aldea costera, conchas y piedras de Sumpa',
      },
      {
        storyId: 'u3-amazonia',
        positionLabel: 'Zona 3 · Centro',
        sceneHint: 'Canoa navegando el río Napo en la selva',
      },
      {
        storyId: 'u3-galapagos',
        positionLabel: 'Zona 4 · Región insular',
        sceneHint: 'Tortuga gigante e isla volcánica de Galápagos',
      },
      {
        storyId: 'u3-areas-protegidas',
        positionLabel: 'Zona 5 · Extremo derecho',
        sceneHint: 'Cóndor sobrevolando las cumbres protegidas',
      },
    ],
    grandBandLabel: 'Costa e islas',
    grandBandHint: 'Galápagos, canoa y origen ancestral',
    fallbackGradient: 'from-amber-100 via-emerald-50 to-sky-100',
  },
  {
    unitId: 'u4',
    unitNumber: 4,
    title: 'Unidad 4: Conociendo mi país',
    shortTitle: 'Unidad 4',
    subtitle: 'Valdivia, barro ceremonial, telares andinos, el majestuoso Cotopaxi y nuestros bosques nublados.',
    imageUrl: '/src/assets/images/mural_u4_conociendo_pais_1797880597205.jpg',
    aspectClass: 'aspect-[21/9]',
    imgClass: 'absolute inset-x-0 -top-[16%] h-[134%] w-full object-cover',
    storyOrder: [
      'u4-nomadismo-valdivia',
      'u4-ceramica',
      'u4-sociedades-textil',
      'u4-volcanes-climas',
      'u4-cuidado-areas',
    ],
    zoneNotes: [
      {
        storyId: 'u4-nomadismo-valdivia',
        positionLabel: 'Zona 1 · Extremo izquierdo',
        sceneHint: 'Aldea Valdivia y concha Spondylus en la playa',
      },
      {
        storyId: 'u4-ceramica',
        positionLabel: 'Zona 2 · Taller alfarero',
        sceneHint: 'Artesana modelando vasijas de barro bruñido',
      },
      {
        storyId: 'u4-sociedades-textil',
        positionLabel: 'Zona 3 · Centro',
        sceneHint: 'Tejedora andina con faja geométrica en telar',
      },
      {
        storyId: 'u4-volcanes-climas',
        positionLabel: 'Zona 4 · Sierra volcánica',
        sceneHint: 'Volcán Cotopaxi nevado y río de montaña',
      },
      {
        storyId: 'u4-cuidado-areas',
        positionLabel: 'Zona 5 · Extremo derecho',
        sceneHint: 'Sendero y puente del bosque nublado protegido',
      },
    ],
    grandBandLabel: 'Siembra y barro',
    grandBandHint: 'Spondylus, terrazas y cerámica',
    fallbackGradient: 'from-rose-50 via-amber-50 to-emerald-100',
  },
  {
    unitId: 'u5',
    unitNumber: 5,
    title: 'Unidad 5: Una nueva historia',
    shortTitle: 'Unidad 5',
    subtitle: 'Balsa manteña y comercio costero, fiesta intercultural del país y energías limpias para cuidar el planeta.',
    imageUrl: '/src/assets/images/mural_u5_nueva_historia_1797880597530.jpg',
    aspectClass: 'aspect-[16/9]',
    imgClass: 'w-full h-full object-cover',
    storyOrder: [
      'u5-senorios',
      'u5-diversidad-censo',
      'u5-calentamiento',
    ],
    zoneNotes: [
      {
        storyId: 'u5-senorios',
        positionLabel: 'Tercio izquierdo',
        sceneHint: 'Puerto manteño, balsa y hachas-moneda de cobre',
      },
      {
        storyId: 'u5-diversidad-censo',
        positionLabel: 'Tercio central',
        sceneHint: 'Plaza festiva con máscaras, guitarras y banderas',
      },
      {
        storyId: 'u5-calentamiento',
        positionLabel: 'Tercio derecho',
        sceneHint: 'Aerogeneradores y familia sembrando árboles',
      },
    ],
    grandBandLabel: 'Andes e identidad',
    grandBandHint: 'Cotopaxi, Ingapirca y cóndor',
    fallbackGradient: 'from-sky-50 via-orange-50 to-emerald-100',
  },
  {
    unitId: 'u6',
    unitNumber: 6,
    title: 'Unidad 6: El Ecuador de las conquistas',
    shortTitle: 'Unidad 6',
    subtitle: 'Cápac Ñan y quipus, sol de Tomebamba, muros de Ingapirca, marimba costera y huerto climático.',
    imageUrl: '/src/assets/images/mural_u6_conquistas_futuro_1797880598158.jpg',
    aspectClass: 'aspect-[16/9]',
    imgClass: 'w-full h-full object-cover',
    storyOrder: [
      'u6-imperio-inca',
      'u6-crisis-incario',
      'u6-huellas-incas',
      'u6-poblaciones-movilidad',
      'u6-cambio-climatico-ec',
    ],
    zoneNotes: [
      {
        storyId: 'u6-imperio-inca',
        positionLabel: 'Zona 1 · Extremo izquierdo',
        sceneHint: 'Sendero del Cápac Ñan con quipu anudado',
      },
      {
        storyId: 'u6-crisis-incario',
        positionLabel: 'Zona 2 · Terrazas al alba',
        sceneHint: 'Amanecer dorado sobre las laderas de Tomebamba',
      },
      {
        storyId: 'u6-huellas-incas',
        positionLabel: 'Zona 3 · Centro',
        sceneHint: 'Muros curvos de piedra labrada de Ingapirca',
      },
      {
        storyId: 'u6-poblaciones-movilidad',
        positionLabel: 'Zona 4 · Costa tropical',
        sceneHint: 'Marimba de madera bajo palmeras de Esmeraldas',
      },
      {
        storyId: 'u6-cambio-climatico-ec',
        positionLabel: 'Zona 5 · Extremo derecho',
        sceneHint: 'Huerto escolar verde frente al glaciar andino',
      },
    ],
    grandBandLabel: 'Selva y futuro',
    grandBandHint: 'Cápac Ñan, Amazonía y energía limpia',
    fallbackGradient: 'from-amber-100 via-stone-100 to-emerald-100',
  },
];

export const GRAND_MURAL = {
  title: 'Gran Mural del Ecuador',
  subtitle:
    'El mural inicia en blanco y negro y va cobrando color con cada fragmento que consigues. Al reunir los 450 fragmentos de las 4 unidades, toda la obra brilla a todo color.',
  imageUrl: '/src/assets/images/mural_ecuador_unificado_1797880599034.jpg',
  aspectClass: 'aspect-[29/10]',
  /** Crops out the gallery ceiling lights (top 19%) and wooden floor (bottom 20%) to show a seamless mural. */
  imgClass: 'absolute inset-x-0 -top-[32.5%] h-[168%] w-full object-fill',
  fallbackGradient: 'from-sky-100 via-amber-50 to-emerald-100',
};

export function getUnitMuralById(unitId: UnitId): UnitMuralConfig | undefined {
  return UNIT_MURALS.find((m) => m.unitId === unitId);
}
