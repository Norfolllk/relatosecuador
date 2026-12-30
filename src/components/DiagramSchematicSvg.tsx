import React from 'react';
import { DiagramType } from '../types/curriculum';

interface DiagramSchematicSvgProps {
  type: DiagramType;
  selectedIdx?: number;
  climateMode?: 'natural' | 'global';
  alt?: string;
}

export const DiagramSchematicSvg: React.FC<DiagramSchematicSvgProps> = ({
  type,
  selectedIdx = 0,
  climateMode = 'natural',
  alt,
}) => {
  return (
    <svg
      viewBox="0 0 640 320"
      role="img"
      aria-label={alt ?? `Esquema visual: ${type}`}
      className="w-full h-full bg-[#FAF3E3]"
    >
      <defs>
        <linearGradient id="diag-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E6F2FA" />
          <stop offset="100%" stopColor="#FAF3E3" />
        </linearGradient>
        <linearGradient id="diag-parchment" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FDF8EC" />
          <stop offset="100%" stopColor="#F3E6CC" />
        </linearGradient>
      </defs>

      <rect width="640" height="320" fill="url(#diag-parchment)" />
      <rect
        x="10"
        y="10"
        width="620"
        height="300"
        rx="10"
        fill="none"
        stroke="#8C6D46"
        strokeWidth="1.5"
        strokeDasharray="6 4"
        opacity="0.45"
      />

      {type === 'ceramica-regiones' && (
        <g>
          <rect x="20" y="20" width="600" height="280" rx="8" fill="url(#diag-sky)" />
          {/* Three regional pillars */}
          {[
            { x: 40, title: 'COSTA', color: '#C2410C', sub: 'Valdivia · Machalilla · Chorrera' },
            { x: 235, title: 'SIERRA', color: '#92400E', sub: 'Cotocollao · Cerro Narrío' },
            { x: 430, title: 'AMAZONÍA', color: '#047857', sub: 'Cultura Pastaza' },
          ].map((col, idx) => (
            <g
              key={col.title}
              opacity={selectedIdx === idx || (selectedIdx === 1 && idx === 0) ? 1 : 0.85}
            >
              <rect
                x={col.x}
                y="38"
                width="170"
                height="242"
                rx="10"
                fill="#FFFFFF"
                stroke={col.color}
                strokeWidth="2"
              />
              <rect x={col.x} y="38" width="170" height="34" rx="8" fill={col.color} />
              <text
                x={col.x + 85}
                y="60"
                textAnchor="middle"
                fontSize="13"
                fontWeight="700"
                fill="#FFFFFF"
              >
                {col.title}
              </text>
              <text
                x={col.x + 85}
                y="265"
                textAnchor="middle"
                fontSize="10"
                fontWeight="600"
                fill="#44403C"
              >
                {col.sub}
              </text>
            </g>
          ))}
          {/* Costa vessels */}
          <ellipse cx="125" cy="175" rx="34" ry="42" fill="#DC6B3F" stroke="#5C2B16" strokeWidth="2" />
          <path d="M105 140 Q125 110 145 140" fill="none" stroke="#5C2B16" strokeWidth="6" />
          <line x1="125" y1="112" x2="125" y2="126" stroke="#5C2B16" strokeWidth="7" />
          <path d="M98 175 L152 175 M102 190 L148 190" stroke="#FEF3C7" strokeWidth="2" />

          {/* Sierra vessel */}
          <path
            d="M285 190 Q285 140 320 130 Q355 140 355 190 Q345 225 320 225 Q295 225 285 190 Z"
            fill="#A16207"
            stroke="#451A03"
            strokeWidth="2"
          />
          <ellipse cx="320" cy="130" rx="22" ry="7" fill="#78350F" stroke="#451A03" strokeWidth="2" />
          <circle cx="320" cy="176" r="14" fill="none" stroke="#FDE68A" strokeWidth="2" />

          {/* Amazonia bowl */}
          <path
            d="M465 162 Q515 232 565 162 Z"
            fill="#065F46"
            stroke="#022C22"
            strokeWidth="2"
          />
          <ellipse cx="515" cy="162" rx="50" ry="12" fill="#D97706" stroke="#022C22" strokeWidth="2" />
          <path d="M482 184 L548 184 M495 198 L535 198" stroke="#FDE68A" strokeWidth="2" strokeDasharray="4 3" />
        </g>
      )}

      {type === 'sociedades-textil' && (
        <g>
          <rect x="20" y="20" width="600" height="280" rx="8" fill="#FDF6E7" />
          {/* Wooden Andean loom */}
          <rect x="190" y="42" width="260" height="14" rx="4" fill="#78350F" />
          <rect x="190" y="246" width="260" height="14" rx="4" fill="#78350F" />
          <rect x="202" y="42" width="12" height="218" fill="#5C2B16" />
          <rect x="426" y="42" width="12" height="218" fill="#5C2B16" />
          {/* Warp threads */}
          {[235, 255, 275, 295, 315, 335, 355, 375, 395].map((x) => (
            <line key={x} x1={x} y1="56" x2={x} y2="246" stroke="#D6B88C" strokeWidth="2.5" />
          ))}
          {/* Woven colorful bands */}
          <rect x="226" y="90" width="188" height="36" fill="#B91C1C" opacity="0.88" />
          <rect x="226" y="126" width="188" height="28" fill="#D97706" opacity="0.9" />
          <rect x="226" y="154" width="188" height="34" fill="#0F766E" opacity="0.9" />
          <path d="M236 108 L256 96 L276 108 L296 96 L316 108 L336 96 L356 108 L376 96 L396 108" fill="none" stroke="#FEF3C7" strokeWidth="2.5" />
          {/* Cotton & camelid wool side icons */}
          <circle cx="95" cy="135" r="34" fill="#FFFFFF" stroke="#78350F" strokeWidth="2" />
          <circle cx="88" cy="126" r="10" fill="#F5F5F4" stroke="#A8A29E" />
          <circle cx="104" cy="132" r="11" fill="#F5F5F4" stroke="#A8A29E" />
          <circle cx="92" cy="144" r="10" fill="#F5F5F4" stroke="#A8A29E" />
          <text x="95" y="190" textAnchor="middle" fontSize="11" fontWeight="700" fill="#5C2B16">Fibras vegetales</text>

          <circle cx="545" cy="135" r="34" fill="#FEF3C7" stroke="#78350F" strokeWidth="2" />
          <ellipse cx="545" cy="138" rx="18" ry="12" fill="#92400E" />
          <circle cx="557" cy="122" r="8" fill="#92400E" />
          <text x="545" y="190" textAnchor="middle" fontSize="11" fontWeight="700" fill="#5C2B16">Lana y cuero</text>
        </g>
      )}

      {type === 'volcanes-pisos' && (
        <g>
          <rect x="20" y="20" width="600" height="280" rx="8" fill="url(#diag-sky)" />
          {/* Altitude bands */}
          <line x1="35" y1="80" x2="605" y2="80" stroke="#94A3B8" strokeDasharray="4 4" />
          <line x1="35" y1="150" x2="605" y2="150" stroke="#94A3B8" strokeDasharray="4 4" />
          <line x1="35" y1="220" x2="605" y2="220" stroke="#94A3B8" strokeDasharray="4 4" />
          <text x="44" y="72" fontSize="10" fontWeight="700" fill="#0F172A">5000–6310 m · Piso glacial</text>
          <text x="44" y="142" fontSize="10" fontWeight="700" fill="#334155">3500–4800 m · Páramo frío</text>
          <text x="44" y="212" fontSize="10" fontWeight="700" fill="#3F6212">2000–3400 m · Valles templados</text>
          {/* Mountain profile */}
          <path d="M90 290 L210 62 L270 150 L330 78 L395 160 L455 110 L565 290 Z" fill="#6D5843" stroke="#3F2D1E" strokeWidth="2" />
          {/* Snow caps */}
          <path d="M210 62 L182 108 L204 102 L222 115 L236 100 Z" fill="#FFFFFF" />
          <path d="M330 78 L308 115 L328 109 L342 118 L350 107 Z" fill="#FFFFFF" />
          {/* Highlight dot based on selectedIdx */}
          <circle
            cx={[210, 330, 455, 270, 395, 165][selectedIdx % 6]}
            cy={[62, 78, 110, 150, 160, 145][selectedIdx % 6]}
            r="9"
            fill="#EA580C"
            stroke="#FFFFFF"
            strokeWidth="3"
          />
          <text x="210" y="52" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1E293B">Chimborazo</text>
          <text x="330" y="68" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1E293B">Cotopaxi</text>
          <text x="455" y="100" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1E293B">Cayambe</text>
        </g>
      )}

      {type === 'mochila-emergencia' && (
        <g>
          <rect x="20" y="20" width="600" height="280" rx="8" fill="#FFF7ED" />
          {/* Backpack center */}
          <rect x="255" y="62" width="130" height="175" rx="28" fill="#C2410C" stroke="#7C2D12" strokeWidth="3" />
          <rect x="275" y="142" width="90" height="65" rx="12" fill="#EA580C" stroke="#7C2D12" strokeWidth="2" />
          <path d="M292 62 Q320 34 348 62" fill="none" stroke="#7C2D12" strokeWidth="6" />
          <circle cx="320" cy="105" r="18" fill="#FEF3C7" stroke="#7C2D12" strokeWidth="2" />
          <path d="M312 105 H328 M320 97 V113" stroke="#DC2626" strokeWidth="4" />
          {/* Surrounding kit items */}
          {[
            { x: 115, y: 88, label: 'Agua y víveres', color: '#0284C7' },
            { x: 115, y: 165, label: 'Mascarilla y gafas', color: '#0D9488' },
            { x: 115, y: 242, label: 'Documentos', color: '#B45309' },
            { x: 525, y: 88, label: 'Linterna y radio', color: '#CA8A04' },
            { x: 525, y: 165, label: 'Botiquín', color: '#DC2626' },
            { x: 525, y: 242, label: 'Ropa y botas', color: '#4D7C0F' },
          ].map((it) => (
            <g key={it.label}>
              <line x1={it.x < 320 ? it.x + 65 : it.x - 65} y1={it.y} x2={it.x < 320 ? 255 : 385} y2="155" stroke="#D97706" strokeDasharray="4 3" strokeWidth="1.5" />
              <rect x={it.x - 65} y={it.y - 20} width="130" height="38" rx="8" fill="#FFFFFF" stroke={it.color} strokeWidth="2" />
              <circle cx={it.x - 45} cy={it.y - 1} r="7" fill={it.color} />
              <text x={it.x + 8} y={it.y + 3} textAnchor="middle" fontSize="11" fontWeight="700" fill="#1C1917">
                {it.label}
              </text>
            </g>
          ))}
        </g>
      )}

      {type === 'senorios-estructura' && (
        <g>
          <rect x="20" y="20" width="600" height="280" rx="8" fill="#FAF5EB" />
          {/* Hierarchy Pyramid */}
          <polygon points="320,42 150,262 490,262" fill="#FDE68A" stroke="#92400E" strokeWidth="2.5" />
          <line x1="264" y1="114" x2="376" y2="114" stroke="#92400E" strokeWidth="2" />
          <line x1="208" y1="186" x2="432" y2="186" stroke="#92400E" strokeWidth="2" />
          <text x="320" y="94" textAnchor="middle" fontSize="12" fontWeight="800" fill="#78350F">Cacique mayor</text>
          <text x="320" y="156" textAnchor="middle" fontSize="12" fontWeight="700" fill="#78350F">Jefes de ayllu · Mindalaes</text>
          <text x="320" y="232" textAnchor="middle" fontSize="12" fontWeight="700" fill="#78350F">Hatun runa · Camayuj · Minga</text>
          {/* Side badges */}
          <rect x="44" y="102" width="122" height="58" rx="8" fill="#FFFFFF" stroke="#B45309" strokeWidth="1.5" />
          <text x="105" y="126" textAnchor="middle" fontSize="11" fontWeight="700" fill="#78350F">Confederaciones</text>
          <text x="105" y="144" textAnchor="middle" fontSize="10" fill="#57534E">Cayambi · Caranqui</text>
          <rect x="474" y="102" width="122" height="58" rx="8" fill="#FFFFFF" stroke="#047857" strokeWidth="1.5" />
          <text x="535" y="126" textAnchor="middle" fontSize="11" fontWeight="700" fill="#065F46">Tianguez</text>
          <text x="535" y="144" textAnchor="middle" fontSize="10" fill="#57534E">Intercambio en Quito</text>
        </g>
      )}

      {type === 'censo-diversidad' && (
        <g>
          <rect x="20" y="20" width="600" height="280" rx="8" fill="#FFFBEB" />
          {/* 4 regional circles */}
          {[
            { x: 115, label: 'Costa', pct: '50,1 %', r: 50, color: '#0284C7' },
            { x: 265, label: 'Sierra', pct: '44,6 %', r: 45, color: '#B45309' },
            { x: 410, label: 'Amazonía', pct: '5,1 %', r: 30, color: '#059669' },
            { x: 530, label: 'Galápagos', pct: '0,2 %', r: 22, color: '#0F766E' },
          ].map((reg) => (
            <g key={reg.label}>
              <circle cx={reg.x} cy="150" r={reg.r} fill={reg.color} opacity="0.88" />
              <text x={reg.x} y="148" textAnchor="middle" fontSize="13" fontWeight="800" fill="#FFFFFF">
                {reg.pct}
              </text>
              <text x={reg.x} y="226" textAnchor="middle" fontSize="12" fontWeight="700" fill="#292524">
                {reg.label}
              </text>
            </g>
          ))}
          <text x="320" y="54" textAnchor="middle" fontSize="13" fontWeight="700" fill="#78350F">
            Población del Ecuador por regiones naturales (INEC · 15,74 millones)
          </text>
        </g>
      )}

      {type === 'efecto-invernadero' && (
        <g>
          <rect x="20" y="20" width="600" height="280" rx="8" fill="#E0F2FE" />
          <circle cx="95" cy="78" r="38" fill="#F59E0B" />
          <circle cx="385" cy="185" r="95" fill="#0284C7" />
          <path d="M338 140 Q375 118 425 148 Q438 195 395 225 Q352 215 338 140 Z" fill="#15803D" />
          <circle
            cx="385"
            cy="185"
            r="116"
            fill="none"
            stroke={climateMode === 'natural' ? '#10B981' : '#DC2626'}
            strokeWidth={climateMode === 'natural' ? 5 : 14}
            strokeDasharray={climateMode === 'natural' ? '10 6' : 'none'}
            opacity="0.78"
          />
          <line x1="142" y1="95" x2="290" y2="155" stroke="#F59E0B" strokeWidth="4" />
          {climateMode === 'natural' ? (
            <line x1="435" y1="100" x2="540" y2="48" stroke="#0EA5E9" strokeWidth="4" strokeDasharray="7 5" />
          ) : (
            <path d="M425 102 Q475 95 452 142" fill="none" stroke="#DC2626" strokeWidth="5" />
          )}
          <text x="160" y="268" fontSize="12" fontWeight="700" fill={climateMode === 'natural' ? '#065F46' : '#B91C1C'}>
            {climateMode === 'natural' ? 'Equilibrio térmico natural' : 'Exceso de CO₂ atrapa el calor'}
          </text>
        </g>
      )}

      {type === 'tahuantinsuyo-suyos' && (
        <g>
          <rect x="20" y="20" width="600" height="280" rx="8" fill="#FFFBEB" />
          {/* 4 Suyos compass */}
          {[
            { label: 'Chinchaysuyo', sub: 'Noroeste · Ecuador', cx: 230, cy: 100, fill: '#C2410C' },
            { label: 'Antisuyo', sub: 'Noreste · Selva', cx: 410, cy: 100, fill: '#15803D' },
            { label: 'Contisuyo', sub: 'Oeste · Costa sur', cx: 230, cy: 220, fill: '#0284C7' },
            { label: 'Collasuyo', sub: 'Sureste · Altiplano', cx: 410, cy: 220, fill: '#7C2D12' },
          ].map((s, idx) => (
            <g key={s.label}>
              <line x1="320" y1="160" x2={s.cx} y2={s.cy} stroke="#92400E" strokeWidth="2.5" />
              <rect
                x={s.cx - 86}
                y={s.cy - 30}
                width="172"
                height="60"
                rx="12"
                fill={selectedIdx === idx ? s.fill : '#FFFFFF'}
                stroke={s.fill}
                strokeWidth="2.5"
              />
              <text
                x={s.cx}
                y={s.cy - 3}
                textAnchor="middle"
                fontSize="13"
                fontWeight="800"
                fill={selectedIdx === idx ? '#FFFFFF' : '#1C1917'}
              >
                {s.label}
              </text>
              <text
                x={s.cx}
                y={s.cy + 16}
                textAnchor="middle"
                fontSize="10"
                fill={selectedIdx === idx ? '#FEF3C7' : '#57534E'}
              >
                {s.sub}
              </text>
            </g>
          ))}
          <circle cx="320" cy="160" r="34" fill="#B45309" stroke="#FFFFFF" strokeWidth="3" />
          <text x="320" y="164" textAnchor="middle" fontSize="12" fontWeight="800" fill="#FFFFFF">CUSCO</text>
        </g>
      )}

      {type === 'crisis-incario' && (
        <g>
          <rect x="20" y="20" width="600" height="280" rx="8" fill="#FAF5EB" />
          <line x1="75" y1="160" x2="565" y2="160" stroke="#92400E" strokeWidth="4" />
          {[
            { x: 105, yr: 'Fase 1', txt: 'Regalos y diplomacia' },
            { x: 245, yr: 'Fase 2', txt: 'Tambos y Mitmaj' },
            { x: 395, yr: '1525–1532', txt: 'Huáscar vs. Atahualpa' },
            { x: 535, yr: '1533', txt: 'Cajamarca' },
          ].map((node, idx) => (
            <g key={node.yr}>
              <circle
                cx={node.x}
                cy="160"
                r={selectedIdx === idx ? 18 : 13}
                fill={selectedIdx === idx ? '#B45309' : '#FFFFFF'}
                stroke="#78350F"
                strokeWidth="3"
              />
              <text x={node.x} y="122" textAnchor="middle" fontSize="12" fontWeight="800" fill="#78350F">
                {node.yr}
              </text>
              <text x={node.x} y="205" textAnchor="middle" fontSize="11" fontWeight="600" fill="#292524">
                {node.txt}
              </text>
            </g>
          ))}
        </g>
      )}

      {type === 'huellas-ingapirca' && (
        <g>
          <rect x="20" y="20" width="600" height="280" rx="8" fill="#F5F5F0" />
          {/* Andes mountain path */}
          <path d="M90 80 Q210 120 265 155 Q340 200 410 225 Q490 250 545 255" fill="none" stroke="#92400E" strokeWidth="3.5" strokeDasharray="6 4" />
          {[
            { x: 95, y: 82, name: 'Caranqui (Imbabura)' },
            { x: 255, y: 150, name: 'San Agustín de Callo (Cotopaxi)' },
            { x: 405, y: 222, name: 'Tomebamba (Cuenca)' },
            { x: 535, y: 250, name: 'Ingapirca (Cañar)' },
          ].map((site, idx) => (
            <g key={site.name}>
              <rect
                x={site.x - 12}
                y={site.y - 12}
                width="24"
                height="24"
                rx="4"
                fill={selectedIdx === idx ? '#B45309' : '#78350F'}
                stroke="#FFFFFF"
                strokeWidth="2"
              />
              <text
                x={site.x < 450 ? site.x + 22 : site.x - 20}
                y={site.y + 4}
                textAnchor={site.x < 450 ? 'start' : 'end'}
                fontSize="11"
                fontWeight="700"
                fill="#1C1917"
              >
                {site.name}
              </text>
            </g>
          ))}
        </g>
      )}

      {type === 'movilidad-pueblos' && (
        <g>
          <rect x="20" y="20" width="600" height="280" rx="8" fill="#F0FDF4" />
          {/* Central intercultural circle */}
          <circle cx="320" cy="160" r="68" fill="#FEF3C7" stroke="#B45309" strokeWidth="3" />
          <text x="320" y="155" textAnchor="middle" fontSize="13" fontWeight="800" fill="#78350F">Ecuador</text>
          <text x="320" y="173" textAnchor="middle" fontSize="11" fontWeight="700" fill="#92400E">Intercultural</text>
          {[
            { x: 135, y: 88, t: '13 Nacionalidades' },
            { x: 505, y: 88, t: 'Afroecuatorianos' },
            { x: 135, y: 232, t: 'Pueblo Montubio' },
            { x: 505, y: 232, t: 'Movilidad y Remesas' },
          ].map((b, idx) => (
            <g key={b.t}>
              <line x1={b.x} y1={b.y} x2="320" y2="160" stroke="#059669" strokeWidth="2" strokeDasharray="5 4" />
              <rect
                x={b.x - 82}
                y={b.y - 22}
                width="164"
                height="44"
                rx="10"
                fill={selectedIdx === idx ? '#047857' : '#FFFFFF'}
                stroke="#047857"
                strokeWidth="2"
              />
              <text
                x={b.x}
                y={b.y + 4}
                textAnchor="middle"
                fontSize="12"
                fontWeight="700"
                fill={selectedIdx === idx ? '#FFFFFF' : '#064E3B'}
              >
                {b.t}
              </text>
            </g>
          ))}
        </g>
      )}

      {type === 'ecuador-clima' && (
        <g>
          <rect x="20" y="20" width="600" height="280" rx="8" fill="#EFF6FF" />
          {[
            { x: 95, stat: '-28 %', desc: 'Glaciares', bg: '#0284C7' },
            { x: 245, stat: '+0,8 °C', desc: 'Temperatura', bg: '#DC2626' },
            { x: 395, stat: 'Salud', desc: 'Prevención', bg: '#D97706' },
            { x: 545, stat: '3 Tachos', desc: 'Reciclaje', bg: '#15803D' },
          ].map((card, idx) => (
            <g key={card.desc}>
              <rect
                x={card.x - 62}
                y="75"
                width="124"
                height="170"
                rx="14"
                fill="#FFFFFF"
                stroke={selectedIdx === idx ? card.bg : '#CBD5E1'}
                strokeWidth={selectedIdx === idx ? 3 : 1.5}
              />
              <circle cx={card.x} cy="130" r="32" fill={card.bg} />
              <text x={card.x} y="135" textAnchor="middle" fontSize="13" fontWeight="800" fill="#FFFFFF">
                {card.stat}
              </text>
              <text x={card.x} y="205" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1E293B">
                {card.desc}
              </text>
            </g>
          ))}
        </g>
      )}
    </svg>
  );
};
