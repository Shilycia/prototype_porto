import Link from 'next/link';
import ScrollReveal from '../../components/ScrollReveal';
import CyberAperture from '../../components/CyberAperture';
import ParallaxLayer from '../../components/ParallaxLayer';
import SectionDivider from '../../components/SectionDivider';
import Icon from '../../components/Icon';
import Nebula from '../../components/Nebula';
import { resolveMediaUrl } from '../../lib/media';
import { getPublicCollection } from '../../lib/api';

export const revalidate = 60;

type Profile = { foto_profile?: string | null; nama?: string | null; deskripsi_diri?: string | null };
type Experience = { id: number; nama_pengalaman: string; deskripsi: string; tanggal_mulai: string; tanggal_selesai?: string | null };
type Certificate = { id: number; nama_sertifikat: string; file_url: string; tanggal?: string | null; penerbit?: string | null };

const SKILL_DOMAINS = [
  {
    category: 'Photography',
    icon: 'photo_camera',
    skills: ['Photo Composition', 'Lighting', 'Photo Editing'],
  },
  {
    category: 'Videography',
    icon: 'movie',
    skills: ['Camera Operation', 'Shot Composition', 'Video Production'],
  },
  {
    category: 'Editing',
    icon: 'content_cut',
    skills: ['Video Editing', 'Graphic Design', 'Color Grading'],
  },
  {
    category: 'Software',
    icon: 'terminal',
    skills: ['Adobe Premiere Pro', 'Lightroom', 'Photoshop', 'Canva', 'CapCut'],
  },
];

