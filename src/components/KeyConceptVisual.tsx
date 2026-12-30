import React, { useState } from 'react';
import { KEY_CONCEPT_PHOTOS } from '../data/keyConceptImages';

interface KeyConceptVisualProps {
  sceneId: string;
  conceptIndex: number;
  conceptText: string;
  className?: string;
  customSrc?: string;
  overrideSrc?: string;
  isFromGallery?: boolean;
  isLoadingSlice?: boolean;
}

const INK = '#3A2A1E';
const INK_SOFT = '#664D3A';
const PARCHMENT = '#F8F2E4';

type MotifKey =
  | 'agriculture'
  | 'water-sea'
  | 'volcano'
  | 'forest'
  | 'ceramics'
  | 'textile'
  | 'inca-sun'
  | 'galapagos'
  | 'trade-village'
  | 'climate'
  | 'people-census'
  | 'protection'
  | 'stones-archaeology'
  | 'health'
  | 'recycling'
  | 'general';

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function pickMotif(text: string): MotifKey {
  const t = text.toLowerCase();
  if (/recicl|tacho|basura|residuo|plástic|funda|bolsa/.test(t)) return 'recycling';
  if (/mosquito|dengue|malaria|chagas|salud|agua estancada|criadero/.test(t)) return 'health';
  if (/galápagos|tortuga|lobo marino|isla|pesca|marino|reserva|wolf|darwin/.test(t)) return 'galapagos';
  if (/volcán|cotopaxi|chimborazo|lava|ceniza|sismo|temblor|mochila|cordillera/.test(t)) return 'volcano';
  if (/glaciar|calentamiento|clima|incendio|sequía|lluvia|temperatura|emision|co₂|kioto|invernadero/.test(t)) return 'climate';
  if (/telar|textil|tejido|algodón|lana|fibra|hilo|ropa|vestimenta|anaco|guayabera|karachi|itip/.test(t)) return 'textile';
  if (/cerámic|vasija|barro|arcilla|valdivia|machalilla|chorrera|figurilla|plato|horno|bruñido/.test(t)) return 'ceramics';
  if (/inca|tahuantinsuyo|cápac ñan|chasqui|ingapirca|tomebamba|atahualpa|huáscar|huayna|cuzco|cusco|quito|quipu|tambo|mitmaj|viracocha|caranqui/.test(t)) return 'inca-sun';
  if (/parque|proteg|visitante|regla|cuidar|conserv|sendero|ministerio|refugio|puyango/.test(t)) return 'protection';
  if (/amazon|selva|oriente|yasuní|bosque|árbol|flora|fauna|manglar|deforest|chacra|yuca|cacao/.test(t)) return 'forest';
  if (/censo|habitante|población|afro|indígena|mestiz|montub|diversidad|migra|movilidad|fiesta|remesa|inec|pea|nacionalidad/.test(t)) return 'people-census';
  if (/obsidiana|piedra|herramienta|punta|fósil|excava|arqueolog|metate|concha|lucy|oberem|momia|petrificado/.test(t)) return 'stones-archaeology';
  if (/maíz|semilla|siembra|cosecha|agricul|camellón|terraza|cultiv|papa|doméstic|animal|milpa|conuco|silo|zea/.test(t)) return 'agriculture';
  if (/trueque|intercambio|excedente|spondylus|tianguez|mercado|señorío|cacique|llacta|aldea|comercio|minga|mindala|real alto|hacha/.test(t)) return 'trade-village';
  if (/río|agua|mar|costa|océano|corriente|humedal|cuenca|napo|pastaza|laguna/.test(t)) return 'water-sea';
  return 'general';
}

