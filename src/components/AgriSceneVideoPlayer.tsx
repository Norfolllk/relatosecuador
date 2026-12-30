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
} from './nomadAnimationActors';
import { drawUnit3ShotPanel, loadSceneShotMedia } from '../utils/sceneShotImages';
import { getSharedSpriteBank } from '../utils/animatedShotActors';

export type AgriAnimatedSceneId = 'u3-agri-2' | 'u3-agri-3' | 'u3-agri-4' | 'u3-agri-5';

interface AgriSceneVideoPlayerProps {
  sceneId: AgriAnimatedSceneId;
  fallbackImageSrc: string;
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

interface SceneVideoConfig {
  stageSrc: string;
  downloadName: string;
  duration: number;
  shots: CameraShot[];
}

const SHEET_A_SRC = '/src/assets/images/u3_agri_personajes_a_1797502781214.jpg';
const SHEET_B_SRC = '/src/assets/images/u3_agri_personajes_b_1797502781698.jpg';

const SCENE_CONFIGS: Record<AgriAnimatedSceneId, SceneVideoConfig> = {
  'u3-agri-2': {
    stageSrc: '/src/assets/images/u3_agri2_escenario_base_1797502777291.jpg',
    downloadName: 'semillas-doradas-u3-escena2.webm',
    duration: 28.0,
    shots: [
      {
        id: 0,
        label: 'Plano 1 · Descubrir las semillas',
        startSec: 0,
        endSec: 7.0,
        fromScale: 1.01,
        toScale: 1.05,
        fromX: 0.50,
        toX: 0.48,
        fromY: 0.50,
        toY: 0.51,
        narration:
          '¡Fueron las mujeres recolectoras quienes notaron que cada semilla caída en tierra húmeda hacía brotar una nueva planta!',
      },
      {
        id: 1,
        label: 'Plano 2 · Observar los brotes',
        startSec: 7.0,
        endSec: 14.5,
        fromScale: 1.05,
        toScale: 1.07,
        fromX: 0.48,
        toX: 0.50,
        fromY: 0.51,
        toY: 0.51,
        narration:
          'Mientras recogían frutos y tubérculos cada día, las mujeres observaron pacientemente el ciclo vital de las plantas.',
      },
      {
        id: 2,
        label: 'Plano 3 · Sembrar y cosechar',
        startSec: 14.5,
        endSec: 21.5,
        fromScale: 1.07,
        toScale: 1.05,
        fromX: 0.50,
        toX: 0.52,
        fromY: 0.51,
        toY: 0.50,
        narration:
          'Guardaron semillas, las enterraron en tierra húmeda y las cuidaron hasta cosecharlas.',
      },
      {
        id: 3,
        label: 'Plano 4 · Animales domesticados',
        startSec: 21.5,
        endSec: 28.0,
        fromScale: 1.05,
        toScale: 1.01,
        fromX: 0.52,
        toX: 0.50,
        fromY: 0.50,
        toY: 0.50,
        narration:
          'Poco después aprendieron a domesticar animales para tener carne, leche y ayuda segura sin enfrentar tantos peligros al cazar.',
      },
    ],
  },
  'u3-agri-3': {
    stageSrc: '/src/assets/images/u3_agri3_escenario_base_1797502776279.jpg',
    downloadName: 'maiz-ceramica-u3-escena3.webm',
    duration: 29.0,
    shots: [
      {
        id: 0,
        label: 'Plano 1 · El rey maíz',
        startSec: 0,
        endSec: 7.0,
        fromScale: 1.01,
        toScale: 1.05,
        fromX: 0.50,
        toX: 0.52,
        fromY: 0.50,
        toY: 0.51,
        narration:
          'El maíz empezó siendo una plantita pequeña; con siglos de cuidado indígena se volvió el alimento rey de América.',
      },
      {
        id: 1,
        label: 'Plano 2 · Cultivos para la aldea',
        startSec: 7.0,
        endSec: 14.5,
        fromScale: 1.05,
        toScale: 1.07,
        fromX: 0.52,
        toX: 0.50,
        fromY: 0.51,
        toY: 0.51,
        narration:
          'Los pueblos antiguos probaron cientos de plantas silvestres para distinguir las curativas de las alimenticias. La estrella fue el maíz (Zea mays), cuyos granos crecieron hasta alimentar aldeas enteras.',
      },
      {
        id: 2,
        label: 'Plano 3 · Fuego, olla y metate',
        startSec: 14.5,
        endSec: 22.0,
        fromScale: 1.07,
        toScale: 1.05,
        fromX: 0.50,
        toX: 0.47,
        fromY: 0.51,
        toY: 0.51,
        narration:
          'Con las cosechas llegaron la cerámica para cocinar granos y mejores herramientas de piedra.',
      },
      {
        id: 3,
        label: 'Plano 4 · Trueque en la plaza',
        startSec: 22.0,
        endSec: 29.0,
        fromScale: 1.05,
        toScale: 1.01,
        fromX: 0.47,
        toX: 0.50,
        fromY: 0.51,
        toY: 0.50,
        narration:
          'También impulsaron el intercambio de productos sobrantes entre familias y aldeas vecinas.',
      },
    ],
  },
  'u3-agri-4': {
    stageSrc: '/src/assets/images/u3_agri4_escenario_base_1797502775672.jpg',
    downloadName: 'conuco-milpa-u3-escena4.webm',
    duration: 28.0,
    shots: [
      {
        id: 0,
        label: 'Plano 1 · Dos sistemas de cultivo',
        startSec: 0,
        endSec: 6.5,
        fromScale: 1.01,
        toScale: 1.05,
        fromX: 0.50,
        toX: 0.48,
        fromY: 0.50,
        toY: 0.50,
        narration:
          'En la selva dejaban los árboles para cuidar el suelo, mientras en los grandes campos de maíz dejaban descansar la tierra.',
      },
      {
        id: 1,
        label: 'Plano 2 · Conuco en la selva',
        startSec: 6.5,
        endSec: 14.0,
        fromScale: 1.05,
        toScale: 1.07,
        fromX: 0.48,
        toX: 0.47,
        fromY: 0.50,
        toY: 0.51,
        narration:
          'Cada paisaje exigía un sistema distinto. En el trópico húmedo inventaron el conuco.',
      },
      {
        id: 2,
        label: 'Plano 3 · Hojas que nutren',
        startSec: 14.0,
        endSec: 21.0,
        fromScale: 1.07,
        toScale: 1.05,
        fromX: 0.47,
        toX: 0.50,
        fromY: 0.51,
        toY: 0.50,
        narration:
          'Sembraban yuca, camote, fréjol y papaya entre los árboles para que las hojas caídas nutran el suelo.',
      },
      {
        id: 3,
        label: 'Plano 4 · La milpa en los valles',
        startSec: 21.0,
        endSec: 28.0,
        fromScale: 1.05,
        toScale: 1.01,
        fromX: 0.50,
        toX: 0.52,
        fromY: 0.50,
        toY: 0.50,
        narration:
          'En terrenos amplios crearon la milpa: grandes cultivos de maíz que rotaban y dejaban descansar la tierra tras cada cosecha.',
      },
    ],
  },
  'u3-agri-5': {
    stageSrc: '/src/assets/images/u3_agri5_escenario_base_1797502779356.jpg',
    downloadName: 'camellones-guayas-u3-escena5.webm',
    duration: 29.0,
    shots: [
      {
        id: 0,
        label: 'Plano 1 · Agua y tierra fértil',
        startSec: 0,
        endSec: 6.5,
        fromScale: 1.01,
        toScale: 1.05,
        fromX: 0.50,
        toX: 0.48,
        fromY: 0.50,
        toY: 0.50,
        narration:
          '¡Mira estos canales de agua! En zonas que se inundaban levantaban camas de tierra y en las montañas tallaban gradas verdes.',
      },
      {
        id: 1,
        label: 'Plano 2 · Canales camellones',
        startSec: 6.5,
        endSec: 14.5,
        fromScale: 1.05,
        toScale: 1.07,
        fromX: 0.48,
        toX: 0.50,
        fromY: 0.50,
        toY: 0.51,
        narration:
          'Para evitar inundaciones en la cuenca del río Guayas y la Sierra, construyeron canales camellones: elevaban la tierra de cultivo rodeada de agua que conservaba la humedad y criaba peces.',
      },
      {
        id: 2,
        label: 'Plano 3 · Siembra en familia',
        startSec: 14.5,
        endSec: 22.5,
        fromScale: 1.07,
        toScale: 1.05,
        fromX: 0.50,
        toX: 0.53,
        fromY: 0.51,
        toY: 0.51,
        narration:
          'En las laderas empinadas de los Andes tallaron terrazas escalonadas que frenaban derrumbes y aprovechaban la garúa.',
      },
      {
        id: 3,
        label: 'Plano 4 · Continente productor',
        startSec: 22.5,
        endSec: 29.0,
        fromScale: 1.05,
        toScale: 1.01,
        fromX: 0.53,
        toX: 0.50,
        fromY: 0.51,
        toY: 0.50,
        narration: '¡Así nació un continente productor!',
      },
    ],
  },
};

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp01(t);
}

