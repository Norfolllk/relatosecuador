import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  Gamepad2,
  Map as MapIcon,
  Play,
  Search,
  Trophy,
} from 'lucide-react';
import { ALL_STORIES, UNITS } from '../data/curriculum';
import { CHARACTERS } from '../data/characters';
import { TOPIC_GAMES } from '../data/topicGamesData';
import { TopicStory, UnitId } from '../types/curriculum';
import { GameResultRecord } from '../types/studio';
import { CharacterAvatar } from './CharacterAvatar';

interface CurriculumMapViewProps {
  stories?: TopicStory[];
  completedIds: string[];
  gameResults?: GameResultRecord[];
  onOpenStory: (story: TopicStory) => void;
  onPlayTopicGame?: (topicGameId: string) => void;
}

const UNIT_STYLE: Record<
  UnitId,
  {
    nodeBg: string;
    line: string;
    accentText: string;
    softPanel: string;
    monthLabel: string;
    topBar: string;
  }
> = {
  u3: {
    nodeBg: 'bg-amber-700',
    line: 'bg-amber-200',
    accentText: 'text-amber-800',
    softPanel: 'bg-amber-50/70 border-amber-200/80',
    monthLabel: 'Tramo 1 · Semanas 1–5',
    topBar: 'bg-amber-700',
  },
  u4: {
    nodeBg: 'bg-emerald-700',
    line: 'bg-emerald-200',
    accentText: 'text-emerald-800',
    softPanel: 'bg-emerald-50/70 border-emerald-200/80',
    monthLabel: 'Tramo 2 · Semanas 6–10',
    topBar: 'bg-emerald-700',
  },
  u5: {
    nodeBg: 'bg-sky-700',
    line: 'bg-sky-200',
    accentText: 'text-sky-800',
    softPanel: 'bg-sky-50/70 border-sky-200/80',
    monthLabel: 'Tramo 3 · Semanas 11–13',
    topBar: 'bg-sky-700',
  },
  u6: {
    nodeBg: 'bg-orange-700',
    line: 'bg-orange-200',
    accentText: 'text-orange-800',
    softPanel: 'bg-orange-50/70 border-orange-200/80',
    monthLabel: 'Tramo 4 · Semanas 14–18',
    topBar: 'bg-orange-700',
  },
};

