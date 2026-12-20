'use client';

import { useEffect, useRef, useState } from 'react';

export default function MouseEffect() {
  const [mounted, setMounted] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isClicking, setIsClicking] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  // Positions
  const mousePos = useRef({ x: -200, y: -200 });
  const flashlightPos = useRef({ x: -500, y: -500 });
  const lensRingPos = useRef({ x: -500, y: -500 });

  // DOM Refs
  const cursorRef = useRef<HTMLDivElement>(null);
  const flashlightRef = useRef<HTMLDivElement>(null);
  const lensRingsRef = useRef<HTMLDivElement>(null);
  const isVisibleRef = useRef(false);
  const isHoveredRef = useRef(false);

  useEffect(() => {
    // Only activate on devices with a fine pointer (mouse/trackpad) and when motion is not reduced
    if (!window.matchMedia('(pointer: fine)').matches) return;
    setMounted(true);
    document.body.classList.add('custom-cursor-active');

    let animId: number | null = null;

    const render = () => {
      animId = null;
      if (!isVisibleRef.current || document.hidden) return;

      const dxBeam = mousePos.current.x - flashlightPos.current.x;
      const dyBeam = mousePos.current.y - flashlightPos.current.y;
      flashlightPos.current.x += dxBeam * 0.14;
      flashlightPos.current.y += dyBeam * 0.14;

      if (flashlightRef.current) {
        flashlightRef.current.style.transform = `translate3d(${flashlightPos.current.x.toFixed(1)}px, ${flashlightPos.current.y.toFixed(1)}px, 0)`;
      }

      const dxRing = mousePos.current.x - lensRingPos.current.x;
      const dyRing = mousePos.current.y - lensRingPos.current.y;
      lensRingPos.current.x += dxRing * 0.18;
      lensRingPos.current.y += dyRing * 0.18;

      if (lensRingsRef.current) {
        lensRingsRef.current.style.transform = `translate3d(${lensRingPos.current.x.toFixed(1)}px, ${lensRingPos.current.y.toFixed(1)}px, 0)`;
      }

      // Auto-stop rAF loop once inertia settles to save CPU/battery when mouse is idle
      if (
        Math.abs(dxBeam) > 0.25 ||
        Math.abs(dyBeam) > 0.25 ||
        Math.abs(dxRing) > 0.25 ||
        Math.abs(dyRing) > 0.25
      ) {
        animId = requestAnimationFrame(render);
      }
    };

    const scheduleRender = () => {
      if (animId === null && isVisibleRef.current && !document.hidden) {
        animId = requestAnimationFrame(render);
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      mousePos.current = { x: e.clientX, y: e.clientY };
      if (!isVisibleRef.current) {
        isVisibleRef.current = true;
        setIsVisible(true);
      }

      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      }

      const target = e.target as HTMLElement | null;
      if (target) {
        const nextHovered = !!target.closest(
          'a, button, input, textarea, select, [role="button"], .glass-card, .btn-glow, summary'
        );
        if (nextHovered !== isHoveredRef.current) {
          isHoveredRef.current = nextHovered;
          setIsHovered(nextHovered);
        }
      }

      scheduleRender();
    };

    const onMouseDown = () => setIsClicking(true);
    const onMouseUp = () => setIsClicking(false);
    const onMouseLeave = () => {
      isVisibleRef.current = false;
      setIsVisible(false);
    };
    const onMouseEnter = () => {
      isVisibleRef.current = true;
      setIsVisible(true);
      scheduleRender();
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mousedown', onMouseDown, { passive: true });
    window.addEventListener('mouseup', onMouseUp, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);
    document.addEventListener('mouseenter', onMouseEnter);

    return () => {
      if (animId !== null) cancelAnimationFrame(animId);
      document.body.classList.remove('custom-cursor-active');
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      document.removeEventListener('mouseleave', onMouseLeave);
      document.removeEventListener('mouseenter', onMouseEnter);
    };
  }, []);

  if (!mounted) return null;

  return (
    <>
      {/* ============================================================ */}
      {/* 1. SENTER / FLASHLIGHT TORCH BEAM (Ambient Illumination)       */}
      {/* ============================================================ */}
      <div
        ref={flashlightRef}
        className="fixed top-0 left-0 w-[600px] h-[600px] -ml-[300px] -mt-[300px] rounded-full pointer-events-none z-10 transition-opacity duration-300 ease-out"
        style={{
          opacity: isVisible ? (isClicking ? 0.45 : isHovered ? 0.35 : 0.28) : 0,
          background:
            'radial-gradient(circle 300px at center, rgba(232, 121, 249, 0.4) 0%, rgba(168, 85, 247, 0.28) 22%, rgba(126, 34, 206, 0.16) 45%, rgba(56, 189, 248, 0.06) 65%, transparent 80%)',
          willChange: 'transform',
        }}
        aria-hidden="true"
      >
        {/* Hotspot: Inti Cahaya Lampu Senter */}
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full pointer-events-none transition-all duration-200"
          style={{
            width: isHovered ? '160px' : '110px',
            height: isHovered ? '160px' : '110px',
            background:
              'radial-gradient(circle, rgba(255, 255, 255, 0.6) 0%, rgba(216, 180, 254, 0.4) 40%, transparent 75%)',
            filter: 'blur(10px)',
          }}
        />
      </div>

      {/* ============================================================ */}
      {/* 2. SENTER LENS RINGS (Optik Refleksi Lensa Senter)             */}
      {/* ============================================================ */}
      <div
        ref={lensRingsRef}
        className="fixed top-0 left-0 w-[240px] h-[240px] -ml-[120px] -mt-[120px] rounded-full pointer-events-none z-10 transition-opacity duration-300 ease-out flex items-center justify-center"
        style={{
          opacity: isVisible ? (isHovered ? 0.35 : 0.18) : 0,
          willChange: 'transform',
        }}
        aria-hidden="true"
      >
        {/* Outer Lens Halo */}
        <div
          className="w-full h-full rounded-full border border-purple-400/30 transition-all duration-300"
          style={{
            transform: isHovered ? 'scale(1.15)' : 'scale(1)',
            boxShadow: '0 0 20px rgba(168, 85, 247, 0.15)',
          }}
        />
        {/* Inner Lens Halo */}
        <div
          className="absolute w-[120px] h-[120px] rounded-full border border-cyan-400/20 transition-all duration-300"
          style={{
            transform: isHovered ? 'scale(1.2)' : 'scale(1)',
          }}
        />
      </div>

      {/* ============================================================ */}
      {/* 3. THEMED CYBER CURSOR (Menggantikan Kursor Default Windows)   */}
      {/* ============================================================ */}
      <div
        ref={cursorRef}
        className="fixed top-0 left-0 pointer-events-none z-[9999] transition-opacity duration-200"
        style={{
          opacity: isVisible ? 1 : 0,
          willChange: 'transform',
        }}
        aria-hidden="true"
      >
        {/* Main Reticle Container centered at (0,0) */}
        <div
          className="relative flex items-center justify-center transition-all duration-300 ease-out"
          style={{
            width: isHovered ? '46px' : isClicking ? '22px' : '32px',
            height: isHovered ? '46px' : isClicking ? '22px' : '32px',
            marginLeft: isHovered ? '-23px' : isClicking ? '-11px' : '-16px',
            marginTop: isHovered ? '-23px' : isClicking ? '-11px' : '-16px',
            transform: isHovered ? 'rotate(45deg)' : 'rotate(0deg)',
          }}
        >
          {/* Corner 1: Top-Left */}
          <span
            className="absolute top-0 left-0 w-2.5 h-2.5 border-t-2 border-l-2 transition-colors duration-200"
            style={{
              borderColor: isHovered ? '#38bdf8' : '#c084fc',
              boxShadow: isHovered ? '-1px -1px 8px #38bdf8' : '-1px -1px 6px rgba(192, 132, 252, 0.6)',
            }}
          />

          {/* Corner 2: Top-Right */}
          <span
            className="absolute top-0 right-0 w-2.5 h-2.5 border-t-2 border-r-2 transition-colors duration-200"
            style={{
              borderColor: isHovered ? '#f472b6' : '#c084fc',
              boxShadow: isHovered ? '1px -1px 8px #f472b6' : '1px -1px 6px rgba(192, 132, 252, 0.6)',
            }}
          />

          {/* Corner 3: Bottom-Left */}
          <span
            className="absolute bottom-0 left-0 w-2.5 h-2.5 border-b-2 border-l-2 transition-colors duration-200"
            style={{
              borderColor: isHovered ? '#f472b6' : '#c084fc',
              boxShadow: isHovered ? '-1px 1px 8px #f472b6' : '-1px 1px 6px rgba(192, 132, 252, 0.6)',
            }}
          />

          {/* Corner 4: Bottom-Right */}
          <span
            className="absolute bottom-0 right-0 w-2.5 h-2.5 border-b-2 border-r-2 transition-colors duration-200"
            style={{
              borderColor: isHovered ? '#38bdf8' : '#c084fc',
              boxShadow: isHovered ? '1px 1px 8px #38bdf8' : '1px 1px 6px rgba(192, 132, 252, 0.6)',
            }}
          />

          {/* Center Glowing Cyber Core */}
          <div
            className="w-2 h-2 rounded-full transition-all duration-200"
            style={{
              backgroundColor: isHovered ? '#ffffff' : '#e879f9',
              boxShadow: isHovered
                ? '0 0 10px #fff, 0 0 20px #38bdf8'
                : '0 0 8px #e879f9, 0 0 16px #9333ea',
              transform: isClicking ? 'scale(1.8)' : isHovered ? 'scale(1.3)' : 'scale(1)',
            }}
          />
        </div>
      </div>
    </>
  );
}
