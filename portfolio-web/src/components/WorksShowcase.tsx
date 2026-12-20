'use client';

import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import Link from 'next/link';
import ParallaxCard from './ParallaxCard';
import ScrollReveal from './ScrollReveal';
import Icon from './Icon';
import { resolveMediaUrl } from '../lib/media';

export interface WorkItem {
  id: number | string;
  nama_karya: string;
  kategori?: string | null;
  deskripsi?: string | null;
  tanggal_pembuatan?: string | null;
  media_urls?: string[];
}

interface WorksShowcaseProps {
  works: WorkItem[];
  showFilters?: boolean;
  limit?: number;
  emptySubtitle?: string;
}

const DEFAULT_CATEGORIES = [
  'All Works',
  'Photography',
  'Cinematography',
  'Design',
  'Editorial',
  'Motion Graphics',
  'Architecture',
];

function isVideoUrl(url: string): boolean {
  return /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(url);
}

/**
 * Viewport-aware video preview:
 * - Auto-plays muted when entering viewport, pauses when leaving.
 * - Smoothly fades audio in on hover (0 -> 0.85) and fades out on leave.
 * - Gracefully handles browser autoplay-with-sound restrictions before first click.
 */
function WorkCardVideo({
  src,
  isHovered,
  modalOpen,
}: {
  src: string;
  isHovered: boolean;
  modalOpen: boolean;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const fadeRafRef = useRef<number | null>(null);
  const isInViewRef = useRef(false);
  const [audioStatus, setAudioStatus] = useState<'muted' | 'active' | 'blocked'>('muted');

  const cancelFade = useCallback(() => {
    if (fadeRafRef.current !== null) {
      cancelAnimationFrame(fadeRafRef.current);
      fadeRafRef.current = null;
    }
  }, []);

  const fadeVolumeTo = useCallback(
    (targetVolume: number, durationMs: number, onComplete?: () => void) => {
      const video = videoRef.current;
      if (!video) return;

      cancelFade();
      const startVolume = video.volume;
      const startTime = performance.now();

      const step = (now: number) => {
        const progress = Math.min(1, (now - startTime) / durationMs);
        // Smooth ease-out curve for natural volume ramp
        const eased = 1 - Math.pow(1 - progress, 2);
        video.volume = Math.max(0, Math.min(1, startVolume + (targetVolume - startVolume) * eased));

        if (progress < 1) {
          fadeRafRef.current = requestAnimationFrame(step);
        } else {
          fadeRafRef.current = null;
          if (onComplete) onComplete();
        }
      };

      fadeRafRef.current = requestAnimationFrame(step);
    },
    [cancelFade]
  );

  // Play silently when entering viewport, pause when leaving or when modal is open
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const syncPlayback = () => {
      if (isInViewRef.current && !modalOpen && !document.hidden) {
        video.play().catch(() => {
          // Ignore autoplay interruption
        });
      } else {
        video.pause();
      }
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        isInViewRef.current = entry.isIntersecting;
        syncPlayback();
      },
      { threshold: 0.25 }
    );

    io.observe(video);
    const onVisibility = () => syncPlayback();
    document.addEventListener('visibilitychange', onVisibility);
    syncPlayback();

    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      cancelFade();
    };
  }, [modalOpen, cancelFade]);

  // Smooth audio fade-in on hover, fade-out on mouse leave
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (isHovered && !modalOpen) {
      video.volume = 0.02;
      video.muted = false;

      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            setAudioStatus('active');
            fadeVolumeTo(0.85, 500);
          })
          .catch(() => {
            // Browser blocked unmuted playback before user interaction; keep silent playback running
            video.muted = true;
            video.volume = 0;
            setAudioStatus('blocked');
            video.play().catch(() => {});
          });
      } else {
        setAudioStatus('active');
        fadeVolumeTo(0.85, 500);
      }
    } else {
      if (!video.muted && video.volume > 0.01) {
        fadeVolumeTo(0, 320, () => {
          video.muted = true;
          setAudioStatus('muted');
        });
      } else {
        cancelFade();
        video.muted = true;
        video.volume = 0;
        setAudioStatus('muted');
      }
    }
  }, [isHovered, modalOpen, fadeVolumeTo, cancelFade]);

  return (
    <div className="relative w-full h-full">
      <video
        ref={videoRef}
        src={src}
        muted
        loop
        playsInline
        preload="metadata"
        className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-700 ease-out"
      />

      {/* Audio / Video status pill */}
      <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/70 border border-white/15 backdrop-blur-md text-[11px] font-medium text-zinc-100 pointer-events-none">
        <Icon
          name={audioStatus === 'active' ? 'volume_up' : 'volume_off'}
          size={13}
          className={audioStatus === 'active' ? 'text-violet-300 animate-pulse' : 'text-zinc-400'}
        />
        <span>
          {audioStatus === 'active'
            ? 'Audio On'
            : audioStatus === 'blocked'
            ? 'Klik untuk Audio'
            : 'Video'}
        </span>
      </div>
    </div>
  );
}

