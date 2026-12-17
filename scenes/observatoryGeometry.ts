import * as THREE from 'three';
import {skillEntries, type SkillEntry} from '../data/skills';

export interface SkillNodeVisual {
  skill: SkillEntry;
  group: THREE.Group;
  coreMesh: THREE.Mesh;
  coreMat: THREE.MeshStandardMaterial;
  accentRing: THREE.Mesh | null;
  baseY: number;
}

export interface PulseMeta {
  curve: THREE.CatmullRomCurve3;
  speed: number;
  offset: number;
  scale: number;
}

export interface ObservatoryRig {
  root: THREE.Group;
  nodes: Map<string, SkillNodeVisual>;
  interactables: THREE.Object3D[];
  conduitMats: THREE.MeshStandardMaterial[];
  brassMat: THREE.MeshStandardMaterial;
  frameSlateMat: THREE.MeshPhysicalMaterial;
  baseDiscMat: THREE.MeshStandardMaterial;
  pulseMesh: THREE.InstancedMesh;
  pulseMat: THREE.MeshStandardMaterial;
  pulses: PulseMeta[];
  outerAstrolabe: THREE.Mesh;
  innerAstrolabe: THREE.Mesh;
  dispose: () => void;
}

function tagSkill(obj: THREE.Object3D, skillId: string) {
  obj.userData.skillId = skillId;
  obj.traverse((child) => {
    child.userData.skillId = skillId;
  });
}

