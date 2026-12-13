import * as THREE from 'three';
import { PIANO_KEYS } from '../utils/sound';
import { SILK_WAVE_FRAGMENT_SHADER, SILK_WAVE_VERTEX_SHADER } from './shaders';
import { createRoundedRectShape, SpringValue } from './studioEnv';

export interface StationAnimContext {
  time: number;
  dt: number;
  scrollVelocity: number;
  proximity: number; // 0 (far) -> 1 (centered at station)
  dragYaw: number;
  dragPitch: number;
  pointerX: number;
  pointerY: number;
  pressedKeys: Record<string, number>;
}

export interface KineticStationHandle {
  group: THREE.Group;
  pickables: THREE.Object3D[];
  update: (ctx: StationAnimContext) => void;
}

// ============================================================================
//  STATION 01 — PYTHON & AI: Silky GLSL Loss Ribbon + Glass Pearl Synapses
// ============================================================================
export function createPythonAIModel(): KineticStationHandle {
  const group = new THREE.Group();
  const pickables: THREE.Object3D[] = [];

  const hitMesh = new THREE.Mesh(
    new THREE.SphereGeometry(2.35, 16, 16),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitMesh.userData = {
    kind: 'station',
    id: 'python',
    title: '01 // Python & AI',
    subtitle: '点击查看概念图与完整档案',
    accent: '#38BDF8',
  };
  group.add(hitMesh);
  pickables.push(hitMesh);

  // 1. Silky Translucent Monochrome Silver Gradient-Descent Ribbon
  const waveUniforms = {
    uTime: { value: 0 },
    uWaveAmp: { value: 1.0 },
    uColorLow: { value: new THREE.Color('#64748B') },
    uColorHigh: { value: new THREE.Color('#F1F5F9') },
  };
  const waveGeo = new THREE.PlaneGeometry(5.6, 4.4, 72, 56);
  waveGeo.rotateX(-Math.PI / 2);
  const waveMat = new THREE.ShaderMaterial({
    vertexShader: SILK_WAVE_VERTEX_SHADER,
    fragmentShader: SILK_WAVE_FRAGMENT_SHADER,
    uniforms: waveUniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
  const silkWave = new THREE.Mesh(waveGeo, waveMat);
  silkWave.position.set(0, -1.28, 0.15);
  silkWave.rotation.x = 0.16;
  group.add(silkWave);

  // 2. Curved Orbital Glass-Pearl Neural Constellation enveloping the Liquid Core
  const pearlGroup = new THREE.Group();
  group.add(pearlGroup);

  const pearlGeo = new THREE.SphereGeometry(0.082, 24, 24);
  const cyanPearlMat = new THREE.MeshPhysicalMaterial({
    color: 0xe2e8f0,
    emissive: 0x94a3b8,
    emissiveIntensity: 0.25,
    metalness: 0.45,
    roughness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
  });
  const goldPearlMat = new THREE.MeshPhysicalMaterial({
    color: 0xf8fafc,
    emissive: 0xcbd5e1,
    emissiveIntensity: 0.28,
    metalness: 0.65,
    roughness: 0.1,
    clearcoat: 1.0,
  });

  const pearlPositions: THREE.Vector3[] = [];
  const pearlMeshes: THREE.Mesh[] = [];
  for (let i = 0; i < 14; i++) {
    const phi = Math.acos(1 - (2 * (i + 0.5)) / 14);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    const r = 1.92 + (i % 3) * 0.24;
    const p = new THREE.Vector3(
      r * Math.sin(phi) * Math.cos(theta),
      r * Math.cos(phi) * 0.78 + 0.15,
      r * Math.sin(phi) * Math.sin(theta)
    );
    pearlPositions.push(p);
    const m = new THREE.Mesh(pearlGeo, i % 3 === 0 ? goldPearlMat : cyanPearlMat);
    m.position.copy(p);
    pearlGroup.add(m);
    pearlMeshes.push(m);
  }

  // Whisper-thin curved synaptic links
  const linkCoords: number[] = [];
  const linkPairs: [THREE.Vector3, THREE.Vector3][] = [];
  for (let i = 0; i < pearlPositions.length; i++) {
    for (let j = i + 1; j < pearlPositions.length; j++) {
      if (pearlPositions[i].distanceTo(pearlPositions[j]) < 2.25) {
        linkCoords.push(
          pearlPositions[i].x,
          pearlPositions[i].y,
          pearlPositions[i].z,
          pearlPositions[j].x,
          pearlPositions[j].y,
          pearlPositions[j].z
        );
        linkPairs.push([pearlPositions[i], pearlPositions[j]]);
      }
    }
  }
  const linkGeo = new THREE.BufferGeometry();
  linkGeo.setAttribute('position', new THREE.Float32BufferAttribute(linkCoords, 3));
  pearlGroup.add(
    new THREE.LineSegments(
      linkGeo,
      new THREE.LineBasicMaterial({
        color: 0xcbd5e1,
        transparent: true,
        opacity: 0.18,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    )
  );

  // Smoothly eased photon pulses gliding along synapses
  const pulseGeo = new THREE.SphereGeometry(0.034, 12, 12);
  const pulses = Array.from({ length: 10 }, (_, i) => {
    const pairIdx = Math.floor((i / 10) * linkPairs.length);
    const m = new THREE.Mesh(
      pulseGeo,
      new THREE.MeshBasicMaterial({ color: 0xf8fafc })
    );
    pearlGroup.add(m);
    return {
      mesh: m,
      pairIdx,
      phase: Math.random(),
      speed: 0.28 + Math.random() * 0.22,
    };
  });

  const springRotY = new SpringValue(0);
  const springRotX = new SpringValue(0);
  const springAmp = new SpringValue(0.8);

  return {
    group,
    pickables,
    update(ctx) {
      waveUniforms.uTime.value = ctx.time * 0.85;
      const targetAmp = 0.72 + ctx.proximity * 0.35 + Math.min(0.45, Math.abs(ctx.scrollVelocity) * 0.025);
      waveUniforms.uWaveAmp.value = springAmp.step(targetAmp, ctx.dt, 28, 9);

      const targetY = Math.sin(ctx.time * 0.26) * 0.22 + ctx.dragYaw * 0.75 + ctx.pointerX * 0.22;
      const targetX = Math.cos(ctx.time * 0.2) * 0.07 + ctx.dragPitch * 0.45 - ctx.pointerY * 0.12;
      group.rotation.y = springRotY.step(targetY, ctx.dt, 26, 9.5);
      group.rotation.x = springRotX.step(targetX, ctx.dt, 26, 9.5);

      pearlGroup.rotation.y = ctx.time * 0.09 + Math.sin(ctx.time * 0.28) * 0.12;

      pulses.forEach((p) => {
        p.phase = (p.phase + ctx.dt * p.speed) % 1;
        // Smoothstep easing along each synapse so movement feels organic, never mechanical!
        const eased = p.phase * p.phase * (3 - 2 * p.phase);
        const [a, b] = linkPairs[p.pairIdx];
        p.mesh.position.lerpVectors(a, b, eased);
      });

      pearlMeshes.forEach((pm, idx) => {
        const s = 0.92 + Math.sin(ctx.time * 1.4 + idx * 0.8) * 0.12;
        pm.scale.setScalar(s);
      });
    },
  };
}

// ============================================================================
//  STATION 02 — C++ & ALGORITHMS: Brushed-Titanium Precision Astrolabe Sculpture
// ============================================================================
export function createCppAlgorithmsModel(): KineticStationHandle {
  const group = new THREE.Group();
  const pickables: THREE.Object3D[] = [];

  const hitMesh = new THREE.Mesh(
    new THREE.SphereGeometry(2.3, 16, 16),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitMesh.userData = {
    kind: 'station',
    id: 'cpp',
    title: '02 // C++ & Algorithms',
    subtitle: '点击查看概念图与完整档案',
    accent: '#F43F5E',
  };
  group.add(hitMesh);
  pickables.push(hitMesh);

  // Luxury Monochrome PBR Brushed Titanium & Platinum Silver Rings
  const titaniumMat = new THREE.MeshPhysicalMaterial({
    color: 0x181c26,
    metalness: 0.94,
    roughness: 0.22,
    clearcoat: 0.85,
    clearcoatRoughness: 0.14,
  });
  const cyanChromeMat = new THREE.MeshPhysicalMaterial({
    color: 0xe2e8f0,
    emissive: 0x94a3b8,
    emissiveIntensity: 0.22,
    metalness: 0.94,
    roughness: 0.12,
    clearcoat: 1.0,
  });
  const coralChromeMat = new THREE.MeshPhysicalMaterial({
    color: 0x94a3b8,
    emissive: 0x64748b,
    emissiveIntensity: 0.2,
    metalness: 0.92,
    roughness: 0.16,
    clearcoat: 1.0,
  });

  // Outer Sleek Sculpted Titanium Ring + Fine Cyan Optical Rim
  const ring1Pivot = new THREE.Group();
  group.add(ring1Pivot);
  ring1Pivot.add(new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.045, 24, 140), titaniumMat));
  ring1Pivot.add(new THREE.Mesh(new THREE.TorusGeometry(2.11, 0.012, 16, 140), cyanChromeMat));

  // Middle Cantilevered Precision Ring + Coral Rim Arc
  const ring2Pivot = new THREE.Group();
  group.add(ring2Pivot);
  ring2Pivot.add(new THREE.Mesh(new THREE.TorusGeometry(1.68, 0.036, 22, 128), titaniumMat));
  const coralArc = new THREE.Mesh(
    new THREE.TorusGeometry(1.73, 0.015, 16, 100, Math.PI * 1.25),
    coralChromeMat
  );
  ring2Pivot.add(coralArc);

  // Inner Delicate Halo Ring + Polished Glass Micro-Prisms orbiting smoothly
  const ring3Pivot = new THREE.Group();
  group.add(ring3Pivot);
  ring3Pivot.add(new THREE.Mesh(new THREE.TorusGeometry(1.34, 0.022, 18, 110), titaniumMat));

  const prismGeo = new THREE.OctahedronGeometry(0.11, 0);
  const prisms: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const mat = i % 2 === 0 ? cyanChromeMat : coralChromeMat;
    const p = new THREE.Mesh(prismGeo, mat);
    const r = i % 2 === 0 ? 2.05 : 1.68;
    p.position.set(Math.cos(angle) * r, Math.sin(angle) * r, 0);
    (i % 2 === 0 ? ring1Pivot : ring2Pivot).add(p);
    prisms.push(p);
  }

  const springYaw = new SpringValue(0);
  const springPitch = new SpringValue(0);
  const springSpread = new SpringValue(1);

  return {
    group,
    pickables,
    update(ctx) {
      const targetSpread = 1 + (1 - ctx.proximity) * 0.2 + Math.min(0.16, Math.abs(ctx.scrollVelocity) * 0.008);
      const sp = springSpread.step(targetSpread, ctx.dt, 24, 9);

      group.rotation.y = springYaw.step(ctx.dragYaw * 0.8 + ctx.pointerX * 0.25, ctx.dt, 24, 9);
      group.rotation.x = springPitch.step(ctx.dragPitch * 0.5 - ctx.pointerY * 0.14, ctx.dt, 24, 9);

      // Organic harmonic precession (gentle phase modulation — zero robotic constant spin!)
      ring1Pivot.rotation.x = 0.72 + Math.sin(ctx.time * 0.34) * 0.28;
      ring1Pivot.rotation.y = Math.cos(ctx.time * 0.27) * 0.35;
      ring1Pivot.rotation.z = ctx.time * 0.16 + Math.sin(ctx.time * 0.5) * 0.12;
      ring1Pivot.scale.setScalar(sp);

      ring2Pivot.rotation.x = -0.84 + Math.cos(ctx.time * 0.31) * 0.24;
      ring2Pivot.rotation.y = 0.55 + Math.sin(ctx.time * 0.24) * 0.32;
      ring2Pivot.rotation.z = -ctx.time * 0.22 + Math.cos(ctx.time * 0.45) * 0.14;

      ring3Pivot.rotation.x = 0.25 + Math.sin(ctx.time * 0.42 + 1.2) * 0.4;
      ring3Pivot.rotation.y = -0.62 + Math.cos(ctx.time * 0.36) * 0.38;
      ring3Pivot.rotation.z = ctx.time * 0.28;

      prisms.forEach((p, idx) => {
        p.rotation.y = ctx.time * 0.9 + idx;
        p.rotation.x = ctx.time * 0.6 + idx * 0.7;
      });
    },
  };
}

// ============================================================================
//  STATION 03 — FEATURED PRODUCT: 路见 LUJIAN.WORK Rounded-Bezel PBR Glass Display
// ============================================================================
export function createLujianProductModel(
  textureLoader: THREE.TextureLoader
): KineticStationHandle {
  const group = new THREE.Group();
  const pickables: THREE.Object3D[] = [];

  // Smooth Rounded-Corner Extruded Brushed Titanium Frame (Apple Display Craft!)
  const bezelShape = createRoundedRectShape(4.42, 2.74, 0.2);
  const bezelGeo = new THREE.ExtrudeGeometry(bezelShape, {
    depth: 0.08,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.032,
    bevelSegments: 6,
    curveSegments: 20,
  });
  bezelGeo.center();

  const bezelMat = new THREE.MeshPhysicalMaterial({
    color: 0x0d1519,
    metalness: 0.88,
    roughness: 0.18,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });
  const bezelMesh = new THREE.Mesh(bezelGeo, bezelMat);
  group.add(bezelMesh);

  // Subtle Brushed Emerald-Gold Perimeter Accent Trim
  const rimShape = createRoundedRectShape(4.5, 2.82, 0.22);
  const rimPoints = rimShape.getSpacedPoints(120);
  const rimGeo = new THREE.BufferGeometry().setFromPoints(
    rimPoints.map((p) => new THREE.Vector3(p.x, p.y, 0.075))
  );
  const rimLine = new THREE.LineLoop(
    rimGeo,
    new THREE.LineBasicMaterial({
      color: 0xe2e8f0,
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending,
    })
  );
  group.add(rimLine);

  // Crisp High-Res Real lujian.work Product Screenshot (GitHub Pages subpath-safe)
  const tex = textureLoader.load(`${import.meta.env.BASE_URL}assets/lujian-work.jpg`);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;

  const screenMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(4.16, 2.48),
    new THREE.MeshBasicMaterial({ map: tex })
  );
  screenMesh.position.z = 0.08;
  screenMesh.userData = {
    kind: 'station',
    id: 'lujian',
    title: '03 // 路见 lujian.work',
    subtitle: '点击展开产品详情或直接访问线上网站',
    accent: '#34D399',
  };
  group.add(screenMesh);
  pickables.push(screenMesh);

  // Ultra-subtle Glossy Protective Glass Reflection Overlay (real specular sheen!)
  const glassOverlay = new THREE.Mesh(
    new THREE.PlaneGeometry(4.18, 2.5),
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.055,
      metalness: 0.05,
      roughness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      depthWrite: false,
    })
  );
  glassOverlay.position.z = 0.088;
  group.add(glassOverlay);

  const springYaw = new SpringValue(-0.12);
  const springPitch = new SpringValue(0);
  const springY = new SpringValue(0);

  return {
    group,
    pickables,
    update(ctx) {
      const targetYaw = -0.1 + Math.sin(ctx.time * 0.25) * 0.07 + ctx.dragYaw * 0.6 + ctx.pointerX * 0.16;
      const targetPitch = Math.cos(ctx.time * 0.2) * 0.03 + ctx.dragPitch * 0.35 - ctx.pointerY * 0.09;
      const targetY = Math.sin(ctx.time * 0.85) * 0.08;

      group.rotation.y = springYaw.step(targetYaw, ctx.dt, 22, 8.5);
      group.rotation.x = springPitch.step(targetPitch, ctx.dt, 22, 8.5);
      group.position.y = springY.step(targetY, ctx.dt, 20, 8);
    },
  };
}

