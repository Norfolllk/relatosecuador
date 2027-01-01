import {
  AcademicQuiz,
  ArcsDimension,
  ArcsItem,
  ArcsSubmission,
  AssessmentState,
  CurriculumEje,
  LudicSessionRecord,
  ObservationRecord,
  QuizSubmission,
  SurveyPhase,
} from '../types/assessments';
import {
  classifyPerformanceLevel,
  DEFAULT_ACADEMIC_QUIZZES,
  DEFAULT_ARCS_ITEMS,
} from '../data/defaultAssessments';
import { StudentProfile } from '../types/studio';
import { UnitId } from '../types/curriculum';

export const ASSESSMENTS_STORAGE_KEY = 'relatos-ecuador-assessments-v1';

export function createDefaultAssessmentState(): AssessmentState {
  return {
    quizzes: DEFAULT_ACADEMIC_QUIZZES,
    arcsItems: DEFAULT_ARCS_ITEMS,
    quizSubmissions: [],
    arcsSubmissions: [],
    observations: [],
    ludicSessions: [],
  };
}

export function loadAssessmentState(): AssessmentState {
  try {
    const raw = localStorage.getItem(ASSESSMENTS_STORAGE_KEY);
    if (!raw) return createDefaultAssessmentState();
    const parsed = JSON.parse(raw) as Partial<AssessmentState>;
    return {
      quizzes:
        Array.isArray(parsed.quizzes) && parsed.quizzes.length > 0
          ? parsed.quizzes
          : DEFAULT_ACADEMIC_QUIZZES,
      arcsItems:
        Array.isArray(parsed.arcsItems) && parsed.arcsItems.length > 0
          ? parsed.arcsItems
          : DEFAULT_ARCS_ITEMS,
      quizSubmissions: Array.isArray(parsed.quizSubmissions) ? parsed.quizSubmissions : [],
      arcsSubmissions: Array.isArray(parsed.arcsSubmissions) ? parsed.arcsSubmissions : [],
      observations: Array.isArray(parsed.observations) ? parsed.observations : [],
      ludicSessions: Array.isArray(parsed.ludicSessions) ? parsed.ludicSessions : [],
    };
  } catch {
    return createDefaultAssessmentState();
  }
}

