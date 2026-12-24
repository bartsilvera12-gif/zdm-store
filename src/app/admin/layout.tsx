import type { Metadata } from "next";
import Link from "next/link";
import { AdminNav } from "@/components/admin/AdminNav";
import { Logo } from "@/components/Photo";

export const metadata: Metadata = { title: { default: "Panel", template: "%s — Panel ZDM" }, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-bone md:grid md:grid-cols-[250px_minmax(0,1fr)]">
      <aside className="scroll-dark bg-ink text-white md:sticky md:top-0 md:h-screen md:overflow-y-auto">
        <div className="flex items-center justify-between px-5 py-4 md:block md:py-6">
          <Link href="/admin" aria-label="Panel ZDM" className="block w-14 md:w-20">
            <Logo tone="white" className="h-auto w-full" />
          </Link>
          <Link href="/" className="label text-white/60 hover:text-white md:mt-5 md:block">
            ← Ver tienda
          </Link>
        </div>
        <AdminNav />
      </aside>
      <div className="min-w-0">
        <p className="bg-white px-4 py-2.5 text-[12px] font-semibold uppercase tracking-[0.1em] md:px-8">
          Panel de muestra · los cambios no se guardan · pedidos y clientes son ejemplos
        </p>
        <main className="px-4 py-8 md:px-8 md:py-10">{children}</main>
      </div>
    </div>
  );
}
