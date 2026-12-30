import React, { useState } from 'react';
import { ArrowLeft, Play, RotateCcw, Trophy, Volume2, VolumeX, Sparkles } from 'lucide-react';
import { CHARACTERS } from '../../data/characters';
import { TopicGameBase } from '../../types/topicGames';
import { CharacterAvatar } from '../CharacterAvatar';
import { isGameAudioMuted, playTap, setGameAudioMuted } from '../../utils/gameAudio';

export type GamePhase = 'intro' | 'playing' | 'summary';

interface TopicGameShellProps {
  game: TopicGameBase;
  phase: GamePhase;
  score: number;
  maxScore: number;
  progressLabel?: string;
  progressPercent?: number;
  onStart: () => void;
  onRestart: () => void;
  onClose: () => void;
  children: React.ReactNode;
}

export const TopicGameShell: React.FC<TopicGameShellProps> = ({
  game,
  phase,
  score,
  maxScore,
  progressLabel,
  progressPercent = 0,
  onStart,
  onRestart,
  onClose,
  children,
}) => {
  const [muted, setMuted] = useState<boolean>(() => isGameAudioMuted());
  const [coverErr, setCoverErr] = useState(false);
  const guide = CHARACTERS[game.guideCharacter];
  const unitNum = game.unitId.replace('u', '');

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    setGameAudioMuted(next);
    if (!next) playTap();
  };

  const pct = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;
  const starCount = pct >= 90 ? 3 : pct >= 60 ? 2 : 1;

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-5">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            playTap();
            onClose();
          }}
          className="inline-flex items-center gap-1.5 min-h-[40px] px-3 text-sm font-semibold text-stone-700 hover:text-amber-800 rounded-lg hover:bg-stone-100 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver a juegos</span>
        </button>

        <div className="flex items-center gap-3">
          {phase === 'playing' && (
            <div className="text-xs sm:text-sm font-semibold text-stone-700 tabular-nums">
              Puntos: <span className="text-amber-800">{score}</span>/{maxScore}
            </div>
          )}
          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? 'Activar sonido' : 'Silenciar sonido'}
            className="inline-flex items-center justify-center w-10 h-10 rounded-xl border border-stone-200 bg-white text-stone-700 hover:border-amber-700 hover:text-amber-800 transition-colors"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* INTRO SCREEN */}
      {phase === 'intro' && (
        <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden shadow-xs">
          <div className="grid grid-cols-1 md:grid-cols-12">
            <div className="md:col-span-6 relative min-h-[240px] md:min-h-[340px] bg-[#F3F1EC]">
              {!coverErr ? (
                <img
                  src={game.coverImage}
                  alt={game.title}
                  referrerPolicy="no-referrer"
                  onError={() => setCoverErr(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-amber-50 text-amber-900 font-bold text-lg p-6 text-center">
                  {game.title}
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/75 via-black/35 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 text-white text-xs font-medium">
                Unidad {unitNum} · Tema {game.topicNumber} · {game.mechanicLabel}
              </div>
            </div>

            <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-3">
                <p className="text-xs font-semibold text-amber-800">
                  {game.title}
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 leading-tight">
                  {game.gameTitle}
                </h2>
                <p className="text-sm text-stone-600 leading-relaxed">
                  {game.shortDescription}
                </p>

                <div className="pt-3 border-t border-stone-100">
                  <div className="flex items-start gap-3">
                    <CharacterAvatar characterId={game.guideCharacter} size="sm" animated />
                    <div className="text-xs sm:text-sm text-stone-700 leading-relaxed">
                      <span className="font-bold text-stone-900">{guide.name} explica: </span>
                      {game.howToPlay}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs font-medium text-stone-500 tabular-nums">
                  Meta: {game.totalPoints} puntos
                </div>
                <button
                  type="button"
                  onClick={() => {
                    playTap();
                    onStart();
                  }}
                  className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 text-sm font-bold rounded-xl bg-stone-900 text-white hover:bg-amber-700 transition-colors cursor-pointer"
                >
                  <Play className="w-4 h-4" />
                  <span>¡Comenzar reto!</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PLAYING STATE */}
      {phase === 'playing' && (
        <div className="bg-white border border-stone-200 rounded-2xl p-4 sm:p-6 space-y-5 shadow-xs">
          <div className="space-y-2">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <p className="text-xs font-medium text-amber-800">
                  Unidad {unitNum} · {game.mechanicLabel}
                </p>
                <h2 className="text-lg sm:text-xl font-bold text-stone-900 leading-snug">
                  {game.gameTitle}
                </h2>
              </div>
              {progressLabel && (
                <span className="text-xs font-semibold text-stone-600 tabular-nums">
                  {progressLabel}
                </span>
              )}
            </div>
            <div className="h-2 w-full bg-stone-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-amber-600 transition-all duration-300 ease-out rounded-full"
                style={{ width: `${Math.min(100, Math.max(0, progressPercent))}%` }}
              />
            </div>
          </div>

          {children}
        </div>
      )}

      {/* SUMMARY SCREEN */}
      {phase === 'summary' && (
        <div className="bg-white border border-stone-200 rounded-2xl p-6 sm:p-10 text-center space-y-6 shadow-xs">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700">
            <Trophy className="w-8 h-8" />
          </div>

          <div className="space-y-2 max-w-lg mx-auto">
            <p className="text-xs font-semibold text-emerald-800">
              Reto completado · Unidad {unitNum}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-stone-900">
              {pct >= 90
                ? '¡Excelente dominio del tema!'
                : pct >= 60
                ? '¡Muy bien jugado!'
                : '¡Buen intento, sigue explorando!'}
            </h2>
            <p className="text-sm text-stone-600">
              {game.gameTitle} · {game.title}
            </p>
          </div>

          <div className="inline-flex items-center gap-6 px-6 py-4 rounded-2xl bg-[#FAF9F6] border border-stone-200">
            <div>
              <div className="text-3xl font-bold text-stone-900 tabular-nums">
                {score}/{maxScore}
              </div>
              <div className="text-xs text-stone-500 mt-0.5">Puntaje final</div>
            </div>
            <div className="h-10 w-px bg-stone-200" />
            <div>
              <div className="text-3xl font-bold text-amber-700 tabular-nums">{pct}%</div>
              <div className="text-xs text-stone-500 mt-0.5">Precisión</div>
            </div>
            <div className="h-10 w-px bg-stone-200 hidden sm:block" />
            <div className="hidden sm:flex flex-col items-center">
              <div className="flex items-center gap-1 text-amber-600">
                {Array.from({ length: 3 }).map((_, idx) => (
                  <Sparkles
                    key={idx}
                    className={`w-5 h-5 ${idx < starCount ? 'opacity-100' : 'opacity-25'}`}
                  />
                ))}
              </div>
              <div className="text-xs text-stone-500 mt-1">Insignia</div>
            </div>
          </div>

          <div className="flex items-center justify-center gap-3 max-w-md mx-auto bg-[#F3F1EC] rounded-xl p-4 text-left">
            <CharacterAvatar characterId={game.guideCharacter} size="sm" />
            <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
              <span className="font-bold text-stone-900">{guide.name}: </span>
              Tu resultado ya quedó guardado en tu progreso del libro. ¿Listo para superar tu récord o pasar al siguiente capítulo?
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => {
                playTap();
                onRestart();
              }}
              className="inline-flex items-center gap-2 min-h-[44px] px-5 text-sm font-semibold rounded-xl border border-stone-300 bg-white text-stone-800 hover:border-amber-700 hover:text-amber-800 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Volver a jugar</span>
            </button>
            <button
              type="button"
              onClick={() => {
                playTap();
                onClose();
              }}
              className="inline-flex items-center gap-2 min-h-[44px] px-5 text-sm font-semibold rounded-xl bg-stone-900 text-white hover:bg-amber-700 transition-colors cursor-pointer"
            >
              <span>Ver todos los juegos</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
