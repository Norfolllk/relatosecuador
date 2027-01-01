import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  Award,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  Download,
  FileText,
  Film,
  Gamepad2,
  Gauge,
  KeyRound,
  MessageSquare,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Star,
  TrendingUp,
  Trophy,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CHARACTERS } from '../data/characters';
import { SECTION_LABELS, UNITS } from '../data/curriculum';
import {
  CHAPTER_RELICS,
  FRAGMENTS_PER_RELIC,
  TOTAL_FRAGMENTS_ALL_CHAPTERS,
} from '../data/relicsData';
import { TOPIC_GAMES } from '../data/topicGamesData';
import { UNIT3_REST_SCENE_CONFIGS } from '../data/unit3SceneVideoConfigs';
import {
  computeConceptCoverageByUnit,
  computeGlossaryCoverage,
} from '../data/contentCoverage';
import { CharacterId, SectionId, TopicStory, UnitId } from '../types/curriculum';
import {
  CustomGame,
  FavoriteStudyFormat,
  ProgressEventType,
  ProgressHistoryEvent,
  SceneVideoOverride,
  StudentProfile,
} from '../types/studio';
import {
  AcademicQuiz,
  ArcsItem,
  ArcsSubmission,
  LudicSessionRecord,
  ObservationRecord,
  QuizSubmission,
} from '../types/assessments';
import { TeacherAssessmentsPanel } from './TeacherAssessmentsPanel';
import {
  buildProgressCsv,
  computeStudentGameAccuracy,
  computeStudentQuizAccuracy,
  downloadTextFile,
  sortHistoryNewestFirst,
} from '../utils/studioStore';
import { CharacterAvatar } from './CharacterAvatar';
import { CurriculumMapView } from './CurriculumMapView';
import { DeveloperTimelineMapTab } from './DeveloperTimelineMapTab';
import { RelicArtwork } from './RelicArtwork';
import { TeacherDailyTab, TeacherDailyTools } from './TeacherDailyTools';
import { TeacherExecutiveDashboard } from './TeacherExecutiveDashboard';

const CHART_COLORS = ['#B45309', '#047857', '#0369A1', '#7C3AED', '#BE123C', '#D97706'];

const SCHEDULE_OPTIONS = [
  'Matutino · 07:30–12:30',
  'Vespertino · 13:00–18:00',
  'Mixto / Virtual',
];

function generateUniqueStudentCode(existingStudents: StudentProfile[], parallel: string): string {
  const existing = new Set(existingStudents.map((s) => (s.accessCode ?? '').toUpperCase()));
  const prefix = parallel.replace(/[^A-Za-z0-9]/g, '').slice(0, 2).toUpperCase() || '5E';
  for (let i = 0; i < 20; i++) {
    const num = Math.floor(1000 + Math.random() * 9000);
    const candidate = `ECU-${prefix}-${num}`;
    if (!existing.has(candidate)) return candidate;
  }
  return `ECU-${prefix}-${String(Date.now()).slice(-4)}`;
}

export type TeacherTab =
  | 'dashboard'
  | 'overview'
  | 'students'
  | 'progress'
  | 'games'
  | 'relics'
  | 'curriculum'
  | 'timeline-map'
  | 'cuestionarios'
  | 'feedback'
  | 'history'
  | TeacherDailyTab;

const DAILY_TEACHER_TABS: { id: TeacherDailyTab; label: string }[] = [
  { id: 'hoy', label: 'Hoy' },
  { id: 'asistencia', label: 'Asistencia' },
  { id: 'notas', label: 'Calificaciones' },
  { id: 'tareas', label: 'Tareas' },
  { id: 'observaciones', label: 'Observaciones' },
  { id: 'planificacion', label: 'Planificación' },
  { id: 'comunicados', label: 'Comunicados' },
  { id: 'salida', label: 'Ticket de salida' },
  { id: 'respaldo', label: 'Respaldo' },
];

const DAILY_TAB_IDS = new Set<string>(DAILY_TEACHER_TABS.map((t) => t.id));

interface TeacherDashboardViewProps {
  activeTab: TeacherTab;
  onChangeTab: (tab: TeacherTab) => void;
  students: StudentProfile[];
  stories: TopicStory[];
  games: CustomGame[];
  activeStudentId: string;
  onSelectActiveStudent: (studentId: string) => void;
  onAddStudent: (
    name: string,
    parallel: string,
    avatarCharacter: CharacterId,
    schedule?: string,
    accessCode?: string
  ) => void;
  onOpenStory?: (story: TopicStory) => void;
  conceptImageOverrides?: Record<string, string>;
  glossaryImageOverrides?: Record<string, string>;
  sceneVideoOverrides?: Record<string, SceneVideoOverride>;
  quizzes?: AcademicQuiz[];
  arcsItems?: ArcsItem[];
  quizSubmissions?: QuizSubmission[];
  arcsSubmissions?: ArcsSubmission[];
  observations?: ObservationRecord[];
  ludicSessions?: LudicSessionRecord[];
  onSaveQuiz?: (quiz: AcademicQuiz) => void;
  onDeleteQuiz?: (quizId: string) => void;
  onSaveArcsItems?: (items: ArcsItem[]) => void;
  onResetAssessments?: () => void;
  onSaveObservation?: (record: ObservationRecord) => void;
  onDeleteObservation?: (id: string) => void;
  onSaveLudicSession?: (record: LudicSessionRecord) => void;
  onDeleteLudicSession?: (id: string) => void;
}

function formatShortDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('es-EC', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

function eventTypeLabel(type: ProgressEventType): string {
  switch (type) {
    case 'story_completed':
      return 'Historia completada';
    case 'scene_read':
      return 'Escena leída';
    case 'quiz_answered':
      return 'Cuestionario';
    case 'game_completed':
      return 'Juego / reto';
  }
}

export const TeacherDashboardView: React.FC<TeacherDashboardViewProps> = ({
  activeTab,
  onChangeTab,
  students,
  stories,
  games,
  activeStudentId,
  onSelectActiveStudent,
  onAddStudent,
  onOpenStory,
  conceptImageOverrides,
  glossaryImageOverrides,
  sceneVideoOverrides = {},
  quizzes = [],
  arcsItems = [],
  quizSubmissions = [],
  arcsSubmissions = [],
  observations = [],
  ludicSessions = [],
  onSaveQuiz,
  onDeleteQuiz,
  onSaveArcsItems,
  onResetAssessments,
  onSaveObservation,
  onDeleteObservation,
  onSaveLudicSession,
  onDeleteLudicSession,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [parallelFilter, setParallelFilter] = useState<string>('all');
  const [inspectedStudentId, setInspectedStudentId] = useState<string | null>(
    students[0]?.id ?? null
  );

  useEffect(() => {
    if (students.length === 0) {
      if (inspectedStudentId !== null) setInspectedStudentId(null);
      return;
    }
    if (!inspectedStudentId || !students.some((s) => s.id === inspectedStudentId)) {
      const fallback = students.some((s) => s.id === activeStudentId)
        ? activeStudentId
        : students[0].id;
      setInspectedStudentId(fallback);
    }
  }, [students, activeStudentId, inspectedStudentId]);
  const [expandedStudentId, setExpandedStudentId] = useState<string | null>(null);
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);

  const [historyStudentFilter, setHistoryStudentFilter] = useState<string>('all');
  const [historyTypeFilter, setHistoryTypeFilter] = useState<ProgressEventType | 'all'>('all');
  const [historyUnitFilter, setHistoryUnitFilter] = useState<UnitId | 'all'>('all');
  const [relicUnitFilter, setRelicUnitFilter] = useState<UnitId | 'all'>('all');
  const [curriculumUnitFilter, setCurriculumUnitFilter] = useState<UnitId | 'all'>('all');
  const [feedbackUnitFilter, setFeedbackUnitFilter] = useState<UnitId | 'all'>('all');

  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newParallel, setNewParallel] = useState('5.º EGB A');
  const [newSchedule, setNewSchedule] = useState(SCHEDULE_OPTIONS[0]);
  const [newAccessCode, setNewAccessCode] = useState(() =>
    generateUniqueStudentCode(students, '5.º EGB A')
  );
  const [newCodeError, setNewCodeError] = useState<string | null>(null);
  const [newChar, setNewChar] = useState<CharacterId>('amaru');

  const parallels = useMemo(
    () => Array.from(new Set(students.map((s) => s.parallel))).sort(),
    [students]
  );

  const totalStoriesCount = Math.max(1, stories.length);

  const cohortMetrics = useMemo(() => {
    const count = Math.max(1, students.length);
    const avgStoriesPct = Math.round(
      students.reduce(
        (acc, st) => acc + (st.completedStoryIds.length / totalStoriesCount) * 100,
        0
      ) / count
    );

    const quizAccs = students
      .map((s) => computeStudentQuizAccuracy(s))
      .filter((x): x is number => x !== null);
    const gameAccs = students
      .map((s) => computeStudentGameAccuracy(s))
      .filter((x): x is number => x !== null);
    const combinedAccs = [...quizAccs, ...gameAccs];
    const avgAccuracy =
      combinedAccs.length > 0
        ? Math.round(combinedAccs.reduce((a, b) => a + b, 0) / combinedAccs.length)
        : 0;

    const totalEvents = students.reduce((acc, s) => acc + s.history.length, 0);
    const totalGamesPlayed = students.reduce((acc, s) => acc + s.gameResults.length, 0);
    const totalRelicsUnlocked = students.reduce(
      (acc, s) => acc + (s.unlockedRelics ?? []).length,
      0
    );
    const totalFragments = students.reduce(
      (acc, s) =>
        acc +
        Object.values(s.relicFragments ?? {}).reduce(
          (sum, arr) => sum + Math.min(FRAGMENTS_PER_RELIC, arr.length),
          0
        ),
      0
    );
    const maxPossibleFrags = Math.max(1, students.length * TOTAL_FRAGMENTS_ALL_CHAPTERS);
    const avgFragments = students.length > 0 ? (totalFragments / students.length).toFixed(1) : '0';
    const relicCollectionPct = Math.round((totalFragments / maxPossibleFrags) * 100);

    return {
      studentCount: students.length,
      avgStoriesPct,
      avgAccuracy,
      totalEvents,
      totalGamesPlayed,
      totalRelicsUnlocked,
      totalFragments,
      maxPossibleFrags,
      avgFragments,
      relicCollectionPct,
    };
  }, [students, totalStoriesCount]);

  const unitRelicStats = useMemo(() => {
    return UNITS.map((unit) => {
      const unitRelics = CHAPTER_RELICS.filter((r) => r.unitId === unit.id);
      const maxFrags = Math.max(
        1,
        unitRelics.length * FRAGMENTS_PER_RELIC * Math.max(1, students.length)
      );
      const collectedFrags = students.reduce(
        (sum, st) =>
          sum +
          unitRelics.reduce(
            (uSum, rel) =>
              uSum + Math.min(FRAGMENTS_PER_RELIC, st.relicFragments?.[rel.storyId]?.length ?? 0),
            0
          ),
        0
      );
      const completedRelics = students.reduce(
        (sum, st) =>
          sum +
          unitRelics.filter((rel) => (st.unlockedRelics ?? []).includes(rel.storyId)).length,
        0
      );
      return {
        unit,
        relicCount: unitRelics.length,
        collectedFrags,
        maxFrags,
        completedRelics,
        pct: Math.round((collectedFrags / maxFrags) * 100),
      };
    });
  }, [students]);

  const studentRelicRanking = useMemo(() => {
    return [...students]
      .map((st) => {
        const frags = Object.values(st.relicFragments ?? {}).reduce(
          (sum, arr) => sum + Math.min(FRAGMENTS_PER_RELIC, arr.length),
          0
        );
        const relics = (st.unlockedRelics ?? []).length;
        return {
          student: st,
          frags,
          relics,
          pct: Math.round((frags / TOTAL_FRAGMENTS_ALL_CHAPTERS) * 100),
        };
      })
      .sort((a, b) => b.relics - a.relics || b.frags - a.frags);
  }, [students]);

  const unitMastery = useMemo(() => {
    return UNITS.map((unit) => {
      const unitStories = stories.filter((s) => s.unitId === unit.id);
      const totalSlots = Math.max(1, unitStories.length * Math.max(1, students.length));
      const completedSlots = students.reduce(
        (acc, st) =>
          acc + unitStories.filter((us) => st.completedStoryIds.includes(us.id)).length,
        0
      );
      return {
        unit,
        percent: Math.round((completedSlots / totalSlots) * 100),
        storyCount: unitStories.length,
      };
    });
  }, [stories, students]);

  const conceptCoverageByUnit = useMemo(
    () => computeConceptCoverageByUnit(stories, conceptImageOverrides),
    [stories, conceptImageOverrides]
  );

  const glossaryCoverage = useMemo(
    () => computeGlossaryCoverage(glossaryImageOverrides),
    [glossaryImageOverrides]
  );

  const totalSceneCount = useMemo(
    () => stories.reduce((sum, s) => sum + s.scenes.length, 0),
    [stories]
  );

  const totalConceptSummary = useMemo(
    () =>
      conceptCoverageByUnit.reduce(
        (acc, u) => ({
          total: acc.total + u.totalConcepts,
          dedicated: acc.dedicated + u.dedicatedCount,
          gallery: acc.gallery + u.galleryCount,
          pending: acc.pending + u.pendingCount,
          covered: acc.covered + u.coveredCount,
        }),
        { total: 0, dedicated: 0, gallery: 0, pending: 0, covered: 0 }
      ),
    [conceptCoverageByUnit]
  );

  const axisMastery = useMemo(() => {
    const axes: SectionId[] = ['historia', 'espacio', 'convivencia'];
    return axes.map((sec) => {
      const secStories = stories.filter((s) => s.sectionId === sec);
      const totalSlots = Math.max(1, secStories.length * Math.max(1, students.length));
      const completedSlots = students.reduce(
        (acc, st) =>
          acc + secStories.filter((us) => st.completedStoryIds.includes(us.id)).length,
        0
      );
      return {
        sectionId: sec,
        label: SECTION_LABELS[sec],
        percent: Math.round((completedSlots / totalSlots) * 100),
      };
    });
  }, [stories, students]);

  const allHistory = useMemo(() => {
    const merged: Array<ProgressHistoryEvent & { studentName: string; parallel: string }> = [];
    for (const st of students) {
      for (const ev of st.history) {
        merged.push({ ...ev, studentName: st.name, parallel: st.parallel });
      }
    }
    return sortHistoryNewestFirst(merged) as Array<
      ProgressHistoryEvent & { studentName: string; parallel: string }
    >;
  }, [students]);

  const dailyTrend = useMemo(() => {
    const byDay = new Map<string, { label: string; count: number }>();
    const chronological = [...allHistory].reverse();
    for (const ev of chronological) {
      const d = new Date(ev.timestamp);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('es-EC', { day: '2-digit', month: 'short' });
      const prev = byDay.get(key) ?? { label, count: 0 };
      prev.count += 1;
      byDay.set(key, prev);
    }
    return Array.from(byDay.entries())
      .slice(-7)
      .map(([key, val]) => ({ key, label: val.label, count: val.count }));
  }, [allHistory]);

  const gameAnalytics = useMemo(() => {
    const allResults = students.flatMap((st) =>
      st.gameResults.map((r) => ({ ...r, studentName: st.name, parallel: st.parallel }))
    );
    const totalAttempts = allResults.length;
    const avgGamePct =
      totalAttempts > 0
        ? Math.round(
            allResults.reduce((sum, r) => sum + (r.score / Math.max(1, r.total)) * 100, 0) /
              totalAttempts
          )
        : 0;
    const uniqueTopicIdsPlayed = new Set(
      allResults.filter((r) => TOPIC_GAMES.some((tg) => tg.id === r.gameId)).map((r) => r.gameId)
    ).size;

    const topicBreakdown = TOPIC_GAMES.map((tg) => {
      const attempts = allResults.filter((r) => r.gameId === tg.id);
      const avg =
        attempts.length > 0
          ? Math.round(
              attempts.reduce((s, r) => s + (r.score / Math.max(1, r.total)) * 100, 0) /
                attempts.length
            )
          : null;
      const best =
        attempts.length > 0
          ? Math.max(...attempts.map((r) => Math.round((r.score / Math.max(1, r.total)) * 100)))
          : null;
      const last =
        attempts.length > 0
          ? [...attempts].sort((a, b) => b.timestamp.localeCompare(a.timestamp))[0]
          : null;
      return {
        id: tg.id,
        title: tg.gameTitle,
        subtitle: tg.title,
        unitId: tg.unitId,
        mechanic: tg.mechanicLabel,
        attempts: attempts.length,
        avgPct: avg,
        bestPct: best,
        lastPlayedAt: last?.timestamp ?? null,
      };
    });

    const customBreakdown = games.map((g) => {
      const attempts = allResults.filter((r) => r.gameId === g.id);
      const avg =
        attempts.length > 0
          ? Math.round(
              attempts.reduce((s, r) => s + (r.score / Math.max(1, r.total)) * 100, 0) /
                attempts.length
            )
          : null;
      const best =
        attempts.length > 0
          ? Math.max(...attempts.map((r) => Math.round((r.score / Math.max(1, r.total)) * 100)))
          : null;
      return {
        id: g.id,
        title: g.title,
        unitId: g.unitId,
        kind: g.kind,
        attempts: attempts.length,
        avgPct: avg,
        bestPct: best,
      };
    });

    return {
      totalAttempts,
      avgGamePct,
      uniqueTopicIdsPlayed,
      topicBreakdown,
      customBreakdown,
    };
  }, [students, games]);

  const studentsNeedingSupport = useMemo(() => {
    return students
      .map((st) => {
        const storyPct = Math.round((st.completedStoryIds.length / totalStoriesCount) * 100);
        const quizAcc = computeStudentQuizAccuracy(st);
        const gameAcc = computeStudentGameAccuracy(st);
        const reasons: string[] = [];
        if (quizAcc !== null && quizAcc < 70) reasons.push(`Cuestionarios: ${quizAcc}%`);
        if (gameAcc !== null && gameAcc < 70) reasons.push(`Juegos: ${gameAcc}%`);
        if (storyPct < 25) reasons.push(`Avance lector: ${storyPct}%`);
        return { student: st, storyPct, quizAcc, gameAcc, reasons };
      })
      .filter((item) => item.reasons.length > 0);
  }, [students, totalStoriesCount]);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return students.filter((st) => {
      const pOk = parallelFilter === 'all' || st.parallel === parallelFilter;
      const qOk =
        !q ||
        st.name.toLowerCase().includes(q) ||
        st.parallel.toLowerCase().includes(q);
      return pOk && qOk;
    });
  }, [students, searchQuery, parallelFilter]);

  const filteredHistory = useMemo(() => {
    return allHistory.filter((ev) => {
      const sOk = historyStudentFilter === 'all' || ev.studentId === historyStudentFilter;
      const tOk = historyTypeFilter === 'all' || ev.type === historyTypeFilter;
      const uOk = historyUnitFilter === 'all' || ev.unitId === historyUnitFilter;
      return sOk && tOk && uOk;
    });
  }, [allHistory, historyStudentFilter, historyTypeFilter, historyUnitFilter]);

  const inspectedStudent =
    students.find((s) => s.id === inspectedStudentId) ?? students[0] ?? null;

  const handleExportCsv = () => {
    const csv = buildProgressCsv(students);
    downloadTextFile('informe-avance-5egb.csv', csv, 'text/csv;charset=utf-8');
  };

  const eventsByTypeChart = useMemo(() => {
    const counts: Record<ProgressEventType, number> = {
      story_completed: 0,
      scene_read: 0,
      quiz_answered: 0,
      game_completed: 0,
    };
    allHistory.forEach((ev) => {
      counts[ev.type] += 1;
    });
    return (Object.keys(counts) as ProgressEventType[])
      .map((type) => ({ name: eventTypeLabel(type), value: counts[type], type }))
      .filter((x) => x.value > 0);
  }, [allHistory]);

  const studentComparisonChart = useMemo(() => {
    return students.map((st) => ({
      name: st.name.split(' ')[0] || st.name,
      fullName: st.name,
      lectura: Math.round((st.completedStoryIds.length / totalStoriesCount) * 100),
      cuestionarios: computeStudentQuizAccuracy(st) ?? 0,
      juegos: computeStudentGameAccuracy(st) ?? 0,
    }));
  }, [students, totalStoriesCount]);

  const gamesByUnitChart = useMemo(() => {
    return UNITS.map((u) => {
      const unitResults = students.flatMap((st) =>
        st.gameResults.filter((gr) => gr.unitId === u.id)
      );
      const avg =
        unitResults.length > 0
          ? Math.round(
              unitResults.reduce((s, r) => s + (r.score / Math.max(1, r.total)) * 100, 0) /
                unitResults.length
            )
          : 0;
      return {
        name: `U${u.number}`,
        intentos: unitResults.length,
        promedio: avg,
      };
    });
  }, [students]);

  const historyByDayChart = useMemo(() => {
    const byDay = new Map<string, { label: string; count: number }>();
    [...filteredHistory].reverse().forEach((ev) => {
      const d = new Date(ev.timestamp);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('es-EC', { day: '2-digit', month: 'short' });
      const prev = byDay.get(key);
      if (prev) prev.count += 1;
      else byDay.set(key, { label, count: 1 });
    });
    return Array.from(byDay.values()).slice(-12);
  }, [filteredHistory]);

  const historyTypeChart = useMemo(() => {
    const counts: Record<ProgressEventType, number> = {
      story_completed: 0,
      scene_read: 0,
      quiz_answered: 0,
      game_completed: 0,
    };
    filteredHistory.forEach((ev) => {
      counts[ev.type] += 1;
    });
    return (Object.keys(counts) as ProgressEventType[])
      .map((t) => ({ name: eventTypeLabel(t), value: counts[t] }))
      .filter((x) => x.value > 0);
  }, [filteredHistory]);

  const handleCopyCode = (studentId: string, code: string) => {
    try {
      void navigator.clipboard?.writeText(code);
      setCopiedCodeId(studentId);
      window.setTimeout(() => setCopiedCodeId((prev) => (prev === studentId ? null : prev)), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleCreateStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const cleanParallel = newParallel.trim() || '5.º EGB A';
    const cleanCode =
      newAccessCode.trim().toUpperCase() || generateUniqueStudentCode(students, cleanParallel);
    const duplicate = students.some((s) => (s.accessCode ?? '').toUpperCase() === cleanCode);
    if (duplicate) {
      setNewCodeError('Ese código ya está asignado a otro estudiante. Genera uno nuevo.');
      return;
    }
    onAddStudent(newName.trim(), cleanParallel, newChar, newSchedule, cleanCode);
    setNewName('');
    setNewCodeError(null);
    setNewAccessCode(generateUniqueStudentCode([...students, { accessCode: cleanCode } as StudentProfile], cleanParallel));
    setShowAddForm(false);
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-amber-800">
            Panel docente · Estudios Sociales 5.º EGB
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 mt-1">
            Indicadores e históricos de avance
          </h2>
          <p className="text-sm text-stone-600 mt-1">
            Supervisa el dominio por unidad, la precisión en cuestionarios y juegos, y la bitácora
            cronológica de cada estudiante.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex flex-wrap p-1 bg-[#F3F1EC] rounded-xl border border-stone-200">
            {(
              [
                { id: 'dashboard', label: 'Dashboard' },
                { id: 'overview', label: 'Indicadores' },
                { id: 'students', label: 'Estudiantes' },
                { id: 'progress', label: 'Progresos' },
                { id: 'games', label: 'Juegos' },
                { id: 'relics', label: 'Reliquias' },
                { id: 'curriculum', label: 'Currículo' },
                { id: 'timeline-map', label: 'Línea de tiempo y mapa' },
                { id: 'cuestionarios', label: 'Cuestionarios' },
                { id: 'feedback', label: 'Fichas' },
                { id: 'history', label: 'Histórico' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => onChangeTab(tab.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-white text-stone-900 shadow-sm'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl border border-stone-200 bg-white text-stone-800 hover:border-amber-700 hover:text-amber-800 transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Exportar CSV</span>
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-b border-stone-200 pb-3">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-stone-500 mr-1">
          Día a día:
        </span>
        <div className="inline-flex flex-wrap p-1 bg-[#F3F1EC] rounded-xl border border-stone-200">
          {DAILY_TEACHER_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChangeTab(tab.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-white text-stone-900 shadow-sm'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'dashboard' ? (
        <TeacherExecutiveDashboard
          students={students}
          stories={stories}
          games={games}
          onChangeTab={onChangeTab}
          conceptImageOverrides={conceptImageOverrides}
          glossaryImageOverrides={glossaryImageOverrides}
          sceneVideoOverrides={sceneVideoOverrides}
        />
      ) : activeTab === 'timeline-map' ? (
        <DeveloperTimelineMapTab
          stories={stories}
          onOpenStoryPreview={(story) => onOpenStory?.(story)}
        />
      ) : activeTab === 'cuestionarios' ? (
        <TeacherAssessmentsPanel
          students={students}
          quizzes={quizzes}
          arcsItems={arcsItems}
          quizSubmissions={quizSubmissions}
          arcsSubmissions={arcsSubmissions}
          observations={observations}
          ludicSessions={ludicSessions}
          onSaveQuiz={onSaveQuiz ?? (() => {})}
          onDeleteQuiz={onDeleteQuiz ?? (() => {})}
          onSaveArcsItems={onSaveArcsItems ?? (() => {})}
          onResetDefaults={onResetAssessments ?? (() => {})}
          onSaveObservation={onSaveObservation ?? (() => {})}
          onDeleteObservation={onDeleteObservation ?? (() => {})}
          onSaveLudicSession={onSaveLudicSession ?? (() => {})}
          onDeleteLudicSession={onDeleteLudicSession ?? (() => {})}
        />
      ) : DAILY_TAB_IDS.has(activeTab) ? (
        <TeacherDailyTools students={students} tab={activeTab as TeacherDailyTab} />
      ) : (
        <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-stone-500">
            <span>Estudiantes registrados</span>
            <Users className="w-4 h-4 text-amber-800" />
          </div>
          <div className="text-3xl font-bold text-stone-900 font-mono tabular-nums">
            {cohortMetrics.studentCount}
          </div>
          <div className="text-xs text-stone-500">
            {parallels.length} paralelos · {games.length} juegos activos
          </div>
        </div>

        <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-stone-500">
            <span>Avance promedio del libro</span>
            <BookOpen className="w-4 h-4 text-emerald-700" />
          </div>
          <div className="text-3xl font-bold text-stone-900 font-mono tabular-nums">
            {cohortMetrics.avgStoriesPct}%
          </div>
          <div className="text-xs text-stone-500">Sobre {stories.length} temas interactivos</div>
        </div>

        <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-stone-500">
            <span>Precisión media en retos</span>
            <Award className="w-4 h-4 text-amber-700" />
          </div>
          <div className="text-3xl font-bold text-stone-900 font-mono tabular-nums">
            {cohortMetrics.avgAccuracy}%
          </div>
          <div className="text-xs text-stone-500">
            Cuestionarios y {cohortMetrics.totalGamesPlayed} partidas
          </div>
        </div>

        <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-stone-500">
            <span>Registros históricos</span>
            <Activity className="w-4 h-4 text-stone-700" />
          </div>
          <div className="text-3xl font-bold text-stone-900 font-mono tabular-nums">
            {cohortMetrics.totalEvents}
          </div>
          <div className="text-xs text-stone-500">Eventos de lectura y evaluación</div>
        </div>
      </div>

      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white border border-stone-200 rounded-2xl p-6 space-y-6">
            <div>
              <h3 className="text-lg font-bold text-stone-900">Dominio por unidad del currículo</h3>
              <p className="text-xs text-stone-500 mt-0.5">
                Porcentaje de historias completadas por todo el curso en cada unidad.
              </p>
            </div>

            <div className="space-y-4">
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={unitMastery.map((u) => ({
                      name: `Unidad ${u.unit.number}`,
                      dominio: u.percent,
                      temas: u.storyCount,
                    }))}
                    margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#57534E' }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#57534E' }} unit="%" />
                    <Tooltip
                      formatter={(val) => [`${val}%`, 'Dominio']}
                      contentStyle={{ fontSize: '12px', borderRadius: '10px', borderColor: '#E7E5E4' }}
                    />
                    <Bar dataKey="dominio" fill="#B45309" radius={[6, 6, 0, 0]} maxBarSize={54} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              {unitMastery.map(({ unit, percent, storyCount }) => (
                <div key={unit.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-stone-900">
                      Unidad {unit.number}: {unit.title}{' '}
                      <span className="text-stone-400 font-normal">({storyCount} temas)</span>
                    </span>
                    <span className="font-mono font-bold text-stone-800 tabular-nums">
                      {percent}%
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-stone-200 space-y-3">
              <h4 className="text-xs font-bold text-stone-700 uppercase tracking-wide">
                Avance por eje curricular
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {axisMastery.map((ax) => (
                  <div
                    key={ax.sectionId}
                    className="p-3.5 rounded-xl bg-[#F3F1EC] border border-stone-200 space-y-1"
                  >
                    <div className="text-xs text-stone-600">{ax.label}</div>
                    <div className="text-xl font-bold font-mono text-stone-900 tabular-nums">
                      {ax.percent}%
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-stone-200 rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-stone-900">Tendencia de actividad</h3>
                <p className="text-xs text-stone-500 mt-0.5">
                  Gráfico lineal de eventos registrados por fecha
                </p>
              </div>
              <TrendingUp className="w-4 h-4 text-amber-800" />
            </div>

            <div className="bg-[#FAF9F6] border border-stone-200 rounded-xl p-3 h-44">
              {dailyTrend.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={dailyTrend} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
                    <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#78716C' }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: '#78716C' }} />
                    <Tooltip
                      formatter={(val) => [val, 'Actividades']}
                      contentStyle={{ fontSize: '12px', borderRadius: '10px', borderColor: '#E7E5E4' }}
                    />
                    <Area
                      type="monotone"
                      dataKey="count"
                      stroke="#B45309"
                      strokeWidth={2}
                      fill="#FDE68A"
                      fillOpacity={0.6}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-xs text-stone-500 py-12 text-center">
                  Aún no hay actividad registrada.
                </p>
              )}
            </div>

            <div className="space-y-2 pt-1">
              <h4 className="text-xs font-bold text-stone-700 uppercase tracking-wide">
                Distribución por tipo de evento
              </h4>
              <div className="bg-[#FAF9F6] border border-stone-200 rounded-xl p-2 h-44">
                {eventsByTypeChart.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={eventsByTypeChart}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={38}
                        outerRadius={60}
                        paddingAngle={2}
                      >
                        {eventsByTypeChart.map((entry, idx) => (
                          <Cell key={entry.name} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{ fontSize: '12px', borderRadius: '10px', borderColor: '#E7E5E4' }}
                      />
                      <Legend wrapperStyle={{ fontSize: '11px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-xs text-stone-500 py-12 text-center">Sin datos aún.</p>
                )}
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-stone-700 uppercase tracking-wide">
                  Últimos hitos del curso
                </h4>
                <button
                  type="button"
                  onClick={() => onChangeTab('history')}
                  className="text-xs font-semibold text-amber-800 hover:underline"
                >
                  Ver todo
                </button>
              </div>
              <ul className="divide-y divide-stone-100">
                {allHistory.slice(0, 4).map((ev) => (
                  <li key={ev.id} className="py-2.5 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-stone-900 truncate">
                        {ev.studentName} · {ev.title}
                      </div>
                      <div className="text-[11px] text-stone-500 truncate">{ev.detail}</div>
                    </div>
                    <span className="text-[11px] font-mono text-stone-400 whitespace-nowrap shrink-0 tabular-nums">
                      {formatShortDate(ev.timestamp)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Dedicated Relic & Fragment Dashboard Summary */}
          <div className="lg:col-span-12 bg-white border border-stone-200 rounded-2xl p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-800">
                  <Sparkles className="w-4 h-4" />
                  <span>
                    Recompensas de juegos · 18 reliquias · 25 fragmentos por capítulo ({TOTAL_FRAGMENTS_ALL_CHAPTERS} por estudiante)
                  </span>
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-stone-900 mt-0.5">
                  Resumen de colección de reliquias y fragmentos del curso
                </h3>
              </div>
              <div className="font-mono text-xs font-bold text-emerald-900 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl tabular-nums">
                {cohortMetrics.relicCollectionPct}% del total de fragmentos
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 space-y-1">
                <div className="text-[11px] font-semibold text-amber-900 flex items-center justify-between">
                  <span>Reliquias completas</span>
                  <Trophy className="w-4 h-4 text-amber-700" />
                </div>
                <div className="font-mono text-2xl font-bold text-stone-900 tabular-nums">
                  {cohortMetrics.totalRelicsUnlocked}
                </div>
                <div className="text-[11px] text-amber-900/80">
                  Unidas en todo el curso
                </div>
              </div>
              <div className="rounded-xl bg-[#FAF9F6] border border-stone-200 p-4 space-y-1">
                <div className="text-[11px] font-semibold text-stone-600">
                  Fragmentos reunidos
                </div>
                <div className="font-mono text-2xl font-bold text-stone-900 tabular-nums">
                  {cohortMetrics.totalFragments}
                </div>
                <div className="text-[11px] text-stone-500 tabular-nums">
                  De {cohortMetrics.maxPossibleFrags} posibles
                </div>
              </div>
              <div className="rounded-xl bg-[#FAF9F6] border border-stone-200 p-4 space-y-1">
                <div className="text-[11px] font-semibold text-stone-600">
                  Promedio por estudiante
                </div>
                <div className="font-mono text-2xl font-bold text-stone-900 tabular-nums">
                  {cohortMetrics.avgFragments}
                </div>
                <div className="text-[11px] text-stone-500">
                  Fragmentos sobre {TOTAL_FRAGMENTS_ALL_CHAPTERS}
                </div>
              </div>
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 space-y-1">
                <div className="text-[11px] font-semibold text-emerald-900">
                  Avance de colección
                </div>
                <div className="font-mono text-2xl font-bold text-emerald-950 tabular-nums">
                  {cohortMetrics.relicCollectionPct}%
                </div>
                <div className="text-[11px] text-emerald-900/80">
                  Meta: 25 fragmentos por capítulo
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
              <div className="lg:col-span-6 space-y-3">
                <h4 className="text-xs font-bold text-stone-700 uppercase tracking-wide">
                  Fragmentos reunidos por unidad (U3–U6)
                </h4>
                <div className="space-y-3">
                  {unitRelicStats.map((item) => (
                    <div key={item.unit.id} className="space-y-1">
                      <div className="flex items-center justify-between text-xs gap-2">
                        <span className="font-semibold text-stone-900 truncate">
                          Unidad {item.unit.number}: {item.unit.title}
                        </span>
                        <span className="font-mono text-stone-700 font-bold shrink-0 tabular-nums">
                          {item.collectedFrags}/{item.maxFrags} ({item.pct}%)
                        </span>
                      </div>
                      <div className="w-full h-2.5 bg-stone-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-emerald-600 rounded-full transition-all"
                          style={{ width: `${item.pct}%` }}
                        />
                      </div>
                      <div className="text-[11px] text-stone-500 tabular-nums">
                        {item.completedRelics} reliquias completas ({item.relicCount} disponibles por estudiante)
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-6 space-y-3">
                <h4 className="text-xs font-bold text-stone-700 uppercase tracking-wide">
                  Ranking de colección por estudiante
                </h4>
                <ul className="space-y-2.5">
                  {studentRelicRanking.map(({ student, frags, relics, pct }, idx) => (
                    <li
                      key={student.id}
                      className="rounded-xl border border-stone-200 bg-[#FAF9F6] px-3.5 py-2.5 flex items-center gap-3"
                    >
                      <span className="font-mono text-xs font-bold text-stone-500 w-5 text-center tabular-nums">
                        #{idx + 1}
                      </span>
                      <CharacterAvatar characterId={student.avatarCharacter} size="sm" />
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-bold text-stone-900 truncate">
                            {student.name}
                            <span className="font-normal text-stone-500 ml-1">
                              · {student.parallel}
                            </span>
                          </span>
                          <span className="font-mono font-bold text-amber-900 shrink-0 tabular-nums">
                            {relics}/18 rel. · {frags}/{TOTAL_FRAGMENTS_ALL_CHAPTERS}
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-stone-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-amber-600 rounded-full"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Visual Study Resources Summary (Key Concepts & Illustrated Glossary) */}
          <div className="lg:col-span-12 bg-white border border-stone-200 rounded-2xl p-6 space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-amber-800">
                  Recursos visuales del currículo · {stories.length} temas · {totalSceneCount} escenas · 5 murales unificados
                </p>
                <h3 className="text-lg font-bold text-stone-900 mt-0.5">
                  Cobertura de conceptos clave y glosario ilustrado para el aula
                </h3>
              </div>
              <div className="font-mono text-xs font-bold text-stone-800 tabular-nums">
                Glosario: {glossaryCoverage.illustratedTerms}/{glossaryCoverage.totalTerms} con lámina
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="rounded-xl bg-[#FAF9F6] border border-stone-200 p-4 space-y-1">
                <div className="text-[11px] font-semibold text-stone-600">
                  Conceptos ilustrados
                </div>
                <div className="font-mono text-2xl font-bold text-stone-900 tabular-nums">
                  {totalConceptSummary.covered}/{totalConceptSummary.total}
                </div>
                <div className="text-[11px] text-stone-500 tabular-nums">
                  {Math.round(
                    (totalConceptSummary.covered / Math.max(1, totalConceptSummary.total)) * 100
                  )}% con lámina o galería
                </div>
              </div>
              <div className="rounded-xl bg-[#FAF9F6] border border-stone-200 p-4 space-y-1">
                <div className="text-[11px] font-semibold text-stone-600">
                  Láminas propias
                </div>
                <div className="font-mono text-2xl font-bold text-emerald-800 tabular-nums">
                  {totalConceptSummary.dedicated}
                </div>
                <div className="text-[11px] text-stone-500">
                  Únicas en acuarela
                </div>
              </div>
              <div className="rounded-xl bg-[#FAF9F6] border border-stone-200 p-4 space-y-1">
                <div className="text-[11px] font-semibold text-stone-600">
                  Desde galería
                </div>
                <div className="font-mono text-2xl font-bold text-amber-800 tabular-nums">
                  {totalConceptSummary.gallery}
                </div>
                <div className="text-[11px] text-stone-500">
                  Sin repeticiones por escena
                </div>
              </div>
              <div className="rounded-xl bg-[#FAF9F6] border border-dashed border-stone-300 p-4 space-y-1">
                <div className="text-[11px] font-semibold text-stone-600">
                  Conceptos pendientes
                </div>
                <div className="font-mono text-2xl font-bold text-stone-700 tabular-nums">
                  {totalConceptSummary.pending}
                </div>
                <div className="text-[11px] text-stone-500">
                  Con esquema SVG temporal
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
              {conceptCoverageByUnit.map((cov) => {
                const unitInfo = UNITS.find((u) => u.id === cov.unitId);
                const pct = Math.round(
                  (cov.coveredCount / Math.max(1, cov.totalConcepts)) * 100
                );
                return (
                  <div
                    key={cov.unitId}
                    className="rounded-xl border border-stone-200 bg-[#FAF9F6] p-3.5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs font-bold text-stone-900">
                      <span>Unidad {unitInfo?.number ?? cov.unitId.replace('u', '')}</span>
                      <span className="font-mono tabular-nums text-stone-700">
                        {cov.coveredCount}/{cov.totalConcepts} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-2 bg-stone-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-700 rounded-full"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="text-[11px] text-stone-500 tabular-nums">
                      {cov.dedicatedCount} propias · {cov.galleryCount} galería · {cov.pendingCount} pend.
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'students' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative w-64">
                <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar estudiante..."
                  className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-white border border-stone-200 rounded-xl focus:outline-none focus:border-amber-700"
                />
              </div>
              <select
                value={parallelFilter}
                onChange={(e) => setParallelFilter(e.target.value)}
                aria-label="Filtrar por paralelo"
                className="px-3 py-2 text-xs sm:text-sm bg-white border border-stone-200 rounded-xl focus:outline-none focus:border-amber-700"
              >
                <option value="all">Todos los paralelos</option>
                {parallels.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => {
                setShowAddForm((v) => {
                  const next = !v;
                  if (next) {
                    setNewAccessCode(generateUniqueStudentCode(students, newParallel));
                    setNewCodeError(null);
                  }
                  return next;
                });
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-stone-900 text-white hover:bg-amber-700 transition-colors self-start sm:self-auto cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Nuevo estudiante</span>
            </button>
          </div>

          {showAddForm && (
            <form
              onSubmit={handleCreateStudent}
              className="bg-[#F3F1EC] border border-stone-200 rounded-2xl p-5 space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
                <div className="lg:col-span-2 space-y-1">
                  <label className="text-xs font-semibold text-stone-700">
                    Nombre y apellido del estudiante
                  </label>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Ej. Sofía Andrade"
                    className="w-full px-3 py-2 text-sm bg-white border border-stone-200 rounded-xl"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-stone-700">Paralelo</label>
                  <input
                    type="text"
                    value={newParallel}
                    onChange={(e) => setNewParallel(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-stone-200 rounded-xl"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-stone-700">Horario</label>
                  <select
                    value={newSchedule}
                    onChange={(e) => setNewSchedule(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-stone-200 rounded-xl"
                  >
                    {SCHEDULE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-stone-700">Personaje guía</label>
                  <select
                    value={newChar}
                    onChange={(e) => setNewChar(e.target.value as CharacterId)}
                    aria-label="Personaje guía"
                    className="w-full px-2.5 py-2 text-sm bg-white border border-stone-200 rounded-xl"
                  >
                    {(Object.keys(CHARACTERS) as CharacterId[]).map((cid) => (
                      <option key={cid} value={cid}>
                        {CHARACTERS[cid].name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                <div className="sm:col-span-6 lg:col-span-5 space-y-1">
                  <label className="text-xs font-semibold text-stone-700 inline-flex items-center gap-1.5">
                    <KeyRound className="w-3.5 h-3.5 text-amber-800" />
                    <span>Código único de ingreso del estudiante</span>
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      required
                      value={newAccessCode}
                      onChange={(e) => {
                        setNewAccessCode(e.target.value.toUpperCase());
                        setNewCodeError(null);
                      }}
                      placeholder="ECU-5A-1234"
                      className="flex-1 px-3 py-2 text-sm font-mono font-bold uppercase bg-white border border-stone-200 rounded-xl tracking-wider"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setNewAccessCode(generateUniqueStudentCode(students, newParallel));
                        setNewCodeError(null);
                      }}
                      title="Generar nuevo código único"
                      className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold rounded-xl border border-stone-300 bg-white text-stone-700 hover:border-amber-700 cursor-pointer shrink-0"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Generar</span>
                    </button>
                  </div>
                  {newCodeError && (
                    <p className="text-[11px] font-semibold text-red-700">{newCodeError}</p>
                  )}
                </div>

                <div className="sm:col-span-6 lg:col-span-7 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="px-4 py-2 text-xs font-semibold rounded-xl border border-stone-300 bg-white text-stone-700 cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 text-xs font-bold rounded-xl bg-amber-700 text-white hover:bg-amber-800 whitespace-nowrap cursor-pointer"
                  >
                    Guardar estudiante
                  </button>
                </div>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 bg-white border border-stone-200 rounded-2xl overflow-hidden">
              <div className="px-4 py-2.5 bg-[#FAF9F6] border-b border-stone-200 text-[11px] text-stone-500">
                Haz clic en cualquier fila para desplegar el resumen personal, horario, código de ingreso y estadísticas del estudiante.
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-stone-200 bg-[#F3F1EC] text-xs font-semibold text-stone-600">
                      <th className="py-3 px-4">Estudiante</th>
                      <th className="py-3 px-4">Paralelo</th>
                      <th className="py-3 px-4">Avance libro</th>
                      <th className="py-3 px-4">Precisión</th>
                      <th className="py-3 px-4">Juegos</th>
                      <th className="py-3 px-4">Reliquias</th>
                      <th className="py-3 px-4 text-right">Acción</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-200 text-sm">
                    {filteredStudents.map((st) => {
                      const pct = Math.round(
                        (st.completedStoryIds.length / totalStoriesCount) * 100
                      );
                      const quizAcc = computeStudentQuizAccuracy(st);
                      const gameAcc = computeStudentGameAccuracy(st);
                      const isInspected = inspectedStudent?.id === st.id;
                      const isExpanded = expandedStudentId === st.id;
                      const isActiveStu = activeStudentId === st.id;
                      const fragsCount = Object.values(st.relicFragments ?? {}).reduce(
                        (sum, arr) => sum + Math.min(FRAGMENTS_PER_RELIC, arr.length),
                        0
                      );
                      const displayCode =
                        st.accessCode ||
                        `ECU-${st.parallel.replace(/[^A-Za-z0-9]/g, '').slice(0, 2).toUpperCase() || '5E'}-${st.id.slice(-4).toUpperCase()}`;
                      const displaySchedule = st.schedule || 'Matutino · 07:30–12:30';
                      const relicPct = Math.round(
                        (fragsCount / Math.max(1, TOTAL_FRAGMENTS_ALL_CHAPTERS)) * 100
                      );
                      const wList: Array<{ v: number; w: number }> = [
                        { v: pct, w: 0.35 },
                        { v: relicPct, w: 0.2 },
                      ];
                      if (quizAcc !== null) wList.push({ v: quizAcc, w: 0.25 });
                      if (gameAcc !== null) wList.push({ v: gameAcc, w: 0.2 });
                      const wSum = wList.reduce((a, b) => a + b.w, 0);
                      const globalScore = Math.round(
                        wList.reduce((a, b) => a + b.v * (b.w / wSum), 0)
                      );

                      return (
                        <React.Fragment key={st.id}>
                          <tr
                            onClick={() => {
                              setInspectedStudentId(st.id);
                              setExpandedStudentId((prev) => (prev === st.id ? null : st.id));
                            }}
                            className={`cursor-pointer transition-colors ${
                              isExpanded || isInspected ? 'bg-amber-50/70' : 'hover:bg-stone-50'
                            }`}
                          >
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-2.5">
                                {isExpanded ? (
                                  <ChevronUp className="w-3.5 h-3.5 text-amber-800 shrink-0" />
                                ) : (
                                  <ChevronDown className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                                )}
                                <CharacterAvatar characterId={st.avatarCharacter} size="sm" />
                                <div>
                                  <div className="font-semibold text-stone-900 text-xs sm:text-sm">
                                    {st.name}
                                  </div>
                                  <div className="text-[11px] text-stone-500 font-mono tabular-nums">
                                    {st.scenesReadIds.length} escenas vistas
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 px-4 text-xs text-stone-600 whitespace-nowrap">
                              {st.parallel}
                            </td>
                            <td className="py-3 px-4 font-mono text-xs tabular-nums whitespace-nowrap">
                              <div className="font-semibold text-stone-900">
                                {st.completedStoryIds.length}/{stories.length} ({pct}%)
                              </div>
                              <div className="w-24 h-1.5 bg-stone-100 rounded-full overflow-hidden mt-1">
                                <div
                                  className="h-full bg-emerald-700 rounded-full"
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                            </td>
                            <td className="py-3 px-4 font-mono text-xs font-semibold tabular-nums">
                              {quizAcc !== null ? (
                                <span
                                  className={
                                    quizAcc >= 75 ? 'text-emerald-800' : 'text-amber-800'
                                  }
                                >
                                  {quizAcc}%
                                </span>
                              ) : (
                                <span className="text-stone-400">—</span>
                              )}
                            </td>
                            <td className="py-3 px-4 font-mono text-xs text-stone-700 tabular-nums">
                              {st.gameResults.length}
                            </td>
                            <td className="py-3 px-4 font-mono text-xs tabular-nums whitespace-nowrap">
                              <span className="font-bold text-amber-900">
                                {(st.unlockedRelics ?? []).length}/18
                              </span>
                              <span className="text-stone-500 ml-1">
                                ({fragsCount}/{TOTAL_FRAGMENTS_ALL_CHAPTERS})
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onSelectActiveStudent(st.id);
                                }}
                                className={`px-2.5 py-1.5 text-[11px] font-semibold rounded-lg border transition-colors cursor-pointer ${
                                  isActiveStu
                                    ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                                    : 'bg-white border-stone-200 text-stone-700 hover:border-amber-700'
                                }`}
                              >
                                {isActiveStu ? 'Perfil activo' : 'Activar vista'}
                              </button>
                            </td>
                          </tr>

                          {isExpanded && (
                            <tr className="bg-[#FAF9F6]">
                              <td colSpan={7} className="px-5 py-4 border-t border-amber-200/70">
                                <div className="space-y-4">
                                  <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div className="flex flex-wrap items-center gap-4 text-xs">
                                      <span className="inline-flex items-center gap-1.5 text-stone-700">
                                        <Clock className="w-3.5 h-3.5 text-amber-800" />
                                        <strong>Horario:</strong> {displaySchedule}
                                      </span>
                                      <span className="inline-flex items-center gap-1.5 text-stone-700">
                                        <KeyRound className="w-3.5 h-3.5 text-amber-800" />
                                        <strong>Código:</strong>
                                        <span className="font-mono font-bold text-stone-900 bg-white border border-stone-200 px-2 py-0.5 rounded-md tracking-wider">
                                          {displayCode}
                                        </span>
                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            handleCopyCode(st.id, displayCode);
                                          }}
                                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-stone-200 bg-white text-[10px] font-semibold text-stone-700 hover:border-amber-700 cursor-pointer"
                                        >
                                          <Copy className="w-3 h-3" />
                                          <span>
                                            {copiedCodeId === st.id ? 'Copiado' : 'Copiar'}
                                          </span>
                                        </button>
                                      </span>
                                      <span className="text-stone-500">
                                        Guía: <strong className="text-stone-800">{CHARACTERS[st.avatarCharacter].name}</strong>
                                      </span>
                                    </div>
                                    <span className="text-[11px] font-mono text-stone-500">
                                      Último acceso: {formatShortDate(st.lastActiveAt)}
                                    </span>
                                  </div>

                                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5 text-xs">
                                    <div className="bg-white border border-stone-200 rounded-xl px-3 py-2">
                                      <span className="text-[10px] text-stone-500 block">Índice global</span>
                                      <span className="font-mono font-bold text-amber-800 tabular-nums">
                                        {globalScore}/100
                                      </span>
                                    </div>
                                    <div className="bg-white border border-stone-200 rounded-xl px-3 py-2">
                                      <span className="text-[10px] text-stone-500 block">Historias</span>
                                      <span className="font-mono font-bold text-stone-900 tabular-nums">
                                        {st.completedStoryIds.length}/{stories.length} ({pct}%)
                                      </span>
                                    </div>
                                    <div className="bg-white border border-stone-200 rounded-xl px-3 py-2">
                                      <span className="text-[10px] text-stone-500 block">Cuestionarios</span>
                                      <span className="font-mono font-bold text-stone-900 tabular-nums">
                                        {quizAcc !== null ? `${quizAcc}%` : '—'}
                                      </span>
                                    </div>
                                    <div className="bg-white border border-stone-200 rounded-xl px-3 py-2">
                                      <span className="text-[10px] text-stone-500 block">Juegos</span>
                                      <span className="font-mono font-bold text-stone-900 tabular-nums">
                                        {gameAcc !== null ? `${gameAcc}%` : '—'} ({st.gameResults.length})
                                      </span>
                                    </div>
                                    <div className="bg-white border border-stone-200 rounded-xl px-3 py-2">
                                      <span className="text-[10px] text-stone-500 block">Encuestas</span>
                                      <span className="font-mono font-bold text-stone-900 tabular-nums">
                                        {(st.surveys ?? []).length}
                                      </span>
                                    </div>
                                    <div className="bg-white border border-stone-200 rounded-xl px-3 py-2">
                                      <span className="text-[10px] text-stone-500 block">Fichas</span>
                                      <span className="font-mono font-bold text-stone-900 tabular-nums">
                                        {(st.studySheets ?? []).length}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {inspectedStudent && (
              <div className="lg:col-span-4 bg-white border border-stone-200 rounded-2xl p-5 space-y-4">
                <div className="flex items-center gap-3 pb-3 border-b border-stone-200">
                  <CharacterAvatar characterId={inspectedStudent.avatarCharacter} size="md" />
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-stone-900 truncate">
                      {inspectedStudent.name}
                    </h3>
                    <div className="text-xs text-stone-500">
                      {inspectedStudent.parallel} · Último ingreso:{' '}
                      {formatShortDate(inspectedStudent.lastActiveAt)}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-[#F3F1EC] border border-stone-200">
                    <div className="text-stone-500">Historias</div>
                    <div className="text-lg font-bold font-mono text-stone-900 tabular-nums mt-0.5">
                      {inspectedStudent.completedStoryIds.length}/{stories.length}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F3F1EC] border border-stone-200">
                    <div className="text-stone-500">Cuestionarios</div>
                    <div className="text-lg font-bold font-mono text-stone-900 tabular-nums mt-0.5">
                      {computeStudentQuizAccuracy(inspectedStudent) ?? '—'}
                      {computeStudentQuizAccuracy(inspectedStudent) !== null ? '%' : ''}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200/80">
                    <div className="text-amber-900">Reliquias</div>
                    <div className="text-lg font-bold font-mono text-stone-900 tabular-nums mt-0.5">
                      {(inspectedStudent.unlockedRelics ?? []).length}/18
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200/80">
                    <div className="text-emerald-900">Fragmentos</div>
                    <div className="text-lg font-bold font-mono text-stone-900 tabular-nums mt-0.5">
                      {Object.values(inspectedStudent.relicFragments ?? {}).reduce(
                        (sum, arr) => sum + Math.min(FRAGMENTS_PER_RELIC, arr.length),
                        0
                      )}
                      /{TOTAL_FRAGMENTS_ALL_CHAPTERS}
                    </div>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <h4 className="text-xs font-bold text-stone-700 uppercase tracking-wide">
                    Avance y fragmentos por unidad
                  </h4>
                  {UNITS.map((u) => {
                    const uStories = stories.filter((s) => s.unitId === u.id);
                    const done = uStories.filter((s) =>
                      inspectedStudent.completedStoryIds.includes(s.id)
                    ).length;
                    const uRelics = CHAPTER_RELICS.filter((r) => r.unitId === u.id);
                    const uFrags = uRelics.reduce(
                      (sum, rel) =>
                        sum +
                        Math.min(
                          FRAGMENTS_PER_RELIC,
                          inspectedStudent.relicFragments?.[rel.storyId]?.length ?? 0
                        ),
                      0
                    );
                    const uMaxFrags = uRelics.length * FRAGMENTS_PER_RELIC;
                    return (
                      <div key={u.id} className="space-y-1 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-stone-700 truncate">
                            U{u.number}: {u.title}
                          </span>
                          <span className="font-mono font-semibold text-stone-900 tabular-nums shrink-0">
                            {done}/{uStories.length} · {uFrags}/{uMaxFrags} frag.
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-stone-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-amber-600 rounded-full"
                            style={{
                              width: `${Math.round((uFrags / Math.max(1, uMaxFrags)) * 100)}%`,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="pt-3 border-t border-stone-200 space-y-2">
                  <h4 className="text-xs font-bold text-stone-700 uppercase tracking-wide">
                    Últimos registros
                  </h4>
                  <ul className="space-y-2 max-h-56 overflow-y-auto pr-1">
                    {sortHistoryNewestFirst(inspectedStudent.history)
                      .slice(0, 6)
                      .map((ev) => (
                        <li
                          key={ev.id}
                          className="text-xs p-2.5 rounded-xl bg-[#FAF9F6] border border-stone-200"
                        >
                          <div className="font-semibold text-stone-900">{ev.title}</div>
                          <div className="text-[11px] text-stone-500 mt-0.5">{ev.detail}</div>
                        </li>
                      ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'progress' && (
        <div className="space-y-6">
          <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-3">
            <div>
              <h3 className="text-base font-bold text-stone-900">
                Comparativa gráfica de rendimiento por estudiante
              </h3>
              <p className="text-xs text-stone-500 mt-0.5">
                Avance en lectura, precisión en cuestionarios y promedio en juegos interactivos (%).
              </p>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={studentComparisonChart} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#57534E' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#57534E' }} unit="%" />
                  <Tooltip
                    formatter={(val, name) => [`${val}%`, name === 'lectura' ? 'Lectura' : name === 'cuestionarios' ? 'Cuestionarios' : 'Juegos']}
                    contentStyle={{ fontSize: '12px', borderRadius: '10px', borderColor: '#E7E5E4' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar dataKey="lectura" name="Lectura" fill="#047857" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="cuestionarios" name="Cuestionarios" fill="#B45309" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="juegos" name="Juegos" fill="#0369A1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden">
            <div className="p-5 border-b border-stone-200 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-stone-900">
                  Matriz de progreso por estudiante y unidad
                </h3>
                <p className="text-xs text-stone-500 mt-0.5">
                  Lecturas completadas, fragmentos de reliquias y precisión media de cada estudiante en U3–U6.
                </p>
              </div>
              <span className="font-mono text-xs text-stone-600 tabular-nums">
                {students.length} estudiantes · {stories.length} temas
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-stone-200 bg-[#F3F1EC] text-xs font-semibold text-stone-600">
                    <th className="py-3 px-4">Estudiante</th>
                    {UNITS.map((u) => (
                      <th key={u.id} className="py-3 px-3 text-center whitespace-nowrap">
                        Unidad {u.number}
                      </th>
                    ))}
                    <th className="py-3 px-3 text-center whitespace-nowrap">Cuestionarios</th>
                    <th className="py-3 px-3 text-center whitespace-nowrap">Juegos</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">Reliquias</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200 text-xs">
                  {students.map((st) => {
                    const quizAcc = computeStudentQuizAccuracy(st);
                    const gameAcc = computeStudentGameAccuracy(st);
                    const totalFrags = Object.values(st.relicFragments ?? {}).reduce(
                      (s, arr) => s + Math.min(FRAGMENTS_PER_RELIC, arr.length),
                      0
                    );
                    return (
                      <tr key={st.id} className="hover:bg-stone-50/70">
                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="flex items-center gap-2.5">
                            <CharacterAvatar characterId={st.avatarCharacter} size="sm" />
                            <div>
                              <div className="font-bold text-stone-900">{st.name}</div>
                              <div className="text-[11px] text-stone-500">{st.parallel}</div>
                            </div>
                          </div>
                        </td>
                        {UNITS.map((u) => {
                          const uStories = stories.filter((s) => s.unitId === u.id);
                          const done = uStories.filter((s) =>
                            st.completedStoryIds.includes(s.id)
                          ).length;
                          const pct = Math.round((done / Math.max(1, uStories.length)) * 100);
                          const uRelics = CHAPTER_RELICS.filter((r) => r.unitId === u.id);
                          const uFrags = uRelics.reduce(
                            (sum, rel) =>
                              sum +
                              Math.min(
                                FRAGMENTS_PER_RELIC,
                                st.relicFragments?.[rel.storyId]?.length ?? 0
                              ),
                            0
                          );
                          const uMaxFrags = uRelics.length * FRAGMENTS_PER_RELIC;
                          const cellTone =
                            pct === 100
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                              : pct >= 50
                              ? 'bg-amber-50 border-amber-200 text-amber-900'
                              : 'bg-[#FAF9F6] border-stone-200 text-stone-700';
                          return (
                            <td key={u.id} className="py-2.5 px-2 text-center">
                              <div
                                className={`inline-flex flex-col items-center rounded-lg border px-2.5 py-1.5 min-w-[78px] tabular-nums ${cellTone}`}
                              >
                                <span className="font-mono font-bold">
                                  {done}/{uStories.length} ({pct}%)
                                </span>
                                <span className="text-[10px] opacity-80 font-mono">
                                  {uFrags}/{uMaxFrags} frag.
                                </span>
                              </div>
                            </td>
                          );
                        })}
                        <td className="py-3 px-3 text-center font-mono font-bold tabular-nums">
                          {quizAcc !== null ? (
                            <span className={quizAcc >= 75 ? 'text-emerald-800' : 'text-amber-800'}>
                              {quizAcc}%
                            </span>
                          ) : (
                            <span className="text-stone-400">—</span>
                          )}
                        </td>
                        <td className="py-3 px-3 text-center font-mono font-bold tabular-nums">
                          {gameAcc !== null ? (
                            <span className={gameAcc >= 75 ? 'text-emerald-800' : 'text-amber-800'}>
                              {gameAcc}%
                            </span>
                          ) : (
                            <span className="text-stone-400">—</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums whitespace-nowrap">
                          <div className="font-bold text-amber-900">
                            {(st.unlockedRelics ?? []).length}/18
                          </div>
                          <div className="text-[10px] text-stone-500">
                            {totalFrags}/{TOTAL_FRAGMENTS_ALL_CHAPTERS} frag.
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white border border-stone-200 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-amber-700" />
                <h3 className="text-base font-bold text-stone-900">
                  Refuerzo sugerido en el aula
                </h3>
              </div>
              <span className="font-mono text-xs text-stone-500 tabular-nums">
                {studentsNeedingSupport.length} estudiante
                {studentsNeedingSupport.length === 1 ? '' : 's'}
              </span>
            </div>
            {studentsNeedingSupport.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {studentsNeedingSupport.map(({ student, reasons }) => (
                  <div
                    key={student.id}
                    className="rounded-xl border border-amber-200 bg-amber-50/60 p-3.5 flex items-start gap-3"
                  >
                    <CharacterAvatar characterId={student.avatarCharacter} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-stone-900 truncate">
                        {student.name}
                      </div>
                      <div className="text-[11px] text-stone-600">{student.parallel}</div>
                      <div className="text-[11px] font-semibold text-amber-900 mt-1">
                        {reasons.join(' · ')}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-xs font-medium text-emerald-900 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>
                  Todos los estudiantes mantienen un avance y precisión por encima del umbral esperado.
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'games' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-1">
              <div className="flex items-center justify-between text-xs text-stone-500">
                <span>Partidas jugadas</span>
                <Gamepad2 className="w-4 h-4 text-amber-800" />
              </div>
              <div className="text-3xl font-bold font-mono text-stone-900 tabular-nums">
                {gameAnalytics.totalAttempts}
              </div>
              <div className="text-xs text-stone-500">Acumuladas en todo el curso</div>
            </div>
            <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-1">
              <div className="flex items-center justify-between text-xs text-stone-500">
                <span>Precisión en juegos</span>
                <BarChart3 className="w-4 h-4 text-emerald-700" />
              </div>
              <div className="text-3xl font-bold font-mono text-stone-900 tabular-nums">
                {gameAnalytics.avgGamePct}%
              </div>
              <div className="text-xs text-stone-500">Promedio de todas las partidas</div>
            </div>
            <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-1">
              <div className="flex items-center justify-between text-xs text-stone-500">
                <span>Retos temáticos probados</span>
                <Trophy className="w-4 h-4 text-amber-700" />
              </div>
              <div className="text-3xl font-bold font-mono text-stone-900 tabular-nums">
                {gameAnalytics.uniqueTopicIdsPlayed}/{TOPIC_GAMES.length}
              </div>
              <div className="text-xs text-stone-500">Un reto por cada capítulo</div>
            </div>
            <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-1">
              <div className="flex items-center justify-between text-xs text-stone-500">
                <span>Juegos personalizados</span>
                <Sparkles className="w-4 h-4 text-sky-700" />
              </div>
              <div className="text-3xl font-bold font-mono text-stone-900 tabular-nums">
                {games.length}
              </div>
              <div className="text-xs text-stone-500">Creados en estudio docente</div>
            </div>
          </div>

          <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-3">
            <div>
              <h3 className="text-base font-bold text-stone-900">
                Intentos y promedio de aciertos por unidad
              </h3>
              <p className="text-xs text-stone-500 mt-0.5">
                Comparativa entre el volumen de partidas jugadas y el puntaje promedio en U3–U6.
              </p>
            </div>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={gamesByUnitChart} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#57534E' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#57534E' }} />
                  <Tooltip
                    contentStyle={{ fontSize: '12px', borderRadius: '10px', borderColor: '#E7E5E4' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar dataKey="intentos" name="Intentos" fill="#0369A1" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="promedio" name="Promedio (%)" fill="#B45309" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden">
            <div className="p-5 border-b border-stone-200">
              <h3 className="text-lg font-bold text-stone-900">
                Desempeño en los 18 juegos temáticos
              </h3>
              <p className="text-xs text-stone-500 mt-0.5">
                Número de intentos, promedio de aciertos y mejor puntaje del curso en cada reto.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-stone-200 bg-[#F3F1EC] text-xs font-semibold text-stone-600">
                    <th className="py-3 px-4">Unidad</th>
                    <th className="py-3 px-4">Juego y tema</th>
                    <th className="py-3 px-4">Mecánica</th>
                    <th className="py-3 px-3 text-center">Intentos</th>
                    <th className="py-3 px-3 text-center">Promedio</th>
                    <th className="py-3 px-3 text-center">Mejor</th>
                    <th className="py-3 px-4 text-right">Última partida</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200 text-xs">
                  {gameAnalytics.topicBreakdown.map((item) => (
                    <tr key={item.id} className="hover:bg-stone-50/70">
                      <td className="py-2.5 px-4 font-mono font-bold text-stone-700 whitespace-nowrap">
                        U{item.unitId.replace('u', '')}
                      </td>
                      <td className="py-2.5 px-4">
                        <div className="font-bold text-stone-900">{item.title}</div>
                        <div className="text-[11px] text-stone-500 truncate max-w-xs">
                          {item.subtitle}
                        </div>
                      </td>
                      <td className="py-2.5 px-4 text-stone-600 whitespace-nowrap">
                        {item.mechanic}
                      </td>
                      <td className="py-2.5 px-3 text-center font-mono tabular-nums text-stone-800">
                        {item.attempts}
                      </td>
                      <td className="py-2.5 px-3 text-center font-mono font-bold tabular-nums">
                        {item.avgPct !== null ? (
                          <span
                            className={item.avgPct >= 75 ? 'text-emerald-800' : 'text-amber-800'}
                          >
                            {item.avgPct}%
                          </span>
                        ) : (
                          <span className="text-stone-400">—</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-center font-mono font-bold tabular-nums text-stone-900">
                        {item.bestPct !== null ? `${item.bestPct}%` : '—'}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono text-stone-500 whitespace-nowrap tabular-nums">
                        {item.lastPlayedAt ? formatShortDate(item.lastPlayedAt) : 'Sin jugadas'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {gameAnalytics.customBreakdown.length > 0 && (
            <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-4">
              <h3 className="text-base font-bold text-stone-900">
                Resultados en juegos personalizados
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {gameAnalytics.customBreakdown.map((g) => (
                  <div
                    key={g.id}
                    className="rounded-xl border border-stone-200 bg-[#FAF9F6] p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between text-[11px] font-mono text-stone-500">
                      <span>{g.unitId === 'all' ? 'General' : `U${g.unitId.replace('u', '')}`}</span>
                      <span className="capitalize">{g.kind}</span>
                    </div>
                    <div className="text-sm font-bold text-stone-900 line-clamp-1">{g.title}</div>
                    <div className="flex items-center justify-between text-xs pt-1 border-t border-stone-200/70 tabular-nums">
                      <span className="text-stone-600">{g.attempts} intentos</span>
                      <span className="font-mono font-bold text-emerald-800">
                        {g.avgPct !== null ? `Prom: ${g.avgPct}%` : 'Sin intentos'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden">
            <div className="p-5 border-b border-stone-200 flex items-center justify-between">
              <h3 className="text-base font-bold text-stone-900">
                Últimos registros de juegos y retos
              </h3>
              <button
                type="button"
                onClick={() => onChangeTab('history')}
                className="text-xs font-semibold text-amber-800 hover:underline cursor-pointer"
              >
                Ver histórico completo
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-stone-200 bg-[#F3F1EC] text-xs font-semibold text-stone-600">
                    <th className="py-2.5 px-4">Fecha</th>
                    <th className="py-2.5 px-4">Estudiante</th>
                    <th className="py-2.5 px-4">Actividad</th>
                    <th className="py-2.5 px-4 text-right">Puntaje</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200 text-xs">
                  {allHistory
                    .filter((ev) => ev.type === 'game_completed')
                    .slice(0, 12)
                    .map((ev) => (
                      <tr key={ev.id} className="hover:bg-stone-50/70">
                        <td className="py-2.5 px-4 font-mono text-stone-500 whitespace-nowrap tabular-nums">
                          {formatShortDate(ev.timestamp)}
                        </td>
                        <td className="py-2.5 px-4 font-semibold text-stone-900 whitespace-nowrap">
                          {ev.studentName}
                        </td>
                        <td className="py-2.5 px-4 text-stone-700">{ev.title}</td>
                        <td className="py-2.5 px-4 text-right font-mono font-bold tabular-nums">
                          {typeof ev.scorePercent === 'number' ? (
                            <span
                              className={
                                ev.scorePercent >= 75 ? 'text-emerald-800' : 'text-amber-800'
                              }
                            >
                              {ev.scorePercent}%
                            </span>
                          ) : (
                            '—'
                          )}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'history' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={historyStudentFilter}
              onChange={(e) => setHistoryStudentFilter(e.target.value)}
              aria-label="Filtrar historial por estudiante"
              className="px-3 py-2 text-xs sm:text-sm bg-white border border-stone-200 rounded-xl"
            >
              <option value="all">Todos los estudiantes</option>
              {students.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.name}
                </option>
              ))}
            </select>

            <select
              value={historyTypeFilter}
              onChange={(e) => setHistoryTypeFilter(e.target.value as ProgressEventType | 'all')}
              aria-label="Filtrar por tipo de actividad"
              className="px-3 py-2 text-xs sm:text-sm bg-white border border-stone-200 rounded-xl"
            >
              <option value="all">Todas las actividades</option>
              <option value="story_completed">Historias completadas</option>
              <option value="quiz_answered">Cuestionarios</option>
              <option value="game_completed">Juegos y retos</option>
              <option value="scene_read">Escenas leídas</option>
            </select>

            <select
              value={historyUnitFilter}
              onChange={(e) => setHistoryUnitFilter(e.target.value as UnitId | 'all')}
              aria-label="Filtrar por unidad"
              className="px-3 py-2 text-xs sm:text-sm bg-white border border-stone-200 rounded-xl"
            >
              <option value="all">Todas las unidades</option>
              {UNITS.map((u) => (
                <option key={u.id} value={u.id}>
                  Unidad {u.number}: {u.title}
                </option>
              ))}
            </select>

            <span className="text-xs font-mono text-stone-500 tabular-nums ml-auto">
              {filteredHistory.length} registros
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 bg-white border border-stone-200 rounded-2xl p-5 space-y-2">
              <h4 className="text-sm font-bold text-stone-900">
                Línea de tiempo de actividad filtrada
              </h4>
              <div className="h-52 w-full">
                {historyByDayChart.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={historyByDayChart} margin={{ top: 8, right: 12, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
                      <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#57534E' }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: '#57534E' }} />
                      <Tooltip
                        formatter={(val) => [val, 'Registros']}
                        contentStyle={{ fontSize: '12px', borderRadius: '10px', borderColor: '#E7E5E4' }}
                      />
                      <Line
                        type="monotone"
                        dataKey="count"
                        stroke="#047857"
                        strokeWidth={2.5}
                        dot={{ r: 3.5, fill: '#047857' }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-xs text-stone-500 py-16 text-center">Sin eventos para graficar.</p>
                )}
              </div>
            </div>
            <div className="lg:col-span-5 bg-white border border-stone-200 rounded-2xl p-5 space-y-2">
              <h4 className="text-sm font-bold text-stone-900">Eventos por categoría</h4>
              <div className="h-52 w-full">
                {historyTypeChart.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={historyTypeChart}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={40}
                        outerRadius={66}
                        paddingAngle={2}
                      >
                        {historyTypeChart.map((entry, idx) => (
                          <Cell key={entry.name} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{ fontSize: '12px', borderRadius: '10px', borderColor: '#E7E5E4' }}
                      />
                      <Legend wrapperStyle={{ fontSize: '11px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-xs text-stone-500 py-16 text-center">Sin eventos para graficar.</p>
                )}
              </div>
            </div>
          </div>

          <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-stone-200 bg-[#F3F1EC] text-xs font-semibold text-stone-600">
                    <th className="py-3 px-4">Fecha y hora</th>
                    <th className="py-3 px-4">Estudiante</th>
                    <th className="py-3 px-4">Actividad</th>
                    <th className="py-3 px-4">Detalle</th>
                    <th className="py-3 px-4 text-right">Resultado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200 text-xs sm:text-sm">
                  {filteredHistory.map((ev) => (
                    <tr key={ev.id} className="hover:bg-stone-50/70">
                      <td className="py-3 px-4 font-mono text-xs text-stone-500 whitespace-nowrap tabular-nums">
                        {formatShortDate(ev.timestamp)}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="font-semibold text-stone-900">{ev.studentName}</div>
                        <div className="text-[11px] text-stone-500">{ev.parallel}</div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-amber-800">
                          {ev.type === 'game_completed' ? (
                            <Gamepad2 className="w-3.5 h-3.5" />
                          ) : ev.type === 'story_completed' ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                          ) : (
                            <UserCheck className="w-3.5 h-3.5" />
                          )}
                          <span>{eventTypeLabel(ev.type)}</span>
                        </div>
                        <div className="font-semibold text-stone-900 mt-0.5">{ev.title}</div>
                      </td>
                      <td className="py-3 px-4 text-xs text-stone-600 max-w-md">{ev.detail}</td>
                      <td className="py-3 px-4 text-right font-mono text-xs font-bold tabular-nums whitespace-nowrap">
                        {typeof ev.scorePercent === 'number' ? (
                          <span
                            className={
                              ev.scorePercent >= 75 ? 'text-emerald-800' : 'text-amber-800'
                            }
                          >
                            {ev.scorePercent}%
                          </span>
                        ) : (
                          <span className="text-stone-400">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {filteredHistory.length === 0 && (
              <div className="p-8 text-center text-xs text-stone-500">
                No hay registros con los filtros seleccionados.
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'relics' && (() => {
        const visibleRelics = CHAPTER_RELICS.filter(
          (r) => relicUnitFilter === 'all' || r.unitId === relicUnitFilter
        );
        const totalUnlockedSlots = students.reduce(
          (sum, st) => sum + (st.unlockedRelics ?? []).length,
          0
        );
        const totalPossibleSlots = Math.max(1, students.length * CHAPTER_RELICS.length);
        const avgFragsPerStudent = Math.round(
          studentRelicRanking.reduce((s, r) => s + r.frags, 0) / Math.max(1, students.length)
        );

        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-1">
                <div className="flex items-center justify-between text-xs text-stone-500">
                  <span>Reliquias del curso</span>
                  <Trophy className="w-4 h-4 text-amber-700" />
                </div>
                <p className="text-2xl font-bold text-stone-900 tabular-nums">
                  {totalUnlockedSlots}/{totalPossibleSlots}
                </p>
                <p className="text-xs text-stone-500 tabular-nums">
                  {Math.round((totalUnlockedSlots / totalPossibleSlots) * 100)}% desbloqueadas en total
                </p>
              </div>
              <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-1">
                <div className="flex items-center justify-between text-xs text-stone-500">
                  <span>Promedio de fragmentos</span>
                  <Sparkles className="w-4 h-4 text-indigo-700" />
                </div>
                <p className="text-2xl font-bold text-stone-900 tabular-nums">
                  {avgFragsPerStudent}/{TOTAL_FRAGMENTS_ALL_CHAPTERS}
                </p>
                <p className="text-xs text-stone-500">Por estudiante activo</p>
              </div>
              <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-1">
                <div className="flex items-center justify-between text-xs text-stone-500">
                  <span>Líder del curso</span>
                  <Award className="w-4 h-4 text-emerald-700" />
                </div>
                <p className="text-lg font-bold text-stone-900 truncate">
                  {studentRelicRanking[0]?.student.name ?? 'Sin registros'}
                </p>
                <p className="text-xs text-stone-500 tabular-nums">
                  {studentRelicRanking[0]
                    ? `${studentRelicRanking[0].relics} reliquias · ${studentRelicRanking[0].frags} fragmentos`
                    : '—'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-7 bg-white border border-stone-200 rounded-2xl p-5 space-y-2">
                <h3 className="text-sm font-bold text-stone-900">
                  Fragmentos reunidos por unidad (U3–U6)
                </h3>
                <div className="h-52 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={unitRelicStats.map((ur) => ({
                        name: `Unidad ${ur.unit.number}`,
                        reunidos: ur.collectedFrags,
                        meta: ur.maxFrags,
                      }))}
                      margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
                      <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#57534E' }} />
                      <YAxis tick={{ fontSize: 11, fill: '#57534E' }} />
                      <Tooltip
                        contentStyle={{ fontSize: '12px', borderRadius: '10px', borderColor: '#E7E5E4' }}
                      />
                      <Legend wrapperStyle={{ fontSize: '11px' }} />
                      <Bar dataKey="reunidos" name="Reunidos" fill="#B45309" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="meta" name="Meta total" fill="#E7E5E4" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="lg:col-span-5 bg-white border border-stone-200 rounded-2xl p-5 space-y-2">
                <h3 className="text-sm font-bold text-stone-900">
                  Proporción global de fragmentos
                </h3>
                <div className="h-52 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={[
                          { name: 'Reunidos', value: cohortMetrics.totalFragments },
                          {
                            name: 'Pendientes',
                            value: Math.max(0, cohortMetrics.maxPossibleFrags - cohortMetrics.totalFragments),
                          },
                        ]}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={42}
                        outerRadius={68}
                        paddingAngle={2}
                      >
                        <Cell fill="#047857" />
                        <Cell fill="#E7E5E4" />
                      </Pie>
                      <Tooltip
                        contentStyle={{ fontSize: '12px', borderRadius: '10px', borderColor: '#E7E5E4' }}
                      />
                      <Legend wrapperStyle={{ fontSize: '11px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-4 bg-white border border-stone-200 rounded-2xl p-5 space-y-4">
                <h3 className="text-sm font-bold text-stone-900">Ranking de reliquias por estudiante</h3>
                <div className="space-y-3">
                  {studentRelicRanking.map((row, idx) => (
                    <div
                      key={row.student.id}
                      className="flex items-center justify-between gap-3 pb-3 border-b border-stone-100 last:border-b-0 last:pb-0"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="font-mono text-xs font-bold text-stone-400 w-5 shrink-0 tabular-nums">
                          #{idx + 1}
                        </span>
                        <CharacterAvatar characterId={row.student.avatarCharacter} size="sm" />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-stone-900 truncate">
                            {row.student.name}
                          </p>
                          <p className="text-[11px] text-stone-500">{row.student.parallel}</p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-mono text-xs font-bold text-amber-800 tabular-nums">
                          {row.relics}/{CHAPTER_RELICS.length}
                        </p>
                        <p className="font-mono text-[10px] text-stone-500 tabular-nums">
                          {row.frags} frag. ({row.pct}%)
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-8 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-stone-200 rounded-2xl px-4 py-3">
                  <h3 className="text-sm font-bold text-stone-900">
                    Avance por reliquia ({visibleRelics.length})
                  </h3>
                  <div className="inline-flex p-1 bg-[#F3F1EC] rounded-xl border border-stone-200">
                    <button
                      type="button"
                      onClick={() => setRelicUnitFilter('all')}
                      className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg cursor-pointer ${
                        relicUnitFilter === 'all'
                          ? 'bg-white text-stone-900 shadow-sm'
                          : 'text-stone-600'
                      }`}
                    >
                      Todas
                    </button>
                    {UNITS.map((u) => (
                      <button
                        key={u.id}
                        type="button"
                        onClick={() => setRelicUnitFilter(u.id)}
                        className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg cursor-pointer ${
                          relicUnitFilter === u.id
                            ? 'bg-white text-stone-900 shadow-sm'
                            : 'text-stone-600'
                        }`}
                      >
                        U{u.number}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                  {visibleRelics.map((relic) => {
                    const unlockedCount = students.filter((st) =>
                      (st.unlockedRelics ?? []).includes(relic.storyId)
                    ).length;
                    const avgFrags = Math.round(
                      students.reduce(
                        (s, st) => s + ((st.relicFragments ?? {})[relic.storyId]?.length ?? 0),
                        0
                      ) / Math.max(1, students.length)
                    );
                    const pct = Math.round((avgFrags / FRAGMENTS_PER_RELIC) * 100);
                    return (
                      <article
                        key={relic.storyId}
                        className="bg-white border border-stone-200 rounded-2xl p-4 space-y-3"
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-14 h-14 rounded-xl border border-stone-200 flex items-center justify-center shrink-0 overflow-hidden ${relic.softBg}`}>
                            <RelicArtwork relic={relic} fragments={Array.from({ length: avgFrags }, (_, i) => i)} size="sm" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-[10px] font-bold uppercase tracking-wide text-amber-800">
                              Unidad {relic.unitId.replace('u', '')}
                            </p>
                            <h4 className="text-sm font-bold text-stone-900 truncate">
                              {relic.relicName}
                            </h4>
                            <p className="text-[11px] text-stone-500 truncate">{relic.subtitle}</p>
                          </div>
                        </div>

                        <div className="w-full h-2 bg-[#F3F1EC] rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{ width: `${pct}%`, backgroundColor: relic.accentHex }}
                          />
                        </div>

                        <div className="flex items-center justify-between text-[11px] text-stone-600 tabular-nums">
                          <span>
                            Desbloqueada: <strong className="text-stone-900">{unlockedCount}/{students.length}</strong>
                          </span>
                          <span className="font-mono font-semibold">
                            {avgFrags}/{FRAGMENTS_PER_RELIC} frag.
                          </span>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {activeTab === 'curriculum' && (() => {
        const u3CustomSet = new Set([
          'u3-agri-1',
          'u3-agri-2',
          'u3-agri-3',
          'u3-agri-4',
          'u3-agri-5',
          'u3-trans-1',
          'u3-trans-2',
          'u3-trans-3',
          'u3-trans-4',
          'u3-trans-5',
          ...Object.keys(UNIT3_REST_SCENE_CONFIGS),
        ]);
        const filteredStories = stories.filter(
          (st) => curriculumUnitFilter === 'all' || st.unitId === curriculumUnitFilter
        );
        const totalCustomVideoScenes = stories.reduce(
          (sum, st) =>
            sum +
            st.scenes.filter((sc) => Boolean(sceneVideoOverrides[sc.id]?.customVideoUrl?.trim()))
              .length,
          0
        );

        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white border border-stone-200 rounded-2xl p-4 space-y-1">
                <div className="flex items-center justify-between text-xs text-stone-500">
                  <span>Temas del año</span>
                  <BookOpen className="w-4 h-4 text-amber-800" />
                </div>
                <p className="text-2xl font-bold text-stone-900 tabular-nums">
                  {stories.length}
                </p>
                <p className="text-[11px] text-stone-500">4 unidades · 18 semanas sugeridas</p>
              </div>
              <div className="bg-white border border-stone-200 rounded-2xl p-4 space-y-1">
                <div className="flex items-center justify-between text-xs text-stone-500">
                  <span>Escenas multimedia</span>
                  <Film className="w-4 h-4 text-sky-700" />
                </div>
                <p className="text-2xl font-bold text-stone-900 tabular-nums">
                  {totalSceneCount}
                </p>
                <p className="text-[11px] text-stone-500 tabular-nums">
                  {totalCustomVideoScenes} con video propio
                </p>
              </div>
              <div className="bg-white border border-stone-200 rounded-2xl p-4 space-y-1">
                <div className="flex items-center justify-between text-xs text-stone-500">
                  <span>Conceptos ilustrados</span>
                  <Sparkles className="w-4 h-4 text-indigo-700" />
                </div>
                <p className="text-2xl font-bold text-stone-900 tabular-nums">
                  {totalConceptSummary.covered}/{totalConceptSummary.total}
                </p>
                <p className="text-[11px] text-stone-500 tabular-nums">
                  {totalConceptSummary.pending} pendientes
                </p>
              </div>
              <div className="bg-white border border-stone-200 rounded-2xl p-4 space-y-1">
                <div className="flex items-center justify-between text-xs text-stone-500">
                  <span>Glosario ilustrado</span>
                  <BarChart3 className="w-4 h-4 text-emerald-700" />
                </div>
                <p className="text-2xl font-bold text-stone-900 tabular-nums">
                  {glossaryCoverage.illustratedTerms}/{glossaryCoverage.totalTerms}
                </p>
                <p className="text-[11px] text-stone-500">Referencias visuales listas</p>
              </div>
            </div>

            <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden">
              <div className="px-5 py-4 border-b border-stone-200 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-stone-900">
                    Planificación curricular y estado de recursos
                  </h3>
                  <p className="text-xs text-stone-600 mt-0.5">
                    Cobertura de lectura, juego temático, código DCD y formato de video por capítulo.
                  </p>
                </div>
                <div className="inline-flex p-1 bg-[#F3F1EC] rounded-xl border border-stone-200">
                  <button
                    type="button"
                    onClick={() => setCurriculumUnitFilter('all')}
                    className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg cursor-pointer ${
                      curriculumUnitFilter === 'all'
                        ? 'bg-white text-stone-900 shadow-sm'
                        : 'text-stone-600'
                    }`}
                  >
                    Todas
                  </button>
                  {UNITS.map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => setCurriculumUnitFilter(u.id)}
                      className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg cursor-pointer ${
                        curriculumUnitFilter === u.id
                          ? 'bg-white text-stone-900 shadow-sm'
                          : 'text-stone-600'
                      }`}
                    >
                      U{u.number}
                    </button>
                  ))}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-[#FAF9F6] border-b border-stone-200 text-[11px] uppercase tracking-wider text-stone-500">
                      <th className="py-3 px-4 font-semibold">Sem.</th>
                      <th className="py-3 px-4 font-semibold">Unidad / Tema</th>
                      <th className="py-3 px-4 font-semibold">Páginas</th>
                      <th className="py-3 px-4 font-semibold">DCD</th>
                      <th className="py-3 px-4 font-semibold">Video</th>
                      <th className="py-3 px-4 font-semibold text-right">Lectura</th>
                      <th className="py-3 px-4 font-semibold text-right">Juego</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {filteredStories.map((st) => {
                      const weekNum = stories.findIndex((x) => x.id === st.id) + 1;
                      const readCount = students.filter((stud) =>
                        stud.completedStoryIds.includes(st.id)
                      ).length;
                      const readPct = Math.round(
                        (readCount / Math.max(1, students.length)) * 100
                      );
                      const topicGame = TOPIC_GAMES.find((tg) => tg.storyId === st.id);
                      const gameAttempts = topicGame
                        ? students.flatMap((stud) =>
                            stud.gameResults.filter((gr) => gr.gameId === topicGame.id)
                          )
                        : [];
                      const gameAvg =
                        gameAttempts.length > 0
                          ? Math.round(
                              gameAttempts.reduce(
                                (s, r) => s + (r.score / Math.max(1, r.total)) * 100,
                                0
                              ) / gameAttempts.length
                            )
                          : null;
                      const customVideos = st.scenes.filter((sc) =>
                        Boolean(sceneVideoOverrides[sc.id]?.customVideoUrl?.trim())
                      ).length;
                      const isU3Story = st.scenes.some((sc) => u3CustomSet.has(sc.id));
                      const videoStatus =
                        customVideos > 0
                          ? `${customVideos}/${st.scenes.length} propio`
                          : isU3Story
                          ? 'Animado U3'
                          : 'Video narrado';

                      return (
                        <tr key={st.id} className="hover:bg-stone-50/70">
                          <td className="py-3 px-4 font-mono text-xs font-bold text-amber-800 whitespace-nowrap tabular-nums">
                            S{weekNum}
                          </td>
                          <td className="py-3 px-4 min-w-[240px]">
                            <p className="text-[11px] font-semibold text-stone-500">
                              Unidad {st.unitId.replace('u', '')} · {SECTION_LABELS[st.sectionId]}
                            </p>
                            <p className="font-semibold text-stone-900">{st.title}</p>
                          </td>
                          <td className="py-3 px-4 font-mono text-xs text-stone-600 whitespace-nowrap tabular-nums">
                            {st.pages}
                          </td>
                          <td className="py-3 px-4 font-mono text-[11px] text-stone-600 whitespace-nowrap">
                            {st.dcd}
                          </td>
                          <td className="py-3 px-4 text-xs text-stone-700 whitespace-nowrap">
                            <span className="inline-flex items-center gap-1.5">
                              <Film className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                              <span>{videoStatus}</span>
                            </span>
                            <span className="block text-[10px] text-stone-400 tabular-nums">
                              {st.scenes.length} escenas
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-xs font-bold tabular-nums whitespace-nowrap">
                            <span className={readPct >= 60 ? 'text-emerald-800' : 'text-amber-800'}>
                              {readPct}%
                            </span>
                            <span className="block text-[10px] font-normal text-stone-400">
                              {readCount}/{students.length} est.
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-xs font-bold tabular-nums whitespace-nowrap">
                            {gameAvg !== null ? (
                              <span
                                className={
                                  gameAvg >= 75 ? 'text-emerald-800' : 'text-amber-800'
                                }
                              >
                                {gameAvg}%
                              </span>
                            ) : (
                              <span className="text-stone-400">—</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Hoja de ruta y calendario escolar (movido desde el perfil del estudiante) */}
            <div className="pt-2">
              <div className="mb-3">
                <h3 className="text-lg font-bold text-stone-900">
                  Hoja de ruta y calendario del año escolar
                </h3>
                <p className="text-xs text-stone-600 mt-0.5">
                  Organización semanal de las 18 lecciones, estados de avance y acceso directo a cada historia.
                </p>
              </div>
              <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden">
                <CurriculumMapView
                  stories={stories}
                  completedIds={
                    students.find((st) => st.id === activeStudentId)?.completedStoryIds ?? []
                  }
                  gameResults={
                    students.find((st) => st.id === activeStudentId)?.gameResults ?? []
                  }
                  onOpenStory={(st) => onOpenStory?.(st)}
                />
              </div>
            </div>
          </div>
        );
      })()}

      {activeTab === 'feedback' && (() => {
        const formatLabels: Record<FavoriteStudyFormat, string> = {
          video: 'Videos narrados',
          historia: 'Historias ilustradas',
          juego: 'Juegos interactivos',
          glosario: 'Glosario visual',
        };

        const allSurveys = students.flatMap((st) =>
          (st.surveys ?? []).map((sv) => ({ ...sv, studentName: st.name, parallel: st.parallel }))
        );
        const filteredSurveys = allSurveys.filter(
          (sv) => feedbackUnitFilter === 'all' || sv.unitId === feedbackUnitFilter
        );

        const allSheets = students.flatMap((st) =>
          (st.studySheets ?? []).map((sh) => ({ ...sh, studentName: st.name, parallel: st.parallel }))
        );
        const filteredSheets = allSheets.filter(
          (sh) => feedbackUnitFilter === 'all' || sh.unitId === feedbackUnitFilter
        );

        const avgRating = (vals: number[]) =>
          vals.length > 0 ? (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1) : '—';

        const formatCounts: Record<FavoriteStudyFormat, number> = {
          video: 0,
          historia: 0,
          juego: 0,
          glosario: 0,
        };
        filteredSurveys.forEach((sv) => {
          formatCounts[sv.favoriteFormat] += 1;
        });

        const studentMeters = students.map((st) => {
          const readPct = Math.round(
            (st.completedStoryIds.length / Math.max(1, stories.length)) * 100
          );
          const quizPct = computeStudentQuizAccuracy(st);
          const gamePct = computeStudentGameAccuracy(st);
          const frags = Object.values(st.relicFragments ?? {}).reduce(
            (s, arr) => s + Math.min(FRAGMENTS_PER_RELIC, arr.length),
            0
          );
          const relicPct = Math.round(
            (frags / Math.max(1, CHAPTER_RELICS.length * FRAGMENTS_PER_RELIC)) * 100
          );
          const weights: Array<{ v: number; w: number }> = [
            { v: readPct, w: 0.35 },
            { v: relicPct, w: 0.2 },
          ];
          if (quizPct !== null) weights.push({ v: quizPct, w: 0.25 });
          if (gamePct !== null) weights.push({ v: gamePct, w: 0.2 });
          const ws = weights.reduce((a, b) => a + b.w, 0);
          const globalIdx = Math.round(weights.reduce((a, b) => a + b.v * (b.w / ws), 0));

          const evaluated = [
            ...st.quizAttempts.map((q) => ({ ts: q.timestamp, pct: q.correct ? 100 : 0 })),
            ...st.gameResults.map((g) => ({
              ts: g.timestamp,
              pct: Math.round((g.score / Math.max(1, g.total)) * 100),
            })),
          ].sort((a, b) => new Date(a.ts).getTime() - new Date(b.ts).getTime());

          let delta: number | null = null;
          if (evaluated.length >= 2) {
            const mid = Math.floor(evaluated.length / 2);
            const h1 = evaluated.slice(0, mid);
            const h2 = evaluated.slice(mid);
            delta = Math.round(
              h2.reduce((a, b) => a + b.pct, 0) / h2.length -
                h1.reduce((a, b) => a + b.pct, 0) / h1.length
            );
          }

          return {
            student: st,
            globalIdx,
            delta,
            surveyCount: (st.surveys ?? []).length,
            sheetCount: (st.studySheets ?? []).length,
          };
        });

        const avgGlobalIdx = Math.round(
          studentMeters.reduce((s, m) => s + m.globalIdx, 0) / Math.max(1, studentMeters.length)
        );
        const deltasWithVal = studentMeters.filter((m) => m.delta !== null);
        const avgDelta =
          deltasWithVal.length > 0
            ? Math.round(
                deltasWithVal.reduce((s, m) => s + (m.delta ?? 0), 0) / deltasWithVal.length
              )
            : null;

        const handleDownloadSheets = () => {
          const lines = [
            '# Reporte de Encuestas y Fichas de Estudio — 5.º EGB',
            `Fecha: ${new Date().toLocaleDateString('es-EC')}`,
            `Índice global promedio: ${avgGlobalIdx}/100`,
            `Encuestas registradas: ${filteredSurveys.length}`,
            `Fichas de mejora registradas: ${filteredSheets.length}`,
            '',
            '## Fichas de autoevaluación',
            ...filteredSheets.map(
              (sh) =>
                `- **${sh.studentName} (${sh.parallel}) · U${sh.unitId.replace('u', '')}**: Fortaleza: ${sh.strength} | Por mejorar: ${sh.toImprove} | Acción: ${sh.nextAction}`
            ),
            '',
            '## Comentarios de encuestas',
            ...filteredSurveys.map(
              (sv) =>
                `- **${sv.studentName} (${sv.parallel})**: Disfrute ${sv.enjoymentRating}/5 · Claridad ${sv.clarityRating}/5 · Confianza ${sv.confidenceLevel}/5 · Favorito: ${formatLabels[sv.favoriteFormat]} · Nota: ${sv.improvementNote || '—'}`
            ),
          ];
          downloadTextFile(
            'reporte-encuestas-fichas-5egb.md',
            lines.join('\n'),
            'text/markdown;charset=utf-8'
          );
        };

        return (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-stone-200 rounded-2xl px-5 py-4">
              <div>
                <h3 className="text-base font-bold text-stone-900">
                  Medidores de resultado, encuestas y fichas del curso
                </h3>
                <p className="text-xs text-stone-600 mt-0.5">
                  Revisa la tendencia de mejora, la percepción de los estudiantes y sus metas personales.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex p-1 bg-[#F3F1EC] rounded-xl border border-stone-200">
                  <button
                    type="button"
                    onClick={() => setFeedbackUnitFilter('all')}
                    className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg cursor-pointer ${
                      feedbackUnitFilter === 'all'
                        ? 'bg-white text-stone-900 shadow-sm'
                        : 'text-stone-600'
                    }`}
                  >
                    Todas
                  </button>
                  {UNITS.map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => setFeedbackUnitFilter(u.id)}
                      className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg cursor-pointer ${
                        feedbackUnitFilter === u.id
                          ? 'bg-white text-stone-900 shadow-sm'
                          : 'text-stone-600'
                      }`}
                    >
                      U{u.number}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={handleDownloadSheets}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border border-stone-200 bg-white text-stone-800 hover:border-amber-700 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Reporte (.md)</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white border border-stone-200 rounded-2xl p-4 space-y-1">
                <div className="flex items-center justify-between text-xs text-stone-500">
                  <span>Índice global del curso</span>
                  <Gauge className="w-4 h-4 text-amber-800" />
                </div>
                <p className="text-2xl font-bold font-mono text-stone-900 tabular-nums">
                  {avgGlobalIdx}/100
                </p>
                <p className="text-[11px] text-stone-500">Lectura, retos y reliquias</p>
              </div>

              <div className="bg-white border border-stone-200 rounded-2xl p-4 space-y-1">
                <div className="flex items-center justify-between text-xs text-stone-500">
                  <span>Mejora promedio</span>
                  <TrendingUp className="w-4 h-4 text-emerald-700" />
                </div>
                <p
                  className={`text-2xl font-bold font-mono tabular-nums ${
                    avgDelta === null
                      ? 'text-stone-400'
                      : avgDelta >= 0
                      ? 'text-emerald-700'
                      : 'text-amber-700'
                  }`}
                >
                  {avgDelta === null ? '—' : `${avgDelta >= 0 ? '+' : ''}${avgDelta}%`}
                </p>
                <p className="text-[11px] text-stone-500">
                  Entre intentos iniciales y recientes
                </p>
              </div>

              <div className="bg-white border border-stone-200 rounded-2xl p-4 space-y-1">
                <div className="flex items-center justify-between text-xs text-stone-500">
                  <span>Satisfacción (encuestas)</span>
                  <Star className="w-4 h-4 text-amber-600" />
                </div>
                <p className="text-2xl font-bold font-mono text-stone-900 tabular-nums">
                  {avgRating(filteredSurveys.map((sv) => sv.enjoymentRating))}/5
                </p>
                <p className="text-[11px] text-stone-500 tabular-nums">
                  Claridad: {avgRating(filteredSurveys.map((sv) => sv.clarityRating))}/5 · Confianza:{' '}
                  {avgRating(filteredSurveys.map((sv) => sv.confidenceLevel))}/5
                </p>
              </div>

              <div className="bg-white border border-stone-200 rounded-2xl p-4 space-y-1">
                <div className="flex items-center justify-between text-xs text-stone-500">
                  <span>Fichas y encuestas</span>
                  <FileText className="w-4 h-4 text-sky-700" />
                </div>
                <p className="text-2xl font-bold font-mono text-stone-900 tabular-nums">
                  {filteredSheets.length} / {filteredSurveys.length}
                </p>
                <p className="text-[11px] text-stone-500">Fichas guardadas / Encuestas</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 bg-white border border-stone-200 rounded-2xl p-5 space-y-4">
                <h4 className="text-sm font-bold text-stone-900">
                  Formato favorito según encuestas
                </h4>
                <div className="h-48 w-full">
                  {filteredSurveys.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={(Object.keys(formatLabels) as FavoriteStudyFormat[])
                            .map((k) => ({ name: formatLabels[k], value: formatCounts[k] }))
                            .filter((x) => x.value > 0)}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={38}
                          outerRadius={62}
                          paddingAngle={2}
                        >
                          {(Object.keys(formatLabels) as FavoriteStudyFormat[]).map((k, idx) => (
                            <Cell key={k} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{ fontSize: '12px', borderRadius: '10px', borderColor: '#E7E5E4' }}
                        />
                        <Legend wrapperStyle={{ fontSize: '11px' }} />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <p className="text-xs text-stone-500 py-14 text-center">
                      Aún no hay respuestas de encuestas.
                    </p>
                  )}
                </div>

                <div className="pt-2 space-y-1.5">
                  <h4 className="text-xs font-bold text-stone-700 uppercase tracking-wide">
                    Promedios de valoración (sobre 5)
                  </h4>
                  <div className="h-36 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={[
                          {
                            name: 'Disfrute',
                            promedio:
                              filteredSurveys.length > 0
                                ? Number(
                                    (
                                      filteredSurveys.reduce((s, sv) => s + sv.enjoymentRating, 0) /
                                      filteredSurveys.length
                                    ).toFixed(1)
                                  )
                                : 0,
                          },
                          {
                            name: 'Claridad',
                            promedio:
                              filteredSurveys.length > 0
                                ? Number(
                                    (
                                      filteredSurveys.reduce((s, sv) => s + sv.clarityRating, 0) /
                                      filteredSurveys.length
                                    ).toFixed(1)
                                  )
                                : 0,
                          },
                          {
                            name: 'Confianza',
                            promedio:
                              filteredSurveys.length > 0
                                ? Number(
                                    (
                                      filteredSurveys.reduce((s, sv) => s + sv.confidenceLevel, 0) /
                                      filteredSurveys.length
                                    ).toFixed(1)
                                  )
                                : 0,
                          },
                        ]}
                        margin={{ top: 6, right: 8, left: -24, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
                        <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#57534E' }} />
                        <YAxis domain={[0, 5]} tick={{ fontSize: 10, fill: '#57534E' }} />
                        <Tooltip
                          contentStyle={{ fontSize: '12px', borderRadius: '10px', borderColor: '#E7E5E4' }}
                        />
                        <Bar dataKey="promedio" fill="#D97706" radius={[4, 4, 0, 0]} maxBarSize={42} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="pt-4 border-t border-stone-100 space-y-2">
                  <h4 className="text-xs font-bold text-stone-800 uppercase tracking-wide">
                    Semáforo por estudiante
                  </h4>
                  <div className="space-y-2">
                    {studentMeters.map((m) => (
                      <div
                        key={m.student.id}
                        className="flex items-center justify-between gap-2 text-xs py-1.5 border-b border-stone-100 last:border-0"
                      >
                        <div className="min-w-0">
                          <p className="font-semibold text-stone-900 truncate">{m.student.name}</p>
                          <p className="text-[10px] text-stone-500 tabular-nums">
                            {m.surveyCount} enc. · {m.sheetCount} fichas
                          </p>
                        </div>
                        <div className="text-right shrink-0 font-mono tabular-nums">
                          <span className="font-bold text-stone-900">{m.globalIdx}/100</span>
                          {m.delta !== null && (
                            <span
                              className={`block text-[10px] font-semibold ${
                                m.delta >= 0 ? 'text-emerald-700' : 'text-amber-700'
                              }`}
                            >
                              {m.delta >= 0 ? `+${m.delta}%` : `${m.delta}%`}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 space-y-6">
                <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-3">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-amber-800" />
                    <h4 className="text-sm font-bold text-stone-900">
                      Respuestas y sugerencias de mejora ({filteredSurveys.length})
                    </h4>
                  </div>
                  {filteredSurveys.length === 0 ? (
                    <p className="text-xs text-stone-500 py-4 text-center">
                      Aún no hay encuestas registradas. Los estudiantes pueden enviarlas desde «Mi progreso».
                    </p>
                  ) : (
                    <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                      {filteredSurveys.map((sv) => (
                        <article
                          key={sv.id}
                          className="rounded-xl border border-stone-200 bg-[#FAF9F6] p-3 text-xs space-y-1.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-bold text-stone-900">
                              {sv.studentName}{' '}
                              <span className="font-normal text-stone-500">({sv.parallel})</span>
                            </span>
                            <span className="font-mono text-[10px] text-amber-800 font-semibold tabular-nums">
                              Disfrute {sv.enjoymentRating}/5 · Claridad {sv.clarityRating}/5 · Confianza {sv.confidenceLevel}/5
                            </span>
                          </div>
                          <p className="text-[11px] text-stone-500">
                            {sv.unitId === 'all' ? 'General' : `Unidad ${sv.unitId.replace('u', '')}`} · Prefiere{' '}
                            <strong>{formatLabels[sv.favoriteFormat]}</strong>
                          </p>
                          {sv.improvementNote && (
                            <p className="text-stone-800 bg-white border border-stone-200 rounded-lg px-2.5 py-1.5">
                              {sv.improvementNote}
                            </p>
                          )}
                        </article>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-3">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-amber-800" />
                    <h4 className="text-sm font-bold text-stone-900">
                      Fichas de estudio y metas ({filteredSheets.length})
                    </h4>
                  </div>
                  {filteredSheets.length === 0 ? (
                    <p className="text-xs text-stone-500 py-4 text-center">
                      Aún no hay fichas guardadas. Los estudiantes pueden crear sus fichas de autoevaluación en «Mi progreso».
                    </p>
                  ) : (
                    <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                      {filteredSheets.map((sh) => (
                        <article
                          key={sh.id}
                          className="rounded-xl border border-stone-200 bg-[#FAF9F6] p-3 text-xs space-y-1"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-stone-900">
                              {sh.studentName}{' '}
                              <span className="font-normal text-stone-500">
                                · Unidad {sh.unitId.replace('u', '')}
                              </span>
                            </span>
                            <span className="font-mono text-[10px] text-stone-500">
                              {formatShortDate(sh.createdAt)}
                            </span>
                          </div>
                          <p className="text-stone-800">
                            <strong>Fortaleza:</strong> {sh.strength}
                          </p>
                          <p className="text-stone-700">
                            <strong>Meta de mejora:</strong> {sh.toImprove}
                          </p>
                          <p className="text-stone-700">
                            <strong>Próximo paso:</strong> {sh.nextAction}
                          </p>
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })()}
        </>
      )}
    </section>
  );
};
