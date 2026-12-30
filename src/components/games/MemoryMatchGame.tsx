import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Sparkles } from 'lucide-react';
import { MemoryGameData } from '../../types/topicGames';
import { playCorrect, playFlip, playVictory, playWrong } from '../../utils/gameAudio';
import { GameArtifactIcon } from './GameArtifactIcon';
import { GamePhase, TopicGameShell } from './TopicGameShell';

interface MemoryCard {
  uid: string;
  pairId: string;
  side: 'concept' | 'match';
  title: string;
  detail: string;
  image: string;
  fact: string;
}

interface MemoryMatchGameProps {
  game: MemoryGameData;
  onFinish: (score: number, total: number) => void;
  onClose: () => void;
}

export const MemoryMatchGame: React.FC<MemoryMatchGameProps> = ({
  game,
  onFinish,
  onClose,
}) => {
  const [phase, setPhase] = useState<GamePhase>('intro');
  const [flipped, setFlipped] = useState<string[]>([]);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [lastFact, setLastFact] = useState<string | null>(null);
  const [moves, setMoves] = useState(0);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const deck = useMemo<MemoryCard[]>(() => {
    const cards: MemoryCard[] = [];
    game.pairs.forEach((p) => {
      cards.push({
        uid: `${p.id}-a`,
        pairId: p.id,
        side: 'concept',
        title: p.conceptTitle,
        detail: p.conceptDetail,
        image: p.image,
        fact: p.fact,
      });
      cards.push({
        uid: `${p.id}-b`,
        pairId: p.id,
        side: 'match',
        title: p.matchTitle,
        detail: p.matchDetail,
        image: p.image,
        fact: p.fact,
      });
    });
    for (let i = cards.length - 1; i > 0; i -= 1) {
      const j = (i * 5 + game.topicNumber * 7) % (i + 1);
      [cards[i], cards[j]] = [cards[j], cards[i]];
    }
    return cards;
  }, [game.pairs, game.topicNumber]);

  const reset = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setFlipped([]);
    setMatchedPairIds([]);
    setLastFact(null);
    setMoves(0);
    setPhase('playing');
  };

  const handleCardClick = (card: MemoryCard) => {
    if (
      flipped.length >= 2 ||
      flipped.includes(card.uid) ||
      matchedPairIds.includes(card.pairId)
    ) {
      return;
    }

    playFlip();
    const nextFlipped = [...flipped, card.uid];
    setFlipped(nextFlipped);

    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1);
      const first = deck.find((c) => c.uid === nextFlipped[0]);
      if (first && first.pairId === card.pairId && first.side !== card.side) {
        playCorrect();
        const nextMatched = [...matchedPairIds, card.pairId];
        setMatchedPairIds(nextMatched);
        setLastFact(card.fact);
        setFlipped([]);

        if (nextMatched.length === game.pairs.length) {
          timerRef.current = window.setTimeout(() => {
            playVictory();
            setPhase('summary');
            onFinish(game.pairs.length, game.pairs.length);
          }, 900);
        }
      } else {
        playWrong();
        timerRef.current = window.setTimeout(() => setFlipped([]), 850);
      }
    }
  };

  return (
    <TopicGameShell
      game={game}
      phase={phase}
      score={matchedPairIds.length}
      maxScore={game.pairs.length}
      progressLabel={`Parejas: ${matchedPairIds.length}/${game.pairs.length} · Intentos: ${moves}`}
      progressPercent={(matchedPairIds.length / Math.max(1, game.pairs.length)) * 100}
      onStart={reset}
      onRestart={reset}
      onClose={onClose}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {deck.map((card) => {
            const isMatched = matchedPairIds.includes(card.pairId);
            const isOpen = isMatched || flipped.includes(card.uid);
            return (
              <button
                key={card.uid}
                type="button"
                onClick={() => handleCardClick(card)}
                disabled={isMatched}
                className={`min-h-[156px] rounded-2xl border-2 p-2.5 text-left transition-all flex flex-col justify-between cursor-pointer disabled:cursor-default ${
                  isMatched
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                    : isOpen
                    ? 'bg-white border-amber-600 text-stone-900 shadow-sm'
                    : 'bg-gradient-to-br from-[#F3EFE6] to-[#E5DCCB] border-[#C9B99B] text-stone-700 hover:border-amber-600 hover:-translate-y-0.5'
                }`}
              >
                {isOpen ? (
                  <>
                    {card.side === 'match' ? (
                      <div className="relative h-20 w-full rounded-xl bg-[#FAF5E9] border border-amber-200 flex items-center justify-center mb-1.5">
                        <GameArtifactIcon id={card.pairId} className="w-16 h-16" />
                        {isMatched && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-700 bg-white rounded-full absolute top-1.5 right-1.5" />
                        )}
                      </div>
                    ) : (
                      <div className="relative h-20 w-full rounded-xl overflow-hidden border border-stone-200 mb-1.5">
                        <img
                          src={card.image}
                          alt={card.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                        {isMatched && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-700 bg-white rounded-full absolute top-1.5 right-1.5" />
                        )}
                      </div>
                    )}
                    <div className="space-y-0.5">
                      <div className="text-xs font-bold leading-tight">{card.title}</div>
                      <div className="text-[10px] opacity-80 leading-snug">{card.detail}</div>
                    </div>
                  </>
                ) : (
                  <div className="m-auto text-center space-y-1.5">
                    <Sparkles className="w-5 h-5 mx-auto text-amber-800/75" />
                    <div className="text-[11px] font-bold text-stone-700">Voltear</div>
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {lastFact && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 flex items-start gap-2.5 text-sm text-emerald-950">
            <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">¡Pareja encontrada! </span>
              {lastFact}
            </div>
          </div>
        )}
      </div>
    </TopicGameShell>
  );
};
