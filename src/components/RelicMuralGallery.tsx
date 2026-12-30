import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  ImageIcon,
  Maximize2,
  Play,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import {
  FRAGMENTS_PER_RELIC,
  FRAGMENTS_PER_SUBTOPIC,
  getRelicByStoryId,
  getSubtopicFragmentCount,
  RelicDefinition,
  TOTAL_FRAGMENTS_ALL_CHAPTERS,
} from '../data/relicsData';
import { TOPIC_GAMES } from '../data/topicGamesData';
import {
  GRAND_MURAL,
  UNIT_MURALS,
  UnitMuralConfig,
} from '../data/unitMuralsData';
import { UnitId } from '../types/curriculum';
import { RelicArtwork } from './RelicArtwork';

interface RelicMuralGalleryProps {
  relicFragments: Record<string, number[]>;
  unlockedRelics: string[];
  onPlayStoryGame: (gameId: string) => void;
  /** When set, shows ONLY this unit's "Láminas por unidad" mural and relic cards. */
  onlyUnitId?: UnitId;
  /** Pre-selects a unit tab when jumping in from the learning map shelf. */
  initialUnitFilter?: UnitId;
  /** Highlights the relic card matching this storyId with a subtle ring. */
  highlightStoryId?: string;
  /** When true, renders only the interactive mural lamina without the relic cards grid below it. */
  hideRelicCards?: boolean;
}

type FilterMode = 'all' | UnitId;
type LightboxTarget =
  | { kind: 'grand' }
  | { kind: 'unit'; unitId: UnitId }
  | null;

interface UnitStats {
  config: UnitMuralConfig;
  relics: RelicDefinition[];
  earnedFragments: number;
  totalFragments: number;
  completedRelics: number;
  percent: number;
  isComplete: boolean;
}

