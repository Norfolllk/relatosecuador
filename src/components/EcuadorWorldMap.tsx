import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Gamepad2,
  Globe2,
  Images,
  Loader2,
  Lock,
  Map as MapIcon,
  MapPin,
  Maximize2,
  Minimize2,
  Mountain,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { CHARACTERS } from '../data/characters';
import { UNITS } from '../data/curriculum';
import { CHAPTER_RELICS, FRAGMENTS_PER_RELIC } from '../data/relicsData';
import { StoryScene, TopicStory, UnitId } from '../types/curriculum';
import { GameResultRecord, StudentProfile } from '../types/studio';
import {
  ActiveMap3DSource,
  DEFAULT_MAP_3D_URL,
  MAP_3D_IMAGES_UPDATED_EVENT,
  MAP_3D_UPDATED_EVENT,
  resolveActiveMap3DSource,
} from '../utils/map3DSource';
import { CharacterAvatar } from './CharacterAvatar';
import { LevelMiniMapData, LevelMiniMapModal } from './LevelMiniMapModal';
import { RelicArtwork } from './RelicArtwork';
import { RelicMuralGallery } from './RelicMuralGallery';

export type MapNodeStatus = 'done' | 'progress' | 'pending';

export interface MapSubtopicNode {
  scene: StoryScene;
  index: number;
  read: boolean;
  hasQuiz: boolean;
  quizCorrect: boolean;
  quizAttempted: boolean;
  fragments: number;
  status: MapNodeStatus;
  pct: number;
}

export interface MapTopicNode {
  story: TopicStory;
  weekNumber: number;
  storyDone: boolean;
  topicGameId?: string;
  topicGameLabel?: string;
  gameBest: GameResultRecord | null;
  gameDone: boolean;
  subtopics: MapSubtopicNode[];
  subtopicsDone: number;
  totalFragments: number;
  pct: number;
  status: MapNodeStatus;
}

interface EcuadorWorldMapProps {
  topics: MapTopicNode[];
  student: StudentProfile;
  nextTopicId?: string | null;
  selectedUnit: UnitId | 'all';
  onSelectUnit: (u: UnitId | 'all') => void;
  onOpenStory: (story: TopicStory, initialSceneIdx?: number) => void;
  onPlayTopicGame?: (topicGameId: string) => void;
  onOpenProgressRelic?: (unitId: UnitId, storyId: string) => void;
  belowRelicShelf?: React.ReactNode;
  aboveWorldButtons?: React.ReactNode;
  onOpenUnitAssessment?: (unitId: UnitId) => void;
}

type LevelState = 'done' | 'current' | 'locked';

interface LevelPlacement {
  shortLabel: string;
  place: string;
  gx: number;
  gy: number;
  zone: 'mainland' | 'galapagos';
  ctrl?: [number, number]; // quadratic Bezier control point (in grid coords) from previous level
  labelOffset?: 'top' | 'bottom';
}

interface BranchIslandDef {
  id: string;
  ownerStoryId: string;
  label: string;
  sublabel: string;
  cx: number;
  cy: number;
  ctrl: [number, number];
  rx: number;
  ry: number;
  tint: string;
  cliff: string;
  isGalapagos?: boolean;
}

interface LevelNode {
  levelNumber: number;
  topic: MapTopicNode;
  placement: LevelPlacement;
  state: LevelState;
  allSubtopicsDone: boolean;
  requiresGame: boolean;
  gameDone: boolean;
  isComplete: boolean;
  completedReqs: number;
  totalReqs: number;
  pct: number;
  linkedBranches: BranchIslandDef[];
}

const TILE = 16;
const GRID_COLS = 72; // 1152px
const GRID_ROWS = 50; // 800px
const MAP_W = GRID_COLS * TILE;
const MAP_H = GRID_ROWS * TILE;

const UNIT_ORDER: UnitId[] = ['u3', 'u4', 'u5', 'u6'];

const WORLD_THEMES: Record<
  UnitId,
  {
    worldNumber: number;
    shortName: string;
    subtitle: string;
    oceanBg: string;
    waveLight: string;
    waveDark: string;
    coastSand: string;
    coastGrassA: string;
    coastGrassB: string;
    sierraRockA: string;
    sierraRockB: string;
    sierraSlopeA: string;
    sierraSlopeB: string;
    sierraBaseA: string;
    sierraBaseB: string;
    amazonA: string;
    amazonB: string;
    amazonC: string;
    cliffTop: string;
    cliffBottom: string;
    routeActive: string;
    routeBadgeBg: string;
    accentText: string;
    bannerBg: string;
    bannerBorder: string;
    bannerText: string;
  }
> = {
  u3: {
    worldNumber: 1,
    shortName: 'Mundo 1 · U3',
    subtitle: 'Ecuador precolombino',
    oceanBg: '#4BA7DA',
    waveLight: '#7AC8EE',
    waveDark: '#3B8EBE',
    coastSand: '#F5D076',
    coastGrassA: '#79D459',
    coastGrassB: '#61C047',
    sierraRockA: '#9F907D',
    sierraRockB: '#8A7B68',
    sierraSlopeA: '#88B44B',
    sierraSlopeB: '#73A23F',
    sierraBaseA: '#55B34B',
    sierraBaseB: '#499F42',
    amazonA: '#2B8E3B',
    amazonB: '#39A844',
    amazonC: '#267A33',
    cliffTop: '#B67740',
    cliffBottom: '#824B22',
    routeActive: '#F59E0B',
    routeBadgeBg: 'bg-amber-600',
    accentText: 'text-amber-800',
    bannerBg: '#FEF3C7',
    bannerBorder: '#D97706',
    bannerText: '#92400E',
  },
  u4: {
    worldNumber: 2,
    shortName: 'Mundo 2 · U4',
    subtitle: 'Conociendo mi país',
    oceanBg: '#3D9AB8',
    waveLight: '#74CEE0',
    waveDark: '#2E7D98',
    coastSand: '#EED08E',
    coastGrassA: '#64C687',
    coastGrassB: '#4BAE6F',
    sierraRockA: '#A8A29E',
    sierraRockB: '#877E76',
    sierraSlopeA: '#68B465',
    sierraSlopeB: '#539B52',
    sierraBaseA: '#429B59',
    sierraBaseB: '#38844D',
    amazonA: '#1E7A48',
    amazonB: '#2A8F55',
    amazonC: '#19663C',
    cliffTop: '#A46A46',
    cliffBottom: '#71432A',
    routeActive: '#10B981',
    routeBadgeBg: 'bg-emerald-600',
    accentText: 'text-emerald-800',
    bannerBg: '#D1FAE5',
    bannerBorder: '#059669',
    bannerText: '#065F46',
  },
  u5: {
    worldNumber: 3,
    shortName: 'Mundo 3 · U5',
    subtitle: 'Una nueva historia',
    oceanBg: '#367BB8',
    waveLight: '#72B4E8',
    waveDark: '#285F91',
    coastSand: '#E8D59C',
    coastGrassA: '#5BBBA8',
    coastGrassB: '#47A391',
    sierraRockA: '#94A3B8',
    sierraRockB: '#77889D',
    sierraSlopeA: '#5D9B93',
    sierraSlopeB: '#4A827C',
    sierraBaseA: '#43897A',
    sierraBaseB: '#387467',
    amazonA: '#1E6D61',
    amazonB: '#278274',
    amazonC: '#19594F',
    cliffTop: '#8C6B53',
    cliffBottom: '#5E4636',
    routeActive: '#0EA5E9',
    routeBadgeBg: 'bg-sky-600',
    accentText: 'text-sky-800',
    bannerBg: '#E0F2FE',
    bannerBorder: '#0284C7',
    bannerText: '#075985',
  },
  u6: {
    worldNumber: 4,
    shortName: 'Mundo 4 · U6',
    subtitle: 'Ecuador de las conquistas',
    oceanBg: '#467D9E',
    waveLight: '#7FB4CE',
    waveDark: '#33627D',
    coastSand: '#F2C57C',
    coastGrassA: '#93BE54',
    coastGrassB: '#7CA642',
    sierraRockA: '#B59B7E',
    sierraRockB: '#997E62',
    sierraSlopeA: '#A9A94D',
    sierraSlopeB: '#8F903D',
    sierraBaseA: '#709D46',
    sierraBaseB: '#5D873A',
    amazonA: '#3A7D38',
    amazonB: '#499444',
    amazonC: '#2F662D',
    cliffTop: '#B86E39',
    cliffBottom: '#7E451F',
    routeActive: '#F97316',
    routeBadgeBg: 'bg-orange-600',
    accentText: 'text-orange-800',
    bannerBg: '#FFEDD5',
    bannerBorder: '#EA580C',
    bannerText: '#9A3412',
  },
};

const MAINLAND_POLY: [number, number][] = [
  [35, 5],
  [39, 4.5],
  [43, 6],
  [48, 7.5],
  [52, 9.5],
  [57, 10.5],
  [61, 12],
  [63, 14],
  [62, 17.5],
  [59.5, 21],
  [56.5, 24.5],
  [53, 28],
  [49.5, 31.5],
  [47, 34.5],
  [44.5, 37.5],
  [41, 40.5],
  [37.5, 43.5],
  [34.5, 44.5],
  [31.5, 43],
  [30, 39.5],
  [28.5, 36.5],
  [26, 34],
  [27.5, 31.5],
  [26, 29],
  [23.5, 26.5],
  [22, 23.5],
  [23.5, 20.5],
  [25, 17.5],
  [25.5, 14.5],
  [28, 11],
  [31.5, 8],
];

const GALAPAGOS_ISLANDS = [
  { name: 'Isabela', cx: 7.5, cy: 11.8, rx: 2.3, ry: 3.1 },
  { name: 'Fernandina', cx: 4.5, cy: 11.8, rx: 1.0, ry: 1.1 },
  { name: 'Santiago', cx: 10.8, cy: 10.0, rx: 1.3, ry: 0.9 },
  { name: 'Santa Cruz', cx: 11.6, cy: 12.8, rx: 1.7, ry: 1.2 },
  { name: 'San Cristóbal', cx: 15.1, cy: 13.8, rx: 1.4, ry: 1.0 },
  { name: 'Floreana', cx: 10.5, cy: 15.6, rx: 1.1, ry: 0.8 },
];

