import Link from 'next/link';
import HeroSection from '../components/HeroSection';
import WorksShowcase from '../components/WorksShowcase';
import CyberAperture from '../components/CyberAperture';
import ParallaxLayer from '../components/ParallaxLayer';
import Typewriter from '../components/Typewriter';
import ScrollReveal from '../components/ScrollReveal';
import SectionDivider from '../components/SectionDivider';
import Icon from '../components/Icon';
import Nebula from '../components/Nebula';
import { getPublicCollection } from '../lib/api';

export const revalidate = 60;

type Work = { id: number; nama_karya: string; deskripsi: string; kategori?: string | null; media_urls?: string[]; tanggal_pembuatan?: string | null };
type Profile = { nama?: string | null; deskripsi_diri?: string | null };
type Experience = { id: number };
type Certificate = { id: number };

export default async function Home() {
  const [works, profiles, experiences, certificates] = await Promise.all([
    getPublicCollection<Work>('/works'),
    getPublicCollection<Profile>('/profile'),
    getPublicCollection<Experience>('/experience'),
    getPublicCollection<Certificate>('/certificates'),
  ]);
  const ownerName = profiles[0]?.nama?.trim() || 'Nara';
  const ownerInitial = ownerName.charAt(0).toUpperCase();

  return (
    <div className="flex flex-col bg-black text-white overflow-hidden" style={{ fontFamily: 'var(--font-outfit), Outfit, sans-serif' }}>

      {/* ===================== HERO SECTION (3D Mouse & Scroll Parallax) ===================== */}
      <HeroSection />

      {/* Modern High-Tech Section Divider */}
      <SectionDivider />

      {/* ===================== SECTION 2: STATS BAND ===================== */}
      <section className="relative z-10 py-14 px-6 bg-[#07070b] overflow-hidden section-deferred">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center relative z-10">
          {[
            { value: '3+', label: 'Years Experience' },
            { value: certificates.length > 0 ? `${certificates.length}` : '2', label: 'Certificates & Awards' },
            { value: works.length > 0 ? `${works.length}` : '0', label: 'Catalog Works' },
            { value: experiences.length > 0 ? `${experiences.length}` : '1+', label: 'Milestones' },
          ].map((stat, idx) => (
            <ScrollReveal key={stat.label} delay={idx * 100} direction="up">
              <div className="p-4 flex flex-col items-center group">
                <span className="text-4xl sm:text-6xl font-black text-gradient-purple block mb-2 tracking-tight group-hover:scale-105 transition-transform duration-300">
                  {stat.value}
                </span>
                <span className="text-xs sm:text-sm text-gray-400 font-medium tracking-wide uppercase">
                  {stat.label}
                </span>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* Seamless Divider */}
      <SectionDivider />

      {/* ===================== SECTION 3: VISI & MISI (THEMATIC CYBER LENS APERTURE OBJECT) ===================== */}
      <section className="relative py-24 px-6 overflow-hidden bg-[#0a0910] section-deferred">
        {/* Thematic Background Object: Rotating Cyber Camera Lens Aperture */}
        <CyberAperture />

        {/* Subtle single ambient glow */}
        <Nebula variant="cosmic" size="lg" position="top-right" direction="reverse" intensity="subtle" />

        <div className="max-w-7xl mx-auto relative z-10 flex flex-col lg:flex-row items-start gap-12 lg:gap-20">

          {/* LEFT COLUMN: Vision & Mission Pillars */}
          <div className="flex-1 w-full">
            <ScrollReveal delay={50} direction="up">
              <p className="text-violet-300 font-medium text-xs tracking-[0.18em] uppercase mb-5">
                Visi &amp; Misi
              </p>
            </ScrollReveal>

            <ScrollReveal delay={150} direction="up">
              <h2 className="text-3xl sm:text-5xl font-black tracking-tight leading-[1.12] mb-6 text-white min-h-[3.5rem]">
                <Typewriter
                  text="Setiap karya punya cara tersendiri untuk dilihat."
                  speed={32}
                  startDelay={150}
                  className="text-white"
                />
              </h2>
            </ScrollReveal>

            <ScrollReveal delay={250} direction="up">
              <p className="text-gray-400 text-base sm:text-lg leading-relaxed min-h-[4.5rem]">
                <Typewriter
                  text="Melalui fotografi, film, dan editing, saya ingin terus mengeksplorasi berbagai cara dalam melihat dan mengolah sesuatu. Ada karya yang direncanakan, ada juga yang tercipta secara spontan. Visi saya adalah menjadikan setiap karya sebagai ruang untuk bereksperimen, belajar, dan mengembangkan sudut pandang saya sendiri."
                  speed={16}
                  startDelay={600}
                  cursor={false}
                />
              </p>
            </ScrollReveal>

            {/* Mission pillars with open organic rhythm */}
            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
              {[
                { icon: 'center_focus_strong', title: 'Perspektif', desc: 'Melihat hal sederhana dari sudut yang berbeda' },
                { icon: 'explore', title: 'Eksplorasi', desc: 'Mencoba ide dan pendekatan visual baru' },
                { icon: 'autorenew', title: 'Proses', desc: 'Belajar dan berkembang dari setiap karya' },
                { icon: 'inventory_2', title: 'Dokumentasi', desc: 'Menyimpan momen dan karya dalam arsip' },
              ].map((p, idx) => (
                <ScrollReveal key={p.title} delay={250 + idx * 70} direction="up">
                  <div className="flex items-start gap-4 p-3 rounded-2xl hover:bg-white/[0.03] transition-colors duration-300 group">
                    <div className="w-10 h-10 rounded-full bg-violet-500/10 border border-violet-300/20 flex items-center justify-center text-violet-300 group-hover:scale-105 transition-transform duration-300 shrink-0">
                      <Icon name={p.icon} size={20} fill={p.icon === 'verified'} />
                    </div>
                    <div>
                      <p className="text-white font-semibold text-sm group-hover:text-violet-200 transition-colors">{p.title}</p>
                      <p className="text-zinc-400 text-xs mt-1 leading-relaxed">{p.desc}</p>
                    </div>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>

          {/* RIGHT COLUMN: Quote Card with Depth Parallax */}
          <div className="flex-1 lg:max-w-md w-full">
            <ParallaxLayer speed={-0.06} mouseDepth={10}>
              <ScrollReveal delay={200} direction="left">
              <div className="glass-card rounded-2xl p-8 relative overflow-hidden group">
                {/* Floating ambient glow in card */}
                <div className="absolute -right-10 -top-10 w-40 h-40 bg-purple-500/15 rounded-full blur-2xl pointer-events-none" />

                {/* Big decorative quote watermark */}
                <div className="absolute -top-6 -left-2 text-8xl font-black text-purple-600/15 select-none leading-none pointer-events-none font-serif">
                  “
                </div>

                <div className="relative z-10 mb-8 min-h-[7.5rem]">
                  <p className="text-gray-200 text-lg sm:text-xl leading-relaxed font-light">
                    <Typewriter
                      text={`"Karya visual bukan cuma soal apa yang terlihat, tapi juga bagaimana kita memilih untuk melihatnya"`}
                      speed={24}
                      startDelay={350}
                    />
                  </p>
                </div>

                {/* Author profile block */}
                <div className="flex items-center gap-4 border-t border-white/[0.07] pt-6 relative z-10">
                  <div className="w-11 h-11 rounded-full bg-violet-500/20 border border-violet-300/30 flex items-center justify-center text-violet-100 font-bold text-base shrink-0">
                    {ownerInitial}
                  </div>
                  <div>
                    <p className="text-white font-semibold text-base">{ownerName}</p>
                    <p className="text-zinc-400 text-xs font-medium">Visual Creative</p>
                  </div>
                  <div className="ml-auto">
                    <div className="w-8 h-8 rounded-full bg-violet-500/10 border border-violet-300/20 flex items-center justify-center text-violet-300">
                      <Icon name="verified" size={16} fill={true} />
                    </div>
                  </div>
                </div>
              </div>
            </ScrollReveal>
            </ParallaxLayer>
          </div>

        </div>
      </section>

      {/* Seamless Divider */}
      <SectionDivider />

      {/* ===================== SECTION 4: FEATURED WORKS ===================== */}
      <section className="relative py-24 px-6 bg-[#07070b] overflow-hidden section-deferred">
        <ParallaxLayer speed={-0.12} mouseDepth={-14} className="absolute inset-0 pointer-events-none">
          <Nebula variant="cosmic" size="xl" position="top-left" direction="normal" intensity="subtle" />
        </ParallaxLayer>

        <div className="max-w-7xl mx-auto relative z-10">
          {/* Section Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16">
            <ScrollReveal delay={50} direction="up">
              <div>
                <p className="text-purple-400 font-bold text-sm tracking-widest uppercase mb-3">Portofolio</p>
                <h2 className="text-4xl sm:text-5xl font-black tracking-tight text-white">Latest Works</h2>
                <p className="text-gray-400 mt-3 max-w-lg text-base sm:text-lg">
                  Koleksi karya terbaru
                </p>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={150} direction="left">
              <Link
                href="/works"
                className="hidden md:inline-flex items-center gap-2 text-purple-400 hover:text-purple-300 font-semibold group mt-4 md:mt-0 transition-colors"
              >
                View all works
                <Icon name="arrow_forward" size={16} className="transform group-hover:translate-x-1.5 transition-transform duration-300" />
              </Link>
            </ScrollReveal>
          </div>

          {/* Work Cards Grid with Interactive Lightbox */}
          <WorksShowcase
            works={works}
            limit={6}
            emptySubtitle="Karya yang ditambahkan melalui admin API akan langsung muncul di sini."
          />

          {/* Mobile View All Works CTA */}
          {works.length > 0 && (
            <div className="mt-10 text-center md:hidden">
              <Link
                href="/works"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white/[0.05] border border-purple-500/30 text-purple-300 font-semibold text-sm hover:bg-purple-600/20 transition-colors"
              >
                <span>View all works</span>
                <Icon name="arrow_forward" size={16} />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Seamless Divider */}
      <SectionDivider />

      {/* ===================== SECTION 5: CTA BANNER ===================== */}
      <section className="relative py-28 px-6 overflow-hidden bg-[#0a0910] section-deferred">
        <Nebula variant="cosmic" size="lg" position="center" direction="normal" intensity="subtle" />

        <div className="max-w-4xl mx-auto text-center relative z-10">
          <ScrollReveal delay={100} direction="up">
            <h2 className="text-4xl sm:text-6xl font-black tracking-tight mb-6 leading-tight">
              More to{' '}
              <span className="text-shimmer">come</span>
            </h2>
          </ScrollReveal>

          <ScrollReveal delay={250} direction="up">
            <p className="text-zinc-400 text-base sm:text-lg mb-10 max-w-2xl mx-auto leading-relaxed">
              A collection of frames, ideas and everything in between
            </p>
          </ScrollReveal>

          <ScrollReveal delay={400} direction="up">
            <Link
              href="/about"
              className="btn-glow inline-flex items-center gap-3 px-9 py-4 rounded-full bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-base transition-all duration-300 group"
            >
              Get to Know Me
              <Icon name="arrow_forward" size={18} className="transform group-hover:translate-x-1 transition-transform duration-300" />
            </Link>
          </ScrollReveal>
        </div>
      </section>

    </div>
  );
}
