import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Download,
  Film,
  Info,
  Pause,
  Play,
  RotateCcw,
  Subtitles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CHARACTERS } from '../data/characters';
import { StoryHotspot, StoryScene } from '../types/curriculum';
import { SceneVideoOverride, VideoAmbientKind, VideoShotOverride } from '../types/studio';
import { NomadSpriteBank } from './nomadAnimationActors';
import { drawAnimatedSceneOverlay, getSharedSpriteBank } from '../utils/animatedShotActors';
import {
  DEDICATED_SHOT_STAGE_OVERRIDES,
  drawShotImageCover,
  loadSceneShotMedia,
} from '../utils/sceneShotImages';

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

interface StorySceneVideoPlayerProps {
  scene: StoryScene;
  storyTitle: string;
  imageSrc: string;
  caption: string;
  hotspots?: StoryHotspot[];
  activeHotspotId?: string | null;
  onSelectHotspot?: (id: string) => void;
  onAudioStart?: () => void;
  videoOverride?: SceneVideoOverride;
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

function splitNarrationIntoChunks(text: string, targetCount: number): string[] {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];
  const sentences = cleaned
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (sentences.length >= targetCount) {
    const groups: string[] = [];
    const perGroup = sentences.length / targetCount;
    for (let i = 0; i < targetCount; i++) {
      const start = Math.floor(i * perGroup);
      const end = i === targetCount - 1 ? sentences.length : Math.floor((i + 1) * perGroup);
      const joined = sentences.slice(start, Math.max(start + 1, end)).join(' ').trim();
      if (joined) groups.push(joined);
    }
    return groups;
  }

  const words = cleaned.split(' ');
  if (words.length <= 14) return [cleaned];
  const chunks: string[] = [];
  const perChunk = Math.ceil(words.length / targetCount);
  for (let i = 0; i < words.length; i += perChunk) {
    chunks.push(words.slice(i, i + perChunk).join(' '));
  }
  return chunks.slice(0, targetCount);
}

export function detectAmbientKind(scene: StoryScene): VideoAmbientKind {
  const haystack = `${scene.title} ${scene.narration} ${scene.artworkCaption}`.toLowerCase();
  if (/volc[aá]n|sismo|terremoto|erupci|magma|ceniza|chimborazo|cotopaxi|pichincha|riesgo/.test(haystack)) {
    return 'volcano';
  }
  if (/mar|oc[eé]ano|isla|gal[aá]pagos|costa|playa|r[ií]o|humboldt|corriente|agua|naveg|pesca/.test(haystack)) {
    return 'ocean';
  }
  if (/selva|amazon|bosque|yasun|oriente|biodiversidad|manglar|jungla|fauna/.test(haystack)) {
    return 'jungle';
  }
  return 'highlands';
}

export function buildDefaultShotDrafts(scene: StoryScene): VideoShotOverride[] {
  const charName = CHARACTERS[scene.character]?.name ?? 'Guía';
  const line = scene.characterLine.trim();
  const narrationParts = splitNarrationIntoChunks(scene.narration, 3);

  const rawTexts: VideoShotOverride[] = [];
  if (line) {
    rawTexts.push({ label: `Plano 1 · ${charName}`, narration: line });
  }
  const partLabels = [
    line ? 'Plano 2 · Contexto' : 'Plano 1 · Introducción',
    line ? 'Plano 3 · Detalle' : 'Plano 2 · Desarrollo',
    line ? 'Plano 4 · Síntesis' : 'Plano 3 · Cierre',
  ];
  narrationParts.forEach((txt, idx) => {
    rawTexts.push({ label: partLabels[idx] ?? `Plano ${rawTexts.length + 1}`, narration: txt });
  });

  if (rawTexts.length < 4 && scene.keyConcepts.length > 0) {
    rawTexts.push({
      label: `Plano ${rawTexts.length + 1} · Ideas clave`,
      narration: `Conceptos clave: ${scene.keyConcepts.slice(0, 2).join('. ')}.`,
    });
  }

  return rawTexts.slice(0, 4);
}

