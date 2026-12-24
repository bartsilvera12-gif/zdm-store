import { CartDrawer, QuickAdd } from "@/components/Overlays";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Intro } from "@/components/Intro";
import { StoreProvider } from "@/components/StoreProvider";
import { getStore } from "@/lib/store";

export const dynamic = "force-dynamic";

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  const { settings, categories } = getStore();
  return (
    <StoreProvider>
      <div className={settings.monochrome ? "mono" : ""}>
        <a href="#main" className="label sr-only z-[90] bg-white p-3 focus:not-sr-only focus:fixed focus:left-2 focus:top-2">
          Saltar al contenido
        </a>
        <Intro />
        <Header categories={categories.map((c) => ({ slug: c.slug, name: c.name }))} />
        <main id="main">{children}</main>
        <Footer instagram={settings.instagram} />
        <CartDrawer />
        <QuickAdd />
      </div>
    </StoreProvider>
  );
}
