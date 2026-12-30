import React, { useState } from 'react';
import { Flame, Recycle, Trash2 } from 'lucide-react';
import { RecyclingBeltGameData } from '../../types/topicGames';
import { playCorrect, playTap, playVictory, playWrong } from '../../utils/gameAudio';
import { GameArtifactIcon } from './GameArtifactIcon';
import { GamePhase, TopicGameShell } from './TopicGameShell';

interface RecyclingBeltGameProps {
  game: RecyclingBeltGameData;
  onFinish: (score: number, total: number) => void;
  onClose: () => void;
}

const BINS: { id: 'azul' | 'verde' | 'amarillo'; label: string; sub: string; cls: string }[] = [
  {
    id: 'azul',
    label: 'Tacho Azul',
    sub: 'Papel y cartón',
    cls: 'bg-sky-700 hover:bg-sky-800 border-sky-950 text-white',
  },
  {
    id: 'verde',
    label: 'Tacho Verde',
    sub: 'Vidrio y envases',
    cls: 'bg-emerald-700 hover:bg-emerald-800 border-emerald-950 text-white',
  },
  {
    id: 'amarillo',
    label: 'Tacho Amarillo',
    sub: 'Orgánico y compost',
    cls: 'bg-amber-600 hover:bg-amber-700 border-amber-900 text-white',
  },
];

export const RecyclingBeltGame: React.FC<RecyclingBeltGameProps> = ({
  game,
  onFinish,
  onClose,
}) => {
  const [phase, setPhase] = useState<GamePhase>('intro');
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [flash, setFlash] = useState<{ ok: boolean; msg: string } | null>(null);

  const item = game.items[idx];
  const nextItem = game.items[idx + 1];

  const reset = () => {
    setIdx(0);
    setScore(0);
    setStreak(0);
    setFlash(null);
    setPhase('playing');
  };

  const dropIntoBin = (binId: 'azul' | 'verde' | 'amarillo') => {
    if (!item || flash) return;
    playTap();
    const ok = item.binId === binId;
    const nextScore = ok ? score + 1 : score;

    if (ok) {
      playCorrect();
      setScore(nextScore);
      setStreak((s) => s + 1);
      setFlash({ ok: true, msg: item.fact });
    } else {
      playWrong();
      setStreak(0);
      const real = BINS.find((b) => b.id === item.binId)?.label ?? '';
      setFlash({ ok: false, msg: `Va en el ${real}. ${item.fact}` });
    }

    window.setTimeout(() => {
      setFlash(null);
      if (idx + 1 >= game.items.length) {
        playVictory();
        setPhase('summary');
        onFinish(nextScore, game.items.length);
      } else {
        setIdx((i) => i + 1);
      }
    }, 950);
  };

  return (
    <TopicGameShell
      game={game}
      phase={phase}
      score={score}
      maxScore={game.items.length}
      progressLabel={`Residuo ${idx + 1} de ${game.items.length}`}
      progressPercent={((idx + (flash ? 1 : 0)) / Math.max(1, game.items.length)) * 100}
      onStart={reset}
      onRestart={reset}
      onClose={onClose}
    >
      {/* Conveyor Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-stone-700 bg-[#F3F1EC] rounded-xl px-4 py-2.5 border border-stone-200">
        <div className="inline-flex items-center gap-1.5 text-emerald-800">
          <Recycle className="w-4 h-4" /> Cinta de reciclaje del Ecuador
        </div>
        {streak >= 2 && (
          <div className="inline-flex items-center gap-1 text-amber-800">
            <Flame className="w-4 h-4" /> Racha x{streak}
          </div>
        )}
        {nextItem ? (
          <div className="inline-flex items-center gap-2 text-stone-600">
            <span>Siguiente:</span>
            <GameArtifactIcon id={nextItem.id} className="w-6 h-6" />
            <span className="hidden sm:inline">{nextItem.label}</span>
          </div>
        ) : (
          <span className="text-emerald-800">¡Último residuo!</span>
        )}
      </div>

      {/* Moving Conveyor Visual with Custom Illustrated Item */}
      {item && (
        <div className="relative rounded-2xl border-2 border-stone-300 bg-gradient-to-b from-[#F5F1E8] to-[#E5DDD0] overflow-hidden p-6 pb-10 flex flex-col items-center justify-center min-h-[240px]">
          <div className="absolute inset-x-0 bottom-0 h-7 bg-stone-800 flex items-center justify-around border-t-2 border-stone-600">
            {Array.from({ length: 10 }).map((_, i) => (
              <span
                key={i}
                className="w-4 h-4 rounded-full border-2 border-stone-500 bg-stone-700"
              />
            ))}
          </div>

          <div
            className={`relative z-10 max-w-md w-full rounded-2xl border-2 p-5 flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left shadow-lg transition-transform ${
              flash?.ok
                ? 'bg-emerald-50 border-emerald-600 text-emerald-950 scale-105'
                : flash && !flash.ok
                ? 'bg-rose-50 border-rose-500 text-rose-950'
                : 'bg-white border-stone-300 text-stone-900'
            }`}
          >
            <div className="w-24 h-24 rounded-2xl bg-[#FAF7F0] border border-stone-200 flex items-center justify-center shrink-0">
              <GameArtifactIcon id={item.id} className="w-20 h-20" />
            </div>
            <div className="space-y-1">
              <div className="text-[11px] font-bold uppercase tracking-wide text-stone-500">
                ¿A qué tacho cae?
              </div>
              <h3 className="font-display text-2xl font-bold leading-snug">{item.label}</h3>
              <p className="text-xs sm:text-sm opacity-85">
                {flash ? flash.msg : item.detail}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 3 Big Bins */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        {BINS.map((bin) => (
          <button
            key={bin.id}
            type="button"
            disabled={Boolean(flash)}
            onClick={() => dropIntoBin(bin.id)}
            className={`min-h-[88px] rounded-2xl border-b-4 px-4 py-3 flex flex-col items-center justify-center gap-1 transition-transform active:translate-y-0.5 cursor-pointer disabled:opacity-60 shadow-xs ${bin.cls}`}
          >
            <Trash2 className="w-5 h-5" />
            <span className="text-base font-bold">{bin.label}</span>
            <span className="text-xs opacity-90">{bin.sub}</span>
          </button>
        ))}
      </div>
    </TopicGameShell>
  );
};
