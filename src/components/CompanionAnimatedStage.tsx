import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Expand, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { CHARACTERS } from '../data/characters';
import { CharacterId } from '../types/curriculum';
import { drawAnimatedCampfire, extractSpritesFromSheet } from './nomadAnimationActors';
import {
  drawWatercolorCondor,
  drawWatercolorMacaw,
  drawWatercolorPelican,
} from './unit3WildlifeActors';

const COMPANION_STAGE_SRCS: Record<CharacterId, string> = {
  amaru: '/src/assets/images/companion_stage_amaru_1798203226288.jpg',
  sisa: '/src/assets/images/companion_stage_sisa_1798203226540.jpg',
  inti: '/src/assets/images/companion_stage_inti_1798203226577.jpg',
  killa: '/src/assets/images/companion_stage_killa_1798203227596.jpg',
};

const COMPANION_SHEET_SRCS = {
  amaruSisa: '/src/assets/images/companion_sheet_amaru_sisa_1798203230969.jpg',
  intiKilla: '/src/assets/images/companion_sheet_inti_killa_1798203230991.jpg',
} as const;

interface CompanionSprite {
  canvas: HTMLCanvasElement;
  aspectRatio: number;
}

type CompanionSpriteCache = Partial<Record<CharacterId, CompanionSprite>>;

let cachedCompanionSprites: CompanionSpriteCache | null = null;
let inflightCompanionSprites: Promise<CompanionSpriteCache> | null = null;
const cachedStageImages: Partial<Record<CharacterId, HTMLImageElement>> = {};

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function getCompanionStageImage(id: CharacterId): Promise<HTMLImageElement | null> {
  const existing = cachedStageImages[id];
  if (existing && existing.complete && existing.naturalWidth > 0) {
    return Promise.resolve(existing);
  }
  return loadImage(COMPANION_STAGE_SRCS[id]).then((img) => {
    if (img) cachedStageImages[id] = img;
    return img;
  });
}

function extractHalfSprite(
  sheet: HTMLImageElement,
  u0: number,
  u1: number
): CompanionSprite | undefined {
  const bank = extractSpritesFromSheet(sheet, [
    { id: 'walk_man', u0, v0: 0.01, u1, v1: 0.99, nativeFacing: 1 },
  ]);
  const item = bank.walk_man;
  if (!item) return undefined;
  return { canvas: item.canvas, aspectRatio: item.aspectRatio };
}

function getCompanionSprites(): Promise<CompanionSpriteCache> {
  if (cachedCompanionSprites) return Promise.resolve(cachedCompanionSprites);
  if (inflightCompanionSprites) return inflightCompanionSprites;

  inflightCompanionSprites = Promise.all([
    loadImage(COMPANION_SHEET_SRCS.amaruSisa),
    loadImage(COMPANION_SHEET_SRCS.intiKilla),
  ]).then(([sheetAS, sheetIK]) => {
    const cache: CompanionSpriteCache = {};
    if (sheetAS) {
      cache.amaru = extractHalfSprite(sheetAS, 0.02, 0.48);
      cache.sisa = extractHalfSprite(sheetAS, 0.52, 0.98);
    }
    if (sheetIK) {
      cache.inti = extractHalfSprite(sheetIK, 0.02, 0.48);
      cache.killa = extractHalfSprite(sheetIK, 0.52, 0.98);
    }
    cachedCompanionSprites = cache;
    return cache;
  });

  return inflightCompanionSprites;
}

function pickSpanishVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  return (
    voices.find((v) => /es-EC/i.test(v.lang)) ??
    voices.find((v) => /es-419|es-MX|es-CO|es-PE/i.test(v.lang)) ??
    voices.find((v) => /^es/i.test(v.lang)) ??
    null
  );
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  W: number,
  H: number
) {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih) return;
  const scale = Math.max(W / iw, H / ih);
  const dw = iw * scale;
  const dh = ih * scale;
  ctx.drawImage(img, (W - dw) * 0.5, (H - dh) * 0.5, dw, dh);
}

