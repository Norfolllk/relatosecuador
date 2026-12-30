import React, { useState } from 'react';
import { CHARACTERS } from '../data/characters';
import { CharacterId } from '../types/curriculum';

interface CharacterAvatarProps {
  characterId: CharacterId;
  size?: 'sm' | 'md' | 'lg';
  animated?: boolean;
  speaking?: boolean;
}

const SIZE_MAP = {
  sm: 'w-12 h-12',
  md: 'w-16 h-16 sm:w-20 sm:h-20',
  lg: 'w-24 h-24',
};

const CHAR_ANIM_CLASS: Record<CharacterId, string> = {
  amaru: 'char-anim-amaru',
  sisa: 'char-anim-sisa',
  inti: 'char-anim-inti',
  killa: 'char-anim-killa',
};

const PORTRAIT_IMAGES: Record<CharacterId, string> = {
  amaru: '/src/assets/images/char_amaru_watercolor_1797460810055.jpg',
  sisa: '/src/assets/images/char_sisa_watercolor_1797460809726.jpg',
  inti: '/src/assets/images/char_inti_watercolor_1797460810449.jpg',
  killa: '/src/assets/images/char_killa_watercolor_1797460810334.jpg',
};

export const CharacterAvatar: React.FC<CharacterAvatarProps> = ({
  characterId,
  size = 'md',
  animated = false,
  speaking = false,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const profile = CHARACTERS[characterId];
  const motionCls = speaking
    ? 'char-anim-speaking ring-2 ring-amber-500 ring-offset-2 ring-offset-white'
    : animated
    ? CHAR_ANIM_CLASS[characterId]
    : '';
  const cls = `${SIZE_MAP[size]} shrink-0 rounded-xl border border-[#D6C7B2] bg-[#FBF6EB] overflow-hidden shadow-xs transition-shadow duration-200 ${motionCls}`;

  if (!imgFailed) {
    return (
      <div className={cls}>
        <img
          src={PORTRAIT_IMAGES[characterId]}
          alt={`Retrato ilustrado de ${profile.name}`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className={`w-full h-full object-cover transition-transform duration-300 hover:scale-110 ${
            animated || speaking ? 'char-portrait-alive' : ''
          }`}
        />
      </div>
    );
  }

  // Fallback hand-inked watercolor SVG portrait
  return (
    <div className={cls} aria-hidden="true">
      <svg
        viewBox="0 0 96 96"
        className={`w-full h-full ${animated || speaking ? 'char-portrait-alive' : ''}`}
      >
        <rect width="96" height="96" fill={profile.bgTint} />
        <rect
          x="3"
          y="3"
          width="90"
          height="90"
          rx="10"
          fill="none"
          stroke="#3E2B1E"
          strokeWidth="1.5"
          opacity="0.4"
        />
        <circle cx="48" cy="48" r="34" fill="#FFFBEB" opacity="0.55" />
        <path
          d="M18 96 C20 72 34 66 48 66 C62 66 76 72 78 96 Z"
          fill={profile.accentHex}
          stroke="#2F2118"
          strokeWidth="1.8"
        />
        <circle
          cx="48"
          cy="43"
          r="19"
          fill="#E5AD7B"
          stroke="#2F2118"
          strokeWidth="1.8"
        />
        <path
          d="M29 40 C29 22 67 22 67 40 C60 32 36 32 29 40 Z"
          fill="#292524"
          stroke="#2F2118"
          strokeWidth="1.5"
        />
        <circle cx="41" cy="44" r="2.2" fill="#2F2118" />
        <circle cx="55" cy="44" r="2.2" fill="#2F2118" />
        <path
          d="M42 52 Q48 56 54 52"
          fill="none"
          stroke="#5C361E"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
};
