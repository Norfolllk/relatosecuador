import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, XCircle } from 'lucide-react';
import { ClimateGameData } from '../../types/topicGames';
import { playCorrect, playTap, playVictory, playWrong } from '../../utils/gameAudio';
import { GamePhase, TopicGameShell } from './TopicGameShell';

interface ClimateBalanceGameProps {
  game: ClimateGameData;
  onFinish: (score: number, total: number) => void;
  onClose: () => void;
}

export const ClimateBalanceGame: React.FC<ClimateBalanceGameProps> = ({
  game,
  onFinish,
  onClose,
}) => {
  const [phase, setPhase] = useState<GamePhase>('intro');
  const [stage, setStage] = useState<'habits' | 'goals'>('habits');
  const [goodSelected, setGoodSelected] = useState<Record<string, boolean>>({});
  const [goalPicks, setGoalPicks] = useState<Record<string, boolean>>({});
  const [goalsChecked, setGoalsChecked] = useState(false);

  const realGoalsCount = game.nrdcGoals.filter((g) => g.isRealGoal).length;
  const maxScore = game.toggles.length + realGoalsCount;

  const droppedTemp = game.toggles.reduce(
    (sum, t) => sum + (goodSelected[t.id] ? t.tempDelta : 0),
    0
  );
  const currentTemp = Math.max(0.5, game.startTempDelta - droppedTemp);
  const habitScore = game.toggles.filter((t) => goodSelected[t.id]).length;
  const goalsScore = goalsChecked
    ? game.nrdcGoals.filter((g) => g.isRealGoal && goalPicks[g.id]).length
    : 0;

  const reset = () => {
    setStage('habits');
    setGoodSelected({});
    setGoalPicks({});
    setGoalsChecked(false);
    setPhase('playing');
  };

  const toggleHabit = (id: string, isGood: boolean) => {
    playTap();
    if (isGood) playCorrect();
    setGoodSelected((prev) => ({ ...prev, [id]: isGood }));
  };

  const checkGoals = () => {
    setGoalsChecked(true);
    const hits = game.nrdcGoals.filter((g) => g.isRealGoal && goalPicks[g.id]).length;
    if (hits === realGoalsCount) playCorrect();
    else playWrong();
  };

  const finishAll = () => {
    playVictory();
    setPhase('summary');
    onFinish(habitScore + goalsScore, maxScore);
  };

  const thermometerFillH = Math.min(82, Math.max(18, (currentTemp / game.startTempDelta) * 82));
  const thermoColor =
    currentTemp <= 1.0 ? '#059669' : currentTemp <= 1.6 ? '#D97706' : '#DC2626';

  return (
    <TopicGameShell
      game={game}
      phase={phase}
      score={habitScore + goalsScore}
      maxScore={maxScore}
      progressLabel={
        stage === 'habits'
          ? `Acciones sostenibles: ${habitScore}/${game.toggles.length}`
          : 'Metas NRDC al 2050'
      }
      progressPercent={((habitScore + goalsScore) / Math.max(1, maxScore)) * 100}
      onStart={reset}
      onRestart={reset}
      onClose={onClose}
    >
      {/* Animated Glass Thermometer & Reactive Earth */}
      <div className="rounded-2xl border border-stone-200 bg-[#FAF9F6] p-4 flex flex-col sm:flex-row items-center gap-5">
        <div className="flex items-center gap-3 shrink-0">
          <svg viewBox="0 0 110 110" className="w-24 h-24" aria-hidden="true">
            <circle cx="55" cy="55" r="46" fill={currentTemp <= 1.0 ? '#D1FAE5' : currentTemp <= 1.6 ? '#FEF3C7' : '#FEE2E2'} />
            <circle cx="55" cy="55" r="34" fill={currentTemp <= 1.0 ? '#0284C7' : currentTemp <= 1.6 ? '#0369A1' : '#7C2D12'} stroke="#2F2118" strokeWidth="2.4" />
            <path d="M38 42 Q48 34 60 44 Q68 54 58 66 Q44 74 36 58 Z" fill={currentTemp <= 1.0 ? '#16A34A' : currentTemp <= 1.6 ? '#65A30D' : '#CA8A04'} />
            <path d="M68 38 Q78 44 76 58 Q68 58 66 48 Z" fill={currentTemp <= 1.0 ? '#22C55E' : '#84CC16'} />
          </svg>

          <svg viewBox="0 0 46 116" className="w-11 h-24" aria-hidden="true">
            <rect x="14" y="6" width="18" height="86" rx="9" fill="#FFFFFF" stroke="#2F2118" strokeWidth="2.4" />
            <rect
              x="18"
              y={88 - thermometerFillH}
              width="10"
              height={thermometerFillH}
              rx="5"
              fill={thermoColor}
              style={{ transition: 'all 350ms ease' }}
            />
            <circle cx="23" cy="94" r="14" fill={thermoColor} stroke="#2F2118" strokeWidth="2.4" />
            <circle cx="19" cy="90" r="3.5" fill="#FFFFFF" opacity="0.6" />
          </svg>
        </div>

        <div className="flex-1 w-full space-y-2 text-center sm:text-left">
          <div className="flex flex-wrap items-baseline justify-center sm:justify-between gap-2">
            <span className="font-display text-lg font-bold text-stone-900">
              Temperatura del planeta
            </span>
            <span
              className="font-mono font-bold text-2xl tabular-nums"
              style={{ color: thermoColor }}
            >
              +{currentTemp.toFixed(2)} °C
            </span>
          </div>
          <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
            {currentTemp <= 1.0
              ? '¡Excelente! La Tierra se enfría hacia un equilibrio saludable.'
              : 'Activa los hábitos sostenibles para bajar CO₂ y metano en el termómetro.'}
          </p>
        </div>
      </div>

      {stage === 'habits' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {game.toggles.map((t) => {
              const isGood = goodSelected[t.id] === true;
              const isBad = goodSelected[t.id] === false;
              return (
                <div key={t.id} className="rounded-xl border border-stone-200 bg-white p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between text-sm font-bold text-stone-900">
                    <span>{t.title}</span>
                    <span className="text-xs font-mono text-emerald-700">−{t.tempDelta} °C</span>
                  </div>
                  <div className="grid grid-cols-1 gap-2">
                    <button
                      type="button"
                      onClick={() => toggleHabit(t.id, false)}
                      className={`min-h-[42px] px-3 py-2 rounded-lg border text-left text-xs font-medium transition-colors cursor-pointer ${
                        isBad
                          ? 'bg-rose-50 border-rose-500 text-rose-950 font-semibold'
                          : 'bg-stone-50 border-stone-200 text-stone-600 hover:border-stone-400'
                      }`}
                    >
                      {t.badOption}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleHabit(t.id, true)}
                      className={`min-h-[42px] px-3 py-2 rounded-lg border text-left text-xs font-semibold transition-colors cursor-pointer ${
                        isGood
                          ? 'bg-emerald-50 border-emerald-600 text-emerald-950'
                          : 'bg-white border-stone-300 text-stone-800 hover:border-emerald-600'
                      }`}
                    >
                      {t.goodOption}
                    </button>
                  </div>
                  {isGood && <p className="text-[11px] text-emerald-800">{t.fact}</p>}
                </div>
              );
            })}
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                playTap();
                setStage('goals');
              }}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-6 rounded-xl bg-stone-900 text-white text-sm font-bold hover:bg-amber-700 cursor-pointer"
            >
              <span>Continuar a metas 2050</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {stage === 'goals' && (
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-stone-900">
            Elige las {realGoalsCount} metas verdaderas para frenar el calentamiento global al 2050
          </h3>
          <div className="grid grid-cols-1 gap-3">
            {game.nrdcGoals.map((goal) => {
              const selected = Boolean(goalPicks[goal.id]);
              return (
                <button
                  key={goal.id}
                  type="button"
                  disabled={goalsChecked}
                  onClick={() => {
                    playTap();
                    setGoalPicks((prev) => ({ ...prev, [goal.id]: !prev[goal.id] }));
                  }}
                  className={`min-h-[58px] p-4 rounded-xl border-2 text-left text-sm transition-all cursor-pointer disabled:cursor-default ${
                    goalsChecked && goal.isRealGoal
                      ? 'bg-emerald-50 border-emerald-600 text-emerald-950'
                      : goalsChecked && selected && !goal.isRealGoal
                      ? 'bg-rose-50 border-rose-500 text-rose-950'
                      : selected
                      ? 'bg-amber-50 border-amber-600 text-stone-900'
                      : 'bg-white border-stone-200 text-stone-800 hover:border-amber-600'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="font-bold">{goal.text}</span>
                    {goalsChecked &&
                      (goal.isRealGoal ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                      ) : selected ? (
                        <XCircle className="w-5 h-5 text-rose-700 shrink-0" />
                      ) : null)}
                  </div>
                  {goalsChecked && <p className="text-xs mt-1 opacity-85">{goal.fact}</p>}
                </button>
              );
            })}
          </div>

          <div className="flex justify-end">
            {!goalsChecked ? (
              <button
                type="button"
                disabled={Object.values(goalPicks).filter(Boolean).length === 0}
                onClick={checkGoals}
                className="min-h-[44px] px-6 rounded-xl bg-stone-900 text-white text-sm font-bold hover:bg-amber-700 disabled:opacity-40 cursor-pointer"
              >
                Comprobar metas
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
