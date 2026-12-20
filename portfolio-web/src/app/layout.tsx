import type { Metadata } from "next";
import "./globals.css";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import MouseEffect from "../components/MouseEffect";
import KafkaPuppet from "../components/KafkaPuppet";
import MaintenanceGuard from "../components/MaintenanceGuard";

export const metadata: Metadata = {
  title: "Nara Portfolio | Creative Showcase",
  description: "Personal branding & creative showcase — Photography, Video, Design.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className="h-full antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Outfit:wght@300;400;500;600;700;800;900&display=swap"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=block"
        />
      </head>
      <body className="min-h-full flex flex-col bg-black text-white selection:bg-purple-500/30 selection:text-purple-100">
        <MaintenanceGuard>
          {/* Interactive Mouse Torch & Fluid Cursor */}
          <MouseEffect />
          <Navbar />
          <main className="flex-grow">{children}</main>
          {/* Interactive Kafka Puppet Widget */}
          <KafkaPuppet />
          <Footer />
        </MaintenanceGuard>
      </body>
    </html>
  );
}
