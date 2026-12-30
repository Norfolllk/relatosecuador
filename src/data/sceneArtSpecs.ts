export type SkyTheme =
  | 'dawn'
  | 'morning'
  | 'noon'
  | 'golden'
  | 'sunset'
  | 'dusk'
  | 'night'
  | 'mist'
  | 'rain'
  | 'volcanic'
  | 'glacial'
  | 'tropical';

export type BiomeLayer =
  | 'andes-valley'
  | 'andes-volcanoes'
  | 'coast-ocean'
  | 'coast-river'
  | 'amazon-jungle'
  | 'galapagos-islands'
  | 'savanna'
  | 'stone-city'
  | 'modern-city'
  | 'mangrove'
  | 'petrified-valley'
  | 'high-plateau';

export type ForegroundMotif =
  | 'hero-ecuador'
  | 'nomad-hunters'
  | 'women-planting-seeds'
  | 'maize-harvest-tools'
  | 'conuco-milpa-fields'
  | 'river-migration'
  | 'las-vegas-sumpa'
  | 'valdivia-venus-figurines'
  | 'machalilla-chorrera-pots'
  | 'domesticated-animals'
  | 'amazon-cordilleras'
  | 'amazon-three-rivers'
  | 'yuca-cacao-guayusa'
  | 'oil-blocks-selva'
  | 'eight-amazon-peoples'
  | 'galapagos-volcanoes'
  | 'galapagos-tourism-crops'
  | 'galapagos-law-protection'
  | 'galapagos-fishing-gear'
  | 'mae-twenty-percent'
  | 'ecological-reserves'
  | 'yasuni-sangay-parks'
  | 'condor-darwin-station'
  | 'sedentary-village'
  | 'andes-currents-map'
  | 'metate-maize-pits'
  | 'spondylus-cacao-barter'
  | 'basket-clay-fire'
  | 'kiln-burnish-stone'
  | 'coastal-clay-styles'
  | 'sierra-amazon-ceramics'
  | 'craft-specialization'
  | 'quito-pujili-potters'
  | 'textile-cloak-feather'
  | 'plant-animal-fibers'
  | 'vicus-peru-gold'
  | 'twin-cordilleras-peaks'
  | 'altiplano-river-basins'
  | 'four-climate-floors'
  | 'five-step-evacuation'
  | 'fragile-ecosystems'
  | 'urban-deforestation'
  | 'amazon-oil-spill'
  | 'galapagos-shark-alert'
  | 'six-protection-rules'
  | 'llactas-minga-work'
  | 'coastal-senorios-raft'
  | 'sierra-oriente-pukaras'
  | 'yahuarcocha-alliance'
  | 'guarani-world-forest'
  | 'diverse-ecuador-roots'
  | 'inec-census-clipboard'
  | 'regional-population-map'
  | 'saraguro-montubio-shuar'
  | 'fiestas-ecuador-parade'
  | 'natural-greenhouse'
  | 'co2-factories-kyoto'
  | 'floods-mosquito-health'
  | 'agriculture-coral-impact'
  | 'pacaritambo-moray-myth'
  | 'tiahuanaco-huari-legacy'
  | 'cusco-social-pyramid'
  | 'four-suyos-compass'
  | 'inca-gifts-diplomacy'
  | 'tomebamba-acllahuasi'
  | 'mitmaj-relocation'
  | 'huascar-atahualpa-war'
  | 'oberem-archaeology-route'
  | 'caranqui-sun-temple'
  | 'callo-volcanic-stones'
  | 'pumapungo-ingapirca'
  | 'aconcagua-frozen-mummy'
  | 'thirteen-nationalities'
  | 'montubio-cacao-train'
  | 'afro-esmeraldas-marimba'
  | 'migration-remittances'
  | 'intercultural-circle'
  | 'cotopaxi-glacier-melt'
  | 'quito-2011-wildfire'
  | 'rain-shift-farmers'
  | 'climate-health-vectors'
  | 'reusable-bag-recycling'
  // 18 unique topic cover motifs
  | 'cover-seed-dawn'
  | 'cover-coastal-cultures'
  | 'cover-amazon-canopy'
  | 'cover-galapagos-arch'
  | 'cover-protected-shield'
  | 'cover-real-alto'
  | 'cover-six-ceramics'
  | 'cover-loom-vicus'
  | 'cover-volcano-emergency'
  | 'cover-six-commitments'
  | 'cover-tianguez-market'
  | 'cover-census-culture'
  | 'cover-planet-fever'
  | 'cover-capac-nan'
  | 'cover-crisis-incario'
  | 'cover-ingapirca-stones'
  | 'cover-roots-mobility'
  | 'cover-ecuador-climate';

