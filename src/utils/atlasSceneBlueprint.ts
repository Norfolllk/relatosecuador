import { BaseAtlasEntry } from '../data/timelineAtlasBaseData';
import { Scene3DBiome } from './atlasScene3DStore';

export type BlueprintLandform =
  | 'volcano_caldera'
  | 'archipelago_ocean'
  | 'terraced_hill'
  | 'river_valley'
  | 'canyon_cave'
  | 'urban_plaza'
  | 'rainforest_plain';

export interface SceneBlueprint {
  landform: BlueprintLandform;
  biome: Scene3DBiome;
  accentHex: string;
  topHex: string;
  edgeHex: string;
  strataHexes: [string, string, string];
  backdropColors: [string, string];
  skyHex: string;
  fogHex: string;
  waterHex: string;
  foliageHex: string;
  // Reconstructed landscape & architectural elements parsed directly from ficha + summary + name
  hasVolcano: boolean;
  hasGlacierSnow: boolean;
  hasLagoon: boolean;
  hasOcean: boolean;
  hasRiver: boolean;
  hasWaterfall: boolean;
  hasMangroves: boolean;
  hasParamo: boolean;
  hasCamellones: boolean;
  hasTerracesOrTolas: boolean;
  hasIncaStone: boolean;
  hasColonialPlaza: boolean;
  hasRailway: boolean;
  hasOilPlatform: boolean;
  hasExcavation: boolean;
  hasStiltHouses: boolean;
  hasRoundHuts: boolean;
  hasRectHouses: boolean;
  hasPortOrBoats: boolean;
  hasCampOrNomads: boolean;
  hasCorralAndLlamas: boolean;
  hasCrops: boolean;
  hasTradeOrPottery: boolean;
  hasBirds: boolean;
  hasProtectedPark: boolean;
  hasSplitCompare: boolean;
  /** Real 3-view texts from entry.ficha[6] (superior, isometrica, suelo) */
  viewDescriptions: [string, string, string];
  /** Short Spanish tags naming every feature recreated in the 3D island */
  reconstructedTags: string[];
  subtitle: string;
}

function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

/**
 * Analyzes an Atlas entry's real name, summary, location, tags, and 3-view `ficha`
 * descriptions to build a deterministic, authentic 3D museum-island scene blueprint.
 */
