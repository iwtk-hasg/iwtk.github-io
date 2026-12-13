import React, { useEffect, useRef } from 'react';
import Lenis from 'lenis';
import { gsap, ScrollTrigger } from './utils/gsapSetup';
import { SPATIAL_STATIONS } from './data/profile';
import { SpatialProvider, TOTAL_DEPTH, useSpatial } from './context/SpatialContext';
import { PIANO_KEYS } from './utils/sound';
import { SpatialCanvas } from './components/SpatialCanvas';
import { DepthZoneLayer } from './components/DepthZoneLayer';
import { Preloader } from './components/Preloader';
import { MagneticCursor } from './components/MagneticCursor';
import { Navbar } from './components/Navbar';
import { DiscoveryOverlay } from './components/DiscoveryOverlay';
import { StationDetailDrawer } from './components/StationDetailDrawer';
import {
  CoreLabChamber,
  KeyboardPortalChamber,
  OriginHeroChamber,
  SpatialStationChamber,
} from './components/StationChambers';

const KEY_TO_PIANO: Record<string, string> = {};
PIANO_KEYS.forEach((k) => {
  if (k.keyHint) KEY_TO_PIANO[k.keyHint.toLowerCase()] = k.note;
});

const SpatialExperience: React.FC = () => {
  const {
    sceneBridge,
    setActiveStation,
    registerScrollToDepth,
    inspectedStation,
    closeStationDetail,
    triggerShockwave,
    playPianoNote,
  } = useSpatial();

  const runwayRef = useRef<HTMLDivElement | null>(null);
  const corridorMainRef = useRef<HTMLElement | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const lastWingDirRef = useRef<1 | -1>(1);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.35,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.5,
    });
    lenisRef.current = lenis;

    const syncFromScroll = (scrollY: number, limit: number, velocity: number) => {
      const progress = limit > 0 ? Math.max(0, Math.min(1, scrollY / limit)) : 0;
      const zDepth = progress * TOTAL_DEPTH;
      sceneBridge.current.scrollProgress = progress;
      sceneBridge.current.zDepth = zDepth;
      sceneBridge.current.scrollVelocity = velocity;

      let nearest = SPATIAL_STATIONS[0];
      let bestDist = Infinity;
      for (const st of SPATIAL_STATIONS) {
        const d = Math.abs(zDepth - st.depthCenter);
        if (d < bestDist) {
          bestDist = d;
          nearest = st;
        }
      }
      setActiveStation(nearest.id);
    };

    registerScrollToDepth((targetDepth: number) => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const targetY = (targetDepth / TOTAL_DEPTH) * maxScroll;
      lenis.scrollTo(targetY, { duration: 1.45, force: true });
    });

    // Official GSAP ScrollTrigger + Lenis golden synchronization
    lenis.on('scroll', ({ scroll, limit, velocity }) => {
      syncFromScroll(scroll, limit, velocity);
      ScrollTrigger.update();
    });

    // Drive Lenis inside GSAP's unified master ticker for zero frame drift
    const onGsapTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onGsapTick);
    gsap.ticker.lagSmoothing(0);

    // Master ScrollTrigger anchored to the 2100vh spatial runway
    const masterTrigger = ScrollTrigger.create({
      trigger: runwayRef.current || document.documentElement,
      start: 'top top',
      end: 'bottom bottom',
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const maxScroll = Math.max(
          1,
          document.documentElement.scrollHeight - window.innerHeight
        );
        const vel = self.getVelocity() * 0.015;
        syncFromScroll(self.progress * maxScroll, maxScroll, vel);
      },
    });

    const onNativeScroll = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      syncFromScroll(window.scrollY, maxScroll, sceneBridge.current.scrollVelocity);
    };
    window.addEventListener('scroll', onNativeScroll, { passive: true });
    onNativeScroll();
    ScrollTrigger.refresh();

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      const lower = e.key.toLowerCase();
      // While inside a lateral IMAX Cinema Wing, pause corridor keyboard scroll
      if (sceneBridge.current.lateralDir !== 0) {
        return;
      }

      const nearKeyboard = sceneBridge.current.zDepth > 282;
      if (nearKeyboard && KEY_TO_PIANO[lower]) {
        playPianoNote(KEY_TO_PIANO[lower]);
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        triggerShockwave();
      } else if (e.key === 'ArrowDown' || (lower === 'w' && !nearKeyboard)) {
        e.preventDefault();
        lenis.scrollTo(window.scrollY + window.innerHeight * 0.45, { duration: 0.75 });
      } else if (e.key === 'ArrowUp' || (lower === 's' && !nearKeyboard)) {
        e.preventDefault();
        lenis.scrollTo(Math.max(0, window.scrollY - window.innerHeight * 0.45), {
          duration: 0.75,
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      masterTrigger.kill();
      gsap.ticker.remove(onGsapTick);
      window.removeEventListener('scroll', onNativeScroll);
      window.removeEventListener('keydown', onKeyDown);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [
    playPianoNote,
    registerScrollToDepth,
    sceneBridge,
    setActiveStation,
    triggerShockwave,
  ]);

  // Synchronize Main Corridor horizontal slide-out & Lenis lock with 3D Lateral Wing Flight!
  useEffect(() => {
    const mainEl = corridorMainRef.current;
    if (!mainEl) return;

    if (inspectedStation) {
      const dir = inspectedStation.wingDir;
      lastWingDirRef.current = dir;
      lenisRef.current?.stop();
      gsap.killTweensOf(mainEl);
      gsap.to(mainEl, {
        xPercent: -dir * 45,
        scale: 0.88,
        autoAlpha: 0,
        duration: 0.82,
        ease: 'expo.inOut',
      });
    } else {
      lenisRef.current?.start();
      gsap.killTweensOf(mainEl);
      gsap.to(mainEl, {
        xPercent: 0,
        scale: 1,
        autoAlpha: 1,
        duration: 0.92,
        delay: 0.14,
        ease: 'expo.out',
      });
    }
  }, [inspectedStation]);

  return (
    <div className="relative bg-[#050508] text-[#F4F5F8]">
      {/* Invisible 2100vh Longitudinal Scroll Runway driving GSAP ScrollTrigger & 0m -> 310m Z-Flight */}
      <div
        id="spatial-runway"
        ref={runwayRef}
        aria-hidden="true"
        className="h-[2100vh] w-full pointer-events-none"
      />

      {/* Full-Viewport Spring-Physics 3D Canvas with Morphable Companion Core */}
      <SpatialCanvas />

      {/* Subtle Cinema Film Grain */}
      <div aria-hidden="true" className="grain-overlay" />

      {/* Cinematic Intro Preloader */}
      <Preloader />

      {/* Custom Magnetic Physics Cursor */}
      <MagneticCursor />

      {/* Ultra-Minimalist Top Navigation */}
      <Navbar />

      {/* Subtle 3D Hover Reticle */}
      <DiscoveryOverlay />

      {/* Seven Staggered Alternating 3D Spatial Chambers (slides sideways during IMAX Wing Flight) */}
      <main
        ref={corridorMainRef}
        className="fixed inset-0 z-10 pointer-events-none will-change-transform"
      >
        {/* 00 Origin (Left) */}
        <DepthZoneLayer
          focusStart={SPATIAL_STATIONS[0].focusStart}
          focusEnd={SPATIAL_STATIONS[0].focusEnd}
          approachSpan={1}
          exitSpan={10}
        >
          <OriginHeroChamber />
        </DepthZoneLayer>

        {/* 01 3D Core Morph Lab (Right-Tilted Floating Space Typography, Z -050m) */}
        <DepthZoneLayer
          focusStart={SPATIAL_STATIONS[1].focusStart}
          focusEnd={SPATIAL_STATIONS[1].focusEnd}
          approachSpan={12}
          exitSpan={10}
        >
          <CoreLabChamber station={SPATIAL_STATIONS[1]} />
        </DepthZoneLayer>

        {/* 02 Python & AI (Left-Tilted, Z -100m) */}
        <DepthZoneLayer
          focusStart={SPATIAL_STATIONS[2].focusStart}
          focusEnd={SPATIAL_STATIONS[2].focusEnd}
          approachSpan={12}
          exitSpan={10}
        >
          <SpatialStationChamber
            station={SPATIAL_STATIONS[2]}
            nextStationId="cpp"
            side="left"
            staggerClass="lg:-translate-y-6"
          />
        </DepthZoneLayer>

        {/* 03 C++ & Algorithms (Right-Tilted, Z -150m) */}
        <DepthZoneLayer
          focusStart={SPATIAL_STATIONS[3].focusStart}
          focusEnd={SPATIAL_STATIONS[3].focusEnd}
          approachSpan={12}
          exitSpan={10}
        >
          <SpatialStationChamber
            station={SPATIAL_STATIONS[3]}
            nextStationId="lujian"
            side="right"
            staggerClass="lg:translate-y-6"
          />
        </DepthZoneLayer>

        {/* 04 lujian.work (Left-Tilted, Z -200m) */}
        <DepthZoneLayer
          focusStart={SPATIAL_STATIONS[4].focusStart}
          focusEnd={SPATIAL_STATIONS[4].focusEnd}
          approachSpan={12}
          exitSpan={10}
        >
          <SpatialStationChamber
            station={SPATIAL_STATIONS[4]}
            nextStationId="math"
            side="left"
            staggerClass="lg:-translate-y-4"
          />
        </DepthZoneLayer>

        {/* 05 Math Theory (Right-Tilted, Z -250m) */}
        <DepthZoneLayer
          focusStart={SPATIAL_STATIONS[5].focusStart}
          focusEnd={SPATIAL_STATIONS[5].focusEnd}
          approachSpan={12}
          exitSpan={10}
        >
          <SpatialStationChamber
            station={SPATIAL_STATIONS[5]}
            nextStationId="keyboard"
            side="right"
            staggerClass="lg:translate-y-5"
          />
        </DepthZoneLayer>

        {/* 06 Playable 3D Piano & Contact (Left-Tilted, Z -300m) */}
        <DepthZoneLayer
          focusStart={SPATIAL_STATIONS[6].focusStart}
          focusEnd={SPATIAL_STATIONS[6].focusEnd}
          approachSpan={12}
          exitSpan={10}
        >
          <KeyboardPortalChamber station={SPATIAL_STATIONS[6]} />
        </DepthZoneLayer>
      </main>

      {/* Slide-Over Detail Drawer */}
      <StationDetailDrawer
        station={inspectedStation}
        onClose={closeStationDetail}
      />
    </div>
  );
};

export function App() {
  return (
    <SpatialProvider>
      <SpatialExperience />
    </SpatialProvider>
  );
}

export default App;
