import type { Metadata } from "next";
import Link from "next/link";
import { Photo } from "@/components/Photo";
import { getStore } from "@/lib/store";

export const metadata: Metadata = { title: "Colecciones" };

export default function CollectionsPage() {
  const { collections, products } = getStore();
  return (
    <div className="px-4 pb-24 pt-[calc(var(--header-h)+2rem)] md:px-8 md:pt-[calc(var(--header-h)+3rem)]">
      <h1 className="display text-[clamp(3rem,7.4vw,7.5rem)]">Colecciones.</h1>
      {collections.length === 0 && <p className="mt-8 text-sm text-mute">Todavía no hay colecciones publicadas.</p>}
      <ul className="mt-8 border-t border-ink">
        {collections.map((c) => {
          const items = products.filter((p) => p.collectionId === c.id);
          return (
            <li key={c.id} className="border-b border-line">
              <Link href={`/shop?collection=${c.slug}`} className="group grid gap-5 py-6 md:grid-cols-[1fr_auto] md:items-center md:py-8">
                <div>
                  <p className="label text-mute">
                    {c.season} · {items.length} {items.length === 1 ? "prenda" : "prendas"}
                  </p>
                  <h2 className="display mt-2 text-[clamp(2.4rem,6vw,6rem)] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] md:group-hover:translate-x-3">{c.name}</h2>
                  {c.description && <p className="mt-3 max-w-xl text-sm text-coal">{c.description}</p>}
                </div>
                <div className="flex gap-1">
                  {items.slice(0, 4).map((p) => (
                    <div key={p.id} className="relative aspect-[4/5] w-1/4 bg-bone md:w-28">
                      <Photo src={p.images[0]} alt="" sizes="(min-width: 768px) 112px, 25vw" />
                    </div>
                  ))}
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