function buildCompositeNodeGeometry(
  skill: SkillEntry,
  brassMat: THREE.MeshStandardMaterial,
  frameSlateMat: THREE.MeshPhysicalMaterial,
  track: <T extends {dispose: () => void}>(item: T) => T
): {group: THREE.Group; coreMesh: THREE.Mesh; coreMat: THREE.MeshStandardMaterial; accentRing: THREE.Mesh | null} {
  const group = new THREE.Group();
  const coreMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(skill.accentHexLight),
      roughness: 0.28,
      metalness: 0.16,
      emissive: new THREE.Color(skill.accentHexLight),
      emissiveIntensity: 0.14,
    })
  );

  let coreMesh: THREE.Mesh;
  let accentRing: THREE.Mesh | null = null;

  switch (skill.geometryRole) {
    case 'lattice': {
      // C++ Algorithmic Octahedral Core + Gyroscopic Brass Collars
      const octGeo = track(new THREE.OctahedronGeometry(0.24, 0));
      coreMesh = new THREE.Mesh(octGeo, coreMat);
      const collarGeo = track(new THREE.TorusGeometry(0.34, 0.015, 10, 48));
      accentRing = new THREE.Mesh(collarGeo, brassMat);
      accentRing.rotation.set(Math.PI * 0.35, 0.2, 0);
      const secondRing = new THREE.Mesh(collarGeo, frameSlateMat);
      secondRing.rotation.set(-Math.PI * 0.32, -0.4, 0.4);
      secondRing.scale.setScalar(0.84);
      group.add(coreMesh, accentRing, secondRing);
      break;
    }

    case 'heap': {
      // Data Structures: 3-tier Max-Heap pyramid nodes joined by struts
      const topGeo = track(new THREE.SphereGeometry(0.14, 16, 16));
      coreMesh = new THREE.Mesh(topGeo, coreMat);
      coreMesh.position.y = 0.16;

      const childGeo = track(new THREE.SphereGeometry(0.085, 12, 12));
      const strutGeo = track(new THREE.CylinderGeometry(0.012, 0.012, 0.28, 8));

      const leftChild = new THREE.Mesh(childGeo, frameSlateMat);
      leftChild.position.set(-0.16, -0.1, 0.06);
      const rightChild = new THREE.Mesh(childGeo, frameSlateMat);
      rightChild.position.set(0.16, -0.1, -0.06);

      const leftStrut = new THREE.Mesh(strutGeo, brassMat);
      leftStrut.position.set(-0.08, 0.03, 0.03);
      leftStrut.rotation.z = -0.52;
      const rightStrut = new THREE.Mesh(strutGeo, brassMat);
      rightStrut.position.set(0.08, 0.03, -0.03);
      rightStrut.rotation.z = 0.52;

      const ringGeo = track(new THREE.TorusGeometry(0.28, 0.01, 8, 40));
      accentRing = new THREE.Mesh(ringGeo, brassMat);
      accentRing.rotation.x = Math.PI * 0.5;
      accentRing.position.y = -0.12;

      group.add(coreMesh, leftChild, rightChild, leftStrut, rightStrut, accentRing);
      break;
    }

    case 'prism': {
      // OOP in C++: Encapsulated double-shell beveled frame + internal crystal
      const innerGeo = track(new THREE.IcosahedronGeometry(0.14, 0));
      coreMesh = new THREE.Mesh(innerGeo, coreMat);

      const shellGeo = track(new THREE.BoxGeometry(0.32, 0.32, 0.32));
      const shell = new THREE.Mesh(shellGeo, frameSlateMat);
      shell.scale.set(0.95, 0.95, 0.95);
      shell.rotation.set(0.4, 0.6, 0.2);

      const bandGeo = track(new THREE.TorusGeometry(0.29, 0.012, 8, 40));
      accentRing = new THREE.Mesh(bandGeo, brassMat);
      accentRing.rotation.x = Math.PI * 0.42;
      group.add(coreMesh, shell, accentRing);
      break;
    }

    case 'node': {
      // Python: Twin orbital spheres in balanced inquiry loop
      const sphereGeo = track(new THREE.SphereGeometry(0.14, 16, 16));
      coreMesh = new THREE.Mesh(sphereGeo, coreMat);
      coreMesh.position.set(-0.07, 0.04, 0);

      const companion = new THREE.Mesh(sphereGeo, frameSlateMat);
      companion.scale.setScalar(0.7);
      companion.position.set(0.12, -0.06, 0.04);

      const loopGeo = track(new THREE.TorusGeometry(0.26, 0.012, 8, 40));
      accentRing = new THREE.Mesh(loopGeo, brassMat);
      accentRing.rotation.set(0.8, 0.4, 0);
      group.add(coreMesh, companion, accentRing);
      break;
    }

    case 'cylinder': {
      // SQL & SQL Server: Stacked relational cylinder drums with brass index collars
      const drumGeo = track(new THREE.CylinderGeometry(0.22, 0.22, 0.11, 24));
      coreMesh = new THREE.Mesh(drumGeo, coreMat);
      coreMesh.position.y = 0.14;

      const midDrum = new THREE.Mesh(drumGeo, frameSlateMat);
      midDrum.position.y = 0;

      const lowDrum = new THREE.Mesh(drumGeo, coreMat);
      lowDrum.position.y = -0.14;

      const collarGeo = track(new THREE.TorusGeometry(0.245, 0.013, 8, 36));
      accentRing = new THREE.Mesh(collarGeo, brassMat);
      accentRing.rotation.x = Math.PI * 0.5;
      accentRing.position.y = 0.07;

      const collarLow = new THREE.Mesh(collarGeo, brassMat);
      collarLow.rotation.x = Math.PI * 0.5;
      collarLow.position.y = -0.07;

      group.add(coreMesh, midDrum, lowDrum, accentRing, collarLow);
      break;
    }

    case 'schema': {
      // DBMS & Database Design: Normalized paired entity discs linked by key bridge
      const discGeo = track(new THREE.CylinderGeometry(0.18, 0.18, 0.055, 22));
      coreMesh = new THREE.Mesh(discGeo, coreMat);
      coreMesh.position.set(-0.14, 0.08, 0);

      const discTwo = new THREE.Mesh(discGeo, frameSlateMat);
      discTwo.position.set(0.14, -0.08, 0);

      const bridgeGeo = track(new THREE.CylinderGeometry(0.016, 0.016, 0.36, 8));
      const bridge = new THREE.Mesh(bridgeGeo, brassMat);
      bridge.rotation.z = 1.05;

      const haloGeo = track(new THREE.TorusGeometry(0.3, 0.01, 8, 40));
      accentRing = new THREE.Mesh(haloGeo, brassMat);
      accentRing.rotation.x = Math.PI * 0.45;
      group.add(coreMesh, discTwo, bridge, accentRing);
      break;
    }

    case 'frame': {
      // C#/.NET and C++/CLI Windows Forms: Layered UI form slab + brass bracket bezel
      const panelGeo = track(new THREE.BoxGeometry(0.36, 0.25, 0.04));
      coreMesh = new THREE.Mesh(panelGeo, coreMat);

      const backPanel = new THREE.Mesh(panelGeo, frameSlateMat);
      backPanel.position.set(0.06, -0.06, -0.07);

      const bezelGeo = track(new THREE.TorusGeometry(0.28, 0.011, 8, 4));
      accentRing = new THREE.Mesh(bezelGeo, brassMat);
      accentRing.rotation.z = Math.PI * 0.25;
      group.add(coreMesh, backPanel, accentRing);
      break;
    }

    case 'grid': {
      // HTML/CSS & Bootstrap: Responsive tri-column lattice + header bar
      const headerGeo = track(new THREE.BoxGeometry(0.36, 0.07, 0.04));
      coreMesh = new THREE.Mesh(headerGeo, coreMat);
      coreMesh.position.y = 0.11;

      const colGeo = track(new THREE.BoxGeometry(0.1, 0.17, 0.038));
      const c1 = new THREE.Mesh(colGeo, frameSlateMat);
      c1.position.set(-0.13, -0.06, 0);
      const c2 = new THREE.Mesh(colGeo, coreMat);
      c2.position.set(0, -0.06, 0);
      const c3 = new THREE.Mesh(colGeo, frameSlateMat);
      c3.position.set(0.13, -0.06, 0);

      const frameGeo = track(new THREE.TorusGeometry(0.29, 0.01, 8, 36));
      accentRing = new THREE.Mesh(frameGeo, brassMat);
      accentRing.rotation.x = Math.PI * 0.46;
      group.add(coreMesh, c1, c2, c3, accentRing);
      break;
    }

    case 'folio':
    default: {
      // MS Office & Documentation: Stacked archival folio slabs bound by brass spine
      const pageGeo = track(new THREE.BoxGeometry(0.26, 0.34, 0.025));
      coreMesh = new THREE.Mesh(pageGeo, coreMat);
      coreMesh.position.z = 0.03;

      const p2 = new THREE.Mesh(pageGeo, frameSlateMat);
      p2.position.set(0.03, -0.02, -0.02);

      const spineGeo = track(new THREE.CylinderGeometry(0.018, 0.018, 0.36, 10));
      const spine = new THREE.Mesh(spineGeo, brassMat);
      spine.position.set(-0.14, 0, 0.01);

      group.add(coreMesh, p2, spine);
      break;
    }
  }

  // Add subtle invisible hit sphere so clicking/tapping small 3D nodes feels effortless
  const hitGeo = track(new THREE.SphereGeometry(0.38, 10, 10));
  const hitMat = track(new THREE.MeshBasicMaterial({visible: false}));
  const hitMesh = new THREE.Mesh(hitGeo, hitMat);
  group.add(hitMesh);

  return {group, coreMesh, coreMat, accentRing};
}

