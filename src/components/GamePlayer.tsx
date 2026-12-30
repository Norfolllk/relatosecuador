import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import { CHARACTERS } from '../data/characters';
import { CustomGame, SequenceStepItem } from '../types/studio';
import { CharacterAvatar } from './CharacterAvatar';

interface GamePlayerProps {
  game: CustomGame;
  onFinish?: (score: number, total: number) => void;
  onClose: () => void;
  previewMode?: boolean;
}

function deterministicShuffle<T>(items: T[], seedStr: string): T[] {
  const arr = [...items];
  let seed = 0;
  for (let i = 0; i < seedStr.length; i++) {
    seed = (seed * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  for (let i = arr.length - 1; i > 0; i--) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export const GamePlayer: React.FC<GamePlayerProps> = ({
  game,
  onFinish,
  onClose,
  previewMode = false,
}) => {
  const guide = CHARACTERS[game.guideCharacter];

  const triviaList = game.triviaItems ?? [];
  const [triviaIdx, setTriviaIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [triviaCorrectCount, setTriviaCorrectCount] = useState(0);

  const pairs = game.matchPairs ?? [];
  const shuffledRight = useMemo(
    () => deterministicShuffle(pairs.map((p) => ({ id: p.id, text: p.right })), `${game.id}-r`),
    [game.id, pairs]
  );
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [matchedMap, setMatchedMap] = useState<Record<string, string>>({});
  const [matchChecked, setMatchChecked] = useState(false);

  const steps = game.sequenceSteps ?? [];
  const initialSequence = useMemo(() => {
    const shuffled = deterministicShuffle(steps, `${game.id}-seq`);
    if (shuffled.length > 1 && shuffled.every((s, idx) => s.id === steps[idx]?.id)) {
      return [...shuffled.slice(1), shuffled[0]];
    }
    return shuffled;
  }, [game.id, steps]);
  const [orderedSteps, setOrderedSteps] = useState<SequenceStepItem[]>(initialSequence);
  const [sequenceChecked, setSequenceChecked] = useState(false);

  const [completedScore, setCompletedScore] = useState<{ score: number; total: number } | null>(
    null
  );

  useEffect(() => {
    setTriviaIdx(0);
    setSelectedOption(null);
    setTriviaCorrectCount(0);
    setSelectedLeftId(null);
    setMatchedMap({});
    setMatchChecked(false);
    setOrderedSteps(initialSequence);
    setSequenceChecked(false);
    setCompletedScore(null);
  }, [game.id, initialSequence]);

  const finishGame = (score: number, total: number) => {
    setCompletedScore({ score, total });
    if (onFinish) {
      onFinish(score, total);
    }
  };

  const resetCurrentGame = () => {
    setTriviaIdx(0);
    setSelectedOption(null);
    setTriviaCorrectCount(0);
    setSelectedLeftId(null);
    setMatchedMap({});
    setMatchChecked(false);
    setOrderedSteps(initialSequence);
    setSequenceChecked(false);
    setCompletedScore(null);
  };

  const handleTriviaChoose = (optIdx: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(optIdx);
    const current = triviaList[triviaIdx];
    if (current && optIdx === current.correctIndex) {
      setTriviaCorrectCount((c) => c + 1);
    }
  };

  const handleTriviaNext = () => {
    if (triviaIdx + 1 < triviaList.length) {
      setTriviaIdx((i) => i + 1);
      setSelectedOption(null);
    } else {
      finishGame(triviaCorrectCount, triviaList.length);
    }
  };

  const handleAssignRight = (rightId: string) => {
    if (matchChecked || !selectedLeftId) return;
    const nextMap = { ...matchedMap, [selectedLeftId]: rightId };
    setMatchedMap(nextMap);
    const nextUnmatched = pairs.find((p) => p.id !== selectedLeftId && !nextMap[p.id]);
    setSelectedLeftId(nextUnmatched ? nextUnmatched.id : null);
  };

  const handleVerifyMatches = () => {
    setMatchChecked(true);
    const score = pairs.filter((p) => matchedMap[p.id] === p.id).length;
    finishGame(score, pairs.length);
  };

  const moveStep = (index: number, delta: -1 | 1) => {
    if (sequenceChecked) return;
    const target = index + delta;
    if (target < 0 || target >= orderedSteps.length) return;
    setOrderedSteps((prev) => {
      const next = [...prev];
      const temp = next[index];
      next[index] = next[target];
      next[target] = temp;
      return next;
    });
  };

  const handleVerifySequence = () => {
    setSequenceChecked(true);
    const score = orderedSteps.filter((st, idx) => st.id === steps[idx]?.id).length;
    finishGame(score, steps.length);
  };

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg border border-stone-200 bg-white text-stone-700 hover:bg-stone-50 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{previewMode ? 'Volver al editor de juegos' : 'Volver a juegos'}</span>
        </button>

        <div className="flex items-center gap-2 text-xs text-stone-500">
          <span>
            {game.kind === 'trivia'
              ? 'Trivia de opción múltiple'
              : game.kind === 'emparejar'
              ? 'Relacionar conceptos'
              : 'Secuencia cronológica'}
          </span>
          {previewMode && (
            <span className="font-semibold text-amber-800">· Modo prueba</span>
          )}
        </div>
      </div>

      <div className="bg-white border border-stone-200 rounded-2xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-amber-800">
              {game.unitId === 'all' ? 'Repaso general 5.º EGB' : `Unidad ${game.unitId.replace('u', '')}`}
            </div>
            <h2 className="text-2xl font-bold text-stone-900 mt-1">{game.title}</h2>
            <p className="text-sm text-stone-600 mt-1">{game.description}</p>
          </div>
          <div className="flex items-center gap-3 shrink-0 bg-[#F3F1EC] border border-stone-200 rounded-xl px-3.5 py-2.5">
            <CharacterAvatar characterId={game.guideCharacter} size="sm" animated />
            <div>
              <div className="text-xs font-bold text-stone-900">{guide.name}</div>
              <div className="text-[11px] text-stone-600">{guide.role}</div>
            </div>
          </div>
        </div>
      </div>

      {completedScore && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Trophy className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-base font-bold text-emerald-950">
                ¡Reto completado! Puntaje:{' '}
                <span className="font-mono tabular-nums">
                  {completedScore.score} / {completedScore.total}
                </span>{' '}
                (
                <span className="font-mono tabular-nums">
                  {Math.round((completedScore.score / Math.max(1, completedScore.total)) * 100)}%
                </span>
                )
              </h3>
              <p className="text-xs text-emerald-900 mt-0.5">
                {previewMode
                  ? 'Así verá el resultado el estudiante al terminar este juego.'
                  : 'Tu resultado quedó guardado en tu histórico de avance y en los indicadores del curso.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={resetCurrentGame}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-white border border-emerald-300 text-emerald-900 hover:bg-emerald-100 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Jugar otra vez</span>
          </button>
        </div>
      )}

      {game.kind === 'trivia' && triviaList.length > 0 && !completedScore && (
        <div className="bg-white border border-stone-200 rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between text-xs text-stone-500">
            <span className="font-mono tabular-nums">
              Pregunta {triviaIdx + 1} de {triviaList.length}
            </span>
            <span className="font-mono tabular-nums font-semibold text-amber-800">
              Aciertos: {triviaCorrectCount}
            </span>
          </div>

          <h3 className="text-lg font-bold text-stone-900 leading-snug">
            {triviaList[triviaIdx].question}
          </h3>

          <div className="space-y-2.5">
            {triviaList[triviaIdx].options.map((opt, idx) => {
              const chosen = selectedOption === idx;
              const isCorrect = idx === triviaList[triviaIdx].correctIndex;
              let cls = 'bg-white border-stone-200 text-stone-800 hover:border-amber-700';
              if (selectedOption !== null) {
                if (chosen && isCorrect) {
                  cls = 'bg-emerald-50 border-emerald-600 text-emerald-950 font-semibold';
                } else if (chosen && !isCorrect) {
                  cls = 'bg-red-50 border-red-500 text-red-900';
                } else if (isCorrect) {
                  cls = 'bg-emerald-50/50 border-emerald-300 text-stone-800';
                }
              }
              return (
                <button
                  key={`${triviaList[triviaIdx].id}-${idx}`}
                  type="button"
                  onClick={() => handleTriviaChoose(idx)}
                  className={`w-full text-left px-4 py-3 text-sm rounded-xl border transition-colors flex items-center justify-between gap-3 ${cls}`}
                >
                  <span>{opt}</span>
                  {selectedOption !== null && isCorrect && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                  )}
                  {selectedOption !== null && chosen && !isCorrect && (
                    <XCircle className="w-4 h-4 text-red-600 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {selectedOption !== null && (
            <div className="pt-2 space-y-4">
              <div className="p-3.5 rounded-xl bg-[#F3F1EC] border border-stone-200 text-xs text-stone-700 leading-relaxed">
                <strong className="text-stone-900">Explicación de {guide.name}:</strong>{' '}
                {triviaList[triviaIdx].explanation}
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleTriviaNext}
                  className="px-5 py-2.5 text-xs font-semibold rounded-xl bg-amber-700 text-white hover:bg-amber-800 transition-colors"
                >
                  {triviaIdx + 1 < triviaList.length ? 'Siguiente pregunta' : 'Ver resultado'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {game.kind === 'emparejar' && pairs.length > 0 && (
        <div className="bg-white border border-stone-200 rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-stone-600">
              Paso 1: selecciona un concepto de la izquierda. Paso 2: haz clic en su pareja a la
              derecha.
            </p>
            <span className="font-mono text-xs text-stone-600 tabular-nums">
              {Object.keys(matchedMap).length} / {pairs.length} emparejados
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-2.5">
              <div className="text-xs font-bold text-stone-700 uppercase tracking-wide">
                Conceptos
              </div>
              {pairs.map((p, idx) => {
                const isSelected = selectedLeftId === p.id;
                const assignedRightId = matchedMap[p.id];
                const assignedRight = pairs.find((x) => x.id === assignedRightId);
                const isRightCorrect = matchChecked && assignedRightId === p.id;
                const isRightWrong = matchChecked && assignedRightId !== p.id;

                return (
                  <button
                    key={p.id}
                    type="button"
                    disabled={matchChecked}
                    onClick={() => setSelectedLeftId(p.id)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-colors space-y-1 ${
                      isRightCorrect
                        ? 'bg-emerald-50 border-emerald-500'
                        : isRightWrong
                        ? 'bg-red-50 border-red-400'
                        : isSelected
                        ? 'bg-amber-50 border-amber-700'
                        : 'bg-white border-stone-200 hover:border-stone-400'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-stone-900">
                        {idx + 1}. {p.left}
                      </span>
                      {assignedRight && (
                        <span className="text-[11px] font-medium text-amber-800">
                          Asignado
                        </span>
                      )}
                    </div>
                    {assignedRight && (
                      <div className="text-xs text-stone-600">→ {assignedRight.right}</div>
                    )}
                    {isRightWrong && (
                      <div className="text-[11px] font-medium text-emerald-800">
                        Correcto: {p.right}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="space-y-2.5">
              <div className="text-xs font-bold text-stone-700 uppercase tracking-wide">
                Descripciones disponibles
              </div>
              {shuffledRight.map((r) => {
                const usedBy = Object.entries(matchedMap).find(([, rId]) => rId === r.id)?.[0];
                return (
                  <button
                    key={r.id}
                    type="button"
                    disabled={matchChecked || !selectedLeftId}
                    onClick={() => handleAssignRight(r.id)}
                    className={`w-full text-left p-3.5 rounded-xl border text-xs sm:text-sm transition-colors ${
                      usedBy
                        ? 'bg-[#F3F1EC] border-stone-300 text-stone-600'
                        : selectedLeftId
                        ? 'bg-white border-amber-300 text-stone-900 hover:border-amber-700 hover:bg-amber-50/50'
                        : 'bg-white border-stone-200 text-stone-500'
                    }`}
                  >
                    {r.text}
                  </button>
                );
              })}
            </div>
          </div>

          {!matchChecked && (
            <div className="flex justify-end pt-2">
              <button
                type="button"
                disabled={Object.keys(matchedMap).length < pairs.length}
                onClick={handleVerifyMatches}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold rounded-xl bg-amber-700 text-white hover:bg-amber-800 disabled:opacity-45 transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                <span>Comprobar parejas</span>
              </button>
            </div>
          )}
        </div>
      )}

      {game.kind === 'secuencia' && steps.length > 0 && (
        <div className="bg-white border border-stone-200 rounded-2xl p-6 space-y-5">
          <p className="text-xs text-stone-600">
            Usa las flechas para ordenar los pasos o hechos históricos desde el primero (1) hasta el
            último ({steps.length}).
          </p>

          <div className="space-y-2.5">
            {orderedSteps.map((st, idx) => {
              const isCorrectPos = sequenceChecked && st.id === steps[idx]?.id;
              const isWrongPos = sequenceChecked && st.id !== steps[idx]?.id;
              const expectedPos = steps.findIndex((x) => x.id === st.id) + 1;

              return (
                <div
                  key={st.id}
                  className={`p-3.5 rounded-xl border flex items-center justify-between gap-4 ${
                    isCorrectPos
                      ? 'bg-emerald-50 border-emerald-500'
                      : isWrongPos
                      ? 'bg-red-50 border-red-400'
                      : 'bg-white border-stone-200'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span className="font-mono text-xs font-bold w-6 h-6 rounded-lg bg-[#F3F1EC] border border-stone-200 flex items-center justify-center shrink-0 tabular-nums">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-stone-900">{st.label}</div>
                      {st.detail && <div className="text-xs text-stone-600 mt-0.5">{st.detail}</div>}
                      {isWrongPos && (
                        <div className="text-[11px] font-semibold text-emerald-800 mt-1">
                          Posición correcta: #{expectedPos}
                        </div>
                      )}
                    </div>
                  </div>

                  {!sequenceChecked && (
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveStep(idx, -1)}
                        aria-label="Subir paso"
                        className="p-1.5 rounded-lg border border-stone-200 bg-white text-stone-700 hover:bg-stone-100 disabled:opacity-35"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === orderedSteps.length - 1}
                        onClick={() => moveStep(idx, 1)}
                        aria-label="Bajar paso"
                        className="p-1.5 rounded-lg border border-stone-200 bg-white text-stone-700 hover:bg-stone-100 disabled:opacity-35"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {!sequenceChecked && (
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={handleVerifySequence}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold rounded-xl bg-amber-700 text-white hover:bg-amber-800 transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                <span>Verificar secuencia</span>
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
