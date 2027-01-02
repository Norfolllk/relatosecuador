import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  Compass,
  Expand,
  Home,
  Layers,
  Link2,
  MapPin,
  Minimize2,
  Search,
  Sparkles,
} from 'lucide-react';
import {
  BASE_ATLAS_ERAS,
  BASE_ATLAS_KIND_LABELS,
  BaseAtlasEntry,
} from '../data/timelineAtlasBaseData';
import { getTimelineUniqueImage } from '../data/timelineUniqueImages';
import {
  CONNECTION_TYPE_META,
  CONNECTION_TYPE_ORDER,
  ConnectionRelationType,
  ConnectionSubMode,
  EntryConnection,
  TopicConnection,
  TopicNode,
  buildEntryConnections,
  buildTopicConnections,
  buildTopicNodes,
  getEntryStoryTitle,
} from '../utils/timelineConnections';
import { TL_KIND_COLORS, getAtlasEntryUxLabel } from './VisualTimelineByEra';

interface TimelineConnectionsViewProps {
  entries: BaseAtlasEntry[];
  activeEntry: BaseAtlasEntry | null;
  onSelectEntry: (entry: BaseAtlasEntry, scrollToMap: boolean) => void;
}

const ERA_LABEL: Record<string, string> = Object.fromEntries(
  BASE_ATLAS_ERAS.map((e) => [e.id, e.label])
);

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const n = parseInt(full, 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

interface SubPreviewItem {
  id: string;
  label: string;
  sublabel: string;
  description: string;
  explanation?: string;
  color: string;
  badge: string;
  img?: string | null;
  kind: 'topic' | 'entry';
  tags: string[];
  region?: string;
  era?: string;
  nestedCount: number;
  nestedChips: string[];
}

interface RichOrbitNode {
  id: string;
  label: string;
  sublabel: string;
  description: string;
  headline: string;
  explanation: string;
  color: string;
  x: number;
  y: number;
  badge: string;
  img?: string | null;
  isSelected: boolean;
  isExpanded: boolean;
  metaChips: string[];
  insideCount: number;
  insideLabel: string;
  insidePreviews: SubPreviewItem[];
  allInsideItems: SubPreviewItem[];
}

interface TrailCrumb {
  kind: 'topic' | 'entry';
  id: string;
  label: string;
  badge: string;
  color: string;
}

const HubAndSpokeGraph: React.FC<{
  centerLabel: string;
  centerSublabel: string;
  centerDescription: string;
  centerColor: string;
  centerImg?: string | null;
  centerMetaChips: string[];
  centerInsideLabel: string;
  nodes: RichOrbitNode[];
  expandedNodeId: string | null;
  onHover: (id: string | null) => void;
  onToggleExpand: (id: string) => void;
  onDiveNode: (nodeId: string) => void;
  onDiveSubItem: (item: SubPreviewItem) => void;
  onSelectCenterMap?: () => void;
  canGoBack: boolean;
  onGoBack: () => void;
}> = ({
  centerLabel,
  centerSublabel,
  centerDescription,
  centerColor,
  centerImg,
  centerMetaChips,
  centerInsideLabel,
  nodes,
  expandedNodeId,
  onHover,
  onToggleExpand,
  onDiveNode,
  onDiveSubItem,
  onSelectCenterMap,
  canGoBack,
  onGoBack,
}) => {
  const expandedNode = expandedNodeId
    ? nodes.find((n) => n.id === expandedNodeId) ?? null
    : null;

  // === EXPANDED 3-COLUMN DRILL-DOWN TREE VIEW ===
  if (expandedNode) {
    const W = 1160;
    const H = 640;
    const childNodes = expandedNode.insidePreviews.slice(0, 5);
    const siblings = nodes.filter((n) => n.id !== expandedNode.id).slice(0, 5);

    const centerBox = { x: 24, y: 175, w: 268, h: 215 };
    const expandedBox = { x: 372, y: 155, w: 332, h: 295 };
    const childW = 368;
    const childH = childNodes.length <= 3 ? 132 : 104;
    const childGap = childNodes.length <= 3 ? 28 : 16;
    const totalChildH =
      childNodes.length * childH + Math.max(0, childNodes.length - 1) * childGap;
    const childStartY = Math.max(24, (H - totalChildH) / 2);
    const childX = 770;

    return (
      <div className="relative rounded-2xl bg-[#161B38] border border-[#323C73] p-2 overflow-x-auto">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full min-w-[820px] h-[440px] sm:h-[520px] lg:h-[570px] block select-none"
          role="img"
          aria-label="Mapa expandido de conexiones y contenidos anidados"
        >
          <defs>
            <radialGradient id="tl-exp-glow" cx="46%" cy="48%" r="52%">
              <stop offset="0%" stopColor={expandedNode.color} stopOpacity="0.24" />
              <stop offset="100%" stopColor="#161B38" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect x="0" y="0" width={W} height={H} fill="url(#tl-exp-glow)" />

          {/* Column headers */}
          <text x={centerBox.x + 8} y={32} fill="#9BA3CC" fontSize="11" fontWeight="800">
            NIVEL ACTUAL (ORIGEN)
          </text>
          <text x={expandedBox.x + 8} y={32} fill={expandedNode.color} fontSize="11" fontWeight="800">
            NODO EXPANDIDO · LO QUE CONTIENE
          </text>
          <text x={childX + 8} y={32} fill="#06C7E8" fontSize="11" fontWeight="800">
            CONTENIDO ANIDADO ({expandedNode.insideCount})
          </text>

          {/* Subtle connector from center to siblings */}
          {siblings.map((sib, idx) => {
            const sy = 432 + idx * 38;
            return (
              <g key={`sib-edge-${sib.id}`}>
                <path
                  d={`M ${centerBox.x + 30} ${centerBox.y + centerBox.h} C ${centerBox.x + 30} ${sy}, ${centerBox.x + 48} ${sy}, ${centerBox.x + 60} ${sy}`}
                  fill="none"
                  stroke={sib.color}
                  strokeOpacity="0.38"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                />
              </g>
            );
          })}

          {/* Primary curved edge: center -> expandedNode */}
          <g>
            <path
              d={`M ${centerBox.x + centerBox.w} ${centerBox.y + centerBox.h / 2} C ${centerBox.x + centerBox.w + 42} ${centerBox.y + centerBox.h / 2}, ${expandedBox.x - 42} ${expandedBox.y + expandedBox.h / 2}, ${expandedBox.x} ${expandedBox.y + expandedBox.h / 2}`}
              fill="none"
              stroke={expandedNode.color}
              strokeWidth="4"
              strokeOpacity="0.95"
            />
            <circle
              cx={(centerBox.x + centerBox.w + expandedBox.x) / 2}
              cy={(centerBox.y + centerBox.h / 2 + expandedBox.y + expandedBox.h / 2) / 2}
              r="5"
              fill={expandedNode.color}
            />
          </g>

          {/* Level-2 curved edges: expandedNode -> each nested child rect */}
          {childNodes.map((child, idx) => {
            const cy = childStartY + idx * (childH + childGap) + childH / 2;
            const startX = expandedBox.x + expandedBox.w;
            const startY = expandedBox.y + expandedBox.h / 2;
            return (
              <g key={`child-edge-${child.id}`}>
                <path
                  d={`M ${startX} ${startY} C ${startX + 36} ${startY}, ${childX - 36} ${cy}, ${childX} ${cy}`}
                  fill="none"
                  stroke={child.color}
                  strokeWidth="2.4"
                  strokeOpacity="0.82"
                />
                <circle cx={childX - 18} cy={cy} r="3.5" fill={child.color} />
              </g>
            );
          })}

          {/* Center Origin Node (Col 1) */}
          <g>
            <rect
              x={centerBox.x}
              y={centerBox.y}
              width={centerBox.w}
              height={centerBox.h}
              rx={16}
              fill="#1F2547"
              stroke={centerColor}
              strokeWidth={3}
            />
            <foreignObject
              x={centerBox.x + 12}
              y={centerBox.y + 12}
              width={centerBox.w - 24}
              height={centerBox.h - 24}
            >
              <div className="w-full h-full flex flex-col gap-1.5 text-white overflow-hidden">
                <div className="flex items-center justify-between gap-1.5">
                  <span
                    className="text-[9.5px] font-extrabold uppercase px-2 py-0.5 rounded-full text-[#1F2547]"
                    style={{ backgroundColor: centerColor }}
                  >
                    {centerSublabel}
                  </span>
                  {canGoBack && (
                    <button
                      type="button"
                      onClick={onGoBack}
                      className="inline-flex items-center gap-0.5 rounded-full bg-[#2E3870] hover:bg-[#3E4C94] px-2 py-0.5 text-[9.5px] font-bold text-white border-0 cursor-pointer"
                    >
                      <ArrowLeft className="w-2.5 h-2.5" />
                      <span>Atrás</span>
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {centerImg && (
                    <img
                      src={centerImg}
                      alt=""
                      className="w-11 h-11 rounded-xl object-cover border border-white/25 shrink-0"
                    />
                  )}
                  <div className="text-[12.5px] font-extrabold leading-snug line-clamp-3">
                    {centerLabel}
                  </div>
                </div>
                <p className="text-[10.5px] text-[#DCE1F7] leading-snug line-clamp-3 m-0">
                  {centerDescription}
                </p>
                <div className="flex flex-wrap gap-1 mt-auto">
                  {centerMetaChips.slice(0, 3).map((chip) => (
                    <span
                      key={chip}
                      className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-[#273063] text-[#C8CEF0] truncate max-w-[115px]"
                    >
                      {chip}
                    </span>
                  ))}
                </div>
                <div className="flex items-center justify-between gap-1.5 pt-1 border-t border-white/10">
                  <span className="text-[9.5px] text-[#9BA3CC] truncate">
                    {centerInsideLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleExpand(expandedNode.id)}
                    className="inline-flex items-center gap-1 rounded-full bg-white text-[#1F2547] px-2 py-0.5 text-[9.5px] font-extrabold border-0 cursor-pointer hover:bg-[#FFD84D] shrink-0"
                  >
                    <Minimize2 className="w-2.5 h-2.5" />
                    <span>Ver mapa</span>
                  </button>
                </div>
              </div>
            </foreignObject>
          </g>

          {/* Compact sibling switcher pills under center node */}
          {siblings.map((sib, idx) => {
            const sy = 418 + idx * 38;
            return (
              <g
                key={`sib-${sib.id}`}
                onClick={() => onToggleExpand(sib.id)}
                className="cursor-pointer"
              >
                <rect
                  x={centerBox.x + 12}
                  y={sy}
                  width={centerBox.w - 16}
                  height={30}
                  rx={9}
                  fill="#232B57"
                  stroke={sib.color}
                  strokeWidth="1.2"
                />
                <foreignObject x={centerBox.x + 20} y={sy + 4} width={centerBox.w - 32} height={22}>
                  <div className="w-full h-full flex items-center gap-1.5 text-white overflow-hidden">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: sib.color }}
                    />
                    <span className="text-[10px] font-bold truncate flex-1">{sib.label}</span>
                    <span className="text-[9px] text-[#9BA3CC] shrink-0">
                      ({sib.insideCount})
                    </span>
                  </div>
                </foreignObject>
              </g>
            );
          })}

          {/* Expanded Focus Node (Col 2) */}
          <g>
            <rect
              x={expandedBox.x}
              y={expandedBox.y}
              width={expandedBox.w}
              height={expandedBox.h}
              rx={18}
              fill={hexToRgba(expandedNode.color, 0.16)}
              stroke={expandedNode.color}
              strokeWidth={3.2}
            />
            <foreignObject
              x={expandedBox.x + 14}
              y={expandedBox.y + 14}
              width={expandedBox.w - 28}
              height={expandedBox.h - 28}
            >
              <div className="w-full h-full flex flex-col gap-2 text-white overflow-hidden">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full text-[#1F2547]"
                    style={{ backgroundColor: expandedNode.color }}
                  >
                    {expandedNode.badge}
                  </span>
                  <span className="text-[10px] font-mono text-[#E3E6F7]">
                    {expandedNode.insideCount} {expandedNode.insideLabel}
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  {expandedNode.img && (
                    <img
                      src={expandedNode.img}
                      alt=""
                      className="w-16 h-16 rounded-xl object-cover border border-white/30 shrink-0"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="text-[14px] font-extrabold leading-snug line-clamp-2">
                      {expandedNode.label}
                    </div>
                    <div className="text-[10.5px] font-semibold text-[#FFD84D] mt-0.5 line-clamp-2">
                      {expandedNode.headline}
                    </div>
                  </div>
                </div>
                <p className="text-[11px] text-[#E8ECFB] leading-snug line-clamp-3 m-0">
                  {expandedNode.description}
                </p>
                <p className="text-[10.5px] text-[#C8CEF0] leading-snug line-clamp-2 m-0">
                  {expandedNode.explanation}
                </p>
                <div className="flex flex-wrap gap-1 mt-auto">
                  {expandedNode.metaChips.slice(0, 5).map((chip) => (
                    <span
                      key={chip}
                      className="text-[9.5px] font-semibold px-2 py-0.5 rounded-full bg-[#161B38] text-[#E3E6F7] border border-white/10 truncate max-w-[140px]"
                    >
                      {chip}
                    </span>
                  ))}
                </div>
                <div className="flex items-center gap-2 pt-1.5 border-t border-white/15">
                  <button
                    type="button"
                    onClick={() => onDiveNode(expandedNode.id)}
                    className="flex-1 inline-flex items-center justify-center gap-1 rounded-full bg-white text-[#1F2547] px-3 py-1 text-[10.5px] font-extrabold border-0 cursor-pointer hover:bg-[#FFD84D] transition-colors"
                  >
                    <span>Centrar y seguir ampliando</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleExpand(expandedNode.id)}
                    className="inline-flex items-center justify-center gap-1 rounded-full bg-[#242C58] text-white px-2.5 py-1 text-[10.5px] font-bold border border-white/20 cursor-pointer hover:bg-[#34407A]"
                  >
                    <Minimize2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </foreignObject>
          </g>

          {/* Level-2 Nested Child Rects (Col 3) */}
          {childNodes.map((child, idx) => {
            const y = childStartY + idx * (childH + childGap);
            return (
              <g
                key={child.id}
                onClick={() => onDiveSubItem(child)}
                className="cursor-pointer"
              >
                <rect
                  x={childX}
                  y={y}
                  width={childW}
                  height={childH}
                  rx={14}
                  fill="#232B57"
                  stroke={child.color}
                  strokeWidth={2}
                />
                <foreignObject x={childX + 10} y={y + 8} width={childW - 20} height={childH - 16}>
                  <div className="w-full h-full flex flex-col gap-1 text-white overflow-hidden">
                    <div className="flex items-start gap-2">
                      {child.img && (
                        <img
                          src={child.img}
                          alt=""
                          className="w-11 h-11 rounded-lg object-cover border border-white/25 shrink-0"
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <span
                            className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded-full text-[#1F2547] truncate"
                            style={{ backgroundColor: child.color }}
                          >
                            {child.badge}
                          </span>
                          <span className="text-[9px] text-[#B8BEDD] shrink-0">
                            {child.nestedCount} vínculos
                          </span>
                        </div>
                        <div className="text-[11.5px] font-extrabold leading-tight line-clamp-1 mt-0.5">
                          {child.label}
                        </div>
                        <div className="text-[9.5px] text-[#DCE1F7] leading-snug line-clamp-2">
                          {child.description}
                        </div>
                      </div>
                    </div>
                    <div className="mt-auto flex items-center justify-between gap-1.5 pt-0.5">
                      <div className="flex flex-wrap gap-1 min-w-0 flex-1 overflow-hidden max-h-[18px]">
                        {child.nestedChips.slice(0, 2).map((nc) => (
                          <span
                            key={nc}
                            className="text-[8.5px] font-semibold px-1.5 py-0.5 rounded bg-[#161B38] text-[#B8BEDD] truncate max-w-[115px]"
                          >
                            ↳ {nc}
                          </span>
                        ))}
                      </div>
                      <span className="inline-flex items-center gap-0.5 text-[9.5px] font-extrabold text-[#FFD84D] shrink-0">
                        <span>Ampliar</span>
                        <ArrowRight className="w-2.5 h-2.5" />
                      </span>
                    </div>
                  </div>
                </foreignObject>
              </g>
            );
          })}
        </svg>
      </div>
    );
  }

  // === DEFAULT EXPANDED RADIAL HUB-AND-SPOKE VIEW ===
  const W = 1160;
  const H = 620;
  const cx = W / 2;
  const cy = H / 2;
  const rectW = 286;
  const rectH = 158;

  return (
    <div className="relative rounded-2xl bg-[#161B38] border border-[#323C73] p-2 overflow-x-auto">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full min-w-[820px] h-[440px] sm:h-[520px] lg:h-[570px] block select-none"
        role="img"
        aria-label="Mapa visual ampliado de conexiones"
      >
        <defs>
          <radialGradient id="tl-hub-glow" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor={centerColor} stopOpacity="0.28" />
            <stop offset="100%" stopColor="#161B38" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect x="0" y="0" width={W} height={H} fill="url(#tl-hub-glow)" />

        {/* Orbital guide ellipses */}
        <ellipse
          cx={cx}
          cy={cy}
          rx={412}
          ry={212}
          fill="none"
          stroke="#2F396D"
          strokeDasharray="6 7"
          strokeWidth="1.4"
        />
        <ellipse
          cx={cx}
          cy={cy}
          rx={245}
          ry={125}
          fill="none"
          stroke="#252E5B"
          strokeDasharray="3 5"
          strokeWidth="1"
        />

        {/* Curved connector links + midpoint relation pills */}
        {nodes.map((node) => {
          const isLeft = node.x < cx;
          const anchorX = isLeft ? node.x + rectW / 2 : node.x - rectW / 2;
          const anchorY = node.y;
          const mx = (cx + anchorX) / 2;
          const my = (cy + anchorY) / 2 + (node.y < cy ? -18 : node.y > cy ? 18 : 0);
          return (
            <g key={`edge-${node.id}`}>
              <path
                d={`M ${cx} ${cy} Q ${mx} ${my} ${anchorX} ${anchorY}`}
                fill="none"
                stroke={node.color}
                strokeWidth={node.isSelected ? 3.8 : 2.2}
                strokeOpacity={node.isSelected ? 0.96 : 0.6}
              />
              <circle
                cx={mx}
                cy={my}
                r={node.isSelected ? 5 : 3.5}
                fill={node.color}
                opacity={node.isSelected ? 1 : 0.85}
              />
            </g>
          );
        })}

        {/* Central active node (richer info card inside circle/rounded hub) */}
        <g>
          <rect
            x={cx - 118}
            y={cy - 102}
            width={236}
            height={204}
            rx={28}
            fill="#1F2547"
            stroke={centerColor}
            strokeWidth={4}
          />
          {centerImg && (
            <>
              <clipPath id="tl-center-clip">
                <rect x={cx - 114} y={cy - 98} width={228} height={196} rx={24} />
              </clipPath>
              <image
                href={centerImg}
                x={cx - 114}
                y={cy - 98}
                width={228}
                height={196}
                preserveAspectRatio="xMidYMid slice"
                clipPath="url(#tl-center-clip)"
                opacity="0.24"
              />
            </>
          )}
          <foreignObject x={cx - 106} y={cy - 90} width={212} height={180}>
            <div className="w-full h-full flex flex-col items-center justify-center text-center gap-1.5 px-1">
              <div className="flex items-center gap-1">
                <span
                  className="text-[9.5px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full text-[#1F2547]"
                  style={{ backgroundColor: centerColor }}
                >
                  {centerSublabel}
                </span>
                {canGoBack && (
                  <button
                    type="button"
                    onClick={onGoBack}
                    className="inline-flex items-center gap-0.5 rounded-full bg-[#2E3870] hover:bg-[#404FA0] px-1.5 py-0.5 text-[9px] font-bold text-white border-0 cursor-pointer"
                  >
                    <ArrowLeft className="w-2.5 h-2.5" />
                  </button>
                )}
              </div>
              <span className="text-[13.5px] font-extrabold leading-tight text-white line-clamp-2 drop-shadow">
                {centerLabel}
              </span>
              <span className="text-[10px] text-[#E6EAFA] leading-snug line-clamp-3">
                {centerDescription}
              </span>
              <div className="flex flex-wrap justify-center gap-1 mt-0.5">
                {centerMetaChips.slice(0, 3).map((chip) => (
                  <span
                    key={chip}
                    className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-[#161B38]/90 text-[#C8CEF0] truncate max-w-[96px]"
                  >
                    {chip}
                  </span>
                ))}
              </div>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="text-[9.5px] font-bold text-[#FFD84D]">
                  {centerInsideLabel}
                </span>
                {onSelectCenterMap && (
                  <button
                    type="button"
                    onClick={onSelectCenterMap}
                    className="rounded-full bg-white text-[#1F2547] px-2 py-0.5 text-[9px] font-extrabold border-0 cursor-pointer hover:bg-[#06C7E8]"
                  >
                    Mapa
                  </button>
                )}
              </div>
            </div>
          </foreignObject>
        </g>

        {/* Surrounding RICH connected <rect> nodes */}
        {nodes.map((node) => (
          <g
            key={node.id}
            onMouseEnter={() => onHover(node.id)}
            onMouseLeave={() => onHover(null)}
            className="cursor-pointer"
          >
            <rect
              x={node.x - rectW / 2}
              y={node.y - rectH / 2}
              width={rectW}
              height={rectH}
              rx={16}
              fill={node.isSelected ? hexToRgba(node.color, 0.24) : '#1F2547'}
              stroke={node.color}
              strokeWidth={node.isSelected ? 3 : 1.9}
            />
            <foreignObject
              x={node.x - rectW / 2 + 10}
              y={node.y - rectH / 2 + 8}
              width={rectW - 20}
              height={rectH - 16}
            >
              <div className="w-full h-full flex flex-col gap-1 text-white overflow-hidden">
                {/* Top row: Badge + count */}
                <div className="flex items-center justify-between gap-1.5 shrink-0">
                  <span
                    className="text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full text-[#1F2547] truncate"
                    style={{ backgroundColor: node.color }}
                  >
                    {node.badge}
                  </span>
                  <span className="text-[9px] font-mono text-[#C8CEF0] shrink-0">
                    {node.insideCount} {node.insideLabel}
                  </span>
                </div>

                {/* Image + Title + Reason */}
                <div
                  onClick={() => onToggleExpand(node.id)}
                  className="flex items-start gap-2 shrink-0"
                >
                  {node.img ? (
                    <img
                      src={node.img}
                      alt=""
                      className="w-11 h-11 rounded-lg object-cover shrink-0 border border-white/25"
                    />
                  ) : (
                    <span
                      className="w-9 h-9 rounded-lg shrink-0 flex items-center justify-center text-[11px] font-extrabold text-[#1F2547]"
                      style={{ backgroundColor: node.color }}
                    >
                      ●
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="text-[11.5px] font-extrabold leading-tight text-white line-clamp-2">
                      {node.label}
                    </div>
                    <div className="text-[9.5px] font-semibold text-[#FFD84D] leading-tight line-clamp-1 mt-0.5">
                      {node.headline}
                    </div>
                  </div>
                </div>

                {/* Short description */}
                <p
                  onClick={() => onToggleExpand(node.id)}
                  className="text-[9.5px] text-[#DCE1F7] leading-snug line-clamp-2 m-0 shrink-0"
                >
                  {node.description}
                </p>

                {/* Preview of WHAT IS INSIDE this rect (clickable nested chips!) */}
                <div className="flex flex-wrap gap-1 overflow-hidden max-h-[20px] shrink-0">
                  {node.insidePreviews.slice(0, 2).map((sub) => (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDiveSubItem(sub);
                      }}
                      title={`Abrir contenido anidado: ${sub.label}`}
                      className="inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[8.5px] font-bold bg-[#141936] hover:bg-[#2F3A73] text-[#C8CEF0] hover:text-white border border-white/10 cursor-pointer max-w-[126px] truncate"
                    >
                      <span>↳</span>
                      <span className="truncate">{sub.label}</span>
                    </button>
                  ))}
                  {node.insideCount > 2 && (
                    <span className="text-[8.5px] font-bold text-[#9BA3CC] px-1 py-0.5">
                      +{node.insideCount - 2}
                    </span>
                  )}
                </div>

                {/* Bottom action row: Expand inside OR Dive/Center here */}
                <div className="mt-auto pt-1 border-t border-white/10 flex items-center justify-between gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleExpand(node.id);
                    }}
                    className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9.5px] font-extrabold border-0 cursor-pointer transition-colors"
                    style={{
                      backgroundColor: node.color,
                      color: '#1F2547',
                    }}
                  >
                    <Expand className="w-2.5 h-2.5" />
                    <span>Expandir dentro</span>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDiveNode(node.id);
                    }}
                    className="inline-flex items-center gap-0.5 rounded-full bg-white/15 hover:bg-white text-white hover:text-[#1F2547] px-2 py-0.5 text-[9.5px] font-bold border-0 cursor-pointer transition-colors"
                  >
                    <span>Centrar</span>
                    <ArrowRight className="w-2.5 h-2.5" />
                  </button>
                </div>
              </div>
            </foreignObject>
          </g>
        ))}
      </svg>
    </div>
  );
};

export const TimelineConnectionsView: React.FC<TimelineConnectionsViewProps> = ({
  entries,
  activeEntry,
  onSelectEntry,
}) => {
  const [subMode, setSubMode] = useState<ConnectionSubMode>('temas');
  const [selectedTopicId, setSelectedTopicId] = useState<string>('');
  const [relationFilter, setRelationFilter] = useState<ConnectionRelationType | 'all'>('all');
  const [focusedConnId, setFocusedConnId] = useState<string | null>(null);
  const [expandedNodeId, setExpandedNodeId] = useState<string | null>(null);
  const [cardSearch, setCardSearch] = useState('');
  const [trail, setTrail] = useState<TrailCrumb[]>([]);

  const topics = useMemo(() => buildTopicNodes(entries), [entries]);

  const activeTopic = useMemo<TopicNode | null>(() => {
    if (topics.length === 0) return null;
    if (selectedTopicId) {
      const found = topics.find((t) => t.id === selectedTopicId);
      if (found) return found;
    }
    if (activeEntry) {
      const found = topics.find((t) => t.id === activeEntry.storyId);
      if (found) return found;
    }
    return topics[0];
  }, [topics, selectedTopicId, activeEntry]);

  const topicConnections = useMemo<TopicConnection[]>(() => {
    if (!activeTopic) return [];
    const raw = buildTopicConnections(activeTopic, topics);
    return relationFilter === 'all'
      ? raw
      : raw.filter((c) => c.types.includes(relationFilter));
  }, [activeTopic, topics, relationFilter]);

  const currentCard = useMemo<BaseAtlasEntry | null>(() => {
    if (entries.length === 0) return null;
    if (activeEntry && entries.some((e) => e.id === activeEntry.id)) return activeEntry;
    return entries[0];
  }, [entries, activeEntry]);

  const entryConnections = useMemo<EntryConnection[]>(() => {
    if (!currentCard) return [];
    const raw = buildEntryConnections(currentCard, entries);
    return relationFilter === 'all'
      ? raw
      : raw.filter((c) => c.types.includes(relationFilter));
  }, [currentCard, entries, relationFilter]);

  const quickSearchCards = useMemo(() => {
    const q = cardSearch.trim().toLowerCase();
    if (!q) return [];
    return entries
      .filter(
        (e) =>
          e.name.toLowerCase().includes(q) ||
          e.geo.regionLabel.toLowerCase().includes(q) ||
          getAtlasEntryUxLabel(e).toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [entries, cardSearch]);

  const handleSwitchSubMode = (next: ConnectionSubMode) => {
    setSubMode(next);
    setRelationFilter('all');
    setFocusedConnId(null);
    setExpandedNodeId(null);
    setTrail([]);
  };

  const pushCurrentToTrail = () => {
    if (subMode === 'temas' && activeTopic) {
      setTrail((prev) => [
        ...prev,
        {
          kind: 'topic',
          id: activeTopic.id,
          label: activeTopic.title,
          badge: activeTopic.unitId.toUpperCase(),
          color: activeTopic.unitColor,
        },
      ]);
    } else if (subMode === 'tarjetas' && currentCard) {
      setTrail((prev) => [
        ...prev,
        {
          kind: 'entry',
          id: currentCard.id,
          label: currentCard.name,
          badge: getAtlasEntryUxLabel(currentCard),
          color: TL_KIND_COLORS[currentCard.kind],
        },
      ]);
    }
  };

  const handleGoBack = () => {
    if (trail.length === 0) return;
    const prev = trail[trail.length - 1];
    setTrail((t) => t.slice(0, -1));
    setExpandedNodeId(null);
    setFocusedConnId(null);
    if (prev.kind === 'topic') {
      setSubMode('temas');
      setSelectedTopicId(prev.id);
      const t = topics.find((x) => x.id === prev.id);
      if (t?.coverEntry) onSelectEntry(t.coverEntry, false);
    } else {
      setSubMode('tarjetas');
      const e = entries.find((x) => x.id === prev.id);
      if (e) onSelectEntry(e, false);
    }
  };

  const handleJumpTrail = (index: number) => {
    const target = trail[index];
    if (!target) return;
    setTrail((t) => t.slice(0, index));
    setExpandedNodeId(null);
    setFocusedConnId(null);
    if (target.kind === 'topic') {
      setSubMode('temas');
      setSelectedTopicId(target.id);
      const t = topics.find((x) => x.id === target.id);
      if (t?.coverEntry) onSelectEntry(t.coverEntry, false);
    } else {
      setSubMode('tarjetas');
      const e = entries.find((x) => x.id === target.id);
      if (e) onSelectEntry(e, false);
    }
  };

  const handleDiveSubItem = (item: SubPreviewItem) => {
    pushCurrentToTrail();
    setExpandedNodeId(null);
    setFocusedConnId(null);
    if (item.kind === 'topic') {
      setSubMode('temas');
      setSelectedTopicId(item.id);
      const t = topics.find((x) => x.id === item.id);
      if (t?.coverEntry) onSelectEntry(t.coverEntry, false);
    } else {
      setSubMode('tarjetas');
      const e = entries.find((x) => x.id === item.id);
      if (e) onSelectEntry(e, false);
    }
  };

  // Compute balanced coordinates for the 6 rich 286x158 <rect> nodes on 1160x620 canvas
  const layoutOrbitNodes = (
    items: Omit<RichOrbitNode, 'x' | 'y' | 'isSelected' | 'isExpanded'>[]
  ): RichOrbitNode[] => {
    const presets: [number, number][] = [
      [174, 102],
      [986, 102],
      [158, 310],
      [1002, 310],
      [174, 518],
      [986, 518],
    ];
    let selected = items.slice(0, 6);
    if (expandedNodeId && !selected.some((it) => it.id === expandedNodeId)) {
      const extra = items.find((it) => it.id === expandedNodeId);
      if (extra) selected = [extra, ...selected.slice(0, 5)];
    }
    return selected.map((item, idx) => ({
      ...item,
      x: presets[idx]?.[0] ?? 986,
      y: presets[idx]?.[1] ?? 310,
      isSelected: focusedConnId === item.id,
      isExpanded: expandedNodeId === item.id,
    }));
  };

  // Helper to convert an atlas entry into a rich nested SubPreviewItem (with its own sub-connections!)
  const entryToSubItem = (entry: BaseAtlasEntry, badgeOverride?: string, colorOverride?: string): SubPreviewItem => {
    const subConns = buildEntryConnections(entry, entries);
    return {
      id: entry.id,
      label: entry.name,
      sublabel: getAtlasEntryUxLabel(entry),
      description: entry.summary,
      color: colorOverride ?? TL_KIND_COLORS[entry.kind],
      badge: badgeOverride ?? BASE_ATLAS_KIND_LABELS[entry.kind],
      img: getTimelineUniqueImage(entry.id),
      kind: 'entry',
      tags: entry.tags.slice(0, 4),
      region: entry.geo.regionLabel,
      era: ERA_LABEL[entry.geo.era] ?? '',
      nestedCount: subConns.length,
      nestedChips: subConns.slice(0, 3).map((sc) => sc.target.name),
    };
  };

  const activeTopicOrbitNodes = useMemo(
    () =>
      layoutOrbitNodes(
        topicConnections.map((c) => {
          const allInside = c.target.entries.map((entry) =>
            entryToSubItem(entry, getAtlasEntryUxLabel(entry), TL_KIND_COLORS[entry.kind])
          );
          return {
            id: c.targetId,
            label: c.target.title,
            sublabel: c.target.unitId.toUpperCase(),
            description: c.target.summary,
            headline: c.headline,
            explanation: c.explanation,
            color: CONNECTION_TYPE_META[c.primaryType].color,
            badge: `${CONNECTION_TYPE_META[c.primaryType].shortLabel} · ${c.target.unitId.toUpperCase()}`,
            img: c.target.coverEntry ? getTimelineUniqueImage(c.target.coverEntry.id) : null,
            metaChips: [
              ...c.target.regions.slice(0, 2),
              ...c.target.topTags.slice(0, 3).map((t) => `#${t}`),
            ],
            insideCount: c.target.entries.length,
            insideLabel: 'tarjetas',
            insidePreviews: allInside.slice(0, 5),
            allInsideItems: allInside,
          };
        })
      ),
    [topicConnections, focusedConnId, expandedNodeId, entries]
  );

  const activeCardOrbitNodes = useMemo(
    () =>
      layoutOrbitNodes(
        entryConnections.map((c) => {
          const subConns = buildEntryConnections(c.target, entries).filter(
            (sc) => sc.target.id !== currentCard?.id
          );
          const allInside = subConns.slice(0, 12).map((sc) => {
            const sub = entryToSubItem(
              sc.target,
              CONNECTION_TYPE_META[sc.primaryType].shortLabel,
              CONNECTION_TYPE_META[sc.primaryType].color
            );
            return { ...sub, explanation: sc.explanation };
          });
          return {
            id: c.target.id,
            label: c.target.name,
            sublabel: getAtlasEntryUxLabel(c.target),
            description: c.target.summary,
            headline: c.headline,
            explanation: c.explanation,
            color: CONNECTION_TYPE_META[c.primaryType].color,
            badge: `${CONNECTION_TYPE_META[c.primaryType].shortLabel} · ${getAtlasEntryUxLabel(c.target)}`,
            img: getTimelineUniqueImage(c.target.id),
            metaChips: [
              c.target.geo.regionLabel,
              ERA_LABEL[c.target.geo.era] ?? '',
              BASE_ATLAS_KIND_LABELS[c.target.kind],
              ...c.target.tags.slice(0, 2).map((t) => `#${t}`),
            ].filter(Boolean),
            insideCount: subConns.length,
            insideLabel: 'sub-enlaces',
            insidePreviews: allInside.slice(0, 5),
            allInsideItems: allInside,
          };
        })
      ),
    [entryConnections, focusedConnId, expandedNodeId, entries, currentCard?.id]
  );

  const focusedTopicConn =
    topicConnections.find((c) => c.targetId === (expandedNodeId ?? focusedConnId)) ??
    topicConnections[0] ??
    null;

  const focusedEntryConn =
    entryConnections.find((c) => c.target.id === (expandedNodeId ?? focusedConnId)) ??
    entryConnections[0] ??
    null;

  const activeExpandedOrbit =
    subMode === 'temas'
      ? activeTopicOrbitNodes.find((n) => n.id === expandedNodeId) ?? null
      : activeCardOrbitNodes.find((n) => n.id === expandedNodeId) ?? null;

  return (
    <div className="px-3 sm:px-[18px] pt-2 pb-3 space-y-3.5">
      {/* Sub-navigation bar: Entre temas | Entre tarjetas */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 bg-[#161B38] border border-[#323C73] rounded-2xl p-2.5">
        <div
          role="group"
          aria-label="Modo de conexiones"
          className="inline-flex items-center gap-1.5 p-1 rounded-full bg-[#242C58]"
        >
          <button
            type="button"
            aria-pressed={subMode === 'temas'}
            onClick={() => handleSwitchSubMode('temas')}
            className={`inline-flex items-center gap-1.5 border-0 rounded-full px-4 py-1.5 text-[12px] font-bold cursor-pointer transition-colors ${
              subMode === 'temas'
                ? 'bg-[#FFD84D] text-[#1F2547]'
                : 'bg-transparent text-[#C8CEF0] hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Entre temas</span>
          </button>
          <button
            type="button"
            aria-pressed={subMode === 'tarjetas'}
            onClick={() => handleSwitchSubMode('tarjetas')}
            className={`inline-flex items-center gap-1.5 border-0 rounded-full px-4 py-1.5 text-[12px] font-bold cursor-pointer transition-colors ${
              subMode === 'tarjetas'
                ? 'bg-[#06C7E8] text-[#1F2547]'
                : 'bg-transparent text-[#C8CEF0] hover:text-white'
            }`}
          >
            <Link2 className="w-3.5 h-3.5" />
            <span>Entre tarjetas</span>
          </button>
        </div>

        {/* Connection type filter chips */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            aria-pressed={relationFilter === 'all'}
            onClick={() => {
              setRelationFilter('all');
              setExpandedNodeId(null);
            }}
            className={`rounded-full px-2.5 py-1 text-[10.5px] font-bold border cursor-pointer transition-colors ${
              relationFilter === 'all'
                ? 'bg-white text-[#1F2547] border-white'
                : 'bg-transparent text-[#C8CEF0] border-[#4A5390] hover:text-white'
            }`}
          >
            Todas
          </button>
          {CONNECTION_TYPE_ORDER.map((type) => {
            const meta = CONNECTION_TYPE_META[type];
            const active = relationFilter === type;
            return (
              <button
                key={type}
                type="button"
                title={meta.hint}
                aria-pressed={active}
                onClick={() => {
                  setRelationFilter(active ? 'all' : type);
                  setExpandedNodeId(null);
                }}
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10.5px] font-bold border cursor-pointer transition-colors"
                style={{
                  borderColor: active ? meta.color : '#4A5390',
                  backgroundColor: active ? meta.color : 'transparent',
                  color: active ? '#1F2547' : '#FFFFFF',
                }}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: active ? '#1F2547' : meta.color }}
                />
                <span>{meta.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Recursive Breadcrumb Exploration Trail */}
      {trail.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 px-3 py-2 rounded-xl bg-[#161B38] border border-[#323C73] text-[11px]">
          <button
            type="button"
            onClick={() => handleJumpTrail(0)}
            className="inline-flex items-center gap-1 rounded-full bg-[#242C58] hover:bg-[#354182] text-white px-2.5 py-0.5 font-bold border-0 cursor-pointer"
          >
            <Home className="w-3 h-3" />
            <span>Inicio</span>
          </button>
          {trail.map((crumb, i) => (
            <React.Fragment key={`${crumb.id}-${i}`}>
              <ChevronRight className="w-3.5 h-3.5 text-[#7C89D6]" />
              <button
                type="button"
                onClick={() => handleJumpTrail(i)}
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-bold border cursor-pointer bg-transparent text-[#E3E6F7] hover:text-white"
                style={{ borderColor: crumb.color }}
              >
                <span className="text-[9.5px]" style={{ color: crumb.color }}>
                  {crumb.badge}
                </span>
                <span className="max-w-[140px] truncate">{crumb.label}</span>
              </button>
            </React.Fragment>
          ))}
          <ChevronRight className="w-3.5 h-3.5 text-[#7C89D6]" />
          <span className="inline-flex items-center gap-1 rounded-full bg-white text-[#1F2547] px-2.5 py-0.5 font-extrabold">
            <span>Nivel {trail.length + 1}:</span>
            <span className="max-w-[180px] truncate">
              {subMode === 'temas' ? activeTopic?.title : currentCard?.name}
            </span>
          </span>
        </div>
      )}

      {subMode === 'temas' ? (
        !activeTopic ? (
          <p className="text-[13px] text-[#B8BEDD] text-center py-6">
            No hay temas disponibles con el filtro actual.
          </p>
        ) : (
          <div className="space-y-3.5">
            {/* Horizontal topic selector pills */}
            <div className="flex overflow-x-auto gap-1.5 pb-1">
              {topics.map((t) => {
                const isOn = activeTopic.id === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    aria-pressed={isOn}
                    onClick={() => {
                      setSelectedTopicId(t.id);
                      setFocusedConnId(null);
                      setExpandedNodeId(null);
                      if (t.coverEntry) onSelectEntry(t.coverEntry, false);
                    }}
                    className="shrink-0 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold border cursor-pointer transition-colors"
                    style={{
                      borderColor: isOn ? t.unitColor : '#3B467F',
                      backgroundColor: isOn ? t.unitColor : '#252D5A',
                      color: isOn ? '#1F2547' : '#E3E6F7',
                    }}
                  >
                    <span className="font-mono text-[9.5px] opacity-85">
                      {t.unitId.toUpperCase()}
                    </span>
                    <span className="max-w-[190px] truncate">{t.title}</span>
                    <span className="text-[10px] opacity-75">({t.entries.length})</span>
                  </button>
                );
              })}
            </div>

            {/* Interactive SVG Multi-Level Graph */}
            <HubAndSpokeGraph
              centerLabel={activeTopic.title}
              centerSublabel={activeTopic.unitId.toUpperCase()}
              centerDescription={activeTopic.summary}
              centerColor={activeTopic.unitColor}
              centerImg={
                activeTopic.coverEntry ? getTimelineUniqueImage(activeTopic.coverEntry.id) : null
              }
              centerMetaChips={[
                ...activeTopic.regions.slice(0, 2),
                ...activeTopic.topTags.slice(0, 2).map((t) => `#${t}`),
              ]}
              centerInsideLabel={`${activeTopic.entries.length} tarjetas dentro`}
              nodes={activeTopicOrbitNodes}
              expandedNodeId={expandedNodeId}
              onHover={(id) => id && setFocusedConnId(id)}
              onToggleExpand={(id) =>
                setExpandedNodeId((prev) => (prev === id ? null : id))
              }
              onDiveNode={(id) => {
                pushCurrentToTrail();
                setSelectedTopicId(id);
                setExpandedNodeId(null);
                setFocusedConnId(null);
                const t = topics.find((x) => x.id === id);
                if (t?.coverEntry) onSelectEntry(t.coverEntry, false);
              }}
              onDiveSubItem={handleDiveSubItem}
              canGoBack={trail.length > 0}
              onGoBack={handleGoBack}
            />

            {/* Nested contents drawer when a <rect> is expanded */}
            {activeExpandedOrbit && (
              <div
                className="rounded-2xl p-3.5 border bg-[#192044] space-y-3"
                style={{ borderColor: activeExpandedOrbit.color }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span
                      className="text-[10px] font-extrabold uppercase tracking-wider"
                      style={{ color: activeExpandedOrbit.color }}
                    >
                      Contenido completo dentro de «{activeExpandedOrbit.label}»
                    </span>
                    <h5 className="text-[14.5px] font-extrabold text-white m-0 mt-0.5">
                      {activeExpandedOrbit.insideCount} {activeExpandedOrbit.insideLabel} listas para seguir explorando
                    </h5>
                  </div>
                  <button
                    type="button"
                    onClick={() => setExpandedNodeId(null)}
                    className="inline-flex items-center gap-1 rounded-full bg-[#2B3568] hover:bg-[#3B4888] text-white px-3 py-1 text-[11px] font-bold border-0 cursor-pointer"
                  >
                    <Minimize2 className="w-3 h-3" />
                    <span>Contraer</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {activeExpandedOrbit.allInsideItems.map((sub) => (
                    <div
                      key={sub.id}
                      className="rounded-xl p-2.5 bg-[#232B57] border border-[#3B467F] flex flex-col gap-1.5"
                    >
                      <div className="flex items-start gap-2">
                        {sub.img && (
                          <img
                            src={sub.img}
                            alt={sub.label}
                            loading="lazy"
                            className="w-12 h-12 rounded-lg object-cover border border-white/20 shrink-0"
                          />
                        )}
                        <div className="min-w-0 flex-1">
                          <span
                            className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded-full text-[#1F2547]"
                            style={{ backgroundColor: sub.color }}
                          >
                            {sub.badge}
                          </span>
                          <div className="text-[12px] font-extrabold text-white leading-tight mt-0.5 line-clamp-2">
                            {sub.label}
                          </div>
                        </div>
                      </div>
                      <p className="text-[10.5px] text-[#DCE1F7] leading-snug line-clamp-2 m-0">
                        {sub.description}
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {sub.nestedChips.slice(0, 3).map((nc) => (
                          <span
                            key={nc}
                            className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-[#161B38] text-[#B8BEDD] truncate max-w-[140px]"
                          >
                            ↳ {nc}
                          </span>
                        ))}
                      </div>
                      <div className="mt-auto pt-1 flex items-center justify-between gap-2">
                        <span className="text-[9.5px] text-[#9BA3CC] truncate">
                          {sub.region} · {sub.nestedCount} vínculos
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDiveSubItem(sub)}
                          className="inline-flex items-center gap-0.5 rounded-full bg-white text-[#1F2547] px-2.5 py-0.5 text-[10px] font-extrabold border-0 cursor-pointer hover:bg-[#FFD84D] shrink-0"
                        >
                          <span>Ampliar</span>
                          <ArrowRight className="w-2.5 h-2.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Highlighted topic description & explanation panel */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              <div
                className="rounded-2xl p-3.5 border"
                style={{
                  backgroundColor: hexToRgba(activeTopic.unitColor, 0.1),
                  borderColor: hexToRgba(activeTopic.unitColor, 0.55),
                }}
              >
                <div className="flex items-center gap-2 mb-1.5">
                  <span
                    className="px-2 py-0.5 rounded-full text-[10px] font-extrabold text-[#1F2547]"
                    style={{ backgroundColor: activeTopic.unitColor }}
                  >
                    TEMA CENTRAL · {activeTopic.unitId.toUpperCase()}
                  </span>
                  <span className="text-[11px] text-[#B8BEDD]">
                    {activeTopic.entries.length} tarjetas vinculadas
                  </span>
                </div>
                <h5 className="text-[15px] font-extrabold text-white m-0">
                  {activeTopic.title}
                </h5>
                <p className="text-[12px] text-[#E3E6F7] mt-1.5 mb-2 leading-relaxed">
                  {activeTopic.summary}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {activeTopic.regions.map((r) => (
                    <span
                      key={r}
                      className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#242C58] text-[#B8BEDD]"
                    >
                      <MapPin className="w-2.5 h-2.5" />
                      {r}
                    </span>
                  ))}
                  {activeTopic.topTags.slice(0, 4).map((tag) => (
                    <span
                      key={tag}
                      className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#2D366B] text-[#E3E6F7]"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>

              {focusedTopicConn && (
                <div
                  className="rounded-2xl p-3.5 border bg-[#192044]"
                  style={{
                    borderColor: CONNECTION_TYPE_META[focusedTopicConn.primaryType].color,
                  }}
                >
                  <div className="flex items-center gap-2 mb-1.5">
                    <Sparkles
                      className="w-4 h-4 shrink-0"
                      style={{ color: CONNECTION_TYPE_META[focusedTopicConn.primaryType].color }}
                    />
                    <span
                      className="text-[10.5px] font-extrabold uppercase tracking-wide"
                      style={{ color: CONNECTION_TYPE_META[focusedTopicConn.primaryType].color }}
                    >
                      {CONNECTION_TYPE_META[focusedTopicConn.primaryType].label}
                    </span>
                  </div>
                  <h5 className="text-[14px] font-extrabold text-white m-0">
                    {activeTopic.title} ↔ {focusedTopicConn.target.title}
                  </h5>
                  <p className="text-[11.5px] font-semibold text-[#FFD84D] mt-1 mb-1">
                    {focusedTopicConn.headline}
                  </p>
                  <p className="text-[12px] text-[#E3E6F7] leading-relaxed m-0">
                    {focusedTopicConn.explanation}
                  </p>
                </div>
              )}
            </div>

            {/* Grid of connected topics with descriptions, explanations & nested chips */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2.5">
              {topicConnections.slice(0, 9).map((conn) => {
                const meta = CONNECTION_TYPE_META[conn.primaryType];
                const coverImg = conn.target.coverEntry
                  ? getTimelineUniqueImage(conn.target.coverEntry.id)
                  : null;
                const isFocused = focusedTopicConn?.id === conn.id;
                return (
                  <div
                    key={conn.id}
                    onMouseEnter={() => setFocusedConnId(conn.targetId)}
                    className="rounded-2xl p-3 border transition-colors flex flex-col gap-2"
                    style={{
                      backgroundColor: isFocused ? hexToRgba(meta.color, 0.14) : '#232B57',
                      borderColor: isFocused ? meta.color : '#39437B',
                    }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full text-[#1F2547]"
                        style={{ backgroundColor: meta.color }}
                      >
                        {meta.shortLabel}
                      </span>
                      <span className="text-[10px] font-mono text-[#B8BEDD]">
                        {conn.target.unitId.toUpperCase()} · {conn.target.entries.length} tarjetas
                      </span>
                    </div>
                    <h6 className="text-[13px] font-extrabold text-white m-0 leading-snug">
                      {conn.target.title}
                    </h6>
                    {coverImg && (
                      <img
                        src={coverImg}
                        alt={conn.target.title}
                        loading="lazy"
                        className="w-full h-[88px] rounded-xl object-cover border border-white/15"
                      />
                    )}
                    <p className="text-[11px] font-semibold text-[#FFD84D] m-0">
                      {conn.headline}
                    </p>
                    <p className="text-[11px] text-[#DCE1F7] leading-snug m-0">
                      {conn.explanation}
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {conn.target.entries.slice(0, 3).map((e) => (
                        <button
                          key={e.id}
                          type="button"
                          onClick={() => handleDiveSubItem(entryToSubItem(e))}
                          className="text-[9.5px] font-semibold px-1.5 py-0.5 rounded bg-[#161B38] hover:bg-[#34407A] text-[#C8CEF0] hover:text-white border border-white/10 cursor-pointer truncate max-w-[155px]"
                        >
                          ↳ {e.name}
                        </button>
                      ))}
                    </div>
                    <div className="mt-auto pt-1 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setExpandedNodeId(conn.targetId)}
                        className="inline-flex items-center gap-1 rounded-full bg-[#161B38] hover:bg-[#2F3A73] text-[#FFD84D] px-2.5 py-1 text-[10px] font-bold border border-white/15 cursor-pointer"
                      >
                        <Expand className="w-3 h-3" />
                        <span>Ver dentro</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          pushCurrentToTrail();
                          setSelectedTopicId(conn.targetId);
                          setExpandedNodeId(null);
                          setFocusedConnId(null);
                          if (conn.target.coverEntry) onSelectEntry(conn.target.coverEntry, false);
                        }}
                        className="inline-flex items-center gap-1 rounded-full bg-white text-[#1F2547] px-2.5 py-1 text-[10.5px] font-extrabold border-0 cursor-pointer hover:bg-[#FFD84D] transition-colors shrink-0"
                      >
                        <span>Explorar</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )
      ) : !currentCard ? (
        <p className="text-[13px] text-[#B8BEDD] text-center py-6">
          No hay tarjetas disponibles con el filtro actual.
        </p>
      ) : (
        /* === ENTRE TARJETAS === */
        <div className="space-y-3.5">
          {/* Quick card picker / search */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="relative flex-1 max-w-md">
              <Search className="w-3.5 h-3.5 text-[#9BA3CC] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={cardSearch}
                onChange={(e) => setCardSearch(e.target.value)}
                placeholder="Buscar tarjeta para ver sus conexiones..."
                className="w-full rounded-full bg-[#161B38] border border-[#3E4985] pl-8 pr-3 py-1.5 text-[12px] text-white placeholder-[#9BA3CC] focus:outline-none focus:border-[#06C7E8]"
              />
              {quickSearchCards.length > 0 && (
                <div className="absolute z-20 left-0 right-0 mt-1 rounded-xl bg-[#161B38] border border-[#4A5390] shadow-xl overflow-hidden max-h-60 overflow-y-auto">
                  {quickSearchCards.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        pushCurrentToTrail();
                        onSelectEntry(item, false);
                        setCardSearch('');
                        setExpandedNodeId(null);
                        setFocusedConnId(null);
                      }}
                      className="w-full text-left px-3 py-2 flex items-center gap-2 hover:bg-[#2B3364] border-0 bg-transparent text-white cursor-pointer"
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: TL_KIND_COLORS[item.kind] }}
                      />
                      <span className="text-[11.5px] font-bold truncate flex-1">{item.name}</span>
                      <span className="text-[10px] text-[#9BA3CC] shrink-0">
                        {getAtlasEntryUxLabel(item)}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="inline-flex items-center gap-1.5 text-[11.5px] text-[#C8CEF0]">
              <Compass className="w-3.5 h-3.5 text-[#06C7E8]" />
              <span>
                <strong className="text-white">{entryConnections.length}</strong> tarjetas conectadas con{' '}
                <strong className="text-[#FFD84D]">{currentCard.name}</strong>
              </span>
            </div>
          </div>

          {/* Interactive SVG Multi-Level Graph for cards */}
          <HubAndSpokeGraph
            centerLabel={currentCard.name}
            centerSublabel={getAtlasEntryUxLabel(currentCard)}
            centerDescription={currentCard.summary}
            centerColor={TL_KIND_COLORS[currentCard.kind]}
            centerImg={getTimelineUniqueImage(currentCard.id)}
            centerMetaChips={[
              currentCard.geo.regionLabel,
              ERA_LABEL[currentCard.geo.era] ?? '',
              BASE_ATLAS_KIND_LABELS[currentCard.kind],
            ].filter(Boolean)}
            centerInsideLabel={`${entryConnections.length} enlaces`}
            nodes={activeCardOrbitNodes}
            expandedNodeId={expandedNodeId}
            onHover={(id) => id && setFocusedConnId(id)}
            onToggleExpand={(id) =>
              setExpandedNodeId((prev) => (prev === id ? null : id))
            }
            onDiveNode={(id) => {
              const found = entries.find((e) => e.id === id);
              if (found) {
                pushCurrentToTrail();
                onSelectEntry(found, false);
                setExpandedNodeId(null);
                setFocusedConnId(null);
              }
            }}
            onDiveSubItem={handleDiveSubItem}
            onSelectCenterMap={() => onSelectEntry(currentCard, true)}
            canGoBack={trail.length > 0}
            onGoBack={handleGoBack}
          />

          {/* Nested contents drawer when a card <rect> is expanded */}
          {activeExpandedOrbit && (
            <div
              className="rounded-2xl p-3.5 border bg-[#192044] space-y-3"
              style={{ borderColor: activeExpandedOrbit.color }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span
                    className="text-[10px] font-extrabold uppercase tracking-wider"
                    style={{ color: activeExpandedOrbit.color }}
                  >
                    Sub-conexiones dentro de «{activeExpandedOrbit.label}»
                  </span>
                  <h5 className="text-[14.5px] font-extrabold text-white m-0 mt-0.5">
                    {activeExpandedOrbit.insideCount} {activeExpandedOrbit.insideLabel} conectadas a esta tarjeta
                  </h5>
                </div>
                <button
                  type="button"
                  onClick={() => setExpandedNodeId(null)}
                  className="inline-flex items-center gap-1 rounded-full bg-[#2B3568] hover:bg-[#3B4888] text-white px-3 py-1 text-[11px] font-bold border-0 cursor-pointer"
                >
                  <Minimize2 className="w-3 h-3" />
                  <span>Contraer</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {activeExpandedOrbit.allInsideItems.map((sub) => (
                  <div
                    key={sub.id}
                    className="rounded-xl p-2.5 bg-[#232B57] border border-[#3B467F] flex flex-col gap-1.5"
                  >
                    <div className="flex items-start gap-2">
                      {sub.img && (
                        <img
                          src={sub.img}
                          alt={sub.label}
                          loading="lazy"
                          className="w-12 h-12 rounded-lg object-cover border border-white/20 shrink-0"
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <span
                          className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded-full text-[#1F2547]"
                          style={{ backgroundColor: sub.color }}
                        >
                          {sub.badge}
                        </span>
                        <div className="text-[12px] font-extrabold text-white leading-tight mt-0.5 line-clamp-2">
                          {sub.label}
                        </div>
                      </div>
                    </div>
                    <p className="text-[10.5px] text-[#DCE1F7] leading-snug line-clamp-2 m-0">
                      {sub.explanation ?? sub.description}
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {sub.nestedChips.slice(0, 3).map((nc) => (
                        <span
                          key={nc}
                          className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-[#161B38] text-[#B8BEDD] truncate max-w-[140px]"
                        >
                          ↳ {nc}
                        </span>
                      ))}
                    </div>
                    <div className="mt-auto pt-1 flex items-center justify-between gap-2">
                      <span className="text-[9.5px] text-[#9BA3CC] truncate">
                        {sub.region} · {sub.nestedCount} vínculos
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDiveSubItem(sub)}
                        className="inline-flex items-center gap-0.5 rounded-full bg-white text-[#1F2547] px-2.5 py-0.5 text-[10px] font-extrabold border-0 cursor-pointer hover:bg-[#06C7E8] shrink-0"
                      >
                        <span>Ampliar</span>
                        <ArrowRight className="w-2.5 h-2.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Selected card summary + active connection explanation */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            <div
              className="rounded-2xl p-3.5 border flex flex-col sm:flex-row gap-3"
              style={{
                backgroundColor: hexToRgba(TL_KIND_COLORS[currentCard.kind], 0.11),
                borderColor: TL_KIND_COLORS[currentCard.kind],
              }}
            >
              {getTimelineUniqueImage(currentCard.id) && (
                <img
                  src={getTimelineUniqueImage(currentCard.id)!}
                  alt={currentCard.name}
                  className="w-full sm:w-[132px] h-[112px] sm:h-auto rounded-xl object-cover border border-white/20 shrink-0"
                />
              )}
              <div className="min-w-0 flex-1 flex flex-col gap-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className="px-2 py-0.5 rounded-full text-[10px] font-extrabold text-[#1F2547]"
                    style={{ backgroundColor: TL_KIND_COLORS[currentCard.kind] }}
                  >
                    {getAtlasEntryUxLabel(currentCard)}
                  </span>
                  <span className="text-[10.5px] font-semibold text-[#C8CEF0]">
                    {BASE_ATLAS_KIND_LABELS[currentCard.kind]}
                  </span>
                </div>
                <h5 className="text-[14.5px] font-extrabold text-white m-0 leading-snug">
                  {currentCard.name}
                </h5>
                <p className="text-[11.5px] text-[#E3E6F7] leading-relaxed m-0">
                  {currentCard.summary}
                </p>
                <p className="text-[10.5px] text-[#B8BEDD] m-0 mt-auto pt-1">
                  {currentCard.geo.regionLabel} · {ERA_LABEL[currentCard.geo.era] ?? ''} ·{' '}
                  {getEntryStoryTitle(currentCard)}
                </p>
              </div>
            </div>

            {focusedEntryConn && (
              <div
                className="rounded-2xl p-3.5 border bg-[#192044] flex flex-col justify-between gap-2"
                style={{
                  borderColor: CONNECTION_TYPE_META[focusedEntryConn.primaryType].color,
                }}
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Link2
                      className="w-4 h-4 shrink-0"
                      style={{ color: CONNECTION_TYPE_META[focusedEntryConn.primaryType].color }}
                    />
                    <span
                      className="text-[10.5px] font-extrabold uppercase tracking-wide"
                      style={{ color: CONNECTION_TYPE_META[focusedEntryConn.primaryType].color }}
                    >
                      {focusedEntryConn.headline}
                    </span>
                  </div>
                  <h5 className="text-[14px] font-extrabold text-white m-0">
                    Por qué se conecta con «{focusedEntryConn.target.name}»
                  </h5>
                  <p className="text-[12px] text-[#E3E6F7] leading-relaxed mt-1.5 mb-2">
                    {focusedEntryConn.explanation}
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1">
                    {focusedEntryConn.sharedDetails.map((d) => (
                      <span
                        key={d}
                        className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#273063] text-[#E3E6F7]"
                      >
                        {d}
                      </span>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectEntry(focusedEntryConn.target, true)}
                    className="inline-flex items-center gap-1 rounded-full bg-white text-[#1F2547] px-3 py-1 text-[11px] font-extrabold border-0 cursor-pointer hover:bg-[#06C7E8] transition-colors"
                  >
                    <span>Ver en mapa</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Connected cards grid (unique image between description and region!) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {entryConnections.slice(0, 12).map((conn) => {
              const meta = CONNECTION_TYPE_META[conn.primaryType];
              const kindColor = TL_KIND_COLORS[conn.target.kind];
              const imgUrl = getTimelineUniqueImage(conn.target.id);
              const isFocused = focusedEntryConn?.id === conn.id;
              return (
                <div
                  key={conn.id}
                  onMouseEnter={() => setFocusedConnId(conn.target.id)}
                  className="text-left rounded-2xl p-3 border text-white flex flex-col gap-1.5 transition-colors"
                  style={{
                    backgroundColor: isFocused ? hexToRgba(meta.color, 0.16) : '#232B57',
                    borderColor: isFocused ? meta.color : '#39437B',
                  }}
                >
                  <div className="flex items-center justify-between gap-1.5 w-full">
                    <span
                      className="text-[9.5px] font-extrabold uppercase px-2 py-0.5 rounded-full text-[#1F2547]"
                      style={{ backgroundColor: meta.color }}
                    >
                      {meta.shortLabel}
                    </span>
                    <span
                      className="text-[9.5px] font-extrabold border rounded px-1.5 py-0.5"
                      style={{ borderColor: kindColor, color: '#FFFFFF' }}
                    >
                      {getAtlasEntryUxLabel(conn.target)}
                    </span>
                  </div>
                  <span className="text-[13px] font-bold leading-snug line-clamp-2">
                    {conn.target.name}
                  </span>
                  <span className="text-[11px] text-[#E3E6F7] leading-snug line-clamp-2">
                    {conn.description}
                  </span>
                  {imgUrl && (
                    <img
                      src={imgUrl}
                      alt={conn.target.name}
                      loading="lazy"
                      className="w-full h-[84px] rounded-xl object-cover border border-white/15 my-0.5"
                    />
                  )}
                  <span className="text-[10.5px] font-semibold text-[#FFD84D] leading-snug">
                    {conn.headline}
                  </span>
                  <span className="text-[10.5px] text-[#C8CEF0] leading-snug line-clamp-3">
                    {conn.explanation}
                  </span>
                  <div className="mt-auto pt-1 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setExpandedNodeId(conn.target.id)}
                      className="inline-flex items-center gap-1 rounded-full bg-[#161B38] hover:bg-[#2F3A73] text-[#FFD84D] px-2.5 py-1 text-[10px] font-bold border border-white/15 cursor-pointer"
                    >
                      <Expand className="w-3 h-3" />
                      <span>Ver dentro</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        pushCurrentToTrail();
                        onSelectEntry(conn.target, true);
                        setExpandedNodeId(null);
                        setFocusedConnId(null);
                      }}
                      className="inline-flex items-center gap-1 rounded-full bg-white text-[#1F2547] px-2.5 py-1 text-[10px] font-extrabold border-0 cursor-pointer hover:bg-[#06C7E8]"
                    >
                      <span>Centrar</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
