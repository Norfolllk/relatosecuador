export type NomadSpriteId =
  | 'gather_woman'
  | 'child_basket'
  | 'fire_man'
  | 'kneel_woman'
  | 'spear_lunge'
  | 'spear_stand'
  | 'walk_woman'
  | 'walk_man'
  // Sheet A (u3-agri-2 & u3-agri-3)
  | 's2_point_woman'
  | 's2_plant_woman'
  | 's2_walk_woman'
  | 's2_llama'
  | 's3_metate_woman'
  | 's3_cook_woman'
  | 's3_carry_man'
  | 's3_jar_woman'
  // Sheet B (u3-agri-4 & u3-agri-5)
  | 's4_walk_stick'
  | 's4_yuca_woman'
  | 's4_hoe_man'
  | 's4_walk_basket'
  | 's5_mother_baby'
  | 's5_boy_trowel'
  | 's5_paddler'
  | 's5_walk_maize'
  // Transición Sheet (u3-trans-1..5)
  | 't1_woman'
  | 't1_man'
  | 't1_child'
  | 't2_crouched'
  | 't3_potter'
  | 't4_girl_braids'
  | 't4_woman_feed'
  | 't4_trader'
  | 't5_arch_woman'
  | 't5_arch_man'
  // Unit 3 Rest Sheet (Amazonia, Galapagos, Areas Protegidas)
  | 'u3_amaz_girl'
  | 'u3_amaz_hoe'
  | 'u3_amaz_reach'
  | 'u3_amaz_elder'
  | 'u3_amaz_flute'
  | 'u3_gal_fisher'
  | 'u3_boy_poncho'
  | 'u3_puyango_boy'
  | 'u3_puyango_girl'
  | 'u3_biologist'
  // Unit 3 Extra Original Characters Sheet
  | 'u3_canoe_paddler'
  | 'u3_amaz4_boy'
  | 'u3_gal3_girl'
  | 'u3_gal4_girl'
  | 'u3_area1_girl'
  | 'u3_area2_girl'
  | 'u3_area2_bear'
  | 'u3_area3_boy'
  | 'u3_gal_iguana'
  | 'u3_gal_booby';

export interface NomadSpriteAsset {
  id: NomadSpriteId;
  canvas: HTMLCanvasElement;
  aspectRatio: number;
}

export type NomadSpriteBank = Partial<Record<NomadSpriteId, NomadSpriteAsset>>;

export interface SpriteActorPose {
  sprite: NomadSpriteId;
  u: number;
  v: number;
  facing: 1 | -1;
  heightScale: number;
  walkPhase?: number;
  actionBend?: number;
  actionThrust?: number;
  bobAmount?: number;
  fireGlow?: number;
  wadeDepth?: number;
  alpha?: number;
}

export interface CellRect {
  id: NomadSpriteId;
  u0: number;
  v0: number;
  u1: number;
  v1: number;
  nativeFacing: 1 | -1;
}

export const NOMAD_SHEET_CELLS: CellRect[] = [
  { id: 'gather_woman', u0: 0.02, v0: 0.01, u1: 0.26, v1: 0.48, nativeFacing: 1 },
  { id: 'child_basket', u0: 0.27, v0: 0.04, u1: 0.46, v1: 0.48, nativeFacing: 1 },
  { id: 'fire_man', u0: 0.47, v0: 0.02, u1: 0.72, v1: 0.48, nativeFacing: 1 },
  { id: 'kneel_woman', u0: 0.72, v0: 0.02, u1: 0.98, v1: 0.48, nativeFacing: -1 },
  { id: 'spear_lunge', u0: 0.01, v0: 0.49, u1: 0.295, v1: 0.99, nativeFacing: 1 },
  { id: 'spear_stand', u0: 0.295, v0: 0.49, u1: 0.49, v1: 0.99, nativeFacing: 1 },
  { id: 'walk_woman', u0: 0.50, v0: 0.49, u1: 0.72, v1: 0.99, nativeFacing: 1 },
  { id: 'walk_man', u0: 0.74, v0: 0.49, u1: 0.98, v1: 0.99, nativeFacing: 1 },
];

