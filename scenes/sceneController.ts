import {clamp, lerp, smoothstep} from '../utils/math';
import {getSkillById, observatoryDomains, type ObservatoryDomainId} from '../data/skills';

export interface BotanicalSceneTarget {
  bloomOpenness: number;
  sculptureScale: number;
  sculptureOffsetX: number;
  sculptureOffsetY: number;
  petalLift: number;
  ringSpread: number;
  botanicalVisibility: number;
  observatoryVisibility: number;
  observatoryScale: number;
  cameraPosition: [number, number, number];
  cameraLookAt: [number, number, number];
  ambientMistOpacity: number;
  baseRotationY: number;
  tiltX: number;
  tiltY: number;
  canvasOpacity: number;
}

/**
 * Computes deterministic 3D scene targets from scroll progress [0..1],
 * normalized pointer coordinates [-1..1], and Chapter 4 Observatory focus [0..1].
 */
export function computeBotanicalSceneTarget(
  scrollProgress: number,
  pointerX: number,
  pointerY: number,
  isMobile: boolean,
  observatoryFocus = 0,
  selectedSkillId: string | null = null,
  activeDomainId: ObservatoryDomainId | 'all' = 'all'
): BotanicalSceneTarget {
  const p = clamp(scrollProgress, 0, 1);
  const px = clamp(pointerX, -1, 1);
  const py = clamp(pointerY, -1, 1);
  const focus = clamp(observatoryFocus, 0, 1);

  const openingPhase = 1 - smoothstep(0.04, 0.22, p);
  const bloomPhase = smoothstep(0.06, 0.45, p);
  const archivePhase = smoothstep(0.28, 0.65, p);
  const closingPhase = smoothstep(0.82, 1.0, p);

  const bloomOpenness = clamp(
    0.3 + bloomPhase * 0.56 - closingPhase * 0.18,
    0.24,
    0.92
  );

  const baseScale = isMobile
    ? lerp(0.46, 0.42, archivePhase)
    : lerp(0.95, 0.72, archivePhase) + closingPhase * 0.12;
  const sculptureScale = lerp(baseScale, 0.15, focus);

  // Desktop Opening places sculpture further right so Fizzah Imtiaz typography reads unobstructed.
  const baseOffsetX = isMobile
    ? lerp(0.32, 0, smoothstep(0.06, 0.28, p))
    : lerp(1.62, -1.25, smoothstep(0.12, 0.48, p)) + closingPhase * 1.28;
  const sculptureOffsetX = lerp(baseOffsetX, 0, focus);

  const baseOffsetY = isMobile
    ? lerp(-0.56, -0.06, smoothstep(0.08, 0.35, p))
    : lerp(0.04, -0.05, openingPhase) + Math.sin(p * Math.PI) * 0.08;
  const sculptureOffsetY = lerp(baseOffsetY, 0, focus);

  const petalLift = bloomPhase * 0.34;
  const ringSpread = lerp(1.0, 1.32, archivePhase) - closingPhase * 0.16;

  // Fully hide the organic botanical sculpture when Chapter 4 Technical Observatory is in focus
  const botanicalVisibility = clamp(1 - focus * 1.35, 0, 1);
  const observatoryVisibility = focus;
  const observatoryScale = isMobile ? 0.72 : 0.96;

  // Compute Observatory camera framing from domain tab or gentle nudge toward selected skill node
  let targetCamX = 0;
  let targetCamY = isMobile ? 0.88 : 0.78;
  let targetCamZ = isMobile ? 7.45 : 6.65;
  let targetLookX = 0;
  let targetLookY = 0.14;
  let targetLookZ = 0;

  if (focus > 0.05) {
    if (activeDomainId !== 'all') {
      const dom = observatoryDomains.find((d) => d.id === activeDomainId);
      if (dom) {
        targetCamX = dom.cameraPosition[0] * (isMobile ? 0.62 : 1);
        targetCamY = dom.cameraPosition[1];
        targetCamZ = isMobile ? dom.cameraPosition[2] + 1.25 : dom.cameraPosition[2] + 0.35;
        targetLookX = dom.cameraTarget[0] * (isMobile ? 0.72 : 1);
        targetLookY = dom.cameraTarget[1];
        targetLookZ = dom.cameraTarget[2];
      }
    } else if (selectedSkillId) {
      const skill = getSkillById(selectedSkillId);
      // Keep full 3-domain Observatory centered in frame while subtly leaning toward selected node
      targetCamX = skill.nodePosition[0] * (isMobile ? 0.12 : 0.18);
      targetCamY = (isMobile ? 0.86 : 0.76) + skill.nodePosition[1] * 0.12;
      targetCamZ = isMobile ? 7.45 : 6.65;
      targetLookX = skill.nodePosition[0] * (isMobile ? 0.12 : 0.18);
      targetLookY = 0.14 + skill.nodePosition[1] * 0.14;
      targetLookZ = skill.nodePosition[2] * 0.15;
    }
  }

  const cameraPosition: [number, number, number] = [
    lerp(0, targetCamX, focus),
    lerp(0.35, targetCamY, focus),
    lerp(6.2, targetCamZ, focus),
  ];

  const cameraLookAt: [number, number, number] = [
    lerp(0, targetLookX, focus),
    lerp(0, targetLookY, focus),
    lerp(0, targetLookZ, focus),
  ];

  const desktopFade = p > 0.12 && p < 0.86 ? 0.54 : 0.95;
  const mobileFade = p < 0.16 ? 0.4 : 0.36;
  const baseOpacity = isMobile ? mobileFade : desktopFade;
  const canvasOpacity = clamp(lerp(baseOpacity, 1.0, focus), 0.36, 1.0);

  return {
    bloomOpenness,
    sculptureScale,
    sculptureOffsetX,
    sculptureOffsetY,
    petalLift,
    ringSpread,
    botanicalVisibility,
    observatoryVisibility,
    observatoryScale,
    cameraPosition,
    cameraLookAt,
    ambientMistOpacity: lerp(0.55, 0.3, archivePhase),
    baseRotationY: p * Math.PI * 1.75,
    tiltX: py * (0.18 + focus * 0.1),
    tiltY: px * (0.24 + focus * 0.14),
    canvasOpacity,
  };
}
