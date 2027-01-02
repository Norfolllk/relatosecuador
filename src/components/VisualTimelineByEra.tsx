import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Flag,
  Image as ImageIcon,
  Leaf,
  MapPin,
  Network,
  Star,
  Users,
} from 'lucide-react';
import {
  BASE_ATLAS_ERAS,
  BASE_ATLAS_KIND_LABELS,
  BASE_ATLAS_STORIES,
  BASE_ATLAS_UNITS,
  BaseAtlasEntry,
  BaseAtlasKind,
} from '../data/timelineAtlasBaseData';
import { getTimelineUniqueImage } from '../data/timelineUniqueImages';
import {
  CustomMap3DImageStore,
  getEntryCustomImagesWithSource,
} from '../utils/atlasCustomImages';
import { UnitId } from '../types/curriculum';
import { TimelineConnectionsView } from './TimelineConnectionsView';

export type TimelineMode = 'unidad' | 'fecha' | 'conexiones';

export const TL_COLORS = [
  '#FFC907',
  '#06C7E8',
  '#FF4F93',
  '#C987FF',
  '#FF9A1F',
  '#13D6A3',
  '#E44BF0',
  '#8FE04A',
] as const;

export const TL_KIND_COLORS: Record<BaseAtlasKind, string> = {
  principal: '#FF5C7A',
  cultura: '#FF9A3D',
  pueblo: '#C58CFF',
  lugar: '#29C5F6',
  'area-protegida': '#2FD98B',
  hito: '#FFD84D',
};

export const TL_KIND_ORDER: BaseAtlasKind[] = [
  'principal',
  'cultura',
  'pueblo',
  'lugar',
  'area-protegida',
  'hito',
];

/**
 * Los lugares principales traen un número de orden (1..25) en geo.sortYear.
 * Este mapa entrega su año aproximado real para ordenar cronológicamente.
 */
export const TL_YEARS: Record<string, number> = {
  'lp-puyango_geologico': -100000000,
  'lp-cordillera_andes': -65000000,
  'u4-v-01': -65000000,
  'lp-galapagos_origen': -5000000,
  'u3-ga-01': -5000000,
  'lp-las_vegas_sumpa': -9000,
  'lp-cuenca_guayas': -4000,
  'lp-valdivia_chanduy': -3500,
  'lp-cultura_cerro_narrio': -2000,
  'lp-cultura_pastaza': -2000,
  'lp-machalilla_chorrera': -1800,
  'lp-cultura_cotocollao': -1500,
  'lp-corrientes_humboldt_nino': -1000,
  'lp-cuenca_amazonica': -500,
  'lp-senorios_etnicos': -500,
  'lp-cultura_vicus': 100,
  'lp-cultura_manteno': 800,
  'lp-tomebamba_acllahuasi': 1470,
  'lp-caranqui_imbabura': 1480,
  'lp-ingapirca_canar': 1485,
  'lp-san_agustin_callo': 1490,
  'lp-huayna_capac_guerra_civil': 1525,
  'lp-cajamarca_pizarro': 1532,
  'lp-esmeraldas_1553': 1553,
  'lp-ferrocarril_1860': 1860,
  'lp-ecuador_1998_2050': 1960,
  'lp-galapagos_actualidad': 1998,
};

const LP_UX_LABELS: Record<string, string> = {
  'lp-puyango_geologico': 'U3 · Tema 05',
  'lp-cordillera_andes': 'U4 · Tema 04',
  'lp-galapagos_origen': 'U3 · Tema 04',
  'lp-las_vegas_sumpa': 'U3 · Tema 02',
  'lp-cuenca_guayas': 'U3 · Tema 01',
  'lp-valdivia_chanduy': 'U3 · Tema 02',
  'lp-machalilla_chorrera': 'U3 · Tema 02',
  'lp-cultura_cotocollao': 'U4 · Tema 02',
  'lp-cultura_cerro_narrio': 'U4 · Tema 03',
  'lp-cultura_pastaza': 'U4 · Tema 02',
  'lp-corrientes_humboldt_nino': 'U4 · Tema 01',
  'lp-cuenca_amazonica': 'U3 · Tema 03',
  'lp-senorios_etnicos': 'U5 · Tema 01',
  'lp-cultura_manteno': 'U5 · Tema 01',
  'lp-cultura_vicus': 'U4 · Tema 03',
  'lp-caranqui_imbabura': 'U5 · Tema 01',
  'lp-san_agustin_callo': 'U6 · Tema 03',
  'lp-ingapirca_canar': 'U6 · Tema 03',
  'lp-tomebamba_acllahuasi': 'U6 · Tema 02',
  'lp-huayna_capac_guerra_civil': 'U6 · Tema 02',
  'lp-cajamarca_pizarro': 'U6 · Tema 02',
  'lp-esmeraldas_1553': 'U6 · Tema 04',
  'lp-ferrocarril_1860': 'U6',
  'lp-ecuador_1998_2050': 'U3 · Tema 05',
  'lp-galapagos_actualidad': 'U3 · Tema 04',
};

