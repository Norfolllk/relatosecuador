import React, { useMemo, useState } from 'react';
import { CheckCircle2, Link2 } from 'lucide-react';
import { ConnectLinesGameData, ConnectPair } from '../../types/topicGames';
import { playCorrect, playTap, playVictory, playWrong } from '../../utils/gameAudio';
import { GamePhase, TopicGameShell } from './TopicGameShell';

interface ConnectLinesBoardProps {
  leftHeader: string;
  rightHeader: string;
  pairs: ConnectPair[];
  onComplete: (score: number, total: number) => void;
}

const LINE_COLORS = ['#B45309', '#047857', '#0369A1', '#7C3AED', '#BE123C', '#0F766E'];

export const ConnectLinesBoard: React.FC<ConnectLinesBoardProps> = ({
  leftHeader,
  rightHeader,
  pairs,
  onComplete,
}) => {
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [wrongFlash, setWrongFlash] = useState<string | null>(null);
  const [lastFact, setLastFact] = useState<string | null>(null);

  const rightOrder = useMemo(() => {
    const arr = [...pairs];
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = (i * 5 + 3) % (i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }, [pairs]);

  const handleRightClick = (rightId: string) => {
    if (!selectedLeft || matchedIds.includes(rightId)) return;
    if (selectedLeft === rightId) {
      playCorrect();
      const pair = pairs.find((p) => p.id === rightId);
      const next = [...matchedIds, rightId];
      setMatchedIds(next);
      setSelectedLeft(null);
      setLastFact(pair ? `${pair.leftLabel}: ${pair.fact}` : null);
      if (next.length === pairs.length) {
        window.setTimeout(() => onComplete(next.length, pairs.length), 850);
      }
    } else {
      playWrong();
      setWrongFlash(rightId);
      window.setTimeout(() => setWrongFlash(null), 500);
    }
  };

  return (
    <div className="space-y-4">
      <div className="relative grid grid-cols-1 sm:grid-cols-12 gap-4 items-stretch">
        {/* Left column */}
        <div className="sm:col-span-5 space-y-2.5">
          <div className="text-xs font-bold uppercase tracking-wide text-stone-500">
            {leftHeader}
          </div>
          {pairs.map((p, idx) => {
            const matched = matchedIds.includes(p.id);
            const active = selectedLeft === p.id;
            const color = LINE_COLORS[idx % LINE_COLORS.length];
            return (
              <button
                key={p.id}
                type="button"
                disabled={matched}
                onClick={() => {
                  playTap();
                  setSelectedLeft(p.id);
                }}
                style={matched ? { borderColor: color } : undefined}
                className={`w-full min-h-[64px] rounded-xl border-2 px-3.5 py-2.5 text-left transition-all flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default ${
                  matched
                    ? 'bg-emerald-50/70 text-stone-900'
                    : active
                    ? 'bg-amber-100 border-amber-700 text-stone-900 scale-[1.01]'
                    : 'bg-white border-stone-200 text-stone-800 hover:border-amber-500'
                }`}
              >
                <div>
                  <div className="text-sm font-bold leading-snug">{p.leftLabel}</div>
                  <div className="text-[11px] text-stone-600">{p.leftSub}</div>
                </div>
                {matched ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color }} />
                ) : (
                  <span
                    className="w-3 h-3 rounded-full border-2 border-stone-400 shrink-0"
                    style={active ? { backgroundColor: '#B45309', borderColor: '#B45309' } : undefined}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Center SVG Connector Lines */}
        <div className="hidden sm:flex sm:col-span-2 items-stretch pt-6">
          <svg
            viewBox="0 0 100 300"
            preserveAspectRatio="none"
            className="w-full h-full overflow-visible"
            aria-hidden="true"
          >
            {matchedIds.map((id) => {
              const li = pairs.findIndex((p) => p.id === id);
              const ri = rightOrder.findIndex((p) => p.id === id);
              if (li === -1 || ri === -1) return null;
              const y1 = ((li + 0.5) / pairs.length) * 300;
              const y2 = ((ri + 0.5) / rightOrder.length) * 300;
              const color = LINE_COLORS[li % LINE_COLORS.length];
              return (
                <path
                  key={id}
                  d={`M 0 ${y1} C 45 ${y1}, 55 ${y2}, 100 ${y2}`}
                  fill="none"
                  stroke={color}
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              );
            })}
          </svg>
        </div>

        {/* Right column */}
        <div className="sm:col-span-5 space-y-2.5">
          <div className="text-xs font-bold uppercase tracking-wide text-stone-500">
            {rightHeader}
          </div>
          {rightOrder.map((p) => {
            const leftIdx = pairs.findIndex((item) => item.id === p.id);
            const matched = matchedIds.includes(p.id);
            const color = LINE_COLORS[leftIdx % LINE_COLORS.length];
            const isWrong = wrongFlash === p.id;
            return (
              <button
                key={p.id}
                type="button"
                disabled={matched}
                onClick={() => handleRightClick(p.id)}
                style={matched ? { borderColor: color } : undefined}
                className={`w-full min-h-[64px] rounded-xl border-2 px-3.5 py-2.5 text-left transition-all flex items-center gap-2.5 cursor-pointer disabled:cursor-default ${
                  matched
                    ? 'bg-emerald-50/70 text-stone-900'
                    : isWrong
                    ? 'bg-rose-50 border-rose-500 text-rose-950'
                    : 'bg-white border-stone-200 text-stone-800 hover:border-amber-500'
                }`}
              >
                <span
                  className="w-3 h-3 rounded-full border-2 shrink-0"
                  style={{
                    borderColor: matched ? color : '#A8A29E',
                    backgroundColor: matched ? color : 'transparent',
                  }}
                />
                <div>
                  <div className="text-sm font-bold leading-snug">{p.rightLabel}</div>
                  <div className="text-[11px] text-stone-600">{p.rightSub}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {!lastFact ? (
        <div className="text-xs text-stone-500 flex items-center gap-1.5">
          <Link2 className="w-3.5 h-3.5 text-amber-700" />
          <span>Primero toca un elemento de la izquierda y luego su pareja en la derecha para trazar la línea.</span>
        </div>
      ) : (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs sm:text-sm text-emerald-950">
          {lastFact}
        </div>
      )}
    </div>
  );
};

interface ConnectLinesGameProps {
  game: ConnectLinesGameData;
  onFinish: (score: number, total: number) => void;
  onClose: () => void;
}

export const ConnectLinesGame: React.FC<ConnectLinesGameProps> = ({
  game,
  onFinish,
  onClose,
}) => {
  const [phase, setPhase] = useState<GamePhase>('intro');
  const [score, setScore] = useState(0);
  const [runKey, setRunKey] = useState(0);

  const reset = () => {
    setScore(0);
    setRunKey((k) => k + 1);
    setPhase('playing');
  };

  return (
    <TopicGameShell
      game={game}
      phase={phase}
      score={score}
      maxScore={game.pairs.length}
      progressLabel={`Uniones: ${game.pairs.length} pares`}
      progressPercent={(score / Math.max(1, game.pairs.length)) * 100}
      onStart={reset}
      onRestart={reset}
      onClose={onClose}
    >
      <ConnectLinesBoard
        key={runKey}
        leftHeader={game.leftHeader}
        rightHeader={game.rightHeader}
        pairs={game.pairs}
        onComplete={(sc, total) => {
          setScore(sc);
          playVictory();
          setPhase('summary');
          onFinish(sc, total);
        }}
      />
    </TopicGameShell>
  );
};