function easeInOutSine(t: number): number {
  return -(Math.cos(Math.PI * clamp01(t)) - 1) / 2;
}

function getShotAtTime(shots: CameraShot[], sec: number): CameraShot {
  for (const shot of shots) {
    if (sec >= shot.startSec && sec < shot.endSec) {
      return shot;
    }
  }
  return shots[shots.length - 1];
}

function drawGrowingSprout(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  growth: number,
  scale: number,
  swayPhase: number
) {
  if (growth <= 0.02) return;
  const g = clamp01(growth);
  const h = (6 + g * 28) * scale;
  const sway = Math.sin(swayPhase) * 2.5 * g * scale;

  ctx.save();
  ctx.strokeStyle = '#2B1D13';
  ctx.lineWidth = Math.max(0.9, 1.3 * scale);
  ctx.lineCap = 'round';

  // Stem
  ctx.beginPath();
  ctx.moveTo(px, py);
  ctx.quadraticCurveTo(px + sway * 0.4, py - h * 0.5, px + sway, py - h);
  ctx.stroke();

  // Two unfurling watercolor leaves
  const leafW = (4 + g * 8) * scale;
  const leafH = (2 + g * 3.5) * scale;
  ctx.fillStyle = '#7AA148';

  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(
      px + sway + dir * leafW * 0.65,
      py - h + leafH * 0.4,
      leafW,
      leafH,
      dir * -0.45,
      0,
      Math.PI * 2
    );
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

export const AgriSceneVideoPlayer: React.FC<AgriSceneVideoPlayerProps> = ({
  sceneId,
  fallbackImageSrc,
  caption,
  onAudioStart,
}) => {
  const config = SCENE_CONFIGS[sceneId];
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bgImgRef = useRef<HTMLImageElement | null>(null);
  const spriteBankRef = useRef<NomadSpriteBank | null>(null);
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
  const shotImgsRef = useRef<(HTMLImageElement | null)[]>([]);
  const sharedBankRef = useRef<NomadSpriteBank | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [showSubtitles, setShowSubtitles] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [isExporting, setIsExporting] = useState(false);

  const activeShot = getShotAtTime(config.shots, currentTime);

  // Reset playback state cleanly whenever scene switches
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

    const needsSheetA = sceneId === 'u3-agri-2' || sceneId === 'u3-agri-3';
    const sheetSrc = needsSheetA ? SHEET_A_SRC : SHEET_B_SRC;
    const sheetCells = needsSheetA ? AGRI_SHEET_A_CELLS : AGRI_SHEET_B_CELLS;

    void Promise.all([loadImg(config.stageSrc, fallbackImageSrc), loadImg(sheetSrc)])
      .then(([bgImg, sheetImg]) => {
        if (cancelled) return;
        bgImgRef.current = bgImg;
        spriteBankRef.current = extractSpritesFromSheet(sheetImg, sheetCells);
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

    void getSharedSpriteBank().then((bank) => {
      if (!cancelled) sharedBankRef.current = bank;
    });

    return () => {
      cancelled = true;
      bgImgRef.current = null;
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
      filter.frequency.value = 540;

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
        isMuted ? 0 : 0.075,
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
      ctx.drawImage(img, offsetX, offsetY, drawW, drawH);

      const actors: SpriteActorPose[] = [];

      // ================== SCENE 2: LAS MUJERES OBSERVAN LAS SEMILLAS ==================
      if (sceneId === 'u3-agri-2') {
        // Flowing river water ribbons on the right
        ctx.save();
        ctx.lineCap = 'round';
        for (let r = 0; r < 14; r++) {
          const flow = (lifeSec * 0.25 + r / 14) % 1;
          const [rx, ry] = toPx(0.45 + flow * 0.46, 0.38 + flow * 0.54);
          const len = (10 + flow * 18) * scale;
          ctx.strokeStyle = `rgba(255, 253, 245, ${(Math.sin(flow * Math.PI) * 0.42).toFixed(2)})`;
          ctx.lineWidth = (1.1 + flow * 1.1) * scale;
          ctx.beginPath();
          ctx.moveTo(rx - len * 0.4, ry - len * 0.15);
          ctx.lineTo(rx + len * 0.6, ry + len * 0.2);
          ctx.stroke();
        }
        ctx.restore();

        // Falling golden seeds onto soil beds during sowing acts
        if (simSec > 3.5 && simSec < 20.5) {
          for (let sd = 0; sd < 7; sd++) {
            const p = (lifeSec * 0.75 + sd * 0.14) % 1;
            const [sx, sy] = toPx(0.42 + (sd % 4) * 0.04, 0.68 + p * 0.13);
            ctx.fillStyle = `rgba(217, 170, 74, ${((1 - p) * 0.9).toFixed(2)})`;
            ctx.beginPath();
            ctx.ellipse(sx, sy, 2.2 * scale, 1.4 * scale, p * 2, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // Animated green shoots sprouting upward out of the tilled earth mounds!
        const sproutProg = clamp01((simSec - 4.0) / 14.0);
        const sproutSpots: [number, number][] = [
          [0.37, 0.88],
          [0.43, 0.85],
          [0.49, 0.87],
          [0.54, 0.83],
          [0.58, 0.78],
          [0.63, 0.76],
          [0.67, 0.79],
        ];
        sproutSpots.forEach(([su, sv], idx) => {
          const [px, py] = toPx(su, sv);
          drawGrowingSprout(
            ctx,
            px,
            py,
            sproutProg * 1.2 - idx * 0.07,
            scale,
            lifeSec * 2.4 + idx
          );
        });

        // Actor 1: Woman walking in from riverbank bushes -> kneeling & pointing at sprouting seeds
        if (simSec < 4.5) {
          const p = easeInOutSine(simSec / 4.5);
          actors.push({
            sprite: 's2_walk_woman',
            u: lerp(0.14, 0.30, p),
            v: lerp(0.75, 0.79, p),
            facing: 1,
            heightScale: lerp(0.32, 0.36, p),
            walkPhase: simSec * 6.0,
          });
        } else {
          const nod = Math.sin((simSec - 4.5) * 2.2);
          actors.push({
            sprite: 's2_point_woman',
            u: 0.30,
            v: 0.79,
            facing: 1,
            heightScale: 0.32,
            actionBend: 0.08 * nod,
          });
        }

        // Actor 2: Center seed-planting woman leaning & sowing seeds into dark soil
        const plantCycle = Math.sin(simSec * 2.6);
        actors.push({
          sprite: 's2_plant_woman',
          u: 0.51,
          v: 0.76,
          facing: 1,
          heightScale: 0.31,
          actionBend: 0.14 * plantCycle,
          actionThrust: 0.1 * plantCycle,
        });

        // Actor 3: Right woman holding seed basket walking & tending edge
        if (simSec < 12.0) {
          actors.push({
            sprite: 's2_point_woman',
            u: 0.68,
            v: 0.79,
            facing: -1,
            heightScale: 0.31,
            actionBend: 0.06 * Math.sin(simSec * 2.0 + 1),
          });
        } else {
          const walkBack = easeInOutSine((simSec - 12.0) / 8.0);
          actors.push({
            sprite: 's2_walk_woman',
            u: lerp(0.68, 0.60, Math.sin(walkBack * Math.PI)),
            v: 0.78,
            facing: walkBack < 0.5 ? -1 : 1,
            heightScale: 0.35,
            walkPhase: (simSec - 12.0) * 5.2,
          });
        }

        // Domesticated Andean llamas walking calmly into the valley clearing (prominent in Act 4!)
        const llamaP = easeInOutSine(clamp01((simSec - 16.5) / 10.5));
        actors.push({
          sprite: 's2_llama',
          u: lerp(0.11, 0.31, llamaP),
          v: lerp(0.59, 0.62, llamaP),
          facing: 1,
          heightScale: lerp(0.16, 0.18, llamaP),
          walkPhase: simSec > 16.5 && simSec < 26.8 ? simSec * 5.0 : undefined,
          alpha: simSec > 15.5 ? clamp01((simSec - 15.5) / 1.2) : 0.75,
        });
        actors.push({
          sprite: 's2_llama',
          u: lerp(0.06, 0.22, llamaP),
          v: lerp(0.61, 0.64, llamaP),
          facing: 1,
          heightScale: lerp(0.145, 0.165, llamaP),
          walkPhase: simSec > 16.5 && simSec < 26.8 ? simSec * 5.0 + 1.2 : undefined,
          alpha: simSec > 16.5 ? clamp01((simSec - 16.5) / 1.2) : 0,
        });
      }

      // ================== SCENE 3: MAÍZ Y CERÁMICA EN LA ALDEA ==================
      else if (sceneId === 'u3-agri-3') {
        // Distant Andean volcano smoke plume drifting calmly
        for (let vs = 0; vs < 8; vs++) {
          const vp = (lifeSec * 0.12 + vs / 8) % 1;
          const [vx, vy] = toPx(0.64 + vp * 0.09, 0.09 - vp * 0.08);
          const rad = (10 + vp * 26) * scale;
          const va = Math.sin(vp * Math.PI) * 0.26;
          const g = ctx.createRadialGradient(vx, vy, 2, vx, vy, rad);
          g.addColorStop(0, `rgba(246, 241, 232, ${va.toFixed(2)})`);
          g.addColorStop(1, 'rgba(246, 241, 232, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(vx, vy, rad, 0, Math.PI * 2);
          ctx.fill();
        }

        // Roaring crackling flames under the clay cooking pot + steam clouds rising!
        const [fireX, fireY] = toPx(0.287, 0.742);
        drawAnimatedCampfire(ctx, fireX, fireY, scale * 0.78, lifeSec, 0.95);

        const [potX, potY] = toPx(0.288, 0.56);
        for (let st = 0; st < 10; st++) {
          const sp = (lifeSec * 0.22 + st / 10) % 1;
          const sx = potX + Math.sin(lifeSec * 2.1 + st) * 10 * scale;
          const sy = potY - sp * 95 * scale;
          const rad = (10 + sp * 24) * scale;
          const sa = Math.sin(sp * Math.PI) * 0.3;
          const smGrad = ctx.createRadialGradient(sx, sy, 2, sx, sy, rad);
          smGrad.addColorStop(0, `rgba(255, 252, 245, ${sa.toFixed(2)})`);
          smGrad.addColorStop(1, 'rgba(255, 252, 245, 0)');
          ctx.fillStyle = smGrad;
          ctx.beginPath();
          ctx.arc(sx, sy, rad, 0, Math.PI * 2);
          ctx.fill();
        }

        // Actor 1: Woman grinding golden maize on stone metate
        const grind = Math.sin(simSec * 4.4);
        actors.push({
          sprite: 's3_metate_woman',
          u: 0.148,
          v: 0.895,
          facing: 1,
          heightScale: 0.31,
          actionBend: 0.18 * grind,
          actionThrust: 0.14 * grind,
        });

        // Actor 2: Woman standing stirring the boiling ceramic cooking pot
        const stir = Math.sin(simSec * 3.1);
        actors.push({
          sprite: 's3_cook_woman',
          u: 0.215,
          v: 0.745,
          facing: 1,
          heightScale: 0.32,
          actionBend: 0.08 * stir,
          actionThrust: 0.12 * stir,
          fireGlow: 0.65,
        });

        // Actor 3: Farmer walking from maize fields carrying golden corn basket to barter
        const carryP = easeInOutSine(clamp01(simSec / 22.0));
        actors.push({
          sprite: 's3_carry_man',
          u: lerp(0.41, 0.63, carryP),
          v: lerp(0.81, 0.79, Math.sin(carryP * Math.PI)),
          facing: 1,
          heightScale: 0.35,
          walkPhase: simSec < 21.8 ? simSec * 5.8 : undefined,
        });

        // Actor 4: Indigenous woman holding decorated ceramic jar meeting farmer in plaza
        const jarWalk = easeInOutSine(clamp01((simSec - 12.0) / 11.0));
        actors.push({
          sprite: 's3_jar_woman',
          u: lerp(0.80, 0.71, jarWalk),
          v: 0.79,
          facing: -1,
          heightScale: 0.33,
          walkPhase: simSec > 12.0 && simSec < 23.0 ? simSec * 5.4 : undefined,
          actionBend: simSec >= 23.0 ? 0.06 * Math.sin(simSec * 3) : 0,
        });

        // Distant plaza villager carrying corn near far thatched adobe huts
        const bgP = (simSec * 0.045) % 1;
        actors.push({
          sprite: 's3_carry_man',
          u: lerp(0.79, 0.62, bgP),
          v: 0.56,
          facing: -1,
          heightScale: 0.14,
          walkPhase: simSec * 6.5,
          alpha: Math.sin(bgP * Math.PI),
        });
      }

      // ================== SCENE 4: CONUCO EN LA SELVA Y MILPA ==================
      else if (sceneId === 'u3-agri-4') {
        // Falling rainforest leaves fertilizing the tropical conuco soil!
        for (let lf = 0; lf < 10; lf++) {
          const lp = (lifeSec * 0.11 + lf * 0.1) % 1;
          const [lx, ly] = toPx(
            0.08 + lf * 0.036 + Math.sin(lifeSec * 1.9 + lf) * 0.025,
            0.18 + lp * 0.66
          );
          const lAlpha = Math.sin(lp * Math.PI) * 0.78;
          ctx.save();
          ctx.translate(lx, ly);
          ctx.rotate(lifeSec * 2.2 + lf);
          ctx.fillStyle =
            lf % 2 === 0
              ? `rgba(112, 146, 56, ${lAlpha.toFixed(2)})`
              : `rgba(182, 128, 48, ${lAlpha.toFixed(2)})`;
          ctx.beginPath();
          ctx.ellipse(0, 0, 4.5 * scale, 2.2 * scale, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Butterflies over sweet potato & papaya beds
        for (let bf = 0; bf < 3; bf++) {
          const [bx, by] = toPx(
            0.18 + bf * 0.16 + Math.sin(lifeSec * 1.5 + bf) * 0.04,
            0.64 + Math.cos(lifeSec * 1.8 + bf * 2) * 0.05
          );
          const wing = Math.abs(Math.sin(lifeSec * 13 + bf)) * 4.5 * scale;
          ctx.fillStyle = 'rgba(245, 158, 11, 0.85)';
          ctx.beginPath();
          ctx.ellipse(bx - 1.5 * scale, by, wing, 2.6 * scale, -0.3, 0, Math.PI * 2);
          ctx.ellipse(bx + 1.5 * scale, by, wing, 2.6 * scale, 0.3, 0, Math.PI * 2);
          ctx.fill();
        }

        // Actor 1: Woman farmer walking with digging stick along the conuco forest path
        const walkStickP = easeInOutSine(clamp01(simSec / 16.0));
        actors.push({
          sprite: 's4_walk_stick',
          u: lerp(0.18, 0.28, walkStickP),
          v: lerp(0.55, 0.77, walkStickP),
          facing: 1,
          heightScale: lerp(0.14, 0.24, walkStickP),
          walkPhase: simSec < 16.0 ? simSec * 5.8 : undefined,
          actionBend: simSec >= 16.0 ? 0.08 * Math.sin(simSec * 2.5) : 0,
        });

        // Actor 2: Woman kneeling digging yuca & sweet potatoes in the conuco center bed
        const dig = Math.sin(simSec * 3.2);
        actors.push({
          sprite: 's4_yuca_woman',
          u: 0.44,
          v: 0.82,
          facing: 1,
          heightScale: 0.20,
          actionBend: 0.16 * dig,
          actionThrust: 0.14 * dig,
        });

        // Actor 3: Woman carrying woven basket of yuca & papayas toward the thatched hut
        const basketP = easeInOutSine(clamp01((simSec - 8.0) / 14.0));
        actors.push({
          sprite: 's4_walk_basket',
          u: lerp(0.39, 0.18, basketP),
          v: lerp(0.75, 0.56, basketP),
          facing: -1,
          heightScale: lerp(0.22, 0.14, basketP),
          walkPhase: simSec > 8.0 && simSec < 22.0 ? simSec * 5.8 : undefined,
        });

        // Actor 4: Farmer working the sunlit milpa maize rows with his wooden hoe!
        const hoeCycle = Math.sin(simSec * 3.8);
        const milpaStep = clamp01((simSec - 17.0) / 10.0);
        actors.push({
          sprite: 's4_hoe_man',
          u: lerp(0.81, 0.70, milpaStep),
          v: lerp(0.73, 0.67, milpaStep),
          facing: 1,
          heightScale: lerp(0.23, 0.20, milpaStep),
          walkPhase: simSec > 17.0 ? simSec * 3.2 : undefined,
          actionBend: 0.2 * hoeCycle,
          actionThrust: 0.18 * hoeCycle,
        });
      }

      // ================== SCENE 5: CAMELLONES EN EL GUAYAS ==================
      else if (sceneId === 'u3-agri-5') {
        // Flowing water current streaks & swimming fish inside the camellones canals!
        ctx.save();
        ctx.lineCap = 'round';
        for (let r = 0; r < 14; r++) {
          const flow = (lifeSec * 0.22 + r / 14) % 1;
          const [rx, ry] = toPx(0.08 + flow * 0.62, 0.52 + (r % 2) * 0.18 + flow * 0.18);
          const len = (10 + flow * 18) * scale;
          ctx.strokeStyle = `rgba(255, 253, 245, ${(Math.sin(flow * Math.PI) * 0.42).toFixed(2)})`;
          ctx.lineWidth = (1.1 + flow * 1.0) * scale;
          ctx.beginPath();
          ctx.moveTo(rx - len * 0.4, ry);
          ctx.lineTo(rx + len * 0.6, ry - len * 0.18);
          ctx.stroke();
        }
        ctx.restore();

        // Swimming fish inside the fertile irrigation canals!
        for (let f = 0; f < 3; f++) {
          const fProg = (lifeSec * 0.15 + f * 0.34) % 1;
          const [fx, fy] = toPx(0.16 + fProg * 0.42, 0.77 - fProg * 0.24 + f * 0.04);
          const fa = Math.sin(fProg * Math.PI) * 0.7;
          ctx.save();
          ctx.translate(fx, fy);
          ctx.rotate(-0.42);
          ctx.scale(scale, scale);
          ctx.fillStyle = `rgba(42, 78, 86, ${fa.toFixed(2)})`;
          ctx.beginPath();
          ctx.ellipse(0, 0, 7, 2.6, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(-5, 0);
          ctx.lineTo(-11, -3.5 + Math.sin(lifeSec * 14) * 1.8);
          ctx.lineTo(-11, 3.5 + Math.sin(lifeSec * 14) * 1.8);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }

        // Animated wooden canoe gliding across the main upper canal with paddler!
        const canoeP = easeInOutSine(clamp01(simSec / 26.0));
        const cu = lerp(0.25, 0.56, canoeP);
        const cv = lerp(0.455, 0.435, canoeP);
        const [cx, cy] = toPx(cu, cv);
        ctx.save();
        ctx.fillStyle = '#8C6239';
        ctx.strokeStyle = '#2B1D13';
        ctx.lineWidth = 1.4 * scale;
        ctx.beginPath();
        ctx.moveTo(cx - 32 * scale, cy - 3 * scale);
        ctx.quadraticCurveTo(cx, cy + 9 * scale, cx + 34 * scale, cy - 3 * scale);
        ctx.quadraticCurveTo(cx, cy + 2 * scale, cx - 32 * scale, cy - 3 * scale);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Water wake ripples trailing canoe
        ctx.strokeStyle = 'rgba(255, 253, 245, 0.55)';
        ctx.lineWidth = 1.2 * scale;
        ctx.beginPath();
        ctx.moveTo(cx - 34 * scale, cy + 1 * scale);
        ctx.lineTo(cx - 56 * scale, cy + 5 * scale);
        ctx.stroke();
        ctx.restore();

        // Paddler riding the animated canoe
        actors.push({
          sprite: 's5_paddler',
          u: cu + 0.005,
          v: cv + 0.002,
          facing: 1,
          heightScale: 0.14,
          actionBend: 0.16 * Math.sin(lifeSec * 3.1),
          actionThrust: 0.12 * Math.sin(lifeSec * 3.1),
        });

        // Boy kneeling digging mound around young maize shoot
        const trowelDig = Math.sin(simSec * 3.5);
        actors.push({
          sprite: 's5_boy_trowel',
          u: 0.585,
          v: 0.85,
          facing: 1,
          heightScale: 0.25,
          actionBend: 0.18 * trowelDig,
          actionThrust: 0.14 * trowelDig,
        });

        // Mother with baby in striped back-sling kneeling planting & firming soil around maize
        const plantMotion = Math.sin(simSec * 2.7);
        actors.push({
          sprite: 's5_mother_baby',
          u: 0.745,
          v: 0.86,
          facing: 1,
          heightScale: 0.35,
          actionBend: 0.12 * plantMotion,
          actionThrust: 0.08 * plantMotion,
        });

        // Villager walking along the raised right bank carrying freshly harvested maize
        const walkMaizeP = easeInOutSine(clamp01((simSec - 6.0) / 20.0));
        actors.push({
          sprite: 's5_walk_maize',
          u: lerp(0.77, 0.53, walkMaizeP),
          v: lerp(0.56, 0.71, walkMaizeP),
          facing: -1,
          heightScale: lerp(0.14, 0.21, walkMaizeP),
          walkPhase: simSec > 6.0 && simSec < 26.0 ? simSec * 5.6 : undefined,
        });
      }

      // Depth-sort all scene actors from farthest back (smallest v) to foreground (largest v)
      actors.sort((a, b) => a.v - b.v);
      for (const actor of actors) {
        const [ax, ay] = toPx(actor.u, actor.v);
        drawIllustratedPuppet(ctx, bank, ax, ay, drawH, actor, lifeSec);
      }

      ctx.restore();

      // Secondary shots (Plano 2–4) crossfade to dedicated animated scenes with zero zoom
      if (shot.id > 0) {
        const shotImg = shotImgsRef.current[shot.id];
        if (shotImg) {
          const timeInShot = cameraSec - shot.startSec;
          const fadeDur = 0.45;
          const fadeIn = timeInShot >= 0 && timeInShot < fadeDur ? easeInOutSine(timeInShot / fadeDur) : 1;
          const prevShot = shot.id > 1 ? config.shots[shot.id - 1] : null;
          const prevImg = prevShot ? shotImgsRef.current[prevShot.id] : null;
          const activeBank = sharedBankRef.current ?? bank;
          if (fadeIn < 1 && prevImg && prevShot) {
            drawUnit3ShotPanel(
              ctx, prevImg, W, H, 1, 0.5, 0.5, 1, lifeSec, 'highlands',
              sceneId, prevShot.id, activeBank, simSec, `${prevShot.label} ${prevShot.narration}`
            );
          }
          drawUnit3ShotPanel(
            ctx, shotImg, W, H, 1, 0.5, 0.5, fadeIn, lifeSec, 'highlands',
            sceneId, shot.id, activeBank, simSec, `${shot.label} ${shot.narration}`
          );
        }
      }

      // Subtle warm cinema vignette
      const vig = ctx.createRadialGradient(
        W * 0.5,
        H * 0.5,
        W * 0.34,
        W * 0.5,
        H * 0.5,
        W * 0.72
      );
      vig.addColorStop(0, 'rgba(28, 20, 14, 0)');
      vig.addColorStop(1, 'rgba(28, 20, 14, 0.24)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, W, H);

      // Subtitles inside video frame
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