export function extractSceneBlueprint(entry: BaseAtlasEntry, overrideBiome?: Scene3DBiome): SceneBlueprint {
  const fViews = Array.isArray(entry.ficha?.[6]) ? entry.ficha[6] : [];
  const fSurroundings = Array.isArray(entry.ficha?.[7]) ? entry.ficha[7] : [];
  const v0 = String(fViews[0] ?? '').trim();
  const v1 = String(fViews[1] ?? '').trim();
  const v2 = String(fViews[2] ?? '').trim();

  const rawText = [
    entry.name,
    entry.summary,
    entry.location,
    entry.period,
    entry.geo.regionLabel,
    entry.tags.join(' '),
    v0,
    v1,
    v2,
    fSurroundings.join(' '),
  ].join(' ');

  const text = normalize(rawText);
  const has = (re: RegExp) => re.test(text);

  const hasVolcano = has(/\b(volcan|caldera|crater|magma|lava|erupcion|ceniza|penacho|cotopaxi|chimborazo|tungurahua|sangay|reventador|antisana|pichincha|wolf)\b/);
  const hasGlacierSnow = has(/\b(nevado|nieve|glaciar|hielo|cumbre blanca|cotopaxi|chimborazo|antisana|cayambe)\b/);
  const hasLagoon = has(/\b(laguna|lago|cocha|espejo de agua|humedal|cajas|cuicocha|quilotoa|el junco|yahuarcocha|limoncocha)\b/);
  const hasOcean =
    Boolean(entry.geo.isGalapagos || entry.isGalapagos) ||
    has(/\b(oceano|mar |marino|playa|costa|litoral|peninsula|bahia|isla|archipielago|galapagos|pacifico|manglar|muelle|puerto)\b/);
  const hasRiver = has(/\b(rio|rios|meandro|afluente|quebrada|canal|canales|delta|confluencia|arroyo|ribere|cuenca|guayas|napo|pastaza|santiago|upano|esmeraldas|aguarico|coca)\b/);
  const hasWaterfall = has(/\b(cascada|catarata|salto de agua|chorrera de agua)\b/);
  const hasMangroves = has(/\b(manglar|manglares|estuario)\b/);
  const hasParamo = has(/\b(paramo|frailejon|espeletia|altoandin|oso de anteojos|neblina|el angel|cajas)\b/);
  const hasCamellones = has(/\b(camellon|camellones|franjas elevadas|campos drenados|zanja)\b/);
  const hasTerracesOrTolas = has(/\b(terraza|terrazas|tola|tolas|piramide|plataforma|monticulo|loma|fortaleza|pucara|escalonad|cerro|observatorio)\b/);
  const hasIncaStone = has(/\b(inca|ingapirca|tomebamba|qhapac|calzada|canteria|muralla|muro de piedra|tambo|pucara|cusco|machu picchu|ushnu|camino inca|piedra labrada|sillar|choquequirao)\b/);
  const hasColonialPlaza = has(/\b(iglesia|catedral|convento|campanario|cupula|plaza mayor|plaza grande|colonial|arco|balcon|museo|palacio|carondelet|san francisco|la compania|centro historico|constitucion|ley |tratado|independencia|ciudad|quito|cuenca|guayaquil)\b/);
  const hasRailway = has(/\b(ferrocarril|tren|via ferrea|estacion|locomotora|nariz del diablo|alfaro)\b/);
  const hasOilPlatform = has(/\b(petrol|oleoducto|plataforma petrolera|pozo|bloque|refineria|hidrocarburo)\b/);
  const hasExcavation = has(/\b(excavacion|fosil|lucy|hadar|restos|entierro|sumpa|amantes|cementerio|trinchera|estratigraf|paleontolog|arqueolog|cueva|caverna|barranco|tayos)\b/);
  const hasStiltHouses = has(/\b(pilote|pilotes|palafito|zanco|elevada sobre)\b/);
  const hasRoundHuts = has(/\b(choza|chozas|eliptic|circular|maloca|bohio|conic|churuata|cabana)\b/);
  const hasRectHouses = has(/\b(casa|casas|aldea|aldeas|caserio|vivienda|taller|mercado|tianguez|hacienda|finca|barrio|pueblo|recinto|templo|edificio)\b/);
  const hasPortOrBoats = has(/\b(puerto|barco|balsa|canoa|lancha|embarcacion|pesca|muelle|navegacion|velero|carabela|vapor|maritimo|artes de pesca|guardaparques|reserva marina)\b/);
  const hasCampOrNomads = has(/\b(campamento|nomada|refugio|fogon|fogata|hoguera|desmontable|caza|recoleccion|paleoindio|semisedentar)\b/);
  const hasCorralAndLlamas = has(/\b(corral|corrales|llama|llamas|alpaca|camelid|ganado|pastoreo|domesticacion animal)\b/);
  const hasCrops = has(/\b(maiz|milpa|cultivo|parcela|huerto|chacra|conuco|cacao|yuca|papa|cafe|citrico|banano|semilla|agricola|cosecha|vega)\b/);
  const hasTradeOrPottery = has(/\b(ceramica|alfareria|vasija|olla|trueque|intercambio|mercado|tianguez|spondylus|concha|cesteria|telar|taller|artesania|botella|figurina|venus)\b/);
  const hasBirds = has(/\b(fragata|condor|tucan|guacamayo|ave|aves|pajaro|fauna|colibri|albatros)\b/);
  const hasProtectedPark = has(/\b(area protegida|parque nacional|reserva|guardaparque|bosque protector|yasuni|cuyabeno|podocarpus|cajas|sangay|machalilla|ecologic)\b/);
  const hasSplitCompare = has(/\b(dos bloques|comparacion|comparar|tres bloques|en dos recuadros|junto a|aparte,)\b/);

  // Infer biome (allowing user override from modal dock)
  let biome: Scene3DBiome = overrideBiome ?? 'andes';
  if (!overrideBiome) {
    if (entry.geo.isGalapagos || entry.isGalapagos || has(/\b(galapagos|isabela|santa cruz|san cristobal|floreana|wolf|el junco)\b/)) {
      biome = 'galapagos';
    } else if (has(/\b(amazon|oriente|napo|pastaza|yasuni|cuyabeno|shuar|cofan|quijos|waorani|huaorani|siona|secoya|achuar|zaparo|maloca|chacra|conuco|petrol|upano|tayos)\b/)) {
      biome = 'amazonia';
    } else if (hasOcean && !hasParamo) {
      biome = 'costa';
    } else if (hasColonialPlaza || hasRailway || entry.kind === 'hito') {
      biome = hasVolcano || hasParamo || hasIncaStone ? 'andes' : 'urbano';
    } else {
      biome = 'andes';
    }
  }

  // Pick landform archetype
  let landform: BlueprintLandform = 'river_valley';
  if (hasVolcano && (biome === 'galapagos' || has(/\b(caldera|crater|erupcion|magma|penacho)\b/))) {
    landform = 'volcano_caldera';
  } else if (hasExcavation && has(/\b(cueva|caverna|barranco|fosil|hadar|tayos)\b/)) {
    landform = 'canyon_cave';
  } else if (hasColonialPlaza || hasRailway) {
    landform = 'urban_plaza';
  } else if (hasTerracesOrTolas || hasIncaStone) {
    landform = 'terraced_hill';
  } else if (biome === 'galapagos' || (hasOcean && !hasRiver)) {
    landform = 'archipelago_ocean';
  } else if (biome === 'amazonia') {
    landform = hasRiver ? 'river_valley' : 'rainforest_plain';
  } else if (hasRiver || hasCamellones || hasLagoon) {
    landform = 'river_valley';
  } else if (biome === 'costa') {
    landform = 'archipelago_ocean';
  } else {
    landform = 'terraced_hill';
  }

  // Palette per biome + landform
  const palByBiome: Record<
    Scene3DBiome,
    {
      accentHex: string;
      topHex: string;
      edgeHex: string;
      strataHexes: [string, string, string];
      backdropColors: [string, string];
      skyHex: string;
      fogHex: string;
      waterHex: string;
      foliageHex: string;
    }
  > = {
    andes: {
      accentHex: '#b45309',
      topHex: '#b8aa7a',
      edgeHex: '#6c563e',
      strataHexes: ['#aa8e62', '#7c5d41', '#513d2c'],
      backdropColors: ['#819163', '#6e7e52'],
      skyHex: '#e6e0cc',
      fogHex: '#e6e0cc',
      waterHex: '#3f95ad',
      foliageHex: '#50783c',
    },
    costa: {
      accentHex: '#c2410c',
      topHex: '#d2be8f',
      edgeHex: '#8a6f4c',
      strataHexes: ['#c4aa76', '#91744e', '#5e4933'],
      backdropColors: ['#95a16a', '#b0a672'],
      skyHex: '#efe2c6',
      fogHex: '#efe2c6',
      waterHex: '#288ca8',
      foliageHex: '#4f803c',
    },
    amazonia: {
      accentHex: '#15803d',
      topHex: '#7fa152',
      edgeHex: '#52402d',
      strataHexes: ['#6b7c42', '#78563a', '#453528'],
      backdropColors: ['#4f7c3c', '#3d6631'],
      skyHex: '#dce6d4',
      fogHex: '#dce6d4',
      waterHex: '#3499a8',
      foliageHex: '#3c6e32',
    },
    galapagos: {
      accentHex: '#0369a1',
      topHex: '#6b655c',
      edgeHex: '#31373d',
      strataHexes: ['#635d56', '#3d3935', '#22262b'],
      backdropColors: ['#57524b', '#3e4738'],
      skyHex: '#d9e7ee',
      fogHex: '#d9e7ee',
      waterHex: '#1c7696',
      foliageHex: '#486e39',
    },
    urbano: {
      accentHex: '#7c2d12',
      topHex: '#c4ba9e',
      edgeHex: '#695f50',
      strataHexes: ['#aba089', '#7d7260', '#4f473c'],
      backdropColors: ['#8c9574', '#9aa080'],
      skyHex: '#eae3d2',
      fogHex: '#eae3d2',
      waterHex: '#3f8ca0',
      foliageHex: '#4e7540',
    },
  };

  const p = palByBiome[biome];
  const reconstructedTags: string[] = [];
  if (hasVolcano) reconstructedTags.push(hasGlacierSnow ? 'Nevado / volcán' : 'Volcán / caldera');
  if (hasLagoon) reconstructedTags.push('Laguna');
  if (hasOcean) reconstructedTags.push('Costa / océano');
  if (hasRiver) reconstructedTags.push('Río / canales');
  if (hasWaterfall) reconstructedTags.push('Cascada');
  if (hasMangroves) reconstructedTags.push('Manglar');
  if (hasParamo) reconstructedTags.push('Páramo');
  if (hasCamellones) reconstructedTags.push('Camellones');
  if (hasTerracesOrTolas) reconstructedTags.push('Terrazas / tolas');
  if (hasIncaStone) reconstructedTags.push('Arquitectura de piedra');
  if (hasColonialPlaza) reconstructedTags.push('Plaza / patrimonio');
  if (hasRailway) reconstructedTags.push('Ferrocarril');
  if (hasOilPlatform) reconstructedTags.push('Plataforma petrolera');
  if (hasExcavation) reconstructedTags.push('Excavación / restos');
  if (hasStiltHouses) reconstructedTags.push('Casas en pilotes');
  if (hasRoundHuts) reconstructedTags.push('Chozas / maloca');
  else if (hasRectHouses) reconstructedTags.push('Aldea / viviendas');
  if (hasPortOrBoats) reconstructedTags.push('Embarcaciones / puerto');
  if (hasCampOrNomads) reconstructedTags.push('Campamento / fogata');
  if (hasCorralAndLlamas) reconstructedTags.push('Corral / llamas');
  if (hasCrops) reconstructedTags.push('Cultivos / chacra');
  if (hasTradeOrPottery) reconstructedTags.push('Cerámica / trueque');
  if (hasProtectedPark) reconstructedTags.push('Área protegida');

  if (reconstructedTags.length === 0) {
    reconstructedTags.push(
      biome === 'amazonia'
        ? 'Selva y río'
        : biome === 'costa'
        ? 'Paisaje costero'
        : biome === 'galapagos'
        ? 'Isla volcánica'
        : biome === 'urbano'
        ? 'Plaza histórica'
        : 'Relieve andino'
    );
  }

  const subtitle =
    reconstructedTags.slice(0, 3).join(' · ') ||
    entry.geo.regionLabel ||
    entry.location;

  return {
    landform,
    biome,
    ...p,
    hasVolcano,
    hasGlacierSnow,
    hasLagoon,
    hasOcean,
    hasRiver,
    hasWaterfall,
    hasMangroves,
    hasParamo,
    hasCamellones,
    hasTerracesOrTolas,
    hasIncaStone,
    hasColonialPlaza,
    hasRailway,
    hasOilPlatform,
    hasExcavation,
    hasStiltHouses,
    hasRoundHuts,
    hasRectHouses,
    hasPortOrBoats,
    hasCampOrNomads,
    hasCorralAndLlamas,
    hasCrops,
    hasTradeOrPottery,
    hasBirds,
    hasProtectedPark,
    hasSplitCompare,
    viewDescriptions: [v0, v1, v2],
    reconstructedTags,
    subtitle,
  };
}
