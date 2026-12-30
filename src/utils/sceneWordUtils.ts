import { StoryScene } from '../types/curriculum';

const STOPWORDS = new Set([
  'PARA', 'COMO', 'ENTRE', 'SOBRE', 'DESDE', 'HASTA', 'DONDE', 'CUANDO',
  'PORQUE', 'AUNQUE', 'SEGUN', 'TODO', 'TODOS', 'TODA', 'TODAS', 'ESTE',
  'ESTA', 'ESTOS', 'ESTAS', 'PERO', 'SINO', 'MUCHO', 'MUCHOS', 'MUCHA',
  'MUCHAS', 'POCO', 'OTRO', 'OTROS', 'OTRA', 'OTRAS', 'NUESTRO', 'NUESTRA',
  'NUESTROS', 'NUESTRAS', 'ELLOS', 'ELLAS', 'HACER', 'PUEDE', 'PUEDEN',
  'FUERON', 'ESTABA', 'HABIA', 'SIENDO', 'PARTE', 'FORMA', 'LUGAR', 'VIDA',
  'TIEMPO', 'TRAS', 'HACIA', 'CADA', 'SOLO', 'TAMBIEN', 'MIENTRAS', 'TANTO',
  'MUNDO', 'ALGUNOS', 'VARIOS', 'MISMO', 'MISMOS', 'GRAN', 'GRANDES',
  'PRIMER', 'PRIMERA', 'PRIMEROS', 'PRIMERAS', 'ANOS', 'SIGLO', 'TEMA',
  'ESCENA', 'CAPITULO', 'NUEVA', 'NUEVO', 'HISTORIA', 'MENOS', 'LUEGO',
  'ANTES', 'AHORA', 'ESTAN', 'TIENE', 'TIENEN', 'SIDO', 'PERMITIO',
  'MEDIO', 'BIEN', 'UNOS', 'UNAS', 'AQUI', 'ALLI', 'ELLO', 'ERAN', 'MUY',
  'SIN', 'CON', 'SUS', 'DEL', 'LAS', 'LOS', 'UNA', 'UNO', 'POR', 'QUE',
  'MAS', 'FUE', 'SON', 'HAY', 'ERA', 'SER', 'VER', 'DOS', 'TRES', 'CUATRO',
  'CINCO', 'OCHOS', 'OCHO', 'SEIS', 'SIETE', 'NUEVE', 'DIEZ',
]);

/** Varied Ecuadorian Social Studies vocabulary used ONLY as round-unique distractors. */
export const ECUADOR_DISTRACTOR_BANK: string[] = [
  'Spondylus', 'Cotopaxi', 'Chorrera', 'Machalilla', 'Tomebamba', 'Chasqui',
  'Quipu', 'Ingapirca', 'Marimba', 'Puyango', 'Galápagos', 'Valdivia',
  'Manglar', 'Glaciar', 'Cacao', 'Yuca', 'Diabluma', 'Páramo',
  'Metate', 'Camellón', 'Conuco', 'Milpa', 'Terraza', 'Tianguez',
  'Cacique', 'Llacta', 'Mitmaj', 'Tambo', 'Caranqui', 'Callo',
  'Cimarrones', 'Remesas', 'Montubio', 'Acuífero', 'Kioto', 'Ozono',
  'Dengue', 'Malaria', 'Chagas', 'Pastaza', 'Santiago', 'Napo',
  'Telar', 'Alpaca', 'Algodón', 'Cabuya', 'Cerámica', 'Bruñido',
  'Pukara', 'Balsa', 'Trueque', 'Excedente', 'Silueta', 'Volcán',
  'Ceniza', 'Mochila', 'Cuenca', 'Litoral', 'Sierra', 'Oriente',
  'Condor', 'Tortuga', 'Iguana', 'Tiburón', 'Guayusa', 'Maíz',
  'Frejol', 'Zapallo', 'Mandioca', 'Quinoa', 'Papas', 'Banano',
];

export function normalizeLetters(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z]/g, '');
}

