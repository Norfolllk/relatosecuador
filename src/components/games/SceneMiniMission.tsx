import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  FileText,
  Grid3x3,
  KeyRound,
  Link2,
  ListOrdered,
  Lock,
  Play,
  Puzzle,
  Search,
  ShieldAlert,
  Shuffle,
  Stamp,
  TextCursorInput,
  Type,
} from 'lucide-react';
import { CHARACTERS } from '../../data/characters';
import { StoryScene } from '../../types/curriculum';
import { playTap } from '../../utils/gameAudio';
import { CharacterAvatar } from '../CharacterAvatar';
import { CoreGameVariant, SceneGamesCore } from './SceneGamesCore';
import { ExtraGameVariant, SceneGamesExtra } from './SceneGamesExtra';
import { ListExtraVariant, SceneGamesListExtras } from './SceneGamesListExtras';

export type MiniMissionVariant =
  | Exclude<CoreGameVariant, 'explore'>
  | Exclude<ExtraGameVariant, 'spotlight'>
  | ListExtraVariant;

export const MINI_GAME_META: Record<
  MiniMissionVariant,
  {
    short: string;
    label: string;
    description: string;
    howToPlay: string;
    color: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  jigsaw: {
    short: 'Puzzle 3×2',
    label: 'Rompecabezas de 5 piezas',
    description:
      'Reconstruye la ilustración original colocando en su sitio las 5 piezas desordenadas.',
    howToPlay:
      'La primera pieza está fija: toca dos piezas para intercambiarlas hasta coincidir con el modelo de guía.',
    color: 'text-amber-800',
    icon: Puzzle,
  },
  hangman: {
    short: 'Descifrar',
    label: 'Palabra secreta (5 palabras)',
    description:
      'Adivina letra por letra 5 palabras clave esenciales de este tema antes de agotar las vidas.',
    howToPlay:
      'Lee cada pista del libro y pulsa las letras del teclado en español para descubrir las 5 palabras.',
    color: 'text-sky-800',
    icon: Type,
  },
  'memory-scene': {
    short: 'Memoria',
    label: 'Parejas de memoria (5 parejas)',
    description:
      'Pon a prueba tu memoria visual emparejando 5 parejas (10 cartas) de conceptos, guía y escena.',
    howToPlay:
      'Voltea dos cartas por turno y recuerda su ubicación hasta encontrar las 5 parejas.',
    color: 'text-violet-800',
    icon: Grid3x3,
  },
  'fill-blank': {
    short: 'Manuscrito',
    label: 'Completa el manuscrito (5 oraciones)',
    description:
      'Restaura 5 fragmentos de la crónica histórica eligiendo la palabra exacta en cada espacio.',
    howToPlay:
      'Lee cada oración incompleta y pulsa el término correcto del banco de opciones.',
    color: 'text-amber-900',
    icon: FileText,
  },
  sorter: {
    short: 'Clasificar',
    label: 'Clasificador rápido (5 tarjetas)',
    description:
      'Decide con agilidad cuál de las 5 tarjetas pertenece realmente a este tema y cuál corresponde a otro.',
    howToPlay:
      'Lee cada afirmación y presiona “Sí es de este tema” o “Es de otro tema” para sumar aciertos.',
    color: 'text-orange-800',
    icon: Stamp,
  },
  'word-scramble': {
    short: 'Anagrama',
    label: 'Ordenar letras (5 palabras)',
    description:
      'Reordena las fichas de letras revueltas para descubrir 5 términos clave de la escena.',
    howToPlay:
      'Lee cada pista y pulsa las letras en el orden exacto hasta completar las 5 palabras.',
    color: 'text-emerald-800',
    icon: Shuffle,
  },
  'connect-scene': {
    short: 'Conectar',
    label: 'Unir parejas (5 parejas)',
    description:
      'Relaciona 5 elementos del tema (guía, glosario, título, concepto y término) con su pareja exacta.',
    howToPlay:
      'Pulsa primero una etiqueta de la izquierda y luego toca su pareja correcta en la derecha.',
    color: 'text-sky-800',
    icon: Link2,
  },
  'mini-wordsearch': {
    short: 'Sopa 8×8',
    label: 'Sopa de letras (5 palabras)',
    description:
      'Encuentra 5 palabras clave escondidas en una cuadrícula de 8×8 letras.',
    howToPlay:
      'Toca la primera y la última letra de cada palabra en línea recta (horizontal, vertical o diagonal).',
    color: 'text-amber-800',
    icon: Search,
  },
  sequence: {
    short: 'Secuencia',
    label: 'Secuencia de 5 pasos',
    description:
      'Ordena los 5 momentos del tema para reconstruir la historia de principio a fin.',
    howToPlay:
      'Pulsa las tarjetas desde el paso 1 (Inicio) hasta el paso 5 (Cierre del tema).',
    color: 'text-amber-800',
    icon: ListOrdered,
  },
  detective: {
    short: 'Detective',
    label: 'Detective del guía (5 pistas)',
    description:
      'Resuelve 5 pistas progresivas sobre el personaje guía, palabras clave, título e ideas del tema.',
    howToPlay:
      'Observa la ilustración, lee cada pista y selecciona la opción correcta en las 5 rondas.',
    color: 'text-orange-800',
    icon: Compass,
  },
  cryptogram: {
    short: 'Criptograma',
    label: 'Criptograma secreto (5 palabras)',
    description:
      'Descifra 5 términos históricos ocultos donde cada letra fue sustituida por un número y símbolo.',
    howToPlay:
      'Usa las letras reveladas y la pista del capítulo para descubrir los 5 códigos.',
    color: 'text-amber-900',
    icon: KeyRound,
  },
  intruder: {
    short: 'El intruso',
    label: '¿Qué no pertenece? (5 rondas)',
    description:
      'Identifica en 5 rondas la única tarjeta o palabra que no corresponde a este tema.',
    howToPlay:
      'Observa la acuarela, lee las cuatro opciones y atrapa al intruso de otro capítulo.',
    color: 'text-rose-800',
    icon: ShieldAlert,
  },
  'escape-lock': {
    short: 'Candado',
    label: 'Sala de escape (5 candados)',
    description:
      'Resuelve 5 acertijos rápidos del tema para obtener los 5 dígitos y abrir el cofre.',
    howToPlay:
      'Ajusta la rueda con los botones − y + y abre cada candado del 1 al 5.',
    color: 'text-stone-900',
    icon: Lock,
  },
  'sentence-builder': {
    short: 'Frases',
    label: 'Constructor de frases (5 frases)',
    description:
      'Reconstruye 5 oraciones fundamentales del capítulo ordenando las palabras sueltas.',
    howToPlay:
      'Toca las fichas en orden lógico hasta completar las 5 oraciones del tema.',
    color: 'text-sky-900',
    icon: TextCursorInput,
  },
};

