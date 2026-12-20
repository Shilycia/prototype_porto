'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { usePathname } from 'next/navigation';
import Icon from './Icon';

export type KafkaExpression = 'wink' | 'boom' | 'wine' | 'phone' | 'angry';

interface Sparkle {
  id: number;
  x: number;
  y: number;
  color: string;
  size: number;
}

const EXPRESSIONS: Record<
  KafkaExpression,
  { label: string; src: string; icon: string; quotes: string[] }
> = {
  wink: {
    label: 'Listen...',
    src: '/kafka/kafka-sticker-02.png',
    icon: 'visibility',
    quotes: [
      'Listen... every frame holds a quiet story.',
      'Did you notice the lighting in that shot?',
      'Sudut pandang yang tepat mengubah segalanya~',
      'Patience makes the best composition.',
      'Coba klik salah satu karya untuk lihat detailnya.',
    ],
  },
  boom: {
    label: 'Boom~',
    src: '/kafka/kafka-sticker-03.png',
    icon: 'flare',
    quotes: [
      'Boom~ Visual impact locked!',
      'Karya yang kuat selalu meninggalkan kesan.',
      'Time for a little creative spark~',
      'Frame ini punya energi yang berbeda!',
    ],
  },
  wine: {
    label: 'Relax',
    src: '/kafka/kafka-sticker-01.png',
    icon: 'local_cafe',
    quotes: [
      'Santai sejenak sambil menikmati galeri visual~',
      'Good visuals deserve a slow moment.',
      'Seduh kopi dulu sebelum lanjut eksplorasi.',
      'Nikmati setiap detail tanpa terburu-buru.',
    ],
  },
  phone: {
    label: 'Calling',
    src: '/kafka/kafka-sticker-04.png',
    icon: 'call',
    quotes: [
      'Halo? Ada ide proyek visual baru?',
      'Kalau mau diskusi konsep, halaman Contact selalu terbuka~',
      'Brief siap dikirim kapan saja lewat WhatsApp atau Email.',
      'Sinyal aman. Ada yang ingin ditanyakan ke Nara?',
    ],
  },
  angry: {
    label: 'Teasing',
    src: '/kafka/kafka-sticker-ppg02.png',
    icon: 'sentiment_very_dissatisfied',
    quotes: [
      'Hei! Jangan asal angkat begitu dong~',
      'Pelan-pelan memindahkannya, ya!',
      'Kamu lagi ngetes gravitasi di layar ini?',
      'Taruh aku di tempat yang nyaman!',
    ],
  },
};

const ROUTE_QUOTES: Record<string, { exp: KafkaExpression; text: string }> = {
  '/': { exp: 'wink', text: 'Selamat datang! Coba jelajahi karya terbaru di bawah~' },
  '/works': { exp: 'boom', text: 'Tips: klik kategori di atas atau klik kartu untuk buka lightbox!' },
  '/about': { exp: 'wine', text: 'Mengenal lebih dekat proses & sudut pandang Nara.' },
  '/contact': { exp: 'phone', text: 'Mau kolaborasi? Gunakan Quick Brief Builder di halaman ini!' },
};

const DROP_QUOTES = [
  'Mendarat dengan mulus~',
  'Spot baru yang pas buat memantau layar.',
  'Nah, di sini lebih nyaman.',
  'Posisi strategis! Lanjutkan eksplorasimu.',
];

function playChime(freq = 523.25, type: OscillatorType = 'sine', duration = 0.2, muted = false) {
  if (muted) return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.45, ctx.currentTime + duration);

    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch {
    // Ignore if AudioContext is blocked
  }
}

