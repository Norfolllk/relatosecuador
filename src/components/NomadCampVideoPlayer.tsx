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
  buildNomadSpriteBank,
  drawAnimatedCampfire,
  drawAnimatedDeer,
  drawIllustratedPuppet,
  NomadSpriteBank,
  SpriteActorPose,
} from './nomadAnimationActors';
import { drawUnit3ShotPanel, loadSceneShotMedia } from '../utils/sceneShotImages';
import { getSharedSpriteBank } from '../utils/animatedShotActors';

interface NomadCampVideoPlayerProps {
  imageSrc: string;
  caption: string;
  onAudioStart?: () => void;
}

interface CameraShot {
  id: number;
  label: string;
  startSec: number;
  endSec: number;
  fromScale: number;
  toScale: number;
  fromX: number;
  toX: number;
  fromY: number;
  toY: number;
  narration: string;
}

const BASE_STAGE_SRC = '/src/assets/images/campamento_escenario_base_1797501671716.jpg';
const CHARACTER_SHEET_SRC = '/src/assets/images/nomadas_personajes_hoja_1797502340172.jpg';

const CAMERA_SHOTS: CameraShot[] = [
  {
    id: 0,
    label: 'Plano 1 · Bosque y recolección',
    startSec: 0,
    endSec: 7.5,
    fromScale: 1.01,
    toScale: 1.05,
    fromX: 0.49,
    toX: 0.47,
    fromY: 0.50,
    toY: 0.51,
    narration:
      'Antes de tener huertos ni casas fijas, las familias caminaban de un bosque a otro siguiendo a los animales y buscando frutos maduros.',
  },
  {
    id: 1,
    label: 'Plano 2 · Campamento y fogata',
    startSec: 7.5,
    endSec: 14.0,
    fromScale: 1.05,
    toScale: 1.07,
    fromX: 0.47,
    toX: 0.50,
    fromY: 0.51,
    toY: 0.50,
    narration:
      'En la prehistoria, los primeros habitantes eran nómadas que vivían en bandas pequeñas.',
  },
  {
    id: 2,
    label: 'Plano 3 · Caza, pesca y frutos',
    startSec: 14.0,
    endSec: 21.5,
    fromScale: 1.07,
    toScale: 1.05,
    fromX: 0.50,
    toX: 0.53,
    fromY: 0.50,
    toY: 0.51,
    narration:
      'Se alimentaban de la caza, la pesca y la recolección de frutos silvestres, raíces y tubérculos.',
  },
  {
    id: 3,
    label: 'Plano 4 · Rumbo a nuevos valles',
    startSec: 21.5,
    endSec: 29.0,
    fromScale: 1.05,
    toScale: 1.01,
    fromX: 0.53,
    toX: 0.50,
    fromY: 0.51,
    toY: 0.50,
    narration:
      'Cuando la comida de un lugar se terminaba, levantaban su campamento y caminaban hacia nuevos valles en busca de agua y alimento.',
  },
];

const TOTAL_DURATION = 29.0;

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp01(t);
}

function easeInOutSine(t: number): number {
  return -(Math.cos(Math.PI * clamp01(t)) - 1) / 2;
}

function getShotAtTime(sec: number): CameraShot {
  for (const shot of CAMERA_SHOTS) {
    if (sec >= shot.startSec && sec < shot.endSec) {
      return shot;
    }
  }
  return CAMERA_SHOTS[CAMERA_SHOTS.length - 1];
}

interface ChoreographyResult {
  actors: SpriteActorPose[];
  fireIntensity: number;
  tentDoorOpen: number;
  tentPacked: number;
  splashTime: number | null;
  splashU: number;
  splashV: number;
  fishJumpProgress: number | null;
}

