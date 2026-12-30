import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Compass,
  Gamepad2,
  Lock,
  Play,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import { CHARACTERS } from '../data/characters';
import {
  BridgeProp,
  HillProp,
  IslandPalette,
  LEVEL_MINIMAP_LAYOUTS,
  LevelMiniMapLayout,
} from '../data/levelMiniMapLayouts';
import { TopicStory } from '../types/curriculum';
import { StudentProfile } from '../types/studio';
import { CharacterAvatar } from './CharacterAvatar';
import type { MapSubtopicNode, MapTopicNode } from './EcuadorWorldMap';

export interface LevelMiniMapData {
  levelNumber: number;
  totalLevels: number;
  shortLabel: string;
  place: string;
  topic: MapTopicNode;
  worldShortName: string;
  worldLocked: boolean;
  levelLocked: boolean;
  levelComplete: boolean;
  prevLevelNumber: number | null;
}

interface LevelMiniMapModalProps {
  data: LevelMiniMapData;
  student: StudentProfile;
  onClose: () => void;
  onOpenStory: (story: TopicStory, initialSceneIdx?: number) => void;
  onPlayTopicGame?: (topicGameId: string) => void;
}

const PixelCloud: React.FC<{ x: number; y: number; scale?: number }> = ({ x, y, scale = 1 }) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`} className="pointer-events-none">
    <rect x={-26} y={-6} width={52} height={14} rx={7} fill="#FFFFFF" opacity={0.92} />
    <circle cx={-12} cy={-7} r={9} fill="#FFFFFF" opacity={0.92} />
    <circle cx={4} cy={-10} r={11} fill="#FFFFFF" opacity={0.92} />
    <circle cx={16} cy={-5} r={8} fill="#FFFFFF" opacity={0.92} />
  </g>
);

const FenceRow: React.FC<{ x: number; y: number; count: number; step?: number }> = ({
  x,
  y,
  count,
  step = 17,
}) => (
  <g transform={`translate(${x}, ${y})`}>
    {Array.from({ length: count }).map((_, i) => (
      <g key={i} transform={`translate(${i * step}, 0)`}>
        <polygon
          points="-5,0 -5,-12 0,-16 5,-12 5,0"
          fill="#E5B97C"
          stroke="#1A120B"
          strokeWidth={1.8}
        />
        <rect x={-2} y={-10} width={2} height={8} fill="#FCE6B8" opacity={0.7} />
      </g>
    ))}
  </g>
);

const MapBridge: React.FC<{ bridge: BridgeProp }> = ({ bridge }) => {
  const { x1, y1, x2, y2, style = 'wood' } = bridge;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
  const plankCount = Math.max(4, Math.floor(len / 13));
  const fill = style === 'stone' ? '#CBD5E1' : style === 'rope' ? '#D4A373' : '#C68B59';
  const rail = style === 'stone' ? '#64748B' : '#78350F';

  return (
    <g transform={`translate(${x1}, ${y1}) rotate(${angle})`}>
      <rect x={0} y={-11} width={len} height={22} rx={3} fill={fill} stroke="#1A120B" strokeWidth={2.5} />
      {Array.from({ length: plankCount }).map((_, i) => (
        <line
          key={i}
          x1={((i + 0.5) * len) / plankCount}
          y1={-10}
          x2={((i + 0.5) * len) / plankCount}
          y2={10}
          stroke="#1A120B"
          strokeWidth={1.6}
          opacity={0.5}
        />
      ))}
      <line x1={0} y1={-12} x2={len} y2={-12} stroke={rail} strokeWidth={3.2} />
      <line x1={0} y1={12} x2={len} y2={12} stroke={rail} strokeWidth={3.2} />
    </g>
  );
};

const IslandProp: React.FC<{ prop: HillProp; palette: IslandPalette }> = ({ prop, palette }) => {
  const { x, y, w, h, eyes, shape = 'pill' } = prop;
  const rx = w / 2;

  if (shape === 'snow' || shape === 'peak') {
    return (
      <g transform={`translate(${x}, ${y})`}>
        <polygon
          points={`${-rx},10 0,${-h} ${rx},10`}
          fill={shape === 'snow' ? '#64748B' : '#57534E'}
          stroke="#1A120B"
          strokeWidth={2.4}
          strokeLinejoin="round"
        />
        {shape === 'snow' && (
          <polygon
            points={`${-rx * 0.42},${-h * 0.42} 0,${-h} ${rx * 0.42},${-h * 0.42} ${rx * 0.14},${-h * 0.28} ${-rx * 0.12},${-h * 0.36}`}
            fill="#F8FAFC"
            stroke="#1A120B"
            strokeWidth={1.8}
          />
        )}
      </g>
    );
  }
  if (shape === 'tree') {
    return (
      <g transform={`translate(${x}, ${y})`}>
        <rect x={-4} y={-4} width={8} height={14} fill="#7B4823" stroke="#1A120B" strokeWidth={1.8} />
        <circle cx={-8} cy={-14} r={11} fill={palette.hillDark} stroke="#1A120B" strokeWidth={2} />
        <circle cx={8} cy={-14} r={11} fill={palette.hillDark} stroke="#1A120B" strokeWidth={2} />
        <circle cx={0} cy={-22} r={13} fill={palette.hill} stroke="#1A120B" strokeWidth={2} />
        <circle cx={-4} cy={-25} r={5} fill={palette.hillHighlight} opacity={0.55} />
      </g>
    );
  }
  if (shape === 'pine') {
    return (
      <g transform={`translate(${x}, ${y})`}>
        <rect x={-3.5} y={-2} width={7} height={12} fill="#7B4823" stroke="#1A120B" strokeWidth={1.6} />
        <polygon points="-16,-2 0,-26 16,-2" fill={palette.hillDark} stroke="#1A120B" strokeWidth={2} />
        <polygon points="-12,-14 0,-36 12,-14" fill={palette.hill} stroke="#1A120B" strokeWidth={2} />
      </g>
    );
  }
  if (shape === 'palm') {
    return (
      <g transform={`translate(${x}, ${y})`}>
        <path d="M -3 10 Q -8 -10 -2 -26 L 3 -26 Q -1 -10 4 10 Z" fill="#A16207" stroke="#1A120B" strokeWidth={1.8} />
        <path d="M 0 -24 Q -18 -34 -24 -16 Q -10 -22 0 -20 Z" fill="#22C55E" stroke="#1A120B" strokeWidth={1.8} />
        <path d="M 0 -24 Q 18 -34 24 -16 Q 10 -22 0 -20 Z" fill="#16A34A" stroke="#1A120B" strokeWidth={1.8} />
        <path d="M 0 -24 Q -8 -44 10 -38 Q 4 -30 0 -24 Z" fill="#4ADE80" stroke="#1A120B" strokeWidth={1.8} />
      </g>
    );
  }
  if (shape === 'cactus') {
    return (
      <g transform={`translate(${x}, ${y})`}>
        <rect x={-5} y={-28} width={10} height={34} rx={5} fill="#22C55E" stroke="#1A120B" strokeWidth={2} />
        <path d="M -5 -12 L -13 -12 L -13 -22" fill="none" stroke="#22C55E" strokeWidth={6} strokeLinecap="round" />
        <path d="M 5 -16 L 13 -16 L 13 -25" fill="none" stroke="#16A34A" strokeWidth={6} strokeLinecap="round" />
      </g>
    );
  }
  if (shape === 'pyramid') {
    return (
      <g transform={`translate(${x}, ${y})`}>
        <polygon points={`${-rx},8 ${-rx * 0.45},${-h + 8} ${rx * 0.45},${-h + 8} ${rx},8`} fill="#B59B7E" stroke="#1A120B" strokeWidth={2.2} />
        <rect x={-5} y={-h + 12} width={10} height={h - 4} fill="#D6C7B2" stroke="#1A120B" strokeWidth={1.6} />
        <line x1={-rx * 0.72} y1={-h * 0.35} x2={rx * 0.72} y2={-h * 0.35} stroke="#1A120B" strokeWidth={1.4} opacity={0.45} />
      </g>
    );
  }
  if (shape === 'kiln') {
    return (
      <g transform={`translate(${x}, ${y})`}>
        <path d="M -16 8 L -16 -6 Q -16 -24 0 -24 Q 16 -24 16 -6 L 16 8 Z" fill="#C2410C" stroke="#1A120B" strokeWidth={2.2} />
        <path d="M -6 8 L -6 -2 Q 0 -8 6 -2 L 6 8 Z" fill="#451A03" stroke="#1A120B" strokeWidth={1.6} />
        <circle cx={0} cy={-31} r={4} fill="#E5E7EB" opacity={0.8} />
        <circle cx={5} cy={-39} r={5} fill="#FFFFFF" opacity={0.75} />
      </g>
    );
  }
  if (shape === 'fossil') {
    return (
      <g transform={`translate(${x}, ${y})`}>
        <rect x={-18} y={-4} width={36} height={10} rx={4} fill="#A8A29E" stroke="#1A120B" strokeWidth={2} />
        <rect x={-14} y={-12} width={22} height={8} rx={3} fill="#D6D3D1" stroke="#1A120B" strokeWidth={1.8} />
      </g>
    );
  }
  if (shape === 'bush') {
    return (
      <g transform={`translate(${x}, ${y})`}>
        <circle cx={-8} cy={0} r={9} fill={palette.hillDark} stroke="#1A120B" strokeWidth={2} />
        <circle cx={8} cy={0} r={9} fill={palette.hillDark} stroke="#1A120B" strokeWidth={2} />
        <circle cx={0} cy={-6} r={11} fill={palette.hill} stroke="#1A120B" strokeWidth={2} />
      </g>
    );
  }
  // Classic SMW Yoshi's Island pill hill with vertical eyes!
  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect
        x={-rx}
        y={-h}
        width={w}
        height={h + 10}
        rx={rx}
        fill={palette.hill}
        stroke="#1A120B"
        strokeWidth={2.4}
      />
      <rect
        x={-rx + 5}
        y={-h + 7}
        width={Math.max(4, w * 0.2)}
        height={Math.max(10, h - 14)}
        rx={4}
        fill={palette.hillHighlight}
        opacity={0.52}
      />
      {eyes && (
        <>
          <rect x={-6.5} y={-h + 12} width={3.2} height={10} rx={1.6} fill="#1A120B" />
          <rect x={3.2} y={-h + 12} width={3.2} height={10} rx={1.6} fill="#1A120B" />
        </>
      )}
    </g>
  );
};

const StoryHut: React.FC<{ x: number; y: number; roofColor: string }> = ({ x, y, roofColor }) => (
  <g transform={`translate(${x}, ${y})`}>
    <ellipse cx={0} cy={14} rx={24} ry={7.5} fill="#1A120B" opacity={0.25} />
    <rect x={-18} y={-11} width={36} height={23} fill="#FFF7E4" stroke="#1A120B" strokeWidth={2.4} />
    <rect x={-5.5} y={-1} width={11} height={13} rx={2} fill="#78350F" stroke="#1A120B" strokeWidth={2} />
    <polygon
      points="-24,-9 0,-29 24,-9"
      fill={roofColor}
      stroke="#1A120B"
      strokeWidth={2.4}
      strokeLinejoin="round"
    />
    <line x1={-15} y1={-12} x2={0} y2={-24} stroke="#FFFFFF" strokeWidth={2} opacity={0.5} />
    <rect x={9} y={-26} width={6.5} height={11} fill="#D97706" stroke="#1A120B" strokeWidth={1.8} />
  </g>
);

const LevelCastle: React.FC<{
  x: number;
  y: number;
  palette: IslandPalette;
  done: boolean;
  unlocked: boolean;
  selected: boolean;
}> = ({ x, y, palette, done, unlocked, selected }) => (
  <g transform={`translate(${x}, ${y})`}>
    {selected && (
      <circle
        cx={0}
        cy={-16}
        r={38}
        fill={done ? '#10B981' : '#FACC15'}
        opacity={0.34}
        stroke="#1A120B"
        strokeWidth={2.2}
      />
    )}
    <ellipse cx={0} cy={12} rx={29} ry={9} fill="#1A120B" opacity={0.28} />
    <rect
      x={-21}
      y={-29}
      width={42}
      height={39}
      fill={done ? '#34D399' : unlocked ? palette.castle : '#9CA3AF'}
      stroke="#1A120B"
      strokeWidth={2.5}
    />
    <rect x={7} y={-27} width={12} height={35} fill={done ? '#059669' : palette.castleDark} opacity={0.38} />
    {[-21, -8, 5, 15].map((bx, i) => (
      <rect
        key={i}
        x={bx}
        y={-38}
        width={i === 3 ? 6 : 9}
        height={10}
        fill={done ? '#10B981' : unlocked ? palette.castle : '#9CA3AF'}
        stroke="#1A120B"
        strokeWidth={2}
      />
    ))}
    <path d="M -8.5 10 L -8.5 -5 Q 0 -15 8.5 -5 L 8.5 10 Z" fill="#1F2937" stroke="#1A120B" strokeWidth={2} />
    <rect x={-14} y={-22} width={5.5} height={6.5} fill="#FEF08A" stroke="#1A120B" strokeWidth={1.5} />
    <rect x={8.5} y={-22} width={5.5} height={6.5} fill="#FEF08A" stroke="#1A120B" strokeWidth={1.5} />
    <rect x={-1.5} y={-59} width={3} height={21} fill="#1A120B" />
    <polygon
      points="1,-58 22,-51 1,-44"
      fill={done ? '#10B981' : unlocked ? '#FACC15' : '#CBD5E1'}
      stroke="#1A120B"
      strokeWidth={2}
    />
    <text x={8.5} y={-48.5} textAnchor="middle" fontSize="8" fontWeight="900" fill="#1A120B">
      {done ? '✓' : '★'}
    </text>
  </g>
);

const UniqueLandmark: React.FC<{
  kind: LevelMiniMapLayout['landmark']['kind'];
  x: number;
  y: number;
}> = ({ kind, x, y }) => {
  switch (kind) {
    case 'corn':
      return (
        <g transform={`translate(${x}, ${y})`}>
          {[-14, 0, 14].map((ox) => (
            <g key={ox} transform={`translate(${ox}, 0)`}>
              <rect x={-2} y={-18} width={4} height={26} fill="#15803D" stroke="#1A120B" strokeWidth={1.4} />
              <ellipse cx={0} cy={-16} rx={5} ry={9} fill="#FACC15" stroke="#1A120B" strokeWidth={1.6} />
            </g>
          ))}
        </g>
      );
    case 'volcano':
      return (
        <g transform={`translate(${x}, ${y})`}>
          <polygon points="-32,12 -11,-28 11,-28 32,12" fill="#64748B" stroke="#1A120B" strokeWidth={2.4} />
          <polygon points="-14,-18 -10,-28 10,-28 14,-18 6,-13 -6,-13" fill="#F8FAFC" stroke="#1A120B" strokeWidth={1.8} />
          <circle cx={-5} cy={-36} r={5} fill="#E2E8F0" opacity={0.85} />
          <circle cx={4} cy={-44} r={7} fill="#FFFFFF" opacity={0.8} />
        </g>
      );
    case 'glacier':
      return (
        <g transform={`translate(${x}, ${y})`}>
          <polygon points="-24,10 -6,-26 12,10" fill="#BAE6FD" stroke="#1A120B" strokeWidth={2} />
          <polygon points="-4,10 12,-20 26,10" fill="#E0F2FE" stroke="#1A120B" strokeWidth={2} />
        </g>
      );
    case 'inca':
    case 'pyramid':
      return (
        <g transform={`translate(${x}, ${y})`}>
          <rect x={-28} y={0} width={56} height={11} fill="#B5A28B" stroke="#1A120B" strokeWidth={2} />
          <rect x={-20} y={-10} width={40} height={10} fill="#D6C7B2" stroke="#1A120B" strokeWidth={2} />
          <rect x={-12} y={-19} width={24} height={9} fill="#F59E0B" stroke="#1A120B" strokeWidth={2} />
          <rect x={-5} y={-8} width={10} height={8} fill="#44403C" />
        </g>
      );
    case 'sun':
      return (
        <g transform={`translate(${x}, ${y})`}>
          <circle r={16} fill="#FACC15" stroke="#1A120B" strokeWidth={2.2} />
          {Array.from({ length: 8 }).map((_, i) => {
            const a = (i * Math.PI) / 4;
            return (
              <line
                key={i}
                x1={Math.cos(a) * 19}
                y1={Math.sin(a) * 19}
                x2={Math.cos(a) * 26}
                y2={Math.sin(a) * 26}
                stroke="#B45309"
                strokeWidth={3}
                strokeLinecap="round"
              />
            );
          })}
          <circle cx={-5} cy={-3} r={2} fill="#1A120B" />
          <circle cx={5} cy={-3} r={2} fill="#1A120B" />
        </g>
      );
    case 'galapagos':
      return (
        <g transform={`translate(${x}, ${y})`}>
          <ellipse cx={0} cy={4} rx={18} ry={11} fill="#57534E" stroke="#1A120B" strokeWidth={2.2} />
          <ellipse cx={0} cy={1} rx={13} ry={8} fill="#78716C" stroke="#1A120B" strokeWidth={1.6} />
          <circle cx={19} cy={2} r={5.5} fill="#4D7C0F" stroke="#1A120B" strokeWidth={1.8} />
          <circle cx={21} cy={1} r={1.3} fill="#1A120B" />
        </g>
      );
    case 'kiln':
      return (
        <g transform={`translate(${x}, ${y})`}>
          <ellipse cx={0} cy={2} rx={20} ry={13} fill="#D97706" stroke="#1A120B" strokeWidth={2.2} />
          <ellipse cx={0} cy={-12} rx={9} ry={5} fill="#9A3412" stroke="#1A120B" strokeWidth={2} />
          <rect x={-16} y={-2} width={32} height={4} fill="#FDE68A" opacity={0.7} />
        </g>
      );
    case 'loom':
      return (
        <g transform={`translate(${x}, ${y})`}>
          <rect x={-20} y={-14} width={40} height={24} rx={3} fill="#FFFDF7" stroke="#1A120B" strokeWidth={2.2} />
          <rect x={-17} y={-11} width={34} height={5} fill="#EF4444" />
          <rect x={-17} y={-4} width={34} height={5} fill="#FACC15" />
          <rect x={-17} y={3} width={34} height={5} fill="#7E22CE" />
        </g>
      );
    case 'market':
      return (
        <g transform={`translate(${x}, ${y})`}>
          <rect x={-22} y={-6} width={44} height={16} fill="#FFF7E4" stroke="#1A120B" strokeWidth={2} />
          <polygon points="-26,-6 26,-6 20,-18 -20,-18" fill="#EF4444" stroke="#1A120B" strokeWidth={2} />
          <line x1={-10} y1={-18} x2={-12} y2={-6} stroke="#FFFFFF" strokeWidth={4} />
          <line x1={10} y1={-18} x2={12} y2={-6} stroke="#FFFFFF" strokeWidth={4} />
        </g>
      );
    case 'coast':
      return (
        <g transform={`translate(${x}, ${y})`}>
          <path d="M -18 8 Q 0 -18 18 8 Z" fill="#FDE68A" stroke="#1A120B" strokeWidth={2} />
          <circle cx={0} cy={-2} r={4} fill="#EF4444" stroke="#1A120B" strokeWidth={1.5} />
        </g>
      );
    default:
      return (
        <g transform={`translate(${x}, ${y})`}>
          <rect x={-4} y={-4} width={8} height={14} fill="#7B4823" stroke="#1A120B" strokeWidth={1.8} />
          <circle cx={-8} cy={-14} r={10} fill="#16A34A" stroke="#1A120B" strokeWidth={2} />
          <circle cx={8} cy={-14} r={10} fill="#16A34A" stroke="#1A120B" strokeWidth={2} />
          <circle cx={0} cy={-22} r={11} fill="#22C55E" stroke="#1A120B" strokeWidth={2} />
        </g>
      );
  }
};

export const LevelMiniMapModal: React.FC<LevelMiniMapModalProps> = ({
  data,
  student,
  onClose,
  onOpenStory,
  onPlayTopicGame,
}) => {
  const { topic, levelNumber, totalLevels, shortLabel, place, worldShortName, levelLocked } = data;
  const layout =
    LEVEL_MINIMAP_LAYOUTS[topic.story.id] ?? LEVEL_MINIMAP_LAYOUTS['u3-agricultura'];
  const { palette } = layout;
  const guideName = CHARACTERS[student.avatarCharacter]?.name ?? 'Explorador';

  const subtopics = topic.subtopics;
  const requiresGame = Boolean(topic.topicGameId);
  const gameDone = topic.gameDone;
  const totalReqs = subtopics.length + (requiresGame ? 1 : 0);
  const doneReqs = topic.subtopicsDone + (requiresGame && gameDone ? 1 : 0);

  const firstIncompleteSubIdx = subtopics.findIndex((s) => s.status !== 'done');
  const defaultSelected: number | 'castle' =
    firstIncompleteSubIdx !== -1
      ? firstIncompleteSubIdx
      : requiresGame
      ? 'castle'
      : Math.max(0, subtopics.length - 1);

  const [selectedStop, setSelectedStop] = useState<number | 'castle'>(defaultSelected);

  useEffect(() => {
    setSelectedStop(defaultSelected);
  }, [topic.story.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const stopPositions = useMemo(
    () =>
      subtopics.map((_, i) => {
        if (i < layout.subSlots.length) return layout.subSlots[i];
        return { x: 185 + i * 75, y: 318 };
      }),
    [subtopics, layout.subSlots]
  );

  // Build exact non-crossing curved paths unique to this island!
  const pathSegments = useMemo(() => {
    const segs: { d: string; done: boolean }[] = [];
    if (stopPositions.length > 0) {
      const c = layout.ctrls[0];
      segs.push({
        d: `M ${layout.hut.x} ${layout.hut.y} Q ${c[0]} ${c[1]} ${stopPositions[0].x} ${stopPositions[0].y}`,
        done: subtopics[0]?.status === 'done',
      });
    }
    for (let i = 0; i < stopPositions.length - 1; i++) {
      const a = stopPositions[i];
      const b = stopPositions[i + 1];
      const c = layout.ctrls[i + 1] ?? [(a.x + b.x) / 2, (a.y + b.y) / 2];
      segs.push({
        d: `M ${a.x} ${a.y} Q ${c[0]} ${c[1]} ${b.x} ${b.y}`,
        done: subtopics[i]?.status === 'done' && subtopics[i + 1]?.status === 'done',
      });
    }
    if (stopPositions.length > 0 && requiresGame) {
      const last = stopPositions[stopPositions.length - 1];
      const c = layout.ctrls[5] ?? [(last.x + layout.castle.x) / 2, (last.y + layout.castle.y) / 2];
      segs.push({
        d: `M ${last.x} ${last.y} Q ${c[0]} ${c[1]} ${layout.castle.x} ${layout.castle.y}`,
        done: subtopics[subtopics.length - 1]?.status === 'done' && gameDone,
      });
    }
    return segs;
  }, [stopPositions, subtopics, requiresGame, gameDone, layout]);

  const avatarPos =
    defaultSelected === 'castle'
      ? { x: layout.castle.x, y: layout.castle.y - 66 }
      : {
          x: stopPositions[defaultSelected]?.x ?? layout.hut.x,
          y: (stopPositions[defaultSelected]?.y ?? layout.hut.y) - 52,
        };

  const selectedSub: MapSubtopicNode | null =
    typeof selectedStop === 'number' ? subtopics[selectedStop] ?? null : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-stone-950/75 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Mini-mapa del Nivel ${levelNumber}: ${shortLabel}`}
    >
      <div
        className="relative w-full max-w-4xl rounded-3xl border-[4px] border-[#1A120B] shadow-2xl overflow-hidden max-h-[95vh] flex flex-col"
        style={{
          backgroundColor: palette.frameBg,
          backgroundImage:
            'radial-gradient(rgba(255,255,255,0.58) 2.5px, transparent 2.5px), radial-gradient(rgba(255,255,255,0.42) 1.5px, transparent 1.5px)',
          backgroundSize: '46px 46px',
          backgroundPosition: '0 0, 23px 23px',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Retro Bar */}
        <div className="flex items-center justify-between gap-3 px-4 sm:px-6 pt-3.5 pb-2.5">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-white border-[2.5px] border-[#1A120B] shadow-xs overflow-hidden flex items-center justify-center shrink-0">
              <CharacterAvatar characterId={student.avatarCharacter} size="sm" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[11px] font-black uppercase px-2 py-0.5 rounded-md bg-[#1A120B] text-[#FDE047] tabular-nums">
                  ★ {doneReqs}/{totalReqs}
                </span>
                <span className="font-mono text-[11px] font-black uppercase tracking-wider text-[#261A11] truncate">
                  {worldShortName} · Nivel {levelNumber}/{totalLevels} · {layout.archetype}
                </span>
              </div>
              <h3 className="font-mono text-base sm:text-xl font-black uppercase tracking-wide text-[#1A120B] truncate leading-tight mt-0.5">
                {shortLabel}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar mini-mapa"
            className="w-10 h-10 rounded-xl bg-[#FFFDF7] border-[2.5px] border-[#1A120B] flex items-center justify-center text-[#1A120B] hover:bg-amber-200 cursor-pointer shrink-0 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-4 sm:px-6 pb-4 sm:pb-5 overflow-y-auto space-y-3">
          {/* Unique Framed Island SVG */}
          <div
            className="rounded-2xl border-[3.5px] border-[#1A120B] overflow-hidden shadow-[6px_6px_0_rgba(26,18,11,0.35)]"
            style={{ backgroundColor: palette.ocean }}
          >
            <svg
              viewBox="0 0 760 460"
              className="w-full h-auto block select-none"
              role="img"
              aria-label={`Mini-mapa único: ${layout.badgeText}`}
            >
              <defs>
                <pattern
                  id={`mini-wave-${topic.story.id}`}
                  width="48"
                  height="28"
                  patternUnits="userSpaceOnUse"
                >
                  <rect width="48" height="28" fill={palette.ocean} />
                  <path
                    d="M 6 12 Q 12 7 18 12 M 28 24 Q 34 19 40 24"
                    fill="none"
                    stroke={palette.wave}
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </pattern>
              </defs>

              <rect width="760" height="460" fill={`url(#mini-wave-${topic.story.id})`} />

              {/* Render ALL unique island pieces (single island OR multi-island archipelago!) */}
              {layout.islands.map((piece, idx) => (
                <g key={`isl-${idx}`}>
                  <path d={piece.cliffPath} fill={palette.cliff} stroke="#1A120B" strokeWidth="4" />
                  {piece.cliffLines?.map((lx) => (
                    <line
                      key={lx}
                      x1={lx}
                      y1={240}
                      x2={lx}
                      y2={420}
                      stroke={palette.cliffShade}
                      strokeWidth="3"
                      opacity="0.48"
                    />
                  ))}
                  <path d={piece.edgePath} fill={palette.grassEdge} stroke="#1A120B" strokeWidth="4" />
                  <path d={piece.topPath} fill={palette.grass} />
                </g>
              ))}

              {/* Water features (lakes, bays, rivers) */}
              {layout.water.map((w, idx) => {
                if (w.kind === 'river' && w.d) {
                  return (
                    <g key={`wat-${idx}`} fill="none" strokeLinecap="round">
                      <path d={w.d} stroke="#1A120B" strokeWidth={(w.width ?? 20) + 6} />
                      <path d={w.d} stroke={w.color ?? palette.pond} strokeWidth={w.width ?? 20} />
                      <path d={w.d} stroke="#E0F2FE" strokeWidth={3} strokeDasharray="10 14" opacity={0.7} />
                    </g>
                  );
                }
                return (
                  <g key={`wat-${idx}`}>
                    <ellipse
                      cx={w.cx}
                      cy={w.cy}
                      rx={(w.rx ?? 44) + 9}
                      ry={(w.ry ?? 22) + 6}
                      fill={palette.pondRim}
                      stroke="#1A120B"
                      strokeWidth="2.8"
                    />
                    <ellipse
                      cx={w.cx}
                      cy={w.cy}
                      rx={w.rx ?? 44}
                      ry={w.ry ?? 22}
                      fill={w.color ?? palette.pond}
                      stroke="#1A120B"
                      strokeWidth="2"
                    />
                  </g>
                );
              })}

              {/* Bridges (over bays, rivers, or between archipelago islands!) */}
              {layout.bridges?.map((br, idx) => (
                <MapBridge key={`br-${idx}`} bridge={br} />
              ))}

              {/* Unique biome props */}
              {layout.props.map((prop, idx) => (
                <IslandProp key={`prop-${idx}`} prop={prop} palette={palette} />
              ))}

              {/* Unique regional landmark */}
              <UniqueLandmark kind={layout.landmark.kind} x={layout.landmark.x} y={layout.landmark.y} />

              {/* Wooden fences */}
              {layout.fences?.map((f, idx) => (
                <FenceRow key={`f-${idx}`} x={f.x} y={f.y} count={f.count} />
              ))}

              {/* Clouds */}
              {layout.clouds.map((cl, idx) => (
                <PixelCloud key={`cl-${idx}`} x={cl.x} y={cl.y} scale={cl.s} />
              ))}

              {/* Arrow signpost */}
              {layout.signpost && (
                <g transform={`translate(${layout.signpost.x}, ${layout.signpost.y})`}>
                  <rect x={-2.5} y={-2} width={5} height={17} fill="#78350F" stroke="#1A120B" strokeWidth={1.6} />
                  <rect x={-14} y={-19} width={28} height={18} rx={3} fill="#FFFDF7" stroke="#1A120B" strokeWidth={2} />
                  <text y={-6} textAnchor="middle" fontSize="12" fontWeight="900" fill="#1A120B">
                    {layout.signpost.symbol}
                  </text>
                </g>
              )}

              {/* Unique Island Name Banner */}
              <g transform="translate(380, 30)">
                <rect x={-168} y={-14} width={336} height={26} rx={13} fill="#FFFDF7" stroke="#1A120B" strokeWidth={2.5} />
                <text y={3.5} textAnchor="middle" fontSize="10" fontWeight="900" fill="#1A120B" className="font-mono">
                  {layout.badgeText} · {place.split('·')[0].trim().toUpperCase()}
                </text>
              </g>

              {/* Non-crossing creamy-yellow Mario path */}
              <g fill="none" strokeLinecap="round" strokeLinejoin="round">
                {pathSegments.map((seg, i) => (
                  <g key={`mini-seg-${i}`}>
                    <path d={seg.d} stroke="#1A120B" strokeWidth={18} />
                    <path d={seg.d} stroke={seg.done ? palette.pathDone : palette.path} strokeWidth={11.5} />
                  </g>
                ))}
              </g>

              {/* Start Hut */}
              <g
                data-mini-node="true"
                className="cursor-pointer"
                onClick={() => !levelLocked && onOpenStory(topic.story, 0)}
              >
                <StoryHut x={layout.hut.x} y={layout.hut.y} roofColor={palette.roof} />
                <g transform={`translate(${layout.hut.x}, ${layout.hut.y + 28})`}>
                  <rect x={-32} y={-8} width={64} height={16} rx={4} fill="#FFFDF7" stroke="#1A120B" strokeWidth={1.8} />
                  <text y={3} textAnchor="middle" fontSize="7.6" fontWeight="900" fill="#1A120B" className="font-mono">
                    INICIO
                  </text>
                </g>
              </g>

              {/* Subtema Nodes (1..5) */}
              {subtopics.map((sub, i) => {
                const pos = stopPositions[i];
                const isDone = sub.status === 'done';
                const isCurrent = defaultSelected === i && !levelLocked;
                const isSelected = selectedStop === i;
                const fill = isDone ? '#10B981' : isCurrent ? palette.accent : '#FFFFFF';
                const r = isSelected ? 21 : 18;

                return (
                  <g
                    key={sub.scene.id}
                    data-mini-node="true"
                    transform={`translate(${pos.x}, ${pos.y})`}
                    className="cursor-pointer"
                    onClick={() => setSelectedStop(i)}
                  >
                    {(isCurrent || isSelected) && (
                      <circle
                        r={r + 8}
                        fill={isDone ? '#10B981' : '#FACC15'}
                        opacity={0.4}
                        stroke="#1A120B"
                        strokeWidth={2}
                      />
                    )}
                    <ellipse cx={0} cy={r - 2} rx={r} ry={6} fill="#1A120B" opacity={0.28} />
                    <circle r={r} fill={fill} stroke="#1A120B" strokeWidth={3} />
                    <circle cx={-5} cy={-5} r={3.5} fill="#FFFFFF" opacity={0.65} />

                    {isDone ? (
                      <path
                        d="M -6.5 0.5 L -1.5 5.5 L 7.5 -5.5"
                        fill="none"
                        stroke="#FFFFFF"
                        strokeWidth={3.2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    ) : (
                      <text
                        y={4.5}
                        textAnchor="middle"
                        fontSize="12"
                        fontWeight="900"
                        fill={isCurrent ? '#FFFFFF' : '#1A120B'}
                        className="font-mono"
                      >
                        {i + 1}
                      </text>
                    )}

                    {sub.hasQuiz && (
                      <g transform={`translate(${r - 3}, ${-r + 4})`}>
                        <circle
                          r={7}
                          fill={sub.quizCorrect ? '#10B981' : '#FACC15'}
                          stroke="#1A120B"
                          strokeWidth={1.6}
                        />
                        <text y={3} textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#1A120B">
                          ?
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}

              {/* Boss Castle (Mandatory Topic Game!) */}
              {requiresGame && (
                <g
                  data-mini-node="true"
                  className="cursor-pointer"
                  onClick={() => setSelectedStop('castle')}
                >
                  <LevelCastle
                    x={layout.castle.x}
                    y={layout.castle.y}
                    palette={palette}
                    done={gameDone}
                    unlocked={!levelLocked}
                    selected={selectedStop === 'castle'}
                  />
                  <g transform={`translate(${layout.castle.x}, ${layout.castle.y + 30})`}>
                    <rect
                      x={-52}
                      y={-9}
                      width={104}
                      height={18}
                      rx={4}
                      fill={gameDone ? '#D1FAE5' : '#FEF3C7'}
                      stroke="#1A120B"
                      strokeWidth={2}
                    />
                    <text y={3.5} textAnchor="middle" fontSize="7.8" fontWeight="900" fill="#1A120B" className="font-mono">
                      {gameDone ? 'RETO SUPERADO' : 'JUEGO FINAL ★'}
                    </text>
                  </g>
                </g>
              )}

              {/* Animated Student Avatar */}
              {!levelLocked && (
                <g transform={`translate(${avatarPos.x}, ${avatarPos.y})`} className="pointer-events-none">
                  <g>
                    <animateTransform
                      attributeName="transform"
                      type="translate"
                      values="0,0; 0,-6; 0,0"
                      dur="1.4s"
                      repeatCount="indefinite"
                    />
                    <polygon points="-7,16 7,16 0,25" fill="#FACC15" stroke="#1A120B" strokeWidth={2.2} />
                    <circle cx={0} cy={-4} r={21} fill="#FACC15" stroke="#1A120B" strokeWidth={3} />
                    <foreignObject x={-18} y={-22} width={36} height={36}>
                      <div className="w-[36px] h-[36px] rounded-full overflow-hidden flex items-center justify-center bg-white">
                        <CharacterAvatar characterId={student.avatarCharacter} size="sm" />
                      </div>
                    </foreignObject>
                    <rect x={-26} y={-37} width={52} height={13} rx={4} fill="#1A120B" />
                    <text
                      y={-27.5}
                      textAnchor="middle"
                      fontSize="7.4"
                      fontWeight="900"
                      fill="#FDE047"
                      className="font-mono"
                    >
                      {guideName.toUpperCase()}
                    </text>
                  </g>
                </g>
              )}
            </svg>
          </div>

          {/* Selected Stop Action Bar */}
          <div className="bg-[#FFFDF7] border-[3px] border-[#1A120B] rounded-2xl p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
            {selectedStop === 'castle' ? (
              <>
                <div className="flex items-start gap-3 min-w-0">
                  <div
                    className={`w-11 h-11 rounded-xl border-2 border-[#1A120B] flex items-center justify-center shrink-0 ${
                      gameDone
                        ? 'bg-emerald-500 text-white'
                        : levelLocked
                        ? 'bg-stone-200 text-stone-500'
                        : 'bg-amber-400 text-[#1A120B]'
                    }`}
                  >
                    {gameDone ? <Check className="w-5 h-5" /> : <Gamepad2 className="w-5 h-5" />}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[10px] font-black uppercase px-2 py-0.5 rounded bg-[#1A120B] text-amber-300">
                        Castillo · Juego final
                      </span>
                      {topic.gameBest && (
                        <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-emerald-700">
                          <Trophy className="w-3.5 h-3.5" />
                          {topic.gameBest.score}/{topic.gameBest.total}
                        </span>
                      )}
                    </div>
                    <div className="text-sm font-bold text-stone-900 mt-0.5">
                      {topic.topicGameLabel ?? 'Juego interactivo del nivel'}
                    </div>
                    <div className="text-xs text-stone-600">
                      {levelLocked
                        ? `Completa el Nivel ${data.prevLevelNumber ?? levelNumber - 1} para abrir este castillo.`
                        : gameDone
                        ? '¡Juego completado! Completa todos los subtemas para pasar al siguiente nivel.'
                        : 'Completa este reto final junto con los subtemas para desbloquear el siguiente nivel.'}
                    </div>
                  </div>
                </div>

                {levelLocked || !onPlayTopicGame || !topic.topicGameId ? (
                  <div className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 rounded-xl bg-stone-200 text-stone-600 text-xs font-bold shrink-0">
                    <Lock className="w-4 h-4" />
                    <span>Bloqueado</span>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onPlayTopicGame(topic.topicGameId!);
                    }}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-5 rounded-xl bg-stone-900 text-white text-xs font-bold hover:bg-amber-700 cursor-pointer shrink-0 transition-colors border-2 border-[#1A120B]"
                  >
                    <Gamepad2 className="w-4 h-4" />
                    <span>{gameDone ? 'Rejugar castillo' : 'Jugar ahora'}</span>
                  </button>
                )}
              </>
            ) : selectedSub ? (
              <>
                <div className="flex items-start gap-3 min-w-0">
                  <div
                    className={`w-11 h-11 rounded-xl border-2 border-[#1A120B] flex items-center justify-center shrink-0 font-mono text-sm font-black ${
                      selectedSub.status === 'done'
                        ? 'bg-emerald-500 text-white'
                        : levelLocked
                        ? 'bg-stone-200 text-stone-500'
                        : 'bg-amber-400 text-[#1A120B]'
                    }`}
                  >
                    {selectedSub.status === 'done' ? <Check className="w-5 h-5" /> : selectedSub.index + 1}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[10px] font-black uppercase px-2 py-0.5 rounded bg-stone-900 text-white">
                        Subtema {selectedSub.index + 1}/{subtopics.length}
                      </span>
                      {selectedSub.hasQuiz && (
                        <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded">
                          <Sparkles className="w-3 h-3" />
                          {selectedSub.quizCorrect ? 'Reto superado' : 'Incluye mini-reto'}
                        </span>
                      )}
                    </div>
                    <div className="text-sm font-bold text-stone-900 mt-0.5">
                      {selectedSub.scene.title}
                    </div>
                    <div className="text-xs text-stone-600">
                      {levelLocked
                        ? `Completa el Nivel ${data.prevLevelNumber ?? levelNumber - 1} para explorar este subtema.`
                        : selectedSub.status === 'done'
                        ? '¡Subtema superado! Puedes repasarlo cuando quieras.'
                        : 'Lee la escena y responde su mini-reto para avanzar por la isla.'}
                    </div>
                  </div>
                </div>

                {levelLocked ? (
                  <div className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 rounded-xl bg-stone-200 text-stone-600 text-xs font-bold shrink-0">
                    <Lock className="w-4 h-4" />
                    <span>Bloqueado</span>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenStory(topic.story, selectedSub.index);
                    }}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-5 rounded-xl bg-stone-900 text-white text-xs font-bold hover:bg-amber-700 cursor-pointer shrink-0 transition-colors border-2 border-[#1A120B]"
                  >
                    <Play className="w-4 h-4" />
                    <span>{selectedSub.status === 'done' ? 'Repasar subtema' : 'Ir a este subtema'}</span>
                  </button>
                )}
              </>
            ) : null}
          </div>

          {/* Quick Stop Selector */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold">
            <div className="flex flex-wrap items-center gap-1.5">
              {subtopics.map((s, i) => (
                <button
                  key={s.scene.id}
                  type="button"
                  onClick={() => setSelectedStop(i)}
                  className={`px-2.5 py-1 rounded-lg border-2 border-[#1A120B] font-mono cursor-pointer transition-all ${
                    selectedStop === i
                      ? 'bg-[#1A120B] text-[#FDE047]'
                      : s.status === 'done'
                      ? 'bg-emerald-400 text-[#1A120B]'
                      : 'bg-[#FFFDF7] text-[#1A120B] hover:bg-amber-100'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
              {requiresGame && (
                <button
                  type="button"
                  onClick={() => setSelectedStop('castle')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border-2 border-[#1A120B] font-mono cursor-pointer transition-all ${
                    selectedStop === 'castle'
                      ? 'bg-[#1A120B] text-[#FDE047]'
                      : gameDone
                      ? 'bg-emerald-400 text-[#1A120B]'
                      : 'bg-amber-300 text-[#1A120B] hover:bg-amber-200'
                  }`}
                >
                  <Gamepad2 className="w-3 h-3" />
                  <span>Castillo</span>
                </button>
              )}
            </div>

            <span className="inline-flex items-center gap-1 text-[#261A11] font-mono">
              <Compass className="w-3.5 h-3.5" />
              <span>Toca cualquier parada o presiona Esc</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