export default function KafkaPuppet() {
  const pathname = usePathname();
  const [pos, setPos] = useState({ x: 120, y: 300 });
  const [isMounted, setIsMounted] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [dragTilt, setDragTilt] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(-1);
  const [isWalking, setIsWalking] = useState(false);
  const [walkEnabled, setWalkEnabled] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [isTricking, setIsTricking] = useState(false);
  const [expression, setExpression] = useState<KafkaExpression>('wink');
  const [dialogue, setDialogue] = useState<string | null>(null);
  const [showMenu, setShowMenu] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [bouncing, setBouncing] = useState(false);
  const [sparkles, setSparkles] = useState<Sparkle[]>([]);

  const puppetRef = useRef<HTMLDivElement>(null);
  const dialogueTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const aiTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const walkLoopRef = useRef<number | null>(null);
  const lastMouseXRef = useRef(0);
  const lastQuoteRef = useRef<string>('');
  const currentPosRef = useRef({ x: 120, y: 300 });
  const prevPathnameRef = useRef<string>('');

  useEffect(() => {
    currentPosRef.current = pos;
  }, [pos]);

  const say = useCallback((text: string, duration = 4500) => {
    lastQuoteRef.current = text;
    setDialogue(text);
    if (dialogueTimerRef.current) clearTimeout(dialogueTimerRef.current);
    dialogueTimerRef.current = setTimeout(() => {
      setDialogue(null);
    }, duration);
  }, []);

  const pickFreshQuote = useCallback((quotes: string[]) => {
    if (quotes.length <= 1) return quotes[0] || '';
    const candidates = quotes.filter((q) => q !== lastQuoteRef.current);
    return candidates[Math.floor(Math.random() * candidates.length)] || quotes[0];
  }, []);

  // Initial mount, restore preferences & clamp on window resize
  useEffect(() => {
    setIsMounted(true);
    try {
      if (localStorage.getItem('kafka_minimized') === 'true') setIsMinimized(true);
      if (localStorage.getItem('kafka_muted') === 'true') setIsMuted(true);
    } catch {
      // ignore storage errors
    }

    const initialX = Math.max(20, window.innerWidth - 160);
    const initialY = Math.max(80, window.innerHeight - 150);
    setPos({ x: initialX, y: initialY });
    currentPosRef.current = { x: initialX, y: initialY };

    const onResize = () => {
      const clampedX = Math.max(16, Math.min(window.innerWidth - 130, currentPosRef.current.x));
      const clampedY = Math.max(70, Math.min(window.innerHeight - 135, currentPosRef.current.y));
      currentPosRef.current = { x: clampedX, y: clampedY };
      setPos({ x: clampedX, y: clampedY });
    };

    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      window.removeEventListener('resize', onResize);
      if (dialogueTimerRef.current) clearTimeout(dialogueTimerRef.current);
    };
  }, []);

  // Context-aware greeting when navigating between pages
  useEffect(() => {
    if (!isMounted || isMinimized) return;
    if (prevPathnameRef.current === pathname) return;
    prevPathnameRef.current = pathname;

    const routeCue = ROUTE_QUOTES[pathname] || ROUTE_QUOTES['/'];
    setExpression(routeCue.exp);
    say(routeCue.text, 5000);
  }, [pathname, isMounted, isMinimized, say]);

  // Subtle head-turn glance toward cursor when idle
  useEffect(() => {
    if (!isMounted || isMinimized || isDragging || isWalking) return;

    const onPointerMove = (e: PointerEvent) => {
      const centerX = currentPosRef.current.x + 56;
      const centerY = currentPosRef.current.y + 56;
      const dist = Math.hypot(e.clientX - centerX, e.clientY - centerY);
      if (dist < 260 && Math.abs(e.clientX - centerX) > 24) {
        const nextDir: 1 | -1 = e.clientX > centerX ? 1 : -1;
        setDirection((prev) => (prev === nextDir ? prev : nextDir));
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, [isMounted, isMinimized, isDragging, isWalking]);

  const triggerSparkles = useCallback((originX: number, originY: number, count = 6) => {
    const colors = ['#ddd6fe', '#c4b5fd', '#f5d0fe', '#bae6fd'];
    const newSparkles: Sparkle[] = Array.from({ length: count }).map((_, i) => ({
      id: Date.now() + i + Math.random(),
      x: originX + (Math.random() * 52 - 26),
      y: originY + (Math.random() * 52 - 26),
      color: colors[Math.floor(Math.random() * colors.length)],
      size: Math.random() * 5 + 5,
    }));
    setSparkles((prev) => [...prev, ...newSparkles]);
    setTimeout(() => {
      setSparkles((prev) => prev.filter((s) => !newSparkles.some((ns) => ns.id === s.id)));
    }, 800);
  }, []);

  const selectExpression = useCallback(
    (exp: KafkaExpression) => {
      setExpression(exp);
      const quote = pickFreshQuote(EXPRESSIONS[exp].quotes);
      say(quote);
      playChime(659.25, 'sine', 0.22, isMuted);
      triggerSparkles(currentPosRef.current.x + 52, currentPosRef.current.y + 42);
    },
    [pickFreshQuote, say, isMuted, triggerSparkles]
  );

  // Playful spin & hop trick
  const triggerTrick = useCallback(() => {
    setIsTricking(true);
    setExpression('boom');
    setBouncing(true);
    triggerSparkles(currentPosRef.current.x + 52, currentPosRef.current.y + 42, 10);
    playChime(783.99, 'triangle', 0.28, isMuted);
    say('Ta-da~ Gimana komposisinya?', 3800);

    setTimeout(() => {
      setIsTricking(false);
      setBouncing(false);
    }, 650);
  }, [isMuted, say, triggerSparkles]);

  // ==================== DRAGGING LOGIC ====================
  const handlePointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('button')) return;

    e.preventDefault();
    setIsDragging(true);
    setIsWalking(false);
    setExpression('angry');
    say(pickFreshQuote(EXPRESSIONS.angry.quotes), 3000);
    playChime(440, 'triangle', 0.18, isMuted);

    const rect = puppetRef.current?.getBoundingClientRect();
    const offsetX = e.clientX - (rect?.left || pos.x);
    const offsetY = e.clientY - (rect?.top || pos.y);
    setDragOffset({ x: offsetX, y: offsetY });
    lastMouseXRef.current = e.clientX;

    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;

    const deltaX = e.clientX - lastMouseXRef.current;
    lastMouseXRef.current = e.clientX;

    const tilt = Math.max(-22, Math.min(22, deltaX * 1.4));
    setDragTilt(tilt);

    const newX = Math.max(10, Math.min(window.innerWidth - 120, e.clientX - dragOffset.x));
    const newY = Math.max(70, Math.min(window.innerHeight - 130, e.clientY - dragOffset.y));

    setPos({ x: newX, y: newY });
    currentPosRef.current = { x: newX, y: newY };
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!isDragging) return;
    setIsDragging(false);
    setDragTilt(0);

    setBouncing(true);
    setTimeout(() => setBouncing(false), 450);

    say(pickFreshQuote(DROP_QUOTES));
    playChime(587.33, 'sine', 0.2, isMuted);
    setExpression('wink');

    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  // ==================== AUTONOMOUS ROAMING AI ====================
  useEffect(() => {
    if (!isMounted || !walkEnabled || isDragging || isMinimized) {
      setIsWalking(false);
      return;
    }

    let isWalkingLocal = false;
    const walkSpeed = 0.75;
    let walkDir = direction;
    let lastFrameTime = performance.now();

    const startWalkLoop = () => {
      if (walkLoopRef.current !== null) return;
      lastFrameTime = performance.now();
      walkLoopRef.current = requestAnimationFrame(stepMove);
    };

    const stopWalkLoop = () => {
      if (walkLoopRef.current !== null) {
        cancelAnimationFrame(walkLoopRef.current);
        walkLoopRef.current = null;
      }
      setPos({ ...currentPosRef.current });
    };

    const stepMove = (now: number) => {
      walkLoopRef.current = null;
      if (!isWalkingLocal || isDragging || isMinimized || document.hidden) return;

      const dt = Math.min((now - lastFrameTime) / 1000, 0.1);
      lastFrameTime = now;

      const current = currentPosRef.current;
      let nextX = current.x + walkDir * walkSpeed * (dt * 60);

      const minX = 20;
      const maxX = window.innerWidth - 130;

      if (nextX >= maxX) {
        nextX = maxX;
        walkDir = -1;
        setDirection(-1);
      } else if (nextX <= minX) {
        nextX = minX;
        walkDir = 1;
        setDirection(1);
      }

      currentPosRef.current = { ...current, x: nextX };
      if (puppetRef.current) {
        puppetRef.current.style.transform = `translate3d(${nextX}px, ${current.y}px, 0px) rotate(0deg) scale(1, 1)`;
      }

      walkLoopRef.current = requestAnimationFrame(stepMove);
    };

    const runAiCycle = () => {
      const shouldWalk = Math.random() < 0.6;

      if (shouldWalk) {
        isWalkingLocal = true;
        setIsWalking(true);

        if (Math.random() < 0.45) {
          walkDir = (walkDir === 1 ? -1 : 1) as 1 | -1;
          setDirection(walkDir);
        }

        setExpression('wink');
        startWalkLoop();

        const walkDuration = Math.random() * 3500 + 2800;
        aiTimerRef.current = setTimeout(() => {
          isWalkingLocal = false;
          setIsWalking(false);
          stopWalkLoop();

          const roll = Math.random();
          if (roll < 0.4) {
            setExpression('wine');
            if (Math.random() < 0.35) say(pickFreshQuote(EXPRESSIONS.wine.quotes));
          } else if (roll < 0.7) {
            setExpression('wink');
            if (Math.random() < 0.3) say(pickFreshQuote(EXPRESSIONS.wink.quotes));
          } else if (roll < 0.88) {
            setExpression('boom');
            if (Math.random() < 0.35) say(pickFreshQuote(EXPRESSIONS.boom.quotes));
          } else {
            setExpression('phone');
          }

          const pauseDuration = Math.random() * 3500 + 3000;
          aiTimerRef.current = setTimeout(runAiCycle, pauseDuration);
        }, walkDuration);
      } else {
        isWalkingLocal = false;
        setIsWalking(false);
        stopWalkLoop();
        const pauseDuration = Math.random() * 3500 + 2500;
        aiTimerRef.current = setTimeout(runAiCycle, pauseDuration);
      }
    };

    aiTimerRef.current = setTimeout(runAiCycle, 2600);

    return () => {
      if (aiTimerRef.current) clearTimeout(aiTimerRef.current);
      if (walkLoopRef.current !== null) cancelAnimationFrame(walkLoopRef.current);
    };
  }, [isMounted, walkEnabled, isDragging, isMinimized, say, pickFreshQuote, direction]);

  const handlePuppetClick = () => {
    if (isDragging) return;
    const expKeys = (Object.keys(EXPRESSIONS) as KafkaExpression[]).filter((k) => k !== expression);
    const nextExp = expKeys[Math.floor(Math.random() * expKeys.length)] || 'wink';
    selectExpression(nextExp);
  };

  const toggleMinimize = (min: boolean) => {
    setIsMinimized(min);
    try {
      localStorage.setItem('kafka_minimized', String(min));
    } catch {
      // ignore
    }
  };

  const toggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    try {
      localStorage.setItem('kafka_muted', String(next));
    } catch {
      // ignore
    }
    say(next ? 'Mode senyap aktif.' : 'Efek suara diaktifkan~', 2500);
  };

  if (!isMounted) return null;

  if (isMinimized) {
    return (
      <div className="fixed bottom-5 right-5 z-50">
        <button
          type="button"
          onClick={() => {
            toggleMinimize(false);
            setExpression('boom');
            say('Aku kembali~');
            playChime(659.25, 'sine', 0.22, isMuted);
          }}
          className="group flex items-center gap-2.5 px-4 py-2 rounded-full bg-[#12111a]/90 border border-white/15 backdrop-blur-md shadow-lg hover:border-violet-300/40 transition-all duration-300 cursor-pointer"
          title="Tampilkan Maskot"
        >
          <span className="w-2 h-2 rounded-full bg-violet-300 animate-pulse" />
          <span className="text-xs font-medium text-zinc-200 group-hover:text-white transition-colors">
            Kafka
          </span>
          <Icon name="open_in_full" size={14} className="text-zinc-400 group-hover:text-violet-200" />
        </button>
      </div>
    );
  }

  return (
    <>
      {/* Delicate Silk Thread while Dragging */}
      {isDragging && (
        <svg
          className="fixed inset-0 w-full h-full pointer-events-none z-40"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d={`M ${pos.x + 55} 0 C ${pos.x + 55 + dragTilt * 1.4} ${pos.y * 0.4}, ${pos.x + 55} ${pos.y * 0.7}, ${pos.x + 55} ${pos.y + 16}`}
            fill="none"
            stroke="rgba(216, 180, 254, 0.65)"
            strokeWidth="1.75"
            strokeDasharray="4 4"
          />
          <circle cx={pos.x + 55} cy={6} r="3.5" fill="#ddd6fe" />
        </svg>
      )}

      {/* Main Draggable Puppet Container */}
      <div
        ref={puppetRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        style={{
          transform: `translate3d(${pos.x}px, ${pos.y}px, 0px) rotate(${dragTilt}deg) scale(${
            bouncing ? '1.12, 0.9' : '1, 1'
          })`,
          transition: isDragging
            ? 'transform 0.05s ease-out'
            : 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
          touchAction: 'none',
        }}
        className="fixed top-0 left-0 z-50 select-none cursor-grab active:cursor-grabbing"
      >
        {/* Speech Bubble — shifts up automatically if control menu is open */}
        {dialogue && (
          <div
            className={`absolute left-1/2 -translate-x-1/2 max-w-[230px] sm:max-w-[270px] animate-bubble-pop pointer-events-none transition-all duration-200 ${
              showMenu ? '-top-24' : '-top-14'
            }`}
          >
            <div className="relative px-3.5 py-2 rounded-2xl bg-[#13121c]/95 border border-white/12 backdrop-blur-md text-xs text-zinc-100 text-center leading-snug shadow-xl">
              <span>{dialogue}</span>
              <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rotate-45 bg-[#13121c] border-r border-b border-white/12" />
            </div>
          </div>
        )}

        {/* Emote & Action Control Pill */}
        <div
          className={`absolute -top-11 left-1/2 -translate-x-1/2 flex items-center gap-1 p-1 rounded-full bg-[#13121c]/95 border border-white/12 backdrop-blur-md shadow-xl transition-all duration-300 ${
            showMenu ? 'opacity-100 scale-100 pointer-events-auto' : 'opacity-0 scale-90 pointer-events-none'
          }`}
        >
          {(['wink', 'boom', 'wine', 'phone', 'angry'] as KafkaExpression[]).map((exp) => (
            <button
              key={exp}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                selectExpression(exp);
              }}
              title={EXPRESSIONS[exp].label}
              className={`w-7 h-7 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer ${
                expression === exp
                  ? 'bg-zinc-100 text-zinc-950 scale-105'
                  : 'text-zinc-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon name={EXPRESSIONS[exp].icon} size={14} />
            </button>
          ))}

          <span className="w-px h-4 bg-white/10 mx-0.5" />

          {/* Spin/Hop Trick */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              triggerTrick();
            }}
            title="Lakukan Trik"
            className="w-7 h-7 rounded-full flex items-center justify-center text-violet-200 hover:bg-white/10 transition-colors cursor-pointer"
          >
            <Icon name="auto_awesome" size={14} />
          </button>

          {/* Toggle Walk / Stay */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setWalkEnabled(!walkEnabled);
              say(walkEnabled ? 'Baik, aku diam di sini~' : 'Waktunya jalan-jalan lagi!');
              playChime(523.25, 'sine', 0.15, isMuted);
            }}
            title={walkEnabled ? 'Berhenti Berjalan' : 'Mulai Berjalan'}
            className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
              walkEnabled ? 'text-emerald-300 hover:bg-white/10' : 'text-amber-300 hover:bg-white/10'
            }`}
          >
            <Icon name={walkEnabled ? 'directions_walk' : 'front_hand'} size={14} />
          </button>

          {/* Mute Toggle */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleMute();
            }}
            title={isMuted ? 'Aktifkan Suara' : 'Bisukan Suara'}
            className="w-7 h-7 rounded-full flex items-center justify-center text-zinc-300 hover:bg-white/10 transition-colors cursor-pointer"
          >
            <Icon name={isMuted ? 'volume_off' : 'volume_up'} size={14} />
          </button>

          {/* Minimize */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleMinimize(true);
            }}
            title="Sembunyikan"
            className="w-7 h-7 rounded-full flex items-center justify-center text-zinc-400 hover:bg-red-500/20 hover:text-red-300 transition-colors cursor-pointer"
          >
            <Icon name="close" size={14} />
          </button>
        </div>

        {/* Character Sprite */}
        <div
          onClick={handlePuppetClick}
          onDoubleClick={(e) => {
            e.stopPropagation();
            triggerTrick();
          }}
          className="relative w-26 h-26 sm:w-28 sm:h-28 group flex items-center justify-center"
        >
          {/* Soft Ambient Halo */}
          <div
            className={`absolute inset-0 m-auto w-20 h-20 rounded-full bg-violet-500/20 blur-xl transition-all duration-300 pointer-events-none ${
              isDragging ? 'bg-violet-400/35 scale-125' : 'group-hover:bg-violet-400/30'
            }`}
          />

          <div
            style={{
              transform: `scaleX(${direction}) ${isTricking ? 'rotate(360deg) scale(1.12)' : ''}`,
              transformOrigin: 'center bottom',
              transition: isTricking ? 'transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)' : 'transform 0.25s ease',
            }}
            className={`w-full h-full flex items-center justify-center ${
              isDragging
                ? 'animate-puppet-dangle'
                : isWalking
                ? 'animate-puppet-waddle'
                : 'animate-float-slow'
            }`}
          >
            <img
              src={EXPRESSIONS[expression].src}
              alt="Kafka Interactive Mascot"
              className="w-full h-full object-contain pointer-events-none drop-shadow-[0_8px_18px_rgba(0,0,0,0.6)]"
              draggable={false}
            />
          </div>

          {/* Menu Toggle Button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setShowMenu(!showMenu);
            }}
            title="Kontrol Maskot"
            aria-label="Buka kontrol maskot"
            className="absolute -top-0.5 -right-0.5 w-6 h-6 rounded-full bg-[#13121c]/90 border border-white/15 text-zinc-300 hover:text-white flex items-center justify-center shadow-md opacity-75 hover:opacity-100 transition-all cursor-pointer"
          >
            <Icon name={showMenu ? 'expand_more' : 'tune'} size={13} />
          </button>

          {/* Sparkles */}
          {sparkles.map((sp) => (
            <div
              key={sp.id}
              style={{
                left: sp.x - pos.x,
                top: sp.y - pos.y,
                width: sp.size,
                height: sp.size,
                backgroundColor: sp.color,
                boxShadow: `0 0 8px ${sp.color}`,
              }}
              className="absolute rounded-full animate-ping pointer-events-none"
            />
          ))}
        </div>
      </div>
    </>
  );
}
