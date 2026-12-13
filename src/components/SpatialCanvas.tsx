import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { gsap } from '../utils/gsapSetup';
import { SPATIAL_STATIONS, StationId } from '../data/profile';
import {
  DETAIL_BEAT_STEP,
  HoveredWorldTarget,
  LEFT_WING_X,
  SCULPTURE_PRESETS,
  SculpturePresetId,
  useSpatial,
} from '../context/SpatialContext';
import {
  CORRIDOR_STAR_FRAGMENT_SHADER,
  CORRIDOR_STAR_VERTEX_SHADER,
  SCULPTURE_FRAGMENT_SHADER,
  SCULPTURE_VERTEX_SHADER,
} from '../three/shaders';
import {
  createCppAlgorithmsModel,
  createLujianProductModel,
  createMathTheoryModel,
  createPlayableKeyboardModel,
  createPythonAIModel,
  KineticStationHandle,
} from '../three/stationModels';
import { createStudioEnvironment, SpringValue, SpringVec3 } from '../three/studioEnv';
import { soundEngine } from '../utils/sound';

interface OrbChoreographyPoint {
  depth: number;
  x: number;
  y: number;
  zAhead: number;
  scale: number;
  ringOpacity: number;
}

// Spacious 50m-interval 7-Station S-curve choreography (0m -> 300m!)
const ORB_TRACK_DESKTOP: OrbChoreographyPoint[] = [
  { depth: 0, x: 1.95, y: 0.1, zAhead: 6.1, scale: 1.14, ringOpacity: 0.48 },
  // 01 Core Lab (Z -050m): Floating typography RIGHT -> Giant Morphable Core LEFT
  { depth: 50, x: -2.15, y: 0.08, zAhead: 6.6, scale: 1.02, ringOpacity: 0.46 },
  // 02 Python & AI (Z -100m): Typography LEFT -> Core + Wave & Pearls RIGHT
  { depth: 100, x: 2.3, y: 0.16, zAhead: 8.2, scale: 0.72, ringOpacity: 0.32 },
  // 03 C++ & Algorithms (Z -150m): Typography RIGHT -> Core + Titanium Astrolabe LEFT
  { depth: 150, x: -2.3, y: 0.04, zAhead: 8.25, scale: 0.68, ringOpacity: 0.28 },
  // 04 lujian.work (Z -200m): Typography LEFT -> Core perched gracefully behind Upper-Right of Display
  { depth: 200, x: 3.55, y: 1.48, zAhead: 12.2, scale: 0.52, ringOpacity: 0.26 },
  // 05 Math Theory (Z -250m): Typography RIGHT -> Core inside 4D Tesseract LEFT
  { depth: 250, x: -2.3, y: 0.02, zAhead: 8.35, scale: 0.64, ringOpacity: 0.3 },
  // 06 Piano & Contact (Z -300m): Typography LEFT -> Core perched gracefully behind Upper-Right of Piano
  { depth: 300, x: 2.65, y: 1.55, zAhead: 12.0, scale: 0.48, ringOpacity: 0.3 },
];

const ORB_TRACK_MOBILE: OrbChoreographyPoint[] = [
  { depth: 0, x: 0, y: 0.5, zAhead: 7.4, scale: 0.76, ringOpacity: 0.38 },
  { depth: 50, x: 0, y: 0.45, zAhead: 7.2, scale: 0.78, ringOpacity: 0.4 },
  { depth: 100, x: 0, y: 0.35, zAhead: 8.8, scale: 0.56, ringOpacity: 0.28 },
  { depth: 150, x: 0, y: 0.12, zAhead: 8.8, scale: 0.54, ringOpacity: 0.24 },
  { depth: 200, x: 0.85, y: 1.42, zAhead: 11.2, scale: 0.46, ringOpacity: 0.2 },
  { depth: 250, x: 0, y: 0.08, zAhead: 8.8, scale: 0.5, ringOpacity: 0.26 },
  { depth: 300, x: 0, y: 1.05, zAhead: 8.8, scale: 0.56, ringOpacity: 0.34 },
];

function sampleOrbTrack(track: OrbChoreographyPoint[], depth: number): OrbChoreographyPoint {
  if (depth <= track[0].depth) return track[0];
  const last = track[track.length - 1];
  if (depth >= last.depth) return last;

  for (let i = 0; i < track.length - 1; i++) {
    const a = track[i];
    const b = track[i + 1];
    if (depth >= a.depth && depth <= b.depth) {
      const t = (depth - a.depth) / Math.max(0.001, b.depth - a.depth);
      const e = t * t * t * (t * (t * 6 - 15) + 10);
      const lerp = (u: number, v: number) => u + (v - u) * e;
      return {
        depth,
        x: lerp(a.x, b.x),
        y: lerp(a.y, b.y),
        zAhead: lerp(a.zAhead, b.zAhead),
        scale: lerp(a.scale, b.scale),
        ringOpacity: lerp(a.ringOpacity, b.ringOpacity),
      };
    }
  }
  return last;
}

/**
 * Soft Volumetric Atmospheric Radial Halo Texture (zero hard edges, luxury studio glow)
 */
function createRadialHaloTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    grad.addColorStop(0.0, 'rgba(255, 255, 255, 0.92)');
    grad.addColorStop(0.24, 'rgba(215, 228, 255, 0.42)');
    grad.addColorStop(0.55, 'rgba(130, 160, 245, 0.11)');
    grad.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Crisp Canvas-Rendered 3D Coordinate Label Sprite (+X, -X, +Y, -Y, Z -050m)
 */
function createAxisLabelSprite(text: string, color = 'rgba(220, 232, 255, 0.72)'): THREE.Sprite {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.font = '500 26px "JetBrains Mono", "Cascadia Mono", Consolas, monospace';
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 128, 32);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    opacity: 0.78,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(1.35, 0.34, 1);
  return sprite;
}

/**
 * Builds an elegant mathematical 3D X / Y / Z Coordinate Axis Architecture
 * running through the entire 310m space, with graduated ticks, cone arrowheads,
 * and floating coordinate labels at every 50m station!
 */
