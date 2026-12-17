import {AUDIO_LIMITS} from './audioConfig';
import type {AudioEventName, AudioEventPayload} from './audioEvents';
import type {AudioController} from './AudioController';

const SKILL_HARMONIC_RATIOS = [1, 1.125, 1.25, 1.333, 1.5, 1.667, 1.875, 2, 2.25, 2.5, 2.667];

export class InteractionEngine {
  private controller: AudioController;

  constructor(controller: AudioController) {
    this.controller = controller;
  }

  public trigger(event: AudioEventName, payload: AudioEventPayload = {}): void {
    if (!this.controller.isReady()) {
      return;
    }

    switch (event) {
      case 'hover-soft':
        if (this.controller.canPlayEvent('hover', AUDIO_LIMITS.hoverCooldownMs)) {
          this.playSoftHover(false);
        }
        break;
      case 'hover-specimen':
        if (this.controller.canPlayEvent('hover', AUDIO_LIMITS.hoverCooldownMs)) {
          this.playSoftHover(true);
        }
        break;
      case 'ui-toggle':
        if (this.controller.canPlayEvent('ui-toggle', AUDIO_LIMITS.clickCooldownMs)) {
          this.playDelicateTap(660, 0.032, 0.07);
        }
        break;
      case 'ui-tick':
      case 'filter-select':
        if (this.controller.canPlayEvent('ui-tick', AUDIO_LIMITS.clickCooldownMs)) {
          this.playDelicateTap(523.25, 0.04, 0.09);
        }
        break;
      case 'nav-open':
        if (this.controller.canPlayEvent('nav', 80)) {
          this.playWarmPair(440, 587.33, 0.042, 0.16);
        }
        break;
      case 'nav-close':
        if (this.controller.canPlayEvent('nav', 80)) {
          this.playWarmPair(587.33, 440, 0.038, 0.14);
        }
        break;
      case 'observatory-domain':
        if (this.controller.canPlayEvent('obs-domain', 90)) {
          this.playWarmPair(392, 587.33, 0.048, 0.28);
        }
        break;
      case 'observatory-skill':
        if (this.controller.canPlayEvent('obs-skill', 80)) {
          const idx = Math.abs(payload.skillIndex ?? 0) % SKILL_HARMONIC_RATIOS.length;
          const freq = 392 * SKILL_HARMONIC_RATIOS[idx];
          this.playCrystalTone(freq, 0.045, 0.34);
        }
        break;
      case 'project-open':
        if (this.controller.canPlayEvent('modal', 120)) {
          this.playWarmPair(329.63, 493.88, 0.06, 0.36);
        }
        break;
      case 'project-close':
        if (this.controller.canPlayEvent('modal', 120)) {
          this.playWarmPair(493.88, 329.63, 0.046, 0.26);
        }
        break;
      case 'document-open':
        if (this.controller.canPlayEvent('doc', 120)) {
          this.playParchmentBrush(0.085);
          this.playCrystalTone(587.33, 0.035, 0.26);
        }
        break;
      case 'document-close':
        if (this.controller.canPlayEvent('doc', 120)) {
          this.playParchmentBrush(0.06);
          this.playCrystalTone(440, 0.028, 0.2);
        }
        break;
      case 'chapter-enter':
        if (this.controller.canPlayEvent('chapter', AUDIO_LIMITS.chapterCooldownMs)) {
          const step = (payload.chapterIndex ?? 1) % 5;
          const notes = [440, 493.88, 587.33, 659.25, 739.99];
          this.playCrystalTone(notes[step], 0.034, 0.55);
        }
        break;
      case 'entrance-click':
        this.playDelicateTap(587.33, 0.048, 0.14);
        break;
      default:
        break;
    }
  }

  private playSoftHover(isSpecimen: boolean): void {
    const release = this.controller.tryAcquireEffectVoice();
    const ctx = this.controller.getContext();
    const bus = this.controller.getEffectsBus();
    if (!release || !ctx || !bus) {
      release?.();
      return;
    }

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sine';
    const baseHz = isSpecimen ? 740 : 540;
    osc.frequency.setValueAtTime(baseHz, now);
    osc.frequency.exponentialRampToValueAtTime(baseHz * 1.12, now + 0.055);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1600, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(isSpecimen ? 0.022 : 0.015, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(bus);

    osc.start(now);
    osc.stop(now + 0.085);
    osc.onended = () => {
      osc.disconnect();
      filter.disconnect();
      gain.disconnect();
      release();
    };
  }

  private playDelicateTap(freq: number, peak: number, durationSec: number): void {
    const release = this.controller.tryAcquireEffectVoice();
    const ctx = this.controller.getContext();
    const bus = this.controller.getEffectsBus();
    if (!release || !ctx || !bus) {
      release?.();
      return;
    }

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.88, now + durationSec);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peak, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(bus);

    osc.start(now);
    osc.stop(now + durationSec + 0.015);
    osc.onended = () => {
      osc.disconnect();
      gain.disconnect();
      release();
    };
  }

  private playCrystalTone(freq: number, peak: number, durationSec: number): void {
    const release = this.controller.tryAcquireEffectVoice();
    const ctx = this.controller.getContext();
    const bus = this.controller.getEffectsBus();
    if (!release || !ctx || !bus) {
      release?.();
      return;
    }

    const now = ctx.currentTime;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 1.5, now);

    const subGain = ctx.createGain();
    subGain.gain.setValueAtTime(0.24, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peak, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc1.connect(gain);
    osc2.connect(subGain);
    subGain.connect(gain);
    gain.connect(bus);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + durationSec + 0.02);
    osc2.stop(now + durationSec + 0.02);
    osc1.onended = () => {
      osc1.disconnect();
      osc2.disconnect();
      subGain.disconnect();
      gain.disconnect();
      release();
    };
  }

  private playWarmPair(f1: number, f2: number, peak: number, durationSec: number): void {
    const release = this.controller.tryAcquireEffectVoice();
    const ctx = this.controller.getContext();
    const bus = this.controller.getEffectsBus();
    if (!release || !ctx || !bus) {
      release?.();
      return;
    }

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(f1, now);
    osc.frequency.exponentialRampToValueAtTime(f2, now + durationSec * 0.45);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peak, now + 0.022);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(bus);

    osc.start(now);
    osc.stop(now + durationSec + 0.02);
    osc.onended = () => {
      osc.disconnect();
      filter.disconnect();
      gain.disconnect();
      release();
    };
  }

  private playParchmentBrush(peak: number): void {
    const release = this.controller.tryAcquireEffectVoice();
    const ctx = this.controller.getContext();
    const bus = this.controller.getEffectsBus();
    const assets = this.controller.getAssets();
    if (!release || !ctx || !bus || !assets) {
      release?.();
      return;
    }

    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = assets.parchmentBrush;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2100, now);
    filter.Q.setValueAtTime(0.8, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(peak, now);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(bus);

    src.start(now);
    src.onended = () => {
      src.disconnect();
      filter.disconnect();
      gain.disconnect();
      release();
    };
  }
}
