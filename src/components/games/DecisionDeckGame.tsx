import React, { useState } from 'react';
import { ShieldCheck, ThumbsDown, ThumbsUp, CheckCircle2, XCircle, ArrowRight } from 'lucide-react';
import { DecisionGameData } from '../../types/topicGames';
import { playCorrect, playTap, playVictory, playWrong } from '../../utils/gameAudio';
import { GamePhase, TopicGameShell } from './TopicGameShell';

interface DecisionDeckGameProps {
  game: DecisionGameData;
  onFinish: (score: number, total: number) => void;
  onClose: () => void;
}

export const DecisionDeckGame: React.FC<DecisionDeckGameProps> = ({
  game,
  onFinish,
  onClose,
}) => {
  const [phase, setPhase] = useState<GamePhase>('intro');
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [health, setHealth] = useState(100);
  const [pickedGood, setPickedGood] = useState<boolean | null>(null);

  const card = game.cards[index];
  const isAnswered = pickedGood !== null;
  const isCorrect = isAnswered && pickedGood === card?.isGoodAction;

  const reset = () => {
    setIndex(0);
    setScore(0);
    setHealth(100);
    setPickedGood(null);
    setPhase('playing');
  };

  const handleVerdict = (saysGood: boolean) => {
    if (isAnswered || !card) return;
    setPickedGood(saysGood);
    if (saysGood === card.isGoodAction) {
      playCorrect();
      setScore((s) => s + 1);
      setHealth((h) => Math.min(100, h + 5));
    } else {
      playWrong();
      setHealth((h) => Math.max(20, h - 18));
    }
  };

  const handleNext = () => {
    playTap();
    if (index + 1 < game.cards.length) {
      setIndex((i) => i + 1);
      setPickedGood(null);
    } else {
      playVictory();
      setPhase('summary');
      onFinish(score, game.cards.length);
    }
  };

  return (
    <TopicGameShell
      game={game}
      phase={phase}
      score={score}
      maxScore={game.cards.length}
      progressLabel={`Escena ${index + 1} de ${game.cards.length}`}
      progressPercent={((index + (isAnswered ? 1 : 0)) / Math.max(1, game.cards.length)) * 100}
      onStart={reset}
      onRestart={reset}
      onClose={onClose}
    >
      {card && (
        <div className="space-y-5">
          {/* Health Meter */}
          <div className="flex items-center gap-3 bg-[#FAF9F6] border border-stone-200 rounded-xl px-4 py-3">
            <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0" />
            <div className="flex-1 space-y-1">
              <div className="flex justify-between text-xs font-semibold text-stone-700">
                <span>{game.meterLabel}</span>
                <span className="tabular-nums">{health}%</span>
              </div>
              <div className="h-2.5 bg-stone-200 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    health >= 70 ? 'bg-emerald-600' : health >= 45 ? 'bg-amber-600' : 'bg-rose-600'
                  }`}
                  style={{ width: `${health}%` }}
                />
              </div>
            </div>
          </div>

          <div className="rounded-2xl overflow-hidden border-2 border-stone-200 bg-white">
            <div className="relative h-52 sm:h-60 bg-stone-100">
              <img
                src={card.image}
                alt={card.locationLabel}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-4 text-white">
                <p className="text-xs font-semibold text-amber-200">{card.locationLabel}</p>
                <h3 className="text-base sm:text-xl font-bold mt-0.5 leading-snug">
                  {card.scenario}
                </h3>
              </div>
            </div>

            <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#FAF9F6]">
              <button
                type="button"
                disabled={isAnswered}
                onClick={() => handleVerdict(true)}
                className="min-h-[60px] rounded-xl bg-emerald-700 text-white font-bold text-base flex items-center justify-center gap-2 hover:bg-emerald-800 active:scale-[0.98] transition-all cursor-pointer disabled:opacity-55"
              >
                <ThumbsUp className="w-5 h-5" />
                <span>¡Buen visitante!</span>
              </button>

              <button
                type="button"
                disabled={isAnswered}
                onClick={() => handleVerdict(false)}
                className="min-h-[60px] rounded-xl bg-rose-700 text-white font-bold text-base flex items-center justify-center gap-2 hover:bg-rose-800 active:scale-[0.98] transition-all cursor-pointer disabled:opacity-55"
              >
                <ThumbsDown className="w-5 h-5" />
                <span>¡Alerta ecológica!</span>
              </button>
            </div>
          </div>

          {isAnswered && (
            <div
              className={`rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                isCorrect
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                  : 'bg-rose-50 border-rose-200 text-rose-950'
              }`}
            >
              <div className="flex items-start gap-2.5 text-sm">
                {isCorrect ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" />
                )}
                <div>
                  <span className="font-bold">
                    {isCorrect ? '¡Bien detectado! ' : 'Ojo al detalle: '}
                  </span>
                  {card.fact}
                </div>
              </div>
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 rounded-lg bg-stone-900 text-white text-sm font-semibold hover:bg-amber-700 shrink-0 cursor-pointer"
              >
                <span>{index + 1 < game.cards.length ? 'Siguiente' : 'Ver resultado'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}
    </TopicGameShell>
  );
};
