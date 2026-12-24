"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Photo } from "../Photo";
import { FadeIn, ImageReveal, MaskText } from "../Reveal";
import { useStore } from "../StoreProvider";
import { VariantPicker, findVariant, initialChoice, type Choice } from "../VariantPicker";
import { formatPYG } from "@/lib/format";
import type { ProductView } from "@/lib/types";

function Detail({ product }: { product: ProductView }) {
  const { add } = useStore();
  const [choice, setChoice] = useState<Choice>(() => initialChoice(product));
  const variant = findVariant(product, choice);
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="grid grid-cols-[34%_minmax(0,1fr)] gap-4 md:gap-6"
    >
      <Link href={`/product/${product.slug}`} className="relative block aspect-[4/5] bg-bone" aria-label={product.name}>
        <Photo src={product.images[0]} alt={product.name} sizes="(min-width: 768px) 18vw, 38vw" />
      </Link>
      <div className="flex min-w-0 flex-col">
        <p className="label text-mute">{product.categoryName}</p>
        <h3 className="mt-1.5 text-[15px] font-semibold uppercase leading-snug tracking-wide">{product.name}</h3>
        <p className="mt-1 text-[14px] tabular-nums">{formatPYG(product.price)}</p>
        <div className="mt-5">
          <VariantPicker product={product} value={choice} onChange={setChoice} compact />
        </div>
        <div className="mt-5 flex flex-col gap-2 xl:flex-row">
          <button type="button" className="btn flex-1 px-4" disabled={!product.inStock || !variant} onClick={() => variant && add(product, variant)}>
            {!product.inStock ? "Agotado" : variant ? "Agregar" : "Elegí un talle"}
          </button>
          <Link href={`/product/${product.slug}`} className="btn btn-outline px-4">
            Ver ficha
          </Link>
        </div>
      </div>
    </motion.div>
  );
}

export function ShopTheLook({ title, image, products }: { title: string; image: string; products: ProductView[] }) {
  const [active, setActive] = useState(products[0].id);
  const current = products.find((p) => p.id === active) ?? products[0];

  return (
    <section className="bg-bone" aria-labelledby="shop-the-look">
      <div className="grid grid-cols-1 md:grid-cols-2">
        <ImageReveal from="top" className="relative aspect-[4/5] md:aspect-auto md:min-h-[92vh]">
          <Photo src={image} alt={`Outfit completo: ${title}`} sizes="(min-width: 768px) 50vw, 100vw" />
        </ImageReveal>

        <div className="flex min-w-0 flex-col justify-center px-4 py-12 md:px-12 md:py-16 lg:px-20">
          <p className="label text-mute">{title}</p>
          <h2 id="shop-the-look" className="display mt-3 text-[clamp(3rem,6.4vw,6.5rem)]">
            <MaskText text={"Comprá\nel look."} />
          </h2>

          <FadeIn x={32} delay={0.15} className="mt-8 md:mt-10">
            <ul className="flex gap-2" role="tablist" aria-label="Prendas del look">
              {products.map((p, n) => {
                const on = p.id === current.id;
                return (
                  <li key={p.id} className="w-[72px] md:w-[84px]">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={on}
                      aria-label={p.name}
                      onClick={() => setActive(p.id)}
                      className={`relative block aspect-[4/5] w-full bg-white outline outline-1 outline-offset-0 transition-[outline-color,opacity] ${on ? "outline-ink" : "opacity-60 outline-transparent hover:opacity-100"}`}
                    >
                      <Photo src={p.images[0]} alt="" sizes="84px" />
                    </button>
                    <span className="mt-1.5 block text-[11px] tabular-nums text-mute">0{n + 1}</span>
                  </li>
                );
              })}
            </ul>
            <div className="mt-6 border-t border-line pt-6">
              <AnimatePresence mode="wait">
                <Detail key={current.id} product={current} />
              </AnimatePresence>
            </div>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}