// Choreographs all 6 illustrated characters across the 4 narrated acts
function computeChoreography(simSec: number, lifeSec: number): ChoreographyResult {
  const t = Math.max(0, Math.min(TOTAL_DURATION, simSec));

  const fireIntensity = t < 21.5 ? 1.0 : t < 24.5 ? lerp(1.0, 0.22, (t - 21.5) / 3.0) : 0.16;
  const tentDoorOpen =
    t >= 7.2 && t <= 10.8 ? Math.sin(((t - 7.2) / 3.6) * Math.PI) : 0;
  const tentPacked = t >= 22.2 ? easeInOutSine((t - 22.2) / 3.2) : 0;

  let splashTime: number | null = null;
  let fishJumpProgress: number | null = null;
  const strike1 = 15.6;
  const strike2 = 18.9;
  const idleMod = lifeSec % 4.4;

  if (t >= strike1 && t <= strike1 + 1.0) {
    splashTime = t - strike1;
  } else if (t >= strike2 && t <= strike2 + 1.0) {
    splashTime = t - strike2;
  } else if (t < 13.5 && idleMod >= 2.2 && idleMod <= 3.1) {
    splashTime = idleMod - 2.2;
  }

  if (t >= 14.3 && t <= 15.9) {
    fishJumpProgress = (t - 14.3) / 1.6;
  } else if (t >= 17.6 && t <= 19.1) {
    fishJumpProgress = (t - 17.6) / 1.5;
  }

  const actors: SpriteActorPose[] = [];

  // === 1. MOTHER BERRY GATHERER ===
  if (t < 3.0) {
    const p = easeInOutSine(t / 3.0);
    actors.push({
      sprite: 'walk_woman',
      u: lerp(0.32, 0.21, p),
      v: lerp(0.69, 0.80, p),
      facing: -1,
      heightScale: lerp(0.24, 0.29, p),
      walkPhase: t * 6.8,
    });
  } else if (t < 12.2) {
    const pick = Math.sin((t - 3.0) * 2.4);
    actors.push({
      sprite: 'gather_woman',
      u: 0.20,
      v: 0.80,
      facing: -1,
      heightScale: 0.29,
      actionBend: 0.16 * pick,
      actionThrust: 0.12 * pick,
    });
  } else if (t < 17.0) {
    const p = easeInOutSine((t - 12.2) / 4.8);
    actors.push({
      sprite: 'walk_woman',
      u: lerp(0.20, 0.39, p),
      v: lerp(0.80, 0.72, p),
      facing: 1,
      heightScale: lerp(0.29, 0.24, p),
      walkPhase: (t - 12.2) * 6.4,
      fireGlow: p * 0.55,
    });
  } else if (t < 22.8) {
    const bend = Math.sin((t - 17.0) * 2.6);
    actors.push({
      sprite: 'kneel_woman',
      u: 0.39,
      v: 0.72,
      facing: 1,
      heightScale: 0.18,
      actionBend: 0.14 * bend,
      fireGlow: 0.85,
    });
  } else {
    const p = easeInOutSine((t - 22.8) / 6.2);
    actors.push({
      sprite: 'walk_woman',
      u: lerp(0.39, 0.565, p),
      v: lerp(0.72, 0.455, p),
      facing: 1,
      heightScale: lerp(0.24, 0.115, p),
      walkPhase: (t - 22.8) * 6.8,
      alpha: t > 27.6 ? lerp(1, 0.35, (t - 27.6) / 1.4) : 1,
    });
  }

  // === 2. CHILD GATHERER ===
  if (t < 3.2) {
    const p = easeInOutSine(t / 3.2);
    actors.push({
      sprite: 'child_basket',
      u: lerp(0.36, 0.275, p),
      v: lerp(0.73, 0.845, p),
      facing: -1,
      heightScale: lerp(0.18, 0.21, p),
      walkPhase: t * 8.4,
    });
  } else if (t < 11.4) {
    const reach = Math.sin((t - 3.2) * 2.9);
    actors.push({
      sprite: 'child_basket',
      u: 0.275,
      v: 0.845,
      facing: -1,
      heightScale: 0.21,
      actionBend: 0.15 + 0.14 * reach,
    });
  } else if (t < 14.2) {
    const p = easeInOutSine((t - 11.4) / 2.8);
    actors.push({
      sprite: 'child_basket',
      u: lerp(0.275, 0.415, p),
      v: lerp(0.845, 0.70, p),
      facing: 1,
      heightScale: lerp(0.21, 0.175, p),
      walkPhase: (t - 11.4) * 9.0,
      fireGlow: p * 0.7,
    });
  } else if (t < 22.4) {
    const sway = Math.sin((t - 14.2) * 2.8);
    actors.push({
      sprite: 'child_basket',
      u: 0.415,
      v: 0.70,
      facing: 1,
      heightScale: 0.175,
      actionBend: 0.08 * sway,
      fireGlow: 0.9,
    });
  } else {
    const p = easeInOutSine((t - 22.4) / 6.6);
    actors.push({
      sprite: 'child_basket',
      u: lerp(0.415, 0.59, p),
      v: lerp(0.70, 0.435, p),
      facing: 1,
      heightScale: lerp(0.175, 0.085, p),
      walkPhase: (t - 22.4) * 8.4,
      alpha: t > 27.6 ? lerp(1, 0.35, (t - 27.6) / 1.4) : 1,
    });
  }

  // === 3. CAMP ELDER AT FIREPIT ===
  if (t < 22.0) {
    const stoke = Math.sin(t * 3.8);
    actors.push({
      sprite: 'fire_man',
      u: 0.422,
      v: 0.642,
      facing: 1,
      heightScale: 0.175,
      actionBend: 0.1 + 0.12 * stoke,
      actionThrust: 0.1 * stoke,
      fireGlow: 0.95,
    });
  } else {
    const p = easeInOutSine((t - 22.0) / 7.0);
    actors.push({
      sprite: 'walk_man',
      u: lerp(0.422, 0.605, p),
      v: lerp(0.642, 0.415, p),
      facing: 1,
      heightScale: lerp(0.24, 0.11, p),
      walkPhase: (t - 22.0) * 6.4,
      alpha: t > 27.5 ? lerp(1, 0.3, (t - 27.5) / 1.5) : 1,
    });
  }

  // === 4. CAMP WOMAN (emerges from tent in Shot 2, kneels by fire, packs bundle up valley) ===
  if (t < 7.2) {
    const tend = Math.sin(t * 2.5);
    actors.push({
      sprite: 'kneel_woman',
      u: 0.542,
      v: 0.645,
      facing: -1,
      heightScale: 0.175,
      actionBend: 0.12 * tend,
      fireGlow: 0.85,
    });
  } else if (t < 10.8) {
    const p = easeInOutSine((t - 7.2) / 3.6);
    actors.push({
      sprite: 'walk_woman',
      u: lerp(0.35, 0.542, p),
      v: lerp(0.56, 0.645, p),
      facing: 1,
      heightScale: lerp(0.20, 0.23, p),
      walkPhase: (t - 7.2) * 6.4,
      fireGlow: p * 0.85,
      alpha: p < 0.18 ? p / 0.18 : 1,
    });
  } else if (t < 21.8) {
    const tend = Math.sin((t - 10.8) * 2.6);
    actors.push({
      sprite: 'kneel_woman',
      u: 0.542,
      v: 0.645,
      facing: -1,
      heightScale: 0.175,
      actionBend: 0.14 * tend,
      fireGlow: 0.92,
    });
  } else if (t < 24.2) {
    const p = easeInOutSine((t - 21.8) / 2.4);
    actors.push({
      sprite: 'walk_woman',
      u: lerp(0.542, 0.39, p),
      v: lerp(0.645, 0.575, p),
      facing: -1,
      heightScale: lerp(0.23, 0.20, p),
      walkPhase: (t - 21.8) * 6.8,
    });
  } else {
    const p = easeInOutSine((t - 24.2) / 4.8);
    actors.push({
      sprite: 'walk_woman',
      u: lerp(0.39, 0.558, p),
      v: lerp(0.575, 0.455, p),
      facing: 1,
      heightScale: lerp(0.20, 0.115, p),
      walkPhase: (t - 24.2) * 6.6,
      alpha: t > 27.6 ? lerp(1, 0.35, (t - 27.6) / 1.4) : 1,
    });
  }

  // === 5. RIVER SPEAR FISHERMAN ===
  if (t < 22.8) {
    let lunge = 0;
    if (t >= 14.8 && t <= 16.5) {
      const k = t - 14.8;
      lunge = k < 0.7 ? -0.35 * (k / 0.7) : k < 0.9 ? lerp(-0.35, 0.75, (k - 0.7) / 0.2) : lerp(0.75, 0, (k - 0.9) / 0.8);
    } else if (t >= 18.1 && t <= 20.0) {
      const k = t - 18.1;
      lunge = k < 0.7 ? -0.35 * (k / 0.7) : k < 0.9 ? lerp(-0.35, 0.75, (k - 0.7) / 0.2) : lerp(0.75, 0, (k - 0.9) / 0.8);
    } else {
      lunge = Math.sin(lifeSec * 1.9) * 0.18;
    }

    actors.push({
      sprite: 'spear_lunge',
      u: 0.72,
      v: 0.76,
      facing: 1,
      heightScale: 0.255,
      actionBend: lunge * 0.55,
      actionThrust: lunge * 0.85,
    });
  } else {
    const p = easeInOutSine((t - 22.8) / 6.2);
    actors.push({
      sprite: 'walk_man',
      u: lerp(0.72, 0.59, p),
      v: lerp(0.76, 0.47, p),
      facing: -1,
      heightScale: lerp(0.255, 0.125, p),
      walkPhase: (t - 22.8) * 6.4,
      alpha: t > 27.6 ? lerp(1, 0.35, (t - 27.6) / 1.4) : 1,
    });
  }

  // === 6. SCOUT / WADING FISHERMAN ===
  if (t < 8.5) {
    const p = clamp01(t / 7.5);
    actors.push({
      sprite: t < 6.2 ? 'walk_man' : 'spear_lunge',
      u: lerp(0.55, 0.62, p),
      v: lerp(0.56, 0.54, p),
      facing: 1,
      heightScale: lerp(0.18, 0.17, p),
      walkPhase: t < 6.2 ? t * 4.5 : undefined,
      actionBend: t >= 6.2 ? 0.1 : 0,
    });
  } else if (t < 22.5) {
    const moveIntoRiver = clamp01((t - 8.5) / 3.5);
    const wadeWave = Math.sin((t - 8.5) * 0.75);
    actors.push({
      sprite: moveIntoRiver < 0.9 ? 'walk_man' : 'spear_stand',
      u: lerp(0.62, 0.865 + wadeWave * 0.025, moveIntoRiver),
      v: lerp(0.54, 0.815 + Math.cos((t - 8.5) * 0.9) * 0.018, moveIntoRiver),
      facing: -1,
      heightScale: lerp(0.17, 0.275, moveIntoRiver),
      walkPhase: moveIntoRiver < 0.9 ? (t - 8.5) * 5.2 : (t - 12.0) * 1.4,
      wadeDepth: moveIntoRiver > 0.7 ? 0.11 : 0,
    });
  } else {
    const p = easeInOutSine((t - 22.5) / 6.5);
    actors.push({
      sprite: 'walk_man',
      u: lerp(0.865, 0.615, p),
      v: lerp(0.815, 0.495, p),
      facing: -1,
      heightScale: lerp(0.275, 0.13, p),
      walkPhase: (t - 22.5) * 6.5,
      wadeDepth: p < 0.2 ? 0.11 * (1 - p / 0.2) : 0,
      alpha: t > 27.6 ? lerp(1, 0.35, (t - 27.6) / 1.4) : 1,
    });
  }

  return {
    actors,
    fireIntensity,
    tentDoorOpen,
    tentPacked,
    splashTime,
    splashU: 0.80,
    splashV: 0.775,
    fishJumpProgress,
  };
}

