export type IslandDecoKind =
  | 'hills'
  | 'terraces'
  | 'palms'
  | 'jungle'
  | 'volcano'
  | 'glacier'
  | 'inca'
  | 'pyramids'
  | 'galapagos'
  | 'mangrove'
  | 'fossil'
  | 'kilns'
  | 'loom'
  | 'paramo'
  | 'market'
  | 'gorge';

export interface IslandPalette {
  frameBg: string;
  ocean: string;
  wave: string;
  grass: string;
  grassEdge: string;
  hill: string;
  hillDark: string;
  hillHighlight: string;
  cliff: string;
  cliffShade: string;
  path: string;
  pathDone: string;
  roof: string;
  castle: string;
  castleDark: string;
  accent: string;
  pond: string;
  pondRim: string;
  sand?: string;
}

export interface IslandShapePiece {
  topPath: string;
  edgePath: string;
  cliffPath: string;
  cliffLines?: number[]; // x coordinates for cliff vertical shade lines
}

export interface WaterFeature {
  kind: 'pond' | 'river' | 'bay';
  d?: string; // for river path
  width?: number;
  cx?: number;
  cy?: number;
  rx?: number;
  ry?: number;
  color?: string;
}

export interface HillProp {
  x: number;
  y: number;
  w: number;
  h: number;
  eyes?: boolean;
  shape?: 'pill' | 'peak' | 'snow' | 'dune' | 'bush' | 'tree' | 'palm' | 'pyramid' | 'kiln' | 'fossil' | 'cactus' | 'pine';
}

export interface BridgeProp {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  style?: 'wood' | 'stone' | 'rope';
}

export interface LevelMiniMapLayout {
  storyId: string;
  archetype: string;
  badgeText: string;
  decoKind: IslandDecoKind;
  palette: IslandPalette;
  // 1 or multiple islands (e.g. Galápagos archipelago!)
  islands: IslandShapePiece[];
  water: WaterFeature[];
  bridges?: BridgeProp[];
  props: HillProp[];
  clouds: { x: number; y: number; s: number }[];
  fences?: { x: number; y: number; count: number }[];
  landmark: {
    kind: 'volcano' | 'inca' | 'galapagos' | 'forest' | 'coast' | 'pyramid' | 'corn' | 'kiln' | 'loom' | 'lagoon' | 'glacier' | 'sun' | 'bridge' | 'market';
    x: number;
    y: number;
  };
  hut: { x: number; y: number; label?: string };
  subSlots: [
    { x: number; y: number },
    { x: number; y: number },
    { x: number; y: number },
    { x: number; y: number },
    { x: number; y: number }
  ];
  castle: { x: number; y: number };
  // 6 quadratic Bezier control points: [hut->0, 0->1, 1->2, 2->3, 3->4, 4->castle]
  ctrls: [
    [number, number],
    [number, number],
    [number, number],
    [number, number],
    [number, number],
    [number, number]
  ];
  signpost?: { x: number; y: number; symbol: string };
}

function ovalPiece(cx: number, cy: number, rx: number, ry: number, cliffH = 38): IslandShapePiece {
  const x0 = cx - rx;
  const x1 = cx + rx;
  const topEdge = `M ${x0} ${cy} C ${x0} ${cy - ry * 1.15} ${x1} ${cy - ry * 1.15} ${x1} ${cy} C ${x1} ${cy + ry * 1.1} ${x0} ${cy + ry * 1.1} ${x0} ${cy} Z`;
  const inner = `M ${x0 + 11} ${cy - 4} C ${x0 + 11} ${cy - ry * 1.02} ${x1 - 11} ${cy - ry * 1.02} ${x1 - 11} ${cy - 4} C ${x1 - 11} ${cy + ry * 0.96} ${x0 + 11} ${cy + ry * 0.96} ${x0 + 11} ${cy - 4} Z`;
  const cliff = `M ${x0 + 2} ${cy} L ${x0 + 2} ${cy + cliffH} C ${x0 + 2} ${cy + ry * 1.08 + cliffH} ${x1 - 2} ${cy + ry * 1.08 + cliffH} ${x1 - 2} ${cy + cliffH} L ${x1 - 2} ${cy} Z`;
  const step = Math.max(46, Math.round((rx * 1.6) / 6));
  const cliffLines: number[] = [];
  for (let lx = x0 + step; lx < x1 - 20; lx += step) cliffLines.push(Math.round(lx));
  return { topPath: inner, edgePath: topEdge, cliffPath: cliff, cliffLines };
}

