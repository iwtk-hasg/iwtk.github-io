import React, { createContext, useContext, useRef, useState, useCallback } from 'react';
import {
  DiscoveryShard,
  SPATIAL_STATIONS,
  SpatialStationMeta,
  StationId,
} from '../data/profile';
import { MELODY_PRESETS, soundEngine } from '../utils/sound';

export type SculpturePresetId = 'obsidian' | 'prismatic' | 'quantum' | 'singularity';

export interface SculpturePresetConfig {
  id: SculpturePresetId;
  name: string;
  nameCn: string;
  tag: string;
  colorA: string;
  colorB: string;
  rimColor: string;
  turbulence: number;
  speed: number;
  chromatic: number;
}

export const SCULPTURE_PRESETS: Record<SculpturePresetId, SculpturePresetConfig> = {
  obsidian: {
    id: 'obsidian',
    name: 'Liquid Obsidian',
    nameCn: '液态黑曜石',
    tag: 'ICOSAHEDRON',
    colorA: '#0A0D1C',
    colorB: '#6E8EFF',
    rimColor: '#F3D2B3',
    turbulence: 0.5,
    speed: 0.85,
    chromatic: 0.65,
  },
  prismatic: {
    id: 'prismatic',
    name: 'Prismatic Torus',
    nameCn: '棱镜超环结',
    tag: 'TORUS KNOT',
    colorA: '#08121E',
    colorB: '#5BB8FF',
    rimColor: '#DCD6FF',
    turbulence: 0.34,
    speed: 1.15,
    chromatic: 0.92,
  },
  quantum: {
    id: 'quantum',
    name: 'Quantum Lattice',
    nameCn: '量子晶格',
    tag: 'OCTAHEDRON',
    colorA: '#091418',
    colorB: '#7BA9C4',
    rimColor: '#E5EEF5',
    turbulence: 0.26,
    speed: 0.72,
    chromatic: 0.52,
  },
  singularity: {
    id: 'singularity',
    name: 'Solar Singularity',
    nameCn: '日冕奇点',
    tag: 'CORONA SPHERE',
    colorA: '#160E0A',
    colorB: '#D4945A',
    rimColor: '#FBE5C8',
    turbulence: 0.78,
    speed: 1.35,
    chromatic: 0.78,
  },
};

export interface CursorState {
  variant: 'default' | 'pointer' | 'label' | 'drag' | 'hidden';
  label: string;
}

export interface HoveredWorldTarget {
  kind: 'station' | 'shard' | 'piano';
  id: string;
  title: string;
  subtitle: string;
  accent: string;
  screenX: number;
  screenY: number;
}

export interface SceneBridge {
  scrollProgress: number;
  zDepth: number;
  scrollVelocity: number;
  pointerX: number;
  pointerY: number;
  preset: SculpturePresetId;
  turbulence: number;
  speed: number;
  chromatic: number;
  accentOverride: string | null;
  secondaryOverride: string | null;
  pulseClock: number;
  sonarClock: number;
  dragYaw: number;
  dragPitch: number;
  dragVelYaw: number;
  dragVelPitch: number;
  isDragging3D: boolean;
  exploreMode: boolean;
  hyperdrive: boolean;
  discoveredIds: Set<string>;
  pressedKeys: Record<string, number>;
  lateralTargetX: number;
  lateralDir: -1 | 0 | 1;
  detailDepth: number;
  detailVelocity: number;
  detailOrbSide: 1 | -1;
  cameraTelemetry: { x: number; y: number; z: number; depth: number; headingDeg: number };
}

interface SpatialContextValue {
  sceneBridge: React.MutableRefObject<SceneBridge>;
  preset: SculpturePresetId;
  setPreset: (preset: SculpturePresetId) => void;
  turbulence: number;
  setTurbulence: (v: number) => void;
  speed: number;
  setSpeed: (v: number) => void;
  chromatic: number;
  setChromatic: (v: number) => void;
  triggerShockwave: () => void;
  triggerSonarScan: () => void;
  setHoveredAccent: (primary: string | null, secondary?: string | null) => void;
  cursor: CursorState;
  setCursor: (next: Partial<CursorState>) => void;
  resetCursor: () => void;
  soundEnabled: boolean;
  toggleSound: () => void;
  activeStation: StationId;
  setActiveStation: (id: StationId) => void;
  preloaderDone: boolean;
  setPreloaderDone: (done: boolean) => void;
  exploreMode: boolean;
  toggleExploreMode: () => void;
  hyperdrive: boolean;
  toggleHyperdrive: () => void;
  inspectedStation: SpatialStationMeta | null;
  openStationDetail: (id: StationId) => void;
  closeStationDetail: () => void;
  discoveredIds: string[];
  collectShard: (id: string) => void;
  recentShard: DiscoveryShard | null;
  clearRecentShard: () => void;
  codexOpen: boolean;
  setCodexOpen: (open: boolean) => void;
  hoveredTarget: HoveredWorldTarget | null;
  setHoveredTarget: (target: HoveredWorldTarget | null) => void;
  activePianoNote: string | null;
  playPianoNote: (note: string) => void;
  playingMelody: 'lalaland' | 'juebieshu' | null;
  playMelody: (id: 'lalaland' | 'juebieshu') => void;
  scrollToStation: (id: StationId) => void;
  scrollToDepth: (depth: number) => void;
  registerScrollToDepth: (fn: (depth: number) => void) => void;
}

