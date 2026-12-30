import React, { useMemo, useState } from 'react';
import {
  Activity,
  Award,
  BookOpen,
  Box,
  ClipboardCheck,
  Compass,
  Gamepad2,
  Image as ImageIcon,
  Layers,
  MessageSquare,
  RefreshCw,
  Sparkles,
  Trophy,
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
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  computeConceptCoverageByUnit,
  computeGlossaryCoverage,
} from '../data/contentCoverage';
import { SECTION_LABELS, UNITS } from '../data/curriculum';
import {
  CHAPTER_RELICS,
  FRAGMENTS_PER_RELIC,
  TOTAL_FRAGMENTS_ALL_CHAPTERS,
} from '../data/relicsData';
import {
  BASE_ATLAS_ENTRIES,
  BaseAtlasKind,
} from '../data/timelineAtlasBaseData';
import { TOPIC_GAMES } from '../data/topicGamesData';
import { SectionId, TopicStory } from '../types/curriculum';
import {
  CustomGame,
  FavoriteStudyFormat,
  ProgressEventType,
  SceneVideoOverride,
  StudentProfile,
} from '../types/studio';
import {
  getTotalCustomImagesCount,
  loadCustomMap3DImages,
} from '../utils/atlasCustomImages';
import { loadAtlasScene3DStore } from '../utils/atlasScene3DStore';
import {
  computeStudentGameAccuracy,
  computeStudentQuizAccuracy,
} from '../utils/studioStore';
import type { TeacherTab } from './TeacherDashboardView';

const PALETTE = {
  amber: '#B45309',
  amberLight: '#D97706',
  emerald: '#047857',
  sky: '#0369A1',
  violet: '#7C3AED',
  rose: '#BE123C',
  stone: '#57534E',
};

const PIE_COLORS = [
  PALETTE.amber,
  PALETTE.emerald,
  PALETTE.sky,
  PALETTE.violet,
  PALETTE.rose,
  PALETTE.amberLight,
];

const DAILY_STORAGE_KEY = 'relatos-docente';

type AttendanceStatus = 'Presente' | 'Atraso' | 'Falta' | 'Justificada';

interface DailyRecord {
  id: string;
  [key: string]: string;
}

interface TeacherDailyStoreSnapshot {
  asistencia?: Record<string, Record<string, AttendanceStatus>>;
  notas?: DailyRecord[];
  tareas?: DailyRecord[];
  observaciones?: DailyRecord[];
  planificacion?: DailyRecord[];
  comunicados?: DailyRecord[];
  salida?: DailyRecord[];
}

