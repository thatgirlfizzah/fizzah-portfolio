import {useEffect, useRef, useState} from 'react';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {buildBotanicalSculpture, type ParticleMeta} from './botanicalGeometry';
import {buildObservatoryArchitecture} from './observatoryGeometry';
import {computeBotanicalSceneTarget} from './sceneController';
import {computePreludeChoreography, type PreludeStage} from './preludeChoreography';
import {getSceneThemePalette} from './scenePalettes';
import {damp, lerp} from '../utils/math';
import {useReducedMotion} from '../hooks/useReducedMotion';
import {useMediaQuery} from '../hooks/useMediaQuery';
import {useTheme} from '../app/theme';
import {useArchive} from '../app/providers';
import {getSkillById, type ObservatoryDomainId} from '../data/skills';

const _dummy = new THREE.Object3D();
const _raycaster = new THREE.Raycaster();
const _ndc = new THREE.Vector2();
const _targetColor = new THREE.Color();
const _pulsePos = new THREE.Vector3();
const _lookAt = new THREE.Vector3();

function updateParticleLayer(
  mesh: THREE.InstancedMesh,
  meta: ParticleMeta[],
  elapsed: number,
  scrollFactor: number,
  pointerWorldX: number,
  pointerWorldY: number,
  scaleMod: number
) {
  for (let i = 0; i < meta.length; i++) {
    const m = meta[i];
    const verticalWrap = (((m.baseY + elapsed * m.driftSpeed + scrollFactor * 2.2 * m.depthFactor + 4) % 8) + 8) % 8 - 4;
    const x = m.baseX + Math.sin(elapsed * m.swaySpeed + m.phase) * m.swayAmp;
    const y = verticalWrap;
    const z = m.baseZ + Math.cos(elapsed * m.swaySpeed * 0.7 + m.phase) * 0.18;

    // Gentle pointer-reactive displacement
    const dx = x - pointerWorldX;
    const dy = y - pointerWorldY;
    const distSq = dx * dx + dy * dy;
    let pushX = 0;
    let pushY = 0;
    if (distSq < 2.5 && distSq > 0.001) {
      const dist = Math.sqrt(distSq);
      const strength = (1 - dist / 1.58) * 0.42 * m.depthFactor;
      pushX = (dx / dist) * strength;
      pushY = (dy / dist) * strength;
    }

    _dummy.position.set(x + pushX, y + pushY, z);
    _dummy.rotation.set(
      m.phase + elapsed * m.rotXSpeed,
      m.phase * 0.7 + elapsed * m.rotYSpeed,
      m.phase * 0.3 + elapsed * m.rotZSpeed
    );
    _dummy.scale.setScalar(m.scale * scaleMod);
    _dummy.updateMatrix();
    mesh.setMatrixAt(i, _dummy.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
}

export function BotanicalSceneCanvas() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const {theme} = useTheme();
  const {
    observatoryFocus,
    selectedSkillId,
    setSelectedSkillId,
    activeDomainId,
    setCursor,
    resetCursor,
    preludeStage,
    preludeProgressRef,
    setWebglFailed: setArchiveWebglFailed,
  } = useArchive();
  const reducedMotion = useReducedMotion();
  const isMobile = useMediaQuery('(max-width: 767px)');

  const scrollRef = useRef(0);
  const pointerRef = useRef({x: 0, y: 0});
  const dragOrbitRef = useRef({active: false, lastX: 0, lastY: 0, yaw: 0, pitch: 0, moved: false});
  const hoveredSkillRef = useRef<string | null>(null);

  const reducedMotionRef = useRef(reducedMotion);
  const isMobileRef = useRef(isMobile);
  const themeRef = useRef(theme);
  const focusRef = useRef(observatoryFocus);
  const skillRef = useRef<string>(selectedSkillId);
  const domainRef = useRef<ObservatoryDomainId | 'all'>(activeDomainId);
  const setSkillRef = useRef(setSelectedSkillId);
  const setCursorRef = useRef(setCursor);
  const resetCursorRef = useRef(resetCursor);
  const preludeStageRef = useRef<PreludeStage>(preludeStage);
  const setArchiveWebglFailedRef = useRef(setArchiveWebglFailed);

  const [webglReady, setWebglReady] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

  reducedMotionRef.current = reducedMotion;
  isMobileRef.current = isMobile;
  themeRef.current = theme;
  focusRef.current = observatoryFocus;
  skillRef.current = selectedSkillId;
  domainRef.current = activeDomainId;
  setSkillRef.current = setSelectedSkillId;
  setCursorRef.current = setCursor;
  resetCursorRef.current = resetCursor;
  preludeStageRef.current = preludeStage;
  setArchiveWebglFailedRef.current = setArchiveWebglFailed;

  useEffect(() => {
    const onScroll = () => {
      const top = window.scrollY || document.documentElement.scrollTop || 0;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollRef.current = top / max;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) {
      return;
    }

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) {
          return true;
        }
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param) || '');
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      setArchiveWebglFailedRef.current(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = false;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.setAttribute('aria-hidden', 'true');

    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const fog = new THREE.FogExp2(0xf6f3e9, 0.036);
    scene.fog = fog;

    const camera = new THREE.PerspectiveCamera(
      38,
      window.innerWidth / Math.max(1, window.innerHeight),
      0.1,
      50
    );
    camera.position.set(0, 0.35, 6.2);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const hemiLight = new THREE.HemisphereLight(0xe6eff6, 0xead8cc, 0.92);
    const keyLight = new THREE.DirectionalLight(0xfff4e8, 1.35);
    keyLight.position.set(4.5, 5.5, 4.0);
    const rimLight = new THREE.DirectionalLight(0xf2cdd0, 0.72);
    rimLight.position.set(-4.0, 2.5, -3.5);
    scene.add(hemiLight, keyLight, rimLight);

    const botanicalRig = buildBotanicalSculpture(isSoftwareGl, isMobileRef.current);
    const observatoryRig = buildObservatoryArchitecture(isSoftwareGl);
    scene.add(botanicalRig.root, observatoryRig.root);

    let lastParticleTheme = themeRef.current;
    let particleTransitionElapsed = 1;

    function applyThemeInterpolation(dt: number, immediate = false) {
      const isDark = themeRef.current === 'dark';
      const pal = getSceneThemePalette(isDark);
      const lerpAlpha = immediate ? 1 : 1 - Math.exp(-5.0 * dt);

      _targetColor.set(pal.fog);
      fog.color.lerp(_targetColor, lerpAlpha);

      _targetColor.set(pal.hemiSky);
      hemiLight.color.lerp(_targetColor, lerpAlpha);
      _targetColor.set(pal.hemiGround);
      hemiLight.groundColor.lerp(_targetColor, lerpAlpha);
      hemiLight.intensity = immediate
        ? pal.hemiIntensity
        : damp(hemiLight.intensity, pal.hemiIntensity, 5, dt);

      _targetColor.set(pal.key);
      keyLight.color.lerp(_targetColor, lerpAlpha);
      keyLight.intensity = immediate
        ? pal.keyIntensity
        : damp(keyLight.intensity, pal.keyIntensity, 5, dt);

      _targetColor.set(pal.rim);
      rimLight.color.lerp(_targetColor, lerpAlpha);
      rimLight.intensity = immediate
        ? pal.rimIntensity
        : damp(rimLight.intensity, pal.rimIntensity, 5, dt);

      renderer.toneMappingExposure = immediate
        ? pal.exposure
        : damp(renderer.toneMappingExposure, pal.exposure, 5, dt);

      // Botanical sculpture palette
      _targetColor.set(pal.seed);
      botanicalRig.materials.seedMat.color.lerp(_targetColor, lerpAlpha);
      _targetColor.set(pal.seedAttenuation);
      botanicalRig.materials.seedMat.attenuationColor.lerp(_targetColor, lerpAlpha);
      _targetColor.set(pal.coreGlowColor);
      botanicalRig.coreLight.color.lerp(_targetColor, lerpAlpha);
      botanicalRig.materials.seedMat.emissive.lerp(_targetColor, lerpAlpha);
      botanicalRig.materials.bloomBurstMat.emissive.lerp(_targetColor, lerpAlpha);
      _targetColor.set(pal.calyx);
      botanicalRig.materials.calyxMat.color.lerp(_targetColor, lerpAlpha);

      for (let i = 0; i < botanicalRig.materials.innerPetalMats.length; i++) {
        _targetColor.set(pal.inner[i % pal.inner.length]);
        botanicalRig.materials.innerPetalMats[i].color.lerp(_targetColor, lerpAlpha);
      }
      for (let i = 0; i < botanicalRig.materials.outerPetalMats.length; i++) {
        _targetColor.set(pal.outer[i % pal.outer.length]);
        botanicalRig.materials.outerPetalMats[i].color.lerp(_targetColor, lerpAlpha);
      }
      _targetColor.set(pal.ringPrimary);
      botanicalRig.materials.ringMatPrimary.color.lerp(_targetColor, lerpAlpha);
      _targetColor.set(pal.ringSecondary);
      botanicalRig.materials.ringMatSecondary.color.lerp(_targetColor, lerpAlpha);
      _targetColor.set(pal.filament);
      botanicalRig.materials.filamentMat.color.lerp(_targetColor, lerpAlpha);
      _targetColor.set(pal.tip);
      botanicalRig.materials.tipMat.color.lerp(_targetColor, lerpAlpha);

      if (themeRef.current !== lastParticleTheme) {
        lastParticleTheme = themeRef.current;
        particleTransitionElapsed = 0;
      }
      if (immediate) {
        botanicalRig.applyParticlePalette(pal.particles, 1);
        particleTransitionElapsed = 1;
      } else if (particleTransitionElapsed < 0.9) {
        particleTransitionElapsed += dt;
        botanicalRig.applyParticlePalette(
          pal.particles,
          particleTransitionElapsed >= 0.9 ? 1 : lerpAlpha
        );
      }

      // Observatory palette
      _targetColor.set(pal.brass);
      observatoryRig.brassMat.color.lerp(_targetColor, lerpAlpha);
      _targetColor.set(pal.frameSlate);
      observatoryRig.frameSlateMat.color.lerp(_targetColor, lerpAlpha);
      _targetColor.set(pal.baseDisc);
      observatoryRig.baseDiscMat.color.lerp(_targetColor, lerpAlpha);
      observatoryRig.baseDiscMat.opacity = immediate
        ? pal.baseDiscOpacity
        : damp(observatoryRig.baseDiscMat.opacity, pal.baseDiscOpacity, 5, dt);

      for (let i = 0; i < observatoryRig.conduitMats.length; i++) {
        const mat = observatoryRig.conduitMats[i];
        _targetColor.set(pal.conduits[i % pal.conduits.length]);
        mat.color.lerp(_targetColor, lerpAlpha);
        mat.opacity = immediate
          ? pal.conduitOpacity
          : damp(mat.opacity, pal.conduitOpacity, 5, dt);
      }

      _targetColor.set(pal.pulseColor);
      observatoryRig.pulseMat.color.lerp(_targetColor, lerpAlpha);
      _targetColor.set(pal.pulseEmissive);
      observatoryRig.pulseMat.emissive.lerp(_targetColor, lerpAlpha);
    }

    applyThemeInterpolation(1, true);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let lastHoverRaycast = 0;

    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current.x = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      pointerRef.current.y = -((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1);

      if (dragOrbitRef.current.active && focusRef.current > 0.35) {
        const dx = e.clientX - dragOrbitRef.current.lastX;
        const dy = e.clientY - dragOrbitRef.current.lastY;
        if (Math.abs(dx) > 2 || Math.abs(dy) > 2) {
          dragOrbitRef.current.moved = true;
        }
        dragOrbitRef.current.yaw = THREE.MathUtils.clamp(
          dragOrbitRef.current.yaw + dx * 0.0055,
          -0.9,
          0.9
        );
        dragOrbitRef.current.pitch = THREE.MathUtils.clamp(
          dragOrbitRef.current.pitch + dy * 0.0035,
          -0.35,
          0.35
        );
        dragOrbitRef.current.lastX = e.clientX;
        dragOrbitRef.current.lastY = e.clientY;
        return;
      }

      if (focusRef.current < 0.35) {
        if (hoveredSkillRef.current) {
          hoveredSkillRef.current = null;
          resetCursorRef.current();
        }
        return;
      }

      const targetEl = e.target as HTMLElement | null;
      if (targetEl && targetEl.closest('button, a, input, textarea, [role="button"], [role="dialog"]')) {
        if (hoveredSkillRef.current) {
          hoveredSkillRef.current = null;
        }
        return;
      }

      const now = performance.now();
      if (now - lastHoverRaycast < 48) {
        return;
      }
      lastHoverRaycast = now;

      _ndc.set(pointerRef.current.x, pointerRef.current.y);
      _raycaster.setFromCamera(_ndc, camera);
      const hits = _raycaster.intersectObjects(observatoryRig.interactables, false);
      const hitSkillId = hits.length > 0 ? (hits[0].object.userData.skillId as string | undefined) : undefined;

      if (hitSkillId !== hoveredSkillRef.current) {
        hoveredSkillRef.current = hitSkillId ?? null;
        if (hitSkillId) {
          const skill = getSkillById(hitSkillId);
          setCursorRef.current('specimen', skill.name);
        } else {
          resetCursorRef.current();
        }
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (focusRef.current < 0.35) {
        return;
      }
      const targetEl = e.target as HTMLElement | null;
      if (targetEl && targetEl.closest('button, a, input, textarea, [role="button"], [role="dialog"]')) {
        return;
      }
      dragOrbitRef.current.active = true;
      dragOrbitRef.current.moved = false;
      dragOrbitRef.current.lastX = e.clientX;
      dragOrbitRef.current.lastY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      const wasDragging = dragOrbitRef.current.active;
      const didMove = dragOrbitRef.current.moved;
      dragOrbitRef.current.active = false;

      if (!wasDragging || didMove || focusRef.current < 0.35) {
        return;
      }

      const targetEl = e.target as HTMLElement | null;
      if (targetEl && targetEl.closest('button, a, input, textarea, [role="button"], [role="dialog"]')) {
        return;
      }

      _ndc.x = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      _ndc.y = -((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1);
      _raycaster.setFromCamera(_ndc, camera);
      const hits = _raycaster.intersectObjects(observatoryRig.interactables, false);
      if (hits.length > 0) {
        const hitSkillId = hits[0].object.userData.skillId as string | undefined;
        if (hitSkillId) {
          setSkillRef.current(hitSkillId);
        }
      }
    };

    window.addEventListener('pointermove', onPointerMove, {passive: true});
    window.addEventListener('pointerdown', onPointerDown, {passive: true});
    window.addEventListener('pointerup', onPointerUp, {passive: true});

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
      setArchiveWebglFailedRef.current(true);
    };
    const onContextRestored = () => {
      setWebglFailed(false);
      setArchiveWebglFailedRef.current(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const onResize = () => {
      const w = window.innerWidth;
      const h = Math.max(1, window.innerHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.render(scene, camera);
    };
    window.addEventListener('resize', onResize);

    const initPreludeActive = preludeStageRef.current !== 'entered';
    const initHero = computeBotanicalSceneTarget(0, 0, 0, isMobileRef.current, 0);
    const initChoreo = initPreludeActive
      ? computePreludeChoreography(
          preludeProgressRef.current,
          isMobileRef.current,
          0.45 + initHero.bloomOpenness * 0.65,
          0.25 + initHero.bloomOpenness * 0.45
        )
      : null;

    const current = {
      bloom: initHero.bloomOpenness,
      scale: initChoreo ? initChoreo.preludeScale : initHero.sculptureScale,
      x: initChoreo ? 0 : initHero.sculptureOffsetX,
      y: initChoreo ? initChoreo.preludeOffsetY : initHero.sculptureOffsetY,
      petalLift: initHero.petalLift,
      ringSpread: initHero.ringSpread,
      botanicalVis: 1,
      observatoryVis: 0,
      camX: initChoreo ? 0 : initHero.cameraPosition[0],
      camY: initChoreo ? initChoreo.preludeCamY : initHero.cameraPosition[1],
      camZ: initChoreo ? initChoreo.preludeCamZ : initHero.cameraPosition[2],
      lookX: 0,
      lookY: initChoreo ? initChoreo.preludeLookY : initHero.cameraLookAt[1],
      lookZ: 0,
      rotY: 0,
      tiltX: 0,
      tiltY: 0,
      opacity: initChoreo ? 1 : initHero.canvasOpacity,
    };

    if (initChoreo) {
      camera.position.set(current.camX, current.camY, current.camZ);
      _lookAt.set(current.lookX, current.lookY, current.lookZ);
      camera.lookAt(_lookAt);
      botanicalRig.sculptureGroup.position.set(current.x, current.y, 0);
      botanicalRig.sculptureGroup.scale.setScalar(current.scale);
      for (let i = 0; i < botanicalRig.innerPetals.length; i++) {
        const petalMesh = botanicalRig.innerPetals[i].children[0];
        petalMesh.rotation.x = initChoreo.innerPetalAngles[i];
        petalMesh.scale.setScalar(initChoreo.innerPetalScale);
        petalMesh.position.y = -0.25;
      }
      for (let i = 0; i < botanicalRig.outerPetals.length; i++) {
        const petalMesh = botanicalRig.outerPetals[i].children[0];
        petalMesh.rotation.x = initChoreo.outerPetalAngles[i];
        petalMesh.position.y = -0.34;
      }
      botanicalRig.stamenGroup.scale.setScalar(initChoreo.stamenScale);
      botanicalRig.calyxGroup.scale.setScalar(initChoreo.calyxScale);
      botanicalRig.ringPrimary.scale.setScalar(initChoreo.ringSpreadMod);
      botanicalRig.ringSecondary.scale.setScalar(initChoreo.ringSpreadMod * 0.96);
      botanicalRig.materials.ringMatPrimary.opacity = 0.92 * initChoreo.ringOpacityMod;
      botanicalRig.materials.ringMatSecondary.opacity = 0.86 * initChoreo.ringOpacityMod;
    }

    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let elapsed = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick(now: number) {
      if (disposed) {
        return;
      }
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;
      if (!reducedMotionRef.current) {
        elapsed += dt;
      }

      applyThemeInterpolation(dt);

      const isPreludeActive = preludeStageRef.current !== 'entered';
      const isReturning = preludeStageRef.current === 'returning';
      const visDt = isSoftwareGl ? 0.5 : dt;
      const visLambda = isSoftwareGl ? 30 : 12.0;
      let activeObservatoryScale = isMobileRef.current ? 0.72 : 0.96;

      if (isPreludeActive) {
        const heroTarget = computeBotanicalSceneTarget(0, pointerRef.current.x, pointerRef.current.y, isMobileRef.current, 0);
        const heroOuterAngle = 0.45 + heroTarget.bloomOpenness * 0.65;
        const heroInnerAngle = 0.25 + heroTarget.bloomOpenness * 0.45;
        const choreo = computePreludeChoreography(
          preludeProgressRef.current,
          isMobileRef.current,
          heroOuterAngle,
          heroInnerAngle
        );
        const b = choreo.blendToHero;
        const isDark = themeRef.current === 'dark';

        const goalCamX = lerp(0, heroTarget.cameraPosition[0], b);
        const goalCamY = lerp(choreo.preludeCamY, heroTarget.cameraPosition[1], b);
        const goalCamZ = lerp(choreo.preludeCamZ, heroTarget.cameraPosition[2], b);
        const goalLookY = lerp(choreo.preludeLookY, heroTarget.cameraLookAt[1], b);
        const goalX = lerp(0, heroTarget.sculptureOffsetX, b);
        const goalY = lerp(choreo.preludeOffsetY, heroTarget.sculptureOffsetY, b);
        const goalScale = lerp(choreo.preludeScale, heroTarget.sculptureScale, b);
        const goalRotY = lerp(0, heroTarget.baseRotationY, b);
        const goalPetalLift = heroTarget.petalLift * b;
        const goalRingSpread = lerp(1, heroTarget.ringSpread, b);

        if (isReturning) {
          const retLambda = reducedMotionRef.current ? 40 : isSoftwareGl ? 24 : 9.5;
          current.bloom = damp(current.bloom, heroTarget.bloomOpenness, retLambda, visDt);
          current.petalLift = damp(current.petalLift, goalPetalLift, retLambda, visDt);
          current.ringSpread = damp(current.ringSpread, goalRingSpread, retLambda, visDt);
          current.botanicalVis = damp(current.botanicalVis, 1, retLambda, visDt);
          current.observatoryVis = damp(current.observatoryVis, 0, retLambda * 1.4, visDt);
          current.x = damp(current.x, goalX, retLambda, visDt);
          current.y = damp(current.y, goalY, retLambda, visDt);
          current.scale = damp(current.scale, goalScale, retLambda, visDt);
          current.camX = damp(current.camX, goalCamX, retLambda, visDt);
          current.camY = damp(current.camY, goalCamY, retLambda, visDt);
          current.camZ = damp(current.camZ, goalCamZ, retLambda, visDt);
          current.lookX = damp(current.lookX, 0, retLambda, visDt);
          current.lookY = damp(current.lookY, goalLookY, retLambda, visDt);
          current.lookZ = damp(current.lookZ, 0, retLambda, visDt);
          current.rotY = damp(current.rotY, goalRotY, retLambda, visDt);
          current.opacity = damp(current.opacity, 1, retLambda, visDt);
        } else {
          current.bloom = heroTarget.bloomOpenness;
          current.petalLift = goalPetalLift;
          current.ringSpread = goalRingSpread;
          current.botanicalVis = 1;
          current.observatoryVis = 0;
          current.x = goalX;
          current.y = goalY;
          current.scale = goalScale;
          current.camX = goalCamX;
          current.camY = goalCamY;
          current.camZ = goalCamZ;
          current.lookX = 0;
          current.lookY = goalLookY;
          current.lookZ = 0;
          current.rotY = goalRotY;
          current.opacity = 1;
        }

        // Subtle restrained pointer responsiveness even while the bud is closed
        const ptrResponseScale = lerp(0.55, 1.0, b);
        current.tiltX = damp(current.tiltX, heroTarget.tiltX * ptrResponseScale, 6, dt);
        current.tiltY = damp(current.tiltY, heroTarget.tiltY * ptrResponseScale, 6, dt);

        camera.position.set(current.camX, current.camY, current.camZ);
        _lookAt.set(current.lookX, current.lookY, current.lookZ);
        camera.lookAt(_lookAt);

        if (container) {
          container.style.opacity = String(current.opacity);
        }

        const gentleDrift = reducedMotionRef.current ? 0 : elapsed * (0.11 + b * 0.07);
        const hoverFloat = reducedMotionRef.current ? 0 : Math.sin(elapsed * 0.95) * (0.045 + b * 0.035);

        botanicalRig.sculptureGroup.visible = true;
        botanicalRig.sculptureGroup.position.set(current.x, current.y + hoverFloat, 0);
        botanicalRig.sculptureGroup.scale.setScalar(current.scale * (0.6 + 0.4 * current.botanicalVis));
        botanicalRig.sculptureGroup.rotation.set(
          current.tiltX,
          current.rotY + gentleDrift + current.tiltY,
          0
        );

        const petalLambda = reducedMotionRef.current ? 40 : isSoftwareGl ? 24 : 10.5;
        for (let i = 0; i < botanicalRig.innerPetals.length; i++) {
          const petalMesh = botanicalRig.innerPetals[i].children[0];
          const targetRotX = choreo.innerPetalAngles[i];
          const targetPosY = lerp(-0.25, -0.24 + current.petalLift * 0.22, b);
          if (isReturning) {
            petalMesh.rotation.x = damp(petalMesh.rotation.x, targetRotX, petalLambda, visDt);
            petalMesh.rotation.z = damp(petalMesh.rotation.z, choreo.petalTiltZ[i] * 0.6, petalLambda, visDt);
            const nextScale = damp(petalMesh.scale.x, choreo.innerPetalScale, petalLambda, visDt);
            petalMesh.scale.setScalar(nextScale);
            petalMesh.position.y = damp(petalMesh.position.y, targetPosY, petalLambda, visDt);
          } else {
            petalMesh.rotation.x = targetRotX;
            petalMesh.rotation.z = choreo.petalTiltZ[i] * 0.6;
            petalMesh.scale.setScalar(choreo.innerPetalScale);
            petalMesh.position.y = targetPosY;
          }
        }
        for (let i = 0; i < botanicalRig.outerPetals.length; i++) {
          const petalMesh = botanicalRig.outerPetals[i].children[0];
          const targetRotX = choreo.outerPetalAngles[i];
          const targetPosY = lerp(-0.34, -0.34 - current.petalLift * 0.18, b);
          if (isReturning) {
            petalMesh.rotation.x = damp(petalMesh.rotation.x, targetRotX, petalLambda, visDt);
            petalMesh.rotation.z = damp(petalMesh.rotation.z, choreo.petalTiltZ[i], petalLambda, visDt);
            petalMesh.position.y = damp(petalMesh.position.y, targetPosY, petalLambda, visDt);
          } else {
            petalMesh.rotation.x = targetRotX;
            petalMesh.rotation.z = choreo.petalTiltZ[i];
            petalMesh.position.y = targetPosY;
          }
        }

        if (isReturning) {
          botanicalRig.stamenGroup.scale.setScalar(
            damp(botanicalRig.stamenGroup.scale.x, choreo.stamenScale, petalLambda, visDt)
          );
          botanicalRig.calyxGroup.scale.setScalar(
            damp(botanicalRig.calyxGroup.scale.x, choreo.calyxScale, petalLambda, visDt)
          );
        } else {
          botanicalRig.stamenGroup.scale.setScalar(choreo.stamenScale);
          botanicalRig.calyxGroup.scale.setScalar(choreo.calyxScale);
        }
        botanicalRig.stamenGroup.rotation.y = -gentleDrift * 0.6;

        botanicalRig.ringPrimary.scale.setScalar(current.ringSpread * choreo.ringSpreadMod);
        botanicalRig.ringPrimary.rotation.z = 0.15 + gentleDrift * 0.25;
        botanicalRig.ringSecondary.scale.setScalar(current.ringSpread * 0.96 * choreo.ringSpreadMod);
        botanicalRig.ringSecondary.rotation.y = -0.45 - gentleDrift * 0.2;
        botanicalRig.materials.ringMatPrimary.opacity = 0.92 * choreo.ringOpacityMod;
        botanicalRig.materials.ringMatSecondary.opacity = 0.86 * choreo.ringOpacityMod;

        botanicalRig.coreLight.intensity = choreo.coreGlow * (isDark ? 2.4 : 1.9);
        botanicalRig.materials.seedMat.emissiveIntensity = 0.05 + choreo.coreGlow * (isDark ? 0.78 : 0.65);

        const bp = choreo.burstProgress;
        if (bp > 0.01 && bp < 0.99 && !reducedMotionRef.current) {
          botanicalRig.bloomBurstMesh.visible = true;
          botanicalRig.materials.bloomBurstMat.opacity = Math.sin(bp * Math.PI) * (isDark ? 0.9 : 0.82);
          for (let i = 0; i < botanicalRig.bloomBurstMeta.length; i++) {
            const bm = botanicalRig.bloomBurstMeta[i];
            const r = bm.radialSpeed * bp;
            _dummy.position.set(
              Math.cos(bm.angle) * r,
              0.18 + bm.riseSpeed * bp,
              Math.sin(bm.angle) * r * 0.72
            );
            _dummy.rotation.set(
              bm.phase + bp * bm.spinSpeed,
              bm.angle + bp * 1.4,
              bm.phase * 0.5 + bp * bm.spinSpeed * 0.7
            );
            _dummy.scale.setScalar(bm.scale * Math.sin(bp * Math.PI));
            _dummy.updateMatrix();
            botanicalRig.bloomBurstMesh.setMatrixAt(i, _dummy.matrix);
          }
          botanicalRig.bloomBurstMesh.instanceMatrix.needsUpdate = true;
        } else {
          botanicalRig.bloomBurstMesh.visible = false;
        }
      } else {
        const target = computeBotanicalSceneTarget(
          scrollRef.current,
          pointerRef.current.x,
          pointerRef.current.y,
          isMobileRef.current,
          focusRef.current,
          skillRef.current,
          domainRef.current
        );
        activeObservatoryScale = target.observatoryScale;

        // Gently decay manual orbit drag when leaving Chapter 4 Observatory
        if (focusRef.current < 0.25 && (Math.abs(dragOrbitRef.current.yaw) > 0.001 || Math.abs(dragOrbitRef.current.pitch) > 0.001)) {
          dragOrbitRef.current.yaw = damp(dragOrbitRef.current.yaw, 0, 4, dt);
          dragOrbitRef.current.pitch = damp(dragOrbitRef.current.pitch, 0, 4, dt);
        }

        const lambda = 4.6;
        const camLambda = isSoftwareGl ? 24 : 5.8;

        current.bloom = damp(current.bloom, target.bloomOpenness, lambda, dt);
        current.scale = damp(current.scale, target.sculptureScale, camLambda, visDt);
        current.x = damp(current.x, target.sculptureOffsetX, camLambda, visDt);
        current.y = damp(current.y, target.sculptureOffsetY, camLambda, visDt);
        current.petalLift = damp(current.petalLift, target.petalLift, lambda, dt);
        current.ringSpread = damp(current.ringSpread, target.ringSpread, lambda, dt);
        current.botanicalVis = damp(current.botanicalVis, target.botanicalVisibility, visLambda, visDt);
        current.observatoryVis = damp(current.observatoryVis, target.observatoryVisibility, visLambda, visDt);
        current.camX = damp(current.camX, target.cameraPosition[0], camLambda, visDt);
        current.camY = damp(current.camY, target.cameraPosition[1], camLambda, visDt);
        current.camZ = damp(current.camZ, target.cameraPosition[2], camLambda, visDt);
        current.lookX = damp(current.lookX, target.cameraLookAt[0], camLambda, visDt);
        current.lookY = damp(current.lookY, target.cameraLookAt[1], camLambda, visDt);
        current.lookZ = damp(current.lookZ, target.cameraLookAt[2], camLambda, visDt);
        current.rotY = damp(current.rotY, target.baseRotationY, lambda, dt);
        current.tiltX = damp(current.tiltX, target.tiltX, lambda, dt);
        current.tiltY = damp(current.tiltY, target.tiltY, lambda, dt);
        current.opacity = damp(current.opacity, target.canvasOpacity, visLambda, visDt);

        camera.position.set(current.camX, current.camY, current.camZ);
        _lookAt.set(current.lookX, current.lookY, current.lookZ);
        camera.lookAt(_lookAt);

        if (container) {
          const isDarkTheme = themeRef.current === 'dark';
          const pal = getSceneThemePalette(isDarkTheme);
          const effectiveOpacity = isDarkTheme
            ? current.opacity
            : Math.max(current.opacity, pal.canvasOpacityFloor);
          container.style.opacity = String(effectiveOpacity);
        }

        const gentleDrift = reducedMotionRef.current ? 0 : elapsed * 0.18;
        const hoverFloat = reducedMotionRef.current ? 0 : Math.sin(elapsed * 0.9) * 0.08;

        // Update Botanical Sculpture Layer
        const botVisible = current.botanicalVis > 0.22;
        botanicalRig.sculptureGroup.visible = botVisible;
        botanicalRig.coreLight.intensity = 0;
        botanicalRig.materials.seedMat.emissiveIntensity = 0.05;
        botanicalRig.bloomBurstMesh.visible = false;
        botanicalRig.calyxGroup.scale.setScalar(0.58);
        botanicalRig.materials.ringMatPrimary.opacity = 0.92;
        botanicalRig.materials.ringMatSecondary.opacity = 0.86;

        if (botVisible) {
          botanicalRig.sculptureGroup.position.set(current.x, current.y + hoverFloat, 0);
          botanicalRig.sculptureGroup.scale.setScalar(current.scale * (0.6 + 0.4 * current.botanicalVis));
          botanicalRig.sculptureGroup.rotation.set(
            current.tiltX,
            current.rotY + gentleDrift + current.tiltY,
            0
          );

          for (let i = 0; i < botanicalRig.innerPetals.length; i++) {
            const petalMesh = botanicalRig.innerPetals[i].children[0];
            petalMesh.rotation.x = 0.25 + current.bloom * 0.45;
            petalMesh.rotation.z = 0;
            petalMesh.scale.setScalar(1);
            petalMesh.position.y = -0.24 + current.petalLift * 0.22;
          }
          for (let i = 0; i < botanicalRig.outerPetals.length; i++) {
            const petalMesh = botanicalRig.outerPetals[i].children[0];
            petalMesh.rotation.x = 0.45 + current.bloom * 0.65;
            petalMesh.rotation.z = 0;
            petalMesh.position.y = -0.34 - current.petalLift * 0.18;
          }
          botanicalRig.stamenGroup.scale.setScalar(1);
          botanicalRig.stamenGroup.rotation.y = -gentleDrift * 0.6;
          botanicalRig.ringPrimary.scale.setScalar(current.ringSpread);
          botanicalRig.ringPrimary.rotation.z = 0.15 + gentleDrift * 0.25;
          botanicalRig.ringSecondary.scale.setScalar(current.ringSpread * 0.96);
          botanicalRig.ringSecondary.rotation.y = -0.45 - gentleDrift * 0.2;
        }
      }

      // Update Organic Multi-Species Botanical Particles (always softly drifting behind/around entire site)
      if (!reducedMotionRef.current) {
        const ptrWorldX = pointerRef.current.x * (isMobileRef.current ? 1.8 : 3.4);
        const ptrWorldY = pointerRef.current.y * 2.2;
        const particleScaleMod = 0.72 + 0.28 * current.botanicalVis;
        updateParticleLayer(
          botanicalRig.lilyPetalsMesh,
          botanicalRig.lilyMeta,
          elapsed,
          scrollRef.current,
          ptrWorldX,
          ptrWorldY,
          particleScaleMod
        );
        updateParticleLayer(
          botanicalRig.meadowPetalsMesh,
          botanicalRig.meadowMeta,
          elapsed,
          scrollRef.current,
          ptrWorldX,
          ptrWorldY,
          particleScaleMod
        );
        updateParticleLayer(
          botanicalRig.leavesMesh,
          botanicalRig.leafMeta,
          elapsed,
          scrollRef.current,
          ptrWorldX,
          ptrWorldY,
          particleScaleMod
        );
        updateParticleLayer(
          botanicalRig.pollenMesh,
          botanicalRig.pollenMeta,
          elapsed,
          scrollRef.current,
          ptrWorldX,
          ptrWorldY,
          1
        );
      }

      // Update Chapter 4 3D Technical Foundations Observatory
      const obsVisible = (!isPreludeActive || isReturning) && current.observatoryVis > 0.02;
      observatoryRig.root.visible = obsVisible;
      if (obsVisible) {
        const isDark = themeRef.current === 'dark';
        const activeId = skillRef.current;
        const hoveredId = hoveredSkillRef.current;
        const activeDom = domainRef.current;

        observatoryRig.root.scale.setScalar(
          activeObservatoryScale * (0.68 + 0.32 * current.observatoryVis)
        );
        observatoryRig.root.position.y = damp(
          observatoryRig.root.position.y,
          (1 - current.observatoryVis) * -0.9,
          visLambda,
          visDt
        );
        observatoryRig.root.rotation.set(
          current.tiltX * 0.45 + dragOrbitRef.current.pitch,
          current.tiltY * 0.55 + dragOrbitRef.current.yaw + Math.sin(elapsed * 0.22) * 0.05,
          0
        );

        observatoryRig.outerAstrolabe.rotation.z = elapsed * 0.07;
        observatoryRig.innerAstrolabe.rotation.z = -elapsed * 0.11;

        observatoryRig.nodes.forEach((node, id) => {
          const isSelected = id === activeId;
          const isHovered = id === hoveredId;
          const inDomain = activeDom === 'all' || node.skill.domain === activeDom;

          const targetHex = isDark ? node.skill.accentHexDark : node.skill.accentHexLight;
          _targetColor.set(targetHex);
          node.coreMat.color.lerp(_targetColor, 1 - Math.exp(-6 * visDt));
          node.coreMat.emissive.lerp(_targetColor, 1 - Math.exp(-6 * visDt));

          const targetEmissive = isSelected
            ? isDark
              ? 0.65
              : 0.42
            : isHovered
              ? 0.34
              : inDomain
                ? 0.14
                : 0.03;
          node.coreMat.emissiveIntensity = damp(node.coreMat.emissiveIntensity, targetEmissive, 7, visDt);

          const targetNodeScale = isSelected
            ? 1.24
            : isHovered
              ? 1.14
              : inDomain
                ? 1.0
                : 0.78;
          const curScale = damp(node.group.scale.x, targetNodeScale, 7, visDt);
          node.group.scale.setScalar(curScale);

          if (!reducedMotionRef.current) {
            node.group.position.y = node.baseY + Math.sin(elapsed * 1.1 + node.baseY * 2.1) * 0.035;
            node.coreMesh.rotation.y += dt * (isSelected ? 0.85 : 0.28);
            if (node.accentRing) {
              node.accentRing.rotation.z += dt * (isSelected ? 0.95 : 0.32);
            }
          }
        });

        // Animate glowing conduit signal pulses
        if (!reducedMotionRef.current) {
          for (let i = 0; i < observatoryRig.pulses.length; i++) {
            const pMeta = observatoryRig.pulses[i];
            const t = (elapsed * pMeta.speed + pMeta.offset) % 1;
            pMeta.curve.getPointAt(t, _pulsePos);
            _dummy.position.copy(_pulsePos);
            _dummy.rotation.set(0, 0, 0);
            _dummy.scale.setScalar(pMeta.scale * current.observatoryVis);
            _dummy.updateMatrix();
            observatoryRig.pulseMesh.setMatrixAt(i, _dummy.matrix);
          }
          observatoryRig.pulseMesh.instanceMatrix.needsUpdate = true;
        }
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(() => tick(performance.now()));
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    }

    renderer.render(scene, camera);
    setWebglReady(true);

    if (isSoftwareGl) {
      afterDraw(() => tick(performance.now()));
    } else {
      frameId = window.requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      botanicalRig.dispose();
      observatoryRig.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const isDark = theme === 'dark';

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden transition-colors duration-500"
      data-testid="botanical-3d-canvas"
      data-webgl-ready={webglReady ? 'true' : 'false'}
      data-theme-mode={theme}
      aria-hidden="true"
    >
      {/* Theme-aware atmospheric gradient wash behind WebGL */}
      <div
        className="absolute inset-0 transition-opacity duration-500"
        style={{
          background: isDark
            ? 'radial-gradient(circle at 74% 26%, rgba(180, 131, 134, 0.16), transparent 46%), radial-gradient(circle at 22% 72%, rgba(94, 122, 137, 0.16), transparent 48%), radial-gradient(circle at 55% 88%, rgba(110, 135, 112, 0.14), transparent 46%)'
            : 'radial-gradient(circle at 74% 26%, rgba(221, 166, 170, 0.3), transparent 46%), radial-gradient(circle at 20% 70%, rgba(167, 194, 155, 0.28), transparent 48%), radial-gradient(circle at 60% 88%, rgba(154, 190, 208, 0.25), transparent 46%), radial-gradient(circle at 46% 48%, rgba(212, 191, 162, 0.16), transparent 58%)',
        }}
      />

      {/* Isolated empty WebGL mount container */}
      <div ref={mountRef} className="absolute inset-0 h-full w-full" />

      {/* Accessible fallback if WebGL is unavailable */}
      {webglFailed && (
        <div className="absolute inset-0 flex items-center justify-center opacity-55">
          <svg
            viewBox="0 0 320 320"
            className="h-80 w-80"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <circle cx="160" cy="160" r="120" stroke="currentColor" strokeOpacity="0.2" />
            <ellipse cx="160" cy="160" rx="52" ry="110" fill="var(--blush-pink)" fillOpacity="0.45" />
            <ellipse
              cx="160"
              cy="160"
              rx="52"
              ry="110"
              transform="rotate(60 160 160)"
              fill="var(--mint-green)"
              fillOpacity="0.45"
            />
            <ellipse
              cx="160"
              cy="160"
              rx="52"
              ry="110"
              transform="rotate(120 160 160)"
              fill="var(--powder-blue)"
              fillOpacity="0.45"
            />
          </svg>
        </div>
      )}
    </div>
  );
}
