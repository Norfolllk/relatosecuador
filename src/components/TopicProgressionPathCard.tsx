import React, { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import {
  FRAGMENTS_PER_RELIC,
  FRAGMENTS_PER_SUBTOPIC,
  getSubtopicFragmentCount,
  RelicDefinition,
} from '../data/relicsData';
import { TopicStory } from '../types/curriculum';
import { RelicArtwork } from './RelicArtwork';

interface TopicProgressionPathCardProps {
  story: TopicStory;
  sceneIdx: number;
  onSelectScene: (idx: number) => void;
  relic?: RelicDefinition;
  relicFragments: number[];
}

export const TopicProgressionPathCard: React.FC<TopicProgressionPathCardProps> = ({
  story,
  sceneIdx,
  onSelectScene,
  relic,
  relicFragments,
}) => {
  const accentHex = relic?.accentHex ?? '#B45309';
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [story.id, story.coverImage]);

  const fallbackArtwork = story.scenes.find((sc) => Boolean(sc.artworkSrc))?.artworkSrc;
  const bgSrc = !imgError && story.coverImage ? story.coverImage : fallbackArtwork;

  const subtopicCounts = story.scenes.map((_, idx) =>
    getSubtopicFragmentCount(relicFragments, idx)
  );
  const totalEarned = Math.min(FRAGMENTS_PER_RELIC, relicFragments.length);
  const completedTopics = subtopicCounts.filter((c) => c >= FRAGMENTS_PER_SUBTOPIC).length;
  const pct = Math.round((totalEarned / FRAGMENTS_PER_RELIC) * 100);

  return (
    <section
      aria-label="Camino de progreso de los temas"
      className="mt-4 relative rounded-2xl border border-stone-300 bg-stone-900 overflow-hidden shadow-sm"
    >
      {/* Unique full-color illustration per topic */}
      <div className="pointer-events-none select-none absolute inset-0">
        {bgSrc ? (
          <img
            src={bgSrc}
            alt={`Ilustración a color de ${story.title}`}
            referrerPolicy="no-referrer"
            onError={() => {
              if (!imgError) setImgError(true);
            }}
            className="w-full h-full object-cover object-center"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-amber-900 via-stone-800 to-emerald-950" />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-stone-950/72 via-stone-950/28 to-stone-950/68" />
      </div>

      <div className="relative z-10 p-4 sm:p-5 space-y-3.5">
        {/* Clean unboxed header with relic reward summary */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {relic && (
              <div className="shrink-0">
                <RelicArtwork relic={relic} fragments={relicFragments} size="sm" />
              </div>
            )}
            <div className="min-w-0">
              <div className="text-xs font-bold text-white drop-shadow-xs">
                Camino de progreso de la unidad
              </div>
              <div className="text-xs text-stone-100/95 flex flex-wrap items-center gap-1.5 drop-shadow-xs">
                <span>{relic ? relic.relicName : story.title}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums font-semibold text-white">
                  {totalEarned}/{FRAGMENTS_PER_RELIC} fragmentos
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {completedTopics}/{story.scenes.length} temas completos
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="text-[11px] font-mono font-bold text-amber-200 tabular-nums drop-shadow-xs">
              {pct}% completado
            </span>
            <div
              className="w-24 h-2 rounded-full bg-white/30 overflow-hidden backdrop-blur-[2px]"
              role="progressbar"
              aria-valuenow={totalEarned}
              aria-valuemin={0}
              aria-valuemax={FRAGMENTS_PER_RELIC}
              aria-label={`Progreso de fragmentos: ${totalEarned} de ${FRAGMENTS_PER_RELIC}`}
            >
              <div
                className="h-full rounded-full transition-transform duration-500 origin-left"
                style={{
                  backgroundColor: '#FBBF24',
                  transform: `scaleX(${totalEarned / FRAGMENTS_PER_RELIC})`,
                }}
              />
            </div>
          </div>
        </div>

        {/* 5 grouped subtopic buttons over the progression path */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          {story.scenes.map((sc, idx) => {
            const isActive = idx === sceneIdx;
            const earned = subtopicCounts[idx] ?? 0;
            const isTopicComplete = earned >= FRAGMENTS_PER_SUBTOPIC;
            const fragLabel = relic?.fragmentLabels[idx];
            const btnImg = sc.artworkSrc || bgSrc;

            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => onSelectScene(idx)}
                aria-current={isActive ? 'step' : undefined}
                className={`group relative overflow-hidden text-left min-h-[88px] p-3 rounded-xl border transition-all duration-150 flex flex-col justify-between gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400 ${
                  isActive
                    ? 'text-white border-amber-400 shadow-lg ring-2 ring-amber-400/60'
                    : isTopicComplete
                    ? 'text-white border-emerald-300/90 hover:border-amber-300 shadow-sm'
                    : earned > 0
                    ? 'text-white border-white/75 hover:border-amber-300 shadow-sm'
                    : 'text-white border-white/55 hover:border-amber-200 shadow-sm'
                }`}
              >
                {/* Unique full-color scene image matching the progression card */}
                {btnImg && (
                  <img
                    src={btnImg}
                    alt={`Escena ${idx + 1}: ${sc.title}`}
                    referrerPolicy="no-referrer"
                    className={`pointer-events-none select-none absolute inset-0 w-full h-full object-cover object-center transition-transform duration-300 ${
                      isActive ? 'scale-105' : 'group-hover:scale-105'
                    }`}
                  />
                )}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 transition-colors ${
                    isActive
                      ? 'bg-gradient-to-t from-stone-950/90 via-stone-950/55 to-stone-950/65'
                      : isTopicComplete
                      ? 'bg-gradient-to-t from-emerald-950/85 via-stone-950/45 to-stone-950/55'
                      : 'bg-gradient-to-t from-stone-950/85 via-stone-950/48 to-stone-950/58 group-hover:from-stone-950/78 group-hover:via-stone-950/38'
                  }`}
                />

                <div className="relative z-10 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center justify-center w-6 h-6 rounded-lg text-[11px] font-bold font-mono tabular-nums shrink-0 shadow-xs ${
                        isActive
                          ? 'bg-amber-400 text-stone-950'
                          : earned > 0
                          ? 'text-white'
                          : 'bg-white/90 text-stone-900'
                      }`}
                      style={
                        !isActive && earned > 0 ? { backgroundColor: accentHex } : undefined
                      }
                    >
                      {idx + 1}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-mono tabular-nums whitespace-nowrap drop-shadow-xs ${
                        isActive
                          ? 'text-amber-200 font-bold'
                          : isTopicComplete
                          ? 'text-emerald-200 font-semibold'
                          : 'text-stone-100/95'
                      }`}
                    >
                      {isTopicComplete && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
                      )}
                      {earned}/{FRAGMENTS_PER_SUBTOPIC}
                    </span>
                  </div>

                  <div className="text-xs font-bold leading-snug line-clamp-2 text-white drop-shadow-xs">
                    {sc.title}
                  </div>
                </div>

                {/* Fragment ticks tied to this scene's relic reward */}
                <div className="relative z-10 space-y-1">
                  <div className="grid grid-cols-5 gap-1" aria-hidden="true">
                    {Array.from({ length: FRAGMENTS_PER_SUBTOPIC }).map((_, k) => {
                      const filled = k < earned;
                      return (
                        <span
                          key={k}
                          className={`h-1.5 rounded-full transition-colors ${
                            filled
                              ? ''
                              : 'bg-white/30'
                          }`}
                          style={
                            filled
                              ? { backgroundColor: isActive ? '#FBBF24' : '#34D399' }
                              : undefined
                          }
                        />
                      );
                    })}
                  </div>
                  {fragLabel && (
                    <div className="text-[10px] truncate text-stone-100/90 drop-shadow-xs">
                      {fragLabel}
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
