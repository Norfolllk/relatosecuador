import React, { useMemo, useRef, useState } from 'react';
import { CheckCircle2, Lightbulb, RotateCcw } from 'lucide-react';
import { CrosswordEntry, CrosswordGameData } from '../../types/topicGames';
import { playCorrect, playTap, playVictory, playWrong } from '../../utils/gameAudio';
import { GamePhase, TopicGameShell } from './TopicGameShell';

interface CrosswordGameProps {
  game: CrosswordGameData;
  onFinish: (score: number, total: number) => void;
  onClose: () => void;
}

function getEntryCells(entry: CrosswordEntry): { r: number; c: number; letter: string }[] {
  const list: { r: number; c: number; letter: string }[] = [];
  for (let i = 0; i < entry.answer.length; i += 1) {
    list.push({
      r: entry.direction === 'down' ? entry.row + i : entry.row,
      c: entry.direction === 'across' ? entry.col + i : entry.col,
      letter: entry.answer[i].toUpperCase(),
    });
  }
  return list;
}

export const CrosswordGame: React.FC<CrosswordGameProps> = ({
  game,
  onFinish,
  onClose,
}) => {
  const [phase, setPhase] = useState<GamePhase>('intro');
  const [values, setValues] = useState<Record<string, string>>({});
  const [activeEntryId, setActiveEntryId] = useState<string>(game.entries[0]?.id ?? '');
  const [solvedIds, setSolvedIds] = useState<string[]>([]);
  const [lastFact, setLastFact] = useState<string | null>(null);
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const { cellMap, numberMap } = useMemo(() => {
    const map: Record<string, { letter: string; entryIds: string[] }> = {};
    const nums: Record<string, number> = {};
    game.entries.forEach((entry) => {
      nums[`${entry.row}-${entry.col}`] = entry.number;
      getEntryCells(entry).forEach(({ r, c, letter }) => {
        const key = `${r}-${c}`;
        if (!map[key]) map[key] = { letter, entryIds: [entry.id] };
        else map[key].entryIds.push(entry.id);
      });
    });
    return { cellMap: map, numberMap: nums };
  }, [game.entries]);

  const activeEntry = game.entries.find((e) => e.id === activeEntryId) ?? game.entries[0];
  const activeCellsSet = useMemo(() => {
    const s = new Set<string>();
    if (activeEntry) {
      getEntryCells(activeEntry).forEach(({ r, c }) => s.add(`${r}-${c}`));
    }
    return s;
  }, [activeEntry]);

  const reset = () => {
    setValues({});
    setSolvedIds([]);
    setLastFact(null);
    setActiveEntryId(game.entries[0]?.id ?? '');
    setPhase('playing');
  };

  const evaluateEntries = (nextValues: Record<string, string>) => {
    const newlySolved: CrosswordEntry[] = [];
    const allSolvedIds: string[] = [];

    game.entries.forEach((entry) => {
      const cells = getEntryCells(entry);
      const isOk = cells.every(({ r, c, letter }) => (nextValues[`${r}-${c}`] ?? '') === letter);
      if (isOk) {
        allSolvedIds.push(entry.id);
        if (!solvedIds.includes(entry.id)) newlySolved.push(entry);
      }
    });

    if (newlySolved.length > 0) {
      playCorrect();
      setLastFact(`${newlySolved[0].answer}: ${newlySolved[0].fact}`);
    }
    setSolvedIds(allSolvedIds);

    if (allSolvedIds.length === game.entries.length) {
      window.setTimeout(() => {
        playVictory();
        setPhase('summary');
        onFinish(allSolvedIds.length, game.entries.length);
      }, 900);
    }
  };

  const handleCellChange = (r: number, c: number, raw: string) => {
    const ch = raw
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z]/g, '')
      .slice(-1)
      .toUpperCase();
    const key = `${r}-${c}`;
    const nextValues = { ...values, [key]: ch };
    setValues(nextValues);
    evaluateEntries(nextValues);

    if (ch && activeEntry) {
      const cells = getEntryCells(activeEntry);
      const idx = cells.findIndex((cell) => cell.r === r && cell.c === c);
      if (idx !== -1 && idx + 1 < cells.length) {
        const nextCell = cells[idx + 1];
        inputRefs.current[`${nextCell.r}-${nextCell.c}`]?.focus();
      }
    }
  };

  const handleKeyDown = (r: number, c: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !values[`${r}-${c}`] && activeEntry) {
      const cells = getEntryCells(activeEntry);
      const idx = cells.findIndex((cell) => cell.r === r && cell.c === c);
      if (idx > 0) {
        const prev = cells[idx - 1];
        inputRefs.current[`${prev.r}-${prev.c}`]?.focus();
      }
    }
  };

  const revealLetter = () => {
    if (!activeEntry) return;
    const cells = getEntryCells(activeEntry);
    const missing = cells.find(({ r, c, letter }) => (values[`${r}-${c}`] ?? '') !== letter);
    if (!missing) {
      playWrong();
      return;
    }
    playTap();
    const key = `${missing.r}-${missing.c}`;
    const nextValues = { ...values, [key]: missing.letter };
    setValues(nextValues);
    evaluateEntries(nextValues);
    inputRefs.current[key]?.focus();
  };

  const acrossEntries = game.entries.filter((e) => e.direction === 'across');
  const downEntries = game.entries.filter((e) => e.direction === 'down');

  return (
    <TopicGameShell
      game={game}
      phase={phase}
      score={solvedIds.length}
      maxScore={game.entries.length}
      progressLabel={`Palabras resueltas: ${solvedIds.length}/${game.entries.length}`}
      progressPercent={(solvedIds.length / Math.max(1, game.entries.length)) * 100}
      onStart={reset}
      onRestart={reset}
      onClose={onClose}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Crossword Grid */}
        <div className="lg:col-span-7 space-y-3 overflow-x-auto pb-1">
          <div
            className="grid gap-1 mx-auto w-fit bg-[#EAE5DA] p-2.5 rounded-2xl border border-stone-200"
            style={{ gridTemplateColumns: `repeat(${game.cols}, minmax(30px, 40px))` }}
          >
            {Array.from({ length: game.rows }).map((_, r) =>
              Array.from({ length: game.cols }).map((__, c) => {
                const key = `${r}-${c}`;
                const meta = cellMap[key];
                if (!meta) {
                  return <div key={key} className="w-[30px] h-[30px] sm:w-[40px] sm:h-[40px]" />;
                }
                const isSolvedCell = meta.entryIds.some((id) => solvedIds.includes(id));
                const isActiveCell = activeCellsSet.has(key);
                const cellNum = numberMap[key];
                return (
                  <div
                    key={key}
                    className={`relative w-[30px] h-[30px] sm:w-[40px] sm:h-[40px] rounded-md border transition-colors ${
                      isSolvedCell
                        ? 'bg-emerald-100 border-emerald-600'
                        : isActiveCell
                        ? 'bg-amber-100 border-amber-700'
                        : 'bg-white border-stone-300'
                    }`}
                  >
                    {cellNum && (
                      <span className="absolute top-0.5 left-1 text-[9px] font-bold text-stone-500 leading-none pointer-events-none">
                        {cellNum}
                      </span>
                    )}
                    <input
                      ref={(el) => {
                        inputRefs.current[key] = el;
                      }}
                      type="text"
                      maxLength={1}
                      value={values[key] ?? ''}
                      aria-label={`Fila ${r + 1}, columna ${c + 1}`}
                      onFocus={() => {
                        if (!meta.entryIds.includes(activeEntryId)) {
                          setActiveEntryId(meta.entryIds[0]);
                        }
                      }}
                      onChange={(e) => handleCellChange(r, c, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(r, c, e)}
                      className="w-full h-full bg-transparent text-center font-bold text-sm sm:text-base text-stone-900 uppercase focus:outline-none pt-1"
                    />
                  </div>
                );
              })
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={revealLetter}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-lg border border-amber-300 bg-amber-50 text-xs font-semibold text-amber-900 hover:bg-amber-100 cursor-pointer"
            >
              <Lightbulb className="w-3.5 h-3.5" /> Revelar una letra
            </button>
            <button
              type="button"
              onClick={() => {
                playTap();
                setValues({});
                setSolvedIds([]);
                setLastFact(null);
              }}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-lg border border-stone-200 bg-white text-xs font-semibold text-stone-700 hover:border-stone-400 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Limpiar tablero
            </button>
          </div>
        </div>

        {/* Clues List */}
        <div className="lg:col-span-5 space-y-4">
          {[
            { title: 'Horizontales', items: acrossEntries },
            { title: 'Verticales', items: downEntries },
          ].map((group) => (
            <div key={group.title} className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wide text-stone-500">
                {group.title}
              </h3>
              <div className="space-y-1.5">
                {group.items.map((entry) => {
                  const solved = solvedIds.includes(entry.id);
                  const active = entry.id === activeEntryId;
                  return (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => {
                        playTap();
                        setActiveEntryId(entry.id);
                        const firstKey = `${entry.row}-${entry.col}`;
                        inputRefs.current[firstKey]?.focus();
                      }}
                      className={`w-full text-left rounded-xl border px-3 py-2 text-xs transition-colors cursor-pointer ${
                        solved
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                          : active
                          ? 'bg-amber-50 border-amber-600 text-stone-900'
                          : 'bg-white border-stone-200 text-stone-700 hover:border-amber-400'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 font-bold">
                        <span>
                          {entry.number}. {entry.answer.length} letras
                        </span>
                        {solved && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />}
                      </div>
                      <p className="mt-0.5 leading-snug opacity-90">{entry.clue}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {lastFact && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-950">
              <span className="font-bold">¡Palabra completada! </span>
              {lastFact}
            </div>
          )}
        </div>
      </div>
    </TopicGameShell>
  );
};
