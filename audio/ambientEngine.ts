import {AUDIO_LIMITS, THEME_SOUNDSCAPES, type SoundThemeMode} from './audioConfig';
import type {AudioController} from './AudioController';

interface ThemeLayerNodes {
  bus: GainNode;
  breezeSource: AudioBufferSourceNode;
  breezeFilter: BiquadFilterNode;
  breezeGain: GainNode;
  padOscs: OscillatorNode[];
  padGains: GainNode[];
  padLfo: OscillatorNode;
  padLfoGain: GainNode;
}

export class AmbientEngine {
  private controller: AudioController;
  private started = false;
  private running = false;
  private currentTheme: SoundThemeMode = 'light';
  private modalDucked = false;
  private inPrelude = false;
  private scrollBreezeBoost = 0;
  private scrollFilterShiftHz = 0;

  private ambientEnvelopeGain: GainNode | null = null;
  private lightLayer: ThemeLayerNodes | null = null;
  private darkLayer: ThemeLayerNodes | null = null;
  private accentTimerId = 0;

  constructor(controller: AudioController) {
    this.controller = controller;
  }

  public start(theme: SoundThemeMode, inPrelude: boolean): void {
    this.currentTheme = theme;
    this.inPrelude = inPrelude;
    if (!this.controller.isReady()) {
      return;
    }

    const ctx = this.controller.getContext();
    const ambientBus = this.controller.getAmbientBus();
    const assets = this.controller.getAssets();
    if (!ctx || !ambientBus || !assets) {
      return;
    }

    if (!this.started) {
      this.started = true;
      const env = ctx.createGain();
      env.gain.setValueAtTime(0, ctx.currentTime);
      env.connect(ambientBus);
      this.ambientEnvelopeGain = env;

      this.lightLayer = this.createThemeLayer(ctx, assets.breezeLoop, env, 'light');
      this.darkLayer = this.createThemeLayer(ctx, assets.breezeLoop, env, 'dark');

      const now = ctx.currentTime;
      this.lightLayer.bus.gain.setValueAtTime(theme === 'light' ? 1 : 0, now);
      this.darkLayer.bus.gain.setValueAtTime(theme === 'dark' ? 1 : 0, now);
    }

    this.running = true;
    this.syncAmbientEnvelope(0.95);
    this.scheduleNextAccent();
  }

  public stop(fast = false): void {
    this.running = false;
    window.clearTimeout(this.accentTimerId);
    this.accentTimerId = 0;

    const ctx = this.controller.getContext();
    if (ctx && this.ambientEnvelopeGain) {
      const now = ctx.currentTime;
      this.ambientEnvelopeGain.gain.cancelScheduledValues(now);
      this.ambientEnvelopeGain.gain.setTargetAtTime(0, now, fast ? 0.04 : 0.25);
    }
  }

  public setTheme(theme: SoundThemeMode): void {
    this.currentTheme = theme;
    const ctx = this.controller.getContext();
    if (!ctx || !this.lightLayer || !this.darkLayer) {
      return;
    }
    const now = ctx.currentTime;
    const tau = AUDIO_LIMITS.themeCrossfadeSec * 0.35;

    this.lightLayer.bus.gain.cancelScheduledValues(now);
    this.lightLayer.bus.gain.setTargetAtTime(theme === 'light' ? 1 : 0, now, tau);

    this.darkLayer.bus.gain.cancelScheduledValues(now);
    this.darkLayer.bus.gain.setTargetAtTime(theme === 'dark' ? 1 : 0, now, tau);
  }

  public setInPrelude(inPrelude: boolean): void {
    this.inPrelude = inPrelude;
    if (this.running) {
      this.syncAmbientEnvelope(0.45);
    }
  }

  public setModalDuck(ducked: boolean): void {
    this.modalDucked = ducked;
    if (this.running) {
      this.syncAmbientEnvelope(0.24);
    }
  }

  public applyScrollModulation(breezeBoost: number, filterShiftHz: number): void {
    this.scrollBreezeBoost = breezeBoost;
    this.scrollFilterShiftHz = filterShiftHz;

    const ctx = this.controller.getContext();
    if (!ctx || !this.running) {
      return;
    }
    const now = ctx.currentTime;
    this.updateLayerBreeze(this.lightLayer, 'light', now);
    this.updateLayerBreeze(this.darkLayer, 'dark', now);
  }