function buildSpatialCoordinateAxes(scene: THREE.Scene) {
  const group = new THREE.Group();
  scene.add(group);

  // 1. Longitudinal Z-Axis Spine (-330m .. +12m) + Twin Left-Wing Spine at X = -18m (-480m .. +12m)
  const zLinePts: number[] = [
    0, -2.55, 12, 0, -2.55, -340,
    LEFT_WING_X, -2.55, 12, LEFT_WING_X, -2.55, -480,
  ];
  for (let z = 0; z >= -335; z -= 5) {
    const isMajor = z % 50 === 0;
    const tickW = isMajor ? 0.55 : 0.18;
    zLinePts.push(-tickW, -2.55, z, tickW, -2.55, z);
  }
  for (let z = 0; z >= -475; z -= 5) {
    const isMajor = Math.abs(z) % DETAIL_BEAT_STEP === 0;
    const tickW = isMajor ? 0.52 : 0.16;
    zLinePts.push(LEFT_WING_X - tickW, -2.55, z, LEFT_WING_X + tickW, -2.55, z);
  }
  const zAxisGeo = new THREE.BufferGeometry();
  zAxisGeo.setAttribute('position', new THREE.Float32BufferAttribute(zLinePts, 3));
  const zAxisMat = new THREE.LineBasicMaterial({
    color: 0x7c9bff,
    transparent: true,
    opacity: 0.24,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  group.add(new THREE.LineSegments(zAxisGeo, zAxisMat));

  // 2. X-Axis & Y-Axis Graduated Coordinate Frames at EVERY 50m Station Landmark!
  const xyPts: number[] = [];
  const xHalf = 6.2;
  const yMin = -3.4;
  const yMax = 3.6;

  const arrowConeGeo = new THREE.ConeGeometry(0.06, 0.22, 12);
  const xArrowMat = new THREE.MeshBasicMaterial({
    color: 0x8eaaff,
    transparent: true,
    opacity: 0.6,
  });
  const yArrowMat = new THREE.MeshBasicMaterial({
    color: 0xf3d2b3,
    transparent: true,
    opacity: 0.6,
  });

  const stationDepths = [0, -50, -100, -150, -200, -250, -300];
  stationDepths.forEach((sz) => {
    const planeZ = sz - 3.2;

    // Horizontal X-Axis line + 1-unit graduated ticks
    xyPts.push(-xHalf, -2.55, planeZ, xHalf, -2.55, planeZ);
    for (let x = -6; x <= 6; x += 1) {
      const th = x === 0 ? 0.26 : 0.12;
      xyPts.push(x, -2.55 - th, planeZ, x, -2.55 + th, planeZ);
    }

    // Vertical Y-Axis line (subtle vertical spine at center X=0) + 1-unit ticks
    xyPts.push(0, yMin, planeZ, 0, yMax, planeZ);
    for (let y = -3; y <= 3; y += 1) {
      const tw = y === 0 ? 0.24 : 0.11;
      xyPts.push(-tw, y, planeZ, tw, y, planeZ);
    }

    // Subtle +X arrowhead
    const arrowX = new THREE.Mesh(arrowConeGeo, xArrowMat);
    arrowX.position.set(xHalf + 0.12, -2.55, planeZ);
    arrowX.rotation.z = -Math.PI / 2;
    group.add(arrowX);

    // Subtle +Y arrowhead
    const arrowY = new THREE.Mesh(arrowConeGeo, yArrowMat);
    arrowY.position.set(0, yMax + 0.12, planeZ);
    group.add(arrowY);

    // Extended Lateral X-Axis Flight Rail connecting Main Corridor (0m) -> Left Wing (-18m)
    xyPts.push(LEFT_WING_X - 7, -2.55, planeZ, -xHalf - 0.6, -2.55, planeZ);
    for (let lx = LEFT_WING_X - 6; lx <= -8; lx += 2) {
      const isWing = lx === LEFT_WING_X;
      const th = isWing ? 0.34 : 0.11;
      xyPts.push(lx, -2.55 - th, planeZ, lx, -2.55 + th, planeZ);
    }
    // Delicate vertical Left-Wing architectural meridian at X = -18m
    xyPts.push(LEFT_WING_X, yMin, planeZ, LEFT_WING_X, yMax * 0.92, planeZ);

    // Floating crisp coordinate labels (+X, -X, +Y, Z coordinate, plus Left Wing landmark)
    const lblPosX = createAxisLabelSprite('+X', 'rgba(158, 180, 255, 0.75)');
    lblPosX.position.set(xHalf + 0.55, -2.55, planeZ);
    group.add(lblPosX);

    const lblNegX = createAxisLabelSprite('-X', 'rgba(158, 180, 255, 0.45)');
    lblNegX.position.set(-xHalf - 0.45, -2.55, planeZ);
    group.add(lblNegX);

    const lblPosY = createAxisLabelSprite('+Y', 'rgba(243, 210, 179, 0.78)');
    lblPosY.position.set(0, yMax + 0.48, planeZ);
    group.add(lblPosY);

    const zTag = sz === 0 ? 'Z 000m' : `Z -${String(Math.abs(sz)).padStart(3, '0')}m`;
    const lblZ = createAxisLabelSprite(zTag, 'rgba(255, 255, 255, 0.5)');
    lblZ.position.set(0.92, -2.92, planeZ);
    group.add(lblZ);

    const lblWingL = createAxisLabelSprite(`X ${LEFT_WING_X}m`, 'rgba(243, 210, 179, 0.56)');
    lblWingL.position.set(LEFT_WING_X, -2.96, planeZ);
    group.add(lblWingL);
  });

  // Additional Left-Wing X/Y beat frames stretching deep along Z (-30m..-460m) for detail scrolling!
  for (let wz = -22; wz >= -462; wz -= DETAIL_BEAT_STEP) {
    const planeZ = wz - 3.2;
    xyPts.push(LEFT_WING_X - 6.2, -2.55, planeZ, LEFT_WING_X + 6.2, -2.55, planeZ);
    xyPts.push(LEFT_WING_X, yMin, planeZ, LEFT_WING_X, yMax * 0.88, planeZ);
  }

  const xyAxisGeo = new THREE.BufferGeometry();
  xyAxisGeo.setAttribute('position', new THREE.Float32BufferAttribute(xyPts, 3));
  const xyAxisMat = new THREE.LineBasicMaterial({
    color: 0x9bb2e8,
    transparent: true,
    opacity: 0.22,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  group.add(new THREE.LineSegments(xyAxisGeo, xyAxisMat));

  // 2.5 Architectural Perspective Spatial Coordinate Floor Plane spanning Left Wing (-33m) -> Right (+18m) & deep to -480m!
  const gridPts: number[] = [];
  const floorY = -2.55;
  for (let gx = -33; gx <= 18; gx += 3) {
    if (gx === 0 || gx === LEFT_WING_X) continue;
    gridPts.push(gx, floorY, 12, gx, floorY, -480);
  }
  for (let gz = 10; gz >= -480; gz -= 10) {
    gridPts.push(-33, floorY, gz, 18, floorY, gz);
  }
  const gridGeo = new THREE.BufferGeometry();
  gridGeo.setAttribute('position', new THREE.Float32BufferAttribute(gridPts, 3));
  const gridMat = new THREE.LineBasicMaterial({
    color: 0x8ea6e6,
    transparent: true,
    opacity: 0.068,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  group.add(new THREE.LineSegments(gridGeo, gridMat));

  // 3. Dynamic Subtle Tracking Crosshair Axes (soft X & Y guidelines following camera depth!)
  const dynamicGroup = new THREE.Group();
  const dynPts = [
    -7.5, -2.55, 0, 7.5, -2.55, 0, // Subtle live X baseline
    0, -3.5, 0, 0, 3.8, 0, // Subtle live Y meridian
  ];
  const dynGeo = new THREE.BufferGeometry();
  dynGeo.setAttribute('position', new THREE.Float32BufferAttribute(dynPts, 3));
  const dynMat = new THREE.LineBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.08,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  dynamicGroup.add(new THREE.LineSegments(dynGeo, dynMat));
  scene.add(dynamicGroup);

  return {
    dynamicGroup,
    zAxisMat,
    xyAxisMat,
    dispose() {
      zAxisGeo.dispose();
      zAxisMat.dispose();
      xyAxisGeo.dispose();
      xyAxisMat.dispose();
      gridGeo.dispose();
      gridMat.dispose();
      arrowConeGeo.dispose();
      xArrowMat.dispose();
      yArrowMat.dispose();
      dynGeo.dispose();
      dynMat.dispose();
    },
  };
}

function isInteractiveDomElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return Boolean(
    target.closest(
      'button, a, input, textarea, select, label, [role="dialog"], [data-ui-interactive="true"]'
    )
  );
}

export const SpatialCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const {
    sceneBridge,
    openStationDetail,
    playPianoNote,
    setHoveredTarget,
    setCursor,
    resetCursor,
    triggerShockwave,
  } = useSpatial();
  const [webglFailed, setWebglFailed] = useState(false);

  const callbacksRef = useRef({
    openStationDetail,
    playPianoNote,
    setHoveredTarget,
    setCursor,
    resetCursor,
    triggerShockwave,
  });
  callbacksRef.current = {
    openStationDetail,
    playPianoNote,
    setHoveredTarget,
    setCursor,
    resetCursor,
    triggerShockwave,
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.setClearColor(0x050508, 1);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.14;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x050508, 0.0175);

    const envTex = createStudioEnvironment(renderer);
    scene.environment = envTex;

    const ambientLight = new THREE.AmbientLight(0xebe3d8, 0.38);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xfff6eb, 1.92);
    keyLight.position.set(5, 8, 6);
    scene.add(keyLight);

    const rimLightA = new THREE.PointLight(0x8aa4f5, 7.2, 28, 1.5);
    scene.add(rimLightA);

    const rimLightB = new THREE.PointLight(0xf6d7b3, 6.8, 28, 1.5);
    scene.add(rimLightB);

    const camera = new THREE.PerspectiveCamera(
      48,
      window.innerWidth / window.innerHeight,
      0.1,
      95
    );
    camera.position.set(0, 0.12, 6.4);

    // ------------------------------------------------------------------------
    //  0. REAL 3D MATHEMATICAL X / Y / Z COORDINATE AXES ARCHITECTURE!
    // ------------------------------------------------------------------------
    const spatialAxes = buildSpatialCoordinateAxes(scene);

    // ------------------------------------------------------------------------
    //  4 Switchable High-Res Sculptural Geometries for the Companion Core
    // ------------------------------------------------------------------------
    const coreGeometries: Record<SculpturePresetId, THREE.BufferGeometry> = {
      obsidian: new THREE.IcosahedronGeometry(1.28, 72),
      prismatic: new THREE.TorusKnotGeometry(0.86, 0.3, 210, 44),
      quantum: new THREE.OctahedronGeometry(1.38, 18),
      singularity: new THREE.SphereGeometry(1.22, 84, 84),
    };

    const initPreset = SCULPTURE_PRESETS[sceneBridge.current.preset];
    const currentColorA = new THREE.Color(initPreset.colorA);
    const currentColorB = new THREE.Color(initPreset.colorB);
    const currentRimColor = new THREE.Color(initPreset.rimColor);
    const targetColorA = new THREE.Color(initPreset.colorA);
    const targetColorB = new THREE.Color(initPreset.colorB);
    const targetRimColor = new THREE.Color(initPreset.rimColor);

    const sculptureUniforms = {
      uTime: { value: 0 },
      uTurbulence: { value: initPreset.turbulence },
      uChromatic: { value: initPreset.chromatic },
      uPulseTime: { value: -10.0 },
      uScrollVelocity: { value: 0.0 },
      uColorA: { value: currentColorA },
      uColorB: { value: currentColorB },
      uRimColor: { value: currentRimColor },
      uPointer: { value: new THREE.Vector2(0, 0) },
    };

    const sculptureMaterial = new THREE.ShaderMaterial({
      vertexShader: SCULPTURE_VERTEX_SHADER,
      fragmentShader: SCULPTURE_FRAGMENT_SHADER,
      uniforms: sculptureUniforms,
    });

    const pickableMeshes: THREE.Object3D[] = [];

    // ------------------------------------------------------------------------
    //  1. SPRING-DRIVEN MORPHABLE COMPANION CORE (Follows All 310m!)
    // ------------------------------------------------------------------------
    const companionOrbGroup = new THREE.Group();
    companionOrbGroup.position.set(2.1, 0.06, -0.05);
    scene.add(companionOrbGroup);

    const orbCoreMesh = new THREE.Mesh(
      coreGeometries[sceneBridge.current.preset],
      sculptureMaterial
    );
    orbCoreMesh.userData = {
      kind: 'station',
      id: 'lab',
      title: 'tianxu // SPATIAL CORE',
      subtitle: '点击发射脉冲波 · 拖拽 360° 旋转',
      accent: '#9EB4FF',
    };
    companionOrbGroup.add(orbCoreMesh);
    pickableMeshes.push(orbCoreMesh);

    const orbCageGeo = new THREE.IcosahedronGeometry(1.66, 2);
    const orbCageMat = new THREE.MeshBasicMaterial({
      color: currentColorB,
      wireframe: true,
      transparent: true,
      opacity: 0.16,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const orbCage = new THREE.Mesh(orbCageGeo, orbCageMat);
    companionOrbGroup.add(orbCage);

    const orbNodesMat = new THREE.PointsMaterial({
      color: currentRimColor,
      size: 0.036,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const orbNodes = new THREE.Points(orbCageGeo, orbNodesMat);
    companionOrbGroup.add(orbNodes);

    const orbRingMatA = new THREE.MeshBasicMaterial({
      color: currentRimColor,
      transparent: true,
      opacity: 0.4,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const orbRingMatB = new THREE.MeshBasicMaterial({
      color: currentColorB,
      transparent: true,
      opacity: 0.24,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const orbRing1 = new THREE.Mesh(
      new THREE.TorusGeometry(2.28, 0.0055, 12, 160),
      orbRingMatA
    );
    orbRing1.rotation.set(1.18, 0.35, 0);
    companionOrbGroup.add(orbRing1);

    const orbRing2 = new THREE.Mesh(
      new THREE.TorusGeometry(2.74, 0.0045, 12, 160),
      orbRingMatB
    );
    orbRing2.rotation.set(-0.92, -0.58, 0);
    companionOrbGroup.add(orbRing2);

    // Grand Sweeping Outer Orbital Arcs reaching gracefully across the entire viewport!
    const orbRingMatC = new THREE.MeshBasicMaterial({
      color: currentRimColor,
      transparent: true,
      opacity: 0.16,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const orbRingMatD = new THREE.MeshBasicMaterial({
      color: currentColorB,
      transparent: true,
      opacity: 0.13,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const orbRing3 = new THREE.Mesh(
      new THREE.TorusGeometry(3.85, 0.004, 12, 180),
      orbRingMatC
    );
    orbRing3.rotation.set(1.32, -0.44, 0.25);
    companionOrbGroup.add(orbRing3);

    const orbRing4 = new THREE.Mesh(
      new THREE.TorusGeometry(5.15, 0.0034, 12, 200),
      orbRingMatD
    );
    orbRing4.rotation.set(-1.14, 0.42, -0.18);
    companionOrbGroup.add(orbRing4);

    // Luminous Orbiting Pearl Satellites gliding along the orbital rings
    const satGeo = new THREE.SphereGeometry(0.055, 16, 16);
    const satMatA = new THREE.MeshBasicMaterial({ color: 0xfaf7f2 });
    const satMatB = new THREE.MeshBasicMaterial({ color: currentRimColor });
    const orbitalSatellites: {
      mesh: THREE.Mesh;
      parentRing: THREE.Mesh;
      radius: number;
      angle: number;
      speed: number;
    }[] = [
      { mesh: new THREE.Mesh(satGeo, satMatA), parentRing: orbRing1, radius: 2.28, angle: 0.6, speed: 0.28 },
      { mesh: new THREE.Mesh(satGeo, satMatB), parentRing: orbRing2, radius: 2.74, angle: 2.5, speed: -0.22 },
      { mesh: new THREE.Mesh(satGeo, satMatA), parentRing: orbRing3, radius: 3.85, angle: 1.9, speed: 0.14 },
      { mesh: new THREE.Mesh(satGeo, satMatB), parentRing: orbRing3, radius: 3.85, angle: 5.1, speed: 0.14 },
      { mesh: new THREE.Mesh(satGeo, satMatA), parentRing: orbRing4, radius: 5.15, angle: 3.6, speed: -0.1 },
    ];
    orbitalSatellites.forEach((sat) => {
      sat.mesh.position.set(Math.cos(sat.angle) * sat.radius, Math.sin(sat.angle) * sat.radius, 0);
      sat.parentRing.add(sat.mesh);
    });

    // Soft Volumetric Atmospheric Studio Backlight Halo behind the Companion Core
    const haloTex = createRadialHaloTexture();
    const coreHaloMat = new THREE.SpriteMaterial({
      map: haloTex,
      color: currentColorB,
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const coreHaloSprite = new THREE.Sprite(coreHaloMat);
    coreHaloSprite.scale.set(7.8, 7.8, 1);
    coreHaloSprite.position.set(0, 0, -1.65);
    companionOrbGroup.add(coreHaloSprite);

    // Subtle Secondary Warm Champagne Ambient Halo drifting in upper-left background depth
    const ambientAuraMat = new THREE.SpriteMaterial({
      map: haloTex,
      color: currentRimColor,
      transparent: true,
      opacity: 0.13,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const ambientAuraSprite = new THREE.Sprite(ambientAuraMat);
    ambientAuraSprite.scale.set(11.5, 9.5, 1);
    ambientAuraSprite.position.set(-4.2, 2.2, -10.5);
    scene.add(ambientAuraSprite);

    // Architectural Floating Crystalline Micro-Shards populating periphery depth across 340m
    const shardGroup = new THREE.Group();
    scene.add(shardGroup);
    const shardGeo = new THREE.OctahedronGeometry(0.11, 0);
    const shardMat = new THREE.MeshPhysicalMaterial({
      color: 0x1c2338,
      emissive: 0x3b4d7a,
      emissiveIntensity: 0.22,
      metalness: 0.86,
      roughness: 0.16,
      clearcoat: 1.0,
    });
    const shardEntries: {
      mesh: THREE.Mesh;
      baseY: number;
      phase: number;
      rotSpeed: number;
    }[] = [];
    for (let i = 0; i < 110; i++) {
      const mesh = new THREE.Mesh(shardGeo, shardMat);
      // Distribute gracefully across Main Corridor (0m) AND deep Left-Wing Cinema Corridor (-18m)!
      const rx = -32 + Math.random() * 44;
      const ry = (Math.random() - 0.32) * 5.8;
      const rz = 6 - (i / 110) * 490 + (Math.random() - 0.5) * 6;
      const s = 0.45 + Math.random() * 1.15;
      mesh.position.set(rx, ry, rz);
      mesh.scale.set(s * 0.72, s * 1.38, s * 0.72);
      mesh.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
      shardGroup.add(mesh);
      shardEntries.push({
        mesh,
        baseY: ry,
        phase: Math.random() * Math.PI * 2,
        rotSpeed: 0.18 + Math.random() * 0.28,
      });
    }

    // ------------------------------------------------------------------------
    //  2. SLEEK PBR STATION EXHIBITS (Spaced 50m apart along -Z!)
    // ------------------------------------------------------------------------
    const textureLoader = new THREE.TextureLoader();

    const stationEntries: {
      id: StationId;
      z: number;
      desktopX: number;
      mobileX: number;
      desktopScale: number;
      mobileScale: number;
      handle: KineticStationHandle;
    }[] = [
      {
        id: 'python',
        z: SPATIAL_STATIONS[2].modelZ,
        desktopX: 2.35,
        mobileX: 0,
        desktopScale: 0.94,
        mobileScale: 0.68,
        handle: createPythonAIModel(),
      },
      {
        id: 'cpp',
        z: SPATIAL_STATIONS[3].modelZ,
        desktopX: -2.35,
        mobileX: 0,
        desktopScale: 0.94,
        mobileScale: 0.7,
        handle: createCppAlgorithmsModel(),
      },
      {
        id: 'lujian',
        z: SPATIAL_STATIONS[4].modelZ,
        desktopX: 2.55,
        mobileX: 0,
        desktopScale: 0.88,
        mobileScale: 0.66,
        handle: createLujianProductModel(textureLoader),
      },
      {
        id: 'math',
        z: SPATIAL_STATIONS[5].modelZ,
        desktopX: -2.35,
        mobileX: 0,
        desktopScale: 0.92,
        mobileScale: 0.68,
        handle: createMathTheoryModel(),
      },
      {
        id: 'keyboard',
        z: SPATIAL_STATIONS[6].modelZ,
        desktopX: 2.45,
        mobileX: 0,
        desktopScale: 0.86,
        mobileScale: 0.64,
        handle: createPlayableKeyboardModel(),
      },
    ];

    stationEntries.forEach((st) => {
      st.handle.group.position.set(st.desktopX, 0, st.z);
      scene.add(st.handle.group);
      st.handle.pickables.forEach((p) => pickableMeshes.push(p));
    });

    // Subtle Horizon Rings behind Station 06 Piano
    const portalGroup = new THREE.Group();
    portalGroup.position.set(2.45, 0.35, -310.5);
    scene.add(portalGroup);
    const portalRings: { mesh: THREE.Mesh; speed: number }[] = [];
    [
      { r: 3.4, tube: 0.01, color: 0xf3d2b3, op: 0.32, speed: 0.14 },
      { r: 4.35, tube: 0.007, color: 0x7c9bff, op: 0.22, speed: -0.1 },
    ].forEach((spec) => {
      const m = new THREE.Mesh(
        new THREE.TorusGeometry(spec.r, spec.tube, 14, 140),
        new THREE.MeshBasicMaterial({
          color: spec.color,
          transparent: true,
          opacity: spec.op,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      portalGroup.add(m);
      portalRings.push({ mesh: m, speed: spec.speed });
    });

    // ------------------------------------------------------------------------
    //  3. LUSH 7,600-STAR WIDE DEEP-SPACE FIELD SPANNING MAIN CORRIDOR + LEFT WING (-500m)
    // ------------------------------------------------------------------------
    const PARTICLE_COUNT = 7600;
    const pPositions = new Float32Array(PARTICLE_COUNT * 3);
    const pScales = new Float32Array(PARTICLE_COUNT);
    const pPhases = new Float32Array(PARTICLE_COUNT);
    const pColorMix = new Float32Array(PARTICLE_COUNT);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;
      const centerX = i % 2 === 0 ? 0 : LEFT_WING_X;
      const theta = Math.random() * Math.PI * 2;
      const radius = 2.6 + Math.pow(Math.random(), 0.72) * 19.5;
      pPositions[i3] = centerX + Math.cos(theta) * radius;
      pPositions[i3 + 1] = Math.sin(theta) * (radius * 0.58);
      pPositions[i3 + 2] = 14 - Math.random() * 515;
      pScales[i] = 0.44 + Math.pow(Math.random(), 2.2) * 2.0;
      pPhases[i] = Math.random() * Math.PI * 2;
      pColorMix[i] = Math.random();
    }

    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    starGeo.setAttribute('aScale', new THREE.BufferAttribute(pScales, 1));
    starGeo.setAttribute('aPhase', new THREE.BufferAttribute(pPhases, 1));
    starGeo.setAttribute('aColorMix', new THREE.BufferAttribute(pColorMix, 1));

    const starUniforms = {
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
      uScrollVelocity: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uColorB: { value: currentColorB },
      uRimColor: { value: currentRimColor },
    };

    const starMat = new THREE.ShaderMaterial({
      vertexShader: CORRIDOR_STAR_VERTEX_SHADER,
      fragmentShader: CORRIDOR_STAR_FRAGMENT_SHADER,
      uniforms: starUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    scene.add(new THREE.Points(starGeo, starMat));

    // ------------------------------------------------------------------------
    //  4. FLUID DRAG-TO-ORBIT + REAL-TIME 3D RAYCASTING
    // ------------------------------------------------------------------------
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2(-10, -10);
    let pointerOverUi = false;
    let activeHoverHit: THREE.Object3D | null = null;
    let lastPublishedHoverId: string | null = null;
    let pointerDownPos: { x: number; y: number } | null = null;
    let dragDist = 0;
    const tempVec = new THREE.Vector3();

    const onPointerDown = (e: PointerEvent) => {
      if (isInteractiveDomElement(e.target)) return;
      pointerDownPos = { x: e.clientX, y: e.clientY };
      dragDist = 0;
      sceneBridge.current.isDragging3D = true;
    };

    const onPointerMove = (e: PointerEvent) => {
      pointerNdc.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerNdc.y = -(e.clientY / window.innerHeight) * 2 + 1;
      sceneBridge.current.pointerX = pointerNdc.x;
      sceneBridge.current.pointerY = pointerNdc.y;
      pointerOverUi = isInteractiveDomElement(e.target);

      if (sceneBridge.current.isDragging3D && pointerDownPos) {
        const dx = e.clientX - pointerDownPos.x;
        const dy = e.clientY - pointerDownPos.y;
        dragDist += Math.hypot(dx, dy);
        sceneBridge.current.dragVelYaw += dx * 0.0038;
        sceneBridge.current.dragVelPitch += dy * 0.003;
        pointerDownPos = { x: e.clientX, y: e.clientY };
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const wasClick = dragDist < 9 && sceneBridge.current.isDragging3D;
      sceneBridge.current.isDragging3D = false;
      pointerDownPos = null;

      if (!wasClick || isInteractiveDomElement(e.target)) return;

      pointerNdc.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerNdc.y = -(e.clientY / window.innerHeight) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster
        .intersectObjects(pickableMeshes, false)
        .filter((h) => h.distance < 28);

      if (hits.length > 0) {
        const preferred =
          hits.find((h) => h.object.userData.kind === 'piano') ||
          hits.find((h) => h.object !== orbCoreMesh) ||
          hits[0];
        const meta = preferred.object.userData;

        if (meta.kind === 'piano') {
          callbacksRef.current.playPianoNote(meta.id);
          return;
        }
        if (preferred.object === orbCoreMesh) {
          callbacksRef.current.triggerShockwave();
          return;
        }
        if (meta.kind === 'station') {
          callbacksRef.current.openStationDetail(meta.id as StationId);
          return;
        }
      }
    };

    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);

    const handleResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      const pr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(pr);
      starUniforms.uPixelRatio.value = pr;
    };
    window.addEventListener('resize', handleResize);

    // ------------------------------------------------------------------------
    //  5. SPRING-PHYSICS S-CURVE FLIGHT + 3D AXES ANIMATION LOOP
    // ------------------------------------------------------------------------
    const camSpring = new SpringVec3(0, 0.12, 6.4);
    const orbXSpring = new SpringValue(1.95);
    const orbYSpring = new SpringValue(0.1);
    const orbZAheadSpring = new SpringValue(6.1);
    const orbScaleSpring = new SpringValue(1.14);
    const orbBankSpring = new SpringValue(0);
    const depthSpring = new SpringValue(0);
    const detailDepthSpring = new SpringValue(0);
    const pointerXSpring = new SpringValue(0);
    const pointerYSpring = new SpringValue(0);

    let activePreset: SculpturePresetId = sceneBridge.current.preset;
    let prevPulseClock = sceneBridge.current.pulseClock;
    let smoothVelocity = 0;
    let simTime = 0;
    let lastTime = performance.now();
    let frameCount = 0;
    let rafId = 0;

    // GSAP Three.js Kinetic Impulse Proxy (Elastic Core Morph + Shockwave Bloom + Camera FOV Punch)
    const gsapFx = {
      scaleBoost: 0,
      spinBoost: 0,
      fovPunch: 0,
      ringBurst: 0,
    };

    // GSAP Lateral X-Axis Wing Flight Proxy (0m Main Corridor <-> ±16m IMAX Cinema Wings!)
    const lateralFx = {
      x: 0,
      roll: 0,
      fov: 0,
    };
    let activeLateralTargetX = sceneBridge.current.lateralTargetX;

    const triggerLateralWingFlight = (targetX: number) => {
      const delta = targetX - lateralFx.x;
      const bankSign = Math.sign(delta) || 1;
      gsap.killTweensOf(lateralFx);
      gsap.to(lateralFx, {
        x: targetX,
        duration: 1.12,
        ease: 'expo.inOut',
      });
      gsap
        .timeline()
        .to(lateralFx, {
          roll: -bankSign * 0.048,
          fov: 7.2,
          duration: 0.4,
          ease: 'power2.out',
        })
        .to(lateralFx, {
          roll: 0,
          fov: 0,
          duration: 0.78,
          ease: 'power3.out',
        });
    };

    const fireGsapMorphImpulse = () => {
      gsap.killTweensOf(gsapFx);
      gsap.fromTo(
        gsapFx,
        { scaleBoost: -0.34 },
        { scaleBoost: 0, duration: 1.15, ease: 'elastic.out(1, 0.42)' }
      );
      gsap.to(gsapFx, {
        spinBoost: gsapFx.spinBoost + Math.PI * 1.15,
        duration: 1.15,
        ease: 'expo.out',
      });
      gsap
        .timeline()
        .to(gsapFx, { ringBurst: 0.24, fovPunch: 2.6, duration: 0.22, ease: 'power2.out' })
        .to(gsapFx, { ringBurst: 0, fovPunch: 0, duration: 1.05, ease: 'elastic.out(1, 0.48)' });
    };

    const fireGsapShockwaveImpulse = () => {
      gsap
        .timeline()
        .to(gsapFx, {
          scaleBoost: 0.14,
          ringBurst: 0.2,
          fovPunch: 1.8,
          duration: 0.18,
          ease: 'power2.out',
        })
        .to(gsapFx, {
          scaleBoost: 0,
          ringBurst: 0,
          fovPunch: 0,
          duration: 0.95,
          ease: 'elastic.out(1, 0.46)',
        });
    };

    const lookAtPoint = new THREE.Vector3(0, 0, -10);

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.04);
      lastTime = now;
      frameCount++;

      const bridge = sceneBridge.current;
      simTime += dt * (0.55 + bridge.speed * 0.55);

      if (bridge.preset !== activePreset) {
        activePreset = bridge.preset;
        orbCoreMesh.geometry = coreGeometries[activePreset];
        fireGsapMorphImpulse();
      } else if (bridge.pulseClock >= 0 && (prevPulseClock < 0 || bridge.pulseClock < prevPulseClock)) {
        fireGsapShockwaveImpulse();
      }
      prevPulseClock = bridge.pulseClock;

      if (bridge.lateralTargetX !== activeLateralTargetX) {
        activeLateralTargetX = bridge.lateralTargetX;
        triggerLateralWingFlight(activeLateralTargetX);
      }

      if (bridge.pulseClock >= 0) {
        bridge.pulseClock += dt * 1.1;
        if (bridge.pulseClock > 3.8) bridge.pulseClock = -10;
      }

      const spX = pointerXSpring.step(bridge.pointerX, dt, 26, 9.5);
      const spY = pointerYSpring.step(bridge.pointerY, dt, 26, 9.5);
      const smoothDepth = depthSpring.step(bridge.zDepth, dt, 34, 11.2);
      const smoothDetailDepth = detailDepthSpring.step(bridge.detailDepth, dt, 30, 10.6);
      const effectiveDepth = smoothDepth + smoothDetailDepth;
      const activeVelocity =
        bridge.lateralDir !== 0 ? bridge.detailVelocity : bridge.scrollVelocity;
      smoothVelocity += (activeVelocity - smoothVelocity) * Math.min(1, dt * 7.0);

      bridge.dragYaw += bridge.dragVelYaw;
      bridge.dragPitch = Math.max(-0.85, Math.min(0.85, bridge.dragPitch + bridge.dragVelPitch));
      bridge.dragVelYaw *= 0.92;
      bridge.dragVelPitch *= 0.92;
      if (!bridge.isDragging3D) bridge.dragPitch *= 0.985;

      const camBaseZ = 6.35 - effectiveDepth;
      const swayX = Math.sin(effectiveDepth * 0.028) * 0.22;
      const swayY = Math.cos(effectiveDepth * 0.022) * 0.1;

      camSpring.step(swayX + spX * 0.62, swayY + spY * 0.38, camBaseZ, dt, 28, 10.5);
      camSpring.applyTo(camera.position);
      camera.position.x += lateralFx.x;

      const speedWarp = Math.min(Math.abs(smoothVelocity) * 0.11, 5.5);
      const targetFov = 48 + speedWarp + gsapFx.fovPunch + lateralFx.fov;
      if (Math.abs(camera.fov - targetFov) > 0.04) {
        camera.fov += (targetFov - camera.fov) * Math.min(1, dt * 5.5);
        camera.updateProjectionMatrix();
      }

      lookAtPoint.set(
        swayX * 0.4 + spX * 0.72 + lateralFx.x,
        swayY * 0.4 + spY * 0.42,
        camera.position.z - 14
      );
      camera.lookAt(lookAtPoint);
      camera.rotation.z = -spX * 0.014 + lateralFx.roll;

      // Keep subtle local crosshair X/Y axes & warm atmospheric aura gliding cleanly ahead of camera
      spatialAxes.dynamicGroup.position.set(lateralFx.x, 0, camera.position.z - 12);
      ambientAuraSprite.position.set(
        lateralFx.x - 3.8 + spX * 0.65,
        2.1 + Math.sin(simTime * 0.28) * 0.35 + spY * 0.4,
        camera.position.z - 16.5
      );

      rimLightA.position.set(camera.position.x - 4.5 + spX * 2, camera.position.y + 3.2, camera.position.z - 5.5);
      rimLightB.position.set(camera.position.x + 5.2 - spX * 2, camera.position.y - 1.8 + spY * 2, camera.position.z - 6.5);

      bridge.cameraTelemetry.x = camera.position.x;
      bridge.cameraTelemetry.y = camera.position.y;
      bridge.cameraTelemetry.z = camera.position.z;
      bridge.cameraTelemetry.depth = effectiveDepth;

      const pCfg = SCULPTURE_PRESETS[activePreset];
      targetColorA.set(pCfg.colorA);
      targetColorB.set(pCfg.colorB);
      targetRimColor.set(pCfg.rimColor);
      const cLerp = Math.min(1, dt * 4.2);
      currentColorA.lerp(targetColorA, cLerp);
      currentColorB.lerp(targetColorB, cLerp);
      currentRimColor.lerp(targetRimColor, cLerp);
      rimLightA.color.copy(currentColorB);
      rimLightB.color.copy(currentRimColor);
      spatialAxes.zAxisMat.color.copy(currentColorB);

      // Companion Core S-Curve Flight
      const isMobile = window.innerWidth < 960;
      const orbGoal = sampleOrbTrack(
        isMobile ? ORB_TRACK_MOBILE : ORB_TRACK_DESKTOP,
        smoothDepth
      );

      const floatX = Math.sin(simTime * 0.52) * 0.08 + Math.cos(simTime * 0.31) * 0.04;
      const floatY = Math.sin(simTime * 0.78) * 0.1 + Math.sin(simTime * 0.41 + 1.3) * 0.045;
      const velocityLagZ = Math.max(-0.9, Math.min(1.1, smoothVelocity * 0.022));

      // Inside the Left-Wing Detail Corridor, the Companion 3D Orb stays anchored relative to
      // lateralFx.x (zero lag off-edge during 18m lateral flight!) AND weaves Left <-> Right
      // along a continuous cosine S-curve opposite each giant-screen beat as you scroll down!
      const wingRatio = Math.min(1, Math.abs(lateralFx.x) / Math.abs(LEFT_WING_X));
      const beatPhase = (smoothDetailDepth / DETAIL_BEAT_STEP) * Math.PI;
      const wingOrbOffsetX = isMobile ? 0 : Math.cos(beatPhase) * 2.05;
      const wingOrbY = 0.08 + Math.sin(beatPhase * 0.5) * 0.14;
      const wingOrbZAhead = isMobile ? 7.6 : 6.35;
      const wingOrbScale = isMobile ? 0.78 : 1.06;

      const targetOrbOffsetX = orbGoal.x + (wingOrbOffsetX - orbGoal.x) * wingRatio;
      const targetOrbY = orbGoal.y + (wingOrbY - orbGoal.y) * wingRatio;
      const targetOrbZAhead = orbGoal.zAhead + (wingOrbZAhead - orbGoal.zAhead) * wingRatio;
      const targetOrbScale = orbGoal.scale + (wingOrbScale - orbGoal.scale) * wingRatio;

      const orbOffsetX = orbXSpring.step(targetOrbOffsetX + floatX + spX * 0.16, dt, 22, 8.6);
      const orbY = orbYSpring.step(targetOrbY + floatY + spY * 0.12, dt, 22, 8.6);
      const orbZAhead = Math.max(
        5.5,
        orbZAheadSpring.step(targetOrbZAhead - velocityLagZ, dt, 24, 9.2)
      );
      companionOrbGroup.position.set(
        lateralFx.x + orbOffsetX,
        orbY,
        camera.position.z - orbZAhead
      );

      const orbScale = orbScaleSpring.step(targetOrbScale, dt, 22, 8.2);
      companionOrbGroup.scale.setScalar(Math.max(0.1, orbScale * (1 + gsapFx.scaleBoost)));

      const targetBank = Math.max(-0.26, Math.min(0.26, -orbXSpring.velocity * 0.065));
      companionOrbGroup.rotation.z = orbBankSpring.step(targetBank, dt, 18, 7.8);

      const scrollSpin = effectiveDepth * 0.045;
      orbCoreMesh.rotation.y =
        simTime * 0.2 +
        Math.sin(simTime * 0.35) * 0.14 +
        scrollSpin +
        gsapFx.spinBoost +
        bridge.dragYaw * 0.8 +
        spX * 0.28;
      orbCoreMesh.rotation.x =
        Math.sin(simTime * 0.24) * 0.22 + bridge.dragPitch * 0.5 - spY * 0.2;

      orbCage.rotation.y = -simTime * 0.11 - scrollSpin * 0.45 - gsapFx.spinBoost * 0.35 + bridge.dragYaw * 0.4;
      orbCage.rotation.z = Math.sin(simTime * 0.18) * 0.25;
      orbNodes.rotation.copy(orbCage.rotation);

      const cageBreath =
        1 +
        Math.sin(simTime * 0.9) * 0.02 +
        Math.min(0.14, Math.abs(smoothVelocity) * 0.008) +
        gsapFx.ringBurst * 0.42;
      orbCage.scale.setScalar(cageBreath);
      orbNodes.scale.setScalar(cageBreath);

      orbRing1.scale.setScalar(1 + gsapFx.ringBurst);
      orbRing2.scale.setScalar(1 + gsapFx.ringBurst * 1.35);
      orbRing3.scale.setScalar(1 + gsapFx.ringBurst * 0.85);
      orbRing4.scale.setScalar(1 + gsapFx.ringBurst * 0.65);

      orbRing1.rotation.z += dt * (0.14 + Math.sin(simTime * 0.4) * 0.05 + Math.min(0.8, Math.abs(smoothVelocity) * 0.025));
      orbRing2.rotation.z -= dt * (0.11 + Math.cos(simTime * 0.35) * 0.04 + Math.min(0.6, Math.abs(smoothVelocity) * 0.02));
      orbRing3.rotation.z += dt * (0.065 + Math.min(0.35, Math.abs(smoothVelocity) * 0.012));
      orbRing4.rotation.z -= dt * (0.048 + Math.min(0.28, Math.abs(smoothVelocity) * 0.01));

      orbitalSatellites.forEach((sat) => {
        sat.angle += dt * sat.speed;
        sat.mesh.position.set(
          Math.cos(sat.angle) * sat.radius,
          Math.sin(sat.angle) * sat.radius,
          0
        );
      });

      shardEntries.forEach((sh) => {
        if (Math.abs(sh.mesh.position.z - camera.position.z) > 42) return;
        sh.mesh.position.y = sh.baseY + Math.sin(simTime * 0.65 + sh.phase) * 0.22;
        sh.mesh.rotation.y += dt * sh.rotSpeed;
        sh.mesh.rotation.x += dt * sh.rotSpeed * 0.55;
      });

      orbCageMat.color.copy(currentColorB);
      orbNodesMat.color.copy(currentRimColor);
      orbRingMatA.color.copy(currentRimColor);
      orbRingMatB.color.copy(currentColorB);
      orbRingMatC.color.copy(currentRimColor);
      orbRingMatD.color.copy(currentColorB);
      satMatB.color.copy(currentRimColor);
      coreHaloMat.color.copy(currentColorB);
      ambientAuraMat.color.copy(currentRimColor);
      orbRingMatA.opacity += (orbGoal.ringOpacity - orbRingMatA.opacity) * Math.min(1, dt * 4);
      orbRingMatB.opacity += (orbGoal.ringOpacity * 0.62 - orbRingMatB.opacity) * Math.min(1, dt * 4);
      orbRingMatC.opacity += (orbGoal.ringOpacity * 0.34 - orbRingMatC.opacity) * Math.min(1, dt * 4);
      orbRingMatD.opacity += (orbGoal.ringOpacity * 0.26 - orbRingMatD.opacity) * Math.min(1, dt * 4);

      sculptureUniforms.uTime.value = simTime;
      sculptureUniforms.uTurbulence.value +=
        (bridge.turbulence - sculptureUniforms.uTurbulence.value) * Math.min(1, dt * 5);
      sculptureUniforms.uChromatic.value +=
        (bridge.chromatic - sculptureUniforms.uChromatic.value) * Math.min(1, dt * 5);
      sculptureUniforms.uPulseTime.value = bridge.pulseClock;
      sculptureUniforms.uScrollVelocity.value = smoothVelocity;
      sculptureUniforms.uPointer.value.set(spX, spY);

      starUniforms.uTime.value = simTime;
      starUniforms.uScrollVelocity.value = smoothVelocity;
      starUniforms.uPointer.value.set(spX, spY);

      // Animate Stations 02–06 with wide 50m isolation (cleanly hidden beyond 28m)
      stationEntries.forEach((st) => {
        const idealCamZ = st.z + 6.0;
        const distFromIdeal = Math.abs(camera.position.z - idealCamZ);
        const proximity = Math.max(0, 1 - distFromIdeal / 26);

        st.handle.group.visible = distFromIdeal < 28;
        if (!st.handle.group.visible) return;

        const targetX = isMobile ? st.mobileX : st.desktopX;
        st.handle.group.position.x += (targetX - st.handle.group.position.x) * Math.min(1, dt * 4.5);

        const emergeFactor = Math.min(1, proximity * 1.45);
        const easedEmerge = emergeFactor * emergeFactor * (3 - 2 * emergeFactor);
        const targetScale = (isMobile ? st.mobileScale : st.desktopScale) * (0.24 + 0.76 * easedEmerge);
        const cs = st.handle.group.scale.x;
        st.handle.group.scale.setScalar(cs + (targetScale - cs) * Math.min(1, dt * 5.5));

        st.handle.update({
          time: simTime,
          dt,
          scrollVelocity: smoothVelocity,
          proximity,
          dragYaw: bridge.dragYaw,
          dragPitch: bridge.dragPitch,
          pointerX: spX,
          pointerY: spY,
          pressedKeys: bridge.pressedKeys,
        });
      });

      portalGroup.position.x = isMobile ? 0 : 2.45;
      portalRings.forEach((p) => {
        p.mesh.rotation.z += dt * p.speed;
      });

      if (frameCount % 2 === 0) {
        if (pointerOverUi || bridge.isDragging3D) {
          activeHoverHit = null;
        } else {
          raycaster.setFromCamera(pointerNdc, camera);
          const hits = raycaster
            .intersectObjects(pickableMeshes, false)
            .filter((h) => h.distance < 26);
          if (hits.length > 0) {
            const preferred =
              hits.find((h) => h.object.userData.kind === 'piano') ||
              hits.find((h) => h.object !== orbCoreMesh) ||
              hits[0];
            activeHoverHit = preferred.object;
          } else {
            activeHoverHit = null;
          }
        }

        if (activeHoverHit) {
          const meta = activeHoverHit.userData;
          activeHoverHit.getWorldPosition(tempVec);
          tempVec.project(camera);
          const sx = (tempVec.x * 0.5 + 0.5) * window.innerWidth;
          const sy = (-tempVec.y * 0.5 + 0.5) * window.innerHeight;

          const payload: HoveredWorldTarget = {
            kind: meta.kind,
            id: meta.id,
            title: meta.title,
            subtitle: meta.subtitle,
            accent: meta.accent,
            screenX: sx,
            screenY: sy,
          };
          callbacksRef.current.setHoveredTarget(payload);
          if (lastPublishedHoverId !== meta.id) {
            lastPublishedHoverId = meta.id;
            soundEngine.playHover();
            callbacksRef.current.setCursor({
              variant: 'label',
              label:
                meta.kind === 'piano'
                  ? `PLAY ${meta.id}`
                  : activeHoverHit === orbCoreMesh
                  ? 'PULSE CORE'
                  : 'INSPECT',
            });
          }
        } else if (lastPublishedHoverId !== null) {
          lastPublishedHoverId = null;
          callbacksRef.current.setHoveredTarget(null);
          callbacksRef.current.resetCursor();
        }
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      gsap.killTweensOf(gsapFx);
      gsap.killTweensOf(lateralFx);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', handleResize);
      envTex.dispose();
      spatialAxes.dispose();
      Object.values(coreGeometries).forEach((g) => g.dispose());
      orbCageGeo.dispose();
      orbCageMat.dispose();
      orbNodesMat.dispose();
      orbRingMatA.dispose();
      orbRingMatB.dispose();
      orbRingMatC.dispose();
      orbRingMatD.dispose();
      satGeo.dispose();
      satMatA.dispose();
      satMatB.dispose();
      haloTex.dispose();
      coreHaloMat.dispose();
      ambientAuraMat.dispose();
      shardGeo.dispose();
      shardMat.dispose();
      sculptureMaterial.dispose();
      starGeo.dispose();
      starMat.dispose();
      renderer.dispose();
    };
  }, [sceneBridge]);

  if (webglFailed) {
    return (
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none bg-[radial-gradient(ellipse_at_68%_45%,rgba(110,142,255,0.16),transparent_60%),#050508]"
      />
    );
  }

  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
      <canvas ref={canvasRef} className="w-full h-full block" />
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at 72% 42%, transparent 32%, rgba(6, 5, 8, 0.62) 100%)',
        }}
      />
    </div>
  );
};
