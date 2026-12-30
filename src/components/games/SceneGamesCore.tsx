import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  FileText,
  Grid3x3,
  Heart,
  Layers,
  Puzzle,
  Stamp,
  XCircle,
} from 'lucide-react';
import { CHARACTERS } from '../../data/characters';
import { StoryScene } from '../../types/curriculum';
import { playCorrect, playFlip, playTap, playWrong } from '../../utils/gameAudio';
import {
  deterministicShuffle,
  extractSceneKeywords,
  extractSceneStatements,
  pickDistinctDistractors,
} from '../../utils/sceneWordUtils';

export type CoreGameVariant =
  | 'jigsaw'
  | 'hangman'
  | 'memory-scene'
  | 'fill-blank'
  | 'explore'
  | 'sorter';

interface CoreProps {
  scene: StoryScene;
  sceneNumber: number;
  siblingScenes: StoryScene[];
  variant: CoreGameVariant;
  isCompleted: boolean;
  onComplete: (got: number, max: number) => void;
}

const SPANISH_ALPHABET = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'.split('');

export const SceneGamesCore: React.FC<CoreProps> = ({
  scene,
  sceneNumber,
  siblingScenes,
  variant,
  isCompleted,
  onComplete,
}) => {
  const guide = CHARACTERS[scene.character];
  const otherScenes = useMemo(
    () => siblingScenes.filter((s) => s.id !== scene.id),
    [siblingScenes, scene.id]
  );

  /* ---------------- 1. JIGSAW 3x2 (1 FIXED + 5 PIECES TO PLACE) ---------------- */
  const [tiles, setTiles] = useState<number[]>(() => {
    const shuffledFive = deterministicShuffle([1, 2, 3, 4, 5], scene.id + '-jig6');
    if (shuffledFive.every((v, i) => v === i + 1)) {
      return [0, 2, 4, 1, 5, 3];
    }
    return [0, ...shuffledFive];
  });
  const [selectedTilePos, setSelectedTilePos] = useState<number | null>(null);
  const [jigSwaps, setJigSwaps] = useState(0);

  const handleTileTap = (pos: number) => {
    if (isCompleted || pos === 0) return; // Tile 0 stays anchored -> exactly 5 pieces to place!
    playTap();
    if (selectedTilePos === null) {
      setSelectedTilePos(pos);
      return;
    }
    if (selectedTilePos === pos) {
      setSelectedTilePos(null);
      return;
    }
    const next = [...tiles];
    const tmp = next[selectedTilePos];
    next[selectedTilePos] = next[pos];
    next[pos] = tmp;
    setTiles(next);
    setSelectedTilePos(null);
    setJigSwaps((n) => n + 1);

    if (next.every((v, i) => v === i)) {
      playCorrect();
      onComplete(5, 5);
    }
  };

  /* ---------------- 2. HANGMAN / PALABRA SECRETA (5 PALABRAS) ---------------- */
  const hangmanWords = useMemo(
    () => extractSceneKeywords(scene, 5, siblingScenes, 9, 0),
    [scene, siblingScenes]
  );
  const [hmIdx, setHmIdx] = useState(0);
  const [hmScore, setHmScore] = useState(0);
  const [guessed, setGuessed] = useState<string[]>([]);
  const [wrongCount, setWrongCount] = useState(0);
  const maxLives = 6;

  const curHm = hangmanWords[Math.min(hmIdx, hangmanWords.length - 1)];
  const wordLetters = curHm.word.split('');
  const hangmanWon = wordLetters.every((ch) => guessed.includes(ch));
  const hangmanLost = wrongCount >= maxLives;
  const hmAllDone = hmIdx >= hangmanWords.length || isCompleted;

  const advanceHangman = (wasWin: boolean) => {
    const nextScore = wasWin ? hmScore + 1 : hmScore;
    setHmScore(nextScore);
    if (hmIdx + 1 >= hangmanWords.length) {
      setHmIdx(hangmanWords.length);
      onComplete(nextScore, hangmanWords.length);
    } else {
      playTap();
      setHmIdx((i) => i + 1);
      setGuessed([]);
      setWrongCount(0);
    }
  };

  const guessLetter = (letter: string) => {
    if (guessed.includes(letter) || hangmanWon || hangmanLost || hmAllDone) return;
    const nextGuessed = [...guessed, letter];
    setGuessed(nextGuessed);
    if (curHm.word.includes(letter)) {
      playCorrect();
    } else {
      playWrong();
      setWrongCount((w) => w + 1);
    }
  };

  /* ---------------- 3. MEMORY (5 PAIRS = 10 CARDS) ---------------- */
  const memoryCards = useMemo(() => {
    const kws = extractSceneKeywords(scene, 3, siblingScenes, 9, 8);
    const term0 = scene.glossaryTerms[0] ?? kws[0].display;
    const concept0 = (scene.keyConcepts[0] ?? scene.characterLine).slice(0, 56);
    const concept1 = (scene.keyConcepts[1] ?? scene.narration).slice(0, 56);
    const pairs = [
      { pairId: 'p1', kind: 'img', text: scene.title.slice(0, 34) },
      { pairId: 'p1', kind: 'txt', text: `Escena ${sceneNumber}` },
      { pairId: 'p2', kind: 'txt', text: term0 },
      { pairId: 'p2', kind: 'txt', text: 'Glosario clave' },
      { pairId: 'p3', kind: 'txt', text: guide.name },
      { pairId: 'p3', kind: 'txt', text: 'Personaje guía' },
      { pairId: 'p4', kind: 'txt', text: kws[1]?.display ?? 'Dato' },
      { pairId: 'p4', kind: 'txt', text: concept0.endsWith('.') ? concept0 : `${concept0}…` },
      { pairId: 'p5', kind: 'txt', text: kws[2]?.display ?? 'Concepto' },
      { pairId: 'p5', kind: 'txt', text: concept1.endsWith('.') ? concept1 : `${concept1}…` },
    ];
    return deterministicShuffle(
      pairs.map((p, idx) => ({ ...p, uid: `${p.pairId}-${idx}` })),
      scene.id + '-mem5'
    );
  }, [scene, sceneNumber, guide.name, siblingScenes]);

  const [flipped, setFlipped] = useState<string[]>([]);
  const [matchedPairs, setMatchedPairs] = useState<string[]>([]);
  const [lockFlip, setLockFlip] = useState(false);

  const tapMemoryCard = (uid: string, pairId: string) => {
    if (lockFlip || flipped.includes(uid) || matchedPairs.includes(pairId) || isCompleted) return;
    playFlip();
    const nextFlipped = [...flipped, uid];
    setFlipped(nextFlipped);

    if (nextFlipped.length === 2) {
      const first = memoryCards.find((c) => c.uid === nextFlipped[0]);
      const second = memoryCards.find((c) => c.uid === nextFlipped[1]);
      if (first && second && first.pairId === second.pairId) {
        playCorrect();
        const nextMatched = [...matchedPairs, pairId];
        setMatchedPairs(nextMatched);
        setFlipped([]);
        if (nextMatched.length === 5) {
          onComplete(5, 5);
        }
      } else {
        setLockFlip(true);
        window.setTimeout(() => {
          playWrong();
          setFlipped([]);
          setLockFlip(false);
        }, 680);
      }
    }
  };

  /* ---------------- 4. FILL-IN-THE-BLANK MANUSCRIPT (5 ORACIONES) ---------------- */
  const clozeRounds = useMemo(() => {
    const kws = extractSceneKeywords(scene, 5, siblingScenes, 9, 1);
    const otherKwDisplays = otherScenes.flatMap((s) =>
      extractSceneKeywords(s, 3, [], 9, 2).map((k) => k.display)
    );
    const allTargetNorms = kws.map((k) => k.word);
    const usedDistractors: string[] = [];

    return kws.map((kw, rIdx) => {
      const baseText = kw.clue.includes('_____')
        ? kw.clue
        : `En el Tema ${sceneNumber} (“${scene.title}”), la palabra clave que completa este dato es: _____`;

      const distractors = pickDistinctDistractors(
        [...allTargetNorms, ...usedDistractors],
        otherKwDisplays,
        3,
        `${scene.id}-clzd-${rIdx}`
      );
      usedDistractors.push(...distractors);

      const options = deterministicShuffle(
        [
          { id: `ok-${rIdx}`, label: kw.display, isCorrect: true },
          ...distractors.map((label, j) => ({
            id: `no-${rIdx}-${j}`,
            label,
            isCorrect: false,
          })),
        ],
        `${scene.id}-clzo-${rIdx}`
      );
      return { sentence: baseText, answer: kw.display, options };
    });
  }, [scene, sceneNumber, siblingScenes, otherScenes]);

  const [clzIdx, setClzIdx] = useState(0);
  const [clzScore, setClzScore] = useState(0);
  const [clzMsg, setClzMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [clzLocked, setClzLocked] = useState(false);

  const curClz = clozeRounds[Math.min(clzIdx, clozeRounds.length - 1)];
  const clzAllDone = clzIdx >= clozeRounds.length || isCompleted;

  const pickClozeOption = (opt: { label: string; isCorrect: boolean }) => {
    if (clzLocked || clzAllDone) return;
    if (opt.isCorrect) {
      playCorrect();
      const nextScore = clzScore + 1;
      setClzScore(nextScore);
      setClzLocked(true);
      setClzMsg({ ok: true, text: `¡Exacto! "${opt.label}" completa el manuscrito.` });
      window.setTimeout(() => {
        setClzMsg(null);
        setClzLocked(false);
        if (clzIdx + 1 >= clozeRounds.length) {
          setClzIdx(clozeRounds.length);
          onComplete(nextScore, clozeRounds.length);
        } else {
          setClzIdx((i) => i + 1);
        }
      }, 750);
    } else {
      playWrong();
      setClzMsg({
        ok: false,
        text: `No encaja "${opt.label}". Lee con calma la pista del manuscrito.`,
      });
    }
  };

  /* ---------------- 5. RAPID CONCEPT SORTER (5 TARJETAS) ---------------- */
  const sorterDeck = useMemo(() => {
    const yesStmts = extractSceneStatements(scene, 3, []).map((text, i) => ({
      id: `yes-${i}`,
      text,
      isYes: true,
      origin: scene.title,
    }));
    const noStmts = otherScenes
      .filter((s) => s.keyConcepts.length > 0)
      .slice(0, 2)
      .map((s, i) => ({
        id: `no-${i}`,
        text: s.keyConcepts[0],
        isYes: false,
        origin: s.title,
      }));
    return deterministicShuffle([...yesStmts, ...noStmts].slice(0, 5), scene.id + '-sort5');
  }, [scene, otherScenes]);

  const [sortIdx, setSortIdx] = useState(0);
  const [sortScore, setSortScore] = useState(0);
  const [sortFeedback, setSortFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const classifyCard = (answerYes: boolean) => {
    const card = sorterDeck[sortIdx];
    if (!card || sortFeedback || isCompleted) return;
    const ok = answerYes === card.isYes;
    const nextScore = ok ? sortScore + 1 : sortScore;
    if (ok) {
      playCorrect();
      setSortScore(nextScore);
      setSortFeedback({
        ok: true,
        msg: card.isYes
          ? '¡Bien clasificado! Pertenece a este tema.'
          : `¡Exacto! Eso corresponde a "${card.origin}".`,
      });
    } else {
      playWrong();
      setSortFeedback({
        ok: false,
        msg: card.isYes
          ? `¡Cuidado! Sí pertenece a "${scene.title}".`
          : `En realidad pertenece a "${card.origin}".`,
      });
    }
    window.setTimeout(() => {
      setSortFeedback(null);
      if (sortIdx + 1 >= sorterDeck.length) {
        setSortIdx(sorterDeck.length);
        onComplete(nextScore, sorterDeck.length);
      } else {
        setSortIdx((i) => i + 1);
      }
    }, 800);
  };

  /* ---------------- RENDER ---------------- */
  if (variant === 'jigsaw') {
    const solved = tiles.every((v, i) => v === i) || isCompleted;
    const correctPlaced = tiles.slice(1).filter((v, idx) => v === idx + 1).length;
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-stone-700 bg-amber-50 border border-amber-200 rounded-xl p-3">
          <span className="inline-flex items-center gap-1.5 font-semibold text-amber-900">
            <Puzzle className="w-4 h-4" />
            La pieza 1 ya está fijada: intercambia las otras 5 hasta completar la lámina.
          </span>
          <span className="font-mono font-bold tabular-nums text-amber-900">
            Piezas en su lugar: {solved ? 5 : correctPlaced}/5 · Movs: {jigSwaps}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-8 grid grid-cols-3 gap-1.5 rounded-2xl overflow-hidden border-2 border-stone-300 bg-stone-800 p-1.5 shadow-md">
            {tiles.map((pieceId, pos) => {
              const col = pieceId % 3;
              const row = Math.floor(pieceId / 3);
              const bgX = col === 0 ? '0%' : col === 1 ? '50%' : '100%';
              const bgY = row === 0 ? '0%' : '100%';
              const selected = selectedTilePos === pos;
              const fixed = pos === 0;
              const right = pieceId === pos;
              return (
                <button
                  key={pos}
                  type="button"
                  disabled={fixed}
                  onClick={() => handleTileTap(pos)}
                  aria-label={`Pieza ${pos + 1}`}
                  className={`relative aspect-[4/3] rounded-lg overflow-hidden transition-all border-2 ${
                    fixed
                      ? 'border-emerald-400 cursor-default'
                      : selected
                      ? 'border-amber-400 scale-[0.96] ring-4 ring-amber-400/50 cursor-pointer'
                      : right && !solved
                      ? 'border-emerald-300/80 cursor-pointer'
                      : 'border-white/20 hover:border-amber-300 cursor-pointer'
                  }`}
                  style={{
                    backgroundImage: scene.artworkSrc ? `url(${scene.artworkSrc})` : undefined,
                    backgroundSize: '300% 200%',
                    backgroundPosition: `${bgX} ${bgY}`,
                  }}
                >
                  {!solved && (
                    <span
                      className={`absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-md text-[10px] font-bold ${
                        fixed ? 'bg-emerald-700 text-white' : 'bg-black/65 text-white'
                      }`}
                    >
                      {fixed ? 'Fija' : pos}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          {scene.artworkSrc && (
            <div className="md:col-span-4 rounded-2xl border border-stone-200 bg-[#FAF7F0] p-3 space-y-2 text-center">
              <div className="text-[11px] font-bold uppercase tracking-wide text-stone-500">
                Modelo de guía
              </div>
              <img
                src={scene.artworkSrc}
                alt={scene.title}
                referrerPolicy="no-referrer"
                className="w-full aspect-[16/10] rounded-xl object-cover border border-stone-200"
              />
              <p className="text-[11px] text-stone-600 leading-snug">{scene.artworkCaption}</p>
            </div>
          )}
        </div>

        {solved && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 text-center text-sm font-bold text-emerald-950 flex items-center justify-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-700" />
            ¡Las 5 piezas quedaron en su lugar! {scene.artworkCaption}
          </div>
        )}
      </div>
    );
  }

  if (variant === 'hangman') {
    return (
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-4 items-center bg-sky-50/70 border border-sky-200 rounded-2xl p-4">
          {scene.artworkSrc && (
            <img
              src={scene.artworkSrc}
              alt={scene.title}
              referrerPolicy="no-referrer"
              className="w-full sm:w-40 h-28 rounded-xl object-cover border border-sky-200 shrink-0"
            />
          )}
          <div className="space-y-1.5 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-sky-900">
                Palabra {Math.min(hmIdx + 1, hangmanWords.length)} de {hangmanWords.length} · Aciertos: {hmScore}/{hangmanWords.length}
              </span>
              {!hmAllDone && (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-700 tabular-nums">
                  {Array.from({ length: maxLives }).map((_, i) => (
                    <Heart
                      key={i}
                      className={`w-4 h-4 ${
                        i < maxLives - wrongCount
                          ? 'fill-rose-600 text-rose-600'
                          : 'text-stone-300'
                      }`}
                    />
                  ))}
                </span>
              )}
            </div>
            {!hmAllDone ? (
              <p className="text-sm text-stone-800 leading-relaxed">{curHm.clue}</p>
            ) : (
              <p className="text-sm font-bold text-emerald-900">
                ¡Completaste las 5 palabras secretas del tema! ({hmScore}/{hangmanWords.length} descifradas)
              </p>
            )}
          </div>
        </div>

        {/* 5-Word Dots Strip */}
        <div className="flex justify-center gap-2">
          {hangmanWords.map((w, i) => (
            <div
              key={w.word}
              className={`h-2 w-10 rounded-full ${
                i < hmIdx || isCompleted
                  ? 'bg-emerald-600'
                  : i === hmIdx
                  ? 'bg-sky-600'
                  : 'bg-stone-200'
              }`}
            />
          ))}
        </div>

        {!hmAllDone ? (
          <>
            <div className="flex flex-wrap justify-center gap-2 py-2">
              {wordLetters.map((ch, idx) => {
                const shown = guessed.includes(ch) || hangmanLost;
                return (
                  <div
                    key={idx}
                    className={`w-9 h-11 sm:w-11 sm:h-13 rounded-xl border-b-4 flex items-center justify-center font-mono text-lg sm:text-2xl font-bold ${
                      shown
                        ? 'bg-emerald-50 border-emerald-600 text-emerald-950'
                        : 'bg-[#FAF7F0] border-stone-400 text-stone-400'
                    }`}
                  >
                    {shown ? ch : '_'}
                  </div>
                );
              })}
            </div>

            {!hangmanWon && !hangmanLost ? (
              <div className="grid grid-cols-7 sm:grid-cols-9 gap-1.5 max-w-2xl mx-auto">
                {SPANISH_ALPHABET.map((letter) => {
                  const used = guessed.includes(letter);
                  const hit = used && curHm.word.includes(letter);
                  return (
                    <button
                      key={letter}
                      type="button"
                      disabled={used}
                      onClick={() => guessLetter(letter)}
                      className={`min-h-[42px] rounded-lg border text-xs sm:text-sm font-bold transition-colors cursor-pointer disabled:cursor-default ${
                        hit
                          ? 'bg-emerald-600 border-emerald-800 text-white'
                          : used
                          ? 'bg-stone-200 border-stone-300 text-stone-400 line-through'
                          : 'bg-white border-stone-300 text-stone-900 hover:bg-amber-50 hover:border-amber-600'
                      }`}
                    >
                      {letter}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-center space-y-3">
                <div className="text-sm font-bold text-emerald-950">
                  {hangmanWon
                    ? `¡Descifraste "${curHm.word}"!`
                    : `La palabra era "${curHm.word}".`}
                </div>
                <button
                  type="button"
                  onClick={() => advanceHangman(hangmanWon)}
                  className="min-h-[42px] px-5 rounded-xl bg-stone-900 hover:bg-amber-700 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>
                    {hmIdx + 1 >= hangmanWords.length
                      ? 'Finalizar las 5 palabras'
                      : `Siguiente palabra (${hmIdx + 2}/5)`}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-center text-sm font-bold text-emerald-950 flex flex-wrap justify-center gap-2">
            {hangmanWords.map((w) => (
              <span key={w.word} className="px-3 py-1 rounded-lg bg-white border border-emerald-300 font-mono">
                {w.word}
              </span>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (variant === 'memory-scene') {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between text-xs sm:text-sm bg-violet-50 border border-violet-200 rounded-xl p-3 text-violet-950">
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <Grid3x3 className="w-4 h-4" />
            Encuentra las 5 parejas del Tema {sceneNumber} (10 cartas).
          </span>
          <span className="font-bold tabular-nums">
            {isCompleted ? 5 : matchedPairs.length}/5 parejas
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {memoryCards.map((card) => {
            const isOpen =
              flipped.includes(card.uid) || matchedPairs.includes(card.pairId) || isCompleted;
            const isDone = matchedPairs.includes(card.pairId) || isCompleted;
            return (
              <button
                key={card.uid}
                type="button"
                onClick={() => tapMemoryCard(card.uid, card.pairId)}
                className={`min-h-[112px] rounded-2xl border-2 p-2.5 flex flex-col items-center justify-center text-center transition-all cursor-pointer ${
                  isDone
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                    : isOpen
                    ? 'bg-white border-violet-600 text-stone-900 shadow-sm'
                    : 'bg-stone-800 border-stone-900 text-amber-200 hover:bg-stone-700'
                }`}
              >
                {!isOpen ? (
                  <Layers className="w-6 h-6 opacity-85" />
                ) : card.kind === 'img' && scene.artworkSrc ? (
                  <>
                    <img
                      src={scene.artworkSrc}
                      alt={card.text}
                      referrerPolicy="no-referrer"
                      className="w-full h-12 object-cover rounded-lg mb-1"
                    />
                    <span className="text-[10px] font-bold leading-tight">{card.text}</span>
                  </>
                ) : (
                  <span className="text-[11px] font-bold leading-snug">{card.text}</span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (variant === 'fill-blank') {
    return (
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-4 items-center text-xs sm:text-sm font-semibold text-amber-950 bg-amber-50 border border-amber-200 rounded-2xl p-3.5">
          {scene.artworkSrc && (
            <img
              src={scene.artworkSrc}
              alt={scene.title}
              referrerPolicy="no-referrer"
              className="w-full sm:w-40 h-24 rounded-xl object-cover border border-amber-200 shrink-0"
            />
          )}
          <div className="flex-1 space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5">
                <FileText className="w-4 h-4 shrink-0" />
                Oración {Math.min(clzIdx + 1, clozeRounds.length)} de {clozeRounds.length}
              </span>
              <span className="font-mono tabular-nums">
                Aciertos: {clzScore}/{clozeRounds.length}
              </span>
            </div>
            <p className="text-xs text-stone-700 font-normal">
              Elige la palabra correcta del tintero para restaurar cada fragmento del capítulo.
            </p>
          </div>
        </div>

        {!clzAllDone ? (
          <>
            <div className="rounded-2xl border-2 border-amber-200 bg-[#FAF5E9] p-5 sm:p-6 leading-relaxed text-sm sm:text-base text-stone-900 font-serif text-center">
              {curClz.sentence}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 max-w-2xl mx-auto">
              {curClz.options.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  disabled={clzLocked}
                  onClick={() => pickClozeOption(opt)}
                  className="min-h-[48px] px-4 rounded-xl border-2 border-stone-300 bg-white text-stone-900 text-sm font-bold hover:border-amber-700 hover:bg-amber-50 transition-colors cursor-pointer disabled:opacity-50"
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </>
        ) : (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-center text-sm font-bold text-emerald-950">
            ¡Manuscrito completado! ({clzScore}/{clozeRounds.length} oraciones restauradas)
          </div>
        )}

        {clzMsg && (
          <div
            className={`rounded-xl border p-3 text-xs sm:text-sm font-medium text-center ${
              clzMsg.ok
                ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                : 'bg-amber-50 border-amber-200 text-amber-950'
            }`}
          >
            {clzMsg.text}
          </div>
        )}
      </div>
    );
  }

  /* SORTER: 5 TARJETAS */
  const card = sorterDeck[sortIdx];
  const done = sortIdx >= sorterDeck.length || isCompleted;
  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-4 items-center text-xs sm:text-sm bg-orange-50 border border-orange-200 rounded-2xl p-3.5 text-orange-950">
        {scene.artworkSrc && (
          <img
            src={scene.artworkSrc}
            alt={scene.title}
            referrerPolicy="no-referrer"
            className="w-full sm:w-36 h-20 rounded-xl object-cover border border-orange-200 shrink-0"
          />
        )}
        <div className="flex flex-wrap items-center justify-between gap-2 flex-1">
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <Stamp className="w-4 h-4" />
            Clasifica las 5 tarjetas del Tema {sceneNumber}.
          </span>
          <span className="font-bold tabular-nums">
            Aciertos: {sortScore}/{sorterDeck.length}
          </span>
        </div>
      </div>

      {!done && card ? (
        <div className="max-w-xl mx-auto space-y-4">
          <div
            className={`rounded-2xl border-2 p-6 text-center min-h-[150px] flex flex-col items-center justify-center gap-2 transition-colors ${
              sortFeedback?.ok
                ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                : sortFeedback && !sortFeedback.ok
                ? 'bg-rose-50 border-rose-500 text-rose-950'
                : 'bg-white border-stone-300 text-stone-900 shadow-xs'
            }`}
          >
            <span className="text-[11px] font-bold uppercase tracking-wide text-stone-500">
              Tarjeta {sortIdx + 1} de {sorterDeck.length}
            </span>
            <p className="text-sm sm:text-base font-bold leading-relaxed">
              {sortFeedback ? sortFeedback.msg : card.text}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              disabled={Boolean(sortFeedback)}
              onClick={() => classifyCard(true)}
              className="min-h-[56px] rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <CheckCircle2 className="w-5 h-5" />
              Sí es de este tema
            </button>
            <button
              type="button"
              disabled={Boolean(sortFeedback)}
              onClick={() => classifyCard(false)}
              className="min-h-[56px] rounded-2xl bg-stone-800 hover:bg-stone-900 text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <XCircle className="w-5 h-5" />
              Es de otro tema
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-center text-sm font-bold text-emerald-950">
          ¡Clasificaste las 5 tarjetas! ({sortScore}/{sorterDeck.length} aciertos)
        </div>
      )}
    </div>
  );
};
