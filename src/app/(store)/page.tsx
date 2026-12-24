import { getImageProps } from "next/image";
import Link from "next/link";
import { Photo } from "@/components/Photo";
import { ProductCard } from "@/components/ProductCard";
import { FadeIn, ImageReveal, MaskText } from "@/components/Reveal";
import { ShopTheLook } from "@/components/home/ShopTheLook";
import { getStore } from "@/lib/store";
import type { Banner } from "@/lib/types";

const Arrow = () => (
  <svg className="arr" width="22" height="10" viewBox="0 0 22 10" fill="none" aria-hidden>
    <path d="M0 5h20M16 1l4 4-4 4" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);

function Hero({ banner }: { banner: Banner }) {
  const common = { alt: "", fill: true, priority: true, quality: 85 } as const;
  const optim = (src: string) => !src.startsWith("/") && !src.startsWith("https://images.unsplash.com/");
  const desktop = getImageProps({ ...common, src: banner.image, sizes: "100vw", unoptimized: optim(banner.image) }).props;
  const mobileSrc = banner.imageMobile || banner.image;
  const mobile = getImageProps({ ...common, src: mobileSrc, sizes: "100vw", unoptimized: optim(mobileSrc) }).props;
  let i = 0;

  return (
    <section className="relative h-[100svh] min-h-[560px] overflow-hidden bg-ink text-white" aria-label="Campaña">
      <div className="hero-img absolute inset-0">
        <picture>
          <source media="(min-width: 768px)" srcSet={desktop.srcSet} sizes="100vw" />
          {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
          <img {...mobile} fetchPriority="high" className="photo h-full w-full object-cover" />
        </picture>
        <div className="absolute inset-0 bg-ink/30" />
      </div>

      {/* El título se apoya en el borde inferior y cruza la foto de lado a lado;
          la etiqueta y el botón ocupan el hueco que deja la primera línea. */}
      <div className="absolute inset-x-0 bottom-0 px-4 pb-6 md:px-8 md:pb-7">
        <div className="relative">
          <h1 className="display text-[clamp(3.6rem,18.6vw,8.5rem)] md:text-[clamp(6rem,13vw,16rem)]">
            {banner.title.split("\n").map((line, li) => (
              <span key={li} className="hero-line">
                {line.split(" ").map((w, wi) => (
                  <span key={wi} className="hero-word" style={{ "--i": i++ } as React.CSSProperties}>
                    {w}
                    {"\u00A0"}
                  </span>
                ))}
              </span>
            ))}
          </h1>
          <div className="hero-late mt-5 flex items-center justify-between gap-4 md:absolute md:right-0 md:top-[0.6vw] md:mt-0 md:flex-col md:items-end md:gap-5">
            {banner.subtitle && <p className="label">{banner.subtitle}</p>}
            {banner.cta && (
              <Link href={banner.link || "/shop"} className="btn btn-light">
                {banner.cta}
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const { featured, products, categories, banner, look } = getStore();
  const hero = banner("hero");
  const editorial = banner("editorial");
  const drop = (featured.length ? featured : products).slice(0, 4);
  const catCols = categories.length % 3 === 0 || categories.length > 4 ? "md:grid-cols-3" : "md:grid-cols-2";

  return (
    <>
      {hero ? <Hero banner={hero} /> : <div className="h-[var(--header-h)]" />}

      {/* LATEST DROP */}
      {drop.length > 0 && (
        <section className="px-4 pb-20 pt-14 md:px-8 md:pb-28 md:pt-20" aria-labelledby="latest-drop">
          <div className="mb-7 flex items-end justify-between gap-6 md:mb-10">
            <h2 id="latest-drop" className="display text-[clamp(3rem,7.4vw,7.5rem)]">
              <MaskText text="Último drop." />
            </h2>
            <Link href="/shop" className="label link-arrow shrink-0 pb-1 md:pb-3">
              <span className="hidden sm:inline">Ver todos los productos</span>
              <span className="sm:hidden">Ver todo</span>
              <Arrow />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-x-2 gap-y-9 md:grid-cols-4 md:gap-x-4">
            {drop.map((p, n) => (
              <FadeIn key={p.id} delay={n * 0.07} y={24}>
                <ProductCard product={p} sizes="(min-width: 768px) 25vw, 50vw" />
              </FadeIn>
            ))}
          </div>
        </section>
      )}

      {/* EDITORIAL CAMPAIGN */}
      {editorial && (
        <section className="px-0 md:px-8" aria-label="Campaña editorial">
          <ImageReveal from="left" className="relative h-[82svh] min-h-[480px] overflow-hidden text-white md:h-[88vh]">
            <div className="absolute inset-0 bg-ink" />
            <Photo src={editorial.imageMobile || editorial.image} alt="" sizes="100vw" className="md:hidden" />
            <Photo src={editorial.image} alt="" sizes="100vw" className="hidden md:block" />
            <div className="absolute inset-0 bg-ink/35" />
            <div className="absolute inset-0 flex flex-col justify-between p-4 md:p-8">
              <p className="label self-end text-white/80">ZDM / Campaña</p>
              <div>
                <h2 className="display text-[clamp(3.6rem,19vw,8rem)] md:text-[clamp(7rem,14.5vw,18rem)]">
                  <MaskText text={editorial.title} delay={0.35} />
                </h2>
                {editorial.cta && (
                  <Link href={editorial.link || "/shop"} className="label link-arrow mt-6 border-b border-white pb-2 md:mt-8">
                    {editorial.cta}
                    <Arrow />
                  </Link>
                )}
              </div>
            </div>
          </ImageReveal>
        </section>
      )}

      {/* SHOP BY CATEGORY */}
      {categories.length > 0 && (
        <section className="px-4 py-20 md:px-8 md:py-28" aria-labelledby="by-category">
          <h2 id="by-category" className="display mb-7 text-[clamp(3rem,7.4vw,7.5rem)] md:mb-10">
            <MaskText text="Categorías." />
          </h2>
          <ul className={`grid grid-cols-2 gap-2 md:gap-4 ${catCols}`}>
            {categories.map((c, n) => (
              <li key={c.id}>
                <ImageReveal from="bottom" delay={(n % 3) * 0.1} className="relative aspect-[3/4] md:aspect-[5/4]">
                  <Link href={`/shop?category=${c.slug}`} className="group absolute inset-0 block overflow-hidden bg-ink text-white">
                    <Photo src={c.image} alt="" sizes="(min-width: 768px) 50vw, 50vw" className="transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.045]" />
                    <div className="absolute inset-0 bg-ink/25" />
                    <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-3 md:p-6">
                      <h3 className="display text-[clamp(2rem,9vw,3rem)] md:text-[clamp(3.5rem,6vw,7rem)]">{c.name}</h3>
                      <span className="mb-1 transition-all duration-500 md:mb-3 md:-translate-x-3 md:opacity-0 md:group-hover:translate-x-0 md:group-hover:opacity-100 md:group-focus-visible:translate-x-0 md:group-focus-visible:opacity-100">
                        <svg className="w-6 md:w-10" viewBox="0 0 40 16" fill="none" aria-hidden>
                          <path d="M0 8h38M31 1l7 7-7 7" stroke="currentColor" strokeWidth="1.5" />
                        </svg>
                      </span>
                    </div>
                  </Link>
                </ImageReveal>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* SHOP THE LOOK */}
      {look && look.products.length > 0 && <ShopTheLook title={look.title} image={look.image} products={look.products} />}
    </>
  );
}
