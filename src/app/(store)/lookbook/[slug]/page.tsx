import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Photo } from "@/components/Photo";
import { ImageReveal, MaskText } from "@/components/Reveal";
import { getStore } from "@/lib/store";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const c = getStore().campaigns.find((x) => x.slug === slug);
  return c ? { title: `${c.title} — Lookbook`, openGraph: { images: [c.cover] } } : {};
}

// Cada formato ocupa la grilla de 12 columnas de forma distinta: la página se lee como una revista.
const LAYOUT = {
  full: { cell: "col-span-12", ratio: "aspect-[4/5] md:aspect-[16/9]", sizes: "100vw" },
  wide: { cell: "col-span-12 md:col-span-9 md:col-start-3 px-4 md:px-0 md:pr-8", ratio: "aspect-[3/2]", sizes: "(min-width: 768px) 75vw, 100vw" },
  tall: { cell: "col-span-6 first:pl-0", ratio: "aspect-[3/4]", sizes: "50vw" },
  half: { cell: "col-span-12 md:col-span-5 px-4 md:px-0", ratio: "aspect-[4/5]", sizes: "(min-width: 768px) 42vw, 100vw" },
} as const;

export default async function CampaignPage({ params }: Props) {
  const { slug } = await params;
  const { campaigns, byId } = getStore();
  const idx = campaigns.findIndex((c) => c.slug === slug);
  if (idx < 0) notFound();
  const c = campaigns[idx];
  const next = campaigns.length > 1 ? campaigns[(idx + 1) % campaigns.length] : null;
  let halfN = 0;

  return (
    <article className="pb-24 pt-[calc(var(--header-h)+2rem)] md:pt-[calc(var(--header-h)+3rem)]">
      <header className="px-4 md:px-8">
        <p className="label text-mute">
          <Link href="/lookbook" className="hover:text-ink">
            Lookbook
          </Link>{" "}
          / {c.season}
        </p>
        <h1 className="display mt-3 text-[clamp(3.4rem,11vw,12rem)]">
          <MaskText text={c.title} />
        </h1>
        {c.description && <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-coal">{c.description}</p>}
      </header>

      <div className="mt-8 grid grid-cols-12 gap-x-1 gap-y-10 md:mt-14 md:gap-x-4 md:gap-y-24">
        {c.items.map((item, i) => {
          const L = LAYOUT[item.layout] ?? LAYOUT.full;
          const linked = byId(item.productIds);
          const offset = item.layout === "half" ? (halfN++ % 2 ? "md:col-start-7 md:mt-32" : "md:col-start-2") : "";
          return (
            <figure key={i} className={`${L.cell} ${offset}`}>
              {item.type === "video" ? (
                <video src={item.src} className={`w-full bg-ink object-cover ${L.ratio}`} controls muted loop playsInline preload="metadata" />
              ) : (
                <ImageReveal from={i % 3 === 1 ? "left" : "bottom"} className={`relative overflow-hidden ${L.ratio}`}>
                  <div className="absolute inset-0 bg-bone" />
                  <Photo src={item.src} alt={item.caption || `${c.title} — imagen ${i + 1}`} sizes={L.sizes} priority={i === 0} />
                </ImageReveal>
              )}
              {(item.caption || linked.length > 0) && (
                <figcaption className={`mt-3 flex flex-wrap items-baseline gap-x-5 gap-y-1 text-[12px] ${item.layout === "full" || item.layout === "tall" ? "px-4 md:px-8" : ""}`}>
                  {item.caption && <span className="text-mute">{item.caption}</span>}
                  {linked.map((p) => (
                    <Link key={p.id} href={`/product/${p.slug}`} className="label link-arrow py-1.5">
                      {p.name}
                      <span className="arr" aria-hidden>
                        →
                      </span>
                    </Link>
                  ))}
                </figcaption>
              )}
            </figure>
          );
        })}
      </div>

      {next && (
        <Link href={`/lookbook/${next.slug}`} className="group mt-24 block border-t border-ink px-4 pt-6 md:px-8">
          <p className="label text-mute">Siguiente campaña</p>
          <p className="display mt-2 text-[clamp(2.6rem,8vw,8rem)] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] md:group-hover:translate-x-3">{next.title} →</p>
        </Link>
      )}
    </article>
  );
}
