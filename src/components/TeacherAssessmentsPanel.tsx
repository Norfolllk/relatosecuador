import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BarChart3,
  ClipboardList,
  Copy,
  Download,
  Edit3,
  Eye,
  FileSpreadsheet,
  Heart,
  Plus,
  RotateCcw,
  Save,
  Trash2,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ARCS_DIMENSION_META,
  EJE_META,
  OBSERVATION_DEFAULT_INDICATORS,
  PERFORMANCE_LEVEL_META,
  REFERENCE_ANEXO_K_ITEMS,
  REFERENCE_ANEXO_K_SUMMARY,
} from '../data/defaultAssessments';
import { UNITS } from '../data/curriculum';
import {
  AcademicQuiz,
  ArcsDimension,
  ArcsItem,
  ArcsSubmission,
  AssessmentQuestion,
  CurriculumEje,
  LudicSessionRecord,
  ObservationRecord,
  PerformanceLevel,
  QuizCategory,
  QuizSubmission,
} from '../types/assessments';
import { UnitId } from '../types/curriculum';
import { StudentProfile } from '../types/studio';
import {
  buildConsolidatedAnnexJCsv,
  generateObservationId,
  generateSessionId,
  latestFor,
} from '../utils/assessmentStore';
import { downloadTextFile } from '../utils/studioStore';

interface TeacherAssessmentsPanelProps {
  students: StudentProfile[];
  quizzes: AcademicQuiz[];
  arcsItems: ArcsItem[];
  quizSubmissions: QuizSubmission[];
  arcsSubmissions: ArcsSubmission[];
  observations: ObservationRecord[];
  ludicSessions: LudicSessionRecord[];
  onSaveQuiz: (quiz: AcademicQuiz) => void;
  onDeleteQuiz: (quizId: string) => void;
  onSaveArcsItems: (items: ArcsItem[]) => void;
  onResetDefaults: () => void;
  onSaveObservation: (record: ObservationRecord) => void;
  onDeleteObservation: (id: string) => void;
  onSaveLudicSession: (record: LudicSessionRecord) => void;
  onDeleteLudicSession: (id: string) => void;
}

type PanelSubTab = 'stats' | 'anexo-j' | 'editor' | 'instrumentos';

const CATEGORY_LABELS: Record<QuizCategory, string> = {
  pretest: 'Pretest (1.er Q)',
  postest: 'Postest (2.º Q)',
  unidad: 'Cierre de unidad',
  custom: 'Personalizado',
};

function createEmptyQuestion(): AssessmentQuestion {
  return {
    id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    eje: 'eje1',
    unitId: 'u3',
    contentLabel: 'Nuevo contenido evaluado',
    prompt: 'Escribe aquí el enunciado de la pregunta...',
    options: ['Opción A', 'Opción B', 'Opción C', 'Opción D'],
    correctIndex: 0,
    explanation: '',
  };
}