export function buildObservatoryArchitecture(isSoftwareGl: boolean): ObservatoryRig {
  const disposables: Array<{dispose: () => void}> = [];
  const track = <T extends {dispose: () => void}>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const root = new THREE.Group();
  root.visible = false;

  const brassMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#A88D5C'),
      roughness: 0.28,
      metalness: 0.68,
    })
  );

  const frameSlateMat = track(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#CEC4B0'),
      roughness: 0.38,
      metalness: 0.12,
      clearcoat: 0.4,
      transparent: true,
      opacity: isSoftwareGl ? 0.94 : 0.9,
    })
  );

  const baseDiscMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#DED3BD'),
      roughness: 0.68,
      metalness: 0.14,
      transparent: true,
      opacity: 0.56,
    })
  );

  // Architectural base calibration rings & platform
  const basePlateGeo = track(new THREE.CylinderGeometry(2.08, 2.22, 0.04, 64));
  const basePlate = new THREE.Mesh(basePlateGeo, baseDiscMat);
  basePlate.position.y = -0.82;

  const outerAstrolabeGeo = track(new THREE.TorusGeometry(2.02, 0.016, 10, 96));
  const outerAstrolabe = new THREE.Mesh(outerAstrolabeGeo, brassMat);
  outerAstrolabe.rotation.x = Math.PI * 0.5;
  outerAstrolabe.position.y = -0.78;

  const innerAstrolabeGeo = track(new THREE.TorusGeometry(1.26, 0.012, 10, 72));
  const innerAstrolabe = new THREE.Mesh(innerAstrolabeGeo, brassMat);
  innerAstrolabe.rotation.set(Math.PI * 0.46, 0.08, 0);
  innerAstrolabe.position.y = -0.45;

  root.add(basePlate, outerAstrolabe, innerAstrolabe);

  // Build composite 3D node for every skill in src/data/skills.ts
  const nodes = new Map<string, SkillNodeVisual>();
  const interactables: THREE.Object3D[] = [];

  for (const skill of skillEntries) {
    const built = buildCompositeNodeGeometry(skill, brassMat, frameSlateMat, track);
    built.group.position.set(skill.nodePosition[0], skill.nodePosition[1], skill.nodePosition[2]);
    tagSkill(built.group, skill.id);
    root.add(built.group);

    // Push all meshes inside group to interactables for snappy raycast picking
    built.group.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        interactables.push(child);
      }
    });

    nodes.set(skill.id, {
      skill,
      group: built.group,
      coreMesh: built.coreMesh,
      coreMat: built.coreMat,
      accentRing: built.accentRing,
      baseY: skill.nodePosition[1],
    });
  }

  // Build curved relational conduits between related technical concepts
  const conduitPairs: Array<[string, string, string]> = [
    ['cpp', 'data-structures', '#DCAEB0'],
    ['cpp', 'oop-cpp', '#E8C4C5'],
    ['oop-cpp', 'cpp-cli-winforms', '#F1D4BD'],
    ['data-structures', 'python', '#DCCFE9'],
    ['sql-server', 'dbms', '#C9DFE8'],
    ['sql-server', 'csharp-dotnet', '#B8D4D6'],
    ['dbms', 'csharp-dotnet', '#CBD9C2'],
    ['csharp-dotnet', 'cpp-cli-winforms', '#AAB9A0'],
    ['html-css', 'bootstrap', '#F2E5AB'],
    ['html-css', 'ms-office', '#E1D1B9'],
  ];

  const conduitMats: THREE.MeshStandardMaterial[] = [];
  const pulses: PulseMeta[] = [];

  for (let i = 0; i < conduitPairs.length; i++) {
    const [fromId, toId, tintHex] = conduitPairs[i];
    const fromSkill = nodes.get(fromId)?.skill;
    const toSkill = nodes.get(toId)?.skill;
    if (!fromSkill || !toSkill) continue;

    const p0 = new THREE.Vector3(...fromSkill.nodePosition);
    const p2 = new THREE.Vector3(...toSkill.nodePosition);
    const mid = p0.clone().add(p2).multiplyScalar(0.5);
    mid.y += 0.24;
    mid.z += (i % 2 === 0 ? 1 : -1) * 0.16;

    const curve = new THREE.CatmullRomCurve3([p0, mid, p2]);
    const tubeGeo = track(new THREE.TubeGeometry(curve, 24, 0.0085, 6, false));
    const conduitMat = track(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(tintHex),
        roughness: 0.4,
        metalness: 0.22,
        transparent: true,
        opacity: 0.62,
      })
    );
    conduitMats.push(conduitMat);
    const tubeMesh = new THREE.Mesh(tubeGeo, conduitMat);
    root.add(tubeMesh);

    pulses.push({
      curve,
      speed: 0.18 + (i % 4) * 0.045,
      offset: i * 0.27,
      scale: 0.9 + (i % 3) * 0.22,
    });
  }

  // Animated traveling data signal beads along conduits
  const pulseGeo = track(new THREE.SphereGeometry(0.026, 8, 8));
  const pulseMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#FFF6DB'),
      emissive: new THREE.Color('#F2E5AB'),
      emissiveIntensity: 0.65,
      roughness: 0.2,
      metalness: 0.1,
    })
  );
  const pulseMesh = new THREE.InstancedMesh(pulseGeo, pulseMat, pulses.length);
  pulseMesh.frustumCulled = false;
  root.add(pulseMesh);

  return {
    root,
    nodes,
    interactables,
    conduitMats,
    brassMat,
    frameSlateMat,
    baseDiscMat,
    pulseMesh,
    pulseMat,
    pulses,
    outerAstrolabe,
    innerAstrolabe,
    dispose: () => {
      for (const item of disposables) {
        item.dispose();
      }
    },
  };
}
