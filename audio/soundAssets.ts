export interface SoundAssetBank {
  gardenImpulse: AudioBuffer;
  breezeLoop: AudioBuffer;
  parchmentBrush: AudioBuffer;
}

/**
 * Creates a soft, warm botanical garden impulse response (gentle early air + low-pass damped tail)
 * for cohesive spatial character without muddy reverb.
 */
function createGardenImpulse(ctx: AudioContext): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const durationSec = 1.75;
  const length = Math.floor(sampleRate * durationSec);
  const buffer = ctx.createBuffer(2, length, sampleRate);

  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < length; i++) {
      const t = i / length;
      const env = Math.pow(1 - t, 2.75) * Math.min(1, i / (sampleRate * 0.018));
      const white = Math.random() * 2 - 1;
      // Progressive low-pass damping so higher frequencies decay softly
      const coeff = 0.24 - t * 0.16;
      lp = lp + coeff * (white - lp);
      data[i] = lp * env * 0.72;
    }
  }
  return buffer;
}

/**
 * Creates a seamless 6-second organic pink-noise buffer for natural breeze and foliage shimmer.
 */
function createSeamlessBreezeBuffer(ctx: AudioContext): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const durationSec = 6;
  const length = sampleRate * durationSec;
  const fadeLen = Math.floor(sampleRate * 0.35);
  const buffer = ctx.createBuffer(2, length, sampleRate);

  for (let ch = 0; ch < 2; ch++) {
    const raw = new Float32Array(length + fadeLen);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;
    for (let i = 0; i < raw.length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      const pink = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.06;
      b6 = white * 0.115926;
      raw[i] = pink;
    }

    const out = buffer.getChannelData(ch);
    for (let i = 0; i < length; i++) {
      if (i < fadeLen) {
        const w = i / fadeLen;
        out[i] = raw[i] * w + raw[length + i] * (1 - w);
      } else {
        out[i] = raw[i];
      }
    }
  }
  return buffer;
}

/**
 * Creates a delicate tactile parchment/paper grain buffer for certificate and résumé sheets.
 */
function createParchmentBrushBuffer(ctx: AudioContext): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const durationSec = 0.34;
  const length = Math.floor(sampleRate * durationSec);
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);

  let prev = 0;
  for (let i = 0; i < length; i++) {
    const t = i / length;
    const attack = Math.min(1, t / 0.14);
    const decay = Math.pow(1 - t, 1.85);
    const ripple = 0.78 + 0.22 * Math.sin(t * Math.PI * 3.5);
    const white = Math.random() * 2 - 1;
    // Gentle band-shaped fiber texture
    const hp = white - prev * 0.48;
    prev = white * 0.65;
    data[i] = hp * attack * decay * ripple * 0.32;
  }
  return buffer;
}

const bankCache = new WeakMap<AudioContext, SoundAssetBank>();

export function getSoundAssetBank(ctx: AudioContext): SoundAssetBank {
  const existing = bankCache.get(ctx);
  if (existing) {
    return existing;
  }
  const bank: SoundAssetBank = {
    gardenImpulse: createGardenImpulse(ctx),
    breezeLoop: createSeamlessBreezeBuffer(ctx),
    parchmentBrush: createParchmentBrushBuffer(ctx),
  };
  bankCache.set(ctx, bank);
  return bank;
}
