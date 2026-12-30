import React, { useState } from 'react';
import { Anchor, Flame, Heart, ShieldAlert, Waves } from 'lucide-react';
import { OceanPatrolGameData } from '../../types/topicGames';
import { playCorrect, playTap, playVictory, playWrong } from '../../utils/gameAudio';
import { GameArtifactIcon } from './GameArtifactIcon';
import { GamePhase, TopicGameShell } from './TopicGameShell';

interface OceanPatrolGameProps {
  game: OceanPatrolGameData;
  onFinish: (score: number, total: number) => void;
  onClose: () => void;
}

export const OceanPatrolGame: React.FC<OceanPatrolGameProps> = ({
  game,
  onFinish,
  onClose,
}) => {
  const [phase, setPhase] = useState<GamePhase>('intro');
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [streak, setStreak] = useState(0);
  const [flash, setFlash] = useState<{ ok: boolean; msg: string } | null>(null);

  const item = game.items[idx];

  const reset = () => {
    setIdx(0);
    setScore(0);
    setLives(3);
    setStreak(0);
    setFlash(null);
    setPhase('playing');
  };

  const handleAction = (action: 'protect' | 'regulate') => {
    if (!item || flash) return;
    const ok = action === item.action;
    const nextScore = ok ? score + 1 : score;
    const nextLives = ok ? lives : Math.max(0, lives - 1);

    if (ok) {
      playCorrect();
      setScore(nextScore);
      setStreak((s) => s + 1);
      setFlash({ ok: true, msg: item.fact });
    } else {
      playWrong();
      setLives(nextLives);
      setStreak(0);
      setFlash({
        ok: false,
        msg: `Corresponde a "${
          item.action === 'protect' ? 'Bloquear / Proteger' : 'Permitir con veda'
        }". ${item.fact}`,
      });
    }

    window.setTimeout(() => {
      setFlash(null);
      if (idx + 1 >= game.items.length || nextLives === 0) {
        playVictory();
        setPhase('summary');
        onFinish(nextScore, game.items.length);
      } else {
        setIdx((i) => i + 1);
      }
    }, 1050);
  };

  return (
    <TopicGameShell
      game={game}
      phase={phase}
      score={score}
      maxScore={game.items.length}
      progressLabel={`Turno ${idx + 1} de ${game.items.length}`}
      progressPercent={((idx + (flash ? 1 : 0)) / Math.max(1, game.items.length)) * 100}
      onStart={reset}
      onRestart={reset}
      onClose={onClose}
    >
      {/* Ocean HUD */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-sky-50 border border-sky-200 rounded-xl px-4 py-2.5 text-xs font-bold text-sky-950">
        <div className="flex items-center gap-1.5">
          {Array.from({ length: 3 }).map((_, i) => (
            <Heart
              key={i}
              className={`w-4 h-4 ${i < lives ? 'fill-rose-500 text-rose-600' : 'text-stone-300'}`}
            />
          ))}
          <span className="ml-1">Reserva sana</span>
        </div>
        {streak >= 2 && (
          <div className="inline-flex items-center gap-1 text-amber-800">
            <Flame className="w-4 h-4" /> Racha x{streak}
          </div>
        )}
        <div className="inline-flex items-center gap-1 text-sky-800">
          <Waves className="w-4 h-4" /> Ley Especial 1998
        </div>
      </div>

      {/* Drifting Card over Ocean Banner */}
      {item && (
        <div className="relative rounded-2xl overflow-hidden border-2 border-sky-200 min-h-[240px] flex items-center justify-center p-5 bg-sky-900">
          <img
            src={game.seaImage}
            alt="Reserva Marina de Galápagos"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-sky-950/85 via-sky-900/50 to-sky-950/40" />

          <div
            className={`relative z-10 max-w-lg w-full rounded-2xl p-5 border-2 flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left transition-transform shadow-xl ${
              flash?.ok
                ? 'bg-emerald-50 border-emerald-500 text-emerald-950 scale-105'
                : flash && !flash.ok
                ? 'bg-rose-50 border-rose-500 text-rose-950'
                : 'bg-white/95 border-white text-stone-900'
            }`}
          >
            <div className="w-24 h-24 rounded-2xl bg-sky-50 border border-sky-200 flex items-center justify-center shrink-0">
              <GameArtifactIcon id={item.id} className="w-20 h-20" />
            </div>
            <div className="space-y-1">
              <div className="text-[11px] font-bold uppercase tracking-wide text-sky-800">
                ¡Se acerca por la corriente!
              </div>
              <h3 className="font-display text-xl sm:text-2xl font-bold leading-snug">
                {item.label}
              </h3>
              <p className="text-xs sm:text-sm opacity-85">
                {flash ? flash.msg : item.detail}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Dual Arcade Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <button
          type="button"
          disabled={Boolean(flash)}
          onClick={() => {
            playTap();
            handleAction('protect');
          }}
          className="min-h-[68px] px-5 py-3 rounded-xl bg-rose-700 text-white font-bold text-base flex items-center justify-center gap-2.5 hover:bg-rose-800 active:scale-[0.98] transition-all cursor-pointer disabled:opacity-60"
        >
          <ShieldAlert className="w-5 h-5" />
          <span>¡PROHIBIDO! Proteger</span>
        </button>

        <button
          type="button"
          disabled={Boolean(flash)}
          onClick={() => {
            playTap();
            handleAction('regulate');
          }}
          className="min-h-[68px] px-5 py-3 rounded-xl bg-emerald-700 text-white font-bold text-base flex items-center justify-center gap-2.5 hover:bg-emerald-800 active:scale-[0.98] transition-all cursor-pointer disabled:opacity-60"
        >
          <Anchor className="w-5 h-5" />
          <span>Permitido con veda</span>
        </button>
      </div>
    </TopicGameShell>
  );
};
