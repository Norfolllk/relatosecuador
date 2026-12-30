import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw } from 'lucide-react';
import { BarterGameData } from '../../types/topicGames';
import { playCorrect, playTap, playVictory, playWrong } from '../../utils/gameAudio';
import { GameArtifactIcon } from './GameArtifactIcon';
import { GamePhase, TopicGameShell } from './TopicGameShell';

interface BarterMarketGameProps {
  game: BarterGameData;
  onFinish: (score: number, total: number) => void;
  onClose: () => void;
}

export const BarterMarketGame: React.FC<BarterMarketGameProps> = ({
  game,
  onFinish,
  onClose,
}) => {
  const [phase, setPhase] = useState<GamePhase>('intro');
  const [contractIdx, setContractIdx] = useState(0);
  const [basket, setBasket] = useState<Record<string, number>>({});
  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [hintText, setHintText] = useState<string | null>(null);

  const contract = game.contracts[contractIdx];
  const basketTotal = game.initialInventory.reduce(
    (sum, g) => sum + (basket[g.id] ?? 0) * g.value,
    0
  );

  // Tilt angle for the visual wooden balance scale
  const diff = contract ? basketTotal - contract.neededTarget : 0;
  const tiltDeg = Math.max(-16, Math.min(16, diff * -4));

  const reset = () => {
    setContractIdx(0);
    setBasket({});
    setScore(0);
    setCompleted(false);
    setHintText(null);
    setPhase('playing');
  };

  const adjustGood = (goodId: string, delta: number) => {
    if (completed) return;
    playTap();
    setHintText(null);
    setBasket((prev) => {
      const next = Math.max(0, Math.min(6, (prev[goodId] ?? 0) + delta));
      return { ...prev, [goodId]: next };
    });
  };

  const handleConfirmTrade = () => {
    if (!contract || completed) return;
    if (basketTotal === contract.neededTarget) {
      playCorrect();
      setScore((s) => s + 1);
      setCompleted(true);
    } else {
      playWrong();
      setHintText(
        basketTotal < contract.neededTarget
          ? `Tu canasta suma ${basketTotal}, faltan ${contract.neededTarget - basketTotal}. ${contract.hint}`
          : `Tu canasta suma ${basketTotal}, te pasaste por ${basketTotal - contract.neededTarget}. ¡Equilibra la balanza!`
      );
    }
  };

  const handleNext = () => {
    playTap();
    if (contractIdx + 1 < game.contracts.length) {
      setContractIdx((i) => i + 1);
      setBasket({});
      setCompleted(false);
      setHintText(null);
    } else {
      playVictory();
      setPhase('summary');
      onFinish(score, game.contracts.length);
    }
  };

  return (
    <TopicGameShell
      game={game}
      phase={phase}
      score={score}
      maxScore={game.contracts.length}
      progressLabel={`Trato ${contractIdx + 1} de ${game.contracts.length}`}
      progressPercent={
        ((contractIdx + (completed ? 1 : 0)) / Math.max(1, game.contracts.length)) * 100
      }
      onStart={reset}
      onRestart={reset}
      onClose={onClose}
    >
      {contract && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
            <div className="md:col-span-5 space-y-3">
              <div className="rounded-2xl overflow-hidden border border-stone-200 h-44 bg-stone-100">
                <img
                  src={contract.image}
                  alt={contract.partnerName}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="rounded-xl bg-[#FAF9F6] border border-stone-200 p-4 space-y-1.5">
                <p className="text-xs font-semibold text-amber-800">{contract.region}</p>
                <h3 className="font-display text-lg font-bold text-stone-900">
                  {contract.partnerName}
                </h3>
                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                  {contract.requestText}
                </p>
                <p className="text-xs font-semibold text-emerald-800 pt-1">
                  Recibirás: {contract.rewardName}
                </p>
              </div>
            </div>

            <div className="md:col-span-7 flex flex-col justify-between gap-4">
              {/* Live Tilting Wooden Balance Scale */}
              <div className="rounded-2xl border border-stone-200 bg-[#FAF6EE] p-4 flex flex-col items-center gap-1">
                <svg viewBox="0 0 280 90" className="w-full max-w-[280px] h-20" aria-hidden="true">
                  <rect x="132" y="24" width="16" height="58" rx="4" fill="#78350F" stroke="#2F2118" strokeWidth="2" />
                  <rect x="96" y="76" width="88" height="10" rx="4" fill="#92400E" stroke="#2F2118" strokeWidth="2" />
                  <g
                    style={{
                      transformOrigin: '140px 26px',
                      transform: `rotate(${tiltDeg}deg)`,
                      transition: 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                  >
                    <rect x="34" y="22" width="212" height="8" rx="4" fill="#B45309" stroke="#2F2118" strokeWidth="2" />
                    <path d="M46 30 L28 58 H74 L56 30" fill="#FDE68A" stroke="#2F2118" strokeWidth="2" />
                    <path d="M224 30 L206 58 H252 L234 30" fill={diff === 0 ? '#A7F3D0' : '#FED7AA'} stroke="#2F2118" strokeWidth="2" />
                    <text x="51" y="53" textAnchor="middle" fontSize="13" fontWeight="bold" fill="#292524">
                      {basketTotal}
                    </text>
                    <text x="229" y="53" textAnchor="middle" fontSize="13" fontWeight="bold" fill="#292524">
                      {contract.neededTarget}
                    </text>
                  </g>
                  <circle cx="140" cy="26" r="7" fill="#FBBF24" stroke="#2F2118" strokeWidth="2" />
                </svg>

                <div className="w-full flex items-center justify-between text-xs">
                  <span className="font-semibold text-stone-700">
                    {diff === 0
                      ? '¡Balanza en equilibrio exacto!'
                      : diff < 0
                      ? `Faltan ${Math.abs(diff)} punto(s)`
                      : `Sobran ${diff} punto(s)`}
                  </span>
                  {!completed && basketTotal > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        playTap();
                        setBasket({});
                        setHintText(null);
                      }}
                      className="inline-flex items-center gap-1 font-semibold text-amber-800 hover:underline cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Vaciar
                    </button>
                  )}
                </div>
              </div>

              {/* Goods with Custom Illustrated SVGs */}
              <div className="space-y-2.5">
                {game.initialInventory.map((good) => {
                  const qty = basket[good.id] ?? 0;
                  return (
                    <div
                      key={good.id}
                      className="rounded-xl border border-stone-200 bg-white px-4 py-2.5 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-[#FAF7F0] border border-stone-200 flex items-center justify-center shrink-0">
                          <GameArtifactIcon id={good.id} className="w-10 h-10" />
                        </div>
                        <div>
                          <div className="text-sm font-bold text-stone-900">{good.label}</div>
                          <div className="text-xs text-stone-500">
                            Valor: {good.value} punto{good.value > 1 ? 's' : ''}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={completed || qty === 0}
                          onClick={() => adjustGood(good.id, -1)}
                          className="w-10 h-10 rounded-lg border border-stone-300 bg-[#FAF9F6] font-bold text-stone-800 hover:border-amber-700 disabled:opacity-40 cursor-pointer"
                        >
                          −
                        </button>
                        <span className="w-7 text-center font-bold text-base tabular-nums text-stone-900">
                          {qty}
                        </span>
                        <button
                          type="button"
                          disabled={completed}
                          onClick={() => adjustGood(good.id, 1)}
                          className="w-10 h-10 rounded-lg border border-stone-300 bg-[#FAF9F6] font-bold text-stone-800 hover:border-amber-700 disabled:opacity-40 cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {hintText && (
                <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs sm:text-sm text-amber-950">
                  {hintText}
                </div>
              )}

              {completed ? (
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-emerald-950">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold">¡Trueque justo! </span>
                      {contract.fact}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 rounded-lg bg-stone-900 text-white font-semibold hover:bg-amber-700 shrink-0 cursor-pointer"
                  >
                    <span>
                      {contractIdx + 1 < game.contracts.length ? 'Siguiente pueblo' : 'Ver resultado'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleConfirmTrade}
                  className="min-h-[46px] px-5 rounded-xl bg-stone-900 text-white text-sm font-bold hover:bg-amber-700 transition-colors cursor-pointer"
                >
                  Confirmar intercambio
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </TopicGameShell>
  );
};
