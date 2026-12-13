/**
 * Web Audio API spatial tactile synthesizer + warm Rhodes-style Electric Piano!
 * - Subtle UI hover/click/sonar/discovery sounds follow the global sound toggle.
 * - Piano notes ALWAYS play when the user explicitly presses a 3D piano key or plays a melody!
 */

export interface PianoKeyDef {
  id: string;
  note: string;
  freq: number;
  isBlack: boolean;
  keyHint?: string;
}

export const PIANO_KEYS: PianoKeyDef[] = [
  { id: 'C4', note: 'C4', freq: 261.63, isBlack: false, keyHint: 'A' },
  { id: 'C#4', note: 'C#4', freq: 277.18, isBlack: true },
  { id: 'D4', note: 'D4', freq: 293.66, isBlack: false, keyHint: 'S' },
  { id: 'D#4', note: 'D#4', freq: 311.13, isBlack: true },
  { id: 'E4', note: 'E4', freq: 329.63, isBlack: false, keyHint: 'D' },
  { id: 'F4', note: 'F4', freq: 349.23, isBlack: false, keyHint: 'F' },
  { id: 'F#4', note: 'F#4', freq: 369.99, isBlack: true },
  { id: 'G4', note: 'G4', freq: 392.0, isBlack: false, keyHint: 'G' },
  { id: 'G#4', note: 'G#4', freq: 415.3, isBlack: true },
  { id: 'A4', note: 'A4', freq: 440.0, isBlack: false, keyHint: 'H' },
  { id: 'A#4', note: 'A#4', freq: 466.16, isBlack: true },
  { id: 'B4', note: 'B4', freq: 493.88, isBlack: false, keyHint: 'J' },
  { id: 'C5', note: 'C5', freq: 523.25, isBlack: false, keyHint: 'K' },
  { id: 'C#5', note: 'C#5', freq: 554.37, isBlack: true },
  { id: 'D5', note: 'D5', freq: 587.33, isBlack: false, keyHint: 'L' },
  { id: 'D#5', note: 'D#5', freq: 622.25, isBlack: true },
  { id: 'E5', note: 'E5', freq: 659.25, isBlack: false },
];

// Upbeat jazz-bright arpeggio inspired by La La Land & nostalgic pentatonic phrase for 诀别书
export const MELODY_PRESETS: Record<
  'lalaland' | 'juebieshu',
  { name: string; steps: { note: string; delayMs: number }[] }
> = {
  lalaland: {
    name: 'La La Land · Bright Motif',
    steps: [
      { note: 'A4', delayMs: 0 },
      { note: 'C#5', delayMs: 220 },
      { note: 'E5', delayMs: 440 },
      { note: 'D5', delayMs: 680 },
      { note: 'C#5', delayMs: 900 },
      { note: 'B4', delayMs: 1120 },
      { note: 'A4', delayMs: 1360 },
      { note: 'F#4', delayMs: 1620 },
      { note: 'G#4', delayMs: 1860 },
      { note: 'A4', delayMs: 2100 },
      { note: 'B4', delayMs: 2340 },
      { note: 'C#5', delayMs: 2620 },
      { note: 'E5', delayMs: 2920 },
    ],
  },
  juebieshu: {
    name: '诀别书 · 温柔旋律片段',
    steps: [
      { note: 'E4', delayMs: 0 },
      { note: 'G4', delayMs: 320 },
      { note: 'A4', delayMs: 640 },
      { note: 'C5', delayMs: 960 },
      { note: 'B4', delayMs: 1340 },
      { note: 'A4', delayMs: 1680 },
      { note: 'G4', delayMs: 2020 },
      { note: 'E4', delayMs: 2400 },
      { note: 'D4', delayMs: 2740 },
      { note: 'E4', delayMs: 3060 },
      { note: 'G4', delayMs: 3400 },
      { note: 'A4', delayMs: 3800 },
    ],
  },
};

class SpatialSoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = false;
  private ambientGain: GainNode | null = null;
  private ambientOsc1: OscillatorNode | null = null;
  private ambientOsc2: OscillatorNode | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setEnabled(next: boolean) {
    this.enabled = next;
    if (next) {
      this.startAmbient();
      this.playPulse();
    } else {
      this.stopAmbient();
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  private startAmbient() {
    const ctx = this.ensureContext();
    if (!ctx || this.ambientGain) return;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.016, ctx.currentTime + 1.4);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(240, ctx.currentTime);

    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(65.41, ctx.currentTime);

    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(98.0, ctx.currentTime);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc1.start();
    osc2.start();

    this.ambientGain = gain;
    this.ambientOsc1 = osc1;
    this.ambientOsc2 = osc2;
  }

  private stopAmbient() {
    if (!this.ctx || !this.ambientGain) return;
    const now = this.ctx.currentTime;
    try {
      this.ambientGain.gain.cancelScheduledValues(now);
      this.ambientGain.gain.setTargetAtTime(0.0001, now, 0.15);
      const o1 = this.ambientOsc1;
      const o2 = this.ambientOsc2;
      setTimeout(() => {
        try {
          o1?.stop();
          o2?.stop();
        } catch {
          // ignore
        }
      }, 450);
    } catch {
      // ignore
    }
    this.ambientGain = null;
    this.ambientOsc1 = null;
    this.ambientOsc2 = null;
  }

  public playHover() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.055);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.022, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  public playClick() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.09);

    gain.gain.setValueAtTime(0.036, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  public playPulse() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(196, now);
    osc.frequency.exponentialRampToValueAtTime(392, now + 0.28);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.045, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.48);
  }

  public playSonar() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.65);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.042, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.75);
  }

  public playDiscover() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const freqs = [523.25, 659.25, 783.99, 1046.5];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.065;
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.036, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.45);
    });
  }

  /**
   * Warm Rhodes / Electric Piano voice for the interactive 3D Keyboard!
   */
  public playPianoNote(noteName: string) {
    const def = PIANO_KEYS.find((k) => k.note === noteName);
    if (!def) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, now);
    masterGain.gain.linearRampToValueAtTime(0.16, now + 0.012);
    masterGain.gain.exponentialRampToValueAtTime(0.045, now + 0.28);
    masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.35);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2400, now);
    filter.frequency.exponentialRampToValueAtTime(620, now + 0.85);

    // Fundamental warm sine + glassy overtone tine
    const oscFund = ctx.createOscillator();
    oscFund.type = 'triangle';
    oscFund.frequency.setValueAtTime(def.freq, now);

    const oscTine = ctx.createOscillator();
    oscTine.type = 'sine';
    oscTine.frequency.setValueAtTime(def.freq * 2, now);
    const tineGain = ctx.createGain();
    tineGain.gain.setValueAtTime(0.32, now);
    tineGain.gain.exponentialRampToValueAtTime(0.01, now + 0.32);

    oscFund.connect(filter);
    oscTine.connect(tineGain);
    tineGain.connect(filter);
    filter.connect(masterGain);
    masterGain.connect(ctx.destination);

    oscFund.start(now);
    oscTine.start(now);
    oscFund.stop(now + 1.4);
    oscTine.stop(now + 1.4);
  }
}

export const soundEngine = new SpatialSoundEngine();
