import test from 'node:test';
import assert from 'node:assert/strict';
import {clamp, lerp, mapRange, smoothstep} from '../utils/math';
import {buildMailtoHref, validateContactInput} from '../utils/mailto';
import {filterProjects} from '../projects/projectFilter';
import {projects} from '../projects/projectData';
import {computeBotanicalSceneTarget} from '../scenes/sceneController';
import {
  DARK_SCENE_PALETTE,
  getSceneThemePalette,
  LIGHT_SCENE_PALETTE,
} from '../scenes/scenePalettes';
import {getCursorThemeConfig} from '../components/cursor/BotanicalCursor';
import {resolveInitialTheme} from '../app/theme';
import {educationEntries} from '../data/education';
import {certificates} from '../data/achievements';
import {personalProfile} from '../data/personal';
import {skillEntries} from '../data/skills';
import {computeScrollbarWidth, shouldLenisPreventNode} from '../utils/scrollLock';
import {computePreludeChoreography} from '../scenes/preludeChoreography';
import {
  AUDIO_STORAGE_KEY,
  DEFAULT_AUDIO_PREFERENCES,
  loadAudioPreferences,
  normalizeAudioPreferences,
  saveAudioPreferences,
} from '../audio/audioPreferences';
import {
  AUDIO_LIMITS,
  computeScrollAcousticState,
  THEME_SOUNDSCAPES,
} from '../audio/audioConfig';

test('math utilities clamp, lerp, smoothstep, and mapRange accurately', () => {
  assert.equal(clamp(15, 0, 10), 10);
  assert.equal(clamp(-3, 0, 10), 0);
  assert.equal(lerp(10, 20, 0.5), 15);
  assert.equal(smoothstep(0, 1, 0), 0);
  assert.equal(smoothstep(0, 1, 1), 1);
  assert.equal(mapRange(5, 0, 10, 100, 200), 150);
});

