import React, { useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  ClipboardList,
  Download,
  FileText,
  Gauge,
  MessageSquarePlus,
  Sparkles,
  Star,
  Target,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { UNITS } from '../data/curriculum';
import { CHAPTER_RELICS, FRAGMENTS_PER_RELIC } from '../data/relicsData';
import { TopicStory, UnitId } from '../types/curriculum';
import {
  FavoriteStudyFormat,
  StudentProfile,
  StudentSurveyResponse,
  StudySheetNote,
} from '../types/studio';
import {
  computeStudentGameAccuracy,
  computeStudentQuizAccuracy,
  downloadTextFile,
} from '../utils/studioStore';

interface StudentProgressExtrasProps {
  student: StudentProfile;
  stories: TopicStory[];
  onSubmitSurvey: (survey: Omit<StudentSurveyResponse, 'id' | 'studentId' | 'createdAt'>) => void;
  onSaveStudySheet: (sheet: Omit<StudySheetNote, 'id' | 'studentId' | 'createdAt'>) => void;
  onDeleteStudySheet: (sheetId: string) => void;
  onOpenStory: (story: TopicStory) => void;
}

const FORMAT_LABELS: Record<FavoriteStudyFormat, string> = {
  video: 'Videos narrados',
  historia: 'Historias ilustradas',
  juego: 'Juegos interactivos',
  glosario: 'Glosario visual',
};

function formatDateEs(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('es-EC', {
      day: '2-digit',
      month: 'short',
    });
  } catch {
    return iso;
  }
}