/* Harmonized muted watercolor + sepia ink palettes matching the generated storybook plates */
const WATERCOLOR_PALETTES: {
  top: string;
  mid: string;
  bottom: string;
  sun: string;
  wash: string;
  farHill: string;
  midHill: string;
  frontHill: string;
  leafA: string;
  leafB: string;
  accent: string;
}[] = [
  { top: '#D2E4EC', mid: '#E9F1F0', bottom: '#FBF4E3', sun: '#F2CC66', wash: '#DCEAF0', farHill: '#BAC6BC', midHill: '#99AD8E', frontHill: '#799164', leafA: '#8CA66B', leafB: '#6C874E', accent: '#B4693A' },
  { top: '#EEDAB9', mid: '#F6E8CE', bottom: '#FCF5E5', sun: '#E6B34E', wash: '#F3CFA0', farHill: '#C9BCA8', midHill: '#B09C7F', frontHill: '#8F7A5B', leafA: '#94A66D', leafB: '#73854F', accent: '#A85232' },
  { top: '#DAE5E2', mid: '#EEF2EC', bottom: '#FAF3DF', sun: '#EFC95C', wash: '#C9DCD6', farHill: '#AEBDB5', midHill: '#88A28A', frontHill: '#668265', leafA: '#7FA36E', leafB: '#5D8051', accent: '#3B7287' },
  { top: '#F0D7B4', mid: '#F7E7CC', bottom: '#FDF6E6', sun: '#E7A94A', wash: '#F4CE9B', farHill: '#C4B8A8', midHill: '#A4A180', frontHill: '#7C825C', leafA: '#8FA564', leafB: '#6C8245', accent: '#9B462E' },
  { top: '#D8E3E8', mid: '#EBF0F0', bottom: '#F9F3E4', sun: '#E9C56B', wash: '#CFDCE2', farHill: '#B7BFC2', midHill: '#99A599', frontHill: '#7A866F', leafA: '#8A9F72', leafB: '#697E54', accent: '#486F7A' },
  { top: '#E8C9A9', mid: '#F4E0C8', bottom: '#FCF4E2', sun: '#DF9B47', wash: '#EBBF94', farHill: '#C3B2A3', midHill: '#A88E78', frontHill: '#856B53', leafA: '#93A26A', leafB: '#71814A', accent: '#9D442F' },
];

const SketchGrass = ({ x, y, s = 1, tint = '#8CA66B' }: { x: number; y: number; s?: number; tint?: string }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path
      d="M-7,0 Q-9,-7 -11,-10 M-2,0 Q-3,-9 -2,-12 M2,0 Q3,-9 4,-11 M6,0 Q9,-7 11,-9"
      fill="none"
      stroke={INK_SOFT}
      strokeWidth="0.9"
      strokeLinecap="round"
    />
    <path d="M-5,0 Q-1,-7 1,-10 Q3,-6 5,0 Z" fill={tint} opacity="0.7" stroke={INK} strokeWidth="0.65" />
  </g>
);

const SketchStone = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M-13,3 Q-10,-5 -2,-6 Q6,-6 11,2 Z" fill="#C9BCA8" stroke={INK} strokeWidth="0.95" />
    <path d="M-7,-1 Q-2,-4 4,-1 M-3,1 H6" fill="none" stroke={INK_SOFT} strokeWidth="0.55" opacity="0.8" />
    <path d="M5,3 Q8,-2 14,-1 Q17,1 16,3 Z" fill="#B2A490" stroke={INK} strokeWidth="0.85" />
  </g>
);

const FoliageBranch = ({
  side,
  leafA,
  leafB,
  animated,
  delay,
}: {
  side: 'left' | 'right';
  leafA: string;
  leafB: string;
  animated: boolean;
  delay: string;
}) => (
  <g
    transform={side === 'right' ? 'translate(200,0) scale(-1,1)' : undefined}
    className={animated ? 'storybook-sway' : undefined}
    style={animated ? { animationDelay: delay, transformOrigin: '8px 18px' } : undefined}
  >
    <path d="M4,22 Q18,19 32,12 Q40,9 46,10" fill="none" stroke={INK_SOFT} strokeWidth="1.2" strokeLinecap="round" />
    <path d="M12,20 Q16,9 24,11 Q19,17 12,20 Z" fill={leafA} stroke={INK} strokeWidth="0.65" />
    <path d="M18,18 Q22,26 30,24 Q24,19 18,18 Z" fill={leafB} stroke={INK} strokeWidth="0.65" />
    <path d="M27,14 Q31,6 39,8 Q34,14 27,14 Z" fill={leafA} stroke={INK} strokeWidth="0.65" />
    <path d="M31,13 Q37,19 43,17 Q37,13 31,13 Z" fill={leafB} stroke={INK} strokeWidth="0.6" />
    <path d="M3,36 Q12,30 19,25" fill="none" stroke={INK_SOFT} strokeWidth="0.9" strokeLinecap="round" />
    <path d="M7,33 Q8,23 15,24 Q12,30 7,33 Z" fill={leafB} stroke={INK} strokeWidth="0.6" />
  </g>
);