  private updateLayerBreeze(layer: ThemeLayerNodes | null, mode: SoundThemeMode, now: number): void {
    if (!layer) {
      return;
    }
    const cfg = THEME_SOUNDSCAPES[mode];
    const targetCutoff = cfg.breezeCutoffHz + this.scrollFilterShiftHz;
    const targetGain = cfg.breezeGain * (1 + this.scrollBreezeBoost);

    layer.breezeFilter.frequency.setTargetAtTime(targetCutoff, now, 0.16);
    layer.breezeGain.gain.setTargetAtTime(targetGain, now, 0.16);
  }

  private syncAmbientEnvelope(tau: number): void {
    const ctx = this.controller.getContext();
    if (!ctx || !this.ambientEnvelopeGain) {
      return;
    }
    const now = ctx.currentTime;
    let target = this.running && this.controller.isReady() ? 1 : 0;
    if (this.inPrelude) {
      target *= AUDIO_LIMITS.preludeAmbientGain;
    }
    if (this.modalDucked) {
      target *= AUDIO_LIMITS.modalDuckGain;
    }
    this.ambientEnvelopeGain.gain.cancelScheduledValues(now);
    this.ambientEnvelopeGain.gain.setTargetAtTime(target, now, tau);
  }

  private createThemeLayer(
    ctx: AudioContext,
    breezeBuffer: AudioBuffer,
    destination: GainNode,
    mode: SoundThemeMode
  ): ThemeLayerNodes {
    const cfg = THEME_SOUNDSCAPES[mode];
    const now = ctx.currentTime;

    const bus = ctx.createGain();
    bus.gain.setValueAtTime(0, now);
    bus.connect(destination);

    // 1. Filtered organic breeze
    const breezeSource = ctx.createBufferSource();
    breezeSource.buffer = breezeBuffer;
    breezeSource.loop = true;
    breezeSource.loopStart = 0;
    breezeSource.loopEnd = breezeBuffer.duration;

    const breezeFilter = ctx.createBiquadFilter();
    breezeFilter.type = 'bandpass';
    breezeFilter.frequency.setValueAtTime(cfg.breezeCutoffHz, now);
    breezeFilter.Q.setValueAtTime(cfg.breezeQ, now);

    const breezeGain = ctx.createGain();
    breezeGain.gain.setValueAtTime(cfg.breezeGain, now);

    breezeSource.connect(breezeFilter);
    breezeFilter.connect(breezeGain);
    breezeGain.connect(bus);
    breezeSource.start(now, mode === 'dark' ? 2.5 : 0);

    // 2. Soft breathing botanical harmonic pad (ultra-slow LFO so silence/space breathes naturally)
    const padBus = ctx.createGain();
    padBus.gain.setValueAtTime(cfg.padGain, now);

    const padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.setValueAtTime(mode === 'light' ? 760 : 520, now);
    padBus.connect(padFilter);
    padFilter.connect(bus);

    const padLfo = ctx.createOscillator();
    padLfo.type = 'sine';
    padLfo.frequency.setValueAtTime(mode === 'light' ? 0.085 : 0.065, now);

    const padLfoGain = ctx.createGain();
    padLfoGain.gain.setValueAtTime(cfg.padGain * 0.45, now);
    padLfo.connect(padLfoGain);
    padLfoGain.connect(padBus.gain);
    padLfo.start(now);

    const padOscs: OscillatorNode[] = [];
    const padGains: GainNode[] = [];

    cfg.padIntervals.forEach((ratio, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(cfg.padRootHz * ratio, now);
      osc.detune.setValueAtTime((idx - 1.5) * 3.5, now);

      const g = ctx.createGain();
      g.gain.setValueAtTime(idx === 0 ? 0.42 : 0.22 / idx, now);

      osc.connect(g);
      g.connect(padBus);
      osc.start(now);

      padOscs.push(osc);
      padGains.push(g);
    });

    return {
      bus,
      breezeSource,
      breezeFilter,
      breezeGain,
      padOscs,
      padGains,
      padLfo,
      padLfoGain,
    };
  }

