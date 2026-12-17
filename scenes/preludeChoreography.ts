import {clamp, lerp, smoothstep} from '../utils/math';

export type PreludeStage = 'closed' | 'blooming' | 'revealing' | 'entered' | 'returning';

export const PRELUDE_BLOOM_DURATION_MS = 2350;
export const PRELUDE_REDUCED_DURATION_MS = 480;
export const PRELUDE_RETURN_DURATION_MS = 420;

export interface PreludeChoreographyState {
  progress: number;
  budWeight: number;
  blendToHero: number;
  outerPetalAngles: number[];
  innerPetalAngles: number[];
  innerPetalScale: number;
  petalTiltZ: number[];
  stamenScale: number;
  coreGlow: number;
  burstProgress: number;
  ringSpreadMod: number;
  ringOpacityMod: number;
  calyxScale: number;
  uiOpacity: number;
  uiTranslateY: number;
  veilOpacity: number;
  homepageOpacity: number;
  homepageTranslateY: number;
  preludeScale: number;
  preludeOffsetY: number;
  preludeCamZ: number;
  preludeCamY: number;
  preludeLookY: number;
}

function easeOutCubic(t: number): number {
  const x = clamp(t, 0, 1);
  return 1 - Math.pow(1 - x, 3);
}

function easeInOutSine(t: number): number {
  const x = clamp(t, 0, 1);
  return -(Math.cos(Math.PI * x) - 1) / 2;
}

/**
 * Computes deterministic, zero-allocation-friendly choreography targets for the
 * closed-bud -> blooming lily -> homepage gateway sequence.
 */
export function computePreludeChoreography(
  rawProgress: number,
  isMobile: boolean,
  heroOuterAngle: number,
  heroInnerAngle: number
): PreludeChoreographyState {
  const p = clamp(rawProgress, 0, 1);

  // Smooth handoff from centered gateway bud (1) to homepage hero pose (0)
  const blendToHero = smoothstep(0.56, 1.0, p);
  const budWeight = 1 - blendToHero;

  // Gentle anticipation breath before petals part (0.0 -> 0.14)
  const anticipation = Math.sin(clamp(p / 0.14, 0, 1) * Math.PI) * 0.032;

  // Outer calyx petals unfold earlier (0.08 -> 0.56) with per-petal organic stagger
  const outerPetalAngles: number[] = [];
  const petalTiltZ: number[] = [];
  for (let i = 0; i < 6; i++) {
    const stagger = (i % 3) * 0.042 + Math.floor(i / 3) * 0.025;
    const localT = smoothstep(0.08 + stagger, 0.56 + stagger, p);
    const closedAngle = -0.095 + (i % 2 === 0 ? -0.008 : 0.008);
    const openPeakAngle = 0.72 + (i % 2 === 0 ? 0.02 : -0.02);
    const bloomedAngle = lerp(closedAngle, openPeakAngle, easeOutCubic(localT));
    outerPetalAngles.push(lerp(bloomedAngle, heroOuterAngle, blendToHero));
    petalTiltZ.push(Math.sin(localT * Math.PI) * (i % 2 === 0 ? 0.055 : -0.055) * budWeight);
  }

  // Inner silk petals stay neatly nested inside outer petals while closed, then unfold with delay (0.22 -> 0.74)
  const innerPetalAngles: number[] = [];
  for (let i = 0; i < 6; i++) {
    const stagger = (i % 3) * 0.045 + Math.floor(i / 3) * 0.028;
    const localT = smoothstep(0.22 + stagger, 0.72 + stagger, p);
    const closedAngle = -0.115 + (i % 2 === 0 ? -0.006 : 0.006);
    const openPeakAngle = 0.52 + (i % 2 === 0 ? 0.018 : -0.018);
    const bloomedAngle = lerp(closedAngle, openPeakAngle, easeOutCubic(localT));
    innerPetalAngles.push(lerp(bloomedAngle, heroInnerAngle, blendToHero));
  }

  const innerPetalScale = lerp(0.84, 1.0, easeOutCubic(smoothstep(0.18, 0.72, p)));

  // Golden stamens subtly unfurl as inner petals part
  const stamenT = smoothstep(0.28, 0.74, p);
  const stamenScale = lerp(0.54, 1.0, easeOutCubic(stamenT));

  // Inner luminous glow swells once petals part, then softens cleanly into the hero scene
  const glowRise = smoothstep(0.28, 0.62, p);
  const glowFade = 1 - smoothstep(0.72, 1.0, p);
  const coreGlow = clamp(0.14 * budWeight + glowRise * glowFade * 0.96, 0, 1);

  // Subtle petals/pollen emerge radially from center during 0.36 -> 0.98
  const burstProgress = smoothstep(0.36, 0.98, p);

  // Orbital rings whisper around the closed bud, then emerge & expand cleanly during bloom
  const ringExpand = smoothstep(0.26, 0.88, p);
  const ringSpreadMod = lerp(0.76, 1.0, easeInOutSine(ringExpand));
  const ringOpacityMod = lerp(0.14, 1.0, easeInOutSine(ringExpand));

  // Subtle sage calyx cup cradles the closed bud and tucks cleanly into the hero sculpture
  const calyxScale = lerp(1.0, 0.58, blendToHero);

  // Intro typography ("FIZZAH IMTIAZ" + "ENTER ARCHIVE") dissolves gracefully as bloom opens
  const uiFade = smoothstep(0.06, 0.42, p);
  const uiOpacity = clamp(1 - uiFade, 0, 1);
  const uiTranslateY = -uiFade * 18;

  // Veil fades smoothly into full homepage background & hero typography
  const revealT = smoothstep(0.64, 1.0, p);
  const veilOpacity = clamp(1 - revealT, 0, 1);
  const homepageOpacity = clamp(smoothstep(0.66, 1.0, p), 0, 1);
  const homepageTranslateY = (1 - homepageOpacity) * 14;

  // Centered bud framing -> glides smoothly into hero composition
  const basePreludeScale = isMobile ? 0.68 : 1.04;
  const preludeScale = basePreludeScale * (1 - anticipation) + Math.sin(smoothstep(0.25, 0.72, p) * Math.PI) * 0.05;

  return {
    progress: p,
    budWeight,
    blendToHero,
    outerPetalAngles,
    innerPetalAngles,
    innerPetalScale,
    petalTiltZ,
    stamenScale,
    coreGlow,
    burstProgress,
    ringSpreadMod,
    ringOpacityMod,
    calyxScale,
    uiOpacity,
    uiTranslateY,
    veilOpacity,
    homepageOpacity,
    homepageTranslateY,
    preludeScale,
    preludeOffsetY: isMobile ? 0.02 : 0.04,
    preludeCamZ: isMobile ? 6.45 : 5.5,
    preludeCamY: 0.2,
    preludeLookY: 0.14,
  };
}
