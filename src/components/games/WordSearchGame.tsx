import React, { useMemo, useState } from 'react';
import { CheckCircle2, Lightbulb, Sparkles } from 'lucide-react';
import { WordSearchGameData } from '../../types/topicGames';
import { playCorrect, playTap, playVictory, playWrong } from '../../utils/gameAudio';
import { GamePhase, TopicGameShell } from './TopicGameShell';

interface CellCoord {
  r: number;
  c: number;
}

interface PlacedWord {
  word: string;
  cells: CellCoord[];
}

interface WordSearchGameProps {
  game: WordSearchGameData;
  onFinish: (score: number, total: number) => void;
  onClose: () => void;
}

const FILLER = 'ABCDEFGHIJLMNOPRSTUV';

function buildGrid(size: number, words: string[]): { grid: string[][]; placed: PlacedWord[] } {
  const grid: string[][] = Array.from({ length: size }, () => Array.from({ length: size }, () => ''));
  const placed: PlacedWord[] = [];

  const dirs: [number, number][] = [
    [0, 1], // horizontal
    [1, 0], // vertical
    [1, 1], // diagonal down-right
  ];

  // Simple deterministic seeded helper
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const sortedWords = [...words].sort((a, b) => b.length - a.length);

  for (const raw of sortedWords) {
    const word = raw.toUpperCase();
    let ok = false;
    for (let attempt = 0; attempt < 180 && !ok; attempt += 1) {
      const [dr, dc] = dirs[Math.floor(rand() * dirs.length)];
      const rStart = Math.floor(rand() * size);
      const cStart = Math.floor(rand() * size);
      const rEnd = rStart + dr * (word.length - 1);
      const cEnd = cStart + dc * (word.length - 1);
      if (rEnd < 0 || rEnd >= size || cEnd < 0 || cEnd >= size) continue;

      let fits = true;
      const cells: CellCoord[] = [];
      for (let i = 0; i < word.length; i += 1) {
        const r = rStart + dr * i;
        const c = cStart + dc * i;
        if (grid[r][c] !== '' && grid[r][c] !== word[i]) {
          fits = false;
          break;
        }
        cells.push({ r, c });
      }
      if (fits) {
        cells.forEach((cell, i) => {
          grid[cell.r][cell.c] = word[i];
        });
        placed.push({ word, cells });
        ok = true;
      }
    }
  }

  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      if (grid[r][c] === '') {
        grid[r][c] = FILLER[Math.floor(rand() * FILLER.length)];
      }
    }
  }

  return { grid, placed };
}

function sameLineCells(a: CellCoord, b: CellCoord): CellCoord[] | null {
  const dr = b.r - a.r;
  const dc = b.c - a.c;
  const absR = Math.abs(dr);
  const absC = Math.abs(dc);
  if (absR === 0 && absC === 0) return [a];
  if (absR !== 0 && absC !== 0 && absR !== absC) return null;

  const steps = Math.max(absR, absC);
  const sr = dr === 0 ? 0 : dr / absR;
  const sc = dc === 0 ? 0 : dc / absC;
  const list: CellCoord[] = [];
  for (let i = 0; i <= steps; i += 1) {
    list.push({ r: a.r + sr * i, c: a.c + sc * i });
  }
  return list;
}

