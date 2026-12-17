export const AUDIO_STORAGE_KEY = 'fizzah-archive-audio';

export interface AudioPreferences {
  enabled: boolean;
  masterVolume: number;
  ambientLevel: number;
  effectsLevel: number;
}

export const DEFAULT_AUDIO_PREFERENCES: AudioPreferences = {
  enabled: false,
  masterVolume: 0.58,
  ambientLevel: 0.35,
  effectsLevel: 0.68,
};

export function clampAudioUnit(value: unknown, fallback: number): number {
  if (typeof value !== 'number' || Number.isNaN(value) || !Number.isFinite(value)) {
    return fallback;
  }
  return Math.min(1, Math.max(0, value));
}

export function normalizeAudioPreferences(raw: unknown): AudioPreferences {
  if (!raw || typeof raw !== 'object') {
    return {...DEFAULT_AUDIO_PREFERENCES};
  }
  const obj = raw as Record<string, unknown>;
  return {
    enabled: typeof obj.enabled === 'boolean' ? obj.enabled : DEFAULT_AUDIO_PREFERENCES.enabled,
    masterVolume: clampAudioUnit(obj.masterVolume, DEFAULT_AUDIO_PREFERENCES.masterVolume),
    ambientLevel: clampAudioUnit(obj.ambientLevel, DEFAULT_AUDIO_PREFERENCES.ambientLevel),
    effectsLevel: clampAudioUnit(obj.effectsLevel, DEFAULT_AUDIO_PREFERENCES.effectsLevel),
  };
}

export function loadAudioPreferences(storage?: Pick<Storage, 'getItem'> | null): AudioPreferences {
  const targetStorage =
    storage !== undefined
      ? storage
      : typeof window !== 'undefined'
        ? window.localStorage
        : null;
  if (!targetStorage) {
    return {...DEFAULT_AUDIO_PREFERENCES};
  }
  try {
    const raw = targetStorage.getItem(AUDIO_STORAGE_KEY);
    if (!raw) {
      return {...DEFAULT_AUDIO_PREFERENCES};
    }
    return normalizeAudioPreferences(JSON.parse(raw));
  } catch {
    return {...DEFAULT_AUDIO_PREFERENCES};
  }
}

export function saveAudioPreferences(
  prefs: AudioPreferences,
  storage?: Pick<Storage, 'setItem'> | null
): void {
  const targetStorage =
    storage !== undefined
      ? storage
      : typeof window !== 'undefined'
        ? window.localStorage
        : null;
  if (!targetStorage) {
    return;
  }
  try {
    const normalized = normalizeAudioPreferences(prefs);
    targetStorage.setItem(AUDIO_STORAGE_KEY, JSON.stringify(normalized));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}
