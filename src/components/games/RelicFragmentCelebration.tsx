import React, { useEffect } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Layers, Sparkles, Trophy, X } from 'lucide-react';
import {
  FRAGMENTS_PER_RELIC,
  FRAGMENTS_PER_SUBTOPIC,
  getSubtopicFragmentCount,
  RelicDefinition,
} from '../../data/relicsData';
import { RelicArtwork } from '../RelicArtwork';

interface RelicFragmentCelebrationProps {
  relic: RelicDefinition;
  /** Scene index (0..4) whose fragments are being delivered */
  sceneIndex: number;
  /** Exact title of the current scene/topic */
  sceneTitle: string;
  /** Total scenes in the story (usually 5) */
  totalScenes: number;
  /** Number of fragments awarded from this challenge attempt (1..5) */
  addedCount: number;
  /** All collected fragment indices (0..24) after awarding this scene */
  collectedFragments: number[];
  /** True if all 5 scenes have at least 1 fragment earned OR relic reached 25/25 */
  allSubtopicsDone: boolean;
  /** Advances straight back to the next scene in StoryReader */
  onAdvanceNextScene?: () => void;
  /** Opens the focused single-unit "Láminas por unidad" view */
  onViewUnitMural?: () => void;
  /** Returns to the current scene in StoryReader */
  onReturnToStory: () => void;
  /** Closes just the modal overlay so the learner can review the game screen */
  onDismiss: () => void;
}

