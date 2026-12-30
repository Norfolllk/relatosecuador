import React from 'react';
import {
  FRAGMENTS_PER_RELIC,
  FRAGMENTS_PER_SUBTOPIC,
  getSubtopicFragmentCount,
  RelicDefinition,
} from '../data/relicsData';

interface RelicArtworkProps {
  relic: RelicDefinition;
  fragments: number[]; // indices 0..24 collected (5 subtopics × 5 fragments)
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Renders a 25-fragment SVG relic illustration.
 * Each of the 5 iconic artifact parts fills proportionally across its 5 subtopic fragments,
 * surrounded by a crisp 25-segment radial ring where every earned fragment lights up.
 */
export const RelicArtwork: React.FC<RelicArtworkProps> = ({
  relic,
  fragments,
  size = 'md',
}) => {
  const count = Math.min(FRAGMENTS_PER_RELIC, fragments.length);
  const complete = count >= FRAGMENTS_PER_RELIC;
  const dim = '#D6D3D1';
  const c = relic.accentHex;
  const sizeCls =
    size === 'sm' ? 'w-14 h-14' : size === 'lg' ? 'w-28 h-28' : 'w-20 h-20';

  const partCount = (partIdx: number) => getSubtopicFragmentCount(fragments, partIdx);
  const hasAny = (partIdx: number) => partCount(partIdx) > 0;
  const segColor = (partIdx: number, activeFill: string) =>
    hasAny(partIdx) ? activeFill : dim;
  const segOp = (partIdx: number) => {
    const n = partCount(partIdx);
    if (n === 0) return 0.25;
    return 0.4 + (n / FRAGMENTS_PER_SUBTOPIC) * 0.6;
  };

  // 25 radial tick marks around the relic frame (r = 36)
  const ticks = Array.from({ length: FRAGMENTS_PER_RELIC }, (_, i) => {
    const angle = (i / FRAGMENTS_PER_RELIC) * Math.PI * 2 - Math.PI / 2;
    const x1 = 40 + Math.cos(angle) * 34;
    const y1 = 40 + Math.sin(angle) * 34;
    const x2 = 40 + Math.cos(angle) * 37.5;
    const y2 = 40 + Math.sin(angle) * 37.5;
    const earned = fragments.includes(i);
    return { i, x1, y1, x2, y2, earned };
  });

  return (
    <div
      className={`relative ${sizeCls} rounded-2xl border-2 flex items-center justify-center shrink-0 transition-all ${
        complete
          ? 'bg-gradient-to-br from-amber-50 via-white to-amber-100 border-amber-400 shadow-sm'
          : 'bg-stone-50 border-stone-200'
      }`}
    >
      <svg
        viewBox="0 0 80 80"
        className="w-full h-full p-1.5"
        aria-label={`${relic.relicName} (${count}/${FRAGMENTS_PER_RELIC} fragmentos)`}
      >
        {/* 25-Fragment Radial Progress Ring */}
        {ticks.map((t) => (
          <line
            key={t.i}
            x1={t.x1}
            y1={t.y1}
            x2={t.x2}
            y2={t.y2}
            stroke={complete ? '#F59E0B' : t.earned ? c : '#E7E5E4'}
            strokeWidth={complete ? '2.5' : t.earned ? '2.4' : '1.6'}
            strokeLinecap="round"
          />
        ))}

        {/* 5 Iconic Relic Segments (each represents 5 fragments) */}
        <g transform="translate(40 40) scale(0.8) translate(-40 -40)">
          {relic.icon === 'corn' && (
            <>
              <path d="M18 60 Q22 34 32 24 Q34 44 26 64 Z" fill={segColor(0, '#15803D')} opacity={segOp(0)} />
              <path d="M62 60 Q58 34 48 24 Q46 44 54 64 Z" fill={segColor(1, '#16A34A')} opacity={segOp(1)} />
              <ellipse cx="40" cy="40" rx="11" ry="20" fill={segColor(2, '#F59E0B')} opacity={segOp(2)} />
              <path d="M32 30h16M31 40h18M32 50h16" stroke={hasAny(3) ? '#92400E' : '#A8A29E'} strokeWidth="2.2" />
              <circle cx="40" cy="17" r="5.5" fill={segColor(4, '#FCD34D')} opacity={segOp(4)} />
            </>
          )}

          {relic.icon === 'spondylus' && (
            <>
              <circle cx="40" cy="42" r="21" fill={segColor(2, '#E11D48')} opacity={segOp(2)} />
              <path d="M40 12 L46 25 L34 25 Z" fill={segColor(0, '#F43F5E')} opacity={segOp(0)} />
              <path d="M15 28 L28 32 L22 40 Z M65 28 L52 32 L58 40 Z" fill={segColor(1, '#FB7185')} opacity={segOp(1)} />
              <path d="M22 52 Q40 66 58 52" stroke={segColor(3, '#9F1239')} strokeWidth="4" fill="none" opacity={segOp(3)} />
              <circle cx="40" cy="42" r="7" fill={segColor(4, '#FFF1F2')} opacity={segOp(4)} />
            </>
          )}

          {relic.icon === 'turtle' && (
            <>
              <ellipse cx="40" cy="40" rx="20" ry="24" fill={segColor(2, '#0284C7')} opacity={segOp(2)} />
              <path d="M28 28h24M24 40h32M28 52h24" stroke={segColor(0, '#E0F2FE')} strokeWidth="2.2" opacity={segOp(0)} />
              <circle cx="40" cy="12" r="6" fill={segColor(1, '#0F766E')} opacity={segOp(1)} />
              <path d="M12 34 L22 30 L20 44 Z M68 34 L58 30 L60 44 Z" fill={segColor(3, '#0D9488')} opacity={segOp(3)} />
              <path d="M18 68 Q40 60 62 68" stroke={segColor(4, '#38BDF8')} strokeWidth="3.5" fill="none" opacity={segOp(4)} />
            </>
          )}

          {relic.icon === 'sun' && (
            <>
              <polygon points="40,6 45,20 35,20" fill={segColor(0, '#EAB308')} opacity={segOp(0)} />
              <polygon points="74,40 60,45 60,35" fill={segColor(1, '#F59E0B')} opacity={segOp(1)} />
              <polygon points="40,74 45,60 35,60" fill={segColor(2, '#EAB308')} opacity={segOp(2)} />
              <polygon points="6,40 20,45 20,35" fill={segColor(3, '#F59E0B')} opacity={segOp(3)} />
              <circle cx="40" cy="40" r="16" fill={segColor(4, '#FACC15')} stroke={hasAny(4) ? '#A16207' : '#A8A29E'} strokeWidth="2.5" opacity={segOp(4)} />
            </>
          )}

          {relic.icon === 'quipu' && (
            <>
              <path d="M12 20 Q40 12 68 20" stroke={segColor(4, '#92400E')} strokeWidth="5" fill="none" opacity={segOp(4)} />
              <path d="M22 20 V58" stroke={segColor(0, '#DC2626')} strokeWidth="4" opacity={segOp(0)} />
              <circle cx="22" cy="42" r="4" fill={segColor(0, '#DC2626')} opacity={segOp(0)} />
              <path d="M34 20 V64" stroke={segColor(1, '#0284C7')} strokeWidth="4" opacity={segOp(1)} />
              <circle cx="34" cy="48" r="4" fill={segColor(1, '#0284C7')} opacity={segOp(1)} />
              <path d="M46 20 V54" stroke={segColor(2, '#15803D')} strokeWidth="4" opacity={segOp(2)} />
              <circle cx="46" cy="36" r="4" fill={segColor(2, '#15803D')} opacity={segOp(2)} />
              <path d="M58 20 V62" stroke={segColor(3, '#CA8A04')} strokeWidth="4" opacity={segOp(3)} />
              <circle cx="58" cy="50" r="4" fill={segColor(3, '#CA8A04')} opacity={segOp(3)} />
            </>
          )}

          {relic.icon === 'leaf' && (
            <>
              <path d="M40 12 Q64 20 62 46 Q42 64 18 52 Q16 26 40 12 Z" fill={segColor(1, '#16A34A')} opacity={segOp(1)} />
              <path d="M40 12 Q40 42 18 66" stroke={segColor(3, '#DCFCE7')} strokeWidth="3" fill="none" opacity={segOp(3)} />
              <path d="M38 28 L52 24" stroke={segColor(0, '#86EFAC')} strokeWidth="2.5" opacity={segOp(0)} />
              <path d="M33 40 L52 38" stroke={segColor(2, '#86EFAC')} strokeWidth="2.5" opacity={segOp(2)} />
              <circle cx="55" cy="18" r="6" fill={segColor(4, '#38BDF8')} opacity={segOp(4)} />
            </>
          )}

          {!['corn', 'spondylus', 'turtle', 'sun', 'quipu', 'leaf'].includes(relic.icon) && (
            <>
              <path d="M40 8 L58 22 L40 36 L22 22 Z" fill={segColor(0, c)} opacity={segOp(0)} />
              <path d="M68 28 L66 52 L44 44 L52 26 Z" fill={segColor(1, c)} opacity={segOp(1) * 0.92} />
              <path d="M58 64 L32 68 L36 46 L58 50 Z" fill={segColor(2, c)} opacity={segOp(2)} />
              <path d="M16 56 L12 30 L34 34 L30 56 Z" fill={segColor(3, c)} opacity={segOp(3) * 0.9} />
              <circle
                cx="40"
                cy="40"
                r="11"
                fill={segColor(4, '#F59E0B')}
                stroke={hasAny(4) ? '#78350F' : '#A8A29E'}
                strokeWidth="2.5"
                opacity={segOp(4)}
              />
            </>
          )}
        </g>
      </svg>
    </div>
  );
};
