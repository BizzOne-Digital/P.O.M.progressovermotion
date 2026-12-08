import { CartProvider } from "@/providers/CartProvider";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { MusicPlayer } from "@/components/layout/MusicPlayer";
import { getContent } from "@/services/content";

export default async function StorefrontLayout({ children }: { children: React.ReactNode }) {
  const [home, settings] = await Promise.all([getContent("homepage"), getContent("settings")]);
  return (
    <CartProvider>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:z-[60] focus:bg-ink focus:p-3 focus:text-white">Skip to content</a>
      {home.announcementEnabled && <AnnouncementBar items={home.announcements} />}
      <Header logoUrl={settings.logoUrl} />
      <main id="main">{children}</main>
      <Footer settings={settings} />
      <CartDrawer />
      <MusicPlayer url={settings.music.url} title={settings.music.title} />
    </CartProvider>
  );
}
