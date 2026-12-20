'use client';

import { useState } from 'react';
import Icon from './Icon';

export default function ShareWorkButton() {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore if clipboard blocked
    }
  };

  return (
    <button
      type="button"
      onClick={handleShare}
      className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-zinc-100 text-sm font-medium transition-colors cursor-pointer"
    >
      <Icon name={copied ? 'check' : 'share'} size={17} className={copied ? 'text-emerald-300' : 'text-violet-300'} />
      <span>{copied ? 'Tautan Tersalin' : 'Bagikan'}</span>
    </button>
  );
}
