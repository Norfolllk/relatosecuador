import { CHAPTER_GALLERIES } from '../data/chapterGalleries';
import { ChapterGalleryItem } from '../data/unit5Galleries';
import { VideoShotOverride } from '../types/studio';
import { NomadSpriteBank } from '../components/nomadAnimationActors';
import { drawAnimatedSceneOverlay } from './animatedShotActors';
import { sliceQuadImage } from './quadGallerySlicer';

/**
 * Brand-new dedicated wide 16:9 watercolor stage plates generated specifically
 * for individual video shots (NOT taken from the chapter gallery).
 */
export const DEDICATED_SHOT_STAGE_OVERRIDES: Record<string, Partial<Record<number, string>>> = {
  'u3-agri-1': {
    1: '/src/assets/images/stage_agri1_p2_1798088807140.jpg',
    2: '/src/assets/images/stage_agri1_p3_1798088807557.jpg',
    3: '/src/assets/images/stage_agri1_p4_1798088808791.jpg',
  },
  'u3-agri-2': {
    1: '/src/assets/images/stage_agri2_p2_1798088808974.jpg',
    2: '/src/assets/images/stage_agri2_p3_1798088809514.jpg',
    3: '/src/assets/images/stage_agri2_p4_1798088810390.jpg',
  },
  'u3-agri-3': {
    1: '/src/assets/images/stage_agri3_p2_1798089479901.jpg',
    2: '/src/assets/images/stage_agri3_p3_1798089480414.jpg',
    3: '/src/assets/images/stage_agri3_p4_1798089482029.jpg',
  },
  'u3-agri-4': {
    1: '/src/assets/images/stage_agri4_p2_1798089480643.jpg',
    2: '/src/assets/images/stage_agri4_p3_1798089481768.jpg',
    3: '/src/assets/images/stage_agri4_p4_1798089481495.jpg',
  },
  'u3-agri-5': {
    1: '/src/assets/images/stage_agri5_p2_1798099311396.jpg',
    2: '/src/assets/images/stage_agri5_p3_1798099312276.jpg',
    3: '/src/assets/images/stage_agri5_p4_1798099313887.jpg',
  },
  'u3-trans-1': {
    1: '/src/assets/images/stage_trans1_p2_1798099314297.jpg',
    2: '/src/assets/images/stage_trans1_p3_1798099315357.jpg',
    3: '/src/assets/images/stage_trans1_p4_1798099314753.jpg',
  },
  'u3-trans-2': {
    1: '/src/assets/images/stage_trans2_p2_1798100085594.jpg',
    2: '/src/assets/images/stage_trans2_p3_1798100086350.jpg',
    3: '/src/assets/images/stage_trans2_p4_1798100086172.jpg',
  },
  'u3-trans-3': {
    1: '/src/assets/images/stage_trans3_p2_1798100087014.jpg',
    2: '/src/assets/images/stage_trans3_p3_1798100088830.jpg',
    3: '/src/assets/images/stage_trans3_p4_1798100089604.jpg',
  },
  'u3-trans-4': {
    1: '/src/assets/images/stage_trans4_p2_1798101300369.jpg',
    2: '/src/assets/images/stage_trans4_p3_1798101301429.jpg',
    3: '/src/assets/images/stage_trans4_p4_1798101301747.jpg',
  },
  'u3-trans-5': {
    1: '/src/assets/images/stage_trans5_p2_1798101302799.jpg',
    2: '/src/assets/images/stage_trans5_p3_1798101302757.jpg',
    3: '/src/assets/images/stage_trans5_p4_1798101304903.jpg',
  },
  'u3-amaz-1': {
    1: '/src/assets/images/stage_amaz1_p2_1798102123925.jpg',
    2: '/src/assets/images/stage_amaz1_p3_1798102124523.jpg',
    3: '/src/assets/images/stage_amaz1_p4_1798102125260.jpg',
  },
  'u3-amaz-2': {
    1: '/src/assets/images/stage_amaz2_p2_1798102127167.jpg',
    2: '/src/assets/images/stage_amaz2_p3_1798102126983.jpg',
    3: '/src/assets/images/stage_amaz2_p4_1798102128452.jpg',
  },
  'u3-amaz-3': {
    1: '/src/assets/images/stage_amaz3_p2_1798102371815.jpg',
    2: '/src/assets/images/stage_amaz3_p3_1798102373563.jpg',
    3: '/src/assets/images/stage_amaz3_p4_1798102374098.jpg',
  },
  'u3-amaz-4': {
    1: '/src/assets/images/stage_amaz4_p2_1798102374321.jpg',
    2: '/src/assets/images/stage_amaz4_p3_1798102375550.jpg',
    3: '/src/assets/images/stage_amaz4_p4_1798102375731.jpg',
  },
  'u3-amaz-5': {
    1: '/src/assets/images/stage_amaz5_p2_1798103139154.jpg',
    2: '/src/assets/images/stage_amaz5_p3_1798103139699.jpg',
    3: '/src/assets/images/stage_amaz5_p4_1798103140349.jpg',
  },
  'u3-gal-1': {
    1: '/src/assets/images/stage_gal1_p2_1798103141979.jpg',
    2: '/src/assets/images/stage_gal1_p3_1798103143012.jpg',
    3: '/src/assets/images/stage_gal1_p4_1798103147170.jpg',
  },
  'u3-gal-2': {
    1: '/src/assets/images/stage_gal2_p2_1798104797002.jpg',
    2: '/src/assets/images/stage_gal2_p3_1798104797286.jpg',
    3: '/src/assets/images/stage_gal2_p4_1798104798000.jpg',
  },
  'u3-gal-3': {
    1: '/src/assets/images/stage_gal3_p2_1798104798731.jpg',
    2: '/src/assets/images/stage_gal3_p3_1798104798941.jpg',
    3: '/src/assets/images/stage_gal3_p4_1798104799144.jpg',
  },
  'u3-gal-4': {
    1: '/src/assets/images/stage_gal4_p2_1798105127997.jpg',
    2: '/src/assets/images/stage_gal4_p3_1798105128424.jpg',
    3: '/src/assets/images/stage_gal4_p4_1798105129389.jpg',
  },
  'u3-gal-5': {
    1: '/src/assets/images/stage_gal5_p2_1798105131024.jpg',
    2: '/src/assets/images/stage_gal5_p3_1798105132300.jpg',
    3: '/src/assets/images/stage_gal5_p4_1798105131643.jpg',
  },
  'u3-area-1': {
    1: '/src/assets/images/stage_area1_p2_1798105366068.jpg',
    2: '/src/assets/images/stage_area1_p3_1798105366262.jpg',
    3: '/src/assets/images/stage_area1_p4_1798105367192.jpg',
  },
  'u3-area-2': {
    1: '/src/assets/images/stage_area2_p2_1798105367670.jpg',
    2: '/src/assets/images/stage_area2_p3_1798105368326.jpg',
    3: '/src/assets/images/stage_area2_p4_1798105368265.jpg',
  },
  'u3-area-3': {
    1: '/src/assets/images/stage_area3_p2_1798105486397.jpg',
    2: '/src/assets/images/stage_area3_p3_1798105486571.jpg',
    3: '/src/assets/images/stage_area3_p4_1798105489775.jpg',
  },
  'u3-area-4': {
    1: '/src/assets/images/stage_area4_p2_1798105487873.jpg',
    2: '/src/assets/images/stage_area4_p3_1798105488782.jpg',
    3: '/src/assets/images/stage_area4_p4_1798105489828.jpg',
  },
  'u3-area-5': {
    1: '/src/assets/images/stage_area5_p2_1798105755390.jpg',
    2: '/src/assets/images/stage_area5_p3_1798105756894.jpg',
    3: '/src/assets/images/stage_area5_p4_1798105756908.jpg',
  },
  // === UNIDAD 4 · HISTORIA 1: REAL ALTO Y LAS CONCHAS VIAJERAS ===
  'u4-nom-1': {
    1: '/src/assets/images/stage_u4_nom1_p2_1798202727150.jpg',
    2: '/src/assets/images/stage_u4_nom1_p3_1798202727726.jpg',
    3: '/src/assets/images/stage_u4_nom1_p4_1798202728152.jpg',
  },
  'u4-nom-2': {
    1: '/src/assets/images/stage_u4_nom2_p2_1798202728987.jpg',
    2: '/src/assets/images/stage_u4_nom2_p3_1798202730017.jpg',
    3: '/src/assets/images/stage_u4_nom2_p4_1798202729768.jpg',
  },
};