test('contact validation catches empty or invalid fields and builds mailto URI', () => {
  const invalid = validateContactInput({
    senderName: '',
    senderEmail: 'not-an-email',
    subject: '',
    message: 'hi',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.senderName);
  assert.ok(invalid.errors.senderEmail);
  assert.ok(invalid.errors.message);

  const validInput = {
    senderName: 'Amina',
    senderEmail: 'amina@example.com',
    subject: 'Portfolio Inquiry',
    message: 'Loved exploring your Computer Science archive.',
  };
  const valid = validateContactInput(validInput);
  assert.equal(valid.valid, true);

  const href = buildMailtoHref('fizzahimtiaz.5@gmail.com', validInput);
  assert.ok(href.startsWith('mailto:fizzahimtiaz.5@gmail.com?'));
  assert.ok(href.includes('Portfolio%20Inquiry'));
  assert.ok(href.includes('Amina'));
});

test('project filter handles Featured, Category, and search queries', () => {
  assert.equal(filterProjects(projects, 'All').length, 5);
  assert.equal(filterProjects(projects, 'Selected').length, 3);
  assert.equal(filterProjects(projects, 'Systems & Algorithms').length, 2);
  const heapMatches = filterProjects(projects, 'All', 'Max-Heap');
  assert.equal(heapMatches.length, 1);
  assert.equal(heapMatches[0].slug, 'hospital-patient-scheduling');
});

test('3D scene controller transitions cleanly between Botanical field and Chapter 4 Observatory', () => {
  const start = computeBotanicalSceneTarget(0, 0, 0, false);
  const mid = computeBotanicalSceneTarget(0.5, 0.5, -0.5, false);
  const end = computeBotanicalSceneTarget(1, 0, 0, true);
  const obsOverview = computeBotanicalSceneTarget(0.6, 0.1, 0.1, false, 1, 'cpp', 'all');
  const obsSystems = computeBotanicalSceneTarget(0.6, 0.1, 0.1, false, 1, 'cpp', 'systems');
  const obsDb = computeBotanicalSceneTarget(0.6, 0.1, 0.1, false, 1, 'sql-server', 'databases');

  assert.ok(mid.bloomOpenness > start.bloomOpenness);
  assert.ok(start.sculptureOffsetX > 0);
  assert.equal(end.sculptureOffsetX, 0);
  assert.ok(mid.tiltY > 0);

  assert.equal(obsOverview.observatoryVisibility, 1);
  assert.equal(obsOverview.botanicalVisibility, 0);
  assert.equal(obsOverview.canvasOpacity, 1);
  assert.ok(Math.abs(obsOverview.cameraPosition[0]) <= 0.4);
  assert.ok(obsSystems.cameraPosition[0] < 0);
  assert.ok(obsDb.cameraPosition[0] > obsSystems.cameraPosition[0]);
});

test('theme resolver honors explicit saved preferences before system dark fallback', () => {
  assert.equal(resolveInitialTheme('dark', false), 'dark');
  assert.equal(resolveInitialTheme('light', true), 'light');
  assert.equal(resolveInitialTheme(null, true), 'dark');
  assert.equal(resolveInitialTheme(undefined, false), 'light');
});

test('portfolio data enforces CGPA 3.57 / 4.00, 2 verified certificates, real social links, and synchronized skills', () => {
  const maju = educationEntries.find((e) => e.id === 'maju');
  assert.ok(maju);
  assert.equal(maju.highlight, 'CGPA: 3.57 / 4.00');
  assert.equal(personalProfile.cgpa, '3.57 / 4.00');

  assert.equal(certificates.length, 2);
  const kernelCert = certificates.find((c) => c.id === 'from-kernel-to-career');
  const ciscoCert = certificates.find((c) => c.id === 'networking-essentials');
  assert.ok(kernelCert && ciscoCert);
  assert.equal(kernelCert.issuer, 'Muhammad Ali Jinnah University');
  assert.equal(kernelCert.date, null);
  assert.equal(ciscoCert.issuer, 'NANOTECHX');
  assert.equal(ciscoCert.date, '07 December 2025');

  const linkedin = personalProfile.links.find((l) => l.id === 'linkedin');
  const github = personalProfile.links.find((l) => l.id === 'github');
  assert.equal(linkedin?.url, 'https://www.linkedin.com/in/fizzahimtiaz/');
  assert.equal(github?.url, 'https://github.com/thatgirlfizzah');

  assert.ok(skillEntries.some((s) => s.id === 'cpp' && s.statedProficiency === 'Intermediate'));
  assert.ok(skillEntries.some((s) => s.id === 'python' && s.statedProficiency === 'Beginner'));
  assert.ok(skillEntries.some((s) => s.id === 'sql-server' && s.statedProficiency === null));
});

test('scrollLock helpers detect dialog/lenis-prevent ancestry and compute scrollbar compensation', () => {
  assert.equal(computeScrollbarWidth(1440, 1425), 15);
  assert.equal(computeScrollbarWidth(390, 390), 0);
  assert.equal(computeScrollbarWidth(390, 400), 0);

  const mockInDialog = {
    closest: (sel: string) => (sel.includes('[role="dialog"]') ? ({} as Element) : null),
  } as unknown as Element;
  const mockOutside = {
    closest: () => null,
  } as unknown as Element;

  assert.equal(shouldLenisPreventNode(mockInDialog), true);
  assert.equal(shouldLenisPreventNode(mockOutside), false);
  assert.equal(shouldLenisPreventNode(null), false);
});

test('Light Mode scene palette avoids washed-out white petals while Dark Mode Nocturne stays exact', () => {
  assert.equal(getSceneThemePalette(true), DARK_SCENE_PALETTE);
  assert.equal(getSceneThemePalette(false), LIGHT_SCENE_PALETTE);

  // Dark Mode Nocturne exact baseline invariants
  assert.equal(DARK_SCENE_PALETTE.fog, '#131815');
  assert.equal(DARK_SCENE_PALETTE.exposure, 0.96);
  assert.equal(DARK_SCENE_PALETTE.canvasOpacityFloor, 0);
  assert.deepEqual(DARK_SCENE_PALETTE.particles.lily, ['#E8C4C5', '#FBF9F2', '#DCAEB0', '#F1D4BD']);

  // Light Mode must not include bleached cream/white particles and must enforce canvas floor & crisp rings
  const allLightParticles = [
    ...LIGHT_SCENE_PALETTE.particles.lily,
    ...LIGHT_SCENE_PALETTE.particles.meadow,
    ...LIGHT_SCENE_PALETTE.particles.leaves,
    ...LIGHT_SCENE_PALETTE.particles.pollen,
  ];
  assert.equal(allLightParticles.includes('#FBF9F2'), false);
  assert.equal(allLightParticles.includes('#FFFFFF'), false);
  assert.notEqual(LIGHT_SCENE_PALETTE.ringSecondary, '#FBF9F2');
  assert.ok(LIGHT_SCENE_PALETTE.canvasOpacityFloor >= 0.75);
  assert.ok(LIGHT_SCENE_PALETTE.conduitOpacity > DARK_SCENE_PALETTE.conduitOpacity);
});

test('cursor theme config preserves Nocturne trail and strengthens Light Mode trail contrast', () => {
  const darkCursor = getCursorThemeConfig(true);
  const lightCursor = getCursorThemeConfig(false);

  assert.deepEqual(darkCursor.pollenColors, ['#D4B475', '#889980', '#B48386', '#9D8FB3']);
  assert.equal(darkCursor.trailOpacityBase, 0.7);
  assert.equal(darkCursor.seedFill, '#ECE6D8');

  assert.ok(lightCursor.trailOpacityBase > darkCursor.trailOpacityBase);
  assert.ok(lightCursor.trailOpacityMin > darkCursor.trailOpacityMin);
  assert.equal(lightCursor.seedFill, '#2B3024');
  assert.equal(lightCursor.pollenColors.includes('#E8C4C5'), false);
});

test('prelude choreography starts tightly closed, blooms outer petals before inner petals, and converges cleanly to hero target', () => {
  const heroOuter = 0.645;
  const heroInner = 0.385;

  const closed = computePreludeChoreography(0, false, heroOuter, heroInner);
  assert.equal(closed.budWeight, 1);
  assert.equal(closed.blendToHero, 0);
  assert.equal(closed.uiOpacity, 1);
  assert.equal(closed.veilOpacity, 1);
  assert.equal(closed.homepageOpacity, 0);
  assert.equal(closed.burstProgress, 0);
  assert.ok(closed.outerPetalAngles.every((a) => a < -0.06));
  assert.ok(closed.innerPetalAngles.every((a) => a < -0.08));
  assert.ok(closed.innerPetalScale < 0.9);

  // Early-to-mid bloom: outer petals unfold before inner petals finish opening
  const midBloom = computePreludeChoreography(0.42, false, heroOuter, heroInner);
  assert.ok(midBloom.outerPetalAngles[0] > closed.outerPetalAngles[0] + 0.35);
  assert.ok(midBloom.outerPetalAngles[0] > midBloom.innerPetalAngles[0]);
  assert.ok(midBloom.coreGlow > closed.coreGlow);
  assert.ok(midBloom.burstProgress > 0 && midBloom.burstProgress < 1);
  assert.ok(midBloom.uiOpacity < 0.1);

  // Full completion: blends seamlessly into homepage hero pose
  const entered = computePreludeChoreography(1, false, heroOuter, heroInner);
  assert.equal(entered.budWeight, 0);
  assert.equal(entered.blendToHero, 1);
  assert.equal(entered.innerPetalScale, 1);
  assert.equal(entered.veilOpacity, 0);
  assert.equal(entered.homepageOpacity, 1);
  assert.equal(entered.ringSpreadMod, 1);
  assert.equal(entered.ringOpacityMod, 1);
  for (const a of entered.outerPetalAngles) {
    assert.ok(Math.abs(a - heroOuter) < 1e-6);
  }
  for (const a of entered.innerPetalAngles) {
    assert.ok(Math.abs(a - heroInner) < 1e-6);
  }

  // Mobile framing scales compactly without touching desktop framing
  const mobileClosed = computePreludeChoreography(0, true, heroOuter, heroInner);
  assert.ok(mobileClosed.preludeScale < closed.preludeScale);
  assert.ok(mobileClosed.preludeCamZ > closed.preludeCamZ);
});

test('audio preferences default to muted, clamp out-of-range volumes, and persist safely', () => {
  assert.equal(DEFAULT_AUDIO_PREFERENCES.enabled, false);
  assert.ok(DEFAULT_AUDIO_PREFERENCES.ambientLevel <= 0.45);
  const clamped = normalizeAudioPreferences({
    enabled: true,
    masterVolume: 2.5,
    ambientLevel: -0.4,
    effectsLevel: Number.NaN,
  });
  assert.equal(clamped.enabled, true);
  assert.equal(clamped.masterVolume, 1);
  assert.equal(clamped.ambientLevel, 0);
  assert.equal(clamped.effectsLevel, DEFAULT_AUDIO_PREFERENCES.effectsLevel);

  const memStore = new Map<string, string>();
  const mockStorage = {
    getItem: (key: string) => memStore.get(key) ?? null,
    setItem: (key: string, val: string) => {
      memStore.set(key, val);
    },
  };

  assert.deepEqual(loadAudioPreferences(mockStorage), DEFAULT_AUDIO_PREFERENCES);
  saveAudioPreferences(
    {enabled: true, masterVolume: 0.5, ambientLevel: 0.6, effectsLevel: 0.8},
    mockStorage
  );
  assert.ok(memStore.has(AUDIO_STORAGE_KEY));
  const reloaded = loadAudioPreferences(mockStorage);
  assert.equal(reloaded.enabled, true);
  assert.equal(reloaded.masterVolume, 0.5);
  assert.equal(reloaded.ambientLevel, 0.6);
  assert.equal(reloaded.effectsLevel, 0.8);
});

test('theme soundscapes distinguish Daytime Garden from Nocturne and computeScrollAcousticState gates chapter cues', () => {
  assert.equal(THEME_SOUNDSCAPES.light.label, 'Daytime Garden');
  assert.equal(THEME_SOUNDSCAPES.dark.label, 'Nocturne');
  assert.notEqual(THEME_SOUNDSCAPES.light.accentKind, THEME_SOUNDSCAPES.dark.accentKind);
  assert.ok(THEME_SOUNDSCAPES.light.breezeCutoffHz > THEME_SOUNDSCAPES.dark.breezeCutoffHz);

  const slow = computeScrollAcousticState({
    scrollProgress: 0.1,
    velocityPxPerSec: 40,
    chapterIndex: 0,
    highestChapterReached: 0,
    lastChapterCueAtMs: 0,
    nowMs: 5000,
  });
  assert.equal(slow.breezeBoost, 0);
  assert.equal(slow.shouldTriggerChapterCue, false);

  const forwardChapter = computeScrollAcousticState({
    scrollProgress: 0.35,
    velocityPxPerSec: 950,
    chapterIndex: 2,
    highestChapterReached: 1,
    lastChapterCueAtMs: 1000,
    nowMs: 1000 + AUDIO_LIMITS.chapterCooldownMs,
  });
  assert.ok(forwardChapter.breezeBoost > 0.1);
  assert.ok(forwardChapter.filterShiftHz > 40);
  assert.equal(forwardChapter.shouldTriggerChapterCue, true);
  assert.equal(forwardChapter.nextHighestChapterReached, 2);

  // Scrolling backward to an earlier chapter must never retrigger chapter chime
  const backwardScroll = computeScrollAcousticState({
    scrollProgress: 0.2,
    velocityPxPerSec: -900,
    chapterIndex: 1,
    highestChapterReached: 2,
    lastChapterCueAtMs: forwardChapter.nextLastChapterCueAtMs,
    nowMs: 10000,
  });
  assert.equal(backwardScroll.shouldTriggerChapterCue, false);
  assert.equal(backwardScroll.nextHighestChapterReached, 2);
});



