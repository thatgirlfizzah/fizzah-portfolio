import * as THREE from 'three';
import type {SceneThemePalette} from './scenePalettes';

export interface ParticleMeta {
  baseX: number;
  baseY: number;
  baseZ: number;
  driftSpeed: number;
  swaySpeed: number;
  swayAmp: number;
  phase: number;
  rotXSpeed: number;
  rotYSpeed: number;
  rotZSpeed: number;
  scale: number;
  depthFactor: number;
}

export interface BloomBurstMeta {
  angle: number;
  radialSpeed: number;
  riseSpeed: number;
  spinSpeed: number;
  scale: number;
  phase: number;
}

export interface BotanicalRig {
  root: THREE.Group;
  sculptureGroup: THREE.Group;
  particleGroup: THREE.Group;
  seedMesh: THREE.Mesh;
  calyxGroup: THREE.Group;
  coreLight: THREE.PointLight;
  innerPetals: THREE.Group[];
  outerPetals: THREE.Group[];
  stamenGroup: THREE.Group;
  ringPrimary: THREE.Mesh;
  ringSecondary: THREE.Mesh;
  bloomBurstMesh: THREE.InstancedMesh;
  bloomBurstMeta: BloomBurstMeta[];
  lilyPetalsMesh: THREE.InstancedMesh;
  meadowPetalsMesh: THREE.InstancedMesh;
  leavesMesh: THREE.InstancedMesh;
  pollenMesh: THREE.InstancedMesh;
  lilyMeta: ParticleMeta[];
  meadowMeta: ParticleMeta[];
  leafMeta: ParticleMeta[];
  pollenMeta: ParticleMeta[];
  materials: {
    seedMat: THREE.MeshPhysicalMaterial;
    calyxMat: THREE.MeshStandardMaterial;
    filamentMat: THREE.MeshStandardMaterial;
    tipMat: THREE.MeshStandardMaterial;
    innerPetalMats: THREE.MeshPhysicalMaterial[];
    outerPetalMats: THREE.MeshPhysicalMaterial[];
    ringMatPrimary: THREE.MeshStandardMaterial;
    ringMatSecondary: THREE.MeshPhysicalMaterial;
    bloomBurstMat: THREE.MeshPhysicalMaterial;
    lilyParticleMat: THREE.MeshPhysicalMaterial;
    meadowParticleMat: THREE.MeshPhysicalMaterial;
    leafParticleMat: THREE.MeshStandardMaterial;
    pollenParticleMat: THREE.MeshStandardMaterial;
  };
  applyParticlePalette: (particles: SceneThemePalette['particles'], alpha: number) => void;
  dispose: () => void;
}

function createPetalGeometry(width: number, length: number, cupDepth: number): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(width * 0.72, length * 0.22, width * 0.85, length * 0.72, 0, length);
  shape.bezierCurveTo(-width * 0.85, length * 0.72, -width * 0.72, length * 0.22, 0, 0);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.02,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 3,
    curveSegments: 24,
  });

  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const normY = THREE.MathUtils.clamp(y / length, 0, 1);
    const bendZ = Math.sin(normY * Math.PI * 0.85) * cupDepth - normY * normY * cupDepth * 0.35;
    const edgeCurl = x * x * 0.28;
    pos.setZ(i, z + bendZ + edgeCurl);
  }
  geo.computeVertexNormals();
  return geo;
}

function createSlenderLeafGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.14);
  shape.bezierCurveTo(0.06, -0.04, 0.055, 0.08, 0, 0.16);
  shape.bezierCurveTo(-0.055, 0.08, -0.06, -0.04, 0, -0.14);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.008,
    bevelEnabled: false,
    curveSegments: 14,
  });

  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const x = pos.getX(i);
    const z = pos.getZ(i);
    pos.setZ(i, z + Math.sin((y + 0.14) * 8) * 0.025 + Math.abs(x) * 0.12);
  }
  geo.computeVertexNormals();
  return geo;
}

