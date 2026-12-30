import { CharacterId, UnitId } from './curriculum';

export type TopicGameEngine =
  | 'crop-puzzle'
  | 'timeline'
  | 'hidden-find'
  | 'ocean-patrol'
  | 'connect-lines'
  | 'barter'
  | 'memory'
  | 'loom-weaver'
  | 'backpack'
  | 'decision'
  | 'crossword'
  | 'census'
  | 'climate'
  | 'maze'
  | 'comic-order'
  | 'stone-puzzle'
  | 'wordsearch'
  | 'recycling-belt';

export interface TopicGameBase {
  id: string;
  storyId: string;
  unitId: UnitId;
  topicNumber: number;
  title: string;
  gameTitle: string;
  mechanicLabel: string;
  shortDescription: string;
  howToPlay: string;
  guideCharacter: CharacterId;
  coverImage: string;
  engine: TopicGameEngine;
  totalPoints: number;
}

/* 1. Crop Planting + Tile Puzzle (u3-agricultura) */
export interface CropSlotTarget {
  id: string;
  systemName: string;
  terrainDesc: string;
  correctSeedId: string;
  fact: string;
}
export interface CropPuzzleGameData extends TopicGameBase {
  engine: 'crop-puzzle';
  puzzleImage: string;
  seeds: { id: string; label: string; detail: string }[];
  slots: CropSlotTarget[];
}

/* 2. Timeline (u3-transicion-ecuador) */
export interface TimelineCard {
  id: string;
  eraLabel: string;
  title: string;
  detail: string;
  image: string;
  order: number;
  fact: string;
}
export interface TimelineGameData extends TopicGameBase {
  engine: 'timeline';
  directionLabel: string;
  cards: TimelineCard[];
}

/* 3. Hidden Find / Buscar y encontrar (u3-amazonia) */
export interface HiddenTarget {
  id: string;
  label: string;
  clue: string;
  x: number; // % 0..100
  y: number; // % 0..100
  radius: number; // % tolerance
  fact: string;
}
export interface HiddenFindGameData extends TopicGameBase {
  engine: 'hidden-find';
  sceneImage: string;
  targets: HiddenTarget[];
}

/* 4. Ocean Patrol Arcade (u3-galapagos) */
export interface OceanDriftItem {
  id: string;
  label: string;
  detail: string;
  action: 'protect' | 'regulate';
  fact: string;
}
export interface OceanPatrolGameData extends TopicGameBase {
  engine: 'ocean-patrol';
  seaImage: string;
  items: OceanDriftItem[];
}

/* 5. Connect Lines / Unir con líneas (u3-areas-protegidas) */
export interface ConnectPair {
  id: string;
  leftLabel: string;
  leftSub: string;
  rightLabel: string;
  rightSub: string;
  fact: string;
}
export interface ConnectLinesGameData extends TopicGameBase {
  engine: 'connect-lines';
  leftHeader: string;
  rightHeader: string;
  pairs: ConnectPair[];
}

/* 6. Real Alto Barter Market (u4-nomadismo-valdivia) */
export interface BarterGood {
  id: string;
  label: string;
  value: number;
}
export interface BarterContract {
  id: string;
  region: string;
  partnerName: string;
  requestText: string;
  neededTarget: number;
  image: string;
  rewardName: string;
  fact: string;
  hint: string;
  preferredGoodId: string;
}
export interface BarterGameData extends TopicGameBase {
  engine: 'barter';
  initialInventory: BarterGood[];
  contracts: BarterContract[];
}

/* 7. Ceramic Memory Match (u4-ceramica) */
export interface MemoryPairData {
  id: string;
  conceptTitle: string;
  conceptDetail: string;
  matchTitle: string;
  matchDetail: string;
  image: string;
  fact: string;
}
export interface MemoryGameData extends TopicGameBase {
  engine: 'memory';
  theme: 'ceramic';
  pairs: MemoryPairData[];
}

/* 8. Loom Weaver (u4-sociedades-textil) */
export interface LoomFiberCard {
  id: string;
  label: string;
  origin: 'natural' | 'synthetic';
  categoryLabel: string;
  colorHex: string;
  fact: string;
}
export interface LoomWeaverGameData extends TopicGameBase {
  engine: 'loom-weaver';
  loomImage: string;
  fibers: LoomFiberCard[];
}