export const StudentProgressExtras: React.FC<StudentProgressExtrasProps> = ({
  student,
  stories,
  onSubmitSurvey,
  onSaveStudySheet,
  onDeleteStudySheet,
  onOpenStory,
}) => {
  // Survey form state
  const [surveyUnit, setSurveyUnit] = useState<UnitId | 'all'>('all');
  const [enjoyment, setEnjoyment] = useState<number>(4);
  const [clarity, setClarity] = useState<number>(4);
  const [confidence, setConfidence] = useState<number>(3);
  const [favoriteFormat, setFavoriteFormat] = useState<FavoriteStudyFormat>('video');
  const [improvementNote, setImprovementNote] = useState('');
  const [surveySavedMsg, setSurveySavedMsg] = useState<string | null>(null);

  // Study sheet form state
  const [sheetUnit, setSheetUnit] = useState<UnitId>('u3');
  const [strength, setStrength] = useState('');
  const [toImprove, setToImprove] = useState('');
  const [nextAction, setNextAction] = useState('');
  const [sheetSavedMsg, setSheetSavedMsg] = useState<string | null>(null);

  const surveys = student.surveys ?? [];
  const sheets = student.studySheets ?? [];

  const metrics = useMemo(() => {
    const readingPct = Math.round(
      (student.completedStoryIds.length / Math.max(1, stories.length)) * 100
    );
    const quizPct = computeStudentQuizAccuracy(student) ?? 0;
    const gamePct = computeStudentGameAccuracy(student) ?? 0;
    const collectedFrags = Object.values(student.relicFragments ?? {}).reduce(
      (s, arr) => s + Math.min(FRAGMENTS_PER_RELIC, arr.length),
      0
    );
    const maxFrags = Math.max(1, CHAPTER_RELICS.length * FRAGMENTS_PER_RELIC);
    const relicPct = Math.round((collectedFrags / maxFrags) * 100);

    const activeWeights: Array<{ val: number; w: number }> = [
      { val: readingPct, w: 0.35 },
      { val: relicPct, w: 0.2 },
    ];
    if (student.quizAttempts.length > 0) activeWeights.push({ val: quizPct, w: 0.25 });
    if (student.gameResults.length > 0) activeWeights.push({ val: gamePct, w: 0.2 });
    const wSum = activeWeights.reduce((a, b) => a + b.w, 0);
    const globalScore = Math.round(
      activeWeights.reduce((a, b) => a + b.val * (b.w / wSum), 0)
    );

    const levelLabel =
      globalScore >= 85
        ? 'Nivel sobresaliente'
        : globalScore >= 65
        ? 'Buen dominio'
        : globalScore >= 35
        ? 'En progreso'
        : 'Inicio de ruta';

    // Improvement delta comparing early vs recent evaluated attempts
    const evaluatedScores = [
      ...student.quizAttempts.map((q) => ({ ts: q.timestamp, pct: q.correct ? 100 : 0 })),
      ...student.gameResults.map((g) => ({
        ts: g.timestamp,
        pct: Math.round((g.score / Math.max(1, g.total)) * 100),
      })),
    ].sort((a, b) => new Date(a.ts).getTime() - new Date(b.ts).getTime());

    let improvementDelta: number | null = null;
    if (evaluatedScores.length >= 2) {
      const mid = Math.floor(evaluatedScores.length / 2);
      const firstHalf = evaluatedScores.slice(0, mid);
      const secondHalf = evaluatedScores.slice(mid);
      const avg1 = firstHalf.reduce((s, x) => s + x.pct, 0) / firstHalf.length;
      const avg2 = secondHalf.reduce((s, x) => s + x.pct, 0) / secondHalf.length;
      improvementDelta = Math.round(avg2 - avg1);
    }

    // Per-unit breakdown for strengths / areas to reinforce
    const unitScores = UNITS.map((unit) => {
      const uStories = stories.filter((st) => st.unitId === unit.id);
      const done = uStories.filter((st) => student.completedStoryIds.includes(st.id)).length;
      const uReadPct = Math.round((done / Math.max(1, uStories.length)) * 100);
      const uQuiz = student.quizAttempts.filter((q) => q.unitId === unit.id);
      const uQuizPct =
        uQuiz.length > 0
          ? Math.round((uQuiz.filter((q) => q.correct).length / uQuiz.length) * 100)
          : null;
      const uGames = student.gameResults.filter((g) => g.unitId === unit.id);
      const uGamePct =
        uGames.length > 0
          ? Math.round(
              uGames.reduce((s, r) => s + (r.score / Math.max(1, r.total)) * 100, 0) /
                uGames.length
            )
          : null;
      const composite =
        uQuizPct !== null && uGamePct !== null
          ? Math.round(uReadPct * 0.4 + uQuizPct * 0.3 + uGamePct * 0.3)
          : uQuizPct !== null
          ? Math.round(uReadPct * 0.55 + uQuizPct * 0.45)
          : uGamePct !== null
          ? Math.round(uReadPct * 0.55 + uGamePct * 0.45)
          : uReadPct;
      const nextStory = uStories.find((st) => !student.completedStoryIds.includes(st.id)) ?? uStories[0];
      return { unit, uReadPct, uQuizPct, uGamePct, composite, nextStory };
    });

    const sortedUnits = [...unitScores].sort((a, b) => b.composite - a.composite);
    const strongestUnit = sortedUnits[0];
    const weakestUnit = sortedUnits[sortedUnits.length - 1];

    return {
      readingPct,
      quizPct,
      gamePct,
      relicPct,
      globalScore,
      levelLabel,
      improvementDelta,
      evaluatedCount: evaluatedScores.length,
      unitScores,
      strongestUnit,
      weakestUnit,
    };
  }, [student, stories]);

  const badges = useMemo(
    () => [
      {
        id: 'first-story',
        title: 'Primer relato',
        desc: 'Completa 1 historia ilustrada',
        earned: student.completedStoryIds.length >= 1,
      },
      {
        id: 'reader-3',
        title: 'Lector constante',
        desc: 'Completa 3 o más historias',
        earned: student.completedStoryIds.length >= 3,
      },
      {
        id: 'quiz-star',
        title: 'Mente atenta',
        desc: 'Alcanza 75% o más en cuestionarios',
        earned: (computeStudentQuizAccuracy(student) ?? 0) >= 75 && student.quizAttempts.length >= 2,
      },
      {
        id: 'game-champ',
        title: 'Reto superado',
        desc: 'Juega 3 o más retos interactivos',
        earned: student.gameResults.length >= 3,
      },
      {
        id: 'survey-voice',
        title: 'Voz reflexiva',
        desc: 'Responde una encuesta de mejora',
        earned: surveys.length >= 1,
      },
      {
        id: 'sheet-maker',
        title: 'Ficha lista',
        desc: 'Crea tu primera ficha de estudio',
        earned: sheets.length >= 1,
      },
    ],
    [student, surveys.length, sheets.length]
  );

  const handleSurveySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmitSurvey({
      unitId: surveyUnit,
      enjoymentRating: enjoyment,
      clarityRating: clarity,
      confidenceLevel: confidence,
      favoriteFormat,
      improvementNote: improvementNote.trim(),
    });
    setImprovementNote('');
    setSurveySavedMsg('Encuesta guardada. Tu profesor ya puede revisar tus sugerencias.');
    window.setTimeout(() => setSurveySavedMsg(null), 4500);
  };

  const handleSheetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!strength.trim() && !toImprove.trim() && !nextAction.trim()) return;
    onSaveStudySheet({
      unitId: sheetUnit,
      strength: strength.trim() || 'Por completar',
      toImprove: toImprove.trim() || 'Repasar conceptos clave',
      nextAction: nextAction.trim() || 'Volver a leer una escena y jugar el reto',
    });
    setStrength('');
    setToImprove('');
    setNextAction('');
    setSheetSavedMsg('Ficha guardada en tu portafolio.');
    window.setTimeout(() => setSheetSavedMsg(null), 4000);
  };

  const handleDownloadStudentReport = () => {
    const lines = [
      `# Ficha de Resultados y Mejora — ${student.name} (${student.parallel})`,
      `Fecha: ${new Date().toLocaleDateString('es-EC')}`,
      '',
      `## Medidor global: ${metrics.globalScore}/100 (${metrics.levelLabel})`,
      `- Lectura: ${metrics.readingPct}% (${student.completedStoryIds.length}/${stories.length})`,
      `- Cuestionarios: ${student.quizAttempts.length > 0 ? `${metrics.quizPct}%` : 'Sin intentos'}`,
      `- Juegos: ${student.gameResults.length > 0 ? `${metrics.gamePct}%` : 'Sin partidas'}`,
      `- Reliquias: ${metrics.relicPct}%`,
      metrics.improvementDelta !== null
        ? `- Tendencia de mejora: ${metrics.improvementDelta >= 0 ? '+' : ''}${metrics.improvementDelta}%`
        : '- Tendencia de mejora: Completa al menos 2 evaluaciones para calcularla',
      '',
      '## Mis fichas de autoevaluación',
      ...sheets.map(
        (sh, i) =>
          `### ${i + 1}. Unidad ${sh.unitId.replace('u', '')} (${formatDateEs(sh.createdAt)})\n- Fortaleza: ${sh.strength}\n- Meta de mejora: ${sh.toImprove}\n- Próximo paso: ${sh.nextAction}`
      ),
      '',
      '## Mis encuestas recientes',
      ...surveys.map(
        (sv, i) =>
          `### ${i + 1}. ${sv.unitId === 'all' ? 'General' : `Unidad ${sv.unitId.replace('u', '')}`} (${formatDateEs(sv.createdAt)})\n- Disfrute: ${sv.enjoymentRating}/5 | Claridad: ${sv.clarityRating}/5 | Confianza: ${sv.confidenceLevel}/5\n- Formato favorito: ${FORMAT_LABELS[sv.favoriteFormat]}\n- Comentario: ${sv.improvementNote || '—'}`
      ),
    ];
    downloadTextFile(
      `ficha-resultados-${student.name.toLowerCase().replace(/\s+/g, '-')}.md`,
      lines.join('\n'),
      'text/markdown;charset=utf-8'
    );
  };

  return (
    <div className="space-y-6">
      {/* 1. Medidor global de resultado y mejora */}
      <div className="bg-white border border-stone-200 rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-amber-800">
              <Gauge className="w-4 h-4" />
              <span>Medidor de resultado y mejora</span>
            </div>
            <h3 className="text-xl font-bold text-stone-900">
              Tu termómetro de aprendizaje
            </h3>
            <p className="text-xs text-stone-600">
              Combina lectura, precisión en cuestionarios, retos jugados y avance en reliquias.
            </p>
          </div>
          <button
            type="button"
            onClick={handleDownloadStudentReport}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl border border-stone-200 bg-[#FAF9F6] text-stone-800 hover:border-amber-700 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Descargar ficha (.md)</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Gauge Meter */}
          <div className="lg:col-span-4 rounded-2xl bg-[#FAF9F6] border border-stone-200 p-5 flex flex-col justify-between gap-3">
            <div className="flex items-end justify-between">
              <div>
                <span className="text-[11px] font-semibold text-stone-500 uppercase tracking-wide block">
                  Índice global
                </span>
                <span className="text-4xl font-bold font-mono text-stone-900 tabular-nums">
                  {metrics.globalScore}
                  <span className="text-lg text-stone-400">/100</span>
                </span>
              </div>
              <span className="text-xs font-bold text-amber-800">{metrics.levelLabel}</span>
            </div>

            <div className="w-full h-3.5 bg-stone-200/80 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  metrics.globalScore >= 75
                    ? 'bg-emerald-700'
                    : metrics.globalScore >= 45
                    ? 'bg-amber-600'
                    : 'bg-sky-700'
                }`}
                style={{ width: `${Math.max(4, metrics.globalScore)}%` }}
              />
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
              <div className="rounded-xl bg-white border border-stone-200 px-3 py-2">
                <span className="text-[10px] text-stone-500 block">Tendencia de mejora</span>
                <span
                  className={`font-mono font-bold tabular-nums inline-flex items-center gap-1 ${
                    metrics.improvementDelta === null
                      ? 'text-stone-400'
                      : metrics.improvementDelta >= 0
                      ? 'text-emerald-700'
                      : 'text-amber-700'
                  }`}
                >
                  <TrendingUp className="w-3.5 h-3.5" />
                  {metrics.improvementDelta === null
                    ? 'Pendiente'
                    : `${metrics.improvementDelta >= 0 ? '+' : ''}${metrics.improvementDelta}%`}
                </span>
              </div>
              <div className="rounded-xl bg-white border border-stone-200 px-3 py-2">
                <span className="text-[10px] text-stone-500 block">Evaluaciones</span>
                <span className="font-mono font-bold text-stone-900 tabular-nums">
                  {metrics.evaluatedCount}
                </span>
              </div>
            </div>
          </div>

          {/* Strengths / To improve */}
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
                <Sparkles className="w-4 h-4 text-emerald-700" />
                <span>Tu punto fuerte</span>
              </div>
              <p className="text-base font-bold text-stone-900">
                Unidad {metrics.strongestUnit.unit.number}: {metrics.strongestUnit.unit.title}
              </p>
              <p className="text-xs text-emerald-900/80 tabular-nums">
                Logro estimado: <strong>{metrics.strongestUnit.composite}%</strong> (Lectura{' '}
                {metrics.strongestUnit.uReadPct}%)
              </p>
            </div>

            <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4 flex flex-col justify-between gap-2">
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
                  <Target className="w-4 h-4 text-amber-700" />
                  <span>Oportunidad de mejora</span>
                </div>
                <p className="text-base font-bold text-stone-900">
                  Unidad {metrics.weakestUnit.unit.number}: {metrics.weakestUnit.unit.title}
                </p>
                <p className="text-xs text-amber-900/80 tabular-nums">
                  Logro actual: <strong>{metrics.weakestUnit.composite}%</strong>
                </p>
              </div>
              {metrics.weakestUnit.nextStory && (
                <button
                  type="button"
                  onClick={() => onOpenStory(metrics.weakestUnit.nextStory)}
                  className="self-start text-xs font-bold text-amber-800 hover:underline cursor-pointer"
                >
                  Reforzar «{metrics.weakestUnit.nextStory.title}» →
                </button>
              )}
            </div>

            {/* Unit Mini Meters */}
            <div className="sm:col-span-2 grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
              {metrics.unitScores.map((us) => (
                <div
                  key={us.unit.id}
                  className="rounded-xl border border-stone-200 bg-white px-3 py-2.5 space-y-1.5"
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold text-stone-700">U{us.unit.number}</span>
                    <span className="font-mono font-semibold text-stone-900 tabular-nums">
                      {us.composite}%
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-stone-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-700 rounded-full"
                      style={{ width: `${us.composite}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Insignias */}
        <div className="pt-4 border-t border-stone-100 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-stone-800 inline-flex items-center gap-1.5">
              <Award className="w-4 h-4 text-amber-700" />
              <span>Logros e insignias</span>
            </span>
            <span className="font-mono text-stone-500 tabular-nums">
              {badges.filter((b) => b.earned).length}/{badges.length} desbloqueadas
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {badges.map((b) => (
              <div
                key={b.id}
                className={`rounded-xl border px-3 py-2.5 text-center space-y-1 ${
                  b.earned
                    ? 'bg-amber-50/70 border-amber-300 text-stone-900'
                    : 'bg-[#FAF9F6] border-stone-200 text-stone-400'
                }`}
              >
                <CheckCircle2
                  className={`w-4 h-4 mx-auto ${b.earned ? 'text-emerald-700' : 'text-stone-300'}`}
                />
                <p className="text-[11px] font-bold leading-tight">{b.title}</p>
                <p className="text-[10px] leading-tight opacity-80">{b.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 2. Encuesta y Fichas de estudio en 2 columnas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Encuesta */}
        <div className="lg:col-span-6 bg-white border border-stone-200 rounded-2xl p-6 space-y-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-amber-800">
              <MessageSquarePlus className="w-4 h-4" />
              <span>Encuesta rápida</span>
            </div>
            <h3 className="text-lg font-bold text-stone-900">¿Cómo te fue aprendiendo?</h3>
            <p className="text-xs text-stone-600">
              Cuéntale a tu profesor qué te gustó más y qué podemos mejorar.
            </p>
          </div>

          <form onSubmit={handleSurveySubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-stone-700">Unidad evaluada</label>
                <select
                  value={surveyUnit}
                  onChange={(e) => setSurveyUnit(e.target.value as UnitId | 'all')}
                  className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-stone-200 rounded-xl"
                >
                  <option value="all">Todas las unidades</option>
                  {UNITS.map((u) => (
                    <option key={u.id} value={u.id}>
                      Unidad {u.number}: {u.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-stone-700">Recurso favorito</label>
                <select
                  value={favoriteFormat}
                  onChange={(e) => setFavoriteFormat(e.target.value as FavoriteStudyFormat)}
                  className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-stone-200 rounded-xl"
                >
                  {Object.entries(FORMAT_LABELS).map(([k, lbl]) => (
                    <option key={k} value={k}>
                      {lbl}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {[
              { label: '¿Qué tanto disfrutaste el tema?', value: enjoyment, setter: setEnjoyment },
              { label: '¿Qué tan claras fueron las escenas y videos?', value: clarity, setter: setClarity },
              { label: '¿Qué tan seguro te sientes para explicarlo?', value: confidence, setter: setConfidence },
            ].map((row) => (
              <div key={row.label} className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-medium text-stone-700">{row.label}</span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => row.setter(n)}
                      aria-label={`${row.label} ${n} de 5`}
                      className={`w-7 h-7 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                        n <= row.value
                          ? 'bg-amber-100 border-amber-500 text-amber-800'
                          : 'bg-white border-stone-200 text-stone-300 hover:border-stone-400'
                      }`}
                    >
                      <Star className={`w-3.5 h-3.5 ${n <= row.value ? 'fill-current' : ''}`} />
                    </button>
                  ))}
                </div>
              </div>
            ))}

            <div className="space-y-1">
              <label className="text-xs font-semibold text-stone-700">
                ¿Qué te gustaría mejorar o qué se te hizo difícil?
              </label>
              <textarea
                rows={2}
                value={improvementNote}
                onChange={(e) => setImprovementNote(e.target.value)}
                placeholder="Ej. Quisiera más juegos de fechas o un ejemplo más de Galápagos..."
                className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-stone-200 rounded-xl resize-y"
              />
            </div>

            {surveySavedMsg && (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-900 font-medium">
                {surveySavedMsg}
              </div>
            )}

            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl bg-amber-700 hover:bg-amber-800 text-white cursor-pointer"
            >
              <ClipboardList className="w-3.5 h-3.5" />
              <span>Enviar encuesta</span>
            </button>
          </form>

          {surveys.length > 0 && (
            <div className="pt-4 border-t border-stone-100 space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wide text-stone-500">
                Respuestas enviadas ({surveys.length})
              </p>
              <ul className="space-y-2 max-h-40 overflow-y-auto pr-1">
                {surveys.map((sv) => (
                  <li
                    key={sv.id}
                    className="rounded-xl bg-[#FAF9F6] border border-stone-200 px-3 py-2 text-xs flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <span className="font-semibold text-stone-900">
                        {sv.unitId === 'all' ? 'General' : `U${sv.unitId.replace('u', '')}`} ·{' '}
                        {FORMAT_LABELS[sv.favoriteFormat]}
                      </span>
                      {sv.improvementNote && (
                        <p className="text-stone-600 truncate mt-0.5">{sv.improvementNote}</p>
                      )}
                    </div>
                    <span className="font-mono text-[10px] text-stone-500 shrink-0 tabular-nums">
                      {sv.enjoymentRating}/{sv.clarityRating}/{sv.confidenceLevel} ★ ·{' '}
                      {formatDateEs(sv.createdAt)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Fichas de estudio y autoevaluación */}
        <div className="lg:col-span-6 bg-white border border-stone-200 rounded-2xl p-6 space-y-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-amber-800">
              <FileText className="w-4 h-4" />
              <span>Fichas de estudio y mejora</span>
            </div>
            <h3 className="text-lg font-bold text-stone-900">Organiza tus metas por unidad</h3>
            <p className="text-xs text-stone-600">
              Guarda fichas cortas para recordar lo aprendido y tu próximo paso antes de la evaluación.
            </p>
          </div>

          <form onSubmit={handleSheetSubmit} className="space-y-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-stone-700">Unidad</label>
              <select
                value={sheetUnit}
                onChange={(e) => setSheetUnit(e.target.value as UnitId)}
                className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-stone-200 rounded-xl"
              >
                {UNITS.map((u) => (
                  <option key={u.id} value={u.id}>
                    Unidad {u.number}: {u.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-stone-700">Lo que mejor comprendí</label>
              <input
                type="text"
                value={strength}
                onChange={(e) => setStrength(e.target.value)}
                placeholder="Ej. Las regiones del Ecuador y sus climas"
                className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-stone-200 rounded-xl"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-stone-700">Mi meta de mejora</label>
              <input
                type="text"
                value={toImprove}
                onChange={(e) => setToImprove(e.target.value)}
                placeholder="Ej. Recordar las culturas Valdivia y Chorrera"
                className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-stone-200 rounded-xl"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-stone-700">Próximo paso concreto</label>
              <input
                type="text"
                value={nextAction}
                onChange={(e) => setNextAction(e.target.value)}
                placeholder="Ej. Ver el video de la escena 2 y jugar la trivia"
                className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-stone-200 rounded-xl"
              />
            </div>

            {sheetSavedMsg && (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-900 font-medium">
                {sheetSavedMsg}
              </div>
            )}

            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl bg-stone-900 hover:bg-amber-700 text-white cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Guardar ficha</span>
            </button>
          </form>

          {sheets.length > 0 && (
            <div className="pt-4 border-t border-stone-100 space-y-2.5 max-h-56 overflow-y-auto pr-1">
              <p className="text-[11px] font-bold uppercase tracking-wide text-stone-500">
                Mis fichas guardadas ({sheets.length})
              </p>
              {sheets.map((sh) => (
                <article
                  key={sh.id}
                  className="rounded-xl border border-stone-200 bg-[#FAF9F6] p-3 space-y-1.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-amber-800">
                      Unidad {sh.unitId.replace('u', '')} · {formatDateEs(sh.createdAt)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteStudySheet(sh.id)}
                      aria-label="Eliminar ficha"
                      className="p-1 text-stone-400 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-stone-800">
                    <strong>Fortaleza:</strong> {sh.strength}
                  </p>
                  <p className="text-stone-700">
                    <strong>Por mejorar:</strong> {sh.toImprove}
                  </p>
                  <p className="text-stone-700">
                    <strong>Acción:</strong> {sh.nextAction}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
