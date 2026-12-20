'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Icon from './Icon';

export default function Navbar() {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  // Prevent background scroll & close on Escape when mobile menu is open
  useEffect(() => {
    if (!isMobileMenuOpen) {
      document.body.style.overflow = '';
      return;
    }

    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isMobileMenuOpen]);

  const navLinks = [
    { href: '/', label: 'Home', icon: 'home' },
    { href: '/about', label: 'About', icon: 'person' },
    { href: '/works', label: 'Portofolio', icon: 'photo_library' },
    { href: '/contact', label: 'Contact', icon: 'mail' },
  ];

  return (
    <nav className="sticky top-0 z-40 w-full border-b border-white/[0.06] bg-[#07070b]/80 backdrop-blur-xl transition-all duration-300">
      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-full bg-violet-500/20 border border-violet-300/30 flex items-center justify-center group-hover:bg-violet-500/30 transition-all duration-300">
              <span className="text-violet-100 font-bold text-sm">N</span>
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-bold tracking-tight leading-none text-white">
                Nara
              </span>
              <span className="text-[11px] font-medium tracking-wide text-zinc-400 leading-tight mt-0.5">
                Visual Artist
              </span>
            </div>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-1 bg-white/[0.03] p-1 rounded-full border border-white/[0.07]">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative px-4 py-2 text-sm font-medium rounded-full transition-all duration-300 ${
                    isActive
                      ? 'text-zinc-950 bg-zinc-100 shadow-sm'
                      : 'text-zinc-400 hover:text-white hover:bg-white/[0.05]'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          {/* Desktop CTA */}
          <Link
            href="/contact"
            className="hidden md:inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-violet-500/15 hover:bg-violet-500/25 border border-violet-300/25 text-violet-100 text-sm font-semibold btn-glow transition-all duration-300 group"
          >
            <span>Say Hello</span>
            <Icon name="arrow_forward" size={16} className="transform group-hover:translate-x-1 transition-transform" />
          </Link>

          {/* Mobile Hamburger Button */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(true)}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            className="md:hidden relative p-2.5 rounded-xl bg-white/[0.05] border border-white/10 text-gray-300 hover:text-white hover:bg-white/10 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
            aria-label="Buka Menu"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="4" y1="7" x2="20" y2="7"></line>
              <line x1="4" y1="12" x2="20" y2="12"></line>
              <line x1="4" y1="17" x2="20" y2="17"></line>
            </svg>
          </button>
        </div>
      </div>

      {/* Backdrop Overlay for Slide-in Drawer */}
      <div
        className={`md:hidden fixed inset-0 bg-black/70 backdrop-blur-sm z-50 transition-opacity duration-300 ease-in-out ${
          isMobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setIsMobileMenuOpen(false)}
        aria-hidden="true"
      />

      {/* Right Slide-in Drawer Navigation */}
      <aside
        id="mobile-nav-drawer"
        className={`md:hidden fixed top-0 right-0 bottom-0 w-[84vw] max-w-[340px] bg-[#090712]/95 backdrop-blur-2xl border-l border-purple-500/25 shadow-[-20px_0_50px_rgba(0,0,0,0.9)] z-50 flex flex-col justify-between p-6 transition-transform duration-300 ease-out transform ${
          isMobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        aria-label="Mobile Navigation Drawer"
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between pb-5 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-fuchsia-600 flex items-center justify-center shadow-[0_0_15px_rgba(147,51,234,0.5)]">
              <span className="text-white font-black text-sm">N</span>
            </div>
            <div className="flex flex-col">
              <span className="text-base font-black text-white leading-tight">Nara</span>
              <span className="text-[9px] font-mono font-semibold text-purple-400 uppercase tracking-wider">Visual Artist</span>
            </div>
          </div>
          
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(false)}
            className="p-2 rounded-xl bg-white/[0.06] text-gray-400 hover:text-white hover:bg-white/10 border border-white/10 transition-colors"
            aria-label="Tutup Menu"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        {/* Drawer Nav Links */}
        <div className="flex flex-col gap-2.5 my-6 flex-1 overflow-y-auto">
          <span className="text-[10px] font-bold font-mono tracking-widest text-purple-400/80 uppercase px-2 mb-1">
            NAVIGASI MENU
          </span>
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center justify-between px-4 py-3.5 rounded-xl text-sm font-bold transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-purple-600/35 to-fuchsia-600/20 text-white border border-purple-500/40 shadow-[0_0_15px_rgba(147,51,234,0.25)]'
                    : 'text-gray-300 hover:text-white bg-white/[0.02] hover:bg-white/[0.06] border border-white/[0.04]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-purple-400 shadow-[0_0_8px_#c084fc]' : 'bg-gray-600'}`} />
                  <span>{link.label}</span>
                </div>
                <Icon
                  name="chevron_right"
                  size={16}
                  className={isActive ? 'text-purple-400' : 'text-gray-600'}
                />
              </Link>
            );
          })}
        </div>

        {/* Drawer Footer CTA */}
        <div className="pt-5 border-t border-white/10 flex flex-col gap-3">
          <Link
            href="/contact"
            onClick={() => setIsMobileMenuOpen(false)}
            className="w-full flex items-center justify-center gap-2 py-3.5 rounded-full bg-zinc-100 hover:bg-white text-zinc-950 text-sm font-bold transition-all"
          >
            <span>Say Hello</span>
            <Icon name="arrow_forward" size={16} />
          </Link>
          <p className="text-center text-[11px] text-zinc-400 font-mono">
            Nara Portfolio &bull; Creative Showcase
          </p>
        </div>
      </aside>
    </nav>
  );
}