/* 9. Emergency Backpack + Volcano Altitude Order (u4-volcanes-climas) */
export interface BackpackItem {
  id: string;
  label: string;
  detail: string;
  isEssential: boolean;
  fact: string;
}
export interface VolcanoPeak {
  id: string;
  name: string;
  heightMeters: number;
  fact: string;
}
export interface BackpackGameData extends TopicGameBase {
  engine: 'backpack';
  packImage: string;
  volcanoImage: string;
  items: BackpackItem[];
  peaks: VolcanoPeak[];
}

/* 10. Rapid Good vs Bad Visitor Deck (u4-cuidado-areas) */
export interface DecisionCardData {
  id: string;
  locationLabel: string;
  scenario: string;
  image: string;
  isGoodAction: boolean;
  fact: string;
}
export interface DecisionGameData extends TopicGameBase {
  engine: 'decision';
  meterLabel: string;
  cards: DecisionCardData[];
}

/* 11. Interactive Crossword / Crucigrama (u5-senorios) */
export interface CrosswordEntry {
  id: string;
  number: number;
  answer: string; // UPPERCASE no spaces/accents
  clue: string;
  direction: 'across' | 'down';
  row: number;
  col: number;
  fact: string;
}
export interface CrosswordGameData extends TopicGameBase {
  engine: 'crossword';
  rows: number;
  cols: number;
  entries: CrosswordEntry[];
}

/* 12. Census Sliders + Fiesta Line-Matcher (u5-diversidad-censo) */
export interface CensusRegionTarget {
  id: string;
  region: string;
  targetPercent: number;
  tolerance: number;
  color: string;
  hint: string;
}
export interface CensusGameData extends TopicGameBase {
  engine: 'census';
  regions: CensusRegionTarget[];
  ethnicBreakdown: { label: string; percent: number }[];
  fiestaPairs: ConnectPair[];
}

/* 13. Climate Thermometer Simulator (u5-calentamiento) */
export interface ClimateHabitToggle {
  id: string;
  title: string;
  badOption: string;
  goodOption: string;
  tempDelta: number;
  fact: string;
}
export interface ClimateGameData extends TopicGameBase {
  engine: 'climate';
  earthImage: string;
  startTempDelta: number;
  toggles: ClimateHabitToggle[];
  nrdcGoals: { id: string; text: string; isRealGoal: boolean; fact: string }[];
}

/* 14. Cápac Ñan Maze Runner (u6-imperio-inca) */
export interface MazeCollectible {
  id: string;
  label: string;
  row: number;
  col: number;
  fact: string;
}
export interface MazeGameData extends TopicGameBase {
  engine: 'maze';
  grid: string[]; // '#' wall, '.' path, 'S' start, 'E' goal Cusco
  collectibles: MazeCollectible[];
}

/* 15. Comic Storyboard Strip Reorder (u6-crisis-incario) */
export interface ComicPanel {
  id: string;
  order: number;
  yearTag: string;
  caption: string;
  image: string;
  fact: string;
}
export interface ComicOrderGameData extends TopicGameBase {
  engine: 'comic-order';
  panels: ComicPanel[];
}

/* 16. Stone Monument Tile-Swap Puzzle + Hotspot Stamps (u6-huellas-incas) */
export interface MonumentStamp {
  id: string;
  name: string;
  region: string;
  detail: string;
}
export interface StonePuzzleGameData extends TopicGameBase {
  engine: 'stone-puzzle';
  puzzleImage: string;
  stamps: MonumentStamp[];
}

/* 17. Word Search / Sopa de letras (u6-poblaciones-movilidad) */
export interface WordSearchEntry {
  word: string;
  clue: string;
  fact: string;
}
export interface WordSearchGameData extends TopicGameBase {
  engine: 'wordsearch';
  gridSize: number;
  entries: WordSearchEntry[];
}

/* 18. Recycling Conveyor Belt Arcade (u6-cambio-climatico-ec) */
export interface RecyclingBeltItem {
  id: string;
  label: string;
  binId: 'azul' | 'verde' | 'amarillo';
  detail: string;
  fact: string;
}
export interface RecyclingBeltGameData extends TopicGameBase {
  engine: 'recycling-belt';
  stationImage: string;
  items: RecyclingBeltItem[];
}

export type TopicGameData =
  | CropPuzzleGameData
  | TimelineGameData
  | HiddenFindGameData
  | OceanPatrolGameData
  | ConnectLinesGameData
  | BarterGameData
  | MemoryGameData
  | LoomWeaverGameData
  | BackpackGameData
  | DecisionGameData
  | CrosswordGameData
  | CensusGameData
  | ClimateGameData
  | MazeGameData
  | ComicOrderGameData
  | StonePuzzleGameData
  | WordSearchGameData
  | RecyclingBeltGameData;