export function getAtlasEntryYear(entry: BaseAtlasEntry): number {
  return TL_YEARS[entry.id] ?? entry.geo.sortYear;
}

export function getAtlasEraIndex(eraId: string): number {
  const idx = BASE_ATLAS_ERAS.findIndex((x) => x.id === eraId);
  return idx < 0 ? BASE_ATLAS_ERAS.length : idx;
}

export function getAtlasStoryOrder(entry: BaseAtlasEntry): number {
  const idx = BASE_ATLAS_STORIES.findIndex((s) => s.id === entry.storyId);
  return idx < 0 ? BASE_ATLAS_STORIES.length : idx;
}

export function compareAtlasByDate(a: BaseAtlasEntry, b: BaseAtlasEntry): number {
  return (
    getAtlasEraIndex(a.geo.era) - getAtlasEraIndex(b.geo.era) ||
    getAtlasEntryYear(a) - getAtlasEntryYear(b) ||
    a.name.localeCompare(b.name, 'es')
  );
}

export function compareAtlasByBook(a: BaseAtlasEntry, b: BaseAtlasEntry): number {
  return (
    getAtlasStoryOrder(a) - getAtlasStoryOrder(b) ||
    a.sceneId.localeCompare(b.sceneId, 'es', { numeric: true }) ||
    a.id.localeCompare(b.id)
  );
}

