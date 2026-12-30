import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Star,
  Trophy,
} from 'lucide-react';
import { ALL_STORIES } from '../../data/curriculum';
import {
  buildSubtopicFragmentIndices,
  FRAGMENTS_PER_RELIC,
  FRAGMENTS_PER_SUBTOPIC,
  getRelicByStoryId,
  getSubtopicFragmentCount,
} from '../../data/relicsData';
import { TopicGameData } from '../../types/topicGames';
import { playTap, playVictory } from '../../utils/gameAudio';
import { RelicArtwork } from '../RelicArtwork';
import { RelicFragmentCelebration } from './RelicFragmentCelebration';
import { MINI_GAME_META, MiniMissionVariant, SceneMiniMission } from './SceneMiniMission';
import { SubtopicFiveQuiz } from './SubtopicFiveQuiz';

interface FiveTopicGameHubProps {
  game: TopicGameData;
  mainGameElement: (wrappedOnFinish: (score: number, total: number) => void) => React.ReactNode;
  onFinish: (score: number, total: number) => void;
  onClose: () => void;
  relicFragments?: number[];
  onUnlockFragment?: (storyId: string, sceneIndex: number, earnedCount?: number) => void;
  lockedSceneIndex?: number;
  onAdvanceNextScene?: () => void;
  onViewUnitMural?: () => void;
}

/** Maps each storyId to the scene index (0..4) represented by its signature interactive game. */
const MAIN_SCENE_INDEX: Record<string, number> = {
  'u3-agricultura': 4, // Camellones y terrazas (crop-puzzle)
  'u3-transicion-ecuador': 1, // Las Vegas → transición (timeline)
  'u3-amazonia': 0, // El tesoro verde del Oriente (hidden-find)
  'u3-galapagos': 4, // Ley y pesca sostenible (ocean-patrol)
  'u3-areas-protegidas': 2, // Bosques protectores y parques (connect-lines)
  'u4-nomadismo-valdivia': 4, // Excedentes y trueque con Spondylus (barter)
  'u4-ceramica': 3, // Estilos cerámicos (memory)
  'u4-sociedades-textil': 3, // Fibras vegetales, animales y telas (loom-weaver)
  'u4-volcanes-climas': 3, // Amenazas volcánicas y mochila (backpack)
  'u4-cuidado-areas': 4, // Seis reglas del buen visitante (decision)
  'u5-senorios': 0, // Llactas, caciques, tianguez (crossword)
  'u5-diversidad-censo': 2, // ¿Cuántos somos y dónde vivimos? (census)
  'u5-calentamiento': 4, // Hábitos cotidianos y NRDC (climate)
  'u6-imperio-inca': 4, // Cápac Ñan y chasquis (maze)
  'u6-crisis-incario': 3, // Muerte de Huayna Cápac y guerra civil (comic-order)
  'u6-huellas-incas': 3, // Tomebamba e Ingapirca (stone-puzzle)
  'u6-poblaciones-movilidad': 2, // Historia afro, pueblos, movilidad (wordsearch)
};

/**
 * Explicit non-repeating 4-game lineup for the 4 non-main themes of EVERY chapter.
 * Never duplicates the chapter's main engine and never repeats within a chapter.
 */
