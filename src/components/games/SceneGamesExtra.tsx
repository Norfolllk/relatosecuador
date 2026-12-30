import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Link2,
  ListOrdered,
  MessageCircle,
  RotateCcw,
  Search,
  Shuffle,
  Sparkles,
} from 'lucide-react';
import { CHARACTERS } from '../../data/characters';
import { CharacterId, StoryScene } from '../../types/curriculum';
import { playCorrect, playTap, playWrong } from '../../utils/gameAudio';
import {
  buildMiniWordSearch,
  deterministicShuffle,
  extractSceneKeywords,
  extractSceneStatements,
  pickDistinctDistractors,
} from '../../utils/sceneWordUtils';
import { CharacterAvatar } from '../CharacterAvatar';

export type ExtraGameVariant =
  | 'word-scramble'
  | 'connect-scene'
  | 'mini-wordsearch'
  | 'spotlight'
  | 'sequence'
  | 'detective';

interface ExtraProps {
  scene: StoryScene;
  sceneNumber: number;
  siblingScenes: StoryScene[];
  variant: ExtraGameVariant;
  isCompleted: boolean;
  onComplete: (got: number, max: number) => void;
}

export const SceneGamesExtra: React.FC<ExtraProps> = ({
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

  /* ---------------- 1. ANAGRAM / WORD SCRAMBLE (5 PALABRAS) ---------------- */
  const scrambleWords = useMemo(
    () => extractSceneKeywords(scene, 5, siblingScenes, 8, 2),
    [scene, siblingScenes]
  );
  const [scrIdx, setScrIdx] = useState(0);
  const [scrScore, setScrScore] = useState(0);
  const [pickedLetters, setPickedLetters] = useState<{ id: string; ch: string }[]>([]);
  const [scrambleMsg, setScrambleMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [scrWonRound, setScrWonRound] = useState(false);

  const curScr = scrambleWords[Math.min(scrIdx, scrambleWords.length - 1)];
  const scrAllDone = scrIdx >= scrambleWords.length || isCompleted;

  const initialScrambled = useMemo(() => {
    const letters = curScr.word.split('').map((ch, idx) => ({ id: `${scrIdx}-${ch}-${idx}`, ch }));
    const sh = deterministicShuffle(letters, scene.id + '-scr-' + scrIdx);
    if (sh.map((x) => x.ch).join('') === curScr.word && sh.length > 1) {
      return [sh[sh.length - 1], ...sh.slice(0, -1)];
    }
    return sh;
  }, [curScr.word, scene.id, scrIdx]);

  const advanceScramble = () => {
    const nextIdx = scrIdx + 1;
    setPickedLetters([]);
    setScrambleMsg(null);
    setScrWonRound(false);
    if (nextIdx >= scrambleWords.length) {
      setScrIdx(scrambleWords.length);
      onComplete(scrScore, scrambleWords.length);
    } else {
      playTap();
      setScrIdx(nextIdx);
    }
  };

  const pickScrambleLetter = (item: { id: string; ch: string }) => {
    if (scrAllDone || scrWonRound || pickedLetters.some((p) => p.id === item.id)) return;
    playTap();
    const next = [...pickedLetters, item];
    setPickedLetters(next);
    if (next.length === curScr.word.length) {
      const built = next.map((x) => x.ch).join('');
      if (built === curScr.word) {
        playCorrect();
        setScrScore((s) => s + 1);
        setScrWonRound(true);
        setScrambleMsg({ ok: true, text: `¡Perfecto! Formaste "${curScr.word}".` });
      } else {
        playWrong();
        setScrambleMsg({
          ok: false,
          text: 'Casi… cambia el orden de las letras e intenta de nuevo.',
        });
        window.setTimeout(() => setPickedLetters([]), 650);
      }
    }
  };

  /* ---------------- 2. CONNECT WITH PAIRS (5 PAREJAS) ---------------- */
  const connectPairs = useMemo(() => {
    const kws = extractSceneKeywords(scene, 5, siblingScenes, 9, 6);
    const term0 = scene.glossaryTerms[0] ?? kws[0].display;
    const concept0 = (scene.keyConcepts[0] ?? scene.characterLine).slice(0, 44);
    return [
      { id: 'c1', left: `Guía del Tema ${sceneNumber}`, right: guide.name, icon: 'guide' as const },
      { id: 'c2', left: 'Palabra del glosario', right: term0, icon: 'word' as const },
      {
        id: 'c3',
        left: 'Título del tema',
        right: scene.title.slice(0, 34) + (scene.title.length > 34 ? '…' : ''),
        icon: 'book' as const,
      },
      {
        id: 'c4',
        left: 'Concepto clave',
        right: concept0.endsWith('.') ? concept0 : `${concept0}…`,
        icon: 'spark' as const,
      },
      {
        id: 'c5',
        left: 'Término del relato',
        right: kws[1]?.display ?? kws[0].display,
        icon: 'word' as const,
      },
    ];
  }, [scene, sceneNumber, guide.name, siblingScenes]);

  const rightShuffled = useMemo(
    () => deterministicShuffle(connectPairs, scene.id + '-conn5-r'),
    [connectPairs, scene.id]
  );

  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [matchedConn, setMatchedConn] = useState<string[]>([]);
  const [connMsg, setConnMsg] = useState<string | null>(null);

  const tapRightConn = (rightId: string) => {
    if (!selectedLeftId || matchedConn.includes(rightId) || isCompleted) return;
    if (selectedLeftId === rightId) {
      playCorrect();
      const next = [...matchedConn, rightId];
      setMatchedConn(next);
      setSelectedLeftId(null);
      setConnMsg(`✓ ¡Pareja conectada! (${next.length}/5)`);
      if (next.length === connectPairs.length) {
        onComplete(5, 5);
      }
    } else {
      playWrong();
      setSelectedLeftId(null);
      setConnMsg('Esa pareja no coincide. Prueba con otra conexión.');
    }
  };

  /* ---------------- 3. MINI WORD SEARCH 8x8 (5 PALABRAS) ---------------- */
  const wsKws = useMemo(
    () => extractSceneKeywords(scene, 5, siblingScenes, 7, 3).map((k) => k.word.slice(0, 7)),
    [scene, siblingScenes]
  );

  const wsBoard = useMemo(
    () => buildMiniWordSearch(wsKws, 8, scene.id + '-mws8'),
    [wsKws, scene.id]
  );

  const [wsStart, setWsStart] = useState<[number, number] | null>(null);
  const [wsFound, setWsFound] = useState<string[]>([]);

  const isCellFound = (r: number, c: number) =>
    wsBoard.placed.some(
      (p) => wsFound.includes(p.word) && p.cells.some(([pr, pc]) => pr === r && pc === c)
    );

  const tapWsCell = (r: number, c: number) => {
    if (isCompleted) return;
    playTap();
    if (!wsStart) {
      setWsStart([r, c]);
      return;
    }
    const [r0, c0] = wsStart;
    if (r0 === r && c0 === c) {
      setWsStart(null);
      return;
    }
    const match = wsBoard.placed.find((p) => {
      if (wsFound.includes(p.word)) return false;
      const first = p.cells[0];
      const last = p.cells[p.cells.length - 1];
      return (
        (first[0] === r0 && first[1] === c0 && last[0] === r && last[1] === c) ||
        (first[0] === r && first[1] === c && last[0] === r0 && last[1] === c0)
      );
    });
    setWsStart(null);
    if (match) {
      playCorrect();
      const next = [...wsFound, match.word];
      setWsFound(next);
      if (next.length >= wsBoard.placed.length) {
        onComplete(wsBoard.placed.length, wsBoard.placed.length);
      }
    } else {
      playWrong();
    }
  };

  /* ---------------- 4. SEQUENCE 1-2-3-4-5 (5 PASOS) ---------------- */
  const seqCards = useMemo(() => {
    const stmts = extractSceneStatements(scene, 5, siblingScenes);
    const labels = ['Paso 1 · Inicio', 'Paso 2 · Contexto', 'Paso 3 · Desarrollo', 'Paso 4 · Detalle', 'Paso 5 · Cierre'];
    const ordered = stmts.slice(0, 5).map((text, i) => ({
      id: `s-${i}`,
      step: i + 1,
      tag: labels[i],
      text: text.length > 105 ? text.slice(0, 102) + '…' : text,
    }));
    const sh = deterministicShuffle(ordered, scene.id + '-seq5');
    if (sh.every((c, i) => c.step === i + 1) && sh.length >= 2) {
      return [...sh.slice(2), sh[0], sh[1]];
    }
    return sh;
  }, [scene, siblingScenes]);

  const [pickedSeq, setPickedSeq] = useState<string[]>([]);
  const [seqMsg, setSeqMsg] = useState<string | null>(null);

  const pickSeq = (card: (typeof seqCards)[number]) => {
    if (pickedSeq.includes(card.id) || isCompleted) return;
    const expect = pickedSeq.length + 1;
    if (card.step === expect) {
      playCorrect();
      const next = [...pickedSeq, card.id];
      setPickedSeq(next);
      setSeqMsg(
        next.length === seqCards.length
          ? '¡Orden exacto de los 5 momentos!'
          : `¡Bien! Ahora elige el momento ${expect + 1} de ${seqCards.length}.`
      );
      if (next.length === seqCards.length) onComplete(seqCards.length, seqCards.length);
    } else {
      playWrong();
      setSeqMsg(`Pista: ese momento va en el paso ${card.step}. Busca primero el paso ${expect}.`);
    }
  };

  /* ---------------- 5. DETECTIVE (5 PREGUNTAS / PISTAS) ---------------- */
  const detectiveRounds = useMemo(() => {
    const kws = extractSceneKeywords(scene, 4, siblingScenes, 9, 5);
    const otherKwPool = otherScenes.flatMap((s) =>
      extractSceneKeywords(s, 3, [], 9, 4).map((k) => k.display)
    );
    const round2Distractors = pickDistinctDistractors(
      kws.map((k) => k.word),
      otherKwPool,
      3,
      `${scene.id}-det2-d`
    );
    const round5Distractors = pickDistinctDistractors(
      [...kws.map((k) => k.word), ...round2Distractors],
      otherKwPool,
      3,
      `${scene.id}-det5-d`
    );

    const allGuides: CharacterId[] = ['amaru', 'sisa', 'inti', 'killa'];
    const otherScene0 = otherScenes[0];
    const otherScene1 = otherScenes[1] ?? otherScene0;
    const otherScene2 = otherScenes[2] ?? otherScene1;

    return [
      {
        type: 'guide' as const,
        prompt: 'Pista 1/5: ¿Qué personaje guía presenta este tema?',
        clue: `“${scene.characterLine}”`,
        options: allGuides.map((cid) => ({
          id: cid,
          label: CHARACTERS[cid].name,
          sub: CHARACTERS[cid].role,
          cid,
          isCorrect: cid === scene.character,
        })),
      },
      {
        type: 'choice' as const,
        prompt: 'Pista 2/5: ¿Cuál de estas palabras clave pertenece a este tema?',
        clue: scene.keyConcepts[0] ?? scene.title,
        options: deterministicShuffle(
          [
            { id: 'k-ok', label: kws[0].display, isCorrect: true },
            ...round2Distractors.map((label, j) => ({
              id: `k-d${j}`,
              label,
              isCorrect: false,
            })),
          ],
          `${scene.id}-det2`
        ),
      },
      {
        type: 'choice' as const,
        prompt: 'Pista 3/5: ¿Cuál afirmación es verdadera sobre esta lámina?',
        clue: scene.title,
        options: deterministicShuffle(
          [
            {
              id: 't-ok',
              label: (scene.keyConcepts[1] ?? scene.keyConcepts[0] ?? scene.characterLine).slice(0, 95),
              isCorrect: true,
            },
            {
              id: 't-d1',
              label: (otherScene0?.keyConcepts[0] ?? 'Describe la construcción de pirámides en Egipto antiguo.').slice(0, 95),
              isCorrect: false,
            },
            {
              id: 't-d2',
              label: (otherScene1?.keyConcepts[0] ?? 'Explica los viajes de navegantes vikingos por el norte de Europa.').slice(0, 95),
              isCorrect: false,
            },
          ],
          `${scene.id}-det3`
        ),
      },
      {
        type: 'choice' as const,
        prompt: 'Pista 4/5: ¿Cuál título coincide exactamente con esta escena?',
        clue: scene.artworkCaption,
        options: deterministicShuffle(
          [
            { id: 'ti-ok', label: scene.title, isCorrect: true },
            { id: 'ti-d1', label: otherScene1?.title ?? 'Exploración polar del sur', isCorrect: false },
            { id: 'ti-d2', label: otherScene2?.title ?? 'Ciudades antiguas de Grecia', isCorrect: false },
          ],
          `${scene.id}-det4`
        ),
      },
      {
        type: 'choice' as const,
        prompt: 'Pista 5/5: Segunda palabra clave relacionada con el tema:',
        clue: kws[1]?.clue ?? scene.title,
        options: deterministicShuffle(
          [
            { id: 'k2-ok', label: kws[1]?.display ?? kws[0].display, isCorrect: true },
            ...round5Distractors.map((label, j) => ({
              id: `k2-d${j}`,
              label,
              isCorrect: false,
            })),
          ],
          `${scene.id}-det5`
        ),
      },
    ];
  }, [scene, siblingScenes, otherScenes]);

  const [detIdx, setDetIdx] = useState(0);
  const [detScore, setDetScore] = useState(0);
  const [detMsg, setDetMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [detLocked, setDetLocked] = useState(false);

  const curDet = detectiveRounds[Math.min(detIdx, detectiveRounds.length - 1)];
  const detAllDone = detIdx >= detectiveRounds.length || isCompleted;

  const pickDetectiveOption = (opt: { label: string; isCorrect: boolean }) => {
    if (detLocked || detAllDone) return;
    if (opt.isCorrect) {
      playCorrect();
      const nextScore = detScore + 1;
      setDetScore(nextScore);
      setDetLocked(true);
      setDetMsg({ ok: true, text: `✓ ¡Excelente deducción! "${opt.label}"` });
      window.setTimeout(() => {
        setDetMsg(null);
        setDetLocked(false);
        if (detIdx + 1 >= detectiveRounds.length) {
          setDetIdx(detectiveRounds.length);
          onComplete(nextScore, detectiveRounds.length);
        } else {
          setDetIdx((i) => i + 1);
        }
      }, 750);
    } else {
      playWrong();
      setDetMsg({ ok: false, text: 'No coincide con las pistas de esta escena. Intenta otra opción.' });
    }
  };

  /* ---------------- RENDER ---------------- */
  if (variant === 'word-scramble') {
    const builtStr = scrWonRound ? curScr.word : pickedLetters.map((p) => p.ch).join('');
    return (
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-4 items-center bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5">
          {scene.artworkSrc && (
            <img
              src={scene.artworkSrc}
              alt={scene.title}
              referrerPolicy="no-referrer"
              className="w-full sm:w-40 h-24 rounded-xl object-cover border border-emerald-200 shrink-0"
            />
          )}
          <div className="space-y-1 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-emerald-950 font-semibold">
              <span className="inline-flex items-center gap-1.5">
                <Shuffle className="w-4 h-4 shrink-0" />
                Palabra {Math.min(scrIdx + 1, scrambleWords.length)} de {scrambleWords.length} · Aciertos: {scrScore}/5
              </span>
              {!scrAllDone && !scrWonRound && (
                <button
                  type="button"
                  onClick={() => setPickedLetters([])}
                  className="inline-flex items-center gap-1 text-xs font-bold text-emerald-800 hover:underline cursor-pointer shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reiniciar
                </button>
              )}
            </div>
            {!scrAllDone && (
              <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
                <strong>Pista:</strong> {curScr.clue}
              </p>
            )}
          </div>
        </div>

        {/* 5 Progress Dots */}
        <div className="flex justify-center gap-2">
          {scrambleWords.map((w, i) => (
            <div
              key={w.word}
              className={`h-2 w-10 rounded-full ${
                i < scrIdx || isCompleted
                  ? 'bg-emerald-600'
                  : i === scrIdx
                  ? 'bg-amber-500'
                  : 'bg-stone-200'
              }`}
            />
          ))}
        </div>

        {!scrAllDone ? (
          <>
            <div className="flex flex-wrap justify-center gap-2 min-h-[54px]">
              {curScr.word.split('').map((_, idx) => (
                <div
                  key={idx}
                  className={`w-10 h-12 sm:w-12 sm:h-14 rounded-xl border-2 flex items-center justify-center font-mono text-xl font-bold ${
                    builtStr[idx]
                      ? 'bg-emerald-50 border-emerald-600 text-emerald-950'
                      : 'bg-[#FAF7F0] border-dashed border-stone-400 text-stone-400'
                  }`}
                >
                  {builtStr[idx] ?? ''}
                </div>
              ))}
            </div>

            {!scrWonRound ? (
              <div className="flex flex-wrap justify-center gap-2">
                {initialScrambled.map((item) => {
                  const used = pickedLetters.some((p) => p.id === item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={used}
                      onClick={() => pickScrambleLetter(item)}
                      className="w-12 h-12 rounded-xl border-b-4 border-amber-800 bg-amber-500 hover:bg-amber-400 text-stone-950 font-mono text-lg font-bold transition-transform active:translate-y-0.5 cursor-pointer disabled:opacity-30"
                    >
                      {item.ch}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={advanceScramble}
                  className="min-h-[44px] px-5 rounded-xl bg-stone-900 hover:bg-amber-700 text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>
                    {scrIdx + 1 >= scrambleWords.length
                      ? 'Finalizar los 5 anagramas'
                      : `Siguiente palabra (${scrIdx + 2}/5)`}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {scrambleMsg && (
              <div
                className={`rounded-xl border p-3 text-center text-sm font-bold ${
                  scrambleMsg.ok
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                    : 'bg-amber-50 border-amber-200 text-amber-950'
                }`}
              >
                {scrambleMsg.text}
              </div>
            )}
          </>
        ) : (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-center space-y-2">
            <div className="text-sm font-bold text-emerald-950">
              ¡Completaste los 5 anagramas del tema!
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              {scrambleWords.map((w) => (
                <span key={w.word} className="px-3 py-1 rounded-lg bg-white border border-emerald-300 font-mono text-xs font-bold">
                  {w.word}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (variant === 'connect-scene') {
    return (
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-4 items-center bg-sky-50 border border-sky-200 rounded-2xl p-3.5">
          {scene.artworkSrc && (
            <img
              src={scene.artworkSrc}
              alt={scene.title}
              referrerPolicy="no-referrer"
              className="w-full sm:w-40 h-24 rounded-xl object-cover border border-sky-200 shrink-0"
            />
          )}
          <div className="space-y-1 text-sky-950 flex-1">
            <div className="flex items-center justify-between gap-2 text-xs sm:text-sm font-bold">
              <span className="inline-flex items-center gap-1.5">
                <Link2 className="w-4 h-4 shrink-0" />
                Une las 5 parejas del tema
              </span>
              <span className="tabular-nums">{isCompleted ? 5 : matchedConn.length}/5</span>
            </div>
            <p className="text-xs sm:text-sm text-stone-700">
              Pulsa una tarjeta de la izquierda y luego su pareja correcta en la derecha.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-start">
          <div className="space-y-2">
            {connectPairs.map((item) => {
              const done = matchedConn.includes(item.id) || isCompleted;
              const selected = selectedLeftId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={done}
                  onClick={() => {
                    playTap();
                    setSelectedLeftId(item.id);
                  }}
                  className={`w-full min-h-[56px] rounded-xl border-2 px-4 py-2.5 text-left text-xs sm:text-sm font-bold flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    done
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                      : selected
                      ? 'bg-sky-700 border-sky-900 text-white'
                      : 'bg-white border-stone-200 hover:border-sky-600 text-stone-900'
                  }`}
                >
                  <span className="inline-flex items-center gap-2">
                    {item.icon === 'guide' ? (
                      <MessageCircle className="w-4 h-4 shrink-0" />
                    ) : item.icon === 'word' ? (
                      <Sparkles className="w-4 h-4 shrink-0" />
                    ) : (
                      <BookOpen className="w-4 h-4 shrink-0" />
                    )}
                    {item.left}
                  </span>
                  {done && <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />}
                </button>
              );
            })}
          </div>

          <div className="space-y-2">
            {rightShuffled.map((item) => {
              const done = matchedConn.includes(item.id) || isCompleted;
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={done}
                  onClick={() => tapRightConn(item.id)}
                  className={`w-full min-h-[56px] rounded-xl border-2 px-4 py-2.5 text-left text-xs sm:text-sm font-bold flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    done
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                      : selectedLeftId
                      ? 'bg-sky-50 border-dashed border-sky-600 hover:bg-sky-100 text-stone-900'
                      : 'bg-white border-stone-200 text-stone-800'
                  }`}
                >
                  <span>{item.right}</span>
                  {done && <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>

        {connMsg && (
          <div className="rounded-xl bg-stone-100 border border-stone-200 p-3 text-xs sm:text-sm font-medium text-stone-800 text-center">
            {connMsg}
          </div>
        )}
      </div>
    );
  }

  if (variant === 'mini-wordsearch') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
        <div className="md:col-span-7 space-y-2">
          <div className="grid grid-cols-8 gap-1 max-w-md mx-auto bg-[#F3F1EC] p-2 rounded-2xl border-2 border-stone-300">
            {wsBoard.grid.map((row, r) =>
              row.map((letter, c) => {
                const start = wsStart && wsStart[0] === r && wsStart[1] === c;
                const found = isCellFound(r, c);
                return (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    onClick={() => tapWsCell(r, c)}
                    className={`aspect-square rounded-md font-mono text-xs sm:text-sm font-bold flex items-center justify-center transition-colors cursor-pointer border ${
                      found
                        ? 'bg-emerald-600 border-emerald-800 text-white'
                        : start
                        ? 'bg-amber-500 border-amber-800 text-stone-950'
                        : 'bg-white border-stone-200 text-stone-800 hover:bg-amber-50'
                    }`}
                  >
                    {letter}
                  </button>
                );
              })
            )}
          </div>
          <p className="text-[11px] text-stone-600 text-center">
            Toca la primera y la última letra de cada una de las {wsBoard.placed.length} palabras.
          </p>
        </div>

        <div className="md:col-span-5 space-y-3">
          {scene.artworkSrc && (
            <img
              src={scene.artworkSrc}
              alt={scene.title}
              referrerPolicy="no-referrer"
              className="w-full h-32 rounded-2xl object-cover border border-stone-200"
            />
          )}
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-800">
            <Search className="w-4 h-4" />
            Palabras por encontrar ({isCompleted ? wsBoard.placed.length : wsFound.length}/{wsBoard.placed.length})
          </div>
          <div className="space-y-1.5">
            {wsBoard.placed.map((p) => {
              const ok = wsFound.includes(p.word) || isCompleted;
              return (
                <div
                  key={p.word}
                  className={`rounded-xl border px-3 py-2 text-xs sm:text-sm font-mono font-bold flex items-center justify-between ${
                    ok
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-900 line-through'
                      : 'bg-white border-stone-200 text-stone-800'
                  }`}
                >
                  <span>{p.word}</span>
                  {ok && <CheckCircle2 className="w-4 h-4 text-emerald-700" />}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'sequence') {
    return (
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-4 items-center bg-amber-50 border border-amber-200 rounded-2xl p-3.5">
          {scene.artworkSrc && (
            <img
              src={scene.artworkSrc}
              alt={scene.title}
              referrerPolicy="no-referrer"
              className="w-full sm:w-40 h-24 rounded-xl object-cover border border-amber-200 shrink-0"
            />
          )}
          <div className="space-y-1 text-amber-950 flex-1">
            <div className="flex items-center justify-between gap-2 text-xs sm:text-sm font-bold">
              <span className="inline-flex items-center gap-1.5">
                <ListOrdered className="w-4 h-4 shrink-0" />
                Ordena los {seqCards.length} momentos de la escena
              </span>
              <span className="tabular-nums">
                {isCompleted ? seqCards.length : pickedSeq.length}/{seqCards.length}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-stone-700">
              Pulsa las tarjetas desde el momento 1 (Inicio) hasta el {seqCards.length} (Cierre).
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {seqCards.map((card) => {
            const idx = pickedSeq.indexOf(card.id);
            const placed = idx !== -1 || isCompleted;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => pickSeq(card)}
                className={`rounded-2xl border-2 p-4 text-left flex flex-col justify-between gap-2 min-h-[122px] cursor-pointer transition-colors ${
                  placed
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                    : 'bg-white border-stone-200 hover:border-amber-600 text-stone-800'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wide text-stone-500">
                  <span>{placed ? `Paso ${isCompleted ? card.step : idx + 1}` : 'Sin ordenar'}</span>
                  {placed && <CheckCircle2 className="w-4 h-4 text-emerald-700" />}
                </div>
                <p className="text-xs leading-relaxed">{card.text}</p>
              </button>
            );
          })}
        </div>

        {seqMsg && (
          <div className="rounded-xl bg-stone-100 border border-stone-200 p-3 text-xs sm:text-sm font-medium text-stone-800 text-center">
            {seqMsg}
          </div>
        )}
      </div>
    );
  }

  /* DETECTIVE: 5 PISTAS / PREGUNTAS */
  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-4 items-center bg-[#FAF7F0] border border-stone-200 rounded-2xl p-4">
        {scene.artworkSrc && (
          <img
            src={scene.artworkSrc}
            alt={scene.title}
            referrerPolicy="no-referrer"
            className="w-full sm:w-44 h-28 rounded-xl object-cover border border-stone-200 shrink-0"
          />
        )}
        <div className="space-y-1 flex-1">
          <div className="flex items-center justify-between gap-2 text-xs font-bold text-orange-800">
            <span className="inline-flex items-center gap-1.5">
              <Compass className="w-4 h-4" />
              {detAllDone ? 'Investigación completada' : curDet.prompt}
            </span>
            <span className="tabular-nums">
              {detScore}/{detectiveRounds.length}
            </span>
          </div>
          {!detAllDone && (
            <blockquote className="text-sm font-medium text-stone-800 italic leading-relaxed">
              {curDet.clue}
            </blockquote>
          )}
        </div>
      </div>

      {!detAllDone ? (
        curDet.type === 'guide' ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {curDet.options.map((opt) => (
              <button
                key={opt.id}
                type="button"
                disabled={detLocked}
                onClick={() => pickDetectiveOption(opt)}
                className="rounded-2xl border-2 border-stone-200 bg-white hover:border-amber-600 p-4 flex flex-col items-center gap-2 text-center cursor-pointer min-h-[124px]"
              >
                <CharacterAvatar characterId={opt.cid} size="sm" />
                <div className="text-sm font-bold">{opt.label}</div>
                <div className="text-[11px] text-stone-500 leading-tight">{opt.sub}</div>
              </button>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {curDet.options.map((opt) => (
              <button
                key={opt.id}
                type="button"
                disabled={detLocked}
                onClick={() => pickDetectiveOption(opt)}
                className="min-h-[68px] rounded-2xl border-2 border-stone-200 bg-white hover:border-orange-600 p-4 text-left text-xs sm:text-sm font-bold text-stone-900 cursor-pointer"
              >
                {opt.label}
              </button>
            ))}
          </div>
        )
      ) : (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-center text-sm font-bold text-emerald-950">
          ¡Resolviste las 5 pistas del detective! ({detScore}/{detectiveRounds.length} aciertos)
        </div>
      )}

      {detMsg && (
        <div
          className={`rounded-xl border p-3 text-xs sm:text-sm font-medium text-center ${
            detMsg.ok
              ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
              : 'bg-amber-50 border-amber-200 text-amber-950'
          }`}
        >
          {detMsg.text}
        </div>
      )}
    </div>
  );
};