export const TeacherAssessmentsPanel: React.FC<TeacherAssessmentsPanelProps> = ({
  students,
  quizzes,
  arcsItems,
  quizSubmissions,
  arcsSubmissions,
  observations,
  ludicSessions,
  onSaveQuiz,
  onDeleteQuiz,
  onSaveArcsItems,
  onResetDefaults,
  onSaveObservation,
  onDeleteObservation,
  onSaveLudicSession,
  onDeleteLudicSession,
}) => {
  const [subTab, setSubTab] = useState<PanelSubTab>('stats');
  const [statsSource, setStatsSource] = useState<'live' | 'reference'>('reference');
  const [selectedQuizId, setSelectedQuizId] = useState<string>(quizzes[0]?.id ?? '');
  const [editorMode, setEditorMode] = useState<'quizzes' | 'arcs'>('quizzes');
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  // Instrumentos (Anexos F & G) state
  const [instrumentTab, setInstrumentTab] = useState<'anexo-f' | 'anexo-g'>('anexo-f');
  const [obsTeacher, setObsTeacher] = useState('');
  const [obsDateWeek, setObsDateWeek] = useState('');
  const [obsActivity, setObsActivity] = useState('');
  const [obsPlatform, setObsPlatform] = useState('Relatos del Ecuador');
  const [obsPresent, setObsPresent] = useState(35);
  const [obsDuration, setObsDuration] = useState(45);
  const [obsDisruptive, setObsDisruptive] = useState(0);
  const [obsIncidents, setObsIncidents] = useState('');
  const [obsOffline, setObsOffline] = useState(false);
  const [obsNotes, setObsNotes] = useState('');
  const [obsScores, setObsScores] = useState<Record<string, { score: 1 | 2 | 3; note: string }>>(() =>
    Object.fromEntries(OBSERVATION_DEFAULT_INDICATORS.map((ind) => [ind.id, { score: 3, note: '' }]))
  );

  const [sessTitle, setSessTitle] = useState('');
  const [sessWeek, setSessWeek] = useState('');
  const [sessDcd, setSessDcd] = useState('');
  const [sessUrl, setSessUrl] = useState('');
  const [sessDuration, setSessDuration] = useState(45);
  const [sessExp, setSessExp] = useState('');
  const [sessRef, setSessRef] = useState('');
  const [sessConc, setSessConc] = useState('');
  const [sessApp, setSessApp] = useState('');
  const [sessMediation, setSessMediation] = useState('');
  const [sessOffline, setSessOffline] = useState('');
  const [sessFirstHits, setSessFirstHits] = useState('');
  const [sessAvgAttempts, setSessAvgAttempts] = useState('');
  const [sessAvgSec, setSessAvgSec] = useState('');
  const [sessHardest, setSessHardest] = useState('');
  const [sessEvidence, setSessEvidence] = useState('');
  const [sessAchieved, setSessAchieved] = useState(35);
  const [sessImprovements, setSessImprovements] = useState('');

  const showToast = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(null), 2600);
  };

  const selectedQuiz = useMemo(
    () => quizzes.find((q) => q.id === selectedQuizId) ?? quizzes[0] ?? null,
    [quizzes, selectedQuizId]
  );

  // Live metrics across recorded submissions
  const liveStats = useMemo(() => {
    const preSubs = quizSubmissions.filter((s) => s.category === 'pretest');
    const postSubs = quizSubmissions.filter((s) => s.category === 'postest');
    const avg = (arr: number[]) =>
      arr.length > 0 ? Number((arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(2)) : null;

    const preAvg = avg(preSubs.map((s) => s.grade10));
    const postAvg = avg(postSubs.map((s) => s.grade10));

    const levelCounts: Record<PerformanceLevel, number> = { DAR: 0, AAR: 0, PAAR: 0, NAAR: 0 };
    for (const s of quizSubmissions) {
      levelCounts[s.level] += 1;
    }

    const arcsPre = arcsSubmissions.filter((s) => s.phase === 'pretest');
    const arcsPost = arcsSubmissions.filter((s) => s.phase === 'postest');

    const dimAvg = (list: ArcsSubmission[], dim: ArcsDimension) =>
      list.length > 0
        ? Number((list.reduce((a, s) => a + s.dimensionAvgs[dim], 0) / list.length).toFixed(2))
        : 0;

    return {
      preCount: preSubs.length,
      postCount: postSubs.length,
      preAvg,
      postAvg,
      arcsPreGlobal: avg(arcsPre.map((s) => s.globalAvg)),
      arcsPostGlobal: avg(arcsPost.map((s) => s.globalAvg)),
      levelData: (['DAR', 'AAR', 'PAAR', 'NAAR'] as PerformanceLevel[]).map((code) => ({
        level: code,
        cantidad: levelCounts[code],
        color: PERFORMANCE_LEVEL_META[code].color,
      })),
      arcsChartData: (['atencion', 'relevancia', 'confianza', 'satisfaccion'] as ArcsDimension[]).map(
        (dim) => ({
          dimension: ARCS_DIMENSION_META[dim].label,
          Pretest: dimAvg(arcsPre, dim),
          Postest: dimAvg(arcsPost, dim),
        })
      ),
    };
  }, [quizSubmissions, arcsSubmissions]);

  const referenceArcsChartData = useMemo(
    () =>
      (['atencion', 'relevancia', 'confianza', 'satisfaccion'] as ArcsDimension[]).map((dim) => ({
        dimension: ARCS_DIMENSION_META[dim].label,
        Pretest: REFERENCE_ANEXO_K_SUMMARY.dimensions[dim].pretest,
        Postest: REFERENCE_ANEXO_K_SUMMARY.dimensions[dim].postest,
      })),
    []
  );

  // Annex J consolidated rows
  const annexJRows = useMemo(() => {
    return students.map((student, idx) => {
      const pre = latestFor(
        quizSubmissions,
        (s) => s.studentId === student.id && s.category === 'pretest'
      );
      const post = latestFor(
        quizSubmissions,
        (s) => s.studentId === student.id && s.category === 'postest'
      );
      const arcsPre = latestFor(
        arcsSubmissions,
        (s) => s.studentId === student.id && s.phase === 'pretest'
      );
      const arcsPost = latestFor(
        arcsSubmissions,
        (s) => s.studentId === student.id && s.phase === 'postest'
      );
      const diff = pre && post ? Number((post.grade10 - pre.grade10).toFixed(2)) : null;
      return { idx: idx + 1, student, pre, post, diff, arcsPre, arcsPost };
    });
  }, [students, quizSubmissions, arcsSubmissions]);

  const annexJAverages = useMemo(() => {
    const avgOf = (vals: number[]) =>
      vals.length > 0 ? (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2) : '—';
    return {
      pre: avgOf(annexJRows.filter((r) => r.pre).map((r) => r.pre!.grade10)),
      post: avgOf(annexJRows.filter((r) => r.post).map((r) => r.post!.grade10)),
      diff: avgOf(annexJRows.filter((r) => r.diff !== null).map((r) => r.diff!)),
      arcsPre: avgOf(annexJRows.filter((r) => r.arcsPre).map((r) => r.arcsPre!.totalScore)),
      arcsPost: avgOf(annexJRows.filter((r) => r.arcsPost).map((r) => r.arcsPost!.totalScore)),
    };
  }, [annexJRows]);

  const handleCreateQuiz = () => {
    const newQuiz: AcademicQuiz = {
      id: `quiz-custom-${Date.now()}`,
      title: 'Nuevo cuestionario',
      subtitle: 'Evaluación creada por el docente',
      description: 'Describe el objetivo de esta evaluación.',
      category: 'custom',
      unitId: 'u3',
      active: true,
      sourceRef: 'Docente',
      questions: [createEmptyQuestion()],
      updatedAt: new Date().toISOString(),
    };
    onSaveQuiz(newQuiz);
    setSelectedQuizId(newQuiz.id);
    setEditingQuestionId(newQuiz.questions[0].id);
    showToast('Nuevo cuestionario creado.');
  };

  const handleDuplicateQuiz = (quiz: AcademicQuiz) => {
    const copy: AcademicQuiz = {
      ...quiz,
      id: `quiz-copy-${Date.now()}`,
      title: `${quiz.title} (Copia)`,
      category: 'custom',
      questions: quiz.questions.map((q) => ({
        ...q,
        id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      })),
      updatedAt: new Date().toISOString(),
    };
    onSaveQuiz(copy);
    setSelectedQuizId(copy.id);
    showToast('Cuestionario duplicado.');
  };

  const updateSelectedQuiz = (patch: Partial<AcademicQuiz>) => {
    if (!selectedQuiz) return;
    onSaveQuiz({
      ...selectedQuiz,
      ...patch,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleAddQuestion = () => {
    if (!selectedQuiz) return;
    const q = createEmptyQuestion();
    q.unitId = selectedQuiz.unitId;
    updateSelectedQuiz({ questions: [...selectedQuiz.questions, q] });
    setEditingQuestionId(q.id);
  };

  const handleUpdateQuestion = (questionId: string, patch: Partial<AssessmentQuestion>) => {
    if (!selectedQuiz) return;
    updateSelectedQuiz({
      questions: selectedQuiz.questions.map((q) =>
        q.id === questionId ? { ...q, ...patch } : q
      ),
    });
  };

  const handleMoveQuestion = (index: number, delta: -1 | 1) => {
    if (!selectedQuiz) return;
    const target = index + delta;
    if (target < 0 || target >= selectedQuiz.questions.length) return;
    const next = [...selectedQuiz.questions];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    updateSelectedQuiz({ questions: next });
  };

  const handleDeleteQuestion = (questionId: string) => {
    if (!selectedQuiz) return;
    updateSelectedQuiz({
      questions: selectedQuiz.questions.filter((q) => q.id !== questionId),
    });
    if (editingQuestionId === questionId) setEditingQuestionId(null);
  };

  const handleAddArcsItem = () => {
    const nextNum = arcsItems.reduce((m, i) => Math.max(m, i.number), 0) + 1;
    const next: ArcsItem[] = [
      ...arcsItems,
      {
        id: `arcs-${Date.now()}`,
        number: nextNum,
        dimension: 'satisfaccion',
        prompt: 'Nueva pregunta de motivación ARCS...',
        active: true,
      },
    ];
    onSaveArcsItems(next);
    showToast('Ítem ARCS agregado.');
  };

  const handleSubmitObservation = (e: React.FormEvent) => {
    e.preventDefault();
    const record: ObservationRecord = {
      id: generateObservationId(),
      teacherName: obsTeacher.trim() || 'Docente 5.º EGB',
      dateWeek: obsDateWeek.trim() || new Date().toLocaleDateString('es-EC'),
      activityTitle: obsActivity.trim() || 'Sesión gamificada',
      platformUsed: obsPlatform.trim() || 'Relatos del Ecuador',
      studentsPresent: Number(obsPresent) || 0,
      durationMin: Number(obsDuration) || 45,
      indicators: OBSERVATION_DEFAULT_INDICATORS.map((ind) => ({
        id: ind.id,
        label: ind.label,
        score: obsScores[ind.id]?.score ?? 3,
        note: obsScores[ind.id]?.note ?? '',
      })),
      disruptiveCount: Number(obsDisruptive) || 0,
      technicalIncidents: obsIncidents.trim(),
      usedOfflineContingency: obsOffline,
      generalNotes: obsNotes.trim(),
      createdAt: new Date().toISOString(),
    };
    onSaveObservation(record);
    setObsActivity('');
    setObsIncidents('');
    setObsNotes('');
    showToast('Ficha de observación guardada (Anexo F).');
  };

  const handleSubmitSession = (e: React.FormEvent) => {
    e.preventDefault();
    const record: LudicSessionRecord = {
      id: generateSessionId(),
      activityTitle: sessTitle.trim() || 'Actividad lúdica web',
      weekDate: sessWeek.trim() || new Date().toLocaleDateString('es-EC'),
      dcd: sessDcd.trim(),
      platformUrl: sessUrl.trim(),
      durationMin: Number(sessDuration) || 45,
      phaseExperience: sessExp.trim(),
      phaseReflection: sessRef.trim(),
      phaseConceptualization: sessConc.trim(),
      phaseApplication: sessApp.trim(),
      mediation: sessMediation.trim(),
      offlineContingency: sessOffline.trim(),
      firstAttemptHitsPct: sessFirstHits.trim(),
      avgAttempts: sessAvgAttempts.trim(),
      avgResponseSec: sessAvgSec.trim(),
      hardestConceptFeedback: sessHardest.trim(),
      visualEvidenceRef: sessEvidence.trim(),
      studentsAchieved: Number(sessAchieved) || 0,
      improvements: sessImprovements.trim(),
      createdAt: new Date().toISOString(),
    };
    onSaveLudicSession(record);
    setSessTitle('');
    setSessExp('');
    setSessRef('');
    setSessConc('');
    setSessApp('');
    setSessImprovements('');
    showToast('Ficha ERCA guardada (Anexo G).');
  };

  return (
    <div className="space-y-6">
      {/* Sub-navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap p-1 bg-[#F3F1EC] rounded-xl border border-stone-200">
          {(
            [
              { id: 'stats', label: 'Estadísticas y Anexo K', icon: BarChart3 },
              { id: 'anexo-j', label: 'Registro Anexo J', icon: FileSpreadsheet },
              { id: 'editor', label: 'Editar cuestionarios', icon: Edit3 },
              { id: 'instrumentos', label: 'Observación y ERCA (F/G)', icon: ClipboardList },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  subTab === t.id
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {notice && (
          <div className="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">
            {notice}
          </div>
        )}
      </div>

      {/* SUBTAB 1: ESTADÍSTICAS & ANEXO K */}
      {subTab === 'stats' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-stone-200 rounded-2xl p-5">
              <div className="text-xs text-stone-500">Evaluaciones en plataforma</div>
              <div className="font-mono text-3xl font-bold text-stone-900 mt-1 tabular-nums">
                {quizSubmissions.length}
              </div>
              <div className="text-[11px] text-stone-500 mt-1">
                {liveStats.preCount} pretest · {liveStats.postCount} postest
              </div>
            </div>

            <div className="bg-white border border-stone-200 rounded-2xl p-5">
              <div className="text-xs text-stone-500">Promedio Pretest / Postest</div>
              <div className="font-mono text-2xl font-bold text-stone-900 mt-1 tabular-nums">
                {liveStats.preAvg !== null ? liveStats.preAvg.toFixed(2) : '—'} →{' '}
                {liveStats.postAvg !== null ? liveStats.postAvg.toFixed(2) : '—'}
              </div>
              <div className="text-[11px] text-stone-500 mt-1">Escala sobre 10.00</div>
            </div>

            <div className="bg-white border border-stone-200 rounded-2xl p-5">
              <div className="text-xs text-stone-500">ARCS en vivo (sobre 3.00)</div>
              <div className="font-mono text-2xl font-bold text-stone-900 mt-1 tabular-nums">
                {liveStats.arcsPreGlobal !== null ? liveStats.arcsPreGlobal.toFixed(2) : '—'} →{' '}
                {liveStats.arcsPostGlobal !== null ? liveStats.arcsPostGlobal.toFixed(2) : '—'}
              </div>
              <div className="text-[11px] text-stone-500 mt-1">
                {arcsSubmissions.length} encuestas guardadas
              </div>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5">
              <div className="text-xs text-amber-800 font-semibold">
                Referencia Anexo K (n = 35)
              </div>
              <div className="font-mono text-2xl font-bold text-amber-950 mt-1 tabular-nums">
                {REFERENCE_ANEXO_K_SUMMARY.globalPretest.toFixed(2)} →{' '}
                {REFERENCE_ANEXO_K_SUMMARY.globalPostest.toFixed(2)}
              </div>
              <div className="text-[11px] text-amber-800 mt-1">
                Línea base histórica del estudio
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex p-1 bg-[#F3F1EC] rounded-xl border border-stone-200">
              <button
                type="button"
                onClick={() => setStatsSource('reference')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
                  statsSource === 'reference'
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-600'
                }`}
              >
                Línea base Anexo K (n = 35)
              </button>
              <button
                type="button"
                onClick={() => setStatsSource('live')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
                  statsSource === 'live' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600'
                }`}
              >
                Resultados registrados en plataforma
              </button>
            </div>
            <span className="text-[11px] text-stone-500">
              {statsSource === 'reference'
                ? 'Datos publicados en el Anexo K (muestra censal de 35 estudiantes).'
                : 'Se actualiza automáticamente cuando los estudiantes responden Cuestionarios o ARCS.'}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-3">
              <h3 className="text-sm font-bold text-stone-900">
                Motivación ARCS por dimensión (1.00 a 3.00)
              </h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={statsSource === 'reference' ? referenceArcsChartData : liveStats.arcsChartData}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
                    <XAxis dataKey="dimension" tick={{ fontSize: 11 }} />
                    <YAxis domain={[0, 3]} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Bar dataKey="Pretest" fill="#A8A29E" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="Postest" fill="#B45309" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-3">
              <h3 className="text-sm font-bold text-stone-900">
                Distribución DAR / AAR / PAAR / NAAR (plataforma)
              </h3>
              <div className="h-64">
                {quizSubmissions.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-xs text-stone-500 text-center px-6">
                    Aún no hay evaluaciones enviadas en esta sesión. Cuando los estudiantes
                    respondan en la pestaña Cuestionarios, aquí aparecerá su distribución oficial.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={liveStats.levelData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
                      <XAxis dataKey="level" tick={{ fontSize: 12 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="cantidad" radius={[6, 6, 0, 0]}>
                        {liveStats.levelData.map((entry) => (
                          <Cell key={entry.level} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>
          </div>

          {/* Item-by-item Annex K table */}
          <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-4">
            <div>
              <h3 className="text-sm font-bold text-stone-900">
                Análisis pregunta por pregunta · Anexo K (12 ítems ARCS)
              </h3>
              <p className="text-xs text-stone-500 mt-0.5">
                Frecuencias de respuesta (Siempre / A veces / Nunca) comparando pretest (1.er
                quimestre) y postest (2.º quimestre) en la muestra de 35 estudiantes.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-stone-200 text-stone-500">
                    <th className="py-2 pr-3">#</th>
                    <th className="py-2 px-2">Dimensión</th>
                    <th className="py-2 px-2 min-w-[240px]">Pregunta</th>
                    <th className="py-2 px-2 text-center">Pretest (S/AV/N)</th>
                    <th className="py-2 px-2 text-center">Postest (S/AV/N)</th>
                    <th className="py-2 pl-2 text-right">Dif. Siempre</th>
                  </tr>
                </thead>
                <tbody>
                  {REFERENCE_ANEXO_K_ITEMS.map((item) => {
                    const dim = ARCS_DIMENSION_META[item.dimension];
                    const diff = item.postest.siempre - item.pretest.siempre;
                    return (
                      <tr key={item.number} className="border-b border-stone-100 align-top">
                        <td className="py-2.5 pr-3 font-mono font-bold text-stone-500">
                          {item.number}
                        </td>
                        <td className="py-2.5 px-2">
                          <span className={`font-semibold ${dim.textClass}`}>{dim.label}</span>
                        </td>
                        <td className="py-2.5 px-2">
                          <div className="text-stone-900 font-medium">{item.prompt}</div>
                          <div className="text-[11px] text-stone-500 mt-0.5">
                            {item.interpretation}
                          </div>
                        </td>
                        <td className="py-2.5 px-2 text-center font-mono text-stone-600 tabular-nums whitespace-nowrap">
                          {item.pretest.siempre} / {item.pretest.aveces} / {item.pretest.nunca}
                        </td>
                        <td className="py-2.5 px-2 text-center font-mono font-bold text-stone-900 tabular-nums whitespace-nowrap">
                          {item.postest.siempre} / {item.postest.aveces} / {item.postest.nunca}
                        </td>
                        <td className="py-2.5 pl-2 text-right font-mono font-bold text-emerald-700 tabular-nums whitespace-nowrap">
                          +{diff}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 2: REGISTRO CONSOLIDADO ANEXO J */}
      {subTab === 'anexo-j' && (
        <div className="bg-white border border-stone-200 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-stone-900">
                Registro consolidado de calificaciones y niveles · Anexo J
              </h3>
              <p className="text-xs text-stone-500 mt-0.5">
                Escala oficial: DAR (9.00–10.00), AAR (7.00–8.99), PAAR (4.01–6.99), NAAR (≤ 4.00).
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                const csv = buildConsolidatedAnnexJCsv(students, quizSubmissions, arcsSubmissions);
                downloadTextFile(
                  `anexo-j-calificaciones-${new Date().toISOString().slice(0, 10)}.csv`,
                  csv,
                  'text/csv;charset=utf-8;'
                );
                showToast('CSV Anexo J descargado.');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-stone-200 bg-white text-xs font-semibold text-stone-800 hover:border-amber-700 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Exportar CSV Anexo J</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-stone-200 text-stone-500">
                  <th className="py-2 pr-2">N.º</th>
                  <th className="py-2 px-2">Estudiante</th>
                  <th className="py-2 px-2">Paralelo</th>
                  <th className="py-2 px-2 text-center">Nota pretest</th>
                  <th className="py-2 px-2 text-center">Nivel pretest</th>
                  <th className="py-2 px-2 text-center">Nota postest</th>
                  <th className="py-2 px-2 text-center">Nivel postest</th>
                  <th className="py-2 px-2 text-center">Diferencia</th>
                  <th className="py-2 px-2 text-center">ARCS pre</th>
                  <th className="py-2 pl-2 text-center">ARCS post</th>
                </tr>
              </thead>
              <tbody>
                {annexJRows.map((row) => (
                  <tr key={row.student.id} className="border-b border-stone-100">
                    <td className="py-2.5 pr-2 font-mono text-stone-500">{row.idx}</td>
                    <td className="py-2.5 px-2 font-semibold text-stone-900">{row.student.name}</td>
                    <td className="py-2.5 px-2 text-stone-600">{row.student.parallel}</td>
                    <td className="py-2.5 px-2 text-center font-mono tabular-nums">
                      {row.pre ? row.pre.grade10.toFixed(2) : '—'}
                    </td>
                    <td className="py-2.5 px-2 text-center">
                      {row.pre ? (
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-full border text-[10px] font-mono font-bold ${PERFORMANCE_LEVEL_META[row.pre.level].badgeClass}`}
                        >
                          {row.pre.level}
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="py-2.5 px-2 text-center font-mono tabular-nums">
                      {row.post ? row.post.grade10.toFixed(2) : '—'}
                    </td>
                    <td className="py-2.5 px-2 text-center">
                      {row.post ? (
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-full border text-[10px] font-mono font-bold ${PERFORMANCE_LEVEL_META[row.post.level].badgeClass}`}
                        >
                          {row.post.level}
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="py-2.5 px-2 text-center font-mono font-bold tabular-nums">
                      {row.diff !== null ? (
                        <span className={row.diff >= 0 ? 'text-emerald-700' : 'text-rose-700'}>
                          {row.diff >= 0 ? `+${row.diff.toFixed(2)}` : row.diff.toFixed(2)}
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="py-2.5 px-2 text-center font-mono tabular-nums">
                      {row.arcsPre ? `${row.arcsPre.totalScore}/${row.arcsPre.maxScore}` : '—'}
                    </td>
                    <td className="py-2.5 pl-2 text-center font-mono tabular-nums">
                      {row.arcsPost ? `${row.arcsPost.totalScore}/${row.arcsPost.maxScore}` : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-[#FAF7F0] font-bold text-stone-900 border-t border-stone-300">
                  <td className="py-2.5 pr-2" />
                  <td className="py-2.5 px-2" colSpan={2}>
                    Promedio del curso
                  </td>
                  <td className="py-2.5 px-2 text-center font-mono tabular-nums">
                    {annexJAverages.pre}
                  </td>
                  <td className="py-2.5 px-2" />
                  <td className="py-2.5 px-2 text-center font-mono tabular-nums">
                    {annexJAverages.post}
                  </td>
                  <td className="py-2.5 px-2" />
                  <td className="py-2.5 px-2 text-center font-mono tabular-nums">
                    {annexJAverages.diff}
                  </td>
                  <td className="py-2.5 px-2 text-center font-mono tabular-nums">
                    {annexJAverages.arcsPre}
                  </td>
                  <td className="py-2.5 pl-2 text-center font-mono tabular-nums">
                    {annexJAverages.arcsPost}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}

      {/* SUBTAB 3: EDITOR CRUD (QUIZZES + ARCS) */}
      {subTab === 'editor' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex p-1 bg-[#F3F1EC] rounded-xl border border-stone-200">
              <button
                type="button"
                onClick={() => setEditorMode('quizzes')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
                  editorMode === 'quizzes' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600'
                }`}
              >
                Pruebas académicas ({quizzes.length})
              </button>
              <button
                type="button"
                onClick={() => setEditorMode('arcs')}
                className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
                  editorMode === 'arcs' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600'
                }`}
              >
                <Heart className="w-3.5 h-3.5 text-amber-700" />
                <span>Encuesta ARCS ({arcsItems.length})</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              {confirmReset ? (
                <div className="inline-flex items-center gap-2 bg-rose-50 border border-rose-200 rounded-xl px-3 py-1.5 text-xs">
                  <span className="text-rose-900 font-semibold">¿Restaurar Anexos D, E e I?</span>
                  <button
                    type="button"
                    onClick={() => {
                      onResetDefaults();
                      setConfirmReset(false);
                      showToast('Anexos base restaurados.');
                    }}
                    className="px-2 py-0.5 rounded-lg bg-rose-700 text-white font-bold cursor-pointer"
                  >
                    Sí
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="px-2 py-0.5 rounded-lg bg-white border border-stone-200 text-stone-700 cursor-pointer"
                  >
                    No
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-stone-200 bg-white text-xs font-semibold text-stone-700 hover:border-amber-700 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Restablecer anexos base</span>
                </button>
              )}
            </div>
          </div>

          {editorMode === 'quizzes' ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Left Quiz List */}
              <div className="lg:col-span-4 space-y-2.5">
                <button
                  type="button"
                  onClick={handleCreateQuiz}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-700 text-white text-xs font-bold hover:bg-amber-800 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Nuevo cuestionario</span>
                </button>

                <div className="space-y-2">
                  {quizzes.map((q) => {
                    const isSel = selectedQuiz?.id === q.id;
                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => {
                          setSelectedQuizId(q.id);
                          setEditingQuestionId(null);
                        }}
                        className={`w-full text-left rounded-2xl border p-3.5 transition-colors cursor-pointer ${
                          isSel
                            ? 'bg-[#FAF7F0] border-amber-600 shadow-xs'
                            : 'bg-white border-stone-200 hover:border-stone-300'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-[10px] font-bold">
                          <span className="text-amber-800">{CATEGORY_LABELS[q.category]}</span>
                          <span className={q.active ? 'text-emerald-700' : 'text-stone-400'}>
                            {q.active ? 'Activo' : 'Oculto'}
                          </span>
                        </div>
                        <div className="text-sm font-bold text-stone-900 mt-0.5 line-clamp-1">
                          {q.title}
                        </div>
                        <div className="text-[11px] font-mono text-stone-500 mt-1">
                          {q.questions.length} preguntas · {q.unitId === 'all' ? 'General' : q.unitId.toUpperCase()}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right Quiz Detail & Question Editor */}
              <div className="lg:col-span-8">
                {selectedQuiz ? (
                  <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-4">
                      <h3 className="text-base font-bold text-stone-900">
                        Editar cuestionario
                      </h3>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleDuplicateQuiz(selectedQuiz)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white text-xs font-semibold text-stone-700 hover:border-amber-600 cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>Duplicar</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteQuiz(selectedQuiz.id);
                            showToast('Cuestionario eliminado.');
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-200 bg-rose-50 text-xs font-semibold text-rose-800 hover:bg-rose-100 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Eliminar</span>
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="sm:col-span-2">
                        <label className="text-[11px] font-semibold text-stone-600">Título</label>
                        <input
                          type="text"
                          value={selectedQuiz.title}
                          onChange={(e) => updateSelectedQuiz({ title: e.target.value })}
                          className="w-full mt-1 rounded-xl border border-stone-200 px-3 py-2 text-sm text-stone-900"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-semibold text-stone-600">Tipo</label>
                        <select
                          value={selectedQuiz.category}
                          onChange={(e) =>
                            updateSelectedQuiz({ category: e.target.value as QuizCategory })
                          }
                          className="w-full mt-1 rounded-xl border border-stone-200 px-3 py-2 text-sm text-stone-900 bg-white"
                        >
                          <option value="pretest">Pretest (1.er quimestre)</option>
                          <option value="postest">Postest (2.º quimestre)</option>
                          <option value="unidad">Cierre de unidad</option>
                          <option value="custom">Personalizado</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-[11px] font-semibold text-stone-600">Unidad</label>
                        <select
                          value={selectedQuiz.unitId}
                          onChange={(e) =>
                            updateSelectedQuiz({ unitId: e.target.value as UnitId | 'all' })
                          }
                          className="w-full mt-1 rounded-xl border border-stone-200 px-3 py-2 text-sm text-stone-900 bg-white"
                        >
                          <option value="all">General (Todo el curso)</option>
                          {UNITS.map((u) => (
                            <option key={u.id} value={u.id}>
                              Unidad {u.number}: {u.title}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="sm:col-span-2">
                        <label className="text-[11px] font-semibold text-stone-600">Descripción</label>
                        <textarea
                          rows={2}
                          value={selectedQuiz.description}
                          onChange={(e) => updateSelectedQuiz({ description: e.target.value })}
                          className="w-full mt-1 rounded-xl border border-stone-200 px-3 py-2 text-sm text-stone-900"
                        />
                      </div>
                      <label className="inline-flex items-center gap-2 text-xs font-semibold text-stone-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedQuiz.active}
                          onChange={(e) => updateSelectedQuiz({ active: e.target.checked })}
                          className="accent-amber-700"
                        />
                        <span>Visible para estudiantes</span>
                      </label>
                    </div>

                    {/* Questions CRUD */}
                    <div className="pt-4 border-t border-stone-100 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-sm font-bold text-stone-900">
                          Preguntas ({selectedQuiz.questions.length})
                        </h4>
                        <button
                          type="button"
                          onClick={handleAddQuestion}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-stone-900 text-white text-xs font-bold hover:bg-amber-700 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Agregar pregunta</span>
                        </button>
                      </div>

                      <div className="space-y-2.5">
                        {selectedQuiz.questions.map((q, idx) => {
                          const isEditing = editingQuestionId === q.id;
                          return (
                            <div
                              key={q.id}
                              className="rounded-xl border border-stone-200 bg-[#FAF9F6]/70 p-3.5 space-y-3"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setEditingQuestionId(isEditing ? null : q.id)
                                  }
                                  className="text-left flex-1 min-w-0 cursor-pointer"
                                >
                                  <div className="text-[10px] font-semibold text-amber-800">
                                    #{idx + 1} · {EJE_META[q.eje].short} · {q.contentLabel}
                                  </div>
                                  <div className="text-sm font-semibold text-stone-900 truncate">
                                    {q.prompt}
                                  </div>
                                </button>
                                <div className="flex items-center gap-1 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => handleMoveQuestion(idx, -1)}
                                    disabled={idx === 0}
                                    className="p-1 rounded border border-stone-200 bg-white disabled:opacity-30 cursor-pointer"
                                    aria-label="Subir pregunta"
                                  >
                                    <ArrowUp className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleMoveQuestion(idx, 1)}
                                    disabled={idx === selectedQuiz.questions.length - 1}
                                    className="p-1 rounded border border-stone-200 bg-white disabled:opacity-30 cursor-pointer"
                                    aria-label="Bajar pregunta"
                                  >
                                    <ArrowDown className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setEditingQuestionId(isEditing ? null : q.id)
                                    }
                                    className="p-1 rounded border border-stone-200 bg-white text-stone-700 cursor-pointer"
                                    aria-label="Editar pregunta"
                                  >
                                    {isEditing ? (
                                      <Eye className="w-3.5 h-3.5" />
                                    ) : (
                                      <Edit3 className="w-3.5 h-3.5" />
                                    )}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteQuestion(q.id)}
                                    className="p-1 rounded border border-rose-200 bg-rose-50 text-rose-700 cursor-pointer"
                                    aria-label="Eliminar pregunta"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>

                              {isEditing && (
                                <div className="space-y-3 pt-3 border-t border-stone-200">
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                    <div>
                                      <label className="text-[10px] font-semibold text-stone-600">
                                        Eje temático
                                      </label>
                                      <select
                                        value={q.eje}
                                        onChange={(e) =>
                                          handleUpdateQuestion(q.id, {
                                            eje: e.target.value as CurriculumEje,
                                          })
                                        }
                                        className="w-full mt-0.5 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs"
                                      >
                                        <option value="eje1">{EJE_META.eje1.label}</option>
                                        <option value="eje2">{EJE_META.eje2.label}</option>
                                        <option value="eje3">{EJE_META.eje3.label}</option>
                                      </select>
                                    </div>
                                    <div>
                                      <label className="text-[10px] font-semibold text-stone-600">
                                        Contenido evaluado
                                      </label>
                                      <input
                                        type="text"
                                        value={q.contentLabel}
                                        onChange={(e) =>
                                          handleUpdateQuestion(q.id, {
                                            contentLabel: e.target.value,
                                          })
                                        }
                                        className="w-full mt-0.5 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs"
                                      />
                                    </div>
                                  </div>

                                  <div>
                                    <label className="text-[10px] font-semibold text-stone-600">
                                      Enunciado de la pregunta
                                    </label>
                                    <textarea
                                      rows={2}
                                      value={q.prompt}
                                      onChange={(e) =>
                                        handleUpdateQuestion(q.id, { prompt: e.target.value })
                                      }
                                      className="w-full mt-0.5 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs"
                                    />
                                  </div>

                                  <div className="space-y-1.5">
                                    <div className="text-[10px] font-semibold text-stone-600">
                                      Opciones (marca la respuesta correcta)
                                    </div>
                                    {q.options.map((opt, optIdx) => (
                                      <div key={optIdx} className="flex items-center gap-2">
                                        <input
                                          type="radio"
                                          name={`correct-${q.id}`}
                                          checked={q.correctIndex === optIdx}
                                          onChange={() =>
                                            handleUpdateQuestion(q.id, { correctIndex: optIdx })
                                          }
                                          className="accent-emerald-700"
                                        />
                                        <input
                                          type="text"
                                          value={opt}
                                          onChange={(e) => {
                                            const nextOpts = [...q.options] as [
                                              string,
                                              string,
                                              string,
                                              string,
                                            ];
                                            nextOpts[optIdx] = e.target.value;
                                            handleUpdateQuestion(q.id, { options: nextOpts });
                                          }}
                                          className="flex-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1 text-xs"
                                        />
                                      </div>
                                    ))}
                                  </div>

                                  <div>
                                    <label className="text-[10px] font-semibold text-stone-600">
                                      Explicación / retroalimentación
                                    </label>
                                    <input
                                      type="text"
                                      value={q.explanation}
                                      onChange={(e) =>
                                        handleUpdateQuestion(q.id, {
                                          explanation: e.target.value,
                                        })
                                      }
                                      className="w-full mt-0.5 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs"
                                    />
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-white border border-stone-200 rounded-2xl p-8 text-center text-sm text-stone-500">
                    Crea o selecciona un cuestionario para editarlo.
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* ARCS Items Editor */
            <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-stone-900">
                    Editor del cuestionario ARCS (Anexo D)
                  </h3>
                  <p className="text-xs text-stone-500">
                    Opciones fijas: Siempre (3 pts), A veces (2 pts), Nunca (1 pt).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAddArcsItem}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-700 text-white text-xs font-bold hover:bg-amber-800 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Agregar ítem ARCS</span>
                </button>
              </div>

              <div className="space-y-2.5">
                {arcsItems.map((item, idx) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-stone-200 bg-[#FAF9F6]/70 p-3 flex flex-col sm:flex-row sm:items-center gap-3"
                  >
                    <span className="font-mono text-xs font-bold text-stone-500 w-7 shrink-0">
                      #{idx + 1}
                    </span>
                    <select
                      value={item.dimension}
                      onChange={(e) => {
                        const next = arcsItems.map((it) =>
                          it.id === item.id
                            ? { ...it, dimension: e.target.value as ArcsDimension }
                            : it
                        );
                        onSaveArcsItems(next);
                      }}
                      className="rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-semibold"
                    >
                      <option value="atencion">Atención</option>
                      <option value="relevancia">Relevancia</option>
                      <option value="confianza">Confianza</option>
                      <option value="satisfaccion">Satisfacción</option>
                    </select>
                    <input
                      type="text"
                      value={item.prompt}
                      onChange={(e) => {
                        const next = arcsItems.map((it) =>
                          it.id === item.id ? { ...it, prompt: e.target.value } : it
                        );
                        onSaveArcsItems(next);
                      }}
                      className="flex-1 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs text-stone-900"
                    />
                    <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-stone-600 shrink-0 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={item.active}
                        onChange={(e) => {
                          const next = arcsItems.map((it) =>
                            it.id === item.id ? { ...it, active: e.target.checked } : it
                          );
                          onSaveArcsItems(next);
                        }}
                        className="accent-amber-700"
                      />
                      Activo
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        onSaveArcsItems(arcsItems.filter((it) => it.id !== item.id))
                      }
                      className="p-1.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 cursor-pointer shrink-0"
                      aria-label="Eliminar ítem ARCS"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* SUBTAB 4: INSTRUMENTOS DOCENTES (ANEXOS F Y G) */}
      {subTab === 'instrumentos' && (
        <div className="space-y-5">
          <div className="inline-flex p-1 bg-[#F3F1EC] rounded-xl border border-stone-200">
            <button
              type="button"
              onClick={() => setInstrumentTab('anexo-f')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
                instrumentTab === 'anexo-f' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600'
              }`}
            >
              Ficha de observación · Anexo F ({observations.length})
            </button>
            <button
              type="button"
              onClick={() => setInstrumentTab('anexo-g')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
                instrumentTab === 'anexo-g' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600'
              }`}
            >
              Sesión lúdica ERCA · Anexo G ({ludicSessions.length})
            </button>
          </div>

          {instrumentTab === 'anexo-f' ? (
            <div className="space-y-5">
              <form
                onSubmit={handleSubmitObservation}
                className="bg-white border border-stone-200 rounded-2xl p-5 space-y-4"
              >
                <h3 className="text-base font-bold text-stone-900">
                  Ficha de observación de aula (Anexo F)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    placeholder="Docente que observa"
                    value={obsTeacher}
                    onChange={(e) => setObsTeacher(e.target.value)}
                    className="rounded-xl border border-stone-200 px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Fecha y semana (ej. Sem. 4)"
                    value={obsDateWeek}
                    onChange={(e) => setObsDateWeek(e.target.value)}
                    className="rounded-xl border border-stone-200 px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Actividad lúdica (número y título)"
                    value={obsActivity}
                    onChange={(e) => setObsActivity(e.target.value)}
                    className="rounded-xl border border-stone-200 px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Plataforma utilizada"
                    value={obsPlatform}
                    onChange={(e) => setObsPlatform(e.target.value)}
                    className="rounded-xl border border-stone-200 px-3 py-2 text-xs"
                  />
                  <input
                    type="number"
                    min={0}
                    max={60}
                    placeholder="Estudiantes presentes (de 35)"
                    value={obsPresent}
                    onChange={(e) => setObsPresent(Number(e.target.value))}
                    className="rounded-xl border border-stone-200 px-3 py-2 text-xs"
                  />
                  <input
                    type="number"
                    min={5}
                    max={180}
                    placeholder="Duración (min)"
                    value={obsDuration}
                    onChange={(e) => setObsDuration(Number(e.target.value))}
                    className="rounded-xl border border-stone-200 px-3 py-2 text-xs"
                  />
                </div>

                <div className="space-y-2">
                  {OBSERVATION_DEFAULT_INDICATORS.map((ind, idx) => (
                    <div
                      key={ind.id}
                      className="rounded-xl border border-stone-200 bg-[#FAF9F6] p-3 flex flex-col md:flex-row md:items-center justify-between gap-3"
                    >
                      <div className="text-xs font-medium text-stone-900 flex-1">
                        <span className="font-mono font-bold text-stone-500 mr-1.5">
                          {idx + 1}.
                        </span>
                        {ind.label}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <select
                          value={obsScores[ind.id]?.score ?? 3}
                          onChange={(e) =>
                            setObsScores((prev) => ({
                              ...prev,
                              [ind.id]: {
                                score: Number(e.target.value) as 1 | 2 | 3,
                                note: prev[ind.id]?.note ?? '',
                              },
                            }))
                          }
                          className="rounded-lg border border-stone-200 bg-white px-2 py-1 text-xs font-semibold"
                        >
                          <option value={3}>Siempre (3)</option>
                          <option value={2}>A veces (2)</option>
                          <option value={1}>Nunca (1)</option>
                        </select>
                        <input
                          type="text"
                          placeholder="Nota"
                          value={obsScores[ind.id]?.note ?? ''}
                          onChange={(e) =>
                            setObsScores((prev) => ({
                              ...prev,
                              [ind.id]: {
                                score: prev[ind.id]?.score ?? 3,
                                note: e.target.value,
                              },
                            }))
                          }
                          className="w-36 rounded-lg border border-stone-200 bg-white px-2 py-1 text-xs"
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="number"
                    min={0}
                    placeholder="Conductas disruptivas"
                    value={obsDisruptive}
                    onChange={(e) => setObsDisruptive(Number(e.target.value))}
                    className="rounded-xl border border-stone-200 px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Incidencias técnicas / conexión"
                    value={obsIncidents}
                    onChange={(e) => setObsIncidents(e.target.value)}
                    className="rounded-xl border border-stone-200 px-3 py-2 text-xs sm:col-span-2"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-stone-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={obsOffline}
                      onChange={(e) => setObsOffline(e.target.checked)}
                      className="accent-amber-700"
                    />
                    Se usó el plan de contingencia sin conexión
                  </label>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-700 text-white text-xs font-bold hover:bg-amber-800 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Guardar ficha Anexo F</span>
                  </button>
                </div>

                <textarea
                  rows={2}
                  placeholder="Observaciones generales"
                  value={obsNotes}
                  onChange={(e) => setObsNotes(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 px-3 py-2 text-xs"
                />
              </form>

              {observations.length > 0 && (
                <div className="space-y-2.5">
                  {observations.map((obs) => (
                    <div
                      key={obs.id}
                      className="bg-white border border-stone-200 rounded-xl p-4 flex items-start justify-between gap-4"
                    >
                      <div className="space-y-1 text-xs">
                        <div className="font-bold text-stone-900">
                          {obs.activityTitle} · {obs.dateWeek}
                        </div>
                        <div className="text-stone-600">
                          {obs.teacherName} · {obs.studentsPresent} presentes · {obs.durationMin} min
                          {obs.usedOfflineContingency ? ' · Contingencia offline usada' : ''}
                        </div>
                        {obs.generalNotes && <p className="text-stone-700">{obs.generalNotes}</p>}
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteObservation(obs.id)}
                        className="p-1.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 cursor-pointer"
                        aria-label="Eliminar observación"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-5">
              <form
                onSubmit={handleSubmitSession}
                className="bg-white border border-stone-200 rounded-2xl p-5 space-y-4"
              >
                <h3 className="text-base font-bold text-stone-900">
                  Ficha de sesión lúdica web · Ciclo ERCA (Anexo G)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <input
                    type="text"
                    placeholder="Actividad lúdica (número y título)"
                    value={sessTitle}
                    onChange={(e) => setSessTitle(e.target.value)}
                    className="rounded-xl border border-stone-200 px-3 py-2 text-xs lg:col-span-2"
                  />
                  <input
                    type="text"
                    placeholder="Semana y fecha"
                    value={sessWeek}
                    onChange={(e) => setSessWeek(e.target.value)}
                    className="rounded-xl border border-stone-200 px-3 py-2 text-xs"
                  />
                  <input
                    type="number"
                    min={10}
                    max={180}
                    placeholder="Duración (min)"
                    value={sessDuration}
                    onChange={(e) => setSessDuration(Number(e.target.value))}
                    className="rounded-xl border border-stone-200 px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Destreza con criterio de desempeño (DCD)"
                    value={sessDcd}
                    onChange={(e) => setSessDcd(e.target.value)}
                    className="rounded-xl border border-stone-200 px-3 py-2 text-xs lg:col-span-2"
                  />
                  <input
                    type="text"
                    placeholder="Plataforma web y enlace"
                    value={sessUrl}
                    onChange={(e) => setSessUrl(e.target.value)}
                    className="rounded-xl border border-stone-200 px-3 py-2 text-xs lg:col-span-2"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <textarea
                    rows={2}
                    placeholder="Fase de Experiencia (minutos y actividad)"
                    value={sessExp}
                    onChange={(e) => setSessExp(e.target.value)}
                    className="rounded-xl border border-stone-200 px-3 py-2 text-xs"
                  />
                  <textarea
                    rows={2}
                    placeholder="Fase de Reflexión (minutos y actividad)"
                    value={sessRef}
                    onChange={(e) => setSessRef(e.target.value)}
                    className="rounded-xl border border-stone-200 px-3 py-2 text-xs"
                  />
                  <textarea
                    rows={2}
                    placeholder="Fase de Conceptualización (minutos y actividad)"
                    value={sessConc}
                    onChange={(e) => setSessConc(e.target.value)}
                    className="rounded-xl border border-stone-200 px-3 py-2 text-xs"
                  />
                  <textarea
                    rows={2}
                    placeholder="Fase de Aplicación (minutos y actividad)"
                    value={sessApp}
                    onChange={(e) => setSessApp(e.target.value)}
                    className="rounded-xl border border-stone-200 px-3 py-2 text-xs"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    placeholder="Aciertos al 1.er intento (%)"
                    value={sessFirstHits}
                    onChange={(e) => setSessFirstHits(e.target.value)}
                    className="rounded-xl border border-stone-200 px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Intentos promedio"
                    value={sessAvgAttempts}
                    onChange={(e) => setSessAvgAttempts(e.target.value)}
                    className="rounded-xl border border-stone-200 px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Tiempo medio respuesta (seg)"
                    value={sessAvgSec}
                    onChange={(e) => setSessAvgSec(e.target.value)}
                    className="rounded-xl border border-stone-200 px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Mediación docente"
                    value={sessMediation}
                    onChange={(e) => setSessMediation(e.target.value)}
                    className="rounded-xl border border-stone-200 px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Plan contingencia sin conexión"
                    value={sessOffline}
                    onChange={(e) => setSessOffline(e.target.value)}
                    className="rounded-xl border border-stone-200 px-3 py-2 text-xs"
                  />
                  <input
                    type="number"
                    min={0}
                    max={60}
                    placeholder="Lograron el objetivo (de 35)"
                    value={sessAchieved}
                    onChange={(e) => setSessAchieved(Number(e.target.value))}
                    className="rounded-xl border border-stone-200 px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Concepto más fallado y retroalimentación"
                    value={sessHardest}
                    onChange={(e) => setSessHardest(e.target.value)}
                    className="rounded-xl border border-stone-200 px-3 py-2 text-xs sm:col-span-2"
                  />
                  <input
                    type="text"
                    placeholder="Evidencia visual (n.º lámina)"
                    value={sessEvidence}
                    onChange={(e) => setSessEvidence(e.target.value)}
                    className="rounded-xl border border-stone-200 px-3 py-2 text-xs"
                  />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-end gap-3">
                  <textarea
                    rows={2}
                    placeholder="Observaciones y mejoras para la siguiente sesión"
                    value={sessImprovements}
                    onChange={(e) => setSessImprovements(e.target.value)}
                    className="flex-1 rounded-xl border border-stone-200 px-3 py-2 text-xs"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-700 text-white text-xs font-bold hover:bg-amber-800 cursor-pointer shrink-0"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Guardar sesión ERCA</span>
                  </button>
                </div>
              </form>

              {ludicSessions.length > 0 && (
                <div className="space-y-2.5">
                  {ludicSessions.map((s) => (
                    <div
                      key={s.id}
                      className="bg-white border border-stone-200 rounded-xl p-4 flex items-start justify-between gap-4"
                    >
                      <div className="space-y-1 text-xs">
                        <div className="font-bold text-stone-900">
                          {s.activityTitle} · {s.weekDate}
                        </div>
                        <div className="text-stone-600">
                          {s.studentsAchieved}/35 lograron el objetivo · {s.durationMin} min
                          {s.firstAttemptHitsPct ? ` · 1.er intento: ${s.firstAttemptHitsPct}` : ''}
                        </div>
                        {s.improvements && <p className="text-stone-700">{s.improvements}</p>}
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteLudicSession(s.id)}
                        className="p-1.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 cursor-pointer"
                        aria-label="Eliminar sesión ERCA"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