function createFloatingPetalGeometry(width: number, height: number, curl: number): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, -height * 0.5);
  shape.bezierCurveTo(width * 0.78, -height * 0.2, width * 0.72, height * 0.36, 0, height * 0.52);
  shape.bezierCurveTo(-width * 0.72, height * 0.36, -width * 0.78, -height * 0.2, 0, -height * 0.5);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.009,
    bevelEnabled: false,
    curveSegments: 16,
  });

  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const wave = Math.sin((y / height) * Math.PI) * curl + x * x * 0.45;
    pos.setZ(i, z + wave);
  }
  geo.computeVertexNormals();
  return geo;
}

function createSeedCoreGeometry(): THREE.LatheGeometry {
  const points: THREE.Vector2[] = [
    new THREE.Vector2(0.0, -0.52),
    new THREE.Vector2(0.18, -0.44),
    new THREE.Vector2(0.32, -0.22),
    new THREE.Vector2(0.34, 0.04),
    new THREE.Vector2(0.24, 0.32),
    new THREE.Vector2(0.11, 0.52),
    new THREE.Vector2(0.0, 0.62),
  ];
  return new THREE.LatheGeometry(points, 32);
}

function buildParticleFieldMeta(
  count: number,
  seedOffset: number,
  spreadX: number,
  spreadY: number,
  zMin: number,
  zMax: number,
  scaleRange: [number, number]
): ParticleMeta[] {
  const list: ParticleMeta[] = [];
  for (let i = 0; i < count; i++) {
    const n1 = Math.sin((i + seedOffset) * 12.9898) * 43758.5453;
    const r1 = n1 - Math.floor(n1);
    const n2 = Math.sin((i + seedOffset) * 78.233) * 19341.123;
    const r2 = n2 - Math.floor(n2);
    const n3 = Math.sin((i + seedOffset) * 45.164) * 28491.771;
    const r3 = n3 - Math.floor(n3);
    const n4 = Math.sin((i + seedOffset) * 91.713) * 11923.431;
    const r4 = n4 - Math.floor(n4);

    const depthNorm = r3;
    list.push({
      baseX: (r1 - 0.5) * 2 * spreadX,
      baseY: (r2 - 0.5) * 2 * spreadY,
      baseZ: THREE.MathUtils.lerp(zMin, zMax, depthNorm),
      driftSpeed: 0.06 + r4 * 0.1,
      swaySpeed: 0.35 + r1 * 0.45,
      swayAmp: 0.18 + r2 * 0.28,
      phase: i * 0.87 + seedOffset * 0.3,
      rotXSpeed: (r1 - 0.5) * 0.65,
      rotYSpeed: (r2 - 0.5) * 0.85,
      rotZSpeed: (r4 - 0.5) * 0.55,
      scale: THREE.MathUtils.lerp(scaleRange[0], scaleRange[1], r4),
      depthFactor: 0.45 + depthNorm * 0.75,
    });
  }
  return list;
}

