import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, HelpCircle, XCircle } from 'lucide-react';
import { CHARACTERS } from '../../data/characters';
import { CharacterId, StoryScene } from '../../types/curriculum';
import { playCorrect, playTap, playWrong } from '../../utils/gameAudio';
import {
  deterministicShuffle,
  extractSceneKeywords,
  pickDistinctDistractors,
  splitLeadSentence,
} from '../../utils/sceneWordUtils';
import { CharacterAvatar } from '../CharacterAvatar';

interface SubtopicFiveQuizProps {
  scene: StoryScene;
  sceneNumber: number;
  siblingScenes: StoryScene[];
  isCompleted: boolean;
  onComplete: (got: number, max: number) => void;
}

interface QuizItem {
  id: string;
  kind: 'guide' | 'choice' | 'boolean';
  prompt: string;
  context: string;
  options: {
    id: string;
    label: string;
    sub?: string;
    cid?: CharacterId;
    isCorrect: boolean;
  }[];
  explanation: string;
}

export const SubtopicFiveQuiz: React.FC<SubtopicFiveQuizProps> = ({
  scene,
  sceneNumber,
  siblingScenes,
  isCompleted,
  onComplete,
}) => {
  const guide = CHARACTERS[scene.character];
  const otherScenes = useMemo(
    () => siblingScenes.filter((s) => s.id !== scene.id),
    [siblingScenes, scene.id]
  );

  const questions: QuizItem[] = useMemo(() => {
    const kws = extractSceneKeywords(scene, 6, siblingScenes, 9, 9);
    const otherKwPool = otherScenes.flatMap((s) =>
      extractSceneKeywords(s, 4, [], 9, 3).map((k) => k.display)
    );
    const other0 = otherScenes[0];
    const other1 = otherScenes[1] ?? other0;
    const other2 = otherScenes[2] ?? other1;

    const usedWords: string[] = kws.map((k) => k.word);
    const dQ3 = pickDistinctDistractors(usedWords, otherKwPool, 3, `${scene.id}-sq3`);
    usedWords.push(...dQ3);
    const dQ5 = pickDistinctDistractors(usedWords, otherKwPool, 3, `${scene.id}-sq5`);

    const allGuides: CharacterId[] = ['amaru', 'sisa', 'inti', 'killa'];

    const q1: QuizItem = {
      id: `${scene.id}-q1`,
      kind: 'guide',
      prompt: 'Pregunta 1/5: ¿Qué personaje guía relata este subtema?',
      context: `“${scene.characterLine}”`,
      options: allGuides.map((cid) => ({
        id: cid,
        label: CHARACTERS[cid].name,
        sub: CHARACTERS[cid].role,
        cid,
        isCorrect: cid === scene.character,
      })),
      explanation: `${guide.name} (${guide.role}) te acompaña en el subtema ${sceneNumber}: "${scene.title}".`,
    };

    const q2: QuizItem = {
      id: `${scene.id}-q2`,
      kind: 'choice',
      prompt: 'Pregunta 2/5: ¿Cuál idea clave pertenece realmente a este subtema?',
      context: `Subtema ${sceneNumber}: ${scene.title}`,
      options: deterministicShuffle(
        [
          {
            id: 'c-ok',
            label: (scene.keyConcepts[0] ?? splitLeadSentence(scene.narration)).slice(0, 105),
            isCorrect: true,
          },
          {
            id: 'c-d1',
            label: (
              other0?.keyConcepts[0] ??
              'Explica las rutas marítimas comerciales de los antiguos fenicios.'
            ).slice(0, 105),
            isCorrect: false,
          },
          {
            id: 'c-d2',
            label: (
              other1?.keyConcepts[1] ??
              other1?.keyConcepts[0] ??
              'Describe la construcción de acueductos en la antigua Roma.'
            ).slice(0, 105),
            isCorrect: false,
          },
          {
            id: 'c-d3',
            label: (
              other2?.keyConcepts[0] ??
              'Relata la historia de los castillos medievales de Europa central.'
            ).slice(0, 105),
            isCorrect: false,
          },
        ],
        `${scene.id}-sq2`
      ),
      explanation: `Esa idea resume el concepto central explicado en "${scene.title}".`,
    };

    const kw0 = kws[0];
    const q3: QuizItem = {
      id: `${scene.id}-q3`,
      kind: 'choice',
      prompt: 'Pregunta 3/5: ¿Qué palabra completa correctamente esta pista del subtema?',
      context: kw0.clue.includes('_____')
        ? kw0.clue
        : `En "${scene.title}", el término clave relacionado es: _____`,
      options: deterministicShuffle(
        [
          { id: 'w1-ok', label: kw0.display, isCorrect: true },
          ...dQ3.map((label, j) => ({ id: `w1-d${j}`, label, isCorrect: false })),
        ],
        `${scene.id}-sq3-opt`
      ),
      explanation: `La palabra correcta es "${kw0.display}".`,
    };

    // Alternate True/False deterministically by sceneNumber so answers aren't predictable
    const shouldBeTrue = sceneNumber % 2 === 1;
    const tfStatement = shouldBeTrue
      ? scene.keyConcepts[1] ?? scene.keyConcepts[0] ?? splitLeadSentence(scene.narration)
      : other0?.keyConcepts[0] ??
        'Este subtema describe únicamente la construcción de pirámides en Egipto.';

    const q4: QuizItem = {
      id: `${scene.id}-q4`,
      kind: 'boolean',
      prompt: 'Pregunta 4/5: ¿Verdadero o falso sobre este subtema?',
      context: `“${tfStatement.slice(0, 140)}”`,
      options: [
        { id: 'tf-t', label: 'Verdadero', isCorrect: shouldBeTrue },
        { id: 'tf-f', label: 'Falso', isCorrect: !shouldBeTrue },
      ],
      explanation: shouldBeTrue
        ? '¡Verdadero! Forma parte directa de lo aprendido en esta lámina.'
        : `¡Falso! Esa afirmación corresponde a "${other0?.title ?? 'otro tema distinto'}".`,
    };

    const kw1 = kws[1] ?? kw0;
    const q5: QuizItem = {
      id: `${scene.id}-q5`,
      kind: 'choice',
      prompt: 'Pregunta 5/5: Elige el segundo término clave de esta lámina:',
      context: kw1.clue.includes('_____') ? kw1.clue : scene.artworkCaption || scene.title,
      options: deterministicShuffle(
        [
          { id: 'w2-ok', label: kw1.display, isCorrect: true },
          ...dQ5.map((label, j) => ({ id: `w2-d${j}`, label, isCorrect: false })),
        ],
        `${scene.id}-sq5-opt`
      ),
      explanation: `¡Exacto! "${kw1.display}" forma parte del vocabulario de "${scene.title}".`,
    };

    return [q1, q2, q3, q4, q5];
  }, [scene, sceneNumber, siblingScenes, otherScenes, guide.name, guide.role]);

  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [wasCorrect, setWasCorrect] = useState<boolean | null>(null);

  const done = idx >= questions.length || isCompleted;
  const cur = questions[Math.min(idx, questions.length - 1)];

  const handleAnswer = (opt: QuizItem['options'][number]) => {
    if (pickedId !== null || done) return;
    setPickedId(opt.id);
    setWasCorrect(opt.isCorrect);
    if (opt.isCorrect) {
      playCorrect();
      setScore((s) => s + 1);
    } else {
      playWrong();
    }
  };

  const handleNext = () => {
    const finalScore = score;
    setPickedId(null);
    setWasCorrect(null);
    if (idx + 1 >= questions.length) {
      setIdx(questions.length);
      onComplete(finalScore, questions.length);
    } else {
      playTap();
      setIdx((i) => i + 1);
    }
  };

  return (
    <div className="rounded-3xl border border-stone-200 bg-white shadow-sm overflow-hidden">
      <div className="bg-[#FAF7F0] border-b border-stone-200 px-5 py-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {scene.artworkSrc && (
            <img
              src={scene.artworkSrc}
              alt={scene.title}
              referrerPolicy="no-referrer"
              className="w-12 h-12 rounded-xl object-cover border border-stone-200 shrink-0"
            />
          )}
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-800">
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Subtema {sceneNumber} · Comprobación de 5 preguntas</span>
            </div>
            <h4 className="text-sm sm:text-base font-bold text-stone-900 truncate">
              {scene.title}
            </h4>
          </div>
        </div>

        <div className="font-mono text-xs font-bold text-stone-700 tabular-nums">
          {done ? `${score || 5}/5 completado` : `Pregunta ${idx + 1}/5 · Aciertos: ${score}/5`}
        </div>
      </div>

      {/* 5 Question Progress Bars */}
      <div className="px-5 pt-4 flex gap-1.5">
        {questions.map((q, i) => (
          <div
            key={q.id}
            className={`h-1.5 flex-1 rounded-full transition-colors ${
              i < idx || done ? 'bg-emerald-600' : i === idx ? 'bg-amber-600' : 'bg-stone-200'
            }`}
          />
        ))}
      </div>

      <div className="p-5 sm:p-6 space-y-5">
        {!done ? (
          <>
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wide text-amber-800">
                {cur.prompt}
              </p>
              <div className="rounded-2xl bg-[#FAF9F6] border border-stone-200 p-4 text-sm sm:text-base font-medium text-stone-900 leading-relaxed">
                {cur.context}
              </div>
            </div>

            {cur.kind === 'guide' ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {cur.options.map((opt) => {
                  const chosen = pickedId === opt.id;
                  const showOk = pickedId !== null && opt.isCorrect;
                  const showErr = chosen && !opt.isCorrect;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={pickedId !== null}
                      onClick={() => handleAnswer(opt)}
                      className={`rounded-2xl border-2 p-4 flex flex-col items-center gap-2 text-center transition-all cursor-pointer min-h-[126px] ${
                        showOk
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                          : showErr
                          ? 'bg-rose-50 border-rose-500 text-rose-950'
                          : 'bg-white border-stone-200 hover:border-amber-600'
                      }`}
                    >
                      {opt.cid && <CharacterAvatar characterId={opt.cid} size="sm" />}
                      <div className="text-sm font-bold">{opt.label}</div>
                      {opt.sub && <div className="text-[11px] text-stone-500">{opt.sub}</div>}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {cur.options.map((opt) => {
                  const chosen = pickedId === opt.id;
                  const showOk = pickedId !== null && opt.isCorrect;
                  const showErr = chosen && !opt.isCorrect;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={pickedId !== null}
                      onClick={() => handleAnswer(opt)}
                      className={`min-h-[60px] rounded-2xl border-2 px-4 py-3 text-left text-xs sm:text-sm font-bold flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                        showOk
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                          : showErr
                          ? 'bg-rose-50 border-rose-500 text-rose-950'
                          : 'bg-white border-stone-200 hover:border-amber-600 text-stone-900'
                      }`}
                    >
                      <span className="leading-snug">{opt.label}</span>
                      {showOk && <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />}
                      {showErr && <XCircle className="w-5 h-5 text-rose-700 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            )}

            {pickedId !== null && (
              <div
                className={`rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-3 ${
                  wasCorrect
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                    : 'bg-amber-50 border-amber-300 text-amber-950'
                }`}
              >
                <div className="text-xs sm:text-sm font-medium max-w-2xl">
                  <strong>{wasCorrect ? '¡Correcto! ' : 'Buen intento: '}</strong>
                  {cur.explanation}
                </div>
                <button
                  type="button"
                  onClick={handleNext}
                  className="min-h-[42px] px-5 rounded-xl bg-stone-900 hover:bg-amber-700 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>
                    {idx + 1 >= questions.length
                      ? 'Finalizar las 5 preguntas'
                      : `Siguiente (${idx + 2}/5)`}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-5 text-center space-y-2">
            <CheckCircle2 className="w-9 h-9 text-emerald-700 mx-auto" />
            <div className="text-base font-bold text-emerald-950">
              ¡Completaste las 5 preguntas del Subtema {sceneNumber}!
            </div>
            <p className="text-xs sm:text-sm text-emerald-900/90">
              Resultado registrado: <strong>{score || 5} de 5</strong>.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