function buildShotsForScene(
  scene: StoryScene,
  overrideShots?: VideoShotOverride[],
  durationScale = 1
): { shots: CameraShot[]; duration: number } {
  const cleanOverrides = (overrideShots ?? []).filter(
    (s) => s.label.trim().length > 0 || s.narration.trim().length > 0
  );
  const finalRaw =
    cleanOverrides.length > 0
      ? cleanOverrides.map((s, idx) => ({
          label: s.label.trim() || `Plano ${idx + 1}`,
          narration: s.narration.trim() || scene.title,
          imageSrc: s.imageSrc,
        }))
      : buildDefaultShotDrafts(scene);

  const safeScale = Math.max(0.5, Math.min(2.0, durationScale || 1));
  const cameras = [
    { fromScale: 1.02, toScale: 1.07, fromX: 0.48, toX: 0.44, fromY: 0.5, toY: 0.48 },
    { fromScale: 1.07, toScale: 1.09, fromX: 0.44, toX: 0.54, fromY: 0.48, toY: 0.51 },
    { fromScale: 1.09, toScale: 1.06, fromX: 0.54, toX: 0.49, fromY: 0.51, toY: 0.47 },
    { fromScale: 1.06, toScale: 1.01, fromX: 0.49, toX: 0.5, fromY: 0.47, toY: 0.5 },
  ];

  let cursor = 0;
  const shots: CameraShot[] = finalRaw.map((item, idx) => {
    const wordCount = item.narration.split(/\s+/).filter(Boolean).length;
    const baseDur = Math.max(5.0, Math.min(9.5, wordCount * 0.34 + 1.8));
    const dur = Number((baseDur * safeScale).toFixed(2));
    const cam = cameras[idx % cameras.length];
    const shot: CameraShot = {
      id: idx,
      label: item.label,
      startSec: cursor,
      endSec: cursor + dur,
      narration: item.narration,
      ...cam,
    };
    cursor += dur;
    return shot;
  });

  return { shots, duration: Math.max(6, Number(cursor.toFixed(1))) };
}

function getShotAtTime(shots: CameraShot[], sec: number): CameraShot {
  for (const shot of shots) {
    if (sec >= shot.startSec && sec < shot.endSec) {
      return shot;
    }
  }
  return shots[shots.length - 1];
}

function slugifyFile(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48);
}

interface FloatingMote {
  seedX: number;
  seedY: number;
  speedX: number;
  speedY: number;
  size: number;
  phase: number;
}

const MOTES: FloatingMote[] = Array.from({ length: 22 }, (_, i) => ({
  seedX: ((i * 73) % 100) / 100,
  seedY: ((i * 41 + 17) % 100) / 100,
  speedX: 0.006 + ((i * 19) % 11) * 0.0012,
  speedY: 0.004 + ((i * 13) % 9) * 0.001,
  size: 1.5 + (i % 4) * 0.85,
  phase: i * 1.37,
}));

