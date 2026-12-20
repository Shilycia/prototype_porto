import ScrollReveal from '../../components/ScrollReveal';
import ContactInteractive, { type ContactData } from '../../components/ContactInteractive';
import ParallaxLayer from '../../components/ParallaxLayer';
import Nebula from '../../components/Nebula';
import { getPublicCollection } from '../../lib/api';

export const revalidate = 60;

type Contact = {
  email?: string | null;
  nomor_telepon?: string | null;
  instagram?: string | null;
  linkedin?: string | null;
};

const DEFAULT_CONTACT: ContactData = {
  email: 'nadyakhiara07@gmail.com',
  nomor_telepon: '081510228665',
  instagram: '@nararchv',
  linkedin: 'https://www.linkedin.com/in/nadya-khiara-purnomo-51997a379?utm_source=share_via&utm_content=profile&utm_medium=member_android',
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams?: Promise<{ project?: string }>;
}) {
  const resolvedParams = searchParams ? await searchParams : undefined;
  const initialProject = resolvedParams?.project || '';
  const contacts = await getPublicCollection<Contact>('/contact');
  const apiContact = contacts.length > 0 ? contacts[0] : null;
  const contact: ContactData = {
    email: apiContact?.email || DEFAULT_CONTACT.email,
    nomor_telepon: apiContact?.nomor_telepon || DEFAULT_CONTACT.nomor_telepon,
    instagram: apiContact?.instagram || DEFAULT_CONTACT.instagram,
    linkedin: apiContact?.linkedin || DEFAULT_CONTACT.linkedin,
  };

  return (
    <div className="min-h-screen bg-black text-white">

      {/* ===================== SECTION 1: HEADER ===================== */}
      <div className="relative py-24 sm:py-28 px-6 overflow-hidden bg-[#0a0910]">
        <ParallaxLayer speed={-0.1} mouseDepth={-12} className="absolute inset-0 pointer-events-none">
          <Nebula variant="cosmic" size="lg" position="top-right" direction="normal" intensity="subtle" />
        </ParallaxLayer>

        <div className="max-w-7xl mx-auto relative z-10 text-center">
          <ScrollReveal delay={50} direction="up">
            <p className="text-violet-300 font-medium text-xs tracking-[0.18em] uppercase mb-4">
              Let&apos;s Connect
            </p>
          </ScrollReveal>

          <ScrollReveal delay={150} direction="up">
            <h1 className="text-5xl sm:text-7xl font-black tracking-tight mb-6">
              A conversation starts with <span className="text-shimmer">hello.</span>
            </h1>
          </ScrollReveal>

          <ScrollReveal delay={250} direction="up">
            <p className="text-zinc-300 text-lg sm:text-xl max-w-xl mx-auto leading-relaxed">
              Punya pertanyaan, ingin berbagi ide, atau sekadar menyapa? Jangan ragu untuk menghubungi saya. Saya selalu terbuka untuk percakapan dan bertukar perspektif seputar dunia kreatif.
            </p>
          </ScrollReveal>
        </div>
      </div>

      {/* Seamless Transition Divider */}
      <div className="w-full h-px bg-gradient-to-r from-transparent via-purple-500/20 to-transparent" />

      {/* ===================== SECTION 2: INTERACTIVE CONTACT CHANNELS & BRIEF BUILDER ===================== */}
      <section className="relative w-full py-20 px-6 bg-black overflow-hidden section-deferred">
        {/* Balanced Cosmic Nebulae */}
        <Nebula variant="fuchsia" size="xl" position="top-left" direction="normal" intensity="subtle" />
        <Nebula variant="purple" size="lg" position="bottom-right" direction="reverse" intensity="subtle" />

        <div className="max-w-5xl mx-auto relative z-10">
          <ContactInteractive contact={contact} initialProject={initialProject} />
        </div>
      </section>

    </div>
  );
}
