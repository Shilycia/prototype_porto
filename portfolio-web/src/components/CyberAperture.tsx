'use client';

import { useEffect, useRef } from 'react';

interface CyberApertureProps {
  position?: 'left' | 'right' | 'center';
  className?: string;
}

export default function CyberAperture({
  position = 'left',
  className = '',
}: CyberApertureProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const outerRingRef = useRef<SVGGElement>(null);
  const midRingRef = useRef<SVGGElement>(null);
  const innerRingRef = useRef<SVGGElement>(null);
  const coreRef = useRef<SVGGElement>(null);

  let posClass =
    'absolute -left-16 sm:-left-8 md:left-4 top-1/2 -translate-y-1/2 w-[520px] sm:w-[640px] lg:w-[720px] h-[520px] sm:h-[640px] lg:h-[720px]';
  if (position === 'right') {
    posClass =
      'absolute right-0 top-1/2 -translate-y-1/2 w-[480px] sm:w-[620px] h-[480px] sm:h-[620px]';
  } else if (position === 'center') {
    posClass =
      'absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[480px] sm:w-[620px] lg:w-[700px] h-[480px] sm:h-[620px] lg:h-[700px]';
  }

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let isVisible = false;
    let rafId: number | null = null;
    let t = Math.random() * 10;
    let lastTime = performance.now();

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    let scrollBias = 0;

    const onMouseMove = (e: MouseEvent) => {
      pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    const onScroll = () => {
      const rect = container.getBoundingClientRect();
      const center = rect.top + rect.height * 0.5 - window.innerHeight * 0.5;
      scrollBias = center * 0.08;
    };

    const animate = (now: number) => {
      if (!isVisible || document.hidden) {
        rafId = null;
        return;
      }

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      t += dt;

      // Smooth pointer spring
      pointer.x += (pointer.tx - pointer.x) * 0.06;
      pointer.y += (pointer.ty - pointer.y) * 0.06;

      // Container 3D perspective tilt + subtle scroll parallax
      const tiltX = -pointer.y * 8 + Math.sin(t * 0.35) * 4;
      const tiltY = pointer.x * 10 + Math.cos(t * 0.28) * 4;
      container.style.transform = `perspective(1100px) translate3d(${(
        pointer.x * 18
      ).toFixed(1)}px, ${(scrollBias + pointer.y * 14).toFixed(1)}px, 0) rotateX(${tiltX.toFixed(
        2
      )}deg) rotateY(${tiltY.toFixed(2)}deg)`;

      // Outer orbit: morphing ellipse + variable angular velocity
      if (outerRingRef.current) {
        const rot1 = t * 8 + Math.sin(t * 0.4) * 18 + scrollBias * 0.6;
        const sx1 = 1 + Math.sin(t * 0.45) * 0.07;
        const sy1 = 1 + Math.cos(t * 0.38) * 0.07;
        outerRingRef.current.style.transform = `rotate(${rot1.toFixed(2)}deg) scale(${sx1.toFixed(
          3
        )}, ${sy1.toFixed(3)})`;
      }

      // Mid orbit: counter-rotating, organic breathing & skew wobble
      if (midRingRef.current) {
        const rot2 = -t * 12 + Math.cos(t * 0.52) * 24 - scrollBias * 0.9;
        const sx2 = 1 + Math.cos(t * 0.6) * 0.09;
        const sy2 = 1 - Math.sin(t * 0.5) * 0.08;
        const skew = Math.sin(t * 0.33) * 4;
        midRingRef.current.style.transform = `rotate(${rot2.toFixed(2)}deg) skewX(${skew.toFixed(
          2
        )}deg) scale(${sx2.toFixed(3)}, ${sy2.toFixed(3)})`;
      }

      // Inner orbit: faster fluid precession + pointer offset
      if (innerRingRef.current) {
        const rot3 = t * 18 + Math.sin(t * 0.75) * 30 + pointer.x * 15;
        const s3 = 1 + Math.sin(t * 0.85) * 0.06;
        innerRingRef.current.style.transform = `translate(${(pointer.x * 6).toFixed(1)}px, ${(
          pointer.y * 6
        ).toFixed(1)}px) rotate(${rot3.toFixed(2)}deg) scale(${s3.toFixed(3)})`;
      }

      // Core: gentle counter-parallax pulse
      if (coreRef.current) {
        const coreScale = 1 + Math.sin(t * 1.4) * 0.1;
        coreRef.current.style.transform = `translate(${(-pointer.x * 8).toFixed(1)}px, ${(
          -pointer.y * 8
        ).toFixed(1)}px) scale(${coreScale.toFixed(3)})`;
      }

      rafId = requestAnimationFrame(animate);
    };

    const start = () => {
      if (rafId === null) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(animate);
      }
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) {
          onScroll();
          start();
        } else if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      },
      { rootMargin: '100px 0px' }
    );

    io.observe(container);
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <div
      className={`${posClass} pointer-events-none select-none opacity-55 overflow-visible z-0 ${className}`}
      aria-hidden="true"
    >
      <div ref={containerRef} className="w-full h-full will-change-transform relative">
        {/* Soft Ambient Halo */}
        <div className="absolute inset-0 m-auto w-[320px] h-[320px] bg-violet-500/12 rounded-full blur-[100px]" />

        <svg
          className="w-full h-full overflow-visible"
          viewBox="0 0 500 500"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="orbitGradSoft1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ddd6fe" stopOpacity="0.65" />
              <stop offset="50%" stopColor="#a78bfa" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#f8fafc" stopOpacity="0.5" />
            </linearGradient>

            <linearGradient id="orbitGradSoft2" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#c4b5fd" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#7c3aed" stopOpacity="0.15" />
            </linearGradient>
          </defs>

          {/* Outer Orbit — Fluid Elliptical Ring */}
          <g ref={outerRingRef} style={{ transformOrigin: '250px 250px' }}>
            <ellipse
              cx="250"
              cy="250"
              rx="232"
              ry="210"
              stroke="url(#orbitGradSoft1)"
              strokeWidth="1.15"
              strokeDasharray="10 12"
            />
            <circle cx="250" cy="250" r="205" stroke="rgba(196, 181, 253, 0.14)" strokeWidth="1" />
            {/* Orbiting Satellite Nodes */}
            <circle cx="482" cy="250" r="3.5" fill="#ddd6fe" />
            <circle cx="18" cy="250" r="2.5" fill="#a78bfa" />
            <path d="M 135 65 A 220 220 0 0 1 250 30" stroke="#ddd6fe" strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
          </g>

          {/* Mid Orbit — Organic Asymmetric Arcs */}
          <g ref={midRingRef} style={{ transformOrigin: '250px 250px' }}>
            <ellipse
              cx="250"
              cy="250"
              rx="168"
              ry="184"
              stroke="url(#orbitGradSoft2)"
              strokeWidth="1.25"
              strokeDasharray="24 16"
            />
            {/* Soft curved diaphragm arcs instead of stiff straight polygons */}
            <path d="M 140 140 Q 250 95 360 140" stroke="rgba(221, 214, 254, 0.28)" strokeWidth="1.2" fill="none" />
            <path d="M 360 360 Q 250 405 140 360" stroke="rgba(221, 214, 254, 0.28)" strokeWidth="1.2" fill="none" />
            <circle cx="250" cy="66" r="3.5" fill="#f8fafc" />
            <circle cx="250" cy="434" r="3" fill="#c4b5fd" />
          </g>

          {/* Inner Orbit — Agile Precessing Ring */}
          <g ref={innerRingRef} style={{ transformOrigin: '250px 250px' }}>
            <ellipse
              cx="250"
              cy="250"
              rx="116"
              ry="104"
              stroke="#c4b5fd"
              strokeOpacity="0.45"
              strokeWidth="1"
              strokeDasharray="6 9"
            />
            <circle cx="366" cy="250" r="2.5" fill="#f8fafc" />
            <circle cx="134" cy="250" r="2" fill="#a78bfa" />
          </g>

          {/* Optical Core */}
          <g ref={coreRef} style={{ transformOrigin: '250px 250px' }}>
            <circle cx="250" cy="250" r="46" stroke="rgba(221, 214, 254, 0.35)" strokeWidth="1" />
            <circle cx="250" cy="250" r="12" fill="#a78bfa" fillOpacity="0.28" />
            <circle cx="250" cy="250" r="4" fill="#f8fafc" />
          </g>
        </svg>
      </div>
    </div>
  );
}