export const AGRI_SHEET_A_CELLS: CellRect[] = [
  { id: 's2_point_woman', u0: 0.01, v0: 0.01, u1: 0.25, v1: 0.48, nativeFacing: 1 },
  { id: 's2_plant_woman', u0: 0.25, v0: 0.01, u1: 0.50, v1: 0.48, nativeFacing: 1 },
  { id: 's2_walk_woman', u0: 0.52, v0: 0.01, u1: 0.73, v1: 0.48, nativeFacing: 1 },
  { id: 's2_llama', u0: 0.74, v0: 0.01, u1: 0.99, v1: 0.48, nativeFacing: 1 },
  { id: 's3_metate_woman', u0: 0.01, v0: 0.49, u1: 0.27, v1: 0.99, nativeFacing: 1 },
  { id: 's3_cook_woman', u0: 0.30, v0: 0.49, u1: 0.50, v1: 0.99, nativeFacing: 1 },
  { id: 's3_carry_man', u0: 0.51, v0: 0.49, u1: 0.74, v1: 0.99, nativeFacing: 1 },
  { id: 's3_jar_woman', u0: 0.76, v0: 0.49, u1: 0.98, v1: 0.99, nativeFacing: -1 },
];

export const AGRI_SHEET_B_CELLS: CellRect[] = [
  { id: 's4_walk_stick', u0: 0.02, v0: 0.01, u1: 0.24, v1: 0.48, nativeFacing: 1 },
  { id: 's4_yuca_woman', u0: 0.25, v0: 0.01, u1: 0.50, v1: 0.48, nativeFacing: 1 },
  { id: 's4_hoe_man', u0: 0.52, v0: 0.01, u1: 0.77, v1: 0.48, nativeFacing: 1 },
  { id: 's4_walk_basket', u0: 0.80, v0: 0.01, u1: 0.99, v1: 0.48, nativeFacing: 1 },
  { id: 's5_mother_baby', u0: 0.02, v0: 0.49, u1: 0.26, v1: 0.99, nativeFacing: 1 },
  { id: 's5_boy_trowel', u0: 0.30, v0: 0.49, u1: 0.49, v1: 0.99, nativeFacing: 1 },
  { id: 's5_paddler', u0: 0.54, v0: 0.49, u1: 0.74, v1: 0.99, nativeFacing: 1 },
  { id: 's5_walk_maize', u0: 0.80, v0: 0.49, u1: 0.99, v1: 0.99, nativeFacing: 1 },
];

export const TRANS_SHEET_CELLS: CellRect[] = [
  { id: 't1_woman', u0: 0.01, v0: 0.01, u1: 0.21, v1: 0.49, nativeFacing: 1 },
  { id: 't1_man', u0: 0.22, v0: 0.01, u1: 0.41, v1: 0.49, nativeFacing: 1 },
  { id: 't1_child', u0: 0.43, v0: 0.02, u1: 0.56, v1: 0.49, nativeFacing: 1 },
  { id: 't2_crouched', u0: 0.59, v0: 0.02, u1: 0.82, v1: 0.49, nativeFacing: 1 },
  { id: 't3_potter', u0: 0.82, v0: 0.02, u1: 0.99, v1: 0.49, nativeFacing: -1 },
  { id: 't4_girl_braids', u0: 0.01, v0: 0.51, u1: 0.16, v1: 0.99, nativeFacing: 1 },
  { id: 't4_woman_feed', u0: 0.17, v0: 0.51, u1: 0.37, v1: 0.99, nativeFacing: 1 },
  { id: 't4_trader', u0: 0.38, v0: 0.51, u1: 0.59, v1: 0.99, nativeFacing: -1 },
  { id: 't5_arch_woman', u0: 0.60, v0: 0.51, u1: 0.79, v1: 0.99, nativeFacing: 1 },
  { id: 't5_arch_man', u0: 0.80, v0: 0.51, u1: 0.99, v1: 0.99, nativeFacing: 1 },
];