export function getAtlasEntryUxLabel(entry: BaseAtlasEntry): string {
  const mapped = LP_UX_LABELS[entry.id];
  if (mapped) return mapped;
  const unitStories = BASE_ATLAS_STORIES.filter((s) => s.unitId === entry.unitId);
  const idx = unitStories.findIndex((s) => s.id === entry.storyId);
  const unitNum = entry.unitId.replace(/^u/i, '');
  if (idx < 0) return `U${unitNum}`;
  return `U${unitNum} · Tema ${String(idx + 1).padStart(2, '0')}`;
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const n = parseInt(full, 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function KindSvgIcon({ kind }: { kind: BaseAtlasKind }) {
  if (kind === 'cultura') {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="w-[22px] h-[22px] shrink-0"
        aria-hidden="true"
      >
        <path d="M8 3h8M9 3v3c-3 2-5 4-5 8 0 4 3 7 5 7h6c2 0 5-3 5-7 0-4-2-6-5-8V3M5 12h14" />
      </svg>
    );
  }
  if (kind === 'principal') return <Star className="w-5 h-5 shrink-0" strokeWidth={1.8} aria-hidden="true" />;
  if (kind === 'pueblo') return <Users className="w-5 h-5 shrink-0" strokeWidth={1.8} aria-hidden="true" />;
  if (kind === 'lugar') return <MapPin className="w-5 h-5 shrink-0" strokeWidth={1.8} aria-hidden="true" />;
  if (kind === 'area-protegida') return <Leaf className="w-5 h-5 shrink-0" strokeWidth={1.8} aria-hidden="true" />;
  return <Flag className="w-5 h-5 shrink-0" strokeWidth={1.8} aria-hidden="true" />;
}

interface TimelineGroup {
  id: string;
  label: string;
  info: string;
  color: string;
  mark: string;
  items: BaseAtlasEntry[];
}

export interface VisualTimelineByEraProps {
  entries: BaseAtlasEntry[];
  activeEntry: BaseAtlasEntry | null;
  kindFilter: BaseAtlasKind | 'all';
  onKindFilterChange: (kind: BaseAtlasKind | 'all') => void;
  onResetFiltersForAll: () => void;
  onSelectEntry: (entry: BaseAtlasEntry, scrollToMap: boolean) => void;
  customImagesStore?: CustomMap3DImageStore;
}

export const VisualTimelineByEra: React.FC<VisualTimelineByEraProps> = ({
  entries,
  activeEntry,
  kindFilter,
  onKindFilterChange,
  onResetFiltersForAll,
  onSelectEntry,
  customImagesStore,
}) => {
  const [mode, setMode] = useState<TimelineMode>('unidad');
  const [selectedUnitGroup, setSelectedUnitGroup] = useState<UnitId>('u3');
  const [showAll, setShowAll] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<{ x: number; s: number; moved: boolean } | null>(null);
  const suppressClickRef = useRef(false);
  const lastTrackKeyRef = useRef<string>('');

  const porFecha = mode === 'fecha';
  const enConexiones = mode === 'conexiones';

  const groups = useMemo<TimelineGroup[]>(() => {
    const raw = porFecha
      ? BASE_ATLAS_ERAS.map((era, i) => ({
          id: era.id,
          label: era.label,
          info: era.range,
          color: TL_COLORS[i % TL_COLORS.length],
          mark: String(i + 1).padStart(2, '0'),
          items: entries.filter((e) => e.geo.era === era.id).sort(compareAtlasByDate),
        }))
      : BASE_ATLAS_UNITS.map((unit, i) => ({
          id: unit.id,
          label: `Unidad ${unit.number}: ${unit.title}`,
          info: unit.pages,
          color: TL_COLORS[i % TL_COLORS.length],
          mark: `U${unit.number}`,
          items: entries
            .filter((e) => {
              const units = e.units && e.units.length > 0 ? e.units : [e.unitId];
              return units.includes(unit.id);
            })
            .sort(compareAtlasByBook),
        }));
    return raw.filter((g) => g.items.length > 0);
  }, [entries, porFecha]);

  const activeGroup = useMemo(() => {
    if (groups.length === 0) return null;
    if (porFecha) {
      return groups.find((g) => activeEntry && g.id === activeEntry.geo.era) ?? groups[0];
    }
    return groups.find((g) => g.id === selectedUnitGroup) ?? groups[0];
  }, [groups, porFecha, activeEntry, selectedUnitGroup]);

  useEffect(() => {
    if (!porFecha && activeGroup && activeGroup.id !== selectedUnitGroup) {
      setSelectedUnitGroup(activeGroup.id as UnitId);
    }
  }, [porFecha, activeGroup, selectedUnitGroup]);

  const tlItems = useMemo(() => {
    if (porFecha) return [...entries].sort(compareAtlasByDate);
    return activeGroup ? activeGroup.items : [];
  }, [porFecha, entries, activeGroup]);

  const activeIndex = useMemo(
    () => tlItems.findIndex((e) => activeEntry && e.id === activeEntry.id),
    [tlItems, activeEntry]
  );

  // Auto-scroll timeline track horizontally when selection moves out of view
  useEffect(() => {
    const el = scrollRef.current;
    if (!el || showAll || tlItems.length === 0) return;

    const trackKey = `${porFecha ? 'fecha' : activeGroup?.id ?? ''}:${tlItems.length}`;
    if (trackKey !== lastTrackKeyRef.current) {
      el.scrollLeft = 0;
      lastTrackKeyRef.current = trackKey;
    }

    if (activeIndex >= 0) {
      const x = 45 + activeIndex * 125;
      if (x - 30 < el.scrollLeft || x + 240 > el.scrollLeft + el.clientWidth) {
        el.scrollLeft = Math.max(0, x - el.clientWidth / 2 + 110);
      }
    }
  }, [activeIndex, activeGroup?.id, porFecha, showAll, tlItems.length]);

  const stepTimeline = useCallback(
    (dir: -1 | 1) => {
      if (tlItems.length === 0) return;
      const idx = activeIndex < 0 ? (dir === 1 ? -1 : 1) : activeIndex;
      const next = tlItems[idx + dir];
      if (next) {
        onSelectEntry(next, false);
      }
    },
    [tlItems, activeIndex, onSelectEntry]
  );

  const handleModeChange = (nextMode: TimelineMode) => {
    setMode(nextMode);
    if (nextMode === 'conexiones') {
      setShowAll(false);
    }
    if (nextMode === 'unidad' && activeEntry) {
      const units = activeEntry.units && activeEntry.units.length > 0 ? activeEntry.units : [activeEntry.unitId];
      if (!units.includes(selectedUnitGroup)) {
        setSelectedUnitGroup(activeEntry.unitId);
      }
    }
  };

  const handleToggleAll = () => {
    const next = !showAll;
    setShowAll(next);
    if (next) {
      onResetFiltersForAll();
    }
  };

  const handleJumpGroup = (group: TimelineGroup) => {
    if (!porFecha) {
      setSelectedUnitGroup(group.id as UnitId);
    }
    if (group.items[0]) {
      onSelectEntry(group.items[0], false);
    }
  };

  const handleKeyDown = (ev: React.KeyboardEvent<HTMLDivElement>) => {
    if (!showAll && (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft')) {
      ev.preventDefault();
      stepTimeline(ev.key === 'ArrowRight' ? 1 : -1);
    }
  };

  const handlePointerDown = (ev: React.PointerEvent<HTMLDivElement>) => {
    if (showAll || ev.pointerType !== 'mouse' || ev.button !== 0 || !scrollRef.current) return;
    dragStateRef.current = { x: ev.clientX, s: scrollRef.current.scrollLeft, moved: false };
    suppressClickRef.current = false;
  };

  useEffect(() => {
    const onMove = (ev: PointerEvent) => {
      const st = dragStateRef.current;
      const el = scrollRef.current;
      if (!st || !el) return;
      const delta = ev.clientX - st.x;
      if (Math.abs(delta) > 5) {
        st.moved = true;
        suppressClickRef.current = true;
        setIsDragging(true);
      }
      if (st.moved) {
        el.scrollLeft = st.s - delta;
      }
    };
    const onUp = () => {
      if (dragStateRef.current) {
        dragStateRef.current = null;
        setIsDragging(false);
        window.setTimeout(() => {
          suppressClickRef.current = false;
        }, 0);
      }
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, []);

  const handleSelectCard = (item: BaseAtlasEntry) => {
    if (suppressClickRef.current) return;
    onSelectEntry(item, true);
  };

  const titleText = enConexiones
    ? 'Conexiones entre temas y tarjetas'
    : showAll
      ? porFecha
        ? 'Todos los hechos por fecha'
        : 'Todos los hechos por unidad'
      : porFecha
        ? 'Línea de tiempo por fecha'
        : 'Línea de tiempo por unidad';

  const subtitleText = enConexiones
    ? 'Explora cómo se interrelacionan capítulos y tarjetas con explicaciones, vínculos e imágenes únicas.'
    : showAll
      ? `${entries.length} elementos. Toca uno para verlo en el mapa.`
      : porFecha
        ? 'Del hecho más antiguo al más reciente. Toca una época para saltar a ella.'
        : 'Elige una unidad. Los hechos siguen el orden de los capítulos.';

  return (
    <section
      aria-label="Línea de tiempo visual por época"
      className="bg-[#1F2547] rounded-2xl pt-[18px] pb-3 text-white overflow-hidden shadow-sm border border-[#2B3364]"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-[18px]">
        <div className="min-w-[210px]">
          <h4 className="m-0 text-[18px] font-extrabold leading-tight text-white">
            {titleText}
          </h4>
          <p className="mt-0.5 mb-0 text-[12px] text-[#B8BEDD]">{subtitleText}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div
            role="group"
            aria-label="Organización de la línea de tiempo"
            className="inline-flex gap-1 p-1 rounded-full bg-[#2B3364]"
          >
            <button
              type="button"
              aria-pressed={mode === 'unidad'}
              onClick={() => handleModeChange('unidad')}
              className={`border-0 rounded-full px-4 py-1.5 text-[12px] font-bold cursor-pointer transition-colors ${
                mode === 'unidad'
                  ? 'bg-white text-[#1F2547]'
                  : 'bg-transparent text-[#B8BEDD] hover:text-white'
              }`}
            >
              Por unidad
            </button>
            <button
              type="button"
              aria-pressed={mode === 'fecha'}
              onClick={() => handleModeChange('fecha')}
              className={`border-0 rounded-full px-4 py-1.5 text-[12px] font-bold cursor-pointer transition-colors ${
                mode === 'fecha'
                  ? 'bg-white text-[#1F2547]'
                  : 'bg-transparent text-[#B8BEDD] hover:text-white'
              }`}
            >
              Por fecha
            </button>
            <button
              type="button"
              aria-pressed={mode === 'conexiones'}
              onClick={() => handleModeChange('conexiones')}
              className={`inline-flex items-center gap-1.5 border-0 rounded-full px-4 py-1.5 text-[12px] font-bold cursor-pointer transition-colors ${
                mode === 'conexiones'
                  ? 'bg-white text-[#1F2547]'
                  : 'bg-transparent text-[#B8BEDD] hover:text-white'
              }`}
            >
              <Network className="w-3.5 h-3.5" />
              <span>Conexiones</span>
            </button>
          </div>

          {!enConexiones && (
            <button
              type="button"
              aria-pressed={showAll}
              onClick={handleToggleAll}
              className={`border-2 border-white rounded-full px-4 py-1.5 text-[12px] font-bold cursor-pointer transition-colors ${
                showAll
                  ? 'bg-white text-[#1F2547]'
                  : 'bg-transparent text-white hover:bg-white hover:text-[#1F2547]'
              }`}
            >
              {showAll ? 'Volver a la línea' : 'Ver todo'}
            </button>
          )}

          {!enConexiones && !showAll && (
            <div className="flex items-center gap-2 text-[12px] text-[#B8BEDD]">
              <button
                type="button"
                aria-label="Hecho anterior"
                disabled={!activeGroup || activeIndex <= 0}
                onClick={() => stepTimeline(-1)}
                className="w-[34px] h-[34px] rounded-full border-2 border-[#4A5390] bg-transparent text-white flex items-center justify-center cursor-pointer transition-colors hover:enabled:bg-[#3D4A8F] disabled:opacity-30 disabled:cursor-default"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <span aria-live="polite" className="min-w-[54px] text-center font-mono text-[12px]">
                {activeGroup ? `${activeIndex < 0 ? '–' : activeIndex + 1} de ${tlItems.length}` : ''}
              </span>
              <button
                type="button"
                aria-label="Hecho siguiente"
                disabled={!activeGroup || activeIndex === tlItems.length - 1}
                onClick={() => stepTimeline(1)}
                className="w-[34px] h-[34px] rounded-full border-2 border-[#4A5390] bg-transparent text-white flex items-center justify-center cursor-pointer transition-colors hover:enabled:bg-[#3D4A8F] disabled:opacity-30 disabled:cursor-default"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Horizontal jump-node strip (eras or units) */}
      {!enConexiones && !showAll && groups.length > 0 && (
        <div className="flex overflow-x-auto px-3 pt-4 pb-2">
          {groups.map((g) => {
            const isOn = activeGroup?.id === g.id;
            return (
              <button
                key={g.id}
                type="button"
                aria-pressed={isOn}
                onClick={() => handleJumpGroup(g)}
                className="group relative flex-1 min-w-[132px] bg-transparent border-0 text-[#B8BEDD] cursor-pointer px-1 flex flex-col items-center gap-1.5"
              >
                <span
                  aria-hidden="true"
                  className="absolute top-[15px] left-0 right-0 h-[4px] bg-[#3D4A8F]"
                />
                <span
                  className="relative w-[34px] h-[34px] rounded-full grid place-items-center text-[10px] font-extrabold border-4 transition-transform group-hover:scale-110"
                  style={{
                    borderColor: g.color,
                    backgroundColor: isOn ? g.color : '#1F2547',
                    color: isOn ? '#1F2547' : '#FFFFFF',
                    boxShadow: isOn ? '0 0 0 5px rgba(255,255,255,0.18)' : undefined,
                  }}
                >
                  {g.mark}
                </span>
                <span
                  className="text-[11px] font-bold leading-tight text-center"
                  style={{ color: isOn ? g.color : '#D5DAEE' }}
                >
                  {g.label}
                </span>
                <span className="text-[10px] text-center text-[#9BA3CC]">
                  {g.info} · {g.items.length}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Interactive kind legend pills */}
      <div
        className="flex flex-wrap justify-center gap-1.5 px-3.5 pt-2 pb-3"
        aria-label="Colores por tipo. Toca uno para filtrar."
      >
        {TL_KIND_ORDER.map((kind) => {
          const color = TL_KIND_COLORS[kind];
          const pressed = kindFilter === kind;
          return (
            <button
              key={kind}
              type="button"
              aria-pressed={pressed}
              onClick={() => onKindFilterChange(pressed ? 'all' : kind)}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold cursor-pointer transition-colors border"
              style={{
                borderColor: pressed ? color : '#4A5390',
                backgroundColor: pressed ? color : 'transparent',
                color: pressed ? '#1F2547' : '#FFFFFF',
              }}
            >
              <span
                className="w-[10px] h-[10px] rounded-full shrink-0"
                style={{ backgroundColor: pressed ? '#1F2547' : color }}
              />
              <span>{BASE_ATLAS_KIND_LABELS[kind]}</span>
            </button>
          );
        })}
      </div>

      {/* Connections view or Empty state or Timeline track */}
      {enConexiones ? (
        <TimelineConnectionsView
          entries={entries}
          activeEntry={activeEntry}
          onSelectEntry={onSelectEntry}
        />
      ) : !activeGroup ? (
        <p className="px-[18px] py-6 text-[13px] text-[#B8BEDD] text-center">
          No hay elementos con ese filtro.
        </p>
      ) : showAll ? (
        /* All-items grouped grid view */
        <div className="space-y-4 px-3 pb-3">
          {groups.map((g) => (
            <div key={g.id}>
              <h5
                className="mx-1.5 mt-3 mb-2 text-[14px] font-bold"
                style={{ color: g.color }}
              >
                {g.label} · {g.items.length}
              </h5>
              <div className="grid grid-cols-[repeat(auto-fill,minmax(210px,1fr))] gap-y-3.5 gap-x-2">
                {g.items.map((item) => {
                  const sel = activeEntry?.id === item.id;
                  const color = TL_KIND_COLORS[item.kind];
                  const dateLabel = item.period.split('(')[0].trim();
                  const ux = getAtlasEntryUxLabel(item);
                  const photos = customImagesStore
                    ? getEntryCustomImagesWithSource(customImagesStore, item)
                    : [];
                  return (
                    <div key={`${g.id}-${item.id}`} className="relative pt-[30px] flex">
                      <span
                        aria-hidden="true"
                        className="absolute left-0 right-0 top-[10px] h-[4px] bg-[#3D4A8F]"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute left-[18px] top-[2px] w-[18px] h-[18px] rounded-full bg-[#1F2547] border-[5px]"
                        style={{ borderColor: color }}
                      />
                      <button
                        type="button"
                        aria-pressed={sel}
                        onClick={() => handleSelectCard(item)}
                        className="w-full min-h-[175px] text-left rounded-[14px] p-2.5 text-white cursor-pointer flex flex-col gap-1.5 transition-colors border-2"
                        style={{
                          backgroundColor: hexToRgba(color, sel ? 0.24 : 0.09),
                          borderColor: sel ? color : 'transparent',
                        }}
                      >
                        <div className="flex items-center justify-between gap-1.5 w-full">
                          <span
                            className="inline-block border rounded-md px-1.5 py-0.5 text-[10px] font-extrabold text-white whitespace-nowrap"
                            style={{ borderColor: color }}
                          >
                            {ux}
                          </span>
                          {photos.length > 0 && (
                            <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[#1F2547] bg-[#FFD84D] rounded px-1 py-0.5">
                              <ImageIcon className="w-2.5 h-2.5" />
                              <span>{photos.length}</span>
                            </span>
                          )}
                        </div>
                        <span
                          className="self-start max-w-full rounded-full px-3 py-1 text-[11px] font-extrabold leading-tight text-[#1F2547]"
                          style={{ backgroundColor: color }}
                        >
                          {dateLabel}
                        </span>
                        <span className="text-[13px] font-bold leading-snug line-clamp-3">
                          {item.name}
                        </span>
                        <span className="text-[11px] text-[#E3E6F7] leading-snug line-clamp-3">
                          {item.summary}
                        </span>
                        {getTimelineUniqueImage(item.id) && (
                          <div className="w-full h-[96px] rounded-[10px] overflow-hidden border border-white/20 bg-[#161B38] shrink-0">
                            <img
                              src={getTimelineUniqueImage(item.id)!}
                              alt={item.name}
                              loading="lazy"
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}
                        <span className="text-[10.5px] text-[#B8BEDD] leading-tight line-clamp-2">
                          {item.geo.regionLabel}
                        </span>
                        <span
                          className="mt-auto pt-1 flex items-center gap-1.5 text-[10px] font-bold uppercase"
                          style={{ color }}
                        >
                          <KindSvgIcon kind={item.kind} />
                          <span>{BASE_ATLAS_KIND_LABELS[item.kind]}</span>
                        </span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Interactive alternating up/down timeline track */
        <div
          ref={scrollRef}
          tabIndex={0}
          onKeyDown={handleKeyDown}
          onPointerDown={handlePointerDown}
          aria-label="Hechos de la línea de tiempo. Usa las flechas del teclado o arrastra con el mouse."
          className={`overflow-x-auto outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-inset ${
            isDragging ? 'cursor-grabbing select-none' : 'sm:cursor-grab'
          }`}
        >
          {/* Desktop alternating horizontal track */}
          <div
            className="hidden sm:block relative h-[846px] min-w-full"
            style={{ width: `${tlItems.length * 125 + 170}px` }}
          >
            {/* Central thick dotted axis */}
            <div
              aria-hidden="true"
              className="absolute left-2.5 right-2.5 top-[412px] h-[14px] rounded-full bg-[#3D4A8F]"
            >
              <div className="absolute left-2 right-2 top-[5px] border-t-4 border-dotted border-[#7C89D6]" />
            </div>

            {tlItems.map((item, i) => {
              const isUp = i % 2 === 0;
              const sel = activeEntry?.id === item.id;
              const color = TL_KIND_COLORS[item.kind];
              const dateLabel = item.period.split('(')[0].trim();
              const eraLabel = BASE_ATLAS_ERAS[getAtlasEraIndex(item.geo.era)]?.label ?? '';
              const ux = getAtlasEntryUxLabel(item);
              const uniqueImg = getTimelineUniqueImage(item.id);
              const photos = customImagesStore
                ? getEntryCustomImagesWithSource(customImagesStore, item)
                : [];
              return (
                <div
                  key={`${porFecha ? 'fecha' : activeGroup.id}-${item.id}`}
                  className="absolute top-0 w-0 h-[846px]"
                  style={{ left: `${45 + i * 125}px` }}
                >
                  {/* Stem */}
                  <span
                    aria-hidden="true"
                    className="absolute -left-[2px] w-[4px] rounded"
                    style={{
                      backgroundColor: color,
                      top: isUp ? '40px' : '437px',
                      height: '361px',
                    }}
                  />
                  {/* Triangle tip */}
                  <span
                    aria-hidden="true"
                    className="absolute -left-[8px] w-0 h-0 border-l-[8px] border-r-[8px] border-l-transparent border-r-transparent"
                    style={{
                      top: isUp ? '28px' : '797px',
                      borderBottom: isUp ? `13px solid ${color}` : undefined,
                      borderTop: !isUp ? `13px solid ${color}` : undefined,
                    }}
                  />
                  {/* Numbered badge */}
                  <span
                    aria-hidden="true"
                    className="absolute -left-[16px] w-[32px] h-[32px] rounded-full border-[3px] border-white grid place-items-center text-[11px] font-extrabold text-[#1F2547]"
                    style={{
                      backgroundColor: color,
                      top: isUp ? '0px' : '808px',
                    }}
                  >
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  {/* Clickable ring on axis */}
                  <button
                    type="button"
                    tabIndex={-1}
                    aria-hidden="true"
                    onClick={() => handleSelectCard(item)}
                    className="absolute -left-[18px] top-[401px] w-[36px] h-[36px] rounded-full border-[5px] bg-[#1F2547] cursor-pointer p-0 transition-transform hover:scale-110"
                    style={{
                      borderColor: color,
                      transform: sel ? 'scale(1.25)' : undefined,
                      boxShadow: sel ? '0 0 0 6px rgba(255,255,255,0.2)' : undefined,
                    }}
                  >
                    <span className="absolute inset-[6px] rounded-full bg-[#4F63C9]" />
                  </button>
                  {/* Event card */}
                  <button
                    type="button"
                    aria-pressed={sel}
                    onClick={() => handleSelectCard(item)}
                    className={`absolute left-[16px] w-[214px] h-[354px] text-left rounded-[14px] p-2 text-white cursor-pointer flex flex-col gap-1.5 overflow-hidden border-2 transition-all ${
                      isUp
                        ? 'top-[38px] hover:-translate-y-1'
                        : 'top-[442px] hover:translate-y-1'
                    }`}
                    style={{
                      backgroundColor: hexToRgba(color, sel ? 0.24 : 0.09),
                      borderColor: sel ? color : 'transparent',
                    }}
                  >
                    <div className="flex items-center justify-between gap-1.5 w-full shrink-0">
                      <span
                        className="inline-block border rounded-md px-1.5 py-0.5 text-[10px] font-extrabold text-white whitespace-nowrap"
                        style={{ borderColor: color }}
                      >
                        {ux}
                      </span>
                      {photos.length > 0 && (
                        <span
                          title={`${photos.length} imagen(es) subida(s)`}
                          className="inline-flex items-center gap-1 shrink-0"
                        >
                          <img
                            src={photos[0].src}
                            alt={photos[0].caption || item.name}
                            className="w-5 h-5 rounded object-cover border border-white/60"
                          />
                          <span className="inline-flex items-center gap-0.5 text-[9.5px] font-mono font-bold text-[#1F2547] bg-[#FFD84D] rounded px-1">
                            {photos.length}
                          </span>
                        </span>
                      )}
                    </div>
                    <span
                      className="self-start max-w-full rounded-full px-3 py-1 text-[11.5px] font-extrabold leading-tight text-[#1F2547] shrink-0"
                      style={{ backgroundColor: color }}
                    >
                      {dateLabel}
                    </span>
                    <span className="text-[13px] font-bold leading-snug line-clamp-2 shrink-0">
                      {item.name}
                    </span>
                    <span className="text-[11px] text-[#E3E6F7] leading-snug line-clamp-3 shrink-0">
                      {item.summary}
                    </span>
                    {uniqueImg && (
                      <div
                        className="w-full h-[108px] rounded-[10px] overflow-hidden border bg-[#161B38] shrink-0"
                        style={{ borderColor: hexToRgba(color, 0.55) }}
                      >
                        <img
                          src={uniqueImg}
                          alt={item.name}
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <span className="text-[10.5px] text-[#B8BEDD] leading-tight line-clamp-2 shrink-0">
                      {item.geo.regionLabel}
                      {!porFecha && eraLabel ? ` · ${eraLabel}` : ''}
                    </span>
                    <span
                      className="mt-auto flex items-center gap-1.5 text-[10px] font-bold uppercase shrink-0"
                      style={{ color }}
                    >
                      <KindSvgIcon kind={item.kind} />
                      <span>{BASE_ATLAS_KIND_LABELS[item.kind]}</span>
                    </span>
                  </button>
                </div>
              );
            })}
          </div>

          {/* Mobile vertical fallback */}
          <div className="sm:hidden px-3 py-2 space-y-2">
            {tlItems.map((item, i) => {
              const sel = activeEntry?.id === item.id;
              const color = TL_KIND_COLORS[item.kind];
              const dateLabel = item.period.split('(')[0].trim();
              const eraLabel = BASE_ATLAS_ERAS[getAtlasEraIndex(item.geo.era)]?.label ?? '';
              const ux = getAtlasEntryUxLabel(item);
              return (
                <div
                  key={`mob-${item.id}`}
                  className="relative ml-3 pl-4 py-1 border-l-4"
                  style={{ borderColor: color }}
                >
                  <span
                    aria-hidden="true"
                    className="absolute -left-[18px] top-4 w-[32px] h-[32px] rounded-full border-4 bg-[#1F2547] grid place-items-center text-[10px] font-extrabold text-white"
                    style={{ borderColor: color }}
                  >
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    aria-pressed={sel}
                    onClick={() => handleSelectCard(item)}
                    className="w-full text-left rounded-[14px] p-3 text-white cursor-pointer flex flex-col gap-1.5 border-2"
                    style={{
                      backgroundColor: hexToRgba(color, sel ? 0.24 : 0.1),
                      borderColor: sel ? color : 'transparent',
                    }}
                  >
                    <span
                      className="self-start border rounded-md px-1.5 py-0.5 text-[10px] font-extrabold text-white"
                      style={{ borderColor: color }}
                    >
                      {ux}
                    </span>
                    <span
                      className="self-start rounded-full px-3 py-0.5 text-[11px] font-extrabold text-[#1F2547]"
                      style={{ backgroundColor: color }}
                    >
                      {dateLabel}
                    </span>
                    <span className="text-[13px] font-bold leading-snug">{item.name}</span>
                    <span className="text-[11px] text-[#E3E6F7] leading-snug">{item.summary}</span>
                    {getTimelineUniqueImage(item.id) && (
                      <div
                        className="w-full h-[112px] rounded-[10px] overflow-hidden border bg-[#161B38]"
                        style={{ borderColor: hexToRgba(color, 0.55) }}
                      >
                        <img
                          src={getTimelineUniqueImage(item.id)!}
                          alt={item.name}
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <span className="text-[10.5px] text-[#B8BEDD]">
                      {item.geo.regionLabel}
                      {!porFecha && eraLabel ? ` · ${eraLabel}` : ''}
                    </span>
                    <span
                      className="pt-1 flex items-center gap-1.5 text-[10px] font-bold uppercase"
                      style={{ color }}
                    >
                      <KindSvgIcon kind={item.kind} />
                      <span>{BASE_ATLAS_KIND_LABELS[item.kind]}</span>
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};