const SpatialContext = createContext<SpatialContextValue | null>(null);

export const TOTAL_DEPTH = 310;
export const LEFT_WING_X = -18;
export const DETAIL_BEAT_STEP = 44;

export const SpatialProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initPreset = SCULPTURE_PRESETS.obsidian;

  const sceneBridge = useRef<SceneBridge>({
    scrollProgress: 0,
    zDepth: 0,
    scrollVelocity: 0,
    pointerX: 0,
    pointerY: 0,
    preset: 'obsidian',
    turbulence: initPreset.turbulence,
    speed: initPreset.speed,
    chromatic: initPreset.chromatic,
    accentOverride: null,
    secondaryOverride: null,
    pulseClock: -10,
    sonarClock: -10,
    dragYaw: 0,
    dragPitch: 0,
    dragVelYaw: 0,
    dragVelPitch: 0,
    isDragging3D: false,
    exploreMode: false,
    hyperdrive: false,
    discoveredIds: new Set<string>(),
    pressedKeys: {},
    lateralTargetX: 0,
    lateralDir: 0,
    detailDepth: 0,
    detailVelocity: 0,
    detailOrbSide: 1,
    cameraTelemetry: { x: 0, y: 0.15, z: 6.4, depth: 0, headingDeg: 0 },
  });

  const [preset, setPresetState] = useState<SculpturePresetId>('obsidian');
  const [turbulence, setTurbulenceState] = useState(initPreset.turbulence);
  const [speed, setSpeedState] = useState(initPreset.speed);
  const [chromatic, setChromaticState] = useState(initPreset.chromatic);
  const [cursor, setCursorState] = useState<CursorState>({ variant: 'default', label: '' });
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [activeStation, setActiveStation] = useState<StationId>('origin');
  const [preloaderDone, setPreloaderDone] = useState(false);
  const [exploreMode, setExploreMode] = useState(false);
  const [hyperdrive, setHyperdrive] = useState(false);
  const [inspectedStation, setInspectedStation] = useState<SpatialStationMeta | null>(null);
  const [discoveredIds] = useState<string[]>([]);
  const [recentShard, setRecentShard] = useState<DiscoveryShard | null>(null);
  const [codexOpen, setCodexOpen] = useState(false);
  const [hoveredTarget, setHoveredTarget] = useState<HoveredWorldTarget | null>(null);
  const [activePianoNote, setActivePianoNote] = useState<string | null>(null);
  const [playingMelody, setPlayingMelody] = useState<'lalaland' | 'juebieshu' | null>(null);

  const scrollToDepthRef = useRef<((depth: number) => void) | null>(null);
  const melodyTimersRef = useRef<number[]>([]);

  const setPreset = useCallback((nextId: SculpturePresetId) => {
    const cfg = SCULPTURE_PRESETS[nextId];
    setPresetState(nextId);
    setTurbulenceState(cfg.turbulence);
    setSpeedState(cfg.speed);
    setChromaticState(cfg.chromatic);

    sceneBridge.current.preset = nextId;
    sceneBridge.current.turbulence = cfg.turbulence;
    sceneBridge.current.speed = cfg.speed;
    sceneBridge.current.chromatic = cfg.chromatic;
    sceneBridge.current.pulseClock = 0;
    soundEngine.playPulse();
  }, []);

  const setTurbulence = useCallback((v: number) => {
    setTurbulenceState(v);
    sceneBridge.current.turbulence = v;
  }, []);

  const setSpeed = useCallback((v: number) => {
    setSpeedState(v);
    sceneBridge.current.speed = v;
  }, []);

  const setChromatic = useCallback((v: number) => {
    setChromaticState(v);
    sceneBridge.current.chromatic = v;
  }, []);

  const triggerShockwave = useCallback(() => {
    sceneBridge.current.pulseClock = 0;
    soundEngine.playPulse();
  }, []);

  const triggerSonarScan = useCallback(() => {
    sceneBridge.current.sonarClock = 0;
    sceneBridge.current.pulseClock = 0;
    soundEngine.playSonar();
  }, []);

  const setHoveredAccent = useCallback(
    (primary: string | null, secondary: string | null = null) => {
      sceneBridge.current.accentOverride = primary;
      sceneBridge.current.secondaryOverride = secondary;
    },
    []
  );

  const setCursor = useCallback((next: Partial<CursorState>) => {
    setCursorState((prev) => ({ ...prev, ...next }));
  }, []);

  const resetCursor = useCallback(() => {
    setCursorState({ variant: 'default', label: '' });
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      soundEngine.setEnabled(next);
      return next;
    });
  }, []);

  const toggleExploreMode = useCallback(() => {
    soundEngine.playClick();
    setExploreMode((prev) => {
      const next = !prev;
      sceneBridge.current.exploreMode = next;
      return next;
    });
  }, []);

  const toggleHyperdrive = useCallback(() => {
    soundEngine.playPulse();
    setHyperdrive((prev) => {
      const next = !prev;
      sceneBridge.current.hyperdrive = next;
      return next;
    });
  }, []);

  const openStationDetail = useCallback((id: StationId) => {
    const found = SPATIAL_STATIONS.find((s) => s.id === id);
    if (found) {
      soundEngine.playPulse();
      sceneBridge.current.lateralDir = -1;
      sceneBridge.current.lateralTargetX = LEFT_WING_X;
      sceneBridge.current.detailDepth = 0;
      sceneBridge.current.detailVelocity = 0;
      sceneBridge.current.detailOrbSide = 1;
      sceneBridge.current.pulseClock = 0;
      setInspectedStation(found);
    }
  }, []);

  const closeStationDetail = useCallback(() => {
    soundEngine.playClick();
    sceneBridge.current.lateralDir = 0;
    sceneBridge.current.lateralTargetX = 0;
    sceneBridge.current.detailDepth = 0;
    sceneBridge.current.detailVelocity = 0;
    setInspectedStation(null);
  }, []);

  const collectShard = useCallback(() => {}, []);
  const clearRecentShard = useCallback(() => setRecentShard(null), []);

  const playPianoNote = useCallback((note: string) => {
    soundEngine.playPianoNote(note);
    sceneBridge.current.pressedKeys[note] = performance.now();
    sceneBridge.current.pulseClock = 0;
    setActivePianoNote(note);
    window.setTimeout(() => {
      setActivePianoNote((cur) => (cur === note ? null : cur));
    }, 340);
  }, []);

  const playMelody = useCallback(
    (id: 'lalaland' | 'juebieshu') => {
      melodyTimersRef.current.forEach((t) => window.clearTimeout(t));
      melodyTimersRef.current = [];
      setPlayingMelody(id);

      const presetM = MELODY_PRESETS[id];
      presetM.steps.forEach((step) => {
        const tid = window.setTimeout(() => {
          playPianoNote(step.note);
        }, step.delayMs);
        melodyTimersRef.current.push(tid);
      });

      const lastDelay = presetM.steps[presetM.steps.length - 1]?.delayMs ?? 0;
      const endTid = window.setTimeout(() => {
        setPlayingMelody(null);
      }, lastDelay + 650);
      melodyTimersRef.current.push(endTid);
    },
    [playPianoNote]
  );

  const registerScrollToDepth = useCallback((fn: (depth: number) => void) => {
    scrollToDepthRef.current = fn;
  }, []);

  const scrollToDepth = useCallback((depth: number) => {
    soundEngine.playClick();
    const clamped = Math.max(0, Math.min(TOTAL_DEPTH, depth));
    if (scrollToDepthRef.current) {
      scrollToDepthRef.current(clamped);
    }
  }, []);

  const scrollToStation = useCallback(
    (id: StationId) => {
      const st = SPATIAL_STATIONS.find((s) => s.id === id);
      if (st) scrollToDepth(st.depthCenter);
    },
    [scrollToDepth]
  );

  return (
    <SpatialContext.Provider
      value={{
        sceneBridge,
        preset,
        setPreset,
        turbulence,
        setTurbulence,
        speed,
        setSpeed,
        chromatic,
        setChromatic,
        triggerShockwave,
        triggerSonarScan,
        setHoveredAccent,
        cursor,
        setCursor,
        resetCursor,
        soundEnabled,
        toggleSound,
        activeStation,
        setActiveStation,
        preloaderDone,
        setPreloaderDone,
        exploreMode,
        toggleExploreMode,
        hyperdrive,
        toggleHyperdrive,
        inspectedStation,
        openStationDetail,
        closeStationDetail,
        discoveredIds,
        collectShard,
        recentShard,
        clearRecentShard,
        codexOpen,
        setCodexOpen,
        hoveredTarget,
        setHoveredTarget,
        activePianoNote,
        playPianoNote,
        playingMelody,
        playMelody,
        scrollToStation,
        scrollToDepth,
        registerScrollToDepth,
      }}
    >
      {children}
    </SpatialContext.Provider>
  );
};

export function useSpatial() {
  const ctx = useContext(SpatialContext);
  if (!ctx) throw new Error('useSpatial must be used inside SpatialProvider');
  return ctx;
}
