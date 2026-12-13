import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Lenis from 'lenis';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Mail,
  Play,
  Terminal,
  Zap,
} from 'lucide-react';
import { gsap } from '../utils/gsapSetup';
import { CinemaBeat, PROFILE, SpatialStationMeta } from '../data/profile';
import {
  DETAIL_BEAT_STEP,
  SCULPTURE_PRESETS,
  SculpturePresetId,
  useSpatial,
} from '../context/SpatialContext';
import { PIANO_KEYS } from '../utils/sound';
import { MagneticButton } from './MagneticButton';
import { SpatialHoloCard } from './SpatialHoloCard';

interface StationDetailDrawerProps {
  station: SpatialStationMeta | null;
  onClose: () => void;
}

const PRESET_LIST = Object.values(SCULPTURE_PRESETS);

/**
 * Scrollable Borderless Left-Wing 3D Giant-Screen Corridor ("直接左进入一个画面，
 * 一句话一个巨幕排放两边，无边框、灵动有层级，往下滑继续走，球也跟上").
 *
 * ZERO opaque modal wall, ZERO boxed borders — renders transparently right inside
 * the live WebGL Left Wing (X = -18m) while its own smooth Lenis scroll runway
 * advances detailDepth along -Z and guides the Companion 3D Orb along a live S-curve.
 */
