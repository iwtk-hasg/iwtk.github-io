import React, { useEffect, useRef } from 'react';
import { gsap } from '../utils/gsapSetup';

interface SpatialHoloCardProps {
  side: 'left' | 'right';
  children: React.ReactNode;
  className?: string;
}

/**
 * Pure Borderless 3D Spatial Typography Plane powered by GSAP quickTo.
 * Zero box, zero border, zero opaque container — large, crisp typography
 * angled gracefully in 3D space (inward toward the corridor center) with real
 * preserve-3d depth layering and GPU-accelerated GSAP pointer tilt.
 */
export const SpatialHoloCard: React.FC<SpatialHoloCardProps> = ({
  side,
  children,
  className = '',
}) => {
  const planeRef = useRef<HTMLDivElement | null>(null);
  const rxToRef = useRef<gsap.QuickToFunc | null>(null);
  const ryToRef = useRef<gsap.QuickToFunc | null>(null);

  const baseRy = side === 'left' ? 11 : -11;
  const baseRx = 1.4;

  useEffect(() => {
    const el = planeRef.current;
    if (!el) return;

    gsap.set(el, {
      rotateX: baseRx,
      rotateY: baseRy,
      transformPerspective: 1400,
    });

    rxToRef.current = gsap.quickTo(el, 'rotateX', {
      duration: 0.65,
      ease: 'power3.out',
    });
    ryToRef.current = gsap.quickTo(el, 'rotateY', {
      duration: 0.65,
      ease: 'power3.out',
    });

    return () => {
      gsap.killTweensOf(el);
    };
  }, [baseRx, baseRy]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = planeRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / Math.max(1, rect.width);
    const py = (e.clientY - rect.top) / Math.max(1, rect.height);
    ryToRef.current?.(baseRy + (px - 0.5) * 6.5);
    rxToRef.current?.(baseRx + (0.5 - py) * 5.2);
  };

  const handleMouseLeave = () => {
    rxToRef.current?.(baseRx);
    ryToRef.current?.(baseRy);
  };

  return (
    <div
      style={{ perspective: '1400px' }}
      className={`pointer-events-none ${className}`}
    >
      <div
        ref={planeRef}
        data-ui-interactive="true"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{ transformStyle: 'preserve-3d' }}
        className="pointer-events-auto relative px-2 sm:px-4 py-4 will-change-transform"
      >
        {children}
      </div>
    </div>
  );
};