const CORE_VARIANTS = new Set<MiniMissionVariant>([
  'jigsaw',
  'hangman',
  'memory-scene',
  'fill-blank',
  'sorter',
]);

const LIST_EXTRA_VARIANTS = new Set<MiniMissionVariant>([
  'cryptogram',
  'intruder',
  'escape-lock',
  'sentence-builder',
]);

interface SceneMiniMissionProps {
  scene: StoryScene;
  sceneNumber: number; // 1..5
  siblingScenes: StoryScene[];
  variant: MiniMissionVariant;
  isCompleted: boolean;
  onComplete: (earned: number, max: number) => void;
  onNext: () => void;
  nextLabel?: string;
}

export const SceneMiniMission: React.FC<SceneMiniMissionProps> = ({
  scene,
  sceneNumber,
  siblingScenes,
  variant,
  isCompleted,
  onComplete,
  onNext,
  nextLabel = 'Siguiente tema',
}) => {
  const [started, setStarted] = useState<boolean>(isCompleted);
  const [imgErr, setImgErr] = useState(false);
  const meta = MINI_GAME_META[variant];
  const MetaIcon = meta.icon;
  const guide = CHARACTERS[scene.character];

  /* INTRO CARD WITH DESCRIPTION + ¡COMENZAR RETO! */
  if (!started && !isCompleted) {
    return (
      <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-12">
          <div className="md:col-span-6 relative min-h-[230px] md:min-h-[320px] bg-[#F3F1EC]">
            {scene.artworkSrc && !imgErr ? (
              <img
                src={scene.artworkSrc}
                alt={scene.title}
                referrerPolicy="no-referrer"
                onError={() => setImgErr(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-amber-50 text-amber-900 font-bold text-lg p-6 text-center">
                {scene.title}
              </div>
            )}
            <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/80 via-black/35 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 text-white text-xs font-semibold flex items-center gap-1.5">
              <MetaIcon className="w-4 h-4 shrink-0" />
              <span>
                Tema {sceneNumber} de 5 · {meta.label}
              </span>
            </div>
          </div>

          <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <p className={`text-xs font-bold ${meta.color}`}>
                {meta.label} · Tema {sceneNumber}
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-stone-900 leading-tight">
                {scene.title}
              </h3>
              <p className="text-sm text-stone-600 leading-relaxed">{meta.description}</p>

              <div className="pt-3 border-t border-stone-100">
                <div className="flex items-start gap-3">
                  <CharacterAvatar characterId={scene.character} size="sm" animated />
                  <div className="text-xs sm:text-sm text-stone-700 leading-relaxed">
                    <span className="font-bold text-stone-900">{guide.name} explica: </span>
                    {meta.howToPlay}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end">
              <button
                type="button"
                onClick={() => {
                  playTap();
                  setStarted(true);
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
    );
  }

  /* PLAYING VIEW */
  return (
    <div className="bg-white border border-stone-200 rounded-2xl p-4 sm:p-6 space-y-5 shadow-xs">
      {/* Scene Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-stone-100">
        <div className="space-y-1">
          <div className={`inline-flex items-center gap-1.5 text-xs font-bold ${meta.color}`}>
            <MetaIcon className="w-3.5 h-3.5" />
            <span>
              Tema {sceneNumber} de 5 · {meta.label}
            </span>
          </div>
          <h3 className="font-display text-xl sm:text-2xl font-bold text-stone-900 leading-snug">
            {scene.title}
          </h3>
          <p className="text-xs text-stone-600">{meta.description}</p>
        </div>
        {isCompleted && (
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl">
            <CheckCircle2 className="w-4 h-4" />
            Tema completado
          </div>
        )}
      </div>

      {/* Active Unique Game Engine */}
      {LIST_EXTRA_VARIANTS.has(variant) ? (
        <SceneGamesListExtras
          key={`${scene.id}-${variant}`}
          scene={scene}
          sceneNumber={sceneNumber}
          siblingScenes={siblingScenes}
          variant={variant as ListExtraVariant}
          isCompleted={isCompleted}
          onComplete={onComplete}
        />
      ) : CORE_VARIANTS.has(variant) ? (
        <SceneGamesCore
          key={`${scene.id}-${variant}`}
          scene={scene}
          sceneNumber={sceneNumber}
          siblingScenes={siblingScenes}
          variant={variant as CoreGameVariant}
          isCompleted={isCompleted}
          onComplete={onComplete}
        />
      ) : (
        <SceneGamesExtra
          key={`${scene.id}-${variant}`}
          scene={scene}
          sceneNumber={sceneNumber}
          siblingScenes={siblingScenes}
          variant={variant as ExtraGameVariant}
          isCompleted={isCompleted}
          onComplete={onComplete}
        />
      )}

      {/* Bottom Advance Bar */}
      {isCompleted && (
        <div className="pt-3 border-t border-stone-100 flex justify-end">
          <button
            type="button"
            onClick={() => {
              playTap();
              onNext();
            }}
            className="min-h-[44px] px-5 rounded-xl bg-stone-900 text-white text-sm font-bold inline-flex items-center gap-2 hover:bg-amber-700 cursor-pointer"
          >
            <span>{nextLabel}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
