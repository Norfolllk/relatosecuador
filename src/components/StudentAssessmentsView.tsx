import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpenCheck,
  CheckCircle2,
  ClipboardCheck,
  Heart,
  History,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import {
  ARCS_DIMENSION_META,
  EJE_META,
  PERFORMANCE_LEVEL_META,
} from '../data/defaultAssessments';
import { UNITS } from '../data/curriculum';
import {
  AcademicQuiz,
  ArcsDimension,
  ArcsItem,
  ArcsSubmission,
  CurriculumEje,
  QuizCategory,
  QuizSubmission,
  SurveyPhase,
} from '../types/assessments';
import { UnitId } from '../types/curriculum';
import { StudentProfile } from '../types/studio';
import { buildArcsSubmission, buildQuizSubmission, latestFor } from '../utils/assessmentStore';

interface StudentAssessmentsViewProps {
  student: StudentProfile;
  quizzes: AcademicQuiz[];
  arcsItems: ArcsItem[];
  quizSubmissions: QuizSubmission[];
  arcsSubmissions: ArcsSubmission[];
  onSubmitQuiz: (submission: QuizSubmission) => void;
  onSubmitArcs: (submission: ArcsSubmission) => void;
  initialQuizId?: string | null;
  initialUnitFilter?: UnitId | 'all';
  initialOpenArcs?: boolean;
  onClearInitialTarget?: () => void;
}

const CATEGORY_META: Record<QuizCategory, { label: string; badgeClass: string }> = {
  pretest: {
    label: 'Pretest · 1.er quimestre',
    badgeClass: 'bg-sky-100 text-sky-900 border-sky-200',
  },
  postest: {
    label: 'Postest · 2.º quimestre',
    badgeClass: 'bg-emerald-100 text-emerald-900 border-emerald-200',
  },
  unidad: {
    label: 'Cierre de unidad',
    badgeClass: 'bg-amber-100 text-amber-900 border-amber-200',
  },
  custom: {
    label: 'Docente',
    badgeClass: 'bg-violet-100 text-violet-900 border-violet-200',
  },
};

