import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  KeyRound,
  Lock,
  LockOpen,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  TextCursorInput,
  XCircle,
} from 'lucide-react';
import { CHARACTERS } from '../../data/characters';
import { StoryScene } from '../../types/curriculum';
import { playCorrect, playTap, playWrong } from '../../utils/gameAudio';
import {
  deterministicShuffle,
  extractSceneKeywords,
  extractSceneStatements,
  pickDistinctDistractors,
} from '../../utils/sceneWordUtils';

export type ListExtraVariant = 'cryptogram' | 'intruder' | 'escape-lock' | 'sentence-builder';

interface ListExtraProps {
  scene: StoryScene;
  sceneNumber: number;
  siblingScenes: StoryScene[];
  variant: ListExtraVariant;
  isCompleted: boolean;
  onComplete: (got: number, max: number) => void;
}

const SYMBOL_GLYPHS = ['◆', '▲', '●', '■', '★', '✦', '⬟', '◈', '❖', '⬢', '✧', '◇'];
const SPANISH_KEYS = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'.split('');

function buildShortPhrase(raw: string, fallbackTitle: string): string {
  const clean = raw.replace(/[¡!¿?"«»]/g, '').trim();
  const words = clean.split(/\s+/).filter(Boolean);
  if (words.length >= 4 && words.length <= 8) return words.join(' ');
  if (words.length > 8) return words.slice(0, 7).join(' ');
  const fb = fallbackTitle.replace(/[¡!¿?"«»]/g, '').split(/\s+/).filter(Boolean);
  return [...words, ...fb].slice(0, 6).join(' ');
}

export const SceneGamesListExtras: React.FC<ListExtraProps> = ({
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

  /* ---------------- 1. CRYPTOGRAM (5 PALABRAS CIFRADAS) ---------------- */
  const cryptoWords = useMemo(
    () => extractSceneKeywords(scene, 5, siblingScenes, 8, 4),
    [scene, siblingScenes]
  );
  const [crIdx, setCrIdx] = useState(0);
  const [crScore, setCrScore] = useState(0);
  const [selectedCodeLetter, setSelectedCodeLetter] = useState<string | null>(null);
  const [decodedMap, setDecodedMap] = useState<Record<string, string>>({});
  const [cryptoMsg, setCryptoMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [crWonRound, setCrWonRound] = useState(false);

  const curCryptoKw = cryptoWords[Math.min(crIdx, cryptoWords.length - 1)];
  const crAllDone = crIdx >= cryptoWords.length || isCompleted;

  const cryptoData = useMemo(() => {
    const uniqueLetters = Array.from(new Set(curCryptoKw.word.split('')));
    const codeMap: Record<string, { num: number; sym: string }> = {};
    uniqueLetters.forEach((ch, idx) => {
      codeMap[ch] = { num: idx + 1, sym: SYMBOL_GLYPHS[(idx + crIdx) % SYMBOL_GLYPHS.length] };
    });
    const starterSet = new Set<string>(uniqueLetters.slice(0, Math.min(2, uniqueLetters.length - 1)));
    if (starterSet.size === 0 && uniqueLetters.length > 0) starterSet.add(uniqueLetters[0]);
    return { uniqueLetters, codeMap, starterSet };
  }, [curCryptoKw.word, crIdx]);

  const effectiveDecoded = (ch: string) =>
    crWonRound || cryptoData.starterSet.has(ch) ? ch : decodedMap[ch] ?? '';

  const unsolvedLetters = cryptoData.uniqueLetters.filter(
    (ch) => !cryptoData.starterSet.has(ch) && decodedMap[ch] !== ch
  );

  const activeTargetLetter =
    selectedCodeLetter && unsolvedLetters.includes(selectedCodeLetter)
      ? selectedCodeLetter
      : unsolvedLetters[0] ?? null;

  const advanceCrypto = () => {
    const nextIdx = crIdx + 1;
    setDecodedMap({});
    setSelectedCodeLetter(null);
    setCryptoMsg(null);
    setCrWonRound(false);
    if (nextIdx >= cryptoWords.length) {
      setCrIdx(cryptoWords.length);
      onComplete(crScore, cryptoWords.length);
    } else {
      playTap();
      setCrIdx(nextIdx);
    }
  };

  const tryDecodeLetter = (guessed: string) => {
    if (!activeTargetLetter || crAllDone || crWonRound) return;
    if (guessed === activeTargetLetter) {
      playCorrect();
      const next = { ...decodedMap, [activeTargetLetter]: guessed };
      setDecodedMap(next);
      setSelectedCodeLetter(null);
      const stillLeft = cryptoData.uniqueLetters.filter(
        (ch) => !cryptoData.starterSet.has(ch) && next[ch] !== ch
      );
      if (stillLeft.length === 0) {
        setCrScore((s) => s + 1);
        setCrWonRound(true);
        setCryptoMsg({
          ok: true,
          text: `¡Descifrado! La palabra secreta es "${curCryptoKw.word}".`,
        });
      } else {
        setCryptoMsg({
          ok: true,
          text: `✓ ¡Bien! ${cryptoData.codeMap[activeTargetLetter].num}${cryptoData.codeMap[activeTargetLetter].sym} = "${guessed}".`,
        });
      }
    } else {
      playWrong();
      setCryptoMsg({
        ok: false,
        text: `"${guessed}" no corresponde a ${cryptoData.codeMap[activeTargetLetter].num}${cryptoData.codeMap[activeTargetLetter].sym}. Prueba otra.`,
      });
    }
  };

  /* ---------------- 2. INTRUDER / ¿QUÉ NO PERTENECE? (5 RONDAS) ---------------- */
  const intruderRounds = useMemo(() => {
    const kws = extractSceneKeywords(scene, 10, siblingScenes, 9, 3);
    const otherPool = otherScenes.length ? otherScenes : [scene];
    const otherKwPool = otherScenes.flatMap((s) =>
      extractSceneKeywords(s, 3, [], 9, 5).map((k) => k.display)
    );
    const stmts = extractSceneStatements(scene, 6, siblingScenes);
    const usedFakeWords: string[] = [];

    return Array.from({ length: 5 }, (_, r) => {
      const other = otherPool[r % otherPool.length];
      if (r % 2 === 0) {
        const fakeText =
          other.keyConcepts[r % Math.max(1, other.keyConcepts.length)] ??
          'Este hecho ocurrió en otro continente muy lejano.';
        const reals = [
          stmts[r % stmts.length],
          stmts[(r + 2) % stmts.length],
          r === 0
            ? `Tema guiado por ${guide.name}: "${scene.title}"`
            : r === 2
            ? scene.artworkCaption || `Escena ${sceneNumber} del capítulo.`
            : scene.characterLine || `Idea central de "${scene.title}".`,
        ];
        return {
          prompt: `Ronda ${r + 1}/5: ¿Cuál afirmación NO pertenece a este tema?`,
          cards: deterministicShuffle(
            [
              ...reals.map((text, i) => ({
                id: `r${r}-real-${i}`,
                text,
                isIntruder: false,
                note: 'Esta afirmación SÍ pertenece al tema.',
              })),
              {
                id: `r${r}-int`,
                text: fakeText,
                isIntruder: true,
                note: `¡Atrapado! Pertenece a "${other.title}".`,
              },
            ],
            `${scene.id}-int-${r}`
          ),
        };
      }
      const startIdx = r === 1 ? 0 : 4;
      const realKws = [0, 1, 2].map((j) => kws[(startIdx + j) % kws.length]);
      const fakeWord =
        pickDistinctDistractors(
          [...kws.map((k) => k.word), ...usedFakeWords],
          otherKwPool,
          1,
          `${scene.id}-int-fake-${r}`
        )[0] ?? 'Faraones';
      usedFakeWords.push(fakeWord);

      return {
        prompt: `Ronda ${r + 1}/5: ¿Cuál palabra clave es la intrusa?`,
        cards: deterministicShuffle(
          [
            ...realKws.map((k, i) => ({
              id: `r${r}-rk-${i}`,
              text: k.display,
              isIntruder: false,
              note: 'Sí es una palabra clave del tema.',
            })),
            {
              id: `r${r}-ki`,
              text: fakeWord,
              isIntruder: true,
              note: `¡Exacto! "${fakeWord}" no pertenece al vocabulario de "${scene.title}".`,
            },
          ],
          `${scene.id}-intk-${r}`
        ),
      };
    });
  }, [scene, sceneNumber, siblingScenes, otherScenes, guide.name]);

  const [intRoundIdx, setIntRoundIdx] = useState(0);
  const [intScore, setIntScore] = useState(0);
  const [intMsg, setIntMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [intLocked, setIntLocked] = useState(false);

  const pickIntruder = (card: { isIntruder: boolean; note: string }) => {
    if (intLocked || isCompleted) return;
    if (card.isIntruder) {
      playCorrect();
      const nextScore = intScore + 1;
      setIntScore(nextScore);
      setIntLocked(true);
      setIntMsg({ ok: true, text: card.note });
      window.setTimeout(() => {
        setIntMsg(null);
        setIntLocked(false);
        if (intRoundIdx + 1 >= intruderRounds.length) {
          setIntRoundIdx(intruderRounds.length);
          onComplete(nextScore, intruderRounds.length);
        } else {
          setIntRoundIdx((r) => r + 1);
        }
      }, 850);
    } else {
      playWrong();
      setIntMsg({ ok: false, text: 'Esa tarjeta SÍ pertenece aquí. Busca la única intrusa.' });
    }
  };

  /* ---------------- 3. ESCAPE LOCK / CANDADO DIGITAL (5 CANDADOS) ---------------- */
  const lockStages = useMemo(() => {
    const kws = extractSceneKeywords(scene, 5, siblingScenes, 9, 7);
    const guideIndex: Record<string, number> = { amaru: 1, sisa: 2, inti: 3, killa: 4 };
    const conceptCount = Math.min(9, Math.max(1, scene.keyConcepts.length));
    return [
      {
        title: 'Candado 1/5 · Letras del título clave',
        question: `¿Cuántas letras tiene la palabra "${kws[0].display.toUpperCase()}"?`,
        target: Math.min(9, Math.max(3, kws[0].word.length)),
      },
      {
        title: 'Candado 2/5 · Número del personaje guía',
        question: `Amaru=1, Sisa=2, Inti=3, Killa=4. ¿Qué número identifica a ${guide.name}?`,
        target: guideIndex[scene.character] ?? 1,
      },
      {
        title: 'Candado 3/5 · Orden en el capítulo',
        question: `¿Qué número de tema ocupa "${scene.title}" dentro de los 5 temas?`,
        target: sceneNumber,
      },
      {
        title: 'Candado 4/5 · Letras de la segunda palabra',
        question: `Cuenta las letras de "${kws[1].display.toUpperCase()}".`,
        target: Math.min(9, Math.max(3, kws[1].word.length)),
      },
      {
        title: 'Candado 5/5 · Cerradura final',
        question: `Para abrir el cofre, ingresa el número de ideas clave de esta escena (${conceptCount}).`,
        target: conceptCount,
      },
    ];
  }, [scene, sceneNumber, siblingScenes, guide.name]);

  const [lockIdx, setLockIdx] = useState(0);
  const [dial, setDial] = useState(0);
  const [openedCodes, setOpenedCodes] = useState<number[]>([]);
  const [lockMsg, setLockMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const curLock = lockStages[Math.min(lockIdx, lockStages.length - 1)];
  const allLocksOpen = lockIdx >= lockStages.length || isCompleted;

  const tryUnlockStage = () => {
    if (allLocksOpen) return;
    if (dial === curLock.target) {
      playCorrect();
      const nextCodes = [...openedCodes, dial];
      setOpenedCodes(nextCodes);
      setLockMsg({ ok: true, text: `✓ ¡Candado ${lockIdx + 1} abierto! Dígito: ${dial}.` });
      if (lockIdx + 1 >= lockStages.length) {
        setLockIdx(lockStages.length);
        onComplete(5, 5);
      } else {
        setLockIdx((i) => i + 1);
        setDial(0);
      }
    } else {
      playWrong();
      setLockMsg({ ok: false, text: `El dígito ${dial} no abre este candado. Revisa la pista.` });
    }
  };

  /* ---------------- 4. SENTENCE BUILDER (5 FRASES) ---------------- */
  const sentences = useMemo(() => {
    const rawList = extractSceneStatements(scene, 5, siblingScenes);
    return rawList.slice(0, 5).map((raw, idx) => {
      const phrase = buildShortPhrase(raw, scene.title);
      const words = phrase.split(/\s+/).filter(Boolean).map((w, i) => ({ id: `${idx}-${i}-${w}`, text: w }));
      const shuffled = deterministicShuffle(words, `${scene.id}-sent5-${idx}`);
      const finalShuffled =
        shuffled.every((w, i) => w.id === words[i].id) && shuffled.length > 1
          ? [...shuffled.slice(1), shuffled[0]]
          : shuffled;
      return { phrase, words, shuffled: finalShuffled };
    });
  }, [scene, siblingScenes]);

  const [sbIdx, setSbIdx] = useState(0);
  const [sbScore, setSbScore] = useState(0);
  const [builtWords, setBuiltWords] = useState<{ id: string; text: string }[]>([]);
  const [sentMsg, setSentMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [sbWonRound, setSbWonRound] = useState(false);

  const curSent = sentences[Math.min(sbIdx, sentences.length - 1)];
  const sbAllDone = sbIdx >= sentences.length || isCompleted;

  const advanceSentence = () => {
    const nextIdx = sbIdx + 1;
    setBuiltWords([]);
    setSentMsg(null);
    setSbWonRound(false);
    if (nextIdx >= sentences.length) {
      setSbIdx(sentences.length);
      onComplete(sbScore, sentences.length);
    } else {
      playTap();
      setSbIdx(nextIdx);
    }
  };

  const pickWordTile = (tile: { id: string; text: string }) => {
    if (sbAllDone || sbWonRound || builtWords.some((b) => b.id === tile.id)) return;
    const next = [...builtWords, tile];
    playTap();
    setBuiltWords(next);
    if (next.length === curSent.words.length) {
      const ok = next.every((w, i) => w.text === curSent.words[i].text);
      if (ok) {
        playCorrect();
        setSbScore((s) => s + 1);
        setSbWonRound(true);
        setSentMsg({ ok: true, text: '¡Oración reconstruida en el orden exacto!' });
      } else {
        playWrong();
        setSentMsg({
          ok: false,
          text: 'El orden todavía no coincide. Pulsa “Reiniciar” y prueba de nuevo.',
        });
      }
    }
  };

  /* ---------------- RENDER ---------------- */
  if (variant === 'cryptogram') {
    return (
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-4 items-center bg-[#FAF5E9] border border-amber-300 rounded-2xl p-3.5">
          {scene.artworkSrc && (
            <img
              src={scene.artworkSrc}
              alt={scene.title}
              referrerPolicy="no-referrer"
              className="w-full sm:w-40 h-24 rounded-xl object-cover border border-amber-200 shrink-0"
            />
          )}
          <div className="space-y-1 flex-1">
            <div className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-amber-900">
              <KeyRound className="w-4 h-4 shrink-0" />
              Criptograma {Math.min(crIdx + 1, cryptoWords.length)} de {cryptoWords.length} · Aciertos: {crScore}/5
            </div>
            {!crAllDone && (
              <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
                <strong>Pista:</strong> {curCryptoKw.clue}
              </p>
            )}
          </div>
        </div>

        <div className="flex justify-center gap-2">
          {cryptoWords.map((w, i) => (
            <div
              key={w.word}
              className={`h-2 w-10 rounded-full ${
                i < crIdx || isCompleted
                  ? 'bg-emerald-600'
                  : i === crIdx
                  ? 'bg-amber-600'
                  : 'bg-stone-200'
              }`}
            />
          ))}
        </div>

        {!crAllDone ? (
          <>
            <div className="flex flex-wrap justify-center gap-2 py-2">
              {curCryptoKw.word.split('').map((ch, idx) => {
                const code = cryptoData.codeMap[ch];
                const val = effectiveDecoded(ch);
                const selected = activeTargetLetter === ch && !val;
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={Boolean(val)}
                    onClick={() => {
                      playTap();
                      setSelectedCodeLetter(ch);
                    }}
                    className={`w-12 sm:w-14 rounded-xl border-2 p-2 flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                      val
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                        : selected
                        ? 'bg-amber-100 border-amber-700 ring-2 ring-amber-600/30 text-stone-900'
                        : 'bg-white border-stone-300 text-stone-700 hover:border-amber-600'
                    }`}
                  >
                    <span className="font-mono text-xl font-bold leading-none">{val || '?'}</span>
                    <span className="text-[11px] font-bold text-amber-800 border-t border-stone-200 pt-1 w-full text-center">
                      {code.num}
                      {code.sym}
                    </span>
                  </button>
                );
              })}
            </div>

            {!crWonRound && activeTargetLetter ? (
              <div className="space-y-2">
                <div className="text-xs font-bold text-center text-stone-700">
                  Elige la letra para{' '}
                  <span className="text-amber-800 font-mono">
                    {cryptoData.codeMap[activeTargetLetter].num}
                    {cryptoData.codeMap[activeTargetLetter].sym}
                  </span>
                </div>
                <div className="grid grid-cols-7 sm:grid-cols-9 gap-1.5 max-w-2xl mx-auto">
                  {SPANISH_KEYS.map((letter) => (
                    <button
                      key={letter}
                      type="button"
                      onClick={() => tryDecodeLetter(letter)}
                      className="min-h-[42px] rounded-lg border border-stone-300 bg-white text-stone-900 text-xs sm:text-sm font-bold hover:bg-amber-50 hover:border-amber-600 cursor-pointer"
                    >
                      {letter}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={advanceCrypto}
                  className="min-h-[44px] px-5 rounded-xl bg-stone-900 hover:bg-amber-700 text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>
                    {crIdx + 1 >= cryptoWords.length
                      ? 'Finalizar los 5 criptogramas'
                      : `Siguiente criptograma (${crIdx + 2}/5)`}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-center space-y-2">
            <div className="text-sm font-bold text-emerald-950">
              ¡Descifraste los 5 criptogramas del tema!
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              {cryptoWords.map((w) => (
                <span key={w.word} className="px-3 py-1 rounded-lg bg-white border border-emerald-300 font-mono text-xs font-bold">
                  {w.word}
                </span>
              ))}
            </div>
          </div>
        )}

        {cryptoMsg && (
          <div
            className={`rounded-xl border p-3 text-center text-sm font-bold ${
              cryptoMsg.ok
                ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                : 'bg-amber-50 border-amber-200 text-amber-950'
            }`}
          >
            {cryptoMsg.text}
          </div>
        )}
      </div>
    );
  }

  if (variant === 'intruder') {
    const round = intruderRounds[Math.min(intRoundIdx, intruderRounds.length - 1)];
    const done = intRoundIdx >= intruderRounds.length || isCompleted;
    return (
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-4 items-center bg-rose-50/70 border border-rose-200 rounded-2xl p-3.5">
          {scene.artworkSrc && (
            <img
              src={scene.artworkSrc}
              alt={scene.title}
              referrerPolicy="no-referrer"
              className="w-full sm:w-40 h-24 rounded-xl object-cover border border-rose-200 shrink-0"
            />
          )}
          <div className="space-y-1 flex-1">
            <div className="flex items-center justify-between gap-2 text-xs font-bold text-rose-900">
              <span className="inline-flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                ¿Qué no pertenece? (El intruso)
              </span>
              <span className="tabular-nums">
                {Math.min(intRoundIdx + 1, intruderRounds.length)} / {intruderRounds.length}
              </span>
            </div>
            <p className="text-sm font-bold text-stone-900">{done ? '¡5 rondas completadas!' : round.prompt}</p>
          </div>
        </div>

        {!done ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {round.cards.map((card) => (
              <button
                key={card.id}
                type="button"
                disabled={intLocked}
                onClick={() => pickIntruder(card)}
                className="min-h-[82px] rounded-2xl border-2 border-stone-200 bg-white hover:border-rose-600 hover:bg-rose-50/40 p-4 text-left text-xs sm:text-sm font-semibold text-stone-900 transition-colors cursor-pointer flex items-start justify-between gap-3"
              >
                <span className="leading-relaxed">{card.text}</span>
                <XCircle className="w-4 h-4 text-stone-400 shrink-0 mt-0.5" />
              </button>
            ))}
          </div>
        ) : (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-center text-sm font-bold text-emerald-950 flex items-center justify-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-700" />
            ¡Detectaste a los 5 intrusos del Tema {sceneNumber}! ({intScore}/{intruderRounds.length})
          </div>
        )}

        {intMsg && (
          <div
            className={`rounded-xl border p-3 text-xs sm:text-sm font-medium ${
              intMsg.ok
                ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                : 'bg-amber-50 border-amber-200 text-amber-950'
            }`}
          >
            {intMsg.text}
          </div>
        )}
      </div>
    );
  }

  if (variant === 'escape-lock') {
    return (
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-4 items-center bg-stone-900 text-amber-100 rounded-2xl p-4">
          {scene.artworkSrc && (
            <img
              src={scene.artworkSrc}
              alt={scene.title}
              referrerPolicy="no-referrer"
              className="w-full sm:w-40 h-24 rounded-xl object-cover border border-amber-400/40 shrink-0"
            />
          )}
          <div className="space-y-1 flex-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300">
              {allLocksOpen ? <LockOpen className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
              Sala de escape: 5 candados digitales
            </div>
            <p className="text-xs sm:text-sm text-stone-200 leading-relaxed">
              Resuelve las 5 pistas del capítulo para abrir cada dígito y liberar el cofre.
            </p>
          </div>
        </div>

        {/* 5-Digit Code Bar */}
        <div className="flex justify-center gap-2.5">
          {lockStages.map((st, idx) => {
            const solved = idx < openedCodes.length || isCompleted;
            return (
              <div
                key={st.title}
                className={`w-12 h-14 rounded-xl border-2 font-mono text-2xl font-bold flex items-center justify-center ${
                  solved
                    ? 'bg-emerald-600 border-emerald-800 text-white'
                    : idx === lockIdx
                    ? 'bg-amber-100 border-amber-600 text-amber-950'
                    : 'bg-stone-100 border-stone-300 text-stone-400'
                }`}
              >
                {solved ? (isCompleted ? st.target : openedCodes[idx]) : '?'}
              </div>
            );
          })}
        </div>

        {!allLocksOpen ? (
          <div className="max-w-lg mx-auto rounded-2xl border-2 border-stone-200 bg-white p-5 space-y-4 text-center">
            <div className="space-y-1">
              <div className="text-xs font-bold uppercase tracking-wide text-amber-800">
                {curLock.title}
              </div>
              <p className="text-sm sm:text-base font-bold text-stone-900">{curLock.question}</p>
            </div>
            <div className="flex items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => {
                  playTap();
                  setDial((d) => (d + 9) % 10);
                }}
                className="w-12 h-12 rounded-xl border border-stone-300 bg-stone-100 hover:bg-amber-100 font-bold text-xl cursor-pointer"
                aria-label="Disminuir dígito"
              >
                −
              </button>
              <div className="w-16 h-16 rounded-2xl bg-stone-900 text-amber-300 font-mono text-4xl font-bold flex items-center justify-center tabular-nums">
                {dial}
              </div>
              <button
                type="button"
                onClick={() => {
                  playTap();
                  setDial((d) => (d + 1) % 10);
                }}
                className="w-12 h-12 rounded-xl border border-stone-300 bg-stone-100 hover:bg-amber-100 font-bold text-xl cursor-pointer"
                aria-label="Aumentar dígito"
              >
                +
              </button>
            </div>
            <button
              type="button"
              onClick={tryUnlockStage}
              className="min-h-[46px] px-7 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
            >
              <KeyRound className="w-4 h-4" />
              <span>Abrir candado {lockIdx + 1}/5</span>
            </button>
          </div>
        ) : (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-center text-sm font-bold text-emerald-950 flex items-center justify-center gap-2">
            <LockOpen className="w-5 h-5 text-emerald-700" />
            ¡Los 5 candados están abiertos! Cofre del Tema {sceneNumber} desbloqueado.
          </div>
        )}

        {lockMsg && (
          <div
            className={`rounded-xl border p-3 text-center text-sm font-bold ${
              lockMsg.ok
                ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                : 'bg-amber-50 border-amber-200 text-amber-950'
            }`}
          >
            {lockMsg.text}
          </div>
        )}
      </div>
    );
  }

  /* ---------------- 4. SENTENCE BUILDER (5 FRASES) ---------------- */
  const displayBuilt = sbWonRound ? curSent.words : builtWords;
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
        <div className="space-y-1 flex-1">
          <div className="flex items-center justify-between gap-2 text-xs sm:text-sm font-bold text-sky-900">
            <span className="inline-flex items-center gap-1.5">
              <TextCursorInput className="w-4 h-4 shrink-0" />
              Frase {Math.min(sbIdx + 1, sentences.length)} de {sentences.length} · Aciertos: {sbScore}/5
            </span>
            {!sbAllDone && !sbWonRound && builtWords.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setBuiltWords([]);
                  setSentMsg(null);
                }}
                className="inline-flex items-center gap-1 text-xs font-bold text-sky-800 hover:underline cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reiniciar
              </button>
            )}
          </div>
          <p className="text-xs sm:text-sm text-stone-700">
            Ordena las fichas sueltas para construir cada una de las 5 oraciones del tema.
          </p>
        </div>
      </div>

      <div className="flex justify-center gap-2">
        {sentences.map((s, i) => (
          <div
            key={s.phrase.slice(0, 12) + i}
            className={`h-2 w-10 rounded-full ${
              i < sbIdx || isCompleted
                ? 'bg-emerald-600'
                : i === sbIdx
                ? 'bg-sky-600'
                : 'bg-stone-200'
            }`}
          />
        ))}
      </div>

      {!sbAllDone ? (
        <>
          <div className="min-h-[82px] rounded-2xl border-2 border-dashed border-sky-400 bg-[#FAF7F0] p-4 flex flex-wrap gap-2 items-center">
            {displayBuilt.length === 0 ? (
              <span className="text-xs sm:text-sm text-stone-400 italic">
                Pulsa las palabras de abajo para armar la oración aquí…
              </span>
            ) : (
              displayBuilt.map((w, idx) => (
                <span
                  key={`${w.id}-${idx}`}
                  className="px-3 py-1.5 rounded-xl bg-sky-700 text-white text-xs sm:text-sm font-bold shadow-xs"
                >
                  {w.text}
                </span>
              ))
            )}
          </div>

          {!sbWonRound ? (
            <div className="flex flex-wrap justify-center gap-2">
              {curSent.shuffled.map((tile) => {
                const used = builtWords.some((b) => b.id === tile.id);
                return (
                  <button
                    key={tile.id}
                    type="button"
                    disabled={used}
                    onClick={() => pickWordTile(tile)}
                    className="min-h-[44px] px-4 rounded-xl border-2 border-stone-300 bg-white hover:border-sky-600 hover:bg-sky-50 text-stone-900 text-xs sm:text-sm font-bold transition-colors cursor-pointer disabled:opacity-30"
                  >
                    {tile.text}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={advanceSentence}
                className="min-h-[44px] px-5 rounded-xl bg-stone-900 hover:bg-amber-700 text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
              >
                <span>
                  {sbIdx + 1 >= sentences.length
                    ? 'Finalizar las 5 frases'
                    : `Siguiente frase (${sbIdx + 2}/5)`}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-center text-sm font-bold text-emerald-950 flex items-center justify-center gap-2">
          <Sparkles className="w-5 h-5 text-emerald-700" />
          ¡Reconstruiste las 5 oraciones del Tema {sceneNumber}!
        </div>
      )}

      {sentMsg && (
        <div
          className={`rounded-xl border p-3 text-center text-sm font-bold ${
            sentMsg.ok
              ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
              : 'bg-amber-50 border-amber-200 text-amber-950'
          }`}
        >
          {sentMsg.text}
        </div>
      )}
    </div>
  );
};