export const U3_REST_SHEET_CELLS: CellRect[] = [
  { id: 'u3_amaz_girl', u0: 0.02, v0: 0.06, u1: 0.16, v1: 0.51, nativeFacing: 1 },
  { id: 'u3_amaz_hoe', u0: 0.19, v0: 0.06, u1: 0.40, v1: 0.51, nativeFacing: -1 },
  { id: 'u3_amaz_reach', u0: 0.44, v0: 0.00, u1: 0.62, v1: 0.52, nativeFacing: 1 },
  { id: 'u3_amaz_elder', u0: 0.63, v0: 0.01, u1: 0.79, v1: 0.50, nativeFacing: 1 },
  { id: 'u3_amaz_flute', u0: 0.81, v0: 0.04, u1: 0.99, v1: 0.48, nativeFacing: -1 },
  { id: 'u3_gal_fisher', u0: 0.02, v0: 0.51, u1: 0.23, v1: 0.98, nativeFacing: 1 },
  { id: 'u3_boy_poncho', u0: 0.26, v0: 0.52, u1: 0.42, v1: 0.98, nativeFacing: 1 },
  { id: 'u3_puyango_boy', u0: 0.45, v0: 0.53, u1: 0.62, v1: 0.98, nativeFacing: 1 },
  { id: 'u3_puyango_girl', u0: 0.65, v0: 0.54, u1: 0.81, v1: 0.98, nativeFacing: 1 },
  { id: 'u3_biologist', u0: 0.83, v0: 0.50, u1: 0.99, v1: 0.98, nativeFacing: 1 },
];

export const U3_EXTRA_SHEET_CELLS: CellRect[] = [
  { id: 'u3_canoe_paddler', u0: 0.015, v0: 0.08, u1: 0.422, v1: 0.485, nativeFacing: -1 },
  { id: 'u3_amaz4_boy', u0: 0.422, v0: 0.04, u1: 0.56, v1: 0.51, nativeFacing: 1 },
  { id: 'u3_gal3_girl', u0: 0.57, v0: 0.04, u1: 0.685, v1: 0.51, nativeFacing: 1 },
  { id: 'u3_gal4_girl', u0: 0.695, v0: 0.04, u1: 0.805, v1: 0.51, nativeFacing: 1 },
  { id: 'u3_area1_girl', u0: 0.815, v0: 0.02, u1: 0.96, v1: 0.51, nativeFacing: -1 },
  { id: 'u3_area2_girl', u0: 0.04, v0: 0.51, u1: 0.175, v1: 0.97, nativeFacing: 1 },
  { id: 'u3_area2_bear', u0: 0.175, v0: 0.54, u1: 0.44, v1: 0.97, nativeFacing: 1 },
  { id: 'u3_area3_boy', u0: 0.445, v0: 0.505, u1: 0.585, v1: 0.97, nativeFacing: 1 },
  { id: 'u3_gal_iguana', u0: 0.59, v0: 0.62, u1: 0.82, v1: 0.98, nativeFacing: 1 },
  { id: 'u3_gal_booby', u0: 0.82, v0: 0.61, u1: 0.98, v1: 0.96, nativeFacing: -1 },
];

export const NATIVE_FACING: Record<NomadSpriteId, 1 | -1> = {
  gather_woman: 1,
  child_basket: 1,
  fire_man: 1,
  kneel_woman: -1,
  spear_lunge: 1,
  spear_stand: 1,
  walk_woman: 1,
  walk_man: 1,
  s2_point_woman: 1,
  s2_plant_woman: 1,
  s2_walk_woman: 1,
  s2_llama: 1,
  s3_metate_woman: 1,
  s3_cook_woman: 1,
  s3_carry_man: 1,
  s3_jar_woman: -1,
  s4_walk_stick: 1,
  s4_yuca_woman: 1,
  s4_hoe_man: 1,
  s4_walk_basket: 1,
  s5_mother_baby: 1,
  s5_boy_trowel: 1,
  s5_paddler: 1,
  s5_walk_maize: 1,
  t1_woman: 1,
  t1_man: 1,
  t1_child: 1,
  t2_crouched: 1,
  t3_potter: -1,
  t4_girl_braids: 1,
  t4_woman_feed: 1,
  t4_trader: -1,
  t5_arch_woman: 1,
  t5_arch_man: 1,
  u3_amaz_girl: 1,
  u3_amaz_hoe: -1,
  u3_amaz_reach: 1,
  u3_amaz_elder: 1,
  u3_amaz_flute: -1,
  u3_gal_fisher: 1,
  u3_boy_poncho: 1,
  u3_puyango_boy: 1,
  u3_puyango_girl: 1,
  u3_biologist: 1,
  u3_canoe_paddler: -1,
  u3_amaz4_boy: 1,
  u3_gal3_girl: 1,
  u3_gal4_girl: 1,
  u3_area1_girl: -1,
  u3_area2_girl: 1,
  u3_area2_bear: 1,
  u3_area3_boy: 1,
  u3_gal_iguana: 1,
  u3_gal_booby: -1,
};

