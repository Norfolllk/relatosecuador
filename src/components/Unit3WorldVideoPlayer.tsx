import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Download,
  Film,
  Pause,
  Play,
  RotateCcw,
  Subtitles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  AGRI_SHEET_A_CELLS,
  AGRI_SHEET_B_CELLS,
  drawAnimatedCampfire,
  drawIllustratedPuppet,
  extractSpritesFromSheet,
  NomadSpriteBank,
  SpriteActorPose,
  TRANS_SHEET_CELLS,
  U3_EXTRA_SHEET_CELLS,
  U3_REST_SHEET_CELLS,
} from './nomadAnimationActors';
import { drawUnit3ShotPanel, loadSceneShotMedia } from '../utils/sceneShotImages';
import {
  drawOceanFoamWaves,
  drawWatercolorCondor,
  drawWatercolorFish,
  drawWatercolorGiantTortoise,
  drawWatercolorMacaw,
  drawWatercolorPelican,
  extractFeatheredRegion,
  stampFeatheredPatch,
} from './unit3WildlifeActors';
import {
  UNIT3_REST_SCENE_CONFIGS,
  Unit3CameraShot,
  Unit3RestSceneId,
} from '../data/unit3SceneVideoConfigs';

interface Unit3WorldVideoPlayerProps {
  sceneId: Unit3RestSceneId;
  fallbackImageSrc: string;
  caption: string;
  onAudioStart?: () => void;
}

const AGRI_SHEET_A_SRC = '/src/assets/images/u3_agri_personajes_a_1797502781214.jpg';
const AGRI_SHEET_B_SRC = '/src/assets/images/u3_agri_personajes_b_1797502781698.jpg';
const TRANS_SHEET_SRC = '/src/assets/images/u3_trans_personajes_hoja_1797503114127.jpg';
const U3_REST_SHEET_SRC = '/src/assets/images/u3_rest_sprites_1797503541078.jpg';
const U3_EXTRA_SHEET_SRC = '/src/assets/images/u3_actors_extra_1797503964020.jpg';

interface CutoutSprite {
  canvas: HTMLCanvasElement;
  u: number;
  v: number;
  wNorm: number;
  hNorm: number;
}

interface PatchedSceneAssets {
  stageCanvas: HTMLCanvasElement;
  cutouts: Record<string, CutoutSprite>;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp01(t);
}

function easeInOutSine(t: number): number {
  return -(Math.cos(Math.PI * clamp01(t)) - 1) / 2;
}

function getShotAtTime(shots: Unit3CameraShot[], sec: number): Unit3CameraShot {
  for (const shot of shots) {
    if (sec >= shot.startSec && sec < shot.endSec) {
      return shot;
    }
  }
  return shots[shots.length - 1];
}

function buildPatchedStageForScene(
  sceneId: Unit3RestSceneId,
  bgImg: HTMLImageElement
): PatchedSceneAssets {
  const w = bgImg.naturalWidth || bgImg.width;
  const h = bgImg.naturalHeight || bgImg.height;
  const stageCanvas = document.createElement('canvas');
  stageCanvas.width = w;
  stageCanvas.height = h;
  const sCtx = stageCanvas.getContext('2d');
  const cutouts: Record<string, CutoutSprite> = {};
  if (!sCtx) {
    return { stageCanvas, cutouts };
  }
  sCtx.drawImage(bgImg, 0, 0, w, h);

  const registerCutout = (key: string, u0: number, v0: number, u1: number, v1: number) => {
    cutouts[key] = {
      canvas: extractFeatheredRegion(bgImg, u0, v0, u1, v1),
      u: (u0 + u1) * 0.5,
      v: (v0 + v1) * 0.5,
      wNorm: u1 - u0,
      hNorm: v1 - v0,
    };
  };

  if (sceneId === 'u3-amaz-1') {
    registerCutout('canoe', 0.335, 0.585, 0.475, 0.675);
    stampFeatheredPatch(sCtx, bgImg, 0.405, 0.63, 0.16, 0.11, 0.31, 0.57);
  } else if (sceneId === 'u3-amaz-2') {
    // Cleanly patch static sky macaws + canoe & paddler using adjacent pastel mist & river water
    stampFeatheredPatch(sCtx, bgImg, 0.56, 0.15, 0.15, 0.15, 0.46, 0.15);
    stampFeatheredPatch(sCtx, bgImg, 0.38, 0.41, 0.14, 0.19, 0.52, 0.40);
    stampFeatheredPatch(sCtx, bgImg, 0.37, 0.60, 0.25, 0.23, 0.69, 0.58);
    stampFeatheredPatch(sCtx, bgImg, 0.55, 0.72, 0.56, 0.24, 0.15, 0.72);
    stampFeatheredPatch(sCtx, bgImg, 0.72, 0.73, 0.24, 0.20, 0.85, 0.73);
  } else if (sceneId === 'u3-amaz-4') {
    // Cleanly hide upper pumpjack walking-beam against clouds on the clean stage plate
    stampFeatheredPatch(sCtx, bgImg, 0.215, 0.38, 0.19, 0.19, 0.14, 0.21);
  } else if (sceneId === 'u3-gal-2') {
    registerCutout('boat', 0.59, 0.545, 0.75, 0.71);
    registerCutout('turtle1', 0.39, 0.77, 0.515, 0.93);
    registerCutout('turtle2', 0.535, 0.77, 0.67, 0.925);
    registerCutout('ray', 0.68, 0.715, 0.87, 0.87);
    stampFeatheredPatch(sCtx, bgImg, 0.67, 0.63, 0.18, 0.18, 0.83, 0.56);
    stampFeatheredPatch(sCtx, bgImg, 0.45, 0.85, 0.15, 0.17, 0.52, 0.73);
    stampFeatheredPatch(sCtx, bgImg, 0.60, 0.85, 0.16, 0.17, 0.52, 0.73);
    stampFeatheredPatch(sCtx, bgImg, 0.775, 0.79, 0.20, 0.17, 0.86, 0.69);
  } else if (sceneId === 'u3-gal-4') {
    // Cleanly patch cliff girl (4 horizontal sky/cliff/sea/sand bands) + LUNA boat + underwater wildlife
    stampFeatheredPatch(sCtx, bgImg, 0.27, 0.25, 0.13, 0.11, 0.42, 0.25);
    stampFeatheredPatch(sCtx, bgImg, 0.27, 0.34, 0.13, 0.11, 0.41, 0.34);
    stampFeatheredPatch(sCtx, bgImg, 0.27, 0.45, 0.14, 0.13, 0.43, 0.45);
    stampFeatheredPatch(sCtx, bgImg, 0.26, 0.545, 0.12, 0.09, 0.17, 0.53);

    registerCutout('lunaBoat', 0.595, 0.265, 0.81, 0.44);
    registerCutout('turtle', 0.42, 0.535, 0.525, 0.67);
    registerCutout('rayRight', 0.595, 0.555, 0.78, 0.73);
    registerCutout('rayLeft', 0.34, 0.615, 0.465, 0.74);
    registerCutout('sharkTop', 0.765, 0.485, 0.975, 0.63);
    registerCutout('sharkBot', 0.29, 0.74, 0.475, 0.89);
    stampFeatheredPatch(sCtx, bgImg, 0.70, 0.35, 0.24, 0.19, 0.48, 0.35);
    stampFeatheredPatch(sCtx, bgImg, 0.47, 0.60, 0.13, 0.15, 0.55, 0.50);
    stampFeatheredPatch(sCtx, bgImg, 0.68, 0.64, 0.20, 0.19, 0.55, 0.50);
    stampFeatheredPatch(sCtx, bgImg, 0.40, 0.68, 0.14, 0.14, 0.53, 0.52);
    stampFeatheredPatch(sCtx, bgImg, 0.87, 0.56, 0.22, 0.16, 0.74, 0.46);
    stampFeatheredPatch(sCtx, bgImg, 0.38, 0.815, 0.20, 0.16, 0.52, 0.69);
  }

  return { stageCanvas, cutouts };
}

function drawCutoutSprite(
  ctx: CanvasRenderingContext2D,
  cutout: CutoutSprite | undefined,
  u: number,
  v: number,
  toPx: (u: number, v: number) => [number, number],
  drawW: number,
  drawH: number,
  rotRad = 0,
  scaleMult = 1
) {
  if (!cutout) return;
  const [cx, cy] = toPx(u, v);
  const pw = cutout.wNorm * drawW * scaleMult;
  const ph = cutout.hNorm * drawH * scaleMult;
  ctx.save();
  ctx.translate(cx, cy);
  if (rotRad !== 0) ctx.rotate(rotRad);
  ctx.drawImage(cutout.canvas, -pw * 0.5, -ph * 0.5, pw, ph);
  ctx.restore();
}

