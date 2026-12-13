import React, { useEffect, useRef } from 'react';
import { gsap } from '../utils/gsapSetup';
import { useSpatial } from '../context/SpatialContext';
import { soundEngine } from '../utils/sound';

interface MagneticButtonProps {
  children: React.ReactNode;
  className?: string;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  strength?: number;
  cursorLabel?: string;
  variant?: 'primary' | 'glass' | 'ghost';
  type?: 'button' | 'submit';
  disabled?: boolean;
  ariaLabel?: string;
}

export const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  className = '',
  onClick,
  strength = 0.28,
  cursorLabel,
  variant = 'glass',
  type = 'button',
  disabled = false,
  ariaLabel,
}) => {
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const labelRef = useRef<HTMLSpanElement | null>(null);
  const xTo = useRef<gsap.QuickToFunc | null>(null);
  const yTo = useRef<gsap.QuickToFunc | null>(null);
  const labelXTo = useRef<gsap.QuickToFunc | null>(null);
  const labelYTo = useRef<gsap.QuickToFunc | null>(null);
  const { setCursor, resetCursor } = useSpatial();

  useEffect(() => {
    const btn = btnRef.current;
    const lbl = labelRef.current;
    if (!btn || !lbl) return;

    xTo.current = gsap.quickTo(btn, 'x', { duration: 0.36, ease: 'power3.out' });
    yTo.current = gsap.quickTo(btn, 'y', { duration: 0.36, ease: 'power3.out' });
    labelXTo.current = gsap.quickTo(lbl, 'x', { duration: 0.36, ease: 'power3.out' });
    labelYTo.current = gsap.quickTo(lbl, 'y', { duration: 0.36, ease: 'power3.out' });

    return () => {
      gsap.killTweensOf([btn, lbl]);
    };
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!btnRef.current || disabled) return;
    const rect = btnRef.current.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
    xTo.current?.(dx);
    yTo.current?.(dy);
    labelXTo.current?.(dx * 0.25);
    labelYTo.current?.(dy * 0.25);
  };

  const handleMouseEnter = () => {
    soundEngine.playHover();
    if (cursorLabel) {
      setCursor({ variant: 'label', label: cursorLabel });
    } else {
      setCursor({ variant: 'pointer', label: '' });
    }
  };

  const handleMouseLeave = () => {
    if (btnRef.current) {
      gsap.to(btnRef.current, {
        x: 0,
        y: 0,
        duration: 0.85,
        ease: 'elastic.out(1, 0.42)',
        overwrite: 'auto',
      });
    }
    if (labelRef.current) {
      gsap.to(labelRef.current, {
        x: 0,
        y: 0,
        duration: 0.85,
        ease: 'elastic.out(1, 0.42)',
        overwrite: 'auto',
      });
    }
    resetCursor();
  };

  const baseStyles =
    variant === 'primary'
      ? 'bg-[#FAF7F2] text-[#09080D] hover:bg-white shadow-[0_8px_28px_rgba(250,247,242,0.2)] font-medium'
      : variant === 'glass'
      ? 'glass-panel text-[#FAF7F2] hover:border-[#FAF7F2]/30 hover:bg-[#FAF7F2]/[0.08]'
      : 'text-[#FAF7F2]/85 hover:text-[#FAF7F2] border border-transparent hover:border-[#FAF7F2]/20';

  return (
    <button
      ref={btnRef}
      type={type}
      disabled={disabled}
      aria-label={ariaLabel}
      onClick={(e) => {
        soundEngine.playClick();
        if (btnRef.current) {
          gsap.fromTo(
            btnRef.current,
            { scale: 0.94 },
            { scale: 1, duration: 0.45, ease: 'elastic.out(1, 0.45)', overwrite: 'auto' }
          );
        }
        onClick?.(e);
      }}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`group relative inline-flex items-center justify-center gap-2.5 rounded-full transition-colors duration-300 overflow-hidden cursor-pointer select-none will-change-transform ${baseStyles} ${className}`}
    >
      {/* Subtle hover sheen sweep */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/20 to-transparent"
      />
      <span ref={labelRef} className="relative z-10 inline-flex items-center gap-2.5 will-change-transform">
        {children}
      </span>
    </button>
  );
};