export const StationDetailDrawer: React.FC<StationDetailDrawerProps> = ({
  station,
  onClose,
}) => {
  const {
    sceneBridge,
    setHoveredAccent,
    preset,
    setPreset,
    triggerShockwave,
    playMelody,
    playingMelody,
    playPianoNote,
    activePianoNote,
  } = useSpatial();

  const [renderedStation, setRenderedStation] = useState<SpatialStationMeta | null>(station);
  const [activeBeatIdx, setActiveBeatIdx] = useState(0);
  const [copied, setCopied] = useState(false);

  const portalRootRef = useRef<HTMLDivElement | null>(null);
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const runwayRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const beatLayerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const lenisDetailRef = useRef<Lenis | null>(null);

  // Sync renderedStation so lateral exit animation completes smoothly before unmounting
  useEffect(() => {
    if (station) {
      setRenderedStation(station);
      setActiveBeatIdx(0);
      setHoveredAccent(station.accent, station.secondaryAccent);
      return;
    }

    setHoveredAccent(null, null);
    const stage = stageRef.current;
    const root = portalRootRef.current;
    if (!stage || !root) {
      setRenderedStation(null);
      return;
    }

    gsap.killTweensOf([stage, root]);
    const exitTl = gsap.timeline({
      onComplete: () => setRenderedStation(null),
    });
    exitTl
      .to(
        stage,
        {
          xPercent: -52,
          scale: 0.92,
          autoAlpha: 0,
          duration: 0.68,
          ease: 'expo.inOut',
        },
        0
      )
      .to(root, { opacity: 0, duration: 0.55, ease: 'power2.inOut' }, 0.1);
  }, [station, setHoveredAccent]);

  // GSAP Lateral Entrance from the Left matching 3D Camera Flight (0m -> -18m)
  useLayoutEffect(() => {
    if (!renderedStation || !station) return;
    const stage = stageRef.current;
    const root = portalRootRef.current;
    if (!stage || !root) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(root, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'power2.out' });
      gsap.fromTo(
        stage,
        { xPercent: -56, scale: 0.92, autoAlpha: 0 },
        {
          xPercent: 0,
          scale: 1,
          autoAlpha: 1,
          duration: 0.98,
          delay: 0.12,
          ease: 'expo.out',
        }
      );
    }, portalRootRef);

    return () => ctx.revert();
  }, [renderedStation?.id, Boolean(station)]);

  const scrollToBeat = useCallback(
    (idx: number) => {
      if (!renderedStation || !scrollerRef.current) return;
      const beatsCount = renderedStation.cinemaBeats.length;
      const clamped = Math.max(0, Math.min(beatsCount - 1, idx));
      const maxScroll = Math.max(
        1,
        scrollerRef.current.scrollHeight - scrollerRef.current.clientHeight
      );
      const targetY = beatsCount > 1 ? (clamped / (beatsCount - 1)) * maxScroll : 0;
      if (lenisDetailRef.current) {
        lenisDetailRef.current.scrollTo(targetY, { duration: 1.25 });
      } else {
        scrollerRef.current.scrollTo({ top: targetY, behavior: 'smooth' });
      }
    },
    [renderedStation]
  );

  // Independent Smooth Lenis Scroll Engine + 60fps 3D Depth Stage for Left-Wing Giant Beats
  useEffect(() => {
    if (!renderedStation || !station) return;
    const scroller = scrollerRef.current;
    const runway = runwayRef.current;
    if (!scroller || !runway) return;

    scroller.scrollTop = 0;
    const beats = renderedStation.cinemaBeats;
    const totalDetailDepth = Math.max(1, (beats.length - 1) * DETAIL_BEAT_STEP);

    const lenis = new Lenis({
      wrapper: scroller,
      content: runway,
      eventsTarget: portalRootRef.current || scroller,
      duration: 1.25,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 0.92,
      touchMultiplier: 1.45,
    });
    lenisDetailRef.current = lenis;

    let smoothZ = 0;
    let lastActiveBeat = 0;

    const syncScroll = (scrollTop: number, limit: number, velocity: number) => {
      const progress = limit > 0 ? Math.max(0, Math.min(1, scrollTop / limit)) : 0;
      const targetDepth = progress * totalDetailDepth;
      sceneBridge.current.detailDepth = targetDepth;
      sceneBridge.current.detailVelocity = velocity;

      const nearestIdx = Math.round(targetDepth / DETAIL_BEAT_STEP);
      const clampedIdx = Math.max(0, Math.min(beats.length - 1, nearestIdx));
      if (clampedIdx !== lastActiveBeat) {
        lastActiveBeat = clampedIdx;
        setActiveBeatIdx(clampedIdx);
        sceneBridge.current.detailOrbSide = beats[clampedIdx].side === 'left' ? 1 : -1;
      }
    };

    lenis.on('scroll', ({ scroll, limit, velocity }) => {
      syncScroll(scroll, limit, velocity);
    });

    const onNativeScroll = () => {
      const limit = Math.max(1, scroller.scrollHeight - scroller.clientHeight);
      syncScroll(scroller.scrollTop, limit, sceneBridge.current.detailVelocity);
    };
    scroller.addEventListener('scroll', onNativeScroll, { passive: true });
    syncScroll(0, 1, 0);

    // Unified GSAP ticker loop driving BOTH Lenis AND layered 3D perspective stage per beat!
    const onTick = (time: number) => {
      lenis.raf(time * 1000);
      const targetDepth = sceneBridge.current.detailDepth;
      smoothZ += (targetDepth - smoothZ) * 0.14;

      const approachSpan = 16;
      const focusHalf = 9;
      const exitSpan = 14;

      beats.forEach((_, idx) => {
        const el = beatLayerRefs.current[idx];
        if (!el) return;

        const center = idx * DETAIL_BEAT_STEP;
        const isFirst = idx === 0;
        const isLast = idx === beats.length - 1;
        const focusStart = isFirst ? 0 : center - focusHalf;
        const focusEnd = isLast ? totalDetailDepth + 20 : center + focusHalf;

        let opacity = 0;
        let scale = 1;
        let ty = 0;
        let blur = 0;
        let interactive = false;
        let parallaxOffset = 0; // subtle differential float for inner hierarchy layers!

        if (smoothZ < focusStart - approachSpan || smoothZ > focusEnd + exitSpan) {
          opacity = 0;
          scale = smoothZ < focusStart ? 0.56 : 1.42;
        } else if (!isFirst && smoothZ < focusStart) {
          const t = Math.max(0, Math.min(1, (smoothZ - (focusStart - approachSpan)) / approachSpan));
          const eased = t * t * (3 - 2 * t);
          opacity = Math.pow(eased, 1.25);
          scale = 0.58 + eased * 0.42;
          ty = (1 - eased) * 44;
          blur = (1 - eased) * 8;
          parallaxOffset = (1 - eased) * 28;
          interactive = t > 0.72;
        } else if (smoothZ <= focusEnd) {
          opacity = 1;
          scale = 1;
          // Gentle alive floating drift through the focus chamber
          const localNorm = (smoothZ - center) / Math.max(1, focusHalf);
          ty = -localNorm * 8;
          parallaxOffset = -localNorm * 10;
          blur = 0;
          interactive = true;
        } else {
          const t = Math.max(0, Math.min(1, (smoothZ - focusEnd) / exitSpan));
          const eased = t * t * (3 - 2 * t);
          opacity = Math.max(0, 1 - Math.pow(eased, 1.15));
          scale = 1 + eased * 0.4;
          ty = -eased * 34;
          blur = eased * 9;
          parallaxOffset = -eased * 26;
          interactive = t < 0.2;
        }

        const visible = opacity > 0.015;
        el.style.visibility = visible ? 'visible' : 'hidden';
        el.style.opacity = opacity.toFixed(3);
        el.style.transform = `translate3d(0, ${ty.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
        // Keep filter='none' inside focus so preserve-3d stays razor sharp!
        el.style.filter = blur > 0.28 ? `blur(${blur.toFixed(1)}px)` : 'none';
        el.style.zIndex = interactive ? '25' : '15';
        el.style.setProperty('--beat-shift', `${parallaxOffset.toFixed(1)}px`);
      });
    };

    gsap.ticker.add(onTick);

    return () => {
      gsap.ticker.remove(onTick);
      scroller.removeEventListener('scroll', onNativeScroll);
      lenis.destroy();
      lenisDetailRef.current = null;
    };
  }, [renderedStation, station, sceneBridge]);

  // Keyboard shortcuts inside Left-Wing Cinema Corridor
  useEffect(() => {
    if (!station || !renderedStation) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'ArrowRight') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown' || e.key.toLowerCase() === 's') {
        e.preventDefault();
        scrollToBeat(activeBeatIdx + 1);
      } else if (e.key === 'ArrowUp' || e.key.toLowerCase() === 'w') {
        e.preventDefault();
        scrollToBeat(activeBeatIdx - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [station, renderedStation, activeBeatIdx, onClose, scrollToBeat]);

  if (typeof document === 'undefined' || !renderedStation) return null;

  const beats = renderedStation.cinemaBeats;
  const runwayVh = Math.max(220, (beats.length - 1) * 185 + 100);
  const whiteKeys = PIANO_KEYS.filter((k) => !k.isBlack);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
    } catch {
      const input = document.createElement('input');
      input.value = PROFILE.email;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
    }
    setCopied(true);
    triggerShockwave();
    window.setTimeout(() => setCopied(false), 2400);
  };

  const renderBeatVisual = (beat: CinemaBeat) => {
    if (!beat.visual) return null;

    if (beat.visual === 'image' && renderedStation.conceptImage) {
      return (
        <div
          style={{ transform: 'translate3d(0, calc(var(--beat-shift, 0px) * 0.55), 26px)' }}
          className="pt-2"
        >
          <div className="relative max-w-[520px] rounded-xl overflow-hidden shadow-[0_26px_76px_rgba(0,0,0,0.88)]">
            <img
              src={renderedStation.conceptImage}
              alt={renderedStation.headline}
              className="w-full max-h-[270px] sm:max-h-[300px] object-contain bg-[#06070C]/85"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#050508]/80 to-transparent" />
            <div className="absolute bottom-2.5 left-3.5 font-mono-tech text-[10px] tracking-[0.2em] text-[#FAF7F2]/75">
              {renderedStation.id === 'lujian'
                ? 'LIVE · LUJIAN.WORK'
                : `VISUAL · ${renderedStation.en}`}
            </div>
          </div>
        </div>
      );
    }

    if (beat.visual === 'code' && renderedStation.codeSnippet) {
      return (
        <div
          style={{ transform: 'translate3d(0, calc(var(--beat-shift, 0px) * 0.45), 22px)' }}
          className="border-l border-[#9EB4FF]/45 pl-4 py-1 font-mono-tech text-xs sm:text-sm space-y-1 text-[#DCE6FF]/85"
        >
          <div className="inline-flex items-center gap-1.5 text-[10px] tracking-[0.2em] text-[#EFE6D8]/45 mb-1">
            <Terminal className="w-3 h-3 text-[#9EB4FF]" />
            <span>CORE SNIPPET</span>
          </div>
          {renderedStation.codeSnippet.map((line, i) => (
            <div key={i}>{line}</div>
          ))}
        </div>
      );
    }

    if (beat.visual === 'math') {
      return (
        <div
          style={{ transform: 'translate3d(0, calc(var(--beat-shift, 0px) * 0.5), 28px)' }}
          className="space-y-3 pt-1"
        >
          <div className="font-display italic text-2xl sm:text-4xl font-semibold text-[#FAF7F2] drop-shadow-[0_6px_28px_rgba(0,0,0,0.9)]">
            ∇L(θ) = ∂L / ∂θ
          </div>
          <div className="font-serif-editorial italic text-lg sm:text-2xl text-[#DCE6FF]/88">
            Attention(Q, K, V) = softmax(QKᵀ / √d) · V
          </div>
        </div>
      );
    }

    if (beat.visual === 'presets') {
      return (
        <div
          style={{ transform: 'translate3d(0, calc(var(--beat-shift, 0px) * 0.45), 26px)' }}
          className="space-y-4 pt-1 max-w-md"
        >
          <div className="grid grid-cols-2 gap-x-6 gap-y-3">
            {PRESET_LIST.map((item) => {
              const active = preset === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setPreset(item.id as SculpturePresetId)}
                  className={`text-left pb-2 border-b transition-all cursor-pointer ${
                    active
                      ? 'border-[#FAF7F2] text-[#FAF7F2]'
                      : 'border-white/18 text-[#FAF7F2]/55 hover:border-white/50 hover:text-[#FAF7F2]'
                  }`}
                >
                  <div className="font-display text-lg font-semibold">{item.nameCn}</div>
                  <div className="font-mono-tech text-[10px] tracking-[0.18em] text-[#F5D8B8]/65">
                    {item.tag}
                  </div>
                </button>
              );
            })}
          </div>
          <MagneticButton
            variant="primary"
            onClick={triggerShockwave}
            className="h-10 px-5 text-xs"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>触发脉冲涟漪</span>
          </MagneticButton>
        </div>
      );
    }

    if (beat.visual === 'piano') {
      return (
        <div
          style={{ transform: 'translate3d(0, calc(var(--beat-shift, 0px) * 0.45), 26px)' }}
          className="space-y-3.5 pt-1 max-w-[440px]"
        >
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => playMelody('lalaland')}
              className={`h-10 px-5 rounded-full border text-xs sm:text-sm inline-flex items-center gap-2 transition-all cursor-pointer ${
                playingMelody === 'lalaland'
                  ? 'bg-[#FAF7F2] text-[#09080D] border-[#FAF7F2] font-medium'
                  : 'bg-transparent text-[#FAF7F2] border-[#FAF7F2]/28 hover:border-[#FAF7F2]'
              }`}
            >
              <Play className="w-3.5 h-3.5" />
              <span>演奏 La La Land</span>
            </button>
            <button
              type="button"
              onClick={() => playMelody('juebieshu')}
              className={`h-10 px-5 rounded-full border text-xs sm:text-sm inline-flex items-center gap-2 transition-all cursor-pointer ${
                playingMelody === 'juebieshu'
                  ? 'bg-[#FAF7F2] text-[#09080D] border-[#FAF7F2] font-medium'
                  : 'bg-transparent text-[#FAF7F2] border-[#FAF7F2]/28 hover:border-[#FAF7F2]'
              }`}
            >
              <Play className="w-3.5 h-3.5" />
              <span>演奏《诀别书》</span>
            </button>
          </div>
          <div className="grid grid-cols-10 gap-1.5">
            {whiteKeys.map((k) => {
              const active = activePianoNote === k.note;
              return (
                <button
                  key={k.note}
                  type="button"
                  onClick={() => playPianoNote(k.note)}
                  className={`h-11 rounded-b-md border text-[10px] font-mono-tech flex flex-col items-center justify-end pb-1 transition-all cursor-pointer ${
                    active
                      ? 'bg-[#F5D8B8] text-[#09080D] border-[#FAF7F2] translate-y-0.5 shadow-[0_0_16px_rgba(245,216,184,0.8)]'
                      : 'bg-[#FAF7F2]/88 text-[#09080D]/75 border-white/25 hover:bg-white'
                  }`}
                >
                  <span className="font-semibold">{k.keyHint || k.note}</span>
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    return null;
  };

  return createPortal(
    <div
      ref={portalRootRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${renderedStation.label} 左翼巨幕走廊`}
      className="fixed inset-0 z-[70] pointer-events-auto"
    >
      {/* Invisible Smooth Scrollable Runway driving -Z Flight & Live Orb S-Curve inside Left Wing! */}
      <div
        ref={scrollerRef}
        className="absolute inset-0 overflow-y-auto overflow-x-hidden"
      >
        <div
          ref={runwayRef}
          aria-hidden="true"
          style={{ height: `${runwayVh}vh` }}
          className="w-full pointer-events-none"
        />
      </div>

      {/* Transparent Floating Left-Wing 3D Cinema Stage (ZERO dark wall, ZERO card boxes!) */}
      <div
        ref={stageRef}
        className="fixed inset-0 pointer-events-none will-change-transform"
      >
        {/* Whisper-Minimal Top Floating Chrome */}
        <div className="fixed top-0 left-0 right-0 z-40 px-6 sm:px-10 lg:px-14 pt-6 flex items-center justify-between pointer-events-none">
          <div className="inline-flex items-center gap-3 text-xs text-[#EFE6D8]/68">
            <span className="font-serif-editorial italic text-sm text-[#F5D8B8]">
              No. {renderedStation.index}
            </span>
            <span className="font-display font-semibold text-sm text-[#FAF7F2]/92">
              {renderedStation.label}
            </span>
            <span className="hidden sm:inline font-mono-tech text-[10px] tracking-[0.2em] text-[#EFE6D8]/45">
              · LEFT WING · {String(activeBeatIdx + 1).padStart(2, '0')} / {String(beats.length).padStart(2, '0')}
            </span>
          </div>

          <button
            type="button"
            data-ui-interactive="true"
            onClick={onClose}
            className="pointer-events-auto group inline-flex items-center gap-2 h-10 px-5 rounded-full bg-[#FAF7F2] text-[#09080D] hover:bg-white shadow-[0_8px_28px_rgba(250,247,242,0.2)] text-xs font-medium tracking-[0.04em] transition-all cursor-pointer"
          >
            <span>返回主通道</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>

        {/* Alternating Left <-> Right Giant Borderless One-Sentence Beats */}
        {beats.map((beat, idx) => {
          const isLeft = beat.side === 'left';
          const isLast = idx === beats.length - 1;
          const colPlacement = isLeft
            ? 'lg:col-start-1 lg:col-span-6'
            : 'lg:col-start-7 lg:col-span-6';
          const staggerVertical = isLeft ? 'lg:-translate-y-4' : 'lg:translate-y-4';

          return (
            <div
              key={`${renderedStation.id}-${beat.index}`}
              ref={(el) => {
                beatLayerRefs.current[idx] = el;
              }}
              style={{
                visibility: idx === 0 ? 'visible' : 'hidden',
                opacity: idx === 0 ? 1 : 0,
              }}
              className="fixed inset-0 pointer-events-none flex items-center justify-center will-change-transform"
            >
              <div className="w-full h-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-14 py-20 flex flex-col justify-center pointer-events-none">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                  <SpatialHoloCard
                    side={beat.side}
                    className={`${colPlacement} ${staggerVertical}`}
                  >
                    <div style={{ transformStyle: 'preserve-3d' }} className="space-y-6">
                      {/* Layer 1 (Deepest Foreground Parallax): Oversized Italic Index + Kicker */}
                      <div
                        style={{
                          transform:
                            'translate3d(0, calc(var(--beat-shift, 0px) * 1.1), 64px)',
                        }}
                        className="flex items-baseline gap-4"
                      >
                        <span className="font-display italic text-3xl sm:text-4xl font-bold text-[#F5D8B8]/85 leading-none">
                          {beat.index}
                        </span>
                        <span className="h-[1px] w-10 bg-gradient-to-r from-[#F5D8B8]/60 to-transparent self-center" />
                        <span className="font-mono-tech text-[11px] tracking-[0.24em] text-[#EFE6D8]/58 uppercase">
                          {beat.kicker}
                        </span>
                      </div>

                      {/* Layer 2 (Monumental Giant One-Sentence IMAX Serif Statement) */}
                      <h2
                        style={{
                          transform:
                            'translate3d(0, calc(var(--beat-shift, 0px) * 0.72), 42px)',
                        }}
                        className="font-display text-3xl sm:text-4xl xl:text-[3.15rem] font-bold text-[#FAF7F2] tracking-[-0.032em] leading-[1.16] drop-shadow-[0_14px_44px_rgba(0,0,0,0.92)]"
                      >
                        {beat.statement}
                      </h2>

                      {/* Layer 3 (Whisper Editorial Supporting Line) */}
                      <p
                        style={{
                          transform:
                            'translate3d(0, calc(var(--beat-shift, 0px) * 0.4), 20px)',
                        }}
                        className="text-base sm:text-lg text-[#F5EFE6]/80 font-light leading-relaxed max-w-xl drop-shadow-[0_4px_22px_rgba(0,0,0,0.88)]"
                      >
                        {beat.subtext}
                      </p>

                      {/* Optional Frameless 3D Visual / Code / Formula / Piano / Presets */}
                      {renderBeatVisual(beat)}

                      {/* Layer 4: Delicate Italic Tag + Beat Navigation / Finale Actions */}
                      <div
                        style={{
                          transform:
                            'translate3d(0, calc(var(--beat-shift, 0px) * 0.25), 32px)',
                        }}
                        className="pt-2 flex flex-wrap items-center gap-5"
                      >
                        {!isLast ? (
                          <button
                            type="button"
                            onClick={() => scrollToBeat(idx + 1)}
                            className="inline-flex items-center gap-2 text-xs sm:text-sm font-serif-editorial italic text-[#F5D8B8]/88 hover:text-[#FAF7F2] transition-colors cursor-pointer"
                          >
                            <span>下滑继续 · 下一句巨幕</span>
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                        ) : (
                          <>
                            {renderedStation.externalLink && (
                              <a
                                href={renderedStation.externalLink.url}
                                target="_blank"
                                rel="noreferrer"
                              >
                                <MagneticButton
                                  variant="primary"
                                  className="h-11 px-6 text-xs sm:text-sm"
                                >
                                  <span>{renderedStation.externalLink.label}</span>
                                  <ArrowUpRight className="w-4 h-4" />
                                </MagneticButton>
                              </a>
                            )}

                            {renderedStation.id === 'keyboard' && (
                              <MagneticButton
                                variant="primary"
                                onClick={handleCopyEmail}
                                className="h-11 px-6 text-xs sm:text-sm"
                              >
                                <Mail className="w-4 h-4" />
                                <span className="font-mono-tech">{PROFILE.email}</span>
                                {copied ? (
                                  <Check className="w-4 h-4" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5 opacity-60" />
                                )}
                              </MagneticButton>
                            )}

                            <MagneticButton
                              variant={
                                renderedStation.externalLink || renderedStation.id === 'keyboard'
                                  ? 'ghost'
                                  : 'primary'
                              }
                              onClick={onClose}
                              className="h-11 px-6 text-xs sm:text-sm"
                            >
                              <span>返回主通道</span>
                              <ArrowRight className="w-4 h-4" />
                            </MagneticButton>
                          </>
                        )}

                        {beat.tag && (
                          <span className="font-mono-tech text-[11px] tracking-[0.14em] text-[#EFE6D8]/45">
                            {beat.tag}
                          </span>
                        )}
                      </div>
                    </div>
                  </SpatialHoloCard>
                </div>
              </div>
            </div>
          );
        })}

        {/* Whisper-Quiet Right-Edge Vertical Beat Progress Rail */}
        <div
          data-ui-interactive="true"
          className="fixed right-6 sm:right-8 top-1/2 -translate-y-1/2 z-40 hidden sm:flex flex-col items-end gap-3.5 pointer-events-auto"
        >
          {beats.map((b, i) => {
            const active = i === activeBeatIdx;
            return (
              <button
                key={b.index}
                type="button"
                onClick={() => scrollToBeat(i)}
                aria-label={`跳至第 ${b.index} 句巨幕`}
                className="group flex items-center gap-2.5 cursor-pointer py-1"
              >
                <span
                  className={`font-mono-tech text-[10px] tracking-[0.18em] transition-opacity ${
                    active
                      ? 'opacity-90 text-[#F5D8B8]'
                      : 'opacity-0 group-hover:opacity-65 text-[#FAF7F2]'
                  }`}
                >
                  {b.index}
                </span>
                <span
                  className={`block rounded-full transition-all duration-300 ${
                    active
                      ? 'w-7 h-[2px] bg-[#FAF7F2] shadow-[0_0_12px_rgba(250,247,242,0.8)]'
                      : 'w-2.5 h-[1.5px] bg-[#FAF7F2]/30 group-hover:bg-[#FAF7F2]/65'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Bottom-Right Subtle Scroll Prompt */}
        <div className="fixed right-7 bottom-6 z-40 hidden sm:flex items-center gap-2 font-mono-tech text-[11px] tracking-[0.16em] text-[#EFE6D8]/45 pointer-events-none select-none">
          <span>
            {activeBeatIdx < beats.length - 1
              ? 'SCROLL ↓ 继续穿梭 · 球体随行'
              : 'ESC / → 飞回主通道'}
          </span>
        </div>
      </div>
    </div>,
    document.body
  );
};