export interface SceneArtSpec {
  sky: SkyTheme;
  biome: BiomeLayer;
  motif: ForegroundMotif;
  accent: string;
  secondary: string;
  sunX: number;
  sunY: number;
  detailSeed: number;
}

export const SCENE_ART_SPECS: Record<string, SceneArtSpec> = {
  // Hero
  'hero-atlas': {
    sky: 'golden',
    biome: 'andes-volcanoes',
    motif: 'hero-ecuador',
    accent: '#B45309',
    secondary: '#047857',
    sunX: 650,
    sunY: 90,
    detailSeed: 1,
  },

  // 18 Topic Cover Cards (each completely distinct from any scene)
  'cover-u3-agricultura': {
    sky: 'dawn',
    biome: 'coast-river',
    motif: 'cover-seed-dawn',
    accent: '#D97706',
    secondary: '#15803D',
    sunX: 660,
    sunY: 95,
    detailSeed: 2,
  },
  'cover-u3-transicion': {
    sky: 'morning',
    biome: 'coast-ocean',
    motif: 'cover-coastal-cultures',
    accent: '#B45309',
    secondary: '#0369A1',
    sunX: 160,
    sunY: 85,
    detailSeed: 3,
  },
  'cover-u3-amazonia': {
    sky: 'tropical',
    biome: 'amazon-jungle',
    motif: 'cover-amazon-canopy',
    accent: '#047857',
    secondary: '#0F766E',
    sunX: 620,
    sunY: 80,
    detailSeed: 4,
  },
  'cover-u3-galapagos': {
    sky: 'noon',
    biome: 'galapagos-islands',
    motif: 'cover-galapagos-arch',
    accent: '#0369A1',
    secondary: '#1E293B',
    sunX: 670,
    sunY: 82,
    detailSeed: 5,
  },
  'cover-u3-areas': {
    sky: 'mist',
    biome: 'petrified-valley',
    motif: 'cover-protected-shield',
    accent: '#15803D',
    secondary: '#92400E',
    sunX: 200,
    sunY: 95,
    detailSeed: 6,
  },
  'cover-u4-nomadismo': {
    sky: 'golden',
    biome: 'coast-river',
    motif: 'cover-real-alto',
    accent: '#9A3412',
    secondary: '#CA8A04',
    sunX: 590,
    sunY: 90,
    detailSeed: 7,
  },
  'cover-u4-ceramica': {
    sky: 'sunset',
    biome: 'andes-valley',
    motif: 'cover-six-ceramics',
    accent: '#C2410C',
    secondary: '#78350F',
    sunX: 180,
    sunY: 110,
    detailSeed: 8,
  },
  'cover-u4-sociedades': {
    sky: 'morning',
    biome: 'high-plateau',
    motif: 'cover-loom-vicus',
    accent: '#B91C1C',
    secondary: '#D97706',
    sunX: 640,
    sunY: 85,
    detailSeed: 9,
  },
  'cover-u4-volcanes': {
    sky: 'glacial',
    biome: 'andes-volcanoes',
    motif: 'cover-volcano-emergency',
    accent: '#1D4ED8',
    secondary: '#DC2626',
    sunX: 150,
    sunY: 92,
    detailSeed: 10,
  },
  'cover-u4-cuidado': {
    sky: 'tropical',
    biome: 'mangrove',
    motif: 'cover-six-commitments',
    accent: '#059669',
    secondary: '#0369A1',
    sunX: 660,
    sunY: 85,
    detailSeed: 11,
  },
  'cover-u5-senorios': {
    sky: 'golden',
    biome: 'andes-valley',
    motif: 'cover-tianguez-market',
    accent: '#B45309',
    secondary: '#991B1B',
    sunX: 610,
    sunY: 82,
    detailSeed: 12,
  },
  'cover-u5-diversidad': {
    sky: 'noon',
    biome: 'coast-ocean',
    motif: 'cover-census-culture',
    accent: '#047857',
    secondary: '#D97706',
    sunX: 170,
    sunY: 80,
    detailSeed: 13,
  },
  'cover-u5-calentamiento': {
    sky: 'dusk',
    biome: 'modern-city',
    motif: 'cover-planet-fever',
    accent: '#DC2626',
    secondary: '#0284C7',
    sunX: 640,
    sunY: 98,
    detailSeed: 14,
  },
  'cover-u6-imperio': {
    sky: 'golden',
    biome: 'stone-city',
    motif: 'cover-capac-nan',
    accent: '#CA8A04',
    secondary: '#7C2D12',
    sunX: 160,
    sunY: 85,
    detailSeed: 15,
  },
  'cover-u6-crisis': {
    sky: 'dusk',
    biome: 'stone-city',
    motif: 'cover-crisis-incario',
    accent: '#991B1B',
    secondary: '#B45309',
    sunX: 650,
    sunY: 110,
    detailSeed: 16,
  },
  'cover-u6-huellas': {
    sky: 'morning',
    biome: 'high-plateau',
    motif: 'cover-ingapirca-stones',
    accent: '#D97706',
    secondary: '#57534E',
    sunX: 620,
    sunY: 78,
    detailSeed: 17,
  },
  'cover-u6-poblaciones': {
    sky: 'noon',
    biome: 'coast-river',
    motif: 'cover-roots-mobility',
    accent: '#047857',
    secondary: '#B45309',
    sunX: 155,
    sunY: 82,
    detailSeed: 18,
  },
  'cover-u6-clima': {
    sky: 'glacial',
    biome: 'andes-volcanoes',
    motif: 'cover-ecuador-climate',
    accent: '#0369A1',
    secondary: '#15803D',
    sunX: 645,
    sunY: 84,
    detailSeed: 19,
  },

  // === UNIT 3 (25 scenes) ===
  // 3.1 Agricultura (5)
  'u3-agri-1': { sky: 'dawn', biome: 'savanna', motif: 'nomad-hunters', accent: '#B45309', secondary: '#4D7C0F', sunX: 140, sunY: 105, detailSeed: 21 },
  'u3-agri-2': { sky: 'morning', biome: 'coast-river', motif: 'women-planting-seeds', accent: '#15803D', secondary: '#D97706', sunX: 640, sunY: 85, detailSeed: 22 },
  'u3-agri-3': { sky: 'golden', biome: 'andes-valley', motif: 'maize-harvest-tools', accent: '#CA8A04', secondary: '#9A3412', sunX: 610, sunY: 90, detailSeed: 23 },
  'u3-agri-4': { sky: 'tropical', biome: 'amazon-jungle', motif: 'conuco-milpa-fields', accent: '#166534', secondary: '#A16207', sunX: 190, sunY: 85, detailSeed: 24 },
  'u3-agri-5': { sky: 'golden', biome: 'coast-river', motif: 'conuco-milpa-fields', accent: '#B45309', secondary: '#047857', sunX: 640, sunY: 90, detailSeed: 25 }, // uses .jpg

  // 3.2 Transicion Ecuador (5)
  'u3-trans-1': { sky: 'morning', biome: 'coast-river', motif: 'river-migration', accent: '#0369A1', secondary: '#15803D', sunX: 150, sunY: 88, detailSeed: 26 },
  'u3-trans-2': { sky: 'noon', biome: 'coast-ocean', motif: 'las-vegas-sumpa', accent: '#0284C7', secondary: '#B45309', sunX: 650, sunY: 78, detailSeed: 27 },
  'u3-trans-3': { sky: 'sunset', biome: 'coast-river', motif: 'valdivia-venus-figurines', accent: '#C2410C', secondary: '#92400E', sunX: 165, sunY: 102, detailSeed: 28 },
  'u3-trans-4': { sky: 'golden', biome: 'andes-valley', motif: 'domesticated-animals', accent: '#9A3412', secondary: '#15803D', sunX: 620, sunY: 88, detailSeed: 29 },
  'u3-trans-5': { sky: 'golden', biome: 'savanna', motif: 'nomad-hunters', accent: '#B45309', secondary: '#78350F', sunX: 620, sunY: 95, detailSeed: 30 }, // uses Lucy .jpg

  // 3.3 Amazonia (5)
  'u3-amaz-1': { sky: 'tropical', biome: 'amazon-jungle', motif: 'amazon-cordilleras', accent: '#047857', secondary: '#CA8A04', sunX: 620, sunY: 82, detailSeed: 31 }, // uses amaz-gal .jpg
  'u3-amaz-2': { sky: 'noon', biome: 'amazon-jungle', motif: 'amazon-three-rivers', accent: '#0284C7', secondary: '#15803D', sunX: 655, sunY: 76, detailSeed: 32 },
  'u3-amaz-3': { sky: 'mist', biome: 'amazon-jungle', motif: 'yuca-cacao-guayusa', accent: '#166534', secondary: '#0F766E', sunX: 170, sunY: 92, detailSeed: 33 },
  'u3-amaz-4': { sky: 'dusk', biome: 'amazon-jungle', motif: 'oil-blocks-selva', accent: '#B45309', secondary: '#1E293B', sunX: 160, sunY: 100, detailSeed: 34 },
  'u3-amaz-5': { sky: 'golden', biome: 'amazon-jungle', motif: 'eight-amazon-peoples', accent: '#047857', secondary: '#C2410C', sunX: 635, sunY: 86, detailSeed: 35 },

  // 3.4 Galapagos (5)
  'u3-gal-1': { sky: 'volcanic', biome: 'galapagos-islands', motif: 'galapagos-volcanoes', accent: '#DC2626', secondary: '#0369A1', sunX: 150, sunY: 85, detailSeed: 36 },
  'u3-gal-2': { sky: 'noon', biome: 'galapagos-islands', motif: 'galapagos-volcanoes', accent: '#0284C7', secondary: '#047857', sunX: 660, sunY: 76, detailSeed: 37 }, // uses galapagos marina .jpg
  'u3-gal-3': { sky: 'morning', biome: 'galapagos-islands', motif: 'galapagos-tourism-crops', accent: '#15803D', secondary: '#0284C7', sunX: 185, sunY: 82, detailSeed: 38 },
  'u3-gal-4': { sky: 'dawn', biome: 'coast-ocean', motif: 'galapagos-law-protection', accent: '#0369A1', secondary: '#047857', sunX: 645, sunY: 88, detailSeed: 39 },
  'u3-gal-5': { sky: 'golden', biome: 'coast-ocean', motif: 'galapagos-fishing-gear', accent: '#B45309', secondary: '#0369A1', sunX: 150, sunY: 96, detailSeed: 40 },

  // 3.5 Areas protegidas (5)
  'u3-area-1': { sky: 'morning', biome: 'andes-valley', motif: 'mae-twenty-percent', accent: '#15803D', secondary: '#0369A1', sunX: 650, sunY: 82, detailSeed: 41 },
  'u3-area-2': { sky: 'mist', biome: 'andes-volcanoes', motif: 'ecological-reserves', accent: '#047857', secondary: '#475569', sunX: 170, sunY: 90, detailSeed: 42 },
  'u3-area-3': { sky: 'tropical', biome: 'amazon-jungle', motif: 'yasuni-sangay-parks', accent: '#166534', secondary: '#D97706', sunX: 630, sunY: 84, detailSeed: 43 },
  'u3-area-4': { sky: 'golden', biome: 'petrified-valley', motif: 'ecological-reserves', accent: '#92400E', secondary: '#15803D', sunX: 640, sunY: 86, detailSeed: 44 }, // uses Puyango .jpg
  'u3-area-5': { sky: 'noon', biome: 'galapagos-islands', motif: 'condor-darwin-station', accent: '#0369A1', secondary: '#15803D', sunX: 175, sunY: 78, detailSeed: 45 },

  // === UNIT 4 (25 scenes) ===
  // 4.1 Nomadismo y Valdivia (5)
  'u4-nom-1': { sky: 'morning', biome: 'coast-river', motif: 'sedentary-village', accent: '#B45309', secondary: '#15803D', sunX: 155, sunY: 88, detailSeed: 46 },
  'u4-nom-2': { sky: 'noon', biome: 'coast-ocean', motif: 'andes-currents-map', accent: '#0284C7', secondary: '#15803D', sunX: 645, sunY: 78, detailSeed: 47 },
  'u4-nom-3': { sky: 'golden', biome: 'coast-river', motif: 'sedentary-village', accent: '#B45309', secondary: '#0369A1', sunX: 610, sunY: 90, detailSeed: 48 }, // uses Real Alto .jpg
  'u4-nom-4': { sky: 'sunset', biome: 'coast-river', motif: 'metate-maize-pits', accent: '#9A3412', secondary: '#CA8A04', sunX: 170, sunY: 100, detailSeed: 49 },
  'u4-nom-5': { sky: 'golden', biome: 'coast-ocean', motif: 'spondylus-cacao-barter', accent: '#DC2626', secondary: '#D97706', sunX: 635, sunY: 88, detailSeed: 50 },

  // 4.2 Ceramica (5)
  'u4-cer-1': { sky: 'dawn', biome: 'coast-river', motif: 'basket-clay-fire', accent: '#C2410C', secondary: '#78350F', sunX: 160, sunY: 95, detailSeed: 51 },
  'u4-cer-2': { sky: 'dusk', biome: 'andes-valley', motif: 'kiln-burnish-stone', accent: '#B45309', secondary: '#292524', sunX: 650, sunY: 104, detailSeed: 52 },
  'u4-cer-3': { sky: 'golden', biome: 'andes-volcanoes', motif: 'kiln-burnish-stone', accent: '#C2410C', secondary: '#047857', sunX: 620, sunY: 86, detailSeed: 53 }, // uses vol-cer .jpg
  'u4-cer-4': { sky: 'noon', biome: 'coast-ocean', motif: 'coastal-clay-styles', accent: '#B91C1C', secondary: '#0284C7', sunX: 155, sunY: 80, detailSeed: 54 },
  'u4-cer-5': { sky: 'morning', biome: 'high-plateau', motif: 'sierra-amazon-ceramics', accent: '#78350F', secondary: '#15803D', sunX: 640, sunY: 84, detailSeed: 55 },

  // 4.3 Sociedades y textil (5)
  'u4-soc-1': { sky: 'morning', biome: 'andes-valley', motif: 'craft-specialization', accent: '#B45309', secondary: '#15803D', sunX: 170, sunY: 82, detailSeed: 56 },
  'u4-soc-2': { sky: 'golden', biome: 'high-plateau', motif: 'quito-pujili-potters', accent: '#C2410C', secondary: '#0369A1', sunX: 630, sunY: 86, detailSeed: 57 },
  'u4-soc-3': { sky: 'dawn', biome: 'andes-valley', motif: 'textile-cloak-feather', accent: '#B91C1C', secondary: '#D97706', sunX: 155, sunY: 94, detailSeed: 58 },
  'u4-soc-4': { sky: 'noon', biome: 'andes-valley', motif: 'plant-animal-fibers', accent: '#047857', secondary: '#92400E', sunX: 650, sunY: 78, detailSeed: 59 },
  'u4-soc-5': { sky: 'sunset', biome: 'savanna', motif: 'vicus-peru-gold', accent: '#CA8A04', secondary: '#991B1B', sunX: 170, sunY: 102, detailSeed: 60 },

  // 4.4 Volcanes y climas (5)
  'u4-vol-1': { sky: 'glacial', biome: 'andes-volcanoes', motif: 'twin-cordilleras-peaks', accent: '#1D4ED8', secondary: '#475569', sunX: 150, sunY: 82, detailSeed: 61 },
  'u4-vol-2': { sky: 'morning', biome: 'andes-valley', motif: 'altiplano-river-basins', accent: '#0284C7', secondary: '#15803D', sunX: 645, sunY: 80, detailSeed: 62 },
  'u4-vol-3': { sky: 'rain', biome: 'coast-ocean', motif: 'four-climate-floors', accent: '#0369A1', secondary: '#15803D', sunX: 165, sunY: 88, detailSeed: 63 },
  'u4-vol-4': { sky: 'volcanic', biome: 'andes-volcanoes', motif: 'five-step-evacuation', accent: '#DC2626', secondary: '#B45309', sunX: 650, sunY: 92, detailSeed: 64 }, // uses Cotopaxi prevencion .jpg
  'u4-vol-5': { sky: 'noon', biome: 'andes-valley', motif: 'five-step-evacuation', accent: '#DC2626', secondary: '#047857', sunX: 175, sunY: 82, detailSeed: 65 },

  // 4.5 Cuidado de areas (5)
  'u4-cuid-1': { sky: 'mist', biome: 'andes-valley', motif: 'fragile-ecosystems', accent: '#15803D', secondary: '#0369A1', sunX: 640, sunY: 88, detailSeed: 66 },
  'u4-cuid-2': { sky: 'dusk', biome: 'modern-city', motif: 'urban-deforestation', accent: '#9A3412', secondary: '#475569', sunX: 160, sunY: 102, detailSeed: 67 },
  'u4-cuid-3': { sky: 'volcanic', biome: 'amazon-jungle', motif: 'amazon-oil-spill', accent: '#292524', secondary: '#DC2626', sunX: 630, sunY: 94, detailSeed: 68 },
  'u4-cuid-4': { sky: 'rain', biome: 'galapagos-islands', motif: 'galapagos-shark-alert', accent: '#0369A1', secondary: '#B91C1C', sunX: 155, sunY: 90, detailSeed: 69 },
  'u4-cuid-5': { sky: 'morning', biome: 'mangrove', motif: 'six-protection-rules', accent: '#059669', secondary: '#D97706', sunX: 650, sunY: 80, detailSeed: 70 },

  // === UNIT 5 (15 scenes) ===
  // 5.1 Senorios etnicos (5)
  'u5-sen-1': { sky: 'golden', biome: 'andes-valley', motif: 'llactas-minga-work', accent: '#B45309', secondary: '#047857', sunX: 630, sunY: 86, detailSeed: 71 }, // uses senorios .jpg
  'u5-sen-2': { sky: 'noon', biome: 'coast-ocean', motif: 'coastal-senorios-raft', accent: '#0284C7', secondary: '#CA8A04', sunX: 645, sunY: 78, detailSeed: 72 },
  'u5-sen-3': { sky: 'sunset', biome: 'stone-city', motif: 'sierra-oriente-pukaras', accent: '#9A3412', secondary: '#15803D', sunX: 160, sunY: 100, detailSeed: 73 },
  'u5-sen-4': { sky: 'dusk', biome: 'andes-valley', motif: 'yahuarcocha-alliance', accent: '#991B1B', secondary: '#047857', sunX: 625, sunY: 96, detailSeed: 74 },
  'u5-sen-5': { sky: 'morning', biome: 'amazon-jungle', motif: 'guarani-world-forest', accent: '#15803D', secondary: '#B45309', sunX: 165, sunY: 84, detailSeed: 75 },

  // 5.2 Diversidad y censo (5)
  'u5-div-1': { sky: 'dawn', biome: 'coast-river', motif: 'diverse-ecuador-roots', accent: '#B45309', secondary: '#047857', sunX: 155, sunY: 90, detailSeed: 76 },
  'u5-div-2': { sky: 'morning', biome: 'modern-city', motif: 'inec-census-clipboard', accent: '#0369A1', secondary: '#D97706', sunX: 650, sunY: 82, detailSeed: 77 },
  'u5-div-3': { sky: 'noon', biome: 'andes-valley', motif: 'regional-population-map', accent: '#047857', secondary: '#1D4ED8', sunX: 165, sunY: 78, detailSeed: 78 },
  'u5-div-4': { sky: 'golden', biome: 'high-plateau', motif: 'saraguro-montubio-shuar', accent: '#B91C1C', secondary: '#CA8A04', sunX: 640, sunY: 86, detailSeed: 79 },
  'u5-div-5': { sky: 'night', biome: 'stone-city', motif: 'fiestas-ecuador-parade', accent: '#D97706', secondary: '#DB2777', sunX: 635, sunY: 78, detailSeed: 80 },

  // 5.3 Calentamiento global (5)
  'u5-cal-1': { sky: 'morning', biome: 'andes-volcanoes', motif: 'natural-greenhouse', accent: '#0284C7', secondary: '#CA8A04', sunX: 160, sunY: 80, detailSeed: 81 },
  'u5-cal-2': { sky: 'dusk', biome: 'modern-city', motif: 'co2-factories-kyoto', accent: '#DC2626', secondary: '#475569', sunX: 645, sunY: 98, detailSeed: 82 },
  'u5-cal-3': { sky: 'rain', biome: 'coast-river', motif: 'floods-mosquito-health', accent: '#0369A1', secondary: '#DC2626', sunX: 170, sunY: 92, detailSeed: 83 },
  'u5-cal-4': { sky: 'sunset', biome: 'mangrove', motif: 'agriculture-coral-impact', accent: '#EA580C', secondary: '#0284C7', sunX: 630, sunY: 100, detailSeed: 84 },
  'u5-cal-5': { sky: 'noon', biome: 'mangrove', motif: 'natural-greenhouse', accent: '#047857', secondary: '#0284C7', sunX: 645, sunY: 82, detailSeed: 85 }, // uses planeta .jpg

  // === UNIT 6 (25 scenes) ===
  // 6.1 Imperio inca (5)
  'u6-imp-1': { sky: 'dawn', biome: 'stone-city', motif: 'pacaritambo-moray-myth', accent: '#CA8A04', secondary: '#15803D', sunX: 155, sunY: 90, detailSeed: 86 },
  'u6-imp-2': { sky: 'morning', biome: 'high-plateau', motif: 'tiahuanaco-huari-legacy', accent: '#9A3412', secondary: '#57534E', sunX: 645, sunY: 82, detailSeed: 87 },
  'u6-imp-3': { sky: 'golden', biome: 'stone-city', motif: 'cusco-social-pyramid', accent: '#B45309', secondary: '#991B1B', sunX: 165, sunY: 85, detailSeed: 88 },
  'u6-imp-4': { sky: 'noon', biome: 'andes-volcanoes', motif: 'four-suyos-compass', accent: '#CA8A04', secondary: '#047857', sunX: 635, sunY: 78, detailSeed: 89 },
  'u6-imp-5': { sky: 'golden', biome: 'stone-city', motif: 'four-suyos-compass', accent: '#B45309', secondary: '#78350F', sunX: 640, sunY: 86, detailSeed: 90 }, // uses incas ingapirca .jpg

  // 6.2 Crisis del incario (5)
  'u6-cri-1': { sky: 'morning', biome: 'andes-valley', motif: 'inca-gifts-diplomacy', accent: '#B45309', secondary: '#15803D', sunX: 160, sunY: 82, detailSeed: 91 },
  'u6-cri-2': { sky: 'golden', biome: 'stone-city', motif: 'tomebamba-acllahuasi', accent: '#9A3412', secondary: '#CA8A04', sunX: 645, sunY: 85, detailSeed: 92 },
  'u6-cri-3': { sky: 'sunset', biome: 'andes-valley', motif: 'mitmaj-relocation', accent: '#B45309', secondary: '#475569', sunX: 170, sunY: 98, detailSeed: 93 },
  'u6-cri-4': { sky: 'dusk', biome: 'andes-volcanoes', motif: 'huascar-atahualpa-war', accent: '#991B1B', secondary: '#78350F', sunX: 635, sunY: 102, detailSeed: 94 },
  'u6-cri-5': { sky: 'dusk', biome: 'stone-city', motif: 'huascar-atahualpa-war', accent: '#CA8A04', secondary: '#991B1B', sunX: 635, sunY: 96, detailSeed: 95 }, // uses Cajamarca .jpg

  // 6.3 Huellas incas (5)
  'u6-hue-1': { sky: 'morning', biome: 'andes-volcanoes', motif: 'oberem-archaeology-route', accent: '#B45309', secondary: '#0369A1', sunX: 155, sunY: 82, detailSeed: 96 },
  'u6-hue-2': { sky: 'noon', biome: 'high-plateau', motif: 'caranqui-sun-temple', accent: '#CA8A04', secondary: '#78350F', sunX: 650, sunY: 76, detailSeed: 97 },
  'u6-hue-3': { sky: 'glacial', biome: 'andes-volcanoes', motif: 'callo-volcanic-stones', accent: '#292524', secondary: '#1D4ED8', sunX: 170, sunY: 84, detailSeed: 98 },
  'u6-hue-4': { sky: 'golden', biome: 'stone-city', motif: 'pumapungo-ingapirca', accent: '#B45309', secondary: '#15803D', sunX: 630, sunY: 86, detailSeed: 99 },
  'u6-hue-5': { sky: 'glacial', biome: 'andes-volcanoes', motif: 'aconcagua-frozen-mummy', accent: '#0369A1', secondary: '#475569', sunX: 160, sunY: 82, detailSeed: 100 },

  // 6.4 Poblaciones y movilidad (5)
  'u6-pob-1': { sky: 'tropical', biome: 'amazon-jungle', motif: 'thirteen-nationalities', accent: '#047857', secondary: '#B45309', sunX: 645, sunY: 84, detailSeed: 101 },
  'u6-pob-2': { sky: 'golden', biome: 'coast-river', motif: 'montubio-cacao-train', accent: '#78350F', secondary: '#15803D', sunX: 160, sunY: 88, detailSeed: 102 },
  'u6-pob-3': { sky: 'sunset', biome: 'coast-ocean', motif: 'afro-esmeraldas-marimba', accent: '#C2410C', secondary: '#047857', sunX: 635, sunY: 96, detailSeed: 103 },
  'u6-pob-4': { sky: 'dawn', biome: 'modern-city', motif: 'migration-remittances', accent: '#0369A1', secondary: '#D97706', sunX: 155, sunY: 92, detailSeed: 104 },
  'u6-pob-5': { sky: 'morning', biome: 'andes-valley', motif: 'intercultural-circle', accent: '#047857', secondary: '#B45309', sunX: 650, sunY: 82, detailSeed: 105 },

  // 6.5 Cambio climatico Ecuador (5)
  'u6-cli-1': { sky: 'glacial', biome: 'andes-volcanoes', motif: 'cotopaxi-glacier-melt', accent: '#0284C7', secondary: '#DC2626', sunX: 165, sunY: 84, detailSeed: 106 },
  'u6-cli-2': { sky: 'volcanic', biome: 'modern-city', motif: 'quito-2011-wildfire', accent: '#EA580C', secondary: '#991B1B', sunX: 640, sunY: 94, detailSeed: 107 },
  'u6-cli-3': { sky: 'rain', biome: 'andes-valley', motif: 'rain-shift-farmers', accent: '#0369A1', secondary: '#A16207', sunX: 160, sunY: 90, detailSeed: 108 },
  'u6-cli-4': { sky: 'dusk', biome: 'mangrove', motif: 'climate-health-vectors', accent: '#DC2626', secondary: '#047857', sunX: 630, sunY: 96, detailSeed: 109 },
  'u6-cli-5': { sky: 'morning', biome: 'modern-city', motif: 'reusable-bag-recycling', accent: '#15803D', secondary: '#0284C7', sunX: 650, sunY: 80, detailSeed: 110 },
};