export default function WorksShowcase({
  works,
  showFilters = false,
  limit,
  emptySubtitle = 'Karya yang ditambahkan melalui admin API akan langsung muncul di sini.',
}: WorksShowcaseProps) {
  const [activeCategory, setActiveCategory] = useState<string>('All Works');
  const [selectedWork, setSelectedWork] = useState<WorkItem | null>(null);
  const [activeMediaIndex, setActiveMediaIndex] = useState<number>(0);
  const [hoveredWorkId, setHoveredWorkId] = useState<number | string | null>(null);
  const modalVideoRef = useRef<HTMLVideoElement>(null);

  const categories = useMemo(() => {
    const set = new Set<string>(DEFAULT_CATEGORIES);
    for (const w of works) {
      if (w.kategori && w.kategori.trim()) {
        set.add(w.kategori.trim());
      }
    }
    return Array.from(set);
  }, [works]);

  const filteredWorks = useMemo(() => {
    const base =
      activeCategory === 'All Works'
        ? works
        : works.filter(
            (w) => (w.kategori || 'Creative').toLowerCase() === activeCategory.toLowerCase()
          );
    return typeof limit === 'number' ? base.slice(0, limit) : base;
  }, [works, activeCategory, limit]);

  const openModal = useCallback((work: WorkItem) => {
    setSelectedWork(work);
    setActiveMediaIndex(0);
    setHoveredWorkId(null);
  }, []);

  const closeModal = useCallback(() => {
    setSelectedWork(null);
    setActiveMediaIndex(0);
  }, []);

  const selectedMediaUrls = useMemo(() => {
    if (!selectedWork?.media_urls) return [];
    return selectedWork.media_urls.map((u) => resolveMediaUrl(u)).filter(Boolean);
  }, [selectedWork]);

  const handlePrevMedia = useCallback(() => {
    if (selectedMediaUrls.length <= 1) return;
    setActiveMediaIndex((prev) => (prev - 1 + selectedMediaUrls.length) % selectedMediaUrls.length);
  }, [selectedMediaUrls.length]);

  const handleNextMedia = useCallback(() => {
    if (selectedMediaUrls.length <= 1) return;
    setActiveMediaIndex((prev) => (prev + 1) % selectedMediaUrls.length);
  }, [selectedMediaUrls.length]);

  // Smoothly fade in audio when inspecting a video in detail modal
  useEffect(() => {
    const modalVideo = modalVideoRef.current;
    if (!modalVideo || !selectedWork) return;

    modalVideo.volume = 0.05;
    modalVideo.muted = false;
    let rafId: number | null = null;
    const start = performance.now();

    const fadeModalAudio = (now: number) => {
      const progress = Math.min(1, (now - start) / 450);
      modalVideo.volume = 0.05 + 0.85 * (1 - Math.pow(1 - progress, 2));
      if (progress < 1) {
        rafId = requestAnimationFrame(fadeModalAudio);
      }
    };

    modalVideo
      .play()
      .then(() => {
        rafId = requestAnimationFrame(fadeModalAudio);
      })
      .catch(() => {
        modalVideo.muted = true;
      });

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [selectedWork, activeMediaIndex]);

  // Modal keyboard navigation & body scroll lock
  useEffect(() => {
    if (!selectedWork) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal();
      if (e.key === 'ArrowLeft') handlePrevMedia();
      if (e.key === 'ArrowRight') handleNextMedia();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedWork, closeModal, handlePrevMedia, handleNextMedia]);

  if (works.length === 0) {
    return (
      <ScrollReveal delay={100} direction="zoom">
        <div className="text-center py-24 px-6 text-zinc-400 border border-dashed border-purple-900/40 rounded-2xl bg-purple-950/10">
          <Icon name="photo_library" size={52} className="text-purple-400/70 mb-4 animate-float-slow block mx-auto" />
          <p className="text-lg font-semibold text-zinc-200">Belum ada karya yang diunggah.</p>
          <p className="text-sm text-zinc-400 mt-1.5 max-w-md mx-auto">{emptySubtitle}</p>
        </div>
      </ScrollReveal>
    );
  }

  return (
    <>
      {showFilters && (
        <div className="mb-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter kategori karya">
            {categories.map((cat) => {
              const isActive = activeCategory === cat;
              const count =
                cat === 'All Works'
                  ? works.length
                  : works.filter((w) => (w.kategori || 'Creative').toLowerCase() === cat.toLowerCase()).length;

              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(cat)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium tracking-wide transition-all duration-300 cursor-pointer ${
                    isActive
                      ? 'bg-zinc-100 text-zinc-950 shadow-sm'
                      : 'bg-white/[0.04] text-zinc-300 border border-white/10 hover:border-white/25 hover:text-white hover:bg-white/[0.08]'
                  }`}
                >
                  <span>{cat}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono ${
                      isActive ? 'bg-zinc-950/10 text-zinc-800' : 'bg-white/5 text-zinc-400'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <p className="text-xs font-mono text-zinc-400 shrink-0">
            Menampilkan <span className="text-white font-semibold">{filteredWorks.length}</span> dari {works.length} karya
          </p>
        </div>
      )}

      {filteredWorks.length === 0 ? (
        <div className="text-center py-20 px-6 border border-dashed border-purple-900/40 rounded-2xl bg-purple-950/10">
          <Icon name="filter_list_off" size={44} className="text-purple-400/70 mb-3 block mx-auto" />
          <p className="text-base font-semibold text-zinc-200">
            Belum ada karya pada kategori &ldquo;{activeCategory}&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => setActiveCategory('All Works')}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/[0.08] border border-white/15 text-zinc-100 text-xs font-semibold hover:bg-white/[0.15] transition-colors cursor-pointer"
          >
            Tampilkan Semua Karya
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {filteredWorks.map((work, i) => {
            const coverUrl = resolveMediaUrl(work.media_urls?.[0]);
            const mediaCount = work.media_urls?.length || 0;
            const isVideo = coverUrl ? isVideoUrl(coverUrl) : false;

            return (
              <ScrollReveal key={work.id} delay={Math.min(i * 70, 350)} direction="up">
                <ParallaxCard className="rounded-[22px] h-full">
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => openModal(work)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        openModal(work);
                      }
                    }}
                    onMouseEnter={() => isVideo && setHoveredWorkId(work.id)}
                    onMouseLeave={() => isVideo && setHoveredWorkId((prev) => (prev === work.id ? null : prev))}
                    className="glass-card rounded-[22px] overflow-hidden group h-full w-full text-left flex flex-col cursor-pointer"
                    aria-label={`Lihat detail proyek ${work.nama_karya}`}
                  >
                    {/* Image / Video Container */}
                    <div className="aspect-[4/3] w-full relative overflow-hidden bg-zinc-950">
                      {coverUrl ? (
                        isVideo ? (
                          <WorkCardVideo
                            src={coverUrl}
                            isHovered={hoveredWorkId === work.id}
                            modalOpen={!!selectedWork}
                          />
                        ) : (
                          <img
                            src={coverUrl}
                            alt={work.nama_karya}
                            loading="lazy"
                            decoding="async"
                            className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-700 ease-out"
                          />
                        )
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-purple-950/40 to-black text-zinc-500 text-sm gap-2">
                          <Icon name="image" size={28} className="opacity-50" />
                          <span>No Media</span>
                        </div>
                      )}

                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent opacity-55 group-hover:opacity-85 transition-opacity duration-300 pointer-events-none" />

                      {/* Media count indicator */}
                      {mediaCount > 1 && (
                        <div className="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/70 border border-white/15 backdrop-blur-md text-[11px] font-mono text-zinc-200 pointer-events-none">
                          <Icon name="collections" size={13} className="text-violet-300" />
                          <span>{mediaCount}</span>
                        </div>
                      )}

                      {/* Hover CTA */}
                      <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0 pointer-events-none">
                        <span className="inline-flex items-center gap-1.5 text-xs text-zinc-950 font-semibold bg-zinc-100/95 backdrop-blur-md px-3.5 py-1.5 rounded-full shadow-lg">
                          <span>Inspect Project</span>
                          <Icon name="open_in_full" size={13} />
                        </span>
                      </div>
                    </div>

                    {/* Card Content */}
                    <div className="p-6 flex-1 flex flex-col justify-between">
                      <div>
                        <span className="text-xs text-violet-300 font-semibold uppercase tracking-widest">
                          {work.kategori || 'Creative'}
                        </span>
                        <h3 className="text-xl font-bold mt-2 mb-2 text-white group-hover:text-violet-200 transition-colors">
                          {work.nama_karya}
                        </h3>
                        <p className="text-zinc-400 text-sm line-clamp-2 leading-relaxed">
                          {work.deskripsi || 'Visual production & creative direction showcase.'}
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs text-zinc-400">
                        <span className="inline-flex items-center gap-1.5">
                          <Icon name="calendar_today" size={14} className="text-violet-300/80" />
                          {work.tanggal_pembuatan
                            ? new Date(work.tanggal_pembuatan).toLocaleDateString('id-ID', {
                                year: 'numeric',
                                month: 'short',
                              })
                            : 'Karya Terbaru'}
                        </span>
                        <Link
                          href={`/works/${work.id}`}
                          onClick={(e) => e.stopPropagation()}
                          className="text-violet-300 hover:text-white font-semibold inline-flex items-center gap-1 transition-colors"
                        >
                          Buka Katalog <Icon name="arrow_forward" size={13} />
                        </Link>
                      </div>
                    </div>
                  </div>
                </ParallaxCard>
              </ScrollReveal>
            );
          })}
        </div>
      )}

      {/* ===================== PROJECT DETAIL LIGHTBOX MODAL ===================== */}
      {selectedWork && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-xl animate-fade-in"
          onClick={closeModal}
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-work-title"
        >
          <div
            className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#0e0d16] border border-white/15 shadow-[0_25px_70px_rgba(0,0,0,0.9)] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="sticky top-0 z-20 flex items-center justify-between gap-4 px-6 py-4 bg-[#0e0d16]/95 backdrop-blur-md border-b border-white/10">
              <div className="flex items-center gap-3 min-w-0">
                <span className="px-3 py-1 rounded-full bg-violet-500/15 border border-violet-300/30 text-violet-200 text-xs font-semibold uppercase tracking-wider shrink-0">
                  {selectedWork.kategori || 'Creative'}
                </span>
                <h2 id="modal-work-title" className="text-lg sm:text-xl font-bold text-white truncate">
                  {selectedWork.nama_karya}
                </h2>
              </div>

              <button
                type="button"
                onClick={closeModal}
                className="p-2 rounded-full bg-white/[0.06] text-zinc-300 hover:text-white hover:bg-white/15 border border-white/10 transition-colors cursor-pointer shrink-0"
                aria-label="Tutup detail proyek"
              >
                <Icon name="close" size={20} />
              </button>
            </div>

            {/* Modal Media Stage */}
            <div className="relative bg-black flex items-center justify-center min-h-[280px] sm:min-h-[440px] max-h-[65vh] overflow-hidden">
              {selectedMediaUrls.length > 0 ? (
                <>
                  {isVideoUrl(selectedMediaUrls[activeMediaIndex]) ? (
                    <video
                      ref={modalVideoRef}
                      key={selectedMediaUrls[activeMediaIndex]}
                      src={selectedMediaUrls[activeMediaIndex]}
                      controls
                      autoPlay
                      loop
                      playsInline
                      className="w-full max-h-[65vh] object-contain"
                    />
                  ) : (
                    <img
                      src={selectedMediaUrls[activeMediaIndex]}
                      alt={`${selectedWork.nama_karya} - ${activeMediaIndex + 1}`}
                      className="w-full max-h-[65vh] object-contain"
                    />
                  )}

                  {selectedMediaUrls.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={handlePrevMedia}
                        className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/75 border border-white/15 text-white hover:bg-white/20 transition-colors flex items-center justify-center cursor-pointer"
                        aria-label="Media sebelumnya"
                      >
                        <Icon name="chevron_left" size={22} />
                      </button>
                      <button
                        type="button"
                        onClick={handleNextMedia}
                        className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/75 border border-white/15 text-white hover:bg-white/20 transition-colors flex items-center justify-center cursor-pointer"
                        aria-label="Media berikutnya"
                      >
                        <Icon name="chevron_right" size={22} />
                      </button>
                      <div className="absolute bottom-3 right-3 px-3 py-1 rounded-full bg-black/75 border border-white/15 text-xs font-mono text-zinc-200">
                        {activeMediaIndex + 1} / {selectedMediaUrls.length}
                      </div>
                    </>
                  )}
                </>
              ) : (
                <div className="py-20 text-zinc-500 flex flex-col items-center gap-2">
                  <Icon name="image_not_supported" size={40} />
                  <span className="text-sm">Media belum tersedia</span>
                </div>
              )}
            </div>

            {/* Thumbnail Strip */}
            {selectedMediaUrls.length > 1 && (
              <div className="flex gap-2 px-6 py-3 bg-black/60 border-t border-white/5 overflow-x-auto">
                {selectedMediaUrls.map((url, idx) => (
                  <button
                    key={`${url}-${idx}`}
                    type="button"
                    onClick={() => setActiveMediaIndex(idx)}
                    className={`relative w-16 h-12 rounded-lg overflow-hidden border-2 transition-all shrink-0 cursor-pointer ${
                      idx === activeMediaIndex
                        ? 'border-violet-300 scale-105'
                        : 'border-white/10 opacity-60 hover:opacity-100'
                    }`}
                    aria-label={`Pilih media ${idx + 1}`}
                  >
                    {isVideoUrl(url) ? (
                      <div className="w-full h-full bg-zinc-900 flex items-center justify-center text-violet-300">
                        <Icon name="play_circle" size={18} />
                      </div>
                    ) : (
                      <img src={url} alt="" className="w-full h-full object-cover" />
                    )}
                  </button>
                ))}
              </div>
            )}

            {/* Modal Details & CTA */}
            <div className="p-6 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
              <div className="space-y-3 flex-1">
                <div className="flex items-center gap-2 text-xs text-zinc-400 font-mono">
                  <Icon name="calendar_today" size={14} className="text-violet-300" />
                  <span>
                    {selectedWork.tanggal_pembuatan
                      ? new Date(selectedWork.tanggal_pembuatan).toLocaleDateString('id-ID', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })
                      : 'Karya Terbaru'}
                  </span>
                </div>
                <p className="text-zinc-300 text-sm sm:text-base leading-relaxed whitespace-pre-line">
                  {selectedWork.deskripsi || 'Tidak ada deskripsi tambahan untuk proyek ini.'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link
                  href={`/works/${selectedWork.id}`}
                  onClick={closeModal}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-white/[0.07] hover:bg-white/[0.14] border border-white/15 text-zinc-100 text-sm font-medium"
                >
                  <span>Halaman Katalog</span>
                  <Icon name="open_in_new" size={15} />
                </Link>
                <Link
                  href={`/contact?project=${encodeURIComponent(selectedWork.nama_karya)}`}
                  onClick={closeModal}
                  className="btn-glow inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-zinc-100 hover:bg-white text-zinc-950 text-sm font-semibold"
                >
                  <span>Diskusikan Proyek</span>
                  <Icon name="arrow_forward" size={16} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