export function stableHash(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

export function deterministicShuffle<T>(arr: T[], seed: string): T[] {
  const out = [...arr];
  let s = stableHash(seed) || 1;
  for (let i = out.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const j = s % (i + 1);
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}

export interface SceneKeyword {
  word: string; // normalized A-Z uppercase, len 4..9
  display: string; // original word nicely capitalized
  clue: string;
}

function maskWordInSentence(sentence: string, rawToken: string): string {
  const escaped = rawToken.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const masked = sentence.replace(new RegExp(`\\b${escaped}\\b`, 'gi'), '_____');
  return masked.length > 155 ? masked.slice(0, 152) + '…' : masked;
}

export function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 12);
}

export function splitLeadSentence(text: string): string {
  return splitSentences(text)[0] ?? text.trim().slice(0, 145);
}

export function splitSecondSentence(text: string): string {
  const all = splitSentences(text);
  return all[1] ?? all[0] ?? text.trim().slice(0, 145);
}

/**
 * Extracts `count` distinct, domain-accurate Spanish keywords from a StoryScene.
 * Pass `offset` so different game engines pull non-identical subsets!
 */
export function extractSceneKeywords(
  scene: StoryScene,
  count = 5,
  siblings: StoryScene[] = [],
  maxLen = 8,
  offset = 0
): SceneKeyword[] {
  const seen = new Set<string>();
  const allCandidates: SceneKeyword[] = [];

  const pushCandidate = (rawToken: string, clue: string, localMax = maxLen) => {
    const cleaned = rawToken.replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑüÜ]/g, '');
    const norm = normalizeLetters(cleaned);
    if (norm.length < 4 || norm.length > localMax) return;
    if (STOPWORDS.has(norm) || seen.has(norm)) return;
    seen.add(norm);
    allCandidates.push({
      word: norm,
      display: cleaned.charAt(0).toUpperCase() + cleaned.slice(1).toLowerCase(),
      clue,
    });
  };

  const scanScene = (target: StoryScene, prefixNote = '') => {
    for (const term of target.glossaryTerms) {
      for (const p of term.split(/\s+/)) {
        pushCandidate(
          p,
          `${prefixNote}Palabra del glosario en "${target.title}": ${term}`,
          Math.max(maxLen, 10)
        );
      }
    }
    for (const token of target.title.split(/\s+/)) {
      const cleanTok = token.replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑüÜ]/g, '');
      pushCandidate(
        token,
        `${prefixNote}Aparece en el título: "${maskWordInSentence(target.title, cleanTok)}"`
      );
    }
    for (const concept of target.keyConcepts) {
      for (const token of concept.split(/\s+/)) {
        const cleanTok = token.replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑüÜ]/g, '');
        pushCandidate(token, `${prefixNote}${maskWordInSentence(concept, cleanTok)}`);
      }
    }
    for (const sent of splitSentences(target.narration)) {
      for (const token of sent.split(/\s+/)) {
        const cleanTok = token.replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑüÜ]/g, '');
        pushCandidate(token, `${prefixNote}${maskWordInSentence(sent, cleanTok)}`);
      }
    }
    for (const sent of splitSentences(`${target.characterLine} ${target.artworkCaption}`)) {
      for (const token of sent.split(/\s+/)) {
        const cleanTok = token.replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑüÜ]/g, '');
        pushCandidate(token, `${prefixNote}${maskWordInSentence(sent, cleanTok)}`);
      }
    }
  };

  scanScene(scene);

  if (allCandidates.length < count + offset) {
    for (const sib of siblings) {
      if (sib.id === scene.id) continue;
      scanScene(sib, '(Mismo capítulo) ');
      if (allCandidates.length >= count + offset + 4) break;
    }
  }

  // Rotate cleanly by offset so each mini-game pulls a different slice of real scene words!
  const rotated =
    allCandidates.length > 0
      ? allCandidates.slice(offset % allCandidates.length).concat(
          allCandidates.slice(0, offset % allCandidates.length)
        )
      : [];

  const fallbacks: [string, string][] = [
    ['ANDES', 'Cordillera que atraviesa el Ecuador de norte a sur.'],
    ['SELVA', 'Ecosistema verde y lluvioso de la región Amazónica.'],
    ['COSTA', 'Región ecuatoriana bañada por el océano Pacífico.'],
    ['TIERRA', 'Suelo fértil que sostiene cultivos y comunidades.'],
    ['CULTURA', 'Tradiciones, saberes y costumbres de un pueblo.'],
  ];
  for (const [w, clue] of fallbacks) {
    if (rotated.length >= count) break;
    if (!seen.has(w)) {
      seen.add(w);
      rotated.push({ word: w, display: w.charAt(0) + w.slice(1).toLowerCase(), clue });
    }
  }

  return rotated.slice(0, count);
}