// Mathematically verified NON-CROSSING Level coordinates (one iconic level per tema!)
// Minimum separation between any non-adjacent paths >= 3.2 grid units (~52px–100px)!
const LEVEL_PLACEMENTS: Record<UnitId, Record<string, LevelPlacement>> = {
  u3: {
    'u3-agricultura': {
      shortLabel: 'Semilla dorada',
      place: 'El Inga · Quito · Sierra',
      gx: 38.0,
      gy: 15.2,
      zone: 'mainland',
      labelOffset: 'bottom',
    },
    'u3-transicion-ecuador': {
      shortLabel: 'Primeros pueblos',
      place: 'Santa Elena · Valdivia',
      gx: 26.5,
      gy: 24.5,
      zone: 'mainland',
      ctrl: [31.0, 17.5],
      labelOffset: 'bottom',
    },
    'u3-amazonia': {
      shortLabel: 'Amazonía',
      place: 'Puyo · Napo · Sucumbíos',
      gx: 50.5,
      gy: 21.0,
      zone: 'mainland',
      ctrl: [40.5, 29.0],
      labelOffset: 'bottom',
    },
    'u3-galapagos': {
      shortLabel: 'Galápagos',
      place: 'Isabela · Santa Cruz · Mar',
      gx: 11.6,
      gy: 12.8,
      zone: 'galapagos',
      ctrl: [34.5, 1.8],
      labelOffset: 'bottom',
    },
    'u3-areas-protegidas': {
      shortLabel: 'Guardianes 20%',
      place: 'Puyango · El Cóndor · Sur',
      gx: 36.8,
      gy: 37.5,
      zone: 'mainland',
      ctrl: [14.0, 35.0],
      labelOffset: 'bottom',
    },
  },
  u4: {
    'u4-nomadismo-valdivia': {
      shortLabel: 'Real Alto',
      place: 'Chanduy · Santa Elena',
      gx: 27.0,
      gy: 24.0,
      zone: 'mainland',
      labelOffset: 'bottom',
    },
    'u4-ceramica': {
      shortLabel: 'Barro y arte',
      place: 'Esmeraldas · Manabí',
      gx: 31.0,
      gy: 13.0,
      zone: 'mainland',
      ctrl: [24.0, 17.5],
      labelOffset: 'top',
    },
    'u4-sociedades-textil': {
      shortLabel: 'Oficios andinos',
      place: 'Cotopaxi · Chimborazo',
      gx: 37.5,
      gy: 25.0,
      zone: 'mainland',
      ctrl: [37.5, 16.5],
      labelOffset: 'bottom',
    },
    'u4-volcanes-climas': {
      shortLabel: 'Volcanes y clima',
      place: 'Avenida de los Volcanes',
      gx: 44.5,
      gy: 13.0,
      zone: 'mainland',
      ctrl: [44.0, 20.5],
      labelOffset: 'top',
    },
    'u4-cuidado-areas': {
      shortLabel: 'Cuidado del hogar',
      place: 'Cajas · Amazonía · Galápagos',
      gx: 35.5,
      gy: 38.0,
      zone: 'mainland',
      ctrl: [76.0, 44.0], // actual curve max X=58.3, Y=39.0 — wide 81px clearance from Vicús!
      labelOffset: 'bottom',
    },
  },
  u5: {
    'u5-senorios': {
      shortLabel: 'Señoríos étnicos',
      place: 'Quito · Cochasquí · Manabí',
      gx: 36.5,
      gy: 12.0,
      zone: 'mainland',
      labelOffset: 'top',
    },
    'u5-diversidad-censo': {
      shortLabel: 'Diversidad y censo',
      place: 'Guayas · Cuenca · Loja',
      gx: 33.5,
      gy: 32.0,
      zone: 'mainland',
      ctrl: [25.0, 22.0],
      labelOffset: 'bottom',
    },
    'u5-calentamiento': {
      shortLabel: 'Calentamiento',
      place: 'Andes · Antisana · Litoral',
      gx: 46.5,
      gy: 21.0,
      zone: 'mainland',
      ctrl: [43.0, 31.5],
      labelOffset: 'top',
    },
  },
  u6: {
    'u6-imperio-inca': {
      shortLabel: 'Imperio inca',
      place: 'Loja · Cápac Ñan',
      gx: 36.5,
      gy: 38.0,
      zone: 'mainland',
      labelOffset: 'bottom',
    },
    'u6-crisis-incario': {
      shortLabel: 'Atahualpa',
      place: 'Tomebamba · Quito',
      gx: 41.5,
      gy: 27.0,
      zone: 'mainland',
      ctrl: [45.0, 34.0],
      labelOffset: 'bottom',
    },
    'u6-huellas-incas': {
      shortLabel: 'Huellas incas',
      place: 'Caranqui · Callo · Ingapirca',
      gx: 37.5,
      gy: 15.5,
      zone: 'mainland',
      ctrl: [33.0, 23.0],
      labelOffset: 'bottom',
    },
    'u6-poblaciones-movilidad': {
      shortLabel: 'Raíces y respeto',
      place: 'Amazonía · Esmeraldas',
      gx: 51.0,
      gy: 18.5,
      zone: 'mainland',
      ctrl: [47.0, 11.5],
      labelOffset: 'bottom',
    },
    'u6-cambio-climatico-ec': {
      shortLabel: 'Cambio climático',
      place: 'Cotopaxi · Azuay · Guayas',
      gx: 26.8,
      gy: 17.5,
      zone: 'mainland',
      ctrl: [39.5, 1.9],
      labelOffset: 'top',
    },
  },
};

// Floating External Islands (events outside mainland Ecuador connected cleanly via non-crossing dashed bridges!)
const BRANCH_ISLANDS: Record<UnitId, BranchIslandDef[]> = {
  u3: [
    {
      id: 'ext_etiopia',
      ownerStoryId: 'u3-transicion-ecuador',
      label: 'ETIOPÍA · ÁFRICA',
      sublabel: 'Fósil de Lucy',
      cx: 61.5,
      cy: 36.5,
      ctrl: [44.0, 35.0],
      rx: 66,
      ry: 36,
      tint: '#E7B973',
      cliff: '#9A632B',
    },
  ],
  u4: [
    {
      id: 'ext_vicus',
      ownerStoryId: 'u4-sociedades-textil',
      label: 'VICÚS · PERÚ',
      sublabel: 'Cultura vecina',
      cx: 53.0,
      cy: 32.0,
      ctrl: [44.5, 27.5],
      rx: 56,
      ry: 30,
      tint: '#E0C080',
      cliff: '#8C5B32',
    },
    {
      id: 'ext_galapagos_u4',
      ownerStoryId: 'u4-cuidado-areas',
      label: 'GALÁPAGOS',
      sublabel: 'Reserva y tiburones',
      cx: 11.6,
      cy: 12.8,
      ctrl: [18.5, 31.0],
      rx: 48,
      ry: 28,
      tint: '#A7F3D0',
      cliff: '#047857',
      isGalapagos: true,
    },
  ],
  u5: [
    {
      id: 'ext_guarani',
      ownerStoryId: 'u5-senorios',
      label: 'SURAMÉRICA',
      sublabel: 'Pueblo Guaraní',
      cx: 62.0,
      cy: 38.0,
      ctrl: [59.5, 16.0],
      rx: 64,
      ry: 34,
      tint: '#86EFAC',
      cliff: '#166534',
    },
    {
      id: 'ext_kioto',
      ownerStoryId: 'u5-calentamiento',
      label: 'KIOTO · JAPÓN',
      sublabel: 'Tratado del clima (Oeste)',
      cx: 11.5,
      cy: 25.5,
      ctrl: [36.0, 47.8],
      rx: 64,
      ry: 32,
      tint: '#FBCFE8',
      cliff: '#9D174D',
    },
  ],
  u6: [
    {
      id: 'ext_cusco',
      ownerStoryId: 'u6-imperio-inca',
      label: 'CUSCO · PERÚ',
      sublabel: 'Origen inca · Moray',
      cx: 61.5,
      cy: 40.5,
      ctrl: [50.0, 42.0],
      rx: 68,
      ry: 36,
      tint: '#FDE68A',
      cliff: '#B45309',
    },
    {
      id: 'ext_cajamarca',
      ownerStoryId: 'u6-crisis-incario',
      label: 'CAJAMARCA · PERÚ',
      sublabel: 'Atahualpa (1533)',
      cx: 62.5,
      cy: 29.0,
      ctrl: [53.0, 29.5],
      rx: 60,
      ry: 30,
      tint: '#FED7AA',
      cliff: '#9A3412',
    },
    {
      id: 'ext_aconcagua',
      ownerStoryId: 'u6-huellas-incas',
      label: 'ACONCAGUA · ARG.',
      sublabel: 'Cumbre nevada',
      cx: 13.0,
      cy: 36.0,
      ctrl: [24.0, 28.5],
      rx: 64,
      ry: 32,
      tint: '#E2E8F0',
      cliff: '#475569',
    },
    {
      id: 'ext_diaspora',
      ownerStoryId: 'u6-poblaciones-movilidad',
      label: 'DIÁSPORA · MUNDO',
      sublabel: 'EE. UU. · España · Italia',
      cx: 63.5,
      cy: 7.5,
      ctrl: [58.5, 11.5],
      rx: 64,
      ry: 30,
      tint: '#BAE6FD',
      cliff: '#0369A1',
    },
  ],
};

function pointInPoly(x: number, y: number, poly: [number, number][]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0];
    const yi = poly[i][1];
    const xj = poly[j][0];
    const yj = poly[j][1];
    const intersect = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function hashCell(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

function buildQuadPath(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  ctrl?: [number, number]
): string {
  if (!ctrl) return `M ${x1} ${y1} L ${x2} ${y2}`;
  return `M ${x1} ${y1} Q ${ctrl[0] * TILE} ${ctrl[1] * TILE} ${x2} ${y2}`;
}

function isTopicLevelComplete(t: MapTopicNode): boolean {
  const allSubtopicsDone = t.subtopics.length > 0 && t.subtopicsDone >= t.subtopics.length;
  const gameReady = !t.topicGameId || t.gameDone;
  return (t.storyDone || allSubtopicsDone) && gameReady;
}

const RIVER_PATHS: { name: string; d: string; width: number }[] = [
  { name: 'Río Napo', d: 'M 704 264 L 776 264 L 792 248 L 864 248 L 880 232 L 968 232', width: 9 },
  { name: 'Río Pastaza', d: 'M 664 344 L 720 344 L 736 360 L 808 360 L 824 376 L 888 376', width: 8 },
  { name: 'Río Guayas', d: 'M 488 352 L 488 432 L 472 448 L 472 496 L 448 520', width: 10 },
  { name: 'Río Esmeraldas', d: 'M 512 184 L 480 184 L 464 168 L 440 168', width: 7 },
];

const PixelVolcano: React.FC<{ x: number; y: number; size?: number }> = ({ x, y, size = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${size})`} shapeRendering="crispEdges">
    <rect x={-18} y={4} width={36} height={8} fill="#6B5B4B" stroke="#241911" strokeWidth={1.5} />
    <rect x={-14} y={-4} width={28} height={8} fill="#847364" stroke="#241911" strokeWidth={1.5} />
    <rect x={-9} y={-12} width={18} height={8} fill="#F8FAFC" stroke="#241911" strokeWidth={1.5} />
    <rect x={-5} y={-17} width={10} height={5} fill="#E2E8F0" stroke="#241911" strokeWidth={1.5} />
    <rect x={-3} y={-19} width={6} height={3} fill="#D97706" />
  </g>
);

const PixelTree: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x},${y})`} shapeRendering="crispEdges">
    <rect x={-2} y={0} width={4} height={6} fill="#7B4823" />
    <rect x={-9} y={-11} width={18} height={12} rx={2} fill="#1F7A33" stroke="#143D1D" strokeWidth={1.2} />
    <rect x={-6} y={-9} width={8} height={4} fill="#3AA14A" />
  </g>
);

const PixelMonument: React.FC<{ x: number; y: number; kind: 'ingapirca' | 'mitad' | 'tortoise' }> = ({
  x,
  y,
  kind,
}) => {
  if (kind === 'mitad') {
    return (
      <g transform={`translate(${x},${y})`} shapeRendering="crispEdges">
        <rect x={-10} y={2} width={20} height={6} fill="#D6D3D1" stroke="#241911" strokeWidth={1.2} />
        <rect x={-6} y={-10} width={12} height={12} fill="#E7E5E4" stroke="#241911" strokeWidth={1.2} />
        <rect x={-4} y={-14} width={8} height={4} fill="#F59E0B" stroke="#241911" strokeWidth={1.2} />
        <circle cx={0} cy={-17} r={3.5} fill="#FDE047" stroke="#241911" strokeWidth={1.2} />
        <rect x={10} y={-16} width={2} height={24} fill="#241911" />
        <rect x={12} y={-16} width={14} height={4} fill="#FACC15" stroke="#241911" strokeWidth={0.8} />
        <rect x={12} y={-12} width={14} height={3} fill="#1D4ED8" stroke="#241911" strokeWidth={0.8} />
        <rect x={12} y={-9} width={14} height={3} fill="#DC2626" stroke="#241911" strokeWidth={0.8} />
      </g>
    );
  }
  if (kind === 'ingapirca') {
    return (
      <g transform={`translate(${x},${y})`} shapeRendering="crispEdges">
        <rect x={-15} y={1} width={30} height={7} fill="#A8A29E" stroke="#241911" strokeWidth={1.3} />
        <rect x={-10} y={-7} width={20} height={8} fill="#D6D3D1" stroke="#241911" strokeWidth={1.3} />
        <rect x={-6} y={-12} width={12} height={5} fill="#F59E0B" stroke="#241911" strokeWidth={1.3} />
        <rect x={-3} y={-5} width={6} height={6} fill="#44403C" />
      </g>
    );
  }
  return (
    <g transform={`translate(${x},${y})`} shapeRendering="crispEdges">
      <rect x={-9} y={-4} width={16} height={8} rx={2} fill="#57534E" stroke="#1C1917" strokeWidth={1.2} />
      <rect x={-7} y={-8} width={12} height={5} fill="#78716C" stroke="#1C1917" strokeWidth={1.2} />
      <rect x={7} y={-2} width={6} height={4} fill="#4D7C0F" stroke="#1C1917" strokeWidth={1} />
      <rect x={-7} y={4} width={4} height={4} fill="#4D7C0F" />
      <rect x={1} y={4} width={4} height={4} fill="#4D7C0F" />
    </g>
  );
};

