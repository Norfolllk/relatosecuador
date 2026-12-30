import {
  AGRI_SHEET_A_CELLS,
  AGRI_SHEET_B_CELLS,
  drawAnimatedCampfire,
  drawAnimatedDeer,
  drawIllustratedPuppet,
  extractSpritesFromSheet,
  NOMAD_SHEET_CELLS,
  NomadSpriteBank,
  SpriteActorPose,
  TRANS_SHEET_CELLS,
  U3_EXTRA_SHEET_CELLS,
  U3_REST_SHEET_CELLS,
} from '../components/nomadAnimationActors';
import {
  drawOceanFoamWaves,
  drawWatercolorCondor,
  drawWatercolorFish,
  drawWatercolorMacaw,
  drawWatercolorPelican,
} from '../components/unit3WildlifeActors';
import { VideoAmbientKind } from '../types/studio';

const SHEET_SRCS = {
  nomad: '/src/assets/images/nomadas_personajes_hoja_1797502340172.jpg',
  agriA: '/src/assets/images/u3_agri_personajes_a_1797502781214.jpg',
  agriB: '/src/assets/images/u3_agri_personajes_b_1797502781698.jpg',
  trans: '/src/assets/images/u3_trans_personajes_hoja_1797503114127.jpg',
  rest: '/src/assets/images/u3_rest_sprites_1797503541078.jpg',
  extra: '/src/assets/images/u3_actors_extra_1797503964020.jpg',
} as const;

let cachedBank: NomadSpriteBank | null = null;
let inflightBank: Promise<NomadSpriteBank> | null = null;

