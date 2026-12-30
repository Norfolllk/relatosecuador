import React, { useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { TimelineGameData } from '../../types/topicGames';
import { playCorrect, playTap, playVictory, playWrong } from '../../utils/gameAudio';
import { GamePhase, TopicGameShell } from './TopicGameShell';

interface TimelineBuilderGameProps {
  game: TimelineGameData;
  onFinish: (score: number, total: number) => void;
  onClose: () => void;
}

export const TimelineBuilderGame: React.FC<TimelineBuilderGameProps> = ({
  game,
  onFinish,
  onClose,
}) => {
  const [phase, setPhase] = useState<GamePhase>('intro');
  const [pickedIds, setPickedIds] = useState<string[]>([]);
  const [checkedOrder, setCheckedOrder] = useState(false);
  const [orderScore, setOrderScore] = useState(0);

  const shuffled = useMemo(() => {
    const arr = [...game.cards];
    return arr.sort((a, b) => ((a.order * 7 + 3) % 11) - ((b.order * 7 + 3) % 11));
  }, [game.cards]);

  const reset = () => {
    setPickedIds([]);
    setCheckedOrder(false);
    setOrderScore(0);
    setPhase('playing');
  };

  const toggleCard = (id: string) => {
    if (checkedOrder) return;
    playTap();
    setPickedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const verifyOrder = () => {
    let correctCount = 0;
    pickedIds.forEach((id, idx) => {
      const card = game.cards.find((c) => c.id === id);
      if (card && card.order === idx + 1) correctCount += 1;
    });
    setOrderScore(correctCount);
    setCheckedOrder(true);
    if (correctCount === game.cards.length) playCorrect();
    else playWrong();
  };

  const finish = () => {
    playVictory();
    setPhase('summary');
    onFinish(orderScore, game.cards.length);
  };

  return (
    <TopicGameShell
      game={game}
      phase={phase}
      score={orderScore}
      maxScore={game.cards.length}
      progressLabel={`Colocados: ${pickedIds.length}/${game.cards.length}`}
      progressPercent={(pickedIds.length / Math.max(1, game.cards.length)) * 100}
      onStart={reset}
      onRestart={reset}
      onClose={onClose}
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-stone-600">
          <span>{game.directionLabel}</span>
          {!checkedOrder && pickedIds.length > 0 && (
            <button
              type="button"
              onClick={() => {
                playTap();
                setPickedIds([]);
              }}
              className="inline-flex items-center gap-1 text-amber-800 hover:underline font-semibold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reiniciar orden
            </button>
          )}
        </div>

        {/* Slots */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {game.cards.map((_, idx) => {
            const id = pickedIds[idx];
            const card = game.cards.find((c) => c.id === id);
            const isCorrectSlot = checkedOrder && card?.order === idx + 1;
            return (
              <div
                key={idx}
                onClick={() => card && !checkedOrder && toggleCard(card.id)}
                className={`min-h-[146px] rounded-xl border-2 p-2.5 flex flex-col justify-between transition-all ${
                  !card
                    ? 'border-dashed border-stone-300 bg-[#FAF9F6]'
                    : checkedOrder
                    ? isCorrectSlot
                      ? 'border-emerald-600 bg-emerald-50'
                      : 'border-rose-500 bg-rose-50'
                    : 'border-amber-600 bg-amber-50/50 cursor-pointer'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-bold text-stone-600">
                  <span>Paso {idx + 1}</span>
                  {checkedOrder &&
                    (isCorrectSlot ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-700" />
                    ))}
                </div>
                {card ? (
                  <div className="space-y-1.5 mt-2">
                    <img
                      src={card.image}
                      alt={card.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-16 object-cover rounded-lg border border-stone-200"
                    />
                    <div className="text-xs font-bold text-stone-900 leading-tight">
                      {card.title}
                    </div>
                    {checkedOrder && (
                      <div className="text-[11px] font-medium text-stone-700">
                        {card.eraLabel} · #{card.order}
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-[11px] text-stone-400 text-center my-auto">
                    Toca una tarjeta abajo
                  </p>
                )}
              </div>
            );
          })}
        </div>

        {/* Deck */}
        {!checkedOrder && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {shuffled.map((card) => {
              const selected = pickedIds.includes(card.id);
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => toggleCard(card.id)}
                  className={`p-3 rounded-xl border-2 text-left flex gap-3 items-center transition-all cursor-pointer ${
                    selected
                      ? 'opacity-45 border-stone-300 bg-stone-50'
                      : 'border-stone-200 bg-white hover:border-amber-600'
                  }`}
                >
                  <img
                    src={card.image}
                    alt={card.title}
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 rounded-lg object-cover border border-stone-200 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-stone-900 leading-snug">
                      {card.title}
                    </div>
                    <p className="text-xs text-stone-600 mt-0.5 line-clamp-2">{card.detail}</p>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {!checkedOrder ? (
          <div className="flex justify-end">
            <button
              type="button"
              disabled={pickedIds.length !== game.cards.length}
              onClick={verifyOrder}
              className="min-h-[44px] px-6 rounded-xl bg-stone-900 text-white text-sm font-bold hover:bg-amber-700 disabled:opacity-40 cursor-pointer"
            >
              Comprobar línea de tiempo
            </button>
          </div>
        ) : (
          <div className="rounded-xl border border-stone-200 bg-[#FAF9F6] p-4 space-y-3">
            <div className="text-sm font-bold text-stone-900">
              Acertaste {orderScore} de {game.cards.length} posiciones en orden exacto.
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-stone-700">
              {game.cards.map((c) => (
                <div key={c.id} className="bg-white border border-stone-200 rounded-lg p-2.5">
                  <span className="font-bold text-amber-800">{c.order}. {c.eraLabel}:</span>{' '}
                  {c.title} — {c.fact}
                </div>
              ))}
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={finish}
                className="min-h-[42px] px-5 rounded-xl bg-stone-900 text-white text-sm font-semibold hover:bg-amber-700 cursor-pointer"
              >
                Ver resultado
              </button>
            </div>
          </div>
        )}
      </div>
    </TopicGameShell>
  );
};
