import type {SoundThemeMode} from './audioConfig';
import type {AudioController} from './AudioController';

export class TransitionAudioEngine {
  private controller: AudioController;
  private scheduledTimers: number[] = [];

  constructor(controller: AudioController) {
    this.controller = controller;
  }

  public cancelPending(): void {
    for (const id of this.scheduledTimers) {
      window.clearTimeout(id);
    }
    this.scheduledTimers = [];
  }

  /**
   * Synchronized 6-stage botanical flower bloom audio sequence:
   * 1) Soft click -> 2) Bud awakening -> 3) Airy outer petal swell ->
   * 4) Rising inner harmonic -> 5) Delicate bloom chime -> 6) Garden ambience reveal
   */
  public playFlowerBloomSequence(durationMs: number, theme: SoundThemeMode): void {
    this.cancelPending();
    if (!this.controller.isReady()) {
      return;
    }

    const scale = Math.max(0.24, durationMs / 2350);
    const isDark = theme === 'dark';

    // 1. Soft activation touch (t = 0)
    this.playOrganicTone(isDark ? 392 : 440, 0.045, 0.14, 'triangle');

    // 2. Closed bud organic warmth awakening
    this.schedule(Math.round(90 * scale), () => {
      if (!this.controller.isReady()) return;
      this.playOrganicTone(isDark ? 220 : 261.63, 0.042, 0.55 * Math.max(0.5, scale), 'sine');
    });

    // 3. Outer petals separating -> airy filtered breeze swell
    this.schedule(Math.round(260 * scale), () => {
      if (!this.controller.isReady()) return;
      this.playAiryPetalSwell(1.1 * Math.max(0.42, scale), isDark ? 480 : 720, 0.095);
    });

    // 4. Inner petals unfolding -> rising warm harmonic shimmer
    const chord = isDark
      ? [329.63, 392.0, 493.88, 587.33] // E4, G4, B4, D5
      : [392.0, 493.88, 587.33, 739.99]; // G4, B4, D5, F#5

    chord.forEach((freq, idx) => {
      this.schedule(Math.round((560 + idx * 170) * scale), () => {
        if (!this.controller.isReady()) return;
        this.playOrganicTone(freq, 0.036, 1.05 * Math.max(0.45, scale), 'sine');
      });
    });

    // 5. Full open bloom chime as glowing center & floating particles emerge
    this.schedule(Math.round(1260 * scale), () => {
      if (!this.controller.isReady()) return;
      const topNote = isDark ? 880 : 1174.66;
      const fifthNote = isDark ? 659.25 : 880;
      this.playBloomChime(fifthNote, topNote, 0.052, 1.65 * Math.max(0.5, scale));
    });
  }

  public playReturnToEntrance(theme: SoundThemeMode): void {
    this.cancelPending();
    if (!this.controller.isReady()) {
      return;
    }
    const isDark = theme === 'dark';
    this.playAiryPetalSwell(0.48, isDark ? 420 : 620, 0.058);
    this.playBloomChime(isDark ? 493.88 : 587.33, isDark ? 329.63 : 392, 0.036, 0.68);
  }

  private schedule(delayMs: number, fn: () => void): void {
    const id = window.setTimeout(fn, delayMs);
    this.scheduledTimers.push(id);
  }

  private playAiryPetalSwell(durationSec: number, cutoffHz: number, peak: number): void {
    const ctx = this.controller.getContext();
    const bus = this.controller.getTransitionBus();
    const assets = this.controller.getAssets();
    if (!ctx || !bus || !assets) {
      return;
    }

    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = assets.breezeLoop;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(cutoffHz * 0.65, now);
    filter.frequency.exponentialRampToValueAtTime(cutoffHz * 1.35, now + durationSec * 0.6);
    filter.frequency.exponentialRampToValueAtTime(cutoffHz * 0.85, now + durationSec);
    filter.Q.setValueAtTime(1.1, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peak, now + durationSec * 0.42);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(bus);

    const unregister = this.controller.registerVoice({
      stop: () => {
        try {
          src.stop();
        } catch {
          // Ignore already stopped
        }
      },
    });

    src.start(now);
    src.stop(now + durationSec + 0.05);
    src.onended = () => {
      unregister();
      src.disconnect();
      filter.disconnect();
      gain.disconnect();
    };
  }

  private playOrganicTone(
    freq: number,
    peak: number,
    durationSec: number,
    type: OscillatorType
  ): void {
    const ctx = this.controller.getContext();
    const bus = this.controller.getTransitionBus();
    if (!ctx || !bus) {
      return;
    }

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2200, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peak, now + Math.min(0.08, durationSec * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(bus);

    const unregister = this.controller.registerVoice({
      stop: () => {
        try {
          osc.stop();
        } catch {
          // Ignore
        }
      },
    });

    osc.start(now);
    osc.stop(now + durationSec + 0.04);
    osc.onended = () => {
      unregister();
      osc.disconnect();
      filter.disconnect();
      gain.disconnect();
    };
  }

  private playBloomChime(f1: number, f2: number, peak: number, durationSec: number): void {
    this.playOrganicTone(f1, peak * 0.72, durationSec, 'sine');
    const id = window.setTimeout(() => {
      if (this.controller.isReady()) {
        this.playOrganicTone(f2, peak, durationSec * 0.92, 'sine');
      }
    }, 95);
    this.scheduledTimers.push(id);
  }
}
