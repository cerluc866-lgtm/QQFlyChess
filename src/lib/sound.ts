let context: AudioContext | null = null;

function audioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!context) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    context = new Ctor();
  }
  if (context.state === 'suspended') void context.resume();
  return context;
}

function tone(
  frequency: number,
  duration: number,
  options: { type?: OscillatorType; gain?: number; delay?: number; slideTo?: number } = {}
) {
  const ctx = audioContext();
  if (!ctx) return;
  const start = ctx.currentTime + (options.delay ?? 0);
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = options.type ?? 'sine';
  oscillator.frequency.setValueAtTime(frequency, start);
  if (options.slideTo) {
    oscillator.frequency.exponentialRampToValueAtTime(options.slideTo, start + duration);
  }
  const volume = options.gain ?? 0.05;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain);
  gain.connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.03);
}

export function unlockAudio(): void {
  const ctx = audioContext();
  if (ctx?.state === 'suspended') void ctx.resume();
}

export function playClick(enabled: boolean): void {
  if (!enabled) return;
  tone(520, 0.055, { type: 'triangle', gain: 0.025 });
}

export function playRoll(enabled: boolean): void {
  if (!enabled) return;
  [0, 0.08, 0.16, 0.24].forEach((delay, index) => {
    tone(180 + index * 26, 0.06, { type: 'square', gain: 0.018, delay });
  });
}

export function playMove(enabled: boolean): void {
  if (!enabled) return;
  tone(300, 0.12, { type: 'sine', gain: 0.025, slideTo: 460 });
}

export function playTask(enabled: boolean): void {
  if (!enabled) return;
  tone(523, 0.18, { type: 'sine', gain: 0.035, delay: 0.02 });
  tone(659, 0.2, { type: 'sine', gain: 0.03, delay: 0.1 });
}

export function playHeart(enabled: boolean): void {
  if (!enabled) return;
  tone(880, 0.08, { type: 'sine', gain: 0.025 });
  tone(1174, 0.12, { type: 'sine', gain: 0.02, delay: 0.06 });
}

export function playSkip(enabled: boolean): void {
  if (!enabled) return;
  tone(330, 0.14, { type: 'triangle', gain: 0.025, slideTo: 220 });
}

export function playWin(enabled: boolean): void {
  if (!enabled) return;
  [523, 659, 784, 1046].forEach((frequency, index) => {
    tone(frequency, 0.28, { type: 'sine', gain: 0.035, delay: index * 0.12 });
  });
}

export function vibrate(enabled: boolean, pattern: number | number[] = 12): void {
  if (!enabled) return;
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    navigator.vibrate(pattern);
  }
}
