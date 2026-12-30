import React, { useMemo, useState } from 'react';
import { ArrowRight, Backpack, CheckCircle2, Mountain, XCircle } from 'lucide-react';
import { BackpackGameData } from '../../types/topicGames';
import { playCorrect, playTap, playVictory, playWrong } from '../../utils/gameAudio';
import { GameArtifactIcon } from './GameArtifactIcon';
import { GamePhase, TopicGameShell } from './TopicGameShell';

interface BackpackAndOrderGameProps {
  game: BackpackGameData;
  onFinish: (score: number, total: number) => void;
  onClose: () => void;
}

export const BackpackAndOrderGame: React.FC<BackpackAndOrderGameProps> = ({
  game,
  onFinish,
  onClose,
}) => {
  const [phase, setPhase] = useState<GamePhase>('intro');
  const [stage, setStage] = useState<'pack' | 'peaks'>('pack');
  const [pickedIds, setPickedIds] = useState<string[]>([]);
  const [packChecked, setPackChecked] = useState(false);
  const [packScore, setPackScore] = useState(0);
  const [lastTip, setLastTip] = useState<string | null>(null);
  const [peakOrder, setPeakOrder] = useState<string[]>([]);
  const [peaksChecked, setPeaksChecked] = useState(false);
  const [peakScore, setPeakScore] = useState(0);

  const essentialCount = game.items.filter((i) => i.isEssential).length;
  const maxScore = essentialCount + game.peaks.length;

  const shuffledPeaks = useMemo(() => {
    return [...game.peaks].sort((a, b) => a.name.localeCompare(b.name));
  }, [game.peaks]);

  const reset = () => {
    setStage('pack');
    setPickedIds([]);
    setPackChecked(false);
    setPackScore(0);
    setLastTip(null);
    setPeakOrder([]);
    setPeaksChecked(false);
    setPeakScore(0);
    setPhase('playing');
  };

  const toggleItem = (id: string) => {
    if (packChecked) return;
    const item = game.items.find((i) => i.id === id);
    if (!item) return;

    if (pickedIds.includes(id)) {
      playTap();
      setPickedIds((prev) => prev.filter((x) => x !== id));
      return;
    }

    if (pickedIds.length >= essentialCount) {
      playWrong();
      setLastTip(`La mochila ya tiene ${essentialCount} espacios llenos. Quita uno antes de añadir otro.`);
      return;
    }

    playTap();
    setPickedIds((prev) => [...prev, id]);
    setLastTip(item.fact);
  };

  const checkPack = () => {
    const ok = pickedIds.filter((id) => game.items.find((i) => i.id === id)?.isEssential).length;
    setPackScore(ok);
    setPackChecked(true);
    if (ok === essentialCount) playCorrect();
    else playWrong();
  };

  const togglePeak = (id: string) => {
    if (peaksChecked) return;
    playTap();
    setPeakOrder((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const checkPeaks = () => {
    const expected = [...game.peaks].sort((a, b) => b.heightMeters - a.heightMeters);
    let ok = 0;
    peakOrder.forEach((id, idx) => {
      if (expected[idx]?.id === id) ok += 1;
    });
    setPeakScore(ok);
    setPeaksChecked(true);
    if (ok === game.peaks.length) playCorrect();
    else playWrong();
  };

  const finishAll = () => {
    playVictory();
    setPhase('summary');
    onFinish(packScore + peakScore, maxScore);
  };

  const totalProgress =
    stage === 'pack'
      ? (pickedIds.length / maxScore) * 100
      : ((essentialCount + peakOrder.length) / maxScore) * 100;

  return (
    <TopicGameShell
      game={game}
      phase={phase}
      score={packScore + peakScore}
      maxScore={maxScore}
      progressLabel={
        stage === 'pack'
          ? `Mochila: ${pickedIds.length}/${essentialCount}`
          : `Volcanes ordenados: ${peakOrder.length}/${game.peaks.length}`
      }
      progressPercent={totalProgress}
      onStart={reset}
      onRestart={reset}
      onClose={onClose}
    >
      {stage === 'pack' && (
        <div className="space-y-4">
          <div className="rounded-xl bg-[#FAF9F6] border border-stone-200 p-4 flex flex-col sm:flex-row gap-4 items-center">
            <img
              src={game.packImage}
              alt="Prevención volcánica"
              referrerPolicy="no-referrer"
              className="w-full sm:w-44 h-28 object-cover rounded-lg border border-stone-200 shrink-0"
            />
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800">
                <Backpack className="w-4 h-4" /> Fase 1 · Mochila de emergencia
              </div>
              <h3 className="font-display text-lg font-bold text-stone-900">
                Elige exactamente los {essentialCount} objetos esenciales ante caída de ceniza
              </h3>
              <p className="text-xs text-stone-600">
                {lastTip ?? 'Deja fuera juguetes, vidrio y objetos que no ayuden en un albergue.'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {game.items.map((item) => {
              const selected = pickedIds.includes(item.id);
              const showRight = packChecked && item.isEssential;
              const showWrong = packChecked && selected && !item.isEssential;
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={packChecked}
                  onClick={() => toggleItem(item.id)}
                  className={`min-h-[72px] p-3 rounded-xl border-2 text-left flex items-center gap-3 transition-all cursor-pointer disabled:cursor-default ${
                    showRight
                      ? 'bg-emerald-50 border-emerald-600 text-emerald-950'
                      : showWrong
                      ? 'bg-rose-50 border-rose-500 text-rose-950'
                      : selected
                      ? 'bg-amber-50 border-amber-600 text-amber-950'
                      : 'bg-white border-stone-200 text-stone-800 hover:border-amber-500 hover:-translate-y-0.5'
                  }`}
                >
                  <div className="w-12 h-12 rounded-xl bg-[#FAF7F0] border border-stone-200 flex items-center justify-center shrink-0">
                    <GameArtifactIcon id={item.id} className="w-10 h-10" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs sm:text-sm font-bold leading-tight">
                        {item.label}
                      </span>
                      {packChecked && item.isEssential && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                      )}
                      {showWrong && <XCircle className="w-4 h-4 text-rose-700 shrink-0" />}
                    </div>
                    <div className="text-[11px] opacity-80 mt-0.5">{item.detail}</div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex justify-end">
            {!packChecked ? (
              <button
                type="button"
                disabled={pickedIds.length !== essentialCount}
                onClick={checkPack}
                className="min-h-[44px] px-6 rounded-xl bg-stone-900 text-white text-sm font-bold hover:bg-amber-700 disabled:opacity-40 cursor-pointer"
              >
                Revisar mochila
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  playTap();
                  setStage('peaks');
                }}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-6 rounded-xl bg-stone-900 text-white text-sm font-bold hover:bg-amber-700 cursor-pointer"
              >
                <span>Fase 2: Ordenar volcanes ({packScore}/{essentialCount})</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {stage === 'peaks' && (
        <div className="space-y-4">
          <div className="rounded-xl bg-[#FAF9F6] border border-stone-200 p-4 flex flex-col sm:flex-row gap-4 items-center">
            <img
              src={game.volcanoImage}
              alt="Cordilleras y volcanes del Ecuador"
              referrerPolicy="no-referrer"
              className="w-full sm:w-44 h-28 object-cover rounded-lg border border-stone-200 shrink-0"
            />
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800">
                <Mountain className="w-4 h-4" /> Fase 2 · Cumbres de los Andes
              </div>
              <h3 className="font-display text-lg font-bold text-stone-900">
                Toca los volcanes de mayor a menor altitud
              </h3>
              <p className="text-xs text-stone-600">
                Empieza por el gigante más alto del Ecuador y termina con el tercero.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {shuffledPeaks.map((peak) => {
              const rank = peakOrder.indexOf(peak.id);
              const selected = rank !== -1;
              return (
                <button
                  key={peak.id}
                  type="button"
                  disabled={peaksChecked}
                  onClick={() => togglePeak(peak.id)}
                  className={`min-h-[120px] p-4 rounded-2xl border-2 text-left flex flex-col justify-between transition-all cursor-pointer disabled:cursor-default ${
                    selected
                      ? 'bg-amber-50 border-amber-600 text-stone-900'
                      : 'bg-white border-stone-200 text-stone-800 hover:border-amber-600'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <Mountain className="w-6 h-6 text-amber-800" />
                    {selected && (
                      <span className="text-sm font-bold text-amber-900">#{rank + 1}</span>
                    )}
                  </div>
                  <div className="mt-3">
                    <div className="font-display text-lg font-bold">{peak.name}</div>
                    <p className="text-xs text-stone-600 mt-1">
                      {peaksChecked
                        ? `${peak.heightMeters} m s. n. m. — ${peak.fact}`
                        : 'Toca para asignar orden'}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex justify-end">
            {!peaksChecked ? (
              <button
                type="button"
                disabled={peakOrder.length !== game.peaks.length}
                onClick={checkPeaks}
                className="min-h-[44px] px-6 rounded-xl bg-stone-900 text-white text-sm font-bold hover:bg-amber-700 disabled:opacity-40 cursor-pointer"
              >
                Comprobar alturas
              </button>
            ) : (
              <button
                type="button"
                onClick={finishAll}
                className="min-h-[44px] px-6 rounded-xl bg-stone-900 text-white text-sm font-bold hover:bg-amber-700 cursor-pointer"
              >
                Ver resultado final
              </button>
            )}
          </div>
        </div>
      )}
    </TopicGameShell>
  );
};