const CHAPTER_NON_MAIN_GAMES: Record<string, MiniMissionVariant[]> = {
  'u3-agricultura': ['cryptogram', 'word-scramble', 'connect-scene', 'hangman'],
  'u3-transicion-ecuador': ['jigsaw', 'mini-wordsearch', 'memory-scene', 'fill-blank'],
  'u3-amazonia': ['hangman', 'jigsaw', 'connect-scene', 'word-scramble'],
  'u3-galapagos': ['cryptogram', 'sequence', 'detective', 'mini-wordsearch'],
  'u3-areas-protegidas': ['jigsaw', 'word-scramble', 'memory-scene', 'sorter'],
  'u4-nomadismo-valdivia': ['fill-blank', 'escape-lock', 'hangman', 'sequence'],
  'u4-ceramica': ['word-scramble', 'jigsaw', 'intruder', 'sorter'],
  'u4-sociedades-textil': ['detective', 'mini-wordsearch', 'connect-scene', 'fill-blank'],
  'u4-volcanes-climas': ['jigsaw', 'hangman', 'sentence-builder', 'sequence'],
  'u4-cuidado-areas': ['memory-scene', 'word-scramble', 'connect-scene', 'intruder'],
  'u5-senorios': ['cryptogram', 'jigsaw', 'sequence', 'detective'],
  'u5-diversidad-censo': ['word-scramble', 'fill-blank', 'hangman', 'memory-scene'],
  'u5-calentamiento': ['mini-wordsearch', 'intruder', 'sorter', 'jigsaw'],
  'u6-imperio-inca': ['escape-lock', 'word-scramble', 'connect-scene', 'jigsaw'],
  'u6-crisis-incario': ['hangman', 'fill-blank', 'memory-scene', 'sentence-builder'],
  'u6-huellas-incas': ['detective', 'mini-wordsearch', 'sequence', 'connect-scene'],
  'u6-poblaciones-movilidad': ['jigsaw', 'hangman', 'connect-scene', 'fill-blank'],
};

const FALLBACK_LINEUP: MiniMissionVariant[] = ['jigsaw', 'hangman', 'cryptogram', 'connect-scene'];

