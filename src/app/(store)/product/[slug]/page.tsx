import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Photo } from "@/components/Photo";
import { ProductCard } from "@/components/ProductCard";
import { BuyPanel } from "@/components/BuyPanel";
import { getStore } from "@/lib/store";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = getStore().products.find((x) => x.slug === slug);
  if (!p) return {};
  return {
    title: p.name,
    description: p.description || `${p.name} — ZDM`,
    openGraph: { title: `${p.name} — ZDM`, images: p.images.slice(0, 1) },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const { products, settings } = getStore();
  const product = products.find((p) => p.slug === slug);
  if (!product) notFound();

  const related = products.filter((p) => p.id !== product.id && p.categoryId === product.categoryId);
  const more = [...related, ...products.filter((p) => p.id !== product.id && !related.includes(p))].slice(0, 4);
  const delivery = settings.deliveryMethods.filter((d) => d.enabled).map((d) => d.name);

  return (
    <div className="pt-[var(--header-h)]">
      <div className="md:grid md:grid-cols-[minmax(0,1fr)_minmax(380px,36%)]">
        {/* Galería: carrusel deslizable en mobile, columnas verticales en desktop */}
        <div className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto md:grid md:grid-cols-2 md:gap-1 md:overflow-visible">
          {product.images.map((src, i) => (
            <div
              key={i}
              className={`relative aspect-[4/5] w-[88vw] shrink-0 snap-start bg-bone md:w-auto ${
                product.images.length === 1 || (i === 0 && product.images.length % 2 === 1) ? "md:col-span-2 md:aspect-[5/4]" : ""
              } ${i > 0 ? "ml-1 md:ml-0" : ""}`}
            >
              <Photo src={src} alt={`${product.name} — foto ${i + 1}`} sizes="(min-width: 768px) 32vw, 88vw" priority={i === 0} />
            </div>
          ))}
        </div>

        <div className="px-4 pb-16 pt-6 md:px-10 md:pt-10">
          <div className="md:sticky md:top-[calc(var(--header-h)+2.5rem)]">
            <nav aria-label="Ruta" className="label mb-4 flex gap-2 text-mute">
              <Link href="/shop" className="hover:text-ink">
                Tienda
              </Link>
              <span>/</span>
              <Link href={`/shop?category=${product.categoryId}`} className="hover:text-ink">
                {product.categoryName}
              </Link>
            </nav>
            <BuyPanel product={product} deliveryNames={delivery} enviosText={settings.enviosText} whatsapp={settings.whatsapp} />
          </div>
        </div>
      </div>

      {more.length > 0 && (
        <section className="px-4 pb-20 pt-10 md:px-8 md:pb-28 md:pt-24" aria-labelledby="more">
          <h2 id="more" className="display mb-7 text-[clamp(2.6rem,5.4vw,5.5rem)] md:mb-10">
            Más de ZDM.
          </h2>
          <div className="grid grid-cols-2 gap-x-2 gap-y-9 md:grid-cols-4 md:gap-x-4">
            {more.map((p) => (
              <ProductCard key={p.id} product={p} sizes="(min-width: 768px) 25vw, 50vw" />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
