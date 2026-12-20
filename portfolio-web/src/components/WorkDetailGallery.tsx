'use client';

import { useState, useEffect, useRef } from 'react';
import Icon from './Icon';

interface WorkDetailGalleryProps {
  title: string;
  mediaUrls: string[];
}

function isVideoUrl(url: string): boolean {
  return /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(url);
}

export default function WorkDetailGallery({ title, mediaUrls }: WorkDetailGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);

  const currentUrl = mediaUrls[activeIndex] || '';
  const isVideo = currentUrl ? isVideoUrl(currentUrl) : false;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (mediaUrls.length <= 1) return;
      if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) => (prev - 1 + mediaUrls.length) % mediaUrls.length);
      } else if (e.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev + 1) % mediaUrls.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mediaUrls.length]);

  // Smooth audio fade-in when switching to a video slide
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !isVideo) return;

    video.volume = 0.05;
    video.muted = false;
    let rafId: number | null = null;
    const start = performance.now();

    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / 450);
      video.volume = 0.05 + 0.85 * (1 - Math.pow(1 - progress, 2));
      if (progress < 1) rafId = requestAnimationFrame(step);
    };

    video
      .play()
      .then(() => {
        rafId = requestAnimationFrame(step);
      })
      .catch(() => {
        video.muted = true;
      });

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [activeIndex, isVideo]);

  if (mediaUrls.length === 0) {
    return (
      <div className="aspect-[4/3] w-full rounded-[22px] bg-[#100f18] border border-white/[0.08] flex flex-col items-center justify-center text-zinc-500 gap-2">
        <Icon name="image_not_supported" size={44} className="opacity-60" />
        <span className="text-sm">Belum ada media terlampir</span>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Main Media Stage */}
      <div className="relative aspect-[4/3] w-full rounded-[22px] overflow-hidden bg-black border border-white/10 shadow-2xl flex items-center justify-center">
        {isVideo ? (
          <video
            ref={videoRef}
            key={currentUrl}
            src={currentUrl}
            controls
            autoPlay
            loop
            playsInline
            className="w-full h-full object-contain bg-black"
          />
        ) : (
          <img
            src={currentUrl}
            alt={`${title} - ${activeIndex + 1}`}
            className="w-full h-full object-contain bg-black"
          />
        )}

        {mediaUrls.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => setActiveIndex((prev) => (prev - 1 + mediaUrls.length) % mediaUrls.length)}
              className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/75 border border-white/15 text-white hover:bg-white/20 transition-colors flex items-center justify-center cursor-pointer"
              aria-label="Media sebelumnya"
            >
              <Icon name="chevron_left" size={22} />
            </button>
            <button
              type="button"
              onClick={() => setActiveIndex((prev) => (prev + 1) % mediaUrls.length)}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/75 border border-white/15 text-white hover:bg-white/20 transition-colors flex items-center justify-center cursor-pointer"
              aria-label="Media berikutnya"
            >
              <Icon name="chevron_right" size={22} />
            </button>
            <div className="absolute bottom-3 right-3 px-3 py-1 rounded-full bg-black/75 border border-white/15 text-xs font-mono text-zinc-200 pointer-events-none">
              {activeIndex + 1} / {mediaUrls.length}
            </div>
          </>
        )}
      </div>

      {/* Catalog Thumbnail Strip */}
      {mediaUrls.length > 1 && (
        <div className="flex gap-2.5 overflow-x-auto pb-1">
          {mediaUrls.map((url, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={`${url}-${idx}`}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`relative w-20 h-15 rounded-xl overflow-hidden border-2 transition-all shrink-0 cursor-pointer ${
                  active
                    ? 'border-violet-300 opacity-100 scale-[1.02]'
                    : 'border-white/10 opacity-60 hover:opacity-100'
                }`}
                aria-label={`Pilih media ${idx + 1}`}
              >
                {isVideoUrl(url) ? (
                  <div className="w-full h-full bg-zinc-900 flex items-center justify-center text-violet-300">
                    <Icon name="play_circle" size={22} />
                  </div>
                ) : (
                  <img src={url} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