export const KeyConceptArtworkSvg: React.FC<{
  seedKey: string;
  conceptText: string;
  className?: string;
  animated?: boolean;
}> = ({ seedKey, conceptText, className = 'w-full h-full', animated = true }) => {
  const hash = hashString(`${seedKey}|${conceptText}`);
  const pal = WATERCOLOR_PALETTES[hash % WATERCOLOR_PALETTES.length];
  const motif = pickMotif(conceptText);
  const gradId = `kc-sky-${hash % 999983}`;
  const clipId = `kc-clip-${hash % 999979}`;
  const grainId = `kc-grain-${hash % 999961}`;
  const sunX = 48 + (hash % 104);
  const sunY = 26 + ((hash >> 3) % 18);
  const cloudX = 36 + ((hash >> 5) % 88);
  const flip = (hash & 1) === 1;
  const branchSide: 'left' | 'right' = (hash & 2) === 0 ? 'left' : 'right';
  const shiftA = ((hash >> 2) % 18) - 9;
  const shiftB = ((hash >> 4) % 14) - 7;
  const animDelay = `${-(hash % 9)}s`;

  return (
    <svg
      viewBox="0 0 200 150"
      className={`${className}`}
      role="img"
      aria-label={`Ilustración de referencia: ${conceptText}`}
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={pal.top} />
          <stop offset="58%" stopColor={pal.mid} />
          <stop offset="100%" stopColor={pal.bottom} />
        </linearGradient>
        <filter id={grainId} x="0%" y="0%" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="2" result="noise" />
          <feColorMatrix type="saturate" values="0" in="noise" result="gray" />
          <feBlend mode="multiply" in="SourceGraphic" in2="gray" />
        </filter>
        <clipPath id={clipId}>
          <rect x="7" y="7" width="186" height="136" />
        </clipPath>
      </defs>

      {/* Outer warm cream parchment margin matching generated storybook plates */}
      <rect x="0" y="0" width="200" height="150" fill={PARCHMENT} />

      <g clipPath={`url(#${clipId})`}>
        <g
          className={animated ? 'storybook-pan' : undefined}
          style={animated ? { animationDelay: animDelay } : undefined}
        >
          {/* Layered watercolor sky */}
          <rect x="0" y="0" width="200" height="150" fill={`url(#${gradId})`} />
          <ellipse cx={sunX} cy={sunY} rx="48" ry="20" fill={pal.wash} opacity="0.34" />

          {/* Soft golden storybook sun */}
          <circle cx={sunX} cy={sunY} r="18" fill={pal.sun} opacity="0.16" />
          <circle cx={sunX} cy={sunY} r="8.5" fill="#FDF7E3" opacity="0.92" stroke={INK_SOFT} strokeWidth="0.55" />

          {/* Drifting hand-sketched watercolor clouds */}
          <g
            className={animated ? 'storybook-drift' : undefined}
            style={animated ? { animationDelay: animDelay } : undefined}
            opacity="0.8"
          >
            <path
              d={`M${cloudX - 20},${30 + (hash % 6)} Q${cloudX - 10},${19 + (hash % 6)} ${cloudX},${23 + (hash % 6)} Q${cloudX + 12},${16 + (hash % 6)} ${cloudX + 24},${24 + (hash % 6)} Q${cloudX + 32},${26 + (hash % 6)} ${cloudX + 26},${32 + (hash % 6)} H${cloudX - 18} Z`}
              fill="#FFFDF7"
              stroke={INK_SOFT}
              strokeWidth="0.65"
            />
          </g>

          {/* Distant inked Andean mountain ridge with fine contour shading */}
          <path
            d={`M-8 148 L-8 ${90 + shiftA} L${34 + shiftB} ${60 + shiftA} L${72 + shiftA} ${78 + shiftB} L${116 + shiftB} ${52 + shiftA} L${156 - shiftA} ${76 + shiftB} L208 ${68 - shiftA} L208 148 Z`}
            fill={pal.farHill}
            opacity="0.84"
            stroke={INK_SOFT}
            strokeWidth="0.8"
            strokeLinejoin="round"
          />
          {/* Subtle hand-drawn ridge shadow hatching */}
          <path
            d={`M${34 + shiftB} ${60 + shiftA} L${24 + shiftB} 94 M${116 + shiftB} ${52 + shiftA} L${106 + shiftB} 92 M${116 + shiftB} ${52 + shiftA} L${124 + shiftB} 84`}
            fill="none"
            stroke={INK_SOFT}
            strokeWidth="0.55"
            opacity="0.45"
          />

          {/* Mid rolling hills */}
          <path
            d={`M-10 150 L-10 ${102 + shiftB} Q${46 - shiftA} ${82 + shiftB} ${102 + shiftB} ${99 + shiftA} T210 ${94 - shiftB} L210 150 Z`}
            fill={pal.midHill}
            opacity="0.92"
            stroke={INK}
            strokeWidth="0.85"
          />
          {/* Foreground terrain */}
          <path
            d={`M-10 150 L-10 ${118 - shiftA / 2} Q${64 + shiftA} ${106 + shiftB / 2} 138 ${120 + shiftA / 2} T210 114 L210 150 Z`}
            fill={pal.frontHill}
            stroke={INK}
            strokeWidth="0.95"
          />
          {/* Subtle sepia crosshatch along foreground slope */}
          <path
            d="M16 128 L24 123 M30 132 L38 127 M152 126 L160 121 M168 131 L176 126"
            stroke={INK}
            strokeWidth="0.55"
            opacity="0.28"
          />

          {/* Subject motif rendered in fine sepia ink + soft watercolor */}
          <g transform={flip ? 'translate(200,0) scale(-1,1)' : undefined}>
            {motif === 'agriculture' && (
              <g>
                <path d="M10 142 Q90 124 190 138 L190 148 L10 148 Z" fill="#CBB896" opacity="0.6" stroke={INK_SOFT} strokeWidth="0.6" />
                {[52, 82, 112, 142].map((x, idx) => (
                  <g
                    key={x}
                    className={animated ? 'storybook-sway' : undefined}
                    style={animated ? { animationDelay: `${idx * -0.9}s`, transformOrigin: `${x}px 134px` } : undefined}
                  >
                    <path
                      d={`M${x} 134 Q${x - 2} ${96 - idx * 2} ${x + (idx % 2 === 0 ? 3 : -3)} ${72 + (hash % 8)}`}
                      fill="none"
                      stroke="#4D6E41"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                    />
                    <path d={`M${x} 104 Q${x - 15} 94 ${x - 19} 102 Q${x - 10} 105 ${x} 104 Z`} fill={pal.leafA} stroke={INK} strokeWidth="0.8" />
                    <path d={`M${x} 93 Q${x + 15} 83 ${x + 19} 91 Q${x + 10} 95 ${x} 93 Z`} fill={pal.leafB} stroke={INK} strokeWidth="0.8" />
                    <ellipse cx={x + 3.5} cy={82} rx="4" ry="8.5" fill="#E5BA54" stroke={INK} strokeWidth="0.95" />
                    <path d={`M${x + 1} 78 H${x + 6} M${x + 1} 82 H${x + 6} M${x + 1} 86 H${x + 6}`} stroke={INK_SOFT} strokeWidth="0.55" />
                  </g>
                ))}
                <SketchGrass x={28} y={132} s={0.85} tint={pal.leafA} />
                <SketchStone x={166} y={130} s={0.8} />
              </g>
            )}

            {motif === 'water-sea' && (
              <g>
                <path d="M4 106 Q54 96 102 106 T196 104 L196 146 L4 146 Z" fill="#82B0BA" stroke={INK} strokeWidth="0.95" />
                <g className={animated ? 'storybook-drift' : undefined} style={animated ? { animationDelay: '-2s' } : undefined}>
                  <path d="M12 117 Q52 110 96 119 T188 115" fill="none" stroke="#EAF5F7" strokeWidth="1.4" opacity="0.8" strokeLinecap="round" />
                  <path d="M22 129 Q68 123 118 131 T186 127" fill="none" stroke="#CBE4E8" strokeWidth="1.1" opacity="0.7" strokeLinecap="round" />
                </g>
                <g className={animated ? 'storybook-sway' : undefined} style={animated ? { transformOrigin: '100px 104px' } : undefined}>
                  <path d="M70 98 Q100 107 132 96 L124 107 Q100 113 78 107 Z" fill="#A98258" stroke={INK} strokeWidth="1.05" />
                  <path d="M98 97 L98 66 L124 85 Z" fill="#FBF4E3" stroke={INK} strokeWidth="1" />
                  <path d="M98 66 L98 97" stroke={INK} strokeWidth="1.3" />
                  <circle cx="91" cy="91" r="3" fill="#D29E73" stroke={INK} strokeWidth="0.75" />
                  <path d="M87 98 Q91 93 95 98" fill={pal.accent} stroke={INK} strokeWidth="0.75" />
                </g>
                <SketchGrass x={22} y={136} s={0.75} tint={pal.leafA} />
              </g>
            )}

            {motif === 'volcano' && (
              <g>
                <path d="M36 134 L86 48 L114 48 L164 134 Z" fill="#9A8F82" stroke={INK} strokeWidth="1.1" strokeLinejoin="round" />
                <path d="M86 48 L102 134 L36 134 Z" fill="#7C7266" opacity="0.4" />
                <path d="M86 48 L114 48 L128 76 Q116 71 106 80 Q96 73 84 82 Q76 74 72 76 Z" fill="#FBF8F2" stroke={INK} strokeWidth="0.95" />
                <path d="M82 94 L72 118 M112 88 L128 118 M98 86 L95 120" fill="none" stroke={INK_SOFT} strokeWidth="0.65" opacity="0.55" />
                <g className={animated ? 'storybook-drift' : undefined} style={animated ? { animationDelay: '-1s' } : undefined}>
                  <path d="M92 46 Q84 31 99 24 Q113 20 119 33 Q108 38 108 46 Z" fill="#E8E4DA" stroke={INK_SOFT} strokeWidth="0.7" opacity="0.88" />
                </g>
                <SketchGrass x={34} y={133} s={0.9} tint={pal.leafA} />
                <SketchStone x={162} y={133} s={0.85} />
              </g>
            )}

            {motif === 'forest' && (
              <g>
                {[38, 68, 98, 128, 158].map((x, idx) => (
                  <g
                    key={x}
                    className={animated ? 'storybook-sway' : undefined}
                    style={animated ? { animationDelay: `${idx * -1.1}s`, transformOrigin: `${x}px 134px` } : undefined}
                  >
                    <path d={`M${x - 2.5} 134 L${x - 1.8} ${94 - (idx % 2) * 8} L${x + 1.8} ${94 - (idx % 2) * 8} L${x + 3} 134 Z`} fill="#987553" stroke={INK} strokeWidth="0.95" />
                    <path
                      d={`M${x - 14} ${86 - (idx % 2) * 8} Q${x - 18} ${72 - (idx % 2) * 8} ${x - 6} ${68 - (idx % 2) * 8} Q${x + 2} ${60 - (idx % 2) * 8} ${x + 10} ${68 - (idx % 2) * 8} Q${x + 18} ${72 - (idx % 2) * 8} ${x + 14} ${86 - (idx % 2) * 8} Q${x} ${94 - (idx % 2) * 8} ${x - 14} ${86 - (idx % 2) * 8} Z`}
                      fill={idx % 2 === 0 ? pal.leafA : pal.leafB}
                      stroke={INK}
                      strokeWidth="0.95"
                    />
                    <path d={`M${x - 6} ${76 - (idx % 2) * 8} Q${x} ${70 - (idx % 2) * 8} ${x + 6} ${76 - (idx % 2) * 8}`} fill="none" stroke="#DDE8C8" strokeWidth="0.9" opacity="0.6" />
                  </g>
                ))}
                <SketchGrass x={52} y={134} s={0.8} tint={pal.leafA} />
                <SketchGrass x={118} y={134} s={0.78} tint={pal.leafB} />
              </g>
            )}

            {motif === 'ceramics' && (
              <g>
                <ellipse cx="100" cy="126" rx="48" ry="8" fill="#D6C4A6" stroke={INK_SOFT} strokeWidth="0.7" />
                <path d="M76 62 H124 L118 76 C135 89 135 116 114 125 H86 C65 116 65 89 82 76 Z" fill="#CC845F" stroke={INK} strokeWidth="1.15" />
                <path d="M84 78 Q92 98 88 122" fill="none" stroke="#A65E3D" strokeWidth="1.5" opacity="0.5" />
                <ellipse cx="100" cy="62" rx="24" ry="5.5" fill="#A65E3D" stroke={INK} strokeWidth="1" />
                <path d="M74 95 L84 87 L94 95 L104 87 L114 95 L124 87" fill="none" stroke={PARCHMENT} strokeWidth="1.8" strokeLinejoin="round" />
                <path d="M78 106 H122" stroke="#6E3A24" strokeWidth="1.4" />
                <ellipse cx="52" cy="119" rx="11" ry="8" fill="#D99B72" stroke={INK} strokeWidth="0.95" />
                <SketchStone x={152} y={128} s={0.75} />
              </g>
            )}

            {motif === 'textile' && (
              <g>
                <rect x="44" y="48" width="112" height="78" rx="3" fill={PARCHMENT} stroke={INK} strokeWidth="1.25" />
                <path d="M40 48 H160 M40 126 H160" stroke="#7A5638" strokeWidth="3.2" strokeLinecap="round" />
                {[56, 69, 82, 95, 108].map((y, idx) => (
                  <rect
                    key={y}
                    x="51"
                    y={y}
                    width="98"
                    height="9"
                    fill={idx % 3 === 0 ? '#B57041' : idx % 3 === 1 ? '#577E8E' : '#9E5447'}
                    opacity="0.88"
                    stroke={INK_SOFT}
                    strokeWidth="0.45"
                  />
                ))}
                <path d="M58 74 L72 61 L86 74 L100 61 L114 74 L128 61 L142 74" fill="none" stroke={PARCHMENT} strokeWidth="1.6" />
                <path d="M58 100 L72 87 L86 100 L100 87 L114 100 L128 87 L142 100" fill="none" stroke="#F6DFA2" strokeWidth="1.6" />
              </g>
            )}

            {motif === 'inca-sun' && (
              <g>
                <g
                  transform="translate(100,66)"
                  className={animated ? 'storybook-sway' : undefined}
                  style={animated ? { transformOrigin: '100px 66px' } : undefined}
                >
                  {Array.from({ length: 12 }).map((_, i) => (
                    <polygon key={i} points="0,-29 -4,-16 4,-16" fill="#E3AA4C" stroke={INK} strokeWidth="0.7" transform={`rotate(${i * 30})`} />
                  ))}
                  <circle r="14" fill="#F0C764" stroke={INK} strokeWidth="1.15" />
                  <circle r="7.5" fill={PARCHMENT} stroke={INK_SOFT} strokeWidth="0.7" />
                </g>
                <path d="M40 132 L76 100 H124 L160 132 Z" fill="#C4B6A1" stroke={INK} strokeWidth="1.1" />
                <path d="M62 132 L88 100 M100 132 V100 M138 132 L112 100 M58 116 H142" stroke={INK_SOFT} strokeWidth="0.85" />
                <SketchGrass x={34} y={133} s={0.8} tint={pal.leafA} />
                <SketchGrass x={166} y={133} s={0.8} tint={pal.leafA} />
              </g>
            )}

            {motif === 'galapagos' && (
              <g>
                <path d="M4 110 Q54 103 114 112 T196 108 L196 146 L4 146 Z" fill="#6F9FAD" stroke={INK} strokeWidth="0.95" />
                <path d="M56 108 Q100 68 144 108 Z" fill="#7D9884" stroke={INK} strokeWidth="1.15" />
                <path d="M74 92 L100 80 L126 92 M88 106 V86 M112 106 V86" stroke={INK} strokeWidth="0.95" />
                <ellipse cx="150" cy="96" rx="10" ry="7" fill="#92AA94" stroke={INK} strokeWidth="1" />
                <circle cx="154" cy="94" r="1.2" fill={INK} />
                <rect x="68" y="106" width="10" height="12" rx="3.5" fill="#92AA94" stroke={INK} strokeWidth="0.95" />
                <rect x="116" y="106" width="10" height="12" rx="3.5" fill="#92AA94" stroke={INK} strokeWidth="0.95" />
              </g>
            )}

            {motif === 'trade-village' && (
              <g>
                {[54, 100, 146].map((x, idx) => (
                  <g key={x}>
                    <rect x={x - 17} y={96 - idx * 2} width="34" height="30" rx="1.5" fill="#E8DAC0" stroke={INK} strokeWidth="1" />
                    <path d={`M${x - 17} ${105 - idx * 2} H${x + 17}`} stroke={INK_SOFT} strokeWidth="0.55" opacity="0.6" />
                    <polygon points={`${x - 23},${96 - idx * 2} ${x},${74 - idx * 2} ${x + 23},${96 - idx * 2}`} fill={idx === 1 ? '#C69964' : '#B58957'} stroke={INK} strokeWidth="1.05" />
                    <rect x={x - 4.5} y={111 - idx * 2} width="9" height="15" fill="#6F513B" stroke={INK} strokeWidth="0.8" />
                  </g>
                ))}
                <SketchGrass x={26} y={131} s={0.8} tint={pal.leafA} />
                <SketchStone x={174} y={131} s={0.75} />
              </g>
            )}

            {motif === 'climate' && (
              <g>
                <rect x="92" y="46" width="16" height="54" rx="8" fill={PARCHMENT} stroke={INK} strokeWidth="1.2" />
                <circle cx="100" cy="108" r="14" fill="#C46B50" stroke={INK} strokeWidth="1.2" />
                <rect x="97" y="60" width="6" height="42" rx="3" fill="#C46B50" />
                <path d="M52 76 Q62 60 72 76 Q62 88 52 76 Z" fill="#6D98A8" stroke={INK} strokeWidth="0.95" />
                <path d="M130 78 Q140 59 149 78 Q140 91 130 78 Z" fill="#DFAA4D" stroke={INK} strokeWidth="0.95" />
              </g>
            )}

            {motif === 'people-census' && (
              <g>
                {[56, 85, 115, 144].map((x, idx) => (
                  <g
                    key={x}
                    className={animated ? 'storybook-breathe' : undefined}
                    style={animated ? { animationDelay: `${idx * -0.8}s`, transformOrigin: `${x}px 124px` } : undefined}
                  >
                    <circle cx={x} cy={76 + (idx % 2) * 3} r="8.5" fill={['#DCAD87', '#A46D43', '#CF9662', '#E3B88C'][idx]} stroke={INK} strokeWidth="1" />
                    <path d={`M${x - 12} 124 Q${x} 89 ${x + 12} 124 Z`} fill={['#B57041', '#577E8E', '#6B8B60', '#9E5447'][idx]} stroke={INK} strokeWidth="1" />
                  </g>
                ))}
              </g>
            )}

            {motif === 'protection' && (
              <g>
                <path d="M100 42 L138 56 V92 C138 110 119 124 100 132 C81 124 62 110 62 92 V56 Z" fill={PARCHMENT} stroke={INK} strokeWidth="1.25" />
                <path d="M100 58 C117 69 120 92 100 113 C80 92 83 69 100 58 Z" fill={pal.leafB} stroke={INK} strokeWidth="1" />
                <path d="M100 68 V107" stroke={PARCHMENT} strokeWidth="1.6" strokeLinecap="round" />
              </g>
            )}

            {motif === 'stones-archaeology' && (
              <g>
                <polygon points="100,48 126,95 112,124 88,124 74,95" fill="#7D7469" stroke={INK} strokeWidth="1.15" />
                <polygon points="100,52 111,92 100,118 89,92" fill="#A69C90" opacity="0.72" />
                <SketchStone x={46} y={124} s={0.9} />
                <SketchGrass x={156} y={129} s={0.85} tint={pal.leafA} />
              </g>
            )}

            {motif === 'health' && (
              <g>
                <rect x="64" y="48" width="72" height="72" rx="14" fill={PARCHMENT} stroke={INK} strokeWidth="1.25" />
                <rect x="92" y="62" width="16" height="44" rx="2.5" fill="#5D8051" stroke={INK} strokeWidth="0.9" />
                <rect x="78" y="76" width="44" height="16" rx="2.5" fill="#5D8051" stroke={INK} strokeWidth="0.9" />
              </g>
            )}

            {motif === 'recycling' && (
              <g>
                {[
                  { x: 56, c: '#577E8E' },
                  { x: 100, c: '#66875A' },
                  { x: 144, c: '#CE9244' },
                ].map((b) => (
                  <g key={b.x}>
                    <rect x={b.x - 16} y="68" width="32" height="52" rx="3" fill={b.c} stroke={INK} strokeWidth="1.05" />
                    <rect x={b.x - 19} y="60" width="38" height="9" rx="2.5" fill={b.c} stroke={INK} strokeWidth="1.05" />
                    <path d={`M${b.x - 7} 94 H${b.x + 7}`} stroke={PARCHMENT} strokeWidth="1.8" strokeLinecap="round" />
                  </g>
                ))}
              </g>
            )}

            {motif === 'general' && (
              <g>
                <circle cx="100" cy="84" r="28" fill={PARCHMENT} stroke={INK} strokeWidth="1.2" />
                <polygon points="100,62 106,84 100,106 94,84" fill={pal.accent} stroke={INK} strokeWidth="0.75" />
                <polygon points="78,84 100,78 122,84 100,90" fill={pal.sun} stroke={INK} strokeWidth="0.75" />
                <SketchGrass x={38} y={131} s={0.8} tint={pal.leafA} />
                <SketchStone x={162} y={131} s={0.8} />
              </g>
            )}
          </g>

          {/* Foreground framing storybook foliage branch */}
          <FoliageBranch
            side={branchSide}
            leafA={pal.leafA}
            leafB={pal.leafB}
            animated={animated}
            delay={animDelay}
          />

          {/* Subtle watercolor paper grain wash */}
          <rect x="0" y="0" width="200" height="150" fill={PARCHMENT} opacity="0.1" filter={`url(#${grainId})`} />
        </g>
      </g>

      {/* Delicate sepia ink rectangle border matching generated storybook plates */}
      <rect x="7" y="7" width="186" height="136" fill="none" stroke={INK} strokeWidth="1.05" opacity="0.85" />
    </svg>
  );
};

