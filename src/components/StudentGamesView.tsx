import React, { useMemo, useState } from 'react';
import {
  Backpack,
  BarChart3,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  Film,
  Gamepad2,
  Grid3x3,
  LayoutGrid,
  Layers,
  Link2,
  Play,
  Puzzle,
  Recycle,
  Scale,
  Search,
  Sparkles,
  Thermometer,
  ThumbsUp,
  Trophy,
  Waves,
} from 'lucide-react';
import { CHARACTERS } from '../data/characters';
import { ALL_STORIES, UNITS } from '../data/curriculum';
import { getRelicByStoryId } from '../data/relicsData';
import { TOPIC_GAMES } from '../data/topicGamesData';
import { UnitId } from '../types/curriculum';
import { CustomGame, GameResultRecord } from '../types/studio';
import { TopicGameData, TopicGameEngine } from '../types/topicGames';
import { CharacterAvatar } from './CharacterAvatar';
import { GamePlayer } from './GamePlayer';
import { TopicGameRunner } from './games/TopicGameRunner';
import { RelicArtwork } from './RelicArtwork';

interface StudentGamesViewProps {
  games: CustomGame[];
  studentGameResults: GameResultRecord[];
  onRecordGameResult: (game: CustomGame, score: number, total: number) => void;
  relicFragments?: Record<string, number[]>;
  onUnlockFragment?: (storyId: string, sceneIndex: number, earnedCount?: number) => void;
  initialTopicGameId?: string | null;
  onClearInitialTopicGame?: () => void;
}

const UNIT_MONTH_LABEL: Record<UnitId, string> = {
  u3: 'Tramo 1 · Semanas 1–5',
  u4: 'Tramo 2 · Semanas 6–10',
  u5: 'Tramo 3 · Semanas 11–13',
  u6: 'Tramo 4 · Semanas 14–18',
};

const UNIT_ACCENTS: Record<UnitId, { bar: string; text: string; softBg: string; border: string }> = {
  u3: {
    bar: 'bg-amber-700',
    text: 'text-amber-800',
    softBg: 'bg-amber-50',
    border: 'hover:border-amber-600/80',
  },
  u4: {
    bar: 'bg-emerald-700',
    text: 'text-emerald-800',
    softBg: 'bg-emerald-50',
    border: 'hover:border-emerald-600/80',
  },
  u5: {
    bar: 'bg-sky-700',
    text: 'text-sky-800',
    softBg: 'bg-sky-50',
    border: 'hover:border-sky-600/80',
  },
  u6: {
    bar: 'bg-orange-700',
    text: 'text-orange-800',
    softBg: 'bg-orange-50',
    border: 'hover:border-orange-600/80',
  },
};

function renderMechanicIcon(engine: TopicGameEngine) {
  const cls = 'w-3.5 h-3.5 shrink-0';
  switch (engine) {
    case 'crop-puzzle':
    case 'stone-puzzle':
      return <Puzzle className={cls} />;
    case 'timeline':
      return <Clock className={cls} />;
    case 'hidden-find':
      return <Search className={cls} />;
    case 'ocean-patrol':
      return <Waves className={cls} />;
    case 'connect-lines':
      return <Link2 className={cls} />;
    case 'barter':
      return <Scale className={cls} />;
    case 'memory':
      return <Grid3x3 className={cls} />;
    case 'loom-weaver':
      return <Layers className={cls} />;
    case 'backpack':
      return <Backpack className={cls} />;
    case 'decision':
      return <ThumbsUp className={cls} />;
    case 'crossword':
      return <Grid3x3 className={cls} />;
    case 'census':
      return <BarChart3 className={cls} />;
    case 'climate':
      return <Thermometer className={cls} />;
    case 'maze':
      return <Compass className={cls} />;
    case 'comic-order':
      return <Film className={cls} />;
    case 'wordsearch':
      return <Search className={cls} />;
    case 'recycling-belt':
      return <Recycle className={cls} />;
  }
}

