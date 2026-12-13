import React, { useEffect, useRef, useState } from 'react';
import { gsap } from '../utils/gsapSetup';
import { useSpatial } from '../context/SpatialContext';

export const MagneticCursor: React.FC = () => {
  const { cursor, sceneBridge } = useSpatial();
  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const isFine = window.matchMedia('(pointer: fine)').matches;
    if (!isFine) return;
    setEnabled(true);
    document.body.classList.add('custom-cursor-active');

    return () => {
      document.body.classList.remove('custom-cursor-active');
    };
  }, []);

  useEffect(() => {
    if (!enabled || !dotRef.current || !ringRef.current) return;

    const initX = window.innerWidth / 2;
    const initY = window.innerHeight / 2;
    gsap.set([dotRef.current, ringRef.current], { x: initX, y: initY });

    const dotX = gsap.quickTo(dotRef.current, 'x', { duration: 0.1, ease: 'power3.out' });
    const dotY = gsap.quickTo(dotRef.current, 'y', { duration: 0.1, ease: 'power3.out' });
    const ringX = gsap.quickTo(ringRef.current, 'x', { duration: 0.45, ease: 'power3.out' });
    const ringY = gsap.quickTo(ringRef.current, 'y', { duration: 0.45, ease: 'power3.out' });

    const onMove = (e: MouseEvent) => {
      setVisible(true);
      dotX(e.clientX);
      dotY(e.clientY);
      ringX(e.clientX);
      ringY(e.clientY);

      sceneBridge.current.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      sceneBridge.current.pointerY = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    const onDown = () => setPressed(true);
    const onUp = () => setPressed(false);
    const onLeave = () => setVisible(false);

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mousedown', onDown);
    window.addEventListener('mouseup', onUp);
    document.addEventListener('mouseleave', onLeave);

    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
      document.removeEventListener('mouseleave', onLeave);
      gsap.killTweensOf([dotRef.current, ringRef.current]);
    };
  }, [enabled, sceneBridge]);

  if (!enabled) return null;

  const isLabel = cursor.variant === 'label' || cursor.variant === 'drag';
  const isPointer = cursor.variant === 'pointer';

  return (
    <>
      {/* Outer GSAP Spring Ring / Contextual Pill */}
      <div
        ref={ringRef}
        aria-hidden="true"
        className="fixed top-0 left-0 z-[90] pointer-events-none will-change-transform"
        style={{
          opacity: visible && cursor.variant !== 'hidden' ? 1 : 0,
          transition: 'opacity 0.25s ease',
        }}
      >
        <div
          className={`-translate-x-1/2 -translate-y-1/2 flex items-center justify-center rounded-full transition-all duration-300 ease-out ${
            isLabel
              ? 'px-4 h-10 bg-white/95 text-[#040508] shadow-[0_0_24px_rgba(255,255,255,0.28)]'
              : isPointer
              ? 'w-11 h-11 border border-white/60 bg-white/[0.06] backdrop-blur-xs'
              : 'w-8 h-8 border border-white/25 bg-white/[0.02]'
          } ${pressed ? 'scale-75' : 'scale-100'}`}
        >
          {isLabel && (
            <span className="font-mono-tech text-[10px] font-semibold tracking-[0.18em] whitespace-nowrap uppercase">
              {cursor.label || 'EXPLORE'}
            </span>
          )}
        </div>
      </div>

      {/* Snappy Precision Center Dot */}
      <div
        ref={dotRef}
        aria-hidden="true"
        className="fixed top-0 left-0 z-[91] pointer-events-none will-change-transform"
        style={{
          opacity: visible && !isLabel && cursor.variant !== 'hidden' ? 1 : 0,
          transition: 'opacity 0.2s ease',
        }}
      >
        <div
          className={`-translate-x-1/2 -translate-y-1/2 rounded-full bg-white transition-transform duration-150 ${
            isPointer ? 'w-1.5 h-1.5 scale-125' : 'w-1.5 h-1.5'
          } ${pressed ? 'scale-50' : ''}`}
        />
      </div>
    </>
  );
};
