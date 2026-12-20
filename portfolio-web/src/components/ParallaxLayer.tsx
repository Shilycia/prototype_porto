'use client';

import { useEffect, useRef, ReactNode } from 'react';

interface ParallaxLayerProps {
  children: ReactNode;
  speed?: number; // vertical scroll parallax factor (e.g. -0.12 to 0.15)
  mouseDepth?: number; // horizontal/vertical pointer parallax px (e.g. 8 to 24)
  className?: string;
}

export default function ParallaxLayer({
  children,
  speed = 0.08,
  mouseDepth = 0,
  className = '',
}: ParallaxLayerProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let isVisible = false;
    let rafId: number | null = null;
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    let currentY = 0;

    const update = () => {
      rafId = null;
      if (!isVisible || document.hidden) return;

      const rect = el.getBoundingClientRect();
      const viewportCenter = window.innerHeight * 0.5;
      const elCenter = rect.top + rect.height * 0.5;
      const offsetFromCenter = elCenter - viewportCenter;

      const targetY = Math.max(-90, Math.min(90, offsetFromCenter * speed));
      currentY += (targetY - currentY) * 0.14;

      pointer.x += (pointer.tx - pointer.x) * 0.1;
      pointer.y += (pointer.ty - pointer.y) * 0.1;

      el.style.transform = `translate3d(${(pointer.x * mouseDepth).toFixed(2)}px, ${(
        currentY +
        pointer.y * mouseDepth
      ).toFixed(2)}px, 0)`;

      const settled =
        Math.abs(targetY - currentY) < 0.15 &&
        Math.abs(pointer.tx - pointer.x) < 0.01 &&
        Math.abs(pointer.ty - pointer.y) < 0.01;

      if (!settled) {
        rafId = requestAnimationFrame(update);
      }
    };

    const schedule = () => {
      if (rafId === null && isVisible && !document.hidden) {
        rafId = requestAnimationFrame(update);
      }
    };

    const onScroll = () => schedule();
    const onMouseMove = (e: MouseEvent) => {
      if (mouseDepth === 0) return;
      pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2;
      schedule();
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) schedule();
        else if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      },
      { rootMargin: '120px 0px' }
    );

    io.observe(el);
    window.addEventListener('scroll', onScroll, { passive: true });
    if (mouseDepth !== 0) {
      window.addEventListener('mousemove', onMouseMove, { passive: true });
    }

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('mousemove', onMouseMove);
    };
  }, [speed, mouseDepth]);

  return (
    <div ref={ref} className={`will-change-transform ${className}`}>
      {children}
    </div>
  );
}
