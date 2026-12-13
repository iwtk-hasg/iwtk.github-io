import React, { useCallback, useEffect, useRef, useState } from 'react';
import { gsap } from '../utils/gsapSetup';
import { PROFILE } from '../data/profile';
import { useSpatial } from '../context/SpatialContext';

const BOOT_LOGS = [
  'INITIALIZING 310M Z-CORRIDOR WEBGL ENGINE',
  'MOUNTING GSAP SCROLLTRIGGER & 3D AXES',
  'LINKING LUJIAN.WORK SPATIAL MONITOR & 3D PIANO',
  'CALIBRATING SPATIAL TELEMETRY · READY',
];

export const Preloader: React.FC = () => {
  const { setPreloaderDone, triggerShockwave } = useSpatial();
  const [mounted, setMounted] = useState(true);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const counterRef = useRef<HTMLSpanElement | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);
  const logRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const dismissingRef = useRef(false);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  const runDismiss = useCallback(() => {
    if (dismissingRef.current) return;
    dismissingRef.current = true;
    tlRef.current?.kill();

    setPreloaderDone(true);
    triggerShockwave();

    if (!rootRef.current) {
      setMounted(false);
      return;
    }

    const exitTl = gsap.timeline({
      onComplete: () => setMounted(false),
    });

    if (contentRef.current) {
      exitTl.to(
        contentRef.current,
        {
          y: -36,
          opacity: 0,
          duration: 0.45,
          ease: 'power3.in',
        },
        0
      );
    }

    exitTl.to(
      rootRef.current,
      {
        clipPath: 'inset(0% 0% 100% 0%)',
        duration: 0.82,
        ease: 'expo.inOut',
      },
      0.08
    );
  }, [setPreloaderDone, triggerShockwave]);

  useEffect(() => {
    if (!rootRef.current) return;

    const ctx = gsap.context(() => {
      const counterObj = { val: 0 };

      const tl = gsap.timeline({
        onComplete: () => {
          runDismiss();
        },
      });
      tlRef.current = tl;

      tl.from('[data-preloader-fade]', {
        y: 16,
        opacity: 0,
        duration: 0.55,
        stagger: 0.06,
        ease: 'power3.out',
      });

      tl.to(
        counterObj,
        {
          val: 100,
          duration: 1.2,
          ease: 'power3.inOut',
          onUpdate: () => {
            const p = Math.min(100, Math.round(counterObj.val));
            if (counterRef.current) {
              counterRef.current.textContent = String(p).padStart(3, '0');
            }
            if (logRef.current) {
              const idx = Math.min(
                BOOT_LOGS.length - 1,
                Math.floor((p / 100) * BOOT_LOGS.length)
              );
              logRef.current.textContent = BOOT_LOGS[idx];
            }
          },
        },
        0.08
      );

      if (barRef.current) {
        tl.to(
          barRef.current,
          {
            scaleX: 1,
            duration: 1.2,
            ease: 'power3.inOut',
          },
          0.08
        );
      }

      tl.to({}, { duration: 0.16 });
    }, rootRef);

    return () => {
      ctx.revert();
    };
  }, [runDismiss]);

  if (!mounted) return null;

  return (
    <div
      ref={rootRef}
      style={{ clipPath: 'inset(0% 0% 0% 0%)' }}
      className="fixed inset-0 z-[100] bg-[#040508] flex flex-col justify-between px-6 sm:px-12 py-8 select-none overflow-hidden will-change-transform"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(226, 232, 240, 0.08), transparent 58%)',
        }}
      />

      <div
        data-preloader-fade
        className="relative z-10 flex items-center justify-between text-[11px] font-mono-tech tracking-[0.22em] text-[#EFE6D8]/55"
      >
        <span className="font-display text-lg font-semibold tracking-[-0.02em] text-[#FAF7F2]/90">
          {PROFILE.brandMark}.
        </span>
        <button
          type="button"
          onClick={runDismiss}
          className="px-3.5 py-1.5 rounded-full border border-[#FAF7F2]/18 text-[#FAF7F2]/75 hover:text-[#FAF7F2] hover:border-[#FAF7F2]/45 transition-colors cursor-pointer"
        >
          SKIP →
        </button>
      </div>

      <div
        ref={contentRef}
        className="relative z-10 flex flex-col items-center justify-center my-auto text-center"
      >
        <div
          data-preloader-fade
          className="font-serif-editorial italic text-sm sm:text-base tracking-[0.04em] text-[#EFE6D8]/75 mb-4"
        >
          {PROFILE.name} — {PROFILE.role}
        </div>

        <div data-preloader-fade className="flex items-baseline gap-2">
          <span
            ref={counterRef}
            className="font-display text-7xl sm:text-9xl font-bold tracking-[-0.04em] tabular-nums text-[#FAF7F2]"
          >
            000
          </span>
          <span className="font-serif-editorial italic text-xl sm:text-3xl text-[#F5D8B8]/70">%</span>
        </div>

        <div
          data-preloader-fade
          className="w-full max-w-md h-[1px] bg-[#FAF7F2]/12 mt-8 relative overflow-hidden"
        >
          <div
            ref={barRef}
            className="h-full w-full origin-left bg-gradient-to-r from-transparent via-[#F5D8B8]/90 to-[#FAF7F2] will-change-transform"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>

        <div
          ref={logRef}
          data-preloader-fade
          className="mt-4 h-5 font-mono-tech text-[11px] tracking-[0.2em] text-[#98A4BE]/85"
        >
          {BOOT_LOGS[0]}
        </div>
      </div>

      <div
        data-preloader-fade
        className="relative z-10 flex items-center justify-between text-[11px] font-mono-tech tracking-[0.2em] text-white/35"
      >
        <span>{PROFILE.location.toUpperCase()}</span>
        <span>7 KINETIC 3D STATIONS · GSAP READY</span>
      </div>
    </div>
  );
};
