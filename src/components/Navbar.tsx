import React, { useEffect, useRef } from 'react';
import { gsap } from '../utils/gsapSetup';
import { TOTAL_DEPTH, useSpatial } from '../context/SpatialContext';

/**
 * Ultra-Clean Spatial Telemetry Chrome.
 * Top navigation header removed for pure, uninterrupted full-bleed 3D editorial space —
 * retaining only a whisper-thin 1px scroll hairline and borderless live (X, Y, Z) coordinates.
 */
export const Navbar: React.FC = () => {
  const { sceneBridge } = useSpatial();

  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const coordXRef = useRef<HTMLSpanElement | null>(null);
  const coordYRef = useRef<HTMLSpanElement | null>(null);
  const coordZRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const scaleXTo = progressBarRef.current
      ? gsap.quickTo(progressBarRef.current, 'scaleX', {
          duration: 0.35,
          ease: 'power3.out',
        })
      : null;

    let frame = 0;
    const onTick = () => {
      const c = sceneBridge.current.cameraTelemetry;
      const ratio = Math.max(0, Math.min(1, c.depth / TOTAL_DEPTH));
      scaleXTo?.(ratio);

      if (++frame % 3 === 0) {
        const fmtSigned = (n: number) => `${n >= 0 ? '+' : ''}${n.toFixed(2)}`;
        if (coordXRef.current) coordXRef.current.textContent = `X ${fmtSigned(c.x)}`;
        if (coordYRef.current) coordYRef.current.textContent = `Y ${fmtSigned(c.y)}`;
        if (coordZRef.current) {
          coordZRef.current.textContent = `Z -${c.depth.toFixed(1).padStart(5, '0')}m`;
        }
      }
    };

    gsap.ticker.add(onTick);
    return () => {
      gsap.ticker.remove(onTick);
    };
  }, [sceneBridge]);

  return (
    <>
      {/* Whisper-thin 1px GPU-scrubbed scroll progress hairline at very top edge */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[1px] z-[60] pointer-events-none bg-[#FAF7F2]/[0.05]"
      >
        <div
          ref={progressBarRef}
          className="h-full w-full origin-left bg-gradient-to-r from-[#FAF7F2]/25 via-[#F5D8B8]/85 to-[#FAF7F2]/30 will-change-transform"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      {/* Whisper-quiet borderless live (X, Y, Z) coordinate telemetry in bottom-left */}
      <div
        aria-hidden="true"
        className="hidden sm:flex fixed left-7 bottom-6 z-[90] items-center gap-4 font-mono-tech text-[11px] tracking-[0.16em] text-[#EFE6D8]/48 pointer-events-none select-none tabular-nums"
      >
        <span ref={coordXRef}>X +0.00</span>
        <span ref={coordYRef}>Y +0.12</span>
        <span ref={coordZRef} className="text-[#FAF7F2]/65">Z -000.0m</span>
      </div>
    </>
  );
};
