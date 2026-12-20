import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getPublicCollection, getPublicItem } from '../../../lib/api';
import { resolveMediaUrl } from '../../../lib/media';
import WorkDetailGallery from '../../../components/WorkDetailGallery';
import ShareWorkButton from '../../../components/ShareWorkButton';
import WorksShowcase, { type WorkItem } from '../../../components/WorksShowcase';
import SectionDivider from '../../../components/SectionDivider';
import Icon from '../../../components/Icon';
import Nebula from '../../../components/Nebula';
import ParallaxLayer from '../../../components/ParallaxLayer';

export const revalidate = 60;

interface WorkDetail extends WorkItem {
  log_proses?: string | null;
  dokumen_url?: string | null;
  created_at?: string;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const work = await getPublicItem<WorkDetail>(`/works/${id}`);
  if (!work) {
    return { title: 'Karya Tidak Ditemukan | Nara Portfolio' };
  }
  return {
    title: `${work.nama_karya} | Nara Portfolio`,
    description: work.deskripsi?.slice(0, 155) || 'Detail katalog karya visual Nara.',
  };
}

export default async function WorkDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [work, allWorks] = await Promise.all([
    getPublicItem<WorkDetail>(`/works/${id}`),
    getPublicCollection<WorkDetail>('/works'),
  ]);

  if (!work) {
    notFound();
  }

  const resolvedMediaUrls = (work.media_urls || []).map((u) => resolveMediaUrl(u)).filter(Boolean);
  const resolvedDocUrl = resolveMediaUrl(work.dokumen_url);
  const formattedDate = work.tanggal_pembuatan
    ? new Date(work.tanggal_pembuatan).toLocaleDateString('id-ID', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : 'Karya Terbaru';

  // Related works: prioritize same category, exclude current item, limit 3
  const relatedWorks = allWorks
    .filter((w) => String(w.id) !== String(work.id))
    .sort((a, b) => {
      const aMatch = (a.kategori || '').toLowerCase() === (work.kategori || '').toLowerCase() ? 1 : 0;
      const bMatch = (b.kategori || '').toLowerCase() === (work.kategori || '').toLowerCase() ? 1 : 0;
      return bMatch - aMatch;
    })
    .slice(0, 3);

  return (
    <div className="min-h-screen bg-[#07070b] text-white">
      {/* ===================== CATALOG DETAIL HERO ===================== */}
      <section className="relative py-12 sm:py-20 px-6 overflow-hidden bg-[#0a0910]">
        <ParallaxLayer speed={-0.08} mouseDepth={-10} className="absolute inset-0 pointer-events-none">
          <Nebula variant="cosmic" size="lg" position="top-right" direction="normal" intensity="subtle" />
        </ParallaxLayer>

        <div className="max-w-7xl mx-auto relative z-10">
          {/* Breadcrumb */}
          <nav className="flex flex-wrap items-center gap-2 text-xs text-zinc-400 mb-8" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-white transition-colors">
              Home
            </Link>
            <Icon name="chevron_right" size={14} className="text-zinc-600" />
            <Link href="/works" className="hover:text-white transition-colors">
              Portofolio
            </Link>
            <Icon name="chevron_right" size={14} className="text-zinc-600" />
            <span className="text-violet-300 font-medium truncate max-w-[220px] sm:max-w-md">
              {work.nama_karya}
            </span>
          </nav>

          {/* 2-Column Product Catalog Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            {/* LEFT: Interactive Media Gallery (7 cols) */}
            <div className="lg:col-span-7">
              <WorkDetailGallery title={work.nama_karya} mediaUrls={resolvedMediaUrls} />
            </div>

            {/* RIGHT: Catalog Specifications & Actions (5 cols) */}
            <div className="lg:col-span-5 space-y-6">
              <div>
                <div className="flex flex-wrap items-center gap-3 mb-3">
                  <span className="px-3.5 py-1 rounded-full bg-violet-500/15 border border-violet-300/25 text-violet-200 text-xs font-semibold uppercase tracking-wider">
                    {work.kategori || 'Creative'}
                  </span>
                  <span className="text-xs font-mono text-zinc-400">{formattedDate}</span>
                </div>

                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white leading-[1.08] mb-4">
                  {work.nama_karya}
                </h1>

                <p className="text-zinc-300 text-base leading-relaxed whitespace-pre-line">
                  {work.deskripsi || 'Karya visual & arahan kreatif oleh Nara.'}
                </p>
              </div>

              {/* Catalog Specs Table */}
              <div className="glass-card rounded-[20px] p-6 space-y-4">
                <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-400">
                  Spesifikasi Karya
                </h2>

                <dl className="divide-y divide-white/[0.06] text-sm">
                  <div className="py-2.5 flex items-center justify-between gap-4">
                    <dt className="text-zinc-400">Kategori</dt>
                    <dd className="text-white font-medium text-right">{work.kategori || 'Creative'}</dd>
                  </div>
                  <div className="py-2.5 flex items-center justify-between gap-4">
                    <dt className="text-zinc-400">Tanggal Produksi</dt>
                    <dd className="text-white font-medium text-right">{formattedDate}</dd>
                  </div>
                  <div className="py-2.5 flex items-center justify-between gap-4">
                    <dt className="text-zinc-400">Total Aset Media</dt>
                    <dd className="text-white font-mono text-right">{resolvedMediaUrls.length} file</dd>
                  </div>
                  {resolvedDocUrl && (
                    <div className="py-2.5 flex items-center justify-between gap-4">
                      <dt className="text-zinc-400">Lampiran / Referensi</dt>
                      <dd className="text-right">
                        <a
                          href={resolvedDocUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-violet-300 hover:text-violet-200 font-medium"
                        >
                          <span>Buka Dokumen</span>
                          <Icon name="north_east" size={14} />
                        </a>
                      </dd>
                    </div>
                  )}
                </dl>

                {work.log_proses && (
                  <div className="pt-3 border-t border-white/[0.07]">
                    <p className="text-xs font-semibold uppercase tracking-wider text-violet-300 mb-2">
                      Catatan Proses &amp; Gear
                    </p>
                    <p className="text-zinc-300 text-sm leading-relaxed whitespace-pre-line">
                      {work.log_proses}
                    </p>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href={`/contact?project=${encodeURIComponent(work.nama_karya)}`}
                  className="btn-glow inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-zinc-100 hover:bg-white text-zinc-950 text-sm font-semibold flex-1 sm:flex-initial"
                >
                  <span>Diskusikan Proyek Serupa</span>
                  <Icon name="arrow_forward" size={16} />
                </Link>
                <ShareWorkButton />
              </div>

              <div className="pt-2">
                <Link
                  href="/works"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-white transition-colors"
                >
                  <Icon name="arrow_back" size={15} />
                  <span>Kembali ke semua karya</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== RELATED CATALOG ITEMS ===================== */}
      {relatedWorks.length > 0 && (
        <>
          <SectionDivider />
          <section className="py-20 px-6 bg-[#07070b] section-deferred">
            <div className="max-w-7xl mx-auto">
              <div className="flex items-end justify-between mb-10">
                <div>
                  <p className="text-violet-300 text-xs font-medium uppercase tracking-[0.18em] mb-2">
                    Explore More
                  </p>
                  <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-white">
                    Karya Lainnya
                  </h2>
                </div>
                <Link
                  href="/works"
                  className="text-sm font-medium text-violet-300 hover:text-white inline-flex items-center gap-1.5 transition-colors"
                >
                  <span>Lihat Semua</span>
                  <Icon name="arrow_forward" size={15} />
                </Link>
              </div>

              <WorksShowcase works={relatedWorks} />
            </div>
          </section>
        </>
      )}
    </div>
  );
}