export interface ShotDescriptor {
  label: string;
  narration: string;
}

export interface ResolvedShotMedia {
  /** URLs aligned to shot indices 0..N-1 (each unique when gallery panels exist). */
  urls: string[];
  /** Loaded HTMLImageElements aligned to shot indices 0..N-1. */
  images: (HTMLImageElement | null)[];
  /** Optional captions from matched gallery panels aligned to shot indices. */
  titles: string[];
}

const SPANISH_STOPWORDS = new Set([
  'para', 'como', 'pero', 'sobre', 'entre', 'hasta', 'desde', 'donde', 'cuando', 'quien',
  'este', 'esta', 'estos', 'estas', 'unos', 'unas', 'todo', 'toda', 'todos', 'todas',
  'otro', 'otra', 'otros', 'otras', 'mucho', 'mucha', 'solo', 'tambien', 'mas', 'menos',
  'muy', 'sin', 'con', 'por', 'que', 'los', 'las', 'del', 'una', 'uno', 'sus', 'son',
  'fue', 'era', 'hay', 'van', 'ver', 'plano', 'escena', 'tema', 'ecuador', 'parte',
  'gran', 'gran', 'cada', 'aqui', 'ella', 'ellos', 'ellas', 'nuestro', 'nuestra', 'pais',
  'region', 'pueblo', 'pueblos', 'vida', 'zona', 'zonas', 'anos', 'ano', 'hacer', 'forma',
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !SPANISH_STOPWORDS.has(w));
}