// ============================================================================
//  STATION 04 — MATH THEORY: Smooth PBR Iridescent Ribbon + Fine 4D Tesseract
// ============================================================================
export function createMathTheoryModel(): KineticStationHandle {
  const group = new THREE.Group();
  const pickables: THREE.Object3D[] = [];

  const hitMesh = new THREE.Mesh(
    new THREE.SphereGeometry(2.35, 16, 16),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitMesh.userData = {
    kind: 'station',
    id: 'math',
    title: '04 // Math Theory',
    subtitle: '4D 超立方体投影 + 虹彩流形 · 点击查看档案',
    accent: '#F59E0B',
  };
  group.add(hitMesh);
  pickables.push(hitMesh);

  // 1. Museum-Grade Monochrome Liquid Chrome Trefoil Manifold Ribbon
  const manifoldGeo = new THREE.TorusKnotGeometry(1.62, 0.068, 220, 32, 2, 3);
  const manifoldMat = new THREE.MeshPhysicalMaterial({
    color: 0x222733,
    emissive: 0x334155,
    emissiveIntensity: 0.14,
    metalness: 0.94,
    roughness: 0.1,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
  });
  const manifoldMesh = new THREE.Mesh(manifoldGeo, manifoldMat);
  group.add(manifoldMesh);

  // 2. Refined Ultra-Delicate Golden 4D Tesseract Projection enveloping the Liquid Core
  const tesseractGroup = new THREE.Group();
  group.add(tesseractGroup);

  const verts4D: [number, number, number, number][] = [];
  for (let i = 0; i < 16; i++) {
    verts4D.push([
      i & 1 ? 1 : -1,
      i & 2 ? 1 : -1,
      i & 4 ? 1 : -1,
      i & 8 ? 1 : -1,
    ]);
  }
  const edges4D: [number, number][] = [];
  for (let i = 0; i < 16; i++) {
    for (let j = i + 1; j < 16; j++) {
      const diff = i ^ j;
      if (diff && (diff & (diff - 1)) === 0) edges4D.push([i, j]);
    }
  }

  const tessPositions = new Float32Array(edges4D.length * 2 * 3);
  const tessGeo = new THREE.BufferGeometry();
  tessGeo.setAttribute('position', new THREE.BufferAttribute(tessPositions, 3));
  tesseractGroup.add(
    new THREE.LineSegments(
      tessGeo,
      new THREE.LineBasicMaterial({
        color: 0xdbe2ee,
        transparent: true,
        opacity: 0.48,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    )
  );

  const vnGeo = new THREE.SphereGeometry(0.038, 12, 12);
  const vnMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const vertexNodes = Array.from({ length: 16 }, () => {
    const m = new THREE.Mesh(vnGeo, vnMat);
    tesseractGroup.add(m);
    return m;
  });

  const projected3D: [number, number, number][] = new Array(16);
  const springYaw = new SpringValue(0);
  const springPitch = new SpringValue(0);

  return {
    group,
    pickables,
    update(ctx) {
      // Smooth, contemplative 4D rotation (organic breathing speed, never frantic!)
      const aXW = ctx.time * 0.38 + Math.sin(ctx.time * 0.25) * 0.2 + ctx.dragYaw * 0.45;
      const aYZ = ctx.time * 0.27 + ctx.dragPitch * 0.4;
      const cosXW = Math.cos(aXW);
      const sinXW = Math.sin(aXW);
      const cosYZ = Math.cos(aYZ);
      const sinYZ = Math.sin(aYZ);

      for (let i = 0; i < 16; i++) {
        const [x0, y0, z0, w0] = verts4D[i];
        const x1 = x0 * cosXW - w0 * sinXW;
        const w1 = x0 * sinXW + w0 * cosXW;
        const y1 = y0 * cosYZ - z0 * sinYZ;
        const z1 = y0 * sinYZ + z0 * cosYZ;

        const wDist = 2.75 - w1;
        const projScale = 2.15 / wDist;
        const px = x1 * projScale;
        const py = y1 * projScale;
        const pz = z1 * projScale;
        projected3D[i] = [px, py, pz];
        vertexNodes[i].position.set(px, py, pz);
      }

      const pAttr = tessGeo.attributes.position as THREE.BufferAttribute;
      for (let e = 0; e < edges4D.length; e++) {
        const [ia, ib] = edges4D[e];
        const a = projected3D[ia];
        const b = projected3D[ib];
        pAttr.setXYZ(e * 2, a[0], a[1], a[2]);
        pAttr.setXYZ(e * 2 + 1, b[0], b[1], b[2]);
      }
      pAttr.needsUpdate = true;

      group.rotation.y = springYaw.step(ctx.dragYaw * 0.65 + ctx.pointerX * 0.22, ctx.dt, 22, 8.5);
      group.rotation.x = springPitch.step(ctx.dragPitch * 0.42 - ctx.pointerY * 0.12, ctx.dt, 22, 8.5);

      manifoldMesh.rotation.y = ctx.time * 0.16;
      manifoldMesh.rotation.x = Math.sin(ctx.time * 0.22) * 0.28;
    },
  };
}

// ============================================================================
//  STATION 05 — STUDIO-LIT PBR GLOSSY OBSIDIAN & IVORY 3D PIANO + SPRING KEYS!
// ============================================================================
export function createPlayableKeyboardModel(): KineticStationHandle {
  const group = new THREE.Group();
  const pickables: THREE.Object3D[] = [];

  const boardPivot = new THREE.Group();
  boardPivot.rotation.set(0.44, -0.08, 0);
  boardPivot.position.set(0, -0.72, 0.4);
  group.add(boardPivot);

  // Sleek Beveled Glossy Piano-Black Lacquer Body (Real PBR Studio Clearcoat!)
  const bodyShape = createRoundedRectShape(4.95, 1.85, 0.16);
  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: 0.22,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.04,
    bevelSegments: 5,
    curveSegments: 16,
  });
  bodyGeo.rotateX(Math.PI / 2);
  bodyGeo.center();

  const lacquerMat = new THREE.MeshPhysicalMaterial({
    color: 0x090d16,
    metalness: 0.55,
    roughness: 0.09,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
  });
  const bodyMesh = new THREE.Mesh(bodyGeo, lacquerMat);
  bodyMesh.position.set(0, -0.14, 0);
  boardPivot.add(bodyMesh);

  // Subtle Brushed Platinum Accent Trim Bar across top control deck
  const goldTrimMat = new THREE.MeshPhysicalMaterial({
    color: 0xd8dee9,
    emissive: 0x475569,
    emissiveIntensity: 0.12,
    metalness: 0.94,
    roughness: 0.16,
    clearcoat: 0.9,
  });
  const trimBar = new THREE.Mesh(new THREE.BoxGeometry(4.56, 0.02, 0.035), goldTrimMat);
  trimBar.position.set(0, 0.015, -0.52);
  boardPivot.add(trimBar);

  // Soft Moonlight Keybed Ambient Glow Strip
  const backGlowBar = new THREE.Mesh(
    new THREE.BoxGeometry(4.42, 0.015, 0.08),
    new THREE.MeshBasicMaterial({
      color: 0xe2e8f0,
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
    })
  );
  backGlowBar.position.set(0, 0.02, -0.36);
  boardPivot.add(backGlowBar);

  // Sculpted PBR Glossy Ivory White Keys & Satin Ebony Black Keys with Spring Hinge!
  const whiteKeys = PIANO_KEYS.filter((k) => !k.isBlack);
  const keyStateMap: Record<
    string,
    {
      pivot: THREE.Group;
      mat: THREE.MeshPhysicalMaterial;
      baseEmissive: number;
      spring: SpringValue;
      xPos: number;
      isBlack: boolean;
    }
  > = {};

  const whiteW = 0.415;
  const whiteGap = 0.04;
  const totalW = whiteKeys.length * (whiteW + whiteGap) - whiteGap;
  const startX = -totalW / 2 + whiteW / 2;

  // Rounded-top beveled white key geometry pivoted from rear edge like a real piano!
  const makeKeyGeo = (w: number, h: number, len: number) => {
    const shape = createRoundedRectShape(w, len, 0.045);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: h,
      bevelEnabled: true,
      bevelThickness: 0.016,
      bevelSize: 0.014,
      bevelSegments: 3,
      curveSegments: 8,
    });
    geo.rotateX(Math.PI / 2);
    geo.center();
    // Shift forward so rotation.x hinges cleanly from the rear of the key!
    geo.translate(0, 0, len / 2);
    return geo;
  };

  const whiteKeyGeo = makeKeyGeo(whiteW - 0.02, 0.11, 1.12);
  const blackKeyGeo = makeKeyGeo(0.22, 0.14, 0.72);

  const whiteXMap: Record<string, number> = {};
  whiteKeys.forEach((k, idx) => {
    const x = startX + idx * (whiteW + whiteGap);
    whiteXMap[k.note] = x;

    const pivot = new THREE.Group();
    pivot.position.set(x, 0.06, -0.34);
    boardPivot.add(pivot);

    const mat = new THREE.MeshPhysicalMaterial({
      color: 0xeff3fa,
      emissive: 0x000000,
      emissiveIntensity: 0,
      metalness: 0.05,
      roughness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });
    const mesh = new THREE.Mesh(whiteKeyGeo, mat);
    mesh.userData = {
      kind: 'piano',
      id: k.note,
      title: `🎹 ${k.note}`,
      subtitle: k.keyHint ? `点击或按 [${k.keyHint}] 弹奏` : '点击弹奏 3D 琴键',
      accent: '#F59E0B',
    };
    pivot.add(mesh);
    pickables.push(mesh);

    keyStateMap[k.note] = {
      pivot,
      mat,
      baseEmissive: 0xf1f5f9,
      spring: new SpringValue(0),
      xPos: x,
      isBlack: false,
    };
  });

  const sharpPairs: Record<string, [string, string]> = {
    'C#4': ['C4', 'D4'],
    'D#4': ['D4', 'E4'],
    'F#4': ['F4', 'G4'],
    'G#4': ['G4', 'A4'],
    'A#4': ['A4', 'B4'],
    'C#5': ['C5', 'D5'],
    'D#5': ['D5', 'E5'],
  };

  PIANO_KEYS.filter((k) => k.isBlack).forEach((k) => {
    const pair = sharpPairs[k.note];
    if (!pair) return;
    const x = (whiteXMap[pair[0]] + whiteXMap[pair[1]]) / 2;

    const pivot = new THREE.Group();
    pivot.position.set(x, 0.14, -0.34);
    boardPivot.add(pivot);

    const mat = new THREE.MeshPhysicalMaterial({
      color: 0x111726,
      emissive: 0x000000,
      emissiveIntensity: 0,
      metalness: 0.4,
      roughness: 0.18,
      clearcoat: 0.9,
    });
    const mesh = new THREE.Mesh(blackKeyGeo, mat);
    mesh.userData = {
      kind: 'piano',
      id: k.note,
      title: `🎹 ${k.note}`,
      subtitle: '点击弹奏黑键和声',
      accent: '#38BDF8',
    };
    pivot.add(mesh);
    pickables.push(mesh);

    keyStateMap[k.note] = {
      pivot,
      mat,
      baseEmissive: 0xcbd5e1,
      spring: new SpringValue(0),
      xPos: x,
      isBlack: true,
    };
  });

  // Soft Glowing Starlight White Note Embers floating upward from pressed keys
  const emberGeo = new THREE.SphereGeometry(0.055, 16, 16);
  const emberPool = Array.from({ length: 18 }, () => {
    const mat = new THREE.MeshBasicMaterial({
      color: 0xf1f5f9,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const m = new THREE.Mesh(emberGeo, mat);
    boardPivot.add(m);
    return { mesh: m, mat, life: -1, velY: 0.9, driftX: 0, phase: Math.random() * 6 };
  });
  let emberCursor = 0;
  const lastPressSeen: Record<string, number> = {};

  const springYaw = new SpringValue(0);
  const springPitch = new SpringValue(0);

  return {
    group,
    pickables,
    update(ctx) {
      const nowMs = performance.now();
      boardPivot.position.y = -0.72 + Math.sin(ctx.time * 0.85) * 0.06;

      group.rotation.y = springYaw.step(
        Math.sin(ctx.time * 0.2) * 0.08 + ctx.dragYaw * 0.55 + ctx.pointerX * 0.14,
        ctx.dt,
        22,
        8.5
      );
      group.rotation.x = springPitch.step(
        ctx.dragPitch * 0.3 - ctx.pointerY * 0.07,
        ctx.dt,
        22,
        8.5
      );

      // True hinged spring physics for every single 3D key!
      Object.entries(keyStateMap).forEach(([note, kObj]) => {
        const ts = ctx.pressedKeys[note] || 0;
        if (ts > (lastPressSeen[note] || 0)) {
          lastPressSeen[note] = ts;
          kObj.spring.velocity += 9.5; // Crisp tactile hammer impulse!

          const ember = emberPool[emberCursor];
          emberCursor = (emberCursor + 1) % emberPool.length;
          ember.life = 1.0;
          ember.velY = 0.85 + Math.random() * 0.45;
          ember.driftX = (Math.random() - 0.5) * 0.28;
          ember.mesh.position.set(kObj.xPos, kObj.isBlack ? 0.28 : 0.2, 0.25);
          ember.mat.color.setHex(kObj.baseEmissive);
        }

        const isHeld = nowMs - ts < 200;
        const press = Math.max(0, Math.min(1.25, kObj.spring.step(isHeld ? 1 : 0, ctx.dt, 145, 16)));
        // Real piano key hinge tilt downward!
        kObj.pivot.rotation.x = press * 0.095;
        kObj.mat.emissive.setHex(kObj.baseEmissive);
        kObj.mat.emissiveIntensity = press * 0.72;
      });

      // Gentle slow-motion rising luminous embers
      emberPool.forEach((em) => {
        if (em.life > 0) {
          em.life -= ctx.dt * 0.52;
          em.mesh.position.y += em.velY * ctx.dt;
          em.mesh.position.x += Math.sin(ctx.time * 2.2 + em.phase) * 0.14 * ctx.dt + em.driftX * ctx.dt;
          const fade = Math.sin(Math.max(0, em.life) * Math.PI);
          em.mesh.scale.setScalar(0.45 + fade * 0.85);
          em.mat.opacity = fade * 0.78;
        } else {
          em.mat.opacity = 0;
        }
      });
    },
  };
}