function formatDateEs(iso: string): string {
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

export const StudentAssessmentsView: React.FC<StudentAssessmentsViewProps> = ({
  student,
  quizzes,
  arcsItems,
  quizSubmissions,
  arcsSubmissions,
  onSubmitQuiz,
  onSubmitArcs,
  initialQuizId = null,
  initialUnitFilter = 'all',
  initialOpenArcs = false,
  onClearInitialTarget,
}) => {
  const [unitFilter, setUnitFilter] = useState<UnitId | 'all'>(initialUnitFilter);
  const [categoryFilter, setCategoryFilter] = useState<'all' | QuizCategory>('all');
  const [activeQuizId, setActiveQuizId] = useState<string | null>(null);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [instantFeedback, setInstantFeedback] = useState(true);
  const [startedAtMs, setStartedAtMs] = useState<number>(0);
  const [lastQuizResult, setLastQuizResult] = useState<QuizSubmission | null>(null);

  const [arcsMode, setArcsMode] = useState(false);
  const [arcsPhase, setArcsPhase] = useState<SurveyPhase>('postest');
  const [arcsUnitId, setArcsUnitId] = useState<UnitId | 'all'>('all');
  const [arcsResponses, setArcsResponses] = useState<Record<string, 1 | 2 | 3>>({});
  const [lastArcsResult, setLastArcsResult] = useState<ArcsSubmission | null>(null);

  const activeQuizzes = useMemo(
    () => quizzes.filter((q) => q.active && q.questions.length > 0),
    [quizzes]
  );
  const activeArcsItems = useMemo(
    () => [...arcsItems.filter((i) => i.active)].sort((a, b) => a.number - b.number),
    [arcsItems]
  );

  const studentQuizSubs = useMemo(
    () =>
      [...quizSubmissions]
        .filter((s) => s.studentId === student.id)
        .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()),
    [quizSubmissions, student.id]
  );

  const studentArcsSubs = useMemo(
    () =>
      [...arcsSubmissions]
        .filter((s) => s.studentId === student.id)
        .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()),
    [arcsSubmissions, student.id]
  );

  useEffect(() => {
    if (initialUnitFilter && initialUnitFilter !== 'all') {
      setUnitFilter(initialUnitFilter);
    }
    if (initialOpenArcs) {
      setActiveQuizId(null);
      setLastQuizResult(null);
      setArcsUnitId(initialUnitFilter ?? 'all');
      setArcsResponses({});
      setLastArcsResult(null);
      setArcsMode(true);
      onClearInitialTarget?.();
      return;
    }
    if (initialQuizId) {
      const target = activeQuizzes.find((q) => q.id === initialQuizId);
      if (target) {
        startQuiz(target);
      }
      onClearInitialTarget?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuizId, initialUnitFilter, initialOpenArcs]);

  const startQuiz = (quiz: AcademicQuiz) => {
    setArcsMode(false);
    setLastArcsResult(null);
    setLastQuizResult(null);
    setActiveQuizId(quiz.id);
    setCurrentQuestionIdx(0);
    setSelectedAnswers({});
    setStartedAtMs(Date.now());
  };

  const exitRunner = () => {
    setActiveQuizId(null);
    setLastQuizResult(null);
    setArcsMode(false);
    setLastArcsResult(null);
  };

  const activeQuiz = useMemo(
    () => activeQuizzes.find((q) => q.id === activeQuizId) ?? null,
    [activeQuizzes, activeQuizId]
  );

  const filteredQuizzes = useMemo(() => {
    return activeQuizzes.filter((q) => {
      if (unitFilter !== 'all' && q.unitId !== unitFilter && q.unitId !== 'all') return false;
      if (categoryFilter !== 'all' && q.category !== categoryFilter) return false;
      return true;
    });
  }, [activeQuizzes, unitFilter, categoryFilter]);

  const latestPre = useMemo(
    () => latestFor(studentQuizSubs, (s) => s.category === 'pretest'),
    [studentQuizSubs]
  );
  const latestPost = useMemo(
    () => latestFor(studentQuizSubs, (s) => s.category === 'postest'),
    [studentQuizSubs]
  );
  const latestArcs = useMemo(() => studentArcsSubs[0] ?? null, [studentArcsSubs]);

  const handleFinishQuiz = () => {
    if (!activeQuiz) return;
    const durationSec = startedAtMs > 0 ? Math.max(1, Math.round((Date.now() - startedAtMs) / 1000)) : undefined;
    const submission = buildQuizSubmission(activeQuiz, student, selectedAnswers, durationSec);
    onSubmitQuiz(submission);
    setLastQuizResult(submission);
  };

  const handleFinishArcs = () => {
    const submission = buildArcsSubmission(
      activeArcsItems,
      student,
      arcsPhase,
      arcsUnitId,
      arcsResponses
    );
    onSubmitArcs(submission);
    setLastArcsResult(submission);
  };

  // --- RUNNER: QUIZ RESULT SUMMARY ---
  if (activeQuiz && lastQuizResult) {
    const levelMeta = PERFORMANCE_LEVEL_META[lastQuizResult.level];
    return (
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <button
          type="button"
          onClick={exitRunner}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-600 hover:text-amber-800 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver a Cuestionarios</span>
        </button>

        <div className="bg-white border border-stone-200 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-100 pb-5">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-800">
                <Trophy className="w-4 h-4" />
                <span>Resultado registrado</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-stone-900">
                {activeQuiz.title}
              </h2>
              <p className="text-xs text-stone-500">
                {student.name} · {lastQuizResult.score} de {lastQuizResult.total} respuestas correctas
              </p>
            </div>

            <div className="flex items-center gap-4 shrink-0">
              <div className="text-center px-5 py-3 rounded-2xl bg-[#FAF7F0] border border-amber-200">
                <div className="font-mono text-3xl font-bold text-stone-900 tabular-nums">
                  {lastQuizResult.grade10.toFixed(2)}
                </div>
                <div className="text-[11px] font-semibold text-stone-500">sobre 10.00</div>
              </div>
              <div className={`px-4 py-2.5 rounded-2xl border text-center ${levelMeta.badgeClass}`}>
                <div className="font-mono text-lg font-black">{levelMeta.code}</div>
                <div className="text-[10px] font-semibold">{levelMeta.range}</div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-[#FAF9F6] border border-stone-200 px-4 py-3 text-sm text-stone-700">
            <strong>Nivel de desempeño:</strong> {levelMeta.label}.
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {(['eje1', 'eje2', 'eje3'] as CurriculumEje[]).map((eje) => {
              const stat = lastQuizResult.ejeScores[eje];
              if (stat.total === 0) return null;
              const pct = Math.round((stat.correct / stat.total) * 100);
              return (
                <div
                  key={eje}
                  className="rounded-2xl border border-stone-200 bg-white p-4 space-y-2"
                >
                  <div className="text-xs font-bold text-stone-800">{EJE_META[eje].short}</div>
                  <div className="flex items-baseline justify-between">
                    <span className="font-mono text-xl font-bold text-stone-900 tabular-nums">
                      {stat.correct}/{stat.total}
                    </span>
                    <span className="font-mono text-xs text-stone-500 tabular-nums">{pct}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-stone-100 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${pct}%`, backgroundColor: EJE_META[eje].color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="space-y-3 pt-2">
            <h3 className="text-sm font-bold text-stone-900">Revisión pregunta por pregunta</h3>
            {activeQuiz.questions.map((q, idx) => {
              const ans = lastQuizResult.answers.find((a) => a.questionId === q.id);
              const isOk = Boolean(ans?.correct);
              const picked = ans?.selectedIndex ?? -1;
              return (
                <div
                  key={q.id}
                  className={`rounded-2xl border p-4 space-y-2 ${
                    isOk
                      ? 'border-emerald-200 bg-emerald-50/40'
                      : 'border-rose-200 bg-rose-50/40'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    {isOk ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="text-[11px] font-semibold text-stone-500">
                        Pregunta {idx + 1} · {EJE_META[q.eje].short} · {q.contentLabel}
                      </div>
                      <p className="text-sm font-semibold text-stone-900">{q.prompt}</p>
                      <p className="text-xs text-stone-700">
                        Tu respuesta:{' '}
                        <strong className={isOk ? 'text-emerald-800' : 'text-rose-800'}>
                          {picked >= 0 ? q.options[picked] : 'Sin responder'}
                        </strong>
                      </p>
                      {!isOk && (
                        <p className="text-xs text-emerald-800">
                          Respuesta correcta: <strong>{q.options[q.correctIndex]}</strong>
                        </p>
                      )}
                      {q.explanation && (
                        <p className="text-xs text-stone-600 pt-1">{q.explanation}</p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-stone-100">
            <button
              type="button"
              onClick={() => startQuiz(activeQuiz)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-stone-300 bg-white text-xs font-bold text-stone-800 hover:border-amber-700 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reintentar</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveQuizId(null);
                setLastQuizResult(null);
                setArcsResponses({});
                setLastArcsResult(null);
                setArcsPhase(activeQuiz.category === 'pretest' ? 'pretest' : 'postest');
                setArcsUnitId(activeQuiz.unitId);
                setArcsMode(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-700 text-white text-xs font-bold hover:bg-amber-800 cursor-pointer"
            >
              <Heart className="w-4 h-4" />
              <span>Responder encuesta de motivación ARCS</span>
            </button>
            <button
              type="button"
              onClick={exitRunner}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-stone-900 text-white text-xs font-bold hover:bg-stone-800 cursor-pointer ml-auto"
            >
              <span>Listo</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  // --- RUNNER: ACTIVE ACADEMIC QUIZ ---
  if (activeQuiz) {
    const q = activeQuiz.questions[currentQuestionIdx];
    const picked = selectedAnswers[q.id];
    const hasPicked = picked !== undefined;
    const isLast = currentQuestionIdx === activeQuiz.questions.length - 1;
    const answeredCount = activeQuiz.questions.filter(
      (item) => selectedAnswers[item.id] !== undefined
    ).length;
    const progressPct = Math.round(((currentQuestionIdx + 1) / activeQuiz.questions.length) * 100);

    return (
      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={exitRunner}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-600 hover:text-amber-800 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Salir del cuestionario</span>
          </button>

          <label className="inline-flex items-center gap-2 text-xs text-stone-600 cursor-pointer">
            <input
              type="checkbox"
              checked={instantFeedback}
              onChange={(e) => setInstantFeedback(e.target.checked)}
              className="accent-amber-700"
            />
            <span>Retroalimentación inmediata</span>
          </label>
        </div>

        <div className="bg-white border border-stone-200 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-stone-500">
              <span className="text-amber-800 font-bold">{activeQuiz.title}</span>
              <span className="font-mono tabular-nums">
                {currentQuestionIdx + 1} / {activeQuiz.questions.length}
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-stone-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-amber-600 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-stone-500">
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: EJE_META[q.eje].color }}
              />
              <span>{EJE_META[q.eje].label}</span>
              <span>·</span>
              <span>{q.contentLabel}</span>
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-stone-900 leading-snug">
              {currentQuestionIdx + 1}. {q.prompt}
            </h2>
          </div>

          <div className="space-y-2.5">
            {q.options.map((opt, idx) => {
              const letter = ['a', 'b', 'c', 'd'][idx];
              const isSelected = picked === idx;
              const isCorrect = idx === q.correctIndex;
              let btnClass =
                'border-stone-200 bg-[#FAF9F6] hover:border-amber-600 hover:bg-amber-50/50 text-stone-800';
              if (instantFeedback && hasPicked) {
                if (isCorrect) {
                  btnClass = 'border-emerald-500 bg-emerald-50 text-emerald-950';
                } else if (isSelected) {
                  btnClass = 'border-rose-400 bg-rose-50 text-rose-950';
                } else {
                  btnClass = 'border-stone-200 bg-stone-50 text-stone-400';
                }
              } else if (isSelected) {
                btnClass = 'border-amber-700 bg-amber-50 text-stone-900 ring-2 ring-amber-200';
              }

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() =>
                    setSelectedAnswers((prev) => ({
                      ...prev,
                      [q.id]: idx,
                    }))
                  }
                  className={`w-full text-left rounded-2xl border-2 px-4 py-3.5 flex items-center gap-3 transition-all cursor-pointer ${btnClass}`}
                >
                  <span className="w-7 h-7 rounded-full border border-current/30 bg-white/80 font-mono text-xs font-bold flex items-center justify-center uppercase shrink-0">
                    {letter}
                  </span>
                  <span className="text-sm sm:text-[15px] font-medium flex-1">{opt}</span>
                  {instantFeedback && hasPicked && isCorrect && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                  )}
                  {instantFeedback && hasPicked && isSelected && !isCorrect && (
                    <XCircle className="w-5 h-5 text-rose-700 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {instantFeedback && hasPicked && q.explanation && (
            <div
              className={`rounded-2xl border p-4 text-xs sm:text-sm leading-relaxed ${
                picked === q.correctIndex
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : 'border-amber-200 bg-amber-50 text-amber-950'
              }`}
            >
              <strong>
                {picked === q.correctIndex
                  ? '¡Excelente! '
                  : 'Buen intento, aprende esto: '}
              </strong>
              {q.explanation}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-stone-100">
            <button
              type="button"
              disabled={currentQuestionIdx === 0}
              onClick={() => setCurrentQuestionIdx((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-stone-200 bg-white text-xs font-semibold text-stone-700 disabled:opacity-40 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Anterior</span>
            </button>

            <span className="text-xs font-mono text-stone-500 tabular-nums">
              Respondidas: {answeredCount}/{activeQuiz.questions.length}
            </span>

            {isLast ? (
              <button
                type="button"
                disabled={answeredCount < activeQuiz.questions.length}
                onClick={handleFinishQuiz}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-700 text-white text-xs font-bold hover:bg-emerald-800 disabled:opacity-40 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Calificar prueba</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() =>
                  setCurrentQuestionIdx((i) => Math.min(activeQuiz.questions.length - 1, i + 1))
                }
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-stone-900 text-white text-xs font-bold hover:bg-amber-700 cursor-pointer"
              >
                <span>Siguiente</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </section>
    );
  }

  // --- RUNNER: ARCS MOTIVATION QUESTIONNAIRE (ANEXO D) ---
  if (arcsMode) {
    const answeredCount = activeArcsItems.filter((item) => arcsResponses[item.id] !== undefined).length;
    const allAnswered = activeArcsItems.length > 0 && answeredCount === activeArcsItems.length;

    if (lastArcsResult) {
      return (
        <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
          <button
            type="button"
            onClick={exitRunner}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-600 hover:text-amber-800 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver a Cuestionarios</span>
          </button>

          <div className="bg-white border border-stone-200 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-100 pb-5">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                  <Sparkles className="w-4 h-4" />
                  <span>¡Gracias por responder! · Anexo D</span>
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-stone-900 mt-1">
                  Tu perfil de motivación ARCS
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  {student.name} · Aplicación{' '}
                  {lastArcsResult.phase === 'pretest' ? 'Pretest (1.er quimestre)' : 'Postest (2.º quimestre)'}
                </p>
              </div>

              <div className="px-5 py-3 rounded-2xl bg-[#FAF7F0] border border-amber-200 text-center">
                <div className="font-mono text-3xl font-bold text-stone-900 tabular-nums">
                  {lastArcsResult.totalScore}/{lastArcsResult.maxScore}
                </div>
                <div className="text-[11px] font-semibold text-stone-500">
                  Promedio {lastArcsResult.globalAvg.toFixed(2)} / 3.00
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {(['atencion', 'relevancia', 'confianza', 'satisfaccion'] as ArcsDimension[]).map(
                (dim) => {
                  const meta = ARCS_DIMENSION_META[dim];
                  const avg = lastArcsResult.dimensionAvgs[dim];
                  const total = lastArcsResult.dimensionTotals[dim];
                  const count = activeArcsItems.filter((i) => i.dimension === dim).length;
                  const maxDim = count * 3;
                  return (
                    <div
                      key={dim}
                      className={`rounded-2xl border p-4 space-y-2 ${meta.bgClass} ${meta.borderClass}`}
                    >
                      <div className={`text-xs font-bold ${meta.textClass}`}>{meta.label}</div>
                      <div className="font-mono text-2xl font-bold text-stone-900 tabular-nums">
                        {total}/{maxDim}
                      </div>
                      <div className="text-[11px] text-stone-600 font-mono">
                        Promedio {avg.toFixed(2)} / 3.00
                      </div>
                    </div>
                  );
                }
              )}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={exitRunner}
                className="px-5 py-2.5 rounded-xl bg-stone-900 text-white text-xs font-bold hover:bg-amber-700 cursor-pointer"
              >
                Volver a Cuestionarios
              </button>
            </div>
          </div>
        </section>
      );
    }

    return (
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <button
          type="button"
          onClick={exitRunner}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-600 hover:text-amber-800 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver a Cuestionarios</span>
        </button>

        <div className="bg-white border border-stone-200 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-800">
              <Heart className="w-4 h-4" />
              <span>Anexo D · Modelo ARCS (Keller)</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-stone-900">
              Cuestionario de motivación escolar
            </h2>
            <p className="text-sm text-stone-600 leading-relaxed">
              Lee cada pregunta con calma y marca la opción que más se parezca a lo que sientes:{' '}
              <strong>Siempre (3 pts)</strong>, <strong>A veces (2 pts)</strong> o{' '}
              <strong>Nunca (1 pt)</strong>. No hay respuestas buenas ni malas y esto no es una nota.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 p-3 rounded-2xl bg-[#FAF9F6] border border-stone-200">
            <div className="inline-flex p-1 bg-[#F3F1EC] rounded-xl border border-stone-200">
              <button
                type="button"
                onClick={() => setArcsPhase('pretest')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
                  arcsPhase === 'pretest' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600'
                }`}
              >
                Pretest (1.er quimestre)
              </button>
              <button
                type="button"
                onClick={() => setArcsPhase('postest')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
                  arcsPhase === 'postest' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600'
                }`}
              >
                Postest (2.º quimestre)
              </button>
            </div>

            <select
              value={arcsUnitId}
              onChange={(e) => setArcsUnitId(e.target.value as UnitId | 'all')}
              className="rounded-xl border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-800"
            >
              <option value="all">General (Todo el curso)</option>
              {UNITS.map((u) => (
                <option key={u.id} value={u.id}>
                  Al cerrar Unidad {u.number}: {u.title}
                </option>
              ))}
            </select>

            <span className="ml-auto text-xs font-mono text-stone-600 tabular-nums">
              {answeredCount}/{activeArcsItems.length} respondidas
            </span>
          </div>

          <div className="space-y-3">
            {activeArcsItems.map((item, idx) => {
              const dimMeta = ARCS_DIMENSION_META[item.dimension];
              const val = arcsResponses[item.id];
              return (
                <div
                  key={item.id}
                  className="rounded-2xl border border-stone-200 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#FAF9F6]/60"
                >
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-[11px] font-bold">
                      <span className="font-mono text-stone-400">#{idx + 1}</span>
                      <span className={dimMeta.textClass}>{dimMeta.label}</span>
                    </div>
                    <p className="text-sm font-medium text-stone-900 leading-snug">{item.prompt}</p>
                  </div>

                  <div className="grid grid-cols-3 gap-2 shrink-0">
                    {(
                      [
                        { v: 3 as const, label: 'Siempre', pts: '3 pts', active: 'bg-emerald-700 text-white border-emerald-700' },
                        { v: 2 as const, label: 'A veces', pts: '2 pts', active: 'bg-amber-600 text-white border-amber-600' },
                        { v: 1 as const, label: 'Nunca', pts: '1 pt', active: 'bg-rose-600 text-white border-rose-600' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.v}
                        type="button"
                        onClick={() =>
                          setArcsResponses((prev) => ({
                            ...prev,
                            [item.id]: opt.v,
                          }))
                        }
                        className={`px-3 py-2 rounded-xl border text-center transition-colors cursor-pointer ${
                          val === opt.v
                            ? opt.active
                            : 'bg-white border-stone-200 text-stone-700 hover:border-amber-500'
                        }`}
                      >
                        <div className="text-xs font-bold">{opt.label}</div>
                        <div className="text-[10px] opacity-80">{opt.pts}</div>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-stone-100">
            <span className="text-xs text-stone-500">
              {allAnswered
                ? 'Listo para guardar tus respuestas.'
                : `Te faltan ${activeArcsItems.length - answeredCount} preguntas por responder.`}
            </span>
            <button
              type="button"
              disabled={!allAnswered}
              onClick={handleFinishArcs}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-amber-700 text-white text-xs font-bold hover:bg-amber-800 disabled:opacity-40 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Guardar cuestionario ARCS</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  // --- MAIN OVERVIEW: CUESTIONARIOS TAB ---
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Card */}
      <div className="rounded-3xl bg-white border border-stone-200 p-6 sm:p-8 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="max-w-2xl space-y-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800">
            <ClipboardCheck className="w-4 h-4" />
            <span>{student.name} · Evaluaciones y Motivación ARCS</span>
          </div>
          <h2 className="font-display text-2xl sm:text-4xl font-bold text-stone-900 leading-tight">
            Cuestionarios y evaluaciones
          </h2>
          <p className="text-sm text-stone-600 leading-relaxed">
            Resuelve el pretest, el postest, las evaluaciones al finalizar cada unidad (escala
            oficial DAR, AAR, PAAR y NAAR sobre 10) y el cuestionario de motivación escolar ARCS.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 shrink-0 w-full lg:w-auto">
          <div className="rounded-2xl bg-[#FAF9F6] border border-stone-200 p-3.5 text-center">
            <div className="text-[10px] font-semibold uppercase tracking-wide text-stone-500">
              Pretest
            </div>
            <div className="font-mono text-xl font-bold text-stone-900 mt-1 tabular-nums">
              {latestPre ? latestPre.grade10.toFixed(1) : '—'}
            </div>
            <div className="text-[10px] text-stone-500">
              {latestPre ? latestPre.level : 'Pendiente'}
            </div>
          </div>

          <div className="rounded-2xl bg-[#FAF9F6] border border-stone-200 p-3.5 text-center">
            <div className="text-[10px] font-semibold uppercase tracking-wide text-stone-500">
              Postest
            </div>
            <div className="font-mono text-xl font-bold text-stone-900 mt-1 tabular-nums">
              {latestPost ? latestPost.grade10.toFixed(1) : '—'}
            </div>
            <div className="text-[10px] text-stone-500">
              {latestPost ? latestPost.level : 'Pendiente'}
            </div>
          </div>

          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3.5 text-center">
            <div className="text-[10px] font-semibold uppercase tracking-wide text-amber-800">
              ARCS
            </div>
            <div className="font-mono text-xl font-bold text-amber-950 mt-1 tabular-nums">
              {latestArcs ? `${latestArcs.globalAvg.toFixed(2)}` : '—'}
            </div>
            <div className="text-[10px] text-amber-800">
              {latestArcs ? `${latestArcs.totalScore}/${latestArcs.maxScore}` : 'de 3.00'}
            </div>
          </div>
        </div>
      </div>

      {/* Featured ARCS Card */}
      <div className="rounded-3xl border border-amber-300 bg-[#FAF7F0] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-900">
            <Heart className="w-4 h-4 text-amber-700" />
            <span>Anexo D · Escala de motivación escolar ARCS ({activeArcsItems.length} ítems)</span>
          </div>
          <h3 className="text-lg font-bold text-stone-900">
            ¿Cómo te sientes aprendiendo Ciencias Sociales con juegos?
          </h3>
          <p className="text-xs sm:text-sm text-stone-600">
            Evalúa Atención, Relevancia, Confianza y Satisfacción con opciones Siempre (3), A veces
            (2) y Nunca (1). No lleva nota.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setArcsResponses({});
            setLastArcsResult(null);
            setArcsPhase(latestArcs?.phase === 'pretest' ? 'postest' : 'pretest');
            setArcsUnitId('all');
            setArcsMode(true);
          }}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-amber-700 text-white text-xs sm:text-sm font-bold hover:bg-amber-800 transition-colors cursor-pointer shrink-0"
        >
          <Sparkles className="w-4 h-4" />
          <span>Responder encuesta ARCS</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap gap-1 p-1 bg-[#F3F1EC] border border-stone-200 rounded-xl">
          {(
            [
              { id: 'all', label: 'Todos' },
              { id: 'pretest', label: 'Pretest' },
              { id: 'postest', label: 'Postest' },
              { id: 'unidad', label: 'Por unidad' },
              { id: 'custom', label: 'Docente' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCategoryFilter(tab.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
                categoryFilter === tab.id
                  ? 'bg-white text-stone-900 shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <select
          value={unitFilter}
          onChange={(e) => setUnitFilter(e.target.value as UnitId | 'all')}
          className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-medium text-stone-800"
        >
          <option value="all">Todas las unidades</option>
          {UNITS.map((u) => (
            <option key={u.id} value={u.id}>
              Unidad {u.number}: {u.title}
            </option>
          ))}
        </select>
      </div>

      {/* Quiz Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredQuizzes.map((quiz) => {
          const catMeta = CATEGORY_META[quiz.category];
          const bestSub = studentQuizSubs
            .filter((s) => s.quizId === quiz.id)
            .sort((a, b) => b.grade10 - a.grade10)[0];
          const levelMeta = bestSub ? PERFORMANCE_LEVEL_META[bestSub.level] : null;

          return (
            <article
              key={quiz.id}
              className="rounded-2xl bg-white border border-stone-200 p-5 flex flex-col justify-between gap-4 hover:border-amber-500 transition-colors shadow-2xs"
            >
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-[10.5px] font-bold ${catMeta.badgeClass}`}
                  >
                    {catMeta.label}
                  </span>
                  {levelMeta && (
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-mono font-bold ${levelMeta.badgeClass}`}
                    >
                      <Award className="w-3 h-3" />
                      {bestSub.grade10.toFixed(1)} · {levelMeta.code}
                    </span>
                  )}
                </div>

                <h3 className="text-base font-bold text-stone-900 leading-snug">{quiz.title}</h3>
                <p className="text-xs text-stone-600 leading-relaxed line-clamp-3">
                  {quiz.description}
                </p>
              </div>

              <div className="pt-3 border-t border-stone-100 flex items-center justify-between gap-3">
                <div className="text-[11px] font-mono text-stone-500">
                  {quiz.questions.length} preguntas · {quiz.unitId === 'all' ? 'General' : quiz.unitId.toUpperCase()}
                </div>
                <button
                  type="button"
                  onClick={() => startQuiz(quiz)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-stone-900 text-white text-xs font-bold hover:bg-amber-700 cursor-pointer transition-colors"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>{bestSub ? 'Volver a intentar' : 'Iniciar'}</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Official Performance Scale Legend */}
      <div className="rounded-2xl bg-white border border-stone-200 p-5 space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-stone-800">
          <BookOpenCheck className="w-4 h-4 text-amber-700" />
          <span>Escala oficial de calificación (sobre 10.00 puntos)</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {(['DAR', 'AAR', 'PAAR', 'NAAR'] as const).map((code) => {
            const meta = PERFORMANCE_LEVEL_META[code];
            return (
              <div key={code} className={`rounded-xl border px-3 py-2 ${meta.badgeClass}`}>
                <div className="flex items-center justify-between text-xs font-mono font-black">
                  <span>{meta.code}</span>
                  <span>{meta.range}</span>
                </div>
                <div className="text-[11px] mt-0.5 leading-snug">{meta.label}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Attempt History */}
      {(studentQuizSubs.length > 0 || studentArcsSubs.length > 0) && (
        <div className="rounded-2xl bg-white border border-stone-200 p-5 space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-stone-900">
            <History className="w-4 h-4 text-amber-700" />
            <span>Mis intentos recientes</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-stone-200 text-stone-500">
                  <th className="py-2 pr-3 font-semibold">Evaluación</th>
                  <th className="py-2 px-3 font-semibold">Tipo</th>
                  <th className="py-2 px-3 font-semibold">Resultado</th>
                  <th className="py-2 px-3 font-semibold">Nivel</th>
                  <th className="py-2 pl-3 font-semibold text-right">Fecha</th>
                </tr>
              </thead>
              <tbody>
                {studentQuizSubs.slice(0, 10).map((sub) => (
                  <tr key={sub.id} className="border-b border-stone-100">
                    <td className="py-2.5 pr-3 font-medium text-stone-900">{sub.quizTitle}</td>
                    <td className="py-2.5 px-3 text-stone-600">{CATEGORY_META[sub.category].label}</td>
                    <td className="py-2.5 px-3 font-mono font-bold text-stone-900 tabular-nums">
                      {sub.grade10.toFixed(2)} / 10 ({sub.score}/{sub.total})
                    </td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`inline-flex px-2 py-0.5 rounded-full border text-[10px] font-mono font-bold ${PERFORMANCE_LEVEL_META[sub.level].badgeClass}`}
                      >
                        {sub.level}
                      </span>
                    </td>
                    <td className="py-2.5 pl-3 text-right text-stone-500 tabular-nums">
                      {formatDateEs(sub.completedAt)}
                    </td>
                  </tr>
                ))}
                {studentArcsSubs.slice(0, 5).map((sub) => (
                  <tr key={sub.id} className="border-b border-stone-100">
                    <td className="py-2.5 pr-3 font-medium text-stone-900">
                      Cuestionario de motivación ARCS ({sub.phase === 'pretest' ? 'Pretest' : 'Postest'})
                    </td>
                    <td className="py-2.5 px-3 text-amber-800">Anexo D</td>
                    <td className="py-2.5 px-3 font-mono font-bold text-stone-900 tabular-nums">
                      {sub.totalScore}/{sub.maxScore} (prom. {sub.globalAvg.toFixed(2)})
                    </td>
                    <td className="py-2.5 px-3 text-stone-500">Sin nota</td>
                    <td className="py-2.5 pl-3 text-right text-stone-500 tabular-nums">
                      {formatDateEs(sub.completedAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
};
