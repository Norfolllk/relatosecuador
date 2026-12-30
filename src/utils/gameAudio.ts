const MUTE_STORAGE_KEY = 'relatos-ecuador-games-muted';

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioCtor =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtor) {
      try {
        audioCtx = new AudioCtor();
      } catch {
        return null;
      }
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function isGameAudioMuted(): boolean {
  try {
    return window.localStorage.getItem(MUTE_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export function setGameAudioMuted(muted: boolean): void {
  try {
    window.localStorage.setItem(MUTE_STORAGE_KEY, muted ? '1' : '0');
  } catch {
    // ignore storage errors
  }
}

function playTone(
  frequency: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume = 0.08,
  delay = 0
): void {
  if (isGameAudioMuted()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch {
    // ignore audio playback errors
  }
}

export function playTap(): void {
  playTone(520, 0.07, 'triangle', 0.045);
}

export function playFlip(): void {
  playTone(390, 0.08, 'sine', 0.04);
  playTone(585, 0.09, 'sine', 0.035, 0.04);
}

export function playCorrect(): void {
  playTone(523.25, 0.14, 'triangle', 0.07, 0);
  playTone(659.25, 0.18, 'triangle', 0.07, 0.08);
}

export function playWrong(): void {
  playTone(235, 0.16, 'sawtooth', 0.045, 0);
  playTone(190, 0.22, 'sawtooth', 0.04, 0.09);
}

export function playPututo(): void {
  playTone(196, 0.32, 'triangle', 0.07, 0);
  playTone(246.94, 0.28, 'triangle', 0.06, 0.18);
  playTone(293.66, 0.38, 'triangle', 0.07, 0.34);
}

export function playVictory(): void {
  playTone(523.25, 0.15, 'triangle', 0.075, 0);
  playTone(659.25, 0.15, 'triangle', 0.075, 0.1);
  playTone(783.99, 0.18, 'triangle', 0.075, 0.2);
  playTone(1046.5, 0.38, 'triangle', 0.08, 0.32);
}
