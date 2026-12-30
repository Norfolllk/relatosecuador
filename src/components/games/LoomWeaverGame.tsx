import React, { useState } from 'react';
import { CheckCircle2, Layers, XCircle } from 'lucide-react';
import { LoomWeaverGameData } from '../../types/topicGames';
import { playCorrect, playTap, playVictory, playWrong } from '../../utils/gameAudio';
import { GameArtifactIcon } from './GameArtifactIcon';
import { GamePhase, TopicGameShell } from './TopicGameShell';

interface LoomWeaverGameProps {
  game: LoomWeaverGameData;
  onFinish: (score: number, total: number) => void;
  onClose: () => void;
}

export const LoomWeaverGame: React.FC<LoomWeaverGameProps> = ({
  game,
  onFinish,
  onClose,
}) => {
  const [phase, setPhase] = useState<GamePhase>('intro');
  const [wovenIds, setWovenIds] = useState<string[]>([]);
  const [rejectedIds, setRejectedIds] = useState<string[]>([]);
  const [lastTip, setLastTip] = useState<string>(
    'Toca las fibras naturales (vegetales y animales) para tejer tu manta andina. ¡Deja fuera las sintéticas!'
  );

  const naturalTotal = game.fibers.filter((f) => f.origin === 'natural').length;

  const reset = () => {
    setWovenIds([]);
    setRejectedIds([]);
    setLastTip('Toca las fibras naturales (vegetales y animales) para tejer tu manta andina. ¡Deja fuera las sintéticas!');
    setPhase('playing');
  };

  const handlePickFiber = (id: string) => {
    const fiber = game.fibers.find((f) => f.id === id);
    if (!fiber || wovenIds.includes(id) || rejectedIds.includes(id)) return;

    if (fiber.origin === 'natural') {
      playCorrect();
      const next = [...wovenIds, id];
      setWovenIds(next);
      setLastTip(`¡Hilo tejido! ${fiber.label} (${fiber.categoryLabel}): ${fiber.fact}`);
      if (next.length === naturalTotal) {
        window.setTimeout(() => {
          playVictory();
          setPhase('summary');
          onFinish(next.length, naturalTotal);
        }, 950);
      }
    } else {
      playWrong();
      setRejectedIds((prev) => [...prev, id]);
      setLastTip(`¡Fibra sintética descartada! ${fiber.label}: ${fiber.fact}`);
    }
  };

  return (
    <TopicGameShell
      game={game}
      phase={phase}
      score={wovenIds.length}
      maxScore={naturalTotal}
      progressLabel={`Franjas tejidas: ${wovenIds.length}/${naturalTotal}`}
      progressPercent={(wovenIds.length / Math.max(1, naturalTotal)) * 100}
      onStart={reset}
      onRestart={reset}
      onClose={onClose}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Live SVG Andean Loom */}
        <div className="lg:col-span-5 rounded-2xl bg-[#F2EBE0] border-2 border-stone-300 p-4 flex flex-col items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-900">
            <Layers className="w-4 h-4" /> Telar andino en vivo
          </div>

          <div className="w-full max-w-[270px] rounded-xl bg-[#3E2723] p-3 border-4 border-[#5D4037] shadow-inner space-y-2 relative">
            {/* Warp threads */}
            <div className="absolute inset-y-2 inset-x-6 flex justify-between pointer-events-none opacity-25">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="w-0.5 h-full bg-amber-100" />
              ))}
            </div>

            {Array.from({ length: naturalTotal }).map((_, idx) => {
              const wovenId = wovenIds[idx];
              const fiber = game.fibers.find((f) => f.id === wovenId);
              return (
                <div
                  key={idx}
                  style={fiber ? { backgroundColor: fiber.colorHex } : undefined}
                  className={`relative z-10 h-11 rounded-md border flex items-center justify-between px-3 text-xs font-bold transition-all duration-300 ${
                    fiber
                      ? 'border-amber-100/50 text-white shadow-xs'
                      : 'border-dashed border-stone-500/60 bg-stone-800/50 text-stone-400'
                  }`}
                >
                  {fiber ? (
                    <>
                      <div className="flex items-center gap-2">
                        <span className="w-7 h-7 rounded-md bg-white/90 flex items-center justify-center shrink-0">
                          <GameArtifactIcon id={fiber.id} className="w-6 h-6" />
                        </span>
                        <span>{fiber.label}</span>
                      </div>
                      <svg viewBox="0 0 40 16" className="w-10 h-4 opacity-90" aria-hidden="true">
                        <polygon points="8,2 14,8 8,14 2,8" fill="#FEF3C7" />
                        <polygon points="20,2 26,8 20,14 14,8" fill="#FDE68A" />
                        <polygon points="32,2 38,8 32,14 26,8" fill="#FEF3C7" />
                      </svg>
                    </>
                  ) : (
                    <span>Franja {idx + 1} por tejer</span>
                  )}
                </div>
              );
            })}
          </div>

          <p className="text-[11px] text-stone-600 text-center">
            Cada fibra natural real añade su franja ilustrada con tejidos geométricos.
          </p>
        </div>

        {/* Fiber Basket with Custom SVG Artwork */}
        <div className="lg:col-span-7 flex flex-col justify-between gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {game.fibers.map((fiber) => {
              const isWoven = wovenIds.includes(fiber.id);
              const isRejected = rejectedIds.includes(fiber.id);
              return (
                <button
                  key={fiber.id}
                  type="button"
                  disabled={isWoven || isRejected}
                  onClick={() => {
                    playTap();
                    handlePickFiber(fiber.id);
                  }}
                  className={`min-h-[76px] p-3 rounded-xl border-2 text-left transition-all flex items-center justify-between gap-3 cursor-pointer disabled:cursor-default ${
                    isWoven
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                      : isRejected
                      ? 'bg-rose-50 border-rose-400 text-rose-900 opacity-75'
                      : 'bg-white border-stone-200 text-stone-900 hover:border-amber-600 hover:-translate-y-0.5'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 h-12 rounded-xl bg-[#FAF7F0] border border-stone-200 flex items-center justify-center shrink-0">
                      <GameArtifactIcon id={fiber.id} className="w-10 h-10" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-bold truncate">{fiber.label}</div>
                      <div className="text-xs opacity-75 mt-0.5">
                        {isWoven || isRejected ? fiber.categoryLabel : '¿Fibra natural ancestral?'}
                      </div>
                    </div>
                  </div>
                  {isWoven ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                  ) : isRejected ? (
                    <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                  ) : null}
                </button>
              );
            })}
          </div>

          <div className="rounded-xl bg-[#FAF9F6] border border-stone-200 p-3.5 text-xs sm:text-sm text-stone-700 leading-relaxed">
            {lastTip}
          </div>
        </div>
      </div>
    </TopicGameShell>
  );
};
