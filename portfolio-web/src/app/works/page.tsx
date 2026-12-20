import Link from 'next/link';
import ScrollReveal from '../../components/ScrollReveal';
import WorksShowcase from '../../components/WorksShowcase';
import ParallaxLayer from '../../components/ParallaxLayer';
import SectionDivider from '../../components/SectionDivider';
import Icon from '../../components/Icon';
import Nebula from '../../components/Nebula';
import { getPublicCollection } from '../../lib/api';

export const revalidate = 60;

type Work = { id: number; nama_karya: string; deskripsi: string; kategori?: string | null; media_urls?: string[]; tanggal_pembuatan?: string | null };

export default async function WorksPage() {
  const works = await getPublicCollection<Work>('/works');

  return (
    <div className="min-h-screen bg-black text-white">

      {/* ===================== SECTION 1: HEADER ===================== */}
      <div className="relative py-24 sm:py-28 px-6 overflow-hidden bg-[#0a0910]">
        <ParallaxLayer speed={-0.1} mouseDepth={-12} className="absolute inset-0 pointer-events-none">
          <Nebula variant="cosmic" size="lg" position="top-right" direction="normal" intensity="subtle" />
        </ParallaxLayer>

        <div className="max-w-7xl mx-auto relative z-10 text-center md:text-left">
          <ScrollReveal delay={50} direction="up">
            <p className="text-violet-300 font-medium text-xs tracking-[0.18em] uppercase mb-4">
              The Archive
            </p>
          </ScrollReveal>

          <ScrollReveal delay={150} direction="up">
            <h1 className="text-5xl sm:text-7xl font-black tracking-tight mb-6">
              Selected <span className="text-shimmer">Work</span>
            </h1>
          </ScrollReveal>

          <ScrollReveal delay={250} direction="up">
            <p className="text-zinc-300 text-lg sm:text-xl max-w-2xl leading-relaxed">
              Kumpulan karya pilihan dalam bidang fotografi, film, dan editing yang saya kerjakan dari waktu ke waktu.
            </p>
          </ScrollReveal>
        </div>
      </div>

      {/* Seamless Transition Divider */}
      <SectionDivider />

      {/* ===================== SECTION 2: WORKS GALLERY (INTERACTIVE FILTER & LIGHTBOX) ===================== */}
      <section className="relative w-full py-16 px-6 bg-black overflow-hidden section-deferred">
        {/* Balanced Cosmic Nebulae */}
        <Nebula variant="cosmic" size="xl" position="top-left" direction="normal" intensity="subtle" />
        <Nebula variant="fuchsia" size="lg" position="bottom-right" direction="reverse" intensity="subtle" />

        <div className="max-w-7xl mx-auto relative z-10">
          <WorksShowcase
            works={works}
            showFilters={true}
            emptySubtitle="Karya baru akan otomatis tertampil di sini saat ditambahkan."
          />
        </div>
      </section>

      {/* Seamless Transition Divider */}
      <SectionDivider />

      {/* ===================== SECTION 3: BOTTOM COLLABORATION BANNER ===================== */}
      <div className="relative py-24 px-6 overflow-hidden bg-[#0a0910] section-deferred">
        <Nebula variant="cosmic" size="lg" position="center" direction="normal" intensity="subtle" />

        <div className="max-w-4xl mx-auto text-center relative z-10">
          <ScrollReveal delay={100} direction="up">
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight mb-4 text-white">
              Curious about the <span className="text-shimmer">person behind it?</span>
            </h2>
          </ScrollReveal>

          <ScrollReveal delay={200} direction="up">
            <p className="text-zinc-400 text-base sm:text-lg mb-8 max-w-xl mx-auto leading-relaxed">
              Sudah melihat beberapa karya saya? Kenali lebih jauh siapa saya, apa yang saya kerjakan, dan hal-hal yang menarik perhatian saya di balik layar.
            </p>
          </ScrollReveal>

          <ScrollReveal delay={300} direction="up">
            <Link
              href="/about"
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
