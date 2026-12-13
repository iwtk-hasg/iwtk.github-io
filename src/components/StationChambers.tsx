import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  ArrowUpRight,
  Check,
  Copy,
  Mail,
  Music,
  Play,
  RotateCcw,
  Sparkles,
  Zap,
} from 'lucide-react';
import { gsap } from '../utils/gsapSetup';
import { PROFILE, SpatialStationMeta } from '../data/profile';
import {
  SCULPTURE_PRESETS,
  SculpturePresetId,
  useSpatial,
} from '../context/SpatialContext';
import { PIANO_KEYS, soundEngine } from '../utils/sound';
import { MagneticButton } from './MagneticButton';
import { SpatialHoloCard } from './SpatialHoloCard';

const PRESET_LIST = Object.values(SCULPTURE_PRESETS);

// ============================================================================
//  STATION 00 — ORIGIN HERO (GSAP 3D Split-Character Kinetic Typography)
// ============================================================================
export const OriginHeroChamber: React.FC = () => {
  const { preloaderDone, scrollToStation, openStationDetail } = useSpatial();
  const [keywordIndex, setKeywordIndex] = useState(0);
  const heroRef = useRef<HTMLElement | null>(null);
  const hasPlayedRef = useRef(false);

  useEffect(() => {
    const kTimer = window.setInterval(() => {
      setKeywordIndex((i) => (i + 1) % PROFILE.rotatingKeywords.length);
    }, 2800);
    return () => window.clearInterval(kTimer);
  }, []);

  useLayoutEffect(() => {
    const root = heroRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      if (!preloaderDone && !hasPlayedRef.current) {
        gsap.set('[data-hero-char]', { yPercent: 115, rotateX: -72, opacity: 0 });
        gsap.set('[data-hero-role]', { yPercent: 110, opacity: 0 });
        gsap.set('[data-hero-reveal]', { y: 24, opacity: 0 });
        return;
      }

      if (preloaderDone && !hasPlayedRef.current) {
        hasPlayedRef.current = true;
        const tl = gsap.timeline({ delay: 0.12 });

        tl.to('[data-hero-eyebrow]', {
          y: 0,
          opacity: 1,
          duration: 0.65,
          ease: 'power3.out',
        })
          .to(
            '[data-hero-char]',
            {
              yPercent: 0,
              rotateX: 0,
              opacity: 1,
              duration: 0.95,
              stagger: 0.048,
              ease: 'expo.out',
            },
            0.06
          )
          .to(
            '[data-hero-role]',
            {
              yPercent: 0,
              opacity: 1,
              duration: 0.85,
              ease: 'expo.out',
            },
            0.26
          )
          .to(
            '[data-hero-reveal]:not([data-hero-eyebrow])',
            {
              y: 0,
              opacity: 1,
              duration: 0.78,
              stagger: 0.09,
              ease: 'power4.out',
            },
            0.34
          );
      }
    }, heroRef);

    return () => ctx.revert();
  }, [preloaderDone]);

  const brandLetters = `${PROFILE.name}.`.split('');

  return (
    <section
      ref={heroRef}
      aria-label="tianxu 起源核心"
      className="w-full h-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-14 py-12 flex flex-col justify-center pointer-events-none"
    >
      <div className="max-w-2xl">
        <div
          data-hero-reveal
          data-hero-eyebrow
          className="inline-flex items-center gap-3 mb-4"
        >
          <span className="h-[1px] w-7 bg-gradient-to-r from-[#F5D8B8]/70 to-transparent" />
          <span className="font-serif-editorial italic text-sm tracking-[0.04em] text-[#EFE6D8]/75">
            {PROFILE.availabilityCn}
          </span>
        </div>

        <h1 className="font-display font-bold tracking-[-0.04em] leading-[0.94] text-[clamp(4.4rem,8.4vw,7.4rem)] text-[#FAF7F2] drop-shadow-[0_12px_42px_rgba(0,0,0,0.78)]">
          <span
            aria-label={PROFILE.name}
            style={{ perspective: '900px' }}
            className="block overflow-y-hidden overflow-x-visible py-1"
          >
            {brandLetters.map((char, idx) => (
              <span
                key={`${char}-${idx}`}
                data-hero-char
                style={{ transformOrigin: '50% 80%' }}
                className="inline-block will-change-transform"
              >
                {char}
              </span>
            ))}
          </span>
          <span className="block overflow-y-hidden overflow-x-visible pt-1 pb-3">
            <span
              data-hero-role
              className="block font-display font-semibold text-[0.36em] sm:text-[0.39em] leading-[1.12] tracking-[-0.028em] text-[#FAF7F2] mt-2 pb-1 sm:whitespace-nowrap will-change-transform"
            >
              Math Undergrad{' '}
              <span className="italic font-semibold text-liquid-chrome">&amp; AI Builder.</span>
            </span>
          </span>
        </h1>

        <div data-hero-reveal className="mt-5">
          <p className="font-display font-medium text-xl sm:text-[1.55rem] text-[#FAF7F2]/92 leading-snug tracking-[-0.015em] drop-shadow-[0_4px_20px_rgba(0,0,0,0.8)]">
            {PROFILE.slogan}
          </p>

          <div className="mt-4 flex items-center gap-2.5 text-xs tracking-[0.12em] uppercase text-[#EFE6D8]/58">
            <Sparkles className="w-3.5 h-3.5 text-[#F5D8B8]/80 shrink-0" />
            <div className="relative h-5 min-w-[270px] overflow-hidden">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={PROFILE.rotatingKeywords[keywordIndex]}
                  initial={{ y: 12, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -12, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="block text-[#FAF7F2]/82"
                >
                  {PROFILE.rotatingKeywords[keywordIndex]}
                </motion.span>
              </AnimatePresence>
            </div>
          </div>
        </div>

        <div
          data-hero-reveal
          data-ui-interactive="true"
          className="mt-8 flex flex-wrap items-center gap-4 pointer-events-auto"
        >
          <MagneticButton
            variant="primary"
            onClick={() => scrollToStation('lab')}
            cursorLabel="MORPH 3D"
            className="h-12 px-7 text-xs sm:text-[13px] tracking-[0.06em]"
          >
            <span>切换 3D 核心形态</span>
            <ArrowDown className="w-4 h-4" />
          </MagneticButton>

          <a href={PROFILE.website} target="_blank" rel="noreferrer">
            <MagneticButton
              variant="ghost"
              cursorLabel="LIVE SITE"
              className="h-12 px-5 text-xs sm:text-[13px] tracking-[0.05em] text-[#FAF7F2]/85 hover:text-[#FAF7F2] border-[#FAF7F2]/20"
            >
              <span>访问 lujian.work</span>
              <ArrowUpRight className="w-4 h-4 text-[#F5D8B8]" />
            </MagneticButton>
          </a>

          <button
            type="button"
            onClick={() => openStationDetail('origin')}
            className="h-12 px-3 font-serif-editorial italic text-sm text-[#EFE6D8]/75 hover:text-[#FAF7F2] transition-colors cursor-pointer"
          >
            ← 关于我 · 巨幕
          </button>
        </div>
      </div>
    </section>
  );
};

// ============================================================================
//  STATION 01 — BORDERLESS 3D CORE SWITCHER (Floating Directly in Space!)
// ============================================================================
export const CoreLabChamber: React.FC<{ station: SpatialStationMeta }> = ({ station }) => {
  const {
    preset,
    setPreset,
    turbulence,
    setTurbulence,
    speed,
    setSpeed,
    chromatic,
    setChromatic,
    triggerShockwave,
    scrollToStation,
    openStationDetail,
    setCursor,
    resetCursor,
  } = useSpatial();

  return (
    <section
      aria-label="3D 形态切换实验室"
      className="w-full h-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-14 pt-20 pb-10 flex flex-col justify-center pointer-events-none"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <SpatialHoloCard
          side="right"
          className="lg:col-start-8 lg:col-span-5 lg:-translate-y-2"
        >
          <div style={{ transformStyle: 'preserve-3d' }} className="space-y-7">
            {/* Pure Floating Monumental Editorial Serif Typography */}
            <div style={{ transform: 'translateZ(42px)' }}>
              <div data-gsap-stagger className="flex items-center justify-between text-xs text-[#EFE6D8]/60">
                <span className="inline-flex items-center gap-2.5">
                  <span className="font-serif-editorial italic text-sm text-[#F5D8B8]/85">
                    No. {station.index}
                  </span>
                  <span className="uppercase tracking-[0.2em] text-[10px]">
                    {station.en} · {station.depthTag}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => setPreset(preset)}
                  title="重置参数"
                  className="text-[#EFE6D8]/50 hover:text-[#FAF7F2] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
              <h2 data-gsap-stagger className="mt-3 font-display text-4xl sm:text-5xl xl:text-[4rem] font-bold text-[#FAF7F2] tracking-[-0.036em] leading-[1.0] drop-shadow-[0_10px_38px_rgba(0,0,0,0.92)]">
                {station.headline}
              </h2>
              <p data-gsap-stagger className="mt-4 text-base sm:text-lg text-[#F5EFE6]/82 font-light leading-relaxed drop-shadow-[0_4px_20px_rgba(0,0,0,0.85)]">
                {station.lead}
              </p>
            </div>

            {/* Borderless Minimal Preset Triggers */}
            <div style={{ transform: 'translateZ(26px)' }}>
              <div data-gsap-stagger className="grid grid-cols-2 gap-x-8 gap-y-4">
              {PRESET_LIST.map((item) => {
                const active = preset === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setPreset(item.id as SculpturePresetId)}
                    onMouseEnter={() => {
                      soundEngine.playHover();
                      setCursor({ variant: 'pointer' });
                    }}
                    onMouseLeave={resetCursor}
                    className={`group text-left pb-3 border-b transition-all cursor-pointer ${
                      active
                        ? 'border-white text-white'
                        : 'border-white/15 text-white/55 hover:border-white/45 hover:text-white/90'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-display text-lg sm:text-xl font-semibold tracking-[-0.015em]">
                        {item.nameCn}
                      </span>
                      <span
                        className={`w-2 h-2 rounded-full transition-all ${
                          active ? 'bg-[#F5D8B8] shadow-[0_0_12px_#F5D8B8] scale-100' : 'bg-[#FAF7F2]/20 scale-75'
                        }`}
                      />
                    </div>
                    <div className="mt-1 font-mono-tech text-[10px] tracking-[0.18em] text-white/40">
                      {item.tag}
                    </div>
                  </button>
                );
              })}
              </div>
            </div>

            {/* Clean Floating Sliders */}
            <div style={{ transform: 'translateZ(18px)' }}>
              <div data-gsap-stagger className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-1">
              <div>
                <div className="flex justify-between text-xs text-white/70 mb-2">
                  <span>湍流形变</span>
                  <span className="font-mono-tech text-white/45">
                    {Math.round(turbulence * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0.08}
                  max={1.1}
                  step={0.02}
                  value={turbulence}
                  onChange={(e) => setTurbulence(parseFloat(e.target.value))}
                  className="lab-slider cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-white/70 mb-2">
                  <span>流动速率</span>
                  <span className="font-mono-tech text-white/45">
                    {speed.toFixed(1)}×
                  </span>
                </div>
                <input
                  type="range"
                  min={0.2}
                  max={2.0}
                  step={0.05}
                  value={speed}
                  onChange={(e) => setSpeed(parseFloat(e.target.value))}
                  className="lab-slider cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-white/70 mb-2">
                  <span>边缘色散</span>
                  <span className="font-mono-tech text-white/45">
                    {Math.round(chromatic * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1.15}
                  step={0.02}
                  value={chromatic}
                  onChange={(e) => setChromatic(parseFloat(e.target.value))}
                  className="lab-slider cursor-pointer"
                />
              </div>
              </div>
            </div>

            {/* Actions */}
            <div style={{ transform: 'translateZ(32px)' }}>
              <div data-gsap-stagger className="flex flex-wrap items-center gap-4 pt-1">
              <MagneticButton
                variant="primary"
                onClick={triggerShockwave}
                cursorLabel="PULSE"
                className="h-11 px-6 text-sm"
              >
                <Zap className="w-4 h-4" />
                <span>触发脉冲涟漪</span>
              </MagneticButton>

              <button
                type="button"
                onClick={() => scrollToStation('python')}
                className="inline-flex items-center gap-2 text-sm text-white/70 hover:text-white transition-colors cursor-pointer"
              >
                <span>带着它继续穿梭</span>
                <ArrowDown className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => openStationDetail('lab')}
                className="font-serif-editorial italic text-sm text-[#EFE6D8]/68 hover:text-[#FAF7F2] transition-colors cursor-pointer"
              >
                ← 巨幕详情
              </button>
              </div>
            </div>
          </div>
        </SpatialHoloCard>
      </div>
    </section>
  );
};

// ============================================================================
//  STATIONS 02–05 — BORDERLESS 3D-TILTED FLOATING SPATIAL TYPOGRAPHY
// ============================================================================
interface StationChamberProps {
  station: SpatialStationMeta;
  nextStationId: SpatialStationMeta['id'];
  side: 'left' | 'right';
  staggerClass?: string;
}

export const SpatialStationChamber: React.FC<StationChamberProps> = ({
  station,
  nextStationId,
  side,
  staggerClass = '',
}) => {
  const { openStationDetail, scrollToStation } = useSpatial();

  const colPlacement =
    side === 'right'
      ? 'lg:col-start-8 lg:col-span-5'
      : 'lg:col-start-1 lg:col-span-5';

  return (
    <section
      aria-label={station.label}
      className="w-full h-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-14 pt-20 pb-10 flex flex-col justify-center pointer-events-none"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <SpatialHoloCard side={side} className={`${colPlacement} ${staggerClass}`}>
          <div style={{ transformStyle: 'preserve-3d' }} className="space-y-7">
            {/* Floating Monumental Editorial Serif Headline & Lead Statement */}
            <div style={{ transform: 'translateZ(44px)' }}>
              <div data-gsap-stagger className="inline-flex items-center gap-3 text-xs text-[#EFE6D8]/60">
                <span className="h-[1px] w-6 bg-[#F5D8B8]/55" />
                <span className="font-serif-editorial italic text-sm text-[#F5D8B8]/85">
                  No. {station.index}
                </span>
                <span className="uppercase tracking-[0.2em] text-[10px]">
                  {station.en} · {station.depthTag}
                </span>
              </div>

              <h2 data-gsap-stagger className="mt-3.5 font-display text-4xl sm:text-5xl xl:text-[4.2rem] font-bold text-[#FAF7F2] tracking-[-0.038em] leading-[1.0] drop-shadow-[0_12px_40px_rgba(0,0,0,0.92)]">
                {station.headline}
              </h2>

              <p data-gsap-stagger className="mt-5 text-base sm:text-xl text-[#F5EFE6]/86 leading-relaxed font-light drop-shadow-[0_4px_24px_rgba(0,0,0,0.85)]">
                {station.lead}
              </p>
            </div>

            {/* Clean Borderless 2-Column Editorial Highlights */}
            <div style={{ transform: 'translateZ(24px)' }}>
              <div data-gsap-stagger className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-1">
                {station.highlights.slice(0, 2).map((h) => (
                  <div key={h.title} className="space-y-1.5">
                    <div className="font-display text-base sm:text-[17px] font-semibold text-[#FAF7F2] tracking-[-0.015em] drop-shadow-[0_2px_12px_rgba(0,0,0,0.8)]">
                      {h.title}
                    </div>
                    <p className="text-sm text-[#EFE6D8]/62 leading-relaxed font-light line-clamp-3">
                      {h.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Minimal Borderless Editorial Tags */}
            <div style={{ transform: 'translateZ(16px)' }}>
              <div data-gsap-stagger className="flex flex-wrap items-center gap-x-4 gap-y-2 font-serif-editorial italic text-xs tracking-[0.06em] text-[#EFE6D8]/52">
                {station.tags.slice(0, 4).map((tag, i) => (
                  <React.Fragment key={tag}>
                    {i > 0 && <span className="text-[#F5D8B8]/30">·</span>}
                    <span>{tag}</span>
                  </React.Fragment>
                ))}
              </div>
            </div>

            {/* Floating Action Links */}
            <div style={{ transform: 'translateZ(32px)' }}>
              <div data-gsap-stagger className="pt-1 flex flex-wrap items-center gap-5">
              <MagneticButton
                variant="primary"
                onClick={() => openStationDetail(station.id)}
                cursorLabel="FLY LEFT"
                className="h-11 px-6 text-sm"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>进入巨幕详情</span>
              </MagneticButton>

              {station.externalLink ? (
                <a
                  href={station.externalLink.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm text-white/80 hover:text-white transition-colors"
                >
                  <span>访问 lujian.work</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => scrollToStation(nextStationId)}
                  className="inline-flex items-center gap-1.5 text-sm text-white/65 hover:text-white transition-colors cursor-pointer"
                >
                  <span>下一站</span>
                  <ArrowDown className="w-4 h-4" />
                </button>
              )}
              </div>
            </div>
          </div>
        </SpatialHoloCard>
      </div>
    </section>
  );
};

// ============================================================================
//  STATION 06 — BORDERLESS PLAYABLE PIANO CONTROLS & CONTACT (LEFT) + 3D PIANO (RIGHT)
// ============================================================================
export const KeyboardPortalChamber: React.FC<{ station: SpatialStationMeta }> = ({
  station,
}) => {
  const {
    playPianoNote,
    activePianoNote,
    playingMelody,
    playMelody,
    scrollToStation,
    openStationDetail,
    triggerShockwave,
    setCursor,
    resetCursor,
  } = useSpatial();

  const [copied, setCopied] = useState(false);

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

  const whiteKeys = PIANO_KEYS.filter((k) => !k.isBlack);

  return (
    <section
      aria-label="电子琴彩蛋与联系 tianxu"
      className="w-full h-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-14 pt-20 pb-10 flex flex-col justify-center pointer-events-none"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <SpatialHoloCard side="left" className="lg:col-start-1 lg:col-span-5">
          <div style={{ transformStyle: 'preserve-3d' }} className="space-y-6">
            <div style={{ transform: 'translateZ(42px)' }}>
              <div data-gsap-stagger className="text-xs text-[#EFE6D8]/60 inline-flex items-center gap-2.5">
                <Music className="w-3.5 h-3.5 text-[#F5D8B8]/80" />
                <span className="font-serif-editorial italic text-sm text-[#F5D8B8]/85">
                  No. {station.index}
                </span>
                <span className="uppercase tracking-[0.2em] text-[10px]">
                  {station.en} · {station.depthTag}
                </span>
              </div>
              <h2 data-gsap-stagger className="mt-3 font-display text-4xl sm:text-5xl xl:text-[4rem] font-bold text-[#FAF7F2] tracking-[-0.036em] leading-[1.0] drop-shadow-[0_12px_40px_rgba(0,0,0,0.92)]">
                {station.headline}
              </h2>
              <p data-gsap-stagger className="mt-4 text-base sm:text-lg text-[#F5EFE6]/82 font-light leading-relaxed drop-shadow-[0_4px_20px_rgba(0,0,0,0.85)]">
                {station.lead}
              </p>
            </div>

            {/* Minimal Piano Trigger Row */}
            <div style={{ transform: 'translateZ(24px)' }}>
              <div data-gsap-stagger className="space-y-3.5 max-w-[440px]">
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => playMelody('lalaland')}
                  onMouseEnter={() => {
                    soundEngine.playHover();
                    setCursor({ variant: 'pointer' });
                  }}
                  onMouseLeave={resetCursor}
                  className={`h-11 px-5 rounded-full border text-sm font-normal inline-flex items-center gap-2 transition-all cursor-pointer ${
                    playingMelody === 'lalaland'
                      ? 'bg-white text-[#050508] border-white font-medium'
                      : 'bg-transparent text-white border-white/25 hover:border-white'
                  }`}
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>演奏 La La Land</span>
                </button>

                <button
                  type="button"
                  onClick={() => playMelody('juebieshu')}
                  onMouseEnter={() => {
                    soundEngine.playHover();
                    setCursor({ variant: 'pointer' });
                  }}
                  onMouseLeave={resetCursor}
                  className={`h-11 px-5 rounded-full border text-sm font-normal inline-flex items-center gap-2 transition-all cursor-pointer ${
                    playingMelody === 'juebieshu'
                      ? 'bg-white text-[#050508] border-white font-medium'
                      : 'bg-transparent text-white border-white/25 hover:border-white'
                  }`}
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>演奏《诀别书》</span>
                </button>
              </div>

              <div className="grid grid-cols-10 gap-1.5 pt-1">
                {whiteKeys.map((k) => {
                  const active = activePianoNote === k.note;
                  return (
                    <button
                      key={k.note}
                      type="button"
                      onClick={() => playPianoNote(k.note)}
                      className={`h-11 rounded-b-md border text-[10px] font-mono-tech flex flex-col items-center justify-end pb-1 transition-all cursor-pointer ${
                        active
                          ? 'bg-white text-[#050508] border-white translate-y-0.5 shadow-[0_0_16px_rgba(255,255,255,0.75)]'
                          : 'bg-white/85 text-[#050508]/75 border-white/25 hover:bg-white'
                      }`}
                    >
                      <span className="font-semibold">{k.keyHint || k.note}</span>
                    </button>
                  );
                })}
              </div>
              </div>
            </div>

            {/* Clean Contact Links */}
            <div style={{ transform: 'translateZ(30px)' }}>
              <div data-gsap-stagger className="pt-2 space-y-4">
              <div className="flex flex-wrap items-center gap-4">
                <MagneticButton
                  variant="primary"
                  onClick={handleCopyEmail}
                  cursorLabel={copied ? 'COPIED!' : 'COPY'}
                  className="h-11 px-6 text-sm"
                >
                  <Mail className="w-4 h-4" />
                  <span className="font-mono-tech">{PROFILE.email}</span>
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-3.5 h-3.5 opacity-60" />}
                </MagneticButton>

                <a
                  href={PROFILE.website}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm text-white/85 hover:text-white transition-colors"
                >
                  <span>lujian.work</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-6 text-xs sm:text-sm font-mono-tech text-white/50">
                <button
                  type="button"
                  onClick={() => openStationDetail('keyboard')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  ← 进入音乐与生活巨幕
                </button>
                <button
                  type="button"
                  onClick={() => scrollToStation('origin')}
                  className="inline-flex items-center gap-1.5 text-white/75 hover:text-white transition-colors cursor-pointer"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                  <span>返回原点 Z 000</span>
                </button>
              </div>
              </div>
            </div>
          </div>
        </SpatialHoloCard>
      </div>
    </section>
  );
};