function loadDailyStoreSnapshot(): TeacherDailyStoreSnapshot {
  try {
    const raw = window.localStorage.getItem(DAILY_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function eventTypeLabel(type: ProgressEventType): string {
  switch (type) {
    case 'story_completed':
      return 'Historias completadas';
    case 'scene_read':
      return 'Escenas leídas';
    case 'quiz_answered':
      return 'Cuestionarios';
    case 'game_completed':
      return 'Juegos y retos';
  }
}

function favoriteFormatLabel(fmt: FavoriteStudyFormat): string {
  switch (fmt) {
    case 'video':
      return 'Video';
    case 'historia':
      return 'Historia';
    case 'juego':
      return 'Juego';
    case 'glosario':
      return 'Glosario';
  }
}

function atlasKindLabel(kind: BaseAtlasKind): string {
  switch (kind) {
    case 'principal':
      return 'Principal';
    case 'cultura':
      return 'Cultura';
    case 'pueblo':
      return 'Pueblo';
    case 'lugar':
      return 'Lugar';
    case 'area-protegida':
      return 'Área protegida';
    case 'hito':
      return 'Hito';
  }
}

interface ChartCardProps {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
  children: React.ReactNode;
  className?: string;
}

const ChartCard: React.FC<ChartCardProps> = ({
  title,
  subtitle,
  actionLabel,
  onAction,
  children,
  className = '',
}) => (
  <div
    className={`bg-white border border-stone-200 rounded-2xl p-5 flex flex-col gap-3 ${className}`}
  >
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h3 className="text-sm font-bold text-stone-900 leading-snug">{title}</h3>
        {subtitle && <p className="text-xs text-stone-500 mt-0.5">{subtitle}</p>}
      </div>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="text-[11px] font-semibold text-amber-800 hover:text-amber-900 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
        >
          {actionLabel} →
        </button>
      )}
    </div>
    {children}
  </div>
);

const EmptyChartState: React.FC<{ message: string }> = ({ message }) => (
  <div className="h-[220px] flex flex-col items-center justify-center text-center rounded-xl bg-[#FAF9F6] border border-dashed border-stone-200 px-6">
    <BarChartIconFallback />
    <p className="text-xs text-stone-500 mt-2 max-w-[260px]">{message}</p>
  </div>
);

const BarChartIconFallback: React.FC = () => (
  <div className="w-9 h-9 rounded-full bg-stone-100 flex items-center justify-center">
    <Activity className="w-4 h-4 text-stone-400" />
  </div>
);

interface TeacherExecutiveDashboardProps {
  students: StudentProfile[];
  stories: TopicStory[];
  games: CustomGame[];
  onChangeTab: (tab: TeacherTab) => void;
  conceptImageOverrides?: Record<string, string>;
  glossaryImageOverrides?: Record<string, string>;
  sceneVideoOverrides?: Record<string, SceneVideoOverride>;
}

export const TeacherExecutiveDashboard: React.FC<TeacherExecutiveDashboardProps> = ({
  students,
  stories,
  games,
  onChangeTab,
  conceptImageOverrides,
  glossaryImageOverrides,
  sceneVideoOverrides = {},
}) => {
  const [selectedParallel, setSelectedParallel] = useState<string>('all');
  const [refreshTick, setRefreshTick] = useState(0);

  const parallels = useMemo(
    () => Array.from(new Set(students.map((s) => s.parallel))).sort(),
    [students]
  );

  const scopedStudents = useMemo(
    () =>
      selectedParallel === 'all'
        ? students
        : students.filter((s) => s.parallel === selectedParallel),
    [students, selectedParallel]
  );

  const totalStoriesCount = Math.max(1, stories.length);

  // Snapshot localStorage stores (daily teacher tools, custom Atlas images, saved 3D scenes)
  const localSnapshots = useMemo(() => {
    void refreshTick;
    const daily = loadDailyStoreSnapshot();
    const customImgStore = loadCustomMap3DImages();
    const totalImages = getTotalCustomImagesCount(customImgStore);
    const scene3DStore = loadAtlasScene3DStore();
    const scene3DEntries = Object.values(scene3DStore);
    return {
      daily,
      totalImages,
      customUserUploads: Object.values(customImgStore).reduce(
        (sum, arr) => sum + (Array.isArray(arr) ? arr.length : 0),
        0
      ),
      savedScenes3DCount: scene3DEntries.length,
      scenesFromImagesCount: scene3DEntries.filter((s) => s.generatedFromImages).length,
    };
  }, [refreshTick]);

  // Core KPI summary
  const kpis = useMemo(() => {
    const count = Math.max(1, scopedStudents.length);
    const avgStoriesPct =
      scopedStudents.length > 0
        ? Math.round(
            scopedStudents.reduce(
              (acc, st) => acc + (st.completedStoryIds.length / totalStoriesCount) * 100,
              0
            ) / count
          )
        : 0;

    const quizAccs = scopedStudents
      .map((s) => computeStudentQuizAccuracy(s))
      .filter((x): x is number => x !== null);
    const gameAccs = scopedStudents
      .map((s) => computeStudentGameAccuracy(s))
      .filter((x): x is number => x !== null);
    const combinedAccs = [...quizAccs, ...gameAccs];
    const avgAccuracy =
      combinedAccs.length > 0
        ? Math.round(combinedAccs.reduce((a, b) => a + b, 0) / combinedAccs.length)
        : 0;

    const totalEvents = scopedStudents.reduce((acc, s) => acc + s.history.length, 0);
    const totalGamesPlayed = scopedStudents.reduce((acc, s) => acc + s.gameResults.length, 0);
    const uniqueGamesPlayed = new Set(
      scopedStudents.flatMap((s) => s.gameResults.map((r) => r.gameId))
    ).size;

    const totalRelicsUnlocked = scopedStudents.reduce(
      (acc, s) => acc + (s.unlockedRelics ?? []).length,
      0
    );
    const totalFragments = scopedStudents.reduce(
      (acc, s) =>
        acc +
        Object.values(s.relicFragments ?? {}).reduce(
          (sum, arr) => sum + Math.min(FRAGMENTS_PER_RELIC, arr.length),
          0
        ),
      0
    );
    const maxFragments = Math.max(1, scopedStudents.length * TOTAL_FRAGMENTS_ALL_CHAPTERS);
    const relicPct =
      scopedStudents.length > 0 ? Math.round((totalFragments / maxFragments) * 100) : 0;

    const totalSurveys = scopedStudents.reduce(
      (acc, s) => acc + (s.surveys?.length ?? 0),
      0
    );
    const totalStudySheets = scopedStudents.reduce(
      (acc, s) => acc + (s.studySheets?.length ?? 0),
      0
    );

    const d = localSnapshots.daily;
    const dailyTotalRecords =
      Object.values(d.asistencia ?? {}).reduce(
        (sum, dayMap) => sum + Object.keys(dayMap ?? {}).length,
        0
      ) +
      (d.notas?.length ?? 0) +
      (d.tareas?.length ?? 0) +
      (d.observaciones?.length ?? 0) +
      (d.planificacion?.length ?? 0) +
      (d.comunicados?.length ?? 0) +
      (d.salida?.length ?? 0);

    return {
      studentCount: scopedStudents.length,
      avgStoriesPct,
      avgAccuracy,
      totalEvents,
      totalGamesPlayed,
      uniqueGamesPlayed,
      totalRelicsUnlocked,
      totalFragments,
      relicPct,
      totalSurveys,
      totalStudySheets,
      dailyTotalRecords,
      quizAccsCount: quizAccs.length,
    };
  }, [scopedStudents, totalStoriesCount, localSnapshots.daily]);

  // 1. Mastery & accuracy per unit (U1-U6)
  const unitOverviewChart = useMemo(() => {
    return UNITS.map((unit) => {
      const unitStories = stories.filter((s) => s.unitId === unit.id);
      const totalSlots = Math.max(1, unitStories.length * Math.max(1, scopedStudents.length));
      const completedSlots = scopedStudents.reduce(
        (acc, st) =>
          acc + unitStories.filter((us) => st.completedStoryIds.includes(us.id)).length,
        0
      );
      const lecturaPct =
        scopedStudents.length > 0 ? Math.round((completedSlots / totalSlots) * 100) : 0;

      const quizAttempts = scopedStudents.flatMap((st) =>
        st.quizAttempts.filter((q) => q.unitId === unit.id)
      );
      const quizPct =
        quizAttempts.length > 0
          ? Math.round(
              (quizAttempts.filter((q) => q.correct).length / quizAttempts.length) * 100
            )
          : 0;

      const gameResults = scopedStudents.flatMap((st) =>
        st.gameResults.filter((g) => g.unitId === unit.id)
      );
      const juegoPct =
        gameResults.length > 0
          ? Math.round(
              gameResults.reduce((s, r) => s + (r.score / Math.max(1, r.total)) * 100, 0) /
                gameResults.length
            )
          : 0;

      return {
        name: `U${unit.number}`,
        fullTitle: unit.title,
        lectura: lecturaPct,
        cuestionarios: quizPct,
        juegos: juegoPct,
        intentosJuegos: gameResults.length,
      };
    });
  }, [scopedStudents, stories]);

  // 2. Chronological activity trend split by reading vs evaluations
  const activityTimelineChart = useMemo(() => {
    const allEvs = scopedStudents.flatMap((st) => st.history);
    const byDay = new Map<
      string,
      { label: string; lectura: number; evaluacion: number; total: number }
    >();
    const sorted = [...allEvs].sort((a, b) => a.timestamp.localeCompare(b.timestamp));
    for (const ev of sorted) {
      const d = new Date(ev.timestamp);
      if (Number.isNaN(d.getTime())) continue;
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('es-EC', { day: '2-digit', month: 'short' });
      const prev = byDay.get(key) ?? { label, lectura: 0, evaluacion: 0, total: 0 };
      if (ev.type === 'story_completed' || ev.type === 'scene_read') {
        prev.lectura += 1;
      } else {
        prev.evaluacion += 1;
      }
      prev.total += 1;
      byDay.set(key, prev);
    }
    return Array.from(byDay.values()).slice(-14);
  }, [scopedStudents]);

  // 3. Events distribution donut
  const eventsByTypeChart = useMemo(() => {
    const counts: Record<ProgressEventType, number> = {
      story_completed: 0,
      scene_read: 0,
      quiz_answered: 0,
      game_completed: 0,
    };
    for (const st of scopedStudents) {
      for (const ev of st.history) {
        counts[ev.type] = (counts[ev.type] ?? 0) + 1;
      }
    }
    return (Object.keys(counts) as ProgressEventType[])
      .map((type) => ({ name: eventTypeLabel(type), value: counts[type] }))
      .filter((x) => x.value > 0);
  }, [scopedStudents]);

  // 4. Student comparison bar chart (top 10 by reading + accuracy)
  const studentComparisonChart = useMemo(() => {
    return [...scopedStudents]
      .map((st) => {
        const lectura = Math.round((st.completedStoryIds.length / totalStoriesCount) * 100);
        const cuestionarios = computeStudentQuizAccuracy(st) ?? 0;
        const juegos = computeStudentGameAccuracy(st) ?? 0;
        return {
          name: st.name.split(' ')[0] || st.name,
          fullName: st.name,
          lectura,
          cuestionarios,
          juegos,
          rankScore: lectura + cuestionarios + juegos,
        };
      })
      .sort((a, b) => b.rankScore - a.rankScore)
      .slice(0, 10);
  }, [scopedStudents, totalStoriesCount]);

  // 5. Axis mastery (Historia, Espacio, Convivencia)
  const axisChart = useMemo(() => {
    const axes: SectionId[] = ['historia', 'espacio', 'convivencia'];
    return axes.map((sec) => {
      const secStories = stories.filter((s) => s.sectionId === sec);
      const totalSlots = Math.max(1, secStories.length * Math.max(1, scopedStudents.length));
      const completedSlots = scopedStudents.reduce(
        (acc, st) =>
          acc + secStories.filter((us) => st.completedStoryIds.includes(us.id)).length,
        0
      );
      return {
        name: SECTION_LABELS[sec],
        avance:
          scopedStudents.length > 0 ? Math.round((completedSlots / totalSlots) * 100) : 0,
        temas: secStories.length,
      };
    });
  }, [scopedStudents, stories]);

  // 6. Relics collection per unit
  const relicsByUnitChart = useMemo(() => {
    return UNITS.map((unit) => {
      const unitRelics = CHAPTER_RELICS.filter((r) => r.unitId === unit.id);
      const maxFrags = Math.max(
        1,
        unitRelics.length * FRAGMENTS_PER_RELIC * Math.max(1, scopedStudents.length)
      );
      const collected = scopedStudents.reduce(
        (sum, st) =>
          sum +
          unitRelics.reduce(
            (uSum, rel) =>
              uSum + Math.min(FRAGMENTS_PER_RELIC, st.relicFragments?.[rel.storyId]?.length ?? 0),
            0
          ),
        0
      );
      return {
        name: `U${unit.number}`,
        porcentaje:
          scopedStudents.length > 0 ? Math.round((collected / maxFrags) * 100) : 0,
        fragmentos: collected,
      };
    });
  }, [scopedStudents]);

  // 7. Games played & average per unit
  const gamesByUnitChart = useMemo(() => {
    return UNITS.map((unit) => {
      const results = scopedStudents.flatMap((st) =>
        st.gameResults.filter((gr) => gr.unitId === unit.id)
      );
      const avg =
        results.length > 0
          ? Math.round(
              results.reduce((s, r) => s + (r.score / Math.max(1, r.total)) * 100, 0) /
                results.length
            )
          : 0;
      return {
        name: `U${unit.number}`,
        partidas: results.length,
        promedio: avg,
      };
    });
  }, [scopedStudents]);

  // 8. Student surveys & favorite format
  const surveyAnalytics = useMemo(() => {
    const allSurveys = scopedStudents.flatMap((st) => st.surveys ?? []);
    const count = allSurveys.length;
    const avg = (fn: (s: (typeof allSurveys)[number]) => number) =>
      count > 0 ? Number((allSurveys.reduce((sum, s) => sum + fn(s), 0) / count).toFixed(2)) : 0;

    const ratingsChart =
      count > 0
        ? [
            { name: 'Disfrute', promedio: avg((s) => s.enjoymentRating), max: 5 },
            { name: 'Claridad', promedio: avg((s) => s.clarityRating), max: 5 },
            { name: 'Confianza', promedio: avg((s) => s.confidenceLevel), max: 5 },
          ]
        : [];

    const fmtCounts = new Map<FavoriteStudyFormat, number>();
    for (const s of allSurveys) {
      fmtCounts.set(s.favoriteFormat, (fmtCounts.get(s.favoriteFormat) ?? 0) + 1);
    }
    const formatChart = Array.from(fmtCounts.entries()).map(([fmt, value]) => ({
      name: favoriteFormatLabel(fmt),
      value,
    }));

    return { count, ratingsChart, formatChart };
  }, [scopedStudents]);

  // 9. Daily teacher tools stats (`relatos-docente`)
  const dailyAnalytics = useMemo(() => {
    const d = localSnapshots.daily;
    const attCounts: Record<AttendanceStatus, number> = {
      Presente: 0,
      Atraso: 0,
      Falta: 0,
      Justificada: 0,
    };
    const attDays = Object.keys(d.asistencia ?? {}).length;
    const scopedIdSet = new Set(scopedStudents.map((s) => s.id));
    for (const dayMap of Object.values(d.asistencia ?? {})) {
      for (const [sid, status] of Object.entries(dayMap ?? {})) {
        if (selectedParallel !== 'all' && !scopedIdSet.has(sid)) continue;
        if (status in attCounts) attCounts[status] += 1;
      }
    }
    const attendanceChart = (Object.keys(attCounts) as AttendanceStatus[])
      .map((name) => ({ name, value: attCounts[name] }))
      .filter((x) => x.value > 0);
    const totalAttEntries = attendanceChart.reduce((s, x) => s + x.value, 0);

    const notas = (d.notas ?? []).filter(
      (n) => selectedParallel === 'all' || !n.student || scopedIdSet.has(n.student)
    );
    const validGrades = notas
      .map((n) => Number(n.nota))
      .filter((v) => Number.isFinite(v) && v >= 0 && v <= 10);
    const avgGrade =
      validGrades.length > 0
        ? (validGrades.reduce((a, b) => a + b, 0) / validGrades.length).toFixed(2)
        : null;

    const moduleCountsChart = [
      { name: 'Notas', cantidad: notas.length },
      { name: 'Tareas', cantidad: d.tareas?.length ?? 0 },
      { name: 'Observ.', cantidad: d.observaciones?.length ?? 0 },
      { name: 'Planif.', cantidad: d.planificacion?.length ?? 0 },
      { name: 'Comunic.', cantidad: d.comunicados?.length ?? 0 },
      { name: 'Salida', cantidad: d.salida?.length ?? 0 },
    ];

    const exitMap = new Map<string, number>();
    for (const r of d.salida ?? []) {
      const comp = (r.comprension || '').trim();
      if (!comp) continue;
      exitMap.set(comp, (exitMap.get(comp) ?? 0) + 1);
    }
    const exitChart = Array.from(exitMap.entries()).map(([name, value]) => ({ name, value }));

    return {
      attDays,
      totalAttEntries,
      attendanceChart,
      avgGrade,
      validGradesCount: validGrades.length,
      moduleCountsChart,
      exitChart,
    };
  }, [localSnapshots.daily, scopedStudents, selectedParallel]);

  // 10. Atlas catalog (160 entries) & digital portal assets
  const portalAssets = useMemo(() => {
    const kindMap = new Map<BaseAtlasKind, number>();
    for (const e of BASE_ATLAS_ENTRIES) {
      kindMap.set(e.kind, (kindMap.get(e.kind) ?? 0) + 1);
    }
    const atlasByKindChart = Array.from(kindMap.entries())
      .map(([kind, cantidad]) => ({ name: atlasKindLabel(kind), cantidad }))
      .sort((a, b) => b.cantidad - a.cantidad);

    const conceptUnits = computeConceptCoverageByUnit(stories, conceptImageOverrides);
    const conceptSummary = conceptUnits.reduce(
      (acc, u) => ({
        total: acc.total + u.totalConcepts,
        covered: acc.covered + u.coveredCount,
        dedicated: acc.dedicated + u.dedicatedCount,
      }),
      { total: 0, covered: 0, dedicated: 0 }
    );
    const glossary = computeGlossaryCoverage(glossaryImageOverrides);
    const totalScenes = stories.reduce((s, st) => s + st.scenes.length, 0);
    const videoOverridesCount = Object.keys(sceneVideoOverrides).length;

    const assetsCoverageChart = [
      {
        name: 'Conceptos cubiertos',
        actual: conceptSummary.covered,
        meta: Math.max(1, conceptSummary.total),
        pct: Math.round((conceptSummary.covered / Math.max(1, conceptSummary.total)) * 100),
      },
      {
        name: 'Glosario ilustrado',
        actual: glossary.illustratedTerms,
        meta: Math.max(1, glossary.totalTerms),
        pct: Math.round((glossary.illustratedTerms / Math.max(1, glossary.totalTerms)) * 100),
      },
      {
        name: 'Escenas 3D guardadas',
        actual: localSnapshots.savedScenes3DCount,
        meta: BASE_ATLAS_ENTRIES.length,
        pct: Math.round((localSnapshots.savedScenes3DCount / BASE_ATLAS_ENTRIES.length) * 100),
      },
    ];

    return {
      atlasTotal: BASE_ATLAS_ENTRIES.length,
      atlasByKindChart,
      conceptSummary,
      glossary,
      totalScenes,
      videoOverridesCount,
      assetsCoverageChart,
    };
  }, [
    stories,
    conceptImageOverrides,
    glossaryImageOverrides,
    sceneVideoOverrides,
    localSnapshots.savedScenes3DCount,
  ]);

  const studentsAtRiskCount = useMemo(() => {
    return scopedStudents.filter((st) => {
      const storyPct = Math.round((st.completedStoryIds.length / totalStoriesCount) * 100);
      const quizAcc = computeStudentQuizAccuracy(st);
      const gameAcc = computeStudentGameAccuracy(st);
      return (
        (quizAcc !== null && quizAcc < 70) ||
        (gameAcc !== null && gameAcc < 70) ||
        storyPct < 25
      );
    }).length;
  }, [scopedStudents, totalStoriesCount]);

  return (
    <div className="space-y-6">
      {/* Toolbar: scope filter + live refresh */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#FAF9F6] border border-stone-200 rounded-2xl px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-stone-700">Filtrar por paralelo:</span>
          <div className="inline-flex flex-wrap gap-1">
            <button
              type="button"
              onClick={() => setSelectedParallel('all')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                selectedParallel === 'all'
                  ? 'bg-stone-900 text-white border-stone-900'
                  : 'bg-white text-stone-600 border-stone-200 hover:border-amber-700'
              }`}
            >
              Todos ({students.length})
            </button>
            {parallels.map((p) => {
              const count = students.filter((s) => s.parallel === p).length;
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => setSelectedParallel(p)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                    selectedParallel === p
                      ? 'bg-stone-900 text-white border-stone-900'
                      : 'bg-white text-stone-600 border-stone-200 hover:border-amber-700'
                  }`}
                >
                  {p} ({count})
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {studentsAtRiskCount > 0 && (
            <button
              type="button"
              onClick={() => onChangeTab('students')}
              className="text-xs font-semibold text-rose-800 bg-rose-50 border border-rose-200 px-2.5 py-1 rounded-lg hover:bg-rose-100 transition-colors cursor-pointer"
            >
              {studentsAtRiskCount}{' '}
              {studentsAtRiskCount === 1 ? 'estudiante requiere apoyo' : 'estudiantes requieren apoyo'}
            </button>
          )}
          <button
            type="button"
            onClick={() => setRefreshTick((n) => n + 1)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-stone-200 bg-white text-stone-700 hover:border-amber-700 hover:text-amber-800 transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Actualizar datos</span>
          </button>
        </div>
      </div>

      {/* Top Executive KPI Strip (6 cards) */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
        <div className="bg-white border border-stone-200 rounded-2xl p-4 space-y-1">
          <div className="flex items-center justify-between text-[11px] font-medium text-stone-500">
            <span>Estudiantes</span>
            <Users className="w-3.5 h-3.5 text-amber-800" />
          </div>
          <div className="text-2xl font-bold text-stone-900 font-mono tabular-nums">
            {kpis.studentCount}
          </div>
          <div className="text-[11px] text-stone-500">
            {parallels.length} {parallels.length === 1 ? 'paralelo' : 'paralelos'}
          </div>
        </div>

        <div className="bg-white border border-stone-200 rounded-2xl p-4 space-y-1">
          <div className="flex items-center justify-between text-[11px] font-medium text-stone-500">
            <span>Avance lector</span>
            <BookOpen className="w-3.5 h-3.5 text-emerald-700" />
          </div>
          <div className="text-2xl font-bold text-stone-900 font-mono tabular-nums">
            {kpis.avgStoriesPct}%
          </div>
          <div className="text-[11px] text-stone-500">{stories.length} temas totales</div>
        </div>

        <div className="bg-white border border-stone-200 rounded-2xl p-4 space-y-1">
          <div className="flex items-center justify-between text-[11px] font-medium text-stone-500">
            <span>Precisión media</span>
            <Award className="w-3.5 h-3.5 text-sky-700" />
          </div>
          <div className="text-2xl font-bold text-stone-900 font-mono tabular-nums">
            {kpis.avgAccuracy}%
          </div>
          <div className="text-[11px] text-stone-500">Cuestionarios y juegos</div>
        </div>

        <div className="bg-white border border-stone-200 rounded-2xl p-4 space-y-1">
          <div className="flex items-center justify-between text-[11px] font-medium text-stone-500">
            <span>Partidas</span>
            <Gamepad2 className="w-3.5 h-3.5 text-violet-700" />
          </div>
          <div className="text-2xl font-bold text-stone-900 font-mono tabular-nums">
            {kpis.totalGamesPlayed}
          </div>
          <div className="text-[11px] text-stone-500">
            {kpis.uniqueGamesPlayed} / {TOPIC_GAMES.length + games.length} juegos usados
          </div>
        </div>

        <div className="bg-white border border-stone-200 rounded-2xl p-4 space-y-1">
          <div className="flex items-center justify-between text-[11px] font-medium text-stone-500">
            <span>Reliquias</span>
            <Trophy className="w-3.5 h-3.5 text-amber-700" />
          </div>
          <div className="text-2xl font-bold text-stone-900 font-mono tabular-nums">
            {kpis.relicPct}%
          </div>
          <div className="text-[11px] text-stone-500">
            {kpis.totalFragments} frag. · {kpis.totalRelicsUnlocked} completas
          </div>
        </div>

        <div className="bg-white border border-stone-200 rounded-2xl p-4 space-y-1">
          <div className="flex items-center justify-between text-[11px] font-medium text-stone-500">
            <span>Atlas y día a día</span>
            <Layers className="w-3.5 h-3.5 text-rose-700" />
          </div>
          <div className="text-2xl font-bold text-stone-900 font-mono tabular-nums">
            {localSnapshots.totalImages}
          </div>
          <div className="text-[11px] text-stone-500">
            imágenes · {localSnapshots.savedScenes3DCount} esc. 3D
          </div>
        </div>
      </div>

      {/* Row 1: Mastery by Unit & Chronological Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartCard
          title="Dominio y avance por unidad"
          subtitle="Comparativa porcentual entre lectura completada, cuestionarios y juegos"
          actionLabel="Ver indicadores"
          onAction={() => onChangeTab('overview')}
        >
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={unitOverviewChart} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#57534E' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#57534E' }} unit="%" />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    borderColor: '#E7E5E4',
                    fontSize: 12,
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="lectura" name="Lectura (%)" fill={PALETTE.emerald} radius={[4, 4, 0, 0]} />
                <Bar dataKey="cuestionarios" name="Cuestionarios (%)" fill={PALETTE.amber} radius={[4, 4, 0, 0]} />
                <Bar dataKey="juegos" name="Juegos (%)" fill={PALETTE.sky} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          title="Evolución de actividad registrada"
          subtitle={`Últimos días con movimiento (${kpis.totalEvents} eventos en total)`}
          actionLabel="Ver histórico"
          onAction={() => onChangeTab('history')}
        >
          {activityTimelineChart.length === 0 ? (
            <EmptyChartState message="Aún no hay eventos cronológicos registrados para este filtro." />
          ) : (
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={activityTimelineChart}
                  margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#57534E' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#57534E' }} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 12,
                      borderColor: '#E7E5E4',
                      fontSize: 12,
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Area
                    type="monotone"
                    dataKey="lectura"
                    name="Lectura y escenas"
                    stackId="1"
                    stroke={PALETTE.emerald}
                    fill={PALETTE.emerald}
                    fillOpacity={0.22}
                  />
                  <Area
                    type="monotone"
                    dataKey="evaluacion"
                    name="Cuestionarios y juegos"
                    stackId="1"
                    stroke={PALETTE.amber}
                    fill={PALETTE.amber}
                    fillOpacity={0.25}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </ChartCard>
      </div>

      {/* Row 2: Event Distribution & Student Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <ChartCard
          title="Distribución de eventos recopilados"
          subtitle="Proporción por tipo de interacción estudiantil"
          className="lg:col-span-5"
        >
          {eventsByTypeChart.length === 0 ? (
            <EmptyChartState message="Todavía no se registran lecturas, cuestionarios ni partidas." />
          ) : (
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={eventsByTypeChart}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={88}
                    paddingAngle={2}
                  >
                    {eventsByTypeChart.map((entry, idx) => (
                      <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: 12,
                      borderColor: '#E7E5E4',
                      fontSize: 12,
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </ChartCard>

        <ChartCard
          title="Comparativa de desempeño por estudiante"
          subtitle="Primeros 10 estudiantes según lectura, cuestionarios y juegos"
          actionLabel="Ver estudiantes"
          onAction={() => onChangeTab('students')}
          className="lg:col-span-7"
        >
          {studentComparisonChart.length === 0 ? (
            <EmptyChartState message="No hay estudiantes en el filtro seleccionado." />
          ) : (
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={studentComparisonChart}
                  margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#57534E' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#57534E' }} unit="%" />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 12,
                      borderColor: '#E7E5E4',
                      fontSize: 12,
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="lectura" name="Lectura (%)" fill={PALETTE.emerald} radius={[4, 4, 0, 0]} />
                  <Bar dataKey="cuestionarios" name="Cuestionarios (%)" fill={PALETTE.amber} radius={[4, 4, 0, 0]} />
                  <Bar dataKey="juegos" name="Juegos (%)" fill={PALETTE.violet} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </ChartCard>
      </div>

      {/* Row 3: Axes, Relics & Games */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <ChartCard
          title="Avance por eje curricular"
          subtitle="Cobertura de temas en los 3 ejes"
          actionLabel="Ver progresos"
          onAction={() => onChangeTab('progress')}
        >
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={axisChart}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 10, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" horizontal={false} />
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11, fill: '#57534E' }} unit="%" />
                <YAxis type="category" dataKey="name" width={88} tick={{ fontSize: 11, fill: '#57534E' }} />
                <Tooltip
                  contentStyle={{ borderRadius: 12, borderColor: '#E7E5E4', fontSize: 12 }}
                />
                <Bar dataKey="avance" name="Avance (%)" radius={[0, 6, 6, 0]}>
                  {axisChart.map((entry, idx) => (
                    <Cell key={entry.name} fill={[PALETTE.amber, PALETTE.sky, PALETTE.emerald][idx % 3]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          title="Colección de reliquias"
          subtitle="Porcentaje de fragmentos obtenidos por unidad"
          actionLabel="Ver reliquias"
          onAction={() => onChangeTab('relics')}
        >
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={relicsByUnitChart} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#57534E' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#57534E' }} unit="%" />
                <Tooltip
                  contentStyle={{ borderRadius: 12, borderColor: '#E7E5E4', fontSize: 12 }}
                />
                <Bar dataKey="porcentaje" name="Colección (%)" fill={PALETTE.amberLight} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          title="Partidas y promedio en juegos"
          subtitle="Intentos registrados y puntaje medio por unidad"
          actionLabel="Ver juegos"
          onAction={() => onChangeTab('games')}
        >
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={gamesByUnitChart} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#57534E' }} />
                <YAxis tick={{ fontSize: 11, fill: '#57534E' }} />
                <Tooltip
                  contentStyle={{ borderRadius: 12, borderColor: '#E7E5E4', fontSize: 12 }}
                />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="partidas" name="Partidas" fill={PALETTE.violet} radius={[4, 4, 0, 0]} />
                <Bar dataKey="promedio" name="Promedio (%)" fill={PALETTE.sky} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      {/* Row 4: Student Surveys & Study Formats */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartCard
          title="Percepción estudiantil (encuestas)"
          subtitle={`${surveyAnalytics.count} encuestas · ${kpis.totalStudySheets} fichas de estudio guardadas`}
          actionLabel="Ver fichas"
          onAction={() => onChangeTab('feedback')}
        >
          {surveyAnalytics.count === 0 ? (
            <EmptyChartState message="Aún no hay respuestas de encuestas enviadas por los estudiantes." />
          ) : (
            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={surveyAnalytics.ratingsChart}
                  layout="vertical"
                  margin={{ top: 8, right: 20, left: 10, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" horizontal={false} />
                  <XAxis type="number" domain={[0, 5]} tick={{ fontSize: 11, fill: '#57534E' }} />
                  <YAxis type="category" dataKey="name" width={82} tick={{ fontSize: 11, fill: '#57534E' }} />
                  <Tooltip
                    contentStyle={{ borderRadius: 12, borderColor: '#E7E5E4', fontSize: 12 }}
                  />
                  <Bar dataKey="promedio" name="Promedio (/5)" fill={PALETTE.emerald} radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </ChartCard>

        <ChartCard
          title="Formato favorito para aprender"
          subtitle="Preferencia reportada en encuestas estudiantiles"
        >
          {surveyAnalytics.formatChart.length === 0 ? (
            <EmptyChartState message="Cuando los estudiantes respondan encuestas, aquí verás sus formatos preferidos." />
          ) : (
            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={surveyAnalytics.formatChart}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={48}
                    outerRadius={80}
                    paddingAngle={2}
                  >
                    {surveyAnalytics.formatChart.map((entry, idx) => (
                      <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ borderRadius: 12, borderColor: '#E7E5E4', fontSize: 12 }}
                  />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </ChartCard>
      </div>

      {/* Row 5: Teacher Daily Tools */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <ChartCard
          title="Asistencia registrada (día a día)"
          subtitle={
            dailyAnalytics.attDays > 0
              ? `${dailyAnalytics.totalAttEntries} registros en ${dailyAnalytics.attDays} ${
                  dailyAnalytics.attDays === 1 ? 'día' : 'días'
                }`
              : 'Módulo de asistencia docente'
          }
          actionLabel="Ir a asistencia"
          onAction={() => onChangeTab('asistencia')}
          className="lg:col-span-5"
        >
          {dailyAnalytics.attendanceChart.length === 0 ? (
            <EmptyChartState message="Sin registros de asistencia todavía. Usa la pestaña Asistencia para pasar lista." />
          ) : (
            <div className="h-[230px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={dailyAnalytics.attendanceChart}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={48}
                    outerRadius={80}
                    paddingAngle={2}
                  >
                    {dailyAnalytics.attendanceChart.map((entry) => {
                      const color =
                        entry.name === 'Presente'
                          ? PALETTE.emerald
                          : entry.name === 'Atraso'
                          ? PALETTE.amberLight
                          : entry.name === 'Falta'
                          ? PALETTE.rose
                          : PALETTE.sky;
                      return <Cell key={entry.name} fill={color} />;
                    })}
                  </Pie>
                  <Tooltip
                    contentStyle={{ borderRadius: 12, borderColor: '#E7E5E4', fontSize: 12 }}
                  />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </ChartCard>

        <ChartCard
          title="Volumen de gestión docente"
          subtitle={
            dailyAnalytics.avgGrade !== null
              ? `${kpis.dailyTotalRecords} registros · Promedio de notas: ${dailyAnalytics.avgGrade}/10 (${dailyAnalytics.validGradesCount} calificaciones)`
              : `${kpis.dailyTotalRecords} registros acumulados en los módulos diarios`
          }
          actionLabel="Ir a calificaciones"
          onAction={() => onChangeTab('notas')}
          className="lg:col-span-7"
        >
          <div className="h-[230px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={dailyAnalytics.moduleCountsChart}
                margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#57534E' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#57534E' }} />
                <Tooltip
                  contentStyle={{ borderRadius: 12, borderColor: '#E7E5E4', fontSize: 12 }}
                />
                <Bar dataKey="cantidad" name="Registros" fill={PALETTE.stone} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          {dailyAnalytics.exitChart.length > 0 && (
            <div className="pt-2 border-t border-stone-100 flex flex-wrap items-center gap-2 text-xs text-stone-600">
              <MessageSquare className="w-3.5 h-3.5 text-amber-800" />
              <span className="font-semibold text-stone-700">Tickets de salida:</span>
              {dailyAnalytics.exitChart.map((x) => (
                <span
                  key={x.name}
                  className="px-2 py-0.5 rounded-full bg-[#F3F1EC] text-stone-700 font-medium"
                >
                  {x.name}: <span className="font-mono font-bold">{x.value}</span>
                </span>
              ))}
            </div>
          )}
        </ChartCard>
      </div>

      {/* Row 6: Atlas Catalog, Media Coverage & 3D Scenes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartCard
          title={`Catálogo del Atlas (${portalAssets.atlasTotal} registros)`}
          subtitle="Distribución de culturas, pueblos, lugares, áreas protegidas e hitos"
          actionLabel="Abrir mapa y atlas"
          onAction={() => onChangeTab('timeline-map')}
        >
          <div className="h-[230px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={portalAssets.atlasByKindChart}
                margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 10.5, fill: '#57534E' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#57534E' }} />
                <Tooltip
                  contentStyle={{ borderRadius: 12, borderColor: '#E7E5E4', fontSize: 12 }}
                />
                <Bar dataKey="cantidad" name="Fichas" fill={PALETTE.sky} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          title="Cobertura de recursos visuales y 3D"
          subtitle="Estado real de imágenes del currículo, glosario y escenas 3D del mapa"
          actionLabel="Ver currículo"
          onAction={() => onChangeTab('curriculum')}
        >
          <div className="h-[175px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={portalAssets.assetsCoverageChart}
                layout="vertical"
                margin={{ top: 4, right: 20, left: 10, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" horizontal={false} />
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11, fill: '#57534E' }} unit="%" />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={126}
                  tick={{ fontSize: 11, fill: '#57534E' }}
                />
                <Tooltip
                  contentStyle={{ borderRadius: 12, borderColor: '#E7E5E4', fontSize: 12 }}
                />
                <Bar dataKey="pct" name="Cobertura (%)" fill={PALETTE.amber} radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-stone-100">
            <div className="rounded-xl bg-[#FAF9F6] border border-stone-200 px-3 py-2">
              <div className="flex items-center gap-1 text-[10px] font-medium text-stone-500">
                <ImageIcon className="w-3 h-3 text-amber-800" />
                <span>Imág. Atlas</span>
              </div>
              <div className="text-sm font-bold text-stone-900 font-mono mt-0.5">
                {localSnapshots.totalImages}
              </div>
            </div>
            <div className="rounded-xl bg-[#FAF9F6] border border-stone-200 px-3 py-2">
              <div className="flex items-center gap-1 text-[10px] font-medium text-stone-500">
                <Box className="w-3 h-3 text-sky-700" />
                <span>Escenas 3D</span>
              </div>
              <div className="text-sm font-bold text-stone-900 font-mono mt-0.5">
                {localSnapshots.savedScenes3DCount}
              </div>
            </div>
            <div className="rounded-xl bg-[#FAF9F6] border border-stone-200 px-3 py-2">
              <div className="flex items-center gap-1 text-[10px] font-medium text-stone-500">
                <Sparkles className="w-3 h-3 text-emerald-700" />
                <span>Con fotos 3D</span>
              </div>
              <div className="text-sm font-bold text-stone-900 font-mono mt-0.5">
                {localSnapshots.scenesFromImagesCount}
              </div>
            </div>
            <div className="rounded-xl bg-[#FAF9F6] border border-stone-200 px-3 py-2">
              <div className="flex items-center gap-1 text-[10px] font-medium text-stone-500">
                <Compass className="w-3 h-3 text-violet-700" />
                <span>Escenas libro</span>
              </div>
              <div className="text-sm font-bold text-stone-900 font-mono mt-0.5">
                {portalAssets.totalScenes}
              </div>
            </div>
          </div>
          {portalAssets.videoOverridesCount > 0 && (
            <div className="text-[11px] text-stone-500 flex items-center gap-1.5">
              <ClipboardCheck className="w-3.5 h-3.5 text-emerald-700" />
              <span>
                {portalAssets.videoOverridesCount} escenas con video o ambientación personalizada.
              </span>
            </div>
          )}
        </ChartCard>
      </div>
    </div>
  );
};