function drawTourBoat(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  sizePx: number,
  bobPhase: number,
  facing: 1 | -1
) {
  const s = sizePx;
  ctx.save();
  ctx.translate(px, py + Math.sin(bobPhase) * s * 0.04);
  ctx.scale(facing, 1);
  ctx.rotate(Math.sin(bobPhase * 0.8) * 0.03);
  ctx.strokeStyle = '#2B1D13';
  ctx.lineWidth = Math.max(1.0, s * 0.025);

  // Water wake behind boat
  ctx.strokeStyle = 'rgba(255, 253, 245, 0.75)';
  ctx.beginPath();
  ctx.moveTo(-s * 0.45, s * 0.16);
  ctx.lineTo(-s * 0.85, s * 0.21);
  ctx.stroke();

  // Hull
  ctx.strokeStyle = '#2B1D13';
  ctx.fillStyle = '#E8DFC9';
  ctx.beginPath();
  ctx.moveTo(-s * 0.42, s * 0.02);
  ctx.lineTo(s * 0.46, s * 0.0);
  ctx.lineTo(s * 0.34, s * 0.18);
  ctx.lineTo(-s * 0.36, s * 0.18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Sun canopy roof & passengers silhouettes
  ctx.fillStyle = '#6E5034';
  ctx.fillRect(-s * 0.28, -s * 0.12, 2.2, s * 0.14);
  ctx.fillRect(s * 0.2, -s * 0.12, 2.2, s * 0.14);
  ctx.fillStyle = '#D99B4E';
  ctx.fillRect(-s * 0.33, -s * 0.16, s * 0.62, s * 0.055);
  ctx.strokeRect(-s * 0.33, -s * 0.16, s * 0.62, s * 0.055);

  ctx.restore();
}

export const Unit3WorldVideoPlayer: React.FC<Unit3WorldVideoPlayerProps> = ({
  sceneId,
  fallbackImageSrc,
  caption,
  onAudioStart,
}) => {
  const config = UNIT3_REST_SCENE_CONFIGS[sceneId];
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const patchedRef = useRef<PatchedSceneAssets | null>(null);
  const spriteBankRef = useRef<NomadSpriteBank | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastFrameTsRef = useRef<number | null>(null);
  const timeRef = useRef<number>(0);
  const idleClockRef = useRef<number>(0);
  const lastSpokenShotRef = useRef<number>(-1);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const ambientGainRef = useRef<GainNode | null>(null);
  const ambientFilterRef = useRef<BiquadFilterNode | null>(null);
  const ambientDestRef = useRef<MediaStreamAudioDestinationNode | null>(null);

  const [assetsReady, setAssetsReady] = useState(false);
  const [shotThumbUrls, setShotThumbUrls] = useState<string[]>([]);
  const [shotTitles, setShotTitles] = useState<string[]>([]);
  const shotImgsRef = useRef<(HTMLImageElement | null)[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [showSubtitles, setShowSubtitles] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [isExporting, setIsExporting] = useState(false);

  const activeShot = getShotAtTime(config.shots, currentTime);

  useEffect(() => {
    setIsPlaying(false);
    setAssetsReady(false);
    timeRef.current = 0;
    setCurrentTime(0);
    lastSpokenShotRef.current = -1;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, [sceneId]);

  useEffect(() => {
    let cancelled = false;

    const loadImg = (src: string, fallback?: string): Promise<HTMLImageElement> =>
      new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.onerror = () => {
          if (fallback && img.src !== fallback) {
            img.src = fallback;
          } else {
            reject(new Error(`Failed to load ${src}`));
          }
        };
        img.src = src;
      });

    void Promise.all([
      loadImg(config.stageSrc, fallbackImageSrc),
      loadImg(U3_REST_SHEET_SRC),
      loadImg(U3_EXTRA_SHEET_SRC),
      loadImg(AGRI_SHEET_A_SRC),
      loadImg(AGRI_SHEET_B_SRC),
      loadImg(TRANS_SHEET_SRC),
    ])
      .then(([bgImg, restSheet, extraSheet, agriA, agriB, transSheet]) => {
        if (cancelled) return;
        patchedRef.current = buildPatchedStageForScene(sceneId, bgImg);
        spriteBankRef.current = {
          ...extractSpritesFromSheet(agriA, AGRI_SHEET_A_CELLS),
          ...extractSpritesFromSheet(agriB, AGRI_SHEET_B_CELLS),
          ...extractSpritesFromSheet(transSheet, TRANS_SHEET_CELLS),
          ...extractSpritesFromSheet(restSheet, U3_REST_SHEET_CELLS),
          ...extractSpritesFromSheet(extraSheet, U3_EXTRA_SHEET_CELLS),
        };
        setAssetsReady(true);
      })
      .catch(() => {
        // Silent fallback
      });

    void loadSceneShotMedia(
      sceneId,
      config.shots.map((s) => ({ label: s.label, narration: s.narration })),
      config.stageSrc,
      undefined,
      true
    ).then((media) => {
      if (cancelled) return;
      shotImgsRef.current = media.images;
      setShotThumbUrls(media.urls);
      setShotTitles(media.titles);
    });

    return () => {
      cancelled = true;
      patchedRef.current = null;
      spriteBankRef.current = null;
      shotImgsRef.current = [];
    };
  }, [sceneId, config.stageSrc, config.shots, fallbackImageSrc]);

  const stopAmbientSound = useCallback(() => {
    if (ambientGainRef.current && audioCtxRef.current) {
      ambientGainRef.current.gain.setTargetAtTime(0, audioCtxRef.current.currentTime, 0.08);
    }
  }, []);

  const ensureAmbientSound = useCallback(() => {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    const targetFreq =
      config.ambientKind === 'ocean' ? 420 : config.ambientKind === 'jungle' ? 680 : 510;

    if (!audioCtxRef.current) {
      const ctx = new AudioCtx();
      const bufferSize = ctx.sampleRate * 2;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        output[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = output[i];
      }

      const source = ctx.createBufferSource();
      source.buffer = noiseBuffer;
      source.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = targetFreq;

      const gain = ctx.createGain();
      gain.gain.value = 0;

      const dest = ctx.createMediaStreamDestination();

      source.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      gain.connect(dest);
      source.start();

      audioCtxRef.current = ctx;
      ambientFilterRef.current = filter;
      ambientGainRef.current = gain;
      ambientDestRef.current = dest;
    }

    if (ambientFilterRef.current) {
      ambientFilterRef.current.frequency.setTargetAtTime(
        targetFreq,
        audioCtxRef.current.currentTime,
        0.15
      );
    }
    if (audioCtxRef.current.state === 'suspended') {
      void audioCtxRef.current.resume();
    }
    if (ambientGainRef.current) {
      ambientGainRef.current.gain.setTargetAtTime(
        isMuted ? 0 : 0.075,
        audioCtxRef.current.currentTime,
        0.12
      );
    }
    return ambientDestRef.current;
  }, [config.ambientKind, isMuted]);

  const stopVoiceNarration = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  const speakShot = useCallback(
    (shot: Unit3CameraShot) => {
      if (isMuted || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      try {
        window.speechSynthesis.cancel();
        const utt = new SpeechSynthesisUtterance(shot.narration);
        const voices = window.speechSynthesis.getVoices();
        const spanishVoice =
          voices.find((v) => v.lang.toLowerCase().startsWith('es-ec')) ||
          voices.find((v) => v.lang.toLowerCase().startsWith('es-419')) ||
          voices.find((v) => v.lang.toLowerCase().startsWith('es'));
        if (spanishVoice) {
          utt.voice = spanishVoice;
        }
        utt.lang = spanishVoice?.lang ?? 'es-EC';
        utt.rate = 0.94;
        utt.pitch = 1.0;
        window.speechSynthesis.speak(utt);
      } catch {
        // Speech synthesis unavailable
      }
    },
    [isMuted]
  );

  useEffect(() => {
    if (isMuted) {
      stopVoiceNarration();
      stopAmbientSound();
    } else if (isPlaying) {
      ensureAmbientSound();
    }
  }, [isMuted, isPlaying, ensureAmbientSound, stopAmbientSound, stopVoiceNarration]);

  const drawFrame = useCallback(
    (cameraSec: number, lifeSec: number, playingNow: boolean) => {
      const canvas = canvasRef.current;
      const patched = patchedRef.current;
      const bank = spriteBankRef.current;
      if (!canvas || !patched || !bank) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const W = canvas.width;
      const H = canvas.height;
      const shot = getShotAtTime(config.shots, cameraSec);
      const localProgress =
        (cameraSec - shot.startSec) / Math.max(0.001, shot.endSec - shot.startSec);
      const eased = easeInOutSine(localProgress);

      // Static crisp wide framing (no zoom, no panning crop)
      const scale = 1;
      const focusX = 0.5;
      const focusY = 0.5;
      const swayX = 0;
      const swayY = 0;

      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#FAF3E3';
      ctx.fillRect(0, 0, W, H);

      const drawW = W * scale;
      const drawH = H * scale;
      let offsetX = W * 0.5 - focusX * drawW + swayX;
      let offsetY = H * 0.5 - focusY * drawH + swayY;

      offsetX = Math.min(0, Math.max(W - drawW, offsetX));
      offsetY = Math.min(0, Math.max(H - drawH, offsetY));

      const toPx = (u: number, v: number): [number, number] => [
        offsetX + u * drawW,
        offsetY + v * drawH,
      ];

      const simSec = playingNow
        ? cameraSec
        : cameraSec > 0.05
          ? cameraSec
          : lifeSec % (config.duration * 0.85);

      ctx.save();
      ctx.drawImage(patched.stageCanvas, offsetX, offsetY, drawW, drawH);

      const actors: SpriteActorPose[] = [];

      // ===================== 1. AMAZONÍA =====================
      if (sceneId === 'u3-amaz-1') {
        const cBob = Math.sin(lifeSec * 2.0) * 0.008;
        const cRot = Math.sin(lifeSec * 1.6) * 0.035;
        drawCutoutSprite(
          ctx,
          patched.cutouts.canoe,
          0.405 + Math.sin(lifeSec * 0.7) * 0.015,
          0.63 + cBob,
          toPx,
          drawW,
          drawH,
          cRot
        );

        ctx.save();
        ctx.lineCap = 'round';
        for (let r = 0; r < 10; r++) {
          const fl = (lifeSec * 0.25 + r / 10) % 1;
          const [rx, ry] = toPx(0.24 + (r % 3) * 0.06, 0.36 + fl * 0.5);
          ctx.strokeStyle = `rgba(255, 253, 240, ${(Math.sin(fl * Math.PI) * 0.42).toFixed(2)})`;
          ctx.lineWidth = 1.4 * scale;
          ctx.beginPath();
          ctx.moveTo(rx - 10 * scale, ry);
          ctx.lineTo(rx + 10 * scale, ry);
          ctx.stroke();
        }
        ctx.restore();

        for (let m = 0; m < 3; m++) {
          const mp = (lifeSec * 0.075 + m * 0.33) % 1;
          const [mx, my] = toPx(
            lerp(0.16, 0.47, mp),
            0.12 + m * 0.05 + Math.sin(lifeSec * 2.5 + m) * 0.018
          );
          drawWatercolorMacaw(
            ctx,
            mx,
            my,
            drawH * (0.065 + (m % 2) * 0.015),
            lifeSec * 9.5 + m * 1.5,
            1,
            Math.sin(mp * Math.PI)
          );
        }

        // Animated Galapagos giant tortoise & extra booby on right shore
        const tWalk = easeInOutSine(clamp01((simSec - 4.0) / 18.0));
        const [tx, ty] = toPx(lerp(0.76, 0.82, tWalk), 0.52);
        drawWatercolorGiantTortoise(ctx, tx, ty, drawH * 0.12, simSec * 2.2, 1, 0.92);

        drawOceanFoamWaves(ctx, toPx, scale, lifeSec, 0.64, 0.96, 0.26, 0.84, 10);
        const pelP = (lifeSec * 0.065) % 1;
        const [px, py] = toPx(lerp(0.95, 0.56, pelP), 0.14 + Math.sin(lifeSec * 2) * 0.015);
        drawWatercolorPelican(ctx, px, py, drawH * 0.075, lifeSec * 6.5, -1, Math.sin(pelP * Math.PI));
      } else if (sceneId === 'u3-amaz-2') {
        // River current sparkles
        ctx.save();
        ctx.lineCap = 'round';
        for (let r = 0; r < 14; r++) {
          const fl = (lifeSec * 0.24 + r / 14) % 1;
          const [rx, ry] = toPx(0.12 + fl * 0.72, 0.58 + (r % 5) * 0.065);
          ctx.strokeStyle = `rgba(255, 253, 244, ${(Math.sin(fl * Math.PI) * 0.42).toFixed(2)})`;
          ctx.lineWidth = (1.2 + (r % 3) * 0.4) * scale;
          ctx.beginPath();
          ctx.moveTo(rx - 16 * scale, ry);
          ctx.lineTo(rx + 16 * scale, ry);
          ctx.stroke();
        }
        ctx.restore();

        // ACTUAL HERO BOY IN PONCHO & HAT PADDLING DUGOUT CANOE FORWARD DOWN THE AMAZON RIVER!
        const rowGlide = Math.sin(simSec * 0.12) * 0.5 + 0.5;
        const canoeU = lerp(0.57, 0.45, rowGlide);
        const canoeV = 0.835 + Math.sin(lifeSec * 2.1) * 0.008;
        actors.push({
          sprite: 'u3_canoe_paddler',
          u: canoeU,
          v: canoeV,
          facing: -1,
          heightScale: 0.47,
          actionBend: Math.sin(lifeSec * 3.6) * 0.13,
          actionThrust: Math.sin(lifeSec * 3.6) * 0.12,
        });

        // Subtle splash droplets from his oar
        for (let d = 0; d < 6; d++) {
          const dp = (lifeSec * 1.15 + d * 0.17) % 1;
          const [dx, dy] = toPx(
            canoeU - 0.18 + Math.cos(d * 1.1) * 0.015 * dp,
            canoeV - 0.02 - Math.sin(dp * Math.PI) * 0.022
          );
          ctx.fillStyle = `rgba(235, 248, 252, ${((1 - dp) * 0.78).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(dx, dy, 1.9 * scale, 0, Math.PI * 2);
          ctx.fill();
        }

        // Second distant canoe gliding around river bend
        const cP = (lifeSec * 0.032) % 1;
        actors.push({
          sprite: 's5_paddler',
          u: lerp(0.56, 0.46, cP),
          v: lerp(0.53, 0.56, cP),
          facing: -1,
          heightScale: 0.105,
          actionBend: Math.sin(lifeSec * 4.2) * 0.14,
          actionThrust: Math.sin(lifeSec * 4.2) * 0.14,
          alpha: Math.sin(cP * Math.PI) * 0.9,
        });

        // Macaws soaring overhead
        for (let m = 0; m < 4; m++) {
          const mp = (lifeSec * 0.08 + m * 0.24) % 1;
          const [mx, my] = toPx(
            lerp(0.32, 0.72, mp),
            0.12 + (m % 3) * 0.038 + Math.sin(lifeSec * 2.2 + m) * 0.015
          );
          drawWatercolorMacaw(
            ctx,
            mx,
            my,
            drawH * (0.072 - m * 0.008),
            lifeSec * 9.0 + m * 1.4,
            1,
            Math.sin(mp * Math.PI)
          );
        }
      } else if (sceneId === 'u3-amaz-3') {
        const [fx, fy] = toPx(0.695, 0.805);
        drawAnimatedCampfire(ctx, fx, fy, scale * 0.44, lifeSec, 0.92);

        for (let st = 0; st < 7; st++) {
          const sp = (lifeSec * 0.26 + st / 7) % 1;
          const [sx, sy] = toPx(0.695 + Math.sin(lifeSec * 2 + st) * 0.016, 0.71 - sp * 0.16);
          const rad = (7 + sp * 14) * scale;
          const gr = ctx.createRadialGradient(sx, sy, 1, sx, sy, rad);
          gr.addColorStop(0, `rgba(250, 248, 242, ${(Math.sin(sp * Math.PI) * 0.34).toFixed(2)})`);
          gr.addColorStop(1, 'rgba(250, 248, 242, 0)');
          ctx.fillStyle = gr;
          ctx.beginPath();
          ctx.arc(sx, sy, rad, 0, Math.PI * 2);
          ctx.fill();
        }

        actors.push({
          sprite: 'u3_amaz_girl',
          u: 0.855,
          v: 0.90,
          facing: -1,
          heightScale: 0.46,
          actionBend: 0.06 * Math.sin(simSec * 2.2),
          fireGlow: 0.55,
        });
        const hoeCycle = Math.sin(simSec * 3.4);
        actors.push({
          sprite: 'u3_amaz_hoe',
          u: 0.385,
          v: 0.74,
          facing: -1,
          heightScale: 0.42,
          actionBend: 0.14 * hoeCycle,
          actionThrust: 0.12 * hoeCycle,
        });
        actors.push({
          sprite: 'u3_amaz_reach',
          u: 0.61,
          v: 0.56,
          facing: 1,
          heightScale: 0.31,
          actionThrust: 0.12 * Math.sin(simSec * 2.7),
        });
        actors.push({
          sprite: 's4_hoe_man',
          u: 0.295,
          v: 0.62,
          facing: -1,
          heightScale: 0.28,
          actionBend: 0.11 * Math.cos(simSec * 2.9),
        });
        actors.push({
          sprite: 't2_crouched',
          u: 0.18,
          v: 0.585,
          facing: 1,
          heightScale: 0.165,
          actionBend: 0.13 * Math.sin(simSec * 3.1),
        });
      } else if (sceneId === 'u3-amaz-4') {
        // CLEAN STAGE: Rocking pumpjack + 2 canoes gliding on river + exact original boy walking & waving on right bank!
        const [pivX, pivY] = toPx(0.224, 0.382);
        const angle = Math.sin(lifeSec * 1.9) * 0.24;
        ctx.save();
        ctx.translate(pivX, pivY);
        ctx.rotate(angle);
        ctx.strokeStyle = '#2F251D';
        ctx.lineWidth = Math.max(1.5, 2.2 * scale);
        ctx.fillStyle = '#8F8578';
        ctx.beginPath();
        ctx.roundRect(-52 * scale, -6 * scale, 96 * scale, 11 * scale, 3 * scale);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#736B60';
        ctx.beginPath();
        ctx.moveTo(36 * scale, -18 * scale);
        ctx.quadraticCurveTo(56 * scale, 0, 36 * scale, 22 * scale);
        ctx.lineTo(30 * scale, 14 * scale);
        ctx.lineTo(30 * scale, -12 * scale);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        const rodYOffset = Math.sin(lifeSec * 1.9) * 11 * scale;
        const [rodX, rodTopY] = toPx(0.273, 0.40);
        const [, rodBotY] = toPx(0.273, 0.585);
        ctx.save();
        ctx.strokeStyle = '#2F251D';
        ctx.lineWidth = Math.max(1.5, 2.4 * scale);
        ctx.beginPath();
        ctx.moveTo(rodX, rodTopY + rodYOffset);
        ctx.lineTo(rodX, rodBotY);
        ctx.stroke();
        ctx.restore();

        // Two paddling canoes gliding past the village on the Amazon river
        const c1P = (lifeSec * 0.045) % 1;
        actors.push({
          sprite: 'u3_canoe_paddler',
          u: lerp(0.55, 0.47, c1P),
          v: lerp(0.52, 0.56, c1P),
          facing: -1,
          heightScale: 0.095,
          actionBend: Math.sin(lifeSec * 3.8) * 0.14,
          alpha: Math.sin(c1P * Math.PI),
        });
        const c2P = (lifeSec * 0.038 + 0.45) % 1;
        actors.push({
          sprite: 's5_paddler',
          u: lerp(0.49, 0.58, c2P),
          v: lerp(0.47, 0.51, c2P),
          facing: 1,
          heightScale: 0.085,
          actionBend: Math.cos(lifeSec * 3.5) * 0.14,
          alpha: Math.sin(c2P * Math.PI),
        });

        // EXACT ORIGINAL BOY ON RIGHT BANK walking gently up the path and waving toward the river!
        const boyWalk = easeInOutSine(clamp01(simSec / 8.0));
        actors.push({
          sprite: 'u3_amaz4_boy',
          u: lerp(0.84, 0.77, boyWalk),
          v: lerp(0.865, 0.845, boyWalk),
          facing: -1,
          heightScale: 0.56,
          walkPhase: simSec < 8.0 ? simSec * 4.8 : undefined,
          actionBend: simSec >= 8.0 ? 0.07 * Math.sin(simSec * 2.2) : 0,
          actionThrust: simSec >= 8.0 ? 0.08 * Math.sin(simSec * 2.6) : 0,
        });

        drawOceanFoamWaves(ctx, toPx, scale, lifeSec, 0.18, 0.56, 0.54, 0.88, 6);
        const mp = (lifeSec * 0.06) % 1;
        const [mx, my] = toPx(lerp(0.32, 0.62, mp), 0.18 + Math.sin(lifeSec * 2.4) * 0.015);
        drawWatercolorMacaw(ctx, mx, my, drawH * 0.055, lifeSec * 8.5, 1, Math.sin(mp * Math.PI));
      } else if (sceneId === 'u3-amaz-5') {
        const rcP = (simSec * 0.04) % 1;
        actors.push({
          sprite: 's5_paddler',
          u: lerp(0.64, 0.78, rcP),
          v: 0.525,
          facing: 1,
          heightScale: 0.085,
          actionBend: Math.sin(lifeSec * 3.8) * 0.12,
          alpha: Math.sin(rcP * Math.PI) * 0.85,
        });
        actors.push({
          sprite: 's5_mother_baby',
          u: 0.175,
          v: 0.875,
          facing: 1,
          heightScale: 0.44,
          actionBend: 0.05 * Math.sin(simSec * 1.9),
        });
        actors.push({
          sprite: 't1_child',
          u: 0.08,
          v: 0.74,
          facing: 1,
          heightScale: 0.29,
        });
        actors.push({
          sprite: 's4_yuca_woman',
          u: 0.265,
          v: 0.74,
          facing: 1,
          heightScale: 0.34,
          actionBend: 0.06 * Math.sin(simSec * 2.3),
        });
        actors.push({
          sprite: 'u3_amaz_flute',
          u: 0.385,
          v: 0.77,
          facing: 1,
          heightScale: 0.34,
          actionBend: 0.09 * Math.sin(simSec * 3.6),
        });
        actors.push({
          sprite: 't3_potter',
          u: 0.475,
          v: 0.72,
          facing: -1,
          heightScale: 0.30,
          actionBend: 0.07 * Math.cos(simSec * 2.4),
        });
        actors.push({
          sprite: 'u3_amaz_elder',
          u: 0.615,
          v: 0.77,
          facing: 1,
          heightScale: 0.46,
          actionBend: 0.07 * Math.sin(simSec * 2.1),
        });
        const girlWalk = easeInOutSine(clamp01(simSec / 8.0));
        actors.push({
          sprite: 'u3_amaz_girl',
          u: lerp(0.84, 0.78, girlWalk),
          v: lerp(0.89, 0.87, girlWalk),
          facing: -1,
          heightScale: 0.47,
          walkPhase: simSec < 8.0 ? simSec * 5.2 : undefined,
          actionBend: simSec >= 8.0 ? 0.06 * Math.sin(simSec * 2.5) : 0,
        });
        actors.push({
          sprite: 't2_crouched',
          u: 0.34,
          v: 0.925,
          facing: 1,
          heightScale: 0.31,
          actionBend: 0.05 * Math.sin(simSec * 2.2),
        });

        for (let n = 0; n < 3; n++) {
          const np = (lifeSec * 0.35 + n * 0.33) % 1;
          const [nx, ny] = toPx(0.39 + Math.sin(lifeSec * 2 + n) * 0.02, 0.56 - np * 0.11);
          ctx.save();
          ctx.fillStyle = `rgba(92, 62, 34, ${(Math.sin(np * Math.PI) * 0.65).toFixed(2)})`;
          ctx.font = `bold ${Math.round(14 * scale)}px serif`;
          ctx.fillText(n % 2 === 0 ? '♪' : '♫', nx, ny);
          ctx.restore();
        }
      }

      // ===================== 2. GALÁPAGOS =====================
      else if (sceneId === 'u3-gal-1') {
        for (let st = 0; st < 8; st++) {
          const sp = (lifeSec * 0.18 + st / 8) % 1;
          const cu = st % 2 === 0 ? 0.305 : 0.275;
          const [sx, sy] = toPx(cu + sp * 0.05, 0.26 - sp * 0.14);
          const rad = (10 + sp * 20) * scale;
          const gr = ctx.createRadialGradient(sx, sy, 2, sx, sy, rad);
          gr.addColorStop(0, `rgba(248, 245, 238, ${(Math.sin(sp * Math.PI) * 0.35).toFixed(2)})`);
          gr.addColorStop(1, 'rgba(248, 245, 238, 0)');
          ctx.fillStyle = gr;
          ctx.beginPath();
          ctx.arc(sx, sy, rad, 0, Math.PI * 2);
          ctx.fill();
        }

        // Animated marine iguana crawling slowly near the volcanic foreground rocks
        const igCrawl = Math.sin(lifeSec * 0.35) * 0.5 + 0.5;
        actors.push({
          sprite: 'u3_gal_iguana',
          u: lerp(0.49, 0.55, igCrawl),
          v: 0.94,
          facing: Math.cos(lifeSec * 0.35) >= 0 ? 1 : -1,
          heightScale: 0.11,
          walkPhase: lifeSec * 3.2,
        });

        drawOceanFoamWaves(ctx, toPx, scale, lifeSec, 0.34, 0.94, 0.52, 0.85, 14);
        for (let b = 0; b < 3; b++) {
          const bp = (lifeSec * 0.055 + b * 0.32) % 1;
          const [bx, by] = toPx(lerp(0.54, 0.92, bp), 0.16 + b * 0.03 + Math.sin(lifeSec * 2 + b) * 0.015);
          drawWatercolorPelican(ctx, bx, by, drawH * 0.065, lifeSec * 6.5 + b, 1, Math.sin(bp * Math.PI));
        }
      } else if (sceneId === 'u3-gal-2') {
        drawOceanFoamWaves(ctx, toPx, scale, lifeSec, 0.22, 0.48, 0.20, 0.31, 6);
        for (let b = 0; b < 2; b++) {
          const bp = (lifeSec * 0.07 + b * 0.45) % 1;
          const [bx, by] = toPx(lerp(0.14, 0.52, bp), 0.12 + b * 0.03);
          drawWatercolorPelican(ctx, bx, by, drawH * 0.06, lifeSec * 7 + b, 1, Math.sin(bp * Math.PI));
        }
        drawCutoutSprite(
          ctx,
          patched.cutouts.boat,
          0.67 + Math.sin(lifeSec * 0.4) * 0.015,
          0.625 + Math.sin(lifeSec * 2.2) * 0.008,
          toPx,
          drawW,
          drawH,
          Math.sin(lifeSec * 1.9) * 0.038
        );
        const t1P = Math.sin(lifeSec * 0.35) * 0.035;
        drawCutoutSprite(
          ctx,
          patched.cutouts.turtle1,
          0.45 + t1P,
          0.85 + Math.sin(lifeSec * 1.7) * 0.012,
          toPx,
          drawW,
          drawH,
          Math.sin(lifeSec * 1.5) * 0.05
        );
        drawCutoutSprite(
          ctx,
          patched.cutouts.turtle2,
          0.60 - t1P * 0.8,
          0.845 + Math.cos(lifeSec * 1.6) * 0.012,
          toPx,
          drawW,
          drawH,
          Math.cos(lifeSec * 1.4) * 0.05
        );
        drawCutoutSprite(
          ctx,
          patched.cutouts.ray,
          0.775 + Math.sin(lifeSec * 0.45 + 1) * 0.03,
          0.79 + Math.sin(lifeSec * 2.0) * 0.015,
          toPx,
          drawW,
          drawH,
          Math.sin(lifeSec * 2.0) * 0.06
        );
        for (let f = 0; f < 5; f++) {
          const fp = (lifeSec * 0.09 + f * 0.2) % 1;
          const [fx, fy] = toPx(lerp(0.28, 0.92, fp), 0.78 + (f % 3) * 0.055);
          drawWatercolorFish(
            ctx,
            fx,
            fy,
            drawH * 0.042,
            lifeSec * 9 + f,
            1,
            f % 2 === 0 ? '#F59E0B' : '#38BDF8',
            Math.sin(fp * Math.PI)
          );
        }
      } else if (sceneId === 'u3-gal-3') {
        // CLEAN STAGE: Exact original girl walking up coffee trail + cruising tour boat + boobies & iguana moving!
        const gWalk = easeInOutSine(clamp01(simSec / 8.5));
        actors.push({
          sprite: 'u3_gal3_girl',
          u: lerp(0.23, 0.305, gWalk),
          v: lerp(0.81, 0.84, gWalk),
          facing: 1,
          heightScale: 0.49,
          walkPhase: simSec < 8.5 ? simSec * 5.0 : undefined,
          actionBend: simSec >= 8.5 ? 0.06 * Math.sin(simSec * 2.2) : 0,
        });

        // Cruising wooden tour boat across turquoise bay
        const boatSail = Math.sin(lifeSec * 0.22) * 0.5 + 0.5;
        const [bx, by] = toPx(lerp(0.84, 0.68, boatSail), 0.555);
        drawTourBoat(ctx, bx, by, drawH * 0.21, lifeSec * 2.4, Math.cos(lifeSec * 0.22) >= 0 ? -1 : 1);

        // Pair of blue-footed boobies stepping & nodding on coastal volcanic rocks
        actors.push({
          sprite: 'u3_gal_booby',
          u: 0.835 + Math.sin(lifeSec * 0.6) * 0.01,
          v: 0.78,
          facing: 1,
          heightScale: 0.16,
          actionBend: 0.09 * Math.sin(simSec * 2.7),
        });
        actors.push({
          sprite: 'u3_gal_booby',
          u: 0.915,
          v: 0.77,
          facing: -1,
          heightScale: 0.17,
          actionBend: 0.09 * Math.cos(simSec * 2.4),
        });

        // Marine iguana crawling across dark lava stones bottom-right
        const igCrawl = Math.sin(lifeSec * 0.35) * 0.5 + 0.5;
        actors.push({
          sprite: 'u3_gal_iguana',
          u: lerp(0.75, 0.82, igCrawl),
          v: lerp(0.89, 0.91, igCrawl),
          facing: Math.cos(lifeSec * 0.35) >= 0 ? 1 : -1,
          heightScale: 0.12,
          walkPhase: lifeSec * 3.4,
        });

        drawOceanFoamWaves(ctx, toPx, scale, lifeSec, 0.52, 0.88, 0.42, 0.72, 10);
        for (let b = 0; b < 3; b++) {
          const bp = (lifeSec * 0.065 + b * 0.32) % 1;
          const [px, py] = toPx(lerp(0.88, 0.46, bp), 0.22 + b * 0.04 + Math.sin(lifeSec * 2.2 + b) * 0.014);
          drawWatercolorPelican(ctx, px, py, drawH * 0.058, lifeSec * 7 + b, -1, Math.sin(bp * Math.PI));
        }
      } else if (sceneId === 'u3-gal-4') {
        // EXACT ORIGINAL CLIFF GIRL walking gently up cliff ledge & observing the marine sanctuary!
        const cliffWalk = easeInOutSine(clamp01(simSec / 7.0));
        actors.push({
          sprite: 'u3_gal4_girl',
          u: lerp(0.21, 0.268, cliffWalk),
          v: lerp(0.56, 0.575, cliffWalk),
          facing: 1,
          heightScale: 0.365,
          walkPhase: simSec < 7.0 ? simSec * 4.6 : undefined,
          actionBend: simSec >= 7.0 ? 0.08 * Math.sin(simSec * 2.0) : 0,
        });

        drawCutoutSprite(
          ctx,
          patched.cutouts.lunaBoat,
          0.70 + Math.sin(lifeSec * 0.38) * 0.022,
          0.352 + Math.sin(lifeSec * 2.0) * 0.006,
          toPx,
          drawW,
          drawH,
          Math.sin(lifeSec * 1.7) * 0.028
        );
        const sw = Math.sin(lifeSec * 0.42) * 0.045;
        drawCutoutSprite(
          ctx,
          patched.cutouts.turtle,
          0.47 + sw * 0.7,
          0.60 + Math.sin(lifeSec * 1.8) * 0.012,
          toPx,
          drawW,
          drawH,
          Math.sin(lifeSec * 1.4) * 0.04
        );
        drawCutoutSprite(
          ctx,
          patched.cutouts.rayRight,
          0.685 - sw * 0.8,
          0.64 + Math.cos(lifeSec * 1.9) * 0.016,
          toPx,
          drawW,
          drawH,
          Math.cos(lifeSec * 1.7) * 0.05
        );
        drawCutoutSprite(
          ctx,
          patched.cutouts.rayLeft,
          0.40 + sw * 0.9,
          0.675 + Math.sin(lifeSec * 2.0) * 0.012,
          toPx,
          drawW,
          drawH,
          Math.sin(lifeSec * 1.9) * 0.05
        );
        drawCutoutSprite(
          ctx,
          patched.cutouts.sharkTop,
          0.865 - sw,
          0.555 + Math.sin(lifeSec * 1.6) * 0.012,
          toPx,
          drawW,
          drawH,
          Math.sin(lifeSec * 1.4) * 0.03
        );
        drawCutoutSprite(
          ctx,
          patched.cutouts.sharkBot,
          0.385 + sw,
          0.815 + Math.cos(lifeSec * 1.7) * 0.01,
          toPx,
          drawW,
          drawH,
          Math.cos(lifeSec * 1.5) * 0.03
        );

        for (let b = 0; b < 10; b++) {
          const bp = (lifeSec * 0.32 + b * 0.1) % 1;
          const [bx, by] = toPx(0.36 + (b % 5) * 0.11 + Math.sin(lifeSec * 3 + b) * 0.008, 0.82 - bp * 0.35);
          ctx.strokeStyle = `rgba(255, 255, 255, ${(Math.sin(bp * Math.PI) * 0.55).toFixed(2)})`;
          ctx.lineWidth = 1.1 * scale;
          ctx.beginPath();
          ctx.arc(bx, by, (2 + (b % 3)) * scale, 0, Math.PI * 2);
          ctx.stroke();
        }
        for (let f = 0; f < 5; f++) {
          const fp = (lifeSec * 0.095 + f * 0.22) % 1;
          const [fx, fy] = toPx(lerp(0.34, 0.90, fp), 0.52 + (f % 3) * 0.09);
          drawWatercolorFish(ctx, fx, fy, drawH * 0.038, lifeSec * 9 + f, 1, '#38BDF8', Math.sin(fp * Math.PI));
        }
      } else if (sceneId === 'u3-gal-5') {
        drawOceanFoamWaves(ctx, toPx, scale, lifeSec, 0.28, 0.92, 0.40, 0.88, 12);

        const boyWalk = easeInOutSine(clamp01(simSec / 7.5));
        actors.push({
          sprite: 'u3_boy_poncho',
          u: lerp(0.18, 0.235, boyWalk),
          v: lerp(0.84, 0.825, boyWalk),
          facing: 1,
          heightScale: 0.49,
          walkPhase: simSec < 7.5 ? simSec * 4.8 : undefined,
          actionBend: simSec >= 7.5 ? 0.05 * Math.sin(simSec * 2.1) : 0,
        });

        ctx.save();
        ctx.beginPath();
        ctx.rect(offsetX + 0.44 * drawW, offsetY, drawW * 0.45, drawH * 0.65);
        ctx.clip();

        const boatFishermen: SpriteActorPose[] = [
          {
            sprite: 'u3_gal_fisher',
            u: 0.55,
            v: 0.67,
            facing: -1,
            heightScale: 0.295,
            actionThrust: 0.16 * Math.sin(simSec * 3.0),
            actionBend: 0.12 * Math.sin(simSec * 3.0),
          },
          {
            sprite: 'u3_gal_fisher',
            u: 0.655,
            v: 0.665,
            facing: -1,
            heightScale: 0.29,
            actionBend: 0.09 * Math.cos(simSec * 2.6),
          },
          {
            sprite: 'u3_gal_fisher',
            u: 0.76,
            v: 0.675,
            facing: 1,
            heightScale: 0.305,
            actionThrust: 0.14 * Math.sin(simSec * 2.8 + 1),
          },
        ];
        for (const f of boatFishermen) {
          const [fx, fy] = toPx(f.u, f.v);
          drawIllustratedPuppet(ctx, bank, fx, fy, drawH, f, lifeSec);
        }
        ctx.restore();

        const castSwing = Math.sin(simSec * 3.0) * 0.02;
        const [handX, handY] = toPx(0.51 + castSwing, 0.44);
        const [netX, netY] = toPx(0.39 + castSwing * 1.4, 0.43 + Math.sin(lifeSec * 3.0) * 0.02);
        ctx.save();
        ctx.strokeStyle = '#3B2B1E';
        ctx.lineWidth = 1.4 * scale;
        ctx.beginPath();
        ctx.moveTo(handX, handY);
        ctx.quadraticCurveTo((handX + netX) * 0.5, handY - 22 * scale, netX, netY);
        ctx.stroke();

        ctx.fillStyle = 'rgba(220, 210, 190, 0.32)';
        ctx.beginPath();
        ctx.ellipse(netX, netY, 34 * scale, 18 * scale, -0.22, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        const [rodBaseX, rodBaseY] = toPx(0.63, 0.45);
        const [rodTipX, rodTipY] = toPx(0.56, 0.18 + Math.sin(simSec * 2.6) * 0.015);
        ctx.beginPath();
        ctx.moveTo(rodBaseX, rodBaseY);
        ctx.quadraticCurveTo(0.60 * drawW + offsetX, 0.28 * drawH + offsetY, rodTipX, rodTipY);
        ctx.stroke();
        ctx.restore();

        for (let b = 0; b < 2; b++) {
          const bp = (lifeSec * 0.06 + b * 0.45) % 1;
          const [bx, by] = toPx(lerp(0.12, 0.44, bp), 0.11 + b * 0.04);
          drawWatercolorPelican(ctx, bx, by, drawH * 0.065, lifeSec * 6.5 + b, 1, Math.sin(bp * Math.PI));
        }
      }

      // ===================== 3. ÁREAS PROTEGIDAS =====================
      else if (sceneId === 'u3-area-1') {
        // Twin cascading Andean waterfalls + mist + soaring condor + EXACT HIKER GIRL walking up the mountain trail!
        const falls = [
          { u: 0.185, v0: 0.33, v1: 0.48 },
          { u: 0.59, v0: 0.33, v1: 0.43 },
          { u: 0.295, v0: 0.525, v1: 0.59 },
        ];
        ctx.save();
        ctx.lineCap = 'round';
        for (const fl of falls) {
          for (let s = 0; s < 5; s++) {
            const sp = (lifeSec * 0.85 + s * 0.2) % 1;
            const [wx, wy] = toPx(fl.u + ((s % 3) - 1) * 0.008, lerp(fl.v0, fl.v1, sp));
            ctx.strokeStyle = `rgba(255, 255, 255, ${(Math.sin(sp * Math.PI) * 0.72).toFixed(2)})`;
            ctx.lineWidth = 1.6 * scale;
            ctx.beginPath();
            ctx.moveTo(wx, wy - 7 * scale);
            ctx.lineTo(wx, wy + 7 * scale);
            ctx.stroke();
          }
          const [mx, my] = toPx(fl.u, fl.v1);
          const mr = (12 + Math.sin(lifeSec * 3.5 + fl.u * 10) * 4) * scale;
          const mGrad = ctx.createRadialGradient(mx, my, 1, mx, my, mr);
          mGrad.addColorStop(0, 'rgba(255, 253, 248, 0.52)');
          mGrad.addColorStop(1, 'rgba(255, 253, 248, 0)');
          ctx.fillStyle = mGrad;
          ctx.beginPath();
          ctx.arc(mx, my, mr, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        // EXACT ORIGINAL HIKER GIRL walking along mountain overlook trail and gesturing toward the valley!
        const hikeWalk = easeInOutSine(clamp01(simSec / 8.0));
        actors.push({
          sprite: 'u3_area1_girl',
          u: lerp(0.83, 0.745, hikeWalk),
          v: lerp(0.825, 0.805, hikeWalk),
          facing: -1,
          heightScale: 0.45,
          walkPhase: simSec < 8.0 ? simSec * 4.8 : undefined,
          actionBend: simSec >= 8.0 ? 0.06 * Math.sin(simSec * 2.0) : 0,
        });

        const cP = (lifeSec * 0.055) % 1;
        const [cx, cy] = toPx(lerp(0.18, 0.62, cP), 0.16 + Math.sin(lifeSec * 1.4) * 0.02);
        drawWatercolorCondor(ctx, cx, cy, drawH * 0.08, lifeSec * 5.5, 1, Math.sin(cP * Math.PI));

        const vP = (simSec * 0.04) % 1;
        actors.push({
          sprite: 's4_walk_basket',
          u: lerp(0.18, 0.27, vP),
          v: lerp(0.75, 0.79, vP),
          facing: 1,
          heightScale: 0.055,
          walkPhase: simSec * 4.5,
          alpha: Math.sin(vP * Math.PI),
        });
      } else if (sceneId === 'u3-area-2') {
        // CLEAN STAGE: Girl scanning sky with binoculars behind mossy branch + REAL spectacled bear walking branch + soaring condor!
        ctx.save();
        ctx.beginPath();
        // Diagonal clip cleanly along the upper mossy tree branch edge so her poncho sits behind the bark
        ctx.moveTo(offsetX + 0.18 * drawW, offsetY + 0.12 * drawH);
        ctx.lineTo(offsetX + 0.45 * drawW, offsetY + 0.12 * drawH);
        ctx.lineTo(offsetX + 0.45 * drawW, offsetY + 0.315 * drawH);
        ctx.lineTo(offsetX + 0.18 * drawW, offsetY + 0.445 * drawH);
        ctx.closePath();
        ctx.clip();

        const [gx, gy] = toPx(0.315, 0.43);
        drawIllustratedPuppet(
          ctx,
          bank,
          gx,
          gy,
          drawH,
          {
            sprite: 'u3_area2_girl',
            u: 0.315,
            v: 0.43,
            facing: 1,
            heightScale: 0.34,
            actionBend: Math.sin(simSec * 1.4) * 0.1,
            actionThrust: Math.sin(simSec * 1.9) * 0.08,
          },
          lifeSec
        );
        ctx.restore();

        // EXACT SPECTACLED BEAR sprite walking smoothly along the mossy lower tree limb!
        const bearPace = Math.sin(lifeSec * 0.36) * 0.5 + 0.5;
        actors.push({
          sprite: 'u3_area2_bear',
          u: lerp(0.30, 0.41, bearPace),
          v: lerp(0.84, 0.80, bearPace),
          facing: 1,
          heightScale: 0.34,
          walkPhase: lifeSec * 3.2,
          actionBend: Math.sin(lifeSec * 2.1) * 0.05,
        });

        // Soaring Andean Condor circling across misty mountains
        const cP = (lifeSec * 0.06) % 1;
        const [cx, cy] = toPx(
          lerp(0.55, 0.92, Math.sin(cP * Math.PI)),
          0.24 + Math.cos(lifeSec * 1.3) * 0.045
        );
        drawWatercolorCondor(
          ctx,
          cx,
          cy,
          drawH * 0.145,
          lifeSec * 5.8,
          Math.cos(cP * Math.PI) >= 0 ? 1 : -1,
          0.96
        );
      } else if (sceneId === 'u3-area-3') {
        // CLEAN STAGE: Exact original boy strolling along alpine lake + smoking volcano + lake shimmer + soaring condors!
        for (let st = 0; st < 7; st++) {
          const sp = (lifeSec * 0.16 + st / 7) % 1;
          const [sx, sy] = toPx(0.775 + sp * 0.14, 0.18 - sp * 0.12);
          const rad = (11 + sp * 22) * scale;
          const gr = ctx.createRadialGradient(sx, sy, 2, sx, sy, rad);
          gr.addColorStop(0, `rgba(252, 248, 240, ${(Math.sin(sp * Math.PI) * 0.4).toFixed(2)})`);
          gr.addColorStop(1, 'rgba(252, 248, 240, 0)');
          ctx.fillStyle = gr;
          ctx.beginPath();
          ctx.arc(sx, sy, rad, 0, Math.PI * 2);
          ctx.fill();
        }

        drawOceanFoamWaves(ctx, toPx, scale, lifeSec, 0.42, 0.90, 0.54, 0.88, 10);

        // EXACT BOY IN STRAW HAT, STRIPED PONCHO & WALKING STICK strolling along the lakeshore path!
        const walkPath = easeInOutSine(clamp01(simSec / 8.5));
        actors.push({
          sprite: 'u3_area3_boy',
          u: lerp(0.21, 0.285, walkPath),
          v: lerp(0.84, 0.85, walkPath),
          facing: 1,
          heightScale: 0.50,
          walkPhase: simSec < 8.5 ? simSec * 4.8 : undefined,
          actionBend: simSec >= 8.5 ? 0.05 * Math.sin(simSec * 2.0) : 0,
        });

        for (let b = 0; b < 2; b++) {
          const bp = (lifeSec * 0.055 + b * 0.45) % 1;
          const [bx, by] = toPx(lerp(0.38, 0.86, bp), 0.14 + b * 0.05 + Math.sin(lifeSec * 1.5 + b) * 0.015);
          drawWatercolorCondor(ctx, bx, by, drawH * 0.065, lifeSec * 5.8 + b, 1, Math.sin(bp * Math.PI));
        }
      } else if (sceneId === 'u3-area-4') {
        // CLEAN STAGE: Spectacled bear sprite patrolling ridge + 6 children examining fossil trunks!
        const bearPatrol = Math.sin(lifeSec * 0.4) * 0.5 + 0.5;
        actors.push({
          sprite: 'u3_area2_bear',
          u: lerp(0.75, 0.86, bearPatrol),
          v: lerp(0.305, 0.275, bearPatrol),
          facing: Math.cos(lifeSec * 0.4) >= 0 ? 1 : -1,
          heightScale: 0.13,
          walkPhase: lifeSec * 3.8,
        });

        const leftWalk = easeInOutSine(clamp01(simSec / 7.0));
        actors.push({
          sprite: 'u3_puyango_boy',
          u: lerp(0.08, 0.135, leftWalk),
          v: 0.76,
          facing: 1,
          heightScale: 0.285,
          walkPhase: simSec < 7.0 ? simSec * 5.4 : undefined,
        });
        actors.push({
          sprite: 'u3_amaz_girl',
          u: 0.34,
          v: 0.655,
          facing: 1,
          heightScale: 0.23,
          actionBend: 0.06 * Math.sin(simSec * 2.3),
        });
        const midWalk = easeInOutSine(clamp01((simSec - 3.0) / 8.0));
        actors.push({
          sprite: 'u3_puyango_boy',
          u: lerp(0.41, 0.49, midWalk),
          v: 0.80,
          facing: 1,
          heightScale: 0.265,
          walkPhase: simSec > 3.0 && simSec < 11.0 ? simSec * 5.2 : undefined,
        });
        const inspectMove = Math.sin(simSec * 3.0);
        actors.push({
          sprite: 'u3_puyango_girl',
          u: 0.64,
          v: 0.84,
          facing: 1,
          heightScale: 0.315,
          actionBend: 0.1 * inspectMove,
          actionThrust: 0.12 * inspectMove,
        });
        actors.push({
          sprite: 'u3_biologist',
          u: 0.865,
          v: 0.835,
          facing: -1,
          heightScale: 0.315,
          actionBend: 0.08 * Math.cos(simSec * 2.4),
        });
      } else if (sceneId === 'u3-area-5') {
        const gWalk = easeInOutSine(clamp01(simSec / 9.5));
        actors.push({
          sprite: 't4_girl_braids',
          u: lerp(0.16, 0.225, gWalk),
          v: lerp(0.84, 0.77, gWalk),
          facing: 1,
          heightScale: lerp(0.37, 0.34, gWalk),
          walkPhase: simSec < 9.5 ? simSec * 5.2 : undefined,
          actionBend: simSec >= 9.5 ? 0.07 * Math.sin(simSec * 2.1) : 0,
        });

        const cFlight = Math.sin(lifeSec * 0.45) * 0.5 + 0.5;
        const [cx, cy] = toPx(lerp(0.24, 0.41, cFlight), 0.20 + Math.sin(lifeSec * 1.6) * 0.025);
        drawWatercolorCondor(
          ctx,
          cx,
          cy,
          drawH * 0.14,
          lifeSec * 5.6,
          Math.cos(lifeSec * 0.45) >= 0 ? 1 : -1,
          0.98
        );
        drawOceanFoamWaves(ctx, toPx, scale, lifeSec, 0.36, 0.46, 0.65, 0.88, 5);

        const t1P = easeInOutSine(clamp01(simSec / 18.0));
        const [tx1, ty1] = toPx(lerp(0.64, 0.70, t1P), 0.785);
        drawWatercolorGiantTortoise(ctx, tx1, ty1, drawH * 0.25, simSec * 2.6, 1, 0.98);

        const t2P = easeInOutSine(clamp01((simSec - 4.0) / 18.0));
        const [tx2, ty2] = toPx(lerp(0.835, 0.775, t2P), 0.845);
        drawWatercolorGiantTortoise(ctx, tx2, ty2, drawH * 0.24, (simSec + 1.5) * 2.4, -1, 0.98);

        actors.push({
          sprite: 'u3_biologist',
          u: 0.615,
          v: 0.675,
          facing: 1,
          heightScale: 0.33,
          actionBend: 0.08 * Math.sin(simSec * 2.6),
        });
        actors.push({
          sprite: 't5_arch_man',
          u: 0.905,
          v: 0.79,
          facing: -1,
          heightScale: 0.285,
          actionBend: 0.1 * Math.cos(simSec * 2.8),
        });
        drawOceanFoamWaves(ctx, toPx, scale, lifeSec, 0.56, 0.78, 0.30, 0.44, 6);
      }

      actors.sort((a, b) => a.v - b.v);
      for (const actor of actors) {
        const [ax, ay] = toPx(actor.u, actor.v);
        drawIllustratedPuppet(ctx, bank, ax, ay, drawH, actor, lifeSec);
      }

      ctx.restore();

      // Secondary shots (Plano 2–4) crossfade to animated scenes with zero zoom
      if (shot.id > 0) {
        const shotImg = shotImgsRef.current[shot.id];
        if (shotImg) {
          const timeInShot = cameraSec - shot.startSec;
          const fadeDur = 0.45;
          const fadeIn = timeInShot >= 0 && timeInShot < fadeDur ? easeInOutSine(timeInShot / fadeDur) : 1;
          const prevShot = shot.id > 1 ? config.shots[shot.id - 1] : null;
          const prevImg = prevShot ? shotImgsRef.current[prevShot.id] : null;
          if (fadeIn < 1 && prevImg && prevShot) {
            drawUnit3ShotPanel(
              ctx, prevImg, W, H, 1, 0.5, 0.5, 1, lifeSec, config.ambientKind,
              sceneId, prevShot.id, bank, simSec, `${prevShot.label} ${prevShot.narration}`
            );
          }
          drawUnit3ShotPanel(
            ctx, shotImg, W, H, 1, 0.5, 0.5, fadeIn, lifeSec, config.ambientKind,
            sceneId, shot.id, bank, simSec, `${shot.label} ${shot.narration}`
          );
        }
      }

      const vig = ctx.createRadialGradient(
        W * 0.5,
        H * 0.5,
        W * 0.34,
        W * 0.5,
        H * 0.5,
        W * 0.72
      );
      vig.addColorStop(0, 'rgba(28, 20, 14, 0)');
      vig.addColorStop(1, 'rgba(28, 20, 14, 0.22)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, W, H);

      if (showSubtitles) {
        const paddingX = 28;
        const boxW = W - paddingX * 2;
        ctx.font = '600 18px system-ui, -apple-system, sans-serif';
        const words = shot.narration.split(' ');
        const lines: string[] = [];
        let line = '';
        for (const w of words) {
          const test = line ? `${line} ${w}` : w;
          if (ctx.measureText(test).width > boxW - 36) {
            lines.push(line);
            line = w;
          } else {
            line = test;
          }
        }
        if (line) lines.push(line);

        const lineHeight = 25;
        const boxH = lines.length * lineHeight + 22;
        const boxY = H - boxH - 16;

        ctx.fillStyle = 'rgba(24, 18, 14, 0.78)';
        ctx.beginPath();
        ctx.roundRect(paddingX, boxY, boxW, boxH, 10);
        ctx.fill();

        ctx.fillStyle = '#FEF7EA';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        lines.forEach((ln, idx) => {
          ctx.fillText(ln, W / 2, boxY + 18 + idx * lineHeight);
        });
      }
    },
    [sceneId, config, showSubtitles]
  );

  useEffect(() => {
    if (!assetsReady || isExporting) return;

    if (isPlaying) {
      const currentShot = getShotAtTime(config.shots, timeRef.current);
      if (lastSpokenShotRef.current !== currentShot.id) {
        lastSpokenShotRef.current = currentShot.id;
        speakShot(currentShot);
      }
    }

    lastFrameTsRef.current = performance.now();
    const tick = (now: number) => {
      const prev = lastFrameTsRef.current ?? now;
      const dt = Math.min(0.1, (now - prev) / 1000);
      lastFrameTsRef.current = now;
      idleClockRef.current += dt;

      if (isPlaying) {
        let nextTime = timeRef.current + dt;
        if (nextTime >= config.duration) {
          nextTime = config.duration;
          timeRef.current = nextTime;
          setCurrentTime(nextTime);
          setIsPlaying(false);
          stopAmbientSound();
        } else {
          timeRef.current = nextTime;
          setCurrentTime(nextTime);
          const shotNow = getShotAtTime(config.shots, nextTime);
          if (shotNow.id !== lastSpokenShotRef.current) {
            lastSpokenShotRef.current = shotNow.id;
            speakShot(shotNow);
          }
        }
      }

      drawFrame(timeRef.current, idleClockRef.current, isPlaying);
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
      lastFrameTsRef.current = null;
    };
  }, [isPlaying, isExporting, assetsReady, config, drawFrame, speakShot, stopAmbientSound]);

  useEffect(() => {
    return () => {
      stopVoiceNarration();
      stopAmbientSound();
      if (audioCtxRef.current) {
        void audioCtxRef.current.close();
      }
    };
  }, [stopAmbientSound, stopVoiceNarration]);

  const handleTogglePlay = () => {
    if (!assetsReady) return;
    if (isPlaying) {
      setIsPlaying(false);
      stopVoiceNarration();
      stopAmbientSound();
    } else {
      if (onAudioStart) onAudioStart();
      if (timeRef.current >= config.duration - 0.1) {
        timeRef.current = 0;
        setCurrentTime(0);
      }
      lastSpokenShotRef.current = -1;
      ensureAmbientSound();
      setIsPlaying(true);
    }
  };

  const handleRestart = () => {
    if (onAudioStart) onAudioStart();
    timeRef.current = 0;
    setCurrentTime(0);
    lastSpokenShotRef.current = -1;
    ensureAmbientSound();
    setIsPlaying(true);
  };

  const handleJumpToShot = (shot: Unit3CameraShot) => {
    if (onAudioStart) onAudioStart();
    timeRef.current = shot.startSec;
    setCurrentTime(shot.startSec);
    lastSpokenShotRef.current = -1;
    drawFrame(shot.startSec, idleClockRef.current, isPlaying);
    if (isPlaying) {
      lastSpokenShotRef.current = shot.id;
      speakShot(shot);
    }
  };

  const handleScrub = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    timeRef.current = val;
    setCurrentTime(val);
    lastSpokenShotRef.current = -1;
    drawFrame(val, idleClockRef.current, isPlaying);
    if (isPlaying) {
      const shot = getShotAtTime(config.shots, val);
      lastSpokenShotRef.current = shot.id;
      speakShot(shot);
    }
  };

  const handleExportWebm = async () => {
    const canvas = canvasRef.current;
    if (!canvas || isExporting || !assetsReady) return;
    if (typeof MediaRecorder === 'undefined' || typeof canvas.captureStream !== 'function') {
      return;
    }

    setIsExporting(true);
    setIsPlaying(false);
    stopVoiceNarration();

    const dest = ensureAmbientSound();
    const canvasStream = canvas.captureStream(30);
    const tracks = [...canvasStream.getVideoTracks()];
    if (dest) {
      tracks.push(...dest.stream.getAudioTracks());
    }
    const combinedStream = new MediaStream(tracks);

    const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
      ? 'video/webm;codecs=vp9'
      : 'video/webm';
    const recorder = new MediaRecorder(combinedStream, { mimeType });
    const chunks: Blob[] = [];
    recorder.ondataavailable = (ev) => {
      if (ev.data.size > 0) chunks.push(ev.data);
    };

    const donePromise = new Promise<void>((resolve) => {
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = config.downloadName;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        resolve();
      };
    });

    timeRef.current = 0;
    setCurrentTime(0);
    recorder.start(250);

    const startPerf = performance.now();
    await new Promise<void>((resolve) => {
      const step = (now: number) => {
        const elapsed = (now - startPerf) / 1000;
        const clamped = Math.min(config.duration, elapsed);
        timeRef.current = clamped;
        setCurrentTime(clamped);
        drawFrame(clamped, elapsed, true);
        if (elapsed < config.duration) {
          requestAnimationFrame(step);
        } else {
          resolve();
        }
      };
      requestAnimationFrame(step);
    });

    recorder.stop();
    await donePromise;
    stopAmbientSound();
    setIsExporting(false);
  };

  const formatTime = (sec: number) => {
    const whole = Math.floor(sec);
    const m = Math.floor(whole / 60);
    const s = whole % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="bg-[#1C1611] text-stone-100">
      <div className="relative aspect-video bg-[#FAF3E3] overflow-hidden">
        <canvas
          ref={canvasRef}
          width={960}
          height={540}
          aria-label={`Video animado: ${caption}`}
          className="w-full h-full object-cover block"
        />

        <div className="pointer-events-none absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-stone-950/75 text-amber-100 text-[11px] font-semibold backdrop-blur-xs">
          <Film className="w-3.5 h-3.5 text-amber-400" />
          <span>{activeShot.label}</span>
        </div>

        {!isPlaying && !isExporting && (
          <button
            type="button"
            onClick={handleTogglePlay}
            aria-label={`Reproducir video narrado: ${caption}`}
            className="absolute inset-0 flex items-center justify-center bg-stone-950/15 hover:bg-stone-950/25 transition-colors group"
          >
            <span className="inline-flex items-center gap-2.5 px-5 py-3 rounded-full bg-amber-700 group-hover:bg-amber-600 text-white text-sm font-bold shadow-xl transition-transform group-hover:scale-105">
              <Play className="w-5 h-5 fill-current" />
              <span>
                {currentTime > 0 && currentTime < config.duration
                  ? 'Continuar video narrado'
                  : 'Reproducir video narrado'}
              </span>
            </span>
          </button>
        )}

        {isExporting && (
          <div className="absolute inset-0 flex items-center justify-center bg-stone-950/55">
            <div className="px-4 py-2.5 rounded-xl bg-stone-900 border border-amber-500/40 text-xs font-semibold text-amber-100">
              Grabando video WebM ({Math.round((currentTime / config.duration) * 100)}%)...
            </div>
          </div>
        )}
      </div>

      <div className="px-4 py-3 bg-[#241C16] border-t border-stone-800 space-y-2.5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleTogglePlay}
            disabled={isExporting}
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-amber-700 hover:bg-amber-600 text-white transition-colors shrink-0 disabled:opacity-50"
            aria-label={isPlaying ? 'Pausar video' : 'Reproducir video'}
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
          </button>

          <button
            type="button"
            onClick={handleRestart}
            disabled={isExporting}
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 transition-colors shrink-0 disabled:opacity-50"
            aria-label="Reiniciar video"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <input
            type="range"
            min={0}
            max={config.duration}
            step={0.1}
            value={currentTime}
            onChange={handleScrub}
            disabled={isExporting}
            aria-label="Línea de tiempo del video"
            className="w-full accent-amber-500 cursor-pointer"
          />

          <span className="font-mono text-[11px] text-stone-300 tabular-nums whitespace-nowrap shrink-0">
            {formatTime(currentTime)} / {formatTime(config.duration)}
          </span>

          <button
            type="button"
            onClick={() => setIsMuted((prev) => !prev)}
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 transition-colors shrink-0"
            aria-label={isMuted ? 'Activar audio' : 'Silenciar audio'}
            title={isMuted ? 'Activar voz y sonido ambiental' : 'Silenciar'}
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => setShowSubtitles((prev) => !prev)}
            className={`inline-flex items-center justify-center w-8 h-8 rounded-lg transition-colors shrink-0 ${
              showSubtitles
                ? 'bg-amber-700/80 text-white'
                : 'bg-stone-800 hover:bg-stone-700 text-stone-400'
            }`}
            aria-label={showSubtitles ? 'Ocultar subtítulos' : 'Mostrar subtítulos'}
            title={showSubtitles ? 'Ocultar subtítulos' : 'Mostrar subtítulos'}
          >
            <Subtitles className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleExportWebm}
            disabled={isExporting || !assetsReady}
            className="inline-flex items-center gap-1.5 px-2.5 h-8 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
            title="Descargar animación como video .webm"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">.webm</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {config.shots.map((shot) => {
            const active = shot.id === activeShot.id;
            const thumb = shotThumbUrls[shot.id] || (shot.id === 0 ? config.stageSrc : fallbackImageSrc);
            const panelTitle = shotTitles[shot.id];
            return (
              <button
                key={shot.id}
                type="button"
                onClick={() => handleJumpToShot(shot)}
                disabled={isExporting}
                className={`flex items-center gap-2 p-1.5 rounded-lg text-[11px] font-medium text-left transition-all border cursor-pointer disabled:opacity-50 ${
                  active
                    ? 'bg-amber-700 text-white border-amber-400 shadow-sm'
                    : 'bg-stone-800/90 text-stone-200 border-stone-700/80 hover:bg-stone-700'
                }`}
                title={panelTitle ? `${shot.label} — ${panelTitle}` : shot.label}
              >
                <img
                  src={thumb}
                  alt={panelTitle || shot.label}
                  referrerPolicy="no-referrer"
                  className="w-10 h-7 rounded-md object-cover shrink-0 border border-white/20"
                />
                <span className="truncate leading-tight">{shot.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
