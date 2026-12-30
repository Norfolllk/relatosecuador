import React from 'react';
import {
  BiomeLayer,
  ForegroundMotif,
  SCENE_ART_SPECS,
  SceneArtSpec,
  SkyTheme,
} from '../data/sceneArtSpecs';

interface SceneArtworkProps {
  illustrationKey: string;
  alt: string;
  className?: string;
  style?: React.CSSProperties;
  animated?: boolean;
}

const INK = '#2F2118';
const INK_SOFT = '#5C4332';
const INK_FAINT = '#846853';

const SKY_PALETTES: Record<SkyTheme, { top: string; mid: string; bottom: string; sun: string; wash: string }> = {
  dawn: { top: '#F7D29E', mid: '#FCE8C8', bottom: '#FFF6E4', sun: '#F59E0B', wash: '#FDBA74' },
  morning: { top: '#B9DDF2', mid: '#DFEFF9', bottom: '#FDF6E6', sun: '#FACC15', wash: '#BAE6FD' },
  noon: { top: '#A3D3EE', mid: '#D5ECF8', bottom: '#FAF3E3', sun: '#FDE047', wash: '#93C5FD' },
  golden: { top: '#F3CB82', mid: '#FAE5B8', bottom: '#FDF4DC', sun: '#EA580C', wash: '#FCD34D' },
  sunset: { top: '#E29B6B', mid: '#F1C198', bottom: '#FBE6CC', sun: '#EA580C', wash: '#FB923C' },
  dusk: { top: '#BFB0D1', mid: '#DFC2C0', bottom: '#F7DEC3', sun: '#F59E0B', wash: '#C084FC' },
  night: { top: '#2E3B4E', mid: '#445368', bottom: '#68798E', sun: '#FEF08A', wash: '#1E293B' },
  mist: { top: '#D2DCE2', mid: '#E6ECEC', bottom: '#F7F4EC', sun: '#FFFBEB', wash: '#CBD5E1' },
  rain: { top: '#8E9EAD', mid: '#C1CCD6', bottom: '#E5E9E4', sun: '#F1F5F9', wash: '#64748B' },
  volcanic: { top: '#B2A295', mid: '#D5C0AE', bottom: '#F4DCC2', sun: '#EA580C', wash: '#78716C' },
  glacial: { top: '#9ECEEA', mid: '#D4ECF9', bottom: '#FBF7EE', sun: '#FEF08A', wash: '#7DD3FC' },
  tropical: { top: '#B0E1CC', mid: '#D6EFE1', bottom: '#FAF4DD', sun: '#FACC15', wash: '#6EE7B7' },
};

/* Hand-sketched botanical, figure and architectural components in fine sepia ink + watercolor */
const GrassTuft = ({ x, y, scale = 1, tint = '#7C9B4D' }: { x: number; y: number; scale?: number; tint?: string }) => (
  <g transform={`translate(${x},${y}) scale(${scale})`}>
    <path
      d="M-12,0 Q-16,-14 -20,-18 M-6,0 Q-8,-18 -6,-24 M0,0 Q2,-20 6,-23 M7,0 Q13,-14 17,-17"
      fill="none"
      stroke={INK_SOFT}
      strokeWidth="1.3"
      strokeLinecap="round"
    />
    <path
      d="M-9,0 Q-4,-15 0,-18 Q5,-12 9,0 Z"
      fill={tint}
      opacity="0.72"
      stroke={INK}
      strokeWidth="1"
    />
  </g>
);

