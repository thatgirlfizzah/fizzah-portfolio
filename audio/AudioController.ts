import {AUDIO_LIMITS} from './audioConfig';
import type {AudioPreferences} from './audioPreferences';
import {getSoundAssetBank, type SoundAssetBank} from './soundAssets';

export interface ActiveVoiceHandle {
  stop: (immediate?: boolean) => void;
}

export class AudioController {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambientBus: GainNode | null = null;
  private effectsBus: GainNode | null = null;
  private transitionBus: GainNode | null = null;
  private reverbSend: GainNode | null = null;
  private convolver: ConvolverNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private assets: SoundAssetBank | null = null;

  private unlocked = false;
  private disposed = false;
  private isTabHidden = false;
  private activeEffectCount = 0;
  private activeVoices = new Set<ActiveVoiceHandle>();
  private lastEventTimestamps = new Map<string, number>();

  private prefs: AudioPreferences = {
    enabled: false,
    masterVolume: 0.58,
    ambientLevel: 0.35,
    effectsLevel: 0.68,
  };

  public ensureContext(): AudioContext | null {
    if (this.disposed || typeof window === 'undefined') {
      return null;
    }
    if (this.ctx) {
      return this.ctx;
    }

    const AudioCtxCtor =
      window.AudioContext ||
      (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;

    if (!AudioCtxCtor) {
      return null;
    }

    try {
      const ctx = new AudioCtxCtor({latencyHint: 'interactive'});
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-14, ctx.currentTime);
      compressor.knee.setValueAtTime(18, ctx.currentTime);
      compressor.ratio.setValueAtTime(3.6, ctx.currentTime);
      compressor.attack.setValueAtTime(0.008, ctx.currentTime);
      compressor.release.setValueAtTime(0.22, ctx.currentTime);

      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0, ctx.currentTime);

      const ambientBus = ctx.createGain();
      ambientBus.gain.setValueAtTime(Math.pow(this.prefs.ambientLevel, 1.8), ctx.currentTime);

      const effectsBus = ctx.createGain();
      effectsBus.gain.setValueAtTime(Math.pow(this.prefs.effectsLevel, 1.4), ctx.currentTime);

      const transitionBus = ctx.createGain();
      transitionBus.gain.setValueAtTime(Math.pow(this.prefs.effectsLevel, 1.4), ctx.currentTime);

      const assets = getSoundAssetBank(ctx);
      const convolver = ctx.createConvolver();
      convolver.buffer = assets.gardenImpulse;

      const reverbSend = ctx.createGain();
      reverbSend.gain.setValueAtTime(0.28, ctx.currentTime);

      ambientBus.connect(masterGain);
      effectsBus.connect(masterGain);
      effectsBus.connect(reverbSend);
      transitionBus.connect(masterGain);
      transitionBus.connect(reverbSend);
      reverbSend.connect(convolver);
      convolver.connect(masterGain);

      masterGain.connect(compressor);
      compressor.connect(ctx.destination);

      this.ctx = ctx;
      this.masterGain = masterGain;
      this.ambientBus = ambientBus;
      this.effectsBus = effectsBus;
      this.transitionBus = transitionBus;
      this.reverbSend = reverbSend;
      this.convolver = convolver;
      this.compressor = compressor;
      this.assets = assets;

      return ctx;
    } catch {
      return null;
    }
  }

  public async unlockFromGesture(): Promise<boolean> {
    const ctx = this.ensureContext();
    if (!ctx) {
      return false;
    }
    try {
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      this.unlocked = ctx.state === 'running' || ctx.state === 'suspended';
      this.syncBusGains(false);
      return true;
    } catch {
      return false;
    }
  }

  public isReady(): boolean {
    return Boolean(this.ctx && this.unlocked && this.prefs.enabled && !this.isTabHidden && !this.disposed);
  }

  public isUnlocked(): boolean {
    return this.unlocked;
  }

  public getContext(): AudioContext | null {
    return this.ctx;
  }

  public getAssets(): SoundAssetBank | null {
    return this.assets;
  }

  public getAmbientBus(): GainNode | null {
    return this.ambientBus;
  }

  public getEffectsBus(): GainNode | null {
    return this.effectsBus;
  }

  public getTransitionBus(): GainNode | null {
    return this.transitionBus;
  }

  public updatePreferences(next: AudioPreferences): void {
    const wasEnabled = this.prefs.enabled;
    this.prefs = {...next};
    this.syncBusGains(!next.enabled && wasEnabled);
    if (!next.enabled) {
      this.stopRegisteredVoices();
    }
  }

  public setTabHidden(hidden: boolean): void {
    this.isTabHidden = hidden;
    if (!this.ctx || !this.masterGain) {
      return;
    }
    this.syncBusGains(hidden);
    if (hidden) {
      if (this.ctx.state === 'running') {
        window.setTimeout(() => {
          if (this.isTabHidden && this.ctx && this.ctx.state === 'running') {
            void this.ctx.suspend().catch(() => {});
          }
        }, 120);
      }
    } else if (this.prefs.enabled && this.unlocked && this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
  }

  private syncBusGains(fastFade: boolean): void {
    if (!this.ctx || !this.masterGain || !this.ambientBus || !this.effectsBus || !this.transitionBus) {
      return;
    }
    const now = this.ctx.currentTime;
    const tau = fastFade ? 0.025 : 0.08;
    const targetMaster =
      this.prefs.enabled && this.unlocked && !this.isTabHidden
        ? Math.pow(this.prefs.masterVolume, 1.35)
        : 0;
    const targetAmbient = Math.pow(this.prefs.ambientLevel, 1.8);
    const targetEffects = Math.pow(this.prefs.effectsLevel, 1.4);

    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(targetMaster, now, tau);

    this.ambientBus.gain.cancelScheduledValues(now);
    this.ambientBus.gain.setTargetAtTime(targetAmbient, now, 0.08);

    this.effectsBus.gain.cancelScheduledValues(now);
    this.effectsBus.gain.setTargetAtTime(targetEffects, now, 0.05);

    this.transitionBus.gain.cancelScheduledValues(now);
    this.transitionBus.gain.setTargetAtTime(targetEffects, now, 0.05);
  }

  public canPlayEvent(key: string, cooldownMs: number): boolean {
    if (!this.isReady()) {
      return false;
    }
    const now = performance.now();
    const prev = this.lastEventTimestamps.get(key) ?? 0;
    if (now - prev < cooldownMs) {
      return false;
    }
    this.lastEventTimestamps.set(key, now);
    return true;
  }

  public tryAcquireEffectVoice(): (() => void) | null {
    if (!this.isReady()) {
      return null;
    }
    if (this.activeEffectCount >= AUDIO_LIMITS.maxEffectVoices) {
      return null;
    }
    this.activeEffectCount += 1;
    let released = false;
    return () => {
      if (!released) {
        released = true;
        this.activeEffectCount = Math.max(0, this.activeEffectCount - 1);
      }
    };
  }

  public registerVoice(handle: ActiveVoiceHandle): () => void {
    this.activeVoices.add(handle);
    return () => {
      this.activeVoices.delete(handle);
    };
  }

  public stopRegisteredVoices(): void {
    for (const voice of Array.from(this.activeVoices)) {
      voice.stop(true);
    }
    this.activeVoices.clear();
  }

  public dispose(): void {
    if (this.disposed) {
      return;
    }
    this.disposed = true;
    this.stopRegisteredVoices();
    try {
      this.ambientBus?.disconnect();
      this.effectsBus?.disconnect();
      this.transitionBus?.disconnect();
      this.reverbSend?.disconnect();
      this.convolver?.disconnect();
      this.masterGain?.disconnect();
      this.compressor?.disconnect();
      if (this.ctx && this.ctx.state !== 'closed') {
        void this.ctx.close().catch(() => {});
      }
    } catch {
      // Ignore cleanup errors on teardown
    }
    this.ctx = null;
  }
}