/**
 * Returns `count` guaranteed-distinct distractor words that do NOT overlap with `excludeWords`,
 * pulling from the global Ecuador vocabulary bank rotated by `seed` so every round feels fresh.
 */
export function pickDistinctDistractors(
  excludeWords: string[],
  extraPool: string[],
  count: number,
  seed: string
): string[] {
  const forbidden = new Set(excludeWords.map((w) => normalizeLetters(w)));
  const candidates: string[] = [];
  const seen = new Set<string>();

  const combined = deterministicShuffle(
    [...extraPool, ...ECUADOR_DISTRACTOR_BANK],
    seed
  );

  for (const raw of combined) {
    const norm = normalizeLetters(raw);
    if (!norm || forbidden.has(norm) || seen.has(norm)) continue;
    seen.add(norm);
    candidates.push(raw);
    if (candidates.length >= count) break;
  }

  return candidates;
}

export function extractSceneStatements(
  scene: StoryScene,
  count = 5,
  siblings: StoryScene[] = []
): string[] {
  const pool: string[] = [];
  const push = (raw: string) => {
    const clean = raw.replace(/[«»"]/g, '').trim();
    if (clean.length < 18) return;
    if (pool.some((p) => p.toLowerCase() === clean.toLowerCase())) return;
    pool.push(clean);
  };

  push(scene.characterLine);
  for (const s of splitSentences(scene.narration)) push(s);
  for (const c of scene.keyConcepts) push(c);
  if (scene.artworkCaption) push(scene.artworkCaption);

  for (const sib of siblings) {
    if (pool.length >= count) break;
    if (sib.id === scene.id) continue;
    for (const c of sib.keyConcepts) {
      push(c);
      if (pool.length >= count) break;
    }
  }

  return pool.slice(0, count);
}

export function buildMiniWordSearch(
  words: string[],
  size = 8,
  seed = 'ws'
): {
  grid: string[][];
  placed: { word: string; cells: [number, number][] }[];
} {
  const grid: string[][] = Array.from({ length: size }, () => Array(size).fill(''));
  const placed: { word: string; cells: [number, number][] }[] = [];
  const validWords = words
    .map((w) => normalizeLetters(w).slice(0, size))
    .filter((w, i, arr) => w.length >= 3 && arr.indexOf(w) === i);

  let s = stableHash(seed) || 7;
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };

  for (let wi = 0; wi < validWords.length; wi++) {
    const word = validWords[wi];
    const dirs: [number, number][] =
      wi % 3 === 0
        ? [
            [0, 1],
            [1, 0],
            [1, 1],
          ]
        : wi % 3 === 1
        ? [
            [1, 0],
            [0, 1],
            [1, 1],
          ]
        : [
            [1, 1],
            [0, 1],
            [1, 0],
          ];

    let ok = false;
    for (let attempt = 0; attempt < 160 && !ok; attempt++) {
      const [dr, dc] = dirs[attempt % dirs.length];
      const maxR = dr === 0 ? size - 1 : size - word.length;
      const maxC = dc === 0 ? size - 1 : size - word.length;
      if (maxR < 0 || maxC < 0) continue;
      const r0 = Math.floor(rand() * (maxR + 1));
      const c0 = Math.floor(rand() * (maxC + 1));

      let fits = true;
      const cells: [number, number][] = [];
      for (let k = 0; k < word.length; k++) {
        const r = r0 + dr * k;
        const c = c0 + dc * k;
        const cur = grid[r][c];
        if (cur !== '' && cur !== word[k]) {
          fits = false;
          break;
        }
        cells.push([r, c]);
      }

      if (fits) {
        for (let k = 0; k < word.length; k++) {
          const [r, c] = cells[k];
          grid[r][c] = word[k];
        }
        placed.push({ word, cells });
        ok = true;
      }
    }
  }

  const alphabet = 'ABCDEILMNOPRSTU';
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (!grid[r][c]) {
        grid[r][c] = alphabet[Math.floor(rand() * alphabet.length)];
      }
    }
  }

  return { grid, placed };
}
