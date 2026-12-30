import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Grid3x3, Sprout, Stamp } from 'lucide-react';
import { CropPuzzleGameData, StonePuzzleGameData } from '../../types/topicGames';
import { playCorrect, playTap, playVictory, playWrong } from '../../utils/gameAudio';
import { GamePhase, TopicGameShell } from './TopicGameShell';

type PuzzleGameUnion = CropPuzzleGameData | StonePuzzleGameData;

interface TileSwapPuzzleGameProps {
  game: PuzzleGameUnion;
  onFinish: (score: number, total: number) => void;
  onClose: () => void;
}

const SCRAMBLED_START = [4, 2, 7, 0, 8, 1, 6, 3, 5];
const SOLVED = [0, 1, 2, 3, 4, 5, 6, 7, 8];

const STAMP_IMAGES: Record<string, string> = {
  st1: '/src/assets/images/scene_u6_hue2_caranqui_imbabura_1797498328760.jpg',
  st2: '/src/assets/images/scene_u6_hue3_san_agustin_callo_1797498329661.jpg',
  st3: '/src/assets/images/scene_u6_hue1_ruta_oberem_1797498327526.jpg',
  st4: '/src/assets/images/scene_ingapirca_ecuador_1797460811090.jpg',
  st5: '/src/assets/images/scene_u6_hue5_momia_aconcagua_1797498329765.jpg',
};

const SEED_THEME: Record<string, { bg: string; img: string }> = {
  's-conuco': {
    bg: 'bg-emerald-50 border-emerald-400',
    img: '/src/assets/images/scene_u3_semillas_1797461603878.jpg',
  },
  's-milpa': {
    bg: 'bg-amber-50 border-amber-400',
    img: '/src/assets/images/scene_u3_agri3_maiz_ceramica_1797461918914.jpg',
  },
  's-camellon': {
    bg: 'bg-sky-50 border-sky-400',
    img: '/src/assets/images/scene_u3_agri4_conuco_milpa_1797461918950.jpg',
  },
  's-terraza': {
    bg: 'bg-stone-100 border-stone-400',
    img: '/src/assets/images/cover_u3_agricultura_1797461602253.jpg',
  },
};