function drawSmokeWisp(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  lifeSec: number,
  scale = 1,
  count = 7
) {
  ctx.save();
  for (let i = 0; i < count; i++) {
    const p = (lifeSec * 0.17 + i / count) % 1;
    const sx = x + Math.sin(lifeSec * 0.9 + i * 1.4) * (10 + p * 26) * scale + p * 18 * scale;
    const sy = y - p * 82 * scale;
    const r = (6 + p * 22) * scale;
    const alpha = Math.sin(p * Math.PI) * (0.28 * (1 - p * 0.3));
    const grad = ctx.createRadialGradient(sx, sy, 1, sx, sy, r);
    grad.addColorStop(0, `rgba(248, 244, 236, ${alpha.toFixed(3)})`);
    grad.addColorStop(1, 'rgba(248, 244, 236, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawWaterShimmer(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  lifeSec: number,
  u0: number,
  u1: number,
  v0: number,
  v1: number,
  count: number,
  color = '255, 253, 245'
) {
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < count; i++) {
    const p = (lifeSec * 0.28 + i / count) % 1;
    const u = u0 + ((i * 0.37 + p * 0.25) % 1) * (u1 - u0);
    const v = v0 + ((i * 0.53) % 1) * (v1 - v0);
    const x = u * W;
    const y = v * H + Math.sin(lifeSec * 2 + i) * 1.5;
    const len = (0.015 + Math.sin(p * Math.PI) * 0.025) * W;
    const alpha = Math.sin(p * Math.PI) * 0.62;
    ctx.strokeStyle = `rgba(${color}, ${alpha.toFixed(2)})`;
    ctx.lineWidth = Math.max(1.2, H * 0.004);
    ctx.beginPath();
    ctx.moveTo(x - len * 0.5, y);
    ctx.quadraticCurveTo(x, y - 1.5, x + len * 0.5, y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawButterflies(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  lifeSec: number,
  palette: [string, string],
  configs: Array<{ u: number; v: number; ampU: number; ampV: number; speed: number; phase: number }>
) {
  ctx.save();
  configs.forEach((b, idx) => {
    const x = (b.u + Math.sin(lifeSec * b.speed + b.phase) * b.ampU) * W;
    const y = (b.v + Math.cos(lifeSec * b.speed * 1.35 + b.phase) * b.ampV) * H;
    const flap = Math.abs(Math.sin(lifeSec * 9.5 + idx * 1.7));
    const wingW = Math.max(4, W * 0.0085) * (0.35 + flap * 0.65);
    const wingH = Math.max(3.5, H * 0.011);
    const col = idx % 2 === 0 ? palette[0] : palette[1];
    ctx.fillStyle = col;
    ctx.strokeStyle = 'rgba(43, 29, 19, 0.55)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.ellipse(x - wingW * 0.55, y, wingW * 0.7, wingH, -0.45, 0, Math.PI * 2);
    ctx.ellipse(x + wingW * 0.55, y, wingW * 0.7, wingH, 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });
  ctx.restore();
}

function drawSoftMotes(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  lifeSec: number,
  count: number,
  rgb: string,
  driftX = 18,
  driftY = -12
) {
  ctx.save();
  for (let i = 0; i < count; i++) {
    const seed = i * 1.618;
    const p = (lifeSec * 0.1 + seed * 0.31) % 1;
    const x = (((seed * 73) % 100) / 100) * W + Math.sin(lifeSec * 0.8 + seed * 3) * driftX;
    const y = (((seed * 41) % 100) / 100) * H + p * driftY;
    const r = Math.max(1.2, (1.4 + (i % 3) * 0.9) * (W / 640));
    const alpha = Math.sin(p * Math.PI) * 0.52;
    ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc((x + W) % W, (y + H) % H, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawCompanionCloudBand(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  lifeSec: number,
  yNorm: number,
  alphaMax = 0.24,
  count = 3
) {
  ctx.save();
  for (let i = 0; i < count; i++) {
    const p = (lifeSec * 0.025 + i / count) % 1;
    const cx = (-0.2 + p * 1.4) * W;
    const cy = (yNorm + (i % 2) * 0.05) * H;
    const rx = W * (0.14 + (i % 2) * 0.05);
    const ry = H * 0.055;
    const alpha = Math.sin(p * Math.PI) * alphaMax;
    const grad = ctx.createRadialGradient(cx, cy, rx * 0.15, cx, cy, rx);
    grad.addColorStop(0, `rgba(255, 253, 248, ${alpha.toFixed(3)})`);
    grad.addColorStop(1, 'rgba(255, 253, 248, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawCompanionAtmosphere(
  ctx: CanvasRenderingContext2D,
  id: CharacterId,
  W: number,
  H: number,
  lifeSec: number
) {
  if (id === 'amaru') {
    // Shimmering Pacific bay on the right horizon
    drawWaterShimmer(ctx, W, H, lifeSec, 0.77, 0.98, 0.44, 0.51, 8);
    // Warm animated campfire in the stone ring + hearth smoke
    drawAnimatedCampfire(ctx, W * 0.545, H * 0.65, H * 0.085, lifeSec, 0.85);
    drawSmokeWisp(ctx, W * 0.545, H * 0.60, lifeSec, H / 360, 7);
    // Subtle sunlit pollen drifting over the corn ridge
    drawSoftMotes(ctx, W, H, lifeSec, 14, '255, 232, 165', 14, -18);
    // Coastal pelican gliding high over the bay
    const pelP = (lifeSec * 0.065 + 0.18) % 1;
    drawWatercolorPelican(
      ctx,
      W * (1.06 - pelP * 1.12),
      H * (0.16 + Math.sin(lifeSec * 1.5) * 0.018),
      H * 0.095,
      lifeSec * 4.2,
      -1,
      Math.sin(pelP * Math.PI) * 0.9
    );
    // Warm butterflies near the foreground ochre trail
    drawButterflies(ctx, W, H, lifeSec, ['#F59E0B', '#FEF3C7'], [
      { u: 0.24, v: 0.73, ampU: 0.035, ampV: 0.025, speed: 1.15, phase: 0.2 },
      { u: 0.78, v: 0.71, ampU: 0.04, ampV: 0.022, speed: 0.95, phase: 2.1 },
      { u: 0.42, v: 0.77, ampU: 0.03, ampV: 0.018, speed: 1.3, phase: 4.0 },
    ]);
    return;
  }

  if (id === 'sisa') {
    // Misty emerald foothills band
    drawCompanionCloudBand(ctx, W, H, lifeSec, 0.43, 0.25, 3);
    // Winding turquoise Amazon river & foreground brook shimmers
    drawWaterShimmer(ctx, W, H, lifeSec, 0.26, 0.78, 0.60, 0.72, 12);
    drawWaterShimmer(ctx, W, H, lifeSec, 0.42, 0.76, 0.93, 0.99, 6);
    // Two colorful scarlet-and-gold watercolor macaws crossing the canopy opening
    const m1 = (lifeSec * 0.072 + 0.05) % 1;
    drawWatercolorMacaw(
      ctx,
      W * (-0.08 + m1 * 1.16),
      H * (0.20 + Math.sin(lifeSec * 2.1) * 0.024),
      H * 0.088,
      lifeSec * 7.2,
      1,
      Math.sin(m1 * Math.PI) * 0.95
    );
    const m2 = (lifeSec * 0.068 + 0.56) % 1;
    drawWatercolorMacaw(
      ctx,
      W * (1.08 - m2 * 1.16),
      H * (0.27 + Math.cos(lifeSec * 1.8) * 0.02),
      H * 0.075,
      lifeSec * 6.8 + 1.2,
      -1,
      Math.sin(m2 * Math.PI) * 0.9
    );
    // Sunlit tropical pollen & firefly-like forest sparkles
    drawSoftMotes(ctx, W, H, lifeSec, 18, '235, 255, 210', 12, -16);
    // Morpho blue & marigold orange butterflies fluttering near the mossy clearing
    drawButterflies(ctx, W, H, lifeSec, ['#38BDF8', '#FB923C'], [
      { u: 0.22, v: 0.66, ampU: 0.04, ampV: 0.03, speed: 1.25, phase: 0.4 },
      { u: 0.76, v: 0.63, ampU: 0.038, ampV: 0.028, speed: 1.05, phase: 1.9 },
      { u: 0.60, v: 0.74, ampU: 0.03, ampV: 0.025, speed: 1.38, phase: 3.4 },
    ]);
    return;
  }

  if (id === 'inti') {
    // Gentle Cotopaxi summit volcanic steam plume
    drawSmokeWisp(ctx, W * 0.725, H * 0.145, lifeSec, H / 320, 8);
    // Drifting golden morning clouds
    drawCompanionCloudBand(ctx, W, H, lifeSec, 0.22, 0.18, 3);
    // Majestic Andean condor soaring over the volcano & Ingapirca walls
    const cp = (lifeSec * 0.055 + 0.12) % 1;
    drawWatercolorCondor(
      ctx,
      W * (-0.08 + cp * 1.16),
      H * (0.19 + Math.sin(lifeSec * 1.2) * 0.022),
      H * 0.115,
      lifeSec * 3.1,
      1,
      Math.sin(cp * Math.PI) * 0.94
    );
    // Highland breeze dust & golden ichu sunlight motes
    drawSoftMotes(ctx, W, H, lifeSec, 16, '255, 224, 178', 26, -8);
    return;
  }

  // Killa — High-altitude Andean glacier lake & weather lookout
  drawCompanionCloudBand(ctx, W, H, lifeSec, 0.28, 0.26, 4);
  // Sparkling glacial lagoon & cascading mountain stream
  drawWaterShimmer(ctx, W, H, lifeSec, 0.35, 0.72, 0.56, 0.61, 10, '240, 252, 255');
  drawWaterShimmer(ctx, W, H, lifeSec, 0.45, 0.65, 0.62, 0.76, 8, '240, 252, 255');
  // Small fluttering wind pennant ribbon on the wooden lookout corner
  ctx.save();
  const px = W * 0.196;
  const py = H * 0.432;
  const flagLen = W * 0.042;
  const wave1 = Math.sin(lifeSec * 5.2) * H * 0.012;
  const wave2 = Math.cos(lifeSec * 6.4) * H * 0.016;
  ctx.strokeStyle = '#3B2F28';
  ctx.lineWidth = Math.max(1.2, W * 0.0022);
  ctx.beginPath();
  ctx.moveTo(px, py + H * 0.045);
  ctx.lineTo(px, py - H * 0.02);
  ctx.stroke();
  ctx.fillStyle = '#0284C7';
  ctx.beginPath();
  ctx.moveTo(px, py - H * 0.018);
  ctx.quadraticCurveTo(px + flagLen * 0.5, py - H * 0.02 + wave1, px + flagLen, py - H * 0.008 + wave2);
  ctx.lineTo(px, py + H * 0.004);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // Soaring mountain condor high above the glacial peaks
  const kp = (lifeSec * 0.048 + 0.4) % 1;
  drawWatercolorCondor(
    ctx,
    W * (1.08 - kp * 1.16),
    H * (0.14 + Math.sin(lifeSec * 1.1) * 0.018),
    H * 0.095,
    lifeSec * 2.8,
    -1,
    Math.sin(kp * Math.PI) * 0.86
  );
  // Crisp high-altitude cool sunlight & vapor sparkles
  drawSoftMotes(ctx, W, H, lifeSec, 18, '224, 245, 255', 22, 10);
}

function drawCompanionActor(
  ctx: CanvasRenderingContext2D,
  id: CharacterId,
  sprite: CompanionSprite,
  W: number,
  H: number,
  lifeSec: number,
  speaking: boolean
) {
  const groundV = id === 'sisa' ? 0.875 : id === 'amaru' ? 0.90 : 0.915;
  const charH = H * (id === 'amaru' ? 0.43 : id === 'sisa' ? 0.425 : 0.435);
  const charW = charH * sprite.aspectRatio;

  // Gentle storytelling patrol path: stroll across foreground, pause near center, resume
  const speed = id === 'inti' ? 0.145 : id === 'killa' ? 0.105 : 0.115;
  const cycle = (lifeSec * speed) % 1;
  let uNorm = 0.5;
  let facing: 1 | -1 = 1;
  let isWalking = false;

  if (speaking) {
    uNorm = 0.5;
    facing = 1;
    isWalking = false;
  } else if (cycle < 0.24) {
    // Pause warmly near center-left
    const t = cycle / 0.24;
    uNorm = 0.48 + Math.sin(t * Math.PI) * 0.01;
    facing = 1;
    isWalking = false;
  } else if (cycle < 0.50) {
    // Stroll right
    const t = (cycle - 0.24) / 0.26;
    const ease = -(Math.cos(Math.PI * t) - 1) / 2;
    uNorm = 0.48 + ease * 0.22;
    facing = 1;
    isWalking = true;
  } else if (cycle < 0.68) {
    // Pause on right side looking back toward the reader
    uNorm = 0.70;
    facing = -1;
    isWalking = false;
  } else {
    // Stroll back left toward center-left
    const t = (cycle - 0.68) / 0.32;
    const ease = -(Math.cos(Math.PI * t) - 1) / 2;
    uNorm = 0.70 - ease * 0.22;
    facing = -1;
    isWalking = true;
  }

  const walkPhase = lifeSec * (id === 'inti' ? 9.5 : 7.6);
  const bobY = isWalking
    ? -Math.abs(Math.sin(walkPhase)) * charH * 0.036
    : speaking
    ? -Math.abs(Math.sin(lifeSec * 6.8)) * charH * 0.028
    : Math.sin(lifeSec * 2.5) * charH * 0.008;

  const tilt = isWalking
    ? Math.sin(walkPhase) * 0.032 * facing
    : speaking
    ? Math.sin(lifeSec * 5.2) * 0.026
    : Math.sin(lifeSec * 1.9) * 0.014;

  const breatheX = 1 + Math.sin(lifeSec * 2.6) * 0.012;
  const breatheY = 1 - Math.sin(lifeSec * 2.6) * 0.012;

  const px = uNorm * W;
  const py = groundV * H;

  ctx.save();

  // Warm speaking halo ring behind the companion
  if (speaking) {
    const pulse = 0.5 + 0.5 * Math.sin(lifeSec * 6.2);
    const haloR = charH * (0.52 + pulse * 0.12);
    const haloGrad = ctx.createRadialGradient(
      px,
      py - charH * 0.52,
      charH * 0.12,
      px,
      py - charH * 0.52,
      haloR
    );
    haloGrad.addColorStop(0, 'rgba(254, 243, 199, 0.58)');
    haloGrad.addColorStop(0.65, 'rgba(245, 158, 11, 0.22)');
    haloGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = haloGrad;
    ctx.beginPath();
    ctx.arc(px, py - charH * 0.52, haloR, 0, Math.PI * 2);
    ctx.fill();
  }

  // Soft watercolor ground contact shadow
  ctx.fillStyle = 'rgba(42, 31, 21, 0.25)';
  ctx.beginPath();
  ctx.ellipse(px, py + charH * 0.012, charW * 0.34, charH * 0.042, 0, 0, Math.PI * 2);
  ctx.fill();

  // Draw gently articulated watercolor puppet in 8 horizontal strips for natural stride & breathing
  ctx.translate(px, py + bobY);
  ctx.rotate(tilt);
  ctx.scale(facing * breatheX, breatheY);

  const srcW = sprite.canvas.width;
  const srcH = sprite.canvas.height;
  const STRIPS = 8;
  for (let i = 0; i < STRIPS; i++) {
    const v0 = i / STRIPS;
    const v1 = (i + 1) / STRIPS;
    const sy = v0 * srcH;
    const sh = (v1 - v0) * srcH;
    const dy = -charH + v0 * charH;
    const dh = (v1 - v0) * charH + 1;

    // Slight forward lean at shoulders and subtle leg sway when walking
    let dxShift = 0;
    if (isWalking) {
      if (v0 >= 0.68) {
        dxShift = Math.sin(walkPhase) * charW * 0.045 * ((v0 - 0.68) / 0.32);
      } else if (v0 <= 0.45) {
        dxShift = Math.sin(walkPhase + 0.4) * charW * 0.012;
      }
    } else if (speaking && v0 < 0.36) {
      dxShift = Math.sin(lifeSec * 5.8) * charW * 0.016;
    }

    ctx.drawImage(sprite.canvas, 0, sy, srcW, sh, -charW * 0.5 + dxShift, dy, charW, dh);
  }

  ctx.restore();
}

interface CompanionAnimatedStageProps {
  characterId: CharacterId;
  speaking: boolean;
  onToggleSpeak: () => void;
  onExpand?: () => void;
  expanded?: boolean;
}

export const CompanionAnimatedStage: React.FC<CompanionAnimatedStageProps> = ({
  characterId,
  speaking,
  onToggleSpeak,
  onExpand,
  expanded = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [playing, setPlaying] = useState(true);
  const [inView, setInView] = useState(true);
  const [assetsReady, setAssetsReady] = useState(false);
  const stageImgRef = useRef<HTMLImageElement | null>(null);
  const spriteRef = useRef<CompanionSprite | null>(null);
  const lifeRef = useRef(0);
  const speakingRef = useRef(speaking);
  const playingRef = useRef(playing);

  useEffect(() => {
    speakingRef.current = speaking;
    if (speaking) {
      setPlaying(true);
    }
  }, [speaking]);

  useEffect(() => {
    playingRef.current = playing;
  }, [playing]);

  useEffect(() => {
    let cancelled = false;
    Promise.all([getCompanionStageImage(characterId), getCompanionSprites()]).then(
      ([img, sprites]) => {
        if (cancelled) return;
        stageImgRef.current = img;
        spriteRef.current = sprites[characterId] ?? null;
        setAssetsReady(Boolean(img));
      }
    );
    return () => {
      cancelled = true;
    };
  }, [characterId]);

  useEffect(() => {
    if (expanded) {
      setInView(true);
      return;
    }
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setInView(entry.isIntersecting);
      },
      { threshold: 0.1 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [expanded]);

  const drawFrame = useCallback(
    (lifeSec: number) => {
      const canvas = canvasRef.current;
      const stageImg = stageImgRef.current;
      if (!canvas || !stageImg) return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.round(rect.width * dpr);
      const targetH = Math.round(rect.height * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.save();
      ctx.scale(dpr, dpr);
      const W = rect.width;
      const H = rect.height;

      drawCoverImage(ctx, stageImg, W, H);
      drawCompanionAtmosphere(ctx, characterId, W, H, lifeSec);

      const sprite = spriteRef.current;
      if (sprite) {
        drawCompanionActor(ctx, characterId, sprite, W, H, lifeSec, speakingRef.current);
      }

      // Subtle warm storybook inner vignette frame
      const vig = ctx.createRadialGradient(
        W * 0.5,
        H * 0.5,
        Math.min(W, H) * 0.36,
        W * 0.5,
        H * 0.5,
        Math.max(W, H) * 0.72
      );
      vig.addColorStop(0, 'rgba(28, 22, 17, 0)');
      vig.addColorStop(1, 'rgba(28, 22, 17, 0.14)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, W, H);

      ctx.restore();
    },
    [characterId]
  );

  useEffect(() => {
    if (!assetsReady) return;
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    drawFrame(lifeRef.current);
    if (!inView || !playing || reducedMotion) return;

    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;
      if (playingRef.current) {
        lifeRef.current += dt;
      }
      drawFrame(lifeRef.current);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [assetsReady, inView, playing, drawFrame]);

  const profile = CHARACTERS[characterId];

  const handleRestart = (e: React.MouseEvent) => {
    e.stopPropagation();
    lifeRef.current = 0;
    setPlaying(true);
    drawFrame(0);
  };

  return (
    <div
      ref={containerRef}
      className={`group relative w-full aspect-video bg-[#F8F2E4] overflow-hidden select-none ${
        expanded ? '' : 'border-b border-stone-200'
      }`}
    >
      {/* Static fallback underneath while sprites extract on first paint */}
      <img
        src={COMPANION_STAGE_SRCS[characterId]}
        alt={`Escenario animado de ${profile.name}`}
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover"
      />
      <canvas
        ref={canvasRef}
        aria-label={`Animación interactiva de ${profile.name}: ${profile.role}`}
        className={`absolute inset-0 w-full h-full transition-opacity duration-300 ${
          assetsReady ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Minimal storybook edge ring */}
      <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-[#2F2118]/12" />

      {/* Bottom control bar */}
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-stone-950/70 via-stone-950/30 to-transparent px-2.5 sm:px-3 pt-7 pb-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setPlaying((p) => !p);
            }}
            aria-label={playing ? `Pausar animación de ${profile.name}` : `Reanudar animación de ${profile.name}`}
            className="w-8 h-8 rounded-lg bg-white/95 text-stone-900 hover:bg-amber-50 flex items-center justify-center shadow-xs transition-colors cursor-pointer"
          >
            {playing ? (
              <Pause className="w-3.5 h-3.5" />
            ) : (
              <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
            )}
          </button>

          <button
            type="button"
            onClick={handleRestart}
            aria-label={`Reiniciar animación de ${profile.name}`}
            className="w-8 h-8 rounded-lg bg-white/90 text-stone-800 hover:bg-amber-50 flex items-center justify-center shadow-xs transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleSpeak();
            }}
            aria-label={
              speaking ? `Detener saludo de ${profile.name}` : `Escuchar saludo de ${profile.name}`
            }
            className={`h-8 px-2.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer whitespace-nowrap ${
              speaking
                ? 'bg-amber-600 text-white hover:bg-amber-700'
                : 'bg-white/95 text-stone-900 hover:bg-amber-50'
            }`}
          >
            {speaking ? (
              <>
                <VolumeX className="w-3.5 h-3.5 shrink-0" />
                <span>Detener voz</span>
              </>
            ) : (
              <>
                <Volume2 className="w-3.5 h-3.5 shrink-0 text-amber-800" />
                <span>Escuchar saludo</span>
              </>
            )}
          </button>
        </div>

        {onExpand && !expanded && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onExpand();
            }}
            aria-label={`Ampliar escena animada de ${profile.name}`}
            className="w-8 h-8 rounded-lg bg-white/95 text-stone-900 hover:bg-amber-50 flex items-center justify-center shadow-xs transition-colors cursor-pointer"
          >
            <Expand className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};

export function useCompanionSpeech() {
  const [speakingId, setSpeakingId] = useState<CharacterId | null>(null);

  const stopSpeech = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingId(null);
  }, []);

  const toggleSpeak = useCallback(
    (id: CharacterId) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      if (speakingId === id) {
        stopSpeech();
        return;
      }
      window.speechSynthesis.cancel();
      const profile = CHARACTERS[id];
      const utterance = new SpeechSynthesisUtterance(profile.greeting);
      const voice = pickSpanishVoice();
      if (voice) utterance.voice = voice;
      utterance.lang = voice?.lang || 'es-EC';
      utterance.rate = 0.96;
      utterance.pitch = id === 'sisa' || id === 'killa' ? 1.06 : 1.0;
      utterance.onend = () => setSpeakingId((cur) => (cur === id ? null : cur));
      utterance.onerror = () => setSpeakingId((cur) => (cur === id ? null : cur));
      setSpeakingId(id);
      window.speechSynthesis.speak(utterance);
    },
    [speakingId, stopSpeech]
  );

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  return { speakingId, toggleSpeak, stopSpeech };
}