function loadImageSafe(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export function getSharedSpriteBank(): Promise<NomadSpriteBank> {
  if (cachedBank) return Promise.resolve(cachedBank);
  if (inflightBank) return inflightBank;

  inflightBank = Promise.all([
    loadImageSafe(SHEET_SRCS.nomad),
    loadImageSafe(SHEET_SRCS.agriA),
    loadImageSafe(SHEET_SRCS.agriB),
    loadImageSafe(SHEET_SRCS.trans),
    loadImageSafe(SHEET_SRCS.rest),
    loadImageSafe(SHEET_SRCS.extra),
  ]).then(([nomad, agriA, agriB, trans, rest, extra]) => {
    const merged: NomadSpriteBank = {};
    if (nomad) Object.assign(merged, extractSpritesFromSheet(nomad, NOMAD_SHEET_CELLS));
    if (agriA) Object.assign(merged, extractSpritesFromSheet(agriA, AGRI_SHEET_A_CELLS));
    if (agriB) Object.assign(merged, extractSpritesFromSheet(agriB, AGRI_SHEET_B_CELLS));
    if (trans) Object.assign(merged, extractSpritesFromSheet(trans, TRANS_SHEET_CELLS));
    if (rest) Object.assign(merged, extractSpritesFromSheet(rest, U3_REST_SHEET_CELLS));
    if (extra) Object.assign(merged, extractSpritesFromSheet(extra, U3_EXTRA_SHEET_CELLS));
    cachedBank = merged;
    return merged;
  });

  return inflightBank;
}

export function getCachedSpriteBank(): NomadSpriteBank | null {
  return cachedBank;
}

/** Draw subtle soaring birds in the sky band without altering camera framing. */
function drawSkyBirds(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  lifeSec: number,
  count: number,
  maxYRatio: number
) {
  ctx.save();
  ctx.strokeStyle = 'rgba(46, 33, 22, 0.5)';
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  for (let b = 0; b < count; b++) {
    const p = (lifeSec * (0.042 + b * 0.008) + b * 0.27) % 1;
    const bx = (0.05 + p * 0.9) * W;
    const by = H * (0.1 + (b % 3) * (maxYRatio / 3.5)) + Math.sin(lifeSec * 1.4 + b * 1.9) * 7;
    const flap = Math.sin(lifeSec * 5.2 + b * 1.4) * 5;
    ctx.beginPath();
    ctx.moveTo(bx - 9, by + flap);
    ctx.quadraticCurveTo(bx - 4, by - 4, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 4, bx + 9, by + flap);
    ctx.stroke();
  }
  ctx.restore();
}

/** Draw shimmering moving water glints inside a normalized rectangle. */
function drawStreamGlints(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  lifeSec: number,
  uStart: number,
  uSpan: number,
  vStart: number,
  vSpan: number,
  count = 12
) {
  ctx.save();
  ctx.lineCap = 'round';
  for (let r = 0; r < count; r++) {
    const flow = (lifeSec * 0.25 + r / count) % 1;
    const x = (uStart + flow * uSpan + ((r % 3) - 1) * 0.028) * W;
    const y = (vStart + flow * vSpan) * H;
    const len = 10 + flow * 18;
    const alpha = Math.sin(flow * Math.PI) * 0.52;
    ctx.strokeStyle = `rgba(255, 253, 245, ${alpha.toFixed(2)})`;
    ctx.lineWidth = 1.2 + flow * 1.1;
    ctx.beginPath();
    ctx.moveTo(x - len * 0.4, y - len * 0.12);
    ctx.quadraticCurveTo(x, y + 2, x + len * 0.6, y + len * 0.16);
    ctx.stroke();
  }
  ctx.restore();
}

/** Draw gentle drifting valley/cloud mist bands across the background. */
function drawDriftingMist(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  lifeSec: number,
  ambientKind: VideoAmbientKind
) {
  ctx.save();
  for (let i = 0; i < 3; i++) {
    const mx = (0.2 + i * 0.3 + Math.sin(lifeSec * 0.16 + i * 2.1) * 0.14) * W;
    const my = H * (0.24 + (i % 2) * 0.1);
    const grad = ctx.createRadialGradient(mx, my, 10, mx, my, 140);
    grad.addColorStop(
      0,
      ambientKind === 'volcano' ? 'rgba(244, 224, 206, 0.22)' : 'rgba(255, 252, 244, 0.22)'
    );
    grad.addColorStop(1, 'rgba(255, 252, 244, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(mx, my, 140, 26, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** Draw subtle ambient motes (pollen, water sparkle, embers or light dust). */
function drawAmbientMotes(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  lifeSec: number,
  ambientKind: VideoAmbientKind
) {
  ctx.save();
  for (let i = 0; i < 14; i++) {
    const mx = ((((i * 73) % 100) / 100 + lifeSec * (0.008 + (i % 4) * 0.002)) % 1 + 1) % 1;
    const dirY = ambientKind === 'volcano' ? -1 : 0.35;
    const my =
      ((((i * 41 + 17) % 100) / 100 + dirY * lifeSec * 0.012 + Math.sin(lifeSec * 0.9 + i) * 0.015) % 1 + 1) % 1;
    const alpha = 0.22 + 0.36 * (0.5 + 0.5 * Math.sin(lifeSec * 2.2 + i * 1.4));
    ctx.fillStyle =
      ambientKind === 'volcano'
        ? `rgba(255, 168, 86, ${alpha.toFixed(2)})`
        : ambientKind === 'ocean'
        ? `rgba(232, 250, 255, ${alpha.toFixed(2)})`
        : `rgba(255, 246, 198, ${alpha.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(mx * W, my * H, 1.6 + (i % 3) * 0.7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function renderActors(
  ctx: CanvasRenderingContext2D,
  bank: NomadSpriteBank | null,
  W: number,
  H: number,
  actors: SpriteActorPose[],
  lifeSec: number
) {
  if (!bank) return;
  const sorted = actors.slice().sort((a, b) => a.v - b.v);
  for (const actor of sorted) {
    drawIllustratedPuppet(ctx, bank, actor.u * W, actor.v * H, H, actor, lifeSec);
  }
}

/**
 * Draws living characters, wildlife, water ripples, campfires, mist, and birds
 * directly over a static (no-zoom!) 16:9 shot stage plate.
 */
export function drawAnimatedSceneOverlay(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  bank: NomadSpriteBank | null,
  sceneId: string,
  shotId: number,
  ambientKind: VideoAmbientKind,
  lifeSec: number,
  simSec: number,
  hintText = ''
) {
  const toPx = (u: number, v: number): [number, number] => [u * W, v * H];
  const lower = `${sceneId} ${hintText}`.toLowerCase();

  // Gentle drifting mist + distant sky birds for every single shot
  drawDriftingMist(ctx, W, H, lifeSec, ambientKind);
  drawSkyBirds(ctx, W, H, lifeSec, 4, 0.24);

  // ========= DEDICATED CHOREOGRAPHY FOR BRAND-NEW STAGES =========
  if (sceneId === 'u3-agri-1' && shotId === 1) {
    // Plano 2: Campamento y fogata (stone ring at 0.51, 0.79; left hut doorway 0.28, 0.76; right trail 0.76, 0.77)
    const flicker = 0.78 + Math.sin(lifeSec * 12) * 0.14;
    const [fx, fy] = toPx(0.51, 0.79);
    drawAnimatedCampfire(ctx, fx, fy, 1.0, lifeSec, 1.0);

    // Rising smoke curl above campfire
    for (let s = 0; s < 5; s++) {
      const sp = (lifeSec * 0.35 + s * 0.2) % 1;
      const sx = fx + Math.sin(lifeSec * 1.4 + s * 2) * (6 + sp * 18);
      const sy = fy - 18 - sp * 110;
      const sAlpha = (1 - sp) * 0.26;
      ctx.fillStyle = `rgba(220, 210, 198, ${sAlpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(sx, sy, 10 + sp * 22, 7 + sp * 13, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    const walkShift = Math.sin(lifeSec * 0.42) * 0.04;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 'child_basket',
        u: 0.35 + Math.sin(lifeSec * 0.55) * 0.02,
        v: 0.78,
        facing: Math.cos(lifeSec * 0.55) >= 0 ? 1 : -1,
        heightScale: 0.20,
        walkPhase: lifeSec * 3.2,
      },
      {
        sprite: 'fire_man',
        u: 0.43,
        v: 0.82,
        facing: 1,
        heightScale: 0.24,
        bobAmount: 0.014,
        fireGlow: flicker,
      },
      {
        sprite: 'kneel_woman',
        u: 0.57,
        v: 0.83,
        facing: -1,
        heightScale: 0.22,
        bobAmount: 0.015,
        fireGlow: flicker,
      },
      {
        sprite: 'walk_woman',
        u: 0.75 + walkShift,
        v: 0.78,
        facing: Math.cos(lifeSec * 0.42) >= 0 ? 1 : -1,
        heightScale: 0.22,
        walkPhase: lifeSec * 4.0,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'volcano');
    return;
  }

  if (sceneId === 'u3-agri-1' && shotId === 2) {
    // Plano 3: Caza, pesca y frutos (berries left 0.08-0.32, open meadow 0.30-0.55, river right 0.58-0.96)
    drawStreamGlints(ctx, W, H, lifeSec, 0.59, 0.28, 0.58, 0.32, 12);
    const deerP = (lifeSec * 0.08) % 1;
    const [dx, dy] = toPx(0.49 + Math.sin(deerP * Math.PI * 2) * 0.07, 0.65);
    const deerDir = Math.cos(deerP * Math.PI * 2) >= 0 ? 1 : -1;
    ctx.save();
    ctx.translate(dx, dy);
    ctx.scale(deerDir, 1);
    drawAnimatedDeer(ctx, 0, 0, H * 0.072, lifeSec * 4.2, 1.0, true);
    ctx.restore();

    // Jumping fish splash inside the river
    const fishP = (lifeSec * 0.55) % 1;
    if (fishP < 0.45) {
      const [fxFish, fyFish] = toPx(0.79, 0.76 - Math.sin((fishP / 0.45) * Math.PI) * 0.06);
      drawWatercolorFish(ctx, fxFish, fyFish, H * 0.04, lifeSec * 9.0, 1, '#7FB3C8', 0.92);
    }

    renderActors(ctx, bank, W, H, [
      {
        sprite: 'gather_woman',
        u: 0.29 + Math.sin(lifeSec * 0.45) * 0.015,
        v: 0.78,
        facing: -1,
        heightScale: 0.24,
        actionBend: 0.45 + 0.3 * Math.sin(lifeSec * 1.6),
      },
      {
        sprite: 'child_basket',
        u: 0.41 + Math.sin(lifeSec * 0.5 + 1) * 0.02,
        v: 0.83,
        facing: -1,
        heightScale: 0.19,
        walkPhase: lifeSec * 3.0,
      },
      {
        sprite: 'spear_lunge',
        u: 0.53 + Math.sin(lifeSec * 0.38) * 0.01,
        v: 0.78,
        facing: 1,
        heightScale: 0.25,
        actionThrust: 0.4 + 0.4 * Math.sin(lifeSec * 2.1),
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'highlands');
    return;
  }

  if (sceneId === 'u3-agri-1' && shotId === 3) {
    // Plano 4: Rumbo a nuevos valles (caravan follows the exact winding dirt road right-side: (0.54,0.92)->(0.68,0.78)->(0.61,0.67))
    const condorU = 0.14 + ((lifeSec * 0.04) % 0.72);
    const [condorX, condorY] = toPx(condorU, 0.2 + Math.sin(lifeSec * 0.8) * 0.03);
    drawWatercolorCondor(ctx, condorX, condorY, H * 0.075, lifeSec * 2.4, 1, 0.92);
    drawStreamGlints(ctx, W, H, lifeSec, 0.15, 0.3, 0.58, 0.28, 9);

    const trailPos = (t: number): [number, number] => {
      const p = Math.max(0, Math.min(1, t));
      const u = 0.54 + Math.sin(p * Math.PI) * 0.16 + p * 0.07;
      const v = 0.93 - p * 0.27;
      return [u, v];
    };
    const caravan = (lifeSec * 0.048) % 1;
    const sizeMod = (p: number) => 1 - p * 0.42;

    const p0 = trailPos(caravan + 0.12);
    const p1 = trailPos(caravan + 0.04);
    const p2 = trailPos(caravan - 0.03);
    const p3 = trailPos(caravan - 0.10);

    renderActors(ctx, bank, W, H, [
      {
        sprite: 'spear_stand',
        u: p0[0],
        v: p0[1],
        facing: p0[0] >= trailPos(caravan + 0.10)[0] ? 1 : -1,
        heightScale: 0.23 * sizeMod(caravan + 0.12),
        walkPhase: lifeSec * 4.5,
      },
      {
        sprite: 'walk_woman',
        u: p1[0],
        v: p1[1],
        facing: p1[0] >= trailPos(caravan + 0.02)[0] ? 1 : -1,
        heightScale: 0.22 * sizeMod(caravan + 0.04),
        walkPhase: lifeSec * 4.4 + 1.0,
      },
      {
        sprite: 'child_basket',
        u: p2[0],
        v: p2[1],
        facing: 1,
        heightScale: 0.17 * sizeMod(Math.max(0, caravan - 0.03)),
        walkPhase: lifeSec * 5.2 + 2.0,
      },
      {
        sprite: 'walk_man',
        u: p3[0],
        v: p3[1],
        facing: 1,
        heightScale: 0.23 * sizeMod(Math.max(0, caravan - 0.10)),
        walkPhase: lifeSec * 4.3 + 0.5,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'highlands');
    return;
  }

  if (sceneId === 'u3-agri-2' && shotId === 1) {
    // Plano 2: Observar los brotes (dark tilled patch with sprouting plants + calm stream)
    drawStreamGlints(ctx, W, H, lifeSec, 0.55, 0.38, 0.44, 0.25, 10);

    // Subtle rising sparkle above sprouting green plants
    for (let sd = 0; sd < 8; sd++) {
      const p = (lifeSec * 0.45 + sd * 0.13) % 1;
      const sx = (0.28 + (sd % 4) * 0.11) * W + Math.sin(lifeSec + sd) * 5;
      const sy = (0.76 - p * 0.09) * H;
      ctx.fillStyle = `rgba(254, 240, 138, ${((1 - p) * 0.72).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    renderActors(ctx, bank, W, H, [
      {
        sprite: 's2_walk_woman',
        u: 0.29 + Math.sin(lifeSec * 0.4) * 0.03,
        v: 0.82,
        facing: Math.cos(lifeSec * 0.4) >= 0 ? 1 : -1,
        heightScale: 0.24,
        walkPhase: lifeSec * 4.0,
      },
      {
        sprite: 's2_point_woman',
        u: 0.45,
        v: 0.84,
        facing: 1,
        heightScale: 0.25,
        actionBend: 0.35 + Math.sin(lifeSec * 1.5) * 0.2,
      },
      {
        sprite: 's2_plant_woman',
        u: 0.64,
        v: 0.84,
        facing: -1,
        heightScale: 0.23,
        actionBend: 0.5 + Math.sin(lifeSec * 1.8) * 0.25,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'highlands');
    return;
  }

  if (sceneId === 'u3-agri-2' && shotId === 2) {
    // Plano 3: Sembrar y cosechar (neat maize rows + irrigation brook right)
    drawStreamGlints(ctx, W, H, lifeSec, 0.74, 0.16, 0.48, 0.38, 10);

    // Falling golden seeds onto the dark earth mounds
    for (let sd = 0; sd < 7; sd++) {
      const p = (lifeSec * 0.7 + sd * 0.14) % 1;
      ctx.fillStyle = `rgba(217, 170, 74, ${((1 - p) * 0.88).toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(
        (0.32 + (sd % 4) * 0.08) * W,
        (0.68 + p * 0.11) * H,
        2.3,
        1.5,
        p * 2,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }

    renderActors(ctx, bank, W, H, [
      {
        sprite: 's4_hoe_man',
        u: 0.24,
        v: 0.81,
        facing: 1,
        heightScale: 0.25,
        actionBend: 0.45 + Math.sin(lifeSec * 2.2) * 0.3,
      },
      {
        sprite: 's2_plant_woman',
        u: 0.44 + Math.sin(lifeSec * 0.35) * 0.02,
        v: 0.83,
        facing: -1,
        heightScale: 0.24,
        actionBend: 0.5 + Math.sin(lifeSec * 1.9 + 1) * 0.25,
      },
      {
        sprite: 's5_boy_trowel',
        u: 0.62,
        v: 0.82,
        facing: -1,
        heightScale: 0.22,
        actionBend: 0.4 + Math.sin(lifeSec * 2.0) * 0.2,
      },
      {
        sprite: 's3_carry_man',
        u: 0.14 + Math.sin(lifeSec * 0.34) * 0.10,
        v: 0.90 + Math.sin(lifeSec * 0.34) * 0.03,
        facing: Math.cos(lifeSec * 0.34) >= 0 ? 1 : -1,
        heightScale: 0.24,
        walkPhase: lifeSec * 4.5,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'highlands');
    return;
  }

  if (sceneId === 'u3-agri-2' && shotId === 3) {
    // Plano 4: Animales domesticados (corral fence on middle-right, huts on left)
    const condorU = 0.78 - ((lifeSec * 0.035) % 0.65);
    const [condorX, condorY] = toPx(condorU, 0.18 + Math.sin(lifeSec * 0.9) * 0.025);
    drawWatercolorCondor(ctx, condorX, condorY, H * 0.07, lifeSec * 2.3, -1, 0.92);

    const llamaShift = Math.sin(lifeSec * 0.35) * 0.04;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 's2_llama',
        u: 0.67 + llamaShift,
        v: 0.76,
        facing: Math.cos(lifeSec * 0.35) >= 0 ? 1 : -1,
        heightScale: 0.21,
        walkPhase: lifeSec * 3.0,
      },
      {
        sprite: 's2_llama',
        u: 0.82 - llamaShift * 0.8,
        v: 0.77,
        facing: Math.cos(lifeSec * 0.35) <= 0 ? 1 : -1,
        heightScale: 0.22,
        walkPhase: lifeSec * 2.8 + 1.4,
      },
      {
        sprite: 't4_woman_feed',
        u: 0.47,
        v: 0.84,
        facing: 1,
        heightScale: 0.24,
        actionBend: 0.35 + Math.sin(lifeSec * 1.6) * 0.18,
      },
      {
        sprite: 't4_girl_braids',
        u: 0.31 + Math.sin(lifeSec * 0.45) * 0.03,
        v: 0.78,
        facing: Math.cos(lifeSec * 0.45) >= 0 ? 1 : -1,
        heightScale: 0.21,
        walkPhase: lifeSec * 4.2,
      },
      {
        sprite: 's3_jar_woman',
        u: 0.38,
        v: 0.86,
        facing: 1,
        heightScale: 0.23,
        bobAmount: 0.012,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'highlands');
    return;
  }

  if (sceneId === 'u3-agri-3' && shotId === 1) {
    // Plano 2: Cultivos para la aldea (diagonal dirt path 0.14,0.94 -> 0.48,0.72 -> 0.68,0.62)
    const condorU = 0.20 + ((lifeSec * 0.038) % 0.65);
    const [cx, cy] = toPx(condorU, 0.18 + Math.sin(lifeSec * 0.85) * 0.025);
    drawWatercolorCondor(ctx, cx, cy, H * 0.068, lifeSec * 2.2, 1, 0.9);

    // Subtle golden pollen rising over maize stalks
    for (let p = 0; p < 10; p++) {
      const f = (lifeSec * 0.35 + p * 0.1) % 1;
      const px = (0.08 + (p % 5) * 0.09 + Math.sin(lifeSec + p) * 0.015) * W;
      const py = (0.76 - f * 0.16) * H;
      ctx.fillStyle = `rgba(254, 240, 138, ${((1 - f) * 0.62).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(px, py, 2.0, 0, Math.PI * 2);
      ctx.fill();
    }

    const walkP = (lifeSec * 0.055) % 1;
    const walkU = 0.18 + walkP * 0.26;
    const walkV = 0.93 - walkP * 0.17;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 's2_point_woman',
        u: 0.41,
        v: 0.78,
        facing: 1,
        heightScale: 0.22,
        actionBend: 0.28 + Math.sin(lifeSec * 1.4) * 0.16,
      },
      {
        sprite: 's2_plant_woman',
        u: 0.47,
        v: 0.91,
        facing: 1,
        heightScale: 0.23,
        actionBend: 0.48 + Math.sin(lifeSec * 1.7) * 0.2,
      },
      {
        sprite: 's5_walk_maize',
        u: walkU,
        v: walkV,
        facing: 1,
        heightScale: 0.25 * (1 - walkP * 0.18),
        walkPhase: lifeSec * 4.4,
      },
      {
        sprite: 's3_carry_man',
        u: 0.67 + Math.sin(lifeSec * 0.3) * 0.025,
        v: 0.64,
        facing: Math.cos(lifeSec * 0.3) >= 0 ? 1 : -1,
        heightScale: 0.16,
        walkPhase: lifeSec * 3.8,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'highlands');
    return;
  }

  if (sceneId === 'u3-agri-3' && shotId === 2) {
    // Plano 3: Fuego, olla y metate (stone hearth center 0.57, 0.71, metate right 0.77, 0.81, open dirt courtyard center-left)
    const flicker = 0.82 + Math.sin(lifeSec * 13) * 0.14;
    const [fx, fy] = toPx(0.57, 0.71);
    drawAnimatedCampfire(ctx, fx, fy, 0.92, lifeSec, 0.95);

    // Rising gentle cooking smoke
    for (let s = 0; s < 5; s++) {
      const sp = (lifeSec * 0.36 + s * 0.2) % 1;
      const sx = fx + Math.sin(lifeSec * 1.5 + s * 2) * (5 + sp * 16);
      const sy = fy - 18 - sp * 95;
      ctx.fillStyle = `rgba(225, 214, 200, ${((1 - sp) * 0.25).toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(sx, sy, 9 + sp * 20, 6 + sp * 12, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    renderActors(ctx, bank, W, H, [
      {
        sprite: 't3_potter',
        u: 0.43,
        v: 0.74,
        facing: 1,
        heightScale: 0.24,
        actionBend: 0.32 + Math.sin(lifeSec * 1.9) * 0.18,
        fireGlow: flicker,
      },
      {
        sprite: 's3_metate_woman',
        u: 0.68,
        v: 0.84,
        facing: 1,
        heightScale: 0.24,
        actionBend: 0.45 + Math.sin(lifeSec * 2.8) * 0.28,
        fireGlow: flicker * 0.65,
      },
      {
        sprite: 's3_jar_woman',
        u: 0.36 + Math.sin(lifeSec * 0.4) * 0.025,
        v: 0.77,
        facing: Math.cos(lifeSec * 0.4) >= 0 ? 1 : -1,
        heightScale: 0.23,
        walkPhase: lifeSec * 3.8,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'volcano');
    return;
  }

  if (sceneId === 'u3-agri-3' && shotId === 3) {
    // Plano 4: Trueque en la plaza (blankets front-left & front-right, wide sunlit square center)
    const condorU = 0.72 - ((lifeSec * 0.032) % 0.56);
    const [cx, cy] = toPx(condorU, 0.16 + Math.sin(lifeSec * 0.75) * 0.02);
    drawWatercolorCondor(ctx, cx, cy, H * 0.062, lifeSec * 2.1, -1, 0.88);

    const shopper = Math.sin(lifeSec * 0.36) * 0.06;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 't4_trader',
        u: 0.46 + shopper,
        v: 0.78,
        facing: Math.cos(lifeSec * 0.36) >= 0 ? 1 : -1,
        heightScale: 0.23,
        walkPhase: lifeSec * 4.2,
      },
      {
        sprite: 's3_jar_woman',
        u: 0.56 - shopper * 0.4,
        v: 0.74,
        facing: -1,
        heightScale: 0.21,
        bobAmount: 0.014,
      },
      {
        sprite: 't4_woman_feed',
        u: 0.61,
        v: 0.81,
        facing: -1,
        heightScale: 0.22,
        actionBend: 0.28 + Math.sin(lifeSec * 1.5) * 0.16,
      },
      {
        sprite: 't4_girl_braids',
        u: 0.35,
        v: 0.70,
        facing: 1,
        heightScale: 0.19,
        bobAmount: 0.016,
      },
      {
        sprite: 's3_carry_man',
        u: 0.46 + ((lifeSec * 0.022) % 0.14),
        v: 0.65,
        facing: 1,
        heightScale: 0.16,
        walkPhase: lifeSec * 4.0,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'highlands');
    return;
  }

  if (sceneId === 'u3-agri-4' && shotId === 1) {
    // Plano 2: Conuco en la selva (forest clearing with yuca/maize center-left, thatched shelter right)
    const [macX, macY] = toPx(0.10 + ((lifeSec * 0.06) % 0.80), 0.19 + Math.sin(lifeSec * 1.4) * 0.035);
    drawWatercolorMacaw(ctx, macX, macY, H * 0.056, lifeSec * 6.2, 1, 0.94);

    // Falling gentle canopy leaves
    for (let lf = 0; lf < 7; lf++) {
      const lp = (lifeSec * 0.28 + lf * 0.145) % 1;
      const lx = (0.14 + ((lf * 0.13) % 0.72) + Math.sin(lifeSec * 1.8 + lf) * 0.03) * W;
      const ly = (0.18 + lp * 0.68) * H;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(Math.sin(lifeSec * 2 + lf) * 0.7);
      ctx.fillStyle = lf % 2 === 0 ? 'rgba(182, 128, 48, 0.78)' : 'rgba(126, 148, 62, 0.74)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 5.5, 2.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    renderActors(ctx, bank, W, H, [
      {
        sprite: 'u3_amaz_hoe',
        u: 0.46,
        v: 0.87,
        facing: -1,
        heightScale: 0.25,
        actionBend: 0.42 + Math.sin(lifeSec * 1.9) * 0.24,
      },
      {
        sprite: 'u3_amaz_girl',
        u: 0.59 + Math.sin(lifeSec * 0.42) * 0.04,
        v: 0.88 - Math.sin(lifeSec * 0.42) * 0.03,
        facing: Math.cos(lifeSec * 0.42) >= 0 ? 1 : -1,
        heightScale: 0.23,
        walkPhase: lifeSec * 4.2,
      },
      {
        sprite: 'u3_amaz_elder',
        u: 0.75,
        v: 0.76,
        facing: -1,
        heightScale: 0.21,
        bobAmount: 0.015,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'jungle');
    return;
  }

  if (sceneId === 'u3-agri-4' && shotId === 2) {
    // Plano 3: Hojas que nutren (yuca left, sweet potato center, bean trellis & papaya trees right)
    const [macX, macY] = toPx(0.84 - ((lifeSec * 0.055) % 0.72), 0.16 + Math.sin(lifeSec * 1.3) * 0.03);
    drawWatercolorMacaw(ctx, macX, macY, H * 0.052, lifeSec * 6.0, -1, 0.92);

    // Rich falling amber leaves drifting down onto the dark soil humus
    for (let lf = 0; lf < 10; lf++) {
      const lp = (lifeSec * 0.32 + lf * 0.1) % 1;
      const lx = (0.08 + ((lf * 0.092) % 0.84) + Math.sin(lifeSec * 1.7 + lf * 1.4) * 0.032) * W;
      const ly = (0.14 + lp * 0.72) * H;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(Math.sin(lifeSec * 2.3 + lf) * 0.85);
      ctx.fillStyle = lf % 3 === 0 ? 'rgba(202, 134, 42, 0.86)' : 'rgba(164, 102, 34, 0.82)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 6.2, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    renderActors(ctx, bank, W, H, [
      {
        sprite: 'u3_amaz_reach',
        u: 0.80,
        v: 0.79,
        facing: 1,
        heightScale: 0.24,
        actionBend: 0.35 + Math.sin(lifeSec * 1.6) * 0.2,
      },
      {
        sprite: 's2_plant_woman',
        u: 0.68,
        v: 0.84,
        facing: -1,
        heightScale: 0.23,
        actionBend: 0.5 + Math.sin(lifeSec * 1.8) * 0.24,
      },
      {
        sprite: 'u3_amaz_girl',
        u: 0.59 + Math.sin(lifeSec * 0.45) * 0.03,
        v: 0.91,
        facing: Math.cos(lifeSec * 0.45) >= 0 ? 1 : -1,
        heightScale: 0.23,
        walkPhase: lifeSec * 4.0,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'jungle');
    return;
  }

  if (sceneId === 'u3-agri-4' && shotId === 3) {
    // Plano 4: La milpa en los valles (curved bottom dirt lane clears the stone wall cleanly)
    const condorU = 0.18 + ((lifeSec * 0.036) % 0.66);
    const [cx, cy] = toPx(condorU, 0.17 + Math.sin(lifeSec * 0.8) * 0.022);
    drawWatercolorCondor(ctx, cx, cy, H * 0.068, lifeSec * 2.2, 1, 0.92);

    const milpaWalk = 0.28 + Math.sin(lifeSec * 0.36) * 0.16;
    const roadV = (u: number) => 0.82 + Math.sin(((u - 0.06) / 0.88) * Math.PI) * 0.10;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 's4_hoe_man',
        u: 0.21,
        v: roadV(0.21),
        facing: 1,
        heightScale: 0.23,
        actionBend: 0.42 + Math.sin(lifeSec * 2.1) * 0.24,
      },
      {
        sprite: 's5_walk_maize',
        u: milpaWalk,
        v: roadV(milpaWalk),
        facing: Math.cos(lifeSec * 0.36) >= 0 ? 1 : -1,
        heightScale: 0.24,
        walkPhase: lifeSec * 4.5,
      },
      {
        sprite: 's2_point_woman',
        u: 0.74,
        v: roadV(0.74),
        facing: -1,
        heightScale: 0.23,
        actionBend: 0.28 + Math.sin(lifeSec * 1.4) * 0.16,
      },
      {
        sprite: 's5_boy_trowel',
        u: 0.56,
        v: roadV(0.56),
        facing: -1,
        heightScale: 0.21,
        walkPhase: lifeSec * 3.8,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'highlands');
    return;
  }

  if (sceneId === 'u3-agri-5' && shotId === 1) {
    // Plano 2: Canales camellones (walk strictly along diagonal packed-earth embankment: v = 0.71 + u*0.27)
    drawStreamGlints(ctx, W, H, lifeSec, 0.42, 0.38, 0.50, 0.28, 14);
    drawStreamGlints(ctx, W, H, lifeSec, 0.04, 0.22, 0.78, 0.16, 6);

    // Jumping fish inside the reflecting camellones canals
    const fishA = (lifeSec * 0.48) % 1;
    if (fishA < 0.42) {
      const [fx, fy] = toPx(0.36, 0.68 - Math.sin((fishA / 0.42) * Math.PI) * 0.055);
      drawWatercolorFish(ctx, fx, fy, H * 0.036, lifeSec * 9.0, 1, '#79B4C9', 0.92);
    }
    const fishB = (lifeSec * 0.42 + 0.5) % 1;
    if (fishB < 0.42) {
      const [fx, fy] = toPx(0.70, 0.64 - Math.sin((fishB / 0.42) * Math.PI) * 0.05);
      drawWatercolorFish(ctx, fx, fy, H * 0.034, lifeSec * 8.5, -1, '#9FC5AE', 0.9);
    }

    const embV = (u: number) => 0.71 + u * 0.27;
    const walkU = 0.22 + Math.sin(lifeSec * 0.34) * 0.10;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 's5_walk_maize',
        u: walkU,
        v: embV(walkU),
        facing: Math.cos(lifeSec * 0.34) >= 0 ? 1 : -1,
        heightScale: 0.23,
        walkPhase: lifeSec * 4.4,
      },
      {
        sprite: 's4_hoe_man',
        u: 0.44,
        v: embV(0.44),
        facing: 1,
        heightScale: 0.23,
        actionBend: 0.4 + Math.sin(lifeSec * 2.0) * 0.24,
      },
      {
        sprite: 's2_point_woman',
        u: 0.61,
        v: embV(0.61),
        facing: -1,
        heightScale: 0.23,
        actionBend: 0.25 + Math.sin(lifeSec * 1.5) * 0.16,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'ocean');
    return;
  }

  if (sceneId === 'u3-agri-5' && shotId === 2) {
    // Plano 3: Siembra en familia / Terrazas andinas (stone channel right, flat terrace trail foreground)
    drawStreamGlints(ctx, W, H, lifeSec, 0.72, 0.18, 0.56, 0.38, 10);
    const condorU = 0.76 - ((lifeSec * 0.035) % 0.58);
    const [cx, cy] = toPx(condorU, 0.16 + Math.sin(lifeSec * 0.85) * 0.024);
    drawWatercolorCondor(ctx, cx, cy, H * 0.072, lifeSec * 2.2, -1, 0.92);

    // Extra soft drifting Andean garúa mist along upper terraces
    ctx.save();
    for (let m = 0; m < 3; m++) {
      const mx = (0.18 + m * 0.28 + Math.sin(lifeSec * 0.22 + m * 1.8) * 0.10) * W;
      const my = H * (0.34 + m * 0.06);
      const grad = ctx.createRadialGradient(mx, my, 12, mx, my, 155);
      grad.addColorStop(0, 'rgba(245, 250, 255, 0.26)');
      grad.addColorStop(1, 'rgba(245, 250, 255, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(mx, my, 155, 34, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    renderActors(ctx, bank, W, H, [
      {
        sprite: 's4_hoe_man',
        u: 0.26,
        v: 0.88,
        facing: 1,
        heightScale: 0.25,
        actionBend: 0.42 + Math.sin(lifeSec * 2.0) * 0.24,
      },
      {
        sprite: 's2_plant_woman',
        u: 0.45 + Math.sin(lifeSec * 0.34) * 0.02,
        v: 0.89,
        facing: 1,
        heightScale: 0.24,
        actionBend: 0.5 + Math.sin(lifeSec * 1.8) * 0.22,
      },
      {
        sprite: 's5_boy_trowel',
        u: 0.61 + Math.sin(lifeSec * 0.42) * 0.03,
        v: 0.83,
        facing: Math.cos(lifeSec * 0.42) >= 0 ? 1 : -1,
        heightScale: 0.21,
        walkPhase: lifeSec * 4.0,
      },
      {
        sprite: 's3_carry_man',
        u: 0.76 - ((lifeSec * 0.022) % 0.08),
        v: 0.72,
        facing: -1,
        heightScale: 0.16,
        walkPhase: lifeSec * 3.8,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'highlands');
    return;
  }

  if (sceneId === 'u3-agri-5' && shotId === 3) {
    // Plano 4: Continente productor (stay strictly on the sunlit village road between harvest baskets u=0.28..0.44)
    drawStreamGlints(ctx, W, H, lifeSec, 0.52, 0.34, 0.52, 0.36, 12);
    const condorU = 0.20 + ((lifeSec * 0.036) % 0.60);
    const [cx, cy] = toPx(condorU, 0.15 + Math.sin(lifeSec * 0.8) * 0.022);
    drawWatercolorCondor(ctx, cx, cy, H * 0.068, lifeSec * 2.2, 1, 0.9);

    const walkRoad = 0.38 + Math.sin(lifeSec * 0.36) * 0.035;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 's5_walk_maize',
        u: walkRoad,
        v: 0.87,
        facing: Math.cos(lifeSec * 0.36) >= 0 ? 1 : -1,
        heightScale: 0.21,
        walkPhase: lifeSec * 4.3,
      },
      {
        sprite: 's3_jar_woman',
        u: 0.33,
        v: 0.79,
        facing: 1,
        heightScale: 0.19,
        bobAmount: 0.014,
      },
      {
        sprite: 's2_point_woman',
        u: 0.44,
        v: 0.92,
        facing: -1,
        heightScale: 0.22,
        actionBend: 0.26 + Math.sin(lifeSec * 1.4) * 0.16,
      },
      {
        sprite: 's3_carry_man',
        u: 0.28 + Math.sin(lifeSec * 0.28) * 0.02,
        v: 0.69,
        facing: 1,
        heightScale: 0.15,
        walkPhase: lifeSec * 4.0,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'highlands');
    return;
  }

  if (sceneId === 'u3-trans-1' && shotId === 1) {
    // Plano 2: De nómadas a aldeas (cold hearth left, winding trail moving toward lush green valleys)
    const condorU = 0.18 + ((lifeSec * 0.036) % 0.65);
    const [cx, cy] = toPx(condorU, 0.18 + Math.sin(lifeSec * 0.8) * 0.024);
    drawWatercolorCondor(ctx, cx, cy, H * 0.07, lifeSec * 2.2, 1, 0.92);

    // Follow the exact right-curving dirt trail: (0.45,0.92) -> (0.68,0.78) -> (0.56,0.64)
    const roadPt = (t: number): [number, number] => {
      const p = Math.max(0, Math.min(1, t));
      const u = 0.45 + Math.sin(p * Math.PI) * 0.23 + p * 0.11;
      const v = 0.92 - p * 0.28;
      return [u, v];
    };
    const mig = (lifeSec * 0.048) % 1;
    const sz = (p: number) => 1 - Math.max(0, Math.min(1, p)) * 0.42;
    const m0 = roadPt(mig + 0.11);
    const m1 = roadPt(mig + 0.04);
    const m2 = roadPt(mig - 0.03);
    const m3 = roadPt(mig - 0.10);

    renderActors(ctx, bank, W, H, [
      {
        sprite: 'spear_stand',
        u: m0[0],
        v: m0[1],
        facing: m0[0] >= roadPt(mig + 0.09)[0] ? 1 : -1,
        heightScale: 0.23 * sz(mig + 0.11),
        walkPhase: lifeSec * 4.4,
      },
      {
        sprite: 'walk_woman',
        u: m1[0],
        v: m1[1],
        facing: m1[0] >= roadPt(mig + 0.02)[0] ? 1 : -1,
        heightScale: 0.22 * sz(mig + 0.04),
        walkPhase: lifeSec * 4.3 + 1.0,
      },
      {
        sprite: 'child_basket',
        u: m2[0],
        v: m2[1],
        facing: 1,
        heightScale: 0.17 * sz(mig - 0.03),
        walkPhase: lifeSec * 5.0 + 2.0,
      },
      {
        sprite: 'walk_man',
        u: m3[0],
        v: m3[1],
        facing: 1,
        heightScale: 0.23 * sz(mig - 0.10),
        walkPhase: lifeSec * 4.2 + 0.5,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'highlands');
    return;
  }

  if (sceneId === 'u3-trans-1' && shotId === 2) {
    // Plano 3: Semillas que germinan (river lagoon left, old branch shelter center, sprouting seeds front)
    drawStreamGlints(ctx, W, H, lifeSec, 0.02, 0.34, 0.44, 0.20, 10);

    // Rising gentle life sparkles over the newly sprouted seedlings
    for (let sd = 0; sd < 10; sd++) {
      const p = (lifeSec * 0.44 + sd * 0.1) % 1;
      const sx = (0.43 + (sd % 5) * 0.08) * W + Math.sin(lifeSec * 1.4 + sd) * 5;
      const sy = (0.83 - p * 0.12) * H;
      ctx.fillStyle = `rgba(190, 242, 100, ${((1 - p) * 0.78).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }

    renderActors(ctx, bank, W, H, [
      {
        sprite: 's2_point_woman',
        u: 0.34,
        v: 0.84,
        facing: 1,
        heightScale: 0.27,
        actionBend: 0.32 + Math.sin(lifeSec * 1.5) * 0.18,
      },
      {
        sprite: 's2_plant_woman',
        u: 0.79,
        v: 0.88,
        facing: -1,
        heightScale: 0.24,
        actionBend: 0.48 + Math.sin(lifeSec * 1.8) * 0.22,
      },
      {
        sprite: 't1_child',
        u: 0.24 + Math.sin(lifeSec * 0.45) * 0.025,
        v: 0.81,
        facing: Math.cos(lifeSec * 0.45) >= 0 ? 1 : -1,
        heightScale: 0.21,
        walkPhase: lifeSec * 4.0,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'highlands');
    return;
  }

  if (sceneId === 'u3-trans-1' && shotId === 3) {
    // Plano 4: Vivir junto al agua (huts left, clear river + dugout canoe center-right, sprout rows bottom-right)
    drawStreamGlints(ctx, W, H, lifeSec, 0.42, 0.54, 0.46, 0.24, 14);
    const [pelX, pelY] = toPx(0.16 + ((lifeSec * 0.044) % 0.70), 0.18 + Math.sin(lifeSec * 1.1) * 0.025);
    drawWatercolorPelican(ctx, pelX, pelY, H * 0.052, lifeSec * 3.6, 1, 0.9);

    const fishP = (lifeSec * 0.52) % 1;
    if (fishP < 0.42) {
      const [fx, fy] = toPx(0.76, 0.62 - Math.sin((fishP / 0.42) * Math.PI) * 0.06);
      drawWatercolorFish(ctx, fx, fy, H * 0.038, lifeSec * 9.0, -1, '#7FB3C8', 0.92);
    }

    const walkBank = 0.41 + Math.sin(lifeSec * 0.38) * 0.07;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 't1_woman',
        u: walkBank,
        v: 0.80,
        facing: Math.cos(lifeSec * 0.38) >= 0 ? 1 : -1,
        heightScale: 0.24,
        walkPhase: lifeSec * 4.0,
      },
      {
        sprite: 's3_jar_woman',
        u: 0.26,
        v: 0.85,
        facing: 1,
        heightScale: 0.25,
        bobAmount: 0.014,
      },
      {
        sprite: 'spear_lunge',
        u: 0.51,
        v: 0.76,
        facing: 1,
        heightScale: 0.22,
        actionThrust: 0.35 + Math.sin(lifeSec * 2.0) * 0.3,
      },
      {
        sprite: 's2_plant_woman',
        u: 0.60,
        v: 0.90,
        facing: 1,
        heightScale: 0.22,
        actionBend: 0.45 + Math.sin(lifeSec * 1.7) * 0.22,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'highlands');
    return;
  }

  if (sceneId === 'u3-trans-2' && shotId === 1) {
    // Plano 2: Cultura Las Vegas (Santa Elena bluff, thatched domes left, turquoise sea right)
    drawOceanFoamWaves(ctx, toPx, 1.0, lifeSec, 0.56, 0.96, 0.44, 0.72, 10);
    const [pelX, pelY] = toPx(0.84 - ((lifeSec * 0.045) % 0.62), 0.22 + Math.sin(lifeSec * 1.1) * 0.025);
    drawWatercolorPelican(ctx, pelX, pelY, H * 0.052, lifeSec * 3.8, -1, 0.92);

    const walkU = 0.26 + Math.sin(lifeSec * 0.34) * 0.06;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 't1_woman',
        u: walkU,
        v: 0.82,
        facing: Math.cos(lifeSec * 0.34) >= 0 ? 1 : -1,
        heightScale: 0.23,
        walkPhase: lifeSec * 4.0,
      },
      {
        sprite: 'spear_stand',
        u: 0.39,
        v: 0.78,
        facing: 1,
        heightScale: 0.23,
        bobAmount: 0.012,
      },
      {
        sprite: 't1_child',
        u: 0.49 + Math.sin(lifeSec * 0.44) * 0.03,
        v: 0.84,
        facing: Math.cos(lifeSec * 0.44) >= 0 ? 1 : -1,
        heightScale: 0.20,
        walkPhase: lifeSec * 4.4,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'ocean');
    return;
  }

  if (sceneId === 'u3-trans-2' && shotId === 2) {
    // Plano 3: Pesca y cultivos tempranos (gourds & maize left, fishing nets & turquoise cove right)
    drawOceanFoamWaves(ctx, toPx, 1.0, lifeSec, 0.52, 0.95, 0.38, 0.62, 10);
    const [pelX, pelY] = toPx(0.18 + ((lifeSec * 0.048) % 0.70), 0.20 + Math.sin(lifeSec * 1.2) * 0.028);
    drawWatercolorPelican(ctx, pelX, pelY, H * 0.054, lifeSec * 4.0, 1, 0.92);

    const fishP = (lifeSec * 0.50) % 1;
    if (fishP < 0.42) {
      const [fx, fy] = toPx(0.82, 0.48 - Math.sin((fishP / 0.42) * Math.PI) * 0.06);
      drawWatercolorFish(ctx, fx, fy, H * 0.036, lifeSec * 9.0, -1, '#79B4C9', 0.92);
    }

    renderActors(ctx, bank, W, H, [
      {
        sprite: 's2_plant_woman',
        u: 0.32,
        v: 0.82,
        facing: -1,
        heightScale: 0.25,
        actionBend: 0.45 + Math.sin(lifeSec * 1.7) * 0.22,
      },
      {
        sprite: 'u3_gal_fisher',
        u: 0.68 + Math.sin(lifeSec * 0.36) * 0.05,
        v: 0.78,
        facing: Math.cos(lifeSec * 0.36) >= 0 ? 1 : -1,
        heightScale: 0.26,
        walkPhase: lifeSec * 3.8,
      },
      {
        sprite: 't1_child',
        u: 0.50 + Math.sin(lifeSec * 0.45) * 0.04,
        v: 0.84,
        facing: Math.cos(lifeSec * 0.45) >= 0 ? 1 : -1,
        heightScale: 0.22,
        walkPhase: lifeSec * 4.2,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'ocean');
    return;
  }

  if (sceneId === 'u3-trans-2' && shotId === 3) {
    // Plano 4: Los Amantes de Sumpa (serene sunset memorial mound center, calm sea left-back)
    drawOceanFoamWaves(ctx, toPx, 1.0, lifeSec, 0.04, 0.46, 0.38, 0.56, 8);
    const [pelX, pelY] = toPx(0.14 + ((lifeSec * 0.034) % 0.56), 0.21 + Math.sin(lifeSec * 0.9) * 0.022);
    drawWatercolorPelican(ctx, pelX, pelY, H * 0.050, lifeSec * 3.2, 1, 0.88);

    // Gentle golden remembrance motes floating upward over the sanctuary mound
    for (let g = 0; g < 10; g++) {
      const p = (lifeSec * 0.32 + g * 0.1) % 1;
      const gx = (0.28 + (g % 5) * 0.1 + Math.sin(lifeSec + g) * 0.02) * W;
      const gy = (0.76 - p * 0.22) * H;
      ctx.fillStyle = `rgba(253, 224, 71, ${((1 - p) * 0.58).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(gx, gy, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    renderActors(ctx, bank, W, H, [
      {
        sprite: 't1_woman',
        u: 0.20 + Math.sin(lifeSec * 0.25) * 0.015,
        v: 0.86,
        facing: 1,
        heightScale: 0.24,
        bobAmount: 0.012,
      },
      {
        sprite: 's3_jar_woman',
        u: 0.81 - Math.sin(lifeSec * 0.25) * 0.015,
        v: 0.87,
        facing: -1,
        heightScale: 0.24,
        actionBend: 0.2 + Math.sin(lifeSec * 1.1) * 0.1,
      },
      {
        sprite: 't1_child',
        u: 0.38,
        v: 0.91,
        facing: 1,
        heightScale: 0.20,
        bobAmount: 0.012,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'highlands');
    return;
  }

  if (sceneId === 'u3-trans-3' && shotId === 1) {
    // Plano 2: Venus de Valdivia (pergola displaying Venus figurines center-left, wide village plaza path)
    const [pelX, pelY] = toPx(0.18 + ((lifeSec * 0.036) % 0.65), 0.17 + Math.sin(lifeSec * 0.9) * 0.024);
    drawWatercolorPelican(ctx, pelX, pelY, H * 0.048, lifeSec * 3.4, 1, 0.88);

    const walkPlaza = 0.28 + Math.sin(lifeSec * 0.34) * 0.10;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 't3_potter',
        u: 0.48,
        v: 0.82,
        facing: -1,
        heightScale: 0.23,
        actionBend: 0.32 + Math.sin(lifeSec * 1.7) * 0.18,
      },
      {
        sprite: 's3_jar_woman',
        u: walkPlaza,
        v: 0.87,
        facing: Math.cos(lifeSec * 0.34) >= 0 ? 1 : -1,
        heightScale: 0.24,
        walkPhase: lifeSec * 4.0,
      },
      {
        sprite: 't4_girl_braids',
        u: 0.70 - Math.sin(lifeSec * 0.38) * 0.04,
        v: 0.84,
        facing: -1,
        heightScale: 0.22,
        walkPhase: lifeSec * 4.2,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'highlands');
    return;
  }

  if (sceneId === 'u3-trans-3' && shotId === 2) {
    // Plano 3: Cerámica roja Machalilla (coastal bay top-right, cooled fire pit ~0.59, 0.44, red vessels tables front-right)
    drawOceanFoamWaves(ctx, toPx, 1.0, lifeSec, 0.28, 0.86, 0.24, 0.38, 8);
    const [pelX, pelY] = toPx(0.80 - ((lifeSec * 0.042) % 0.62), 0.15 + Math.sin(lifeSec * 1.0) * 0.024);
    drawWatercolorPelican(ctx, pelX, pelY, H * 0.048, lifeSec * 3.6, -1, 0.9);

    // Subtle rising warmth smoke curl from the pottery firing pit
    const [fx, fy] = toPx(0.59, 0.43);
    for (let s = 0; s < 4; s++) {
      const sp = (lifeSec * 0.30 + s * 0.25) % 1;
      const sx = fx + Math.sin(lifeSec * 1.4 + s * 2) * (6 + sp * 14);
      const sy = fy - 6 - sp * 68;
      ctx.fillStyle = `rgba(225, 214, 200, ${((1 - sp) * 0.22).toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(sx, sy, 8 + sp * 18, 5 + sp * 11, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    renderActors(ctx, bank, W, H, [
      {
        sprite: 't3_potter',
        u: 0.32,
        v: 0.76,
        facing: 1,
        heightScale: 0.23,
        actionBend: 0.32 + Math.sin(lifeSec * 1.8) * 0.18,
      },
      {
        sprite: 's3_jar_woman',
        u: 0.24 + Math.sin(lifeSec * 0.35) * 0.03,
        v: 0.87,
        facing: Math.cos(lifeSec * 0.35) >= 0 ? 1 : -1,
        heightScale: 0.24,
        walkPhase: lifeSec * 4.0,
      },
      {
        sprite: 't4_trader',
        u: 0.36,
        v: 0.89,
        facing: 1,
        heightScale: 0.24,
        bobAmount: 0.014,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'highlands');
    return;
  }

  if (sceneId === 'u3-trans-3' && shotId === 3) {
    // Plano 4: Maestría Chorrera (bamboo shelter with bird whistling bottles left, wide sunlit walkway right, Andes horizon)
    const condorU = 0.46 + ((lifeSec * 0.032) % 0.46);
    const [cx, cy] = toPx(condorU, 0.17 + Math.sin(lifeSec * 0.85) * 0.022);
    drawWatercolorCondor(ctx, cx, cy, H * 0.064, lifeSec * 2.2, 1, 0.9);

    const walkU = 0.64 + Math.sin(lifeSec * 0.36) * 0.08;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 't3_potter',
        u: 0.47,
        v: 0.80,
        facing: -1,
        heightScale: 0.24,
        actionBend: 0.26 + Math.sin(lifeSec * 1.6) * 0.16,
      },
      {
        sprite: 't4_trader',
        u: walkU,
        v: 0.84,
        facing: Math.cos(lifeSec * 0.36) >= 0 ? 1 : -1,
        heightScale: 0.24,
        walkPhase: lifeSec * 4.2,
      },
      {
        sprite: 't4_girl_braids',
        u: 0.56,
        v: 0.90,
        facing: -1,
        heightScale: 0.22,
        bobAmount: 0.014,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'highlands');
    return;
  }

  if (sceneId === 'u3-trans-4' && shotId === 1) {
    // Plano 2: Cuidado de animales (empty corral right u=0.60..0.88, flat open farmyard bottom 25%)
    const condorU = 0.22 + ((lifeSec * 0.036) % 0.62);
    const [cx, cy] = toPx(condorU, 0.16 + Math.sin(lifeSec * 0.85) * 0.022);
    drawWatercolorCondor(ctx, cx, cy, H * 0.068, lifeSec * 2.2, 1, 0.9);

    const llamaShift = Math.sin(lifeSec * 0.34) * 0.03;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 's2_llama',
        u: 0.66 + llamaShift,
        v: 0.72,
        facing: Math.cos(lifeSec * 0.34) >= 0 ? 1 : -1,
        heightScale: 0.20,
        walkPhase: lifeSec * 3.0,
      },
      {
        sprite: 's2_llama',
        u: 0.81 - llamaShift,
        v: 0.74,
        facing: Math.cos(lifeSec * 0.34) <= 0 ? 1 : -1,
        heightScale: 0.21,
        walkPhase: lifeSec * 2.8 + 1.2,
      },
      {
        sprite: 't4_woman_feed',
        u: 0.49,
        v: 0.83,
        facing: 1,
        heightScale: 0.24,
        actionBend: 0.35 + Math.sin(lifeSec * 1.6) * 0.18,
      },
      {
        sprite: 's5_walk_maize',
        u: 0.29 + Math.sin(lifeSec * 0.36) * 0.08,
        v: 0.86,
        facing: Math.cos(lifeSec * 0.36) >= 0 ? 1 : -1,
        heightScale: 0.24,
        walkPhase: lifeSec * 4.2,
      },
      {
        sprite: 't4_girl_braids',
        u: 0.70 + Math.sin(lifeSec * 0.42) * 0.05,
        v: 0.90,
        facing: Math.cos(lifeSec * 0.42) >= 0 ? 1 : -1,
        heightScale: 0.22,
        walkPhase: lifeSec * 4.0,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'highlands');
    return;
  }

  if (sceneId === 'u3-trans-4' && shotId === 2) {
    // Plano 3: Trueque pacífico (stalls set back y=0.52..0.71, completely flat dirt road y=0.76..0.93)
    drawStreamGlints(ctx, W, H, lifeSec, 0.14, 0.16, 0.60, 0.14, 6);
    const condorU = 0.76 - ((lifeSec * 0.034) % 0.56);
    const [cx, cy] = toPx(condorU, 0.16 + Math.sin(lifeSec * 0.8) * 0.022);
    drawWatercolorCondor(ctx, cx, cy, H * 0.066, lifeSec * 2.2, -1, 0.9);

    const walkL = 0.34 + Math.sin(lifeSec * 0.34) * 0.07;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 't4_trader',
        u: walkL,
        v: 0.84,
        facing: Math.cos(lifeSec * 0.34) >= 0 ? 1 : -1,
        heightScale: 0.24,
        walkPhase: lifeSec * 4.2,
      },
      {
        sprite: 's3_jar_woman',
        u: 0.48,
        v: 0.87,
        facing: -1,
        heightScale: 0.23,
        bobAmount: 0.014,
      },
      {
        sprite: 'u3_gal_fisher',
        u: 0.61 - Math.sin(lifeSec * 0.34) * 0.04,
        v: 0.83,
        facing: -1,
        heightScale: 0.24,
        walkPhase: lifeSec * 3.8,
      },
      {
        sprite: 't4_girl_braids',
        u: 0.74,
        v: 0.86,
        facing: -1,
        heightScale: 0.22,
        bobAmount: 0.015,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'highlands');
    return;
  }

  if (sceneId === 'u3-trans-4' && shotId === 3) {
    // Plano 4: Comunidad conectada (blankets strictly on far rim v=0.44..0.58, open plaza v=0.68..0.92)
    const condorU = 0.20 + ((lifeSec * 0.036) % 0.62);
    const [cx, cy] = toPx(condorU, 0.15 + Math.sin(lifeSec * 0.8) * 0.02);
    drawWatercolorCondor(ctx, cx, cy, H * 0.068, lifeSec * 2.2, 1, 0.9);

    renderActors(ctx, bank, W, H, [
      {
        sprite: 'u3_gal_fisher',
        u: 0.26 + Math.sin(lifeSec * 0.32) * 0.04,
        v: 0.79,
        facing: 1,
        heightScale: 0.23,
        walkPhase: lifeSec * 3.8,
      },
      {
        sprite: 't4_trader',
        u: 0.43,
        v: 0.84,
        facing: 1,
        heightScale: 0.24,
        bobAmount: 0.014,
      },
      {
        sprite: 's3_jar_woman',
        u: 0.56,
        v: 0.82,
        facing: -1,
        heightScale: 0.23,
        bobAmount: 0.014,
      },
      {
        sprite: 'u3_amaz_girl',
        u: 0.73 - Math.sin(lifeSec * 0.36) * 0.04,
        v: 0.80,
        facing: -1,
        heightScale: 0.23,
        walkPhase: lifeSec * 4.0,
      },
      {
        sprite: 't4_girl_braids',
        u: 0.49 + Math.sin(lifeSec * 0.4) * 0.06,
        v: 0.91,
        facing: Math.cos(lifeSec * 0.4) >= 0 ? 1 : -1,
        heightScale: 0.22,
        walkPhase: lifeSec * 4.2,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'highlands');
    return;
  }

  if (sceneId === 'u3-trans-5' && shotId === 1) {
    // Plano 2: Excavación en Hadar (tent & string-gridded trench back v=0.46..0.65, flat expedition track bottom 25%)
    const walkSci = 0.46 + Math.sin(lifeSec * 0.34) * 0.08;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 'u3_biologist',
        u: 0.28 + Math.sin(lifeSec * 0.3) * 0.04,
        v: 0.86,
        facing: 1,
        heightScale: 0.24,
        walkPhase: lifeSec * 3.8,
      },
      {
        sprite: 't5_arch_man',
        u: walkSci,
        v: 0.82,
        facing: Math.cos(lifeSec * 0.34) >= 0 ? 1 : -1,
        heightScale: 0.24,
        walkPhase: lifeSec * 4.0,
      },
      {
        sprite: 't5_arch_woman',
        u: 0.65,
        v: 0.85,
        facing: -1,
        heightScale: 0.23,
        actionBend: 0.35 + Math.sin(lifeSec * 1.6) * 0.18,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'highlands');
    return;
  }

  if (sceneId === 'u3-trans-5' && shotId === 2) {
    // Plano 3: Marcha erguida en la sabana (completely open golden-red savanna footpath across bottom 26%)
    const trek = (lifeSec * 0.055) % 1;
    const baseU = 0.16 + trek * 0.68;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 't1_man',
        u: Math.min(0.88, baseU + 0.07),
        v: 0.85,
        facing: 1,
        heightScale: 0.25,
        walkPhase: lifeSec * 4.6,
      },
      {
        sprite: 't1_woman',
        u: baseU,
        v: 0.88,
        facing: 1,
        heightScale: 0.24,
        walkPhase: lifeSec * 4.5 + 1.0,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'highlands');
    return;
  }

  if (sceneId === 'u3-trans-5' && shotId === 3) {
    // Plano 4: Manos libres y herramientas (rock shelter & tool slab back-left v=0.55..0.70, flat open clearing bottom 26%)
    drawStreamGlints(ctx, W, H, lifeSec, 0.72, 0.22, 0.44, 0.16, 6);
    const walkW = 0.56 + Math.sin(lifeSec * 0.34) * 0.07;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 't1_man',
        u: 0.34,
        v: 0.83,
        facing: 1,
        heightScale: 0.25,
        actionBend: 0.35 + Math.sin(lifeSec * 1.9) * 0.2,
      },
      {
        sprite: 't1_woman',
        u: walkW,
        v: 0.85,
        facing: Math.cos(lifeSec * 0.34) >= 0 ? 1 : -1,
        heightScale: 0.24,
        walkPhase: lifeSec * 4.0,
      },
      {
        sprite: 't1_child',
        u: 0.45,
        v: 0.89,
        facing: -1,
        heightScale: 0.21,
        bobAmount: 0.014,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'highlands');
    return;
  }

  if (sceneId === 'u3-amaz-1' && shotId === 1) {
    // Plano 2: Selva del Oriente (vast emerald rainforest canopy, flat mossy lookout path bottom 26%)
    for (let m = 0; m < 3; m++) {
      const mp = (lifeSec * (0.048 + m * 0.008) + m * 0.31) % 1;
      const [mx, my] = toPx(0.10 + mp * 0.80, 0.22 + m * 0.055 + Math.sin(lifeSec * 1.6 + m * 2.1) * 0.025);
      drawWatercolorMacaw(ctx, mx, my, H * (0.048 - m * 0.005), lifeSec * 7.2 + m * 1.4, 1, 0.94);
    }
    const girlWalk = 0.25 + Math.sin(lifeSec * 0.32) * 0.06;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 'u3_amaz_girl',
        u: girlWalk,
        v: 0.90,
        facing: Math.cos(lifeSec * 0.32) >= 0 ? 1 : -1,
        heightScale: 0.24,
        walkPhase: lifeSec * 4.0,
      },
      {
        sprite: 'u3_amaz_elder',
        u: 0.61,
        v: 0.90,
        facing: -1,
        heightScale: 0.24,
        bobAmount: 0.015,
      },
      {
        sprite: 'u3_biologist',
        u: 0.74,
        v: 0.89,
        facing: -1,
        heightScale: 0.24,
        walkPhase: lifeSec * 2.2,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'jungle');
    return;
  }

  if (sceneId === 'u3-amaz-1' && shotId === 2) {
    // Plano 3: Cordilleras y volcanes (Sumaco left-center, Reventador steaming right-center, flat ochre path v=0.75..0.93)
    for (let s = 0; s < 5; s++) {
      const sp = (lifeSec * 0.22 + s * 0.2) % 1;
      const sx = W * (0.715 + sp * 0.09) + Math.sin(lifeSec * 0.9 + s * 1.8) * 10;
      const sy = H * (0.295 - sp * 0.16);
      ctx.fillStyle = `rgba(235, 232, 226, ${((1 - sp) * 0.24).toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(sx, sy, 12 + sp * 26, 8 + sp * 15, -0.25, 0, Math.PI * 2);
      ctx.fill();
    }
    const c1 = 0.18 + ((lifeSec * 0.032) % 0.64);
    const [c1x, c1y] = toPx(c1, 0.16 + Math.sin(lifeSec * 0.8) * 0.02);
    drawWatercolorCondor(ctx, c1x, c1y, H * 0.064, lifeSec * 2.1, 1, 0.9);
    const c2 = 0.82 - ((lifeSec * 0.026 + 0.35) % 0.64);
    const [c2x, c2y] = toPx(c2, 0.22 + Math.cos(lifeSec * 0.7) * 0.018);
    drawWatercolorCondor(ctx, c2x, c2y, H * 0.052, lifeSec * 2.3 + 1.1, -1, 0.86);

    renderActors(ctx, bank, W, H, [
      {
        sprite: 'u3_biologist',
        u: 0.28 + Math.sin(lifeSec * 0.28) * 0.03,
        v: 0.88,
        facing: 1,
        heightScale: 0.23,
        walkPhase: lifeSec * 3.2,
      },
      {
        sprite: 'u3_amaz_elder',
        u: 0.45,
        v: 0.89,
        facing: 1,
        heightScale: 0.23,
        bobAmount: 0.015,
      },
      {
        sprite: 'u3_amaz_girl',
        u: 0.66 - Math.sin(lifeSec * 0.34) * 0.04,
        v: 0.89,
        facing: -1,
        heightScale: 0.23,
        walkPhase: lifeSec * 3.6,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'highlands');
    return;
  }

  if (sceneId === 'u3-amaz-1' && shotId === 3) {
    // Plano 4: Alto y Bajo Oriente (hillside thatched huts back-left, silver river plain right, clear dirt terrace bottom 26%)
    drawStreamGlints(ctx, W, H, lifeSec, 0.69, 0.14, 0.38, 0.10, 6);
    for (let m = 0; m < 2; m++) {
      const mp = (lifeSec * (0.052 + m * 0.01) + m * 0.45) % 1;
      const [mx, my] = toPx(0.32 + mp * 0.62, 0.19 + m * 0.06 + Math.sin(lifeSec * 1.4 + m) * 0.02);
      drawWatercolorMacaw(ctx, mx, my, H * (0.046 - m * 0.006), lifeSec * 7.5 + m, 1, 0.92);
    }
    const boyWalk = 0.66 + Math.sin(lifeSec * 0.35) * 0.06;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 'u3_amaz_flute',
        u: 0.24,
        v: 0.90,
        facing: 1,
        heightScale: 0.24,
        bobAmount: 0.018,
      },
      {
        sprite: 'u3_amaz_elder',
        u: 0.46,
        v: 0.89,
        facing: 1,
        heightScale: 0.24,
        bobAmount: 0.014,
      },
      {
        sprite: 'u3_amaz4_boy',
        u: boyWalk,
        v: 0.91,
        facing: Math.cos(lifeSec * 0.35) >= 0 ? 1 : -1,
        heightScale: 0.23,
        walkPhase: lifeSec * 4.0,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'jungle');
    return;
  }

  if (sceneId === 'u3-amaz-2' && shotId === 1) {
    // Plano 2: Tres grandes cuencas (three turquoise rivers converging, clear sandy bluff bottom 24%)
    drawStreamGlints(ctx, W, H, lifeSec, 0.18, 0.18, 0.56, 0.14, 7);
    drawStreamGlints(ctx, W, H, lifeSec, 0.60, 0.20, 0.56, 0.14, 7);
    drawStreamGlints(ctx, W, H, lifeSec, 0.43, 0.16, 0.32, 0.10, 5);
    for (let m = 0; m < 2; m++) {
      const mp = (lifeSec * (0.048 + m * 0.01) + m * 0.5) % 1;
      const [mx, my] = toPx(0.14 + mp * 0.74, 0.20 + m * 0.055 + Math.sin(lifeSec * 1.5 + m * 1.8) * 0.02);
      drawWatercolorMacaw(ctx, mx, my, H * (0.048 - m * 0.006), lifeSec * 7.2 + m * 1.7, 1, 0.92);
    }
    renderActors(ctx, bank, W, H, [
      {
        sprite: 'u3_biologist',
        u: 0.27 + Math.sin(lifeSec * 0.28) * 0.03,
        v: 0.91,
        facing: 1,
        heightScale: 0.23,
        walkPhase: lifeSec * 3.1,
      },
      {
        sprite: 'u3_amaz_girl',
        u: 0.48,
        v: 0.90,
        facing: 1,
        heightScale: 0.23,
        bobAmount: 0.016,
      },
      {
        sprite: 'u3_amaz_elder',
        u: 0.68 - Math.sin(lifeSec * 0.3) * 0.03,
        v: 0.91,
        facing: -1,
        heightScale: 0.23,
        walkPhase: lifeSec * 3.0,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'jungle');
    return;
  }

  if (sceneId === 'u3-amaz-2' && shotId === 2) {
    // Plano 3: Napo, Pastaza y Santiago (wide calm confluence v=0.50..0.69, flat pale sandy beach bottom 30%)
    drawStreamGlints(ctx, W, H, lifeSec, 0.08, 0.84, 0.52, 0.14, 14);
    for (let m = 0; m < 2; m++) {
      const mp = (lifeSec * (0.05 + m * 0.009) + m * 0.42) % 1;
      const [mx, my] = toPx(0.12 + mp * 0.76, 0.18 + m * 0.06 + Math.sin(lifeSec * 1.5 + m) * 0.02);
      drawWatercolorMacaw(ctx, mx, my, H * (0.048 - m * 0.005), lifeSec * 7.6 + m, 1, 0.94);
    }
    const fishCycle = (lifeSec * 0.42) % 1;
    if (fishCycle < 0.38) {
      const [fx, fy] = toPx(0.28 + Math.sin(Math.floor(lifeSec * 0.42)) * 0.08, 0.62 - Math.sin((fishCycle / 0.38) * Math.PI) * 0.045);
      drawWatercolorFish(ctx, fx, fy, H * 0.038, lifeSec * 9.5, 1, '#D98E4A', 0.92);
    }
    const canoeGlide = Math.sin(simSec * 0.14) * 0.5 + 0.5;
    const canoeU = 0.72 - canoeGlide * 0.30;
    const canoeV = 0.65 + Math.sin(lifeSec * 2.0) * 0.006;
    const girlWalk = 0.31 + Math.sin(lifeSec * 0.34) * 0.05;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 'u3_canoe_paddler',
        u: canoeU,
        v: canoeV,
        facing: -1,
        heightScale: 0.25,
        actionBend: Math.sin(lifeSec * 3.2) * 0.11,
        actionThrust: Math.sin(lifeSec * 3.2) * 0.1,
      },
      {
        sprite: 'u3_amaz_girl',
        u: girlWalk,
        v: 0.90,
        facing: Math.cos(lifeSec * 0.34) >= 0 ? 1 : -1,
        heightScale: 0.24,
        walkPhase: lifeSec * 4.0,
      },
      {
        sprite: 'u3_amaz_elder',
        u: 0.64,
        v: 0.91,
        facing: -1,
        heightScale: 0.24,
        bobAmount: 0.014,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'jungle');
    return;
  }

  if (sceneId === 'u3-amaz-2' && shotId === 3) {
    // Plano 4: Lagunas amazónicas (mirror-like flooded lagoon v=0.52..0.77, dry brown viewing shore bottom 23%)
    drawStreamGlints(ctx, W, H, lifeSec, 0.18, 0.64, 0.54, 0.18, 12);
    for (let m = 0; m < 2; m++) {
      const mp = (lifeSec * (0.044 + m * 0.01) + m * 0.48) % 1;
      const [mx, my] = toPx(0.24 + mp * 0.54, 0.22 + m * 0.07 + Math.sin(lifeSec * 1.4 + m * 2) * 0.02);
      drawWatercolorMacaw(ctx, mx, my, H * (0.044 - m * 0.005), lifeSec * 7.4 + m, 1, 0.92);
    }
    const fishU = 0.26 + ((lifeSec * 0.07) % 0.48);
    const [fx, fy] = toPx(fishU, 0.72 + Math.sin(lifeSec * 3.0) * 0.012);
    drawWatercolorFish(ctx, fx, fy, H * 0.032, lifeSec * 8.0, 1, '#E0A15A', 0.85);

    const canoeGlide = Math.sin(simSec * 0.11) * 0.5 + 0.5;
    const canoeU = 0.62 - canoeGlide * 0.22;
    const canoeV = 0.68 + Math.sin(lifeSec * 1.9) * 0.006;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 'u3_canoe_paddler',
        u: canoeU,
        v: canoeV,
        facing: -1,
        heightScale: 0.24,
        actionBend: Math.sin(lifeSec * 2.8) * 0.1,
        actionThrust: Math.sin(lifeSec * 2.8) * 0.09,
      },
      {
        sprite: 'u3_amaz_girl',
        u: 0.28 + Math.sin(lifeSec * 0.3) * 0.04,
        v: 0.91,
        facing: 1,
        heightScale: 0.23,
        walkPhase: lifeSec * 3.6,
      },
      {
        sprite: 'u3_amaz_flute',
        u: 0.47,
        v: 0.92,
        facing: 1,
        heightScale: 0.23,
        bobAmount: 0.017,
      },
      {
        sprite: 'u3_biologist',
        u: 0.70,
        v: 0.91,
        facing: -1,
        heightScale: 0.23,
        bobAmount: 0.013,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'jungle');
    return;
  }

  if (sceneId === 'u3-amaz-3' && shotId === 1) {
    // Plano 2: Yuca, plátano y cacao (neat crop rows back v=0.35..0.75, flat reddish-brown path bottom 24%)
    for (let m = 0; m < 2; m++) {
      const mp = (lifeSec * (0.048 + m * 0.008) + m * 0.45) % 1;
      const [mx, my] = toPx(0.18 + mp * 0.64, 0.14 + m * 0.06 + Math.sin(lifeSec * 1.5 + m) * 0.02);
      drawWatercolorMacaw(ctx, mx, my, H * (0.046 - m * 0.005), lifeSec * 7.4 + m * 1.5, 1, 0.93);
    }
    const girlWalk = 0.54 + Math.sin(lifeSec * 0.34) * 0.06;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 'u3_amaz_hoe',
        u: 0.30,
        v: 0.90,
        facing: 1,
        heightScale: 0.24,
        actionBend: 0.28 + Math.sin(lifeSec * 2.1) * 0.2,
      },
      {
        sprite: 'u3_amaz_girl',
        u: girlWalk,
        v: 0.92,
        facing: Math.cos(lifeSec * 0.34) >= 0 ? 1 : -1,
        heightScale: 0.23,
        walkPhase: lifeSec * 4.0,
      },
      {
        sprite: 'u3_amaz_reach',
        u: 0.78,
        v: 0.89,
        facing: 1,
        heightScale: 0.24,
        actionBend: 0.22 + Math.sin(lifeSec * 1.5) * 0.15,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'jungle');
    return;
  }

  if (sceneId === 'u3-amaz-3' && shotId === 2) {
    // Plano 3: Bosque y pesca (emerald creek v=0.52..0.76, fish trap back-right, flat ochre bank bottom 22%)
    drawStreamGlints(ctx, W, H, lifeSec, 0.18, 0.48, 0.58, 0.14, 11);
    for (let m = 0; m < 2; m++) {
      const mp = (lifeSec * (0.05 + m * 0.01) + m * 0.42) % 1;
      const [mx, my] = toPx(0.28 + mp * 0.42, 0.18 + m * 0.06 + Math.sin(lifeSec * 1.6 + m) * 0.02);
      drawWatercolorMacaw(ctx, mx, my, H * (0.044 - m * 0.005), lifeSec * 7.6 + m, 1, 0.92);
    }
    const fishCycle = (lifeSec * 0.46) % 1;
    if (fishCycle < 0.36) {
      const [fx, fy] = toPx(0.45 + Math.sin(Math.floor(lifeSec * 0.46)) * 0.07, 0.67 - Math.sin((fishCycle / 0.36) * Math.PI) * 0.042);
      drawWatercolorFish(ctx, fx, fy, H * 0.036, lifeSec * 9.5, 1, '#D87D42', 0.92);
    }
    const boyWalk = 0.52 + Math.sin(lifeSec * 0.36) * 0.06;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 'u3_amaz_elder',
        u: 0.29,
        v: 0.91,
        facing: 1,
        heightScale: 0.23,
        bobAmount: 0.015,
      },
      {
        sprite: 'u3_amaz4_boy',
        u: boyWalk,
        v: 0.92,
        facing: Math.cos(lifeSec * 0.36) >= 0 ? 1 : -1,
        heightScale: 0.22,
        walkPhase: lifeSec * 4.1,
      },
      {
        sprite: 'u3_amaz_girl',
        u: 0.74,
        v: 0.90,
        facing: 1,
        heightScale: 0.23,
        bobAmount: 0.014,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'jungle');
    return;
  }

  if (sceneId === 'u3-amaz-3' && shotId === 3) {
    // Plano 4: Guayusa y medicina ancestral (maloca back-left, herb shelf back-right, swept-earth clearing bottom 28%)
    for (let s = 0; s < 4; s++) {
      const sp = (lifeSec * 0.18 + s * 0.25) % 1;
      const sx = W * (0.48 + Math.sin(lifeSec * 0.6 + s * 1.9) * 0.08);
      const sy = H * (0.58 - sp * 0.32);
      ctx.fillStyle = `rgba(255, 246, 205, ${((1 - sp) * 0.14).toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(sx, sy, 22 + sp * 28, 12 + sp * 18, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    const girlWalk = 0.43 + Math.sin(lifeSec * 0.3) * 0.05;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 'u3_amaz_flute',
        u: 0.27,
        v: 0.90,
        facing: 1,
        heightScale: 0.23,
        bobAmount: 0.018,
      },
      {
        sprite: 'u3_amaz_girl',
        u: girlWalk,
        v: 0.92,
        facing: Math.cos(lifeSec * 0.3) >= 0 ? 1 : -1,
        heightScale: 0.22,
        walkPhase: lifeSec * 3.6,
      },
      {
        sprite: 'u3_amaz_elder',
        u: 0.59,
        v: 0.89,
        facing: 1,
        heightScale: 0.23,
        bobAmount: 0.014,
      },
      {
        sprite: 'u3_amaz_reach',
        u: 0.74,
        v: 0.89,
        facing: -1,
        heightScale: 0.23,
        actionBend: 0.2 + Math.sin(lifeSec * 1.3) * 0.14,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'jungle');
    return;
  }

  if (sceneId === 'u3-amaz-4' && shotId === 1) {
    // Plano 2: Bloques petroleros (distant organized pads amid jungle, wide flat ochre trail bottom 32%)
    for (let m = 0; m < 2; m++) {
      const mp = (lifeSec * (0.048 + m * 0.008) + m * 0.48) % 1;
      const [mx, my] = toPx(0.10 + mp * 0.80, 0.14 + m * 0.055 + Math.sin(lifeSec * 1.4 + m) * 0.02);
      drawWatercolorMacaw(ctx, mx, my, H * (0.046 - m * 0.005), lifeSec * 7.2 + m * 1.4, 1, 0.92);
    }
    const bioWalk = 0.29 + Math.sin(lifeSec * 0.31) * 0.05;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 'u3_biologist',
        u: bioWalk,
        v: 0.90,
        facing: Math.cos(lifeSec * 0.31) >= 0 ? 1 : -1,
        heightScale: 0.24,
        walkPhase: lifeSec * 3.8,
      },
      {
        sprite: 'u3_amaz_elder',
        u: 0.52,
        v: 0.91,
        facing: -1,
        heightScale: 0.23,
        bobAmount: 0.014,
      },
      {
        sprite: 'u3_amaz4_boy',
        u: 0.70,
        v: 0.90,
        facing: -1,
        heightScale: 0.23,
        bobAmount: 0.015,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'jungle');
    return;
  }

  if (sceneId === 'u3-amaz-4' && shotId === 2) {
    // Plano 3: Controles y tecnología limpia (solar panels & clean pad back-center, wide inspection path bottom 30%)
    for (let g = 0; g < 4; g++) {
      const gp = (lifeSec * 0.75 + g * 0.25) % 1;
      const sx = W * (0.31 + g * 0.045);
      const sy = H * (0.57 + (g % 2) * 0.025);
      const ga = Math.sin(gp * Math.PI) * 0.6;
      ctx.fillStyle = `rgba(255, 255, 240, ${ga.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 2.5 + ga * 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let m = 0; m < 2; m++) {
      const mp = (lifeSec * (0.046 + m * 0.008) + m * 0.5) % 1;
      const [mx, my] = toPx(0.24 + mp * 0.54, 0.14 + m * 0.055 + Math.sin(lifeSec * 1.3 + m) * 0.02);
      drawWatercolorMacaw(ctx, mx, my, H * (0.044 - m * 0.005), lifeSec * 7.4 + m, 1, 0.9);
    }
    const bioWalk = 0.44 + Math.sin(lifeSec * 0.34) * 0.08;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 'u3_amaz_girl',
        u: 0.24,
        v: 0.90,
        facing: 1,
        heightScale: 0.23,
        bobAmount: 0.015,
      },
      {
        sprite: 'u3_biologist',
        u: bioWalk,
        v: 0.90,
        facing: Math.cos(lifeSec * 0.34) >= 0 ? 1 : -1,
        heightScale: 0.24,
        walkPhase: lifeSec * 4.0,
      },
      {
        sprite: 'u3_amaz4_boy',
        u: 0.68,
        v: 0.91,
        facing: -1,
        heightScale: 0.23,
        bobAmount: 0.015,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'jungle');
    return;
  }

  if (sceneId === 'u3-amaz-4' && shotId === 3) {
    // Plano 4: Cuidado de ríos y pueblos (clean turquoise river v=0.42..0.67, stilt houses back-left, dry sand path bottom 32%)
    drawStreamGlints(ctx, W, H, lifeSec, 0.12, 0.78, 0.44, 0.18, 15);
    for (let m = 0; m < 2; m++) {
      const mp = (lifeSec * (0.048 + m * 0.01) + m * 0.46) % 1;
      const [mx, my] = toPx(0.14 + mp * 0.74, 0.14 + m * 0.055 + Math.sin(lifeSec * 1.4 + m) * 0.02);
      drawWatercolorMacaw(ctx, mx, my, H * (0.046 - m * 0.005), lifeSec * 7.5 + m, 1, 0.93);
    }
    const fishCycle = (lifeSec * 0.4) % 1;
    if (fishCycle < 0.35) {
      const [fx, fy] = toPx(0.42, 0.60 - Math.sin((fishCycle / 0.35) * Math.PI) * 0.04);
      drawWatercolorFish(ctx, fx, fy, H * 0.036, lifeSec * 9.0, 1, '#3BA8C8', 0.9);
    }
    const canoeGlide = Math.sin(simSec * 0.13) * 0.5 + 0.5;
    const canoeU = 0.68 - canoeGlide * 0.28;
    const canoeV = 0.57 + Math.sin(lifeSec * 2.0) * 0.006;
    const girlWalk = 0.30 + Math.sin(lifeSec * 0.34) * 0.05;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 'u3_canoe_paddler',
        u: canoeU,
        v: canoeV,
        facing: -1,
        heightScale: 0.24,
        actionBend: Math.sin(lifeSec * 3.0) * 0.11,
        actionThrust: Math.sin(lifeSec * 3.0) * 0.1,
      },
      {
        sprite: 'u3_amaz_girl',
        u: girlWalk,
        v: 0.90,
        facing: Math.cos(lifeSec * 0.34) >= 0 ? 1 : -1,
        heightScale: 0.24,
        walkPhase: lifeSec * 4.0,
      },
      {
        sprite: 'u3_amaz_elder',
        u: 0.54,
        v: 0.91,
        facing: -1,
        heightScale: 0.23,
        bobAmount: 0.014,
      },
      {
        sprite: 'u3_biologist',
        u: 0.72,
        v: 0.90,
        facing: -1,
        heightScale: 0.23,
        bobAmount: 0.014,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'jungle');
    return;
  }

  if (sceneId === 'u3-amaz-5' && shotId === 1) {
    // Plano 2: Siona, Secoya y Cofán (open thatched houses back-center/right, swept-earth plaza bottom 28%)
    for (let m = 0; m < 2; m++) {
      const mp = (lifeSec * (0.048 + m * 0.008) + m * 0.45) % 1;
      const [mx, my] = toPx(0.14 + mp * 0.72, 0.14 + m * 0.06 + Math.sin(lifeSec * 1.4 + m) * 0.02);
      drawWatercolorMacaw(ctx, mx, my, H * (0.046 - m * 0.005), lifeSec * 7.4 + m * 1.5, 1, 0.93);
    }
    const girlWalk = 0.27 + Math.sin(lifeSec * 0.34) * 0.06;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 'u3_amaz_girl',
        u: girlWalk,
        v: 0.90,
        facing: Math.cos(lifeSec * 0.34) >= 0 ? 1 : -1,
        heightScale: 0.24,
        walkPhase: lifeSec * 4.0,
      },
      {
        sprite: 'u3_amaz_elder',
        u: 0.49,
        v: 0.90,
        facing: 1,
        heightScale: 0.24,
        bobAmount: 0.015,
      },
      {
        sprite: 'u3_amaz_flute',
        u: 0.69,
        v: 0.91,
        facing: -1,
        heightScale: 0.23,
        bobAmount: 0.017,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'jungle');
    return;
  }

  if (sceneId === 'u3-amaz-5' && shotId === 2) {
    // Plano 3: Shuar, Achuar y Záparo (grand oval jea/maloca back-left, misty foothills, flat courtyard bottom 24%)
    for (let m = 0; m < 2; m++) {
      const mp = (lifeSec * (0.05 + m * 0.008) + m * 0.46) % 1;
      const [mx, my] = toPx(0.20 + mp * 0.60, 0.14 + m * 0.055 + Math.sin(lifeSec * 1.5 + m) * 0.02);
      drawWatercolorMacaw(ctx, mx, my, H * (0.045 - m * 0.005), lifeSec * 7.6 + m, 1, 0.92);
    }
    const boyWalk = 0.65 + Math.sin(lifeSec * 0.36) * 0.06;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 'u3_amaz_flute',
        u: 0.26,
        v: 0.91,
        facing: 1,
        heightScale: 0.23,
        bobAmount: 0.018,
      },
      {
        sprite: 'u3_amaz_elder',
        u: 0.46,
        v: 0.90,
        facing: 1,
        heightScale: 0.23,
        bobAmount: 0.015,
      },
      {
        sprite: 'u3_amaz4_boy',
        u: boyWalk,
        v: 0.92,
        facing: Math.cos(lifeSec * 0.36) >= 0 ? 1 : -1,
        heightScale: 0.22,
        walkPhase: lifeSec * 4.1,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'jungle');
    return;
  }

  if (sceneId === 'u3-amaz-5' && shotId === 3) {
    // Plano 4: Quichuas y Huaorani (round huts far left bank, wide turquoise river v=0.48..0.69, flat sand shore bottom 30%)
    drawStreamGlints(ctx, W, H, lifeSec, 0.08, 0.84, 0.50, 0.15, 14);
    for (let m = 0; m < 2; m++) {
      const mp = (lifeSec * (0.046 + m * 0.009) + m * 0.44) % 1;
      const [mx, my] = toPx(0.16 + mp * 0.68, 0.15 + m * 0.055 + Math.sin(lifeSec * 1.4 + m) * 0.02);
      drawWatercolorMacaw(ctx, mx, my, H * (0.046 - m * 0.005), lifeSec * 7.4 + m, 1, 0.93);
    }
    const canoeGlide = Math.sin(simSec * 0.13) * 0.5 + 0.5;
    const canoeU = 0.68 - canoeGlide * 0.28;
    const canoeV = 0.61 + Math.sin(lifeSec * 2.0) * 0.006;
    const girlWalk = 0.30 + Math.sin(lifeSec * 0.34) * 0.05;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 'u3_canoe_paddler',
        u: canoeU,
        v: canoeV,
        facing: -1,
        heightScale: 0.24,
        actionBend: Math.sin(lifeSec * 3.0) * 0.11,
        actionThrust: Math.sin(lifeSec * 3.0) * 0.1,
      },
      {
        sprite: 'u3_amaz_girl',
        u: girlWalk,
        v: 0.90,
        facing: Math.cos(lifeSec * 0.34) >= 0 ? 1 : -1,
        heightScale: 0.24,
        walkPhase: lifeSec * 4.0,
      },
      {
        sprite: 'u3_amaz_elder',
        u: 0.54,
        v: 0.91,
        facing: -1,
        heightScale: 0.23,
        bobAmount: 0.014,
      },
      {
        sprite: 'u3_amaz_reach',
        u: 0.72,
        v: 0.90,
        facing: -1,
        heightScale: 0.23,
        actionBend: 0.2 + Math.sin(lifeSec * 1.4) * 0.13,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'jungle');
    return;
  }

  if (sceneId === 'u3-gal-1' && shotId === 1) {
    // Plano 2: 7880 km² en el Pacífico (sparkling ocean v=0.42..0.74, distant volcanic islands, flat sandy terrace u=0.16..0.84 bottom 26%)
    drawOceanFoamWaves(ctx, toPx, 1.0, lifeSec, 0.06, 0.88, 0.52, 0.72, 10);
    for (let p = 0; p < 2; p++) {
      const pp = (lifeSec * (0.044 + p * 0.008) + p * 0.48) % 1;
      const [px, py] = toPx(0.10 + pp * 0.80, 0.16 + p * 0.06 + Math.sin(lifeSec * 1.1 + p) * 0.025);
      drawWatercolorPelican(ctx, px, py, H * (0.056 - p * 0.008), lifeSec * 3.8 + p * 1.4, 1, 0.92);
    }
    const girlWalk = 0.31 + Math.sin(lifeSec * 0.34) * 0.05;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 'u3_gal3_girl',
        u: girlWalk,
        v: 0.90,
        facing: Math.cos(lifeSec * 0.34) >= 0 ? 1 : -1,
        heightScale: 0.24,
        walkPhase: lifeSec * 4.0,
      },
      {
        sprite: 'u3_biologist',
        u: 0.55,
        v: 0.90,
        facing: -1,
        heightScale: 0.24,
        bobAmount: 0.014,
      },
      {
        sprite: 'u3_gal_booby',
        u: 0.71,
        v: 0.91,
        facing: -1,
        heightScale: 0.15,
        bobAmount: 0.015,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'ocean');
    return;
  }

  if (sceneId === 'u3-gal-1' && shotId === 2) {
    // Plano 3: Trece islas mayores (opuntia cacti far edges, volcanic island chain & Bartolomé rock, flat ochre ridge u=0.18..0.82 bottom 24%)
    drawStreamGlints(ctx, W, H, lifeSec, 0.48, 0.42, 0.48, 0.20, 12);
    for (let p = 0; p < 2; p++) {
      const pp = (lifeSec * (0.042 + p * 0.009) + p * 0.52) % 1;
      const [px, py] = toPx(0.14 + pp * 0.74, 0.15 + p * 0.055 + Math.sin(lifeSec * 1.0 + p) * 0.02);
      drawWatercolorPelican(ctx, px, py, H * (0.055 - p * 0.008), lifeSec * 3.6 + p, 1, 0.92);
    }
    const girlWalk = 0.69 - Math.sin(lifeSec * 0.32) * 0.04;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 'u3_gal_fisher',
        u: 0.30,
        v: 0.91,
        facing: 1,
        heightScale: 0.23,
        bobAmount: 0.014,
      },
      {
        sprite: 'u3_biologist',
        u: 0.51,
        v: 0.90,
        facing: -1,
        heightScale: 0.23,
        bobAmount: 0.015,
      },
      {
        sprite: 'u3_gal4_girl',
        u: girlWalk,
        v: 0.91,
        facing: Math.cos(lifeSec * 0.32) >= 0 ? -1 : 1,
        heightScale: 0.23,
        walkPhase: lifeSec * 3.8,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'ocean');
    return;
  }

  if (sceneId === 'u3-gal-1' && shotId === 3) {
    // Plano 4: Islotes y roca negra (black lava islets in turquoise cove v=0.44..0.72, clear pale sand beach bottom 28%)
    drawOceanFoamWaves(ctx, toPx, 1.0, lifeSec, 0.10, 0.80, 0.62, 0.71, 9);
    for (let p = 0; p < 2; p++) {
      const pp = (lifeSec * (0.046 + p * 0.008) + p * 0.45) % 1;
      const [px, py] = toPx(0.12 + pp * 0.76, 0.15 + p * 0.06 + Math.sin(lifeSec * 1.15 + p) * 0.025);
      drawWatercolorPelican(ctx, px, py, H * (0.056 - p * 0.008), lifeSec * 3.9 + p, 1, 0.92);
    }
    const fishCycle = (lifeSec * 0.44) % 1;
    if (fishCycle < 0.36) {
      const [fx, fy] = toPx(0.49, 0.59 - Math.sin((fishCycle / 0.36) * Math.PI) * 0.045);
      drawWatercolorFish(ctx, fx, fy, H * 0.036, lifeSec * 9.5, 1, '#3B9EC4', 0.9);
    }
    const girlWalk = 0.49 + Math.sin(lifeSec * 0.34) * 0.05;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 'u3_gal_iguana',
        u: 0.27,
        v: 0.91,
        facing: 1,
        heightScale: 0.14,
        bobAmount: 0.012,
      },
      {
        sprite: 'u3_gal4_girl',
        u: girlWalk,
        v: 0.90,
        facing: Math.cos(lifeSec * 0.34) >= 0 ? 1 : -1,
        heightScale: 0.24,
        walkPhase: lifeSec * 4.0,
      },
      {
        sprite: 'u3_gal_booby',
        u: 0.72,
        v: 0.91,
        facing: -1,
        heightScale: 0.15,
        bobAmount: 0.015,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'ocean');
    return;
  }

  if (sceneId === 'u3-gal-2' && shotId === 1) {
    // Plano 2: Volcanes del oeste (Wolf, Cerro Azul, steaming Fernandina at u=0.82,v=0.30, flat ochre lookout bottom 28%)
    for (let s = 0; s < 5; s++) {
      const sp = (lifeSec * 0.2 + s * 0.2) % 1;
      const sx = W * (0.825 + sp * 0.08) + Math.sin(lifeSec * 0.8 + s * 1.9) * 10;
      const sy = H * (0.30 - sp * 0.16);
      ctx.fillStyle = `rgba(242, 240, 236, ${((1 - sp) * 0.25).toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(sx, sy, 12 + sp * 28, 8 + sp * 16, -0.2, 0, Math.PI * 2);
      ctx.fill();
    }
    drawStreamGlints(ctx, W, H, lifeSec, 0.52, 0.42, 0.52, 0.14, 12);
    for (let p = 0; p < 2; p++) {
      const pp = (lifeSec * (0.042 + p * 0.008) + p * 0.48) % 1;
      const [px, py] = toPx(0.14 + pp * 0.72, 0.14 + p * 0.06 + Math.sin(lifeSec * 1.0 + p) * 0.02);
      drawWatercolorPelican(ctx, px, py, H * (0.052 - p * 0.008), lifeSec * 3.7 + p, 1, 0.91);
    }
    const bioWalk = 0.31 + Math.sin(lifeSec * 0.31) * 0.05;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 'u3_biologist',
        u: bioWalk,
        v: 0.90,
        facing: Math.cos(lifeSec * 0.31) >= 0 ? 1 : -1,
        heightScale: 0.24,
        walkPhase: lifeSec * 3.8,
      },
      {
        sprite: 'u3_gal3_girl',
        u: 0.54,
        v: 0.90,
        facing: 1,
        heightScale: 0.23,
        bobAmount: 0.015,
      },
      {
        sprite: 'u3_gal_fisher',
        u: 0.71,
        v: 0.91,
        facing: -1,
        heightScale: 0.23,
        bobAmount: 0.014,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'ocean');
    return;
  }

  if (sceneId === 'u3-gal-2' && shotId === 2) {
    // Plano 3: Cráter de agua dulce (Laguna El Junco v=0.40..0.64, garúa mist clouds, clear rim path bottom 22%)
    drawStreamGlints(ctx, W, H, lifeSec, 0.28, 0.42, 0.46, 0.14, 11);
    for (let s = 0; s < 4; s++) {
      const sp = (lifeSec * 0.14 + s * 0.25) % 1;
      const sx = W * (0.12 + sp * 0.76);
      const sy = H * (0.28 + Math.sin(lifeSec * 0.5 + s * 1.7) * 0.04);
      ctx.fillStyle = `rgba(248, 252, 250, ${(Math.sin(sp * Math.PI) * 0.16).toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(sx, sy, 48, 16, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let p = 0; p < 2; p++) {
      const pp = (lifeSec * (0.04 + p * 0.009) + p * 0.5) % 1;
      const [px, py] = toPx(0.18 + pp * 0.64, 0.16 + p * 0.055 + Math.sin(lifeSec * 1.1 + p) * 0.02);
      drawWatercolorPelican(ctx, px, py, H * (0.05 - p * 0.007), lifeSec * 3.8 + p, 1, 0.9);
    }
    const girlWalk = 0.29 + Math.sin(lifeSec * 0.32) * 0.05;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 'u3_gal3_girl',
        u: girlWalk,
        v: 0.91,
        facing: Math.cos(lifeSec * 0.32) >= 0 ? 1 : -1,
        heightScale: 0.23,
        walkPhase: lifeSec * 3.8,
      },
      {
        sprite: 'u3_biologist',
        u: 0.50,
        v: 0.90,
        facing: 1,
        heightScale: 0.23,
        bobAmount: 0.014,
      },
      {
        sprite: 'u3_gal_fisher',
        u: 0.71,
        v: 0.91,
        facing: -1,
        heightScale: 0.23,
        bobAmount: 0.014,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'highlands');
    return;
  }

  if (sceneId === 'u3-gal-2' && shotId === 3) {
    // Plano 4: Vida marina en la costa (crystal turquoise reef lagoon v=0.30..0.63, wide ivory sand bottom 35%)
    drawOceanFoamWaves(ctx, toPx, 1.0, lifeSec, 0.04, 0.92, 0.53, 0.63, 10);
    for (let f = 0; f < 2; f++) {
      const fp = (lifeSec * (0.08 + f * 0.02) + f * 0.48) % 1;
      const [fx, fy] = toPx(0.18 + fp * 0.64, 0.45 + f * 0.07 + Math.sin(lifeSec * 2.4 + f * 2) * 0.015);
      drawWatercolorFish(ctx, fx, fy, H * (0.036 - f * 0.005), lifeSec * 8.5 + f, 1, f === 0 ? '#2E8FB8' : '#E09B54', 0.88);
    }
    for (let p = 0; p < 2; p++) {
      const pp = (lifeSec * (0.045 + p * 0.008) + p * 0.46) % 1;
      const [px, py] = toPx(0.12 + pp * 0.76, 0.14 + p * 0.055 + Math.sin(lifeSec * 1.1 + p) * 0.02);
      drawWatercolorPelican(ctx, px, py, H * (0.054 - p * 0.008), lifeSec * 3.8 + p, 1, 0.92);
    }
    const girlWalk = 0.48 + Math.sin(lifeSec * 0.34) * 0.06;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 'u3_gal_iguana',
        u: 0.26,
        v: 0.90,
        facing: 1,
        heightScale: 0.14,
        bobAmount: 0.012,
      },
      {
        sprite: 'u3_gal4_girl',
        u: girlWalk,
        v: 0.91,
        facing: Math.cos(lifeSec * 0.34) >= 0 ? 1 : -1,
        heightScale: 0.24,
        walkPhase: lifeSec * 4.0,
      },
      {
        sprite: 'u3_gal_booby',
        u: 0.72,
        v: 0.90,
        facing: -1,
        heightScale: 0.15,
        bobAmount: 0.015,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'ocean');
    return;
  }

  if (sceneId === 'u3-gal-3' && shotId === 1) {
    // Plano 2: Turismo ecológico (wooden deck back-center, white sailboat on horizon, flat ochre trail bottom 32%)
    drawStreamGlints(ctx, W, H, lifeSec, 0.20, 0.60, 0.40, 0.14, 11);
    for (let p = 0; p < 2; p++) {
      const pp = (lifeSec * (0.044 + p * 0.008) + p * 0.48) % 1;
      const [px, py] = toPx(0.10 + pp * 0.80, 0.15 + p * 0.06 + Math.sin(lifeSec * 1.1 + p) * 0.02);
      drawWatercolorPelican(ctx, px, py, H * (0.054 - p * 0.008), lifeSec * 3.8 + p, 1, 0.92);
    }
    const bioWalk = 0.29 + Math.sin(lifeSec * 0.31) * 0.05;
    const girlWalk = 0.70 - Math.sin(lifeSec * 0.33) * 0.04;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 'u3_biologist',
        u: bioWalk,
        v: 0.90,
        facing: Math.cos(lifeSec * 0.31) >= 0 ? 1 : -1,
        heightScale: 0.24,
        walkPhase: lifeSec * 3.8,
      },
      {
        sprite: 'u3_gal3_girl',
        u: 0.50,
        v: 0.90,
        facing: 1,
        heightScale: 0.23,
        bobAmount: 0.015,
      },
      {
        sprite: 'u3_gal4_girl',
        u: girlWalk,
        v: 0.91,
        facing: Math.cos(lifeSec * 0.33) >= 0 ? -1 : 1,
        heightScale: 0.23,
        walkPhase: lifeSec * 3.9,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'ocean');
    return;
  }

  if (sceneId === 'u3-gal-3' && shotId === 2) {
    // Plano 3: Iguanas y piqueros (volcanic tide ledges mid-left, breaking sapphire surf mid-right, flat sand beach bottom 34%)
    drawOceanFoamWaves(ctx, toPx, 1.0, lifeSec, 0.48, 0.48, 0.38, 0.54, 10);
    for (let p = 0; p < 2; p++) {
      const pp = (lifeSec * (0.046 + p * 0.009) + p * 0.45) % 1;
      const [px, py] = toPx(0.14 + pp * 0.74, 0.14 + p * 0.055 + Math.sin(lifeSec * 1.15 + p) * 0.02);
      drawWatercolorPelican(ctx, px, py, H * (0.054 - p * 0.008), lifeSec * 3.9 + p, 1, 0.92);
    }
    const girlWalk = 0.72 - Math.sin(lifeSec * 0.32) * 0.04;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 'u3_gal_iguana',
        u: 0.31,
        v: 0.90,
        facing: 1,
        heightScale: 0.15,
        bobAmount: 0.013,
      },
      {
        sprite: 'u3_gal_booby',
        u: 0.50,
        v: 0.91,
        facing: 1,
        heightScale: 0.16,
        bobAmount: 0.016,
      },
      {
        sprite: 'u3_gal3_girl',
        u: girlWalk,
        v: 0.90,
        facing: Math.cos(lifeSec * 0.32) >= 0 ? -1 : 1,
        heightScale: 0.24,
        walkPhase: lifeSec * 3.8,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'ocean');
    return;
  }

  if (sceneId === 'u3-gal-3' && shotId === 3) {
    // Plano 4: Café y caña en la altura (farmhouse back-left, sugarcane/coffee/cotton/fruit rows, flat farm road bottom 22%)
    for (let s = 0; s < 4; s++) {
      const sp = (lifeSec * 0.14 + s * 0.25) % 1;
      const sx = W * (0.14 + sp * 0.72);
      const sy = H * (0.31 + Math.sin(lifeSec * 0.5 + s * 1.9) * 0.03);
      ctx.fillStyle = `rgba(250, 252, 248, ${(Math.sin(sp * Math.PI) * 0.15).toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(sx, sy, 46, 15, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let p = 0; p < 2; p++) {
      const pp = (lifeSec * (0.04 + p * 0.008) + p * 0.52) % 1;
      const [px, py] = toPx(0.16 + pp * 0.68, 0.15 + p * 0.05 + Math.sin(lifeSec * 1.0 + p) * 0.02);
      drawWatercolorPelican(ctx, px, py, H * (0.048 - p * 0.007), lifeSec * 3.6 + p, 1, 0.88);
    }
    const girlWalk = 0.50 + Math.sin(lifeSec * 0.34) * 0.06;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 'u3_gal_fisher',
        u: 0.28,
        v: 0.91,
        facing: 1,
        heightScale: 0.23,
        actionBend: 0.22 + Math.sin(lifeSec * 1.7) * 0.15,
      },
      {
        sprite: 'u3_gal3_girl',
        u: girlWalk,
        v: 0.92,
        facing: Math.cos(lifeSec * 0.34) >= 0 ? 1 : -1,
        heightScale: 0.23,
        walkPhase: lifeSec * 4.0,
      },
      {
        sprite: 'u3_biologist',
        u: 0.74,
        v: 0.90,
        facing: 1,
        heightScale: 0.23,
        bobAmount: 0.014,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'highlands');
    return;
  }

  if (sceneId === 'u3-gal-4' && shotId === 1) {
    // Plano 2: Ley Especial de 1998 (ranger hut & marine reserve buoy mid-bay, flat ochre promenade bottom 28%)
    drawStreamGlints(ctx, W, H, lifeSec, 0.14, 0.74, 0.44, 0.22, 13);
    for (let p = 0; p < 2; p++) {
      const pp = (lifeSec * (0.044 + p * 0.008) + p * 0.48) % 1;
      const [px, py] = toPx(0.12 + pp * 0.76, 0.14 + p * 0.06 + Math.sin(lifeSec * 1.1 + p) * 0.02);
      drawWatercolorPelican(ctx, px, py, H * (0.054 - p * 0.008), lifeSec * 3.8 + p, 1, 0.92);
    }
    const bioWalk = 0.29 + Math.sin(lifeSec * 0.31) * 0.05;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 'u3_biologist',
        u: bioWalk,
        v: 0.90,
        facing: Math.cos(lifeSec * 0.31) >= 0 ? 1 : -1,
        heightScale: 0.24,
        walkPhase: lifeSec * 3.8,
      },
      {
        sprite: 'u3_gal4_girl',
        u: 0.52,
        v: 0.90,
        facing: 1,
        heightScale: 0.23,
        bobAmount: 0.015,
      },
      {
        sprite: 'u3_gal_fisher',
        u: 0.72,
        v: 0.91,
        facing: -1,
        heightScale: 0.23,
        bobAmount: 0.014,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'ocean');
    return;
  }

  if (sceneId === 'u3-gal-4' && shotId === 2) {
    // Plano 3: Especies con veda controlada (dock platform with baskets/crates left, moored boats right, flat sandy path bottom 34%)
    drawStreamGlints(ctx, W, H, lifeSec, 0.34, 0.34, 0.36, 0.14, 10);
    for (let p = 0; p < 2; p++) {
      const pp = (lifeSec * (0.042 + p * 0.008) + p * 0.5) % 1;
      const [px, py] = toPx(0.14 + pp * 0.72, 0.14 + p * 0.055 + Math.sin(lifeSec * 1.05 + p) * 0.02);
      drawWatercolorPelican(ctx, px, py, H * (0.052 - p * 0.008), lifeSec * 3.7 + p, 1, 0.92);
    }
    const bioWalk = 0.50 + Math.sin(lifeSec * 0.32) * 0.06;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 'u3_gal_fisher',
        u: 0.28,
        v: 0.90,
        facing: 1,
        heightScale: 0.23,
        bobAmount: 0.014,
      },
      {
        sprite: 'u3_biologist',
        u: bioWalk,
        v: 0.91,
        facing: Math.cos(lifeSec * 0.32) >= 0 ? 1 : -1,
        heightScale: 0.24,
        walkPhase: lifeSec * 3.9,
      },
      {
        sprite: 'u3_gal3_girl',
        u: 0.74,
        v: 0.90,
        facing: -1,
        heightScale: 0.23,
        bobAmount: 0.015,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'ocean');
    return;
  }

  if (sceneId === 'u3-gal-4' && shotId === 3) {
    // Plano 4: Especies protegidas sin captura (untouched marine sanctuary bay v=0.36..0.64, flat ivory beach bottom 34%)
    drawOceanFoamWaves(ctx, toPx, 1.0, lifeSec, 0.04, 0.92, 0.54, 0.64, 10);
    for (let f = 0; f < 3; f++) {
      const fp = (lifeSec * (0.07 + f * 0.016) + f * 0.34) % 1;
      const [fx, fy] = toPx(0.16 + fp * 0.68, 0.44 + f * 0.055 + Math.sin(lifeSec * 2.2 + f * 1.9) * 0.014);
      drawWatercolorFish(ctx, fx, fy, H * (0.036 - f * 0.004), lifeSec * 8.6 + f, 1, f === 1 ? '#E09A52' : '#2D8CB5', 0.88);
    }
    for (let p = 0; p < 2; p++) {
      const pp = (lifeSec * (0.045 + p * 0.008) + p * 0.45) % 1;
      const [px, py] = toPx(0.10 + pp * 0.80, 0.14 + p * 0.055 + Math.sin(lifeSec * 1.1 + p) * 0.02);
      drawWatercolorPelican(ctx, px, py, H * (0.055 - p * 0.008), lifeSec * 3.8 + p, 1, 0.92);
    }
    const girlWalk = 0.49 + Math.sin(lifeSec * 0.34) * 0.05;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 'u3_gal_iguana',
        u: 0.25,
        v: 0.91,
        facing: 1,
        heightScale: 0.14,
        bobAmount: 0.012,
      },
      {
        sprite: 'u3_gal4_girl',
        u: girlWalk,
        v: 0.90,
        facing: Math.cos(lifeSec * 0.34) >= 0 ? 1 : -1,
        heightScale: 0.24,
        walkPhase: lifeSec * 4.0,
      },
      {
        sprite: 'u3_gal_booby',
        u: 0.73,
        v: 0.91,
        facing: -1,
        heightScale: 0.15,
        bobAmount: 0.015,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'ocean');
    return;
  }

  if (sceneId === 'u3-gal-5' && shotId === 1) {
    // Plano 2: Pesca selectiva con licencia (three colorful anchored pangas, flat sandy beach bottom 32%)
    drawOceanFoamWaves(ctx, toPx, 1.0, lifeSec, 0.08, 0.84, 0.57, 0.65, 9);
    for (let p = 0; p < 2; p++) {
      const pp = (lifeSec * (0.044 + p * 0.008) + p * 0.48) % 1;
      const [px, py] = toPx(0.12 + pp * 0.76, 0.14 + p * 0.055 + Math.sin(lifeSec * 1.1 + p) * 0.02);
      drawWatercolorPelican(ctx, px, py, H * (0.054 - p * 0.008), lifeSec * 3.8 + p, 1, 0.92);
    }
    const fisherWalk = 0.31 + Math.sin(lifeSec * 0.32) * 0.05;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 'u3_gal_fisher',
        u: fisherWalk,
        v: 0.91,
        facing: Math.cos(lifeSec * 0.32) >= 0 ? 1 : -1,
        heightScale: 0.24,
        walkPhase: lifeSec * 3.9,
      },
      {
        sprite: 'u3_biologist',
        u: 0.55,
        v: 0.90,
        facing: -1,
        heightScale: 0.23,
        bobAmount: 0.014,
      },
      {
        sprite: 'u3_gal3_girl',
        u: 0.73,
        v: 0.91,
        facing: -1,
        heightScale: 0.23,
        bobAmount: 0.015,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'ocean');
    return;
  }

  if (sceneId === 'u3-gal-5' && shotId === 2) {
    // Plano 3: Atarraya, caña y empate (wooden gear rack back-center, shimmering ocean sides, flat sandy dock path bottom 30%)
    drawStreamGlints(ctx, W, H, lifeSec, 0.12, 0.20, 0.40, 0.16, 7);
    drawStreamGlints(ctx, W, H, lifeSec, 0.68, 0.20, 0.40, 0.16, 7);
    for (let p = 0; p < 2; p++) {
      const pp = (lifeSec * (0.042 + p * 0.008) + p * 0.52) % 1;
      const [px, py] = toPx(0.10 + pp * 0.80, 0.13 + p * 0.055 + Math.sin(lifeSec * 1.1 + p) * 0.02);
      drawWatercolorPelican(ctx, px, py, H * (0.052 - p * 0.008), lifeSec * 3.7 + p, 1, 0.92);
    }
    const girlWalk = 0.49 + Math.sin(lifeSec * 0.34) * 0.06;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 'u3_gal_fisher',
        u: 0.28,
        v: 0.90,
        facing: 1,
        heightScale: 0.23,
        bobAmount: 0.015,
      },
      {
        sprite: 'u3_gal4_girl',
        u: girlWalk,
        v: 0.92,
        facing: Math.cos(lifeSec * 0.34) >= 0 ? 1 : -1,
        heightScale: 0.23,
        walkPhase: lifeSec * 4.0,
      },
      {
        sprite: 'u3_gal3_girl',
        u: 0.72,
        v: 0.90,
        facing: -1,
        heightScale: 0.23,
        bobAmount: 0.014,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'ocean');
    return;
  }

  if (sceneId === 'u3-gal-5' && shotId === 3) {
    // Plano 4: Mar vivo para el futuro (golden sunrise cove, shimmering reflection path, flat sand bottom 32%)
    drawOceanFoamWaves(ctx, toPx, 1.0, lifeSec, 0.06, 0.88, 0.60, 0.69, 10);
    drawStreamGlints(ctx, W, H, lifeSec, 0.40, 0.20, 0.45, 0.18, 12);
    const fishCycle = (lifeSec * 0.42) % 1;
    if (fishCycle < 0.36) {
      const [fx, fy] = toPx(0.34, 0.57 - Math.sin((fishCycle / 0.36) * Math.PI) * 0.045);
      drawWatercolorFish(ctx, fx, fy, H * 0.036, lifeSec * 9.2, 1, '#E09C52', 0.92);
    }
    for (let p = 0; p < 2; p++) {
      const pp = (lifeSec * (0.042 + p * 0.008) + p * 0.46) % 1;
      const [px, py] = toPx(0.14 + pp * 0.72, 0.14 + p * 0.06 + Math.sin(lifeSec * 1.1 + p) * 0.02);
      drawWatercolorPelican(ctx, px, py, H * (0.054 - p * 0.008), lifeSec * 3.8 + p, 1, 0.92);
    }
    const girlWalk = 0.48 + Math.sin(lifeSec * 0.33) * 0.05;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 'u3_gal_fisher',
        u: 0.28,
        v: 0.90,
        facing: 1,
        heightScale: 0.23,
        bobAmount: 0.014,
      },
      {
        sprite: 'u3_gal4_girl',
        u: girlWalk,
        v: 0.91,
        facing: Math.cos(lifeSec * 0.33) >= 0 ? 1 : -1,
        heightScale: 0.24,
        walkPhase: lifeSec * 3.9,
      },
      {
        sprite: 'u3_gal_booby',
        u: 0.72,
        v: 0.91,
        facing: -1,
        heightScale: 0.15,
        bobAmount: 0.015,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'ocean');
    return;
  }

  if (sceneId === 'u3-area-1' && shotId === 1) {
    // Plano 2: Ministerio del Ambiente (wooden conservation arch & ranger cabin, flat ochre path bottom 28%)
    for (let c = 0; c < 2; c++) {
      const cp = (lifeSec * (0.036 + c * 0.008) + c * 0.48) % 1;
      const [cx, cy] = toPx(0.14 + cp * 0.72, 0.15 + c * 0.055 + Math.sin(lifeSec * 0.8 + c) * 0.02);
      drawWatercolorCondor(ctx, cx, cy, H * (0.062 - c * 0.01), lifeSec * 2.1 + c, 1, 0.9);
    }
    const girlWalk = 0.29 + Math.sin(lifeSec * 0.32) * 0.05;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 'u3_area1_girl',
        u: girlWalk,
        v: 0.90,
        facing: Math.cos(lifeSec * 0.32) >= 0 ? 1 : -1,
        heightScale: 0.24,
        walkPhase: lifeSec * 3.9,
      },
      {
        sprite: 'u3_biologist',
        u: 0.52,
        v: 0.90,
        facing: -1,
        heightScale: 0.24,
        bobAmount: 0.014,
      },
      {
        sprite: 'u3_area3_boy',
        u: 0.71,
        v: 0.91,
        facing: -1,
        heightScale: 0.23,
        bobAmount: 0.015,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'highlands');
    return;
  }

  if (sceneId === 'u3-area-1' && shotId === 2) {
    // Plano 3: Agua y diversidad cultural (twin waterfalls & village houses, flat dirt lookout bottom 27%)
    drawStreamGlints(ctx, W, H, lifeSec, 0.26, 0.26, 0.54, 0.16, 11);
    for (let s = 0; s < 4; s++) {
      const sp = (lifeSec * 0.3 + s * 0.25) % 1;
      const sx = W * (0.57 + Math.sin(lifeSec * 1.1 + s) * 0.02);
      const sy = H * (0.55 - sp * 0.06);
      ctx.fillStyle = `rgba(242, 250, 255, ${((1 - sp) * 0.28).toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(sx, sy, 10 + sp * 18, 6 + sp * 10, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let c = 0; c < 2; c++) {
      const cp = (lifeSec * (0.034 + c * 0.008) + c * 0.5) % 1;
      const [cx, cy] = toPx(0.14 + cp * 0.72, 0.14 + c * 0.055 + Math.sin(lifeSec * 0.75 + c) * 0.02);
      drawWatercolorCondor(ctx, cx, cy, H * (0.06 - c * 0.008), lifeSec * 2.2 + c, 1, 0.9);
    }
    const boyWalk = 0.50 + Math.sin(lifeSec * 0.34) * 0.06;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 'u3_area1_girl',
        u: 0.29,
        v: 0.91,
        facing: 1,
        heightScale: 0.23,
        bobAmount: 0.014,
      },
      {
        sprite: 'u3_boy_poncho',
        u: boyWalk,
        v: 0.91,
        facing: Math.cos(lifeSec * 0.34) >= 0 ? 1 : -1,
        heightScale: 0.23,
        walkPhase: lifeSec * 4.0,
      },
      {
        sprite: 'u3_area2_girl',
        u: 0.72,
        v: 0.90,
        facing: -1,
        heightScale: 0.23,
        bobAmount: 0.015,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'highlands');
    return;
  }

  if (sceneId === 'u3-area-1' && shotId === 3) {
    // Plano 4: Beneficio para campo y ciudad (protected peaks left, river center, farms & city right, flat ochre path bottom 24%)
    drawStreamGlints(ctx, W, H, lifeSec, 0.28, 0.28, 0.50, 0.20, 10);
    for (let c = 0; c < 2; c++) {
      const cp = (lifeSec * (0.036 + c * 0.007) + c * 0.46) % 1;
      const [cx, cy] = toPx(0.16 + cp * 0.68, 0.14 + c * 0.055 + Math.sin(lifeSec * 0.8 + c) * 0.02);
      drawWatercolorCondor(ctx, cx, cy, H * (0.06 - c * 0.009), lifeSec * 2.1 + c, 1, 0.9);
    }
    const boyWalk = 0.29 + Math.sin(lifeSec * 0.33) * 0.05;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 'u3_area3_boy',
        u: boyWalk,
        v: 0.89,
        facing: Math.cos(lifeSec * 0.33) >= 0 ? 1 : -1,
        heightScale: 0.23,
        walkPhase: lifeSec * 3.9,
      },
      {
        sprite: 'u3_biologist',
        u: 0.53,
        v: 0.90,
        facing: 1,
        heightScale: 0.23,
        bobAmount: 0.014,
      },
      {
        sprite: 'u3_area1_girl',
        u: 0.72,
        v: 0.90,
        facing: -1,
        heightScale: 0.23,
        bobAmount: 0.015,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'highlands');
    return;
  }

  if (sceneId === 'u3-area-2' && shotId === 1) {
    // Plano 2: Restaurar ecosistemas (native sapling rows & nursery back-left, sunbeams, flat brown trail bottom 24%)
    const girlWalk = 0.30 + Math.sin(lifeSec * 0.33) * 0.06;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 'u3_area2_girl',
        u: girlWalk,
        v: 0.91,
        facing: Math.cos(lifeSec * 0.33) >= 0 ? 1 : -1,
        heightScale: 0.24,
        walkPhase: lifeSec * 3.9,
      },
      {
        sprite: 'u3_biologist',
        u: 0.53,
        v: 0.90,
        facing: 1,
        heightScale: 0.23,
        actionBend: 0.24 + Math.sin(lifeSec * 1.6) * 0.16,
      },
      {
        sprite: 'u3_area3_boy',
        u: 0.72,
        v: 0.91,
        facing: -1,
        heightScale: 0.23,
        bobAmount: 0.015,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'jungle');
    return;
  }

  if (sceneId === 'u3-area-2' && shotId === 2) {
    // Plano 3: Oso de anteojos y cóndor (craggy páramo overlook, polylepis far edges, flat ochre path u=0.14..0.86 bottom 24%)
    const c1 = 0.14 + ((lifeSec * 0.038) % 0.72);
    const [c1x, c1y] = toPx(c1, 0.15 + Math.sin(lifeSec * 0.85) * 0.025);
    drawWatercolorCondor(ctx, c1x, c1y, H * 0.072, lifeSec * 2.1, 1, 0.94);
    const c2 = 0.86 - ((lifeSec * 0.03 + 0.38) % 0.72);
    const [c2x, c2y] = toPx(c2, 0.23 + Math.cos(lifeSec * 0.75) * 0.02);
    drawWatercolorCondor(ctx, c2x, c2y, H * 0.056, lifeSec * 2.3 + 1.1, -1, 0.88);

    const bearWalk = 0.37 + Math.sin(lifeSec * 0.28) * 0.07;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 'u3_area2_bear',
        u: bearWalk,
        v: 0.90,
        facing: Math.cos(lifeSec * 0.28) >= 0 ? 1 : -1,
        heightScale: 0.20,
        walkPhase: lifeSec * 3.0,
      },
      {
        sprite: 'u3_area2_girl',
        u: 0.65,
        v: 0.90,
        facing: -1,
        heightScale: 0.23,
        bobAmount: 0.015,
      },
      {
        sprite: 'u3_biologist',
        u: 0.78,
        v: 0.91,
        facing: -1,
        heightScale: 0.23,
        bobAmount: 0.014,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'highlands');
    return;
  }

  if (sceneId === 'u3-area-2' && shotId === 3) {
    // Plano 4: Reservas del Ecuador (El Ángel frailejones left, twin volcanoes center, Cayapas-Mataje mangroves right, flat path bottom 26%)
    drawStreamGlints(ctx, W, H, lifeSec, 0.60, 0.36, 0.56, 0.14, 10);
    for (let c = 0; c < 2; c++) {
      const cp = (lifeSec * (0.036 + c * 0.008) + c * 0.48) % 1;
      const [cx, cy] = toPx(0.16 + cp * 0.68, 0.13 + c * 0.055 + Math.sin(lifeSec * 0.8 + c) * 0.02);
      drawWatercolorCondor(ctx, cx, cy, H * (0.062 - c * 0.01), lifeSec * 2.1 + c, 1, 0.9);
    }
    const bearWalk = 0.48 + Math.sin(lifeSec * 0.26) * 0.05;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 'u3_area1_girl',
        u: 0.26,
        v: 0.91,
        facing: 1,
        heightScale: 0.23,
        bobAmount: 0.015,
      },
      {
        sprite: 'u3_area2_bear',
        u: bearWalk,
        v: 0.91,
        facing: Math.cos(lifeSec * 0.26) >= 0 ? 1 : -1,
        heightScale: 0.19,
        walkPhase: lifeSec * 2.9,
      },
      {
        sprite: 'u3_area3_boy',
        u: 0.73,
        v: 0.90,
        facing: -1,
        heightScale: 0.23,
        bobAmount: 0.014,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'highlands');
    return;
  }

  if (sceneId === 'u3-area-3' && shotId === 1) {
    // Plano 2: Bosques protectores (intact mossy forest & crystal stream, flat brown trail bottom 22%)
    drawStreamGlints(ctx, W, H, lifeSec, 0.38, 0.24, 0.62, 0.14, 10);
    for (let m = 0; m < 2; m++) {
      const mp = (lifeSec * (0.048 + m * 0.008) + m * 0.45) % 1;
      const [mx, my] = toPx(0.28 + mp * 0.44, 0.16 + m * 0.06 + Math.sin(lifeSec * 1.5 + m) * 0.02);
      drawWatercolorMacaw(ctx, mx, my, H * (0.045 - m * 0.005), lifeSec * 7.4 + m, 1, 0.92);
    }
    const boyWalk = 0.30 + Math.sin(lifeSec * 0.33) * 0.05;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 'u3_area3_boy',
        u: boyWalk,
        v: 0.91,
        facing: Math.cos(lifeSec * 0.33) >= 0 ? 1 : -1,
        heightScale: 0.23,
        walkPhase: lifeSec * 3.9,
      },
      {
        sprite: 'u3_biologist',
        u: 0.52,
        v: 0.91,
        facing: -1,
        heightScale: 0.23,
        bobAmount: 0.014,
      },
      {
        sprite: 'u3_area1_girl',
        u: 0.72,
        v: 0.92,
        facing: -1,
        heightScale: 0.23,
        bobAmount: 0.015,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'jungle');
    return;
  }

  if (sceneId === 'u3-area-3' && shotId === 2) {
    // Plano 3: Parques nacionales (snow-capped volcano reflected in glacial lake, flat ochre trail u=0.14..0.86 bottom 26%)
    drawStreamGlints(ctx, W, H, lifeSec, 0.24, 0.50, 0.48, 0.12, 12);
    for (let c = 0; c < 2; c++) {
      const cp = (lifeSec * (0.036 + c * 0.008) + c * 0.48) % 1;
      const [cx, cy] = toPx(0.14 + cp * 0.72, 0.14 + c * 0.055 + Math.sin(lifeSec * 0.8 + c) * 0.02);
      drawWatercolorCondor(ctx, cx, cy, H * (0.062 - c * 0.01), lifeSec * 2.1 + c, 1, 0.92);
    }
    const boyWalk = 0.50 + Math.sin(lifeSec * 0.34) * 0.06;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 'u3_area1_girl',
        u: 0.29,
        v: 0.91,
        facing: 1,
        heightScale: 0.23,
        bobAmount: 0.015,
      },
      {
        sprite: 'u3_area3_boy',
        u: boyWalk,
        v: 0.92,
        facing: Math.cos(lifeSec * 0.34) >= 0 ? 1 : -1,
        heightScale: 0.23,
        walkPhase: lifeSec * 4.0,
      },
      {
        sprite: 'u3_biologist',
        u: 0.72,
        v: 0.91,
        facing: -1,
        heightScale: 0.23,
        bobAmount: 0.014,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'highlands');
    return;
  }

  if (sceneId === 'u3-area-3' && shotId === 3) {
    // Plano 4: Yasuní, Sangay y Cajas (jungle left, steaming volcano center, lagoons & Machalilla coast right, flat ridge bottom 30%)
    for (let s = 0; s < 4; s++) {
      const sp = (lifeSec * 0.2 + s * 0.25) % 1;
      const sx = W * (0.515 + sp * 0.06) + Math.sin(lifeSec * 0.8 + s * 1.9) * 8;
      const sy = H * (0.17 - sp * 0.14);
      ctx.fillStyle = `rgba(244, 242, 238, ${((1 - sp) * 0.22).toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(sx, sy, 10 + sp * 22, 7 + sp * 13, -0.2, 0, Math.PI * 2);
      ctx.fill();
    }
    drawStreamGlints(ctx, W, H, lifeSec, 0.55, 0.13, 0.46, 0.06, 5);
    drawStreamGlints(ctx, W, H, lifeSec, 0.74, 0.22, 0.48, 0.20, 11);
    const macP = (lifeSec * 0.05) % 1;
    const [mx, my] = toPx(0.10 + macP * 0.30, 0.22 + Math.sin(lifeSec * 1.5) * 0.025);
    drawWatercolorMacaw(ctx, mx, my, H * 0.044, lifeSec * 7.4, 1, 0.92);
    const conP = (lifeSec * 0.036 + 0.35) % 1;
    const [cx, cy] = toPx(0.42 + conP * 0.42, 0.15 + Math.cos(lifeSec * 0.8) * 0.02);
    drawWatercolorCondor(ctx, cx, cy, H * 0.058, lifeSec * 2.1, 1, 0.9);

    const boyWalk = 0.48 + Math.sin(lifeSec * 0.33) * 0.06;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 'u3_amaz_girl',
        u: 0.25,
        v: 0.90,
        facing: 1,
        heightScale: 0.23,
        bobAmount: 0.014,
      },
      {
        sprite: 'u3_area3_boy',
        u: boyWalk,
        v: 0.91,
        facing: Math.cos(lifeSec * 0.33) >= 0 ? 1 : -1,
        heightScale: 0.23,
        walkPhase: lifeSec * 3.9,
      },
      {
        sprite: 'u3_gal3_girl',
        u: 0.73,
        v: 0.90,
        facing: -1,
        heightScale: 0.23,
        bobAmount: 0.015,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'highlands');
    return;
  }

  if (sceneId === 'u3-area-4' && shotId === 1) {
    // Plano 2: Tesoro de Puyango (giant mineralized stone tree trunks back, flat sandy-ochre path bottom 28%)
    for (let m = 0; m < 2; m++) {
      const mp = (lifeSec * (0.046 + m * 0.008) + m * 0.48) % 1;
      const [mx, my] = toPx(0.14 + mp * 0.72, 0.15 + m * 0.055 + Math.sin(lifeSec * 1.4 + m) * 0.02);
      drawWatercolorMacaw(ctx, mx, my, H * (0.044 - m * 0.005), lifeSec * 7.4 + m, 1, 0.92);
    }
    const boyWalk = 0.31 + Math.sin(lifeSec * 0.32) * 0.05;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 'u3_puyango_boy',
        u: boyWalk,
        v: 0.90,
        facing: Math.cos(lifeSec * 0.32) >= 0 ? 1 : -1,
        heightScale: 0.24,
        walkPhase: lifeSec * 3.9,
      },
      {
        sprite: 'u3_puyango_girl',
        u: 0.54,
        v: 0.90,
        facing: -1,
        heightScale: 0.23,
        bobAmount: 0.015,
      },
      {
        sprite: 'u3_biologist',
        u: 0.73,
        v: 0.91,
        facing: -1,
        heightScale: 0.23,
        bobAmount: 0.014,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'highlands');
    return;
  }

  if (sceneId === 'u3-area-4' && shotId === 2) {
    // Plano 3: Cien millones de años bajo ceniza (layered volcanic ash cliffs, glowing peak u=0.61,v=0.20, flat tan path u=0.12..0.88 bottom 32%)
    for (let s = 0; s < 4; s++) {
      const sp = (lifeSec * 0.18 + s * 0.25) % 1;
      const sx = W * (0.61 + Math.sin(lifeSec * 0.7 + s * 1.8) * 0.03);
      const sy = H * (0.20 - sp * 0.14);
      ctx.fillStyle = `rgba(232, 224, 214, ${((1 - sp) * 0.24).toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(sx, sy, 14 + sp * 26, 8 + sp * 14, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    const conP = (lifeSec * 0.034) % 1;
    const [cx, cy] = toPx(0.14 + conP * 0.72, 0.14 + Math.sin(lifeSec * 0.8) * 0.02);
    drawWatercolorCondor(ctx, cx, cy, H * 0.056, lifeSec * 2.1, 1, 0.88);
    const bioWalk = 0.31 + Math.sin(lifeSec * 0.31) * 0.05;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 'u3_biologist',
        u: bioWalk,
        v: 0.90,
        facing: Math.cos(lifeSec * 0.31) >= 0 ? 1 : -1,
        heightScale: 0.24,
        walkPhase: lifeSec * 3.8,
      },
      {
        sprite: 'u3_puyango_boy',
        u: 0.54,
        v: 0.91,
        facing: -1,
        heightScale: 0.23,
        bobAmount: 0.015,
      },
      {
        sprite: 'u3_puyango_girl',
        u: 0.72,
        v: 0.90,
        facing: -1,
        heightScale: 0.23,
        bobAmount: 0.014,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'volcano');
    return;
  }

  if (sceneId === 'u3-area-4' && shotId === 3) {
    // Plano 4: Historia prehistórica y fauna actual (turquoise Puyango river canyon & stone trunks, flat brown shore bottom 22%)
    drawStreamGlints(ctx, W, H, lifeSec, 0.12, 0.76, 0.62, 0.14, 13);
    for (let m = 0; m < 2; m++) {
      const mp = (lifeSec * (0.048 + m * 0.008) + m * 0.45) % 1;
      const [mx, my] = toPx(0.24 + mp * 0.52, 0.16 + m * 0.06 + Math.sin(lifeSec * 1.5 + m) * 0.02);
      drawWatercolorMacaw(ctx, mx, my, H * (0.045 - m * 0.005), lifeSec * 7.5 + m, 1, 0.92);
    }
    const bearWalk = 0.67 - Math.sin(lifeSec * 0.26) * 0.05;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 'u3_puyango_boy',
        u: 0.28,
        v: 0.91,
        facing: 1,
        heightScale: 0.23,
        bobAmount: 0.014,
      },
      {
        sprite: 'u3_puyango_girl',
        u: 0.43,
        v: 0.92,
        facing: 1,
        heightScale: 0.23,
        bobAmount: 0.015,
      },
      {
        sprite: 'u3_area2_bear',
        u: bearWalk,
        v: 0.91,
        facing: Math.cos(lifeSec * 0.26) >= 0 ? -1 : 1,
        heightScale: 0.19,
        walkPhase: lifeSec * 2.9,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'jungle');
    return;
  }

  if (sceneId === 'u3-area-5' && shotId === 1) {
    // Plano 2: Refugios de vida silvestre (Isla Santa Clara coastal islet left + Pasochoa cloud-forest volcano right, clear flat ochre trail bottom 28%)
    drawStreamGlints(ctx, W, H, lifeSec, 0.02, 0.30, 0.43, 0.16, 10);
    drawOceanFoamWaves(ctx, toPx, 1.0, lifeSec, 0.05, 0.37, 0.56, 0.69, 8);
    // Gentle morning mist drifting over the coast-to-highland saddle
    for (let m = 0; m < 3; m++) {
      const mp = (lifeSec * 0.045 + m * 0.33) % 1;
      const [mx, my] = toPx(0.39 + mp * 0.18, 0.37 + Math.sin(lifeSec * 0.5 + m * 2) * 0.015);
      ctx.fillStyle = `rgba(255, 252, 245, ${(Math.sin(mp * Math.PI) * 0.22).toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(mx, my, W * 0.06, H * 0.028, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    const pelP = (lifeSec * 0.042) % 1;
    const [pelX, pelY] = toPx(0.05 + pelP * 0.38, 0.18 + Math.sin(lifeSec * 1.4) * 0.02);
    drawWatercolorPelican(ctx, pelX, pelY, H * 0.052, lifeSec * 4.2, 1, 0.92);
    const conP = (lifeSec * 0.032 + 0.35) % 1;
    const [conX, conY] = toPx(0.92 - conP * 0.34, 0.15 + Math.cos(lifeSec * 0.9) * 0.018);
    drawWatercolorCondor(ctx, conX, conY, H * 0.052, lifeSec * 2.0, -1, 0.90);
    const girlWalk = 0.25 + Math.sin(lifeSec * 0.32) * 0.045;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 'u3_area1_girl',
        u: girlWalk,
        v: 0.91,
        facing: Math.cos(lifeSec * 0.32) >= 0 ? 1 : -1,
        heightScale: 0.23,
        walkPhase: lifeSec * 3.8,
      },
      {
        sprite: 'u3_biologist',
        u: 0.50,
        v: 0.90,
        facing: 1,
        heightScale: 0.24,
        bobAmount: 0.014,
      },
      {
        sprite: 'u3_gal3_girl',
        u: 0.72,
        v: 0.91,
        facing: -1,
        heightScale: 0.23,
        bobAmount: 0.015,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'ocean');
    return;
  }

  if (sceneId === 'u3-area-5' && shotId === 2) {
    // Plano 3: Parque binacional El Cóndor (golden dawn Cordillera del Cóndor, curving valley river u=0.45..0.62, lookout left, clear flat ochre trail bottom 27%)
    const glowPulse = 0.07 + Math.sin(lifeSec * 0.9) * 0.025;
    const sunGrad = ctx.createRadialGradient(W * 0.50, H * 0.24, H * 0.02, W * 0.50, H * 0.24, H * 0.36);
    sunGrad.addColorStop(0, `rgba(255, 240, 185, ${glowPulse.toFixed(3)})`);
    sunGrad.addColorStop(1, 'rgba(255, 240, 185, 0)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(W * 0.14, 0, W * 0.72, H * 0.60);
    drawStreamGlints(ctx, W, H, lifeSec, 0.46, 0.16, 0.50, 0.21, 9);
    // Two soaring condors uniting both ridges under dawn light
    const c1P = (lifeSec * 0.036) % 1;
    const [c1x, c1y] = toPx(0.12 + c1P * 0.76, 0.14 + Math.sin(lifeSec * 0.9) * 0.022);
    drawWatercolorCondor(ctx, c1x, c1y, H * 0.060, lifeSec * 2.1, 1, 0.92);
    const c2P = (lifeSec * 0.029 + 0.48) % 1;
    const [c2x, c2y] = toPx(0.88 - c2P * 0.72, 0.22 + Math.cos(lifeSec * 1.1) * 0.018);
    drawWatercolorCondor(ctx, c2x, c2y, H * 0.046, lifeSec * 2.4 + 1.2, -1, 0.86);
    // Drifting cream mist wisps along the valley floor
    for (let m = 0; m < 3; m++) {
      const mp = (lifeSec * 0.038 + m * 0.34) % 1;
      const [mx, my] = toPx(0.28 + mp * 0.44, 0.44 + m * 0.05);
      ctx.fillStyle = `rgba(255, 249, 235, ${(Math.sin(mp * Math.PI) * 0.18).toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(mx, my, W * 0.07, H * 0.025, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    const bioWalk = 0.50 + Math.sin(lifeSec * 0.28) * 0.045;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 'u3_area3_boy',
        u: 0.28,
        v: 0.91,
        facing: 1,
        heightScale: 0.23,
        bobAmount: 0.014,
      },
      {
        sprite: 'u3_biologist',
        u: bioWalk,
        v: 0.90,
        facing: Math.cos(lifeSec * 0.28) >= 0 ? 1 : -1,
        heightScale: 0.24,
        walkPhase: lifeSec * 3.6,
      },
      {
        sprite: 'u3_area2_girl',
        u: 0.73,
        v: 0.91,
        facing: -1,
        heightScale: 0.23,
        bobAmount: 0.015,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'highlands');
    return;
  }

  if (sceneId === 'u3-area-5' && shotId === 3) {
    // Plano 4: Estación Charles Darwin (eco solar pavilions among cacti & palo santo, calm turquoise bay behind, clear flat pale sandy trail bottom 30%)
    drawStreamGlints(ctx, W, H, lifeSec, 0.03, 0.14, 0.36, 0.10, 6);
    drawStreamGlints(ctx, W, H, lifeSec, 0.47, 0.09, 0.34, 0.05, 4);
    drawStreamGlints(ctx, W, H, lifeSec, 0.80, 0.15, 0.35, 0.11, 7);
    // Subtle sun glints across the clean solar-panel arrays on both pavilion roofs
    for (let g = 0; g < 2; g++) {
      const gp = (lifeSec * 0.22 + g * 0.5) % 1;
      const gx = g === 0 ? 0.26 + gp * 0.19 : 0.57 + gp * 0.20;
      const gy = 0.415 + Math.sin(gp * Math.PI) * 0.012;
      const [sx, sy] = toPx(gx, gy);
      const ga = Math.sin(gp * Math.PI) * 0.58;
      ctx.fillStyle = `rgba(255, 255, 250, ${ga.toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(sx, sy, H * 0.022, H * 0.005, -0.18, 0, Math.PI * 2);
      ctx.fill();
    }
    const pelP = (lifeSec * 0.044) % 1;
    const [pelX, pelY] = toPx(0.08 + pelP * 0.82, 0.16 + Math.sin(lifeSec * 1.2) * 0.02);
    drawWatercolorPelican(ctx, pelX, pelY, H * 0.050, lifeSec * 4.0, 1, 0.90);
    const bioWalk = 0.27 + Math.sin(lifeSec * 0.30) * 0.045;
    const iguanaWalk = 0.66 + Math.sin(lifeSec * 0.22) * 0.03;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 'u3_biologist',
        u: bioWalk,
        v: 0.90,
        facing: Math.cos(lifeSec * 0.30) >= 0 ? 1 : -1,
        heightScale: 0.24,
        walkPhase: lifeSec * 3.7,
      },
      {
        sprite: 'u3_gal4_girl',
        u: 0.48,
        v: 0.91,
        facing: 1,
        heightScale: 0.23,
        bobAmount: 0.015,
      },
      {
        sprite: 'u3_gal_iguana',
        u: iguanaWalk,
        v: 0.93,
        facing: Math.cos(lifeSec * 0.22) >= 0 ? 1 : -1,
        heightScale: 0.11,
        walkPhase: lifeSec * 2.8,
      },
      {
        sprite: 'u3_gal_booby',
        u: 0.80,
        v: 0.92,
        facing: -1,
        heightScale: 0.13,
        bobAmount: 0.018,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'ocean');
    return;
  }

  // ========= DEDICATED CHOREOGRAPHY · UNIDAD 4 · u4-nom-1 & u4-nom-2 =========
  if (sceneId === 'u4-nom-1' && shotId === 1) {
    // Plano 2: Casas duraderas de bahareque (coastal bay center-top, open sandy courtyard bottom 30%)
    drawStreamGlints(ctx, W, H, lifeSec, 0.36, 0.24, 0.42, 0.12, 8);
    const [pelX, pelY] = toPx(0.14 + ((lifeSec * 0.042) % 0.74), 0.18 + Math.sin(lifeSec * 1.1) * 0.025);
    drawWatercolorPelican(ctx, pelX, pelY, H * 0.050, lifeSec * 3.8, 1, 0.9);
    const walkA = 0.28 + Math.sin(lifeSec * 0.34) * 0.05;
    const walkB = 0.64 - Math.sin(lifeSec * 0.38) * 0.04;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 's3_carry_man',
        u: walkA,
        v: 0.84,
        facing: Math.cos(lifeSec * 0.34) >= 0 ? 1 : -1,
        heightScale: 0.24,
        walkPhase: lifeSec * 3.9,
      },
      {
        sprite: 't1_woman',
        u: 0.46,
        v: 0.88,
        facing: 1,
        heightScale: 0.23,
        actionBend: 0.28 + Math.sin(lifeSec * 1.5) * 0.14,
      },
      {
        sprite: 's3_jar_woman',
        u: walkB,
        v: 0.86,
        facing: Math.cos(lifeSec * 0.38) <= 0 ? 1 : -1,
        heightScale: 0.24,
        walkPhase: lifeSec * 3.6,
      },
      {
        sprite: 't1_child',
        u: 0.78,
        v: 0.89,
        facing: -1,
        heightScale: 0.20,
        bobAmount: 0.015,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'highlands');
    return;
  }

  if (sceneId === 'u4-nom-1' && shotId === 2) {
    // Plano 3: Corrales y trabajo compartido (maize/squash beds left, bamboo corrals right, open dirt path bottom 28%)
    const [pelX, pelY] = toPx(0.84 - ((lifeSec * 0.038) % 0.68), 0.16 + Math.sin(lifeSec * 1.0) * 0.022);
    drawWatercolorPelican(ctx, pelX, pelY, H * 0.046, lifeSec * 3.6, -1, 0.86);
    const llamaShift = Math.sin(lifeSec * 0.32) * 0.025;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 's2_plant_woman',
        u: 0.26,
        v: 0.85,
        facing: -1,
        heightScale: 0.24,
        actionBend: 0.45 + Math.sin(lifeSec * 1.8) * 0.22,
      },
      {
        sprite: 's3_jar_woman',
        u: 0.46 + Math.sin(lifeSec * 0.36) * 0.04,
        v: 0.88,
        facing: Math.cos(lifeSec * 0.36) >= 0 ? 1 : -1,
        heightScale: 0.24,
        walkPhase: lifeSec * 3.8,
      },
      {
        sprite: 't4_woman_feed',
        u: 0.66,
        v: 0.84,
        facing: 1,
        heightScale: 0.23,
        actionBend: 0.34 + Math.sin(lifeSec * 1.6) * 0.16,
      },
      {
        sprite: 's2_llama',
        u: 0.83 + llamaShift,
        v: 0.68,
        facing: Math.cos(lifeSec * 0.32) >= 0 ? 1 : -1,
        heightScale: 0.16,
        walkPhase: lifeSec * 2.8,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'highlands');
    return;
  }

  if (sceneId === 'u4-nom-1' && shotId === 3) {
    // Plano 4: Crecimiento de la aldea estable (thatched village ring left-center, river bend with canoes right, open sandy plaza bottom 30%)
    drawStreamGlints(ctx, W, H, lifeSec, 0.54, 0.38, 0.42, 0.30, 12);
    const fishP = (lifeSec * 0.48) % 1;
    if (fishP < 0.42) {
      const [fx, fy] = toPx(0.76, 0.54 - Math.sin((fishP / 0.42) * Math.PI) * 0.05);
      drawWatercolorFish(ctx, fx, fy, H * 0.036, lifeSec * 8.5, -1, '#79B4C9', 0.90);
    }
    const [pelX, pelY] = toPx(0.16 + ((lifeSec * 0.04) % 0.72), 0.16 + Math.sin(lifeSec * 1.1) * 0.024);
    drawWatercolorPelican(ctx, pelX, pelY, H * 0.048, lifeSec * 3.8, 1, 0.90);

    // Subtle rising warmth smoke curls over distant village chimneys
    const chimneys: [number, number][] = [
      [0.125, 0.48],
      [0.24, 0.34],
      [0.41, 0.33],
      [0.525, 0.35],
    ];
    for (let c = 0; c < chimneys.length; c++) {
      const [cx, cy] = toPx(chimneys[c][0], chimneys[c][1]);
      for (let s = 0; s < 2; s++) {
        const sp = (lifeSec * 0.28 + c * 0.21 + s * 0.5) % 1;
        ctx.fillStyle = `rgba(246, 240, 228, ${((1 - sp) * 0.20).toFixed(2)})`;
        ctx.beginPath();
        ctx.ellipse(
          cx + Math.sin(lifeSec * 1.2 + c + s) * 6 + sp * 10,
          cy - sp * 42,
          5 + sp * 10,
          4 + sp * 7,
          0,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
    }

    const walkPlaza = 0.44 + Math.sin(lifeSec * 0.32) * 0.08;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 't1_woman',
        u: 0.24,
        v: 0.88,
        facing: 1,
        heightScale: 0.23,
        bobAmount: 0.014,
      },
      {
        sprite: 't4_trader',
        u: walkPlaza,
        v: 0.86,
        facing: Math.cos(lifeSec * 0.32) >= 0 ? 1 : -1,
        heightScale: 0.23,
        walkPhase: lifeSec * 4.0,
      },
      {
        sprite: 't4_girl_braids',
        u: 0.62,
        v: 0.90,
        facing: -1,
        heightScale: 0.22,
        bobAmount: 0.015,
      },
      {
        sprite: 't1_child',
        u: 0.74 - Math.sin(lifeSec * 0.42) * 0.04,
        v: 0.87,
        facing: -1,
        heightScale: 0.19,
        walkPhase: lifeSec * 4.4,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'highlands');
    return;
  }

  if (sceneId === 'u4-nom-2' && shotId === 1) {
    // Plano 2: Los Andes dividen las lluvias (Pacific left, snow peaks center, misty Amazon right, flat overlook ledge bottom 28%)
    const c1P = (lifeSec * 0.036) % 1;
    const [c1x, c1y] = toPx(0.10 + c1P * 0.78, 0.15 + Math.sin(lifeSec * 0.9) * 0.025);
    drawWatercolorCondor(ctx, c1x, c1y, H * 0.068, lifeSec * 2.1, 1, 0.92);

    // Subtle rain streaks drifting on the eastern cloud bank (u: 0.72..0.94)
    ctx.save();
    ctx.strokeStyle = 'rgba(205, 226, 240, 0.34)';
    ctx.lineWidth = 1.2;
    for (let r = 0; r < 14; r++) {
      const rp = (lifeSec * 0.72 + r * 0.19) % 1;
      const rx = (0.72 + ((r * 0.037) % 0.22) - rp * 0.03) * W;
      const ry = (0.24 + rp * 0.34) * H;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 5, ry + 18);
      ctx.stroke();
    }
    ctx.restore();

    const bioWalk = 0.50 + Math.sin(lifeSec * 0.28) * 0.04;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 'u3_boy_poncho',
        u: 0.30,
        v: 0.89,
        facing: 1,
        heightScale: 0.24,
        bobAmount: 0.014,
      },
      {
        sprite: 'u3_biologist',
        u: bioWalk,
        v: 0.87,
        facing: Math.cos(lifeSec * 0.28) >= 0 ? 1 : -1,
        heightScale: 0.24,
        walkPhase: lifeSec * 3.4,
      },
      {
        sprite: 'u3_area2_girl',
        u: 0.69,
        v: 0.90,
        facing: -1,
        heightScale: 0.23,
        bobAmount: 0.015,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'highlands');
    return;
  }

  if (sceneId === 'u4-nom-2' && shotId === 2) {
    // Plano 3: Cuencas fértiles del Guayas y Amazonas (meandering turquoise river center, open sandy-grassy riverbank bottom 28%)
    drawStreamGlints(ctx, W, H, lifeSec, 0.22, 0.46, 0.46, 0.26, 14);
    const fishP = (lifeSec * 0.46) % 1;
    if (fishP < 0.40) {
      const [fx, fy] = toPx(0.45, 0.64 - Math.sin((fishP / 0.40) * Math.PI) * 0.055);
      drawWatercolorFish(ctx, fx, fy, H * 0.036, lifeSec * 9.0, 1, '#79B4C9', 0.92);
    }
    const [macX, macY] = toPx(0.12 + ((lifeSec * 0.056) % 0.78), 0.18 + Math.sin(lifeSec * 1.4) * 0.035);
    drawWatercolorMacaw(ctx, macX, macY, H * 0.054, lifeSec * 6.0, 1, 0.94);

    const girlWalk = 0.34 + Math.sin(lifeSec * 0.32) * 0.05;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 'u3_amaz_girl',
        u: girlWalk,
        v: 0.89,
        facing: Math.cos(lifeSec * 0.32) >= 0 ? 1 : -1,
        heightScale: 0.24,
        walkPhase: lifeSec * 3.8,
      },
      {
        sprite: 's2_point_woman',
        u: 0.56,
        v: 0.88,
        facing: -1,
        heightScale: 0.24,
        actionBend: 0.25 + Math.sin(lifeSec * 1.4) * 0.14,
      },
      {
        sprite: 'u3_biologist',
        u: 0.72,
        v: 0.91,
        facing: -1,
        heightScale: 0.23,
        bobAmount: 0.015,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'jungle');
    return;
  }

  if (sceneId === 'u4-nom-2' && shotId === 3) {
    // Plano 4: Corrientes de Humboldt (fría, azul profundo) y El Niño (cálida, turquesa) sobre acantilado
    drawOceanFoamWaves(ctx, toPx, 1.0, lifeSec, 0.34, 0.78, 0.32, 0.62, 11);
    drawStreamGlints(ctx, W, H, lifeSec, 0.06, 0.36, 0.30, 0.36, 10);
    const [pelX, pelY] = toPx(0.84 - ((lifeSec * 0.044) % 0.72), 0.17 + Math.sin(lifeSec * 1.2) * 0.025);
    drawWatercolorPelican(ctx, pelX, pelY, H * 0.052, lifeSec * 4.0, -1, 0.92);

    const fishP = (lifeSec * 0.50) % 1;
    if (fishP < 0.40) {
      const [fx, fy] = toPx(0.48, 0.54 - Math.sin((fishP / 0.40) * Math.PI) * 0.05);
      drawWatercolorFish(ctx, fx, fy, H * 0.036, lifeSec * 9.0, 1, '#58B4D1', 0.92);
    }

    const bioWalk = 0.46 + Math.sin(lifeSec * 0.30) * 0.04;
    renderActors(ctx, bank, W, H, [
      {
        sprite: 'u3_gal4_girl',
        u: 0.28,
        v: 0.89,
        facing: 1,
        heightScale: 0.24,
        bobAmount: 0.015,
      },
      {
        sprite: 'u3_biologist',
        u: bioWalk,
        v: 0.88,
        facing: Math.cos(lifeSec * 0.30) >= 0 ? 1 : -1,
        heightScale: 0.24,
        walkPhase: lifeSec * 3.5,
      },
      {
        sprite: 'u3_gal_fisher',
        u: 0.66,
        v: 0.90,
        facing: -1,
        heightScale: 0.24,
        bobAmount: 0.014,
      },
    ], lifeSec);
    drawAmbientMotes(ctx, W, H, lifeSec, 'ocean');
    return;
  }

  // ========= UNIVERSAL CHOREOGRAPHY FOR ALL OTHER SCENES & PLANOS (U3, U4, U5, U6) =========
  const isOcean = ambientKind === 'ocean' || /gal[aá]pagos|mar|oc[eé]ano|pesca|isla|playa|tortuga|ballena|balsa/.test(lower);
  const isJungle = ambientKind === 'jungle' || /amazon|selva|chacra|yuca|guayusa|oriente|yasun|bosque/.test(lower);
  const isVolcano = ambientKind === 'volcano' || /volc[aá]n|erupci|lava|sismo|terremoto|mochila|cotopaxi/.test(lower);
  const isIncaOrSierra = /inca|cusco|ingapirca|atahualpa|hu[aá]scar|tomebamba|se[nñ]or[ií]o|pukara|censo|quito|fiesta|movilidad/.test(lower);
  const isPottery = /cer[aá]mica|barro|vasija|horno|valdivia|machalilla|chorrera|telar|tejido|textil/.test(lower);
  const isClimate = /clima|calentamiento|invernadero|recicl|incendio|lluvia|sequ[ií]a|glaciar|kioto/.test(lower);

  if (isOcean) {
    drawOceanFoamWaves(ctx, toPx, 1.0, lifeSec, 0.05, 0.9, 0.68, 0.86, 10);
    const [pelX, pelY] = toPx(0.14 + ((lifeSec * 0.045) % 0.76), 0.22 + Math.sin(lifeSec * 1.1) * 0.03);
    drawWatercolorPelican(ctx, pelX, pelY, H * 0.055, lifeSec * 3.8, 1, 0.92);
    const fishJump = (lifeSec * 0.5) % 1;
    if (fishJump < 0.4) {
      const [fjX, fjY] = toPx(0.72, 0.77 - Math.sin((fishJump / 0.4) * Math.PI) * 0.06);
      drawWatercolorFish(ctx, fjX, fjY, H * 0.042, lifeSec * 9.0, 1, '#E09F5A', 0.92);
    }
  } else if (isJungle) {
    drawStreamGlints(ctx, W, H, lifeSec, 0.28, 0.44, 0.66, 0.2, 8);
    const [macX, macY] = toPx(0.12 + ((lifeSec * 0.055) % 0.78), 0.22 + Math.sin(lifeSec * 1.3) * 0.04);
    drawWatercolorMacaw(ctx, macX, macY, H * 0.052, lifeSec * 6.0, 1, 0.94);
  } else if (isVolcano) {
    drawAmbientMotes(ctx, W, H, lifeSec, 'volcano');
    // Soft smoke plume rising gently near center-top
    for (let s = 0; s < 4; s++) {
      const sp = (lifeSec * 0.26 + s * 0.25) % 1;
      const sx = W * 0.5 + Math.sin(lifeSec * 0.8 + s * 2) * (12 + sp * 28);
      const sy = H * (0.28 - sp * 0.22);
      ctx.fillStyle = `rgba(218, 208, 198, ${((1 - sp) * 0.22).toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(sx, sy, 18 + sp * 32, 12 + sp * 18, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    const [conX, conY] = toPx(0.16 + ((lifeSec * 0.036) % 0.68), 0.19 + Math.sin(lifeSec * 0.7) * 0.025);
    drawWatercolorCondor(ctx, conX, conY, H * 0.068, lifeSec * 2.2, 1, 0.9);
  }

  // Pick a distinct, theme-matched pair/trio of living watercolor puppets walking & interacting along the lower foreground
  const phase = simSec * 0.36 + shotId * 1.7;
  const walkA = 0.20 + 0.11 * Math.sin(phase);
  const walkB = 0.76 - 0.10 * Math.cos(phase * 0.85);
  const dirA: 1 | -1 = Math.cos(phase) >= 0 ? 1 : -1;
  const dirB: 1 | -1 = Math.sin(phase * 0.85) >= 0 ? 1 : -1;

  let cast: SpriteActorPose[] = [];

  if (isOcean) {
    cast = [
      { sprite: shotId % 2 === 0 ? 'u3_gal_fisher' : 'u3_gal4_girl', u: walkA, v: 0.82, facing: dirA, heightScale: 0.22, walkPhase: lifeSec * 3.4 },
      { sprite: shotId % 2 === 0 ? 'u3_gal_iguana' : 'u3_gal_booby', u: 0.52 + Math.sin(lifeSec * 0.5) * 0.04, v: 0.84, facing: -1, heightScale: 0.14, bobAmount: 0.014 },
      { sprite: 'u3_biologist', u: walkB, v: 0.81, facing: dirB, heightScale: 0.22, walkPhase: lifeSec * 3.2 },
    ];
  } else if (isJungle) {
    cast = [
      { sprite: shotId % 2 === 0 ? 'u3_amaz_girl' : 'u3_amaz_hoe', u: walkA, v: 0.82, facing: dirA, heightScale: 0.22, walkPhase: lifeSec * 3.6 },
      { sprite: shotId === 1 ? 'u3_amaz_elder' : 'u3_amaz_flute', u: 0.50, v: 0.83, facing: 1, heightScale: 0.21, bobAmount: 0.016 },
      { sprite: 'u3_amaz_reach', u: walkB, v: 0.81, facing: dirB, heightScale: 0.22, actionBend: 0.3 + Math.sin(lifeSec * 1.4) * 0.2 },
    ];
  } else if (isPottery) {
    cast = [
      { sprite: shotId % 2 === 0 ? 't3_potter' : 's3_metate_woman', u: 0.26, v: 0.82, facing: 1, heightScale: 0.22, actionBend: 0.35 + Math.sin(lifeSec * 1.9) * 0.2 },
      { sprite: 's3_jar_woman', u: walkB, v: 0.81, facing: dirB, heightScale: 0.22, walkPhase: lifeSec * 3.3 },
    ];
  } else if (isClimate) {
    cast = [
      { sprite: 'u3_area1_girl', u: walkA, v: 0.82, facing: dirA, heightScale: 0.22, walkPhase: lifeSec * 3.8 },
      { sprite: 'u3_area3_boy', u: walkB, v: 0.82, facing: dirB, heightScale: 0.22, walkPhase: lifeSec * 3.6 },
    ];
  } else if (isIncaOrSierra) {
    cast = [
      { sprite: shotId % 2 === 0 ? 'u3_boy_poncho' : 't4_trader', u: walkA, v: 0.82, facing: dirA, heightScale: 0.22, walkPhase: lifeSec * 3.5 },
      { sprite: shotId % 2 === 0 ? 't4_girl_braids' : 's3_carry_man', u: walkB, v: 0.81, facing: dirB, heightScale: 0.22, walkPhase: lifeSec * 3.3 },
    ];
  } else if (isVolcano) {
    cast = [
      { sprite: 'u3_biologist', u: walkA, v: 0.82, facing: dirA, heightScale: 0.21, walkPhase: lifeSec * 3.8 },
      { sprite: 'u3_puyango_girl', u: walkB, v: 0.82, facing: dirB, heightScale: 0.21, walkPhase: lifeSec * 3.6 },
    ];
  } else {
    cast = [
      { sprite: shotId % 2 === 0 ? 't1_woman' : 's5_walk_maize', u: walkA, v: 0.82, facing: dirA, heightScale: 0.22, walkPhase: lifeSec * 3.5 },
      { sprite: shotId % 2 === 0 ? 't1_child' : 'u3_puyango_boy', u: walkB, v: 0.82, facing: dirB, heightScale: 0.20, walkPhase: lifeSec * 3.7 },
    ];
  }

  renderActors(ctx, bank, W, H, cast, lifeSec);
  drawAmbientMotes(ctx, W, H, lifeSec, ambientKind);
}
