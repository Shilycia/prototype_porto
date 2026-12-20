'use client';

import { useState } from 'react';
import ParallaxCard from './ParallaxCard';
import ScrollReveal from './ScrollReveal';
import Icon from './Icon';

export interface ContactData {
  email: string;
  nomor_telepon: string;
  instagram: string;
  linkedin: string;
}

interface ContactInteractiveProps {
  contact: ContactData;
  initialProject?: string;
}

const BRIEF_CATEGORIES = [
  'Photography',
  'Videography / Film',
  'Editing & Color Grading',
  'Graphic Design',
  'Kolaborasi Lainnya',
];

function formatWaNumber(phone: string): string {
  const cleaned = phone.replace(/\D/g, '');
  return cleaned.startsWith('0') ? `62${cleaned.slice(1)}` : cleaned;
}

export default function ContactInteractive({ contact, initialProject = '' }: ContactInteractiveProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [senderName, setSenderName] = useState('');
  const [selectedService, setSelectedService] = useState(BRIEF_CATEGORIES[0]);
  const [briefNotes, setBriefNotes] = useState(
    initialProject ? `Tertarik proyek serupa dengan karya: "${initialProject}"` : ''
  );

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const channels = [
    {
      key: 'email',
      label: 'Email Langsung',
      iconName: 'mail',
      value: contact.email,
      copyValue: contact.email,
      href: `mailto:${contact.email}`,
      actionLabel: 'Kirim Email',
      desc: 'Untuk proposal, penawaran proyek, atau briefing resmi.',
    },
    {
      key: 'nomor_telepon',
      label: 'WhatsApp / Telepon',
      iconName: 'chat',
      value: contact.nomor_telepon,
      copyValue: contact.nomor_telepon,
      href: `https://wa.me/${formatWaNumber(contact.nomor_telepon)}`,
      actionLabel: 'Chat WhatsApp',
      desc: 'Respon cepat untuk pertanyaan langsung dan konsultasi.',
    },
    {
      key: 'instagram',
      label: 'Instagram',
      iconName: 'photo_camera',
      value: contact.instagram,
      copyValue: contact.instagram,
      href: contact.instagram.startsWith('http')
        ? contact.instagram
        : 'https://www.instagram.com/nararchv?obrf=MXV0YWNuNWs1M2ozbg==',
      actionLabel: 'Buka Instagram',
      desc: 'Galeri karya harian dan cuplikan balik layar (behind the scene).',
    },
    {
      key: 'linkedin',
      label: 'LinkedIn Profesional',
      iconName: 'badge',
      value: 'Nadya Khiara Purnomo',
      copyValue: contact.linkedin,
      href: contact.linkedin.startsWith('http')
        ? contact.linkedin
        : 'https://www.linkedin.com/in/nadya-khiara-purnomo-51997a379?utm_source=share_via&utm_content=profile&utm_medium=member_android',
      actionLabel: 'Lihat Profil',
      desc: 'Jejaring profesional dan riwayat kolaborasi korporat.',
    },
  ];

  const composedMessage = `Halo Nara! Saya ${senderName.trim() || '[Nama Anda]'}.\nSaya tertarik berdiskusi untuk proyek *${selectedService}*.\n\nDetail singkat:\n${briefNotes.trim() || 'Ingin konsultasi konsep, jadwal, dan estimasi produksi.'}`;
  const waHref = `https://wa.me/${formatWaNumber(contact.nomor_telepon)}?text=${encodeURIComponent(composedMessage)}`;
  const mailHref = `mailto:${contact.email}?subject=${encodeURIComponent(`[Project Inquiry] ${selectedService} - ${senderName.trim() || 'Calon Klien'}`)}&body=${encodeURIComponent(composedMessage.replace(/\*/g, ''))}`;

  return (
    <div className="space-y-16">
      {/* Contact Channels Grid with One-Click Copy */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {channels.map((item, i) => {
          const isCopied = copiedKey === item.key;
          return (
            <ScrollReveal key={item.key} delay={i * 70} direction="up">
              <ParallaxCard className="rounded-2xl h-full">
                <div className="glass-card rounded-2xl p-7 group flex flex-col justify-between h-full">
                  <div>
                    <div className="flex items-start justify-between gap-4 mb-5">
                      <div className="w-12 h-12 rounded-xl bg-purple-900/35 border border-purple-700/40 flex items-center justify-center text-purple-300 group-hover:scale-105 transition-transform duration-300">
                        <Icon name={item.iconName} size={24} />
                      </div>

                      <button
                        type="button"
                        onClick={() => handleCopy(item.key, item.copyValue)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono border transition-all cursor-pointer ${
                          isCopied
                            ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                            : 'bg-white/[0.04] border-white/10 text-zinc-300 hover:border-purple-400/40 hover:text-white'
                        }`}
                        aria-label={`Salin ${item.label}`}
                      >
                        <Icon name={isCopied ? 'check' : 'content_copy'} size={14} />
                        <span>{isCopied ? 'Tersalin' : 'Salin'}</span>
                      </button>
                    </div>

                    <p className="text-xs text-zinc-400 font-bold uppercase tracking-widest mb-1.5">
                      {item.label}
                    </p>
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noreferrer"
                      className="text-white text-base sm:text-lg font-bold hover:text-purple-300 transition-colors break-all block mb-2"
                    >
                      {item.value}
                    </a>
                  </div>

                  <div className="mt-4 pt-3.5 border-t border-white/[0.07] flex items-center justify-between gap-3">
                    <p className="text-zinc-400 text-xs leading-relaxed">{item.desc}</p>
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-purple-300 hover:text-purple-200 shrink-0"
                    >
                      <span>{item.actionLabel}</span>
                      <Icon name="north_east" size={14} />
                    </a>
                  </div>
                </div>
              </ParallaxCard>
            </ScrollReveal>
          );
        })}
      </div>

      {/* Interactive Quick Project Brief Builder */}
      <ScrollReveal delay={150} direction="up">
        <div className="glass-card rounded-2xl p-7 sm:p-10 border border-purple-500/25">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-mono uppercase tracking-widest text-purple-300">
                Quick Brief Builder
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-white mt-1.5">
                Siapkan Pesan Proyek Secara Instan
              </h2>
              <p className="text-zinc-400 text-sm mt-1.5">
                Pilih kebutuhan Anda, tulis ringkasan singkat, lalu kirim langsung via WhatsApp atau Email.
              </p>
            </div>
          </div>

          <div className="space-y-6">
            {/* Service Category Selector */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300 mb-3">
                Bidang Kolaborasi
              </label>
              <div className="flex flex-wrap gap-2">
                {BRIEF_CATEGORIES.map((cat) => {
                  const active = selectedService === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedService(cat)}
                      className={`px-4 py-2 rounded-full text-xs font-medium transition-all cursor-pointer ${
                        active
                          ? 'bg-zinc-100 text-zinc-950 shadow-sm'
                          : 'bg-white/[0.04] text-zinc-300 border border-white/10 hover:border-white/25 hover:text-white'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div>
                <label htmlFor="brief-name" className="block text-xs font-bold uppercase tracking-wider text-zinc-300 mb-2">
                  Nama / Brand
                </label>
                <input
                  id="brief-name"
                  type="text"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Contoh: Studio X / Raka"
                  className="w-full px-4 py-3 rounded-xl bg-black/60 border border-white/10 text-white placeholder:text-zinc-500 text-sm focus:border-purple-400 focus:outline-none transition-colors"
                />
              </div>

              <div className="md:col-span-2">
                <label htmlFor="brief-notes" className="block text-xs font-bold uppercase tracking-wider text-zinc-300 mb-2">
                  Ringkasan Ide / Jadwal
                </label>
                <input
                  id="brief-notes"
                  type="text"
                  value={briefNotes}
                  onChange={(e) => setBriefNotes(e.target.value)}
                  placeholder="Contoh: Dokumentasi lookbook brand bulan depan di Jakarta..."
                  className="w-full px-4 py-3 rounded-xl bg-black/60 border border-white/10 text-white placeholder:text-zinc-500 text-sm focus:border-purple-400 focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
              <a
                href={waHref}
                target="_blank"
                rel="noreferrer"
                className="btn-glow inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-sm"
              >
                <Icon name="chat" size={18} />
                <span>Kirim via WhatsApp</span>
              </a>
              <a
                href={mailHref}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 hover:border-white/30 text-zinc-100 font-medium text-sm transition-colors"
              >
                <Icon name="mail" size={18} className="text-violet-300" />
                <span>Buka Draft Email</span>
              </a>
            </div>
          </div>
        </div>
      </ScrollReveal>
    </div>
  );
}