function SafeMuralImage({
  src,
  alt,
  imgClass,
  fallbackGradient,
}: {
  src: string;
  alt: string;
  imgClass: string;
  fallbackGradient: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`absolute inset-0 bg-gradient-to-br ${fallbackGradient} flex flex-col items-center justify-center gap-2 text-stone-600`}
        role="img"
        aria-label={alt}
      >
        <ImageIcon className="w-8 h-8 opacity-60" />
        <span className="text-xs font-medium">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${imgClass} select-none pointer-events-none`}
    />
  );
}

/**
 * Renders the 25-tile puzzle veil (5 subtopics × 5 fragments) overlaid on top
 * of a single chapter's geographic zone inside a unit mural.
 */
function ChapterPuzzleOverlay({
  relic,
  fragments,
  zoneLabel,
  sceneHint,
  isHovered,
  showGuides,
  hideCompleteBorder,
  onHover,
  onLeave,
  onSelect,
}: {
  relic: RelicDefinition;
  fragments: number[];
  zoneLabel: string;
  sceneHint: string;
  isHovered: boolean;
  showGuides: boolean;
  hideCompleteBorder: boolean;
  onHover: () => void;
  onLeave: () => void;
  onSelect: () => void;
}) {
  const count = Math.min(FRAGMENTS_PER_RELIC, fragments.length);
  const isComplete = count >= FRAGMENTS_PER_RELIC;

  return (
    <button
      type="button"
      onMouseEnter={onHover}
      onMouseLeave={onLeave}
      onFocus={onHover}
      onBlur={onLeave}
      onClick={onSelect}
      aria-label={`${relic.relicName}: ${count} de ${FRAGMENTS_PER_RELIC} fragmentos. ${sceneHint}`}
      className={`group relative h-full w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 focus-visible:ring-inset cursor-pointer transition-opacity duration-200 ${
        hideCompleteBorder
          ? ''
          : 'border-r border-stone-900/15 last:border-r-0'
      }`}
    >
      {/* 5 × 5 individual fragment reveal grid: B&W while locked, full color when earned */}
      {!isComplete && (
        <div className="absolute inset-0 grid grid-cols-5 grid-rows-5">
          {Array.from({ length: FRAGMENTS_PER_SUBTOPIC }).map((_, sIdx) =>
            Array.from({ length: FRAGMENTS_PER_SUBTOPIC }).map((__, qIdx) => {
              const fragIdx = sIdx * FRAGMENTS_PER_SUBTOPIC + qIdx;
              const earned = fragments.includes(fragIdx);
              return (
                <span
                  key={fragIdx}
                  className={`transition-all duration-300 ${
                    earned
                      ? 'opacity-0'
                      : 'backdrop-grayscale backdrop-brightness-[0.96] backdrop-contrast-[0.92] bg-stone-900/10 border border-white/20'
                  }`}
                />
              );
            })
          )}
        </div>
      )}

      {/* Quiet label shown when incomplete or when guides/hover are active */}
      {(!isComplete || showGuides || isHovered) && (
        <div
          className={`absolute inset-x-0 bottom-0 p-2 sm:p-2.5 flex flex-col justify-end transition-opacity duration-200 ${
            isComplete
              ? isHovered || showGuides
                ? 'bg-gradient-to-t from-stone-950/80 via-stone-950/40 to-transparent opacity-100'
                : 'opacity-0'
              : 'bg-gradient-to-t from-stone-950/75 via-stone-950/35 to-transparent opacity-100'
          }`}
        >
          <span className="text-[10px] text-amber-200 font-medium leading-tight truncate hidden sm:block">
            {zoneLabel}
          </span>
          <span className="text-[11px] sm:text-xs font-bold text-white leading-tight truncate">
            {relic.relicName}
          </span>
          <span className="text-[10px] font-mono text-stone-100 tabular-nums mt-0.5 flex items-center gap-1">
            {isComplete ? (
              <>
                <CheckCircle2 className="w-3 h-3 text-emerald-300 shrink-0" />
                <span>25/25</span>
              </>
            ) : (
              <span>
                {count}/{FRAGMENTS_PER_RELIC}
              </span>
            )}
          </span>
        </div>
      )}

      {/* Subtle hover highlight ring */}
      {isHovered && (
        <div className="pointer-events-none absolute inset-0 ring-2 ring-amber-400 ring-inset" />
      )}
    </button>
  );
}

/**
 * Unified Grand Ecuador Mural displaying all 4 units stitched into one continuous artwork.
 */
function GrandMuralCanvas({
  unitStats,
  allComplete,
  showGuides,
  onSelectUnit,
}: {
  unitStats: UnitStats[];
  allComplete: boolean;
  showGuides: boolean;
  onSelectUnit: (unitId: UnitId) => void;
}) {
  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl border ${
        allComplete ? 'border-amber-400 shadow-md' : 'border-stone-300'
      } bg-[#F5F1E8] ${GRAND_MURAL.aspectClass}`}
    >
      <SafeMuralImage
        src={GRAND_MURAL.imageUrl}
        alt="Gran mural integrado del Ecuador con las cuatro unidades"
        imgClass={GRAND_MURAL.imgClass}
        fallbackGradient={GRAND_MURAL.fallbackGradient}
      />

      {/* Four seamless unit regions overlaid directly on the painting */}
      <div className="absolute inset-0 grid grid-cols-4">
        {unitStats.map((unit) => {
          // Each unit column reveals its chapter rows proportionally inside a clean mosaic
          const chapters = unit.relics;
          return (
            <button
              key={unit.config.unitId}
              type="button"
              onClick={() => onSelectUnit(unit.config.unitId)}
              aria-label={`${unit.config.title}: ${unit.earnedFragments} de ${unit.totalFragments} fragmentos (${unit.percent}%). Abrir mural de esta unidad.`}
              className={`group relative h-full w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-inset cursor-pointer transition-opacity duration-200 ${
                allComplete
                  ? ''
                  : 'border-r border-stone-900/20 last:border-r-0'
              }`}
            >
              {/* Chapter-by-chapter 5-subtopic fragment mask inside this unit band */}
              {!unit.isComplete && (
                <div
                  className={`absolute inset-0 grid ${
                    chapters.length === 3 ? 'grid-rows-3' : 'grid-rows-5'
                  }`}
                >
                  {chapters.map((relic) => (
                    <div key={relic.storyId} className="relative w-full h-full">
                      <GrandBandChapterSlice storyId={relic.storyId} />
                    </div>
                  ))}
                </div>
              )}

              {/* Label overlay when incomplete, guides toggled, or hovered */}
              <div
                className={`absolute inset-x-0 bottom-0 p-2 sm:p-3 transition-opacity duration-200 bg-gradient-to-t from-stone-950/85 via-stone-950/45 to-transparent ${
                  allComplete && !showGuides
                    ? 'opacity-0 group-hover:opacity-100'
                    : unit.isComplete && !showGuides
                    ? 'opacity-0 group-hover:opacity-100'
                    : 'opacity-100'
                }`}
              >
                <div className="flex items-center justify-between gap-1 text-[10px] sm:text-xs font-bold text-white">
                  <span className="truncate">{unit.config.shortTitle}</span>
                  <span className="font-mono text-amber-200 tabular-nums shrink-0">
                    {unit.percent}%
                  </span>
                </div>
                <div className="text-[10px] text-stone-200 truncate hidden sm:block">
                  {unit.config.grandBandLabel}
                </div>
              </div>

              <div className="pointer-events-none absolute inset-0 ring-2 ring-amber-400/0 group-hover:ring-amber-400 ring-inset transition-all duration-200" />
            </button>
          );
        })}
      </div>
    </div>
  );
}