export const TileSwapPuzzleGame: React.FC<TileSwapPuzzleGameProps> = ({
  game,
  onFinish,
  onClose,
}) => {
  const [phase, setPhase] = useState<GamePhase>('intro');
  const [stage, setStage] = useState<'puzzle' | 'second'>('puzzle');
  const [tiles, setTiles] = useState<number[]>(SCRAMBLED_START);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [puzzleDone, setPuzzleDone] = useState(false);

  const [selectedSeedId, setSelectedSeedId] = useState<string>(
    game.engine === 'crop-puzzle' ? game.seeds[0]?.id ?? '' : ''
  );
  const [plantedMap, setPlantedMap] = useState<Record<string, boolean>>({});
  const [inspectedStamps, setInspectedStamps] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);

  const isSolved = tiles.every((val, idx) => val === SOLVED[idx]);
  const secondTotal =
    game.engine === 'crop-puzzle' ? game.slots.length : game.stamps.length;
  const secondScore =
    game.engine === 'crop-puzzle'
      ? Object.values(plantedMap).filter(Boolean).length
      : inspectedStamps.length;
  const maxScore = 1 + secondTotal;
  const score = (puzzleDone ? 1 : 0) + secondScore;

  const reset = () => {
    setStage('puzzle');
    setTiles(SCRAMBLED_START);
    setSelectedIdx(null);
    setPuzzleDone(false);
    setPlantedMap({});
    setInspectedStamps([]);
    setFeedback(null);
    if (game.engine === 'crop-puzzle') setSelectedSeedId(game.seeds[0]?.id ?? '');
    setPhase('playing');
  };

  const handleTileClick = (idx: number) => {
    if (puzzleDone) return;
    if (selectedIdx === null) {
      playTap();
      setSelectedIdx(idx);
      return;
    }
    if (selectedIdx === idx) {
      setSelectedIdx(null);
      return;
    }
    playTap();
    const next = [...tiles];
    [next[selectedIdx], next[idx]] = [next[idx], next[selectedIdx]];
    setTiles(next);
    setSelectedIdx(null);

    if (next.every((val, i) => val === SOLVED[i])) {
      playCorrect();
      setPuzzleDone(true);
    }
  };

  const autoSolveOne = () => {
    const wrongIdx = tiles.findIndex((val, i) => val !== i);
    if (wrongIdx === -1) return;
    const targetIdx = tiles.indexOf(wrongIdx);
    const next = [...tiles];
    [next[wrongIdx], next[targetIdx]] = [next[targetIdx], next[wrongIdx]];
    playTap();
    setTiles(next);
    if (next.every((val, i) => val === SOLVED[i])) {
      playCorrect();
      setPuzzleDone(true);
    }
  };

  const handlePlantSlot = (slotId: string, correctSeedId: string, fact: string) => {
    if (plantedMap[slotId]) return;
    if (selectedSeedId === correctSeedId) {
      playCorrect();
      const next = { ...plantedMap, [slotId]: true };
      setPlantedMap(next);
      setFeedback(fact);
      if (
        game.engine === 'crop-puzzle' &&
        Object.keys(next).length === game.slots.length
      ) {
        window.setTimeout(() => {
          playVictory();
          setPhase('summary');
          onFinish(maxScore, maxScore);
        }, 900);
      }
    } else {
      playWrong();
      setFeedback('Esa semilla prefiere otro terreno. ¡Prueba otra bandeja!');
    }
  };

  const handleStamp = (id: string, detail: string) => {
    playCorrect();
    setFeedback(detail);
    if (!inspectedStamps.includes(id)) {
      const next = [...inspectedStamps, id];
      setInspectedStamps(next);
      if (game.engine === 'stone-puzzle' && next.length === game.stamps.length) {
        window.setTimeout(() => {
          playVictory();
          setPhase('summary');
          onFinish(maxScore, maxScore);
        }, 1000);
      }
    }
  };

  return (
    <TopicGameShell
      game={game}
      phase={phase}
      score={score}
      maxScore={maxScore}
      progressLabel={
        stage === 'puzzle'
          ? isSolved
            ? '¡Puzzle armado!'
            : 'Fase 1: Arma la ilustración'
          : game.engine === 'crop-puzzle'
          ? `Parcelas sembradas: ${secondScore}/${secondTotal}`
          : `Sellos descubiertos: ${secondScore}/${secondTotal}`
      }
      progressPercent={(score / Math.max(1, maxScore)) * 100}
      onStart={reset}
      onRestart={reset}
      onClose={onClose}
    >
      {stage === 'puzzle' && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
          <div className="md:col-span-7">
            <div className="grid grid-cols-3 gap-1.5 max-w-[390px] mx-auto bg-[#EFECE5] p-2 rounded-2xl border border-stone-300 shadow-inner">
              {tiles.map((pieceId, idx) => {
                const srcRow = Math.floor(pieceId / 3);
                const srcCol = pieceId % 3;
                const isSelected = selectedIdx === idx;
                const inPlace = pieceId === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleTileClick(idx)}
                    style={{
                      backgroundImage: `url(${game.puzzleImage})`,
                      backgroundSize: '300% 300%',
                      backgroundPosition: `${srcCol * 50}% ${srcRow * 50}%`,
                    }}
                    className={`aspect-square rounded-lg border-2 transition-all cursor-pointer relative ${
                      isSelected
                        ? 'border-amber-500 scale-95 ring-2 ring-amber-600'
                        : inPlace && puzzleDone
                        ? 'border-emerald-500'
                        : 'border-white hover:border-amber-400'
                    }`}
                    aria-label={`Pieza ${idx + 1}`}
                  >
                    {!puzzleDone && (
                      <span className="absolute bottom-1 right-1 bg-black/55 text-white text-[10px] font-bold px-1.5 rounded">
                        {pieceId + 1}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="md:col-span-5 space-y-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800">
                <Grid3x3 className="w-4 h-4" /> Fase 1 · Rompecabezas 3×3
              </div>
              <h3 className="font-display text-xl font-bold text-stone-900">
                Toca dos piezas para intercambiarlas y reconstruir la lámina
              </h3>
              <p className="text-xs sm:text-sm text-stone-600">
                Las esquinas numeradas del 1 al 9 te ayudan a guiar cada recorte.
              </p>
            </div>

            {!puzzleDone ? (
              <button
                type="button"
                onClick={autoSolveOne}
                className="min-h-[42px] px-4 rounded-xl border border-amber-300 bg-amber-50 text-xs font-semibold text-amber-900 hover:bg-amber-100 cursor-pointer"
              >
                Colocar una pieza correcta (ayuda)
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  playTap();
                  setStage('second');
                }}
                className="inline-flex items-center gap-2 min-h-[46px] px-5 rounded-xl bg-stone-900 text-white text-sm font-bold hover:bg-amber-700 cursor-pointer"
              >
                <span>
                  {game.engine === 'crop-puzzle'
                    ? 'Fase 2: Sembrar las parcelas'
                    : 'Fase 2: Recoger los 5 sellos'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {stage === 'second' && game.engine === 'crop-puzzle' && (
        <div className="space-y-5">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
              <Sprout className="w-4 h-4" /> Fase 2 · Siembra ancestral
            </div>
            <h3 className="font-display text-lg font-bold text-stone-900">
              Elige una bandeja ilustrada y luego toca la parcela correcta
            </h3>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {game.seeds.map((seed) => {
              const theme = SEED_THEME[seed.id];
              const active = selectedSeedId === seed.id;
              return (
                <button
                  key={seed.id}
                  type="button"
                  onClick={() => {
                    playTap();
                    setSelectedSeedId(seed.id);
                  }}
                  className={`rounded-xl border-2 overflow-hidden text-left transition-all cursor-pointer ${
                    active
                      ? 'border-amber-700 shadow-sm ring-2 ring-amber-300'
                      : 'border-stone-200 bg-white hover:border-amber-400'
                  }`}
                >
                  {theme && (
                    <img
                      src={theme.img}
                      alt={seed.label}
                      referrerPolicy="no-referrer"
                      className="w-full h-20 object-cover"
                    />
                  )}
                  <div className={`p-2.5 ${active ? theme?.bg ?? 'bg-amber-50' : 'bg-white'}`}>
                    <div className="text-xs font-bold text-stone-900">{seed.label}</div>
                    <div className="text-[10px] text-stone-600 mt-0.5">{seed.detail}</div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {game.slots.map((slot) => {
              const done = Boolean(plantedMap[slot.id]);
              return (
                <button
                  key={slot.id}
                  type="button"
                  disabled={done}
                  onClick={() => handlePlantSlot(slot.id, slot.correctSeedId, slot.fact)}
                  className={`min-h-[92px] p-4 rounded-xl border-2 text-left transition-all cursor-pointer disabled:cursor-default ${
                    done
                      ? 'bg-emerald-50 border-emerald-600 text-emerald-950'
                      : 'bg-[#FAF9F6] border-dashed border-stone-400 text-stone-800 hover:border-amber-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-base">{slot.systemName}</span>
                    {done && <CheckCircle2 className="w-5 h-5 text-emerald-700" />}
                  </div>
                  <p className="text-xs mt-1 opacity-85">{done ? slot.fact : slot.terrainDesc}</p>
                </button>
              );
            })}
          </div>

          {feedback && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs sm:text-sm text-amber-950">
              {feedback}
            </div>
          )}
        </div>
      )}

      {stage === 'second' && game.engine === 'stone-puzzle' && (
        <div className="space-y-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800">
              <Stamp className="w-4 h-4" /> Fase 2 · Pasaporte ilustrado de Udo Oberem
            </div>
            <h3 className="font-display text-lg font-bold text-stone-900">
              Toca cada sitio arqueológico de norte a sur para estampar tu sello
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {game.stamps.map((stamp) => {
              const done = inspectedStamps.includes(stamp.id);
              const img = STAMP_IMAGES[stamp.id];
              return (
                <button
                  key={stamp.id}
                  type="button"
                  onClick={() => handleStamp(stamp.id, stamp.detail)}
                  className={`rounded-2xl border-2 overflow-hidden text-left transition-all cursor-pointer ${
                    done
                      ? 'bg-emerald-50 border-emerald-600 text-emerald-950 shadow-xs'
                      : 'bg-white border-stone-200 text-stone-800 hover:border-amber-600 hover:-translate-y-0.5'
                  }`}
                >
                  {img && (
                    <div className="relative h-28 bg-stone-100">
                      <img
                        src={img}
                        alt={stamp.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      {done && (
                        <CheckCircle2 className="w-6 h-6 text-emerald-700 bg-white rounded-full absolute top-2 right-2 shadow-xs" />
                      )}
                    </div>
                  )}
                  <div className="p-3.5 space-y-1">
                    <span className="text-[11px] font-semibold text-amber-800">
                      {stamp.region}
                    </span>
                    <div className="font-display text-base font-bold leading-snug">
                      {stamp.name}
                    </div>
                    <p className="text-xs opacity-85">
                      {done ? stamp.detail : 'Toca para descubrir y sellar'}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </TopicGameShell>
  );
};