export const KeyConceptVisual: React.FC<KeyConceptVisualProps> = ({
  sceneId,
  conceptIndex,
  conceptText,
  className = 'w-full h-full object-contain',
  customSrc,
  overrideSrc,
  isFromGallery = false,
  isLoadingSlice = false,
}) => {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const key = `${sceneId}::${conceptIndex}`;
  const photoSrc = customSrc || KEY_CONCEPT_PHOTOS[key];
  const resolvedSrc = photoSrc ?? overrideSrc;

  if (resolvedSrc && failedSrc !== resolvedSrc) {
    if (isFromGallery && !photoSrc) {
      return (
        <div className="w-full h-full p-1 bg-[#F8F2E4]">
          <img
            src={resolvedSrc}
            alt={`Imagen de referencia: ${conceptText}`}
            referrerPolicy="no-referrer"
            onError={() => setFailedSrc(resolvedSrc)}
            className="w-full h-full object-cover ring-1 ring-[#3A2A1E]/70"
          />
        </div>
      );
    }

    return (
      <img
        src={resolvedSrc}
        alt={`Imagen de referencia: ${conceptText}`}
        referrerPolicy="no-referrer"
        onError={() => setFailedSrc(resolvedSrc)}
        className={`${className} bg-[#F8F2E4]`}
      />
    );
  }

  if (isLoadingSlice && !photoSrc) {
    return <div className="w-full h-full bg-[#F8F2E4]" />;
  }

  return (
    <KeyConceptArtworkSvg
      seedKey={key}
      conceptText={conceptText}
      className="w-full h-full"
      animated
    />
  );
};