export const StorySceneVideoPlayer: React.FC<StorySceneVideoPlayerProps> = ({
  scene,
  storyTitle,
  imageSrc,
  caption,
  hotspots = [],
  activeHotspotId,
  onSelectHotspot,
  onAudioStart,
  videoOverride,
}) => {
  const customVideoUrl = videoOverride?.customVideoUrl?.trim() || '';
  const showSunbeams = videoOverride?.showSunbeams !== false;
  const showMist = videoOverride?.showMist !== false;
  const showMotes = videoOverride?.showMotes !== false;
  const showBirds = videoOverride?.showBirds !== false;
  const durationScale = videoOverride?.durationScale ?? 1;

  const { shots, duration } = useMemo(
    () => buildShotsForScene(scene, videoOverride?.shots, durationScale),
    [scene, videoOverride?.shots, durationScale]
  );
  const ambientKind = useMemo<VideoAmbientKind>(
    () => videoOverride?.ambientKind ?? detectAmbientKind(scene),
    [scene, videoOverride?.ambientKind]
  );

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const shotImgsRef = useRef<(HTMLImageElement | null)[]>([]);
  const sharedBankRef = useRef<NomadSpriteBank | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastFrameTsRef = useRef<number | null>(null);
  const timeRef = useRef<number>(0);
  const idleClockRef = useRef<number>(0);
  const lastSpokenShotRef = useRef<number>(-1);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const ambientGainRef = useRef<GainNode | null>(null);
  const ambientFilterRef = useRef<BiquadFilterNode | null>(null);
  const ambientDestRef = useRef<MediaStreamAudioDestinationNode | null>(null);

  const [imgReady, setImgReady] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const [shotThumbUrls, setShotThumbUrls] = useState<string[]>([]);
  const [shotTitles, setShotTitles] = useState<string[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [showSubtitles, setShowSubtitles] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [isExporting, setIsExporting] = useState(false);

  const activeShot = getShotAtTime(shots, currentTime);

  useEffect(() => {
    setIsPlaying(false);
    setImgReady(false);
    setImgFailed(false);
    timeRef.current = 0;
    setCurrentTime(0);
    lastSpokenShotRef.current = -1;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, [scene.id, imageSrc]);

  useEffect(() => {
    let cancelled = false;
    shotImgsRef.current = [];
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      imgRef.current = img;
      setImgReady(true);
    };
    img.onerror = () => {
      if (cancelled) return;
      setImgFailed(true);
    };
    img.src = imageSrc;

    // Resolve and preload one distinct full-color image per shot matching narration
    void loadSceneShotMedia(
      scene.id,
      shots.map((s) => ({ label: s.label, narration: s.narration })),
      imageSrc,
      videoOverride?.shots,
      Boolean(DEDICATED_SHOT_STAGE_OVERRIDES[scene.id])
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
      imgRef.current = null;
      shotImgsRef.current = [];
    };
  }, [scene.id, imageSrc, shots, videoOverride?.shots]);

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
      ambientKind === 'ocean'
        ? 410
        : ambientKind === 'jungle'
        ? 660
        : ambientKind === 'volcano'
        ? 300
        : 510;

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
        isMuted ? 0 : 0.065,
        audioCtxRef.current.currentTime,
        0.12
      );
    }
    return ambientDestRef.current;
  }, [ambientKind, isMuted]);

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
        if (spanishVoice) utt.voice = spanishVoice;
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

  const drawFrame = useCallback(
    (sec: number, lifeSec: number, playing: boolean) => {
      const canvas = canvasRef.current;
      const img = imgRef.current;
      if (!canvas || !img) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const W = canvas.width;
      const H = canvas.height;
      const shot = getShotAtTime(shots, sec);
      const localDur = Math.max(0.1, shot.endSec - shot.startSec);
      const localT = easeInOutSine((sec - shot.startSec) / localDur);

      const scale = lerp(shot.fromScale, shot.toScale, localT);
      const focusX = lerp(shot.fromX, shot.toX, localT);
      const focusY = lerp(shot.fromY, shot.toY, localT);

      const shotImg = shotImgsRef.current[shot.id] ?? img;
      const prevShot = shot.id > 0 ? shots[shot.id - 1] : null;
      const prevImg = prevShot ? shotImgsRef.current[prevShot.id] ?? img : null;
      const timeInShot = sec - shot.startSec;
      const fadeDur = 0.45;
      const crossfading = Boolean(prevShot && prevImg && prevImg !== shotImg && timeInShot >= 0 && timeInShot < fadeDur);

      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#1C1611';
      ctx.fillRect(0, 0, W, H);

      // Static crisp full-frame image (zero zoom, zero panning crop)
      if (crossfading && prevShot && prevImg) {
        const fadeT = easeInOutSine(timeInShot / fadeDur);
        drawShotImageCover(ctx, prevImg, W, H, 1, 0.5, 0.5, 1);
        drawShotImageCover(ctx, shotImg, W, H, 1, 0.5, 0.5, fadeT);
      } else {
        drawShotImageCover(ctx, shotImg, W, H, 1, 0.5, 0.5, 1);
      }

      // Living animated characters, wildlife, water ripples, mist, and birds
      drawAnimatedSceneOverlay(
        ctx,
        W,
        H,
        sharedBankRef.current,
        scene.id,
        shot.id,
        ambientKind,
        lifeSec,
        playing ? sec : lifeSec,
        `${scene.title} ${shot.label} ${shot.narration}`
      );

      const t = playing ? lifeSec : lifeSec * 0.6;

      // Soft sunlight shafts drifting gently
      if (showSunbeams) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        for (let i = 0; i < 3; i++) {
          const xOff = ((i * 0.36 + t * 0.015) % 1.35) - 0.2;
          const grad = ctx.createLinearGradient(W * xOff, 0, W * (xOff + 0.18), H * 0.9);
          const tint =
            ambientKind === 'volcano'
              ? 'rgba(255, 198, 130, 0.09)'
              : ambientKind === 'ocean'
              ? 'rgba(220, 246, 255, 0.10)'
              : 'rgba(255, 244, 200, 0.11)';
          grad.addColorStop(0, tint);
          grad.addColorStop(1, 'rgba(255, 244, 200, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(W * xOff, 0);
          ctx.lineTo(W * (xOff + 0.11), 0);
          ctx.lineTo(W * (xOff + 0.26), H);
          ctx.lineTo(W * (xOff + 0.10), H);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      // Gentle drifting mist bands
      if (showMist) {
        ctx.save();
        for (let i = 0; i < 2; i++) {
          const driftX = ((t * (10 + i * 5) + i * 420) % (W + 420)) - 210;
          const mistY = i === 0 ? H * 0.26 : H * 0.68;
          const mistGrad = ctx.createRadialGradient(driftX, mistY, 10, driftX, mistY, 210);
          mistGrad.addColorStop(
            0,
            ambientKind === 'volcano' ? 'rgba(240, 224, 210, 0.14)' : 'rgba(255, 252, 242, 0.14)'
          );
          mistGrad.addColorStop(1, 'rgba(255, 252, 242, 0)');
          ctx.fillStyle = mistGrad;
          ctx.fillRect(driftX - 210, mistY - 65, 420, 130);
        }
        ctx.restore();
      }

      // Subtle floating motes (pollen, water sparkle, embers or dust)
      if (showMotes) {
        ctx.save();
        for (const m of MOTES) {
          const mx = (((m.seedX + t * m.speedX) % 1) + 1) % 1;
          const dirY = ambientKind === 'volcano' ? -1 : 0.35;
          const my =
            (((m.seedY + dirY * t * m.speedY + Math.sin(t * 0.9 + m.phase) * 0.015) % 1) + 1) % 1;
          const alpha = 0.22 + 0.35 * (0.5 + 0.5 * Math.sin(t * 2.1 + m.phase));
          ctx.fillStyle =
            ambientKind === 'volcano'
              ? `rgba(255, 168, 88, ${alpha.toFixed(2)})`
              : ambientKind === 'ocean'
              ? `rgba(235, 250, 255, ${alpha.toFixed(2)})`
              : `rgba(255, 246, 200, ${alpha.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(mx * W, my * H, m.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Distant soaring birds silhouette for outdoor landscapes
      if (showBirds && (ambientKind === 'highlands' || ambientKind === 'ocean' || ambientKind === 'jungle')) {
        ctx.save();
        ctx.strokeStyle = 'rgba(42, 30, 22, 0.42)';
        ctx.lineWidth = 1.6;
        ctx.lineCap = 'round';
        for (let b = 0; b < 3; b++) {
          const bx = (((0.18 * b + t * (0.022 + b * 0.004)) % 1.2) - 0.1) * W;
          const by = H * (0.16 + b * 0.055) + Math.sin(t * 1.4 + b * 2) * 8;
          const flap = Math.sin(t * 4.2 + b * 1.7) * 5;
          ctx.beginPath();
          ctx.moveTo(bx - 10, by + flap);
          ctx.quadraticCurveTo(bx - 4, by - 4, bx, by);
          ctx.quadraticCurveTo(bx + 4, by - 4, bx + 10, by + flap);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Gentle vignette framing
      const vig = ctx.createRadialGradient(W * 0.5, H * 0.5, W * 0.34, W * 0.5, H * 0.5, W * 0.72);
      vig.addColorStop(0, 'rgba(28, 20, 14, 0)');
      vig.addColorStop(1, 'rgba(28, 20, 14, 0.24)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, W, H);

      // Subtitles burned inside canvas frame (and WebM export)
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
            if (line) lines.push(line);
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
    [shots, ambientKind, showSubtitles, showSunbeams, showMist, showMotes, showBirds]
  );

  useEffect(() => {
    if (!imgReady || isExporting) return;

    if (isPlaying) {
      const currentShot = getShotAtTime(shots, timeRef.current);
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
        const nextTime = timeRef.current + dt;
        if (nextTime >= duration) {
          timeRef.current = duration;
          setCurrentTime(duration);
          setIsPlaying(false);
          stopAmbientSound();
        } else {
          timeRef.current = nextTime;
          setCurrentTime(nextTime);
          const shotNow = getShotAtTime(shots, nextTime);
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
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      lastFrameTsRef.current = null;
    };
  }, [isPlaying, isExporting, imgReady, shots, duration, drawFrame, speakShot, stopAmbientSound]);

  useEffect(() => {
    if (ambientGainRef.current && audioCtxRef.current) {
      ambientGainRef.current.gain.setTargetAtTime(
        isMuted || !isPlaying ? 0 : 0.065,
        audioCtxRef.current.currentTime,
        0.1
      );
    }
    if (isMuted) stopVoiceNarration();
  }, [isMuted, isPlaying, stopVoiceNarration]);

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
    if (!imgReady) return;
    if (isPlaying) {
      setIsPlaying(false);
      stopVoiceNarration();
      stopAmbientSound();
    } else {
      onAudioStart?.();
      if (timeRef.current >= duration - 0.1) {
        timeRef.current = 0;
        setCurrentTime(0);
      }
      lastSpokenShotRef.current = -1;
      ensureAmbientSound();
      setIsPlaying(true);
    }
  };

  const handleRestart = () => {
    onAudioStart?.();
    timeRef.current = 0;
    setCurrentTime(0);
    lastSpokenShotRef.current = -1;
    ensureAmbientSound();
    setIsPlaying(true);
  };

  const handleJumpToShot = (shot: CameraShot) => {
    onAudioStart?.();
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
      const shot = getShotAtTime(shots, val);
      lastSpokenShotRef.current = shot.id;
      speakShot(shot);
    }
  };

  const handleExportWebm = async () => {
    const canvas = canvasRef.current;
    if (!canvas || isExporting || !imgReady) return;
    if (typeof MediaRecorder === 'undefined' || typeof canvas.captureStream !== 'function') {
      return;
    }

    setIsExporting(true);
    setIsPlaying(false);
    stopVoiceNarration();

    const dest = ensureAmbientSound();
    const canvasStream = canvas.captureStream(30);
    const tracks = [...canvasStream.getVideoTracks()];
    if (dest) tracks.push(...dest.stream.getAudioTracks());
    const combinedStream = new MediaStream(tracks);

    const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
      ? 'video/webm;codecs=vp9'
      : 'video/webm';
    const recorder = new MediaRecorder(combinedStream, { mimeType });
    const chunks: Blob[] = [];
    recorder.ondataavailable = (ev) => {
      if (ev.data.size > 0) chunks.push(ev.data);
    };

    const fileName = `${slugifyFile(storyTitle)}-${scene.id}.webm`;
    const donePromise = new Promise<void>((resolve) => {
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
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
        const clamped = Math.min(duration, elapsed);
        timeRef.current = clamped;
        setCurrentTime(clamped);
        drawFrame(clamped, elapsed, true);
        if (elapsed < duration) {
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

  if (customVideoUrl) {
    return (
      <div className="bg-[#1C1611] text-stone-100">
        <div className="relative aspect-video bg-black overflow-hidden">
          <video
            key={customVideoUrl}
            src={customVideoUrl}
            poster={imageSrc}
            controls
            playsInline
            onPlay={() => onAudioStart?.()}
            className="w-full h-full object-contain block"
          />
          <div className="pointer-events-none absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-stone-950/75 text-amber-100 text-[11px] font-semibold backdrop-blur-xs">
            <Film className="w-3.5 h-3.5 text-amber-400" />
            <span>{videoOverride?.customVideoName || 'Video personalizado'}</span>
          </div>
        </div>
        <div className="px-4 py-2.5 bg-[#241C16] border-t border-stone-800 flex items-center justify-between gap-3">
          <span className="text-[11px] text-stone-300 truncate">{caption}</span>
          <a
            href={customVideoUrl}
            download={`${slugifyFile(storyTitle)}-${scene.id}.mp4`}
            className="inline-flex items-center gap-1.5 px-2.5 h-7 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Descargar</span>
          </a>
        </div>
      </div>
    );
  }

  if (imgFailed) {
    return (
      <div className="relative aspect-video bg-[#FAF3E3] overflow-hidden flex items-center justify-center text-xs text-stone-500">
        No se pudo cargar la ilustración para generar el video.
      </div>
    );
  }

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
            className="absolute inset-0 flex items-center justify-center bg-stone-950/15 hover:bg-stone-950/25 transition-colors group cursor-pointer"
          >
            <span className="inline-flex items-center gap-2.5 px-5 py-3 rounded-full bg-amber-700 group-hover:bg-amber-600 text-white text-sm font-bold shadow-xl transition-transform group-hover:scale-105">
              <Play className="w-5 h-5 fill-current" />
              <span>
                {currentTime > 0 && currentTime < duration
                  ? 'Continuar video narrado'
                  : 'Reproducir video narrado'}
              </span>
            </span>
          </button>
        )}

        {/* Interactive hotspots overlaid on scene when paused */}
        {!isPlaying && !isExporting && onSelectHotspot &&
          hotspots.map((hs) => {
            const isActive = hs.id === activeHotspotId;
            return (
              <button
                key={hs.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectHotspot(hs.id);
                }}
                style={{ left: `${hs.x}%`, top: `${hs.y}%` }}
                className={`-translate-x-1/2 -translate-y-1/2 absolute px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white shadow-md flex items-center gap-1 whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-amber-700 text-white scale-105'
                    : 'bg-white/95 text-stone-900 hover:bg-amber-50 border border-stone-300'
                }`}
              >
                <Info className="w-3 h-3 shrink-0" />
                <span>{hs.label}</span>
              </button>
            );
          })}

        {isExporting && (
          <div className="absolute inset-0 flex items-center justify-center bg-stone-950/55">
            <div className="px-4 py-2.5 rounded-xl bg-stone-900 border border-amber-500/40 text-xs font-semibold text-amber-100">
              Grabando video WebM ({Math.round((currentTime / duration) * 100)}%)...
            </div>
          </div>
        )}
      </div>

      <div className="px-4 py-3 bg-[#241C16] border-t border-stone-800 space-y-2.5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleTogglePlay}
            disabled={isExporting || !imgReady}
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-amber-700 hover:bg-amber-600 text-white transition-colors shrink-0 disabled:opacity-50 cursor-pointer"
            aria-label={isPlaying ? 'Pausar video' : 'Reproducir video'}
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
          </button>

          <button
            type="button"
            onClick={handleRestart}
            disabled={isExporting || !imgReady}
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 transition-colors shrink-0 disabled:opacity-50 cursor-pointer"
            aria-label="Reiniciar video"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <input
            type="range"
            min={0}
            max={duration}
            step={0.1}
            value={currentTime}
            onChange={handleScrub}
            disabled={isExporting}
            aria-label="Línea de tiempo del video"
            className="w-full accent-amber-500 cursor-pointer"
          />

          <span className="font-mono text-[11px] text-stone-300 tabular-nums whitespace-nowrap shrink-0">
            {formatTime(currentTime)} / {formatTime(duration)}
          </span>

          <button
            type="button"
            onClick={() => setIsMuted((prev) => !prev)}
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 transition-colors shrink-0 cursor-pointer"
            aria-label={isMuted ? 'Activar audio' : 'Silenciar audio'}
            title={isMuted ? 'Activar voz y sonido ambiental' : 'Silenciar'}
          >
            {isMuted ? (
              <VolumeX className="w-4 h-4 text-red-400" />
            ) : (
              <Volume2 className="w-4 h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowSubtitles((prev) => !prev)}
            className={`inline-flex items-center justify-center w-8 h-8 rounded-lg transition-colors shrink-0 cursor-pointer ${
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
            disabled={isExporting || !imgReady}
            className="inline-flex items-center gap-1.5 px-2.5 h-8 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 cursor-pointer"
            title="Descargar animación como video .webm"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">.webm</span>
          </button>
        </div>

        <div className={`grid grid-cols-2 ${shots.length >= 4 ? 'sm:grid-cols-4' : 'sm:grid-cols-3'} gap-2`}>
          {shots.map((shot) => {
            const active = shot.id === activeShot.id;
            const thumb = shotThumbUrls[shot.id] || imageSrc;
            const panelTitle = shotTitles[shot.id];
            return (
              <button
                key={shot.id}
                type="button"
                onClick={() => handleJumpToShot(shot)}
                disabled={isExporting}
                className={`group flex items-center gap-2 p-1.5 rounded-lg text-[11px] font-semibold text-left transition-all cursor-pointer disabled:opacity-50 border ${
                  active
                    ? 'bg-amber-700/95 text-white border-amber-400 shadow-sm'
                    : 'bg-stone-800/90 text-stone-200 border-stone-700/80 hover:bg-stone-700 hover:border-stone-500'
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