export const RelicFragmentCelebration: React.FC<RelicFragmentCelebrationProps> = ({
  relic,
  sceneIndex,
  sceneTitle,
  totalScenes,
  addedCount,
  collectedFragments,
  allSubtopicsDone,
  onAdvanceNextScene,
  onViewUnitMural,
  onReturnToStory,
  onDismiss,
}) => {
  const fragmentLabel = relic.fragmentLabels[sceneIndex] ?? `Tema ${sceneIndex + 1}`;
  const subtopicCount = getSubtopicFragmentCount(collectedFragments, sceneIndex);
  const totalCount = Math.min(FRAGMENTS_PER_RELIC, collectedFragments.length);
  const isRelicComplete = totalCount >= FRAGMENTS_PER_RELIC;
  const isLastScene = sceneIndex >= totalScenes - 1;
  const showUnitMuralPrimary = Boolean(onViewUnitMural && (isLastScene || allSubtopicsDone));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onDismiss();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onDismiss]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Entrega de fragmentos: ${fragmentLabel}`}
      className="fixed inset-0 z-50 bg-stone-950/75 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 relic-backdrop-in"
      onClick={onDismiss}
    >
      <div
        className="relative w-full max-w-lg rounded-3xl bg-[#FAF8F3] border border-amber-300 shadow-2xl overflow-hidden relic-pop-in"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Cerrar ventana"
          className="absolute right-3.5 top-3.5 z-20 min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-xl border border-stone-200 bg-white/90 text-stone-700 hover:bg-stone-100 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Celebratory relic spotlight header */}
        <div className="relative pt-8 pb-6 px-6 bg-gradient-to-b from-amber-100/90 via-amber-50/70 to-[#FAF8F3] flex flex-col items-center text-center overflow-hidden">
          {/* Gentle rotating sunburst rays (compositor-only transform) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-80 h-80 opacity-35"
          >
            <svg viewBox="0 0 200 200" className="w-full h-full relic-ray-spin">
              {Array.from({ length: 12 }).map((_, i) => (
                <polygon
                  key={i}
                  points="100,100 92,0 108,0"
                  fill="#D97706"
                  opacity={i % 2 === 0 ? 0.55 : 0.25}
                  transform={`rotate(${i * 30} 100 100)`}
                />
              ))}
            </svg>
          </div>

          <div className="relative z-10 text-xs font-bold uppercase tracking-wider text-amber-800 flex items-center gap-1.5">
            {isRelicComplete ? (
              <>
                <Trophy className="w-4 h-4 text-amber-700" />
                <span>¡Reliquia del capítulo unida!</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-amber-700" />
                <span>Fragmento de reliquia obtenido</span>
              </>
            )}
          </div>

          <div className="relative z-10 mt-4 relic-pop-in" style={{ animationDelay: '90ms' }}>
            <RelicArtwork relic={relic} fragments={collectedFragments} size="lg" />
          </div>

          <div className="relative z-10 mt-4 space-y-1">
            <h3 className="font-display text-2xl font-bold text-stone-900">
              {isRelicComplete
                ? `¡${relic.relicName} completa!`
                : `+${addedCount} ${addedCount === 1 ? 'fragmento' : 'fragmentos'} de ${fragmentLabel}`}
            </h3>
            <p className="text-xs sm:text-sm text-stone-600">
              Escena {sceneIndex + 1} de {totalScenes} · {sceneTitle}
            </p>
          </div>
        </div>

        {/* Single-scene 5-pip delivery animation */}
        <div className="px-6 pb-6 space-y-5">
          <div className="rounded-2xl bg-white border border-stone-200 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-bold text-stone-900 truncate">
                {fragmentLabel}
              </span>
              <span className="font-mono font-bold text-emerald-800 tabular-nums shrink-0">
                {subtopicCount}/{FRAGMENTS_PER_SUBTOPIC} en este tema
              </span>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {Array.from({ length: FRAGMENTS_PER_SUBTOPIC }).map((_, i) => {
                const earned = i < subtopicCount;
                return (
                  <div
                    key={i}
                    style={{ animationDelay: `${160 + i * 110}ms` }}
                    className={`relic-pip-reveal rounded-xl border-2 h-12 flex flex-col items-center justify-center gap-0.5 ${
                      earned
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                        : 'bg-stone-50 border-stone-200 text-stone-400'
                    }`}
                  >
                    {earned ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                    ) : (
                      <span className="w-2.5 h-2.5 rounded-full bg-stone-300" />
                    )}
                    <span className="font-mono text-[10px] font-bold tabular-nums">
                      #{sceneIndex * FRAGMENTS_PER_SUBTOPIC + i + 1}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="pt-2 border-t border-stone-100 flex items-center justify-between gap-2 text-xs text-stone-600">
              <span>Avance en {relic.relicName}</span>
              <span className="font-mono font-bold text-stone-900 tabular-nums">
                {totalCount}/{FRAGMENTS_PER_RELIC} fragmentos
              </span>
            </div>
            <div className="h-2 rounded-full bg-stone-100 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  isRelicComplete ? 'bg-emerald-700' : 'bg-amber-600'
                }`}
                style={{ width: `${Math.round((totalCount / FRAGMENTS_PER_RELIC) * 100)}%` }}
              />
            </div>
          </div>

          {showUnitMuralPrimary && (
            <p className="text-xs text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5 text-center leading-relaxed">
              {allSubtopicsDone
                ? '¡Completaste los retos de los 5 temas! Mira cómo cobró color tu lámina en esta unidad.'
                : 'Terminaste el reto de la última escena. Revisa lo que completaste en la lámina de esta unidad.'}
            </p>
          )}

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row gap-2.5">
            {showUnitMuralPrimary ? (
              <button
                type="button"
                onClick={onViewUnitMural}
                className="flex-1 min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-bold transition-colors cursor-pointer"
              >
                <Layers className="w-4 h-4 shrink-0" />
                <span>Ver lámina de esta unidad</span>
              </button>
            ) : onAdvanceNextScene ? (
              <button
                type="button"
                onClick={onAdvanceNextScene}
                className="flex-1 min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-sm font-bold transition-colors cursor-pointer"
              >
                <span>Continuar a la escena {sceneIndex + 2}</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            ) : null}

            <button
              type="button"
              onClick={onReturnToStory}
              className="min-h-[46px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-stone-800 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span>Volver al relato</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
