import React, { useState } from 'react';
import { CheckCircle2, Eye, Search } from 'lucide-react';
import { HiddenFindGameData } from '../../types/topicGames';
import { playCorrect, playTap, playVictory, playWrong } from '../../utils/gameAudio';
import { GamePhase, TopicGameShell } from './TopicGameShell';

interface HiddenFindGameProps {
  game: HiddenFindGameData;
  onFinish: (score: number, total: number) => void;
  onClose: () => void;
}

export const HiddenFindGame: React.FC<HiddenFindGameProps> = ({
  game,
  onFinish,
  onClose,
}) => {
  const [phase, setPhase] = useState<GamePhase>('intro');
  const [foundIds, setFoundIds] = useState<string[]>([]);
  const [hintId, setHintId] = useState<string | null>(null);
  const [lastMsg, setLastMsg] = useState<string>('Toca en la ilustración los tesoros que describe cada pista.');
  const [wrongRing, setWrongRing] = useState<{ x: number; y: number } | null>(null);

  const reset = () => {
    setFoundIds([]);
    setHintId(null);
    setLastMsg('Toca en la ilustración los tesoros que describe cada pista.');
    setWrongRing(null);
    setPhase('playing');
  };

  const handleSceneClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = ((e.clientX - rect.left) / rect.width) * 100;
    const yPct = ((e.clientY - rect.top) / rect.height) * 100;

    const hit = game.targets.find((t) => {
      if (foundIds.includes(t.id)) return false;
      const dist = Math.hypot(t.x - xPct, t.y - yPct);
      return dist <= t.radius;
    });

    if (hit) {
      playCorrect();
      const next = [...foundIds, hit.id];
      setFoundIds(next);
      setHintId(null);
      setWrongRing(null);
      setLastMsg(`¡Encontraste "${hit.label}"! ${hit.fact}`);

      if (next.length === game.targets.length) {
        window.setTimeout(() => {
          playVictory();
          setPhase('summary');
          onFinish(next.length, game.targets.length);
        }, 1000);
      }
    } else {
      playWrong();
      setWrongRing({ x: xPct, y: yPct });
      setLastMsg('Sigue explorando con tu lupa. Puedes pulsar "Mostrar pista" si te cuesta uno.');
      window.setTimeout(() => setWrongRing(null), 650);
    }
  };

  const triggerHint = () => {
    playTap();
    const missing = game.targets.find((t) => !foundIds.includes(t.id));
    if (missing) {
      setHintId(missing.id);
      setLastMsg(`Pista para "${missing.label}": ${missing.clue}`);
    }
  };

  return (
    <TopicGameShell
      game={game}
      phase={phase}
      score={foundIds.length}
      maxScore={game.targets.length}
      progressLabel={`Encontrados: ${foundIds.length}/${game.targets.length}`}
      progressPercent={(foundIds.length / Math.max(1, game.targets.length)) * 100}
      onStart={reset}
      onRestart={reset}
      onClose={onClose}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Interactive Illustrated Scene */}
        <div className="lg:col-span-8 space-y-2">
          <div
            onClick={handleSceneClick}
            className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden border-2 border-stone-300 bg-[#E6EFE4] cursor-crosshair select-none"
          >
            <img
              src={game.sceneImage}
              alt="Escena de la Amazonía para buscar y encontrar"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover pointer-events-none"
            />

            {/* Discovered markers */}
            {game.targets.map((target) => {
              const found = foundIds.includes(target.id);
              const showHint = hintId === target.id && !found;
              if (!found && !showHint) return null;
              return (
                <div
                  key={target.id}
                  style={{ left: `${target.x}%`, top: `${target.y}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 w-11 h-11 rounded-full border-3 flex items-center justify-center pointer-events-none ${
                    found
                      ? 'bg-emerald-600/80 border-white text-white shadow-md'
                      : 'bg-amber-400/35 border-amber-300 ring-4 ring-amber-500/40 animate-pulse'
                  }`}
                >
                  {found ? (
                    <CheckCircle2 className="w-6 h-6" />
                  ) : (
                    <Search className="w-5 h-5 text-amber-950" />
                  )}
                </div>
              );
            })}

            {wrongRing && (
              <div
                style={{ left: `${wrongRing.x}%`, top: `${wrongRing.y}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full border-2 border-rose-500 bg-rose-400/20 pointer-events-none"
              />
            )}
          </div>

          <div className="rounded-xl bg-[#FAF9F6] border border-stone-200 px-4 py-2.5 text-xs sm:text-sm text-stone-700">
            {lastMsg}
          </div>
        </div>

        {/* Checklist */}
        <div className="lg:col-span-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-stone-900">Lista de búsqueda</span>
            <button
              type="button"
              onClick={triggerHint}
              className="inline-flex items-center gap-1 text-xs font-semibold text-amber-800 hover:underline cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" /> Mostrar pista
            </button>
          </div>

          <div className="space-y-2">
            {game.targets.map((t) => {
              const found = foundIds.includes(t.id);
              return (
                <div
                  key={t.id}
                  className={`rounded-xl border px-3 py-2.5 text-xs transition-colors ${
                    found
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                      : hintId === t.id
                      ? 'bg-amber-50 border-amber-400 text-amber-950'
                      : 'bg-white border-stone-200 text-stone-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 font-bold">
                    <span className={found ? 'line-through' : ''}>{t.label}</span>
                    {found && <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />}
                  </div>
                  <p className="mt-0.5 opacity-85">{found ? t.fact : t.clue}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </TopicGameShell>
  );
};
