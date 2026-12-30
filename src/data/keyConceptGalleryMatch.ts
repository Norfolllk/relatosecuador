import { GALLERY_BLOCKS_BY_STORY } from './chapterGalleries';
import { ChapterGalleryItem } from './unit5Galleries';
import { QuadIndex } from '../utils/quadGallerySlicer';

export interface ConceptGalleryMatch {
  quadSrc: string;
  quadrant: QuadIndex;
  title: string;
  caption: string;
  score: number;
}

const MIN_MATCH_SCORE = 2;

const STOPWORDS = new Set([
  'para', 'como', 'sobre', 'entre', 'desde', 'hasta', 'hacia', 'donde', 'cuando',
  'porque', 'pero', 'sino', 'solo', 'todo', 'toda', 'todos', 'todas', 'otro', 'otra',
  'otros', 'otras', 'este', 'esta', 'estos', 'estas', 'unos', 'unas', 'aqui', 'alli',
  'cada', 'gran', 'gran', 'muy', 'mas', 'sin', 'con', 'por', 'del', 'las', 'los', 'una',
  'uno', 'que', 'sus', 'fue', 'son', 'era', 'han', 'hay', 'ser', 'tiene', 'tienen',
  'hacen', 'hacia', 'tipo', 'tipos', 'zona', 'zonas', 'anos', 'ano', 'siglo', 'parte',
  'forma', 'vida', 'uso', 'nivel', 'lugar', 'mucho', 'mucha', 'poco', 'poca', 'mayor',
  'menor', 'gran', 'grandes', 'primero', 'primera', 'primer', 'segunda', 'segundo',
  'mientras', 'tanto', 'mundo', 'ecuador', 'ecuatoriano', 'ecuatoriana', 'pais',
  'sistema', 'sistemas', 'muestra', 'mostro', 'perdio', 'crear', 'usaban', 'permitio',
  'ayuda', 'clave', 'propios', 'propias', 'misma', 'mismo', 'junto', 'traves',
]);

const SHORT_DOMAIN_TERMS = new Set([
  'co2', 'ch4', 'pea', 'oso', 'mar', 'rio', 'sol', 'aji', 'sal', 'luz', 'red', 'ley',
  '500', '9000', '1525', '1533', '1800', '1500', '1998', '2011', '3500', 'inec', 'nrdc',
]);

function normalizeText(raw: string): string {
  return raw
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/co₂/g, 'co2')
    .replace(/ch₄/g, 'ch4')
    .replace(/[^a-z0-9\s]/g, ' ');
}

function tokenize(raw: string): string[] {
  const words = normalizeText(raw).split(/\s+/).filter(Boolean);
  const out: string[] = [];
  for (const w of words) {
    if (SHORT_DOMAIN_TERMS.has(w)) {
      out.push(w);
    } else if (w.length >= 4 && !STOPWORDS.has(w)) {
      out.push(w);
    }
  }
  return Array.from(new Set(out));
}

function scoreItem(conceptTokens: string[], item: ChapterGalleryItem): number {
  if (conceptTokens.length === 0) return 0;
  const titleTokens = new Set(tokenize(item.title));
  const captionTokens = new Set(tokenize(item.caption));
  const detailTokens = new Set(tokenize(item.detail ?? ''));

  const titleList = Array.from(titleTokens);
  const captionList = Array.from(captionTokens);
  const detailList = Array.from(detailTokens);

  let score = 0;
  for (const tok of conceptTokens) {
    const stem = tok.length >= 5 ? tok.slice(0, 5) : tok;
    if (titleTokens.has(tok)) {
      score += 4;
    } else if (stem.length >= 5 && titleList.some((w) => w.startsWith(stem))) {
      score += 3;
    } else if (captionTokens.has(tok)) {
      score += 2;
    } else if (stem.length >= 5 && captionList.some((w) => w.startsWith(stem))) {
      score += 1.5;
    } else if (detailTokens.has(tok)) {
      score += 1;
    } else if (stem.length >= 5 && detailList.some((w) => w.startsWith(stem))) {
      score += 0.75;
    }
  }
  return score;
}

/**
 * Matches each key concept in a scene to the best semantically related existing
 * gallery watercolor panel from that exact same scene. Returns null when no panel
 * has genuine topical overlap so the concept remains in the simple fallback style.
 */
export function resolveSceneConceptGalleryMatches(
  storyId: string,
  sceneIndex: number,
  concepts: string[],
  skipIndices?: ReadonlySet<number>
): Array<ConceptGalleryMatch | null> {
  const blocks = GALLERY_BLOCKS_BY_STORY[storyId];
  if (!blocks || blocks.length === 0) {
    return concepts.map(() => null);
  }
  const sorted = [...blocks].sort((a, b) => a.themeOrder - b.themeOrder);
  const block = sorted[sceneIndex];
  if (!block || !block.items || block.items.length === 0) {
    return concepts.map(() => null);
  }

  const usedQuadrants = new Set<number>();

  return concepts.map((conceptText, idx) => {
    if (skipIndices?.has(idx)) {
      return null;
    }
    const tokens = tokenize(conceptText);
    const ranked = block.items
      .map((item) => ({
        item,
        score: scoreItem(tokens, item),
      }))
      .sort((a, b) => b.score - a.score);

    // Only use an unused quadrant with genuine relevance so two concepts never repeat the same image
    const picked = ranked.find(
      (r) => r.score >= MIN_MATCH_SCORE && !usedQuadrants.has(r.item.quadrant)
    );

    if (!picked) {
      return null;
    }

    usedQuadrants.add(picked.item.quadrant);
    return {
      quadSrc: picked.item.quadSrc,
      quadrant: picked.item.quadrant,
      title: picked.item.title,
      caption: picked.item.caption,
      score: picked.score,
    };
  });
}
