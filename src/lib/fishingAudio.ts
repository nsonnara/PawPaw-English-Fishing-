let ctx: AudioContext | null = null;

function ensureContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
  }
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

function tone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  peak: number = 0.08,
  delay: number = 0,
  slideTo?: number
): void {
  const audio = ensureContext();
  if (!audio) return;
  const now = audio.currentTime + delay;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (slideTo !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + duration);
  }
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(peak, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(audio.destination);
  osc.start(now);
  osc.stop(now + duration + 0.03);
}

export function playCastSplash(muted: boolean): void {
  if (muted) return;
  tone(360, 0.14, 'sine', 0.06, 0, 170);
  tone(520, 0.12, 'triangle', 0.04, 0.06, 260);
}

export function playFishCaughtCorrect(muted: boolean, combo: number): void {
  if (muted) return;
  const boost = Math.min(combo, 5) * 35;
  tone(523.25 + boost, 0.16, 'triangle', 0.08, 0);
  tone(659.25 + boost, 0.18, 'triangle', 0.08, 0.07);
  tone(783.99 + boost, 0.28, 'sine', 0.09, 0.14);
}

export function playWordComplete(muted: boolean): void {
  if (muted) return;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, i) => {
    tone(n, 0.3, 'triangle', 0.08, i * 0.085);
  });
}

export function playWrongBoop(muted: boolean): void {
  if (muted) return;
  tone(260, 0.14, 'sine', 0.07, 0, 195);
  tone(210, 0.18, 'triangle', 0.06, 0.08, 165);
}

export function playButtonPop(muted: boolean): void {
  if (muted) return;
  tone(520, 0.09, 'sine', 0.055, 0, 660);
}

export function playVictoryFanfare(muted: boolean): void {
  if (muted) return;
  const notes = [392.0, 523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, i) => {
    tone(n, 0.36, 'triangle', 0.09, i * 0.095);
  });
}

export function speakEnglishWord(word: string, muted: boolean): void {
  if (muted || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(word);
    utterance.lang = 'en-US';
    utterance.rate = 0.85;
    utterance.pitch = 1.08;
    const voices = window.speechSynthesis.getVoices();
    const englishVoice = voices.find((v) => v.lang.startsWith('en-US')) || voices.find((v) => v.lang.startsWith('en'));
    if (englishVoice) {
      utterance.voice = englishVoice;
    }
    window.speechSynthesis.speak(utterance);
  } catch {
    // Gracefully skip if browser speech engine unavailable
  }
}
