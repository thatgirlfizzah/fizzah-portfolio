import {clamp} from '../utils/math';

export type SoundThemeMode = 'light' | 'dark';

export interface ThemeSoundscapeConfig {
  id: SoundThemeMode;
  label: string;
  breezeCutoffHz: number;
  breezeQ: number;
  breezeGain: number;
  padRootHz: number;
  padIntervals: number[];
  padGain: number;
  chimeScaleHz: number[];
  chimeGain: number;
  chimeMinIntervalMs: number;
  chimeMaxIntervalMs: number;
  accentKind: 'avian-flute' | 'nocturnal-cricket';
  accentGain: number;
}

export const THEME_SOUNDSCAPES: Record<SoundThemeMode, ThemeSoundscapeConfig> = {
  light: {
    id: 'light',
    label: 'Daytime Garden',
    breezeCutoffHz: 520,
    breezeQ: 0.72,
    breezeGain: 0.042,
    padRootHz: 220, // A3 warm botanical hum
    padIntervals: [1, 1.25, 1.5, 1.875], // Warm sunlit maj7/9 intervals
    padGain: 0.015,
    chimeScaleHz: [587.33, 659.25, 739.99, 880, 987.77, 1174.66], // D5, E5, F#5, A5, B5, D6
    chimeGain: 0.032,
    chimeMinIntervalMs: 6200,
    chimeMaxIntervalMs: 12500,
    accentKind: 'avian-flute',
    accentGain: 0.016,
  },
  dark: {
    id: 'dark',
    label: 'Nocturne',
    breezeCutoffHz: 320,
    breezeQ: 0.85,
    breezeGain: 0.035,
    padRootHz: 164.81, // E3 moonlit ambient tone
    padIntervals: [1, 1.1892, 1.4983, 1.7818], // Velvety minor-9 atmospheric intervals
    padGain: 0.018,
    chimeScaleHz: [440, 493.88, 587.33, 659.25, 783.99, 880], // A4, B4, D5, E5, G5, A5
    chimeGain: 0.028,
    chimeMinIntervalMs: 7400,
    chimeMaxIntervalMs: 14200,
    accentKind: 'nocturnal-cricket',
    accentGain: 0.013,
  },
};

export const AUDIO_LIMITS = {
  maxEffectVoices: 8,
  hoverCooldownMs: 170,
  clickCooldownMs: 45,
  chapterCooldownMs: 2600,
  themeCrossfadeSec: 1.65,
  muteFadeSec: 0.06,
  modalDuckGain: 0.56,
  preludeAmbientGain: 0.35,
} as const;

export const ARCHIVE_CHAPTER_IDS = [
  'opening',
  'about',
  'archive',
  'certifications',
  'observatory',
  'credentials',
  'education',
  'contact',
] as const;

export type ArchiveChapterId = (typeof ARCHIVE_CHAPTER_IDS)[number];

export interface ScrollAcousticInput {
  scrollProgress: number;
  velocityPxPerSec: number;
  chapterIndex: number;
  highestChapterReached: number;
  lastChapterCueAtMs: number;
  nowMs: number;
}

export interface ScrollAcousticOutput {
  breezeBoost: number;
  filterShiftHz: number;
  shouldTriggerChapterCue: boolean;
  nextHighestChapterReached: number;
  nextLastChapterCueAtMs: number;
}

/**
 * Pure scroll-to-sound calculator with velocity smoothing, gentle breeze lift,
 * and forward-only chapter arrival gating with cooldown so small back-and-forth
 * scrolls never spam repetitive chapter chimes.
 */
export function computeScrollAcousticState(input: ScrollAcousticInput): ScrollAcousticOutput {
  const absVelocity = Math.abs(input.velocityPxPerSec);
  // Subtle speeds (< 90px/s) create virtually zero extra noise
  const normalizedVel = clamp((absVelocity - 80) / 1450, 0, 1);
  const easedVel = normalizedVel * normalizedVel * (3 - 2 * normalizedVel);

  const breezeBoost = easedVel * 0.42;
  const filterShiftHz = easedVel * 200 + clamp(input.scrollProgress, 0, 1) * 75;

  const isForwardChapter = input.chapterIndex > input.highestChapterReached;
  const cooldownMet = input.nowMs - input.lastChapterCueAtMs >= AUDIO_LIMITS.chapterCooldownMs;
  const shouldTriggerChapterCue =
    input.chapterIndex > 0 && isForwardChapter && cooldownMet;

  return {
    breezeBoost,
    filterShiftHz,
    shouldTriggerChapterCue,
    nextHighestChapterReached: Math.max(input.highestChapterReached, input.chapterIndex),
    nextLastChapterCueAtMs: shouldTriggerChapterCue ? input.nowMs : input.lastChapterCueAtMs,
  };
}