export function buildBotanicalSculpture(isSoftwareGl: boolean, isMobile = false): BotanicalRig {
  const disposables: Array<{dispose: () => void}> = [];
  const track = <T extends {dispose: () => void}>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const root = new THREE.Group();
  const sculptureGroup = new THREE.Group();
  const particleGroup = new THREE.Group();
  root.add(sculptureGroup, particleGroup);

  // 1. Central translucent glass seed core & inner bloom illumination
  const seedGeo = track(createSeedCoreGeometry());
  const seedMat = track(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#F3D9DA'),
      emissive: new THREE.Color('#D58F95'),
      emissiveIntensity: 0.05,
      roughness: 0.14,
      metalness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      iridescence: 0.6,
      iridescenceIOR: 1.32,
      transmission: isSoftwareGl ? 0 : 0.7,
      transparent: true,
      opacity: isSoftwareGl ? 0.78 : 0.96,
      thickness: 1.1,
      ior: 1.46,
      attenuationColor: new THREE.Color('#E8C4C5'),
      attenuationDistance: 1.6,
    })
  );
  const seedMesh = new THREE.Mesh(seedGeo, seedMat);
  seedMesh.position.y = 0.08;

  const coreLight = new THREE.PointLight(0xfff1d6, 0, 4.8, 1.7);
  coreLight.position.set(0, 0.28, 0.14);
  sculptureGroup.add(seedMesh, coreLight);

  // 1b. Delicate sage calyx cup & slender stem cradling the lily base
  const calyxGroup = new THREE.Group();
  const calyxGeo = track(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.022, -0.78),
        new THREE.Vector2(0.03, -0.58),
        new THREE.Vector2(0.055, -0.44),
        new THREE.Vector2(0.18, -0.34),
        new THREE.Vector2(0.32, -0.22),
        new THREE.Vector2(0.28, -0.18),
      ],
      24
    )
  );
  const calyxMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#73917A'),
      roughness: 0.52,
      metalness: 0.05,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
    })
  );
  const calyxMesh = new THREE.Mesh(calyxGeo, calyxMat);
  calyxGroup.add(calyxMesh);
  sculptureGroup.add(calyxGroup);

  // 2. Inner golden-pearl filaments
  const stamenGroup = new THREE.Group();
  const filamentGeo = track(
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, -0.05, 0),
        new THREE.Vector3(0.12, 0.25, 0.04),
        new THREE.Vector3(0.22, 0.54, 0.08),
      ]),
      12,
      0.014,
      8,
      false
    )
  );
  const filamentMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#C7AE7E'),
      roughness: 0.34,
      metalness: 0.58,
    })
  );
  const tipGeo = track(new THREE.SphereGeometry(0.048, 10, 10));
  const tipMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#F2E5AB'),
      roughness: 0.45,
      metalness: 0.1,
    })
  );

  for (let i = 0; i < 6; i++) {
    const holder = new THREE.Group();
    holder.rotation.y = (i / 6) * Math.PI * 2;
    const filament = new THREE.Mesh(filamentGeo, filamentMat);
    const tip = new THREE.Mesh(tipGeo, tipMat);
    tip.position.set(0.22, 0.55, 0.08);
    holder.add(filament, tip);
    stamenGroup.add(holder);
  }
  sculptureGroup.add(stamenGroup);

  // 3. Inner Silk Petal Crown (6 petals)
  const innerPetalGeo = track(createPetalGeometry(0.46, 1.35, 0.24));
  const innerPetalColors = ['#E8C4C5', '#F1D4BD', '#E6BEC2'];
  const innerPetalMats = innerPetalColors.map((hex) =>
    track(
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(hex),
        roughness: 0.42,
        metalness: 0.02,
        sheen: 0.82,
        sheenRoughness: 0.45,
        sheenColor: new THREE.Color('#FBF9F2'),
        clearcoat: 0.2,
        transparent: true,
        opacity: 0.94,
        side: THREE.DoubleSide,
      })
    )
  );

  const innerPetals: THREE.Group[] = [];
  for (let i = 0; i < 6; i++) {
    const pivot = new THREE.Group();
    pivot.rotation.y = (i / 6) * Math.PI * 2;
    const mesh = new THREE.Mesh(innerPetalGeo, innerPetalMats[i % innerPetalMats.length]);
    mesh.position.set(0, -0.25, 0.24 + (i % 2) * 0.014);
    mesh.rotation.x = 0.38;
    pivot.add(mesh);
    sculptureGroup.add(pivot);
    innerPetals.push(pivot);
  }

  // 4. Outer Porcelain-Botanical Calyx Petals (6 larger petals)
  const outerPetalGeo = track(createPetalGeometry(0.6, 1.72, 0.3));
  const outerPetalColors = ['#CBD9C2', '#DCCFE9', '#C9DFE8'];
  const outerPetalMats = outerPetalColors.map((hex) =>
    track(
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(hex),
        roughness: 0.28,
        metalness: 0.04,
        clearcoat: 0.65,
        clearcoatRoughness: 0.18,
        transparent: true,
        opacity: 0.88,
        side: THREE.DoubleSide,
      })
    )
  );

  const outerPetals: THREE.Group[] = [];
  for (let i = 0; i < 6; i++) {
    const pivot = new THREE.Group();
    pivot.rotation.y = (i / 6) * Math.PI * 2 + Math.PI / 6;
    const mesh = new THREE.Mesh(outerPetalGeo, outerPetalMats[i % outerPetalMats.length]);
    mesh.position.set(0, -0.34, 0.34 + (i % 2) * 0.016);
    mesh.rotation.x = 0.62;
    pivot.add(mesh);
    sculptureGroup.add(pivot);
    outerPetals.push(pivot);
  }

  // 5. Delicate Orbital Botanical Rings
  const ringMatPrimary = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#B7A88B'),
      roughness: 0.3,
      metalness: 0.62,
      transparent: true,
      opacity: 0.92,
    })
  );
  const ringMatSecondary = track(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#FBF9F2'),
      roughness: 0.22,
      metalness: 0.08,
      clearcoat: 0.8,
      transparent: true,
      opacity: 0.86,
    })
  );

  const ringGeoPrimary = track(new THREE.TorusGeometry(1.48, 0.015, 10, 84));
  const ringPrimary = new THREE.Mesh(ringGeoPrimary, ringMatPrimary);
  ringPrimary.rotation.set(Math.PI * 0.36, 0.22, 0.15);

  const ringGeoSecondary = track(new THREE.TorusGeometry(1.78, 0.011, 10, 84));
  const ringSecondary = new THREE.Mesh(ringGeoSecondary, ringMatSecondary);
  ringSecondary.rotation.set(-Math.PI * 0.28, -0.45, 0.3);
  sculptureGroup.add(ringPrimary, ringSecondary);

  // 6. Rich Organic Botanical Particle Ecosystem (Multi-species InstancedMesh layers)
  const lilyCount = isMobile ? 12 : 24;
  const meadowCount = isMobile ? 10 : 24;
  const leafCount = isMobile ? 8 : 18;
  const pollenCount = isMobile ? 16 : 36;

  const lilyGeo = track(createFloatingPetalGeometry(0.11, 0.24, 0.045));
  const lilyParticleMat = track(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#FFFFFF'),
      roughness: 0.42,
      metalness: 0.02,
      sheen: 0.7,
      sheenColor: new THREE.Color('#FBF9F2'),
      transparent: true,
      opacity: 0.86,
      side: THREE.DoubleSide,
    })
  );
  const lilyPetalsMesh = new THREE.InstancedMesh(lilyGeo, lilyParticleMat, lilyCount);
  lilyPetalsMesh.frustumCulled = false;

  const meadowGeo = track(createFloatingPetalGeometry(0.085, 0.14, 0.028));
  const meadowParticleMat = track(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#FFFFFF'),
      roughness: 0.38,
      metalness: 0.02,
      clearcoat: 0.25,
      transparent: true,
      opacity: 0.82,
      side: THREE.DoubleSide,
    })
  );
  const meadowPetalsMesh = new THREE.InstancedMesh(meadowGeo, meadowParticleMat, meadowCount);
  meadowPetalsMesh.frustumCulled = false;

  const leafGeo = track(createSlenderLeafGeometry());
  const leafParticleMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#FFFFFF'),
      roughness: 0.54,
      metalness: 0.04,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
    })
  );
  const leavesMesh = new THREE.InstancedMesh(leafGeo, leafParticleMat, leafCount);
  leavesMesh.frustumCulled = false;

  const pollenGeo = track(new THREE.SphereGeometry(0.024, 7, 7));
  const pollenParticleMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#FFFFFF'),
      roughness: 0.35,
      metalness: 0.05,
      transparent: true,
      opacity: 0.85,
    })
  );
  const pollenMesh = new THREE.InstancedMesh(pollenGeo, pollenParticleMat, pollenCount);
  pollenMesh.frustumCulled = false;

  const spreadX = isMobile ? 2.8 : 5.4;
  const spreadY = isMobile ? 3.2 : 3.4;

  const lilyMeta = buildParticleFieldMeta(lilyCount, 3, spreadX, spreadY, -2.8, 2.2, [0.78, 1.25]);
  const meadowMeta = buildParticleFieldMeta(meadowCount, 17, spreadX, spreadY, -3.2, 2.0, [0.75, 1.22]);
  const leafMeta = buildParticleFieldMeta(leafCount, 31, spreadX, spreadY, -3.8, 1.4, [0.75, 1.3]);
  const pollenMeta = buildParticleFieldMeta(pollenCount, 53, spreadX, spreadY, -2.4, 2.4, [0.65, 1.35]);

  const initLayerColors = (
    mesh: THREE.InstancedMesh,
    meta: ParticleMeta[],
    palette: string[]
  ) => {
    const dummy = new THREE.Object3D();
    const c = new THREE.Color();
    for (let i = 0; i < meta.length; i++) {
      const m = meta[i];
      dummy.position.set(m.baseX, m.baseY, m.baseZ);
      dummy.rotation.set(m.phase, m.phase * 0.7, m.phase * 0.4);
      dummy.scale.setScalar(m.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      c.set(palette[i % palette.length]);
      mesh.setColorAt(i, c);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  };

  initLayerColors(lilyPetalsMesh, lilyMeta, ['#E8C4C5', '#FBF9F2', '#DCAEB0', '#F1D4BD']);
  initLayerColors(meadowPetalsMesh, meadowMeta, ['#F2E5AB', '#DCCFE9', '#C9DFE8', '#E8C4C5']);
  initLayerColors(leavesMesh, leafMeta, ['#CBD9C2', '#AAB9A0', '#B6C9B0']);
  initLayerColors(pollenMesh, pollenMeta, ['#F2E5AB', '#E8C4C5', '#FBF9F2', '#C9DFE8']);

  particleGroup.add(lilyPetalsMesh, meadowPetalsMesh, leavesMesh, pollenMesh);

  // 7. Delicate center-emerging bloom burst petals & motes (only visible during blooming transition)
  const bloomBurstCount = isMobile ? 10 : 16;
  const bloomBurstGeo = track(createFloatingPetalGeometry(0.08, 0.16, 0.032));
  const bloomBurstMat = track(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#FFFFFF'),
      emissive: new THREE.Color('#D58F95'),
      emissiveIntensity: 0.18,
      roughness: 0.48,
      metalness: 0.02,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
    })
  );
  const bloomBurstMesh = new THREE.InstancedMesh(bloomBurstGeo, bloomBurstMat, bloomBurstCount);
  bloomBurstMesh.visible = false;
  bloomBurstMesh.frustumCulled = false;

  const bloomBurstMeta: BloomBurstMeta[] = [];
  const burstDummy = new THREE.Object3D();
  const burstColor = new THREE.Color();
  const burstPalette = ['#D38E95', '#E5B492', '#8CAD86', '#E5CC73', '#C1ACDA'];
  for (let i = 0; i < bloomBurstCount; i++) {
    bloomBurstMeta.push({
      angle: (i / bloomBurstCount) * Math.PI * 2 + (i % 2) * 0.22,
      radialSpeed: 1.45 + (i % 4) * 0.32,
      riseSpeed: 0.85 + (i % 3) * 0.34,
      spinSpeed: (i % 2 === 0 ? 1 : -1) * (1.8 + (i % 3) * 0.7),
      scale: 0.78 + (i % 3) * 0.22,
      phase: i * 0.65,
    });
    burstDummy.position.set(0, 0.18, 0);
    burstDummy.scale.setScalar(0);
    burstDummy.updateMatrix();
    bloomBurstMesh.setMatrixAt(i, burstDummy.matrix);
    burstColor.set(burstPalette[i % burstPalette.length]);
    bloomBurstMesh.setColorAt(i, burstColor);
  }
  bloomBurstMesh.instanceMatrix.needsUpdate = true;
  if (bloomBurstMesh.instanceColor) bloomBurstMesh.instanceColor.needsUpdate = true;
  sculptureGroup.add(bloomBurstMesh);

  const _scratchCurr = new THREE.Color();
  const _scratchGoal = new THREE.Color();

  const updateLayerPalette = (
    mesh: THREE.InstancedMesh,
    count: number,
    palette: string[],
    alpha: number
  ) => {
    for (let i = 0; i < count; i++) {
      _scratchGoal.set(palette[i % palette.length]);
      if (alpha >= 0.999) {
        mesh.setColorAt(i, _scratchGoal);
      } else {
        mesh.getColorAt(i, _scratchCurr);
        _scratchCurr.lerp(_scratchGoal, alpha);
        mesh.setColorAt(i, _scratchCurr);
      }
    }
    if (mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }
  };

  const applyParticlePalette = (
    particles: SceneThemePalette['particles'],
    alpha: number
  ) => {
    const t = THREE.MathUtils.clamp(alpha, 0, 1);
    lilyParticleMat.opacity = THREE.MathUtils.lerp(lilyParticleMat.opacity, particles.lilyOpacity, t);
    meadowParticleMat.opacity = THREE.MathUtils.lerp(meadowParticleMat.opacity, particles.meadowOpacity, t);
    leafParticleMat.opacity = THREE.MathUtils.lerp(leafParticleMat.opacity, particles.leafOpacity, t);
    pollenParticleMat.opacity = THREE.MathUtils.lerp(pollenParticleMat.opacity, particles.pollenOpacity, t);
    lilyParticleMat.roughness = THREE.MathUtils.lerp(lilyParticleMat.roughness, particles.petalRoughness, t);
    meadowParticleMat.roughness = THREE.MathUtils.lerp(meadowParticleMat.roughness, particles.petalRoughness, t);
    lilyParticleMat.sheen = THREE.MathUtils.lerp(lilyParticleMat.sheen, particles.petalSheen, t);

    updateLayerPalette(lilyPetalsMesh, lilyCount, particles.lily, t);
    updateLayerPalette(meadowPetalsMesh, meadowCount, particles.meadow, t);
    updateLayerPalette(leavesMesh, leafCount, particles.leaves, t);
    updateLayerPalette(pollenMesh, pollenCount, particles.pollen, t);
  };

  return {
    root,
    sculptureGroup,
    particleGroup,
    seedMesh,
    calyxGroup,
    coreLight,
    innerPetals,
    outerPetals,
    stamenGroup,
    ringPrimary,
    ringSecondary,
    bloomBurstMesh,
    bloomBurstMeta,
    lilyPetalsMesh,
    meadowPetalsMesh,
    leavesMesh,
    pollenMesh,
    lilyMeta,
    meadowMeta,
    leafMeta,
    pollenMeta,
    materials: {
      seedMat,
      calyxMat,
      filamentMat,
      tipMat,
      innerPetalMats,
      outerPetalMats,
      ringMatPrimary,
      ringMatSecondary,
      bloomBurstMat,
      lilyParticleMat,
      meadowParticleMat,
      leafParticleMat,
      pollenParticleMat,
    },
    applyParticlePalette,
    dispose: () => {
      for (const item of disposables) {
        item.dispose();
      }
    },
  };
}