export const FiveTopicGameHub: React.FC<FiveTopicGameHubProps> = ({
  game,
  mainGameElement,
  onFinish,
  onClose,
  relicFragments = [],
  onUnlockFragment,
  lockedSceneIndex,
  onAdvanceNextScene,
  onViewUnitMural,
}) => {
  const story = useMemo(
    () => ALL_STORIES.find((s) => s.id === game.storyId) ?? null,
    [game.storyId]
  );
  const relic = useMemo(() => getRelicByStoryId(game.storyId), [game.storyId]);

  const scenes = story?.scenes ?? [];
  const isLocked = typeof lockedSceneIndex === 'number' && scenes.length > 0;
  const clampedLockedIdx = isLocked
    ? Math.min(Math.max(0, lockedSceneIndex!), Math.max(0, scenes.length - 1))
    : 0;
  const mainIdx = Math.min(
    Math.max(0, MAIN_SCENE_INDEX[game.storyId] ?? 0),
    Math.max(0, scenes.length - 1)
  );

  // Start at locked scene when launched from a story scene; otherwise start at Tema 1 (index 0).
  const [activeIdx, setActiveIdx] = useState<number>(clampedLockedIdx);
  const [doneMap, setDoneMap] = useState<Record<number, boolean>>(() => {
    const pre: Record<number, boolean> = {};
    for (let i = 0; i < scenes.length; i++) {
      if (getSubtopicFragmentCount(relicFragments, i) >= FRAGMENTS_PER_SUBTOPIC) {
        pre[i] = true;
      }
    }
    return pre;
  });
  const [scoreMap, setScoreMap] = useState<Record<number, { got: number; max: number }>>(() => {
    const pre: Record<number, { got: number; max: number }> = {};
    for (let i = 0; i < scenes.length; i++) {
      const c = getSubtopicFragmentCount(relicFragments, i);
      if (c > 0) pre[i] = { got: c, max: FRAGMENTS_PER_SUBTOPIC };
    }
    return pre;
  });
  const [mainStep, setMainStep] = useState<'game' | 'quiz'>('game');
  const [mainGamePlayed, setMainGamePlayed] = useState(false);
  const [justFinishedMain, setJustFinishedMain] = useState(false);
  const [rewardBanner, setRewardBanner] = useState<{
    fragmentLabel: string;
    addedNow: number;
    totalNow: number;
    completedAll: boolean;
  } | null>(null);
  const [celebration, setCelebration] = useState<{
    sceneIndex: number;
    addedNow: number;
    collectedSnapshot: number[];
    allSubtopicsDone: boolean;
  } | null>(null);

  const collectedFragments = useMemo(() => {
    const set = new Set<number>(relicFragments);
    Object.entries(scoreMap).forEach(([k, v]) => {
      buildSubtopicFragmentIndices(Number(k), v.got).forEach((fi) => set.add(fi));
    });
    return Array.from(set).sort((a, b) => a - b);
  }, [relicFragments, scoreMap]);

  const completedCount = Object.values(doneMap).filter(Boolean).length;
  const totalScenes = scenes.length || 5;

  // Assign 4 completely distinct mini-games to the 4 non-main scenes
  const variantByIndex = useMemo(() => {
    const lineup = CHAPTER_NON_MAIN_GAMES[game.storyId] ?? FALLBACK_LINEUP;
    const map: Record<number, MiniMissionVariant> = {};
    let k = 0;
    for (let i = 0; i < scenes.length; i++) {
      if (i === mainIdx) continue;
      map[i] = lineup[k % lineup.length];
      k++;
    }
    return map;
  }, [game.storyId, scenes.length, mainIdx]);

  const computeTotals = (nextScoreMap: Record<number, { got: number; max: number }>) => {
    let earned = 0;
    const max = totalScenes * 5; // ALWAYS exactly 5 questions/items per subtopic = 25 per chapter
    for (let i = 0; i < totalScenes; i++) {
      const entry = nextScoreMap[i];
      if (entry) {
        const normalized = Math.min(5, Math.round((entry.got / Math.max(1, entry.max)) * 5));
        earned += normalized;
      }
    }
    return { earned, max };
  };

  const chapterTotals = computeTotals(scoreMap);

  const recordSceneCompletion = (idx: number, got: number, max: number) => {
    const normalizedGot = Math.min(5, Math.round((got / Math.max(1, max)) * 5));
    const nextDone = { ...doneMap, [idx]: true };
    const nextScores = { ...scoreMap, [idx]: { got: normalizedGot, max: 5 } };
    setDoneMap(nextDone);
    setScoreMap(nextScores);

    // Award up to 5 fragments (1 per approved question/reto) towards the 25-fragment relic!
    const awardCount = Math.max(1, normalizedGot);
    onUnlockFragment?.(game.storyId, idx, awardCount);
    const mergedFrags = new Set<number>([
      ...collectedFragments,
      ...buildSubtopicFragmentIndices(idx, awardCount),
    ]);
    const sortedSnapshot = Array.from(mergedFrags).sort((a, b) => a - b);
    const fragLabel = relic?.fragmentLabels[idx] ?? `Subtema ${idx + 1}`;
    const reachedAll = sortedSnapshot.length >= FRAGMENTS_PER_RELIC;
    const allFiveHaveFragments =
      totalScenes > 0 &&
      Array.from({ length: totalScenes }).every(
        (_, sIdx) => getSubtopicFragmentCount(sortedSnapshot, sIdx) > 0
      );

    setRewardBanner({
      fragmentLabel: fragLabel,
      addedNow: awardCount,
      totalNow: Math.min(FRAGMENTS_PER_RELIC, sortedSnapshot.length),
      completedAll: reachedAll,
    });

    if (isLocked) {
      playVictory();
      setCelebration({
        sceneIndex: idx,
        addedNow: awardCount,
        collectedSnapshot: sortedSnapshot,
        allSubtopicsDone: allFiveHaveFragments || reachedAll,
      });
      onFinish(awardCount, FRAGMENTS_PER_SUBTOPIC);
      return;
    }

    const nextCount = Object.values(nextDone).filter(Boolean).length;
    if (idx === mainIdx) {
      setJustFinishedMain(true);
    }

    const totals = computeTotals(nextScores);
    if (nextCount >= totalScenes) {
      playVictory();
      onFinish(totals.earned, totals.max);
    } else if (idx === mainIdx) {
      onFinish(totals.earned, totals.max);
    }
  };

  // Sequential forward lookup: Tema 1 -> 2 -> 3 -> 4 -> 5
  const findNextSequential = (fromIdx: number): number => {
    for (let step = 1; step < scenes.length; step++) {
      const cand = (fromIdx + step) % scenes.length;
      if (!doneMap[cand]) return cand;
    }
    return -1;
  };

  const jumpToNextPending = (fromIdx: number) => {
    const next = findNextSequential(fromIdx);
    if (next !== -1) {
      playTap();
      setJustFinishedMain(false);
      setActiveIdx(next);
    }
  };

  if (!story || scenes.length === 0) {
    return <>{mainGameElement(onFinish)}</>;
  }

  const activeScene = scenes[activeIdx];
  const isMainTab = activeIdx === mainIdx;
  const nextPendingIdx = findNextSequential(activeIdx);
  const lockedMiniLabel = isMainTab
    ? game.mechanicLabel
    : MINI_GAME_META[variantByIndex[activeIdx] ?? 'jigsaw'].short;

  return (
    <div className="space-y-4">
      {isLocked ? (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-2">
          <div className="bg-[#FAF7F0] border border-stone-200 rounded-2xl p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-3 min-w-0">
              {activeScene.artworkSrc && (
                <img
                  src={activeScene.artworkSrc}
                  alt={activeScene.title}
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-xl object-cover shrink-0 border border-stone-200"
                />
              )}
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-amber-800 truncate">
                  Escena {activeIdx + 1} de {totalScenes} · {lockedMiniLabel}
                </p>
                <h2 className="text-sm sm:text-base font-bold text-stone-900 truncate">
                  {activeScene.title}
                </h2>
              </div>
            </div>

            {relic && (
              <div className="flex items-center gap-2.5 bg-white border border-stone-200 rounded-xl px-2.5 py-1.5 shrink-0">
                <RelicArtwork relic={relic} fragments={collectedFragments} size="sm" />
                <div className="text-left leading-tight">
                  <div className="text-[10px] font-bold uppercase tracking-wide text-amber-800">
                    Fragmento de esta escena
                  </div>
                  <div className="text-xs font-bold text-stone-900 max-w-[160px] truncate">
                    {relic.fragmentLabels[activeIdx] ?? relic.relicName}
                  </div>
                  <div className="text-[11px] font-semibold text-stone-600 tabular-nums">
                    {getSubtopicFragmentCount(collectedFragments, activeIdx)}/{FRAGMENTS_PER_SUBTOPIC} · Total {collectedFragments.length}/{FRAGMENTS_PER_RELIC}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
      /* Persistent 5-Topic Sequential Adventure Bar */
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-5">
        <div className="bg-[#FAF7F0] border border-stone-200 rounded-2xl p-3.5 sm:p-4 space-y-3 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => {
                  playTap();
                  onClose();
                }}
                aria-label="Volver a juegos"
                className="w-9 h-9 rounded-xl border border-stone-200 bg-white flex items-center justify-center text-stone-700 hover:border-amber-700 hover:text-amber-800 shrink-0 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-amber-800 truncate">
                  Unidad {game.unitId.replace('u', '')} · 5 subtemas × 5 preguntas = 25 retos
                </p>
                <h2 className="text-sm sm:text-base font-bold text-stone-900 truncate">
                  {game.title}
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {relic && (
                <div className="flex items-center gap-2 bg-white border border-stone-200 rounded-xl px-2.5 py-1.5">
                  <RelicArtwork relic={relic} fragments={collectedFragments} size="sm" />
                  <div className="hidden sm:block text-left leading-tight">
                    <div className="text-[10px] font-bold uppercase tracking-wide text-amber-800">
                      Reliquia del capítulo
                    </div>
                    <div className="text-xs font-bold text-stone-900">{relic.relicName}</div>
                    <div className="text-[11px] font-semibold text-stone-600 tabular-nums">
                      {collectedFragments.length}/{FRAGMENTS_PER_RELIC} fragmentos
                    </div>
                  </div>
                </div>
              )}
              <div className="text-xs font-bold text-stone-700 tabular-nums text-right">
                {completedCount === totalScenes ? (
                  <span className="inline-flex items-center gap-1 text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg">
                    <Trophy className="w-3.5 h-3.5" />
                    {chapterTotals.earned}/{chapterTotals.max}
                  </span>
                ) : (
                  <div className="leading-tight">
                    <div className="text-[10px] text-stone-500">Preguntas</div>
                    <div className="text-sm font-mono font-bold text-amber-900">
                      {chapterTotals.earned}/{chapterTotals.max}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Progress Strip */}
          <div className="h-1.5 w-full bg-stone-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-600 transition-all duration-300 rounded-full"
              style={{ width: `${(completedCount / totalScenes) * 100}%` }}
            />
          </div>

          {/* 5 Exact Textbook Sub-Topics with Unique Game Label */}
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
            {scenes.map((sc, idx) => {
              const active = idx === activeIdx;
              const done = Boolean(doneMap[idx]);
              const isMain = idx === mainIdx;
              const miniLabel = isMain
                ? game.mechanicLabel
                : MINI_GAME_META[variantByIndex[idx] ?? 'jigsaw'].short;

              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => {
                    playTap();
                    setJustFinishedMain(false);
                    setActiveIdx(idx);
                  }}
                  className={`rounded-xl border p-2 text-left transition-all cursor-pointer flex items-center gap-2 min-h-[60px] ${
                    active
                      ? 'bg-white border-amber-700 ring-2 ring-amber-600/20 shadow-xs'
                      : done
                      ? 'bg-emerald-50/80 border-emerald-300 hover:border-emerald-500'
                      : 'bg-white/70 border-stone-200 hover:border-stone-400'
                  }`}
                >
                  {sc.artworkSrc && (
                    <img
                      src={sc.artworkSrc}
                      alt={sc.title}
                      referrerPolicy="no-referrer"
                      className="w-9 h-9 rounded-lg object-cover shrink-0 border border-stone-200"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1 text-[10px] font-bold text-stone-500">
                      <span>T{idx + 1}</span>
                      <span className="truncate text-amber-800">{miniLabel}</span>
                      {isMain && (
                        <Star
                          className="w-3 h-3 text-amber-600 shrink-0"
                          aria-label="Reto principal"
                        />
                      )}
                      {done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 ml-auto shrink-0" />}
                    </div>
                    <div className="text-[11px] font-bold text-stone-900 leading-tight line-clamp-2">
                      {sc.title}
                    </div>
                    <div className="text-[10px] font-mono text-stone-500 mt-0.5 tabular-nums">
                      {scoreMap[idx] ? `${scoreMap[idx].got}/5` : '0/5'} preguntas
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {rewardBanner && relic && (
            <div
              className={`rounded-xl border px-3.5 py-3 flex flex-wrap items-center justify-between gap-3 ${
                rewardBanner.completedAll
                  ? 'bg-amber-50 border-amber-400 text-amber-950'
                  : 'bg-emerald-50 border-emerald-300 text-emerald-950'
              }`}
            >
              <div className="flex items-center gap-3">
                <RelicArtwork relic={relic} fragments={collectedFragments} size="sm" />
                <div>
                  <div className="text-xs font-bold">
                    {rewardBanner.completedAll
                      ? `¡Reliquia unida (25/25)! "${relic.relicName}" agregada a Mi progreso`
                      : `¡+${rewardBanner.addedNow} fragmentos de "${rewardBanner.fragmentLabel}" (${rewardBanner.totalNow}/25)!`}
                  </div>
                  <div className="text-[11px] opacity-85">
                    {rewardBanner.completedAll
                      ? 'Reuniste los 25 fragmentos de este capítulo.'
                      : `Reúne los 25 fragmentos (5 por subtema) para unir "${relic.relicName}".`}
                  </div>
                </div>
              </div>
              {nextPendingIdx !== -1 && (
                <button
                  type="button"
                  onClick={() => jumpToNextPending(activeIdx)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-stone-900 hover:bg-amber-700 text-white text-xs font-bold cursor-pointer"
                >
                  <span>Ir al Tema {nextPendingIdx + 1}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}

          {justFinishedMain && !rewardBanner && nextPendingIdx !== -1 && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-emerald-950">
              <span className="font-semibold">
                ¡Reto principal completado! Continúa con el Tema {nextPendingIdx + 1} para completar los 5/5.
              </span>
              <button
                type="button"
                onClick={() => jumpToNextPending(mainIdx)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold cursor-pointer"
              >
                <span>Ir al Tema {nextPendingIdx + 1}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
      )}

      {/* Active View */}
      {isMainTab ? (
        <div className="space-y-4">
          {/* 2-Step Main Subtopic Switcher: Interactive Game + 5 Subtopic Questions */}
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="inline-flex flex-wrap gap-1.5 p-1.5 bg-[#F3F1EC] border border-stone-200 rounded-2xl">
              <button
                type="button"
                onClick={() => {
                  playTap();
                  setMainStep('game');
                }}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                  mainStep === 'game'
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Paso 1 · Juego principal {mainGamePlayed ? '✓' : ''}
              </button>
              <button
                type="button"
                onClick={() => {
                  playTap();
                  setMainStep('quiz');
                }}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                  mainStep === 'quiz'
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Paso 2 · 5 preguntas del subtema {doneMap[mainIdx] ? '(5/5)' : ''}
              </button>
            </div>
          </div>

          {mainStep === 'game' ? (
            <div className="-mt-3">
              {mainGameElement(() => {
                setMainGamePlayed(true);
                setMainStep('quiz');
              })}
            </div>
          ) : (
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
              <SubtopicFiveQuiz
                key={`${activeScene.id}-main-quiz`}
                scene={activeScene}
                sceneNumber={mainIdx + 1}
                siblingScenes={scenes}
                isCompleted={Boolean(doneMap[mainIdx])}
                onComplete={(got, max) => recordSceneCompletion(mainIdx, got, max)}
              />
            </div>
          )}
        </div>
      ) : (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
          <SceneMiniMission
            key={`${activeScene.id}-${variantByIndex[activeIdx]}`}
            scene={activeScene}
            sceneNumber={activeIdx + 1}
            siblingScenes={scenes}
            variant={variantByIndex[activeIdx] ?? 'jigsaw'}
            isCompleted={Boolean(doneMap[activeIdx])}
            onComplete={(got, max) => recordSceneCompletion(activeIdx, got, max)}
            onNext={() => {
              if (isLocked) {
                const subCount = Math.max(1, getSubtopicFragmentCount(collectedFragments, activeIdx));
                const allFive =
                  totalScenes > 0 &&
                  Array.from({ length: totalScenes }).every(
                    (_, sIdx) => getSubtopicFragmentCount(collectedFragments, sIdx) > 0
                  );
                setCelebration({
                  sceneIndex: activeIdx,
                  addedNow: subCount,
                  collectedSnapshot: collectedFragments,
                  allSubtopicsDone: allFive || collectedFragments.length >= FRAGMENTS_PER_RELIC,
                });
                return;
              }
              if (nextPendingIdx !== -1) jumpToNextPending(activeIdx);
              else onClose();
            }}
            nextLabel={
              isLocked
                ? 'Ver entrega de fragmento'
                : nextPendingIdx !== -1
                ? `Ir al Tema ${nextPendingIdx + 1}`
                : 'Volver a juegos (5/5 completados)'
            }
          />
        </div>
      )}

      {celebration && relic && (
        <RelicFragmentCelebration
          relic={relic}
          sceneIndex={celebration.sceneIndex}
          sceneTitle={scenes[celebration.sceneIndex]?.title ?? activeScene.title}
          totalScenes={totalScenes}
          addedCount={celebration.addedNow}
          collectedFragments={celebration.collectedSnapshot}
          allSubtopicsDone={celebration.allSubtopicsDone}
          onAdvanceNextScene={
            celebration.sceneIndex < totalScenes - 1 ? onAdvanceNextScene : undefined
          }
          onViewUnitMural={onViewUnitMural}
          onReturnToStory={onClose}
          onDismiss={() => setCelebration(null)}
        />
      )}
    </div>
  );
};
