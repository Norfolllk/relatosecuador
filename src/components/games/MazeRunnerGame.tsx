import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
} from 'lucide-react';
import { MazeGameData } from '../../types/topicGames';
import { playCorrect, playPututo, playTap, playVictory, playWrong } from '../../utils/gameAudio';
import { GameArtifactIcon } from './GameArtifactIcon';
import { GamePhase, TopicGameShell } from './TopicGameShell';

interface MazeRunnerGameProps {
  game: MazeGameData;
  onFinish: (score: number, total: number) => void;
  onClose: () => void;
}

function artifactKeyFromId(id: string, label: string): string {
  const low = label.toLowerCase();
  if (low.includes('pututo') || id === 'mz1') return 'pututo';
  if (low.includes('quipu') || id === 'mz2') return 'quipu';
  if (low.includes('uncu') || id === 'mz3') return 'uncu';
  return id;
}

export const MazeRunnerGame: React.FC<MazeRunnerGameProps> = ({
  game,
  onFinish,
  onClose,
}) => {
  const startPos = useMemo(() => {
    for (let r = 0; r < game.grid.length; r += 1) {
      const c = game.grid[r].indexOf('S');
      if (c !== -1) return { r, c };
    }
    return { r: 0, c: 0 };
  }, [game.grid]);

  const goalPos = useMemo(() => {
    for (let r = 0; r < game.grid.length; r += 1) {
      const c = game.grid[r].indexOf('E');
      if (c !== -1) return { r, c };
    }
    return { r: game.grid.length - 1, c: game.grid[0].length - 1 };
  }, [game.grid]);

  const [phase, setPhase] = useState<GamePhase>('intro');
  const [pos, setPos] = useState(startPos);
  const [collected, setCollected] = useState<string[]>([]);
  const [steps, setSteps] = useState(0);
  const [toast, setToast] = useState<string | null>(null);

  const totalTargets = game.collectibles.length + 1;
  const currentScore =
    collected.length +
    (pos.r === goalPos.r && pos.c === goalPos.c && collected.length === game.collectibles.length
      ? 1
      : 0);

  const reset = () => {
    setPos(startPos);
    setCollected([]);
    setSteps(0);
    setToast(
      'Usa las flechas o botones para guiar al Chasqui. Recoge el Pututo, el Quipu y el Uncu antes de entrar a Cusco.'
    );
    setPhase('playing');
    playPututo();
  };

  const move = useCallback(
    (dr: number, dc: number) => {
      if (phase !== 'playing') return;
      const nr = pos.r + dr;
      const nc = pos.c + dc;
      if (
        nr < 0 ||
        nr >= game.grid.length ||
        nc < 0 ||
        nc >= game.grid[0].length ||
        game.grid[nr][nc] === '#'
      ) {
        playWrong();
        return;
      }

      playTap();
      setPos({ r: nr, c: nc });
      setSteps((s) => s + 1);

      const item = game.collectibles.find(
        (it) => it.row === nr && it.col === nc && !collected.includes(it.id)
      );
      let nextCollected = collected;
      if (item) {
        playCorrect();
        nextCollected = [...collected, item.id];
        setCollected(nextCollected);
        setToast(`¡Recogiste ${item.label}! ${item.fact}`);
      }

      if (nr === goalPos.r && nc === goalPos.c) {
        if (nextCollected.length === game.collectibles.length) {
          playVictory();
          setPhase('summary');
          onFinish(totalTargets, totalTargets);
        } else {
          playWrong();
          setToast(
            `¡Llegaste a la puerta de Cusco! Pero aún te faltan ${
              game.collectibles.length - nextCollected.length
            } encargos imperiales por recoger.`
          );
        }
      }
    },
    [phase, pos, game.grid, game.collectibles, collected, goalPos, totalTargets, onFinish]
  );

  useEffect(() => {
    if (phase !== 'playing') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        move(-1, 0);
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        move(1, 0);
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        move(0, -1);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        move(0, 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, move]);

  return (
    <TopicGameShell
      game={game}
      phase={phase}
      score={currentScore}
      maxScore={totalTargets}
      progressLabel={`Objetos: ${collected.length}/${game.collectibles.length} · Pasos: ${steps}`}
      progressPercent={(currentScore / Math.max(1, totalTargets)) * 100}
      onStart={reset}
      onRestart={reset}
      onClose={onClose}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        {/* Maze Stone Grid */}
        <div className="lg:col-span-7 flex flex-col items-center gap-4">
          <div className="w-full max-w-[540px] rounded-3xl p-3 sm:p-4 bg-gradient-to-b from-[#D7E4D3] via-[#DFD5BE] to-[#CBB89D] border-2 border-[#B39E80] shadow-inner">
            <div
              className="grid gap-1 mx-auto"
              style={{ gridTemplateColumns: `repeat(${game.grid[0].length}, minmax(28px, 48px))` }}
            >
              {game.grid.map((row, r) =>
                row.split('').map((cell, c) => {
                  const isWall = cell === '#';
                  const isGoal = cell === 'E';
                  const isPlayer = pos.r === r && pos.c === c;
                  const collectible = game.collectibles.find(
                    (it) => it.row === r && it.col === c && !collected.includes(it.id)
                  );

                  return (
                    <div
                      key={`${r}-${c}`}
                      className={`aspect-square rounded-lg flex items-center justify-center relative transition-transform ${
                        isWall
                          ? 'bg-gradient-to-br from-[#6B6258] via-[#575049] to-[#423C36] border border-[#342E28] shadow-inner'
                          : isPlayer
                          ? 'bg-amber-200 border-2 border-amber-700 shadow-md scale-105 z-10'
                          : isGoal
                          ? 'bg-emerald-100 border-2 border-emerald-700 shadow-xs'
                          : collectible
                          ? 'bg-amber-50 border-2 border-amber-500/80 shadow-xs'
                          : 'bg-[#FAF5E9] border border-[#DECFAF]'
                      }`}
                    >
                      {isWall ? (
                        <div className="w-full h-full opacity-25 grid grid-cols-2 grid-rows-2">
                          <span className="border-r border-b border-stone-300" />
                          <span className="border-b border-stone-300" />
                          <span className="border-r border-stone-300" />
                        </div>
                      ) : isPlayer ? (
                        <GameArtifactIcon id="chasqui" className="w-7 h-7 sm:w-9 sm:h-9" />
                      ) : isGoal ? (
                        <GameArtifactIcon id="cusco" className="w-7 h-7 sm:w-9 sm:h-9" />
                      ) : collectible ? (
                        <GameArtifactIcon
                          id={artifactKeyFromId(collectible.id, collectible.label)}
                          className="w-6 h-6 sm:w-8 sm:h-8"
                        />
                      ) : null}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Touch D-Pad */}
          <div className="grid grid-cols-3 gap-2 w-44">
            <div />
            <button
              type="button"
              onClick={() => move(-1, 0)}
              aria-label="Arriba"
              className="min-h-[46px] rounded-xl bg-stone-900 text-white flex items-center justify-center hover:bg-amber-700 active:scale-95 transition-transform cursor-pointer shadow-xs"
            >
              <ArrowUp className="w-5 h-5" />
            </button>
            <div />
            <button
              type="button"
              onClick={() => move(0, -1)}
              aria-label="Izquierda"
              className="min-h-[46px] rounded-xl bg-stone-900 text-white flex items-center justify-center hover:bg-amber-700 active:scale-95 transition-transform cursor-pointer shadow-xs"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => move(1, 0)}
              aria-label="Abajo"
              className="min-h-[46px] rounded-xl bg-stone-900 text-white flex items-center justify-center hover:bg-amber-700 active:scale-95 transition-transform cursor-pointer shadow-xs"
            >
              <ArrowDown className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => move(0, 1)}
              aria-label="Derecha"
              className="min-h-[46px] rounded-xl bg-stone-900 text-white flex items-center justify-center hover:bg-amber-700 active:scale-95 transition-transform cursor-pointer shadow-xs"
            >
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Rich Illustrated Encargos del Chasqui */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl bg-[#FAF9F6] border border-stone-200 p-4 space-y-3">
            <div className="flex items-center gap-3 pb-2 border-b border-stone-200">
              <div className="w-12 h-12 rounded-xl bg-amber-100 border border-amber-300 flex items-center justify-center shrink-0">
                <GameArtifactIcon id="chasqui" className="w-9 h-9" />
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-stone-900">
                  Encargos del Chasqui
                </h3>
                <p className="text-[11px] text-stone-500">
                  Recoge los 3 tesoros únicos en el camino de piedra
                </p>
              </div>
            </div>

            {game.collectibles.map((item) => {
              const done = collected.includes(item.id);
              const artKey = artifactKeyFromId(item.id, item.label);
              return (
                <div
                  key={item.id}
                  className={`rounded-xl border-2 px-3 py-2.5 flex items-center gap-3 transition-colors ${
                    done
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                      : 'bg-white border-stone-200 text-stone-800'
                  }`}
                >
                  <div
                    className={`w-12 h-12 rounded-xl border flex items-center justify-center shrink-0 ${
                      done
                        ? 'bg-white border-emerald-300'
                        : 'bg-[#FAF5E9] border-amber-200'
                    }`}
                  >
                    <GameArtifactIcon id={artKey} className="w-9 h-9" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold">{item.label}</span>
                      {done && <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />}
                    </div>
                    <p className="text-[11px] opacity-85 mt-0.5 leading-snug">
                      {done ? item.fact : 'Encuéntralo a lo largo del Cápac Ñan.'}
                    </p>
                  </div>
                </div>
              );
            })}

            <div className="rounded-xl border-2 border-dashed border-emerald-500 bg-emerald-50/70 px-3 py-2.5 flex items-center gap-3 text-emerald-950">
              <div className="w-12 h-12 rounded-xl bg-white border border-emerald-300 flex items-center justify-center shrink-0">
                <GameArtifactIcon id="cusco" className="w-9 h-9" />
              </div>
              <div>
                <div className="text-xs font-bold">Meta final: Puerta del Sol (Cusco)</div>
                <p className="text-[11px] opacity-85">Entrega los 3 encargos al llegar.</p>
              </div>
            </div>
          </div>

          {toast && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs sm:text-sm text-amber-950 leading-relaxed">
              {toast}
            </div>
          )}
        </div>
      </div>
    </TopicGameShell>
  );
};
