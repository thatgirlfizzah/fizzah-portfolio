export interface SceneThemePalette {
  fog: string;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  key: string;
  keyIntensity: number;
  rim: string;
  rimIntensity: number;
  exposure: number;
  seed: string;
  seedAttenuation: string;
  calyx: string;
  coreGlowColor: string;
  inner: [string, string, string];
  outer: [string, string, string];
  ringPrimary: string;
  ringSecondary: string;
  filament: string;
  tip: string;
  brass: string;
  frameSlate: string;
  baseDisc: string;
  baseDiscOpacity: number;
  pulseColor: string;
  pulseEmissive: string;
  conduits: string[];
  conduitOpacity: number;
  particles: {
    lily: string[];
    meadow: string[];
    leaves: string[];
    pollen: string[];
    lilyOpacity: number;
    meadowOpacity: number;
    leafOpacity: number;
    pollenOpacity: number;
    petalRoughness: number;
    petalSheen: number;
  };
  canvasOpacityFloor: number;
}

/**
 * Light Mode ("Daylight") — Sunlit vintage botanical palette with rich tonal separation
 * against warm parchment (#F1EBDD) without harsh dark outlines or excessive glow.
 */
export const LIGHT_SCENE_PALETTE: SceneThemePalette = {
  fog: '#F1EBDD',
  hemiSky: '#DAE6F0',
  hemiGround: '#D2B89F',
  hemiIntensity: 0.64,
  key: '#FFF1DB',
  keyIntensity: 1.44,
  rim: '#C88B93',
  rimIntensity: 0.96,
  exposure: 0.92,
  seed: '#D58F95',
  seedAttenuation: '#C17279',
  calyx: '#6E8C69',
  coreGlowColor: '#FFEFCC',
  inner: ['#D38E95', '#DCA982', '#C5838C'],
  outer: ['#8CAD86', '#A793C4', '#82ADC2'],
  ringPrimary: '#907244',
  ringSecondary: '#73917A',
  filament: '#8A6E40',
  tip: '#D6B45B',
  brass: '#8A6C3B',
  frameSlate: '#8A8375',
  baseDisc: '#CBBFA6',
  baseDiscOpacity: 0.72,
  pulseColor: '#B58034',
  pulseEmissive: '#9B6826',
  conduits: [
    '#B86B72',
    '#C17A81',
    '#C48B62',
    '#8771AA',
    '#5788A0',
    '#4F868B',
    '#628E60',
    '#567A54',
    '#B3913D',
    '#947B5B',
  ],
  conduitOpacity: 0.86,
  particles: {
    lily: ['#C57A81', '#D09084', '#B16A75', '#CC936B'],
    meadow: ['#CCA64C', '#927BB4', '#6997B0', '#C57A81'],
    leaves: ['#6D8E66', '#567753', '#819C76'],
    pollen: ['#C3993E', '#B56B73', '#68916C', '#678EA6'],
    lilyOpacity: 0.95,
    meadowOpacity: 0.93,
    leafOpacity: 0.92,
    pollenOpacity: 0.94,
    petalRoughness: 0.64,
    petalSheen: 0.32,
  },
  canvasOpacityFloor: 0.78,
};

/**
 * Dark Mode ("Nocturne") — Exact preserved visual baseline.
 * Do not modify without explicit approval.
 */
export const DARK_SCENE_PALETTE: SceneThemePalette = {
  fog: '#131815',
  hemiSky: '#5E7A89',
  hemiGround: '#322923',
  hemiIntensity: 0.68,
  key: '#E7C58D',
  keyIntensity: 1.55,
  rim: '#B48386',
  rimIntensity: 1.05,
  exposure: 0.96,
  seed: '#B9888B',
  seedAttenuation: '#E8C4C5',
  calyx: '#4E6552',
  coreGlowColor: '#FFE4B5',
  inner: ['#9E7074', '#A8866C', '#936B70'],
  outer: ['#6E8770', '#87789E', '#5F7C8A'],
  ringPrimary: '#C8AC78',
  ringSecondary: '#A8B5A2',
  filament: '#C7AE7E',
  tip: '#E6CC80',
  brass: '#C9AE7A',
  frameSlate: '#2C3730',
  baseDisc: '#222A24',
  baseDiscOpacity: 0.56,
  pulseColor: '#FFF6DB',
  pulseEmissive: '#D8B76A',
  conduits: [
    '#DCAEB0',
    '#E8C4C5',
    '#F1D4BD',
    '#DCCFE9',
    '#C9DFE8',
    '#B8D4D6',
    '#CBD9C2',
    '#AAB9A0',
    '#F2E5AB',
    '#E1D1B9',
  ],
  conduitOpacity: 0.62,
  particles: {
    lily: ['#E8C4C5', '#FBF9F2', '#DCAEB0', '#F1D4BD'],
    meadow: ['#F2E5AB', '#DCCFE9', '#C9DFE8', '#E8C4C5'],
    leaves: ['#CBD9C2', '#AAB9A0', '#B6C9B0'],
    pollen: ['#F2E5AB', '#E8C4C5', '#FBF9F2', '#C9DFE8'],
    lilyOpacity: 0.86,
    meadowOpacity: 0.82,
    leafOpacity: 0.78,
    pollenOpacity: 0.85,
    petalRoughness: 0.42,
    petalSheen: 0.7,
  },
  canvasOpacityFloor: 0,
};

export function getSceneThemePalette(isDark: boolean): SceneThemePalette {
  return isDark ? DARK_SCENE_PALETTE : LIGHT_SCENE_PALETTE;
}