function toRecordDescriptor(topicGame: TopicGameData): CustomGame {
  return {
    id: topicGame.id,
    title: `${topicGame.gameTitle} (${topicGame.title})`,
    description: topicGame.shortDescription,
    kind:
      topicGame.engine === 'timeline' || topicGame.engine === 'comic-order'
        ? 'secuencia'
        : topicGame.engine === 'memory' || topicGame.engine === 'connect-lines'
        ? 'emparejar'
        : 'trivia',
    unitId: topicGame.unitId,
    guideCharacter: topicGame.guideCharacter,
    createdBy: 'sistema',
    updatedAt: '2026-12-21T00:00:00.000Z',
  };
}

function getBestAttempt(
  studentGameResults: GameResultRecord[],
  gameId: string
): GameResultRecord | null {
  const attempts = studentGameResults.filter((r) => r.gameId === gameId);
  return attempts.reduce<GameResultRecord | null>((best, curr) => {
    if (!best) return curr;
    const bestPct = best.score / Math.max(1, best.total);
    const currPct = curr.score / Math.max(1, curr.total);
    return currPct >= bestPct ? curr : best;
  }, null);
}

export const StudentGamesView: React.FC<StudentGamesViewProps> = ({
  games,
  studentGameResults,
  onRecordGameResult,
  relicFragments = {},
  onUnlockFragment,
  initialTopicGameId,
  onClearInitialTopicGame,
}) => {
  const [unitFilter, setUnitFilter] = useState<UnitId | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending'>('all');
  const [layoutMode, setLayoutMode] = useState<'glossary' | 'calendar'>('glossary');
  const [openUnits, setOpenUnits] = useState<Record<string, boolean>>({});
  const [activeTopicGameId, setActiveTopicGameId] = useState<string | null>(
    initialTopicGameId ?? null
  );
  const [activeCustomGameId, setActiveCustomGameId] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [bannerErr, setBannerErr] = useState(false);

  const toggleUnitOpen = (unitId: string) => {
    setOpenUnits((prev) => ({ ...prev, [unitId]: !prev[unitId] }));
  };

  const effectiveTopicGameId = initialTopicGameId ?? activeTopicGameId;
  const activeTopicGame = TOPIC_GAMES.find((g) => g.id === effectiveTopicGameId) ?? null;
  const activeCustomGame = games.find((g) => g.id === activeCustomGameId) ?? null;

  const completedTopicCount = useMemo(
    () => TOPIC_GAMES.filter((tg) => studentGameResults.some((r) => r.gameId === tg.id)).length,
    [studentGameResults]
  );

  const nextUnplayedGame = useMemo(
    () => TOPIC_GAMES.find((tg) => !studentGameResults.some((r) => r.gameId === tg.id)) ?? TOPIC_GAMES[0],
    [studentGameResults]
  );

  const progressPct = Math.round((completedTopicCount / TOPIC_GAMES.length) * 100);

  const closeTopicGame = () => {
    setActiveTopicGameId(null);
    onClearInitialTopicGame?.();
  };

  if (activeTopicGame) {
    return (
      <TopicGameRunner
        game={activeTopicGame}
        relicFragments={relicFragments[activeTopicGame.storyId] ?? []}
        onUnlockFragment={onUnlockFragment}
        onFinish={(score, total) =>
          onRecordGameResult(toRecordDescriptor(activeTopicGame), score, total)
        }
        onClose={closeTopicGame}
      />
    );
  }

  if (activeCustomGame) {
    return (
      <GamePlayer
        game={activeCustomGame}
        onFinish={(score, total) => onRecordGameResult(activeCustomGame, score, total)}
        onClose={() => setActiveCustomGameId(null)}
      />
    );
  }

  const filteredTopicGames = TOPIC_GAMES.filter((g) => {
    const matchesUnit = unitFilter === 'all' || g.unitId === unitFilter;
    const isDone = studentGameResults.some((r) => r.gameId === g.id);
    const matchesStatus = statusFilter === 'all' || !isDone;
    return matchesUnit && matchesStatus;
  });

  const filteredCustomGames = games.filter(
    (g) => unitFilter === 'all' || g.unitId === unitFilter || g.unitId === 'all'
  );

  const visibleUnits = UNITS.filter((u) => unitFilter === 'all' || u.id === unitFilter);
  const isForceOpen = unitFilter !== 'all' || statusFilter === 'pending';
  const allVisibleOpen =
    visibleUnits.length > 0 && visibleUnits.every((u) => isForceOpen || Boolean(openUnits[u.id]));

  const handleToggleAllUnits = () => {
    const nextVal = !allVisibleOpen;
    const nextMap: Record<string, boolean> = {};
    UNITS.forEach((u) => {
      nextMap[u.id] = nextVal;
    });
    setOpenUnits(nextMap);
  };

  const renderGameCard = (game: TopicGameData, weekNumber: number) => {
    const guide = CHARACTERS[game.guideCharacter];
    const bestAttempt = getBestAttempt(studentGameResults, game.id);
    const bestPct = bestAttempt
      ? Math.round((bestAttempt.score / Math.max(1, bestAttempt.total)) * 100)
      : 0;
    const accent = UNIT_ACCENTS[game.unitId];
    const imgBroken = Boolean(failedImages[game.id]);
    const story = ALL_STORIES.find((s) => s.id === game.storyId);
    const earnedFrags = relicFragments[game.storyId] ?? [];
    const relic = getRelicByStoryId(game.storyId);
    const isCalendar = layoutMode === 'calendar';

    return (
      <article
        key={game.id}
        className={`group bg-white border rounded-xl overflow-hidden flex flex-col justify-between transition-all ${
          bestAttempt ? 'border-emerald-300' : 'border-stone-200'
        } ${accent.border}`}
      >
        {isCalendar && <div className={`h-1 w-full ${accent.bar}`} />}
        <div>
          <button
            type="button"
            onClick={() => setActiveTopicGameId(game.id)}
            aria-label={`Jugar ${game.gameTitle}`}
            className="w-full block text-left relative aspect-[4/3] bg-[#FAF3E3] overflow-hidden border-b border-stone-100 cursor-pointer"
          >
            {!imgBroken ? (
              <img
                src={game.coverImage}
                alt={game.title}
                referrerPolicy="no-referrer"
                onError={() => setFailedImages((prev) => ({ ...prev, [game.id]: true }))}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-amber-50 text-amber-900 font-bold p-3 text-xs text-center">
                {game.gameTitle}
              </div>
            )}
            {bestAttempt && (
              <CheckCircle2 className="w-4 h-4 text-emerald-700 bg-white rounded-full absolute top-1.5 right-1.5 shadow-xs" />
            )}
          </button>

          <div className="p-2.5 sm:p-3 space-y-1">
            <div className="flex items-center justify-between gap-1 text-[10px] font-mono text-stone-500 tabular-nums">
              <span className={`inline-flex items-center gap-1 font-bold truncate ${accent.text}`}>
                {renderMechanicIcon(game.engine)}
                <span className="truncate">{isCalendar ? `Sem. ${weekNumber}` : game.mechanicLabel}</span>
              </span>
              <span className="shrink-0">
                {isCalendar ? story?.pages ?? '25 preg.' : '25 preg.'}
              </span>
            </div>
            <h4 className="text-xs font-bold text-stone-900 leading-snug line-clamp-2">
              {game.gameTitle}
            </h4>
            <p className="text-[11px] text-stone-500 line-clamp-1">
              {isCalendar ? game.mechanicLabel : game.title}
            </p>
            {relic && (
              <div className="pt-1 flex items-center gap-1.5">
                <RelicArtwork relic={relic} fragments={earnedFrags} size="sm" />
                <span className="text-[10px] font-mono text-stone-600 tabular-nums truncate">
                  {Math.min(25, earnedFrags.length)}/25 frag.
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="px-2.5 pb-2.5 pt-1.5 border-t border-stone-100 space-y-2">
          <div className="flex items-center justify-between gap-1.5 text-[10px] text-stone-500">
            <span className="inline-flex items-center gap-1 min-w-0 truncate">
              <CharacterAvatar characterId={game.guideCharacter} size="sm" />
              <span className="truncate font-semibold text-stone-700">{guide.name}</span>
            </span>
            <span
              className={`font-mono font-bold tabular-nums shrink-0 ${
                bestAttempt ? 'text-emerald-800' : 'text-stone-400'
              }`}
            >
              {bestAttempt ? `${bestPct}%` : 'Pend.'}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setActiveTopicGameId(game.id)}
            className="w-full min-h-[30px] rounded-lg bg-stone-900 text-white text-[11px] font-bold hover:bg-amber-700 transition-colors inline-flex items-center justify-center gap-1 cursor-pointer"
          >
            <Play className="w-3 h-3" />
            <span>{bestAttempt ? 'Repetir' : 'Jugar'}</span>
          </button>
        </div>
      </article>
    );
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Illustrated Editorial Hero Banner */}
      <div className="relative rounded-3xl overflow-hidden border border-stone-200 bg-stone-900 text-white shadow-sm">
        {!bannerErr && (
          <img
            src="/src/assets/images/hero_ecuador_watercolor_1797460809779.jpg"
            alt="Sala de juegos ilustrada de Relatos del Ecuador"
            referrerPolicy="no-referrer"
            onError={() => setBannerErr(true)}
            className="absolute inset-0 w-full h-full object-cover opacity-40 storybook-pan"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-[#1C1917]/95 via-[#1C1917]/80 to-[#1C1917]/55" />

        <div className="relative z-10 p-6 sm:p-8 lg:p-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
              <Sparkles className="w-3.5 h-3.5" />
              <span>18 capítulos · 5 subtemas × 5 preguntas = 25 por capítulo (450 total)</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold leading-tight text-balance">
              25 preguntas y retos por cada capítulo del Ecuador
            </h2>
            <p className="text-sm sm:text-base text-stone-200/95 leading-relaxed max-w-xl">
              Cada capítulo cubre sus 5 subtemas completos con 5 preguntas o retos cada uno (25 en total): U3 (125), U4 (125), U5 (75) y U6 (125).
            </p>
          </div>

          <div className="w-full lg:w-80 bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-4 space-y-3 shrink-0">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xs font-semibold text-amber-200">Progreso de juegos</span>
              <span className="font-mono text-lg font-bold tabular-nums">
                {completedTopicCount} / {TOPIC_GAMES.length}
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-white/20 overflow-hidden">
              <div
                className="h-full rounded-full bg-amber-400 transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <button
              type="button"
              onClick={() => setActiveTopicGameId(nextUnplayedGame.id)}
              className="w-full min-h-[42px] px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Play className="w-4 h-4" />
              <span className="truncate">
                {completedTopicCount === 0
                  ? 'Empezar reto 1'
                  : completedTopicCount >= TOPIC_GAMES.length
                  ? 'Repetir un reto'
                  : `Siguiente: ${nextUnplayedGame.gameTitle}`}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Filter Bar + View Mode + Accordion Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="inline-flex flex-wrap gap-1 p-1 bg-[#F3F1EC] rounded-xl border border-stone-200 self-start">
          <button
            type="button"
            onClick={() => setUnitFilter('all')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              unitFilter === 'all'
                ? 'bg-white text-stone-900 shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Todos ({TOPIC_GAMES.length})
          </button>
          {UNITS.map((u) => {
            const count = TOPIC_GAMES.filter((g) => g.unitId === u.id).length;
            return (
              <button
                key={u.id}
                type="button"
                onClick={() => setUnitFilter(u.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  unitFilter === u.id
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                U{u.number} ({count})
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-auto">
          <div className="inline-flex gap-1 p-1 bg-[#F3F1EC] rounded-xl border border-stone-200">
            <button
              type="button"
              onClick={() => setLayoutMode('glossary')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                layoutMode === 'glossary' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Glosario (5 col.)</span>
            </button>
            <button
              type="button"
              onClick={() => setLayoutMode('calendar')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                layoutMode === 'calendar' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Calendario escolar</span>
            </button>
          </div>

          <div className="inline-flex gap-1 p-1 bg-[#F3F1EC] rounded-xl border border-stone-200">
            <button
              type="button"
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                statusFilter === 'all' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600'
              }`}
            >
              Todos
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('pending')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                statusFilter === 'pending' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600'
              }`}
            >
              Por jugar ({TOPIC_GAMES.length - completedTopicCount})
            </button>
          </div>

          {!isForceOpen && (
            <button
              type="button"
              onClick={handleToggleAllUnits}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border border-stone-200 bg-white text-stone-700 hover:border-amber-700 hover:text-stone-900 whitespace-nowrap cursor-pointer"
            >
              {allVisibleOpen ? (
                <>
                  <ChevronUp className="w-3.5 h-3.5" />
                  <span>Contraer todas</span>
                </>
              ) : (
                <>
                  <ChevronDown className="w-3.5 h-3.5" />
                  <span>Expandir todas</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* 1 Row × 4 Columns Unit Row + Expandable Panels Below */}
      {(() => {
        const gameUnitEntries = visibleUnits
          .map((unit) => {
            const gamesInUnit = filteredTopicGames.filter((g) => g.unitId === unit.id);
            if (gamesInUnit.length === 0) return null;
            const accent = UNIT_ACCENTS[unit.id];
            const doneInUnit = gamesInUnit.filter((g) =>
              studentGameResults.some((r) => r.gameId === g.id)
            ).length;
            const isOpen = isForceOpen || Boolean(openUnits[unit.id]);
            const coverSrc = gamesInUnit[0]?.coverImage;
            return { unit, gamesInUnit, accent, doneInUnit, isOpen, coverSrc };
          })
          .filter((x): x is NonNullable<typeof x> => x !== null);

        const openEntries = gameUnitEntries.filter((e) => e.isOpen);

        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {gameUnitEntries.map(({ unit, gamesInUnit, accent, doneInUnit, isOpen, coverSrc }) => (
                <button
                  key={unit.id}
                  type="button"
                  onClick={() => toggleUnitOpen(unit.id)}
                  aria-expanded={isOpen}
                  className={`rounded-2xl border overflow-hidden text-left flex flex-col justify-between transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-700 ${
                    isOpen
                      ? 'bg-[#FAF7F0] border-amber-700 shadow-xs'
                      : 'bg-white border-stone-200 hover:bg-[#FAF9F6] hover:border-stone-300'
                  }`}
                >
                  <div className={`h-1 w-full ${accent.bar}`} />
                  <div className="p-3.5 flex items-start gap-3 flex-1">
                    {coverSrc && (
                      <img
                        src={coverSrc}
                        alt={unit.title}
                        referrerPolicy="no-referrer"
                        className="w-12 h-9 rounded-lg object-cover border border-stone-200 shrink-0 mt-0.5"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className={`text-[10px] font-bold ${accent.text}`}>
                        {UNIT_MONTH_LABEL[unit.id]} · {unit.pages}
                      </div>
                      <h3 className="text-xs sm:text-sm font-bold text-stone-900 leading-snug line-clamp-2 mt-0.5">
                        Unidad {unit.number} · {unit.title}
                      </h3>
                    </div>
                  </div>
                  <div className="px-3.5 py-2.5 border-t border-stone-200/70 flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono text-[11px] text-stone-600 tabular-nums">
                      {doneInUnit}/{gamesInUnit.length} jugados
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 font-semibold ${
                        isOpen ? 'text-amber-800' : 'text-stone-700'
                      }`}
                    >
                      <span>{isOpen ? 'Ocultar' : 'Desplegar'}</span>
                      {isOpen ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </span>
                  </div>
                </button>
              ))}
            </div>

            {openEntries.map(({ unit, gamesInUnit, accent, doneInUnit }) => (
              <div
                key={`panel-${unit.id}`}
                className="bg-white border border-stone-200 rounded-2xl overflow-hidden storybook-reveal"
              >
                <div className="px-4 sm:px-5 py-3 bg-[#FAF7F0] border-b border-stone-200 flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className={`text-[11px] font-bold ${accent.text}`}>
                      {UNIT_MONTH_LABEL[unit.id]} · {unit.pages}
                    </div>
                    <h3 className="text-sm sm:text-base font-bold text-stone-900 truncate">
                      Unidad {unit.number} · {unit.title}
                    </h3>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <span className="font-mono text-xs text-stone-600 tabular-nums">
                      {doneInUnit}/{gamesInUnit.length} jugados
                    </span>
                    {!isForceOpen && (
                      <button
                        type="button"
                        onClick={() => toggleUnitOpen(unit.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold rounded-lg border border-stone-200 bg-white text-stone-700 hover:border-amber-700 cursor-pointer"
                      >
                        <span>Ocultar</span>
                        <ChevronUp className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
                <div className="p-4 sm:p-5 bg-[#FAF9F6]/60">
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                    {gamesInUnit.map((game) => {
                      const weekIdx = TOPIC_GAMES.findIndex((tg) => tg.id === game.id);
                      return renderGameCard(game, weekIdx >= 0 ? weekIdx + 1 : 1);
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        );
      })()}

      {filteredTopicGames.length === 0 && (
        <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center space-y-2">
          <Trophy className="w-8 h-8 text-emerald-700 mx-auto" />
          <h3 className="text-lg font-bold text-stone-900">
            ¡Completaste todos los juegos de esta vista!
          </h3>
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className="text-sm font-semibold text-amber-800 hover:underline cursor-pointer"
          >
            Mostrar los 18 juegos nuevamente
          </button>
        </div>
      )}

      {/* Additional / Teacher Custom Games */}
      {filteredCustomGames.length > 0 && (
        <div className="pt-8 border-t border-stone-200 space-y-5">
          <div>
            <p className="text-xs font-medium text-amber-800">Retos globales y personalizados</p>
            <h3 className="font-display text-xl font-bold text-stone-900 mt-0.5">
              Retos adicionales y creados en clase
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCustomGames.map((game) => {
              const guide = CHARACTERS[game.guideCharacter];
              const bestAttempt = getBestAttempt(studentGameResults, game.id);
              const itemCount =
                game.kind === 'trivia'
                  ? game.triviaItems?.length ?? 0
                  : game.kind === 'emparejar'
                  ? game.matchPairs?.length ?? 0
                  : game.sequenceSteps?.length ?? 0;

              return (
                <article
                  key={game.id}
                  className="bg-white border border-stone-200 rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-stone-400 hover:shadow-xs transition-all"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs text-stone-500">
                      <span className="font-semibold text-amber-800">
                        {game.unitId === 'all'
                          ? 'Todas las unidades'
                          : `Unidad ${game.unitId.replace('u', '')}`}
                      </span>
                      <span className="font-mono tabular-nums">
                        {game.kind === 'trivia'
                          ? `${itemCount} preguntas`
                          : game.kind === 'emparejar'
                          ? `${itemCount} parejas`
                          : `${itemCount} pasos`}
                      </span>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#F3F1EC] border border-stone-200 flex items-center justify-center shrink-0 text-amber-800">
                        <Gamepad2 className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-base font-bold text-stone-900 leading-snug">
                          {game.title}
                        </h4>
                        <p className="text-xs sm:text-sm text-stone-600 mt-1 leading-relaxed">
                          {game.description}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-stone-100 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <CharacterAvatar characterId={game.guideCharacter} size="sm" />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-stone-900 truncate">
                          {guide.name}
                        </div>
                        {bestAttempt ? (
                          <div className="text-[11px] font-medium text-emerald-800 flex items-center gap-1 tabular-nums">
                            <Trophy className="w-3 h-3 text-emerald-700" />
                            <span>
                              Mejor: {bestAttempt.score}/{bestAttempt.total}
                            </span>
                          </div>
                        ) : (
                          <div className="text-[11px] text-stone-500">Sin intentos aún</div>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setActiveCustomGameId(game.id)}
                      className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 text-xs font-semibold rounded-xl bg-stone-900 text-white hover:bg-amber-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>{bestAttempt ? 'Repetir' : 'Jugar'}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};