function similarityScore(shotTokens: string[], panelTokens: string[]): number {
  if (shotTokens.length === 0 || panelTokens.length === 0) return 0;
  const panelSet = new Set(panelTokens);
  let score = 0;
  for (const tk of shotTokens) {
    if (panelSet.has(tk)) {
      score += 3;
      continue;
    }
    const stem = tk.length >= 5 ? tk.slice(0, 5) : tk;
    for (const p of panelTokens) {
      if (p.length >= 4 && stem.length >= 4 && (p.startsWith(stem) || tk.startsWith(p.slice(0, 5)))) {
        score += 1.5;
        break;
      }
    }
  }
  return score;
}

const sceneItemsCache = new Map<string, ChapterGalleryItem[]>();

export function getGalleryItemsForScene(sceneId: string): ChapterGalleryItem[] {
  const cached = sceneItemsCache.get(sceneId);
  if (cached) return cached;

  const matches: ChapterGalleryItem[] = [];
  for (const cfg of Object.values(CHAPTER_GALLERIES)) {
    if (!cfg) continue;
    for (const item of cfg.allItems) {
      if (item.relatedSceneIds.includes(sceneId)) {
        matches.push(item);
      }
    }
  }

  // Fallback: match by storyId if needed, returning empty when none exist
  matches.sort((a, b) => a.quadrant - b.quadrant);
  sceneItemsCache.set(sceneId, matches);
  return matches;
}

/**
 * Matches each shot (Plano 1..N) to the best-fitting DISTINCT gallery panel
 * based on shared narration/explanation keywords.
 */
export function matchPanelsToShots(
  shots: ShotDescriptor[],
  panels: ChapterGalleryItem[]
): (ChapterGalleryItem | null)[] {
  if (panels.length === 0 || shots.length === 0) {
    return shots.map(() => null);
  }

  const shotToks = shots.map((s) => tokenize(`${s.label} ${s.narration}`));
  const panelToks = panels.map((p) => tokenize(`${p.title} ${p.caption} ${p.detail}`));

  // For 4 shots and 4 panels, evaluate all 24 permutations for the globally optimal distinct match
  if (shots.length <= 4 && panels.length <= 6 && panels.length >= shots.length) {
    const used = new Array<boolean>(panels.length).fill(false);
    let bestScore = -1;
    let bestAssign: number[] = [];
    const current: number[] = [];

    const search = (shotIdx: number, acc: number) => {
      if (shotIdx === shots.length) {
        if (acc > bestScore) {
          bestScore = acc;
          bestAssign = current.slice();
        }
        return;
      }
      for (let pIdx = 0; pIdx < panels.length; pIdx++) {
        if (used[pIdx]) continue;
        used[pIdx] = true;
        current.push(pIdx);
        // Tiny tie-breaker preserving original order when scores match
        const orderBonus = pIdx === shotIdx ? 0.05 : 0;
        search(shotIdx + 1, acc + similarityScore(shotToks[shotIdx], panelToks[pIdx]) + orderBonus);
        current.pop();
        used[pIdx] = false;
      }
    };

    search(0, 0);
    return bestAssign.map((idx) => panels[idx] ?? null);
  }

  // Greedy distinct assignment for larger sets
  const used = new Set<number>();
  return shots.map((_, sIdx) => {
    let bestIdx = -1;
    let bestVal = -1;
    for (let pIdx = 0; pIdx < panels.length; pIdx++) {
      if (used.has(pIdx)) continue;
      const val =
        similarityScore(shotToks[sIdx], panelToks[pIdx]) + (pIdx === sIdx ? 0.05 : 0);
      if (val > bestVal) {
        bestVal = val;
        bestIdx = pIdx;
      }
    }
    if (bestIdx >= 0) {
      used.add(bestIdx);
      return panels[bestIdx];
    }
    return panels[sIdx % panels.length] ?? null;
  });
}

function loadHtmlImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (!src) {
      resolve(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/**
 * Resolves and preloads one distinct full-color image per video shot (Plano 1..N)
 * matching each shot's narration/explanation. Respects custom developer overrides.
 */
export async function loadSceneShotMedia(
  sceneId: string,
  shots: ShotDescriptor[],
  fallbackSrc: string,
  overrideShots?: VideoShotOverride[],
  keepFirstShotStage = false
): Promise<ResolvedShotMedia> {
  const panels = getGalleryItemsForScene(sceneId);
  const assigned = matchPanelsToShots(shots, panels);

  // Slice every distinct quad source referenced by the assigned panels in parallel
  const uniqueQuadSrcs = Array.from(
    new Set(assigned.filter((p): p is ChapterGalleryItem => Boolean(p)).map((p) => p.quadSrc))
  );
  const slicedMap = new Map<string, [string, string, string, string]>();

  await Promise.all(
    uniqueQuadSrcs.map(async (qSrc) => {
      try {
        const sliced = await sliceQuadImage(qSrc);
        slicedMap.set(qSrc, sliced);
      } catch {
        // Fallback image will be used if slicing fails
      }
    })
  );

  const urls: string[] = shots.map((_, idx) => {
    const customUrl = overrideShots?.[idx]?.imageSrc?.trim();
    if (customUrl) return customUrl;
    const dedicated = DEDICATED_SHOT_STAGE_OVERRIDES[sceneId]?.[idx];
    if (dedicated) return dedicated;
    if (keepFirstShotStage && idx === 0) return fallbackSrc;
    const panel = assigned[idx];
    if (panel) {
      const sliced = slicedMap.get(panel.quadSrc)?.[panel.quadrant];
      if (sliced) return sliced;
    }
    return fallbackSrc;
  });

  const titles: string[] = shots.map((shot, idx) =>
    DEDICATED_SHOT_STAGE_OVERRIDES[sceneId]?.[idx]
      ? shot.label
      : assigned[idx]?.title ?? shot.label
  );

  const images = await Promise.all(urls.map((u) => loadHtmlImage(u)));
  return { urls, images, titles };
}

/**
 * Draws an HTMLImageElement cover-fitted to (W x H) with STATIC no-zoom framing (scale locked to 1.0).
 */
export function drawShotImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  W: number,
  H: number,
  _scale = 1,
  _focusX = 0.5,
  _focusY = 0.5,
  alpha = 1
) {
  const imgRatio = (img.naturalWidth || W) / Math.max(1, img.naturalHeight || H);
  const canvasRatio = W / H;
  const drawW = imgRatio >= canvasRatio ? H * imgRatio : W;
  const drawH = imgRatio >= canvasRatio ? H : W / imgRatio;
  const dx = (W - drawW) * 0.5;
  const dy = (H - drawH) * 0.5;

  ctx.save();
  if (alpha < 1) ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.drawImage(img, dx, dy, drawW, drawH);
  ctx.restore();
}

/**
 * Draws a static full-bleed shot stage plate with living animated people, wildlife,
 * campfires, water currents, mist, and ambient motion — zero zoom or panning crop.
 */
export function drawUnit3ShotPanel(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  W: number,
  H: number,
  _scale: number,
  _focusX: number,
  _focusY: number,
  alpha: number,
  lifeSec: number,
  ambientKind: 'jungle' | 'ocean' | 'highlands',
  sceneId = '',
  shotId = 0,
  bank: NomadSpriteBank | null = null,
  simSec = 0,
  hintText = ''
) {
  if (alpha <= 0.005) return;
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));

  ctx.fillStyle = '#1C1611';
  ctx.fillRect(0, 0, W, H);

  drawShotImageCover(ctx, img, W, H, 1, 0.5, 0.5, 1);

  if (sceneId) {
    drawAnimatedSceneOverlay(
      ctx,
      W,
      H,
      bank,
      sceneId,
      shotId,
      ambientKind,
      lifeSec,
      simSec,
      hintText
    );
  }

  ctx.restore();
}