const StoneCluster = ({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) => (
  <g transform={`translate(${x},${y}) scale(${scale})`}>
    <path
      d="M-24,4 Q-20,-11 -5,-12 Q10,-13 18,3 Z"
      fill="#B7AA98"
      stroke={INK}
      strokeWidth="1.4"
    />
    <path d="M-14,-4 Q-4,-8 8,-2" fill="none" stroke={INK_SOFT} strokeWidth="0.9" />
    <path
      d="M8,5 Q14,-5 24,-3 Q30,0 28,6 Z"
      fill="#9F917F"
      stroke={INK}
      strokeWidth="1.3"
    />
  </g>
);

const StorybookTree = ({
  x,
  y,
  scale = 1,
  foliage = '#6F9C59',
  shade = '#537C41',
  variant = 'canopy',
}: {
  x: number;
  y: number;
  scale?: number;
  foliage?: string;
  shade?: string;
  variant?: 'canopy' | 'palm' | 'acacia';
}) => {
  if (variant === 'palm') {
    return (
      <g transform={`translate(${x},${y}) scale(${scale})`}>
        <g className="storybook-sway">
          <path
            d="M-5,0 Q-12,-58 6,-115 L14,-114 Q-1,-58 6,0 Z"
            fill="#A67C52"
            stroke={INK}
            strokeWidth="1.5"
          />
          <path d="M-2,-28 L5,-26 M-3,-55 L4,-53 M0,-84 L7,-82" stroke={INK_SOFT} strokeWidth="1" />
          <g transform="translate(10,-114)">
            <path d="M0,0 Q-34,-20 -58,4 Q-28,-2 0,3 Z" fill={foliage} stroke={INK} strokeWidth="1.4" />
            <path d="M0,0 Q-26,-36 -42,-28 Q-18,-18 0,0 Z" fill="#82AE67" stroke={INK} strokeWidth="1.4" />
            <path d="M0,0 Q18,-36 44,-22 Q20,-12 0,0 Z" fill={foliage} stroke={INK} strokeWidth="1.4" />
            <path d="M0,0 Q36,-14 58,12 Q28,-2 0,3 Z" fill={shade} stroke={INK} strokeWidth="1.4" />
            <path d="M0,0 Q-12,24 -22,38 Q-6,18 0,4 Z" fill={shade} stroke={INK} strokeWidth="1.3" />
          </g>
        </g>
      </g>
    );
  }
  if (variant === 'acacia') {
    return (
      <g transform={`translate(${x},${y}) scale(${scale})`}>
        <g className="storybook-sway">
          <path
            d="M-6,0 Q-4,-44 -2,-78 M2,0 Q4,-44 3,-76 M-2,-48 Q-24,-64 -38,-72 M2,-52 Q26,-66 42,-74"
            fill="none"
            stroke={INK}
            strokeWidth="5.2"
            strokeLinecap="round"
          />
          <path
            d="M-4,0 Q-2,-44 0,-78 M-2,-48 Q-24,-64 -38,-72 M2,-52 Q26,-66 42,-74"
            fill="none"
            stroke="#8B6342"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M-76,-72 Q-52,-94 -18,-86 Q6,-100 38,-86 Q68,-92 78,-70 Q44,-60 0,-64 Q-44,-60 -76,-72 Z"
            fill={foliage}
            stroke={INK}
            strokeWidth="1.6"
          />
          <path
            d="M-54,-69 Q-14,-62 56,-68 Q22,-58 -54,-69 Z"
            fill={shade}
            opacity="0.65"
          />
        </g>
      </g>
    );
  }
  return (
    <g transform={`translate(${x},${y}) scale(${scale})`}>
      <g className="storybook-sway">
        <path
          d="M-8,0 Q-5,-38 -4,-74 L7,-74 Q7,-38 11,0 Z"
          fill="#8D6443"
          stroke={INK}
          strokeWidth="1.5"
        />
        <path d="M-2,-60 L-22,-84 M3,-58 L24,-80" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
        <path d="M-1,-18 L-1,-46 M5,-12 L4,-36" stroke={INK_SOFT} strokeWidth="1.1" />
        {/* Organic scalloped canopy with shadow underside */}
        <path
          d="M-48,-76 C-56,-98 -32,-116 -12,-112 C-4,-130 28,-126 32,-106 C56,-104 60,-76 42,-64 C24,-54 -28,-54 -48,-76 Z"
          fill={foliage}
          stroke={INK}
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <path
          d="M-42,-74 C-24,-58 24,-58 40,-68 C22,-74 -16,-78 -42,-74 Z"
          fill={shade}
          opacity="0.55"
        />
        <path
          d="M-24,-96 Q-12,-104 0,-96 M14,-90 Q24,-96 34,-88"
          fill="none"
          stroke={INK_SOFT}
          strokeWidth="1.1"
          strokeLinecap="round"
        />
      </g>
    </g>
  );
};

const MaizeStalk = ({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) => (
  <g transform={`translate(${x},${y}) scale(${scale})`}>
    <g className="storybook-sway">
      <path d="M0,0 Q-3,-46 1,-98" fill="none" stroke={INK} strokeWidth="5.4" strokeLinecap="round" />
      <path d="M0,0 Q-3,-46 1,-98" fill="none" stroke="#85A54B" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M-1,-32 C-24,-44 -36,-34 -39,-20 C-22,-22 -8,-23 -1,-26 Z" fill="#89AC51" stroke={INK} strokeWidth="1.4" />
      <path d="M0,-52 C24,-64 36,-54 39,-38 C22,-40 8,-42 0,-46 Z" fill="#9DBE60" stroke={INK} strokeWidth="1.4" />
      <path d="M0,-72 C-22,-86 -34,-76 -35,-62 C-18,-62 -8,-64 0,-67 Z" fill="#89AC51" stroke={INK} strokeWidth="1.4" />
      <path d="M4,-66 Q16,-74 14,-54 Q10,-46 4,-50 Z" fill="#F3C64E" stroke={INK} strokeWidth="1.5" />
      <path d="M6,-62 L12,-60 M6,-57 L12,-55 M6,-52 L11,-50" stroke="#B45309" strokeWidth="0.9" />
      <path d="M1,-98 Q-8,-112 -14,-114 M1,-98 Q2,-115 3,-119 M1,-98 Q10,-110 15,-111" fill="none" stroke={INK_SOFT} strokeWidth="1.5" strokeLinecap="round" />
    </g>
  </g>
);

const ClayVessel = ({ x, y, color = '#C86D44', scale = 1, handles = true }: { x: number; y: number; color?: string; scale?: number; handles?: boolean }) => (
  <g transform={`translate(${x},${y}) scale(${scale})`}>
    <ellipse cx="0" cy="3" rx="26" ry="5.5" fill={INK} opacity="0.16" />
    <path
      d="M-16,-60 C-14,-48 -28,-38 -27,-20 C-26,-4 -14,2 0,2 C14,2 26,-4 27,-20 C28,-38 14,-48 16,-60 Z"
      fill={color}
      stroke={INK}
      strokeWidth="1.7"
    />
    {/* Shading hatching on right side of vessel */}
    <path
      d="M8,-44 C18,-36 22,-18 14,-4 C22,-8 25,-20 22,-32 Z"
      fill={INK}
      opacity="0.14"
    />
    <ellipse cx="0" cy="-60" rx="17" ry="5" fill="#73391E" stroke={INK} strokeWidth="1.6" />
    <ellipse cx="0" cy="-60" rx="12" ry="2.6" fill="#451F0F" />
    {handles && (
      <>
        <path d="M-24,-34 Q-38,-33 -35,-17 Q-31,-9 -22,-14" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />
        <path d="M-24,-34 Q-38,-33 -35,-17 Q-31,-9 -22,-14" fill="none" stroke={color} strokeWidth="2.6" strokeLinecap="round" />
        <path d="M24,-34 Q38,-33 35,-17 Q31,-9 22,-14" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />
        <path d="M24,-34 Q38,-33 35,-17 Q31,-9 22,-14" fill="none" stroke={color} strokeWidth="2.6" strokeLinecap="round" />
      </>
    )}
    <path d="M-21,-26 L-10,-18 L0,-26 L10,-18 L21,-26" fill="none" stroke="#FEF3C7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M-19,-34 Q0,-30 19,-34" fill="none" stroke={INK_SOFT} strokeWidth="1" />
  </g>
);

const ThatchedHut = ({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) => (
  <g transform={`translate(${x},${y}) scale(${scale})`}>
    <ellipse cx="0" cy="4" rx="54" ry="8" fill={INK} opacity="0.16" />
    {/* Bahareque cane walls */}
    <path d="M-40,-48 L40,-48 L43,0 L-43,0 Z" fill="#EADBC4" stroke={INK} strokeWidth="1.7" />
    <path d="M-28,-46 L-28,-2 M-18,-46 L-18,-2 M18,-46 L18,-2 M28,-46 L28,-2" stroke={INK_FAINT} strokeWidth="1" opacity="0.65" />
    <path d="M-12,0 L-12,-30 Q0,-38 12,-30 L12,0 Z" fill="#463222" stroke={INK} strokeWidth="1.6" />
    {/* Conical layered thatch roof */}
    <path
      d="M-58,-44 Q-24,-78 0,-102 Q24,-78 58,-44 Q42,-40 28,-44 Q14,-39 0,-44 Q-14,-39 -28,-44 Q-42,-40 -58,-44 Z"
      fill="#C99658"
      stroke={INK}
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <path
      d="M0,-102 Q24,-78 58,-44 Q32,-42 12,-46 Q8,-76 0,-102 Z"
      fill="#A97942"
      opacity="0.48"
    />
    <path
      d="M-36,-62 L0,-102 M-18,-54 L0,-102 M18,-54 L0,-102 M36,-62 L0,-102 M-42,-54 Q0,-48 42,-54"
      fill="none"
      stroke={INK_SOFT}
      strokeWidth="1.1"
    />
  </g>
);

const GuideFigure = ({
  x,
  y,
  shirt,
  hat = false,
  scale = 1,
}: {
  x: number;
  y: number;
  shirt: string;
  hat?: boolean;
  scale?: number;
}) => (
  <g transform={`translate(${x},${y}) scale(${scale})`}>
    <ellipse cx="0" cy="4" rx="19" ry="5.5" fill={INK} opacity="0.18" />
    {/* Legs with trousers and sandals */}
    <path d="M-10,-26 L-12,-3 Q-7,-1 -3,-3 L-2,-26 Z" fill="#63564B" stroke={INK} strokeWidth="1.5" />
    <path d="M2,-26 L3,-3 Q7,-1 12,-3 L10,-26 Z" fill="#55493F" stroke={INK} strokeWidth="1.5" />
    <ellipse cx="-8" cy="0" rx="6" ry="3" fill="#463222" stroke={INK} strokeWidth="1.3" />
    <ellipse cx="8" cy="0" rx="6" ry="3" fill="#463222" stroke={INK} strokeWidth="1.3" />
    {/* Arms */}
    <path d="M-16,-58 Q-24,-44 -19,-30" fill="none" stroke={INK} strokeWidth="6.5" strokeLinecap="round" />
    <path d="M-16,-58 Q-24,-44 -19,-30" fill="none" stroke={shirt} strokeWidth="4" strokeLinecap="round" />
    <path d="M16,-58 Q24,-44 19,-30" fill="none" stroke={INK} strokeWidth="6.5" strokeLinecap="round" />
    <path d="M16,-58 Q24,-44 19,-30" fill="none" stroke={shirt} strokeWidth="4" strokeLinecap="round" />
    <circle cx="-19" cy="-29" r="3.6" fill="#E3AD7D" stroke={INK} strokeWidth="1.2" />
    <circle cx="19" cy="-29" r="3.6" fill="#E3AD7D" stroke={INK} strokeWidth="1.2" />
    {/* Tunic / poncho with hand-drawn fold lines */}
    <path
      d="M-18,-62 Q0,-65 18,-62 L21,-32 Q0,-26 -21,-32 Z"
      fill={shirt}
      stroke={INK}
      strokeWidth="1.7"
      strokeLinejoin="round"
    />
    <path d="M-12,-41 L12,-41 M-14,-37 L14,-37" stroke="#FFFBEB" strokeWidth="1.4" opacity="0.7" />
    <path d="M-5,-58 L-7,-35 M6,-56 L8,-35" stroke={INK_SOFT} strokeWidth="0.9" opacity="0.55" />
    {/* Expressive head & hair */}
    <ellipse cx="0" cy="-76" rx="12.5" ry="13.5" fill="#E3AD7D" stroke={INK} strokeWidth="1.6" />
    <path d="M-13,-78 C-14,-93 14,-93 13,-78 C8,-83 -8,-83 -13,-78 Z" fill="#2A221E" stroke={INK} strokeWidth="1.3" />
    <circle cx="-4" cy="-76" r="1.4" fill={INK} />
    <circle cx="4" cy="-76" r="1.4" fill={INK} />
    <path d="M-3.5,-70 Q0,-67.5 3.5,-70" fill="none" stroke={INK} strokeWidth="1.3" strokeLinecap="round" />
    {hat && (
      <>
        <ellipse cx="0" cy="-87" rx="22" ry="5" fill="#F0E3C6" stroke={INK} strokeWidth="1.5" />
        <path d="M-11,-88 L-9,-100 Q0,-102 9,-100 L11,-88 Z" fill="#F0E3C6" stroke={INK} strokeWidth="1.5" />
        <path d="M-10,-90 Q0,-88 10,-90" fill="none" stroke="#9A3412" strokeWidth="2.2" />
      </>
    )}
  </g>
);

const WatercolorCloud = ({ x, y, scale = 1, opacity = 0.78 }: { x: number; y: number; scale?: number; opacity?: number }) => (
  <g transform={`translate(${x},${y}) scale(${scale})`} opacity={opacity}>
    <path
      d="M-55,10 C-58,2 -46,-8 -34,-5 C-28,-19 -4,-22 8,-10 C22,-20 44,-14 48,0 C60,1 62,14 48,16 L-44,16 C-56,16 -58,12 -55,10 Z"
      fill="#FFFDF7"
      stroke={INK_SOFT}
      strokeWidth="1.15"
    />
    <path d="M-38,12 Q0,16 42,12" fill="none" stroke={INK_FAINT} strokeWidth="0.9" opacity="0.55" />
  </g>
);

function renderBiomeBackdrop(biome: BiomeLayer, accent: string, secondary: string) {
  switch (biome) {
    case 'andes-volcanoes':
      return (
        <g>
          {/* Hazy far cordillera */}
          <path
            d="M0,305 L125,198 L260,275 L410,180 L555,270 L690,192 L800,255 L800,450 L0,450 Z"
            fill="#A89F91"
            opacity="0.46"
            stroke={INK_SOFT}
            strokeWidth="1.1"
          />
          {/* Chimborazo & Cotopaxi cones with light/shadow split + ink crosshatching */}
          <path d="M75,345 Q175,240 248,130 Q320,238 415,345 Z" fill="#C9B7A2" stroke={INK} strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M248,130 Q320,238 415,345 L242,345 L254,230 Z" fill="#9E8D7B" opacity="0.45" />
          <path d="M248,130 L264,210 L236,248 L214,300 M270,228 L315,285" fill="none" stroke={INK_SOFT} strokeWidth="1.1" />
          <path d="M206,184 Q228,158 248,130 Q268,158 290,184 Q272,175 256,192 Q242,176 226,188 Z" fill="#FFFDF8" stroke={INK} strokeWidth="1.35" />

          <path d="M385,350 Q488,244 565,146 Q645,244 745,350 Z" fill="#BDAC98" stroke={INK} strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M565,146 Q645,244 745,350 L570,350 L575,235 Z" fill="#968574" opacity="0.45" />
          <path d="M565,146 L584,228 L552,272 M604,235 L648,295" fill="none" stroke={INK_SOFT} strokeWidth="1.1" />
          <path d="M518,200 Q542,172 565,146 Q588,172 612,200 Q588,190 568,206 Q546,190 518,200 Z" fill="#FFFDF8" stroke={INK} strokeWidth="1.35" />

          {/* Rolling paramo & valley hills */}
          <path d="M0,322 Q200,282 410,324 T800,310 L800,450 L0,450 Z" fill="#9BB66A" stroke={INK} strokeWidth="1.6" />
          <path d="M0,362 Q280,334 540,366 T800,354 L800,450 L0,450 Z" fill={secondary} opacity="0.3" />
          <path d="M0,376 Q240,354 480,382 T800,368 L800,450 L0,450 Z" fill="#DEC696" stroke={INK_SOFT} strokeWidth="1.3" />
          <GrassTuft x={95} y={372} scale={0.9} />
          <GrassTuft x={705} y={365} scale={0.95} />
        </g>
      );
    case 'andes-valley':
      return (
        <g>
          <path d="M0,275 Q150,182 310,260 T620,230 L800,278 L800,450 L0,450 Z" fill="#B9B0A0" opacity="0.54" stroke={INK_SOFT} strokeWidth="1.3" />
          <path d="M0,308 Q220,236 430,295 T800,274 L800,450 L0,450 Z" fill="#99B56B" stroke={INK} strokeWidth="1.6" />
          <path d="M50,324 Q175,302 295,326 M455,308 Q595,286 748,312 M130,344 Q240,326 350,348" fill="none" stroke={INK_SOFT} strokeWidth="1.2" />
          <path d="M0,366 Q240,342 480,368 T800,362 L800,450 L0,450 Z" fill="#DEC798" stroke={INK} strokeWidth="1.5" />
          <StorybookTree x={85} y={325} scale={0.55} foliage="#739E5C" />
          <StorybookTree x={720} y={316} scale={0.58} foliage="#669051" />
          <StoneCluster x={645} y={395} scale={0.85} />
        </g>
      );
    case 'coast-ocean':
      return (
        <g>
          <path d="M0,248 L800,248 L800,450 L0,450 Z" fill="#84BCD6" stroke={INK} strokeWidth="1.5" />
          <path d="M0,275 Q160,262 320,275 T640,275 T800,275 L800,338 L0,338 Z" fill="#67A6C6" opacity="0.52" />
          {/* Gentle shimmer waves */}
          <path d="M62,268 Q96,262 132,268 M275,292 Q318,285 362,292 M538,270 Q584,264 628,270 M410,312 Q450,306 490,312" fill="none" stroke="#FFFDF7" strokeWidth="1.8" opacity="0.72" />
          {/* Distant coastal headland */}
          <path d="M560,250 Q645,212 735,232 L800,225 L800,250 Z" fill="#A9B58C" stroke={INK_SOFT} strokeWidth="1.3" />
          <path d="M0,352 Q240,324 480,362 Q650,388 800,348 L800,450 L0,450 Z" fill="#EAD5A2" stroke={INK} strokeWidth="1.7" />
          <path d="M0,384 Q240,356 520,388 L800,378 L800,450 L0,450 Z" fill="#DEC187" opacity="0.65" />
          <StorybookTree x={68} y={358} scale={0.62} variant="palm" />
          <GrassTuft x={720} y={388} scale={0.95} tint="#89A856" />
        </g>
      );
    case 'coast-river':
      return (
        <g>
          <path d="M0,268 Q180,216 380,262 T800,245 L800,450 L0,450 Z" fill="#A7BD77" stroke={INK_SOFT} strokeWidth="1.4" />
          <path d="M0,315 L800,315 L800,450 L0,450 Z" fill="#CAD298" stroke={INK} strokeWidth="1.5" />
          <path d="M350,272 C420,305 225,355 375,450 L575,450 C430,355 545,305 462,272 Z" fill="#81B4CC" stroke={INK} strokeWidth="1.7" />
          <path d="M395,295 C430,322 325,360 420,430" stroke="#FFFDF7" strokeWidth="2.4" fill="none" opacity="0.68" />
          <path d="M0,366 Q160,342 280,376 L250,450 L0,450 Z" fill={accent} opacity="0.16" />
          <StorybookTree x={78} y={325} scale={0.58} variant="palm" />
          <StorybookTree x={722} y={328} scale={0.6} foliage="#709D5A" />
          <GrassTuft x={160} y={395} scale={0.9} />
        </g>
      );
    case 'amazon-jungle':
      return (
        <g>
          <path d="M0,235 Q160,182 320,230 T640,212 L800,240 L800,450 L0,450 Z" fill="#7DA571" stroke={INK_SOFT} strokeWidth="1.3" />
          <path d="M0,276 Q120,244 240,276 T480,264 T720,276 L800,264 L800,450 L0,450 Z" fill="#639359" stroke={INK} strokeWidth="1.6" />
          {/* Soft mist ribbon over treetops */}
          <path d="M0,272 Q220,256 440,274 T800,268 L800,295 L0,295 Z" fill="#FFFDF7" opacity="0.22" />
          <path d="M90,335 Q400,312 800,355 L800,425 Q420,382 0,415 Z" fill="#78ACC4" stroke={INK} strokeWidth="1.7" />
          <path d="M160,356 Q340,346 520,364" fill="none" stroke="#FFFDF7" strokeWidth="1.8" opacity="0.58" />
          <path d="M0,384 Q240,355 520,390 L800,375 L800,450 L0,450 Z" fill="#A1B876" stroke={INK} strokeWidth="1.6" />
          <GrassTuft x={90} y={405} scale={1.1} tint="#5E8C4F" />
          <GrassTuft x={715} y={412} scale={1.0} tint="#5E8C4F" />
        </g>
      );
    case 'galapagos-islands':
      return (
        <g>
          <rect x="0" y="254" width="800" height="196" fill="#72ABC9" stroke={INK} strokeWidth="1.5" />
          <path d="M40,268 Q125,214 170,192 Q230,224 310,268 Z" fill="#9A8F82" stroke={INK} strokeWidth="1.7" />
          <path d="M170,192 Q230,224 310,268 L175,268 Z" fill="#7D7265" opacity="0.45" />
          <path d="M450,264 Q512,226 560,208 Q620,232 690,264 Z" fill="#ACA193" stroke={INK} strokeWidth="1.7" />
          <path d="M0,318 Q200,304 400,322 T800,316 M120,344 Q240,336 360,346" fill="none" stroke="#FFFDF7" strokeWidth="1.8" opacity="0.6" />
          <path d="M105,365 Q360,335 670,385 L800,395 L800,450 L95,450 Z" fill="#9B8E81" stroke={INK} strokeWidth="1.7" />
          <path d="M0,395 Q180,375 360,405 L360,450 L0,450 Z" fill="#EADBB9" stroke={INK} strokeWidth="1.5" />
          <StoneCluster x={690} y={405} scale={1.1} />
        </g>
      );
    case 'savanna':
      return (
        <g>
          <path d="M0,275 Q220,248 440,272 T800,262 L800,450 L0,450 Z" fill="#DFBE86" stroke={INK_SOFT} strokeWidth="1.4" />
          <path d="M0,320 L800,320 L800,450 L0,450 Z" fill="#D5AE72" stroke={INK} strokeWidth="1.6" />
          <path d="M0,365 Q280,340 560,370 L800,360 L800,450 L0,450 Z" fill="#C69B5D" stroke={INK} strokeWidth="1.5" />
          <StorybookTree x={645} y={326} scale={0.95} variant="acacia" foliage="#8BA560" />
          <GrassTuft x={125} y={395} scale={1.0} tint="#A99652" />
          <GrassTuft x={720} y={392} scale={0.95} tint="#A99652" />
        </g>
      );
    case 'stone-city':
      return (
        <g>
          <path d="M0,264 Q180,198 360,260 T720,210 L800,255 L800,450 L0,450 Z" fill="#A9B486" stroke={INK_SOFT} strokeWidth="1.4" />
          <path d="M0,324 L800,324 L800,450 L0,450 Z" fill="#D5C8B4" stroke={INK} strokeWidth="1.6" />
          <path d="M0,364 L800,364 L800,450 L0,450 Z" fill="#C4B69F" stroke={INK} strokeWidth="1.5" />
          <path d="M80,342 L720,342 M120,385 L680,385 M210,324 L210,342 M420,342 L420,364 M560,364 L560,385" stroke={INK_SOFT} strokeWidth="1.15" opacity="0.65" />
          <GrassTuft x={72} y={388} scale={0.85} />
          <GrassTuft x={732} y={382} scale={0.85} />
        </g>
      );
    case 'modern-city':
      return (
        <g>
          <path d="M0,275 Q220,215 440,265 L800,235 L800,450 L0,450 Z" fill="#B5C2CB" stroke={INK_SOFT} strokeWidth="1.3" />
          <g stroke={INK} strokeWidth="1.5">
            <rect x="45" y="210" width="52" height="145" fill="#C7CFD6" />
            <rect x="108" y="182" width="62" height="173" fill="#B1BCC6" />
            <rect x="182" y="236" width="46" height="119" fill="#CBD5DC" />
            <rect x="582" y="196" width="58" height="159" fill="#B1BCC6" />
            <rect x="652" y="220" width="68" height="135" fill="#C7CFD6" />
            <rect x="730" y="246" width="44" height="109" fill="#CBD5DC" />
          </g>
          {/* Sketchy watercolor window strokes */}
          <path d="M122,202 H155 M122,222 H155 M122,242 H155 M596,216 H626 M596,236 H626" stroke={INK_FAINT} strokeWidth="1.2" opacity="0.7" />
          <path d="M0,346 Q260,338 520,348 L800,344 L800,450 L0,450 Z" fill="#9BB56D" stroke={INK} strokeWidth="1.6" />
          <rect x="0" y="388" width="800" height="62" fill="#A8A29E" stroke={INK} strokeWidth="1.6" />
        </g>
      );
    case 'mangrove':
      return (
        <g>
          <path d="M0,265 L800,265 L800,450 L0,450 Z" fill="#77AFA7" stroke={INK_SOFT} strokeWidth="1.4" />
          <path d="M0,330 Q220,305 440,335 T800,320 L800,450 L0,450 Z" fill="#82B7CE" stroke={INK} strokeWidth="1.6" />
          <path d="M0,370 Q200,350 380,385 L380,450 L0,450 Z" fill="#85AA6A" stroke={INK} strokeWidth="1.6" />
          <path d="M510,380 Q650,355 800,375 L800,450 L510,450 Z" fill="#789F5E" stroke={INK} strokeWidth="1.6" />
          <StorybookTree x={85} y={370} scale={0.6} foliage="#669150" />
          <StorybookTree x={715} y={372} scale={0.6} foliage="#5D8748" />
        </g>
      );
    case 'petrified-valley':
      return (
        <g>
          <path d="M0,260 L190,210 L350,275 L540,205 L700,265 L800,235 L800,450 L0,450 Z" fill="#C9A882" stroke={INK_SOFT} strokeWidth="1.4" />
          <path d="M0,330 Q260,300 520,335 T800,325 L800,450 L0,450 Z" fill="#D9BD98" stroke={INK} strokeWidth="1.6" />
          <path d="M0,375 L800,375 L800,450 L0,450 Z" fill="#C2A178" stroke={INK} strokeWidth="1.5" />
          <StoneCluster x={125} y={392} scale={1.1} />
          <StoneCluster x={665} y={395} scale={1.0} />
        </g>
      );
    case 'high-plateau':
      return (
        <g>
          <path d="M0,255 Q200,210 420,250 T800,235 L800,450 L0,450 Z" fill="#C5B9A5" stroke={INK_SOFT} strokeWidth="1.4" />
          <path d="M0,315 Q260,295 520,315 L800,305 L800,450 L0,450 Z" fill="#DCC58E" stroke={INK} strokeWidth="1.6" />
          <path d="M0,358 L800,358 L800,450 L0,450 Z" fill="#A9B976" stroke={INK} strokeWidth="1.6" />
          <GrassTuft x={95} y={388} scale={0.95} />
          <GrassTuft x={705} y={388} scale={0.95} />
        </g>
      );
  }
}

function renderForegroundMotif(motif: ForegroundMotif, spec: SceneArtSpec) {
  switch (motif) {
    case 'hero-ecuador':
      return (
        <g>
          <path d="M365,365 L435,365 L420,210 L380,210 Z" fill="#E8DFCE" stroke={INK} strokeWidth="1.8" />
          <circle cx="400" cy="192" r="20" fill="#E4B343" stroke={INK} strokeWidth="1.8" />
          <ellipse cx="400" cy="192" rx="26" ry="7" fill="none" stroke={INK} strokeWidth="1.6" />
          <path d="M220,105 Q250,82 280,102 Q310,82 340,105 Q295,112 280,122 Q265,112 220,105 Z" fill="#3F332B" stroke={INK} strokeWidth="1.4" />
          <g transform="translate(135,375)">
            <ellipse cx="0" cy="-20" rx="42" ry="26" fill="#7C9052" stroke={INK} strokeWidth="1.8" />
            <circle cx="46" cy="-18" r="11" fill="#8EA862" stroke={INK} strokeWidth="1.5" />
          </g>
          <GuideFigure x={295} y={395} shirt="#C86D44" scale={0.95} />
          <GuideFigure x={505} y={395} shirt="#4B8B6E" hat scale={0.95} />
        </g>
      );

    case 'cover-seed-dawn':
      return (
        <g>
          <MaizeStalk x={155} y={405} scale={1.15} />
          <MaizeStalk x={240} y={410} scale={1.0} />
          <MaizeStalk x={645} y={405} scale={1.1} />
          <ellipse cx="400" cy="382" rx="96" ry="24" fill="#8C6440" stroke={INK} strokeWidth="1.7" />
          <ellipse cx="400" cy="356" rx="22" ry="30" fill="#F3C64E" stroke={INK} strokeWidth="1.8" />
          <path d="M400,326 Q375,274 340,295 Q365,330 400,326 Z" fill="#7CA154" stroke={INK} strokeWidth="1.6" />
          <path d="M400,326 Q430,268 465,290 Q435,330 400,326 Z" fill="#92B868" stroke={INK} strokeWidth="1.6" />
          <ClayVessel x={535} y={405} scale={0.9} color="#C86D44" />
          <GuideFigure x={312} y={396} shirt="#4B8B6E" scale={0.86} />
        </g>
      );

    case 'cover-coastal-cultures':
      return (
        <g>
          <StorybookTree x={85} y={365} scale={0.72} variant="palm" />
          <ThatchedHut x={180} y={372} scale={0.95} />
          <ClayVessel x={335} y={398} scale={1.05} color="#B84B39" />
          <ClayVessel x={465} y={398} scale={0.92} color="#8D5B3E" handles={false} />
          <g transform="translate(615,365)">
            <path d="M-24,-2 C-28,-32 -24,-84 0,-88 C24,-84 28,-32 24,-2 Z" fill="#D58E49" stroke={INK} strokeWidth="1.8" />
            <circle cx="-8" cy="-64" r="3" fill={INK} />
            <circle cx="8" cy="-64" r="3" fill={INK} />
            <path d="M-10,-48 Q0,-41 10,-48" stroke={INK} strokeWidth="1.8" fill="none" />
          </g>
        </g>
      );

    case 'cover-amazon-canopy':
      return (
        <g>
          <StorybookTree x={92} y={392} scale={1.15} foliage="#669856" shade="#4C783F" />
          <StorybookTree x={710} y={388} scale={1.2} foliage="#5B8C4D" shade="#416935" />
          <path d="M235,388 Q400,422 575,382 L545,358 L265,358 Z" fill="#9A6842" stroke={INK} strokeWidth="1.8" />
          <path d="M280,374 Q400,382 530,372" fill="none" stroke={INK_SOFT} strokeWidth="1.2" />
          <GuideFigure x={385} y={365} shirt="#4B8B6E" scale={0.92} />
          <g transform="translate(642,226)">
            <ellipse cx="0" cy="0" rx="18" ry="24" fill="#2F2824" stroke={INK} strokeWidth="1.6" />
            <ellipse cx="0" cy="-6" rx="9" ry="12" fill="#FDE68A" />
            <path d="M10,-14 Q45,-18 48,-2 Q25,6 10,0 Z" fill="#EA7B34" stroke={INK} strokeWidth="1.5" />
          </g>
        </g>
      );

    case 'cover-galapagos-arch':
      return (
        <g>
          <g transform="translate(260,385)">
            <ellipse cx="0" cy="-28" rx="64" ry="40" fill="#788E4F" stroke={INK} strokeWidth="1.9" />
            <path d="M-42,-28 L-12,-46 L18,-44 L44,-26 M-30,-10 L0,-24 L32,-12" fill="none" stroke={INK_SOFT} strokeWidth="1.4" />
            <path d="M58,-24 Q82,-30 92,-46" stroke="#8FA85E" strokeWidth="13" strokeLinecap="round" fill="none" />
            <circle cx="96" cy="-50" r="12" fill="#8FA85E" stroke={INK} strokeWidth="1.6" />
            <circle cx="100" cy="-52" r="2" fill={INK} />
          </g>
          <g transform="translate(565,380)">
            <ellipse cx="0" cy="-35" rx="22" ry="30" fill="#FCF9F2" stroke={INK} strokeWidth="1.7" />
            <path d="M-10,-48 L12,-58 L-4,-38 Z" fill="#8B7E72" stroke={INK} strokeWidth="1.5" />
            <path d="M-10,-4 L-16,12 M10,-4 L16,12" stroke="#3B82B6" strokeWidth="5.5" strokeLinecap="round" />
          </g>
        </g>
      );

    case 'cover-protected-shield':
      return (
        <g>
          <StorybookTree x={145} y={395} scale={1.05} foliage="#699A59" />
          <StorybookTree x={655} y={395} scale={1.05} foliage="#5D8C4D" />
          <path d="M400,145 L510,190 L490,320 Q445,380 400,400 Q355,380 310,320 L290,190 Z" fill="#F2F8F1" stroke={INK} strokeWidth="2.4" />
          <path d="M350,285 L400,210 L450,285 Z" fill="#63965B" stroke={INK} strokeWidth="1.8" />
          <circle cx="400" cy="315" r="24" fill="#468AB5" stroke={INK} strokeWidth="1.6" />
          <text x="400" y="321" textAnchor="middle" fill="#FFFFFF" fontSize="15" fontWeight="bold">20%</text>
          <GuideFigure x={235} y={395} shirt="#4B8B6E" hat scale={0.9} />
        </g>
      );

    case 'cover-real-alto':
      return (
        <g>
          <ThatchedHut x={165} y={358} scale={0.95} />
          <ThatchedHut x={400} y={335} scale={1.08} />
          <ThatchedHut x={635} y={358} scale={0.95} />
          <ellipse cx="400" cy="405" rx="220" ry="24" fill="#C9A26D" opacity="0.45" stroke={INK_SOFT} strokeWidth="1.4" />
          <path d="M375,405 Q400,375 425,405 Q400,425 375,405 Z" fill="#D15647" stroke={INK} strokeWidth="1.6" />
          <GuideFigure x={285} y={395} shirt="#C86D44" scale={0.85} />
          <GuideFigure x={520} y={395} shirt="#4B8B6E" scale={0.85} />
        </g>
      );

    case 'cover-six-ceramics':
      return (
        <g>
          <path d="M80,398 Q400,382 720,398 L720,422 L80,422 Z" fill="#D6C29C" stroke={INK_SOFT} strokeWidth="1.4" />
          <ClayVessel x={150} y={395} color="#B84B39" scale={0.95} />
          <ClayVessel x={305} y={388} color="#8D5B3E" scale={1.12} />
          <ClayVessel x={475} y={392} color="#C86D44" scale={1.02} handles={false} />
          <ClayVessel x={635} y={395} color="#574A43" scale={0.98} />
        </g>
      );

    case 'cover-loom-vicus':
      return (
        <g>
          <path d="M215,180 L445,180 L445,385 L215,385 Z" fill="none" stroke={INK} strokeWidth="8" strokeLinejoin="round" />
          <path d="M238,205 L422,205 L422,360 L238,360 Z" fill="#B84B39" stroke={INK} strokeWidth="1.6" />
          <path d="M238,255 L422,255" stroke="#E8BE4D" strokeWidth="18" />
          <path d="M238,305 L422,305" stroke="#468AB5" strokeWidth="18" />
          <path d="M255,255 L285,245 L315,255 L345,245 L375,255 L405,245" fill="none" stroke={INK} strokeWidth="1.5" />
          <circle cx="595" cy="275" r="54" fill="#E8BE4D" stroke={INK} strokeWidth="2.1" />
          <circle cx="595" cy="275" r="24" fill="#C86D44" stroke={INK} strokeWidth="1.6" />
        </g>
      );

    case 'cover-volcano-emergency':
      return (
        <g>
          <g transform="translate(530,320)">
            <path d="M-54,-44 C-54,-70 54,-70 54,-44 L58,42 C58,56 -58,56 -58,42 Z" fill="#C94C42" stroke={INK} strokeWidth="1.9" />
            <path d="M-24,-64 Q0,-86 24,-64" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />
            <rect x="-36" y="-12" width="72" height="48" rx="10" fill="#F4C7C3" stroke={INK} strokeWidth="1.5" />
            <path d="M-8,10 L8,10 M0,2 L0,18" stroke="#8C2A24" strokeWidth="4" strokeLinecap="round" />
          </g>
          <GuideFigure x={255} y={392} shirt="#468AB5" hat scale={1.06} />
          <GuideFigure x={355} y={395} shirt="#4B8B6E" scale={0.94} />
        </g>
      );

    case 'cover-six-commitments':
      return (
        <g>
          <circle cx="400" cy="275" r="95" fill="#639FC2" stroke={INK} strokeWidth="2" />
          <path d="M350,235 Q395,215 430,255 Q410,305 360,295 Z" fill="#7CA154" stroke={INK} strokeWidth="1.5" />
          <path d="M435,285 Q470,275 478,315 Q440,335 425,310 Z" fill="#8FB565" stroke={INK} strokeWidth="1.5" />
          <GuideFigure x={215} y={395} shirt="#4B8B6E" scale={1.05} />
          <GuideFigure x={585} y={395} shirt="#468AB5" scale={1.05} />
        </g>
      );

    case 'cover-tianguez-market':
      return (
        <g>
          <ThatchedHut x={165} y={358} scale={0.82} />
          <ThatchedHut x={635} y={358} scale={0.82} />
          <path d="M295,260 L505,260 L485,205 L315,205 Z" fill="#C85346" stroke={INK} strokeWidth="1.8" />
          <rect x="315" y="260" width="170" height="125" fill="#FBF2DF" stroke={INK} strokeWidth="1.6" />
          <ClayVessel x={255} y={392} scale={0.82} color="#B84B39" />
          <MaizeStalk x={545} y={395} scale={0.82} />
          <GuideFigure x={370} y={392} shirt="#4B8B6E" scale={0.92} />
          <GuideFigure x={450} y={392} shirt="#D58E49" hat scale={0.92} />
        </g>
      );

    case 'cover-census-culture':
      return (
        <g>
          <rect x="145" y="210" width="220" height="170" rx="14" fill="#FCF9F2" stroke={INK} strokeWidth="2" />
          <rect x="175" y="265" width="32" height="90" rx="4" fill="#D58E49" stroke={INK} strokeWidth="1.5" />
          <rect x="225" y="295" width="32" height="60" rx="4" fill="#4B8B6E" stroke={INK} strokeWidth="1.5" />
          <rect x="275" y="315" width="32" height="40" rx="4" fill="#468AB5" stroke={INK} strokeWidth="1.5" />
          <GuideFigure x={495} y={395} shirt="#4D423A" hat scale={1.05} />
          <GuideFigure x={580} y={395} shirt="#C85346" scale={1.05} />
          <GuideFigure x={665} y={395} shirt="#4B8B6E" hat scale={1.05} />
        </g>
      );

    case 'cover-planet-fever':
      return (
        <g>
          <circle cx="380" cy="275" r="88" fill="#5D9BBD" stroke="#C85346" strokeWidth="6" />
          <path d="M330,240 Q375,215 415,255 Q390,305 345,295 Z" fill="#82A858" stroke={INK} strokeWidth="1.6" />
          <rect x="530" y="185" width="24" height="150" rx="12" fill="#FCF9F2" stroke={INK} strokeWidth="2" />
          <rect x="536" y="220" width="12" height="110" rx="6" fill="#C94C42" />
          <circle cx="542" cy="340" r="22" fill="#C94C42" stroke={INK} strokeWidth="2" />
        </g>
      );

    case 'cover-capac-nan':
      return (
        <g>
          <path d="M300,450 Q355,345 370,245 L430,245 Q445,345 500,450 Z" fill="#D0C4B2" stroke={INK} strokeWidth="2" />
          <path d="M325,405 H475 M342,355 H458 M358,305 H442" stroke={INK_SOFT} strokeWidth="1.2" opacity="0.55" />
          <line x1="400" y1="245" x2="400" y2="450" stroke={INK_SOFT} strokeWidth="1.8" strokeDasharray="10 8" />
          <GuideFigure x={400} y={372} shirt="#D58E49" scale={1.02} />
          <circle cx="215" cy="220" r="40" fill="#F3C64E" stroke={INK} strokeWidth="1.9" />
          <path d="M215,168 V176 M215,264 V272 M163,220 H171 M259,220 H267" stroke={INK} strokeWidth="2" strokeLinecap="round" />
        </g>
      );

    case 'cover-crisis-incario':
      return (
        <g>
          <path d="M125,245 L335,245 L335,380 L125,380 Z" fill="#BEB19F" stroke={INK} strokeWidth="1.9" />
          <path d="M125,285 H335 M125,330 H335 M225,245 V380" stroke={INK_SOFT} strokeWidth="1.2" />
          <path d="M465,245 L675,245 L675,380 L465,380 Z" fill="#BEB19F" stroke={INK} strokeWidth="1.9" />
          <path d="M465,285 H675 M465,330 H675 M575,245 V380" stroke={INK_SOFT} strokeWidth="1.2" />
          <GuideFigure x={235} y={395} shirt="#B84B39" scale={1.06} />
          <GuideFigure x={565} y={395} shirt="#D58E49" scale={1.06} />
          <path d="M355,305 L445,305" stroke="#B84B39" strokeWidth="4" strokeDasharray="8 6" />
        </g>
      );

    case 'cover-ingapirca-stones':
      return (
        <g>
          <ellipse cx="400" cy="300" rx="190" ry="65" fill="#C9BC9E" stroke={INK} strokeWidth="2.2" />
          <rect x="210" y="240" width="380" height="75" rx="22" fill="#DFD1B4" stroke={INK} strokeWidth="2" />
          <polygon points="370,315 382,255 418,255 430,315" fill="#3D3026" stroke={INK} strokeWidth="1.6" />
        </g>
      );

    case 'cover-roots-mobility':
      return (
        <g>
          <path d="M120,385 Q400,320 680,385" fill="none" stroke={INK_SOFT} strokeWidth="4" strokeDasharray="10 8" />
          <GuideFigure x={190} y={395} shirt="#4B8B6E" scale={1.0} />
          <GuideFigure x={330} y={395} shirt="#C86D44" hat scale={1.0} />
          <GuideFigure x={470} y={395} shirt="#468AB5" scale={1.0} />
          <GuideFigure x={610} y={395} shirt="#D58E49" hat scale={1.0} />
        </g>
      );

    case 'cover-ecuador-climate':
      return (
        <g>
          <path d="M150,375 Q400,312 650,375 L650,425 L150,425 Z" fill="#82A858" stroke={INK} strokeWidth="1.7" />
          <StorybookTree x={145} y={392} scale={0.78} foliage="#5F914D" />
          <line x1="600" y1="365" x2="600" y2="215" stroke={INK} strokeWidth="5.2" />
          <g className="storybook-sway" style={{ transformOrigin: '600px 215px' }}>
            <path d="M600,215 L562,175 M600,215 L646,204 M600,215 L584,262" stroke={INK} strokeWidth="4" strokeLinecap="round" />
          </g>
          <path d="M210,295 L286,295 L278,376 L218,376 Z" fill="#4B8B6E" stroke={INK} strokeWidth="1.9" />
          <path d="M230,295 Q248,255 266,295" fill="none" stroke={INK} strokeWidth="3.2" />
          <GuideFigure x={410} y={392} shirt="#D58E49" hat scale={0.95} />
        </g>
      );

    case 'nomad-hunters':
      return (
        <g>
          <StorybookTree x={95} y={365} scale={0.78} foliage="#709B5A" />
          <path d="M145,368 Q210,275 280,368 Q212,374 145,368 Z" fill="#C9985A" stroke={INK} strokeWidth="1.9" />
          <path d="M210,275 L202,368" stroke={INK_SOFT} strokeWidth="1.2" />
          <ellipse cx="385" cy="376" rx="22" ry="8" fill="#5C4332" stroke={INK} strokeWidth="1.3" />
          <path d="M372,374 Q385,332 398,374 Z" fill="#EA7B34" stroke={INK} strokeWidth="1.4" />
          <path d="M379,374 Q385,348 391,374 Z" fill="#FACC15" />
          <GuideFigure x={495} y={388} shirt="#8D5B3E" scale={1.04} />
          <line x1="514" y1="336" x2="548" y2="265" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
          <g transform="translate(660,362)">
            <ellipse cx="0" cy="-10" rx="26" ry="14" fill="#A16B43" stroke={INK} strokeWidth="1.6" />
            <circle cx="24" cy="-22" r="9" fill="#A16B43" stroke={INK} strokeWidth="1.5" />
            <path d="M22,-30 L18,-42 M26,-30 L32,-42" stroke={INK} strokeWidth="1.6" />
            <path d="M-16,2 L-16,20 M14,2 L14,20" stroke={INK} strokeWidth="4" strokeLinecap="round" />
          </g>
        </g>
      );

    case 'women-planting-seeds':
      return (
        <g>
          <StorybookTree x={115} y={368} scale={0.75} foliage="#709D5A" />
          <GuideFigure x={290} y={388} shirt="#C86D44" scale={1.06} />
          <GuideFigure x={430} y={392} shirt="#4B8B6E" scale={0.98} />
          <ellipse cx="360" cy="408" rx="145" ry="16" fill="#9A714B" stroke={INK} strokeWidth="1.6" />
          <circle cx="340" cy="398" r="4.5" fill="#F3C64E" stroke={INK} strokeWidth="1.2" />
          <circle cx="365" cy="401" r="4.5" fill="#F3C64E" stroke={INK} strokeWidth="1.2" />
          <circle cx="390" cy="397" r="4.5" fill="#F3C64E" stroke={INK} strokeWidth="1.2" />
          <MaizeStalk x={565} y={400} scale={0.95} />
          <MaizeStalk x={635} y={402} scale={0.85} />
        </g>
      );

    case 'maize-harvest-tools':
      return (
        <g>
          <MaizeStalk x={165} y={400} scale={1.15} />
          <MaizeStalk x={235} y={402} scale={1.1} />
          <MaizeStalk x={305} y={400} scale={1.2} />
          <ClayVessel x={505} y={396} color="#C86D44" scale={1.05} />
          <ClayVessel x={615} y={400} color="#8D5B3E" scale={0.85} />
          <ellipse cx="418" cy="410" rx="45" ry="13" fill="#9C9084" stroke={INK} strokeWidth="1.6" />
          <StoneCluster x={695} y={406} scale={0.8} />
        </g>
      );

    case 'conuco-milpa-fields':
      return (
        <g>
          <path d="M75,305 Q215,286 355,305 L355,418 L75,418 Z" fill="#7EA672" stroke={INK} strokeWidth="1.6" opacity="0.88" />
          <StorybookTree x={132} y={348} scale={0.85} foliage="#5F914D" />
          <MaizeStalk x={225} y={402} scale={0.82} />
          <MaizeStalk x={285} y={402} scale={0.82} />
          <path d="M435,316 Q580,300 725,316 L725,418 L435,418 Z" fill="#C49664" stroke={INK} strokeWidth="1.6" opacity="0.84" />
          <MaizeStalk x={485} y={398} scale={0.95} />
          <MaizeStalk x={555} y={398} scale={0.95} />
          <MaizeStalk x={625} y={398} scale={0.95} />
          <MaizeStalk x={685} y={398} scale={0.95} />
        </g>
      );

    case 'river-migration':
      return (
        <g>
          <ThatchedHut x={210} y={365} scale={1.05} />
          <ThatchedHut x={570} y={365} scale={0.95} />
          <GuideFigure x={355} y={390} shirt="#468AB5" scale={1.0} />
          <MaizeStalk x={115} y={395} scale={0.9} />
          <ClayVessel x={460} y={395} color="#C86D44" scale={0.85} />
        </g>
      );

    case 'las-vegas-sumpa':
      return (
        <g>
          <path d="M90,382 Q220,350 360,385 L360,435 L90,435 Z" fill="#EAE2D2" stroke={INK} strokeWidth="1.7" />
          <circle cx="205" cy="390" r="13" fill="#CFC4B4" stroke={INK} strokeWidth="1.5" />
          <circle cx="245" cy="392" r="13" fill="#CFC4B4" stroke={INK} strokeWidth="1.5" />
          <ThatchedHut x={565} y={365} scale={1.0} />
          <StorybookTree x={680} y={362} scale={0.72} variant="palm" />
          <path d="M410,365 Q480,320 530,365" fill="none" stroke="#468AB5" strokeWidth="2.5" strokeDasharray="5 5" />
        </g>
      );

    case 'valdivia-venus-figurines':
      return (
        <g>
          <g transform="translate(220,382)">
            <path d="M-22,0 C-26,-35 -24,-86 0,-94 C24,-86 26,-35 22,0 Z" fill="#B84B39" stroke={INK} strokeWidth="1.9" />
            <circle cx="-8" cy="-72" r="3" fill="#FFFBEB" />
            <circle cx="8" cy="-72" r="3" fill="#FFFBEB" />
            <path d="M-12,-46 Q0,-42 12,-46" stroke="#FFFBEB" strokeWidth="1.5" fill="none" />
          </g>
          <ClayVessel x={410} y={395} color="#C86D44" scale={1.15} />
          <ClayVessel x={580} y={395} color="#B84B39" scale={1.0} handles={false} />
        </g>
      );

    case 'machalilla-chorrera-pots':
      return (
        <g>
          <ClayVessel x={225} y={388} color="#B84B39" scale={1.18} />
          <path d="M200,320 Q225,270 250,320" fill="none" stroke={INK} strokeWidth="5.5" strokeLinecap="round" />
          <ClayVessel x={515} y={390} color="#8D5B3E" scale={1.1} handles={false} />
          <circle cx="515" cy="340" r="14" fill="#FDE68A" stroke={INK} strokeWidth="1.5" />
        </g>
      );

    case 'yuca-cacao-guayusa':
      return (
        <g>
          <StorybookTree x={190} y={380} scale={0.95} foliage="#5F924E" />
          <ellipse cx="220" cy="350" rx="16" ry="9" fill="#D58E49" stroke={INK} strokeWidth="1.4" />
          <ellipse cx="182" cy="358" rx="16" ry="9" fill="#9A6842" stroke={INK} strokeWidth="1.4" />
          <GuideFigure x={400} y={392} shirt="#4B8B6E" scale={1.0} />
          <ClayVessel x={580} y={395} color="#4B8B6E" scale={0.95} />
        </g>
      );

    case 'guarani-world-forest':
      return (
        <g>
          <StorybookTree x={150} y={382} scale={1.05} foliage="#669654" />
          <StorybookTree x={650} y={382} scale={1.05} foliage="#578548" />
          <ThatchedHut x={355} y={375} scale={1.0} />
          <ClayVessel x={505} y={395} color="#C86D44" scale={0.95} />
        </g>
      );

    case 'domesticated-animals':
      return (
        <g>
          <g transform="translate(215,375)">
            <ellipse cx="0" cy="-24" rx="44" ry="22" fill="#FCF9F2" stroke={INK} strokeWidth="1.8" />
            <circle cx="-12" cy="-28" r="10" fill="#3E322A" />
            <circle cx="44" cy="-32" r="14" fill="#FCF9F2" stroke={INK} strokeWidth="1.8" />
            <path d="M-26,-6 V16 M22,-6 V16" stroke="#5C4332" strokeWidth="6" strokeLinecap="round" />
          </g>
          <g transform="translate(455,390)">
            <ellipse cx="0" cy="-16" rx="28" ry="16" fill="#F2B5C4" stroke={INK} strokeWidth="1.7" />
            <circle cx="28" cy="-18" r="10" fill="#F2B5C4" stroke={INK} strokeWidth="1.5" />
          </g>
          <GuideFigure x={610} y={395} shirt="#4B8B6E" scale={1.0} />
        </g>
      );

    case 'amazon-cordilleras':
      return (
        <g>
          <path d="M75,355 Q150,245 210,175 Q275,248 345,355 Z" fill="#639359" stroke={INK} strokeWidth="1.7" />
          <path d="M265,355 Q350,260 430,195 Q505,260 585,355 Z" fill="#7EA672" stroke={INK} strokeWidth="1.7" />
          <path d="M475,362 Q560,280 635,230 Q705,285 780,362 Z" fill="#6F9D5B" stroke={INK} strokeWidth="1.7" />
          <ThatchedHut x={645} y={395} scale={0.85} />
          <StorybookTree x={115} y={392} scale={0.75} foliage="#568346" />
        </g>
      );

    case 'amazon-three-rivers':
      return (
        <g>
          <path d="M120,250 C250,290 360,310 780,340" stroke="#79ADC5" strokeWidth="16" fill="none" />
          <path d="M80,340 C280,335 450,345 780,355" stroke="#8BC0D8" strokeWidth="20" fill="none" />
          <path d="M160,415 C320,385 520,375 780,365" stroke="#649DB8" strokeWidth="14" fill="none" />
          <ellipse cx="520" cy="312" rx="34" ry="22" fill="#649DB8" stroke={INK} strokeWidth="1.7" />
          <StorybookTree x={125} y={388} scale={0.82} foliage="#5D8C4D" />
        </g>
      );

    case 'oil-blocks-selva':
      return (
        <g>
          <StorybookTree x={140} y={382} scale={1.0} foliage="#669454" />
          <StorybookTree x={665} y={385} scale={0.95} foliage="#5C8A4B" />
          <path d="M332,375 L350,200 L400,200 L418,375 Z" fill="#5C5852" stroke={INK} strokeWidth="1.8" />
          <path d="M342,265 L408,265 M338,318 L412,318 M352,200 L398,375 M398,200 L352,375" stroke={INK} strokeWidth="1.5" />
          <line x1="250" y1="360" x2="640" y2="360" stroke={INK} strokeWidth="9" strokeLinecap="round" />
        </g>
      );

    case 'eight-amazon-peoples':
      return (
        <g>
          <GuideFigure x={170} y={392} shirt="#4B8B6E" scale={0.9} />
          <GuideFigure x={285} y={392} shirt="#D58E49" scale={0.9} />
          <GuideFigure x={400} y={392} shirt="#C85346" scale={0.9} />
          <GuideFigure x={515} y={392} shirt="#468AB5" scale={0.9} />
          <GuideFigure x={630} y={392} shirt="#E4B343" scale={0.9} />
          <path d="M150,285 Q400,242 650,285" fill="none" stroke={INK_SOFT} strokeWidth="3" strokeDasharray="10 8" />
        </g>
      );

    case 'galapagos-volcanoes':
      return (
        <g>
          <path d="M135,342 Q210,235 265,162 Q325,240 398,342 Z" fill="#8D8377" stroke={INK} strokeWidth="1.9" />
          <path d="M265,162 Q325,240 398,342 L268,342 Z" fill="#6F6559" opacity="0.4" />
          <path d="M250,162 Q270,118 298,138" stroke="#EA7B34" strokeWidth="7.5" fill="none" strokeLinecap="round" />
          <ellipse cx="560" cy="360" rx="60" ry="20" fill="#8BC0D8" stroke={INK} strokeWidth="1.9" />
          <circle cx="560" cy="358" r="14" fill="#649DB8" />
        </g>
      );

    case 'galapagos-tourism-crops':
      return (
        <g>
          <g className="storybook-breathe">
            <path d="M115,335 L295,335 L268,365 L142,365 Z" fill="#FCF9F2" stroke={INK} strokeWidth="1.9" />
            <rect x="175" y="305" width="75" height="30" rx="5" fill="#468AB5" stroke={INK} strokeWidth="1.6" />
          </g>
          <StorybookTree x={540} y={388} scale={0.78} foliage="#669454" />
          <circle cx="535" cy="312" r="4.5" fill="#C94C42" />
          <circle cx="556" cy="322" r="4.5" fill="#C94C42" />
          <GuideFigure x={645} y={392} shirt="#C86D44" hat scale={0.95} />
        </g>
      );

    case 'galapagos-law-protection':
      return (
        <g>
          <g transform="translate(260,335)">
            <ellipse cx="0" cy="0" rx="45" ry="28" fill="#6F9D5B" stroke={INK} strokeWidth="1.8" />
            <circle cx="52" cy="-5" r="12" fill="#82A858" stroke={INK} strokeWidth="1.5" />
          </g>
          <g transform="translate(525,325)">
            <path d="M-75,0 Q0,-28 75,0 Q0,24 -75,0 Z" fill="#7D8E9B" stroke={INK} strokeWidth="1.8" />
            <path d="M-15,-22 L5,-52 L22,-18 Z" fill="#627380" stroke={INK} strokeWidth="1.6" />
          </g>
          <circle cx="525" cy="325" r="85" fill="none" stroke="#4B8B6E" strokeWidth="4" strokeDasharray="12 8" />
        </g>
      );

    case 'galapagos-fishing-gear':
      return (
        <g>
          <g className="storybook-breathe">
            <path d="M190,340 Q330,365 460,340 L435,310 L215,310 Z" fill="#C9985A" stroke={INK} strokeWidth="1.8" />
            <line x1="360" y1="310" x2="540" y2="210" stroke={INK} strokeWidth="3.8" />
            <line x1="540" y1="210" x2="540" y2="380" stroke={INK_SOFT} strokeWidth="2" strokeDasharray="4 4" />
            <ellipse cx="540" cy="390" rx="22" ry="10" fill="#468AB5" stroke={INK} strokeWidth="1.5" />
            <GuideFigure x={295} y={320} shirt="#468AB5" hat scale={0.9} />
          </g>
        </g>
      );

    case 'mae-twenty-percent':
      return (
        <g>
          <rect x="200" y="185" width="400" height="190" rx="14" fill="#FCF9F2" stroke={INK} strokeWidth="2" />
          <rect x="230" y="255" width="80" height="80" rx="10" fill="#639359" stroke={INK} strokeWidth="1.6" />
          <rect x="330" y="255" width="240" height="80" rx="10" fill="#EAE2D2" stroke={INK_SOFT} strokeWidth="1.4" />
          <text x="270" y="302" textAnchor="middle" fill="#FFFFFF" fontSize="20" fontWeight="bold">20%</text>
          <text x="450" y="302" textAnchor="middle" fill={INK} fontSize="15" fontWeight="bold">Ecuador protegido</text>
        </g>
      );

    case 'ecological-reserves':
      return (
        <g>
          <StorybookTree x={215} y={392} scale={1.1} foliage="#5F924E" />
          <StorybookTree x={320} y={388} scale={1.25} foliage="#74A161" />
          <g transform="translate(530,368)">
            <ellipse cx="0" cy="-22" rx="45" ry="30" fill="#3E322A" stroke={INK} strokeWidth="1.8" />
            <circle cx="44" cy="-35" r="20" fill="#3E322A" stroke={INK} strokeWidth="1.6" />
            <circle cx="48" cy="-38" r="6" fill="none" stroke="#FDE68A" strokeWidth="2.8" />
          </g>
        </g>
      );

    case 'yasuni-sangay-parks':
      return (
        <g>
          <path d="M120,350 Q190,245 250,185 Q315,248 380,350 Z" fill="#9E9285" stroke={INK} strokeWidth="1.9" />
          <path d="M216,225 L250,185 L284,225 L264,218 L250,232 L236,218 Z" fill="#FFFDF8" stroke={INK} strokeWidth="1.3" />
          <StorybookTree x={555} y={388} scale={1.15} foliage="#679655" />
          <StorybookTree x={655} y={392} scale={0.98} foliage="#588749" />
          <MaizeStalk x={430} y={395} scale={0.9} />
        </g>
      );

    case 'condor-darwin-station':
      return (
        <g>
          <rect x="145" y="210" width="90" height="55" fill="#F3C64E" stroke={INK} strokeWidth="1.8" />
          <rect x="145" y="238" width="90" height="14" fill="#468AB5" />
          <rect x="145" y="252" width="90" height="13" fill="#C94C42" />
          <rect x="275" y="210" width="90" height="55" fill="#C94C42" stroke={INK} strokeWidth="1.8" />
          <rect x="305" y="210" width="30" height="55" fill="#FCF9F2" />
          <rect x="465" y="275" width="210" height="100" rx="10" fill="#FCF9F2" stroke={INK} strokeWidth="2" />
          <circle cx="570" cy="325" r="24" fill="#649DB8" stroke={INK} strokeWidth="1.6" />
        </g>
      );

    case 'sedentary-village':
      return (
        <g>
          <ThatchedHut x={180} y={370} scale={1.0} />
          <ThatchedHut x={390} y={360} scale={1.12} />
          <ThatchedHut x={600} y={370} scale={0.95} />
          <MaizeStalk x={285} y={395} scale={0.9} />
          <MaizeStalk x={505} y={395} scale={0.9} />
        </g>
      );

    case 'andes-currents-map':
      return (
        <g>
          <path d="M350,150 L460,150 L430,400 L330,400 Z" fill="#BEB19F" stroke={INK} strokeWidth="1.8" />
          <path d="M130,360 Q220,270 290,220" stroke="#468AB5" strokeWidth="8" fill="none" strokeDasharray="10 6" />
          <path d="M160,160 Q250,210 300,255" stroke="#EA7B34" strokeWidth="8" fill="none" strokeDasharray="10 6" />
          <path d="M510,270 Q620,270 720,295" stroke="#79ADC5" strokeWidth="10" fill="none" />
        </g>
      );

    case 'metate-maize-pits':
      return (
        <g>
          <ellipse cx="260" cy="370" rx="95" ry="30" fill="#9E9285" stroke={INK} strokeWidth="1.8" />
          <rect x="210" y="345" width="90" height="22" rx="11" fill="#D5C8B4" stroke={INK} strokeWidth="1.6" />
          <MaizeStalk x={430} y={390} scale={1.08} />
          <ellipse cx="600" cy="385" rx="68" ry="22" fill="#7A5236" stroke={INK} strokeWidth="2" />
          <circle cx="585" cy="385" r="7" fill="#F3C64E" stroke={INK} strokeWidth="1.2" />
          <circle cx="605" cy="387" r="7" fill="#F3C64E" stroke={INK} strokeWidth="1.2" />
          <circle cx="622" cy="383" r="7" fill="#F3C64E" stroke={INK} strokeWidth="1.2" />
        </g>
      );

    case 'spondylus-cacao-barter':
      return (
        <g>
          <g transform="translate(260,335)">
            <path d="M-55,10 Q0,-45 55,10 Q0,45 -55,10 Z" fill="#C94C42" stroke={INK} strokeWidth="2" />
            <path d="M-28,6 L0,-26 M-12,12 L0,-26 M12,12 L0,-26 M28,6 L0,-26" stroke="#FDE68A" strokeWidth="1.5" />
          </g>
          <path d="M350,335 L450,335" stroke={INK_SOFT} strokeWidth="4" strokeDasharray="10 6" />
          <g transform="translate(555,335)">
            <ellipse cx="0" cy="0" rx="46" ry="26" fill="#9A6842" stroke={INK} strokeWidth="2" />
            <line x1="-32" y1="0" x2="32" y2="0" stroke="#E8BE4D" strokeWidth="2" />
          </g>
        </g>
      );

    case 'basket-clay-fire':
      return (
        <g>
          <path d="M175,305 L285,305 L275,385 L185,385 Z" fill="#D59A4B" stroke={INK} strokeWidth="2" />
          <line x1="178" y1="335" x2="282" y2="335" stroke={INK_SOFT} strokeWidth="1.6" />
          <line x1="181" y1="360" x2="279" y2="360" stroke={INK_SOFT} strokeWidth="1.6" />
          <path d="M475,380 Q510,275 545,380 Z" fill="#EA7B34" stroke={INK} strokeWidth="1.6" />
          <path d="M490,380 Q510,305 530,380 Z" fill="#F3C64E" />
          <ClayVessel x={630} y={395} color="#C86D44" scale={1.0} />
        </g>
      );

    case 'kiln-burnish-stone':
      return (
        <g>
          {/* Adobe closed kiln with glowing hearth & curling smoke */}
          <path d="M165,388 Q180,235 280,228 Q380,235 395,388 Z" fill="#B59B7E" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
          <path d="M205,275 Q280,265 355,275 M185,320 Q280,312 375,320" fill="none" stroke={INK_SOFT} strokeWidth="1.2" opacity="0.7" />
          <path d="M242,388 L242,322 Q280,295 318,322 L318,388 Z" fill="#462819" stroke={INK} strokeWidth="1.8" />
          <path d="M256,386 Q270,335 282,354 Q295,328 306,386 Z" fill="#EA7B34" stroke={INK} strokeWidth="1.2" />
          <path d="M266,386 Q280,350 294,386 Z" fill="#FDE047" />
          <path d="M275,222 Q265,195 284,174 Q300,154 282,130" fill="none" stroke={INK_FAINT} strokeWidth="2.4" strokeLinecap="round" opacity="0.65" />
          <path d="M294,224 Q310,198 295,176" fill="none" stroke={INK_FAINT} strokeWidth="1.8" strokeLinecap="round" opacity="0.5" />
          {/* Woven mat, polished dark vessel & quartz burnishing pebble */}
          <ellipse cx="565" cy="398" rx="78" ry="13" fill="#D5A664" stroke={INK} strokeWidth="1.5" />
          <ClayVessel x={555} y={394} color="#3B312B" scale={1.18} />
          <path d="M538,348 Q544,368 548,380" fill="none" stroke="#FFFBEB" strokeWidth="2.4" strokeLinecap="round" opacity="0.7" />
          <ellipse cx="628" cy="382" rx="18" ry="12" fill="#EDE4D5" stroke={INK} strokeWidth="1.6" />
          <path d="M618,378 Q626,373 635,377" fill="none" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" />
          <GuideFigure x={455} y={394} shirt="#468AB5" scale={0.98} />
          <GrassTuft x={125} y={400} scale={0.9} />
          <StoneCluster x={685} y={402} scale={0.85} />
        </g>
      );

    case 'coastal-clay-styles':
      return (
        <g>
          <ClayVessel x={190} y={390} color="#B84B39" scale={1.0} />
          <ClayVessel x={400} y={385} color="#C86D44" scale={1.15} />
          <ClayVessel x={610} y={390} color="#8D5B3E" scale={1.0} handles={false} />
        </g>
      );

    case 'sierra-amazon-ceramics':
      return (
        <g>
          <ClayVessel x={180} y={385} color="#DFD4C4" scale={1.05} />
          <ClayVessel x={400} y={380} color="#C86D44" scale={1.15} />
          <ClayVessel x={620} y={390} color="#574A43" scale={1.0} handles={false} />
        </g>
      );

    case 'craft-specialization':
      return (
        <g>
          <ClayVessel x={180} y={395} color="#C86D44" scale={0.95} />
          <GuideFigure x={295} y={395} shirt="#D58E49" scale={1.0} />
          <GuideFigure x={435} y={395} shirt="#B84B39" hat scale={1.0} />
          <MaizeStalk x={565} y={395} scale={0.95} />
          <GuideFigure x={665} y={395} shirt="#4B8B6E" scale={1.0} />
        </g>
      );

    case 'quito-pujili-potters':
      return (
        <g>
          <ThatchedHut x={185} y={368} scale={1.05} />
          {/* Wooden barter table with Spondylus shell & clay figurines of Pujilí */}
          <path d="M315,358 L480,358 L488,395 L308,395 Z" fill="#C49A6C" stroke={INK} strokeWidth="1.7" />
          <path d="M332,358 L332,395 M465,358 L465,395" stroke={INK_SOFT} strokeWidth="1.3" />
          <ClayVessel x={355} y={358} color="#C86D44" scale={0.82} />
          <ClayVessel x={420} y={358} color="#D58E49" scale={0.68} />
          <path d="M452,354 Q465,335 478,354 Q465,364 452,354 Z" fill="#C94C42" stroke={INK} strokeWidth="1.4" />
          <GuideFigure x={545} y={395} shirt="#B84B39" scale={1.0} />
          <GuideFigure x={640} y={395} shirt="#468AB5" hat scale={1.02} />
          <GrassTuft x={95} y={398} scale={0.9} />
          <StoneCluster x={715} y={402} scale={0.8} />
        </g>
      );

    case 'textile-cloak-feather':
      return (
        <g>
          {/* Wooden Andean frame loom with stretched warp threads & woven tunic */}
          <path d="M180,388 L195,180 L415,180 L430,388" fill="none" stroke={INK} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M180,388 L195,180 L415,180 L430,388" fill="none" stroke="#9A6842" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="175" y1="210" x2="435" y2="210" stroke={INK} strokeWidth="5" strokeLinecap="round" />
          <line x1="172" y1="365" x2="438" y2="365" stroke={INK} strokeWidth="5" strokeLinecap="round" />
          <path d="M225,212 L225,362 M245,212 L245,362 M365,212 L365,362 M385,212 L385,362" stroke="#EDE2CC" strokeWidth="2.2" />
          <path d="M218,225 L392,225 L402,355 L208,355 Z" fill="#B84B39" stroke={INK} strokeWidth="1.8" />
          <path d="M214,265 L396,265" stroke="#F3C64E" strokeWidth="12" />
          <path d="M211,298 L399,298" stroke="#468AB5" strokeWidth="12" />
          <path d="M225,282 L245,270 L265,282 L285,270 L305,282 L325,270 L345,282 L365,270 L385,282" fill="none" stroke="#FFFBEB" strokeWidth="2" />
          {/* Ceremonial gourd with bright macaw feathers & Sisa admiring */}
          <ClayVessel x={500} y={392} color="#8D5B3E" scale={0.85} handles={false} />
          <path d="M492,340 Q470,275 480,252 Q495,275 500,340 Z" fill="#4B8B6E" stroke={INK} strokeWidth="1.4" />
          <path d="M500,340 Q502,265 512,240 Q522,270 508,340 Z" fill="#EA7B34" stroke={INK} strokeWidth="1.4" />
          <path d="M506,340 Q530,280 536,260 Q526,292 512,340 Z" fill="#468AB5" stroke={INK} strokeWidth="1.4" />
          <GuideFigure x={615} y={394} shirt="#B84B39" scale={1.04} />
          <GrassTuft x={125} y={400} scale={0.85} />
        </g>
      );

    case 'plant-animal-fibers':
      return (
        <g>
          {/* Cotton plant with open fluffy bolls on left */}
          <path d="M185,395 Q182,320 198,255 M188,335 Q150,305 145,280 M192,300 Q235,285 245,260" fill="none" stroke={INK} strokeWidth="4.2" strokeLinecap="round" />
          <path d="M185,395 Q182,320 198,255 M188,335 Q150,305 145,280 M192,300 Q235,285 245,260" fill="none" stroke="#639359" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M170,350 C142,340 132,360 156,368 Z" fill="#7CA154" stroke={INK} strokeWidth="1.3" />
          <path d="M204,330 C235,318 242,338 214,348 Z" fill="#7CA154" stroke={INK} strokeWidth="1.3" />
          <g transform="translate(145,275)">
            <circle cx="-8" cy="0" r="14" fill="#FCF9F2" stroke={INK} strokeWidth="1.5" />
            <circle cx="8" cy="-4" r="13" fill="#FCF9F2" stroke={INK} strokeWidth="1.5" />
            <circle cx="0" cy="8" r="12" fill="#FCF9F2" stroke={INK} strokeWidth="1.5" />
          </g>
          <g transform="translate(245,256)">
            <circle cx="-7" cy="0" r="13" fill="#FCF9F2" stroke={INK} strokeWidth="1.5" />
            <circle cx="8" cy="2" r="12" fill="#FCF9F2" stroke={INK} strokeWidth="1.5" />
            <circle cx="0" cy="-9" r="11" fill="#FCF9F2" stroke={INK} strokeWidth="1.5" />
          </g>
          {/* Killa holding wooden drop spindle (piruro) */}
          <GuideFigure x={385} y={395} shirt="#468AB5" scale={1.04} />
          <line x1="418" y1="335" x2="418" y2="378" stroke={INK} strokeWidth="2.2" />
          <ellipse cx="418" cy="368" rx="9" ry="4" fill="#C86D44" stroke={INK} strokeWidth="1.3" />
          {/* Hand-inked Andean llama with braided ear tassels on right */}
          <g transform="translate(575,382)">
            <ellipse cx="0" cy="14" rx="46" ry="7" fill={INK} opacity="0.15" />
            <path d="M-28,-12 L-30,12 M-18,-10 L-18,12 M18,-10 L18,12 M28,-12 L30,12" stroke={INK} strokeWidth="5.5" strokeLinecap="round" />
            <path d="M-28,-12 L-30,12 M-18,-10 L-18,12 M18,-10 L18,12 M28,-12 L30,12" stroke="#D9CEBC" strokeWidth="3" strokeLinecap="round" />
            <path d="M-42,-28 C-46,-46 -22,-54 6,-52 C24,-51 32,-42 30,-22 C28,-8 -34,-6 -42,-28 Z" fill="#F4EDE0" stroke={INK} strokeWidth="1.8" />
            <path d="M22,-40 Q26,-78 24,-96 L38,-96 Q40,-72 34,-34 Z" fill="#F4EDE0" stroke={INK} strokeWidth="1.7" />
            <ellipse cx="35" cy="-98" rx="14" ry="10" fill="#F4EDE0" stroke={INK} strokeWidth="1.6" />
            <path d="M24,-106 L20,-122 L30,-108 M36,-106 L40,-122 L44,-106" fill="#F4EDE0" stroke={INK} strokeWidth="1.4" />
            <circle cx="38" cy="-100" r="1.8" fill={INK} />
            <circle cx="22" cy="-112" r="3" fill="#C94C42" />
            <circle cx="42" cy="-112" r="3" fill="#C94C42" />
          </g>
          <GrassTuft x={485} y={400} scale={0.95} />
        </g>
      );

    case 'vicus-peru-gold':
      return (
        <g>
          {/* Desert oasis hill + Vicús negative-painted vessel + embossed gold sun pectoral */}
          <StorybookTree x={140} y={388} scale={0.78} variant="acacia" foliage="#7C9B4D" />
          <ClayVessel x={245} y={392} color="#52463E" scale={1.12} handles={false} />
          <path d="M228,354 L262,354 M224,366 L266,366" stroke="#EADBC4" strokeWidth="2.5" strokeDasharray="5 4" />
          {/* Ceremonial gold Vicús sun mask on reed stand */}
          <rect x="440" y="340" width="150" height="54" rx="6" fill="#A97942" stroke={INK} strokeWidth="1.7" />
          <circle cx="515" cy="272" r="64" fill="#F3C64E" stroke={INK} strokeWidth="2.2" />
          <circle cx="515" cy="272" r="46" fill="#E4A832" stroke={INK} strokeWidth="1.4" strokeDasharray="5 4" />
          <path d="M488,262 Q496,256 504,262 M526,262 Q534,256 542,262" fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M510,270 L515,282 L520,270" fill="none" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M500,292 Q515,299 530,292" fill="none" stroke={INK} strokeWidth="2" />
          <circle cx="485" cy="328" r="7" fill="#FDE047" stroke={INK} strokeWidth="1.3" />
          <circle cx="515" cy="332" r="7" fill="#FDE047" stroke={INK} strokeWidth="1.3" />
          <circle cx="545" cy="328" r="7" fill="#FDE047" stroke={INK} strokeWidth="1.3" />
          <GuideFigure x={645} y={394} shirt="#D58E49" hat scale={1.0} />
          <StoneCluster x={355} y={400} scale={0.85} />
        </g>
      );

    case 'twin-cordilleras-peaks':
      return (
        <g>
          {/* Twin snow-capped Andean cordilleras framing the inter-Andean alley */}
          <path d="M60,390 L215,155 L290,235 L365,390 Z" fill="#8C8378" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
          <path d="M172,220 L215,155 L260,218 L235,208 L215,228 L195,212 Z" fill="#FFFDF8" stroke={INK} strokeWidth="1.4" />
          <path d="M430,390 L520,230 L595,148 L740,390 Z" fill="#7D7469" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
          <path d="M555,214 L595,148 L636,216 L612,206 L595,224 L576,208 Z" fill="#FFFDF8" stroke={INK} strokeWidth="1.4" />
          {/* Soaring Andean condor */}
          <path d="M355,155 Q380,140 400,155 Q420,140 445,155 Q420,154 400,164 Q380,154 355,155 Z" fill="#2F2118" />
          {/* Parchment banner titles */}
          <rect x="132" y="106" width="166" height="28" rx="6" fill="#FAF3E3" stroke={INK} strokeWidth="1.5" />
          <text x="215" y="125" textAnchor="middle" fill={INK} fontSize="13" fontWeight="bold">Chimborazo · 6310 m</text>
          <rect x="515" y="102" width="160" height="28" rx="6" fill="#FAF3E3" stroke={INK} strokeWidth="1.5" />
          <text x="595" y="121" textAnchor="middle" fill={INK} fontSize="13" fontWeight="bold">Cotopaxi · 5943 m</text>
          {/* Green valley & river ribbon between cordilleras */}
          <path d="M315,395 C370,350 425,350 485,395 Z" fill="#7BA05B" stroke={INK} strokeWidth="1.5" />
          <GuideFigure x={400} y={392} shirt="#D58E49" hat scale={1.02} />
          <GrassTuft x={335} y={398} scale={0.85} />
          <GrassTuft x={465} y={398} scale={0.85} />
        </g>
      );

    case 'altiplano-river-basins':
      return (
        <g>
          {/* Highland ridge dividing west Pacific streams vs east Amazon headwaters */}
          <path d="M315,330 Q400,175 485,330 Z" fill="#9E9285" stroke={INK} strokeWidth="1.8" />
          <path d="M380,222 C310,275 215,330 75,392" stroke="#468AB5" strokeWidth="18" fill="none" strokeLinecap="round" />
          <path d="M380,222 C310,275 215,330 75,392" stroke="#BAE6FD" strokeWidth="6" fill="none" strokeDasharray="14 10" />
          <path d="M418,224 C495,278 585,330 725,390" stroke="#3B82A6" strokeWidth="20" fill="none" strokeLinecap="round" />
          <path d="M418,224 C495,278 585,330 725,390" stroke="#BAE6FD" strokeWidth="6" fill="none" strokeDasharray="14 10" />
          <ThatchedHut x={185} y={372} scale={0.85} />
          <StorybookTree x={645} y={388} scale={0.9} foliage="#5D8C4D" />
          <GuideFigure x={400} y={388} shirt="#468AB5" scale={1.02} />
          <GrassTuft x={295} y={398} scale={0.9} />
          <GrassTuft x={505} y={398} scale={0.9} />
        </g>
      );

    case 'four-climate-floors':
      return (
        <g>
          {/* Stepped Andean altitudinal terraces: cálido, templado, frío, glacial */}
          <path d="M65,355 L235,355 L235,415 L65,415 Z" fill="#E8BE4D" stroke={INK} strokeWidth="1.7" />
          <path d="M235,310 L405,310 L405,415 L235,415 Z" fill="#82A858" stroke={INK} strokeWidth="1.7" />
          <path d="M405,260 L575,260 L575,415 L405,415 Z" fill="#79ADC5" stroke={INK} strokeWidth="1.7" />
          <path d="M575,205 L735,205 L735,415 L575,415 Z" fill="#F4F8FB" stroke={INK} strokeWidth="1.7" />
          {/* Flora per elevation */}
          <StorybookTree x={135} y={356} scale={0.55} variant="palm" foliage="#4B8B6E" />
          <MaizeStalk x={315} y={310} scale={0.68} />
          <ThatchedHut x={485} y={260} scale={0.58} />
          <path d="M610,205 L655,145 L700,205 Z" fill="#E0EEF6" stroke={INK} strokeWidth="1.5" />
          {/* Killa watching raincloud & El Niño warm sea wave */}
          <GuideFigure x={200} y={405} shirt="#468AB5" scale={0.85} />
          <WatercolorCloud x={140} y={135} scale={0.85} opacity={0.9} />
          <line x1="115" y1="165" x2="108" y2="210" stroke="#468AB5" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="145" y1="165" x2="138" y2="210" stroke="#468AB5" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      );

    case 'five-step-evacuation':
      return (
        <g>
          {/* Warm wooden Casa Comunal shelter with clean community evacuation */}
          <path d="M110,248 L245,178 L380,248 Z" fill="#C86D44" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
          <rect x="135" y="248" width="220" height="140" fill="#F7EFE0" stroke={INK} strokeWidth="2" />
          <path d="M215,388 L215,315 Q245,295 275,315 L275,388 Z" fill="#5C4332" stroke={INK} strokeWidth="1.6" />
          <circle cx="245" cy="222" r="18" fill="#FAF3E3" stroke={INK} strokeWidth="1.5" />
          <path d="M245,212 V232 M235,222 H255" stroke="#4B8B6E" strokeWidth="4.5" strokeLinecap="round" />
          {/* Covered water barrel & tied ash bag + Inti & Sisa wearing masks */}
          <rect x="425" y="335" width="44" height="54" rx="5" fill="#468AB5" stroke={INK} strokeWidth="1.6" />
          <path d="M418,335 Q447,325 476,335 Z" fill="#EADBC4" stroke={INK} strokeWidth="1.6" />
          <GuideFigure x={540} y={392} shirt="#D58E49" hat scale={1.0} />
          <GuideFigure x={630} y={392} shirt="#B84B39" scale={0.96} />
          {/* Cloth dust masks & broom sweeping dry ash into sack */}
          <rect x="532" y="315" width="16" height="8" rx="3" fill="#FAF3E3" stroke={INK} strokeWidth="1.1" />
          <rect x="622" y="318" width="16" height="8" rx="3" fill="#FAF3E3" stroke={INK} strokeWidth="1.1" />
          <path d="M485,385 Q502,360 518,385 Q502,395 485,385 Z" fill="#7D7368" stroke={INK} strokeWidth="1.5" />
          <GrassTuft x={95} y={395} scale={0.85} />
        </g>
      );

    case 'fragile-ecosystems':
      return (
        <g>
          {/* Crystal river bend cradling a thriving living micro-ecosystem */}
          <ellipse cx="400" cy="292" rx="145" ry="102" fill="#FFFDF7" opacity="0.72" stroke={INK} strokeWidth="2" strokeDasharray="8 5" />
          <path d="M275,332 Q400,310 525,332 Q480,378 320,378 Z" fill="#79ADC5" stroke={INK} strokeWidth="1.5" />
          <StorybookTree x={320} y={325} scale={0.78} foliage="#639359" />
          <MaizeStalk x={400} y={335} scale={0.82} />
          {/* Blooming red Andean chuquiragua & hummingbird */}
          <path d="M472,330 Q476,290 482,265" fill="none" stroke="#537C41" strokeWidth="3.5" />
          <circle cx="484" cy="260" r="10" fill="#EA580C" stroke={INK} strokeWidth="1.3" />
          <path d="M445,245 Q458,236 465,246 L478,248 L462,252 Z" fill="#047857" stroke={INK} strokeWidth="1.2" />
          <GuideFigure x={195} y={392} shirt="#B84B39" scale={1.04} />
          <StoneCluster x={615} y={396} scale={0.95} />
          <GrassTuft x={125} y={400} scale={0.9} />
        </g>
      );

    case 'urban-deforestation':
      return (
        <g>
          {/* Left: Killa protecting surviving lush forest; Right: stumps & cramped urban sprawl */}
          <StorybookTree x={135} y={388} scale={0.95} foliage="#5D8C4D" />
          <GuideFigure x={225} y={394} shirt="#468AB5" scale={1.0} />
          {/* Cut stumps with concentric rings */}
          <path d="M295,388 L300,354 L344,354 L349,388 Z" fill="#9A6842" stroke={INK} strokeWidth="1.6" />
          <ellipse cx="322" cy="354" rx="22" ry="6" fill="#E8C690" stroke={INK} strokeWidth="1.5" />
          <path d="M378,390 L382,360 L422,360 L426,390 Z" fill="#9A6842" stroke={INK} strokeWidth="1.6" />
          <ellipse cx="402" cy="360" rx="20" ry="5.5" fill="#E8C690" stroke={INK} strokeWidth="1.5" />
          {/* Crowded brick city blocks */}
          <rect x="475" y="255" width="76" height="135" fill="#B5725C" stroke={INK} strokeWidth="1.8" />
          <rect x="556" y="218" width="84" height="172" fill="#8C8378" stroke={INK} strokeWidth="1.8" />
          <rect x="646" y="278" width="72" height="112" fill="#C49A6C" stroke={INK} strokeWidth="1.8" />
          <path d="M495,278 H512 M522,278 H536 M495,306 H512 M522,306 H536 M574,242 H592 M604,242 H622 M574,272 H592 M604,272 H622" stroke="#FAF3E3" strokeWidth="4" />
          <GrassTuft x={95} y={400} scale={0.85} />
        </g>
      );

    case 'amazon-oil-spill':
      return (
        <g>
          {/* Rainforest bank & dark crude leak + Amaru marking protection barrier */}
          <StorybookTree x={130} y={388} scale={0.92} foliage="#4B8B6E" />
          <StorybookTree x={665} y={388} scale={0.95} foliage="#5D8C4D" />
          <path d="M220,382 C295,355 480,355 565,382 C520,414 270,414 220,382 Z" fill="#29201A" stroke={INK} strokeWidth="1.8" />
          <path d="M265,380 Q365,370 485,382" fill="none" stroke="#6B5E53" strokeWidth="2.5" opacity="0.7" />
          <rect x="255" y="310" width="46" height="62" rx="4" fill="#C94C42" stroke={INK} strokeWidth="1.8" />
          <path d="M255,332 H301 M255,352 H301" stroke={INK} strokeWidth="1.5" />
          <path d="M301,355 Q325,358 332,378" fill="none" stroke="#29201A" strokeWidth="8" strokeLinecap="round" />
          <GuideFigure x={575} y={394} shirt="#D58E49" hat scale={1.02} />
          <GrassTuft x={190} y={398} scale={0.85} />
        </g>
      );

    case 'galapagos-shark-alert':
      return (
        <g>
          {/* Ocean bay with hammerhead shark & conservation warning buoy */}
          <path d="M60,315 Q240,295 400,315 T740,315 L740,425 L60,425 Z" fill="#649DB8" opacity="0.45" />
          {/* Hand-inked reef shark */}
          <path d="M180,348 Q285,310 408,346 Q295,376 180,348 Z" fill="#7D8E9B" stroke={INK} strokeWidth="1.8" />
          <path d="M275,326 L304,282 L326,328 Z" fill="#627380" stroke={INK} strokeWidth="1.6" />
          <path d="M180,348 L152,324 L162,348 L152,372 Z" fill="#627380" stroke={INK} strokeWidth="1.6" />
          <circle cx="378" cy="342" r="2.5" fill={INK} />
          {/* Prohibition halo protecting shark */}
          <circle cx="295" cy="336" r="84" fill="none" stroke="#C94C42" strokeWidth="5" opacity="0.88" />
          <line x1="236" y1="277" x2="354" y2="395" stroke="#C94C42" strokeWidth="5" opacity="0.88" />
          {/* Overcrowded tourist vessel & Killa on lookout rock */}
          <g className="storybook-breathe">
            <path d="M475,325 L665,325 L642,358 L498,358 Z" fill="#FCF9F2" stroke={INK} strokeWidth="1.9" />
            <rect x="520" y="295" width="95" height="30" rx="5" fill="#468AB5" stroke={INK} strokeWidth="1.6" />
          </g>
          <GuideFigure x={685} y={392} shirt="#468AB5" scale={0.96} />
        </g>
      );

    case 'six-protection-rules':
      return (
        <g>
          {/* Students sorting waste & observing fauna respectfully */}
          <GuideFigure x={165} y={392} shirt="#B84B39" scale={1.0} />
          <GuideFigure x={265} y={392} shirt="#468AB5" hat scale={1.0} />
          <GuideFigure x={365} y={392} shirt="#4B8B6E" scale={0.95} />
          {/* Three illustrated wooden recycling bins with botanical / paper / glass motifs */}
          <g transform="translate(465,288)">
            <rect x="0" y="0" width="58" height="92" rx="6" fill="#639359" stroke={INK} strokeWidth="1.8" />
            <rect x="-4" y="-8" width="66" height="14" rx="4" fill="#4B8B6E" stroke={INK} strokeWidth="1.6" />
            <path d="M29,28 Q42,40 29,56 Q16,40 29,28 Z" fill="#FAF3E3" stroke={INK} strokeWidth="1.2" />
          </g>
          <g transform="translate(542,288)">
            <rect x="0" y="0" width="58" height="92" rx="6" fill="#468AB5" stroke={INK} strokeWidth="1.8" />
            <rect x="-4" y="-8" width="66" height="14" rx="4" fill="#2B678A" stroke={INK} strokeWidth="1.6" />
            <rect x="18" y="28" width="22" height="28" rx="3" fill="#FAF3E3" stroke={INK} strokeWidth="1.2" />
          </g>
          <g transform="translate(619,288)">
            <rect x="0" y="0" width="58" height="92" rx="6" fill="#D58E49" stroke={INK} strokeWidth="1.8" />
            <rect x="-4" y="-8" width="66" height="14" rx="4" fill="#B45309" stroke={INK} strokeWidth="1.6" />
            <circle cx="29" cy="42" r="11" fill="#FAF3E3" stroke={INK} strokeWidth="1.2" />
          </g>
          <GrassTuft x={95} y={400} scale={0.9} />
          <GrassTuft x={705} y={400} scale={0.85} />
        </g>
      );

    case 'llactas-minga-work':
      return (
        <g>
          <ThatchedHut x={180} y={365} scale={0.95} />
          <GuideFigure x={320} y={385} shirt="#C86D44" scale={1.0} />
          <GuideFigure x={420} y={385} shirt="#4B8B6E" scale={1.0} />
          <GuideFigure x={520} y={385} shirt="#D58E49" scale={1.0} />
          <MaizeStalk x={645} y={395} scale={1.0} />
        </g>
      );

    case 'coastal-senorios-raft':
      return (
        <g>
          <g className="storybook-breathe">
            <rect x="220" y="345" width="230" height="22" rx="6" fill="#B6804D" stroke={INK} strokeWidth="1.8" />
            <line x1="335" y1="345" x2="335" y2="180" stroke={INK} strokeWidth="5.5" />
            <polygon points="340,185 455,255 340,315" fill="#FBF2DF" stroke={INK} strokeWidth="2" />
            <GuideFigure x={290} y={345} shirt="#468AB5" scale={0.85} />
          </g>
        </g>
      );

    case 'sierra-oriente-pukaras':
      return (
        <g>
          <polygon points="150,365 215,245 365,245 430,365" fill="#A89F91" stroke={INK} strokeWidth="2" />
          <polygon points="195,245 235,195 345,195 385,245" fill="#C9C0B0" stroke={INK} strokeWidth="2" />
          <GuideFigure x={580} y={385} shirt="#4B8B6E" scale={1.05} />
        </g>
      );

    case 'yahuarcocha-alliance':
      return (
        <g>
          <ellipse cx="400" cy="390" rx="220" ry="32" fill="#B84B39" opacity="0.55" stroke={INK} strokeWidth="1.6" />
          <GuideFigure x={290} y={375} shirt="#C86D44" scale={1.0} />
          <GuideFigure x={510} y={375} shirt="#D58E49" scale={1.0} />
        </g>
      );

    case 'diverse-ecuador-roots':
      return (
        <g>
          <GuideFigure x={190} y={395} shirt="#C86D44" scale={1.0} />
          <GuideFigure x={330} y={395} shirt="#4B8B6E" hat scale={1.0} />
          <GuideFigure x={470} y={395} shirt="#B84B39" scale={1.0} />
          <GuideFigure x={610} y={395} shirt="#468AB5" hat scale={1.0} />
        </g>
      );

    case 'inec-census-clipboard':
      return (
        <g>
          <rect x="275" y="165" width="250" height="230" rx="14" fill="#FCF9F2" stroke={INK} strokeWidth="2.2" />
          <rect x="355" y="148" width="90" height="26" rx="6" fill="#7D7368" stroke={INK} strokeWidth="1.6" />
          <rect x="310" y="210" width="180" height="14" rx="4" fill="#468AB5" />
          <rect x="310" y="245" width="140" height="14" rx="4" fill="#4B8B6E" />
          <rect x="310" y="280" width="160" height="14" rx="4" fill="#D58E49" />
          <rect x="310" y="315" width="110" height="14" rx="4" fill="#B84B39" />
        </g>
      );

    case 'regional-population-map':
      return (
        <g>
          <rect x="135" y="220" width="120" height="165" rx="8" fill="#649DB8" stroke={INK} strokeWidth="1.7" />
          <text x="195" y="305" textAnchor="middle" fill="#FFFFFF" fontSize="20" fontWeight="bold">50,1%</text>
          <rect x="285" y="235" width="120" height="150" rx="8" fill="#C86D44" stroke={INK} strokeWidth="1.7" />
          <text x="345" y="310" textAnchor="middle" fill="#FFFFFF" fontSize="20" fontWeight="bold">44,6%</text>
          <rect x="435" y="330" width="110" height="55" rx="8" fill="#639359" stroke={INK} strokeWidth="1.7" />
          <text x="490" y="365" textAnchor="middle" fill="#FFFFFF" fontSize="17" fontWeight="bold">5,1%</text>
          <rect x="570" y="355" width="100" height="30" rx="6" fill="#468AB5" stroke={INK} strokeWidth="1.6" />
          <text x="620" y="375" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="bold">0,2%</text>
        </g>
      );

    case 'saraguro-montubio-shuar':
      return (
        <g>
          <GuideFigure x={210} y={390} shirt="#3E322A" hat scale={1.08} />
          <GuideFigure x={400} y={390} shirt="#FCF9F2" hat scale={1.08} />
          <GuideFigure x={590} y={390} shirt="#B84B39" scale={1.08} />
        </g>
      );

    case 'fiestas-ecuador-parade':
      return (
        <g>
          <path d="M90,220 Q240,260 400,220 T710,220" fill="none" stroke="#E8BE4D" strokeWidth="5" strokeDasharray="14 10" />
          <circle cx="230" cy="240" r="13" fill="#D9689A" stroke={INK} strokeWidth="1.4" />
          <circle cx="400" cy="220" r="13" fill="#468AB5" stroke={INK} strokeWidth="1.4" />
          <circle cx="570" cy="240" r="13" fill="#639359" stroke={INK} strokeWidth="1.4" />
          <GuideFigure x={300} y={395} shirt="#C85346" scale={1.05} />
          <GuideFigure x={490} y={395} shirt="#D58E49" hat scale={1.05} />
        </g>
      );

    case 'natural-greenhouse':
      return (
        <g>
          <circle cx="400" cy="295" r="95" fill="#649DB8" stroke={INK} strokeWidth="1.8" />
          <path d="M350,255 Q405,230 445,275 Q410,335 355,310 Z" fill="#82A858" stroke={INK} strokeWidth="1.5" />
          <circle cx="400" cy="295" r="120" fill="none" stroke="#BAE6FD" strokeWidth="9" opacity="0.65" />
          <path d="M180,210 L275,260" stroke="#E8BE4D" strokeWidth="6" />
          <path d="M510,235 L605,190" stroke="#EA7B34" strokeWidth="6" />
        </g>
      );

    case 'co2-factories-kyoto':
      return (
        <g>
          <rect x="170" y="260" width="140" height="120" fill="#858E96" stroke={INK} strokeWidth="1.8" />
          <rect x="195" y="190" width="26" height="70" fill="#626D76" stroke={INK} strokeWidth="1.6" />
          <rect x="245" y="190" width="26" height="70" fill="#626D76" stroke={INK} strokeWidth="1.6" />
          <circle cx="220" cy="155" r="24" fill="#CBD5E1" opacity="0.7" stroke={INK_SOFT} strokeWidth="1.2" />
          <circle cx="270" cy="135" r="30" fill="#94A3B8" opacity="0.7" stroke={INK_SOFT} strokeWidth="1.2" />
          <rect x="465" y="255" width="160" height="115" rx="10" fill="#FCF9F2" stroke={INK} strokeWidth="2" />
          <text x="545" y="318" textAnchor="middle" fill="#468AB5" fontSize="19" fontWeight="bold">KIOTO</text>
        </g>
      );

    case 'floods-mosquito-health':
      return (
        <g>
          <ThatchedHut x={240} y={375} scale={1.0} />
          <path d="M70,385 Q240,365 400,385 T730,385 L730,435 L70,435 Z" fill="#649DB8" opacity="0.82" stroke={INK} strokeWidth="1.5" />
          <circle cx="560" cy="275" r="46" fill="#FCE7E7" stroke="#C94C42" strokeWidth="3.5" />
          <ellipse cx="560" cy="275" rx="16" ry="8" fill={INK} />
        </g>
      );

    case 'agriculture-coral-impact':
      return (
        <g>
          <rect x="125" y="335" width="240" height="80" rx="8" fill="#A97952" stroke={INK} strokeWidth="1.8" />
          <path d="M180,355 L210,385 M260,355 L235,385" stroke={INK} strokeWidth="2.5" />
          <path d="M560,395 L560,315 M560,350 L525,310 M560,340 L595,305" stroke="#FCF9F2" strokeWidth="9" strokeLinecap="round" />
        </g>
      );

    case 'pacaritambo-moray-myth':
      return (
        <g>
          <ellipse cx="520" cy="360" rx="150" ry="44" fill="#92B868" stroke={INK} strokeWidth="1.8" />
          <ellipse cx="520" cy="360" rx="105" ry="30" fill="#A9C97E" stroke={INK} strokeWidth="1.6" />
          <ellipse cx="520" cy="360" rx="60" ry="18" fill="#7CA154" stroke={INK} strokeWidth="1.4" />
          <GuideFigure x={210} y={385} shirt="#D58E49" scale={1.05} />
        </g>
      );

    case 'tiahuanaco-huari-legacy':
      return (
        <g>
          <rect x="160" y="210" width="190" height="165" fill="#C9BC9E" stroke={INK} strokeWidth="2" />
          <rect x="225" y="265" width="60" height="110" fill="#3E322A" stroke={INK} strokeWidth="1.6" />
          <g transform="translate(555,375)">
            <ellipse cx="0" cy="-24" rx="38" ry="18" fill="#C86D44" stroke={INK} strokeWidth="1.7" />
            <rect x="24" y="-65" width="12" height="44" fill="#C86D44" stroke={INK} strokeWidth="1.6" />
            <circle cx="32" cy="-68" r="10" fill="#C86D44" stroke={INK} strokeWidth="1.5" />
          </g>
        </g>
      );

    case 'cusco-social-pyramid':
      return (
        <g>
          <polygon points="400,155 280,225 520,225" fill="#D58E49" stroke={INK} strokeWidth="1.8" />
          <polygon points="260,235 540,235 585,305 215,305" fill="#C86D44" stroke={INK} strokeWidth="1.8" />
          <polygon points="195,315 605,315 660,395 140,395" fill="#B84B39" stroke={INK} strokeWidth="1.8" />
          <text x="400" y="205" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="bold">INCA</text>
          <text x="400" y="278" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="bold">NOBLEZA</text>
          <text x="400" y="362" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="bold">AYLLU</text>
        </g>
      );

    case 'four-suyos-compass':
      return (
        <g>
          <circle cx="400" cy="285" r="105" fill="#FBF2DF" stroke={INK} strokeWidth="2.2" />
          <path d="M400,180 L400,390 M295,285 L505,285" stroke={INK_SOFT} strokeWidth="2" />
          <text x="350" y="245" textAnchor="middle" fill="#9A4E24" fontSize="13" fontWeight="bold">Chinchaysuyo</text>
          <text x="455" y="245" textAnchor="middle" fill="#3B6E4C" fontSize="13" fontWeight="bold">Antisuyo</text>
          <text x="350" y="335" textAnchor="middle" fill="#2B678A" fontSize="13" fontWeight="bold">Contisuyo</text>
          <text x="455" y="335" textAnchor="middle" fill="#8E3228" fontSize="13" fontWeight="bold">Collasuyo</text>
        </g>
      );

    case 'inca-gifts-diplomacy':
      return (
        <g>
          {/* Stone path & ceremonial exchange of folded cumbi textiles, golden kero, & Spondylus */}
          <path d="M165,392 Q400,375 645,392" fill="none" stroke="#C9BC9E" strokeWidth="14" strokeLinecap="round" />
          <GuideFigure x={225} y={392} shirt="#D58E49" scale={1.05} />
          {/* Golden Inca crown crest above emissary */}
          <path d="M214,302 L225,288 L236,302 Z" fill="#F3C64E" stroke={INK} strokeWidth="1.3" />
          {/* Exchange blanket with golden kero cup & red Spondylus shell */}
          <rect x="335" y="346" width="130" height="42" rx="6" fill="#B84B39" stroke={INK} strokeWidth="1.7" />
          <path d="M345,360 H455 M345,374 H455" stroke="#F3C64E" strokeWidth="2.5" strokeDasharray="8 5" />
          <path d="M372,346 L378,320 L398,320 L404,346 Z" fill="#F3C64E" stroke={INK} strokeWidth="1.5" />
          <path d="M416,342 Q430,320 444,342 Q430,352 416,342 Z" fill="#C94C42" stroke={INK} strokeWidth="1.4" />
          <GuideFigure x={570} y={392} shirt="#4B8B6E" hat scale={1.05} />
          <MaizeStalk x={115} y={396} scale={0.88} />
          <GrassTuft x={685} y={398} scale={0.9} />
        </g>
      );

    case 'tomebamba-acllahuasi':
      return (
        <g>
          {/* Stone-ashlar Tomebamba palace with trapezoidal doors & gabled thatch */}
          <path d="M135,248 Q275,180 400,168 Q525,180 665,248 Z" fill="#C99658" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
          <path d="M220,238 L400,168 L580,238" fill="none" stroke={INK_SOFT} strokeWidth="1.3" />
          <rect x="165" y="248" width="470" height="140" fill="#D5C8B4" stroke={INK} strokeWidth="2" />
          <path d="M165,295 H635 M165,340 H635 M280,248 V388 M520,248 V388" stroke={INK_FAINT} strokeWidth="1" opacity="0.55" />
          <polygon points="365,388 378,288 422,288 435,388" fill="#463222" stroke={INK} strokeWidth="1.8" />
          <polygon points="215,332 222,292 252,292 259,332" fill="#5C4332" stroke={INK} strokeWidth="1.4" />
          <polygon points="541,332 548,292 578,292 585,332" fill="#5C4332" stroke={INK} strokeWidth="1.4" />
          <GuideFigure x={295} y={390} shirt="#B84B39" scale={0.98} />
          <GuideFigure x={505} y={390} shirt="#D58E49" scale={0.98} />
          <ClayVessel x={400} y={390} color="#C86D44" scale={0.78} />
        </g>
      );

    case 'mitmaj-relocation':
      return (
        <g>
          {/* Winding Cápac Ñan cobblestone road with relocating families & loaded llama */}
          <path d="M75,388 Q245,328 400,348 T725,382" fill="none" stroke="#B7AA98" strokeWidth="26" strokeLinecap="round" />
          <path d="M75,388 Q245,328 400,348 T725,382" fill="none" stroke={INK_SOFT} strokeWidth="2.5" strokeDasharray="10 8" />
          <GuideFigure x={215} y={372} shirt="#C86D44" scale={0.95} />
          <GuideFigure x={320} y={360} shirt="#B84B39" hat scale={0.95} />
          {/* Pack llama carrying woven bundle */}
          <g transform="translate(465,368)">
            <path d="M-20,-10 L-22,12 M16,-10 L18,12" stroke={INK} strokeWidth="4.5" strokeLinecap="round" />
            <ellipse cx="0" cy="-22" rx="30" ry="15" fill="#E3D8C5" stroke={INK} strokeWidth="1.6" />
            <rect x="-14" y="-42" width="28" height="16" rx="4" fill="#B84B39" stroke={INK} strokeWidth="1.4" />
            <path d="M18,-30 L20,-62 L30,-62 L28,-28 Z" fill="#E3D8C5" stroke={INK} strokeWidth="1.5" />
            <circle cx="28" cy="-64" r="9" fill="#E3D8C5" stroke={INK} strokeWidth="1.5" />
          </g>
          <GuideFigure x={595} y={378} shirt="#4B8B6E" scale={0.95} />
          <StoneCluster x={125} y={400} scale={0.85} />
        </g>
      );

    case 'huascar-atahualpa-war':
      return (
        <g>
          {/* Two rival Andean strongholds divided by canyon as Amaru inspects a quipu */}
          <path d="M90,392 L175,260 L295,260 L345,392 Z" fill="#9E9285" stroke={INK} strokeWidth="1.8" />
          <path d="M455,392 L505,260 L625,260 L710,392 Z" fill="#8C8378" stroke={INK} strokeWidth="1.8" />
          {/* Cusco crimson banner on left; Quito emerald-gold sun banner on right */}
          <line x1="235" y1="260" x2="235" y2="175" stroke={INK} strokeWidth="3.2" />
          <path d="M235,178 L305,194 L235,212 Z" fill="#B84B39" stroke={INK} strokeWidth="1.5" />
          <line x1="565" y1="260" x2="565" y2="175" stroke={INK} strokeWidth="3.2" />
          <path d="M565,178 L495,194 L565,212 Z" fill="#4B8B6E" stroke={INK} strokeWidth="1.5" />
          <GuideFigure x={225} y={260} shirt="#D58E49" scale={0.85} />
          <GuideFigure x={575} y={260} shirt="#B84B39" scale={0.85} />
          <GuideFigure x={400} y={394} shirt="#D58E49" hat scale={1.0} />
          <GrassTuft x={335} y={400} scale={0.85} />
          <GrassTuft x={465} y={400} scale={0.85} />
        </g>
      );

    case 'oberem-archaeology-route':
      return (
        <g>
          {/* Open parchment map scroll with three Andean excavation vignettes */}
          <rect x="130" y="175" width="540" height="195" rx="12" fill="#FAF0DA" stroke={INK} strokeWidth="2.2" />
          <path d="M130,205 H670" stroke={INK_FAINT} strokeWidth="1" opacity="0.5" />
          {/* Dotted route connecting Caranqui (North), Callo (Center), Ingapirca (South) */}
          <path d="M225,245 Q315,295 400,275 T575,305" fill="none" stroke="#B84B39" strokeWidth="3.5" strokeDasharray="8 6" />
          <circle cx="225" cy="245" r="26" fill="#F3C64E" stroke={INK} strokeWidth="1.8" />
          <polygon points="212,257 218,233 232,233 238,257" fill="#3E322A" />
          <circle cx="400" cy="275" r="26" fill="#C86D44" stroke={INK} strokeWidth="1.8" />
          <polygon points="387,287 393,263 407,263 413,287" fill="#3E322A" />
          <circle cx="575" cy="305" r="26" fill="#4B8B6E" stroke={INK} strokeWidth="1.8" />
          <ellipse cx="575" cy="306" rx="14" ry="8" fill="#FAF0DA" stroke={INK} strokeWidth="1.3" />
          <GuideFigure x={645} y={395} shirt="#D58E49" hat scale={1.0} />
          <StoneCluster x={155} y={398} scale={0.9} />
        </g>
      );

    case 'caranqui-sun-temple':
      return (
        <g>
          {/* Polished light ashlar Inca masonry with trapezoidal portal & golden Inti sun disk */}
          <rect x="195" y="248" width="410" height="140" fill="#E6DBC6" stroke={INK} strokeWidth="2.1" />
          <path d="M195,295 H605 M195,342 H605 M275,248 V388 M350,248 V295 M450,248 V295 M525,248 V388" stroke={INK_SOFT} strokeWidth="1.2" opacity="0.65" />
          <polygon points="355,388 375,280 425,280 445,388" fill="#3E322A" stroke={INK} strokeWidth="1.8" />
          <polygon points="222,330 230,285 258,285 266,330" fill="#63564B" stroke={INK} strokeWidth="1.5" />
          <polygon points="534,330 542,285 570,285 578,330" fill="#63564B" stroke={INK} strokeWidth="1.5" />
          <circle cx="400" cy="196" r="36" fill="#F3C64E" stroke={INK} strokeWidth="2" />
          <circle cx="400" cy="196" r="22" fill="#EA7B34" opacity="0.45" />
          <GuideFigure x={155} y={394} shirt="#D58E49" hat scale={1.0} />
          <GrassTuft x={645} y={398} scale={0.95} />
        </g>
      );

    case 'callo-volcanic-stones':
      return (
        <g>
          {/* Dark grey volcanic basalt Inca walls of San Agustín de Callo at Cotopaxi's foot */}
          <rect x="175" y="252" width="450" height="136" fill="#4E4641" stroke={INK} strokeWidth="2.2" />
          <path d="M175,296 H625 M175,342 H625 M260,252 V388 M355,252 V388 M445,252 V388 M540,252 V388" stroke="#221914" strokeWidth="1.5" />
          {/* Trapezoidal recessed ceremonial niches with vessels */}
          <polygon points="205,332 216,276 248,276 258,332" fill="#2A221E" stroke={INK} strokeWidth="1.5" />
          <ClayVessel x={232} y={332} color="#C86D44" scale={0.42} handles={false} />
          <polygon points="382,332 392,276 424,276 434,332" fill="#2A221E" stroke={INK} strokeWidth="1.5" />
          <polygon points="552,332 562,276 594,276 604,332" fill="#2A221E" stroke={INK} strokeWidth="1.5" />
          <ClayVessel x={578} y={332} color="#D58E49" scale={0.42} handles={false} />
          <GuideFigure x={675} y={394} shirt="#468AB5" scale={1.0} />
          <StoneCluster x={120} y={398} scale={0.9} />
        </g>
      );

    case 'pumapungo-ingapirca':
      return (
        <g>
          <ellipse cx="400" cy="315" rx="185" ry="52" fill="#C9BC9E" stroke={INK} strokeWidth="2" />
          <rect x="225" y="245" width="350" height="72" rx="16" fill="#DFD1B4" stroke={INK} strokeWidth="2" />
          <polygon points="370,317 382,262 418,262 430,317" fill="#3E322A" />
        </g>
      );

    case 'aconcagua-frozen-mummy':
      return (
        <g>
          {/* High glacial stone cairn sheltering ceremonial Andean textile bundle & scientific notebook */}
          <path d="M180,385 L270,220 L345,250 L440,210 L525,385 Z" fill="#D5E6F2" stroke={INK} strokeWidth="1.9" strokeLinejoin="round" />
          <path d="M275,382 Q355,215 445,382 Z" fill="#B5CAD9" stroke={INK} strokeWidth="1.8" />
          {/* Ceremonial feathered textile bundle inside crystal snow halo */}
          <ellipse cx="360" cy="316" rx="46" ry="54" fill="#B84B39" stroke={INK} strokeWidth="2" />
          <path d="M322,300 H398 M318,325 H402" stroke="#F3C64E" strokeWidth="4" />
          <circle cx="360" cy="285" r="18" fill="#E3AD7D" stroke={INK} strokeWidth="1.6" />
          <path d="M348,266 L360,244 L372,266 Z" fill="#F3C64E" stroke={INK} strokeWidth="1.3" />
          {/* Killa observing DNA helix diagram on parchment */}
          <GuideFigure x={615} y={392} shirt="#468AB5" scale={1.04} />
          <StoneCluster x={140} y={398} scale={0.95} />
        </g>
      );

    case 'thirteen-nationalities':
      return (
        <g>
          {/* Plural gathering of Ecuadorian nationalities under rainbow-feathered canopy arch */}
          <StorybookTree x={105} y={388} scale={0.85} foliage="#4B8B6E" />
          <StorybookTree x={695} y={388} scale={0.85} foliage="#5D8C4D" />
          <path d="M170,255 Q400,205 630,255" fill="none" stroke="#E8BE4D" strokeWidth="4" strokeDasharray="10 7" />
          <GuideFigure x={210} y={392} shirt="#4B8B6E" scale={0.98} />
          <GuideFigure x={335} y={392} shirt="#C86D44" hat scale={0.98} />
          <GuideFigure x={465} y={392} shirt="#468AB5" scale={0.98} />
          <GuideFigure x={590} y={392} shirt="#B84B39" hat scale={0.98} />
          <GrassTuft x={275} y={400} scale={0.8} />
          <GrassTuft x={525} y={400} scale={0.8} />
        </g>
      );

    case 'montubio-cacao-train':
      return (
        <g>
          {/* Montubio farmer, golden cacao pods, & Eloy Alfaro's historic steam locomotive */}
          <StorybookTree x={135} y={388} scale={0.92} foliage="#5D8C4D" />
          <ellipse cx="145" cy="342" rx="14" ry="8" fill="#E8BE4D" stroke={INK} strokeWidth="1.4" />
          <ellipse cx="172" cy="352" rx="13" ry="7" fill="#C86D44" stroke={INK} strokeWidth="1.4" />
          <GuideFigure x={265} y={392} shirt="#FAF3E3" hat scale={1.04} />
          {/* Historic steam locomotive on sleepers */}
          <line x1="380" y1="392" x2="725" y2="392" stroke={INK} strokeWidth="4" />
          <rect x="445" y="295" width="165" height="72" rx="8" fill="#3E322A" stroke={INK} strokeWidth="2" />
          <rect x="575" y="268" width="65" height="99" rx="6" fill="#991B1B" stroke={INK} strokeWidth="2" />
          <rect x="462" y="254" width="22" height="42" fill="#524943" stroke={INK} strokeWidth="1.6" />
          <circle cx="472" cy="232" r="14" fill="#CBD5E1" opacity="0.8" />
          <circle cx="496" cy="212" r="18" fill="#E2E8F0" opacity="0.7" />
          <circle cx="475" cy="376" r="16" fill="#C94C42" stroke={INK} strokeWidth="1.8" />
          <circle cx="535" cy="376" r="16" fill="#C94C42" stroke={INK} strokeWidth="1.8" />
          <circle cx="605" cy="376" r="20" fill="#D58E49" stroke={INK} strokeWidth="1.8" />
        </g>
      );

    case 'afro-esmeraldas-marimba':
      return (
        <g>
          {/* Esmeraldas sunset palms + wooden marimba de chonta with bamboo resonators */}
          <StorybookTree x={105} y={388} scale={0.78} variant="palm" foliage="#4B8B6E" />
          <StorybookTree x={695} y={388} scale={0.78} variant="palm" foliage="#5D8C4D" />
          <rect x="260" y="302" width="280" height="22" rx="5" fill="#B6804D" stroke={INK} strokeWidth="1.9" />
          <line x1="275" y1="324" x2="265" y2="392" stroke={INK} strokeWidth="4.5" />
          <line x1="525" y1="324" x2="535" y2="392" stroke={INK} strokeWidth="4.5" />
          <rect x="282" y="324" width="20" height="58" rx="3" fill="#C89658" stroke={INK} strokeWidth="1.5" />
          <rect x="332" y="324" width="20" height="50" rx="3" fill="#C89658" stroke={INK} strokeWidth="1.5" />
          <rect x="382" y="324" width="20" height="44" rx="3" fill="#C89658" stroke={INK} strokeWidth="1.5" />
          <rect x="432" y="324" width="20" height="38" rx="3" fill="#C89658" stroke={INK} strokeWidth="1.5" />
          <rect x="482" y="324" width="20" height="32" rx="3" fill="#C89658" stroke={INK} strokeWidth="1.5" />
          {/* Floating musical notes */}
          <circle cx="350" cy="245" r="6" fill="#F3C64E" stroke={INK} strokeWidth="1.3" />
          <path d="M356,245 V215 L376,222" fill="none" stroke={INK} strokeWidth="2.2" />
          <circle cx="445" cy="238" r="6" fill="#F3C64E" stroke={INK} strokeWidth="1.3" />
          <path d="M451,238 V208 L471,215" fill="none" stroke={INK} strokeWidth="2.2" />
          <GuideFigure x={185} y={392} shirt="#B84B39" scale={1.04} />
          <GuideFigure x={615} y={392} shirt="#4B8B6E" scale={1.04} />
        </g>
      );

    case 'migration-remittances':
      return (
        <g>
          {/* Warm globe linking Andean home roof to distant city skyline via airmail letters */}
          <circle cx="400" cy="285" r="82" fill="#649DB8" stroke={INK} strokeWidth="2" />
          <path d="M352,245 Q405,222 442,272 Q410,335 358,312 Z" fill="#82A858" stroke={INK} strokeWidth="1.4" />
          <path d="M250,248 Q400,148 550,248" fill="none" stroke="#FAF3E3" strokeWidth="3.5" strokeDasharray="8 6" />
          {/* Envelope / letter */}
          <rect x="378" y="182" width="44" height="28" rx="4" fill="#FAF3E3" stroke={INK} strokeWidth="1.6" />
          <path d="M378,184 L400,198 L422,184" fill="none" stroke={INK} strokeWidth="1.4" />
          <GuideFigure x={185} y={394} shirt="#468AB5" scale={1.02} />
          <GuideFigure x={615} y={394} shirt="#C86D44" hat scale={1.02} />
          <ThatchedHut x={100} y={388} scale={0.58} />
          <GrassTuft x={695} y={400} scale={0.9} />
        </g>
      );

    case 'intercultural-circle':
      return (
        <g>
          {/* Circle of joyful classmates holding hands around a blooming sapling under festive bunting */}
          <path d="M120,210 Q400,245 680,210" fill="none" stroke={INK_SOFT} strokeWidth="2" />
          <polygon points="180,215 198,236 216,217" fill="#C94C42" stroke={INK} strokeWidth="1.2" />
          <polygon points="290,224 308,245 326,226" fill="#F3C64E" stroke={INK} strokeWidth="1.2" />
          <polygon points="474,226 492,245 510,224" fill="#468AB5" stroke={INK} strokeWidth="1.2" />
          <polygon points="584,217 602,236 620,215" fill="#4B8B6E" stroke={INK} strokeWidth="1.2" />
          <circle cx="400" cy="300" r="118" fill="none" stroke="#E8BE4D" strokeWidth="3.5" strokeDasharray="10 8" />
          <StorybookTree x={400} y={365} scale={0.62} foliage="#6F9D5B" />
          <GuideFigure x={215} y={388} shirt="#4B8B6E" scale={0.95} />
          <GuideFigure x={315} y={394} shirt="#C86D44" hat scale={0.95} />
          <GuideFigure x={485} y={394} shirt="#B84B39" scale={0.95} />
          <GuideFigure x={585} y={388} shirt="#468AB5" hat scale={0.95} />
        </g>
      );

    case 'cotopaxi-glacier-melt':
      return (
        <g>
          {/* Close-up of Cotopaxi snowcap retreating with dotted former glacier line & field stake */}
          <path d="M120,392 L295,152 L445,152 L620,392 Z" fill="#7D7469" stroke={INK} strokeWidth="2.1" strokeLinejoin="round" />
          {/* Former glacier extent (dashed outline) */}
          <path d="M210,275 L295,152 L445,152 L530,275 Q370,295 210,275 Z" fill="none" stroke="#468AB5" strokeWidth="2.5" strokeDasharray="8 6" />
          {/* Retreated remaining ice cap */}
          <path d="M258,215 L295,152 L445,152 L482,215 Q420,202 370,222 Q315,200 258,215 Z" fill="#E3F1FA" stroke={INK} strokeWidth="1.6" />
          {/* Glacial meltwater stream */}
          <path d="M355,220 C342,275 375,330 330,395" stroke="#649DB8" strokeWidth="10" fill="none" strokeLinecap="round" />
          {/* Warm wooden field plaque instead of harsh chart card */}
          <rect x="520" y="218" width="168" height="82" rx="10" fill="#FAF3E3" stroke={INK} strokeWidth="1.8" />
          <text x="604" y="254" textAnchor="middle" fill="#C94C42" fontSize="22" fontWeight="bold">−28 % hielo</text>
          <text x="604" y="280" textAnchor="middle" fill={INK} fontSize="12" fontWeight="bold">+0,8 °C · Cotopaxi</text>
          <GuideFigure x={165} y={392} shirt="#468AB5" scale={1.02} />
        </g>
      );

    case 'quito-2011-wildfire':
      return (
        <g>
          {/* Dry hillside wildfire above Andean valley roofs with Inti & ranger building firebreak */}
          <path d="M85,388 Q210,255 385,388 Z" fill="#B59B7E" stroke={INK} strokeWidth="1.8" />
          <path d="M185,360 Q222,255 262,360 Z" fill="#EA7B34" stroke={INK} strokeWidth="1.6" />
          <path d="M245,365 Q292,235 338,365 Z" fill="#C94C42" stroke={INK} strokeWidth="1.6" />
          <path d="M275,365 Q300,285 322,365 Z" fill="#F3C64E" />
          <circle cx="268" cy="195" r="32" fill="#9E9285" opacity="0.6" />
          <circle cx="315" cy="168" r="38" fill="#858E96" opacity="0.52" />
          <ThatchedHut x={640} y={388} scale={0.78} />
          <GuideFigure x={455} y={394} shirt="#D58E49" hat scale={1.04} />
          {/* Water bucket */}
          <path d="M495,364 L525,364 L520,392 L500,392 Z" fill="#468AB5" stroke={INK} strokeWidth="1.6" />
          <GrassTuft x={565} y={400} scale={0.85} />
        </g>
      );

    case 'rain-shift-farmers':
      return (
        <g>
          {/* Split weather: parched sun-baked corn vs sudden heavy storm cloud + Amaru with rain gauge */}
          <WatercolorCloud x={235} y={136} scale={1.15} opacity={0.92} />
          <line x1="185" y1="168" x2="172" y2="235" stroke="#468AB5" strokeWidth="3" strokeLinecap="round" />
          <line x1="225" y1="168" x2="212" y2="235" stroke="#468AB5" strokeWidth="3" strokeLinecap="round" />
          <line x1="265" y1="168" x2="252" y2="235" stroke="#468AB5" strokeWidth="3" strokeLinecap="round" />
          <line x1="305" y1="168" x2="292" y2="235" stroke="#468AB5" strokeWidth="3" strokeLinecap="round" />
          <ClayVessel x={245} y={392} color="#C86D44" scale={0.88} />
          <GuideFigure x={400} y={394} shirt="#D58E49" hat scale={1.04} />
          <MaizeStalk x={565} y={395} scale={1.02} />
          <MaizeStalk x={635} y={395} scale={0.85} />
          <GrassTuft x={145} y={400} scale={0.9} />
        </g>
      );

    case 'climate-health-vectors':
      return (
        <g>
          {/* Rural riverside health post + Killa covering blue water barrel against mosquitoes */}
          <path d="M145,258 L265,192 L385,258 Z" fill="#C94C42" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
          <rect x="170" y="258" width="190" height="130" fill="#FAF3E3" stroke={INK} strokeWidth="2" />
          <path d="M242,388 L242,318 Q265,302 288,318 L288,388 Z" fill="#5C4332" stroke={INK} strokeWidth="1.5" />
          <circle cx="265" cy="228" r="16" fill="#FAF3E3" stroke={INK} strokeWidth="1.4" />
          <path d="M265,219 V237 M256,228 H274" stroke="#C94C42" strokeWidth="4.5" strokeLinecap="round" />
          {/* Covered clean water storage tank */}
          <rect x="445" y="328" width="56" height="62" rx="6" fill="#468AB5" stroke={INK} strokeWidth="1.8" />
          <path d="M438,328 Q473,316 508,328 Z" fill="#EADBC4" stroke={INK} strokeWidth="1.6" />
          <GuideFigure x={585} y={394} shirt="#468AB5" scale={1.04} />
          <GrassTuft x={115} y={398} scale={0.9} />
          <StorybookTree x={690} y={388} scale={0.82} foliage="#5D8C4D" />
        </g>
      );

    case 'reusable-bag-recycling':
      return (
        <g>
          {/* Sisa carrying canvas tote bag beside three richly illustrated school recycling stations */}
          <GuideFigure x={165} y={392} shirt="#B84B39" scale={1.04} />
          {/* Painted cloth reusable tote bag */}
          <rect x="242" y="268" width="108" height="118" rx="10" fill="#4B8B6E" stroke={INK} strokeWidth="2" />
          <path d="M270,268 Q296,216 322,268" fill="none" stroke={INK} strokeWidth="4.5" strokeLinecap="round" />
          <path d="M296,302 Q314,322 296,348 Q278,322 296,302 Z" fill="#FAF3E3" stroke={INK} strokeWidth="1.4" />
          {/* Three classroom recycling bins with distinct lids & emblems */}
          <g transform="translate(405,286)">
            <rect x="0" y="0" width="70" height="96" rx="7" fill="#468AB5" stroke={INK} strokeWidth="1.8" />
            <rect x="-4" y="-8" width="78" height="14" rx="4" fill="#2B678A" stroke={INK} strokeWidth="1.6" />
            <rect x="22" y="28" width="26" height="34" rx="3" fill="#FAF3E3" stroke={INK} strokeWidth="1.2" />
          </g>
          <g transform="translate(496,286)">
            <rect x="0" y="0" width="70" height="96" rx="7" fill="#639359" stroke={INK} strokeWidth="1.8" />
            <rect x="-4" y="-8" width="78" height="14" rx="4" fill="#4B8B6E" stroke={INK} strokeWidth="1.6" />
            <circle cx="35" cy="45" r="14" fill="#FAF3E3" stroke={INK} strokeWidth="1.2" />
          </g>
          <g transform="translate(587,286)">
            <rect x="0" y="0" width="70" height="96" rx="7" fill="#D58E49" stroke={INK} strokeWidth="1.8" />
            <rect x="-4" y="-8" width="78" height="14" rx="4" fill="#B45309" stroke={INK} strokeWidth="1.6" />
            <path d="M35,28 L49,54 L21,54 Z" fill="#FAF3E3" stroke={INK} strokeWidth="1.2" />
          </g>
          <GrassTuft x={95} y={400} scale={0.85} />
          <GrassTuft x={695} y={400} scale={0.85} />
        </g>
      );

    default:
      return (
        <g>
          <MaizeStalk x={235} y={395} scale={1.05} />
          <ClayVessel x={400} y={395} color={spec.accent} scale={1.1} />
          <GuideFigure x={575} y={395} shirt={spec.secondary} hat scale={1.0} />
        </g>
      );
  }
}

export const SceneArtwork: React.FC<SceneArtworkProps> = ({
  illustrationKey,
  alt,
  className = '',
  style,
  animated = true,
}) => {
  const spec = SCENE_ART_SPECS[illustrationKey] ?? SCENE_ART_SPECS['hero-atlas'];
  const sky = SKY_PALETTES[spec.sky];
  const safeId = illustrationKey.replace(/[^a-zA-Z0-9_-]/g, '');
  const gradId = `sky-${safeId}`;
  const sunHaloId = `sun-${safeId}`;
  const paperId = `paper-${safeId}`;

  return (
    <svg
      viewBox="0 0 800 450"
      role="img"
      aria-label={alt}
      preserveAspectRatio="xMidYMid slice"
      style={style}
      className={`w-full h-full block bg-[#FAF3E3] ${className}`}
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={sky.top} />
          <stop offset="55%" stopColor={sky.mid} />
          <stop offset="100%" stopColor={sky.bottom} />
        </linearGradient>

        <radialGradient id={sunHaloId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={sky.sun} stopOpacity="0.92" />
          <stop offset="40%" stopColor={sky.wash} stopOpacity="0.42" />
          <stop offset="100%" stopColor={sky.wash} stopOpacity="0" />
        </radialGradient>

        {/* Cold-press watercolor paper grain */}
        <filter id={paperId} x="0%" y="0%" width="100%" height="100%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.038"
            numOctaves="3"
            result="noise"
          />
          <feDiffuseLighting
            in="noise"
            lightingColor="#FFF9EC"
            surfaceScale="1.25"
            result="light"
          >
            <feDistantLight azimuth="45" elevation="60" />
          </feDiffuseLighting>
          <feBlend in="SourceGraphic" in2="light" mode="multiply" />
        </filter>
      </defs>

      <g filter={`url(#${paperId})`}>
        {/* Soft sky wash */}
        <rect width="800" height="450" fill={`url(#${gradId})`} />

        {/* Luminous sun halo */}
        <circle cx={spec.sunX} cy={spec.sunY} r="130" fill={`url(#${sunHaloId})`} />
        <circle cx={spec.sunX} cy={spec.sunY} r="25" fill={sky.sun} opacity="0.9" />

        {spec.sky === 'night' && (
          <g fill="#FEF08A" opacity="0.85">
            <circle cx="95" cy="65" r="2.5" />
            <circle cx="215" cy="48" r="2" />
            <circle cx="345" cy="82" r="2.5" />
            <circle cx="485" cy="54" r="2" />
            <circle cx="720" cy="70" r="2.5" />
          </g>
        )}

        {/* Hand-inked drifting watercolor clouds + sky birds */}
        <g className={animated ? 'storybook-drift' : ''}>
          <WatercolorCloud
            x={145 + (spec.detailSeed % 5) * 32}
            y={84}
            scale={0.95}
            opacity={spec.sky === 'night' ? 0.18 : 0.78}
          />
          <WatercolorCloud
            x={455 + (spec.detailSeed % 4) * 28}
            y={108}
            scale={1.1}
            opacity={spec.sky === 'night' ? 0.18 : 0.74}
          />
          {spec.sky !== 'night' && (
            <path
              d="M278,94 Q286,87 294,94 Q302,87 310,94 M595,78 Q601,72 608,78 Q614,72 620,78"
              fill="none"
              stroke={INK_SOFT}
              strokeWidth="1.25"
              strokeLinecap="round"
              opacity="0.7"
            />
          )}
        </g>

        {/* Watercolor landscape */}
        {renderBiomeBackdrop(spec.biome, spec.accent, spec.secondary)}

        {/* Hand-inked foreground artwork */}
        {renderForegroundMotif(spec.motif, spec)}
      </g>

      {/* Cream watercolor border & fine sepia ink plate rule matching Hero / cover plates */}
      <rect
        x="0"
        y="0"
        width="800"
        height="450"
        fill="none"
        stroke="#FAF3E3"
        strokeWidth="16"
      />
      <rect
        x="9"
        y="9"
        width="782"
        height="432"
        fill="none"
        stroke="#2F2118"
        strokeWidth="1.8"
        opacity="0.72"
      />
    </svg>
  );
};
