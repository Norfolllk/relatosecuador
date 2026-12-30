import { UnitId } from './curriculum';

export type PerformanceLevel = 'DAR' | 'AAR' | 'PAAR' | 'NAAR';

export type CurriculumEje = 'eje1' | 'eje2' | 'eje3';

export type ArcsDimension = 'atencion' | 'relevancia' | 'confianza' | 'satisfaccion';

export type QuizCategory = 'pretest' | 'postest' | 'unidad' | 'custom';

export type SurveyPhase = 'pretest' | 'postest';

export interface AssessmentQuestion {
  id: string;
  eje: CurriculumEje;
  unitId: UnitId | 'all';
  contentLabel: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface AcademicQuiz {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  category: QuizCategory;
  unitId: UnitId | 'all';
  active: boolean;
  sourceRef?: string;
  questions: AssessmentQuestion[];
  updatedAt: string;
}

export interface ArcsItem {
  id: string;
  number: number;
  dimension: ArcsDimension;
  prompt: string;
  active: boolean;
}

export interface QuizSubmissionAnswer {
  questionId: string;
  selectedIndex: number;
  correct: boolean;
}

export interface QuizSubmission {
  id: string;
  quizId: string;
  quizTitle: string;
  category: QuizCategory;
  unitId: UnitId | 'all';
  studentId: string;
  studentName: string;
  parallel: string;
  score: number; // out of total
  total: number;
  grade10: number; // normalized 0..10
  level: PerformanceLevel;
  ejeScores: Record<CurriculumEje, { correct: number; total: number }>;
  answers: QuizSubmissionAnswer[];
  durationSec?: number;
  completedAt: string;
}

export interface ArcsSubmission {
  id: string;
  studentId: string;
  studentName: string;
  parallel: string;
  phase: SurveyPhase;
  unitId: UnitId | 'all';
  responses: Record<string, 1 | 2 | 3>; // itemId -> Nunca(1) | A veces(2) | Siempre(3)
  dimensionTotals: Record<ArcsDimension, number>;
  dimensionAvgs: Record<ArcsDimension, number>;
  totalScore: number; // 12..36 (or dynamic based on active items)
  maxScore: number;
  globalAvg: number; // 1..3
  completedAt: string;
}

export interface ObservationIndicatorScore {
  id: string;
  label: string;
  score: 1 | 2 | 3; // Nunca(1), A veces(2), Siempre(3)
  note: string;
}

export interface ObservationRecord {
  id: string;
  teacherName: string;
  dateWeek: string;
  activityTitle: string;
  platformUsed: string;
  studentsPresent: number;
  durationMin: number;
  indicators: ObservationIndicatorScore[];
  disruptiveCount: number;
  technicalIncidents: string;
  usedOfflineContingency: boolean;
  generalNotes: string;
  createdAt: string;
}

export interface LudicSessionRecord {
  id: string;
  activityTitle: string;
  weekDate: string;
  dcd: string;
  platformUrl: string;
  durationMin: number;
  phaseExperience: string;
  phaseReflection: string;
  phaseConceptualization: string;
  phaseApplication: string;
  mediation: string;
  offlineContingency: string;
  firstAttemptHitsPct: string;
  avgAttempts: string;
  avgResponseSec: string;
  hardestConceptFeedback: string;
  visualEvidenceRef: string;
  studentsAchieved: number;
  improvements: string;
  createdAt: string;
}

export interface ReferenceArcsItemStats {
  number: number;
  dimension: ArcsDimension;
  prompt: string;
  pretest: { siempre: number; aveces: number; nunca: number };
  postest: { siempre: number; aveces: number; nunca: number };
  interpretation: string;
}

export interface AssessmentState {
  quizzes: AcademicQuiz[];
  arcsItems: ArcsItem[];
  quizSubmissions: QuizSubmission[];
  arcsSubmissions: ArcsSubmission[];
  observations: ObservationRecord[];
  ludicSessions: LudicSessionRecord[];
}