export default async function AboutPage() {
  const [profiles, experiences, certificates] = await Promise.all([
    getPublicCollection<Profile>('/profile'),
    getPublicCollection<Experience>('/experience'),
    getPublicCollection<Certificate>('/certificates'),
  ]);
  const profile = profiles.length > 0 ? profiles[0] : null;
  const resolvedPhoto = resolveMediaUrl(profile?.foto_profile);
  const profilePhoto = resolvedPhoto && !resolvedPhoto.includes('unsplash')
    ? resolvedPhoto
    : '/profile-transparent.png';

  return (
    <div className="min-h-screen bg-black text-white" style={{ fontFamily: 'var(--font-outfit), Outfit, sans-serif' }}>

      {/* ===================== SECTION 1: HERO PROFILE ===================== */}
      <div className="relative py-24 sm:py-28 px-6 overflow-hidden bg-[#0a0910]">
        <Nebula variant="fuchsia" size="lg" position="top-right" direction="normal" intensity="subtle" />

        <div className="max-w-7xl mx-auto relative z-10 flex flex-col md:flex-row items-center gap-12 lg:gap-20">
          {/* Avatar & Morphing Cyber Orbit on the Left */}
          <ParallaxLayer speed={-0.06} mouseDepth={12}>
            <ScrollReveal delay={100} direction="zoom">
            <div className="flex-shrink-0 relative flex items-center justify-center w-72 h-72 sm:w-80 sm:h-80 md:w-96 md:h-96">
              {/* Thematic Spiral Hologram (Positioned directly behind portrait on the left) */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none">
                <CyberAperture position="center" className="opacity-75" />
              </div>

              {/* Ambient Head Halo Glow */}
              <div className="absolute w-52 h-52 sm:w-64 sm:h-64 rounded-full bg-purple-600/30 blur-[70px] pointer-events-none" />

              {/* Clean Cutout Photo (WITHOUT background or box) */}
              <div className="relative z-10 w-60 sm:w-72 md:w-80 flex items-center justify-center group">
                <img
                  src={profilePhoto}
                  alt={profile?.nama || 'Nadya Khiara Purnomo'}
                  decoding="async"
                  className="w-full h-auto max-h-[350px] sm:max-h-[400px] object-contain select-none pointer-events-none drop-shadow-[0_15px_40px_rgba(168,85,247,0.4)] group-hover:scale-105 transition-transform duration-500"
                  style={{
                    maskImage: 'linear-gradient(to bottom, black 80%, transparent 100%)',
                    WebkitMaskImage: 'linear-gradient(to bottom, black 80%, transparent 100%)',
                  }}
                />

                {/* Minimalist Techno Targeting Brackets & Telemetry */}
                <div className="absolute -inset-1 pointer-events-none">
                  <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-purple-400/80" />
                  <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-purple-400/80" />
                  <div className="absolute bottom-6 left-2 w-4 h-4 border-b-2 border-l-2 border-purple-400/80" />
                  <div className="absolute bottom-6 right-2 w-4 h-4 border-b-2 border-r-2 border-purple-400/80" />

                  {/* Techno Telemetry HUD Badge */}
                  <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 px-3.5 py-1 rounded-full bg-black/85 border border-purple-500/50 backdrop-blur-md text-[10px] font-mono text-purple-300 flex items-center gap-1.5 shadow-[0_0_20px_rgba(147,51,234,0.35)] whitespace-nowrap">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                    <span>OPTICAL CORE // LOCKED</span>
                  </div>
                </div>
              </div>
            </div>
          </ScrollReveal>
          </ParallaxLayer>

          {/* Bio & Intro */}
          <div className="flex-1 text-center md:text-left">
            <ScrollReveal delay={150} direction="up">
              <p className="text-violet-300 font-medium text-xs tracking-[0.18em] uppercase mb-4">
                Director Profile
              </p>
            </ScrollReveal>

            <ScrollReveal delay={250} direction="up">
              <h1 className="text-4xl sm:text-6xl font-black tracking-tight mb-4 text-white">
                {profile?.nama || 'Nadya Khiara Purnomo'}
              </h1>
            </ScrollReveal>

            <ScrollReveal delay={350} direction="up">
              <p className="text-gray-300 text-lg leading-relaxed max-w-2xl mb-6">
                {profile?.deskripsi_diri || 'Saya memiliki hobi dalam fotografi, videografi dan menghabiskan cukup banyak waktu di depan layar untuk editing.'}
              </p>
            </ScrollReveal>

            <ScrollReveal delay={450} direction="up">
              <div className="flex flex-wrap gap-4 justify-center md:justify-start items-center text-sm text-zinc-300">
                <span className="flex items-center gap-1.5">
                  <Icon name="location_on" size={16} className="text-purple-400" />
                  Indonesia
                </span>
                <span className="w-1 h-1 rounded-full bg-zinc-600" />
                <span className="flex items-center gap-1.5">
                  <Icon name="verified" size={16} fill={true} className="text-purple-400" />
                  3+ Years Experience
                </span>
              </div>
              <div className="mt-8 flex flex-wrap gap-3 justify-center md:justify-start">
                <Link
                  href="/works"
                  className="btn-glow inline-flex items-center gap-2 px-6 py-3 rounded-full bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-sm transition-colors"
                >
                  <span>Lihat Karya</span>
                  <Icon name="arrow_forward" size={16} />
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-zinc-100 font-medium text-sm transition-colors"
                >
                  <span>Hubungi Saya</span>
                </Link>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </div>

      {/* Seamless Transition Divider */}
      <SectionDivider />

      {/* ===================== SECTION 2: SKILLS & CREATIVE ARSENAL ===================== */}
      <div className="py-24 px-6 bg-black relative overflow-hidden section-deferred">
        {/* Ambient Cosmic Nebulae filling empty sides */}
        <Nebula variant="cosmic" size="xl" position="top-left" direction="normal" intensity="normal" />
        <Nebula variant="purple" size="lg" position="bottom-right" direction="reverse" intensity="normal" />
        <Nebula variant="cyan" size="md" position="center-left" direction="reverse" intensity="subtle" />

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center md:text-left mb-16">
            <ScrollReveal delay={50} direction="up">
              <p className="text-purple-400 font-bold text-sm tracking-widest uppercase mb-3">Capabilities</p>
              <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-white">Areas of Expertise</h2>
              <p className="text-gray-400 text-base sm:text-lg mt-3 max-w-xl">
                Keahlian yang saya kembangkan mencakup fotografi, videografi dan editing, mulai dari pengambilan gambar, pengembangan konsep visual, hingga proses pascaproduksi.
              </p>
            </ScrollReveal>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {SKILL_DOMAINS.map((domain, idx) => (
              <ScrollReveal key={domain.category} delay={idx * 90} direction="up">
                <div className="glass-card rounded-2xl p-6 h-full flex flex-col justify-between group hover:border-purple-500/40 transition-all duration-300">
                  <div>
                    <div className="w-11 h-11 rounded-xl bg-purple-900/30 border border-purple-700/30 flex items-center justify-center text-purple-400 mb-5 group-hover:scale-110 group-hover:text-purple-300 transition-all duration-300">
                      <Icon name={domain.icon} size={22} />
                    </div>
                    <h3 className="text-lg font-bold text-white mb-4 group-hover:text-purple-200 transition-colors">
                      {domain.category}
                    </h3>
                    <ul className="space-y-2">
                      {domain.skills.map((s) => (
                        <li key={s} className="text-gray-400 text-xs sm:text-sm flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-purple-500/70" />
                          {s}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </div>

      {/* Seamless Transition Divider */}
      <SectionDivider />

      {/* ===================== SECTION 3: EXPERIENCE TIMELINE ===================== */}
      <div className="py-24 px-6 overflow-hidden bg-[#0a0910] relative section-deferred">
        <Nebula variant="purple" size="lg" position="bottom-left" direction="reverse" intensity="subtle" />

        <div className="max-w-7xl mx-auto relative z-10">
          <ScrollReveal delay={50} direction="up">
            <p className="text-purple-400 font-bold text-sm tracking-widest uppercase mb-3">Track Record</p>
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight mb-16 text-white">Experience &amp; Career</h2>
          </ScrollReveal>

          {experiences.length === 0 ? (
            <ScrollReveal delay={100} direction="zoom">
              <div className="text-center py-20 text-gray-500 border border-dashed border-purple-900/30 rounded-2xl bg-purple-950/10">
                <p className="text-lg">Belum ada data pengalaman yang tercatat.</p>
              </div>
            </ScrollReveal>
          ) : (
            <div className="relative">
              {/* Timeline Center Line */}
              <div className="absolute left-5 top-0 bottom-0 w-[2px] bg-gradient-to-b from-purple-600 via-fuchsia-600 to-transparent hidden md:block" />

              <div className="space-y-10">
                {experiences.map((exp, i) => (
                  <ScrollReveal key={exp.id} delay={i * 90} direction="up">
                    <div className="relative md:pl-16">
                      {/* Glowing Nodal Point */}
                      <div className="hidden md:flex absolute left-0 top-6 w-10 h-10 rounded-full bg-gradient-to-br from-purple-600 to-fuchsia-600 items-center justify-center shadow-[0_0_20px_rgba(147,51,234,0.5)]">
                        <div className="w-3 h-3 rounded-full bg-white" />
                      </div>

                      {/* Glass Timeline Card */}
                      <div className="glass-card rounded-2xl p-8">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                          <h3 className="text-xl sm:text-2xl font-bold text-white">{exp.nama_pengalaman}</h3>
                          <span className="inline-flex items-center px-4 py-1.5 rounded-full bg-purple-900/40 border border-purple-800/40 text-purple-300 text-sm font-semibold shrink-0">
                            {new Date(exp.tanggal_mulai).getFullYear()}
                            {' – '}
                            {exp.tanggal_selesai ? new Date(exp.tanggal_selesai).getFullYear() : 'Present'}
                          </span>
                        </div>
                        <p className="text-gray-400 leading-relaxed text-sm sm:text-base">{exp.deskripsi}</p>
                      </div>
                    </div>
                  </ScrollReveal>
                ))}
              </div>
            </div>
          )}

          {/* Certifications & Recognition synced from Mobile CMS */}
          {certificates.length > 0 && (
            <div className="mt-20 pt-16 border-t border-white/[0.08]">
              <ScrollReveal delay={50} direction="up">
                <p className="text-violet-300 font-semibold text-xs tracking-[0.18em] uppercase mb-3">Recognition</p>
                <h3 className="text-2xl sm:text-4xl font-black tracking-tight mb-10 text-white">
                  Certifications &amp; Awards
                </h3>
              </ScrollReveal>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {certificates.map((cert, i) => {
                  const certUrl = resolveMediaUrl(cert.file_url);
                  return (
                    <ScrollReveal key={cert.id} delay={i * 70} direction="up">
                      <a
                        href={certUrl || '#'}
                        target="_blank"
                        rel="noreferrer"
                        className="glass-card rounded-[20px] p-6 flex flex-col justify-between h-full group"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-3 mb-4">
                            <div className="w-10 h-10 rounded-full bg-violet-500/15 border border-violet-300/25 flex items-center justify-center text-violet-200">
                              <Icon name="workspace_premium" size={20} />
                            </div>
                            {cert.tanggal && (
                              <span className="text-xs font-mono text-zinc-400">
                                {new Date(cert.tanggal).getFullYear()}
                              </span>
                            )}
                          </div>
                          <h4 className="text-lg font-bold text-white group-hover:text-violet-200 transition-colors">
                            {cert.nama_sertifikat}
                          </h4>
                          {cert.penerbit && (
                            <p className="text-sm text-zinc-400 mt-1">{cert.penerbit}</p>
                          )}
                        </div>
                        <span className="mt-4 pt-3 border-t border-white/[0.06] inline-flex items-center gap-1.5 text-xs font-semibold text-violet-300">
                          <span>Lihat Sertifikat</span>
                          <Icon name="north_east" size={14} />
                        </span>
                      </a>
                    </ScrollReveal>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Seamless Transition Divider */}
      <SectionDivider />

      {/* ===================== SECTION 4: INVITATION CTA BANNER ===================== */}
      <div className="py-24 px-6 bg-[#07070b] text-center relative overflow-hidden section-deferred">
        <Nebula variant="cosmic" size="lg" position="center" direction="normal" intensity="subtle" />

        <div className="max-w-3xl mx-auto relative z-10">
          <ScrollReveal delay={100} direction="up">
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight mb-4 text-white">
              See what I&apos;ve been <span className="text-shimmer">creating</span>
            </h2>
          </ScrollReveal>

          <ScrollReveal delay={200} direction="up">
            <p className="text-zinc-400 text-base sm:text-lg mb-8 max-w-lg mx-auto leading-relaxed">
              Setiap karya punya cerita dan prosesnya sendiri.
            </p>
          </ScrollReveal>

          <ScrollReveal delay={300} direction="up">
            <Link
              href="/contact"
              className="btn-glow inline-flex items-center gap-2.5 px-8 py-4 rounded-full bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-base transition-all duration-300 group"
            >
              Get to Know Me
              <Icon name="arrow_forward" size={18} className="transform group-hover:translate-x-1 transition-transform duration-300" />
            </Link>
          </ScrollReveal>
        </div>
      </div>

    </div>
  );
}