// 18 COMPLETELY UNIQUE, HAND-CRAFTED MINI-MAP ISLANDS (ZERO REPEATS!)
export const LEVEL_MINIMAP_LAYOUTS: Record<string, LevelMiniMapLayout> = {
  // === UNIDAD 3 (5 islas distintas) ===
  'u3-agricultura': {
    storyId: 'u3-agricultura',
    archetype: 'Terrazas doradas',
    badgeText: 'ISLA TERRAZAS DE MAÍZ',
    decoKind: 'terraces',
    palette: {
      frameBg: '#D4C294', ocean: '#0D78B8', wave: '#52C4F2',
      grass: '#76D452', grassEdge: '#329828', hill: '#52B43C', hillDark: '#2E7620', hillHighlight: '#9BE874',
      cliff: '#D48C48', cliffShade: '#965824', path: '#FCE8A4', pathDone: '#6EE7B7',
      roof: '#D97706', castle: '#A8A29E', castleDark: '#57534E', accent: '#F59E0B', pond: '#1282D2', pondRim: '#3B9E2E',
    },
    islands: [
      {
        edgePath: 'M 76 244 Q 78 96 270 84 Q 512 68 656 126 Q 700 230 662 346 Q 536 392 316 394 Q 108 394 76 244 Z',
        topPath: 'M 88 238 Q 90 108 274 96 Q 508 82 646 136 Q 686 228 650 334 Q 528 378 318 380 Q 120 380 88 238 Z',
        cliffPath: 'M 78 242 L 78 388 Q 106 424 316 424 Q 536 424 662 380 L 664 236 Z',
        cliffLines: [130, 210, 295, 380, 465, 548, 620],
      },
    ],
    water: [{ kind: 'pond', cx: 248, cy: 184, rx: 52, ry: 24 }],
    props: [
      { x: 356, y: 170, w: 46, h: 72, eyes: true, shape: 'pill' },
      { x: 422, y: 188, w: 38, h: 52, eyes: true, shape: 'pill' },
      { x: 174, y: 360, w: 30, h: 32, shape: 'bush' },
      { x: 540, y: 332, w: 34, h: 46, shape: 'tree' },
      { x: 604, y: 298, w: 32, h: 42, shape: 'tree' },
    ],
    clouds: [{ x: 132, y: 92, s: 0.9 }, { x: 646, y: 86, s: 0.95 }],
    fences: [{ x: 266, y: 378, count: 5 }, { x: 444, y: 372, count: 4 }],
    landmark: { kind: 'corn', x: 148, y: 162 },
    hut: { x: 142, y: 290 },
    subSlots: [
      { x: 230, y: 328 },
      { x: 346, y: 290 },
      { x: 458, y: 320 },
      { x: 564, y: 266 },
      { x: 492, y: 164 },
    ],
    castle: { x: 606, y: 148 },
    ctrls: [[180, 336], [286, 314], [404, 304], [520, 318], [568, 198], [546, 128]],
    signpost: { x: 214, y: 266, symbol: '→' },
  },

  'u3-transicion-ecuador': {
    storyId: 'u3-transicion-ecuador',
    archetype: 'Bahía costera',
    badgeText: 'ATOLÓN SANTA ELENA',
    decoKind: 'palms',
    palette: {
      frameBg: '#C8C2A2', ocean: '#0082C8', wave: '#5ED6FA',
      grass: '#68D264', grassEdge: '#279A38', hill: '#45B852', hillDark: '#247832', hillHighlight: '#90EB86',
      cliff: '#E0AC6E', cliffShade: '#A26D38', path: '#FDF0B8', pathDone: '#6EE7B7',
      roof: '#0EA5E9', castle: '#94A3B8', castleDark: '#475569', accent: '#F59E0B', pond: '#06B6D4', pondRim: '#FDE68A',
    },
    islands: [
      {
        edgePath: 'M 72 200 Q 92 78 278 88 Q 374 102 380 184 Q 402 104 510 86 Q 668 82 686 218 Q 686 352 544 378 Q 376 402 202 376 Q 72 344 72 200 Z',
        topPath: 'M 86 198 Q 104 92 276 102 Q 366 116 378 196 Q 408 118 510 100 Q 656 96 672 218 Q 672 340 538 364 Q 376 388 206 362 Q 86 332 86 198 Z',
        cliffPath: 'M 74 206 L 74 344 Q 90 398 202 412 Q 376 432 544 410 Q 682 386 684 344 L 684 218 Z',
        cliffLines: [126, 210, 300, 386, 470, 560, 636],
      },
    ],
    water: [{ kind: 'bay', cx: 378, cy: 192, rx: 64, ry: 44, color: '#06B6D4' }],
    bridges: [{ x1: 312, y1: 192, x2: 444, y2: 192, style: 'wood' }],
    props: [
      { x: 146, y: 150, w: 30, h: 48, shape: 'palm' },
      { x: 614, y: 298, w: 32, h: 50, shape: 'palm' },
      { x: 258, y: 266, w: 36, h: 54, eyes: true, shape: 'pill' },
      { x: 472, y: 274, w: 42, h: 58, eyes: true, shape: 'pill' },
      { x: 160, y: 318, w: 30, h: 28, shape: 'bush' },
    ],
    clouds: [{ x: 186, y: 80, s: 0.85 }, { x: 590, y: 76, s: 0.9 }],
    fences: [{ x: 322, y: 372, count: 6 }],
    landmark: { kind: 'coast', x: 596, y: 326 },
    hut: { x: 146, y: 274 },
    subSlots: [
      { x: 176, y: 162 },
      { x: 278, y: 136 },
      { x: 356, y: 344 },
      { x: 500, y: 332 },
      { x: 590, y: 238 },
    ],
    castle: { x: 556, y: 132 },
    ctrls: [[126, 214], [218, 122], [296, 266], [428, 362], [580, 314], [608, 172]],
    signpost: { x: 220, y: 200, symbol: '↓' },
  },

  'u3-amazonia': {
    storyId: 'u3-amazonia',
    archetype: 'Río serpenteante',
    badgeText: 'SELVA Y RÍO NAPO',
    decoKind: 'jungle',
    palette: {
      frameBg: '#A6C09A', ocean: '#0D6A96', wave: '#47B2D8',
      grass: '#38B84E', grassEdge: '#18782B', hill: '#23943A', hillDark: '#125E23', hillHighlight: '#62DB73',
      cliff: '#9F6A3B', cliffShade: '#69411F', path: '#F9E69E', pathDone: '#6EE7B7',
      roof: '#B45309', castle: '#94A3B8', castleDark: '#475569', accent: '#F59E0B', pond: '#1CA9D4', pondRim: '#166534',
    },
    islands: [
      {
        edgePath: 'M 68 232 Q 72 86 248 76 Q 486 64 662 110 Q 704 226 672 346 Q 558 398 340 390 Q 98 386 68 232 Z',
        topPath: 'M 82 228 Q 86 100 250 90 Q 482 78 650 122 Q 688 224 658 334 Q 550 382 342 376 Q 112 372 82 228 Z',
        cliffPath: 'M 70 234 L 70 356 Q 98 418 340 422 Q 558 426 672 376 L 674 228 Z',
        cliffLines: [122, 198, 286, 372, 456, 540, 624],
      },
    ],
    water: [
      { kind: 'river', d: 'M 102 152 Q 220 128 310 212 Q 406 298 518 228 Q 608 172 674 246', width: 28, color: '#1CA9D4' },
    ],
    bridges: [{ x1: 356, y1: 244, x2: 392, y2: 204, style: 'wood' }],
    props: [
      { x: 144, y: 118, w: 36, h: 48, shape: 'tree' },
      { x: 258, y: 120, w: 38, h: 52, shape: 'tree' },
      { x: 468, y: 114, w: 40, h: 54, shape: 'tree' },
      { x: 196, y: 344, w: 38, h: 50, shape: 'tree' },
      { x: 492, y: 340, w: 40, h: 52, shape: 'tree' },
      { x: 616, y: 310, w: 36, h: 48, shape: 'tree' },
    ],
    clouds: [{ x: 116, y: 72, s: 0.8 }, { x: 634, y: 70, s: 0.9 }],
    landmark: { kind: 'forest', x: 598, y: 330 },
    hut: { x: 132, y: 274 },
    subSlots: [
      { x: 214, y: 216 },
      { x: 306, y: 294 },
      { x: 416, y: 296 },
      { x: 422, y: 158 },
      { x: 540, y: 138 },
    ],
    castle: { x: 614, y: 150 },
    ctrls: [[154, 212], [250, 276], [362, 326], [380, 218], [478, 134], [578, 114]],
    signpost: { x: 266, y: 202, symbol: '↓' },
  },

  'u3-galapagos': {
    storyId: 'u3-galapagos',
    archetype: 'Archipiélago volcánico',
    badgeText: 'ARCHIPIÉLAGO GALÁPAGOS',
    decoKind: 'galapagos',
    palette: {
      frameBg: '#9CBAD0', ocean: '#005EB8', wave: '#47B2FA',
      grass: '#70B85A', grassEdge: '#3D7A32', hill: '#6B7280', hillDark: '#374151', hillHighlight: '#9CA3AF',
      cliff: '#57534E', cliffShade: '#292524', path: '#FDE9A8', pathDone: '#6EE7B7',
      roof: '#0284C7', castle: '#94A3B8', castleDark: '#475569', accent: '#F59E0B', pond: '#06B6D4', pondRim: '#57534E',
    },
    islands: [
      ovalPiece(174, 240, 108, 92, 36), // Isla Isabela (Oeste)
      ovalPiece(394, 286, 106, 76, 34), // Isla Santa Cruz (Centro)
      ovalPiece(578, 198, 114, 104, 38), // Isla San Cristóbal (Este)
    ],
    water: [],
    bridges: [
      { x1: 266, y1: 274, x2: 316, y2: 298, style: 'wood' },
      { x1: 472, y1: 262, x2: 504, y2: 242, style: 'wood' },
    ],
    props: [
      { x: 144, y: 184, w: 46, h: 48, shape: 'peak' },
      { x: 392, y: 246, w: 34, h: 32, shape: 'bush' },
      { x: 540, y: 254, w: 36, h: 44, shape: 'cactus' },
      { x: 642, y: 238, w: 28, h: 40, shape: 'palm' },
    ],
    clouds: [{ x: 332, y: 92, s: 1.05 }, { x: 136, y: 88, s: 0.85 }, { x: 656, y: 82, s: 0.8 }],
    landmark: { kind: 'galapagos', x: 170, y: 292 },
    hut: { x: 126, y: 226 },
    subSlots: [
      { x: 214, y: 204 },
      { x: 222, y: 296 },
      { x: 356, y: 314 },
      { x: 448, y: 284 },
      { x: 534, y: 218 },
    ],
    castle: { x: 604, y: 146 },
    ctrls: [[164, 184], [250, 248], [288, 336], [406, 332], [498, 256], [566, 152]],
  },

  'u3-areas-protegidas': {
    storyId: 'u3-areas-protegidas',
    archetype: 'Anillo reserva natural',
    badgeText: 'SANTUARIO DEL 20%',
    decoKind: 'fossil',
    palette: {
      frameBg: '#B4C8AE', ocean: '#0A72A8', wave: '#4EC2EC',
      grass: '#4CC86A', grassEdge: '#1E8238', hill: '#34A850', hillDark: '#1A682F', hillHighlight: '#80E696',
      cliff: '#B87C48', cliffShade: '#7D4D26', path: '#FCF0B4', pathDone: '#6EE7B7',
      roof: '#15803D', castle: '#94A3B8', castleDark: '#475569', accent: '#F59E0B', pond: '#0EA5E9', pondRim: '#15803D',
    },
    islands: [ovalPiece(380, 232, 294, 150, 42)],
    water: [{ kind: 'pond', cx: 380, cy: 230, rx: 74, ry: 42 }],
    props: [
      { x: 380, y: 162, w: 32, h: 42, shape: 'fossil' },
      { x: 256, y: 224, w: 34, h: 46, shape: 'pine' },
      { x: 506, y: 224, w: 34, h: 46, shape: 'pine' },
      { x: 326, y: 298, w: 28, h: 28, shape: 'bush' },
      { x: 432, y: 298, w: 28, h: 28, shape: 'bush' },
      { x: 144, y: 158, w: 32, h: 44, shape: 'tree' },
    ],
    clouds: [{ x: 112, y: 84, s: 0.9 }, { x: 650, y: 88, s: 0.9 }],
    fences: [{ x: 332, y: 368, count: 6 }],
    landmark: { kind: 'forest', x: 380, y: 224 },
    hut: { x: 158, y: 256 },
    subSlots: [
      { x: 222, y: 332 },
      { x: 380, y: 348 },
      { x: 540, y: 324 },
      { x: 604, y: 222 },
      { x: 526, y: 128 },
    ],
    castle: { x: 380, y: 116 },
    ctrls: [[160, 314], [296, 362], [468, 358], [608, 294], [608, 150], [456, 98]],
    signpost: { x: 204, y: 230, symbol: '↓' },
  },

  // === UNIDAD 4 (5 islas distintas) ===
  'u4-nomadismo-valdivia': {
    storyId: 'u4-nomadismo-valdivia',
    archetype: 'Aldea en herradura',
    badgeText: 'ALDEA REAL ALTO',
    decoKind: 'palms',
    palette: {
      frameBg: '#D8C6A2', ocean: '#0A82B8', wave: '#58CCF2',
      grass: '#70CE60', grassEdge: '#2E9236', hill: '#4CB44C', hillDark: '#26722E', hillHighlight: '#96E888',
      cliff: '#D69A58', cliffShade: '#986330', path: '#FDF0B8', pathDone: '#6EE7B7',
      roof: '#B45309', castle: '#A8A29E', castleDark: '#57534E', accent: '#10B981', pond: '#0EA5E9', pondRim: '#FDE68A',
    },
    islands: [
      {
        edgePath: 'M 86 196 Q 92 78 380 76 Q 668 78 674 196 Q 680 356 544 374 Q 440 384 440 288 Q 440 226 380 226 Q 320 226 320 288 Q 320 384 216 374 Q 80 356 86 196 Z',
        topPath: 'M 98 196 Q 104 92 380 90 Q 656 92 662 196 Q 666 342 540 360 Q 452 368 452 284 Q 452 212 380 212 Q 308 212 308 284 Q 308 368 220 360 Q 94 342 98 196 Z',
        cliffPath: 'M 86 210 L 86 356 Q 98 408 216 410 Q 322 414 322 360 L 322 288 L 438 288 L 438 360 Q 438 414 544 410 Q 664 408 674 356 L 674 210 Z',
        cliffLines: [128, 198, 270, 488, 560, 628],
      },
    ],
    water: [{ kind: 'pond', cx: 380, cy: 170, rx: 46, ry: 20 }],
    props: [
      { x: 146, y: 148, w: 28, h: 46, shape: 'palm' },
      { x: 616, y: 152, w: 28, h: 46, shape: 'palm' },
      { x: 244, y: 174, w: 34, h: 48, eyes: true, shape: 'pill' },
      { x: 520, y: 174, w: 34, h: 48, eyes: true, shape: 'pill' },
    ],
    clouds: [{ x: 120, y: 80, s: 0.85 }, { x: 644, y: 82, s: 0.9 }],
    landmark: { kind: 'coast', x: 380, y: 162 },
    hut: { x: 148, y: 310 },
    subSlots: [
      { x: 234, y: 320 },
      { x: 186, y: 214 },
      { x: 304, y: 126 },
      { x: 462, y: 126 },
      { x: 582, y: 214 },
    ],
    castle: { x: 580, y: 318 },
    ctrls: [[188, 356], [134, 272], [202, 134], [382, 102], [556, 134], [626, 266]],
  },

  'u4-ceramica': {
    storyId: 'u4-ceramica',
    archetype: 'Mesetas de barro',
    badgeText: 'HORNOS DE CERÁMICA',
    decoKind: 'kilns',
    palette: {
      frameBg: '#D8B89A', ocean: '#0A6EA8', wave: '#52BCE8',
      grass: '#94C458', grassEdge: '#588628', hill: '#C27442', hillDark: '#824622', hillHighlight: '#E69F6E',
      cliff: '#B86438', cliffShade: '#783B1C', path: '#FDE9B0', pathDone: '#6EE7B7',
      roof: '#C2410C', castle: '#D6A87C', castleDark: '#8C5830', accent: '#10B981', pond: '#0284C7', pondRim: '#C27442',
    },
    islands: [
      {
        edgePath: 'M 76 112 L 664 112 L 688 228 L 656 364 L 106 364 L 68 232 Z',
        topPath: 'M 90 124 L 652 124 L 672 228 L 644 350 L 118 350 L 82 232 Z',
        cliffPath: 'M 68 232 L 106 364 L 106 408 L 656 408 L 656 364 L 688 228 L 688 292 L 656 408 L 106 408 L 68 292 Z',
        cliffLines: [148, 224, 304, 384, 464, 542, 616],
      },
    ],
    water: [],
    props: [
      { x: 256, y: 186, w: 32, h: 36, shape: 'kiln' },
      { x: 454, y: 274, w: 32, h: 36, shape: 'kiln' },
      { x: 602, y: 312, w: 28, h: 38, shape: 'cactus' },
      { x: 146, y: 162, w: 26, h: 38, shape: 'cactus' },
    ],
    clouds: [{ x: 158, y: 74, s: 0.9 }, { x: 590, y: 72, s: 0.95 }],
    fences: [{ x: 192, y: 344, count: 5 }],
    landmark: { kind: 'kiln', x: 382, y: 174 },
    hut: { x: 132, y: 310 },
    subSlots: [
      { x: 248, y: 298 },
      { x: 366, y: 296 },
      { x: 526, y: 298 },
      { x: 552, y: 184 },
      { x: 342, y: 204 },
    ],
    castle: { x: 188, y: 162 },
    ctrls: [[182, 332], [306, 268], [448, 330], [608, 264], [452, 134], [256, 228]],
    signpost: { x: 192, y: 274, symbol: '→' },
  },

  'u4-sociedades-textil': {
    storyId: 'u4-sociedades-textil',
    archetype: 'Rombo de los telares',
    badgeText: 'VALLE TEXTIL ANDINO',
    decoKind: 'loom',
    palette: {
      frameBg: '#C4B6CE', ocean: '#1E64A4', wave: '#68B4EC',
      grass: '#62C07A', grassEdge: '#2B7D48', hill: '#7E649E', hillDark: '#4D3A66', hillHighlight: '#AD92CC',
      cliff: '#B07652', cliffShade: '#76492E', path: '#FEF0B6', pathDone: '#6EE7B7',
      roof: '#7E22CE', castle: '#A8A29E', castleDark: '#57534E', accent: '#10B981', pond: '#38BDF8', pondRim: '#7E649E',
    },
    islands: [
      {
        edgePath: 'M 380 58 Q 528 74 686 226 Q 550 386 380 392 Q 212 386 74 226 Q 232 74 380 58 Z',
        topPath: 'M 380 72 Q 518 88 668 226 Q 540 372 380 378 Q 222 372 92 226 Q 242 88 380 72 Z',
        cliffPath: 'M 74 226 L 74 274 Q 212 426 380 432 Q 550 426 686 274 L 686 226 Q 550 386 380 392 Q 212 386 74 226 Z',
        cliffLines: [148, 226, 304, 380, 456, 534, 612],
      },
    ],
    water: [{ kind: 'pond', cx: 380, cy: 230, rx: 44, ry: 22 }],
    props: [
      { x: 288, y: 184, w: 38, h: 48, shape: 'snow' },
      { x: 472, y: 184, w: 38, h: 48, shape: 'snow' },
      { x: 380, y: 316, w: 30, h: 30, shape: 'bush' },
    ],
    clouds: [{ x: 112, y: 100, s: 0.9 }, { x: 650, y: 98, s: 0.95 }],
    landmark: { kind: 'loom', x: 380, y: 224 },
    hut: { x: 148, y: 226 },
    subSlots: [
      { x: 244, y: 298 },
      { x: 380, y: 344 },
      { x: 516, y: 298 },
      { x: 604, y: 226 },
      { x: 512, y: 148 },
    ],
    castle: { x: 380, y: 116 },
    ctrls: [[172, 286], [308, 344], [452, 344], [596, 286], [588, 166], [462, 102]],
  },

  'u4-volcanes-climas': {
    storyId: 'u4-volcanes-climas',
    archetype: 'Cordillera volcánica',
    badgeText: 'AVENIDA DE VOLCANES',
    decoKind: 'volcano',
    palette: {
      frameBg: '#B8BEC6', ocean: '#166AA0', wave: '#5EC2EC',
      grass: '#5EBD74', grassEdge: '#277842', hill: '#64748B', hillDark: '#334155', hillHighlight: '#94A3B8',
      cliff: '#8C6B53', cliffShade: '#5A4130', path: '#FCECB4', pathDone: '#6EE7B7',
      roof: '#DC2626', castle: '#94A3B8', castleDark: '#334155', accent: '#10B981', pond: '#38BDF8', pondRim: '#64748B',
    },
    islands: [
      {
        edgePath: 'M 102 362 Q 66 250 112 162 Q 214 78 380 62 Q 548 78 650 162 Q 694 250 658 362 Q 512 394 380 392 Q 248 394 102 362 Z',
        topPath: 'M 116 350 Q 82 250 124 170 Q 220 92 380 76 Q 542 92 638 170 Q 678 250 644 350 Q 508 380 380 378 Q 252 380 116 350 Z',
        cliffPath: 'M 94 268 L 94 374 Q 248 424 380 422 Q 512 424 666 374 L 666 268 Z',
        cliffLines: [148, 224, 304, 384, 464, 542, 616],
      },
    ],
    water: [{ kind: 'river', d: 'M 380 206 Q 362 288 388 378', width: 16, color: '#38BDF8' }],
    props: [
      { x: 300, y: 170, w: 46, h: 64, shape: 'snow' },
      { x: 472, y: 174, w: 42, h: 58, shape: 'snow' },
      { x: 190, y: 316, w: 30, h: 42, shape: 'pine' },
      { x: 564, y: 314, w: 30, h: 42, shape: 'pine' },
    ],
    clouds: [{ x: 256, y: 86, s: 0.9 }, { x: 516, y: 82, s: 0.95 }],
    landmark: { kind: 'volcano', x: 382, y: 176 },
    hut: { x: 146, y: 312 },
    subSlots: [
      { x: 234, y: 246 },
      { x: 320, y: 326 },
      { x: 446, y: 326 },
      { x: 534, y: 246 },
      { x: 588, y: 166 },
    ],
    castle: { x: 382, y: 112 },
    ctrls: [[160, 250], [268, 294], [380, 358], [500, 298], [588, 218], [516, 86]],
  },

  'u4-cuidado-areas': {
    storyId: 'u4-cuidado-areas',
    archetype: 'Lagunas del páramo',
    badgeText: 'PARQUE NACIONAL CAJAS',
    decoKind: 'paramo',
    palette: {
      frameBg: '#B2C8C6', ocean: '#0E6A8E', wave: '#5EC0DC',
      grass: '#68B884', grassEdge: '#2E7852', hill: '#4E9472', hillDark: '#2A5C44', hillHighlight: '#8AD4AA',
      cliff: '#9A8268', cliffShade: '#62503E', path: '#FAF0C4', pathDone: '#6EE7B7',
      roof: '#0D9488', castle: '#94A3B8', castleDark: '#475569', accent: '#10B981', pond: '#38BDF8', pondRim: '#4E9472',
    },
    islands: [
      {
        edgePath: 'M 74 220 Q 108 78 310 86 Q 460 64 624 128 Q 702 222 652 346 Q 486 400 264 384 Q 82 362 74 220 Z',
        topPath: 'M 88 218 Q 120 92 312 100 Q 458 78 614 140 Q 686 222 640 334 Q 482 384 268 370 Q 96 348 88 218 Z',
        cliffPath: 'M 76 226 L 76 348 Q 102 408 264 416 Q 486 426 652 378 L 656 228 Z',
        cliffLines: [128, 210, 295, 380, 465, 548, 616],
      },
    ],
    water: [
      { kind: 'pond', cx: 244, cy: 196, rx: 46, ry: 22 },
      { kind: 'pond', cx: 432, cy: 274, rx: 52, ry: 24 },
      { kind: 'pond', cx: 528, cy: 170, rx: 36, ry: 18 },
    ],
    props: [
      { x: 146, y: 158, w: 28, h: 42, shape: 'pine' },
      { x: 356, y: 176, w: 28, h: 40, shape: 'pine' },
      { x: 598, y: 298, w: 30, h: 44, shape: 'pine' },
      { x: 256, y: 342, w: 28, h: 28, shape: 'bush' },
    ],
    clouds: [{ x: 174, y: 78, s: 0.9 }, { x: 590, y: 80, s: 1.0 }],
    landmark: { kind: 'lagoon', x: 432, y: 270 },
    hut: { x: 142, y: 282 },
    subSlots: [
      { x: 214, y: 318 },
      { x: 320, y: 254 },
      { x: 318, y: 142 },
      { x: 446, y: 122 },
      { x: 582, y: 218 },
    ],
    castle: { x: 534, y: 332 },
    ctrls: [[166, 326], [280, 314], [326, 200], [372, 98], [566, 128], [620, 294]],
  },

  // === UNIDAD 5 (3 islas distintas) ===
  'u5-senorios': {
    storyId: 'u5-senorios',
    archetype: 'Pirámides Cochasquí',
    badgeText: 'TOLAS DE COCHASQUÍ',
    decoKind: 'pyramids',
    palette: {
      frameBg: '#B4C4CE', ocean: '#0E5E9C', wave: '#52B4EC',
      grass: '#54C0A6', grassEdge: '#207C6A', hill: '#3E9C8A', hillDark: '#1F6055', hillHighlight: '#7CE0CC',
      cliff: '#9A7858', cliffShade: '#664B34', path: '#FCECB0', pathDone: '#6EE7B7',
      roof: '#0369A1', castle: '#94A3B8', castleDark: '#334155', accent: '#0EA5E9', pond: '#0284C7', pondRim: '#207C6A',
    },
    islands: [
      {
        edgePath: 'M 110 88 L 650 88 L 678 232 L 642 374 L 118 374 L 82 232 Z',
        topPath: 'M 122 102 L 638 102 L 664 232 L 630 360 L 130 360 L 96 232 Z',
        cliffPath: 'M 82 232 L 118 374 L 118 416 L 642 416 L 642 374 L 678 232 L 678 286 L 642 416 L 118 416 L 82 286 Z',
        cliffLines: [158, 232, 308, 380, 452, 526, 598],
      },
    ],
    water: [],
    props: [
      { x: 266, y: 174, w: 46, h: 40, shape: 'pyramid' },
      { x: 494, y: 174, w: 46, h: 40, shape: 'pyramid' },
      { x: 266, y: 314, w: 40, h: 34, shape: 'pyramid' },
      { x: 494, y: 314, w: 40, h: 34, shape: 'pyramid' },
    ],
    clouds: [{ x: 118, y: 74, s: 0.85 }, { x: 644, y: 74, s: 0.85 }],
    landmark: { kind: 'market', x: 380, y: 234 },
    hut: { x: 152, y: 236 },
    subSlots: [
      { x: 214, y: 142 },
      { x: 380, y: 140 },
      { x: 564, y: 148 },
      { x: 590, y: 282 },
      { x: 422, y: 332 },
    ],
    castle: { x: 186, y: 320 },
    ctrls: [[154, 154], [296, 118], [472, 118], [620, 200], [528, 342], [296, 358]],
  },

  'u5-diversidad-censo': {
    storyId: 'u5-diversidad-censo',
    archetype: 'Mosaico de regiones',
    badgeText: 'ISLA DE LOS COLORES',
    decoKind: 'market',
    palette: {
      frameBg: '#C4C2D2', ocean: '#0A64AA', wave: '#58C0F4',
      grass: '#58C89E', grassEdge: '#228668', hill: '#44A898', hillDark: '#20665E', hillHighlight: '#88E6D6',
      cliff: '#B88454', cliffShade: '#7A5432', path: '#FFF0B4', pathDone: '#6EE7B7',
      roof: '#0284C7', castle: '#94A3B8', castleDark: '#334155', accent: '#0EA5E9', pond: '#0EA5E9', pondRim: '#228668',
    },
    islands: [
      {
        edgePath: 'M 72 222 Q 86 78 308 82 Q 496 68 654 134 Q 702 232 652 346 Q 490 398 258 386 Q 74 362 72 222 Z',
        topPath: 'M 86 220 Q 100 94 308 96 Q 492 82 642 146 Q 686 232 640 334 Q 486 382 262 372 Q 88 348 86 220 Z',
        cliffPath: 'M 74 232 L 74 352 Q 96 410 258 418 Q 490 426 652 378 L 656 236 Z',
        cliffLines: [128, 210, 295, 380, 465, 548, 616],
      },
    ],
    water: [{ kind: 'river', d: 'M 380 86 Q 410 218 352 374', width: 20, color: '#0EA5E9' }],
    bridges: [{ x1: 364, y1: 230, x2: 410, y2: 230, style: 'stone' }],
    props: [
      { x: 160, y: 158, w: 28, h: 46, shape: 'palm' },
      { x: 266, y: 168, w: 34, h: 48, shape: 'snow' },
      { x: 540, y: 158, w: 34, h: 46, shape: 'tree' },
      { x: 604, y: 298, w: 34, h: 46, shape: 'tree' },
      { x: 174, y: 318, w: 28, h: 28, shape: 'bush' },
    ],
    clouds: [{ x: 130, y: 78, s: 0.9 }, { x: 618, y: 78, s: 0.9 }],
    landmark: { kind: 'market', x: 466, y: 212 },
    hut: { x: 146, y: 242 },
    subSlots: [
      { x: 236, y: 294 },
      { x: 304, y: 224 },
      { x: 446, y: 298 },
      { x: 562, y: 254 },
      { x: 500, y: 148 },
    ],
    castle: { x: 366, y: 118 },
    ctrls: [[166, 294], [286, 276], [386, 296], [516, 304], [588, 198], [434, 96]],
  },

  'u5-calentamiento': {
    storyId: 'u5-calentamiento',
    archetype: 'Glaciar y sol',
    badgeText: 'ISLA DEL CLIMA',
    decoKind: 'glacier',
    palette: {
      frameBg: '#BDD0DC', ocean: '#0A5E9E', wave: '#5EC2FA',
      grass: '#70C2B0', grassEdge: '#2D8678', hill: '#94A3B8', hillDark: '#475569', hillHighlight: '#E0F2FE',
      cliff: '#967A62', cliffShade: '#624E3C', path: '#FEF0B8', pathDone: '#6EE7B7',
      roof: '#0284C7', castle: '#93C5FD', castleDark: '#1E3A8A', accent: '#0EA5E9', pond: '#38BDF8', pondRim: '#E0F2FE',
    },
    islands: [
      {
        edgePath: 'M 76 196 Q 130 68 380 72 Q 630 68 684 196 Q 684 342 544 380 Q 380 398 216 380 Q 76 342 76 196 Z',
        topPath: 'M 90 196 Q 140 82 380 86 Q 620 82 670 196 Q 670 328 538 366 Q 380 384 222 366 Q 90 328 90 196 Z',
        cliffPath: 'M 76 212 L 76 342 Q 112 406 216 414 Q 380 430 544 414 Q 648 406 684 342 L 684 212 Z',
        cliffLines: [128, 210, 295, 380, 465, 548, 622],
      },
    ],
    water: [{ kind: 'pond', cx: 244, cy: 170, rx: 54, ry: 26, color: '#7DD3FC' }],
    props: [
      { x: 162, y: 158, w: 46, h: 64, shape: 'snow' },
      { x: 240, y: 128, w: 36, h: 48, shape: 'snow' },
      { x: 586, y: 292, w: 28, h: 38, shape: 'cactus' },
      { x: 488, y: 318, w: 30, h: 38, shape: 'bush' },
    ],
    clouds: [{ x: 356, y: 78, s: 1.0 }, { x: 616, y: 84, s: 0.9 }],
    landmark: { kind: 'glacier', x: 196, y: 162 },
    hut: { x: 146, y: 274 },
    subSlots: [
      { x: 236, y: 328 },
      { x: 364, y: 332 },
      { x: 468, y: 274 },
      { x: 558, y: 228 },
      { x: 444, y: 148 },
    ],
    castle: { x: 604, y: 138 },
    ctrls: [[172, 324], [302, 356], [428, 326], [536, 282], [538, 166], [528, 108]],
  },

  // === UNIDAD 6 (5 islas distintas) ===
  'u6-imperio-inca': {
    storyId: 'u6-imperio-inca',
    archetype: 'Fortaleza Suyu',
    badgeText: 'TAHUANTINSUYO · CÁPAC ÑAN',
    decoKind: 'inca',
    palette: {
      frameBg: '#D4B894', ocean: '#0E6496', wave: '#4FB4DB',
      grass: '#92C854', grassEdge: '#548C26', hill: '#B59B7E', hillDark: '#6B5B4A', hillHighlight: '#DDD0BC',
      cliff: '#D47B38', cliffShade: '#90491A', path: '#FDE8A6', pathDone: '#6EE7B7',
      roof: '#D97706', castle: '#D6C7B2', castleDark: '#7A6852', accent: '#F97316', pond: '#0284C7', pondRim: '#B59B7E',
    },
    islands: [
      {
        edgePath: 'M 72 222 L 154 88 L 606 88 L 688 222 L 620 374 L 140 374 Z',
        topPath: 'M 88 222 L 164 102 L 596 102 L 672 222 L 610 360 L 150 360 Z',
        cliffPath: 'M 72 222 L 140 374 L 140 416 L 620 416 L 620 374 L 688 222 L 688 274 L 620 416 L 140 416 L 72 274 Z',
        cliffLines: [186, 260, 336, 412, 488, 566],
      },
    ],
    water: [{ kind: 'pond', cx: 380, cy: 238, rx: 48, ry: 22 }],
    props: [
      { x: 258, y: 170, w: 36, h: 48, shape: 'snow' },
      { x: 502, y: 170, w: 36, h: 48, shape: 'snow' },
      { x: 204, y: 318, w: 28, h: 28, shape: 'bush' },
      { x: 556, y: 318, w: 28, h: 28, shape: 'bush' },
    ],
    clouds: [{ x: 112, y: 84, s: 0.9 }, { x: 648, y: 84, s: 0.9 }],
    landmark: { kind: 'inca', x: 380, y: 232 },
    hut: { x: 158, y: 320 },
    subSlots: [
      { x: 274, y: 332 },
      { x: 488, y: 332 },
      { x: 598, y: 238 },
      { x: 520, y: 136 },
      { x: 244, y: 136 },
    ],
    castle: { x: 380, y: 114 },
    ctrls: [[210, 348], [380, 356], [566, 304], [608, 174], [382, 168], [306, 98]],
  },

  'u6-crisis-incario': {
    storyId: 'u6-crisis-incario',
    archetype: 'Dos valles con puente',
    badgeText: 'TOMEBAMBA Y QUITO',
    decoKind: 'gorge',
    palette: {
      frameBg: '#CCB496', ocean: '#125F92', wave: '#58B2DA',
      grass: '#8CC45A', grassEdge: '#4E8226', hill: '#9F8B72', hillDark: '#625242', hillHighlight: '#D2C2AE',
      cliff: '#C8763C', cliffShade: '#88471E', path: '#FDE8AA', pathDone: '#6EE7B7',
      roof: '#EA580C', castle: '#B5A28B', castleDark: '#6B5B4A', accent: '#F97316', pond: '#0284C7', pondRim: '#4E8226',
    },
    islands: [
      ovalPiece(214, 240, 134, 126, 38), // Valle Oeste (Tomebamba)
      ovalPiece(546, 224, 138, 134, 40), // Valle Este (Quito)
    ],
    water: [],
    bridges: [{ x1: 316, y1: 238, x2: 438, y2: 224, style: 'rope' }],
    props: [
      { x: 162, y: 168, w: 34, h: 48, shape: 'snow' },
      { x: 598, y: 318, w: 34, h: 46, shape: 'pine' },
      { x: 244, y: 320, w: 28, h: 28, shape: 'bush' },
    ],
    clouds: [{ x: 380, y: 84, s: 1.05 }, { x: 120, y: 92, s: 0.85 }, { x: 650, y: 92, s: 0.85 }],
    landmark: { kind: 'inca', x: 196, y: 184 },
    hut: { x: 136, y: 298 },
    subSlots: [
      { x: 232, y: 300 },
      { x: 298, y: 240 },
      { x: 462, y: 228 },
      { x: 540, y: 304 },
      { x: 616, y: 214 },
    ],
    castle: { x: 544, y: 122 },
    ctrls: [[180, 330], [282, 290], [380, 232], [492, 286], [608, 282], [604, 146]],
  },

  'u6-huellas-incas': {
    storyId: 'u6-huellas-incas',
    archetype: 'Elipse Templo del Sol',
    badgeText: 'INGAPIRCA · TEMPLO SOLAR',
    decoKind: 'inca',
    palette: {
      frameBg: '#D8BE90', ocean: '#126B9E', wave: '#5EC2E4',
      grass: '#9ECA4E', grassEdge: '#5E8E22', hill: '#B8A074', hillDark: '#74603E', hillHighlight: '#E6D4AE',
      cliff: '#D48A3E', cliffShade: '#8E5620', path: '#FFF0AC', pathDone: '#6EE7B7',
      roof: '#D97706', castle: '#E6D4AE', castleDark: '#8E7346', accent: '#F97316', pond: '#0284C7', pondRim: '#B8A074',
    },
    islands: [ovalPiece(380, 232, 300, 146, 40)],
    water: [{ kind: 'pond', cx: 380, cy: 234, rx: 66, ry: 34, color: '#FDE68A' }],
    props: [
      { x: 216, y: 170, w: 32, h: 42, shape: 'pine' },
      { x: 544, y: 170, w: 32, h: 42, shape: 'pine' },
      { x: 230, y: 312, w: 30, h: 32, shape: 'bush' },
      { x: 530, y: 312, w: 30, h: 32, shape: 'bush' },
    ],
    clouds: [{ x: 118, y: 82, s: 0.9 }, { x: 642, y: 82, s: 0.9 }],
    landmark: { kind: 'sun', x: 380, y: 232 },
    hut: { x: 148, y: 248 },
    subSlots: [
      { x: 224, y: 148 },
      { x: 380, y: 120 },
      { x: 544, y: 146 },
      { x: 598, y: 264 },
      { x: 454, y: 334 },
    ],
    castle: { x: 254, y: 320 },
    ctrls: [[148, 178], [296, 114], [468, 114], [612, 186], [562, 326], [352, 358]],
  },

  'u6-poblaciones-movilidad': {
    storyId: 'u6-poblaciones-movilidad',
    archetype: 'Manglar y costa',
    badgeText: 'RAÍCES, MARIMBA Y MAR',
    decoKind: 'mangrove',
    palette: {
      frameBg: '#B2C8CA', ocean: '#007AA8', wave: '#58D2EC',
      grass: '#58CC88', grassEdge: '#208852', hill: '#3EA878', hillDark: '#1E6648', hillHighlight: '#88E6B4',
      cliff: '#D6A468', cliffShade: '#966A36', path: '#FDF2BA', pathDone: '#6EE7B7',
      roof: '#0EA5E9', castle: '#94A3B8', castleDark: '#475569', accent: '#F97316', pond: '#06B6D4', pondRim: '#FDE68A',
    },
    islands: [
      {
        edgePath: 'M 72 200 Q 98 84 260 112 Q 390 134 456 88 Q 620 68 686 196 Q 684 352 518 378 Q 338 394 186 368 Q 74 334 72 200 Z',
        topPath: 'M 86 200 Q 110 98 258 124 Q 388 148 458 102 Q 612 82 672 198 Q 670 338 514 364 Q 338 380 190 354 Q 88 322 86 200 Z',
        cliffPath: 'M 74 214 L 74 342 Q 110 400 186 408 Q 338 426 518 410 Q 674 388 684 342 L 684 206 Z',
        cliffLines: [128, 210, 295, 380, 465, 548, 622],
      },
    ],
    water: [
      { kind: 'pond', cx: 294, cy: 234, rx: 46, ry: 22, color: '#06B6D4' },
      { kind: 'pond', cx: 492, cy: 292, rx: 44, ry: 20, color: '#06B6D4' },
    ],
    props: [
      { x: 146, y: 158, w: 30, h: 48, shape: 'palm' },
      { x: 616, y: 288, w: 32, h: 50, shape: 'palm' },
      { x: 422, y: 158, w: 32, h: 44, shape: 'tree' },
      { x: 204, y: 318, w: 30, h: 42, shape: 'palm' },
    ],
    clouds: [{ x: 118, y: 78, s: 0.85 }, { x: 586, y: 74, s: 0.9 }],
    landmark: { kind: 'coast', x: 586, y: 320 },
    hut: { x: 142, y: 266 },
    subSlots: [
      { x: 224, y: 170 },
      { x: 356, y: 174 },
      { x: 382, y: 312 },
      { x: 504, y: 224 },
      { x: 598, y: 214 },
    ],
    castle: { x: 552, y: 116 },
    ctrls: [[148, 198], [286, 134], [392, 232], [412, 286], [568, 250], [608, 148]],
  },

  'u6-cambio-climatico-ec': {
    storyId: 'u6-cambio-climatico-ec',
    archetype: 'Isla medialuna del agua',
    badgeText: 'GUARDIANES DEL AGUA',
    decoKind: 'paramo',
    palette: {
      frameBg: '#AEC4CC', ocean: '#0A689E', wave: '#52C4F2',
      grass: '#68C272', grassEdge: '#2A8642', hill: '#4E9C6E', hillDark: '#266242', hillHighlight: '#92E2AE',
      cliff: '#B87A46', cliffShade: '#7A4C24', path: '#FDF0B8', pathDone: '#6EE7B7',
      roof: '#0284C7', castle: '#93C5FD', castleDark: '#1E40AF', accent: '#F97316', pond: '#38BDF8', pondRim: '#2A8642',
    },
    islands: [
      {
        edgePath: 'M 102 350 C 56 218 118 88 286 78 C 460 66 646 108 686 240 C 708 320 656 376 588 378 C 520 380 510 302 454 248 C 388 184 268 182 224 256 C 188 316 178 394 102 350 Z',
        topPath: 'M 114 338 C 72 220 132 102 288 92 C 456 80 632 120 670 240 C 690 310 644 362 586 364 C 528 366 518 292 462 238 C 392 170 264 168 214 248 C 176 308 170 374 114 338 Z',
        cliffPath: 'M 86 266 L 86 356 C 102 408 168 418 214 368 L 214 282 L 486 282 L 486 356 C 518 414 584 420 648 398 C 690 382 694 316 686 250 Z',
        cliffLines: [128, 176, 540, 594, 646],
      },
    ],
    water: [{ kind: 'pond', cx: 356, cy: 314, rx: 108, ry: 42, color: '#38BDF8' }],
    props: [
      { x: 256, y: 120, w: 38, h: 48, shape: 'snow' },
      { x: 388, y: 120, w: 34, h: 44, shape: 'pine' },
      { x: 520, y: 148, w: 32, h: 44, shape: 'tree' },
    ],
    clouds: [{ x: 356, y: 298, s: 1.05 }, { x: 112, y: 84, s: 0.9 }, { x: 642, y: 86, s: 0.9 }],
    landmark: { kind: 'glacier', x: 256, y: 124 },
    hut: { x: 132, y: 298 },
    subSlots: [
      { x: 132, y: 196 },
      { x: 224, y: 128 },
      { x: 358, y: 116 },
      { x: 492, y: 140 },
      { x: 604, y: 214 },
    ],
    castle: { x: 606, y: 318 },
    ctrls: [[102, 248], [156, 134], [290, 100], [428, 114], [568, 152], [652, 266]],
  },
};
