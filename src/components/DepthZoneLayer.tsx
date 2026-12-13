import React, { useLayoutEffect, useRef } from 'react';
import { gsap, ScrollTrigger } from '../utils/gsapSetup';
import { TOTAL_DEPTH } from '../context/SpatialContext';

interface DepthZoneLayerProps {
  focusStart: number;
  focusEnd: number;
  approachSpan?: number;
  exitSpan?: number;
  children: React.ReactNode;
  className?: string;
}

/**
 * GSAP ScrollTrigger-driven 3D Z-Axis Depth Stage.
 * Scrubs each station's -Z arrival, staggered spatial typography assembly,
 * razor-sharp focus hold (clearing CSS filter to preserve true 3D depth),
 * and +Z shoulder sweep exit directly off the 2100vh longitudinal runway.
 */
export const DepthZoneLayer: React.FC<DepthZoneLayerProps> = ({
  focusStart,
  focusEnd,
  approachSpan = 12,
  exitSpan = 10,
  children,
  className = '',
}) => {
  const layerRef = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    const el = layerRef.current;
    if (!el) return;

    const isOrigin = focusStart <= 0;
    const isLast = focusEnd >= TOTAL_DEPTH;
    const enterZ = isOrigin ? 0 : Math.max(0, focusStart - approachSpan);
    const exitZ = isLast ? TOTAL_DEPTH : Math.min(TOTAL_DEPTH, focusEnd + exitSpan);

    const ctx = gsap.context(() => {
      const blurProxy = { value: isOrigin ? 0 : 9 };

      const applyBlur = () => {
        el.style.filter =
          blurProxy.value > 0.25 ? `blur(${blurProxy.value.toFixed(1)}px)` : 'none';
      };

      const setInteractive = (active: boolean) => {
        el.style.zIndex = active ? '25' : '15';
        el.dataset.active = active ? 'true' : 'false';
      };

      const staggerEls = !isOrigin
        ? Array.from(el.querySelectorAll<HTMLElement>('[data-gsap-stagger]'))
        : [];

      const totalUnits = Math.max(1, exitZ - enterZ);
      const approachUnits = isOrigin ? 0 : Math.max(0.01, focusStart - enterZ);
      const holdUnits = Math.max(0.5, focusEnd - focusStart);
      const exitUnits = isLast ? 0 : Math.max(0.01, exitZ - focusEnd);

      const activeStartFrac = isOrigin ? 0 : (approachUnits * 0.7) / totalUnits;
      const activeEndFrac = isLast ? 1 : (approachUnits + holdUnits + exitUnits * 0.22) / totalUnits;

      const tl = gsap.timeline({
        paused: true,
        defaults: { ease: 'none' },
      });

      if (isOrigin) {
        gsap.set(el, { autoAlpha: 1, scale: 1, y: 0 });
        el.style.filter = 'none';
        setInteractive(true);

        // Hold sharp through Origin focus zone
        tl.to({}, { duration: holdUnits });

        // Rush past camera shoulders (+Z exit)
        tl.to(
          el,
          {
            autoAlpha: 0,
            scale: 1.4,
            y: -28,
            duration: exitUnits,
            ease: 'power2.in',
          },
          holdUnits
        );
        tl.to(
          blurProxy,
          {
            value: 10,
            duration: exitUnits,
            ease: 'power2.in',
            onUpdate: applyBlur,
          },
          holdUnits
        );
      } else {
        gsap.set(el, { autoAlpha: 0, scale: 0.56, y: 38 });
        if (staggerEls.length > 0) {
          gsap.set(staggerEls, { y: 26, opacity: 0 });
        }
        setInteractive(false);

        // Phase 1: Emerge out of -Z depth toward the viewer
        tl.to(
          el,
          {
            autoAlpha: 1,
            scale: 1,
            y: 0,
            duration: approachUnits,
            ease: 'power2.out',
          },
          0
        );
        tl.to(
          blurProxy,
          {
            value: 0,
            duration: approachUnits * 0.88,
            ease: 'power2.out',
            onUpdate: applyBlur,
          },
          0
        );

        // Choreographed staggered arrival of inner borderless spatial typography blocks
        if (staggerEls.length > 0) {
          tl.to(
            staggerEls,
            {
              y: 0,
              opacity: 1,
              duration: approachUnits * 0.62,
              stagger: (approachUnits * 0.28) / Math.max(1, staggerEls.length),
              ease: 'power3.out',
            },
            approachUnits * 0.16
          );
        }

        // Phase 2: Lock razor-sharp inside the focal chamber
        tl.to({}, { duration: holdUnits }, approachUnits);

        // Phase 3: Rush past camera shoulders (+Z exit) for non-terminal stations
        if (!isLast) {
          const exitOffset = approachUnits + holdUnits;
          tl.to(
            el,
            {
              autoAlpha: 0,
              scale: 1.4,
              y: -28,
              duration: exitUnits,
              ease: 'power2.in',
            },
            exitOffset
          );
          tl.to(
            blurProxy,
            {
              value: 10,
              duration: exitUnits,
              ease: 'power2.in',
              onUpdate: applyBlur,
            },
            exitOffset
          );
        }
      }

      ScrollTrigger.create({
        animation: tl,
        start: () => Math.round((enterZ / TOTAL_DEPTH) * ScrollTrigger.maxScroll(window)),
        end: () => Math.round((exitZ / TOTAL_DEPTH) * ScrollTrigger.maxScroll(window)),
        scrub: 0.72,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const p = self.progress;
          const isActive = p >= activeStartFrac && p <= activeEndFrac;
          setInteractive(isActive);
          if (isActive && blurProxy.value < 0.35) {
            el.style.filter = 'none';
          }
        },
        onLeave: () => {
          if (!isLast) {
            setInteractive(false);
          } else {
            setInteractive(true);
            el.style.filter = 'none';
          }
        },
        onLeaveBack: () => {
          if (isOrigin) {
            setInteractive(true);
            el.style.filter = 'none';
          } else {
            setInteractive(false);
          }
        },
      });
    }, layerRef);

    return () => {
      ctx.revert();
    };
  }, [focusStart, focusEnd, approachSpan, exitSpan]);

  return (
    <div
      ref={layerRef}
      style={{ visibility: focusStart <= 0 ? 'visible' : 'hidden', opacity: focusStart <= 0 ? 1 : 0 }}
      className={`fixed inset-0 pointer-events-none flex items-center justify-center will-change-transform ${className}`}
    >
      {children}
    </div>
  );
};