export function saveAssessmentState(state: AssessmentState): void {
  try {
    localStorage.setItem(ASSESSMENTS_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota issues
  }
}

export function buildQuizSubmission(
  quiz: AcademicQuiz,
  student: StudentProfile,
  selectedAnswers: Record<string, number>,
  durationSec?: number
): QuizSubmission {
  const ejeScores: Record<CurriculumEje, { correct: number; total: number }> = {
    eje1: { correct: 0, total: 0 },
    eje2: { correct: 0, total: 0 },
    eje3: { correct: 0, total: 0 },
  };

  let score = 0;
  const answers = quiz.questions.map((q) => {
    const selectedIndex = selectedAnswers[q.id] ?? -1;
    const correct = selectedIndex === q.correctIndex;
    if (correct) score += 1;
    ejeScores[q.eje].total += 1;
    if (correct) ejeScores[q.eje].correct += 1;
    return { questionId: q.id, selectedIndex, correct };
  });

  const total = Math.max(1, quiz.questions.length);
  const grade10 = Number(((score / total) * 10).toFixed(2));
  const level = classifyPerformanceLevel(grade10);

  return {
    id: `qsub-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    quizId: quiz.id,
    quizTitle: quiz.title,
    category: quiz.category,
    unitId: quiz.unitId,
    studentId: student.id,
    studentName: student.name,
    parallel: student.parallel,
    score,
    total: quiz.questions.length,
    grade10,
    level,
    ejeScores,
    answers,
    durationSec,
    completedAt: new Date().toISOString(),
  };
}

export function buildArcsSubmission(
  items: ArcsItem[],
  student: StudentProfile,
  phase: SurveyPhase,
  unitId: UnitId | 'all',
  responses: Record<string, 1 | 2 | 3>
): ArcsSubmission {
  const activeItems = items.filter((i) => i.active);
  const dimensionTotals: Record<ArcsDimension, number> = {
    atencion: 0,
    relevancia: 0,
    confianza: 0,
    satisfaccion: 0,
  };
  const dimensionCounts: Record<ArcsDimension, number> = {
    atencion: 0,
    relevancia: 0,
    confianza: 0,
    satisfaccion: 0,
  };

  let totalScore = 0;
  for (const item of activeItems) {
    const value = responses[item.id] ?? 2;
    dimensionTotals[item.dimension] += value;
    dimensionCounts[item.dimension] += 1;
    totalScore += value;
  }

  const dimensionAvgs: Record<ArcsDimension, number> = {
    atencion:
      dimensionCounts.atencion > 0
        ? Number((dimensionTotals.atencion / dimensionCounts.atencion).toFixed(2))
        : 0,
    relevancia:
      dimensionCounts.relevancia > 0
        ? Number((dimensionTotals.relevancia / dimensionCounts.relevancia).toFixed(2))
        : 0,
    confianza:
      dimensionCounts.confianza > 0
        ? Number((dimensionTotals.confianza / dimensionCounts.confianza).toFixed(2))
        : 0,
    satisfaccion:
      dimensionCounts.satisfaccion > 0
        ? Number((dimensionTotals.satisfaccion / dimensionCounts.satisfaccion).toFixed(2))
        : 0,
  };

  const maxScore = activeItems.length * 3;
  const globalAvg = activeItems.length > 0 ? Number((totalScore / activeItems.length).toFixed(2)) : 0;

  return {
    id: `arcs-sub-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    studentId: student.id,
    studentName: student.name,
    parallel: student.parallel,
    phase,
    unitId,
    responses,
    dimensionTotals,
    dimensionAvgs,
    totalScore,
    maxScore,
    globalAvg,
    completedAt: new Date().toISOString(),
  };
}

export function buildConsolidatedAnnexJCsv(
  students: StudentProfile[],
  quizSubmissions: QuizSubmission[],
  arcsSubmissions: ArcsSubmission[]
): string {
  const headers = [
    'N',
    'Estudiante',
    'Paralelo',
    'Nota_Pretest',
    'Nivel_Pretest',
    'Nota_Postest',
    'Nivel_Postest',
    'Diferencia',
    'ARCS_Pretest',
    'ARCS_Postest',
  ];

  const rows = students.map((student, idx) => {
    const pre = latestFor(quizSubmissions, (s) => s.studentId === student.id && s.category === 'pretest');
    const post = latestFor(quizSubmissions, (s) => s.studentId === student.id && s.category === 'postest');
    const arcsPre = latestFor(arcsSubmissions, (s) => s.studentId === student.id && s.phase === 'pretest');
    const arcsPost = latestFor(arcsSubmissions, (s) => s.studentId === student.id && s.phase === 'postest');
    const diff = pre && post ? Number((post.grade10 - pre.grade10).toFixed(2)) : '';
    return [
      idx + 1,
      `"${student.name.replace(/"/g, '""')}"`,
      `"${student.parallel}"`,
      pre ? pre.grade10.toFixed(2) : '',
      pre ? pre.level : '',
      post ? post.grade10.toFixed(2) : '',
      post ? post.level : '',
      diff,
      arcsPre ? arcsPre.totalScore : '',
      arcsPost ? arcsPost.totalScore : '',
    ].join(',');
  });

  return [headers.join(','), ...rows].join('\n');
}

export function latestFor<T extends { completedAt: string }>(
  items: T[],
  predicate: (item: T) => boolean
): T | null {
  let latest: T | null = null;
  for (const item of items) {
    if (!predicate(item)) continue;
    if (!latest || new Date(item.completedAt).getTime() > new Date(latest.completedAt).getTime()) {
      latest = item;
    }
  }
  return latest;
}

export function generateObservationId(): ObservationRecord['id'] {
  return `obs-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export function generateSessionId(): LudicSessionRecord['id'] {
  return `erca-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}
