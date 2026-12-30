import React from 'react';

interface GameArtifactIconProps {
  id: string;
  className?: string;
}

/**
 * Hand-inked storybook SVG artifact illustrations (warm watercolor palette + sepia ink outlines)
 * so every game collectible, fiber, waste item, marine creature, backpack object, and ceramic vessel
 * looks unmistakable and unique.
 */
export const GameArtifactIcon: React.FC<GameArtifactIconProps> = ({
  id,
  className = 'w-10 h-10',
}) => {
  const stroke = '#2F2118';

  switch (id) {
    /* ===== LABERINTO CÁPAC ÑAN (u6-imperio-inca) ===== */
    case 'pututo':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M12 42 C10 28 24 14 40 14 C50 14 56 22 52 32 C48 42 36 50 22 50 C16 50 13 47 12 42 Z" fill="#FDE68A" stroke={stroke} strokeWidth="2.4" />
          <path d="M22 46 C30 44 40 36 42 26 C43 20 38 17 33 19 C26 22 20 30 20 38" fill="none" stroke="#B45309" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M28 40 C34 36 37 30 36 25 C34 22 30 23 28 27" fill="none" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M12 40 L6 46 L12 52 L17 48" fill="#F59E0B" stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
          <path d="M40 14 C44 10 50 8 54 10" fill="none" stroke="#C2410C" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="54" cy="10" r="2.5" fill="#DC2626" stroke={stroke} strokeWidth="1.4" />
        </svg>
      );
    case 'quipu':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M8 16 Q32 10 56 16" fill="none" stroke="#78350F" strokeWidth="4" strokeLinecap="round" />
          <path d="M16 15 L14 52" stroke="#DC2626" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="15" cy="28" r="3" fill="#DC2626" stroke={stroke} strokeWidth="1.3" />
          <circle cx="14.5" cy="40" r="3" fill="#DC2626" stroke={stroke} strokeWidth="1.3" />
          <path d="M27 14 L27 54" stroke="#047857" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="27" cy="24" r="3" fill="#047857" stroke={stroke} strokeWidth="1.3" />
          <circle cx="27" cy="34" r="3" fill="#047857" stroke={stroke} strokeWidth="1.3" />
          <circle cx="27" cy="44" r="3" fill="#047857" stroke={stroke} strokeWidth="1.3" />
          <path d="M39 14 L40 48" stroke="#D97706" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="39.5" cy="30" r="3.2" fill="#D97706" stroke={stroke} strokeWidth="1.3" />
          <path d="M50 15 L52 50" stroke="#1D4ED8" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="51" cy="26" r="2.8" fill="#1D4ED8" stroke={stroke} strokeWidth="1.3" />
          <circle cx="51.5" cy="38" r="2.8" fill="#1D4ED8" stroke={stroke} strokeWidth="1.3" />
        </svg>
      );
    case 'uncu':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M14 14 L50 14 L54 52 L10 52 Z" fill="#B45309" stroke={stroke} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M25 14 L32 24 L39 14" fill="#FAF7F0" stroke={stroke} strokeWidth="2" />
          <rect x="12" y="28" width="40" height="8" fill="#FDE68A" stroke={stroke} strokeWidth="1.6" />
          <polygon points="18,32 22,29 26,32 22,35" fill="#DC2626" />
          <polygon points="28,32 32,29 36,32 32,35" fill="#047857" />
          <polygon points="38,32 42,29 46,32 42,35" fill="#DC2626" />
          <rect x="11" y="42" width="42" height="6" fill="#0F766E" stroke={stroke} strokeWidth="1.4" />
        </svg>
      );
    case 'chasqui':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <circle cx="34" cy="15" r="7.5" fill="#F3C191" stroke={stroke} strokeWidth="2.2" />
          <path d="M26 12 L42 12 L40 7 L28 7 Z" fill="#DC2626" stroke={stroke} strokeWidth="1.6" />
          <path d="M36 7 L43 2" stroke="#FBBF24" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M26 24 L40 24 L44 40 L24 40 Z" fill="#D97706" stroke={stroke} strokeWidth="2.2" />
          <path d="M24 27 L14 34" stroke={stroke} strokeWidth="4" strokeLinecap="round" />
          <path d="M40 27 L52 22" stroke={stroke} strokeWidth="4" strokeLinecap="round" />
          <path d="M28 40 L18 54" stroke={stroke} strokeWidth="4.2" strokeLinecap="round" />
          <path d="M39 40 L48 52 L54 48" stroke={stroke} strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'cusco':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <circle cx="32" cy="24" r="11" fill="#FBBF24" stroke={stroke} strokeWidth="2" />
          <path d="M12 52 L16 28 L48 28 L52 52 Z" fill="#D6C7B2" stroke={stroke} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M25 52 L27 36 L37 36 L39 52 Z" fill="#44403C" stroke={stroke} strokeWidth="2" />
          <path d="M16 36 L48 36 M14 44 L50 44" stroke="#78716C" strokeWidth="1.4" />
          <path d="M32 6 L32 10 M16 14 L19 17 M48 14 L45 17" stroke="#D97706" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    /* ===== RECICLAJE (u6-cambio-climatico-ec) ===== */
    case 'rb1':
    case 'cuaderno':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="14" y="10" width="36" height="44" rx="4" fill="#DBEAFE" stroke={stroke} strokeWidth="2.4" />
          <path d="M22 10 L22 54" stroke="#1D4ED8" strokeWidth="2.4" />
          <path d="M27 22 H44 M27 30 H44 M27 38 H38" stroke="#1E3A8A" strokeWidth="2" strokeLinecap="round" />
          <circle cx="14" cy="18" r="2.2" fill="#93C5FD" stroke={stroke} strokeWidth="1.4" />
          <circle cx="14" cy="32" r="2.2" fill="#93C5FD" stroke={stroke} strokeWidth="1.4" />
          <circle cx="14" cy="46" r="2.2" fill="#93C5FD" stroke={stroke} strokeWidth="1.4" />
        </svg>
      );
    case 'rb2':
    case 'platano':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M32 14 C36 22 46 32 52 44 C42 46 36 38 32 28 C28 38 22 46 12 44 C18 32 28 22 32 14 Z" fill="#FCD34D" stroke={stroke} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M32 14 L32 28 C34 38 38 48 30 52 C24 48 26 38 28 28" fill="#FDE68A" stroke={stroke} strokeWidth="2" />
          <rect x="29" y="8" width="6" height="7" rx="1.5" fill="#78350F" stroke={stroke} strokeWidth="1.6" />
        </svg>
      );
    case 'rb3':
    case 'frasco':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="22" y="10" width="20" height="7" rx="2" fill="#94A3B8" stroke={stroke} strokeWidth="2" />
          <path d="M22 17 L18 24 L18 50 Q18 54 22 54 L42 54 Q46 54 46 50 L46 24 L42 17 Z" fill="#A7F3D0" stroke={stroke} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M24 28 V46" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" opacity="0.8" />
        </svg>
      );
    case 'rb4':
    case 'carton':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <polygon points="10,24 32,12 54,24 32,36" fill="#FCD34D" stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="10,24 32,36 32,54 10,42" fill="#D97706" stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="54,24 32,36 32,54 54,42" fill="#B45309" stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M21 18 L43 30" stroke="#92400E" strokeWidth="2.5" />
        </svg>
      );
    case 'rb5':
    case 'naranja':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <circle cx="30" cy="36" r="18" fill="#FB923C" stroke={stroke} strokeWidth="2.4" />
          <path d="M30 18 Q36 8 46 12 Q42 22 30 18 Z" fill="#22C55E" stroke={stroke} strokeWidth="2" />
          <circle cx="24" cy="30" r="2" fill="#FED7AA" />
          <circle cx="38" cy="40" r="2" fill="#EA580C" />
          <circle cx="26" cy="44" r="1.5" fill="#EA580C" />
        </svg>
      );
    case 'rb6':
    case 'botella':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="27" y="8" width="10" height="6" rx="1.5" fill="#059669" stroke={stroke} strokeWidth="1.8" />
          <path d="M27 14 L23 26 L23 50 Q23 54 27 54 H37 Q41 54 41 50 V26 L37 14 Z" fill="#6EE7B7" stroke={stroke} strokeWidth="2.2" />
          <rect x="23" y="30" width="18" height="10" fill="#ECFDF5" stroke={stroke} strokeWidth="1.5" />
          <path d="M28 35 H36" stroke="#047857" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'rb7':
    case 'periodico':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="10" y="14" width="44" height="36" rx="3" fill="#E2E8F0" stroke={stroke} strokeWidth="2.4" />
          <rect x="16" y="20" width="16" height="12" fill="#93C5FD" stroke={stroke} strokeWidth="1.5" />
          <path d="M36 22 H48 M36 28 H48 M16 38 H48 M16 44 H42" stroke="#334155" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'rb8':
    case 'hojas':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M16 48 Q10 20 38 14 Q44 40 16 48 Z" fill="#4ADE80" stroke={stroke} strokeWidth="2.2" />
          <path d="M16 48 L34 22" stroke="#166534" strokeWidth="2" strokeLinecap="round" />
          <path d="M32 52 Q36 32 54 28 Q54 48 32 52 Z" fill="#FBBF24" stroke={stroke} strokeWidth="2.2" />
          <path d="M32 52 L49 34" stroke="#92400E" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'rb9':
    case 'tarro':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="20" y="16" width="24" height="36" rx="6" fill="#D1FAE5" stroke={stroke} strokeWidth="2.4" />
          <rect x="22" y="10" width="20" height="8" rx="2" fill="#FCA5A5" stroke={stroke} strokeWidth="2" />
          <rect x="22" y="28" width="20" height="12" fill="#FEF3C7" stroke={stroke} strokeWidth="1.5" />
          <circle cx="32" cy="34" r="3" fill="#B45309" />
        </svg>
      );

    /* ===== PATRULLA GALÁPAGOS (u3-galapagos) ===== */
    case 'op1':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M12 46 Q24 14 40 12 Q34 28 48 46 Z" fill="#64748B" stroke={stroke} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M6 48 Q18 42 32 48 T58 48" fill="none" stroke="#0EA5E9" strokeWidth="4" strokeLinecap="round" />
          <line x1="14" y1="14" x2="50" y2="50" stroke="#DC2626" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 'op2':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <ellipse cx="32" cy="36" rx="11" ry="16" fill="#EA580C" stroke={stroke} strokeWidth="2.4" />
          <path d="M22 24 C12 20 10 12 18 10 C22 10 24 16 24 22" fill="#FB923C" stroke={stroke} strokeWidth="2.2" />
          <path d="M42 24 C52 20 54 12 46 10 C42 10 40 16 40 22" fill="#FB923C" stroke={stroke} strokeWidth="2.2" />
          <path d="M28 20 L20 6 M36 20 L44 6" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
          <path d="M25 50 L20 56 H44 L39 50 Z" fill="#C2410C" stroke={stroke} strokeWidth="2" />
        </svg>
      );
    case 'op3':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="10" y="16" width="44" height="32" rx="4" fill="#CBD5E1" stroke={stroke} strokeWidth="2.4" />
          <path d="M18 16 V48 M26 16 V48 M34 16 V48 M42 16 V48 M10 24 H54 M10 32 H54 M10 40 H54" stroke="#475569" strokeWidth="1.6" />
          <line x1="12" y1="12" x2="52" y2="52" stroke="#DC2626" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 'op4':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M12 52 Q28 32 36 12" fill="none" stroke="#92400E" strokeWidth="4" strokeLinecap="round" />
          <path d="M36 12 Q46 24 44 40 Q44 48 36 48 Q30 48 30 40" fill="none" stroke="#0369A1" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="30" cy="40" r="3" fill="#38BDF8" stroke={stroke} strokeWidth="1.5" />
        </svg>
      );
    case 'op5':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <ellipse cx="32" cy="38" rx="16" ry="12" fill="#92400E" stroke={stroke} strokeWidth="2.4" />
          <circle cx="32" cy="24" r="9" fill="#B45309" stroke={stroke} strokeWidth="2.2" />
          <circle cx="29" cy="22" r="1.8" fill={stroke} />
          <circle cx="35" cy="22" r="1.8" fill={stroke} />
          <ellipse cx="32" cy="27" rx="3" ry="2" fill="#FDE68A" />
          <path d="M16 40 L8 46 M48 40 L56 46" stroke="#78350F" strokeWidth="5" strokeLinecap="round" />
        </svg>
      );
    case 'op6':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="12" y="24" width="40" height="18" rx="9" fill="#7C3AED" stroke={stroke} strokeWidth="2.4" />
          <circle cx="22" cy="30" r="2.2" fill="#DDD6FE" />
          <circle cx="32" cy="36" r="2.2" fill="#DDD6FE" />
          <circle cx="42" cy="30" r="2.2" fill="#DDD6FE" />
          <circle cx="28" cy="26" r="1.8" fill="#C4B5FD" />
          <circle cx="38" cy="38" r="1.8" fill="#C4B5FD" />
        </svg>
      );
    case 'op7':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <polygon points="32,8 39,24 56,26 43,38 47,54 32,45 17,54 21,38 8,26 25,24" fill="#FB7185" stroke={stroke} strokeWidth="2.4" strokeLinejoin="round" />
          <circle cx="32" cy="32" r="4" fill="#FFE4E6" stroke={stroke} strokeWidth="1.5" />
        </svg>
      );

    /* ===== TELAR FIBRAS (u4-sociedades-textil) ===== */
    case 'lv1':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <circle cx="26" cy="28" r="10" fill="#F8FAFC" stroke={stroke} strokeWidth="2.2" />
          <circle cx="38" cy="28" r="10" fill="#F8FAFC" stroke={stroke} strokeWidth="2.2" />
          <circle cx="32" cy="20" r="10" fill="#FFFFFF" stroke={stroke} strokeWidth="2.2" />
          <path d="M18 38 Q32 48 46 38 L38 50 L32 44 L26 50 Z" fill="#15803D" stroke={stroke} strokeWidth="2" />
        </svg>
      );
    case 'lv2':
    case 'lv4':
    case 'lv8':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="18" y="10" width="28" height="8" rx="2" fill="#475569" stroke={stroke} strokeWidth="2" />
          <rect x="20" y="18" width="24" height="28" fill="#94A3B8" stroke={stroke} strokeWidth="2" />
          <path d="M20 24 H44 M20 30 H44 M20 36 H44 M20 42 H44" stroke="#E2E8F0" strokeWidth="2" />
          <rect x="18" y="46" width="28" height="8" rx="2" fill="#475569" stroke={stroke} strokeWidth="2" />
        </svg>
      );
    case 'lv3':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <circle cx="32" cy="34" r="18" fill="#D97706" stroke={stroke} strokeWidth="2.4" />
          <path d="M18 26 Q32 36 46 26 M16 36 Q32 46 48 36 M22 18 Q32 28 42 18" fill="none" stroke="#FEF3C7" strokeWidth="2.4" />
          <path d="M46 44 Q56 46 54 54" fill="none" stroke="#B45309" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'lv5':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <ellipse cx="32" cy="36" rx="18" ry="14" fill="#A16207" stroke={stroke} strokeWidth="2.4" />
          <path d="M16 32 L48 32 M16 40 L48 40 M24 23 L24 49 M40 23 L40 49" stroke="#FDE68A" strokeWidth="2" />
        </svg>
      );
    case 'lv6':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M32 54 V12" stroke="#166534" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M32 42 L14 32 M32 42 L50 32 M32 30 L18 18 M32 30 L46 18" stroke="#15803D" strokeWidth="5" strokeLinecap="round" />
          <circle cx="32" cy="14" r="5" fill="#4ADE80" stroke={stroke} strokeWidth="1.8" />
        </svg>
      );
    case 'lv7':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M14 20 H44 A8 8 0 0 1 44 50 H14 Z" fill="#92400E" stroke={stroke} strokeWidth="2.4" />
          <ellipse cx="18" cy="35" rx="6" ry="15" fill="#D97706" stroke={stroke} strokeWidth="2" />
          <circle cx="18" cy="35" r="2.5" fill="#78350F" />
        </svg>
      );

    /* ===== TRUEQUE (u4-nomadismo-valdivia) ===== */
    case 'spondylus':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M32 52 C14 48 10 28 20 18 C26 12 38 12 44 18 C54 28 50 48 32 52 Z" fill="#E11D48" stroke={stroke} strokeWidth="2.4" />
          <path d="M32 50 L20 22 M32 50 L32 16 M32 50 L44 22" stroke="#FFE4E6" strokeWidth="2" strokeLinecap="round" />
          <path d="M18 16 L12 10 M32 12 L32 5 M46 16 L52 10" stroke="#F43F5E" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'pescado':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <ellipse cx="30" cy="32" rx="18" ry="11" fill="#38BDF8" stroke={stroke} strokeWidth="2.4" />
          <polygon points="46,32 58,20 58,44" fill="#0284C7" stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="20" cy="29" r="2.5" fill={stroke} />
          <path d="M28 24 Q34 32 28 40" fill="none" stroke="#E0F2FE" strokeWidth="2" />
        </svg>
      );
    case 'sal':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M22 18 H42 L48 50 Q48 54 44 54 H20 Q16 54 16 50 Z" fill="#F5F5F4" stroke={stroke} strokeWidth="2.4" />
          <path d="M22 18 L18 10 H46 L42 18" fill="#E7E5E4" stroke={stroke} strokeWidth="2" />
          <path d="M20 24 H44" stroke="#B45309" strokeWidth="3" />
          <circle cx="28" cy="38" r="2" fill="#A8A29E" />
          <circle cx="36" cy="42" r="2" fill="#A8A29E" />
          <circle cx="32" cy="34" r="2" fill="#78716C" />
        </svg>
      );

    /* ===== MOCHILA (u4-volcanes-climas) ===== */
    case 'm1':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="26" y="8" width="12" height="6" rx="2" fill="#0284C7" stroke={stroke} strokeWidth="1.8" />
          <rect x="20" y="14" width="24" height="40" rx="6" fill="#BAE6FD" stroke={stroke} strokeWidth="2.2" />
          <path d="M20 34 Q32 28 44 34 V48 Q44 54 38 54 H26 Q20 54 20 48 Z" fill="#0EA5E9" stroke={stroke} strokeWidth="1.6" />
        </svg>
      );
    case 'm2':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <polygon points="36,16 56,8 56,36 36,28" fill="#FEF08A" opacity="0.85" />
          <rect x="10" y="20" width="26" height="14" rx="3" fill="#475569" stroke={stroke} strokeWidth="2.2" />
          <rect x="34" y="17" width="6" height="20" rx="1.5" fill="#F59E0B" stroke={stroke} strokeWidth="2" />
          <rect x="18" y="24" width="8" height="4" rx="1" fill="#EF4444" />
        </svg>
      );
    case 'm3':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M14 24 H50 V42 Q32 54 14 42 Z" fill="#E0F2FE" stroke={stroke} strokeWidth="2.4" />
          <path d="M14 28 Q6 28 8 36 T14 40 M50 28 Q58 28 56 36 T50 40" fill="none" stroke={stroke} strokeWidth="2" />
          <path d="M20 32 H44 M22 39 H42" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'm4':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="10" y="18" width="44" height="34" rx="6" fill="#FFFFFF" stroke={stroke} strokeWidth="2.4" />
          <path d="M24 18 V12 H40 V18" fill="none" stroke={stroke} strokeWidth="2.6" />
          <rect x="28" y="25" width="8" height="20" fill="#DC2626" rx="1" />
          <rect x="22" y="31" width="20" height="8" fill="#DC2626" rx="1" />
        </svg>
      );
    case 'm5':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <line x1="20" y1="22" x2="48" y2="8" stroke={stroke} strokeWidth="2.6" strokeLinecap="round" />
          <rect x="12" y="22" width="40" height="28" rx="4" fill="#F59E0B" stroke={stroke} strokeWidth="2.4" />
          <circle cx="25" cy="36" r="8" fill="#44403C" stroke={stroke} strokeWidth="1.8" />
          <rect x="38" y="29" width="8" height="6" fill="#FEF3C7" stroke={stroke} strokeWidth="1.5" />
          <circle cx="42" cy="42" r="3" fill="#44403C" />
        </svg>
      );
    case 'm6':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="16" y="14" width="32" height="38" rx="4" fill="#E2E8F0" stroke={stroke} strokeWidth="2.4" />
          <rect x="16" y="24" width="32" height="18" fill="#FB923C" stroke={stroke} strokeWidth="1.8" />
          <circle cx="32" cy="33" r="4" fill="#FDE68A" />
          <ellipse cx="32" cy="14" rx="16" ry="4" fill="#CBD5E1" stroke={stroke} strokeWidth="2" />
        </svg>
      );
    case 'm7':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="12" y="16" width="40" height="32" rx="4" fill="#FEF3C7" stroke={stroke} strokeWidth="2.4" />
          <rect x="17" y="23" width="12" height="15" rx="2" fill="#93C5FD" stroke={stroke} strokeWidth="1.6" />
          <path d="M33 25 H46 M33 32 H46 M33 39 H42" stroke="#78350F" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'm8':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M14 26 A14 14 0 1 1 32 48 H12 V34 Z" fill="#EF4444" stroke={stroke} strokeWidth="2.4" />
          <circle cx="28" cy="32" r="5" fill="#FEE2E2" stroke={stroke} strokeWidth="1.8" />
          <path d="M46 18 L54 12 M48 28 H56" stroke="#D97706" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'm9':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="8" y="22" width="48" height="22" rx="11" fill="#64748B" stroke={stroke} strokeWidth="2.4" />
          <path d="M18 33 H26 M22 29 V37" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="42" cy="30" r="2.6" fill="#EF4444" />
          <circle cx="47" cy="35" r="2.6" fill="#3B82F6" />
        </svg>
      );
    case 'm10':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <polygon points="22,30 42,30 32,56" fill="#FBBF24" stroke={stroke} strokeWidth="2.2" />
          <circle cx="26" cy="26" r="8" fill="#FDA4AF" stroke={stroke} strokeWidth="2" />
          <circle cx="38" cy="26" r="8" fill="#FEF3C7" stroke={stroke} strokeWidth="2" />
          <circle cx="32" cy="18" r="8" fill="#A7F3D0" stroke={stroke} strokeWidth="2" />
        </svg>
      );
    case 'm11':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M24 14 H40 L37 24 Q48 34 40 50 H24 Q16 34 27 24 Z" fill="#BAE6FD" stroke={stroke} strokeWidth="2.2" />
          <circle cx="32" cy="10" r="4" fill="#F43F5E" />
          <path d="M32 14 V22" stroke="#15803D" strokeWidth="2" />
        </svg>
      );
    case 'm12':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M12 44 H52 Q50 28 32 28 H14 Z" fill="#CBD5E1" stroke={stroke} strokeWidth="2.2" />
          <path d="M18 28 V20 H40 V28" fill="none" stroke="#475569" strokeWidth="3.5" strokeLinejoin="round" />
          <rect x="12" y="44" width="40" height="5" fill="#475569" stroke={stroke} strokeWidth="1.6" />
        </svg>
      );

    /* ===== CERÁMICA (u4-ceramica) ===== */
    case 'ce1':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <circle cx="32" cy="18" r="8" fill="#B45309" stroke={stroke} strokeWidth="2" />
          <path d="M24 26 Q32 30 40 26 L38 52 L26 52 Z" fill="#D97706" stroke={stroke} strokeWidth="2" />
          <path d="M24 14 H40" stroke="#78350F" strokeWidth="3" />
          <circle cx="29" cy="18" r="1.4" fill="#FEF3C7" />
          <circle cx="35" cy="18" r="1.4" fill="#FEF3C7" />
        </svg>
      );
    case 'ce2':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <ellipse cx="32" cy="40" rx="16" ry="13" fill="#B91C1C" stroke={stroke} strokeWidth="2.2" />
          <path d="M22 30 Q22 14 32 14 Q42 14 42 30" fill="none" stroke="#991B1B" strokeWidth="5" />
          <rect x="29" y="8" width="6" height="9" fill="#991B1B" stroke={stroke} strokeWidth="1.8" />
        </svg>
      );
    case 'ce3':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <ellipse cx="30" cy="40" rx="15" ry="12" fill="#0F766E" stroke={stroke} strokeWidth="2.2" />
          <rect x="38" y="16" width="6" height="16" rx="2" fill="#14B8A6" stroke={stroke} strokeWidth="1.8" />
          <path d="M18 38 Q30 30 42 38" stroke="#CCFBF1" strokeWidth="2" fill="none" />
          <path d="M46 12 Q52 8 54 14" stroke="#0284C7" strokeWidth="2" fill="none" strokeLinecap="round" />
        </svg>
      );
    case 'ce4':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M14 26 H50 L44 50 H20 Z" fill="#92400E" stroke={stroke} strokeWidth="2.2" />
          <path d="M16 34 H48" stroke="#FDE68A" strokeWidth="2.5" strokeDasharray="4 4" />
        </svg>
      );
    case 'ce5':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M24 12 H40 L37 22 Q50 32 42 50 H22 Q14 32 27 22 Z" fill="#EA580C" stroke={stroke} strokeWidth="2.2" />
          <path d="M20 38 H44" stroke="#FFEDD5" strokeWidth="2.4" />
        </svg>
      );
    case 'ce6':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M14 24 Q32 60 50 24 Z" fill="#57534E" stroke={stroke} strokeWidth="2.2" />
          <path d="M20 30 H44 M24 37 H40" stroke="#FDE68A" strokeWidth="2" strokeDasharray="2 3" />
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <circle cx="32" cy="32" r="22" fill="#FEF3C7" stroke={stroke} strokeWidth="2.2" />
          <polygon points="32,16 37,27 49,28 40,36 42,48 32,42 22,48 24,36 15,28 27,27" fill="#D97706" stroke={stroke} strokeWidth="1.6" />
        </svg>
      );
  }
};
