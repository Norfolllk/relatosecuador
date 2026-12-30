import React, { useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Compass,
  Flag,
  Gamepad2,
  Layers,
  ListTree,
  Map as MapIcon,
  MapPin,
  Play,
  Search,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { ALL_STORIES, UNITS } from '../data/curriculum';
import { CHARACTERS } from '../data/characters';
import {
  FRAGMENTS_PER_SUBTOPIC,
  getRelicByStoryId,
  getSubtopicFragmentCount,
} from '../data/relicsData';
import { TOPIC_GAMES } from '../data/topicGamesData';
import { StoryScene, TopicStory, UnitId } from '../types/curriculum';
import { GameResultRecord, StudentProfile } from '../types/studio';
import { CharacterAvatar } from './CharacterAvatar';
import { EcuadorWorldMap, MapTopicNode } from './EcuadorWorldMap';

interface StudentLearningPathViewProps {
  stories?: TopicStory[];
  student: StudentProfile;
  onOpenStory: (story: TopicStory, initialSceneIdx?: number) => void;
  onPlayTopicGame?: (topicGameId: string) => void;
  onOpenProgressRelic?: (unitId: UnitId, storyId: string) => void;
  embedded?: boolean;
  catalogSection?: React.ReactNode;
  onOpenUnitAssessment?: (unitId: UnitId) => void;
}

type NodeStatus = 'done' | 'progress' | 'pending';
type StatusFilter = 'all' | NodeStatus;

interface SubtopicProgress {
  scene: StoryScene;
  index: number;
  read: boolean;
  hasQuiz: boolean;
  quizCorrect: boolean;
  quizAttempted: boolean;
  fragments: number;
  status: NodeStatus;
  pct: number;
}

interface TopicProgress {
  story: TopicStory;
  weekNumber: number;
  storyDone: boolean;
  topicGame: (typeof TOPIC_GAMES)[number] | undefined;
  gameBest: GameResultRecord | null;
  gameDone: boolean;
  subtopics: SubtopicProgress[];
  subtopicsDone: number;
  subtopicsRead: number;
  totalFragments: number;
  pct: number;
  status: NodeStatus;
}

interface ChapterProgress {
  key: string;
  unitId: UnitId;
  sectionId: TopicStory['sectionId'];
  title: string;
  topics: TopicProgress[];
  topicsDone: number;
  subtopicsDone: number;
  subtopicsTotal: number;
  pct: number;
  status: NodeStatus;
}

interface UnitProgress {
  unit: (typeof UNITS)[number];
  chapters: ChapterProgress[];
  topics: TopicProgress[];
  chaptersDone: number;
  topicsDone: number;
  subtopicsDone: number;
  subtopicsTotal: number;
  pct: number;
  status: NodeStatus;
}

const UNIT_STYLE: Record<
  UnitId,
  {
    nodeBg: string;
    barBg: string;
    lineBg: string;
    softBg: string;
    border: string;
    accentText: string;
    ring: string;
    dotHex: string;
    tramoLabel: string;
  }
> = {
  u3: {
    nodeBg: 'bg-amber-700',
    barBg: 'bg-amber-600',
    lineBg: 'bg-amber-300/80',
    softBg: 'bg-amber-50/70',
    border: 'border-amber-300',
    accentText: 'text-amber-800',
    ring: 'ring-amber-200',
    dotHex: '#B45309',
    tramoLabel: 'Tramo 1 · Semanas 1–5',
  },
  u4: {
    nodeBg: 'bg-emerald-700',
    barBg: 'bg-emerald-600',
    lineBg: 'bg-emerald-300/80',
    softBg: 'bg-emerald-50/70',
    border: 'border-emerald-300',
    accentText: 'text-emerald-800',
    ring: 'ring-emerald-200',
    dotHex: '#047857',
    tramoLabel: 'Tramo 2 · Semanas 6–10',
  },
  u5: {
    nodeBg: 'bg-sky-700',
    barBg: 'bg-sky-600',
    lineBg: 'bg-sky-300/80',
    softBg: 'bg-sky-50/70',
    border: 'border-sky-300',
    accentText: 'text-sky-800',
    ring: 'ring-sky-200',
    dotHex: '#0369A1',
    tramoLabel: 'Tramo 3 · Semanas 11–13',
  },
  u6: {
    nodeBg: 'bg-orange-700',
    barBg: 'bg-orange-600',
    lineBg: 'bg-orange-300/80',
    softBg: 'bg-orange-50/70',
    border: 'border-orange-300',
    accentText: 'text-orange-800',
    ring: 'ring-orange-200',
    dotHex: '#C2410C',
    tramoLabel: 'Tramo 4 · Semanas 14–18',
  },
};

const STATUS_META: Record<NodeStatus, { label: string; textClass: string }> = {
  done: { label: 'Completado', textClass: 'text-emerald-700' },
  progress: { label: 'En avance', textClass: 'text-amber-800' },
  pending: { label: 'Por iniciar', textClass: 'text-stone-500' },
};

function computeNodeStatus(pct: number): NodeStatus {
  if (pct >= 100) return 'done';
  if (pct > 0) return 'progress';
  return 'pending';
}

export const StudentLearningPathView: React.FC<StudentLearningPathViewProps> = ({
  stories = ALL_STORIES,
  student,
  onOpenStory,
  onPlayTopicGame,
  onOpenProgressRelic,
  embedded = false,
  catalogSection,
  onOpenUnitAssessment,
}) => {
  const [pathView, setPathView] = useState<'map' | 'list'>('map');
  const [selectedUnit, setSelectedUnit] = useState<UnitId | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [query, setQuery] = useState('');
  const [expandedUnits, setExpandedUnits] = useState<Record<string, boolean>>({});
  const [expandedTopics, setExpandedTopics] = useState<Record<string, boolean>>({});
  const [highlightedTopicId, setHighlightedTopicId] = useState<string | null>(null);

  const unitRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const topicRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // Build hierarchical progress tree: Unidad -> Capítulo -> Tema -> Subtema
  const unitTree = useMemo<UnitProgress[]>(() => {
    const completedSet = new Set(student.completedStoryIds);
    const readSet = new Set(student.scenesReadIds);

    const quizByScene = new Map<string, { attempted: boolean; correct: boolean }>();
    for (const q of student.quizAttempts) {
      const prev = quizByScene.get(q.sceneId);
      quizByScene.set(q.sceneId, {
        attempted: true,
        correct: Boolean(prev?.correct || q.correct),
      });
    }

    const bestGameById = new Map<string, GameResultRecord>();
    for (const res of student.gameResults) {
      const prev = bestGameById.get(res.gameId);
      if (
        !prev ||
        res.score / Math.max(1, res.total) >= prev.score / Math.max(1, prev.total)
      ) {
        bestGameById.set(res.gameId, res);
      }
    }

    const topicProgressList: TopicProgress[] = stories.map((story, idx) => {
      const storyDone = completedSet.has(story.id);
      const topicGame = TOPIC_GAMES.find((g) => g.storyId === story.id);
      const gameBest = topicGame ? bestGameById.get(topicGame.id) ?? null : null;
      const gameDone = Boolean(gameBest);
      const storyFragments = student.relicFragments?.[story.id] ?? [];

      const subtopics: SubtopicProgress[] = story.scenes.map((scene, sIdx) => {
        const read = storyDone || readSet.has(scene.id);
        const quizState = quizByScene.get(scene.id);
        const hasQuiz = Boolean(scene.quiz);
        const quizAttempted = Boolean(quizState?.attempted);
        const quizCorrect = Boolean(quizState?.correct);
        const fragments = getSubtopicFragmentCount(storyFragments, sIdx);

        let pct = 0;
        if (storyDone || (read && (!hasQuiz || quizCorrect))) {
          pct = 100;
        } else if (read && hasQuiz) {
          pct = quizAttempted ? 75 : 55;
        } else if (fragments > 0) {
          pct = Math.min(85, Math.round((fragments / FRAGMENTS_PER_SUBTOPIC) * 65));
        } else if (quizAttempted) {
          pct = 40;
        }

        const status = computeNodeStatus(pct);
        return {
          scene,
          index: sIdx,
          read,
          hasQuiz,
          quizCorrect,
          quizAttempted,
          fragments,
          status,
          pct,
        };
      });

      const subtopicsDone = subtopics.filter((s) => s.status === 'done').length;
      const subtopicsRead = subtopics.filter((s) => s.read).length;
      const avgSubPct =
        subtopics.length > 0
          ? subtopics.reduce((acc, s) => acc + s.pct, 0) / subtopics.length
          : 0;

      // Weight: 70% subtemas/lectura + 30% juego temático (si existe)
      const pct = storyDone && (!topicGame || gameDone)
        ? 100
        : topicGame
        ? Math.round(avgSubPct * 0.7 + (gameDone ? 30 : 0))
        : Math.round(avgSubPct);

      return {
        story,
        weekNumber: idx + 1,
        storyDone,
        topicGame,
        gameBest,
        gameDone,
        subtopics,
        subtopicsDone,
        subtopicsRead,
        totalFragments: storyFragments.length,
        pct,
        status: computeNodeStatus(pct),
      };
    });

    return UNITS.map((unit) => {
      const uTopics = topicProgressList.filter((t) => t.story.unitId === unit.id);
      const chapterOrder: string[] = [];
      const chapterMap = new Map<string, TopicProgress[]>();

      for (const t of uTopics) {
        const key = `${unit.id}::${t.story.sectionTitle}`;
        if (!chapterMap.has(key)) {
          chapterMap.set(key, []);
          chapterOrder.push(key);
        }
        chapterMap.get(key)!.push(t);
      }

      const chapters: ChapterProgress[] = chapterOrder.map((key) => {
        const cTopics = chapterMap.get(key)!;
        const subDone = cTopics.reduce((a, t) => a + t.subtopicsDone, 0);
        const subTotal = cTopics.reduce((a, t) => a + t.subtopics.length, 0);
        const pct =
          cTopics.length > 0
            ? Math.round(cTopics.reduce((a, t) => a + t.pct, 0) / cTopics.length)
            : 0;
        return {
          key,
          unitId: unit.id,
          sectionId: cTopics[0].story.sectionId,
          title: cTopics[0].story.sectionTitle,
          topics: cTopics,
          topicsDone: cTopics.filter((t) => t.status === 'done').length,
          subtopicsDone: subDone,
          subtopicsTotal: subTotal,
          pct,
          status: computeNodeStatus(pct),
        };
      });

      const subtopicsDone = uTopics.reduce((a, t) => a + t.subtopicsDone, 0);
      const subtopicsTotal = uTopics.reduce((a, t) => a + t.subtopics.length, 0);
      const pct =
        uTopics.length > 0
          ? Math.round(uTopics.reduce((a, t) => a + t.pct, 0) / uTopics.length)
          : 0;

      return {
        unit,
        chapters,
        topics: uTopics,
        chaptersDone: chapters.filter((c) => c.status === 'done').length,
        topicsDone: uTopics.filter((t) => t.status === 'done').length,
        subtopicsDone,
        subtopicsTotal,
        pct,
        status: computeNodeStatus(pct),
      };
    });
  }, [stories, student]);

  // Global summary metrics across the 4 hierarchy levels
  const summary = useMemo(() => {
    const allTopics = unitTree.flatMap((u) => u.topics);
    const allChapters = unitTree.flatMap((u) => u.chapters);
    const unitsDone = unitTree.filter((u) => u.status === 'done').length;
    const chaptersDone = allChapters.filter((c) => c.status === 'done').length;
    const topicsDone = allTopics.filter((t) => t.status === 'done').length;
    const subtopicsDone = allTopics.reduce((a, t) => a + t.subtopicsDone, 0);
    const subtopicsTotal = allTopics.reduce((a, t) => a + t.subtopics.length, 0);
    const overallPct =
      allTopics.length > 0
        ? Math.round(allTopics.reduce((a, t) => a + t.pct, 0) / allTopics.length)
        : 0;

    const nextTopic =
      allTopics.find((t) => t.status === 'progress') ??
      allTopics.find((t) => t.status === 'pending') ??
      allTopics[0] ??
      null;

    const nextSubtopic =
      nextTopic?.subtopics.find((s) => s.status !== 'done') ??
      nextTopic?.subtopics[0] ??
      null;

    return {
      unitsDone,
      unitsTotal: unitTree.length,
      chaptersDone,
      chaptersTotal: allChapters.length,
      topicsDone,
      topicsTotal: allTopics.length,
      subtopicsDone,
      subtopicsTotal,
      overallPct,
      nextTopic,
      nextSubtopic,
    };
  }, [unitTree]);

  const mapTopics = useMemo<MapTopicNode[]>(
    () =>
      unitTree
        .flatMap((u) => u.topics)
        .map((t) => ({
          story: t.story,
          weekNumber: t.weekNumber,
          storyDone: t.storyDone,
          topicGameId: t.topicGame?.id,
          topicGameLabel: t.topicGame?.mechanicLabel,
          gameBest: t.gameBest,
          gameDone: t.gameDone,
          subtopics: t.subtopics,
          subtopicsDone: t.subtopicsDone,
          totalFragments: t.totalFragments,
          pct: t.pct,
          status: t.status,
        })),
    [unitTree]
  );

  // Filter logic for tree view
  const normalizedQuery = query.trim().toLowerCase();
  const isForceOpen =
    Boolean(normalizedQuery) || selectedUnit !== 'all' || statusFilter !== 'all';

  const defaultOpenUnitId =
    summary.nextTopic?.story.unitId ?? unitTree[0]?.unit.id ?? 'u3';

  const isUnitOpen = (unitId: string) => {
    if (isForceOpen) return true;
    if (unitId in expandedUnits) return expandedUnits[unitId];
    return unitId === defaultOpenUnitId;
  };

  const isTopicExpanded = (topic: TopicProgress) => {
    if (normalizedQuery) return true;
    if (topic.story.id in expandedTopics) return expandedTopics[topic.story.id];
    return (
      topic.story.id === summary.nextTopic?.story.id ||
      topic.story.id === highlightedTopicId
    );
  };

  const filteredUnits = useMemo(() => {
    return unitTree
      .filter((u) => selectedUnit === 'all' || u.unit.id === selectedUnit)
      .map((u) => {
        const chapters = u.chapters
          .map((c) => {
            const topics = c.topics.filter((t) => {
              const matchesStatus =
                statusFilter === 'all' || t.status === statusFilter;
              if (!matchesStatus) return false;
              if (!normalizedQuery) return true;
              const hay = [
                u.unit.title,
                `unidad ${u.unit.number}`,
                c.title,
                t.story.title,
                t.story.subtitle,
                t.story.dcd,
                ...t.subtopics.flatMap((s) => [
                  s.scene.title,
                  s.scene.characterLine,
                  s.scene.narration,
                  ...s.scene.keyConcepts,
                  ...(s.scene.glossaryTerms ?? []),
                ]),
              ]
                .join(' ')
                .toLowerCase();
              return hay.includes(normalizedQuery);
            });
            return { ...c, topics };
          })
          .filter((c) => c.topics.length > 0);
        return { ...u, chapters };
      })
      .filter((u) => u.chapters.length > 0);
  }, [unitTree, selectedUnit, statusFilter, normalizedQuery]);

  const allVisibleOpen =
    filteredUnits.length > 0 && filteredUnits.every((u) => isUnitOpen(u.unit.id));

  const handleToggleAllUnits = () => {
    const nextVal = !allVisibleOpen;
    const nextMap: Record<string, boolean> = {};
    UNITS.forEach((u) => {
      nextMap[u.id] = nextVal;
    });
    setExpandedUnits(nextMap);
  };

  const jumpToUnit = (unitId: UnitId) => {
    setSelectedUnit('all');
    setStatusFilter('all');
    setQuery('');
    setExpandedUnits((prev) => ({ ...prev, [unitId]: true }));
    requestAnimationFrame(() => {
      unitRefs.current[unitId]?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    });
  };

  const jumpToTopic = (unitId: UnitId, storyId: string) => {
    setSelectedUnit('all');
    setStatusFilter('all');
    setQuery('');
    setExpandedUnits((prev) => ({ ...prev, [unitId]: true }));
    setExpandedTopics((prev) => ({ ...prev, [storyId]: true }));
    setHighlightedTopicId(storyId);
    setTimeout(() => {
      topicRefs.current[storyId]?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }, 60);
  };

  const OuterTag = embedded ? 'div' : 'section';
  const outerClass = embedded
    ? 'mt-10 pt-8 border-t border-stone-200 space-y-6'
    : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-7';

  const adaptedRouteCard = (
    <div className="rounded-2xl bg-[#FFFDF7] border-2 border-[#261A11] shadow-[3px_3px_0_#261A11] px-3.5 py-3 sm:px-4 sm:py-3.5 space-y-2.5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-semibold text-amber-800">
            <span className="inline-flex items-center gap-1">
              <Compass className="w-3.5 h-3.5" />
              <span>{student.name} · 5.º EGB</span>
            </span>
            <span className="text-stone-400">·</span>
            <span className="font-mono font-black text-stone-900 tabular-nums">
              {summary.overallPct}% total
            </span>
          </div>
          <h2 className="font-display text-lg sm:text-xl font-bold text-stone-900 leading-tight">
            Ruta del Aprendizaje
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-amber-50 border border-amber-200 text-[11px]">
            <Flag className="w-3.5 h-3.5 text-amber-800 shrink-0" />
            <span className="font-mono font-bold text-stone-900 tabular-nums">
              {summary.unitsDone}/{summary.unitsTotal}
            </span>
            <span className="text-stone-600 hidden sm:inline">unid.</span>
          </div>
          <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-sky-50 border border-sky-200 text-[11px]">
            <Layers className="w-3.5 h-3.5 text-sky-800 shrink-0" />
            <span className="font-mono font-bold text-stone-900 tabular-nums">
              {summary.chaptersDone}/{summary.chaptersTotal}
            </span>
            <span className="text-stone-600 hidden sm:inline">cap.</span>
          </div>
          <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-[11px]">
            <BookOpen className="w-3.5 h-3.5 text-emerald-800 shrink-0" />
            <span className="font-mono font-bold text-stone-900 tabular-nums">
              {summary.topicsDone}/{summary.topicsTotal}
            </span>
            <span className="text-stone-600 hidden sm:inline">temas</span>
          </div>
          <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-orange-50 border border-orange-200 text-[11px]">
            <MapPin className="w-3.5 h-3.5 text-orange-800 shrink-0" />
            <span className="font-mono font-bold text-stone-900 tabular-nums">
              {summary.subtopicsDone}/{summary.subtopicsTotal}
            </span>
            <span className="text-stone-600 hidden sm:inline">subtemas</span>
          </div>
        </div>
      </div>

      {summary.nextTopic && summary.nextSubtopic && (
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 pt-2 border-t border-stone-200/80">
          <div className="flex-1 min-w-0 space-y-1">
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className="inline-flex items-center gap-1 font-semibold text-amber-900 truncate">
                <Sparkles className="w-3 h-3 text-amber-700 shrink-0" />
                <span className="truncate">
                  Sem. {summary.nextTopic.weekNumber} · {summary.nextTopic.story.title} — Subtema{' '}
                  {summary.nextSubtopic.index + 1}: {summary.nextSubtopic.scene.title}
                </span>
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-stone-200 overflow-hidden">
              <div
                className="h-full bg-amber-600 rounded-full transition-all duration-500"
                style={{ width: `${summary.overallPct}%` }}
              />
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() =>
                onOpenStory(summary.nextTopic!.story, summary.nextSubtopic!.index)
              }
              className="min-h-[34px] px-3 rounded-lg bg-stone-900 text-white text-[11px] font-bold hover:bg-amber-700 inline-flex items-center justify-center gap-1 cursor-pointer transition-colors whitespace-nowrap"
            >
              <Play className="w-3 h-3" />
              <span>{summary.nextTopic.status === 'pending' ? 'Iniciar' : 'Continuar'}</span>
            </button>
            {onPlayTopicGame && summary.nextTopic.topicGame && (
              <button
                type="button"
                onClick={() => onPlayTopicGame(summary.nextTopic!.topicGame!.id)}
                className="min-h-[34px] px-3 rounded-lg border border-amber-700 bg-white text-amber-900 text-[11px] font-bold hover:bg-amber-50 inline-flex items-center justify-center gap-1 cursor-pointer transition-colors whitespace-nowrap"
              >
                <Gamepad2 className="w-3 h-3" />
                <span>{summary.nextTopic.gameDone ? 'Rejugar' : 'Reto'}</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <OuterTag id={embedded ? 'ruta-aprendizaje' : undefined} className={outerClass}>
      {/* Header & Student Next Stop Card (shown full only in hierarchical list view) */}
      {pathView === 'list' && (
      <div className="rounded-3xl bg-white border border-stone-200 p-6 sm:p-8 shadow-2xs space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800">
              <Compass className="w-4 h-4" />
              <span>
                {student.name} · Estudios Sociales 5.º EGB
              </span>
            </div>
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-stone-900 leading-tight text-balance">
              Ruta del Aprendizaje
            </h2>
            <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
              Explora tu recorrido como un mapa de puntos desde cada unidad hasta sus capítulos,
              temas y subtemas. Toca cualquier punto para abrir justo esa parada y seguir avanzando.
            </p>
          </div>

          {summary.nextTopic && summary.nextSubtopic && (
            <div className="w-full lg:w-[26rem] rounded-2xl bg-[#FAF7F0] border border-amber-200 p-4 space-y-3 shrink-0">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="inline-flex items-center gap-1.5 text-amber-900">
                  <Sparkles className="w-3.5 h-3.5 text-amber-700" />
                  <span>
                    Siguiente punto · Semana {summary.nextTopic.weekNumber}
                  </span>
                </span>
                <span className="font-mono text-stone-700 tabular-nums">
                  {summary.overallPct}% total
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-stone-200 overflow-hidden">
                <div
                  className="h-full bg-amber-600 rounded-full transition-all duration-500"
                  style={{ width: `${summary.overallPct}%` }}
                />
              </div>
              <div>
                <div className="text-[11px] font-semibold text-stone-500 line-clamp-1">
                  {summary.nextTopic.story.sectionTitle} · {summary.nextTopic.story.title}
                </div>
                <div className="text-sm font-bold text-stone-900 line-clamp-1 mt-0.5">
                  Subtema {summary.nextSubtopic.index + 1}: {summary.nextSubtopic.scene.title}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onOpenStory(summary.nextTopic!.story, summary.nextSubtopic!.index)
                  }
                  className="flex-1 min-h-[38px] px-3 rounded-xl bg-stone-900 text-white text-xs font-bold hover:bg-amber-700 inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>
                    {summary.nextTopic.status === 'pending'
                      ? 'Iniciar parada'
                      : 'Continuar'}
                  </span>
                </button>
                {onPlayTopicGame && summary.nextTopic.topicGame && (
                  <button
                    type="button"
                    onClick={() => onPlayTopicGame(summary.nextTopic!.topicGame!.id)}
                    className="flex-1 min-h-[38px] px-3 rounded-xl border border-amber-700 bg-white text-amber-900 text-xs font-bold hover:bg-amber-50 inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Gamepad2 className="w-3.5 h-3.5" />
                    <span>{summary.nextTopic.gameDone ? 'Rejugar reto' : 'Jugar reto'}</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* 4-Level Progress Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-5 border-t border-stone-100">
          <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#FAF9F6] border border-stone-200/80">
            <div className="w-10 h-10 rounded-xl bg-amber-100 border border-amber-200 flex items-center justify-center text-amber-800 shrink-0">
              <Flag className="w-5 h-5" />
            </div>
            <div>
              <div className="font-mono text-base font-bold text-stone-900 tabular-nums">
                {summary.unitsDone} / {summary.unitsTotal}
              </div>
              <div className="text-[11px] text-stone-500">Unidades completas</div>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#FAF9F6] border border-stone-200/80">
            <div className="w-10 h-10 rounded-xl bg-sky-100 border border-sky-200 flex items-center justify-center text-sky-800 shrink-0">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <div className="font-mono text-base font-bold text-stone-900 tabular-nums">
                {summary.chaptersDone} / {summary.chaptersTotal}
              </div>
              <div className="text-[11px] text-stone-500">Capítulos completos</div>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#FAF9F6] border border-stone-200/80">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 border border-emerald-200 flex items-center justify-center text-emerald-800 shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <div className="font-mono text-base font-bold text-stone-900 tabular-nums">
                {summary.topicsDone} / {summary.topicsTotal}
              </div>
              <div className="text-[11px] text-stone-500">Temas completos</div>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#FAF9F6] border border-stone-200/80">
            <div className="w-10 h-10 rounded-xl bg-orange-100 border border-orange-200 flex items-center justify-center text-orange-800 shrink-0">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <div className="font-mono text-base font-bold text-stone-900 tabular-nums">
                {summary.subtopicsDone} / {summary.subtopicsTotal}
              </div>
              <div className="text-[11px] text-stone-500">Subtemas logrados</div>
            </div>
          </div>
        </div>
      </div>
      )}

      {/* Primary View Switcher: Retro Interactive Map vs Hierarchical List */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex p-1 bg-[#F3F1EC] border border-stone-200 rounded-xl">
          <button
            type="button"
            onClick={() => setPathView('map')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
              pathView === 'map'
                ? 'bg-stone-900 text-white shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <MapIcon className="w-3.5 h-3.5" />
            <span>4 Mapas por unidad</span>
          </button>
          <button
            type="button"
            onClick={() => setPathView('list')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
              pathView === 'list'
                ? 'bg-stone-900 text-white shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <ListTree className="w-3.5 h-3.5" />
            <span>Lista por unidades</span>
          </button>
        </div>

        <span className="text-xs text-stone-500">
          {pathView === 'map'
            ? 'Completa los juegos y subtemas de cada nivel para desbloquear el siguiente'
            : 'Explora la estructura completa Unidad → Capítulo → Tema → Subtema'}
        </span>
      </div>

      {/* VIEW 1: INTERACTIVE RETRO ECUADOR OVERWORLD MAP */}
      {pathView === 'map' && (
        <EcuadorWorldMap
          topics={mapTopics}
          student={student}
          nextTopicId={summary.nextTopic?.story.id ?? null}
          selectedUnit={selectedUnit}
          onSelectUnit={setSelectedUnit}
          onOpenStory={onOpenStory}
          onPlayTopicGame={onPlayTopicGame}
          onOpenProgressRelic={onOpenProgressRelic}
          belowRelicShelf={catalogSection}
          aboveWorldButtons={adaptedRouteCard}
          onOpenUnitAssessment={onOpenUnitAssessment}
        />
      )}

      {/* VIEW 2: FULL HIERARCHICAL LIST + PANORAMIC OVERVIEW */}
      {pathView === 'list' && (
      <>
      {/* Visual Expedition Dot Map (4 Unidades + 18 Temas Overview) */}
      <div className="rounded-3xl bg-white border border-stone-200 p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-stone-900">
              Mapa panorámico de progreso
            </h3>
            <p className="text-xs text-stone-500 mt-0.5">
              Toca una unidad o cualquiera de los 18 puntos de tema para viajar directo a su rama.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-[11px] font-semibold text-stone-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-emerald-600 border border-emerald-700" />
              Completado
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-amber-500 border border-amber-700 ring-2 ring-amber-200" />
              En avance
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-white border-2 border-stone-300" />
              Por iniciar
            </span>
          </div>
        </div>

        <div className="overflow-x-auto pb-2">
          <div className="grid grid-cols-4 gap-3 min-w-[720px] relative">
            {/* Horizontal connecting trail behind unit stations */}
            <div
              className="hidden sm:block absolute top-7 left-12 right-12 h-1 rounded-full bg-stone-200"
              aria-hidden="true"
            />
            {unitTree.map((u) => {
              const style = UNIT_STYLE[u.unit.id];
              const isCurrentUnit = summary.nextTopic?.story.unitId === u.unit.id;
              return (
                <div
                  key={u.unit.id}
                  className={`relative rounded-2xl border p-3.5 transition-all ${
                    isCurrentUnit
                      ? `${style.softBg} ${style.border} shadow-xs`
                      : 'bg-[#FAF9F6] border-stone-200 hover:border-stone-300'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => jumpToUnit(u.unit.id)}
                    className="w-full text-left flex items-center gap-3 cursor-pointer group"
                  >
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold border-2 shrink-0 transition-transform group-hover:scale-105 ${
                        u.status === 'done'
                          ? 'bg-emerald-600 border-emerald-200 text-white'
                          : u.status === 'progress' || isCurrentUnit
                          ? `${style.nodeBg} border-white text-white ring-4 ${style.ring}`
                          : 'bg-white border-stone-300 text-stone-700'
                      }`}
                    >
                      {u.status === 'done' ? (
                        <Check className="w-5 h-5" />
                      ) : (
                        `U${u.unit.number}`
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className={`text-[11px] font-bold ${style.accentText}`}>
                          Unidad {u.unit.number}
                        </span>
                        <span className="font-mono text-[11px] font-bold text-stone-800 tabular-nums">
                          {u.pct}%
                        </span>
                      </div>
                      <div className="text-xs font-bold text-stone-900 truncate">
                        {u.unit.title}
                      </div>
                    </div>
                  </button>

                  {/* Unit progress bar */}
                  <div className="h-1.5 w-full rounded-full bg-stone-200/80 overflow-hidden mt-3">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        u.status === 'done' ? 'bg-emerald-600' : style.barBg
                      }`}
                      style={{ width: `${u.pct}%` }}
                    />
                  </div>

                  {/* Topic dot trail inside each unit overview */}
                  <div className="mt-3 pt-2.5 border-t border-stone-200/70">
                    <div className="flex items-center justify-between relative">
                      <div
                        className="absolute left-2 right-2 top-1/2 -translate-y-1/2 h-0.5 bg-stone-200"
                        aria-hidden="true"
                      />
                      {u.topics.map((t) => {
                        const isNext = summary.nextTopic?.story.id === t.story.id;
                        return (
                          <button
                            key={t.story.id}
                            type="button"
                            title={`Sem. ${t.weekNumber}: ${t.story.title} (${t.pct}%)`}
                            aria-label={`Ir a Semana ${t.weekNumber}: ${t.story.title}`}
                            onClick={() => jumpToTopic(u.unit.id, t.story.id)}
                            className={`relative z-10 w-6 h-6 rounded-full border-2 text-[10px] font-mono font-bold flex items-center justify-center transition-transform hover:scale-125 cursor-pointer ${
                              t.status === 'done'
                                ? 'bg-emerald-600 border-emerald-200 text-white'
                                : t.status === 'progress' || isNext
                                ? `${style.nodeBg} border-amber-200 text-white ring-2 ${style.ring}`
                                : 'bg-white border-stone-300 text-stone-600 hover:border-stone-500'
                            }`}
                          >
                            {t.status === 'done' ? (
                              <Check className="w-3 h-3" />
                            ) : (
                              t.weekNumber
                            )}
                          </button>
                        );
                      })}
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-stone-500 mt-2 font-medium tabular-nums">
                      <span>{u.chaptersDone}/{u.chapters.length} cap.</span>
                      <span>{u.subtopicsDone}/{u.subtopicsTotal} subtemas</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Filters & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Unit Filter */}
          <div className="inline-flex flex-wrap gap-1 p-1 bg-[#F3F1EC] rounded-xl border border-stone-200">
            <button
              type="button"
              onClick={() => setSelectedUnit('all')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                selectedUnit === 'all'
                  ? 'bg-white text-stone-900 shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Todas
            </button>
            {UNITS.map((u) => (
              <button
                key={u.id}
                type="button"
                onClick={() => setSelectedUnit(u.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  selectedUnit === u.id
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                U{u.number}
              </button>
            ))}
          </div>

          {/* Status Filter */}
          <div className="inline-flex flex-wrap gap-1 p-1 bg-[#F3F1EC] rounded-xl border border-stone-200">
            {(
              [
                { id: 'all', label: 'Todos' },
                { id: 'done', label: 'Completados' },
                { id: 'progress', label: 'En avance' },
                { id: 'pending', label: 'Pendientes' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setStatusFilter(opt.id)}
                className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  statusFilter === opt.id
                    ? 'bg-stone-900 text-white shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                {opt.label}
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
              placeholder="Buscar capítulo, tema o subtema..."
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
                  <span>Contraer</span>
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

      {/* Empty Search / Filter */}
      {filteredUnits.length === 0 && (
        <div className="bg-white border border-stone-200 rounded-2xl p-10 text-center text-sm text-stone-500">
          No hay paradas que coincidan con los filtros actuales. Prueba otra palabra o cambia el
          estado.
        </div>
      )}

      {/* Hierarchical Visual Trail: Unidad -> Capítulo -> Tema -> Subtema */}
      <div className="space-y-5">
        {filteredUnits.map((u) => {
          const style = UNIT_STYLE[u.unit.id];
          const open = isUnitOpen(u.unit.id);

          return (
            <div
              key={u.unit.id}
              ref={(el) => {
                unitRefs.current[u.unit.id] = el;
              }}
              className="scroll-mt-24 bg-white border border-stone-200 rounded-3xl overflow-hidden"
            >
              {/* LEVEL 1: UNIDAD Header */}
              <button
                type="button"
                onClick={() =>
                  setExpandedUnits((prev) => ({
                    ...prev,
                    [u.unit.id]: !open,
                  }))
                }
                aria-expanded={open}
                className={`w-full px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-left transition-colors cursor-pointer ${
                  open ? 'bg-[#FAF7F0] border-b border-stone-200' : 'hover:bg-[#FAF9F6]'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`w-11 h-11 rounded-full flex items-center justify-center text-sm font-bold border-2 shrink-0 ${
                      u.status === 'done'
                        ? 'bg-emerald-600 border-emerald-200 text-white'
                        : u.status === 'progress'
                        ? `${style.nodeBg} border-amber-200 text-white ring-4 ${style.ring}`
                        : 'bg-white border-stone-300 text-stone-700'
                    }`}
                  >
                    {u.status === 'done' ? <Check className="w-5 h-5" /> : `U${u.unit.number}`}
                  </div>

                  {u.unit.coverImage && (
                    <img
                      src={u.unit.coverImage}
                      alt={u.unit.title}
                      referrerPolicy="no-referrer"
                      className="w-14 h-10 rounded-lg object-cover border border-stone-200 shrink-0 hidden md:block"
                    />
                  )}

                  <div className="min-w-0">
                    <div className={`text-[11px] font-bold ${style.accentText}`}>
                      {style.tramoLabel} · {u.unit.pages}
                    </div>
                    <h3 className="text-base sm:text-lg font-bold text-stone-900 truncate">
                      Unidad {u.unit.number}: {u.unit.title}
                    </h3>
                  </div>
                </div>

                <div className="flex items-center gap-4 shrink-0 pl-14 sm:pl-0">
                  <div className="w-36 sm:w-44 space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-mono font-bold text-stone-700 tabular-nums">
                      <span>{u.subtopicsDone}/{u.subtopicsTotal} subtemas</span>
                      <span>{u.pct}%</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-stone-200 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          u.status === 'done' ? 'bg-emerald-600' : style.barBg
                        }`}
                        style={{ width: `${u.pct}%` }}
                      />
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-stone-700">
                    {open ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </span>
                </div>
              </button>

              {/* Branches: Chapters -> Topics -> Subtopics */}
              {open && (
                <div className="p-4 sm:p-6 bg-[#FAF9F6]/60 space-y-6">
                  {u.chapters.map((chapter) => (
                    <div key={chapter.key} className="space-y-4">
                      {/* LEVEL 2: CAPÍTULO node */}
                      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-2xl bg-white border border-stone-200">
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`w-4 h-4 rounded-full border-2 shrink-0 ${
                              chapter.status === 'done'
                                ? 'bg-emerald-600 border-emerald-200'
                                : chapter.status === 'progress'
                                ? `${style.nodeBg} border-amber-200 ring-2 ${style.ring}`
                                : 'bg-white border-stone-300'
                            }`}
                          />
                          <div className="min-w-0">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                              Capítulo
                            </span>
                            <h4 className="text-sm font-bold text-stone-900 truncate">
                              {chapter.title}
                            </h4>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 text-xs font-mono text-stone-600 tabular-nums">
                          <span>
                            {chapter.topicsDone}/{chapter.topics.length} temas
                          </span>
                          <span className="text-stone-300">·</span>
                          <span>
                            {chapter.subtopicsDone}/{chapter.subtopicsTotal} subtemas
                          </span>
                          <span
                            className={`font-bold ${
                              chapter.status === 'done'
                                ? 'text-emerald-700'
                                : chapter.status === 'progress'
                                ? style.accentText
                                : 'text-stone-500'
                            }`}
                          >
                            {chapter.pct}%
                          </span>
                        </div>
                      </div>

                      {/* LEVEL 3: TEMA vertical trail */}
                      <div className="relative pl-8 sm:pl-12 space-y-4">
                        <div
                          className={`absolute left-[13px] sm:left-[21px] top-3 bottom-3 w-1 rounded-full ${style.lineBg}`}
                          aria-hidden="true"
                        />

                        {chapter.topics.map((topic) => {
                          const { story, weekNumber, topicGame, gameBest, gameDone, subtopics } =
                            topic;
                          const guide = CHARACTERS[story.leadCharacter];
                          const relic = getRelicByStoryId(story.id);
                          const isNext = summary.nextTopic?.story.id === story.id;
                          const isHighlighted = highlightedTopicId === story.id;
                          const showSubtopics = isTopicExpanded(topic);

                          return (
                            <div
                              key={story.id}
                              ref={(el) => {
                                topicRefs.current[story.id] = el;
                              }}
                              className="relative scroll-mt-28"
                            >
                              {/* Topic progress dot on vertical line */}
                              <div
                                className={`absolute -left-8 sm:-left-12 top-5 w-7 h-7 sm:w-8 sm:h-8 rounded-full border-2 flex items-center justify-center text-[11px] font-mono font-bold shadow-xs transition-transform ${
                                  topic.status === 'done'
                                    ? 'bg-emerald-600 border-emerald-200 text-white'
                                    : topic.status === 'progress' || isNext
                                    ? `${style.nodeBg} border-amber-200 text-white ring-4 ${style.ring}`
                                    : 'bg-white border-stone-300 text-stone-600'
                                }`}
                              >
                                {topic.status === 'done' ? (
                                  <Check className="w-4 h-4" />
                                ) : (
                                  <span>{weekNumber}</span>
                                )}
                              </div>

                              {/* Tema card */}
                              <article
                                className={`bg-white border rounded-2xl overflow-hidden transition-all ${
                                  isNext || isHighlighted
                                    ? 'border-amber-500 ring-2 ring-amber-100 shadow-xs'
                                    : topic.status === 'done'
                                    ? 'border-emerald-300'
                                    : 'border-stone-200 hover:border-stone-300'
                                }`}
                              >
                                <div className="p-4 sm:p-5 flex flex-col gap-4">
                                  <div className="flex flex-col md:flex-row gap-4">
                                    {story.coverImage && (
                                      <img
                                        src={story.coverImage}
                                        alt={story.title}
                                        referrerPolicy="no-referrer"
                                        className="w-full md:w-36 h-28 md:h-24 rounded-xl object-cover border border-stone-200 shrink-0"
                                      />
                                    )}

                                    <div className="flex-1 min-w-0 space-y-2">
                                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                        <span className={`font-bold ${style.accentText}`}>
                                          Tema · Semana {weekNumber} · {story.pages}
                                        </span>
                                        <span
                                          className={`font-semibold ${
                                            STATUS_META[topic.status].textClass
                                          }`}
                                        >
                                          {STATUS_META[topic.status].label} · {topic.pct}%
                                        </span>
                                      </div>

                                      <h5 className="font-display text-base sm:text-lg font-bold text-stone-900 leading-snug">
                                        {story.title}
                                      </h5>

                                      <p className="text-xs text-stone-600 line-clamp-2">
                                        {story.subtitle}
                                      </p>

                                      <div className="h-1.5 w-full rounded-full bg-stone-200 overflow-hidden">
                                        <div
                                          className={`h-full rounded-full transition-all duration-500 ${
                                            topic.status === 'done'
                                              ? 'bg-emerald-600'
                                              : style.barBg
                                          }`}
                                          style={{ width: `${topic.pct}%` }}
                                        />
                                      </div>
                                    </div>
                                  </div>

                                  {/* Topic action strip */}
                                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-stone-100">
                                    <div className="flex flex-wrap items-center gap-4 text-xs">
                                      <div className="flex items-center gap-1.5">
                                        <CharacterAvatar
                                          characterId={story.leadCharacter}
                                          size="sm"
                                        />
                                        <span className="font-bold text-stone-800">
                                          {guide.name}
                                        </span>
                                      </div>
                                      <span
                                        className={`inline-flex items-center gap-1 font-semibold ${
                                          topic.subtopicsDone === subtopics.length
                                            ? 'text-emerald-700'
                                            : 'text-stone-500'
                                        }`}
                                      >
                                        <CheckCircle2 className="w-3.5 h-3.5" />
                                        {topic.subtopicsDone}/{subtopics.length} subtemas
                                      </span>
                                      {topicGame && (
                                        <span
                                          className={`inline-flex items-center gap-1 font-semibold ${
                                            gameDone ? 'text-emerald-700' : 'text-stone-400'
                                          }`}
                                        >
                                          <Trophy className="w-3.5 h-3.5" />
                                          {gameBest
                                            ? `${gameBest.score}/${gameBest.total}`
                                            : 'Reto'}
                                        </span>
                                      )}
                                      {relic && (
                                        <span className="text-stone-500 font-mono text-[11px] tabular-nums hidden sm:inline">
                                          {topic.totalFragments} frag.
                                        </span>
                                      )}
                                    </div>

                                    <div className="flex flex-wrap items-center gap-2">
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setExpandedTopics((prev) => ({
                                            ...prev,
                                            [story.id]: !showSubtopics,
                                          }))
                                        }
                                        className="inline-flex items-center gap-1 min-h-[34px] px-3 rounded-xl border border-stone-200 bg-[#FAF9F6] text-stone-700 text-xs font-semibold hover:border-stone-400 cursor-pointer"
                                      >
                                        <span>
                                          {showSubtopics ? 'Ocultar puntos' : 'Ver subtemas'}
                                        </span>
                                        {showSubtopics ? (
                                          <ChevronUp className="w-3.5 h-3.5" />
                                        ) : (
                                          <ChevronDown className="w-3.5 h-3.5" />
                                        )}
                                      </button>

                                      <button
                                        type="button"
                                        onClick={() => onOpenStory(story, 0)}
                                        className="inline-flex items-center gap-1.5 min-h-[34px] px-3.5 rounded-xl bg-stone-900 text-white text-xs font-bold hover:bg-amber-700 transition-colors cursor-pointer"
                                      >
                                        <Play className="w-3 h-3" />
                                        <span>{topic.storyDone ? 'Repasar' : 'Abrir tema'}</span>
                                      </button>

                                      {onPlayTopicGame && topicGame && (
                                        <button
                                          type="button"
                                          onClick={() => onPlayTopicGame(topicGame.id)}
                                          className="inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-xl border border-amber-700 bg-amber-50 text-amber-900 text-xs font-bold hover:bg-amber-100 transition-colors cursor-pointer"
                                        >
                                          <Gamepad2 className="w-3.5 h-3.5" />
                                          <span>{gameDone ? 'Rejugar' : 'Jugar'}</span>
                                        </button>
                                      )}
                                    </div>
                                  </div>

                                  {/* LEVEL 4: SUBTEMA horizontal connected dot trail */}
                                  {showSubtopics && (
                                    <div className="pt-3 border-t border-stone-100 space-y-2.5">
                                      <div className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                                        Puntos de subtema (toca uno para ir directo)
                                      </div>

                                      <div className="relative">
                                        {/* Connecting horizontal line on desktop */}
                                        <div
                                          className={`hidden lg:block absolute top-5 left-8 right-8 h-0.5 ${style.lineBg}`}
                                          aria-hidden="true"
                                        />

                                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                                          {subtopics.map((sub) => {
                                            const isNextSub =
                                              summary.nextTopic?.story.id === story.id &&
                                              summary.nextSubtopic?.index === sub.index;

                                            return (
                                              <button
                                                key={sub.scene.id}
                                                type="button"
                                                onClick={() =>
                                                  onOpenStory(story, sub.index)
                                                }
                                                className={`relative text-left p-3 rounded-xl border transition-all flex flex-col gap-2 cursor-pointer group ${
                                                  sub.status === 'done'
                                                    ? 'bg-emerald-50/70 border-emerald-300 hover:border-emerald-500'
                                                    : isNextSub
                                                    ? `${style.softBg} ${style.border} ring-2 ${style.ring}`
                                                    : sub.status === 'progress'
                                                    ? 'bg-amber-50/50 border-amber-200 hover:border-amber-400'
                                                    : 'bg-[#FAF9F6] border-stone-200 hover:border-stone-400'
                                                }`}
                                              >
                                                <div className="flex items-center justify-between gap-2">
                                                  <div
                                                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 text-[10px] font-mono font-bold transition-transform group-hover:scale-110 ${
                                                      sub.status === 'done'
                                                        ? 'bg-emerald-600 border-emerald-200 text-white'
                                                        : sub.status === 'progress' || isNextSub
                                                        ? `${style.nodeBg} border-amber-200 text-white`
                                                        : 'bg-white border-stone-300 text-stone-600'
                                                    }`}
                                                  >
                                                    {sub.status === 'done' ? (
                                                      <Check className="w-3 h-3" />
                                                    ) : (
                                                      sub.index + 1
                                                    )}
                                                  </div>
                                                  <span className="font-mono text-[10px] font-bold text-stone-500 tabular-nums">
                                                    {sub.pct}%
                                                  </span>
                                                </div>

                                                <div className="text-xs font-bold text-stone-900 leading-snug line-clamp-2 min-h-[2.1rem]">
                                                  {sub.scene.title}
                                                </div>

                                                <div className="flex items-center justify-between gap-1 text-[10px] text-stone-500 pt-1 border-t border-stone-200/70">
                                                  <span
                                                    className={
                                                      sub.read
                                                        ? 'text-emerald-700 font-semibold'
                                                        : ''
                                                    }
                                                  >
                                                    {sub.read ? '✓ Leído' : '○ Leer'}
                                                  </span>
                                                  {sub.hasQuiz ? (
                                                    <span
                                                      className={
                                                        sub.quizCorrect
                                                          ? 'text-emerald-700 font-semibold'
                                                          : sub.quizAttempted
                                                          ? 'text-amber-800 font-semibold'
                                                          : ''
                                                      }
                                                    >
                                                      {sub.quizCorrect
                                                        ? '✓ Reto'
                                                        : sub.quizAttempted
                                                        ? '• Reto'
                                                        : '○ Reto'}
                                                    </span>
                                                  ) : (
                                                    <span className="inline-flex items-center gap-0.5">
                                                      <Circle className="w-2.5 h-2.5 opacity-40" />
                                                      Lectura
                                                    </span>
                                                  )}
                                                </div>
                                              </button>
                                            );
                                          })}
                                        </div>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </article>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
      </>
      )}

      {pathView === 'list' && catalogSection}
    </OuterTag>
  );
};