export const EcuadorWorldMap: React.FC<EcuadorWorldMapProps> = ({
  topics,
  student,
  selectedUnit,
  onSelectUnit,
  onOpenStory,
  onPlayTopicGame,
  onOpenProgressRelic,
  belowRelicShelf,
  aboveWorldButtons,
  onOpenUnitAssessment,
}) => {
  const [mapOpen, setMapOpen] = useState(false);
  const [levelDetailsOpen, setLevelDetailsOpen] = useState(false);
  const [interactiveMapOpen, setInteractiveMapOpen] = useState(false);
  const [interactiveMapExpanded, setInteractiveMapExpanded] = useState(false);
  const [interactiveMapLoading, setInteractiveMapLoading] = useState(true);
  const [interactiveMapRefreshKey, setInteractiveMapRefreshKey] = useState(0);
  const [interactiveMapSource, setInteractiveMapSource] = useState<ActiveMap3DSource>({
    url: DEFAULT_MAP_3D_URL,
    name: null,
    isServerSaved: false,
    isBlob: false,
  });
  const interactiveMapIframeRef = useRef<HTMLIFrameElement | null>(null);
  const [shelfOpen, setShelfOpen] = useState(false);
  const [shelfLaminaOpen, setShelfLaminaOpen] = useState(false);
  const [shelfStatusFilter, setShelfStatusFilter] = useState<
    'registered' | 'complete' | 'progress' | 'all'
  >('registered');
  const [shelfUnitFilter, setShelfUnitFilter] = useState<UnitId | 'all'>('all');

  const syncInteractiveMapImages = () => {
    try {
      interactiveMapIframeRef.current?.contentWindow?.postMessage(
        { type: 'ECUADOR_3D_SYNC_IMAGES' },
        window.location.origin
      );
    } catch {
      // Ignore if iframe is not ready yet.
    }
  };

  useEffect(() => {
    let active = true;

    const refreshSource = async () => {
      const next = await resolveActiveMap3DSource();
      if (!active) {
        if (next.isBlob) URL.revokeObjectURL(next.url);
        return;
      }
      setInteractiveMapSource((prev) => {
        if (prev.url !== next.url) {
          setInteractiveMapLoading(true);
        }
        if (prev.isBlob && prev.url !== next.url) {
          URL.revokeObjectURL(prev.url);
        }
        return next;
      });
    };

    if (interactiveMapOpen) {
      refreshSource();
    }

    const onMapUpdated = () => {
      refreshSource();
    };
    const onImagesUpdated = () => {
      syncInteractiveMapImages();
    };
    const onIframeMessage = (ev: MessageEvent) => {
      if (ev.origin !== window.location.origin) return;
      if (ev.data && ev.data.type === 'ECUADOR_3D_IMAGES_UPDATED') {
        window.dispatchEvent(new CustomEvent(MAP_3D_IMAGES_UPDATED_EVENT));
      }
    };

    window.addEventListener(MAP_3D_UPDATED_EVENT, onMapUpdated);
    window.addEventListener(MAP_3D_IMAGES_UPDATED_EVENT, onImagesUpdated);
    window.addEventListener('storage', onImagesUpdated);
    window.addEventListener('message', onIframeMessage);
    return () => {
      active = false;
      window.removeEventListener(MAP_3D_UPDATED_EVENT, onMapUpdated);
      window.removeEventListener(MAP_3D_IMAGES_UPDATED_EVENT, onImagesUpdated);
      window.removeEventListener('storage', onImagesUpdated);
      window.removeEventListener('message', onIframeMessage);
    };
  }, [interactiveMapOpen, interactiveMapRefreshKey]);

  useEffect(() => {
    return () => {
      if (interactiveMapSource.isBlob) {
        URL.revokeObjectURL(interactiveMapSource.url);
      }
    };
  }, [interactiveMapSource]);

  useEffect(() => {
    if (!interactiveMapExpanded) return;
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        setInteractiveMapExpanded(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [interactiveMapExpanded]);

  const relicEntries = useMemo(() => {
    const unlockedSet = new Set(student.unlockedRelics ?? []);
    return CHAPTER_RELICS.map((relic) => {
      const fragments = student.relicFragments?.[relic.storyId] ?? [];
      const count = Math.min(FRAGMENTS_PER_RELIC, fragments.length);
      const isComplete = count >= FRAGMENTS_PER_RELIC || unlockedSet.has(relic.storyId);
      const isRegistered = count > 0 || isComplete;
      const worldNumber = WORLD_THEMES[relic.unitId].worldNumber;
      const unitNumber = UNITS.find((u) => u.id === relic.unitId)?.number ?? 0;
      return {
        relic,
        fragments,
        count,
        isComplete,
        isRegistered,
        worldNumber,
        unitNumber,
      };
    });
  }, [student.relicFragments, student.unlockedRelics]);

  const totalRegisteredRelics = useMemo(
    () => relicEntries.filter((r) => r.isRegistered).length,
    [relicEntries]
  );
  const totalCompletedRelics = useMemo(
    () => relicEntries.filter((r) => r.isComplete).length,
    [relicEntries]
  );

  const visibleShelfRelics = useMemo(() => {
    return relicEntries.filter((r) => {
      if (shelfUnitFilter !== 'all' && r.relic.unitId !== shelfUnitFilter) return false;
      if (shelfStatusFilter === 'registered') return r.isRegistered;
      if (shelfStatusFilter === 'complete') return r.isComplete;
      if (shelfStatusFilter === 'progress') return r.isRegistered && !r.isComplete;
      return true;
    });
  }, [relicEntries, shelfUnitFilter, shelfStatusFilter]);

  const shelfRows = useMemo(() => {
    const rows: (typeof visibleShelfRelics)[] = [];
    for (let i = 0; i < visibleShelfRelics.length; i += 4) {
      rows.push(visibleShelfRelics.slice(i, i + 4));
    }
    return rows;
  }, [visibleShelfRelics]);
  // World-level progression: next World unlocks ONLY when ALL levels (subtemas + games) of previous World are completed!
  const worldSummaries = useMemo(() => {
    const rawByUnit = UNIT_ORDER.map((uid) => {
      const uTopics = topics
        .filter((t) => t.story.unitId === uid)
        .sort((a, b) => a.weekNumber - b.weekNumber);
      const totalLevels = uTopics.length;
      const doneLevels = uTopics.filter((t) => isTopicLevelComplete(t)).length;
      const totalGames = uTopics.filter((t) => Boolean(t.topicGameId)).length;
      const doneGames = uTopics.filter((t) => Boolean(t.topicGameId) && t.gameDone).length;
      const pct =
        uTopics.length > 0
          ? Math.round(uTopics.reduce((acc, t) => acc + t.pct, 0) / uTopics.length)
          : 0;
      const isComplete = totalLevels > 0 && doneLevels >= totalLevels;
      return { uid, uTopics, totalLevels, doneLevels, totalGames, doneGames, pct, isComplete };
    });

    return rawByUnit.map((item, idx) => ({
      ...item,
      unlocked: idx === 0 ? true : rawByUnit[idx - 1].isComplete,
      prevUnitNum: idx > 0 ? UNITS[idx - 1].number : null,
    }));
  }, [topics]);

  const activeProgressionUnit =
    worldSummaries.find((w) => w.unlocked && !w.isComplete)?.uid ??
    worldSummaries.find((w) => w.unlocked)?.uid ??
    'u3';

  const [activeWorldUnit, setActiveWorldUnit] = useState<UnitId>(() =>
    selectedUnit !== 'all' ? selectedUnit : activeProgressionUnit
  );

  useEffect(() => {
    if (selectedUnit !== 'all' && selectedUnit !== activeWorldUnit) {
      setActiveWorldUnit(selectedUnit);
    }
  }, [selectedUnit, activeWorldUnit]);

  const currentWorld =
    worldSummaries.find((w) => w.uid === activeWorldUnit) ?? worldSummaries[0];
  const worldTheme = WORLD_THEMES[currentWorld.uid];
  const branchIslands = BRANCH_ISLANDS[currentWorld.uid];

  // Build sequential Level Nodes with STRICT game+subtema completion unlocking!
  const levelNodes = useMemo<LevelNode[]>(() => {
    const placementMap = LEVEL_PLACEMENTS[currentWorld.uid];
    const firstIncompleteIdx = currentWorld.uTopics.findIndex((t) => !isTopicLevelComplete(t));

    return currentWorld.uTopics.map((topic, idx) => {
      const placement: LevelPlacement = placementMap[topic.story.id] ?? {
        shortLabel: topic.story.title,
        place: 'Ecuador',
        gx: 36 + idx * 3,
        gy: 20,
        zone: 'mainland',
      };
      const allSubtopicsDone =
        topic.subtopics.length > 0 && topic.subtopicsDone >= topic.subtopics.length;
      const requiresGame = Boolean(topic.topicGameId);
      const isComplete = isTopicLevelComplete(topic);
      const totalReqs = topic.subtopics.length + (requiresGame ? 1 : 0);
      const completedReqs =
        topic.subtopicsDone + (requiresGame && topic.gameDone ? 1 : 0);

      let state: LevelState = 'locked';
      if (isComplete) state = 'done';
      else if (currentWorld.unlocked && (firstIncompleteIdx === idx || idx === 0)) state = 'current';
      else state = 'locked';

      const linkedBranches = branchIslands.filter((b) => b.ownerStoryId === topic.story.id);

      return {
        levelNumber: idx + 1,
        topic,
        placement,
        state,
        allSubtopicsDone,
        requiresGame,
        gameDone: topic.gameDone,
        isComplete,
        completedReqs,
        totalReqs,
        pct: totalReqs > 0 ? Math.round((completedReqs / totalReqs) * 100) : 0,
        linkedBranches,
      };
    });
  }, [currentWorld, branchIslands]);

  const currentActiveLevel =
    levelNodes.find((n) => n.state === 'current') ??
    levelNodes[levelNodes.length - 1] ??
    null;

  const [selectedLevelNum, setSelectedLevelNum] = useState<number>(
    currentActiveLevel?.levelNumber ?? 1
  );
  const [miniMapLevelNum, setMiniMapLevelNum] = useState<number | null>(null);
  const [hoveredLevelNum, setHoveredLevelNum] = useState<number | null>(null);
  const [showLabels, setShowLabels] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number; px: number; py: number } | null>(null);

  useEffect(() => {
    const nextNum = levelNodes.find((n) => n.state === 'current')?.levelNumber ?? 1;
    setSelectedLevelNum(nextNum);
    setMiniMapLevelNum(null);
    setHoveredLevelNum(null);
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, [currentWorld.uid]); // eslint-disable-line react-hooks/exhaustive-deps

  const selectedLevel =
    levelNodes.find((n) => n.levelNumber === selectedLevelNum) ??
    currentActiveLevel ??
    levelNodes[0] ??
    null;

  const miniMapNode =
    miniMapLevelNum !== null
      ? levelNodes.find((n) => n.levelNumber === miniMapLevelNum) ?? null
      : null;

  const miniMapData: LevelMiniMapData | null = miniMapNode
    ? {
        levelNumber: miniMapNode.levelNumber,
        totalLevels: levelNodes.length,
        shortLabel: miniMapNode.placement.shortLabel,
        place: miniMapNode.placement.place,
        topic: miniMapNode.topic,
        worldShortName: worldTheme.shortName,
        worldLocked: !currentWorld.unlocked,
        levelLocked: miniMapNode.state === 'locked',
        levelComplete: miniMapNode.isComplete,
        prevLevelNumber: miniMapNode.levelNumber > 1 ? miniMapNode.levelNumber - 1 : null,
      }
    : null;

  const hoveredLevel =
    hoveredLevelNum !== null
      ? levelNodes.find((n) => n.levelNumber === hoveredLevelNum) ?? null
      : null;

  const terrainData = useMemo(() => {
    const t = WORLD_THEMES[currentWorld.uid];
    const landSet = new Set<string>();
    const galSet = new Set<string>();
    const mainlandCells: { x: number; y: number; fill: string }[] = [];
    const galCells: { x: number; y: number; fill: string }[] = [];

    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        if (pointInPoly(c + 0.5, r + 0.5, MAINLAND_POLY)) landSet.add(`${c},${r}`);
        for (const isl of GALAPAGOS_ISLANDS) {
          const dx = (c + 0.5 - isl.cx) / isl.rx;
          const dy = (r + 0.5 - isl.cy) / isl.ry;
          if (dx * dx + dy * dy <= 1) galSet.add(`${c},${r}`);
        }
      }
    }

    landSet.forEach((key) => {
      const [c, r] = key.split(',').map(Number);
      const n = hashCell(c, r);
      const isWestEdge = !landSet.has(`${c - 1},${r}`) || !landSet.has(`${c - 2},${r}`);
      let fill = t.coastGrassB;
      if (c < 33) {
        fill = isWestEdge && r > 10 && r < 35 ? t.coastSand : n > 0.5 ? t.coastGrassA : t.coastGrassB;
      } else if (c >= 33 && c <= 44.5) {
        const distSpine = Math.abs(c - (38.5 + (r - 21) * 0.05));
        if (distSpine < 1.8) fill = n > 0.5 ? t.sierraRockA : t.sierraRockB;
        else if (distSpine < 3.6) fill = n > 0.5 ? t.sierraSlopeA : t.sierraSlopeB;
        else fill = n > 0.5 ? t.sierraBaseA : t.sierraBaseB;
      } else {
        fill = n > 0.62 ? t.amazonA : n > 0.3 ? t.amazonB : t.amazonC;
      }
      mainlandCells.push({ x: c * TILE, y: r * TILE, fill });
    });

    galSet.forEach((key) => {
      const [c, r] = key.split(',').map(Number);
      const n = hashCell(c + 31, r + 17);
      const isEdge =
        !galSet.has(`${c - 1},${r}`) ||
        !galSet.has(`${c + 1},${r}`) ||
        !galSet.has(`${c},${r - 1}`) ||
        !galSet.has(`${c},${r + 1}`);
      galCells.push({
        x: c * TILE,
        y: r * TILE,
        fill: isEdge ? '#88B85B' : n > 0.5 ? '#6B7280' : '#4B5563',
      });
    });

    const cliffCells: { x: number; y: number; h: number; fill: string }[] = [];
    const galCliffCells: { x: number; y: number; h: number; fill: string }[] = [];
    const borderRects: { x: number; y: number }[] = [];
    const galBorderRects: { x: number; y: number }[] = [];

    landSet.forEach((key) => {
      const [c, r] = key.split(',').map(Number);
      if (!landSet.has(`${c},${r + 1}`)) {
        cliffCells.push({ x: c * TILE, y: (r + 1) * TILE, h: 18, fill: t.cliffTop });
        cliffCells.push({ x: c * TILE, y: (r + 1) * TILE + 18, h: 10, fill: t.cliffBottom });
      }
      if (
        !landSet.has(`${c - 1},${r}`) ||
        !landSet.has(`${c + 1},${r}`) ||
        !landSet.has(`${c},${r - 1}`) ||
        !landSet.has(`${c},${r + 1}`)
      ) {
        borderRects.push({ x: c * TILE, y: r * TILE });
      }
    });

    galSet.forEach((key) => {
      const [c, r] = key.split(',').map(Number);
      if (!galSet.has(`${c},${r + 1}`)) {
        galCliffCells.push({ x: c * TILE, y: (r + 1) * TILE, h: 11, fill: '#946238' });
        galCliffCells.push({ x: c * TILE, y: (r + 1) * TILE + 11, h: 6, fill: '#5C3A1E' });
      }
      if (
        !galSet.has(`${c - 1},${r}`) ||
        !galSet.has(`${c + 1},${r}`) ||
        !galSet.has(`${c},${r - 1}`) ||
        !galSet.has(`${c},${r + 1}`)
      ) {
        galBorderRects.push({ x: c * TILE, y: r * TILE });
      }
    });

    return { mainlandCells, galCells, cliffCells, galCliffCells, borderRects, galBorderRects };
  }, [currentWorld.uid]);

  // Smooth non-overlapping curved paths between consecutive Levels (N1 -> N2 -> N3 -> ...)
  const mainRouteSegments = useMemo(() => {
    const segs: { d: string; status: 'done' | 'active' | 'locked' }[] = [];
    for (let i = 0; i < levelNodes.length - 1; i++) {
      const a = levelNodes[i];
      const b = levelNodes[i + 1];
      let status: 'done' | 'active' | 'locked' = 'locked';
      if (a.state === 'done' && b.state === 'done') status = 'done';
      else if (a.state === 'done' && b.state === 'current') status = 'active';
      segs.push({
        d: buildQuadPath(
          a.placement.gx * TILE,
          a.placement.gy * TILE,
          b.placement.gx * TILE,
          b.placement.gy * TILE,
          b.placement.ctrl
        ),
        status,
      });
    }
    return segs;
  }, [levelNodes]);

  // Smooth non-overlapping dashed branch bridges to floating external islands
  const branchSegments = useMemo(() => {
    return branchIslands
      .map((isl) => {
        const owner = levelNodes.find((n) => n.topic.story.id === isl.ownerStoryId);
        if (!owner) return null;
        return {
          isl,
          ownerState: owner.state,
          d: buildQuadPath(
            owner.placement.gx * TILE,
            owner.placement.gy * TILE,
            isl.cx * TILE,
            isl.cy * TILE,
            isl.ctrl
          ),
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [branchIslands, levelNodes]);

  const handleSelectWorld = (uid: UnitId) => {
    setActiveWorldUnit(uid);
    onSelectUnit(uid);
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if ((e.target as HTMLElement).closest('[data-map-node="true"]')) return;
    setDragging(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y };
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragging || !dragStartRef.current) return;
    setPan({
      x: Math.max(-380, Math.min(380, dragStartRef.current.px + (e.clientX - dragStartRef.current.x))),
      y: Math.max(-280, Math.min(280, dragStartRef.current.py + (e.clientY - dragStartRef.current.y))),
    });
  };

  const handlePointerUp = () => {
    setDragging(false);
    dragStartRef.current = null;
  };

  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const currentWorldLocked = !currentWorld.unlocked;
  const studentGuideName = CHARACTERS[student.avatarCharacter]?.name ?? 'Explorador';

  const prevLevelOfSelected =
    selectedLevel && selectedLevel.levelNumber > 1
      ? levelNodes.find((n) => n.levelNumber === selectedLevel.levelNumber - 1) ?? null
      : null;

  return (
    <div>
      {/* Unified Retro Framed World Map Console */}
      <div className="rounded-3xl border-[3px] border-[#261A11] bg-[#EFE3C7] overflow-hidden shadow-[0_8px_24px_rgba(38,26,17,0.16)] flex flex-col p-3 sm:p-4 gap-3">
        {/* Expandable Interactive World Map Panel */}
        {mapOpen && (
        <div className="order-2 rounded-2xl border-[3px] border-[#261A11] overflow-hidden shadow-[3px_3px_0_#261A11]">
        {/* Integrated Top Toolbar */}
        <div className="bg-[#FFFDF7] border-b-[3px] border-[#261A11] px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-stone-800">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-[#F5EDD6] border border-[#261A11]/25 font-mono text-[11px] font-black text-[#261A11]">
              {worldTheme.shortName} · {worldTheme.subtitle}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-[#261A11]" />
              Nivel superado
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="w-3.5 h-3.5 rounded-full border-2 border-[#261A11]"
                style={{ backgroundColor: worldTheme.routeActive }}
              />
              Nivel actual
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded-full bg-white border-2 border-[#261A11]" />
              Bloqueado
            </span>
            <span className="inline-flex items-center gap-1 text-sky-800">
              <Globe2 className="w-3.5 h-3.5" />
              Islas externas
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowLabels((v) => !v)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border-2 border-[#261A11]/80 bg-[#FAF4E4] text-xs font-bold text-[#261A11] hover:bg-amber-100 cursor-pointer transition-colors"
            >
              {showLabels ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              <span>Niveles</span>
            </button>
            <button
              type="button"
              aria-label="Acercar mapa"
              onClick={() => setZoom((z) => Math.min(2.2, +(z + 0.25).toFixed(2)))}
              className="p-1.5 rounded-lg border-2 border-[#261A11]/80 bg-[#FAF4E4] text-[#261A11] hover:bg-amber-100 cursor-pointer transition-colors"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="Alejar mapa"
              onClick={() => setZoom((z) => Math.max(0.85, +(z - 0.25).toFixed(2)))}
              className="p-1.5 rounded-lg border-2 border-[#261A11]/80 bg-[#FAF4E4] text-[#261A11] hover:bg-amber-100 cursor-pointer transition-colors"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="Restablecer vista"
              onClick={handleResetView}
              className="p-1.5 rounded-lg border-2 border-[#261A11]/80 bg-[#FAF4E4] text-[#261A11] hover:bg-amber-100 cursor-pointer transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Full-Width Interactive World Map Canvas */}
        <div
          className="relative w-full overflow-hidden"
          style={{ backgroundColor: worldTheme.oceanBg }}
        >
          {currentWorldLocked && (
            <div className="absolute inset-0 z-30 flex items-center justify-center p-6 bg-stone-950/50 backdrop-blur-[2px]">
              <div className="max-w-sm w-full bg-[#FFFDF7] border-[3px] border-[#261A11] rounded-3xl p-6 text-center space-y-3 shadow-xl">
                <div className="w-12 h-12 rounded-full bg-stone-200 border-2 border-[#261A11] flex items-center justify-center mx-auto text-stone-800">
                  <Lock className="w-6 h-6" />
                </div>
                <div className="font-mono text-xs font-black uppercase tracking-wider text-amber-800">
                  {worldTheme.shortName} bloqueado
                </div>
                <h4 className="font-display text-xl font-bold text-stone-900">
                  {worldTheme.subtitle}
                </h4>
                <p className="text-xs text-stone-600 leading-relaxed">
                  Completa todos los niveles y juegos de la{' '}
                  <strong>Unidad {currentWorld.prevUnitNum}</strong> para desbloquear este mundo.
                </p>
                <button
                  type="button"
                  onClick={() => handleSelectWorld(activeProgressionUnit)}
                  className="inline-flex items-center justify-center gap-1.5 w-full min-h-[40px] px-4 rounded-xl bg-stone-900 text-white text-xs font-bold hover:bg-amber-700 cursor-pointer transition-colors"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Ir a mi mundo activo ({WORLD_THEMES[activeProgressionUnit].shortName})</span>
                </button>
              </div>
            </div>
          )}

          <svg
            viewBox={`0 0 ${MAP_W} ${MAP_H}`}
            className={`w-full h-auto block select-none ${
              dragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            role="img"
            aria-label={`Mapa de niveles del ${worldTheme.shortName}: ${worldTheme.subtitle}`}
          >
            <defs>
              <pattern
                id={`ocean-${currentWorld.uid}`}
                width="64"
                height="32"
                patternUnits="userSpaceOnUse"
              >
                <rect width="64" height="32" fill={worldTheme.oceanBg} />
                <rect x="6" y="10" width="14" height="3" fill={worldTheme.waveLight} opacity="0.7" />
                <rect x="36" y="24" width="16" height="3" fill={worldTheme.waveLight} opacity="0.65" />
                <rect x="44" y="6" width="8" height="2" fill={worldTheme.waveDark} opacity="0.45" />
              </pattern>
            </defs>

            <rect width={MAP_W} height={MAP_H} fill={`url(#ocean-${currentWorld.uid})`} />

            <g
              transform={`translate(${MAP_W / 2 + pan.x}, ${MAP_H / 2 + pan.y}) scale(${zoom}) translate(${-MAP_W / 2}, ${-MAP_H / 2})`}
            >
              {/* Galápagos inset ring */}
              <ellipse
                cx={10.2 * TILE}
                cy={12.6 * TILE}
                rx={124}
                ry={96}
                fill={worldTheme.waveLight}
                opacity={0.42}
                stroke="#FFFFFF"
                strokeWidth="3"
                strokeDasharray="10 8"
              />
              <text
                x={10.2 * TILE}
                y={5.9 * TILE}
                textAnchor="middle"
                fontSize="12"
                fontWeight="900"
                letterSpacing="1.6"
                fill="#113A54"
                className="font-mono"
              >
                GALÁPAGOS
              </text>

              {/* Mainland pixel terrain */}
              <g shapeRendering="crispEdges">
                {terrainData.borderRects.map((b, i) => (
                  <rect
                    key={`mb-${i}`}
                    x={b.x - 4}
                    y={b.y - 4}
                    width={TILE + 8}
                    height={TILE + 8}
                    fill="#261A11"
                  />
                ))}
                {terrainData.cliffCells.map((cl, i) => (
                  <rect
                    key={`mc-${i}`}
                    x={cl.x}
                    y={cl.y}
                    width={TILE}
                    height={cl.h}
                    fill={cl.fill}
                    stroke="#261A11"
                    strokeWidth={0.8}
                  />
                ))}
                {terrainData.mainlandCells.map((cell, i) => (
                  <rect
                    key={`ml-${i}`}
                    x={cell.x}
                    y={cell.y}
                    width={TILE + 0.5}
                    height={TILE + 0.5}
                    fill={cell.fill}
                  />
                ))}
                {terrainData.galBorderRects.map((b, i) => (
                  <rect
                    key={`gb-${i}`}
                    x={b.x - 3}
                    y={b.y - 3}
                    width={TILE + 6}
                    height={TILE + 6}
                    fill="#261A11"
                  />
                ))}
                {terrainData.galCliffCells.map((cl, i) => (
                  <rect
                    key={`gc-${i}`}
                    x={cl.x}
                    y={cl.y}
                    width={TILE}
                    height={cl.h}
                    fill={cl.fill}
                  />
                ))}
                {terrainData.galCells.map((cell, i) => (
                  <rect
                    key={`gl-${i}`}
                    x={cell.x}
                    y={cell.y}
                    width={TILE + 0.5}
                    height={TILE + 0.5}
                    fill={cell.fill}
                  />
                ))}
              </g>

              {/* Rivers */}
              {RIVER_PATHS.map((rv) => (
                <g key={rv.name} fill="none" strokeLinecap="square" strokeLinejoin="miter" opacity={0.85}>
                  <path d={rv.d} stroke="#1B4D73" strokeWidth={rv.width + 4} />
                  <path d={rv.d} stroke="#3FA9F5" strokeWidth={rv.width} />
                  <path d={rv.d} stroke="#A5E3FF" strokeWidth={2} strokeDasharray="8 10" />
                </g>
              ))}

              {/* Decorative Pixel Landmarks */}
              <PixelVolcano x={40.0 * TILE} y={14.8 * TILE} size={0.8} />
              <PixelVolcano x={39.4 * TILE} y={20.8 * TILE} size={0.95} />
              <PixelMonument x={36.4 * TILE} y={10.8 * TILE} kind="mitad" />
              <PixelMonument x={39.8 * TILE} y={30.0 * TILE} kind="ingapirca" />
              <PixelMonument x={7.4 * TILE} y={14.8 * TILE} kind="tortoise" />
              <PixelTree x={53 * TILE} y={20 * TILE} />
              <PixelTree x={56 * TILE} y={22 * TILE} />
              <PixelTree x={49 * TILE} y={27 * TILE} />

              {/* NON-OVERLAPPING Dashed Branch Bridges to External Islands */}
              <g fill="none" strokeLinecap="round" strokeLinejoin="round">
                {branchSegments.map((br) => {
                  const isOpen = br.ownerState !== 'locked';
                  const isDone = br.ownerState === 'done';
                  return (
                    <g key={`br-seg-${br.isl.id}`} opacity={isOpen ? 1 : 0.65}>
                      <path
                        d={br.d}
                        stroke="#261A11"
                        strokeWidth={8}
                        strokeDasharray="10 9"
                      />
                      <path
                        d={br.d}
                        stroke={isDone ? '#10B981' : isOpen ? '#38BDF8' : '#E2E8F0'}
                        strokeWidth={4}
                        strokeDasharray="10 9"
                      />
                    </g>
                  );
                })}
              </g>

              {/* Floating External Islands (events outside mainland Ecuador!) */}
              {branchIslands.map((isl) => {
                const owner = levelNodes.find((n) => n.topic.story.id === isl.ownerStoryId);
                const isOpen = Boolean(owner && owner.state !== 'locked');
                const px = isl.cx * TILE;
                const py = isl.cy * TILE;
                if (isl.isGalapagos) {
                  // Highlight plaque right under Galápagos for U4 branch!
                  return (
                    <g
                      key={isl.id}
                      data-map-node="true"
                      onClick={() => {
                        if (!owner) return;
                        setSelectedLevelNum(owner.levelNumber);
                        setMiniMapLevelNum(owner.levelNumber);
                      }}
                      className="cursor-pointer"
                    >
                      <circle
                        cx={px}
                        cy={py}
                        r={12}
                        fill={owner?.state === 'done' ? '#10B981' : isOpen ? '#38BDF8' : '#FFFFFF'}
                        stroke="#261A11"
                        strokeWidth={2.6}
                      />
                      <text
                        x={px}
                        y={py + 3.5}
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight="900"
                        fill={isOpen ? '#FFFFFF' : '#1C1917'}
                      >
                        ★
                      </text>
                      <g transform={`translate(${px}, ${py + 28})`}>
                        <rect
                          x={-62}
                          y={-11}
                          width={124}
                          height={22}
                          rx={5}
                          fill={isOpen ? '#FFFDF7' : '#E5E7EB'}
                          stroke="#261A11"
                          strokeWidth="1.8"
                        />
                        <text y={-1} textAnchor="middle" fontSize="8" fontWeight="900" fill="#1C1917" className="font-mono">
                          {isl.label}
                        </text>
                        <text y={7.5} textAnchor="middle" fontSize="7" fontWeight="700" fill="#44403C">
                          {isl.sublabel}
                        </text>
                      </g>
                    </g>
                  );
                }

                return (
                  <g
                    key={isl.id}
                    data-map-node="true"
                    opacity={isOpen ? 1 : 0.78}
                    onClick={() => {
                      if (!owner) return;
                      setSelectedLevelNum(owner.levelNumber);
                      setMiniMapLevelNum(owner.levelNumber);
                    }}
                    className="cursor-pointer"
                  >
                    <ellipse
                      cx={px}
                      cy={py}
                      rx={isl.rx + 14}
                      ry={isl.ry + 11}
                      fill="#FFFFFF"
                      opacity={isOpen ? 0.34 : 0.2}
                      stroke="#FFFFFF"
                      strokeWidth="2.5"
                      strokeDasharray="8 7"
                    />
                    <ellipse
                      cx={px}
                      cy={py + 10}
                      rx={isl.rx}
                      ry={isl.ry}
                      fill={isl.cliff}
                      stroke="#261A11"
                      strokeWidth="2.8"
                    />
                    <ellipse
                      cx={px}
                      cy={py}
                      rx={isl.rx}
                      ry={isl.ry}
                      fill={isl.tint}
                      stroke="#261A11"
                      strokeWidth="2.8"
                    />
                    <text
                      x={px}
                      y={py - 2}
                      textAnchor="middle"
                      fontSize="8.5"
                      fontWeight="900"
                      fill="#1C1917"
                      className="font-mono"
                    >
                      {isl.label}
                    </text>
                    <text
                      x={px}
                      y={py + 10}
                      textAnchor="middle"
                      fontSize="7.5"
                      fontWeight="700"
                      fill={isOpen ? '#292524' : '#57534E'}
                    >
                      {isOpen ? isl.sublabel : `🔒 Nivel ${owner?.levelNumber ?? ''}`}
                    </text>
                  </g>
                );
              })}

              {/* NON-OVERLAPPING Main Sequential Level Paths (N1 -> N2 -> N3 -> ...) */}
              <g fill="none" strokeLinecap="round" strokeLinejoin="round">
                {mainRouteSegments.map((seg, idx) => (
                  <g key={`main-seg-${idx}`}>
                    <path d={seg.d} stroke="#261A11" strokeWidth={13} />
                    <path
                      d={seg.d}
                      stroke={
                        seg.status === 'done'
                          ? '#10B981'
                          : seg.status === 'active'
                          ? worldTheme.routeActive
                          : '#FFFDF5'
                      }
                      strokeWidth={7.5}
                      strokeDasharray={seg.status === 'locked' ? '8 10' : undefined}
                    />
                  </g>
                ))}
              </g>

              {/* ICONIC SUPER MARIO WORLD–STYLE LEVEL MEDALS (N1, N2, N3, ...) */}
              {levelNodes.map((node) => {
                const x = node.placement.gx * TILE;
                const y = node.placement.gy * TILE;
                const isSelected = selectedLevel?.levelNumber === node.levelNumber;
                const isHovered = hoveredLevelNum === node.levelNumber;
                const radius = isSelected || isHovered ? 24 : 21;

                const fill =
                  node.state === 'done'
                    ? '#10B981'
                    : node.state === 'current'
                    ? worldTheme.routeActive
                    : '#FFFFFF';

                const labelY = node.placement.labelOffset === 'top' ? -38 : 49;
                const plaqueW = Math.max(96, node.placement.shortLabel.length * 6.4 + 22);

                // Pips directly below node: 5 subtema pips + 1 star/game pip!
                const totalPips = node.topic.subtopics.length + (node.requiresGame ? 1 : 0);
                const pipSpacing = 11;
                const pipStartX = -((totalPips - 1) * pipSpacing) / 2;

                return (
                  <g
                    key={node.topic.story.id}
                    data-map-node="true"
                    transform={`translate(${x},${y})`}
                    onClick={() => {
                      setSelectedLevelNum(node.levelNumber);
                      setMiniMapLevelNum(node.levelNumber);
                    }}
                    onMouseEnter={() => setHoveredLevelNum(node.levelNumber)}
                    onMouseLeave={() => setHoveredLevelNum(null)}
                    className="cursor-pointer"
                  >
                    {/* Active / Selected Halo */}
                    {(node.state === 'current' || isSelected) && (
                      <circle
                        r={radius + 9}
                        fill={
                          node.state === 'current'
                            ? worldTheme.routeActive
                            : node.state === 'done'
                            ? '#10B981'
                            : '#CBD5E1'
                        }
                        opacity={node.state === 'current' ? 0.38 : 0.28}
                        stroke="#261A11"
                        strokeWidth={2}
                      />
                    )}

                    {/* Ground shadow */}
                    <ellipse cx={0} cy={radius - 1} rx={radius - 1} ry={7} fill="#261A11" opacity={0.28} />

                    {/* Level Medal Circle */}
                    <circle r={radius} fill={fill} stroke="#261A11" strokeWidth={3.5} />
                    <circle
                      r={radius - 5}
                      fill="none"
                      stroke={node.state === 'locked' ? '#D6D3D1' : '#FFFFFF'}
                      strokeWidth={1.6}
                      opacity={0.75}
                    />

                    {/* Center symbol */}
                    {node.state === 'done' ? (
                      <path
                        d="M -8 0 L -2 6 L 9 -6"
                        fill="none"
                        stroke="#FFFFFF"
                        strokeWidth={4}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    ) : node.state === 'locked' ? (
                      <g>
                        <text
                          y={-1}
                          textAnchor="middle"
                          fontSize="11"
                          fontWeight="900"
                          fill="#57534E"
                          className="font-mono"
                        >
                          N{node.levelNumber}
                        </text>
                        <text y={11} textAnchor="middle" fontSize="9.5">
                          🔒
                        </text>
                      </g>
                    ) : (
                      <text
                        y={5}
                        textAnchor="middle"
                        fontSize="14.5"
                        fontWeight="900"
                        fill="#FFFFFF"
                        className="font-mono"
                      >
                        N{node.levelNumber}
                      </text>
                    )}

                    {/* Mini progress pips right under the medal (subtemas + game star!) */}
                    <g transform={`translate(0, ${radius + 9})`}>
                      {node.topic.subtopics.map((sub, sIdx) => (
                        <circle
                          key={sub.scene.id}
                          cx={pipStartX + sIdx * pipSpacing}
                          cy={0}
                          r={3.8}
                          fill={sub.status === 'done' ? '#10B981' : '#FFFFFF'}
                          stroke="#261A11"
                          strokeWidth={1.4}
                        />
                      ))}
                      {node.requiresGame && (
                        <g transform={`translate(${pipStartX + node.topic.subtopics.length * pipSpacing}, 0)`}>
                          <circle
                            r={5}
                            fill={node.gameDone ? '#FACC15' : '#FFFFFF'}
                            stroke="#261A11"
                            strokeWidth={1.5}
                          />
                          <text
                            y={2.9}
                            textAnchor="middle"
                            fontSize="7"
                            fontWeight="900"
                            fill="#261A11"
                          >
                            ★
                          </text>
                        </g>
                      )}
                    </g>

                    {/* Level Name Plaque */}
                    {showLabels && (
                      <g transform={`translate(0, ${labelY})`} className="pointer-events-none">
                        <rect
                          x={-plaqueW / 2}
                          y={-10}
                          width={plaqueW}
                          height={20}
                          rx={5}
                          fill="#FFFDF7"
                          stroke="#261A11"
                          strokeWidth={2}
                        />
                        <text
                          y={3.2}
                          textAnchor="middle"
                          fontSize="8.8"
                          fontWeight="900"
                          fill="#1C1917"
                          className="font-mono"
                        >
                          N{node.levelNumber} · {node.placement.shortLabel}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}

              {/* Animated STUDENT CHARACTER AVATAR standing on the active Level! */}
              {currentWorld.unlocked && currentActiveLevel && (
                <g
                  transform={`translate(${currentActiveLevel.placement.gx * TILE}, ${
                    currentActiveLevel.placement.gy * TILE -
                    (currentActiveLevel.placement.labelOffset === 'top' ? 84 : 60)
                  })`}
                  className="pointer-events-none"
                >
                  <g>
                    <animateTransform
                      attributeName="transform"
                      type="translate"
                      values="0,0; 0,-6; 0,0"
                      dur="1.6s"
                      repeatCount="indefinite"
                    />
                    <polygon points="-7,16 7,16 0,25" fill="#FACC15" stroke="#261A11" strokeWidth={2.2} />
                    <circle cx={0} cy={-4} r={22} fill="#FACC15" stroke="#261A11" strokeWidth={3} />
                    <foreignObject x={-19} y={-23} width={38} height={38}>
                      <div className="w-[38px] h-[38px] rounded-full overflow-hidden flex items-center justify-center bg-white">
                        <CharacterAvatar characterId={student.avatarCharacter} size="md" />
                      </div>
                    </foreignObject>
                    <rect x={-26} y={-38} width={52} height={14} rx={4} fill="#261A11" />
                    <text
                      y={-28}
                      textAnchor="middle"
                      fontSize="7.8"
                      fontWeight="900"
                      fill="#FDE047"
                      className="font-mono"
                    >
                      {studentGuideName.toUpperCase()}
                    </text>
                  </g>
                </g>
              )}

              {/* Retro World Emblem in Bottom-Left */}
              <g transform="translate(32, 690)" className="pointer-events-none">
                <rect x={0} y={0} width={274} height={82} rx={14} fill="#FFFDF7" stroke="#261A11" strokeWidth={4} />
                <rect
                  x={8}
                  y={8}
                  width={258}
                  height={66}
                  rx={9}
                  fill={worldTheme.bannerBg}
                  stroke={worldTheme.bannerBorder}
                  strokeWidth={2}
                />
                <text
                  x={137}
                  y={35}
                  textAnchor="middle"
                  fontSize="16.5"
                  fontWeight="900"
                  fill={worldTheme.bannerText}
                  letterSpacing="0.8"
                >
                  {worldTheme.shortName.toUpperCase()}
                </text>
                <text
                  x={137}
                  y={53}
                  textAnchor="middle"
                  fontSize="10.5"
                  fontWeight="800"
                  fill="#1C1917"
                  className="font-mono"
                >
                  {worldTheme.subtitle}
                </text>
                <text
                  x={137}
                  y={67}
                  textAnchor="middle"
                  fontSize="8.8"
                  fontWeight="700"
                  fill="#57534E"
                  className="font-mono"
                >
                  {currentWorld.doneLevels}/{currentWorld.totalLevels} niveles · {currentWorld.doneGames}/
                  {currentWorld.totalGames} juegos
                </text>
              </g>
            </g>
          </svg>

          {hoveredLevel && hoveredLevel.levelNumber !== selectedLevel?.levelNumber && (
            <div className="hidden sm:flex items-center gap-2.5 absolute bottom-3 right-3 z-20 px-3 py-2 rounded-xl border-2 border-[#261A11] bg-[#FFFDF7] shadow-[2px_2px_0_#261A11] pointer-events-none max-w-xs">
              <span
                className="w-3.5 h-3.5 rounded-full border border-[#261A11] shrink-0"
                style={{
                  backgroundColor:
                    hoveredLevel.state === 'done'
                      ? '#10B981'
                      : hoveredLevel.state === 'current'
                      ? worldTheme.routeActive
                      : '#FFFFFF',
                }}
              />
              <div className="min-w-0">
                <div className="text-xs font-bold text-stone-900 truncate">
                  Nivel {hoveredLevel.levelNumber} · {hoveredLevel.placement.shortLabel}
                </div>
                <div className="text-[10px] text-stone-600 truncate">
                  {hoveredLevel.completedReqs}/{hoveredLevel.totalReqs} retos completados ·{' '}
                  {hoveredLevel.placement.place}
                </div>
              </div>
            </div>
          )}
        </div>
        </div>
        )}

        {/* Expandable Selected Level HUD Panel */}
        {levelDetailsOpen && (
          <div className="order-3 bg-[#FFFDF7] border-[3px] border-[#261A11] rounded-2xl overflow-hidden shadow-[3px_3px_0_#261A11]">
            {selectedLevel ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 divide-y-2 lg:divide-y-0 lg:divide-x-2 divide-[#261A11]/15">
                {/* Col 1: Selected Level Identity, Status & Avatar Guide */}
                <div className="lg:col-span-4 p-3.5 sm:p-4 flex flex-col justify-between gap-3">
                  <div className="space-y-2.5">
                    <div className="flex items-start gap-3">
                      <div className="relative w-20 h-16 rounded-xl border-2 border-[#261A11] overflow-hidden bg-[#F3F1EC] shrink-0">
                        {selectedLevel.topic.story.coverImage && (
                          <img
                            src={selectedLevel.topic.story.coverImage}
                            alt={selectedLevel.topic.story.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        )}
                        <span
                          className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-[#261A11]/90 text-amber-300 font-mono text-[9px] font-black leading-none"
                        >
                          N{selectedLevel.levelNumber}/{levelNodes.length}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="inline-flex items-center gap-1 text-[10px] font-mono font-black uppercase tracking-wide text-amber-800">
                          <MapPin className="w-3 h-3 shrink-0" />
                          <span className="truncate">{selectedLevel.placement.place}</span>
                        </div>
                        <h4 className="font-display text-sm sm:text-base font-bold text-stone-900 leading-snug line-clamp-2 mt-0.5">
                          {selectedLevel.topic.story.title}
                        </h4>
                        <div className="text-[10px] text-stone-500 truncate mt-0.5">
                          {selectedLevel.topic.story.sectionTitle}
                        </div>
                      </div>
                    </div>

                    {/* Strict Level Unlocking Status Bar */}
                    <div
                      className={`rounded-xl border-2 p-2.5 space-y-1.5 ${
                        selectedLevel.state === 'done'
                          ? 'bg-emerald-50 border-emerald-500'
                          : selectedLevel.state === 'current'
                          ? 'bg-amber-50 border-[#D97706]'
                          : 'bg-stone-100 border-stone-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-[10px] font-mono font-black uppercase tracking-wider ${
                            selectedLevel.state === 'done'
                              ? 'text-emerald-800'
                              : selectedLevel.state === 'current'
                              ? 'text-amber-900'
                              : 'text-stone-600'
                          }`}
                        >
                          {selectedLevel.state === 'done'
                            ? 'Nivel completado'
                            : selectedLevel.state === 'current'
                            ? 'En curso · Tu avatar está aquí'
                            : 'Nivel bloqueado'}
                        </span>
                        <span className="font-mono text-[10px] font-black text-stone-800 tabular-nums">
                          {selectedLevel.completedReqs}/{selectedLevel.totalReqs} · {selectedLevel.pct}%
                        </span>
                      </div>

                      <div className="h-2 w-full rounded-full bg-white border border-[#261A11]/40 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            selectedLevel.state === 'done' ? 'bg-emerald-500' : worldTheme.routeBadgeBg
                          }`}
                          style={{ width: `${selectedLevel.pct}%` }}
                        />
                      </div>

                      <p className="text-[10.5px] text-stone-700 leading-snug">
                        {selectedLevel.state === 'done'
                          ? selectedLevel.levelNumber < levelNodes.length
                            ? `¡Retos y juego superados! Ya puedes pasar al Nivel ${
                                selectedLevel.levelNumber + 1
                              }.`
                            : '¡Completaste este nivel! Completa todos los niveles para avanzar de mundo.'
                          : selectedLevel.state === 'current'
                          ? `Completa el juego y los ${selectedLevel.topic.subtopics.length} subtemas para desbloquear el ${
                              selectedLevel.levelNumber < levelNodes.length
                                ? `Nivel ${selectedLevel.levelNumber + 1}`
                                : 'siguiente mundo'
                            }.`
                          : `Supera primero los subtemas y el juego del Nivel ${
                              prevLevelOfSelected?.levelNumber ?? selectedLevel.levelNumber - 1
                            }.`}
                      </p>
                    </div>

                    {selectedLevel.linkedBranches.length > 0 && (
                      <div className="rounded-xl bg-sky-50 border-2 border-sky-300 px-2.5 py-1.5 flex items-start gap-1.5 text-[10.5px] text-sky-900">
                        <Globe2 className="w-3.5 h-3.5 text-sky-700 shrink-0 mt-0.5" />
                        <div className="leading-snug">
                          <span className="font-bold">Islas conectadas: </span>
                          {selectedLevel.linkedBranches
                            .map((b) => `${b.label} (${b.sublabel})`)
                            .join(' · ')}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Guide Strip */}
                  <div className="flex items-center justify-between gap-2 text-xs pt-2 border-t border-[#261A11]/15">
                    <div className="flex items-center gap-2 min-w-0">
                      <CharacterAvatar characterId={student.avatarCharacter} size="sm" />
                      <div className="min-w-0">
                        <div className="font-bold text-stone-900 truncate">{studentGuideName}</div>
                        <div className="text-[10px] text-stone-500">Tu personaje en el mapa</div>
                      </div>
                    </div>
                    {selectedLevel.state !== 'locked' && (
                      <button
                        type="button"
                        onClick={() => onOpenStory(selectedLevel.topic.story, 0)}
                        className="text-[11px] font-bold text-amber-800 hover:text-amber-950 cursor-pointer underline underline-offset-2 shrink-0"
                      >
                        Abrir tema completo
                      </button>
                    )}
                  </div>
                </div>

                {/* Col 2: Island Mini-Map Action + Required Level Game */}
                <div className="lg:col-span-3 p-3.5 sm:p-4 flex flex-col justify-between gap-3 bg-[#FAF4E4]/65">
                  <div className="space-y-1.5">
                    <div className="text-[10px] font-mono font-black uppercase tracking-wider text-[#261A11]/70">
                      Acciones del nivel
                    </div>
                    <button
                      type="button"
                      onClick={() => setMiniMapLevelNum(selectedLevel.levelNumber)}
                      className="w-full inline-flex items-center justify-center gap-2 min-h-[42px] px-3 rounded-xl bg-amber-300 border-2 border-[#261A11] text-[#261A11] text-xs font-black hover:bg-amber-200 cursor-pointer transition-colors shadow-[2px_2px_0_#261A11]"
                    >
                      <MapIcon className="w-4 h-4 shrink-0" />
                      <span>Abrir mini-mapa de la isla</span>
                    </button>
                  </div>

                  {selectedLevel.topic.topicGameId && (
                    <div
                      className={`rounded-xl border-2 p-3 space-y-2 ${
                        selectedLevel.gameDone
                          ? 'bg-emerald-50 border-emerald-500'
                          : selectedLevel.state === 'locked'
                          ? 'bg-stone-100 border-stone-300'
                          : 'bg-[#FFFDF5] border-[#261A11]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className={`w-8 h-8 rounded-lg border-2 border-[#261A11] flex items-center justify-center shrink-0 ${
                              selectedLevel.gameDone
                                ? 'bg-emerald-500 text-white'
                                : selectedLevel.state === 'locked'
                                ? 'bg-stone-200 text-stone-500'
                                : 'bg-amber-400 text-[#261A11]'
                            }`}
                          >
                            {selectedLevel.gameDone ? (
                              <Check className="w-4 h-4" />
                            ) : (
                              <Gamepad2 className="w-4 h-4" />
                            )}
                          </span>
                          <div className="min-w-0">
                            <div className="text-[9.5px] font-mono font-black uppercase tracking-wider text-stone-500">
                              Juego obligatorio
                            </div>
                            <div className="text-xs font-bold text-stone-900 line-clamp-2 leading-tight">
                              {selectedLevel.topic.topicGameLabel ?? 'Juego interactivo'}
                            </div>
                          </div>
                        </div>
                        {selectedLevel.topic.gameBest && (
                          <span className="inline-flex items-center gap-0.5 text-[10.5px] font-mono font-black text-emerald-700 shrink-0">
                            <Trophy className="w-3 h-3" />
                            {selectedLevel.topic.gameBest.score}/{selectedLevel.topic.gameBest.total}
                          </span>
                        )}
                      </div>

                      {selectedLevel.state === 'locked' || !onPlayTopicGame ? (
                        <div className="w-full inline-flex items-center justify-center gap-1.5 min-h-[36px] px-3 rounded-lg bg-stone-200 text-stone-600 text-[11px] font-bold">
                          <Lock className="w-3.5 h-3.5" />
                          <span>Nivel bloqueado</span>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onPlayTopicGame(selectedLevel.topic.topicGameId!)}
                          className="w-full inline-flex items-center justify-center gap-1.5 min-h-[36px] px-3 rounded-lg bg-[#261A11] text-amber-200 text-[11px] font-black hover:bg-amber-700 hover:text-white cursor-pointer transition-colors"
                        >
                          <Gamepad2 className="w-3.5 h-3.5" />
                          <span>{selectedLevel.gameDone ? 'Rejugar juego' : 'Jugar para avanzar'}</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Col 3: Compact Subtemas & Retos Grid */}
                <div className="lg:col-span-5 p-3.5 sm:p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10.5px] font-mono font-black uppercase tracking-wider text-[#261A11]">
                      Subtemas y retos ({selectedLevel.topic.subtopicsDone}/
                      {selectedLevel.topic.subtopics.length})
                    </span>
                    <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-1.5">
                    {selectedLevel.topic.subtopics.map((sub) => {
                      const isDone = sub.status === 'done';
                      const disabled = selectedLevel.state === 'locked';
                      return (
                        <button
                          key={sub.scene.id}
                          type="button"
                          disabled={disabled}
                          onClick={() =>
                            !disabled && onOpenStory(selectedLevel.topic.story, sub.index)
                          }
                          className={`w-full text-left px-2.5 py-1.5 rounded-xl border-2 flex items-center gap-2 transition-all ${
                            disabled
                              ? 'bg-stone-100 border-stone-200 text-stone-400 cursor-not-allowed'
                              : isDone
                              ? 'bg-emerald-50 border-emerald-400 hover:border-emerald-600 cursor-pointer'
                              : 'bg-white border-[#261A11]/25 hover:border-[#261A11] hover:bg-amber-50/60 cursor-pointer'
                          }`}
                        >
                          <span
                            className="w-5 h-5 rounded-full border-2 border-[#261A11] flex items-center justify-center text-[9.5px] font-mono font-black shrink-0"
                            style={{
                              backgroundColor: isDone
                                ? '#10B981'
                                : disabled
                                ? '#E5E7EB'
                                : '#FFFFFF',
                              color: isDone ? '#FFFFFF' : '#1C1917',
                            }}
                          >
                            {isDone ? <Check className="w-3 h-3" /> : sub.index + 1}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="text-[11.5px] font-bold text-stone-900 truncate leading-tight">
                              {sub.scene.title}
                            </div>
                            <div className="text-[9.5px] text-stone-500 truncate leading-tight">
                              {isDone
                                ? 'Superado'
                                : sub.hasQuiz
                                ? 'Lectura + mini-reto'
                                : 'Lectura del subtema'}
                            </div>
                          </div>
                          {disabled ? (
                            <Lock className="w-3 h-3 text-stone-400 shrink-0" />
                          ) : (
                            <Play className="w-3 h-3 text-[#261A11]/70 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-6 text-xs text-stone-600 font-medium">
                Selecciona un nivel en el mapa para ver sus juegos y retos.
              </div>
            )}
          </div>
        )}

          {/* 4 World/Round Cards Strip + Two Independent Toggle Buttons */}
          <div className="order-1 space-y-3">
            {aboveWorldButtons}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
              {worldSummaries.map((w) => {
                const theme = WORLD_THEMES[w.uid];
                const isSelected = currentWorld.uid === w.uid;
                const worldRelics = relicEntries.filter((r) => r.relic.unitId === w.uid);
                const worldRelicsDone = worldRelics.filter((r) => r.isComplete).length;
                return (
                  <button
                    key={w.uid}
                    type="button"
                    onClick={() => handleSelectWorld(w.uid)}
                    className={`text-left rounded-2xl border-2 p-2.5 sm:p-3 transition-all cursor-pointer relative overflow-hidden ${
                      isSelected
                        ? 'bg-[#FFFDF7] border-[#261A11] shadow-[3px_3px_0_#261A11] -translate-y-0.5'
                        : w.unlocked
                        ? 'bg-[#F7F1E1] border-[#261A11]/55 hover:bg-[#FFFDF7] hover:border-[#261A11]'
                        : 'bg-[#E2DAC7] border-[#261A11]/35 opacity-85 hover:opacity-100 hover:border-[#261A11]/60'
                    }`}
                  >
                    {/* Top themed stripe echoing each round/world's map palette */}
                    <div
                      className="h-1.5 -mx-2.5 -mt-2.5 sm:-mx-3 sm:-mt-3 mb-2 border-b border-[#261A11]/30"
                      style={{
                        backgroundColor: isSelected
                          ? theme.routeActive
                          : w.unlocked
                          ? theme.bannerBorder
                          : '#A8A29E',
                      }}
                    />

                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span
                        className={`text-[10.5px] font-mono font-black uppercase ${
                          w.unlocked ? theme.accentText : 'text-stone-600'
                        }`}
                      >
                        {theme.shortName}
                      </span>
                      {w.isComplete ? (
                        <span className="w-5 h-5 rounded-full bg-emerald-500 border-2 border-[#261A11] flex items-center justify-center text-white shrink-0">
                          <Check className="w-3 h-3" />
                        </span>
                      ) : w.unlocked ? (
                        <span
                          className={`w-5 h-5 rounded-full border-2 border-[#261A11] flex items-center justify-center text-white text-[9.5px] font-mono font-black shrink-0 ${theme.routeBadgeBg}`}
                        >
                          {theme.worldNumber}
                        </span>
                      ) : (
                        <span className="w-5 h-5 rounded-full bg-stone-300 border-2 border-[#261A11]/60 flex items-center justify-center text-stone-700 shrink-0">
                          <Lock className="w-2.5 h-2.5" />
                        </span>
                      )}
                    </div>

                    <div className="text-xs font-bold text-stone-900 truncate">
                      {theme.subtitle}
                    </div>

                    <div className="mt-1.5 space-y-1">
                      <div className="flex items-center justify-between text-[9.5px] font-mono text-stone-700 tabular-nums">
                        <span className="truncate">
                          {w.unlocked
                            ? `${w.doneLevels}/${w.totalLevels} niv. · ${worldRelicsDone}/${worldRelics.length} rel.`
                            : `Requiere U${w.prevUnitNum}`}
                        </span>
                        <span className="font-black ml-1">{w.pct}%</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-white border border-[#261A11]/50 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            w.isComplete ? 'bg-emerald-500' : theme.routeBadgeBg
                          }`}
                          style={{ width: `${w.pct}%` }}
                        />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {onOpenUnitAssessment && currentWorld.isComplete && (
              <div className="rounded-2xl border-2 border-emerald-600 bg-emerald-50 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-emerald-950">
                  <strong>¡Unidad {currentWorld.uid.replace('u', '')} completada!</strong> Ya puedes responder su evaluación final y la encuesta ARCS.
                </div>
                <button
                  type="button"
                  onClick={() => onOpenUnitAssessment(currentWorld.uid)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-700 text-white text-xs font-bold hover:bg-emerald-800 cursor-pointer shrink-0"
                >
                  <span>Ir al cuestionario de la unidad</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Two Separate Toggle Buttons: Map Canvas & Selected Level Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setMapOpen((v) => !v)}
                aria-expanded={mapOpen}
                className={`w-full rounded-2xl border-2 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 transition-all cursor-pointer ${
                  mapOpen
                    ? 'bg-[#261A11] border-[#261A11] text-amber-100 shadow-[3px_3px_0_#261A11]'
                    : 'bg-[#FFFDF7] border-[#261A11] text-[#261A11] hover:bg-amber-50 shadow-[2px_2px_0_#261A11]'
                }`}
              >
                <span className="inline-flex items-center gap-2 text-xs font-black">
                  <MapIcon
                    className={`w-4 h-4 shrink-0 ${mapOpen ? 'text-amber-300' : 'text-amber-700'}`}
                  />
                  <span>
                    {mapOpen ? 'Ocultar mapa del mundo' : 'Ver mapa del mundo'}
                  </span>
                </span>
                <span className="inline-flex items-center gap-2 text-[11px] font-mono font-bold tabular-nums">
                  <span
                    className={`px-2 py-0.5 rounded-lg border ${
                      mapOpen
                        ? 'bg-[#3B2A1E] border-amber-300/40 text-amber-200'
                        : 'bg-amber-100 border-amber-300 text-amber-900'
                    }`}
                  >
                    {worldTheme.shortName} · {currentWorld.doneLevels}/{currentWorld.totalLevels} niv.
                  </span>
                  {mapOpen ? (
                    <ChevronUp className="w-4 h-4 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 shrink-0" />
                  )}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setLevelDetailsOpen((v) => !v)}
                aria-expanded={levelDetailsOpen}
                className={`w-full rounded-2xl border-2 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 transition-all cursor-pointer ${
                  levelDetailsOpen
                    ? 'bg-[#261A11] border-[#261A11] text-amber-100 shadow-[3px_3px_0_#261A11]'
                    : 'bg-[#FFFDF7] border-[#261A11] text-[#261A11] hover:bg-amber-50 shadow-[2px_2px_0_#261A11]'
                }`}
              >
                <span className="inline-flex items-center gap-2 text-xs font-black">
                  <Sparkles
                    className={`w-4 h-4 shrink-0 ${
                      levelDetailsOpen ? 'text-amber-300' : 'text-amber-700'
                    }`}
                  />
                  <span>
                    {levelDetailsOpen
                      ? 'Ocultar detalles del nivel'
                      : 'Ver detalles del nivel'}
                  </span>
                </span>
                <span className="inline-flex items-center gap-2 text-[11px] font-mono font-bold tabular-nums">
                  <span
                    className={`px-2 py-0.5 rounded-lg border ${
                      levelDetailsOpen
                        ? 'bg-[#3B2A1E] border-amber-300/40 text-amber-200'
                        : 'bg-amber-100 border-amber-300 text-amber-900'
                    }`}
                  >
                    {selectedLevel
                      ? `N${selectedLevel.levelNumber}/${levelNodes.length} · ${selectedLevel.pct}%`
                      : `0/${levelNodes.length}`}
                  </span>
                  {levelDetailsOpen ? (
                    <ChevronUp className="w-4 h-4 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 shrink-0" />
                  )}
                </span>
              </button>
            </div>

            {/* Full-Width Interactive 3D Map Button */}
            <button
              type="button"
              onClick={() => {
                setInteractiveMapOpen((v) => {
                  const next = !v;
                  if (next) setInteractiveMapLoading(true);
                  else setInteractiveMapExpanded(false);
                  return next;
                });
              }}
              aria-expanded={interactiveMapOpen}
              className={`w-full rounded-2xl border-2 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 transition-all cursor-pointer ${
                interactiveMapOpen
                  ? 'bg-[#261A11] border-[#261A11] text-amber-100 shadow-[3px_3px_0_#261A11]'
                  : 'bg-[#FFFDF7] border-[#261A11] text-[#261A11] hover:bg-amber-50 shadow-[2px_2px_0_#261A11]'
              }`}
            >
              <span className="inline-flex items-center gap-2 text-xs font-black">
                <Mountain
                  className={`w-4 h-4 shrink-0 ${
                    interactiveMapOpen ? 'text-amber-300' : 'text-amber-700'
                  }`}
                />
                <span>
                  {interactiveMapOpen ? 'Ocultar Mapa interactivo' : 'Ver Mapa interactivo'}
                </span>
              </span>
              <span className="inline-flex items-center gap-2 text-[11px] font-mono font-bold tabular-nums">
                <span
                  className={`px-2 py-0.5 rounded-lg border ${
                    interactiveMapOpen
                      ? 'bg-[#3B2A1E] border-amber-300/40 text-amber-200'
                      : 'bg-amber-100 border-amber-300 text-amber-900'
                  }`}
                >
                  Mapa 3D · 122 registros
                </span>
                {interactiveMapOpen ? (
                  <ChevronUp className="w-4 h-4 shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 shrink-0" />
                )}
              </span>
            </button>
          </div>

          {/* Expandable Interactive 3D Map Panel (always synced with the latest saved version) */}
          {interactiveMapOpen && (
            <div
              className={
                interactiveMapExpanded
                  ? 'fixed inset-0 z-50 bg-[#0b1622] flex flex-col'
                  : 'order-4 rounded-2xl border-[3px] border-[#261A11] overflow-hidden shadow-[3px_3px_0_#261A11] bg-[#0b1b2b]'
              }
            >
              <div
                className={`px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 border-b ${
                  interactiveMapExpanded
                    ? 'bg-[#0f1c2b] border-slate-700/80 text-slate-100'
                    : 'bg-[#FFFDF7] border-b-[3px] border-[#261A11] text-stone-900'
                }`}
              >
                <div className="flex flex-wrap items-center gap-2.5 min-w-0">
                  <Mountain
                    className={`w-4 h-4 shrink-0 ${
                      interactiveMapExpanded ? 'text-amber-300' : 'text-amber-700'
                    }`}
                  />
                  <span className="text-xs font-black">Mapa interactivo 3D del Ecuador</span>
                  <span
                    className={`text-[10.5px] font-mono font-semibold px-2 py-0.5 rounded-lg border truncate max-w-[260px] ${
                      interactiveMapExpanded
                        ? 'bg-slate-800 border-slate-600 text-amber-200'
                        : 'bg-amber-50 border-amber-300 text-amber-900'
                    }`}
                  >
                    {interactiveMapSource.name
                      ? interactiveMapSource.isServerSaved
                        ? `Actualizado: ${interactiveMapSource.name}`
                        : `Local: ${interactiveMapSource.name}`
                      : 'Versión base · 122 registros'}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setInteractiveMapLoading(true);
                      setInteractiveMapRefreshKey((k) => k + 1);
                    }}
                    title="Actualizar con la última versión guardada"
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-bold rounded-xl border cursor-pointer transition-colors ${
                      interactiveMapExpanded
                        ? 'border-slate-600 bg-slate-800 text-slate-100 hover:bg-slate-700'
                        : 'border-[#261A11]/70 bg-[#FAF4E4] text-[#261A11] hover:bg-amber-100'
                    }`}
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Actualizar</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setInteractiveMapExpanded((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold rounded-xl bg-amber-700 text-white hover:bg-amber-800 cursor-pointer transition-colors"
                  >
                    {interactiveMapExpanded ? (
                      <>
                        <Minimize2 className="w-3.5 h-3.5" />
                        <span>Salir</span>
                      </>
                    ) : (
                      <>
                        <Maximize2 className="w-3.5 h-3.5" />
                        <span>Pantalla completa</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div
                className={`relative w-full bg-[#0b1b2b] ${
                  interactiveMapExpanded
                    ? 'flex-1 min-h-0'
                    : 'h-[calc(100vh-220px)] min-h-[600px]'
                }`}
              >
                {interactiveMapLoading && (
                  <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-[#0b1b2b] text-amber-100">
                    <Loader2 className="w-7 h-7 animate-spin text-amber-400" />
                    <div className="text-sm font-semibold">
                      {interactiveMapSource.name
                        ? `Cargando ${interactiveMapSource.name}…`
                        : 'Cargando mapa interactivo 3D…'}
                    </div>
                    <div className="text-xs text-slate-300">
                      Relieve, corrientes, 25 escenas 3D e imágenes actualizadas
                    </div>
                  </div>
                )}
                <iframe
                  ref={interactiveMapIframeRef}
                  key={`${interactiveMapSource.url}-${interactiveMapRefreshKey}`}
                  src={interactiveMapSource.url}
                  title={
                    interactiveMapSource.name ??
                    'Historia del Ecuador en 3D — Mapa interactivo'
                  }
                  onLoad={() => {
                    setInteractiveMapLoading(false);
                    syncInteractiveMapImages();
                  }}
                  allow="fullscreen"
                  className="w-full h-full border-0 block"
                />
              </div>
            </div>
          )}

          {/* Expandable Wooden Relic Shelf Section */}
          <div className="order-5 space-y-3">
            {/* Toggle Button for Registered & Completed Relics Shelf */}
            <button
              type="button"
              onClick={() => setShelfOpen((v) => !v)}
              aria-expanded={shelfOpen}
              className={`w-full rounded-2xl border-2 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 transition-all cursor-pointer ${
                shelfOpen
                  ? 'bg-[#4E2F16] border-[#261A11] text-amber-100 shadow-[3px_3px_0_#261A11]'
                  : 'bg-[#FFFDF7] border-[#261A11] text-[#261A11] hover:bg-amber-50 shadow-[2px_2px_0_#261A11]'
              }`}
            >
              <span className="inline-flex items-center gap-2 text-xs font-black">
                <Trophy
                  className={`w-4 h-4 shrink-0 ${shelfOpen ? 'text-amber-300' : 'text-amber-700'}`}
                />
                <span>Repisa de reliquias registradas y completadas</span>
              </span>
              <span className="inline-flex items-center gap-2 text-[11px] font-mono font-bold tabular-nums">
                <span
                  className={`px-2 py-0.5 rounded-lg border ${
                    shelfOpen
                      ? 'bg-[#3A2210] border-amber-300/40 text-amber-200'
                      : 'bg-amber-100 border-amber-300 text-amber-900'
                  }`}
                >
                  {totalRegisteredRelics} reg. · {totalCompletedRelics}/{relicEntries.length} comp.
                </span>
                {shelfOpen ? (
                  <ChevronUp className="w-4 h-4 shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 shrink-0" />
                )}
              </span>
            </button>

            {/* Wooden Display Shelf ("Repisa") */}
            {shelfOpen && (
              <div className="rounded-2xl border-[3px] border-[#261A11] bg-gradient-to-b from-[#6B4423] via-[#59361A] to-[#462912] p-3.5 sm:p-4 space-y-4 shadow-[3px_3px_0_#261A11]">
                {/* Shelf Header & Filter Bar */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 pb-3 border-b border-amber-200/20">
                  <div>
                    <div className="text-[10px] font-mono font-black uppercase tracking-wider text-amber-300">
                      Vitrina de objetos históricos
                    </div>
                    <div className="text-sm font-bold text-amber-50">
                      Tus reliquias registradas y completadas sobre la repisa
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {/* Expandable Lamina Button inside the shelf header */}
                    {(() => {
                      const activeLaminaUnitId: UnitId =
                        shelfUnitFilter !== 'all' ? shelfUnitFilter : currentWorld.uid;
                      const activeLaminaUnitNum =
                        UNITS.find((u) => u.id === activeLaminaUnitId)?.number ?? 3;
                      return (
                        <button
                          type="button"
                          onClick={() => setShelfLaminaOpen((v) => !v)}
                          aria-expanded={shelfLaminaOpen}
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border-2 text-[10.5px] font-black cursor-pointer transition-colors ${
                            shelfLaminaOpen
                              ? 'bg-[#FFFDF7] border-[#261A11] text-[#261A11] shadow-[2px_2px_0_#261A11]'
                              : 'bg-amber-400 border-[#261A11] text-[#261A11] hover:bg-amber-300 shadow-[2px_2px_0_#261A11]'
                          }`}
                        >
                          <Images className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            {shelfLaminaOpen
                              ? `Ocultar lámina U${activeLaminaUnitNum}`
                              : `Ver lámina U${activeLaminaUnitNum}`}
                          </span>
                          {shelfLaminaOpen ? (
                            <ChevronUp className="w-3.5 h-3.5 shrink-0" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5 shrink-0" />
                          )}
                        </button>
                      );
                    })()}

                    {(
                      [
                        { id: 'registered', label: `Registradas (${totalRegisteredRelics})` },
                        { id: 'complete', label: `Completadas (${totalCompletedRelics})` },
                        {
                          id: 'progress',
                          label: `En avance (${totalRegisteredRelics - totalCompletedRelics})`,
                        },
                        { id: 'all', label: `Todas (${relicEntries.length})` },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setShelfStatusFilter(opt.id);
                          setShelfLaminaOpen(false);
                        }}
                        className={`px-2.5 py-1 rounded-lg border text-[10.5px] font-bold cursor-pointer transition-colors ${
                          shelfStatusFilter === opt.id && !shelfLaminaOpen
                            ? 'bg-amber-300 border-[#261A11] text-[#261A11]'
                            : 'bg-[#3C2310] border-amber-200/25 text-amber-100 hover:bg-[#4E2F16]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Unit Filter Pills */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setShelfUnitFilter('all')}
                    className={`px-2.5 py-1 rounded-lg border text-[10.5px] font-mono font-bold cursor-pointer ${
                      shelfUnitFilter === 'all'
                        ? 'bg-[#FFFDF7] border-[#261A11] text-[#261A11]'
                        : 'bg-[#3C2310]/80 border-amber-200/25 text-amber-100 hover:bg-[#4E2F16]'
                    }`}
                  >
                    Todas
                  </button>
                  {UNITS.map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => setShelfUnitFilter(u.id)}
                      className={`px-2.5 py-1 rounded-lg border text-[10.5px] font-mono font-bold cursor-pointer ${
                        shelfUnitFilter === u.id
                          ? 'bg-[#FFFDF7] border-[#261A11] text-[#261A11]'
                          : 'bg-[#3C2310]/80 border-amber-200/25 text-amber-100 hover:bg-[#4E2F16]'
                      }`}
                    >
                      U{u.number}
                    </button>
                  ))}
                </div>

                {/* Expanded Inline Lamina View (exclusively without shelf objects below) */}
                {shelfLaminaOpen ? (() => {
                  const activeLaminaUnitId: UnitId =
                    shelfUnitFilter !== 'all' ? shelfUnitFilter : currentWorld.uid;
                  return (
                    <div className="rounded-2xl border-2 border-[#261A11] bg-[#FAF7F0] p-3 sm:p-4 shadow-inner">
                      <RelicMuralGallery
                        onlyUnitId={activeLaminaUnitId}
                        hideRelicCards
                        relicFragments={student.relicFragments ?? {}}
                        unlockedRelics={student.unlockedRelics ?? []}
                        onPlayStoryGame={(gameId) => onPlayTopicGame?.(gameId)}
                      />
                    </div>
                  );
                })() : visibleShelfRelics.length === 0 ? (
                  <div className="rounded-xl border-2 border-dashed border-amber-200/40 bg-[#3B2210]/60 p-6 text-center space-y-2.5">
                    <div className="text-xs sm:text-sm font-bold text-amber-100">
                      Aún no hay reliquias registradas en este filtro.
                    </div>
                    <p className="text-[11px] text-amber-200/80">
                      Lee subtemas y juega retos para ir colocando tus objetos históricos en la
                      repisa.
                    </p>
                    {shelfStatusFilter !== 'all' && (
                      <button
                        type="button"
                        onClick={() => {
                          setShelfStatusFilter('all');
                          setShelfUnitFilter('all');
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-300 border-2 border-[#261A11] text-[#261A11] text-xs font-black hover:bg-amber-200 cursor-pointer"
                      >
                        <span>Ver las {relicEntries.length} reliquias</span>
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="space-y-6">
                    {shelfRows.map((row, rowIdx) => (
                      <div key={rowIdx} className="space-y-0">
                        {/* Objects standing above the wooden shelf plank */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 px-1">
                          {row.map((entry) => (
                            <div
                              key={entry.relic.storyId}
                              className="flex flex-col items-center justify-end"
                            >
                              <div className="relative flex flex-col items-center pb-1.5">
                                <span
                                  className={`mb-1.5 px-2 py-0.5 rounded-full border border-[#261A11] font-mono text-[9.5px] font-black ${
                                    entry.isComplete
                                      ? 'bg-emerald-400 text-[#261A11]'
                                      : entry.isRegistered
                                      ? 'bg-amber-300 text-[#261A11]'
                                      : 'bg-stone-200 text-stone-700'
                                  }`}
                                >
                                  {entry.isComplete
                                    ? 'Completada'
                                    : `${entry.count}/${FRAGMENTS_PER_RELIC} frag.`}
                                </span>
                                <div className="relative">
                                  <RelicArtwork
                                    relic={entry.relic}
                                    fragments={entry.fragments}
                                    size="md"
                                  />
                                  {/* Contact shadow on the wooden shelf */}
                                  <div
                                    aria-hidden="true"
                                    className="mx-auto mt-1 h-2 w-16 rounded-full bg-stone-950/45 blur-[2px]"
                                  />
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Solid Wooden Shelf Plank ("Repisa") */}
                        <div
                          aria-hidden="true"
                          className="h-3.5 rounded-md bg-gradient-to-b from-[#DDA96D] via-[#B47A40] to-[#7D4D20] border-2 border-[#261A11] shadow-[0_6px_0_rgba(26,18,11,0.45)]"
                        />

                        {/* Brass/Parchment Plaques + Direct Button to "Mi progreso" Lamina */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-3 px-1">
                          {row.map((entry) => (
                            <div
                              key={`${entry.relic.storyId}-plaque`}
                              className="bg-[#FFFDF7] border-2 border-[#261A11] rounded-xl p-2.5 flex flex-col justify-between gap-2 shadow-[2px_2px_0_#261A11]"
                            >
                              <div className="space-y-0.5 min-w-0">
                                <div className="text-[9.5px] font-mono font-black uppercase text-amber-800 truncate">
                                  Mundo {entry.worldNumber} · Unidad {entry.unitNumber}
                                </div>
                                <div className="text-xs font-bold text-stone-900 leading-snug line-clamp-2">
                                  {entry.relic.relicName}
                                </div>
                              </div>

                              <button
                                type="button"
                                onClick={() =>
                                  onOpenProgressRelic?.(entry.relic.unitId, entry.relic.storyId)
                                }
                                className="w-full inline-flex items-center justify-center gap-1 min-h-[32px] px-2.5 rounded-lg bg-[#261A11] text-amber-200 text-[10.5px] font-black hover:bg-amber-700 hover:text-white cursor-pointer transition-colors"
                              >
                                <span>Ver lámina en Mi progreso</span>
                                <ArrowRight className="w-3 h-3 shrink-0" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {belowRelicShelf && <div className="order-6">{belowRelicShelf}</div>}
      </div>

      {/* Yoshi's Island–style Level Mini-Map Modal */}
      {miniMapData && (
        <LevelMiniMapModal
          data={miniMapData}
          student={student}
          onClose={() => setMiniMapLevelNum(null)}
          onOpenStory={onOpenStory}
          onPlayTopicGame={onPlayTopicGame}
        />
      )}
    </div>
  );
};