export const CurriculumMapView: React.FC<CurriculumMapViewProps> = ({
  stories = ALL_STORIES,
  completedIds,
  gameResults = [],
  onOpenStory,
  onPlayTopicGame,
}) => {
  const [viewMode, setViewMode] = useState<'roadmap' | 'calendar'>('roadmap');
  const [query, setQuery] = useState('');
  const [selectedUnit, setSelectedUnit] = useState<UnitId | 'all'>('all');
  const [openUnits, setOpenUnits] = useState<Record<string, boolean>>({});

  const toggleUnitOpen = (unitId: string) => {
    setOpenUnits((prev) => ({ ...prev, [unitId]: !prev[unitId] }));
  };

  const storiesWithMeta = useMemo(
    () =>
      stories.map((st, index) => {
        const topicGame = TOPIC_GAMES.find((g) => g.storyId === st.id);
        const gameBest = topicGame
          ? gameResults
              .filter((r) => r.gameId === topicGame.id)
              .reduce<GameResultRecord | null>((best, curr) => {
                if (!best) return curr;
                return curr.score / Math.max(1, curr.total) >=
                  best.score / Math.max(1, best.total)
                  ? curr
                  : best;
              }, null)
          : null;
        return {
          story: st,
          weekNumber: index + 1,
          storyDone: completedIds.includes(st.id),
          topicGame,
          gameDone: Boolean(gameBest),
          gameBest,
        };
      }),
    [stories, completedIds, gameResults]
  );

  const filteredItems = storiesWithMeta.filter(({ story }) => {
    const matchesUnit = selectedUnit === 'all' || story.unitId === selectedUnit;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      story.title.toLowerCase().includes(q) ||
      story.subtitle.toLowerCase().includes(q) ||
      story.dcd.toLowerCase().includes(q) ||
      story.sectionTitle.toLowerCase().includes(q);
    return matchesUnit && matchesQuery;
  });

  const nextStop =
    storiesWithMeta.find((item) => !item.storyDone || !item.gameDone) ?? storiesWithMeta[0];

  const totalStoriesDone = storiesWithMeta.filter((i) => i.storyDone).length;
  const totalGamesDone = storiesWithMeta.filter((i) => i.gameDone).length;
  const overallPct = Math.round(
    ((totalStoriesDone + totalGamesDone) / Math.max(1, storiesWithMeta.length * 2)) * 100
  );

  const visibleUnits = UNITS.filter(
    (u) => selectedUnit === 'all' || u.id === selectedUnit
  );

  const isForceOpen = Boolean(query.trim()) || selectedUnit !== 'all';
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

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Roadmap Header Banner */}
      <div className="rounded-3xl bg-white border border-stone-200 p-6 sm:p-8 shadow-2xs space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800">
              <Compass className="w-4 h-4" />
              <span>Estudios Sociales 5.º EGB · Ruta de 18 semanas</span>
            </div>
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-stone-900 leading-tight text-balance">
              Hoja de ruta y calendario del año
            </h2>
            <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
              Avanza semana a semana por las Unidades 3 a 6. Cada parada combina su historia
              ilustrada y su juego interactivo único para completar el recorrido escolar.
            </p>
          </div>

          {nextStop && (
            <div className="w-full lg:w-96 rounded-2xl bg-[#FAF9F6] border border-stone-200 p-4 space-y-3 shrink-0">
              <div className="flex items-center justify-between text-xs font-semibold text-stone-600">
                <span className="text-amber-800">Siguiente parada · Semana {nextStop.weekNumber}</span>
                <span className="font-mono tabular-nums">{overallPct}% total</span>
              </div>
              <div className="h-2 w-full rounded-full bg-stone-200 overflow-hidden">
                <div
                  className="h-full bg-amber-600 rounded-full transition-all duration-500"
                  style={{ width: `${overallPct}%` }}
                />
              </div>
              <div className="text-sm font-bold text-stone-900 line-clamp-1">
                {nextStop.story.title}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onOpenStory(nextStop.story)}
                  className="flex-1 min-h-[38px] px-3 rounded-lg bg-stone-900 text-white text-xs font-bold hover:bg-amber-700 inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>{nextStop.storyDone ? 'Repasar' : 'Leer'}</span>
                </button>
                {onPlayTopicGame && nextStop.topicGame && (
                  <button
                    type="button"
                    onClick={() => onPlayTopicGame(nextStop.topicGame!.id)}
                    className="flex-1 min-h-[38px] px-3 rounded-lg border border-amber-700 bg-amber-50 text-amber-900 text-xs font-bold hover:bg-amber-100 inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Gamepad2 className="w-3.5 h-3.5" />
                    <span>{nextStop.gameDone ? 'Rejugar' : 'Jugar reto'}</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Summary Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-5 border-t border-stone-100 text-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <div className="font-mono font-bold text-stone-900 tabular-nums">
                {totalStoriesDone} / {stories.length}
              </div>
              <div className="text-xs text-stone-500">Historias leídas</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-800 shrink-0">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <div className="font-mono font-bold text-stone-900 tabular-nums">
                {totalGamesDone} / {TOPIC_GAMES.length}
              </div>
              <div className="text-xs text-stone-500">Juegos temáticos jugados</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-50 border border-sky-200 flex items-center justify-center text-sky-800 shrink-0">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <div className="font-mono font-bold text-stone-900 tabular-nums">4 tramos</div>
              <div className="text-xs text-stone-500">18 semanas organizadas</div>
            </div>
          </div>
        </div>
      </div>

      {/* View Mode & Unit Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          {/* Mode Switcher */}
          <div className="inline-flex gap-1 p-1 bg-[#F3F1EC] rounded-xl border border-stone-200">
            <button
              type="button"
              onClick={() => setViewMode('roadmap')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                viewMode === 'roadmap'
                  ? 'bg-stone-900 text-white shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <MapIcon className="w-3.5 h-3.5" />
              <span>Hoja de ruta</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('calendar')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                viewMode === 'calendar'
                  ? 'bg-stone-900 text-white shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Calendario escolar</span>
            </button>
          </div>

          {/* Unit Tabs */}
          <div className="flex flex-wrap gap-1 p-1 bg-[#F3F1EC] rounded-xl border border-stone-200">
            <button
              type="button"
              onClick={() => setSelectedUnit('all')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                selectedUnit === 'all'
                  ? 'bg-white text-stone-900 shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Todas (18)
            </button>
            {UNITS.map((u) => (
              <button
                key={u.id}
                type="button"
                onClick={() => setSelectedUnit(u.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  selectedUnit === u.id
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                U{u.number}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
          <div className="relative flex-1 lg:w-64 lg:flex-none">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar tema, semana o DCD..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-stone-200 rounded-xl focus:outline-none focus:border-amber-700"
            />
          </div>
          {!isForceOpen && (
            <button
              type="button"
              onClick={handleToggleAllUnits}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-stone-200 bg-white text-stone-700 hover:border-amber-700 hover:text-stone-900 whitespace-nowrap cursor-pointer"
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

      {/* Empty Search */}
      {filteredItems.length === 0 && (
        <div className="bg-white border border-stone-200 rounded-2xl p-10 text-center text-sm text-stone-500">
          No encontramos paradas que coincidan con «{query}». Prueba con otra palabra.
        </div>
      )}

      {/* VIEW 1: INTERACTIVE ROADMAP (HOJA DE RUTA) */}
      {viewMode === 'roadmap' && filteredItems.length > 0 && (
        <div className="space-y-4">
          {visibleUnits.map((unit) => {
            const unitItems = filteredItems.filter((i) => i.story.unitId === unit.id);
            if (unitItems.length === 0) return null;
            const style = UNIT_STYLE[unit.id];
            const doneInUnit = unitItems.filter((i) => i.storyDone).length;
            const isOpen = isForceOpen || Boolean(openUnits[unit.id]);
            const coverSrc = unitItems[0]?.story.coverImage;

            return (
              <div
                key={unit.id}
                className="bg-white border border-stone-200 rounded-2xl overflow-hidden"
              >
                {/* Collapsible Chapter Header (Glosario ilustrado style) */}
                <button
                  type="button"
                  onClick={() => toggleUnitOpen(unit.id)}
                  aria-expanded={isOpen}
                  className={`w-full min-h-[60px] px-4 sm:px-5 py-3 flex items-center justify-between gap-4 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-700 ${
                    isOpen ? 'bg-[#FAF7F0] border-b border-stone-200' : 'hover:bg-[#FAF9F6]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {coverSrc && (
                      <img
                        src={coverSrc}
                        alt={unit.title}
                        referrerPolicy="no-referrer"
                        className="w-12 h-9 rounded-lg object-cover border border-stone-200 shrink-0 hidden sm:block"
                      />
                    )}
                    <div className="min-w-0">
                      <div className={`text-[11px] font-bold ${style.accentText}`}>
                        {style.monthLabel} · {unit.pages}
                      </div>
                      <h3 className="text-sm sm:text-base font-bold text-stone-900 truncate">
                        Unidad {unit.number} · {unit.title}
                      </h3>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="hidden sm:inline font-mono text-xs text-stone-600 tabular-nums">
                      {doneInUnit}/{unitItems.length} completadas
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-stone-700">
                      <span className="hidden xs:inline">{isOpen ? 'Ocultar' : 'Desplegar'}</span>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </span>
                  </div>
                </button>

                {isOpen && (
                <div className="p-4 sm:p-6 bg-[#FAF9F6]/60 storybook-reveal">
                {/* Vertical Expedition Path */}
                <div className="relative pl-6 sm:pl-12 space-y-5">
                  <div
                    className={`absolute left-[11px] sm:left-[23px] top-4 bottom-4 w-1 rounded-full ${style.line}`}
                    aria-hidden="true"
                  />

                  {unitItems.map((item) => {
                    const { story, weekNumber, storyDone, topicGame, gameDone, gameBest } = item;
                    const guide = CHARACTERS[story.leadCharacter];
                    const isCurrent = nextStop?.story.id === story.id && !(storyDone && gameDone);
                    const fullyDone = storyDone && gameDone;

                    return (
                      <div key={story.id} className="relative">
                        {/* Milestone Node */}
                        <div
                          className={`absolute -left-6 sm:-left-12 top-5 w-6 h-6 sm:w-8 sm:h-8 rounded-full border-2 flex items-center justify-center text-[11px] font-bold shadow-xs transition-transform ${
                            fullyDone
                              ? 'bg-emerald-600 border-emerald-200 text-white'
                              : isCurrent
                              ? `${style.nodeBg} border-amber-300 text-white ring-4 ring-amber-200/70 scale-110`
                              : storyDone
                              ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                              : 'bg-white border-stone-300 text-stone-600'
                          }`}
                        >
                          {fullyDone ? (
                            <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                          ) : (
                            <span className="tabular-nums">{weekNumber}</span>
                          )}
                        </div>

                        {/* Stop Card */}
                        <article
                          className={`bg-white border rounded-2xl overflow-hidden transition-all hover:shadow-sm ${
                            isCurrent ? 'border-amber-500 shadow-xs' : 'border-stone-200 hover:border-stone-300'
                          }`}
                        >
                          <div className="grid grid-cols-1 md:grid-cols-12">
                            <div className="md:col-span-3 relative min-h-[140px] bg-[#F3F1EC]">
                              <img
                                src={story.coverImage}
                                alt={story.title}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                              <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/75 to-transparent" />
                              <div className="absolute bottom-2 left-3 text-white text-xs font-bold tabular-nums">
                                Semana {weekNumber}
                              </div>
                            </div>

                            <div className="md:col-span-9 p-4 sm:p-5 flex flex-col justify-between gap-4">
                              <div className="space-y-1.5">
                                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                  <span className={`font-semibold ${style.accentText}`}>
                                    {story.sectionTitle} · {story.pages}
                                  </span>
                                  <span className="font-mono text-stone-400">{story.dcd}</span>
                                </div>
                                <h4 className="font-display text-lg font-bold text-stone-900 leading-snug">
                                  {story.title}
                                </h4>
                                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                                  {story.subtitle}
                                </p>
                              </div>

                              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-stone-100">
                                <div className="flex items-center gap-4 text-xs">
                                  <div className="flex items-center gap-2">
                                    <CharacterAvatar characterId={story.leadCharacter} size="sm" />
                                    <span className="font-bold text-stone-800">{guide.name}</span>
                                  </div>

                                  <div className="hidden sm:flex items-center gap-3 text-stone-500">
                                    <span
                                      className={`inline-flex items-center gap-1 font-semibold ${
                                        storyDone ? 'text-emerald-700' : 'text-stone-400'
                                      }`}
                                    >
                                      <CheckCircle2 className="w-3.5 h-3.5" />
                                      Lectura
                                    </span>
                                    <span
                                      className={`inline-flex items-center gap-1 font-semibold ${
                                        gameDone ? 'text-emerald-700' : 'text-stone-400'
                                      }`}
                                    >
                                      <Trophy className="w-3.5 h-3.5" />
                                      {gameBest
                                        ? `${gameBest.score}/${gameBest.total}`
                                        : 'Juego'}
                                    </span>
                                  </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => onOpenStory(story)}
                                    className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-xl bg-stone-900 text-white text-xs font-bold hover:bg-amber-700 transition-colors cursor-pointer"
                                  >
                                    <Play className="w-3 h-3" />
                                    <span>{storyDone ? 'Repasar historia' : 'Leer historia'}</span>
                                  </button>

                                  {onPlayTopicGame && topicGame && (
                                    <button
                                      type="button"
                                      onClick={() => onPlayTopicGame(topicGame.id)}
                                      className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-xl border border-stone-300 bg-white text-stone-800 text-xs font-bold hover:border-amber-700 hover:text-amber-800 transition-colors cursor-pointer"
                                    >
                                      <Gamepad2 className="w-3.5 h-3.5" />
                                      <span>{topicGame.mechanicLabel}</span>
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        </article>
                      </div>
                    );
                  })}
                </div>
                </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* VIEW 2: SCHOOL CALENDAR GRID (Collapsible Unit Accordions + 5-col Glosario Card Format) */}
      {viewMode === 'calendar' && filteredItems.length > 0 && (
        <div className="space-y-4">
          {visibleUnits.map((unit) => {
            const unitItems = filteredItems.filter((i) => i.story.unitId === unit.id);
            if (unitItems.length === 0) return null;
            const style = UNIT_STYLE[unit.id];
            const doneInUnit = unitItems.filter((i) => i.storyDone).length;
            const isOpen = isForceOpen || Boolean(openUnits[unit.id]);
            const coverSrc = unitItems[0]?.story.coverImage;

            return (
              <div
                key={unit.id}
                className="bg-white border border-stone-200 rounded-2xl overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => toggleUnitOpen(unit.id)}
                  aria-expanded={isOpen}
                  className={`w-full min-h-[60px] px-4 sm:px-5 py-3 flex items-center justify-between gap-4 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-700 ${
                    isOpen ? 'bg-[#FAF7F0] border-b border-stone-200' : 'hover:bg-[#FAF9F6]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {coverSrc && (
                      <img
                        src={coverSrc}
                        alt={unit.title}
                        referrerPolicy="no-referrer"
                        className="w-12 h-9 rounded-lg object-cover border border-stone-200 shrink-0 hidden sm:block"
                      />
                    )}
                    <div className="min-w-0">
                      <div className={`text-[11px] font-bold ${style.accentText}`}>
                        {style.monthLabel} · {unit.pages}
                      </div>
                      <h3 className="text-sm sm:text-base font-bold text-stone-900 truncate">
                        Unidad {unit.number} · {unit.title}
                      </h3>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="hidden sm:inline font-mono text-xs text-stone-600 tabular-nums">
                      {doneInUnit}/{unitItems.length} completadas
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-stone-700">
                      <span className="hidden xs:inline">{isOpen ? 'Ocultar' : 'Desplegar'}</span>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </span>
                  </div>
                </button>

                {isOpen && (
                  <div className="p-4 sm:p-5 bg-[#FAF9F6]/60 storybook-reveal">
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                      {unitItems.map((item) => {
                        const { story, weekNumber, storyDone, topicGame, gameDone } = item;
                        const fullyDone = storyDone && gameDone;
                        return (
                          <article
                            key={story.id}
                            className={`bg-white border rounded-xl overflow-hidden flex flex-col justify-between transition-all hover:border-amber-700/70 ${
                              fullyDone ? 'border-emerald-400' : 'border-stone-200'
                            }`}
                          >
                            <div className={`h-1 w-full ${style.topBar}`} />
                            <div>
                              <div className="aspect-[4/3] bg-[#F3F1EC] overflow-hidden relative border-b border-stone-100">
                                <img
                                  src={story.coverImage}
                                  alt={story.title}
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover"
                                />
                                {fullyDone && (
                                  <CheckCircle2 className="w-4 h-4 text-emerald-700 bg-white rounded-full absolute top-1.5 right-1.5 shadow-xs" />
                                )}
                              </div>

                              <div className="p-2.5 sm:p-3 space-y-1">
                                <div className="flex items-center justify-between text-[10px] font-mono text-stone-500 tabular-nums">
                                  <span className="font-bold text-stone-800">
                                    Sem. {weekNumber}
                                  </span>
                                  <span>{story.pages}</span>
                                </div>
                                <h4 className="text-xs font-bold text-stone-900 leading-snug line-clamp-2">
                                  {story.title}
                                </h4>
                                <p className="text-[11px] text-stone-500 line-clamp-1">
                                  {topicGame?.mechanicLabel ?? story.sectionTitle}
                                </p>
                              </div>
                            </div>

                            <div className="p-2.5 pt-0 space-y-2">
                              <div className="flex items-center justify-between text-[10px] text-stone-500 pt-1.5 border-t border-stone-100">
                                <span className={storyDone ? 'text-emerald-700 font-semibold' : ''}>
                                  {storyDone ? '✓ Leído' : '○ Leer'}
                                </span>
                                <span className={gameDone ? 'text-emerald-700 font-semibold' : ''}>
                                  {gameDone ? '✓ Jugado' : '○ Reto'}
                                </span>
                              </div>

                              <div className="grid grid-cols-2 gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => onOpenStory(story)}
                                  className="min-h-[30px] rounded-lg bg-stone-900 text-white text-[11px] font-bold hover:bg-amber-700 transition-colors cursor-pointer"
                                >
                                  Historia
                                </button>
                                {onPlayTopicGame && topicGame && (
                                  <button
                                    type="button"
                                    onClick={() => onPlayTopicGame(topicGame.id)}
                                    className="min-h-[30px] rounded-lg border border-stone-300 bg-[#FAF9F6] text-stone-800 text-[11px] font-bold hover:border-amber-700 hover:text-amber-800 transition-colors cursor-pointer"
                                  >
                                    Juego
                                  </button>
                                )}
                              </div>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