export const NomadCampVideoPlayer: React.FC<NomadCampVideoPlayerProps> = ({
  imageSrc,
  caption,
  onAudioStart,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bgImgRef = useRef<HTMLImageElement | null>(null);
  const spriteBankRef = useRef<NomadSpriteBank | null>(null);
  const sharedBankRef = useRef<NomadSpriteBank | null>(null);
  const shotImgsRef = useRef<(HTMLImageElement | null)[]>([]);
  const rafRef = useRef<number | null>(null);
  const lastFrameTsRef = useRef<number | null>(null);
  const timeRef = useRef<number>(0);
  const idleClockRef = useRef<number>(0);
  const lastSpokenShotRef = useRef<number>(-1);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const ambientGainRef = useRef<GainNode | null>(null);
  const ambientDestRef = useRef<MediaStreamAudioDestinationNode | null>(null);

  const [assetsReady, setAssetsReady] = useState(false);
  const [shotThumbUrls, setShotThumbUrls] = useState<string[]>([]);
  const [shotTitles, setShotTitles] = useState<string[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [showSubtitles, setShowSubtitles] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [isExporting, setIsExporting] = useState(false);

  const activeShot = getShotAtTime(currentTime);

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
      loadImg(BASE_STAGE_SRC, imageSrc),
      loadImg(CHARACTER_SHEET_SRC),
    ])
      .then(([bgImg, sheetImg]) => {
        if (cancelled) return;
        bgImgRef.current = bgImg;
        spriteBankRef.current = buildNomadSpriteBank(sheetImg);
        setAssetsReady(true);
      })
      .catch(() => {
        // Fallback silently if offline
      });

    void loadSceneShotMedia(
      'u3-agri-1',
      CAMERA_SHOTS.map((s) => ({ label: s.label, narration: s.narration })),
      BASE_STAGE_SRC,
      undefined,
      true
    ).then((media) => {
      if (cancelled) return;
      shotImgsRef.current = media.images;
      setShotThumbUrls(media.urls);
      setShotTitles(media.titles);
    });

    void getSharedSpriteBank().then((bank) => {
      if (!cancelled) sharedBankRef.current = bank;
    });

    return () => {
      cancelled = true;
      bgImgRef.current = null;
      spriteBankRef.current = null;
      shotImgsRef.current = [];
    };
  }, [imageSrc]);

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
        if (Math.random() < 0.0012) {
          output[i] += (Math.random() - 0.5) * 0.55;
        }
      }

      const source = ctx.createBufferSource();
      source.buffer = noiseBuffer;
      source.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 680;

      const gain = ctx.createGain();
      gain.gain.value = 0;

      const dest = ctx.createMediaStreamDestination();

      source.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      gain.connect(dest);
      source.start();

      audioCtxRef.current = ctx;
      ambientGainRef.current = gain;
      ambientDestRef.current = dest;
    }

    if (audioCtxRef.current.state === 'suspended') {
      void audioCtxRef.current.resume();
    }
    if (ambientGainRef.current) {
      ambientGainRef.current.gain.setTargetAtTime(
        isMuted ? 0 : 0.09,
        audioCtxRef.current.currentTime,
        0.12
      );
    }
    return ambientDestRef.current;
  }, [isMuted]);

  const stopVoiceNarration = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  const speakShot = useCallback(
    (shot: CameraShot) => {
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
      const img = bgImgRef.current;
      const bank = spriteBankRef.current;
      if (!canvas || !img || !bank) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const W = canvas.width;
      const H = canvas.height;
      const shot = getShotAtTime(cameraSec);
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

      const actorSimSec = playingNow
        ? cameraSec
        : cameraSec > 0.05
          ? cameraSec
          : lifeSec % 19.5;

      const choreo = computeChoreography(actorSimSec, lifeSec);

      ctx.save();

      // 1. Clean empty background stage plate
      ctx.drawImage(img, offsetX, offsetY, drawW, drawH);

      // 2. Flowing animated river current & shimmering glints
      ctx.save();
      ctx.lineCap = 'round';
      for (let r = 0; r < 14; r++) {
        const flow = (lifeSec * 0.28 + r / 14) % 1;
        const ru = 0.61 + flow * 0.24 + ((r % 3) - 1) * 0.045;
        const rv = 0.44 + flow * 0.48;
        const [rx, ry] = toPx(ru, rv);
        const len = (10 + flow * 18) * scale;
        const alpha = Math.sin(flow * Math.PI) * 0.42;
        ctx.strokeStyle = `rgba(255, 253, 245, ${alpha.toFixed(2)})`;
        ctx.lineWidth = (1.1 + flow * 1.1) * scale;
        ctx.beginPath();
        ctx.moveTo(rx - len * 0.4, ry - len * 0.15);
        ctx.quadraticCurveTo(rx, ry + 2 * scale, rx + len * 0.6, ry + len * 0.22);
        ctx.stroke();
      }
      ctx.restore();

      // 3. Drifting valley mist, flapping birds, and running deer on hillside
      for (let m = 0; m < 3; m++) {
        const [mx, my] = toPx(
          0.46 + 0.12 * Math.sin(lifeSec * 0.16 + m * 2.1),
          0.22 + m * 0.05
        );
        const mistGrad = ctx.createRadialGradient(mx, my, 8, mx, my, 105 * scale);
        mistGrad.addColorStop(0, 'rgba(255, 252, 245, 0.25)');
        mistGrad.addColorStop(1, 'rgba(255, 252, 245, 0)');
        ctx.fillStyle = mistGrad;
        ctx.beginPath();
        ctx.ellipse(mx, my, 105 * scale, 24 * scale, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let b = 0; b < 5; b++) {
        const bProg = (lifeSec * 0.055 + b * 0.19) % 1;
        const [bx, by] = toPx(
          0.32 + bProg * 0.44,
          0.14 + Math.sin(lifeSec * 1.5 + b) * 0.015 + b * 0.012
        );
        const flap = Math.sin(lifeSec * 8.2 + b * 1.6) * 4.5 * scale;
        const alpha = Math.sin(bProg * Math.PI) * 0.72;
        ctx.strokeStyle = `rgba(54, 39, 27, ${alpha.toFixed(2)})`;
        ctx.lineWidth = 1.4 * scale;
        ctx.beginPath();
        ctx.moveTo(bx - 7 * scale, by - flap);
        ctx.quadraticCurveTo(bx - 3 * scale, by - 3 * scale, bx, by);
        ctx.quadraticCurveTo(bx + 3 * scale, by - 3 * scale, bx + 7 * scale, by - flap);
        ctx.stroke();
      }

      for (let d = 0; d < 2; d++) {
        const dProg = (lifeSec * 0.065 + d * 0.28) % 1;
        const du = 0.50 + dProg * 0.20;
        const dv = 0.465 - dProg * 0.025 + d * 0.012;
        const [dx, dy] = toPx(du, dv);
        const dAlpha = Math.sin(dProg * Math.PI) * 0.88;
        drawAnimatedDeer(ctx, dx, dy, 17 * scale, lifeSec * 11 + d * 2.1, dAlpha, d === 0);
      }

      // 4. Swaying & opening hide doorway flap on main central tent
      const [tentX, tentY] = toPx(0.352, 0.528);
      const flapLift = choreo.tentDoorOpen * 18 * scale + Math.sin(lifeSec * 2.5) * 3 * scale;
      if (choreo.tentPacked < 0.85) {
        ctx.save();
        ctx.globalAlpha = 1 - choreo.tentPacked;
        ctx.fillStyle = '#D9BE94';
        ctx.strokeStyle = '#2B1D13';
        ctx.lineWidth = 1.4 * scale;
        ctx.beginPath();
        ctx.moveTo(tentX - 8 * scale, tentY - 22 * scale);
        ctx.quadraticCurveTo(
          tentX - 18 * scale - flapLift,
          tentY - 2 * scale - flapLift * 0.4,
          tentX - 24 * scale - flapLift,
          tentY + 26 * scale - flapLift * 0.5
        );
        ctx.lineTo(tentX - 3 * scale - flapLift * 0.5, tentY + 22 * scale);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // 5. Swimming & leaping river fish + spear splash bursts
      for (let f = 0; f < 2; f++) {
        const fProg = (lifeSec * 0.16 + f * 0.5) % 1;
        const [fx, fy] = toPx(0.68 + fProg * 0.14, 0.72 + f * 0.08 + Math.sin(lifeSec * 4 + f) * 0.01);
        const fa = Math.sin(fProg * Math.PI) * 0.65;
        ctx.save();
        ctx.translate(fx, fy);
        ctx.scale(scale, scale);
        ctx.fillStyle = `rgba(48, 82, 88, ${fa.toFixed(2)})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, 6.5, 2.5, 0.18, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-5, 0);
        ctx.lineTo(-10.5, -3.5 + Math.sin(lifeSec * 15) * 1.8);
        ctx.lineTo(-10.5, 3.5 + Math.sin(lifeSec * 15) * 1.8);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      if (choreo.fishJumpProgress !== null) {
        const jp = choreo.fishJumpProgress;
        const arc = Math.sin(jp * Math.PI);
        const [jx, jy] = toPx(0.79 - jp * 0.03, 0.78 - arc * 0.09);
        ctx.save();
        ctx.translate(jx, jy);
        ctx.rotate((0.5 - jp) * 1.3);
        ctx.scale(scale * 1.2, scale * 1.2);
        ctx.fillStyle = '#5B868C';
        ctx.strokeStyle = '#2B1D13';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.ellipse(0, 0, 9, 3.6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-8, 0);
        ctx.lineTo(-14, -4);
        ctx.lineTo(-14, 4);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      if (choreo.splashTime !== null) {
        const sp = clamp01(choreo.splashTime / 0.9);
        const [sx, sy] = toPx(choreo.splashU, choreo.splashV);
        for (let ring = 0; ring < 2; ring++) {
          const rp = clamp01(sp - ring * 0.2);
          const ra = (1 - rp) * 0.85;
          ctx.strokeStyle = `rgba(255, 253, 245, ${ra.toFixed(2)})`;
          ctx.lineWidth = 2.0 * scale;
          ctx.beginPath();
          ctx.ellipse(sx, sy, (8 + rp * 34) * scale, (3 + rp * 11) * scale, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        for (let dr = 0; dr < 8; dr++) {
          const angle = -Math.PI * (0.15 + (dr / 7) * 0.7);
          const dist = sp * (18 + (dr % 3) * 10) * scale;
          const dx = sx + Math.cos(angle) * dist;
          const dy = sy + Math.sin(angle) * dist + sp * sp * 14 * scale;
          ctx.fillStyle = `rgba(255, 253, 246, ${((1 - sp) * 0.9).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(dx, dy, 2.2 * scale, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 6. Depth-sorted animated illustrated character cutouts + roaring campfire
      type RenderableItem =
        | { kind: 'fire'; v: number }
        | { kind: 'actor'; v: number; actor: SpriteActorPose };

      const items: RenderableItem[] = [
        { kind: 'fire', v: 0.655 },
        ...choreo.actors.map((actor) => ({ kind: 'actor' as const, v: actor.v, actor })),
      ];
      items.sort((a, b) => a.v - b.v);

      for (const item of items) {
        if (item.kind === 'fire') {
          const [fx, fy] = toPx(0.478, 0.652);
          drawAnimatedCampfire(ctx, fx, fy, scale, lifeSec, choreo.fireIntensity);
        } else {
          const [ax, ay] = toPx(item.actor.u, item.actor.v);
          drawIllustratedPuppet(ctx, bank, ax, ay, drawH, item.actor, lifeSec);
        }
      }

      // 7. Gentle berry branch sway & forest butterflies
      for (let b = 0; b < 4; b++) {
        const [bx, by] = toPx(0.11 + b * 0.032, 0.85 - (b % 2) * 0.04);
        const sway = Math.sin(lifeSec * 2.7 + b) * 3.5 * scale;
        ctx.fillStyle = '#9D2821';
        ctx.strokeStyle = '#2B1D13';
        ctx.lineWidth = 0.8 * scale;
        ctx.beginPath();
        ctx.arc(bx + sway, by, 2.6 * scale, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      for (let bf = 0; bf < 3; bf++) {
        const [bx, by] = toPx(
          0.16 + bf * 0.22 + Math.sin(lifeSec * 1.4 + bf * 2) * 0.04,
          0.66 + Math.cos(lifeSec * 1.8 + bf * 3) * 0.05
        );
        const wing = Math.abs(Math.sin(lifeSec * 13 + bf * 2.2)) * 4.5 * scale;
        ctx.fillStyle = bf === 1 ? 'rgba(245, 158, 11, 0.88)' : 'rgba(251, 191, 36, 0.88)';
        ctx.beginPath();
        ctx.ellipse(bx - 1.5 * scale, by, wing, 2.6 * scale, -0.3, 0, Math.PI * 2);
        ctx.ellipse(bx + 1.5 * scale, by, wing, 2.6 * scale, 0.3, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();

      // Secondary shots (Plano 2–4) crossfade to dedicated animated scenes with zero zoom
      if (shot.id > 0) {
        const shotImg = shotImgsRef.current[shot.id];
        if (shotImg) {
          const timeInShot = cameraSec - shot.startSec;
          const fadeDur = 0.45;
          const fadeIn = timeInShot >= 0 && timeInShot < fadeDur ? easeInOutSine(timeInShot / fadeDur) : 1;
          const prevShot = shot.id > 1 ? CAMERA_SHOTS[shot.id - 1] : null;
          const prevImg = prevShot ? shotImgsRef.current[prevShot.id] : null;
          const activeBank = sharedBankRef.current ?? bank;
          if (fadeIn < 1 && prevImg && prevShot) {
            drawUnit3ShotPanel(
              ctx, prevImg, W, H, 1, 0.5, 0.5, 1, lifeSec, 'highlands',
              'u3-agri-1', prevShot.id, activeBank, cameraSec, `${prevShot.label} ${prevShot.narration}`
            );
          }
          drawUnit3ShotPanel(
            ctx, shotImg, W, H, 1, 0.5, 0.5, fadeIn, lifeSec, 'highlands',
            'u3-agri-1', shot.id, activeBank, cameraSec, `${shot.label} ${shot.narration}`
          );
        }
      }

      // 8. Warm cinema vignette
      const vig = ctx.createRadialGradient(
        W * 0.5,
        H * 0.5,
        W * 0.34,
        W * 0.5,
        H * 0.5,
        W * 0.72
      );
      vig.addColorStop(0, 'rgba(28, 20, 14, 0)');
      vig.addColorStop(1, 'rgba(28, 20, 14, 0.26)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, W, H);

      // 9. Subtitles inside video frame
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
    [showSubtitles]
  );

  useEffect(() => {
    if (!assetsReady || isExporting) return;

    if (isPlaying) {
      const currentShot = getShotAtTime(timeRef.current);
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
        if (nextTime >= TOTAL_DURATION) {
          nextTime = TOTAL_DURATION;
          timeRef.current = nextTime;
          setCurrentTime(nextTime);
          setIsPlaying(false);
          stopAmbientSound();
        } else {
          timeRef.current = nextTime;
          setCurrentTime(nextTime);
          const shotNow = getShotAtTime(nextTime);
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
  }, [isPlaying, isExporting, assetsReady, drawFrame, speakShot, stopAmbientSound]);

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
      if (timeRef.current >= TOTAL_DURATION - 0.1) {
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

  const handleJumpToShot = (shot: CameraShot) => {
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
      const shot = getShotAtTime(val);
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
        a.download = 'campamento-nomada-u3-escena1.webm';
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
        const clamped = Math.min(TOTAL_DURATION, elapsed);
        timeRef.current = clamped;
        setCurrentTime(clamped);
        drawFrame(clamped, elapsed, true);
        if (elapsed < TOTAL_DURATION) {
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
            aria-label="Reproducir video narrado del campamento nómada"
            className="absolute inset-0 flex items-center justify-center bg-stone-950/15 hover:bg-stone-950/25 transition-colors group"
          >
            <span className="inline-flex items-center gap-2.5 px-5 py-3 rounded-full bg-amber-700 group-hover:bg-amber-600 text-white text-sm font-bold shadow-xl transition-transform group-hover:scale-105">
              <Play className="w-5 h-5 fill-current" />
              <span>
                {currentTime > 0 && currentTime < TOTAL_DURATION
                  ? 'Continuar video narrado'
                  : 'Reproducir video narrado'}
              </span>
            </span>
          </button>
        )}

        {isExporting && (
          <div className="absolute inset-0 flex items-center justify-center bg-stone-950/55">
            <div className="px-4 py-2.5 rounded-xl bg-stone-900 border border-amber-500/40 text-xs font-semibold text-amber-100">
              Grabando video WebM ({Math.round((currentTime / TOTAL_DURATION) * 100)}%)...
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
            max={TOTAL_DURATION}
            step={0.1}
            value={currentTime}
            onChange={handleScrub}
            disabled={isExporting}
            aria-label="Línea de tiempo del video"
            className="w-full accent-amber-500 cursor-pointer"
          />

          <span className="font-mono text-[11px] text-stone-300 tabular-nums whitespace-nowrap shrink-0">
            {formatTime(currentTime)} / {formatTime(TOTAL_DURATION)}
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
          {CAMERA_SHOTS.map((shot) => {
            const active = shot.id === activeShot.id;
            const thumb = shotThumbUrls[shot.id] || (shot.id === 0 ? BASE_STAGE_SRC : imageSrc);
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