  private scheduleNextAccent(): void {
    window.clearTimeout(this.accentTimerId);
    if (!this.running) {
      return;
    }
    const cfg = THEME_SOUNDSCAPES[this.currentTheme];
    const delay =
      cfg.chimeMinIntervalMs +
      Math.random() * (cfg.chimeMaxIntervalMs - cfg.chimeMinIntervalMs);

    this.accentTimerId = window.setTimeout(() => {
      if (!this.running || !this.controller.isReady()) {
        return;
      }
      this.playOrganicAmbientDetail();
      this.scheduleNextAccent();
    }, delay);
  }

  private playOrganicAmbientDetail(): void {
    const ctx = this.controller.getContext();
    const ambientBus = this.controller.getAmbientBus();
    if (!ctx || !ambientBus || !this.ambientEnvelopeGain) {
      return;
    }

    const cfg = THEME_SOUNDSCAPES[this.currentTheme];
    const now = ctx.currentTime;

    // 45% chance of delicate garden chime harmonic; 55% chance of soft theme character voice (or quiet rest)
    if (Math.random() < 0.48) {
      const freq = cfg.chimeScaleHz[Math.floor(Math.random() * cfg.chimeScaleHz.length)];
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      const peak = cfg.chimeGain * (this.inPrelude ? 0.55 : 0.9);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(peak, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.6);

      osc.connect(gain);
      gain.connect(this.ambientEnvelopeGain);
      osc.start(now);
      osc.stop(now + 2.65);
      osc.onended = () => {
        osc.disconnect();
        gain.disconnect();
      };
      return;
    }

    if (cfg.accentKind === 'avian-flute') {
      // Gentle distant flute-like sunlit harmonic (2-note warm soft interval, never shrill chirp)
      const notes = [880, 987.77, 1174.66, 1318.51];
      const f1 = notes[Math.floor(Math.random() * notes.length)];
      const f2 = f1 * (Math.random() > 0.5 ? 1.122 : 0.891);
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(f1, now);
      osc.frequency.exponentialRampToValueAtTime(f2, now + 0.24);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1900, now);

      const peak = cfg.accentGain * (this.inPrelude ? 0.5 : 0.85);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(peak, now + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.52);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ambientEnvelopeGain);
      osc.start(now);
      osc.stop(now + 0.55);
      osc.onended = () => {
        osc.disconnect();
        filter.disconnect();
        gain.disconnect();
      };
    } else {
      // Soft moonlit distant cricket cadence (3 delicate warm pulses around 3.9kHz)
      const baseHz = 3850 + Math.random() * 320;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseHz, now);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(baseHz, now);
      filter.Q.setValueAtTime(6, now);

      const peak = cfg.accentGain * (this.inPrelude ? 0.5 : 0.9);
      gain.gain.setValueAtTime(0.0001, now);
      for (let pulse = 0; pulse < 3; pulse++) {
        const t0 = now + pulse * 0.14;
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.exponentialRampToValueAtTime(peak, t0 + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.095);
      }

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ambientEnvelopeGain);
      osc.start(now);
      osc.stop(now + 0.48);
      osc.onended = () => {
        osc.disconnect();
        filter.disconnect();
        gain.disconnect();
      };
    }
  }

  public dispose(): void {
    this.stop(true);
    const teardownLayer = (layer: ThemeLayerNodes | null) => {
      if (!layer) return;
      try {
        layer.breezeSource.stop();
        layer.breezeSource.disconnect();
        layer.breezeFilter.disconnect();
        layer.breezeGain.disconnect();
        layer.padLfo.stop();
        layer.padLfo.disconnect();
        layer.padLfoGain.disconnect();
        layer.padOscs.forEach((o) => {
          o.stop();
          o.disconnect();
        });
        layer.padGains.forEach((g) => g.disconnect());
        layer.bus.disconnect();
      } catch {
        // Ignore teardown errors
      }
    };
    teardownLayer(this.lightLayer);
    teardownLayer(this.darkLayer);
    this.lightLayer = null;
    this.darkLayer = null;
    this.ambientEnvelopeGain?.disconnect();
    this.ambientEnvelopeGain = null;
    this.started = false;
  }
}
