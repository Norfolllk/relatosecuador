const INK = '#2B1D13';

/**
 * Stamps a feathered clone patch from srcImg onto dstCtx to cleanly hide
 * uniform sky or water elements before drawing animated replacements.
 */
export function stampFeatheredPatch(
  dstCtx: CanvasRenderingContext2D,
  srcImg: HTMLImageElement,
  targetU: number,
  targetV: number,
  patchWNorm: number,
  patchHNorm: number,
  srcU: number,
  srcV: number
) {
  const imgW = srcImg.naturalWidth || srcImg.width;
  const imgH = srcImg.naturalHeight || srcImg.height;
  const pw = Math.max(8, Math.round(patchWNorm * imgW));
  const ph = Math.max(8, Math.round(patchHNorm * imgH));
  const sx = Math.max(0, Math.min(imgW - pw, Math.round((srcU - patchWNorm * 0.5) * imgW)));
  const sy = Math.max(0, Math.min(imgH - ph, Math.round((srcV - patchHNorm * 0.5) * imgH)));
  const dx = Math.round((targetU - patchWNorm * 0.5) * imgW);
  const dy = Math.round((targetV - patchHNorm * 0.5) * imgH);

  const tmp = document.createElement('canvas');
  tmp.width = pw;
  tmp.height = ph;
  const tCtx = tmp.getContext('2d');
  if (!tCtx) return;

  tCtx.drawImage(srcImg, sx, sy, pw, ph, 0, 0, pw, ph);
  tCtx.globalCompositeOperation = 'destination-in';
  const grad = tCtx.createRadialGradient(
    pw * 0.5,
    ph * 0.5,
    Math.min(pw, ph) * 0.24,
    pw * 0.5,
    ph * 0.5,
    Math.max(pw, ph) * 0.52
  );
  grad.addColorStop(0, 'rgba(0,0,0,1)');
  grad.addColorStop(0.7, 'rgba(0,0,0,0.92)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  tCtx.fillStyle = grad;
  tCtx.fillRect(0, 0, pw, ph);

  dstCtx.drawImage(tmp, dx, dy);
}

/**
 * Extracts a rectangular sprite region from an image using a smooth elliptical feather mask
 * (ideal for boats, sharks, turtles, or rays resting on matching ocean water).
 */
export function extractFeatheredRegion(
  srcImg: HTMLImageElement,
  u0: number,
  v0: number,
  u1: number,
  v1: number
): HTMLCanvasElement {
  const imgW = srcImg.naturalWidth || srcImg.width;
  const imgH = srcImg.naturalHeight || srcImg.height;
  const sx = Math.max(0, Math.floor(u0 * imgW));
  const sy = Math.max(0, Math.floor(v0 * imgH));
  const sw = Math.max(8, Math.floor((u1 - u0) * imgW));
  const sh = Math.max(8, Math.floor((v1 - v0) * imgH));

  const c = document.createElement('canvas');
  c.width = sw;
  c.height = sh;
  const ctx = c.getContext('2d');
  if (!ctx) return c;

  ctx.drawImage(srcImg, sx, sy, sw, sh, 0, 0, sw, sh);
  ctx.globalCompositeOperation = 'destination-in';
  const rx = sw * 0.5;
  const ry = sh * 0.5;
  ctx.save();
  ctx.translate(rx, ry);
  ctx.scale(1, ry / Math.max(1, rx));
  const grad = ctx.createRadialGradient(0, 0, rx * 0.55, 0, 0, rx * 0.98);
  grad.addColorStop(0, 'rgba(0,0,0,1)');
  grad.addColorStop(0.8, 'rgba(0,0,0,0.9)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  return c;
}

export function drawWatercolorCondor(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  sizePx: number,
  flapPhase: number,
  facing: 1 | -1,
  alpha: number
) {
  if (alpha <= 0.02) return;
  const s = sizePx;
  const wingLift = Math.sin(flapPhase) * s * 0.34;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(px, py);
  ctx.scale(facing, 1);

  // Far wing
  ctx.fillStyle = '#3B2F28';
  ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(1.0, s * 0.025);
  ctx.beginPath();
  ctx.moveTo(-s * 0.1, -s * 0.05);
  ctx.quadraticCurveTo(-s * 0.45, -s * 0.42 - wingLift * 0.9, -s * 0.88, -s * 0.28 - wingLift);
  ctx.lineTo(-s * 0.72, -s * 0.04 - wingLift * 0.4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Body & white Andean collar
  ctx.fillStyle = '#332821';
  ctx.beginPath();
  ctx.ellipse(0, 0, s * 0.26, s * 0.11, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#F2ECE1';
  ctx.beginPath();
  ctx.ellipse(s * 0.2, -s * 0.03, s * 0.08, s * 0.075, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Head & hooked beak
  ctx.fillStyle = '#9C736B';
  ctx.beginPath();
  ctx.ellipse(s * 0.31, -s * 0.04, s * 0.075, s * 0.05, 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Near wing with primary finger feathers
  ctx.fillStyle = '#4A3B32';
  ctx.beginPath();
  ctx.moveTo(-s * 0.04, -s * 0.02);
  ctx.quadraticCurveTo(s * 0.12, -s * 0.44 + wingLift * 0.7, -s * 0.46, -s * 0.56 + wingLift);
  ctx.lineTo(-s * 0.62, -s * 0.35 + wingLift * 0.6);
  ctx.lineTo(-s * 0.36, -s * 0.02);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Fan tail
  ctx.fillStyle = '#2F251E';
  ctx.beginPath();
  ctx.moveTo(-s * 0.22, s * 0.02);
  ctx.lineTo(-s * 0.46, s * 0.12);
  ctx.lineTo(-s * 0.42, -s * 0.05);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

export function drawWatercolorSpectacledBear(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  sizePx: number,
  walkPhase: number,
  facing: 1 | -1,
  alpha: number
) {
  if (alpha <= 0.02) return;
  const s = sizePx;
  const bob = Math.abs(Math.sin(walkPhase)) * s * 0.04;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(px, py - bob);
  ctx.scale(facing, 1);

  const stride = Math.sin(walkPhase) * s * 0.13;
  ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(1.0, s * 0.025);

  // Legs
  ctx.fillStyle = '#272628';
  for (const [lx, off] of [
    [-s * 0.26, stride],
    [-s * 0.14, -stride],
    [s * 0.16, -stride],
    [s * 0.27, stride],
  ]) {
    ctx.beginPath();
    ctx.roundRect(lx + off - s * 0.05, s * 0.02, s * 0.11, s * 0.24, s * 0.04);
    ctx.fill();
    ctx.stroke();
  }

  // Torso
  ctx.fillStyle = '#333134';
  ctx.beginPath();
  ctx.ellipse(0, -s * 0.02, s * 0.36, s * 0.22, -0.05, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cream chest bib
  ctx.fillStyle = '#E8DFC8';
  ctx.beginPath();
  ctx.ellipse(s * 0.22, s * 0.02, s * 0.11, s * 0.12, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // Head + rounded ears + cream spectacled rings
  ctx.fillStyle = '#333134';
  ctx.beginPath();
  ctx.arc(s * 0.34, -s * 0.13, s * 0.14, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(s * 0.26, -s * 0.25, s * 0.055, 0, Math.PI * 2);
  ctx.arc(s * 0.39, -s * 0.24, s * 0.05, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cream muzzle & eye rings ("anteojos")
  ctx.fillStyle = '#EAE0C9';
  ctx.beginPath();
  ctx.ellipse(s * 0.44, -s * 0.11, s * 0.08, s * 0.06, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(s * 0.38, -s * 0.16, s * 0.045, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#141210';
  ctx.beginPath();
  ctx.arc(s * 0.39, -s * 0.16, s * 0.02, 0, Math.PI * 2);
  ctx.arc(s * 0.50, -s * 0.12, s * 0.022, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function drawWatercolorGiantTortoise(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  sizePx: number,
  walkPhase: number,
  facing: 1 | -1,
  alpha: number
) {
  if (alpha <= 0.02) return;
  const s = sizePx;
  const step = Math.sin(walkPhase) * s * 0.08;
  const neckBob = Math.sin(walkPhase * 0.7) * s * 0.03;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(px, py);
  ctx.scale(facing, 1);
  ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(1.0, s * 0.025);

  // Wrinkled neck & head
  ctx.fillStyle = '#8F8773';
  ctx.beginPath();
  ctx.moveTo(s * 0.25, -s * 0.05);
  ctx.quadraticCurveTo(s * 0.45, -s * 0.18 + neckBob, s * 0.56, -s * 0.16 + neckBob);
  ctx.lineTo(s * 0.55, -s * 0.06 + neckBob);
  ctx.quadraticCurveTo(s * 0.42, -s * 0.03, s * 0.24, s * 0.06);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(s * 0.58, -s * 0.14 + neckBob, s * 0.09, s * 0.06, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(s * 0.61, -s * 0.16 + neckBob, s * 0.016, 0, Math.PI * 2);
  ctx.fill();

  // Four stout legs
  ctx.fillStyle = '#847C67';
  for (const [lx, off] of [
    [-s * 0.24, step],
    [-s * 0.10, -step],
    [s * 0.12, -step],
    [s * 0.24, step],
  ]) {
    ctx.beginPath();
    ctx.roundRect(lx + off - s * 0.05, s * 0.02, s * 0.11, s * 0.19, s * 0.04);
    ctx.fill();
    ctx.stroke();
  }

  // Domed saddleback carapace
  ctx.fillStyle = '#6E6655';
  ctx.beginPath();
  ctx.moveTo(-s * 0.36, s * 0.05);
  ctx.bezierCurveTo(-s * 0.36, -s * 0.38, s * 0.34, -s * 0.38, s * 0.34, s * 0.04);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Shell scute lines
  ctx.strokeStyle = 'rgba(43, 29, 19, 0.55)';
  ctx.lineWidth = Math.max(0.8, s * 0.016);
  ctx.beginPath();
  ctx.moveTo(-s * 0.18, -s * 0.22);
  ctx.lineTo(-s * 0.12, s * 0.03);
  ctx.moveTo(0, -s * 0.26);
  ctx.lineTo(0, s * 0.03);
  ctx.moveTo(s * 0.18, -s * 0.22);
  ctx.lineTo(s * 0.14, s * 0.03);
  ctx.stroke();

  ctx.restore();
}

export function drawWatercolorMacaw(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  sizePx: number,
  flapPhase: number,
  facing: 1 | -1,
  alpha: number
) {
  if (alpha <= 0.02) return;
  const s = sizePx;
  const wing = Math.sin(flapPhase) * s * 0.42;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(px, py);
  ctx.scale(facing, 1);
  ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(0.8, s * 0.03);

  // Far wing
  ctx.fillStyle = '#2563EB';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-s * 0.2, -s * 0.45 - wing, -s * 0.55, -s * 0.25 - wing * 0.8);
  ctx.lineTo(-s * 0.2, s * 0.05);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Long scarlet tail
  ctx.fillStyle = '#DC2626';
  ctx.beginPath();
  ctx.moveTo(-s * 0.15, s * 0.04);
  ctx.lineTo(-s * 0.72, s * 0.14);
  ctx.lineTo(-s * 0.25, -s * 0.04);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Scarlet body & yellow-blue near wing
  ctx.fillStyle = '#DC2626';
  ctx.beginPath();
  ctx.ellipse(s * 0.05, 0, s * 0.22, s * 0.1, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#F59E0B';
  ctx.beginPath();
  ctx.moveTo(s * 0.02, -s * 0.02);
  ctx.quadraticCurveTo(s * 0.12, -s * 0.42 + wing, -s * 0.34, -s * 0.32 + wing);
  ctx.lineTo(-s * 0.1, s * 0.03);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

export function drawWatercolorPelican(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  sizePx: number,
  flapPhase: number,
  facing: 1 | -1,
  alpha: number
) {
  if (alpha <= 0.02) return;
  const s = sizePx;
  const wing = Math.sin(flapPhase) * s * 0.34;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(px, py);
  ctx.scale(facing, 1);
  ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(0.8, s * 0.028);

  // Wing
  ctx.fillStyle = '#7A6F63';
  ctx.beginPath();
  ctx.moveTo(-s * 0.05, 0);
  ctx.quadraticCurveTo(-s * 0.18, -s * 0.45 + wing, -s * 0.54, -s * 0.22 + wing);
  ctx.lineTo(-s * 0.24, s * 0.04);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Body + long pelican pouch beak
  ctx.fillStyle = '#D9D2C5';
  ctx.beginPath();
  ctx.ellipse(0, 0, s * 0.24, s * 0.1, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#D99E46';
  ctx.beginPath();
  ctx.moveTo(s * 0.22, -s * 0.04);
  ctx.lineTo(s * 0.48, s * 0.02);
  ctx.quadraticCurveTo(s * 0.34, s * 0.12, s * 0.2, s * 0.04);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

export function drawWatercolorFish(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  sizePx: number,
  swimPhase: number,
  facing: 1 | -1,
  color: string,
  alpha: number
) {
  if (alpha <= 0.02) return;
  const s = sizePx;
  const wag = Math.sin(swimPhase) * s * 0.15;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(px, py);
  ctx.scale(facing, 1);
  ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(0.7, s * 0.04);
  ctx.fillStyle = color;

  ctx.beginPath();
  ctx.moveTo(-s * 0.35, 0);
  ctx.lineTo(-s * 0.62, -s * 0.24 + wag);
  ctx.lineTo(-s * 0.62, s * 0.24 + wag);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(0, 0, s * 0.38, s * 0.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#1C1917';
  ctx.beginPath();
  ctx.arc(s * 0.2, -s * 0.04, s * 0.04, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function drawOceanFoamWaves(
  ctx: CanvasRenderingContext2D,
  toPx: (u: number, v: number) => [number, number],
  scale: number,
  lifeSec: number,
  uMin: number,
  uMax: number,
  vMin: number,
  vMax: number,
  count: number
) {
  ctx.save();
  ctx.lineCap = 'round';
  for (let w = 0; w < count; w++) {
    const wp = (lifeSec * 0.22 + w / count) % 1;
    const u = uMin + ((w * 0.37) % 1) * (uMax - uMin);
    const v = vMin + wp * (vMax - vMin);
    const [wx, wy] = toPx(u, v);
    const a = Math.sin(wp * Math.PI) * 0.56;
    ctx.strokeStyle = `rgba(255, 253, 245, ${a.toFixed(2)})`;
    ctx.lineWidth = (1.4 + wp * 1.4) * scale;
    ctx.beginPath();
    ctx.moveTo(wx - 18 * scale, wy + 3 * scale);
    ctx.quadraticCurveTo(wx, wy - 2 * scale, wx + 18 * scale, wy - 4 * scale);
    ctx.stroke();
  }
  ctx.restore();
}
