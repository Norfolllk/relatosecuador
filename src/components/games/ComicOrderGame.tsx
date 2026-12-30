import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Film } from 'lucide-react';
import { ComicOrderGameData } from '../../types/topicGames';
import { playCorrect, playTap, playVictory, playWrong } from '../../utils/gameAudio';
import { GamePhase, TopicGameShell } from './TopicGameShell';

interface ComicOrderGameProps {
  game: ComicOrderGameData;
  onFinish: (score: number, total: number) => void;
  onClose: () => void;
}

export const ComicOrderGame: React.FC<ComicOrderGameProps> = ({
  game,
  onFinish,
  onClose,
}) => {
  const initialOrder = useMemo(() => {
    const arr = [...game.panels].map((p) => p.id);
    // predictable scramble
    if (arr.length === 5) return [arr[2], arr[0], arr[4], arr[1], arr[3]];
    return [...arr].reverse();
  }, [game.panels]);

  const [phase, setPhase] = useState<GamePhase>('intro');
  const [ids, setIds] = useState<string[]>(initialOrder);
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);

  const reset = () => {
    setIds(initialOrder);
    setChecked(false);
    setScore(0);
    setPhase('playing');
  };

  const swap = (idx: number, dir: -1 | 1) => {
    if (checked) return;
    const target = idx + dir;
    if (target < 0 || target >= ids.length) return;
    playTap();
    const next = [...ids];
    [next[idx], next[target]] = [next[target], next[idx]];
    setIds(next);
  };

  const checkComic = () => {
    let ok = 0;
    ids.forEach((id, idx) => {
      const p = game.panels.find((item) => item.id === id);
      if (p && p.order === idx + 1) ok += 1;
    });
    setScore(ok);
    setChecked(true);
    if (ok === game.panels.length) playCorrect();
    else playWrong();
  };

  const finish = () => {
    playVictory();
    setPhase('summary');
    onFinish(score, game.panels.length);
  };

  return (
    <TopicGameShell
      game={game}
      phase={phase}
      score={score}
      maxScore={game.panels.length}
      progressLabel="Reordena las viñetas de la historieta"
      progressPercent={checked ? 100 : 40}
      onStart={reset}
      onRestart={reset}
      onClose={onClose}
    >
      <div className="space-y-4">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800">
          <Film className="w-4 h-4" /> Usa las flechas ← y → para mover cada viñeta hasta que la historia siga el orden real
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {ids.map((id, idx) => {
            const panel = game.panels.find((p) => p.id === id)!;
            const right = checked && panel.order === idx + 1;
            return (
              <div
                key={id}
                className={`rounded-xl border-2 p-2.5 flex flex-col justify-between gap-2.5 transition-all ${
                  !checked
                    ? 'bg-white border-stone-300'
                    : right
                    ? 'bg-emerald-50 border-emerald-600'
                    : 'bg-rose-50 border-rose-500'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-bold text-stone-600">
                    <span>Viñeta {idx + 1}</span>
                    {right && <CheckCircle2 className="w-4 h-4 text-emerald-700" />}
                    {checked && !right && <span className="text-rose-700">Real: #{panel.order}</span>}
                  </div>
                  <img
                    src={panel.image}
                    alt={panel.caption}
                    referrerPolicy="no-referrer"
                    className="w-full h-24 object-cover rounded-lg border border-stone-200"
                  />
                  <div className="text-xs font-bold text-stone-900 leading-snug">
                    {panel.caption}
                  </div>
                  {checked && (
                    <div className="text-[11px] text-amber-900 font-medium">
                      {panel.yearTag} · {panel.fact}
                    </div>
                  )}
                </div>

                {!checked && (
                  <div className="flex items-center justify-between gap-1 pt-1 border-t border-stone-100">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => swap(idx, -1)}
                      aria-label="Mover a la izquierda"
                      className="flex-1 min-h-[36px] rounded-lg border border-stone-300 bg-[#FAF9F6] flex items-center justify-center hover:border-amber-700 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === ids.length - 1}
                      onClick={() => swap(idx, 1)}
                      aria-label="Mover a la derecha"
                      className="flex-1 min-h-[36px] rounded-lg border border-stone-300 bg-[#FAF9F6] flex items-center justify-center hover:border-amber-700 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex justify-end">
          {!checked ? (
            <button
              type="button"
              onClick={checkComic}
              className="min-h-[44px] px-6 rounded-xl bg-stone-900 text-white text-sm font-bold hover:bg-amber-700 cursor-pointer"
            >
              Comprobar historieta
            </button>
          ) : (
            <button
              type="button"
              onClick={finish}
              className="min-h-[44px] px-6 rounded-xl bg-stone-900 text-white text-sm font-bold hover:bg-amber-700 cursor-pointer"
            >
              Ver resultado ({score}/{game.panels.length})
            </button>
          )}
        </div>
      </div>
    </TopicGameShell>
  );
};