export const WordSearchGame: React.FC<WordSearchGameProps> = ({
  game,
  onFinish,
  onClose,
}) => {
  const [phase, setPhase] = useState<GamePhase>('intro');
  const [startCell, setStartCell] = useState<CellCoord | null>(null);
  const [foundWords, setFoundWords] = useState<string[]>([]);
  const [hintWord, setHintWord] = useState<string | null>(null);
  const [lastFact, setLastFact] = useState<{ word: string; fact: string } | null>(null);

  const { grid, placed } = useMemo(
    () => buildGrid(game.gridSize, game.entries.map((e) => e.word)),
    [game.gridSize, game.entries]
  );

  const foundCellSet = useMemo(() => {
    const s = new Set<string>();
    placed.forEach((p) => {
      if (foundWords.includes(p.word)) {
        p.cells.forEach((cell) => s.add(`${cell.r}-${cell.c}`));
      }
    });
    return s;
  }, [placed, foundWords]);

  const hintCellKey = useMemo(() => {
    if (!hintWord) return null;
    const p = placed.find((x) => x.word === hintWord);
    return p ? `${p.cells[0].r}-${p.cells[0].c}` : null;
  }, [hintWord, placed]);

  const reset = () => {
    setStartCell(null);
    setFoundWords([]);
    setHintWord(null);
    setLastFact(null);
    setPhase('playing');
  };

  const handleCellClick = (r: number, c: number) => {
    if (!startCell) {
      playTap();
      setStartCell({ r, c });
      return;
    }

    if (startCell.r === r && startCell.c === c) {
      setStartCell(null);
      return;
    }

    const line = sameLineCells(startCell, { r, c });
    setStartCell(null);

    if (!line) {
      playWrong();
      return;
    }

    const forward = line.map((cell) => grid[cell.r][cell.c]).join('');
    const backward = [...forward].reverse().join('');
    const matchEntry = game.entries.find(
      (e) =>
        !foundWords.includes(e.word.toUpperCase()) &&
        (e.word.toUpperCase() === forward || e.word.toUpperCase() === backward)
    );

    if (matchEntry) {
      const upper = matchEntry.word.toUpperCase();
      const next = [...foundWords, upper];
      playCorrect();
      setFoundWords(next);
      setHintWord(null);
      setLastFact({ word: upper, fact: matchEntry.fact });

      if (next.length === game.entries.length) {
        window.setTimeout(() => {
          playVictory();
          setPhase('summary');
          onFinish(next.length, game.entries.length);
        }, 900);
      }
    } else {
      playWrong();
    }
  };

  const revealHint = () => {
    playTap();
    const missing = game.entries.find((e) => !foundWords.includes(e.word.toUpperCase()));
    if (missing) setHintWord(missing.word.toUpperCase());
  };

  return (
    <TopicGameShell
      game={game}
      phase={phase}
      score={foundWords.length}
      maxScore={game.entries.length}
      progressLabel={`Palabras: ${foundWords.length}/${game.entries.length}`}
      progressPercent={(foundWords.length / Math.max(1, game.entries.length)) * 100}
      onStart={reset}
      onRestart={reset}
      onClose={onClose}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Word Search Grid */}
        <div className="lg:col-span-7 overflow-x-auto pb-1">
          <div
            className="grid gap-1 mx-auto w-fit bg-[#F3F1EC] p-2.5 rounded-2xl border border-stone-200"
            style={{ gridTemplateColumns: `repeat(${game.gridSize}, minmax(32px, 42px))` }}
          >
            {grid.map((row, r) =>
              row.map((letter, c) => {
                const key = `${r}-${c}`;
                const isStart = startCell?.r === r && startCell?.c === c;
                const isFound = foundCellSet.has(key);
                const isHint = hintCellKey === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleCellClick(r, c)}
                    className={`aspect-square min-w-[32px] min-h-[32px] sm:min-w-[40px] sm:min-h-[40px] rounded-lg text-sm sm:text-base font-bold transition-all cursor-pointer select-none ${
                      isStart
                        ? 'bg-stone-900 text-white scale-105 shadow-sm'
                        : isFound
                        ? 'bg-emerald-600 text-white'
                        : isHint
                        ? 'bg-amber-300 text-stone-950 ring-2 ring-amber-700'
                        : 'bg-white text-stone-800 border border-stone-200 hover:border-amber-600'
                    }`}
                  >
                    {letter}
                  </button>
                );
              })
            )}
          </div>
          <p className="text-xs text-stone-500 text-center mt-2">
            {startCell
              ? 'Ahora toca la última letra de la palabra (en línea recta o diagonal).'
              : 'Toca la primera letra de una palabra escondida.'}
          </p>
        </div>

        {/* Clues & Fact Reveal */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-stone-900">Palabras por descubrir</h3>
            <button
              type="button"
              onClick={revealHint}
              className="inline-flex items-center gap-1 text-xs font-semibold text-amber-800 hover:underline cursor-pointer"
            >
              <Lightbulb className="w-3.5 h-3.5" /> Dar una pista
            </button>
          </div>

          <div className="space-y-2">
            {game.entries.map((entry) => {
              const upper = entry.word.toUpperCase();
              const isFound = foundWords.includes(upper);
              return (
                <div
                  key={entry.word}
                  className={`rounded-xl border px-3 py-2 text-xs transition-colors ${
                    isFound
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                      : hintWord === upper
                      ? 'bg-amber-50 border-amber-300 text-amber-950'
                      : 'bg-white border-stone-200 text-stone-700'
                  }`}
                >
                  <div className="flex items-center justify-between font-bold">
                    <span className={isFound ? 'line-through' : ''}>{upper}</span>
                    {isFound && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />}
                  </div>
                  <p className="opacity-85 mt-0.5">{entry.clue}</p>
                </div>
              );
            })}
          </div>

          {lastFact && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-950 flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">{lastFact.word}: </span>
                {lastFact.fact}
              </div>
            </div>
          )}
        </div>
      </div>
    </TopicGameShell>
  );
};
