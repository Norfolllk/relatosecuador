import React, { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { DIAGRAM_HIGHLIGHTS } from '../data/diagramHotspots';
import { DIAGRAM_VISUALS } from '../data/diagramImages';
import { DiagramType } from '../types/curriculum';
import { DiagramSchematicSvg } from './DiagramSchematicSvg';

interface InteractiveDiagramProps {
  type: DiagramType;
}

export const InteractiveDiagram: React.FC<InteractiveDiagramProps> = ({ type }) => {
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});
  const [climateMode, setClimateMode] = useState<'natural' | 'global'>('natural');
  const [imgError, setImgError] = useState<boolean>(false);

  useEffect(() => {
    setSelectedIdx(0);
    setImgError(false);
  }, [type]);

  const toggleItem = (id: string) => {
    setCheckedItems((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const visualMeta = DIAGRAM_VISUALS[type];
  const highlightGroups = DIAGRAM_HIGHLIGHTS[type];
  const effectiveSelectedIdx =
    type === 'efecto-invernadero'
      ? climateMode === 'natural'
        ? 0
        : 1
      : selectedIdx;
  const activeGroup =
    highlightGroups && highlightGroups.length > 0
      ? highlightGroups[effectiveSelectedIdx] ?? highlightGroups[0]
      : undefined;
  const maskId = `diagram-spotlight-${type}`;

  const renderVisualPlate = () => {
    if (visualMeta?.artworkSrc && !imgError) {
      return (
        <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-stone-200 bg-[#FAF3E3]">
          <img
            src={visualMeta.artworkSrc}
            alt={visualMeta.caption}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover select-none"
          />

          {/* Interactive SVG Spotlight Mask illuminating the selected region */}
          {highlightGroups && activeGroup && (
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full"
              aria-hidden="true"
            >
              <defs>
                <mask id={maskId}>
                  <rect x="0" y="0" width="100" height="100" fill="white" />
                  {activeGroup.regions.map((r, i) =>
                    r.shape === 'ellipse' ? (
                      <ellipse
                        key={i}
                        cx={r.x + r.w / 2}
                        cy={r.y + r.h / 2}
                        rx={r.w / 2}
                        ry={r.h / 2}
                        fill="black"
                      />
                    ) : (
                      <rect
                        key={i}
                        x={r.x}
                        y={r.y}
                        width={r.w}
                        height={r.h}
                        rx="2.2"
                        fill="black"
                      />
                    )
                  )}
                </mask>
              </defs>

              {/* Softly dim non-selected regions so the chosen part stands out brightly */}
              <rect
                x="0"
                y="0"
                width="100"
                height="100"
                fill="rgba(28, 25, 23, 0.44)"
                mask={`url(#${maskId})`}
                className="transition-all duration-200 pointer-events-none"
              />

              {/* Glowing amber border framing the active region(s) */}
              {activeGroup.regions.map((r, i) =>
                r.shape === 'ellipse' ? (
                  <g key={`hl-${i}`} className="pointer-events-none">
                    <ellipse
                      cx={r.x + r.w / 2}
                      cy={r.y + r.h / 2}
                      rx={r.w / 2}
                      ry={r.h / 2}
                      fill="none"
                      stroke="#FEF3C7"
                      strokeWidth="1.6"
                      opacity="0.7"
                    />
                    <ellipse
                      cx={r.x + r.w / 2}
                      cy={r.y + r.h / 2}
                      rx={r.w / 2}
                      ry={r.h / 2}
                      fill="none"
                      stroke="#F59E0B"
                      strokeWidth="0.85"
                    />
                  </g>
                ) : (
                  <g key={`hl-${i}`} className="pointer-events-none">
                    <rect
                      x={r.x}
                      y={r.y}
                      width={r.w}
                      height={r.h}
                      rx="2.2"
                      fill="none"
                      stroke="#FEF3C7"
                      strokeWidth="1.6"
                      opacity="0.75"
                    />
                    <rect
                      x={r.x}
                      y={r.y}
                      width={r.w}
                      height={r.h}
                      rx="2.2"
                      fill="none"
                      stroke="#F59E0B"
                      strokeWidth="0.85"
                    />
                  </g>
                )
              )}

              {/* Make every region directly clickable on the artwork */}
              {highlightGroups.map((group, gIdx) =>
                group.regions.map((r, rIdx) => {
                  const handlePick = () => {
                    if (type === 'efecto-invernadero') {
                      setClimateMode(gIdx === 0 ? 'natural' : 'global');
                    } else {
                      setSelectedIdx(gIdx);
                    }
                  };
                  return r.shape === 'ellipse' ? (
                    <ellipse
                      key={`hit-${gIdx}-${rIdx}`}
                      cx={r.x + r.w / 2}
                      cy={r.y + r.h / 2}
                      rx={r.w / 2}
                      ry={r.h / 2}
                      fill="transparent"
                      className="cursor-pointer"
                      onClick={handlePick}
                    />
                  ) : (
                    <rect
                      key={`hit-${gIdx}-${rIdx}`}
                      x={r.x}
                      y={r.y}
                      width={r.w}
                      height={r.h}
                      fill="transparent"
                      className="cursor-pointer"
                      onClick={handlePick}
                    />
                  );
                })
              )}
            </svg>
          )}

          {/* Small high-contrast label of the illuminated zone */}
          {activeGroup && (
            <div className="pointer-events-none absolute left-3 bottom-3 px-2.5 py-1 rounded-lg bg-stone-950/85 text-amber-100 text-[11px] font-semibold shadow-sm">
              Resaltado: <span className="text-white">{activeGroup.label}</span>
            </div>
          )}
        </div>
      );
    }
    return (
      <div className="relative aspect-[2/1] w-full overflow-hidden rounded-xl border border-stone-200 bg-[#FAF3E3]">
        <DiagramSchematicSvg
          type={type}
          selectedIdx={effectiveSelectedIdx}
          climateMode={climateMode}
          alt={visualMeta?.caption}
        />
      </div>
    );
  };

  if (type === 'cultivos-americanos') {
    const systems = [
      {
        name: 'Conuco',
        zone: 'Trópico húmedo',
        crops: 'Yuca, ñame, camote, fréjol, pimiento, papaya',
        desc: 'Se rozaba por espacios dejando la mayor parte de árboles para que la hojarasca nutra el suelo.',
      },
      {
        name: 'Milpa',
        zone: 'Cultivos extensivos',
        crops: 'Maíz y granos',
        desc: 'Se limpiaba toda la vegetación y luego la tierra debía descansar para recuperar nutrientes. Usado en Santa Elena (~2000 a. C.).',
      },
      {
        name: 'Canales camellones',
        zone: 'Cuenca del río Guayas y Sierra',
        crops: 'Cultivos variados junto a canales de agua',
        desc: 'Campos elevados rodeados de agua para controlar inundaciones y mantener la humedad.',
      },
      {
        name: 'Terrazas',
        zone: 'Laderas de montaña (Costa y Sierra)',
        crops: 'Maíz (se hallaron piedras de moler)',
        desc: 'Escalones en las montañas que aprovechan la garúa y evitan que la lluvia arrastre el suelo.',
      },
    ];
    const active = systems[selectedIdx] ?? systems[0];
    return (
      <div className="p-4 sm:p-5 bg-[#F8FAFC] text-stone-900 space-y-4">
        {renderVisualPlate()}

        <div>
          <p className="text-xs font-medium text-stone-500 mb-2">
            Haz clic en cada sistema agrícola para ver cómo funcionaba:
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {systems.map((sys, idx) => (
              <button
                key={sys.name}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className={`px-3 py-2 text-xs font-semibold rounded-lg border text-left transition-colors ${
                  selectedIdx === idx
                    ? 'bg-amber-700 text-white border-amber-700'
                    : 'bg-white text-stone-700 border-stone-200 hover:border-amber-600'
                }`}
              >
                {sys.name}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white border border-stone-200 rounded-xl p-4 space-y-1.5">
          <div className="text-xs font-medium text-amber-800">{active.zone}</div>
          <h4 className="text-base font-bold text-stone-900">{active.name}</h4>
          <p className="text-xs text-stone-700 leading-relaxed">{active.desc}</p>
          <p className="text-xs text-stone-600 pt-1">
            <strong className="text-stone-800">Cultivos:</strong> {active.crops}
          </p>
        </div>
      </div>
    );
  }

  if (type === 'culturas-tempranas') {
    const cultures = [
      { year: '9000 a. C.', name: 'Las Vegas', place: 'Santa Elena', fact: 'Caza, pesca, agricultura incipiente y los amantes de Sumpa.' },
      { year: '3500 a. C.', name: 'Valdivia', place: 'Guayas, Santa Elena, Manabí, Los Ríos, El Oro', fact: 'Primera sociedad agrícola del Ecuador; venus de Valdivia.' },
      { year: '1800–1500 a. C.', name: 'Machalilla', place: 'Costa sur de Manabí', fact: 'Continuación de Valdivia; famosa por sus cerámicas de color rojo.' },
      { year: '1500 a. C.–500 d. C.', name: 'Chorrera', place: 'Los Ríos hasta Alausí', fact: 'Gran expansión cultural y figuras hechas en molde.' },
    ];
    return (
      <div className="p-4 sm:p-5 bg-[#F8FAFC] space-y-4">
        {renderVisualPlate()}
        <p className="text-xs font-medium text-stone-500">
          Línea de tiempo interactiva · Culturas tempranas del Ecuador
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {cultures.map((c, idx) => (
            <button
              key={c.name}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              className={`p-3.5 rounded-xl border text-left transition-colors ${
                selectedIdx === idx ? 'bg-amber-50 border-amber-600' : 'bg-white border-stone-200 hover:border-stone-300'
              }`}
            >
              <div className="font-mono text-xs text-amber-800 tabular-nums">{c.year} · {c.place}</div>
              <div className="text-sm font-bold text-stone-900 mt-0.5">{c.name}</div>
              <p className="text-xs text-stone-600 mt-1 leading-relaxed">{c.fact}</p>
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (type === 'amazonia-rios') {
    const systems = [
      {
        basin: 'Sistema del río Napo',
        rivers: 'Río Coca, Curaray, Tiputini, Yasuní, Aguarico, Cofanes, Eno, Shushufindi',
        detail: 'Atraviesa el norte amazónico ecuatoriano junto a lagunas como Cuyabeno y Limoncocha.',
      },
      {
        basin: 'Sistema del río Pastaza',
        rivers: 'Nace de los ríos Patate y Chambo; recibe al Cutuchi, Topo, Tigre, Encanto y Zúñac',
        detail: 'Conecta los Andes centrales con las llanuras del Oriente hasta llevar sus aguas al Amazonas.',
      },
      {
        basin: 'Sistema del río Santiago',
        rivers: 'Río Namangoza, Upano, Zamora, Malacatos, Nambija, Nangaritza, Bobonaza',
        detail: 'Recorre el sur de la Amazonía ecuatoriana entre las cordilleras del Cóndor y Cutucú.',
      },
    ];
    const active = systems[selectedIdx] ?? systems[0];
    return (
      <div className="p-4 sm:p-5 bg-[#F8FAFC] space-y-4">
        {renderVisualPlate()}
        <div>
          <p className="text-xs font-medium text-stone-500 mb-2">
            Región Amazónica · 115 613 km² · Selecciona una cuenca fluvial:
          </p>
          <div className="flex flex-wrap gap-2">
            {systems.map((s, idx) => (
              <button
                key={s.basin}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className={`px-3 py-2 text-xs font-semibold rounded-lg border transition-colors ${
                  selectedIdx === idx
                    ? 'bg-emerald-700 text-white border-emerald-700'
                    : 'bg-white text-stone-700 border-stone-200 hover:border-emerald-600'
                }`}
              >
                {s.basin}
              </button>
            ))}
          </div>
        </div>
        <div className="bg-white border border-stone-200 rounded-xl p-4 space-y-2">
          <h4 className="text-sm font-bold text-stone-900">{active.basin}</h4>
          <p className="text-xs text-stone-700 leading-relaxed">{active.detail}</p>
          <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-100 rounded-lg p-2.5">
            <strong>Ríos que lo forman:</strong> {active.rivers}
          </p>
          <p className="text-xs text-stone-500">
            Lagunas importantes: Yanacocha, Lagartococha, Cuyabeno, Lago Agrio, Taracea, Jatuncocha, Puyopungo.
          </p>
        </div>
      </div>
    );
  }

  if (type === 'galapagos-islas') {
    const items = [
      { label: 'Isla Isabela', stat: '4588 km²', note: 'La isla más grande; alberga al volcán Wolf (1707 m) y Cerro Azul (1640 m).' },
      { label: 'Isla Santa Cruz', stat: '986 km²', note: 'Centro poblado y hogar de la Estación Científica Charles Darwin.' },
      { label: 'Isla Fernandina', stat: '642 km²', note: 'Posee el volcán Fernandina (1476 m) y fauna marina única.' },
      { label: 'Isla San Cristóbal', stat: '558 km²', note: 'Alberga la laguna El Junco, única fuente de agua dulce del archipiélago.' },
    ];
    return (
      <div className="p-4 sm:p-5 bg-[#F8FAFC] space-y-4">
        {renderVisualPlate()}
        <p className="text-xs font-medium text-stone-500">
          Región Insular (7880 km² · 13 islas mayores, 6 menores y 42 islotes)
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {items.map((item, idx) => (
            <button
              key={item.label}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              className={`p-3.5 rounded-xl border text-left transition-colors ${
                selectedIdx === idx ? 'bg-sky-50 border-sky-600' : 'bg-white border-stone-200'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-stone-900">{item.label}</span>
                <span className="font-mono text-xs text-sky-800 tabular-nums">{item.stat}</span>
              </div>
              <p className="text-xs text-stone-600 mt-1">{item.note}</p>
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (type === 'areas-protegidas') {
    const types = [
      { title: 'Reserva ecológica', desc: 'Protege flora y fauna silvestres y recupera daños causados por la actividad humana (ej. Cotacachi Cayapas, Antisana).' },
      { title: 'Bosque protector', desc: 'Cuida todos los recursos naturales; no se permiten actividades que deterioren las especies.' },
      { title: 'Bosque petrificado', desc: 'Puyango es el único en Ecuador: conserva árboles fosilizados de ~100 millones de años (hasta 15 m de alto).' },
      { title: 'Refugio de vida silvestre', desc: 'Garantiza la existencia de vida silvestre residente o migratoria con fines educativos y científicos.' },
      { title: 'Parque binacional', desc: 'El Cóndor: proyecto de paz y preservación compartida entre Ecuador y Perú.' },
      { title: 'Estación científica', desc: 'Instalación científica para estudiar el clima, flora y fauna, como la Estación Charles Darwin.' },
    ];
    return (
      <div className="p-4 sm:p-5 bg-[#F8FAFC] space-y-4">
        {renderVisualPlate()}
        <p className="text-xs font-medium text-stone-500">
          Las áreas protegidas cubren cerca del 20 % del Ecuador. Explora sus 6 categorías:
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {types.map((t, idx) => (
            <button
              key={t.title}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              className={`p-3 rounded-xl border text-left transition-colors ${
                selectedIdx === idx ? 'bg-emerald-50 border-emerald-600' : 'bg-white border-stone-200'
              }`}
            >
              <div className="text-xs font-bold text-stone-900">{t.title}</div>
              <p className="text-xs text-stone-600 mt-0.5 leading-snug">{t.desc}</p>
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (type === 'volcanes-pisos') {
    const peaks = [
      { name: 'Chimborazo', alt: 6310, piso: 'Piso glacial (nieves perpetuas)' },
      { name: 'Cotopaxi', alt: 5943, piso: 'Piso glacial y páramo andino' },
      { name: 'Cayambe', alt: 5840, piso: 'Piso glacial en la línea ecuatorial' },
      { name: 'Antisana', alt: 5756, piso: 'Glacial y reserva ecológica' },
      { name: 'Tungurahua', alt: 5087, piso: 'Volcán activo sobre valles templados' },
      { name: 'Pichincha', alt: 4787, piso: 'Junto a la meseta de Quito' },
    ];
    const active = peaks[selectedIdx] ?? peaks[0];
    return (
      <div className="p-4 sm:p-5 bg-[#F8FAFC] space-y-4">
        {renderVisualPlate()}
        <p className="text-xs font-medium text-stone-500">
          Compara la altura de los principales volcanes del Ecuador (metros sobre el nivel del mar):
        </p>
        <div className="space-y-2 bg-white border border-stone-200 rounded-xl p-4">
          {peaks.map((p, idx) => (
            <button
              key={p.name}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              className="w-full text-left group"
            >
              <div className="flex items-center justify-between text-xs mb-1">
                <span className={`font-semibold ${selectedIdx === idx ? 'text-orange-700' : 'text-stone-800'}`}>
                  {p.name}
                </span>
                <span className="font-mono tabular-nums text-stone-600">{p.alt} m</span>
              </div>
              <div className="w-full h-2.5 bg-stone-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${
                    selectedIdx === idx ? 'bg-orange-600' : 'bg-stone-400 group-hover:bg-orange-400'
                  }`}
                  style={{ width: `${Math.round((p.alt / 6310) * 100)}%` }}
                />
              </div>
            </button>
          ))}
        </div>
        <div className="text-xs text-stone-700 bg-orange-50 border border-orange-200 rounded-lg px-3 py-2">
          <strong>{active.name} ({active.alt} m):</strong> {active.piso}
        </div>
      </div>
    );
  }

  if (type === 'mochila-emergencia') {
    const kit = [
      { id: 'agua', label: 'Agua embotellada y víveres no perecibles' },
      { id: 'botiquin', label: 'Botiquín (gasas, vendas, suero fisiológico, guantes)' },
      { id: 'mascarilla', label: 'Mascarilla y gafas protectoras contra ceniza' },
      { id: 'linterna', label: 'Linterna y radio portátil con pilas de repuesto' },
      { id: 'ropa', label: 'Ropa abrigada, impermeable, botas y cobija' },
      { id: 'docs', label: 'Documentos personales y plan para las mascotas' },
    ];
    const count = kit.filter((k) => checkedItems[k.id]).length;
    return (
      <div className="p-4 sm:p-5 bg-[#F8FAFC] space-y-4">
        {renderVisualPlate()}
        <div className="flex items-center justify-between">
          <p className="text-xs font-medium text-stone-600">
            Marca cada objeto para revisar que tu mochila esté lista ante una erupción:
          </p>
          <span className="font-mono text-xs font-semibold text-orange-800 tabular-nums">
            {count}/{kit.length}
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {kit.map((item, idx) => {
            const checked = Boolean(checkedItems[item.id]);
            const isActive = selectedIdx === idx;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSelectedIdx(idx);
                  toggleItem(item.id);
                }}
                className={`p-3 rounded-xl border text-left flex items-start gap-2.5 transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-amber-50 border-amber-600 text-stone-900'
                    : checked
                    ? 'bg-emerald-50 border-emerald-500 text-stone-900'
                    : 'bg-white border-stone-200 text-stone-700'
                }`}
              >
                <CheckCircle2
                  className={`w-4 h-4 mt-0.5 shrink-0 ${checked ? 'text-emerald-700' : 'text-stone-300'}`}
                />
                <span className="text-xs leading-snug">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (type === 'efecto-invernadero') {
    return (
      <div className="p-4 sm:p-5 bg-[#F8FAFC] space-y-4">
        {renderVisualPlate()}
        <div className="flex items-center justify-between flex-wrap gap-2">
          <p className="text-xs font-medium text-stone-600">Alterna para entender la diferencia:</p>
          <div className="inline-flex p-1 bg-stone-200 rounded-lg">
            <button
              type="button"
              onClick={() => setClimateMode('natural')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                climateMode === 'natural' ? 'bg-white text-emerald-800 shadow-sm' : 'text-stone-700'
              }`}
            >
              Efecto invernadero natural
            </button>
            <button
              type="button"
              onClick={() => setClimateMode('global')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                climateMode === 'global' ? 'bg-white text-red-700 shadow-sm' : 'text-stone-700'
              }`}
            >
              Calentamiento global
            </button>
          </div>
        </div>

        <div className="bg-white border border-stone-200 rounded-xl p-4 space-y-2">
          <h4 className={`text-sm font-bold ${climateMode === 'natural' ? 'text-emerald-800' : 'text-red-700'}`}>
            {climateMode === 'natural'
              ? 'Fenómeno natural que permite la vida'
              : 'Recalentamiento por actividad humana'}
          </h4>
          <p className="text-xs text-stone-700 leading-relaxed">
            {climateMode === 'natural'
              ? 'Los rayos del Sol atraviesan la atmósfera; una parte del calor se retiene de forma equilibrada y el resto vuelve al espacio. Sin esto, la Tierra sería helada.'
              : 'La quema de combustibles, deforestación y fábricas acumulan CO₂ y metano extra, formando una capa espesa que atrapa demasiado calor y altera el clima.'}
          </p>
        </div>
      </div>
    );
  }

  if (type === 'censo-diversidad') {
    const groups = [
      { label: 'Mestizos', pct: 71.9 },
      { label: 'Montubios', pct: 7.4 },
      { label: 'Afroecuatorianos', pct: 7.2 },
      { label: 'Indígenas', pct: 7.0 },
      { label: 'Blancos', pct: 6.1 },
      { label: 'Otros', pct: 0.4 },
    ];
    return (
      <div className="p-4 sm:p-5 bg-[#F8FAFC] space-y-4">
        {renderVisualPlate()}
        <p className="text-xs font-medium text-stone-600">
          Distribución poblacional en el libro (15,74 millones · INEC) — Por regiones: Costa 50,1 %, Sierra 44,6 %, Oriente 5,1 %, Galápagos 0,2 %
        </p>
        <div className="bg-white border border-stone-200 rounded-xl p-4 space-y-2.5">
          {groups.map((g) => (
            <div key={g.label}>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-semibold text-stone-800">{g.label}</span>
                <span className="font-mono tabular-nums text-stone-600">{g.pct} %</span>
              </div>
              <div className="w-full h-2.5 bg-stone-100 rounded-full overflow-hidden">
                <div className="h-full bg-amber-600 rounded-full" style={{ width: `${Math.max(g.pct, 2)}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (type === 'tahuantinsuyo-suyos') {
    const suyos = [
      { name: 'Chinchaysuyo', dir: 'Noroeste de Cusco (incluye Ecuador)', note: 'Pertenecía al grupo Hanan (alto). Era la región principal del Imperio.' },
      { name: 'Antisuyo', dir: 'Noreste / ceja de selva amazónica', note: 'Pertenecía al grupo Hanan y limitaba con la Amazonía.' },
      { name: 'Contisuyo', dir: 'Oeste / vecindad de Arequipa', note: 'Pertenecía al grupo Hurin (bajo). Era la región más pequeña.' },
      { name: 'Collasuyo', dir: 'Sureste / altiplano, Bolivia, Chile y Argentina', note: 'Pertenecía al grupo Hurin y ocupaba la zona altiplánica.' },
    ];
    const active = suyos[selectedIdx] ?? suyos[0];
    return (
      <div className="p-4 sm:p-5 bg-[#F8FAFC] space-y-4">
        {renderVisualPlate()}
        <p className="text-xs font-medium text-stone-500">
          Tahuantinsuyo = «El mundo ordenado por cuatro partes». Selecciona cada Suyo:
        </p>
        <div className="grid grid-cols-2 gap-2">
          {suyos.map((s, idx) => (
            <button
              key={s.name}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              className={`p-3 rounded-xl border text-left transition-colors ${
                selectedIdx === idx ? 'bg-orange-700 text-white border-orange-700' : 'bg-white text-stone-800 border-stone-200'
              }`}
            >
              <div className="text-xs font-bold">{s.name}</div>
              <div className={`text-[11px] mt-0.5 ${selectedIdx === idx ? 'text-orange-100' : 'text-stone-500'}`}>
                {s.dir}
              </div>
            </button>
          ))}
        </div>
        <div className="bg-white border border-stone-200 rounded-xl p-3.5 text-xs text-stone-700">
          <strong className="text-stone-900">{active.name}:</strong> {active.note}
        </div>
      </div>
    );
  }

  const genericCards: Record<string, { title: string; cards: { h: string; p: string }[] }> = {
    'sedentarismo-trueque': {
      title: 'Cadena de transformación en Real Alto (Valdivia)',
      cards: [
        { h: '1. Cultivo de maíz de 8 hileras', p: 'Molían granos en metates y sembraban fréjol, ají, maní, zapallo y achira.' },
        { h: '2. Pozos subterráneos', p: 'Guardaban los alimentos sobrantes para épocas en que no se cosechaba.' },
        { h: '3. Aldea y plaza central', p: '120 casas elípticas y montículo ceremonial alrededor de la plaza.' },
        { h: '4. Trueque interregional', p: 'Intercambiaban productos usando conchas Spondylus y semillas de cacao.' },
      ],
    },
    'ceramica-regiones': {
      title: 'Culturas cerámicas por región natural',
      cards: [
        { h: 'Costa: Valdivia', p: 'Vasijas funcionales y figurillas pintadas con polvo rojo de óxido de hierro.' },
        { h: 'Costa: Machalilla y Chorrera', p: 'Ojos "grano de café" (Machalilla) y figuras en molde de dos mitades (Chorrera).' },
        { h: 'Sierra: Cotocollao y Cerro Narrío', p: 'Pasta con piedra pómez en Quito y gran puente comercial en Cañar.' },
        { h: 'Amazonía: Pastaza', p: 'Cuencos de base curva decorados con punteado, incisiones, negro y café.' },
      ],
    },
    'sociedades-textil': {
      title: 'Evolución de la actividad textil',
      cards: [
        { h: 'Fibras vegetales', p: 'Algodón, yute y cáñamo para elaborar mantas, faldas y gorros.' },
        { h: 'Fibras animales', p: 'Lana y cuero para abrigarse en las zonas frías de la Sierra.' },
        { h: 'Técnica artesanal', p: 'Del trenzado manual pasaron a máquinas sencillas operadas a mano.' },
        { h: 'Textiles modernos', p: 'Hoy predominan fibras sintéticas producidas con químicos y derivados del petróleo.' },
      ],
    },
    'senorios-estructura': {
      title: 'Organización y reciprocidad en los señoríos étnicos',
      cards: [
        { h: 'Cacique mayor / de llacta', p: 'Dirigía la política, repartía tierras, resolvía conflictos y recibía mingas.' },
        { h: 'Jefes de ayllu y hatun runa', p: 'Familias que cultivaban y recibían protección, alimentos y recompensas.' },
        { h: 'Camayuj y Mindalaes', p: 'Delegados en otros pisos ecológicos y comerciantes en los mercados tianguez.' },
        { h: 'Confederaciones', p: 'Alianzas militares y comerciales como Cayambi-Otavalo-Caranqui.' },
      ],
    },
    'crisis-incario': {
      title: 'Pasos de la conquista inca y caída en Cajamarca',
      cards: [
        { h: 'Fase 1: Regalos y alianzas', p: 'Los incas ofrecían dones que ellos interpretaban como obediencia.' },
        { h: 'Fase 2: Tambos y Mitmaj', p: 'Tomebamba (Cuenca) fue centro clave; trasladaban colonos mitmaj.' },
        { h: '1525–1532: Guerra civil', p: 'Al morir Huayna Cápac, Atahualpa (Quito) y Huáscar (Cusco) se enfrentaron.' },
        { h: '1532–1533: Cajamarca', p: 'Pizarro y Almagro aprovecharon la división; Atahualpa fue apresado y ejecutado.' },
      ],
    },
    'huellas-ingapirca': {
      title: 'Principales vestigios incas en Ecuador',
      cards: [
        { h: 'Templo del Sol de Caranqui', p: 'Imbabura: complejo de 1500 m² con plaza, templo y acllahuasi.' },
        { h: 'San Agustín de Callo', p: 'Cotopaxi: bloques negros del volcán Cotopaxi y hornacinas trapezoidales.' },
        { h: 'Palacio de Tomebamba', p: 'Cuenca: construido sobre Guapondélig; sus restos están en Pumapungo.' },
        { h: 'Ingapirca (Cañar)', p: 'Templo elíptico del Sol con sillares almohadillados estilo cusqueño.' },
      ],
    },
    'movilidad-pueblos': {
      title: 'Identidad diversa y movilidad humana',
      cards: [
        { h: '13 Nacionalidades indígenas', p: 'Conservan lenguas y culturas; hay pueblos aislados como Tagaeri y Taromenane.' },
        { h: 'Afroecuatorianos y Montubios', p: 'Cimarrones en Esmeraldas (1553), libertad (1860) y luchas por igualdad.' },
        { h: 'Migración y remesas', p: 'Tras la crisis del 2000 muchas familias migraron buscando trabajo y educación.' },
        { h: 'Interculturalidad', p: 'Respeto mutuo, igualdad y rechazo total a cualquier forma de discriminación.' },
      ],
    },
    'ecuador-clima': {
      title: 'Ecuador frente al cambio climático',
      cards: [
        { h: 'Retroceso de glaciares', p: 'Reducción del 28 % en 10 años; el Cotopaxi pierde unos 50 metros al año.' },
        { h: 'Temperatura y lluvias', p: '+0,8 °C (1960–2006), veranos más secos con incendios y lluvias concentradas.' },
        { h: 'Salud y agricultura', p: 'Más dengue y problemas respiratorios; desfase en fechas de siembra.' },
        { h: 'Acciones ciudadanas', p: 'Reciclaje escolar, planes en industrias y reemplazo de fundas plásticas.' },
      ],
    },
  };

  const info = genericCards[type];
  return (
    <div className="p-4 sm:p-5 bg-[#F8FAFC] space-y-4">
      {renderVisualPlate()}
      <p className="text-xs font-medium text-stone-500">{info?.title}</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {info?.cards.map((c, idx) => (
          <button
            key={c.h}
            type="button"
            onClick={() => setSelectedIdx(idx)}
            className={`p-3.5 rounded-xl border text-left transition-colors ${
              selectedIdx === idx ? 'bg-amber-50 border-amber-600' : 'bg-white border-stone-200'
            }`}
          >
            <div className="text-xs font-bold text-stone-900">{c.h}</div>
            <p className="text-xs text-stone-600 mt-1 leading-relaxed">{c.p}</p>
          </button>
        ))}
      </div>
    </div>
  );
};
