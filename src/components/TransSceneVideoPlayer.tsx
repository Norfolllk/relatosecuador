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
} from './nomadAnimationActors';
import { drawUnit3ShotPanel, loadSceneShotMedia } from '../utils/sceneShotImages';
import { getSharedSpriteBank } from '../utils/animatedShotActors';

export type TransAnimatedSceneId =
  | 'u3-trans-1'
  | 'u3-trans-2'
  | 'u3-trans-3'
  | 'u3-trans-4'
  | 'u3-trans-5';

interface TransSceneVideoPlayerProps {
  sceneId: TransAnimatedSceneId;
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

const TRANS_SHEET_SRC = '/src/assets/images/u3_trans_personajes_hoja_1797503114127.jpg';
const AGRI_SHEET_A_SRC = '/src/assets/images/u3_agri_personajes_a_1797502781214.jpg';
const AGRI_SHEET_B_SRC = '/src/assets/images/u3_agri_personajes_b_1797502781698.jpg';

const SCENE_CONFIGS: Record<TransAnimatedSceneId, SceneVideoConfig> = {
  'u3-trans-1': {
    stageSrc: '/src/assets/images/u3_trans1_escenario_base_1797503107238.jpg',
    downloadName: 'primeros-pueblos-u3-trans1.webm',
    duration: 28.0,
    shots: [
      {
        id: 0,
        label: 'Plano 1 · Regreso al río',
        startSec: 0,
        endSec: 7.0,
        fromScale: 1.01,
        toScale: 1.05,
        fromX: 0.50,
        toX: 0.48,
        fromY: 0.50,
        toY: 0.51,
        narration:
          'Cuando volvieron a antiguos campamentos junto al río, ¡vieron crecer nuevas plantas justo donde habían dejado semillas!',
      },
      {
        id: 1,
        label: 'Plano 2 · De nómadas a aldeas',
        startSec: 7.0,
        endSec: 14.0,
        fromScale: 1.05,
        toScale: 1.07,
        fromX: 0.48,
        toX: 0.51,
        fromY: 0.51,
        toY: 0.51,
        narration:
          'En Ecuador, los grupos migraban cada vez que se agotaban los alimentos de un sitio.',
      },
      {
        id: 2,
        label: 'Plano 3 · Semillas que germinan',
        startSec: 14.0,
        endSec: 21.5,
        fromScale: 1.07,
        toScale: 1.05,
        fromX: 0.51,
        toX: 0.53,
        fromY: 0.51,
        toY: 0.51,
        narration:
          'Pero al volver después de meses a sus refugios cerca de ríos y lagunas, descubrieron matas nuevas naciendo de semillas desechadas.',
      },
      {
        id: 3,
        label: 'Plano 4 · Vivir junto al agua',
        startSec: 21.5,
        endSec: 28.0,
        fromScale: 1.05,
        toScale: 1.01,
        fromX: 0.53,
        toX: 0.50,
        fromY: 0.51,
        toY: 0.50,
        narration:
          'Desde entonces prefirieron quedarse junto al agua dulce para beber, pescar y regar sus primeros cultivos.',
      },
    ],
  },
  'u3-trans-2': {
    stageSrc: '/src/assets/images/u3_trans2_escenario_base_1797503106856.jpg',
    downloadName: 'las-vegas-sumpa-u3-trans2.webm',
    duration: 29.0,
    shots: [
      {
        id: 0,
        label: 'Plano 1 · Costa de Santa Elena',
        startSec: 0,
        endSec: 7.0,
        fromScale: 1.01,
        toScale: 1.05,
        fromX: 0.50,
        toX: 0.48,
        fromY: 0.50,
        toY: 0.51,
        narration:
          'En la península de Santa Elena vivió una de las culturas más antiguas del Ecuador: ¡pescaban en el mar y daban sus primeros pasos agrícolas!',
      },
      {
        id: 1,
        label: 'Plano 2 · Cultura Las Vegas',
        startSec: 7.0,
        endSec: 14.5,
        fromScale: 1.05,
        toScale: 1.07,
        fromX: 0.48,
        toX: 0.49,
        fromY: 0.51,
        toY: 0.51,
        narration:
          'Hacia el año 9000 a. C. habitó en Santa Elena la cultura Las Vegas.',
      },
      {
        id: 2,
        label: 'Plano 3 · Pesca y cultivos tempranos',
        startSec: 14.5,
        endSec: 21.5,
        fromScale: 1.07,
        toScale: 1.05,
        fromX: 0.49,
        toX: 0.52,
        fromY: 0.51,
        toY: 0.50,
        narration:
          'Combinaban caza, pesca y una agricultura incipiente de calabazas y maíz temprano.',
      },
      {
        id: 3,
        label: 'Plano 4 · Los Amantes de Sumpa',
        startSec: 21.5,
        endSec: 29.0,
        fromScale: 1.05,
        toScale: 1.01,
        fromX: 0.52,
        toX: 0.50,
        fromY: 0.50,
        toY: 0.50,
        narration:
          'En sus sitios arqueológicos se hallaron numerosos entierros, entre ellos la famosa pareja abrazada conocida como los "Amantes de Sumpa", símbolo de afecto ancestral.',
      },
    ],
  },
  'u3-trans-3': {
    stageSrc: '/src/assets/images/u3_trans3_escenario_base_1797503108328.jpg',
    downloadName: 'valdivia-machalilla-chorrera-u3-trans3.webm',
    duration: 29.0,
    shots: [
      {
        id: 0,
        label: 'Plano 1 · Arte cerámico del litoral',
        startSec: 0,
        endSec: 6.5,
        fromScale: 1.01,
        toScale: 1.05,
        fromX: 0.50,
        toX: 0.48,
        fromY: 0.50,
        toY: 0.51,
        narration:
          '¡Estas tres culturas llenaron el litoral de figurillas femeninas, vasijas rojas y botellas ceremoniales de gran belleza!',
      },
      {
        id: 1,
        label: 'Plano 2 · Venus de Valdivia',
        startSec: 6.5,
        endSec: 14.0,
        fromScale: 1.05,
        toScale: 1.07,
        fromX: 0.48,
        toX: 0.47,
        fromY: 0.51,
        toY: 0.51,
        narration:
          'Hacia 3500 a. C. nació Valdivia, nuestra primera sociedad agrícola consolidada, célebre por las pequeñas venus de cerámica.',
      },
      {
        id: 2,
        label: 'Plano 3 · Cerámica roja Machalilla',
        startSec: 14.0,
        endSec: 21.0,
        fromScale: 1.07,
        toScale: 1.05,
        fromX: 0.47,
        toX: 0.51,
        fromY: 0.51,
        toY: 0.51,
        narration:
          'Luego brilló Machalilla (1800–1500 a. C.) en Manabí y Guayas con su cerámica roja característica.',
      },
      {
        id: 3,
        label: 'Plano 4 · Maestría Chorrera',
        startSec: 21.0,
        endSec: 29.0,
        fromScale: 1.05,
        toScale: 1.01,
        fromX: 0.51,
        toX: 0.50,
        fromY: 0.51,
        toY: 0.50,
        narration:
          'Más tarde Chorrera (1500 a. C.–500 d. C.) perfeccionó figuras y botellas silvadoras desde Los Ríos hasta Alausí en la Sierra.',
      },
    ],
  },
  'u3-trans-4': {
    stageSrc: '/src/assets/images/u3_trans4_escenario_base_1797503108432.jpg',
    downloadName: 'rebanos-intercambio-u3-trans4.webm',
    duration: 29.0,
    shots: [
      {
        id: 0,
        label: 'Plano 1 · Rebaños y aldeas',
        startSec: 0,
        endSec: 7.0,
        fromScale: 1.01,
        toScale: 1.05,
        fromX: 0.50,
        toX: 0.48,
        fromY: 0.50,
        toY: 0.50,
        narration:
          'Con el paso del tiempo, cultivar la tierra y criar animales permitió producir alimentos variados y cambiarlos con pueblos vecinos.',
      },
      {
        id: 1,
        label: 'Plano 2 · Cuidado de animales',
        startSec: 7.0,
        endSec: 15.0,
        fromScale: 1.05,
        toScale: 1.07,
        fromX: 0.48,
        toX: 0.47,
        fromY: 0.50,
        toY: 0.50,
        narration:
          'Las aldeas agrícolas aprendieron a cuidar rebaños y animales de corral (como con el tiempo ocurrieron con cabras, vacas y cerdos introducidos o especies locales como cuyes y camélidos), además de cultivar maíz y quinua.',
      },
      {
        id: 2,
        label: 'Plano 3 · Trueque pacífico',
        startSec: 15.0,
        endSec: 22.5,
        fromScale: 1.07,
        toScale: 1.05,
        fromX: 0.47,
        toX: 0.53,
        fromY: 0.50,
        toY: 0.51,
        narration:
          'Al tener productos distintos según el clima de cada valle, iniciaron rutas de intercambio pacífico entre comunidades.',
      },
      {
        id: 3,
        label: 'Plano 4 · Comunidad conectada',
        startSec: 22.5,
        endSec: 29.0,
        fromScale: 1.05,
        toScale: 1.01,
        fromX: 0.53,
        toX: 0.50,
        fromY: 0.51,
        toY: 0.50,
        narration:
          'El intercambio de granos, conchas Spondylus y artesanías unió aldeas de la Costa, Sierra y Amazonía.',
      },
    ],
  },
  'u3-trans-5': {
    stageSrc: '/src/assets/images/u3_trans5_escenario_base_1797503110875.jpg',
    downloadName: 'fosil-lucy-hadar-u3-trans5.webm',
    duration: 29.0,
    shots: [
      {
        id: 0,
        label: 'Plano 1 · Viaje a Etiopía (1974)',
        startSec: 0,
        endSec: 7.0,
        fromScale: 1.01,
        toScale: 1.05,
        fromX: 0.50,
        toX: 0.50,
        fromY: 0.50,
        toY: 0.51,
        narration:
          'Viajemos a Etiopía en 1974: allí encontraron el esqueleto de Lucy, ¡una antepasada de hace 3,2 millones de años que ya caminaba en dos pies!',
      },
      {
        id: 1,
        label: 'Plano 2 · Excavación en Hadar',
        startSec: 7.0,
        endSec: 14.5,
        fromScale: 1.05,
        toScale: 1.07,
        fromX: 0.50,
        toX: 0.51,
        fromY: 0.51,
        toY: 0.51,
        narration:
          'En noviembre de 1974, en Hadar (Etiopía), el científico Donald Johanson descubrió el 40 % del esqueleto de "Lucy", una Australopithecus afarensis que vivió hace unos 3,2 millones de años.',
      },
      {
        id: 2,
        label: 'Plano 3 · Manos libres y herramientas',
        startSec: 14.5,
        endSec: 22.0,
        fromScale: 1.07,
        toScale: 1.05,
        fromX: 0.51,
        toX: 0.48,
        fromY: 0.51,
        toY: 0.50,
        narration:
          'Su cadera y rodillas mostraron que caminaba erguida por la sabana africana.',
      },
      {
        id: 3,
        label: 'Plano 4 · Marcha erguida en la sabana',
        startSec: 22.0,
        endSec: 29.0,
        fromScale: 1.05,
        toScale: 1.01,
        fromX: 0.48,
        toX: 0.50,
        fromY: 0.50,
        toY: 0.50,
        narration:
          'Caminar en dos pies liberó las manos que miles de milenios después permitirían a la humanidad crear herramientas y agricultura.',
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

function drawGrowingPlant(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  growth: number,
  scale: number,
  swayPhase: number
) {
  if (growth <= 0.02) return;
  const g = clamp01(growth);
  const h = (8 + g * 30) * scale;
  const sway = Math.sin(swayPhase) * 2.5 * g * scale;

  ctx.save();
  ctx.strokeStyle = '#2B1D13';
  ctx.lineWidth = Math.max(0.9, 1.3 * scale);
  ctx.lineCap = 'round';

  ctx.beginPath();
  ctx.moveTo(px, py);
  ctx.quadraticCurveTo(px + sway * 0.4, py - h * 0.5, px + sway, py - h);
  ctx.stroke();

  const leafW = (4.5 + g * 8.5) * scale;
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

// Translucent watercolor-sepia upright Australopithecus silhouette walking across the Hadar savanna ridge
function drawWalkingLucySilhouette(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  heightPx: number,
  walkPhase: number,
  alpha: number
) {
  if (alpha <= 0.02) return;
  const s = heightPx;
  const bob = Math.abs(Math.sin(walkPhase)) * s * 0.04;
  const hipX = px;
  const hipY = py - s * 0.48 - bob;
  const shoulderX = hipX + s * 0.04;
  const shoulderY = hipY - s * 0.31;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = '#3B2818';
  ctx.fillStyle = 'rgba(168, 122, 74, 0.72)';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = Math.max(1.2, s * 0.055);

  // Striding legs
  const legA = Math.sin(walkPhase) * s * 0.16;
  const legB = -Math.sin(walkPhase) * s * 0.16;
  ctx.beginPath();
  ctx.moveTo(hipX, hipY);
  ctx.lineTo(hipX + legA, py);
  ctx.moveTo(hipX, hipY);
  ctx.lineTo(hipX + legB, py);
  ctx.stroke();

  // Swinging upright arms
  ctx.lineWidth = Math.max(1.0, s * 0.042);
  ctx.beginPath();
  ctx.moveTo(shoulderX, shoulderY);
  ctx.lineTo(shoulderX - legA * 0.9, shoulderY + s * 0.3);
  ctx.moveTo(shoulderX, shoulderY);
  ctx.lineTo(shoulderX - legB * 0.9, shoulderY + s * 0.3);
  ctx.stroke();

  // Torso & head
  ctx.beginPath();
  ctx.ellipse(hipX + s * 0.02, (hipY + shoulderY) * 0.5, s * 0.075, s * 0.17, 0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(shoulderX + s * 0.03, shoulderY - s * 0.09, s * 0.072, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

export const TransSceneVideoPlayer: React.FC<TransSceneVideoPlayerProps> = ({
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
      loadImg(TRANS_SHEET_SRC),
      loadImg(AGRI_SHEET_A_SRC),
      loadImg(AGRI_SHEET_B_SRC),
    ])
      .then(([bgImg, transSheet, agriA, agriB]) => {
        if (cancelled) return;
        bgImgRef.current = bgImg;
        spriteBankRef.current = {
          ...extractSpritesFromSheet(agriA, AGRI_SHEET_A_CELLS),
          ...extractSpritesFromSheet(agriB, AGRI_SHEET_B_CELLS),
          ...extractSpritesFromSheet(transSheet, TRANS_SHEET_CELLS),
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

      // ================== TRANS 1: REGRESO AL CAMPAMENTO JUNTO AL RÍO ==================
      if (sceneId === 'u3-trans-1') {
        // Gentle coastal river water glints & sky birds
        ctx.save();
        ctx.lineCap = 'round';
        for (let r = 0; r < 12; r++) {
          const flow = (lifeSec * 0.2 + r / 12) % 1;
          const [rx, ry] = toPx(0.45 + flow * 0.45, 0.36 + (r % 3) * 0.07 + flow * 0.14);
          const len = (10 + flow * 16) * scale;
          ctx.strokeStyle = `rgba(255, 253, 245, ${(Math.sin(flow * Math.PI) * 0.4).toFixed(2)})`;
          ctx.lineWidth = (1.1 + flow * 0.9) * scale;
          ctx.beginPath();
          ctx.moveTo(rx - len * 0.4, ry);
          ctx.lineTo(rx + len * 0.6, ry + len * 0.12);
          ctx.stroke();
        }
        ctx.restore();

        for (let b = 0; b < 4; b++) {
          const bp = (lifeSec * 0.05 + b * 0.22) % 1;
          const [bx, by] = toPx(0.55 + bp * 0.26, 0.11 + Math.sin(lifeSec * 1.4 + b) * 0.015);
          const flap = Math.sin(lifeSec * 8 + b) * 4 * scale;
          ctx.strokeStyle = `rgba(54, 39, 27, ${(Math.sin(bp * Math.PI) * 0.65).toFixed(2)})`;
          ctx.lineWidth = 1.2 * scale;
          ctx.beginPath();
          ctx.moveTo(bx - 6 * scale, by - flap);
          ctx.quadraticCurveTo(bx - 2.5 * scale, by - 2.5 * scale, bx, by);
          ctx.quadraticCurveTo(bx + 2.5 * scale, by - 2.5 * scale, bx + 6 * scale, by - flap);
          ctx.stroke();
        }

        // Extra young maize plants sprouting up right out of the center patch!
        const plantGrow = clamp01((simSec - 3.5) / 14.0);
        const patches: [number, number][] = [
          [0.44, 0.78],
          [0.48, 0.80],
          [0.54, 0.82],
          [0.60, 0.79],
          [0.65, 0.83],
        ];
        patches.forEach(([pu, pv], idx) => {
          const [px, py] = toPx(pu, pv);
          drawGrowingPlant(ctx, px, py, plantGrow * 1.2 - idx * 0.08, scale, lifeSec * 2.2 + idx);
        });

        // Foreground smiling mother walking in & pointing toward the sprouted shoots (exact 0.40 scale!)
        const fWalk = easeInOutSine(clamp01(simSec / 7.5));
        actors.push({
          sprite: 't1_woman',
          u: lerp(0.56, 0.67, fWalk),
          v: lerp(0.76, 0.84, fWalk),
          facing: -1,
          heightScale: lerp(0.32, 0.40, fWalk),
          walkPhase: simSec < 7.5 ? simSec * 5.8 : undefined,
          actionBend: simSec >= 7.5 ? 0.1 + 0.06 * Math.sin(simSec * 2.6) : 0,
        });

        // Foreground smiling father & two children beside him (exact 0.41 / 0.25 proportions!)
        const mWalk = easeInOutSine(clamp01(simSec / 8.5));
        actors.push({
          sprite: 't1_man',
          u: lerp(0.84, 0.77, mWalk),
          v: lerp(0.76, 0.81, mWalk),
          facing: -1,
          heightScale: lerp(0.36, 0.41, mWalk),
          walkPhase: simSec < 8.5 ? simSec * 5.5 : undefined,
          actionBend: simSec >= 8.5 ? 0.08 * Math.sin(simSec * 2.2 + 1) : 0,
        });
        actors.push({
          sprite: 't1_child',
          u: lerp(0.89, 0.85, mWalk),
          v: lerp(0.79, 0.825, mWalk),
          facing: -1,
          heightScale: 0.25,
          walkPhase: simSec < 8.5 ? simSec * 7.2 : undefined,
        });

        // Midground woman & child near open riverside hut (exact 0.28 / 0.20 proportions!)
        const hutWalk = easeInOutSine(clamp01((simSec - 10.0) / 10.0));
        actors.push({
          sprite: 't1_woman',
          u: lerp(0.34, 0.28, Math.sin(hutWalk * Math.PI)),
          v: 0.71,
          facing: hutWalk < 0.5 ? -1 : 1,
          heightScale: 0.28,
          walkPhase: simSec > 10.0 && simSec < 20.0 ? simSec * 5.4 : undefined,
        });
        actors.push({
          sprite: 't1_child',
          u: lerp(0.30, 0.24, Math.sin(hutWalk * Math.PI)),
          v: 0.715,
          facing: 1,
          heightScale: 0.20,
          walkPhase: simSec > 10.0 && simSec < 20.0 ? simSec * 6.8 : undefined,
        });

        // Background family by far thatched hut (exact 0.20 proportion)
        const bgP = easeInOutSine(clamp01((simSec - 15.0) / 12.0));
        actors.push({
          sprite: 't1_man',
          u: lerp(0.41, 0.45, bgP),
          v: 0.60,
          facing: 1,
          heightScale: 0.20,
          walkPhase: simSec > 15.0 ? simSec * 4.8 : undefined,
        });
      }

      // ================== TRANS 2: LAS VEGAS Y AMANTES DE SUMPA ==================
      else if (sceneId === 'u3-trans-2') {
        // Animated ocean surf waves rolling onto shore & horizon sailboats gliding!
        ctx.save();
        ctx.lineCap = 'round';
        for (let w = 0; w < 10; w++) {
          const wp = (lifeSec * 0.22 + w / 10) % 1;
          const [wx, wy] = toPx(0.76 - wp * 0.14, 0.56 + wp * 0.34);
          ctx.strokeStyle = `rgba(255, 253, 245, ${(Math.sin(wp * Math.PI) * 0.52).toFixed(2)})`;
          ctx.lineWidth = (1.6 + wp * 1.4) * scale;
          ctx.beginPath();
          ctx.moveTo(wx - 20 * scale, wy + 5 * scale);
          ctx.quadraticCurveTo(wx, wy, wx + 22 * scale, wy - 7 * scale);
          ctx.stroke();
        }
        ctx.restore();

        // Distant sailboats gliding gently on golden sunrise ocean horizon
        for (let sb = 0; sb < 2; sb++) {
          const sp = (lifeSec * 0.018 + sb * 0.42) % 1;
          const [sx, sy] = toPx(0.72 + sp * 0.19, 0.45 + sb * 0.015);
          ctx.save();
          ctx.translate(sx, sy);
          ctx.scale(scale, scale);
          ctx.fillStyle = '#5B4028';
          ctx.beginPath();
          ctx.moveTo(-7, 0);
          ctx.lineTo(7, 0);
          ctx.lineTo(4, 3);
          ctx.lineTo(-4, 3);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#F7EFE0';
          ctx.beginPath();
          ctx.moveTo(-1, -1);
          ctx.lineTo(-1, -9);
          ctx.lineTo(5, -2);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }

        // Exact small village scale campfires burning on both stone fire rings!
        const [f1x, f1y] = toPx(0.295, 0.656);
        drawAnimatedCampfire(ctx, f1x, f1y, scale * 0.38, lifeSec, 0.9);
        const [f2x, f2y] = toPx(0.625, 0.652);
        drawAnimatedCampfire(ctx, f2x, f2y, scale * 0.36, lifeSec + 1.4, 0.88);

        // Foreground fishermen crouched mending the spread fishing net (exact 0.115 small village scale!)
        const mendA = Math.sin(simSec * 3.4);
        const mendB = Math.cos(simSec * 3.1);
        actors.push({
          sprite: 't2_crouched',
          u: 0.31,
          v: 0.815,
          facing: 1,
          heightScale: 0.118,
          actionBend: 0.16 * mendA,
          actionThrust: 0.12 * mendA,
        });
        actors.push({
          sprite: 't2_crouched',
          u: 0.455,
          v: 0.815,
          facing: -1,
          heightScale: 0.115,
          actionBend: 0.16 * mendB,
          actionThrust: 0.12 * mendB,
        });

        // Villagers tending the two small fires (exact 0.11 scale!)
        actors.push({
          sprite: 't2_crouched',
          u: 0.252,
          v: 0.678,
          facing: 1,
          heightScale: 0.11,
          actionBend: 0.12 * Math.sin(simSec * 2.9),
          fireGlow: 0.8,
        });
        actors.push({
          sprite: 't2_crouched',
          u: 0.59,
          v: 0.668,
          facing: 1,
          heightScale: 0.11,
          actionBend: 0.14 * Math.cos(simSec * 2.6),
          fireGlow: 0.8,
        });

        // Woman walking from huts down toward the dugout canoe carrying supplies (exact 0.128 scale!)
        const walkBeach = easeInOutSine(clamp01(simSec / 18.0));
        actors.push({
          sprite: 's2_walk_woman',
          u: lerp(0.21, 0.47, walkBeach),
          v: lerp(0.61, 0.72, walkBeach),
          facing: 1,
          heightScale: lerp(0.115, 0.132, walkBeach),
          walkPhase: simSec < 18.0 ? simSec * 5.6 : undefined,
        });

        // Distant coastal villagers strolling near domed huts (exact 0.08 scale)
        const farP = (simSec * 0.04) % 1;
        actors.push({
          sprite: 't1_woman',
          u: lerp(0.19, 0.29, farP),
          v: 0.48,
          facing: 1,
          heightScale: 0.082,
          walkPhase: simSec * 5.0,
          alpha: Math.sin(farP * Math.PI),
        });
      }

      // ================== TRANS 3: VALDIVIA, MACHALILLA Y CHORRERA ==================
      else if (sceneId === 'u3-trans-3') {
        // Gentle ocean waves behind courtyard wall + warm highlight glow over featured pottery
        ctx.save();
        for (let w = 0; w < 8; w++) {
          const wp = (lifeSec * 0.18 + w / 8) % 1;
          const [wx, wy] = toPx(0.10 + w * 0.075, 0.36 + wp * 0.12);
          ctx.strokeStyle = `rgba(255, 253, 245, ${(Math.sin(wp * Math.PI) * 0.35).toFixed(2)})`;
          ctx.lineWidth = 1.2 * scale;
          ctx.beginPath();
          ctx.moveTo(wx - 14 * scale, wy);
          ctx.lineTo(wx + 14 * scale, wy);
          ctx.stroke();
        }
        ctx.restore();

        // Warm spotlight shimmer highlighting Valdivia -> Machalilla -> Chorrera during narration
        const spotU =
          simSec < 14.0 ? 0.24 : simSec < 21.0 ? 0.50 : 0.75;
        const spotV = simSec < 14.0 ? 0.65 : simSec < 21.0 ? 0.58 : 0.66;
        const [sx, sy] = toPx(spotU, spotV);
        const shimmer = 0.85 + 0.15 * Math.sin(lifeSec * 3.2);
        const potGlow = ctx.createRadialGradient(sx, sy, 10 * scale, sx, sy, 130 * scale * shimmer);
        potGlow.addColorStop(0, 'rgba(255, 232, 165, 0.28)');
        potGlow.addColorStop(1, 'rgba(255, 232, 165, 0)');
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.fillStyle = potGlow;
        ctx.beginPath();
        ctx.arc(sx, sy, 130 * scale * shimmer, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Two seated ceramic artisans under right porch shaping vessels (exact 0.155 proportion!)
        const shapeA = Math.sin(simSec * 3.2);
        const shapeB = Math.cos(simSec * 2.8);
        actors.push({
          sprite: 't3_potter',
          u: 0.825,
          v: 0.525,
          facing: 1,
          heightScale: 0.155,
          actionBend: 0.14 * shapeA,
          actionThrust: 0.1 * shapeA,
        });
        actors.push({
          sprite: 't3_potter',
          u: 0.915,
          v: 0.53,
          facing: -1,
          heightScale: 0.16,
          actionBend: 0.14 * shapeB,
          actionThrust: 0.1 * shapeB,
        });

        // Walking pottery artisan moving gently along rear courtyard terrace (exact 0.19 proportion)
        const walkTerrace = easeInOutSine(clamp01((simSec - 4.0) / 18.0));
        actors.push({
          sprite: 's3_jar_woman',
          u: lerp(0.24, 0.68, walkTerrace),
          v: 0.515,
          facing: 1,
          heightScale: 0.19,
          walkPhase: simSec > 4.0 && simSec < 22.0 ? simSec * 5.0 : undefined,
        });
      }

      // ================== TRANS 4: REBAÑOS DOMÉSTICOS E INTERCAMBIO ==================
      else if (sceneId === 'u3-trans-4') {
        // 1. Llamas INSIDE the circular stone corral, clipped cleanly behind the curved front stone rim!
        // Looking at u3_trans4_escenario_base: interior floor sits around v=0.51..0.55; front wall crest rises to v ~ 0.49..0.53
        const corralLlamas: { u0: number; u1: number; v: number; phase: number; h: number }[] = [
          { u0: 0.15, u1: 0.22, v: 0.56, phase: 0.2, h: 0.22 },
          { u0: 0.26, u1: 0.34, v: 0.57, phase: 1.8, h: 0.23 },
          { u0: 0.38, u1: 0.45, v: 0.575, phase: 3.1, h: 0.225 },
        ];
        ctx.save();
        ctx.beginPath();
        // Clip behind top curve of front stone corral wall so only chests/necks/heads show above the stones
        ctx.rect(offsetX, offsetY, drawW, drawH * 0.525);
        ctx.clip();
        for (const ll of corralLlamas) {
          const roam = Math.sin(lifeSec * 0.55 + ll.phase) * 0.5 + 0.5;
          const lu = lerp(ll.u0, ll.u1, roam);
          const [lx, ly] = toPx(lu, ll.v);
          drawIllustratedPuppet(
            ctx,
            bank,
            lx,
            ly,
            drawH,
            {
              sprite: 's2_llama',
              u: lu,
              v: ll.v,
              facing: Math.cos(lifeSec * 0.55 + ll.phase) >= 0 ? 1 : -1,
              heightScale: ll.h,
              walkPhase: lifeSec * 3.4 + ll.phase,
              actionBend: Math.sin(lifeSec * 1.8 + ll.phase) * 0.08,
            },
            lifeSec
          );
        }
        ctx.restore();

        // 2. Woman standing outside right edge of corral leaning to feed llamas (exact 0.34 scale!)
        const feedMotion = Math.sin(simSec * 2.5);
        actors.push({
          sprite: 't4_woman_feed',
          u: 0.485,
          v: 0.725,
          facing: -1,
          heightScale: 0.335,
          actionBend: 0.14 * feedMotion,
          actionThrust: 0.1 * feedMotion,
        });

        // 3. Foreground girls watching llamas by stone corral (exact 0.38 / 0.30 scales!)
        actors.push({
          sprite: 't4_girl_braids',
          u: 0.185,
          v: 0.865,
          facing: 1,
          heightScale: 0.38,
          actionBend: 0.05 * Math.sin(simSec * 1.8),
        });
        actors.push({
          sprite: 't4_girl_braids',
          u: 0.255,
          v: 0.885,
          facing: 1,
          heightScale: 0.31,
          actionBend: 0.05 * Math.cos(simSec * 2.0),
        });

        // 4. Barter traders kneeling beside the striped barter rug with Spondylus shells & obsidian (exact 0.28 scale!)
        const tradeMotion = Math.sin(simSec * 2.8);
        actors.push({
          sprite: 's4_yuca_woman',
          u: 0.65,
          v: 0.77,
          facing: 1,
          heightScale: 0.26,
          actionBend: 0.12 * tradeMotion,
        });
        actors.push({
          sprite: 't4_trader',
          u: 0.88,
          v: 0.84,
          facing: -1,
          heightScale: 0.285,
          actionBend: -0.1 * tradeMotion,
          actionThrust: 0.1 * tradeMotion,
        });

        // 5. Distant villager walking past huts (exact 0.14 scale)
        const vilP = easeInOutSine(clamp01((simSec - 6.0) / 18.0));
        actors.push({
          sprite: 's4_walk_basket',
          u: lerp(0.57, 0.71, vilP),
          v: 0.54,
          facing: 1,
          heightScale: 0.14,
          walkPhase: simSec > 6.0 && simSec < 24.0 ? simSec * 5.2 : undefined,
        });
      }

      // ================== TRANS 5: EXCAVACIÓN DE LUCY EN ETIOPÍA ==================
      else if (sceneId === 'u3-trans-5') {
        // Gentle golden excavation dust motes rising where the archaeologists brush the soil
        for (let ds = 0; ds < 8; ds++) {
          const dp = (lifeSec * 0.45 + ds * 0.12) % 1;
          const [dx, dy] = toPx(0.47 + (ds % 4) * 0.035, 0.76 - dp * 0.1);
          ctx.fillStyle = `rgba(218, 178, 118, ${((1 - dp) * 0.6).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(dx, dy, 1.8 * scale, 0, Math.PI * 2);
          ctx.fill();
        }

        // Sifted sand particles falling beneath the bearded archaeologist's wooden sieve
        for (let sn = 0; sn < 6; sn++) {
          const sp = (lifeSec * 1.1 + sn * 0.16) % 1;
          const [sx, sy] = toPx(0.81 + (sn % 3) * 0.015, 0.51 + sp * 0.09);
          ctx.fillStyle = `rgba(182, 144, 92, ${((1 - sp) * 0.75).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(sx, sy, 1.5 * scale, 0, Math.PI * 2);
          ctx.fill();
        }

        // Lead grey-haired archaeologist kneeling inside pit brushing Lucy's bones (exact 0.32 scale!)
        const brushCycle = Math.sin(simSec * 3.8);
        actors.push({
          sprite: 't5_arch_woman',
          u: 0.435,
          v: 0.72,
          facing: 1,
          heightScale: 0.32,
          actionBend: 0.12 * brushCycle,
          actionThrust: 0.14 * brushCycle,
        });

        // Second trowel scientist kneeling on right side of Lucy's skeleton (exact 0.31 scale)
        const trowelCycle = Math.cos(simSec * 3.3);
        actors.push({
          sprite: 't5_arch_man',
          u: 0.63,
          v: 0.74,
          facing: -1,
          heightScale: 0.30,
          actionBend: 0.1 * trowelCycle,
          actionThrust: 0.1 * trowelCycle,
        });

        // Sifting archaeologist on upper right bank shaking wooden sieve (exact 0.24 scale!)
        const siftShake = Math.sin(lifeSec * 9.5);
        actors.push({
          sprite: 't5_arch_man',
          u: 0.785,
          v: 0.59,
          facing: 1,
          heightScale: 0.24,
          actionThrust: 0.18 * siftShake,
          actionBend: 0.05 * siftShake,
        });

        // Left mound scientist inspecting soil screen (exact 0.21 scale!)
        actors.push({
          sprite: 't5_arch_woman',
          u: 0.28,
          v: 0.585,
          facing: -1,
          heightScale: 0.21,
          actionBend: 0.1 * Math.sin(simSec * 2.5),
        });

        // Shot 4 highlight: Upright walking Lucy silhouette striding across Hadar savanna ridge!
        if (simSec > 18.0) {
          const lucyP = clamp01((simSec - 18.0) / 10.5);
          const [lx, ly] = toPx(lerp(0.32, 0.68, lucyP), 0.425);
          const lAlpha = Math.sin(lucyP * Math.PI) * 0.85;
          drawWalkingLucySilhouette(ctx, lx, ly, drawH * 0.13, lifeSec * 5.8, lAlpha);
        }
      }

      // Depth-sort all scene actors from farthest back (v smallest) to foreground (v largest)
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