function isNearWhiteBackground(r: number, g: number, b: number): boolean {
  const maxC = Math.max(r, g, b);
  const minC = Math.min(r, g, b);
  return minC > 224 && maxC - minC < 24;
}

export function extractSpritesFromSheet(
  sheetImg: HTMLImageElement,
  cells: CellRect[]
): NomadSpriteBank {
  const imgW = sheetImg.naturalWidth || sheetImg.width;
  const imgH = sheetImg.naturalHeight || sheetImg.height;
  const bank: NomadSpriteBank = {};

  for (const cell of cells) {
    const sx = Math.floor(cell.u0 * imgW);
    const sy = Math.floor(cell.v0 * imgH);
    const cw = Math.max(8, Math.floor((cell.u1 - cell.u0) * imgW));
    const ch = Math.max(8, Math.floor((cell.v1 - cell.v0) * imgH));

    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = cw;
    tempCanvas.height = ch;
    const tCtx = tempCanvas.getContext('2d');
    if (!tCtx) continue;

    tCtx.drawImage(sheetImg, sx, sy, cw, ch, 0, 0, cw, ch);
    const imgData = tCtx.getImageData(0, 0, cw, ch);
    const data = imgData.data;

    const total = cw * ch;
    const isBg = new Uint8Array(total);
    const queue = new Int32Array(total);
    let qHead = 0;
    let qTail = 0;

    const trySeed = (idx: number) => {
      if (isBg[idx]) return;
      const p = idx * 4;
      if (isNearWhiteBackground(data[p], data[p + 1], data[p + 2])) {
        isBg[idx] = 1;
        queue[qTail++] = idx;
      }
    };

    for (let x = 0; x < cw; x++) {
      trySeed(x);
      trySeed((ch - 1) * cw + x);
    }
    for (let y = 0; y < ch; y++) {
      trySeed(y * cw);
      trySeed(y * cw + (cw - 1));
    }

    while (qHead < qTail) {
      const curr = queue[qHead++];
      const cx = curr % cw;
      const cy = (curr - cx) / cw;
      if (cx > 0) trySeed(curr - 1);
      if (cx < cw - 1) trySeed(curr + 1);
      if (cy > 0) trySeed(curr - cw);
      if (cy < ch - 1) trySeed(curr + cw);
    }

    let minX = cw;
    let minY = ch;
    let maxX = -1;
    let maxY = -1;

    for (let y = 0; y < ch; y++) {
      for (let x = 0; x < cw; x++) {
        const idx = y * cw + x;
        const p = idx * 4;
        if (isBg[idx]) {
          data[p + 3] = 0;
          continue;
        }
        const touchesBg =
          (x > 0 && isBg[idx - 1]) ||
          (x < cw - 1 && isBg[idx + 1]) ||
          (y > 0 && isBg[idx - cw]) ||
          (y < ch - 1 && isBg[idx + cw]);
        if (touchesBg) {
          const lum = (data[p] + data[p + 1] + data[p + 2]) / 3;
          if (lum > 185) {
            data[p + 3] = Math.round(Math.max(0, Math.min(255, ((248 - lum) / 63) * 255)));
          }
        }
        if (data[p + 3] > 20) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }

    tCtx.putImageData(imgData, 0, 0);

    if (maxX <= minX || maxY <= minY) continue;

    const pad = 2;
    const bx = Math.max(0, minX - pad);
    const by = Math.max(0, minY - pad);
    const bw = Math.min(cw - bx, maxX - minX + 1 + pad * 2);
    const bh = Math.min(ch - by, maxY - minY + 1 + pad * 2);

    const cropCanvas = document.createElement('canvas');
    cropCanvas.width = bw;
    cropCanvas.height = bh;
    const cCtx = cropCanvas.getContext('2d');
    if (!cCtx) continue;
    cCtx.drawImage(tempCanvas, bx, by, bw, bh, 0, 0, bw, bh);

    bank[cell.id] = {
      id: cell.id,
      canvas: cropCanvas,
      aspectRatio: bw / bh,
    };
  }

  return bank;
}

export function buildNomadSpriteBank(sheetImg: HTMLImageElement): NomadSpriteBank {
  return extractSpritesFromSheet(sheetImg, NOMAD_SHEET_CELLS);
}

export function drawIllustratedPuppet(
  ctx: CanvasRenderingContext2D,
  bank: NomadSpriteBank,
  px: number,
  py: number,
  drawH: number,
  actor: SpriteActorPose,
  lifeSec: number
) {
  const asset = bank[actor.sprite];
  if (!asset) return;
  const alpha = actor.alpha ?? 1;
  if (alpha <= 0.02) return;

  const targetH = drawH * actor.heightScale;
  const targetW = targetH * asset.aspectRatio;
  const srcW = asset.canvas.width;
  const srcH = asset.canvas.height;

  const nativeDir = NATIVE_FACING[actor.sprite];
  const flipX = actor.facing * nativeDir < 0 ? -1 : 1;

  const walk = actor.walkPhase;
  const isWalking = walk !== undefined;
  const bobY = isWalking
    ? -Math.abs(Math.sin(walk)) * targetH * 0.042
    : Math.sin(lifeSec * 2.4 + px * 0.01) * targetH * 0.008;

  ctx.save();
  ctx.globalAlpha = alpha;

  if ((actor.wadeDepth ?? 0) < 0.05) {
    ctx.fillStyle = 'rgba(42, 31, 21, 0.24)';
    ctx.beginPath();
    ctx.ellipse(
      px,
      py + targetH * 0.01,
      targetW * 0.34,
      targetH * 0.042,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  if ((actor.wadeDepth ?? 0) > 0.01) {
    ctx.beginPath();
    ctx.rect(
      px - targetW * 1.4,
      py - targetH * 1.5,
      targetW * 2.8,
      targetH * (1.5 - (actor.wadeDepth ?? 0))
    );
    ctx.clip();
  }

  ctx.translate(px, py + bobY);
  ctx.scale(flipX, 1);

  const STRIPS = 10;
  const bend = actor.actionBend ?? 0;
  const thrust = actor.actionThrust ?? 0;
  const breathe = Math.sin(lifeSec * 2.8 + px * 0.02) * targetW * 0.012;

  for (let i = 0; i < STRIPS; i++) {
    const v0 = i / STRIPS;
    const v1 = (i + 1) / STRIPS;
    const sy = v0 * srcH;
    const sh = (v1 - v0) * srcH;
    const dy = (v0 - 1) * targetH;
    const dh = (v1 - v0) * targetH + 0.7;

    const midV = (v0 + v1) * 0.5;
    let dx = 0;
    let scaleX = 1;

    if (midV < 0.62) {
      const upperFactor = (0.62 - midV) / 0.62;
      dx += upperFactor * (bend * targetW * 0.16 + thrust * targetW * 0.14);
      if (isWalking) {
        dx += upperFactor * Math.sin(walk * 2) * targetW * 0.025;
      } else {
        dx += upperFactor * breathe;
      }
      if (midV > 0.22 && midV < 0.55) {
        scaleX = 1 + Math.sin(lifeSec * 2.6 + px * 0.01) * 0.015;
      }
    } else if (isWalking) {
      const legFactor = (midV - 0.62) / 0.38;
      dx += legFactor * Math.sin(walk) * targetW * 0.075;
      scaleX = 1 + Math.abs(Math.sin(walk)) * legFactor * 0.08;
    }

    const dw = targetW * scaleX;
    ctx.drawImage(asset.canvas, 0, sy, srcW, sh, -dw * 0.5 + dx, dy, dw, dh);
  }

  if ((actor.fireGlow ?? 0) > 0.05) {
    const glowGrad = ctx.createRadialGradient(
      targetW * 0.18,
      -targetH * 0.45,
      targetW * 0.05,
      targetW * 0.18,
      -targetH * 0.45,
      targetH * 0.55
    );
    glowGrad.addColorStop(0, `rgba(255, 196, 86, ${(0.24 * (actor.fireGlow ?? 0)).toFixed(2)})`);
    glowGrad.addColorStop(1, 'rgba(255, 196, 86, 0)');
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = glowGrad;
    ctx.fillRect(-targetW * 0.5, -targetH, targetW, targetH);
    ctx.globalCompositeOperation = 'source-over';
  }

  ctx.restore();
}

export function drawAnimatedDeer(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  sizePx: number,
  runPhase: number,
  alpha: number,
  hasAntlers: boolean
) {
  if (alpha <= 0.02) return;
  const INK = '#2B1D13';
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(px, py);
  const bounce = Math.abs(Math.sin(runPhase)) * sizePx * 0.12;
  ctx.translate(0, -bounce);
  const inkW = Math.max(0.8, sizePx * 0.04);
  ctx.strokeStyle = INK;
  ctx.lineWidth = inkW;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const legA = Math.sin(runPhase) * sizePx * 0.28;
  const legB = Math.cos(runPhase) * sizePx * 0.26;
  ctx.strokeStyle = '#6E4C31';
  ctx.lineWidth = Math.max(1.2, sizePx * 0.065);
  ctx.beginPath();
  ctx.moveTo(-sizePx * 0.3, sizePx * 0.06);
  ctx.lineTo(-sizePx * 0.34 - legA, sizePx * 0.42);
  ctx.moveTo(-sizePx * 0.2, sizePx * 0.06);
  ctx.lineTo(-sizePx * 0.18 + legB, sizePx * 0.42);
  ctx.moveTo(sizePx * 0.25, sizePx * 0.04);
  ctx.lineTo(sizePx * 0.24 + legA, sizePx * 0.42);
  ctx.moveTo(sizePx * 0.34, sizePx * 0.04);
  ctx.lineTo(sizePx * 0.38 - legB, sizePx * 0.42);
  ctx.stroke();

  ctx.fillStyle = '#9D7149';
  ctx.strokeStyle = INK;
  ctx.lineWidth = inkW;
  ctx.beginPath();
  ctx.ellipse(0, 0, sizePx * 0.48, sizePx * 0.21, -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#EFE6D5';
  ctx.beginPath();
  ctx.ellipse(-sizePx * 0.5, -sizePx * 0.06, sizePx * 0.09, sizePx * 0.05, -0.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#9D7149';
  ctx.beginPath();
  ctx.moveTo(sizePx * 0.26, -sizePx * 0.04);
  ctx.lineTo(sizePx * 0.48, -sizePx * 0.34);
  ctx.lineTo(sizePx * 0.68, -sizePx * 0.28);
  ctx.lineTo(sizePx * 0.54, -sizePx * 0.18);
  ctx.lineTo(sizePx * 0.42, sizePx * 0.08);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (hasAntlers) {
    ctx.strokeStyle = '#533822';
    ctx.lineWidth = Math.max(0.8, sizePx * 0.045);
    ctx.beginPath();
    ctx.moveTo(sizePx * 0.46, -sizePx * 0.34);
    ctx.lineTo(sizePx * 0.4, -sizePx * 0.56);
    ctx.moveTo(sizePx * 0.43, -sizePx * 0.45);
    ctx.lineTo(sizePx * 0.53, -sizePx * 0.52);
    ctx.stroke();
  }

  ctx.restore();
}

export function drawAnimatedCampfire(
  ctx: CanvasRenderingContext2D,
  fireX: number,
  fireY: number,
  scale: number,
  lifeSec: number,
  intensity: number
) {
  if (intensity <= 0.02) return;
  const s = scale * (0.45 + 0.55 * intensity);
  const flicker = 0.9 + 0.14 * Math.sin(lifeSec * 14.5) + 0.07 * Math.cos(lifeSec * 23.1);

  ctx.save();

  const lightGrad = ctx.createRadialGradient(fireX, fireY, 4 * s, fireX, fireY, 130 * s * flicker);
  lightGrad.addColorStop(0, `rgba(255, 210, 100, ${(0.52 * intensity).toFixed(2)})`);
  lightGrad.addColorStop(0.4, `rgba(245, 118, 22, ${(0.28 * intensity).toFixed(2)})`);
  lightGrad.addColorStop(1, 'rgba(245, 118, 22, 0)');
  ctx.globalCompositeOperation = 'screen';
  ctx.fillStyle = lightGrad;
  ctx.beginPath();
  ctx.arc(fireX, fireY, 130 * s * flicker, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';

  const coalGrad = ctx.createRadialGradient(fireX, fireY + 3 * s, 2 * s, fireX, fireY + 3 * s, 20 * s);
  coalGrad.addColorStop(0, 'rgba(255, 120, 20, 0.9)');
  coalGrad.addColorStop(1, 'rgba(120, 35, 10, 0)');
  ctx.fillStyle = coalGrad;
  ctx.beginPath();
  ctx.ellipse(fireX, fireY + 3 * s, 20 * s, 9 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  const tongues = [
    { ox: -11, h: 30, w: 7, spd: 11.2, ph: 0.2, col: 'rgba(234, 88, 12, 0.85)' },
    { ox: 10, h: 28, w: 6.5, spd: 12.6, ph: 1.7, col: 'rgba(234, 88, 12, 0.85)' },
    { ox: -5, h: 42, w: 8.5, spd: 9.8, ph: 2.5, col: 'rgba(249, 115, 22, 0.9)' },
    { ox: 5, h: 39, w: 8, spd: 10.7, ph: 0.9, col: 'rgba(249, 115, 22, 0.9)' },
    { ox: 0, h: 48, w: 9, spd: 13.4, ph: 3.1, col: 'rgba(251, 191, 36, 0.92)' },
    { ox: -3, h: 29, w: 5.5, spd: 15.1, ph: 4.0, col: 'rgba(254, 240, 138, 0.95)' },
    { ox: 3, h: 26, w: 5, spd: 16.3, ph: 2.1, col: 'rgba(254, 240, 138, 0.95)' },
  ];

  for (const tg of tongues) {
    const wave = Math.sin(lifeSec * tg.spd + tg.ph) * 6.5 * s;
    const waveMid = Math.cos(lifeSec * (tg.spd * 0.8) + tg.ph) * 3.5 * s;
    const height = (tg.h + Math.sin(lifeSec * (tg.spd + 3) + tg.ph) * 8) * s * intensity;
    const bx = fireX + tg.ox * s;
    const by = fireY + 4 * s;

    ctx.fillStyle = tg.col;
    ctx.beginPath();
    ctx.moveTo(bx - tg.w * s, by);
    ctx.bezierCurveTo(
      bx - tg.w * s + waveMid,
      by - height * 0.35,
      bx - tg.w * 0.35 * s + wave,
      by - height * 0.72,
      bx + wave,
      by - height
    );
    ctx.bezierCurveTo(
      bx + tg.w * 0.45 * s + wave,
      by - height * 0.68,
      bx + tg.w * s + waveMid,
      by - height * 0.32,
      bx + tg.w * s,
      by
    );
    ctx.closePath();
    ctx.fill();
  }

  for (let i = 0; i < 24; i++) {
    const phase = (i * 0.27) % 1;
    const speed = 0.22 + (i % 5) * 0.05;
    const life = (lifeSec * speed + phase) % 1;
    const ex = fireX + ((i % 7) - 3) * 4.5 * s + Math.sin(lifeSec * 4.2 + i) * 12 * s;
    const ey = fireY - life * 135 * s * intensity;
    const a = (1 - life) * 0.92 * intensity;
    ctx.fillStyle = `rgba(255, 214, 102, ${a.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(ex, ey, (1.5 + (i % 3) * 0.8) * s * (1 - life * 0.4), 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < 12; i++) {
    const life = (lifeSec * 0.14 + i / 12) % 1;
    const sx = fireX + Math.sin(lifeSec * 1.4 + i) * 14 * s - life * 10 * s;
    const sy = fireY - 24 * scale - life * 195 * scale;
    const rad = (14 + life * 34) * scale;
    const a = Math.sin(life * Math.PI) * 0.22 * (0.4 + 0.6 * intensity);
    const smGrad = ctx.createRadialGradient(sx, sy, 2, sx, sy, rad);
    smGrad.addColorStop(0, `rgba(245, 240, 232, ${a.toFixed(2)})`);
    smGrad.addColorStop(1, 'rgba(245, 240, 232, 0)');
    ctx.fillStyle = smGrad;
    ctx.beginPath();
    ctx.arc(sx, sy, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}
