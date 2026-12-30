import React, { useState } from 'react';
import { ArrowRight, BarChart3, CheckCircle2, XCircle } from 'lucide-react';
import { CensusGameData } from '../../types/topicGames';
import { playCorrect, playTap, playVictory, playWrong } from '../../utils/gameAudio';
import { ConnectLinesBoard } from './ConnectLinesGame';
import { GamePhase, TopicGameShell } from './TopicGameShell';

interface CensusSliderGameProps {
  game: CensusGameData;
  onFinish: (score: number, total: number) => void;
  onClose: () => void;
}

export const CensusSliderGame: React.FC<CensusSliderGameProps> = ({
  game,
  onFinish,
  onClose,
}) => {
  const [phase, setPhase] = useState<GamePhase>('intro');
  const [stage, setStage] = useState<'sliders' | 'lines'>('sliders');
  const [values, setValues] = useState<Record<string, number>>(() =>
    Object.fromEntries(game.regions.map((r) => [r.id, 25]))
  );
  const [slidersChecked, setSlidersChecked] = useState(false);
  const [sliderScore, setSliderScore] = useState(0);
  const [lineKey, setLineKey] = useState(0);

  const maxScore = game.regions.length + game.fiestaPairs.length;

  const reset = () => {
    setStage('sliders');
    setValues(Object.fromEntries(game.regions.map((r) => [r.id, 25])));
    setSlidersChecked(false);
    setSliderScore(0);
    setLineKey((k) => k + 1);
    setPhase('playing');
  };

  const checkSliders = () => {
    let ok = 0;
    game.regions.forEach((r) => {
      if (Math.abs((values[r.id] ?? 0) - r.targetPercent) <= r.tolerance) ok += 1;
    });
    setSliderScore(ok);
    setSlidersChecked(true);
    if (ok >= 3) playCorrect();
    else playWrong();
  };

  return (
    <TopicGameShell
      game={game}
      phase={phase}
      score={sliderScore}
      maxScore={maxScore}
      progressLabel={
        stage === 'sliders'
          ? 'Fase 1: Ajusta los deslizadores del censo'
          : 'Fase 2: Une cada fiesta o traje con su lugar'
      }
      progressPercent={stage === 'sliders' ? (slidersChecked ? 50 : 20) : 75}
      onStart={reset}
      onRestart={reset}
      onClose={onClose}
    >
      {stage === 'sliders' && (
        <div className="space-y-5">
          <div className="rounded-xl bg-[#FAF9F6] border border-stone-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800">
                <BarChart3 className="w-4 h-4" /> Censo del Ecuador · 15,74 millones
              </div>
              <h3 className="text-lg font-bold text-stone-900 mt-0.5">
                Mueve cada barra para acercarte al porcentaje real de habitantes
              </h3>
            </div>
            <div className="text-xs font-semibold text-stone-600 tabular-nums">
              Total actual:{' '}
              {game.regions.reduce((s, r) => s + (values[r.id] ?? 0), 0).toFixed(0)}%
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {game.regions.map((r) => {
              const val = values[r.id] ?? 0;
              const hit = Math.abs(val - r.targetPercent) <= r.tolerance;
              return (
                <div
                  key={r.id}
                  className={`rounded-xl border-2 p-4 space-y-2.5 ${
                    !slidersChecked
                      ? 'bg-white border-stone-200'
                      : hit
                      ? 'bg-emerald-50 border-emerald-500'
                      : 'bg-rose-50 border-rose-400'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-stone-900">{r.region}</span>
                    <span className="font-mono font-bold text-base tabular-nums text-stone-800">
                      {val}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={80}
                    step={1}
                    disabled={slidersChecked}
                    value={val}
                    onChange={(e) =>
                      setValues((prev) => ({ ...prev, [r.id]: Number(e.target.value) }))
                    }
                    className="w-full accent-amber-700 cursor-pointer"
                  />
                  <p className="text-xs text-stone-600">
                    {slidersChecked ? (
                      <span className="inline-flex items-center gap-1 font-semibold">
                        {hit ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5 text-rose-700" />
                        )}
                        Dato real del libro: {r.targetPercent}%
                      </span>
                    ) : (
                      r.hint
                    )}
                  </p>
                </div>
              );
            })}
          </div>

          {slidersChecked && (
            <div className="rounded-xl bg-[#FAF9F6] border border-stone-200 p-4 space-y-2">
              <div className="text-xs font-bold text-stone-800">
                Autoidentificación en el Ecuador (datos del libro):
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
                {game.ethnicBreakdown.map((item) => (
                  <div key={item.label} className="bg-white border border-stone-200 rounded-lg p-2">
                    <div className="font-bold text-amber-800 tabular-nums">{item.percent}%</div>
                    <div className="text-stone-700">{item.label}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-end">
            {!slidersChecked ? (
              <button
                type="button"
                onClick={checkSliders}
                className="min-h-[44px] px-6 rounded-xl bg-stone-900 text-white text-sm font-bold hover:bg-amber-700 cursor-pointer"
              >
                Comprobar mis barras
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  playTap();
                  setStage('lines');
                }}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-6 rounded-xl bg-stone-900 text-white text-sm font-bold hover:bg-amber-700 cursor-pointer"
              >
                <span>Fase 2: Unir fiestas y trajes ({sliderScore}/{game.regions.length})</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {stage === 'lines' && (
        <ConnectLinesBoard
          key={lineKey}
          leftHeader="Fiesta o pueblo"
          rightHeader="Tradición o provincia"
          pairs={game.fiestaPairs}
          onComplete={(lineScore, lineTotal) => {
            const total = sliderScore + lineScore;
            playVictory();
            setPhase('summary');
            onFinish(total, game.regions.length + lineTotal);
          }}
        />
      )}
    </TopicGameShell>
  );
};