// Helper passed fragment map via React context to keep markup clean
const FragmentsContext = React.createContext<Record<string, number[]>>({});

function GrandBandChapterSlice({ storyId }: { storyId: string }) {
  const fragmentMap = React.useContext(FragmentsContext);
  const frags = fragmentMap[storyId] ?? [];
  const count = Math.min(FRAGMENTS_PER_RELIC, frags.length);
  if (count >= FRAGMENTS_PER_RELIC) return null;

  return (
    <div className="absolute inset-0 grid grid-cols-5">
      {Array.from({ length: FRAGMENTS_PER_SUBTOPIC }).map((_, sIdx) => {
        const subCount = getSubtopicFragmentCount(frags, sIdx);
        return (
          <div key={sIdx} className="grid grid-cols-5 h-full w-full">
            {Array.from({ length: FRAGMENTS_PER_SUBTOPIC }).map((__, qIdx) => {
              const earned = qIdx < subCount;
              return (
                <span
                  key={qIdx}
                  className={`transition-all duration-300 ${
                    earned
                      ? 'opacity-0'
                      : 'backdrop-grayscale backdrop-brightness-[0.96] backdrop-contrast-[0.92] bg-stone-900/10'
                  }`}
                />
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

export const RelicMuralGallery: React.FC<RelicMuralGalleryProps> = ({
  relicFragments,
  unlockedRelics,
  onPlayStoryGame,
  onlyUnitId,
  initialUnitFilter,
  highlightStoryId,
  hideRelicCards = false,
}) => {
  const [selectedFilter, setSelectedFilter] = useState<FilterMode>(
    onlyUnitId ?? initialUnitFilter ?? 'all'
  );
  const [showGuides, setShowGuides] = useState(false);
  const [hoveredStoryId, setHoveredStoryId] = useState<string | null>(highlightStoryId ?? null);
  const [lightbox, setLightbox] = useState<LightboxTarget>(null);

  useEffect(() => {
    if (onlyUnitId) {
      setSelectedFilter(onlyUnitId);
    } else if (initialUnitFilter) {
      setSelectedFilter(initialUnitFilter);
    }
  }, [onlyUnitId, initialUnitFilter]);

  useEffect(() => {
    if (!highlightStoryId) return;
    setHoveredStoryId(highlightStoryId);
    const timer = window.setTimeout(() => {
      const card = document.getElementById(`relic-card-${highlightStoryId}`);
      const section = document.getElementById('mural-unit-section');
      (card ?? section)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 120);
    return () => window.clearTimeout(timer);
  }, [highlightStoryId, initialUnitFilter]);

  // Close lightbox on Escape
  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightbox]);

  const unitStatsList: UnitStats[] = UNIT_MURALS.map((config) => {
    const relics = config.storyOrder
      .map((id) => getRelicByStoryId(id))
      .filter((r): r is RelicDefinition => Boolean(r));
    const totalFragments = relics.length * FRAGMENTS_PER_RELIC;
    const earnedFragments = relics.reduce(
      (sum, r) => sum + Math.min(FRAGMENTS_PER_RELIC, (relicFragments[r.storyId] ?? []).length),
      0
    );
    const completedRelics = relics.filter(
      (r) =>
        (relicFragments[r.storyId] ?? []).length >= FRAGMENTS_PER_RELIC ||
        unlockedRelics.includes(r.storyId)
    ).length;
    const percent =
      totalFragments > 0 ? Math.round((earnedFragments / totalFragments) * 100) : 0;
    return {
      config,
      relics,
      earnedFragments,
      totalFragments,
      completedRelics,
      percent,
      isComplete: earnedFragments >= totalFragments && totalFragments > 0,
    };
  });

  const totalEarnedFragments = unitStatsList.reduce(
    (sum, u) => sum + u.earnedFragments,
    0
  );
  const completedUnitsCount = unitStatsList.filter((u) => u.isComplete).length;
  const allUnitsComplete = completedUnitsCount === unitStatsList.length;
  const grandPercent = Math.round(
    (totalEarnedFragments / TOTAL_FRAGMENTS_ALL_CHAPTERS) * 100
  );

  const visibleUnits = onlyUnitId
    ? unitStatsList.filter((u) => u.config.unitId === onlyUnitId)
    : selectedFilter === 'all'
    ? unitStatsList
    : unitStatsList.filter((u) => u.config.unitId === selectedFilter);

  const handleJumpToUnit = (unitId: UnitId) => {
    setSelectedFilter(unitId);
    const el = document.getElementById(`mural-unit-section`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const lightboxUnit =
    lightbox && lightbox.kind === 'unit'
      ? unitStatsList.find((u) => u.config.unitId === lightbox.unitId)
      : undefined;

  return (
    <FragmentsContext.Provider value={relicFragments}>
      <div className="space-y-8">
        {/* ─── SECTION 1: GRAND UNIFIED ECUADOR MURAL (hidden in focused single-unit mode) ─── */}
        {!onlyUnitId && (
        <section className="bg-white border border-stone-200 rounded-3xl p-5 sm:p-7 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-1 max-w-2xl">
              <div className="text-xs font-medium text-amber-800 flex items-center gap-2">
                <Trophy className="w-4 h-4 shrink-0" />
                <span>
                  Mi colección de reliquias del Ecuador
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {completedUnitsCount} de {UNIT_MURALS.length} unidades unidas
                </span>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-stone-900 [text-wrap:balance]">
                {allUnitsComplete
                  ? '¡Mural del Ecuador completado!'
                  : GRAND_MURAL.title}
              </h3>
              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                {allUnitsComplete
                  ? 'Reuniste los 450 fragmentos y las cuatro unidades se integraron en una sola obra panorámica.'
                  : GRAND_MURAL.subtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowGuides((v) => !v)}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-xl border border-stone-300 text-stone-700 hover:bg-stone-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {showGuides ? (
                  <>
                    <EyeOff className="w-4 h-4" />
                    <span>Ocultar zonas</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-4 h-4" />
                    <span>Ver zonas</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setLightbox({ kind: 'grand' })}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-stone-900 text-white hover:bg-stone-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Maximize2 className="w-4 h-4" />
                <span>Ampliar mural</span>
              </button>
            </div>
          </div>

          <GrandMuralCanvas
            unitStats={unitStatsList}
            allComplete={allUnitsComplete}
            showGuides={showGuides}
            onSelectUnit={handleJumpToUnit}
          />

          {/* 4-column summary strip directly below the grand mural */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
            {unitStatsList.map((unit) => {
              const isSelected = selectedFilter === unit.config.unitId;
              return (
                <button
                  key={unit.config.unitId}
                  type="button"
                  onClick={() => handleJumpToUnit(unit.config.unitId)}
                  className={`text-left rounded-2xl p-3.5 border transition-colors cursor-pointer space-y-2 ${
                    isSelected
                      ? 'border-amber-600 bg-amber-50/70'
                      : 'border-stone-200 bg-[#FAF9F6] hover:border-stone-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-stone-900">
                      {unit.config.shortTitle}
                    </span>
                    <span className="font-mono text-[11px] font-semibold text-stone-700 tabular-nums">
                      {unit.percent}%
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-stone-200 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-200 ${
                        unit.isComplete ? 'bg-emerald-700' : 'bg-amber-600'
                      }`}
                      style={{ width: `${unit.percent}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2 text-[11px] text-stone-600 tabular-nums">
                    <span>
                      {unit.earnedFragments}/{unit.totalFragments} fragmentos
                    </span>
                    {unit.isComplete ? (
                      <span className="inline-flex items-center gap-0.5 font-semibold text-emerald-800">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Unida
                      </span>
                    ) : (
                      <span>
                        {unit.completedRelics}/{unit.relics.length} rel.
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-stone-100 text-xs text-stone-600 tabular-nums">
            <span>
              Avance total del mural: <strong className="text-stone-900">{totalEarnedFragments}</strong> de {TOTAL_FRAGMENTS_ALL_CHAPTERS} fragmentos ({grandPercent}%)
            </span>
            <span>
              Haz clic en cualquier banda de unidad para explorar su imagen pieza por pieza.
            </span>
          </div>
        </section>
        )}

        {/* ─── SECTION 2: PER-UNIT MOSAIC MURALS + RELIC PIECES ─── */}
        <section id="mural-unit-section" className="space-y-5 scroll-mt-24">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-lg sm:text-xl font-bold text-stone-900">
                {onlyUnitId ? 'Lámina de esta unidad' : 'Láminas por unidad'}
              </h3>
              <p className="text-xs sm:text-sm text-stone-600">
                {onlyUnitId
                  ? 'Así cobra color únicamente lo que completaste en esta unidad (cada sección suma 25 fragmentos: 5 subtemas × 5).'
                  : 'Cada capítulo inicia en blanco y negro y pinta a color sus 25 fragmentos (5 subtemas × 5) justo donde se ubica su reliquia.'}
              </p>
            </div>

            {/* Interactive segmented filter control (hidden in single-unit mode) */}
            {!onlyUnitId && (
            <div className="flex flex-wrap items-center gap-1 p-1 bg-stone-100 rounded-xl shrink-0">
              {(
                [
                  { id: 'all', label: 'Todas' },
                  ...UNIT_MURALS.map((u) => ({
                    id: u.unitId,
                    label: `U${u.unitNumber}`,
                  })),
                ] as { id: FilterMode; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSelectedFilter(tab.id)}
                  className={`min-h-[36px] px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedFilter === tab.id
                      ? 'bg-white text-stone-900 shadow-xs'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            )}
          </div>

          {visibleUnits.map((unit) => {
            const colsClass =
              unit.relics.length === 3 ? 'grid-cols-3' : 'grid-cols-5';
            const hoveredNote = hoveredStoryId
              ? unit.config.zoneNotes.find((n) => n.storyId === hoveredStoryId)
              : undefined;
            const hoveredRelic = hoveredNote
              ? unit.relics.find((r) => r.storyId === hoveredNote.storyId)
              : undefined;

            return (
              <article
                key={unit.config.unitId}
                className="bg-white border border-stone-200 rounded-3xl p-5 sm:p-6 space-y-5"
              >
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-stone-600 tabular-nums">
                      <span>{unit.completedRelics}/{unit.relics.length} reliquias completas</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {unit.earnedFragments}/{unit.totalFragments} fragmentos ({unit.percent}%)
                      </span>
                      {unit.isComplete && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 font-semibold text-emerald-800">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Lámina integrada al mural
                          </span>
                        </>
                      )}
                    </div>
                    <h4 className="text-lg sm:text-xl font-bold text-stone-900">
                      {unit.config.title}
                    </h4>
                    <p className="text-xs sm:text-sm text-stone-600 max-w-2xl">
                      {unit.config.subtitle}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setLightbox({ kind: 'unit', unitId: unit.config.unitId })
                    }
                    className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-xl border border-stone-300 text-stone-800 hover:bg-stone-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start md:self-auto"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span>Ampliar lámina</span>
                  </button>
                </div>

                {/* Interactive Unit Mural with 25-tile puzzle per relic location */}
                <div className="space-y-2">
                  <div
                    className={`relative w-full overflow-hidden rounded-2xl border ${
                      unit.isComplete ? 'border-amber-400' : 'border-stone-300'
                    } bg-[#F5F1E8] ${unit.config.aspectClass}`}
                  >
                    <SafeMuralImage
                      src={unit.config.imageUrl}
                      alt={unit.config.title}
                      imgClass={unit.config.imgClass}
                      fallbackGradient={unit.config.fallbackGradient}
                    />

                    <div className={`absolute inset-0 grid ${colsClass}`}>
                      {unit.relics.map((relic) => {
                        const frags = relicFragments[relic.storyId] ?? [];
                        const note = unit.config.zoneNotes.find(
                          (n) => n.storyId === relic.storyId
                        );
                        const matchingGame = TOPIC_GAMES.find(
                          (g) => g.storyId === relic.storyId
                        );

                        return (
                          <ChapterPuzzleOverlay
                            key={relic.storyId}
                            relic={relic}
                            fragments={frags}
                            zoneLabel={note?.positionLabel ?? ''}
                            sceneHint={note?.sceneHint ?? relic.subtitle}
                            isHovered={hoveredStoryId === relic.storyId}
                            showGuides={showGuides}
                            hideCompleteBorder={unit.isComplete}
                            onHover={() => setHoveredStoryId(relic.storyId)}
                            onLeave={() =>
                              setHoveredStoryId((curr) =>
                                curr === relic.storyId ? null : curr
                              )
                            }
                            onSelect={() => {
                              if (matchingGame) {
                                onPlayStoryGame(matchingGame.id);
                              }
                            }}
                          />
                        );
                      })}
                    </div>
                  </div>

                  {/* Dynamic caption describing the hovered/focused relic location */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-600 min-h-[20px]">
                    {hoveredRelic && hoveredNote ? (
                      <span className="text-stone-900">
                        <strong>{hoveredNote.positionLabel}</strong> · {hoveredRelic.relicName}: {hoveredNote.sceneHint}
                      </span>
                    ) : (
                      <span>
                        Pasa el cursor o pulsa una sección del mural para abrir el juego de ese capítulo.
                      </span>
                    )}
                    <span className="font-mono text-[11px] tabular-nums text-stone-500">
                      Cada sección = 25 fragmentos (5×5)
                    </span>
                  </div>
                </div>

                {/* Relic Cards belonging to this Unit */}
                {!hideRelicCards && (
                <div
                  className={`grid grid-cols-1 sm:grid-cols-2 ${
                    unit.relics.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-5'
                  } gap-3 pt-1`}
                >
                  {unit.relics.map((relic, idx) => {
                    const frags = relicFragments[relic.storyId] ?? [];
                    const count = Math.min(FRAGMENTS_PER_RELIC, frags.length);
                    const isComplete = count >= FRAGMENTS_PER_RELIC;
                    const note = unit.config.zoneNotes.find(
                      (n) => n.storyId === relic.storyId
                    );
                    const matchingGame = TOPIC_GAMES.find(
                      (g) => g.storyId === relic.storyId
                    );
                    const isHovered = hoveredStoryId === relic.storyId;
                    const isHighlighted = highlightStoryId === relic.storyId;

                    return (
                      <div
                        key={relic.storyId}
                        id={`relic-card-${relic.storyId}`}
                        onMouseEnter={() => setHoveredStoryId(relic.storyId)}
                        onMouseLeave={() =>
                          setHoveredStoryId((curr) =>
                            curr === relic.storyId ? null : curr
                          )
                        }
                        className={`rounded-2xl border p-3.5 flex flex-col justify-between gap-3 transition-colors ${
                          isHovered || isHighlighted
                            ? 'border-amber-500 bg-amber-50/70 ring-1 ring-amber-400/50'
                            : isComplete
                            ? 'border-amber-300 bg-gradient-to-b from-amber-50/60 to-white'
                            : 'border-stone-200 bg-[#FAF9F6]'
                        }`}
                      >
                        <div className="space-y-2.5">
                          <div className="flex items-start justify-between gap-2">
                            <RelicArtwork
                              relic={relic}
                              fragments={frags}
                              size="sm"
                            />
                            <div className="text-right text-[11px] text-stone-500 tabular-nums">
                              <div className="font-mono font-semibold text-stone-700">
                                Zona {idx + 1}
                              </div>
                              {isComplete ? (
                                <span className="inline-flex items-center gap-0.5 text-emerald-800 font-semibold mt-0.5">
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  Lista
                                </span>
                              ) : (
                                <span className="text-stone-500">
                                  {count}/{FRAGMENTS_PER_RELIC}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="space-y-0.5">
                            <h5 className="text-sm font-bold text-stone-900 leading-snug">
                              {relic.relicName}
                            </h5>
                            <p className="text-[11px] text-stone-600 leading-snug">
                              {note?.sceneHint ?? relic.subtitle}
                            </p>
                          </div>
                        </div>

                        <div className="space-y-2 pt-2 border-t border-stone-200/70">
                          {/* Compact 5 subtopic × 5 pips bar */}
                          <div className="grid grid-cols-5 gap-1">
                            {relic.fragmentLabels.map((lbl, sIdx) => {
                              const subCount = getSubtopicFragmentCount(
                                frags,
                                sIdx
                              );
                              return (
                                <div
                                  key={lbl}
                                  title={`${lbl}: ${subCount}/${FRAGMENTS_PER_SUBTOPIC}`}
                                  className="flex flex-col items-center gap-0.5"
                                >
                                  <div className="flex gap-px">
                                    {Array.from({
                                      length: FRAGMENTS_PER_SUBTOPIC,
                                    }).map((_, p) => (
                                      <span
                                        key={p}
                                        className={`w-1 h-2 rounded-[1px] ${
                                          p < subCount
                                            ? 'bg-emerald-700'
                                            : 'bg-stone-300'
                                        }`}
                                      />
                                    ))}
                                  </div>
                                  <span className="text-[9px] text-stone-500 truncate w-full text-center">
                                    {lbl.split(' ')[0]}
                                  </span>
                                </div>
                              );
                            })}
                          </div>

                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-mono text-[11px] font-bold text-stone-700 tabular-nums">
                              {count}/{FRAGMENTS_PER_RELIC}
                            </span>
                            {matchingGame && (
                              <button
                                type="button"
                                onClick={() => onPlayStoryGame(matchingGame.id)}
                                className="min-h-[32px] inline-flex items-center gap-1 font-semibold text-amber-800 hover:text-amber-950 hover:underline cursor-pointer whitespace-nowrap"
                              >
                                <Play className="w-3 h-3" />
                                <span>{isComplete ? 'Repetir' : 'Conseguir'}</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                )}
              </article>
            );
          })}
        </section>

        {/* ─── SECTION 3: FULLSCREEN MUSEUM LIGHTBOX ─── */}
        {lightbox && (
          <div
            className="fixed inset-0 z-50 bg-stone-950/90 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-label={
              lightbox.kind === 'grand'
                ? GRAND_MURAL.title
                : lightboxUnit?.config.title ?? 'Lámina de unidad'
            }
            onClick={() => setLightbox(null)}
          >
            <div
              className="w-full max-w-6xl bg-[#FAF8F4] rounded-3xl p-5 sm:p-6 space-y-4 shadow-2xl max-h-[92vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-xs font-medium text-amber-800 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>
                      {lightbox.kind === 'grand'
                        ? `${totalEarnedFragments}/${TOTAL_FRAGMENTS_ALL_CHAPTERS} fragmentos (${grandPercent}%)`
                        : `${lightboxUnit?.earnedFragments ?? 0}/${lightboxUnit?.totalFragments ?? 0} fragmentos (${lightboxUnit?.percent ?? 0}%)`}
                    </span>
                  </div>
                  <h4 className="text-xl sm:text-2xl font-bold text-stone-900">
                    {lightbox.kind === 'grand'
                      ? GRAND_MURAL.title
                      : lightboxUnit?.config.title}
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => setLightbox(null)}
                  className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl border border-stone-300 text-stone-800 hover:bg-stone-100 cursor-pointer shrink-0"
                  aria-label="Cerrar vista ampliada"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {lightbox.kind === 'grand' ? (
                <>
                  <GrandMuralCanvas
                    unitStats={unitStatsList}
                    allComplete={allUnitsComplete}
                    showGuides={true}
                    onSelectUnit={(uid) => {
                      setLightbox(null);
                      handleJumpToUnit(uid);
                    }}
                  />
                  {allUnitsComplete ? (
                    <p className="text-sm font-semibold text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3">
                      ¡Obra maestra completa! Las cuatro unidades se unieron en un único mural panorámico del Ecuador.
                    </p>
                  ) : (
                    <p className="text-xs sm:text-sm text-stone-600">
                      Completa los 25 fragmentos de cada capítulo para pasar cada zona de blanco y negro a todo color.
                    </p>
                  )}
                </>
              ) : (
                lightboxUnit && (
                  <>
                    <div
                      className={`relative w-full overflow-hidden rounded-2xl border border-stone-300 bg-[#F5F1E8] ${lightboxUnit.config.aspectClass}`}
                    >
                      <SafeMuralImage
                        src={lightboxUnit.config.imageUrl}
                        alt={lightboxUnit.config.title}
                        imgClass={lightboxUnit.config.imgClass}
                        fallbackGradient={lightboxUnit.config.fallbackGradient}
                      />
                      <div
                        className={`absolute inset-0 grid ${
                          lightboxUnit.relics.length === 3
                            ? 'grid-cols-3'
                            : 'grid-cols-5'
                        }`}
                      >
                        {lightboxUnit.relics.map((relic) => {
                          const frags = relicFragments[relic.storyId] ?? [];
                          const note = lightboxUnit.config.zoneNotes.find(
                            (n) => n.storyId === relic.storyId
                          );
                          const matchingGame = TOPIC_GAMES.find(
                            (g) => g.storyId === relic.storyId
                          );
                          return (
                            <ChapterPuzzleOverlay
                              key={relic.storyId}
                              relic={relic}
                              fragments={frags}
                              zoneLabel={note?.positionLabel ?? ''}
                              sceneHint={note?.sceneHint ?? relic.subtitle}
                              isHovered={hoveredStoryId === relic.storyId}
                              showGuides={true}
                              hideCompleteBorder={lightboxUnit.isComplete}
                              onHover={() => setHoveredStoryId(relic.storyId)}
                              onLeave={() =>
                                setHoveredStoryId((c) =>
                                  c === relic.storyId ? null : c
                                )
                              }
                              onSelect={() => {
                                if (matchingGame) {
                                  setLightbox(null);
                                  onPlayStoryGame(matchingGame.id);
                                }
                              }}
                            />
                          );
                        })}
                      </div>
                    </div>

                    <div
                      className={`grid grid-cols-1 sm:grid-cols-2 ${
                        lightboxUnit.relics.length === 3
                          ? 'lg:grid-cols-3'
                          : 'lg:grid-cols-5'
                      } gap-2 text-xs text-stone-700`}
                    >
                      {lightboxUnit.config.zoneNotes.map((note) => {
                        const r = getRelicByStoryId(note.storyId);
                        const c = Math.min(
                          FRAGMENTS_PER_RELIC,
                          (relicFragments[note.storyId] ?? []).length
                        );
                        return (
                          <div
                            key={note.storyId}
                            className="bg-white border border-stone-200 rounded-xl p-2.5 space-y-0.5"
                          >
                            <div className="font-bold text-stone-900">
                              {r?.relicName}
                            </div>
                            <div className="text-[11px] text-stone-600">
                              {note.sceneHint}
                            </div>
                            <div className="font-mono text-[11px] text-amber-800 tabular-nums">
                              {c}/{FRAGMENTS_PER_RELIC} fragmentos
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </>
                )
              )}
            </div>
          </div>
        )}
      </div>
    </FragmentsContext.Provider>
  );
};
