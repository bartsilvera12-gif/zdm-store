"use client";

import Link from "next/link";
import { Photo } from "./Photo";
import { useStore } from "./StoreProvider";
import { formatPYG } from "@/lib/format";
import type { ProductView } from "@/lib/types";

export function ProductCard({ product, sizes, priority }: { product: ProductView; sizes: string; priority?: boolean }) {
  const { openQuick } = useStore();
  const [front, alt] = product.images;
  const sizeStock = (id: string) => product.variants.some((v) => v.sizeId === id && v.stock > 0);

  return (
    <article className="group relative">
      <div className="relative aspect-[4/5] overflow-hidden bg-bone">
        <Link href={`/product/${product.slug}`} aria-label={product.name} className="absolute inset-0">
          <Photo src={front} alt={product.name} sizes={sizes} priority={priority} />
          {alt && (
            <Photo
              src={alt}
              alt=""
              sizes={sizes}
              className="opacity-0 transition-opacity duration-500 ease-out group-hover:opacity-100"
            />
          )}
        </Link>
        {!product.inStock && (
          <span className="label absolute left-2.5 top-2.5 rounded-md bg-white px-2 py-1 text-[10px]">Agotado</span>
        )}
        {product.inStock && (
          <>
            {/* Desktop: aparece en hover / foco */}
            <button
              type="button"
              onClick={() => openQuick(product)}
              className="label absolute inset-x-2.5 bottom-2.5 hidden h-11 rounded-[var(--radius)] translate-y-2 bg-white text-ink opacity-0 transition-all duration-300 ease-out hover:bg-ink hover:text-white focus-visible:translate-y-0 focus-visible:opacity-100 group-hover:translate-y-0 group-hover:opacity-100 md:block"
            >
              Agregar rápido
            </button>
            {/* Mobile: siempre disponible */}
            <button
              type="button"
              aria-label={`Agregar rápido: ${product.name}`}
              onClick={() => openQuick(product)}
              className="absolute bottom-2 right-2 grid h-10 w-10 place-items-center rounded-[var(--radius)] bg-white text-ink md:hidden"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
                <path d="M7 1v12M1 7h12" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </button>
          </>
        )}
      </div>

      <div className="mt-3 flex items-start justify-between gap-3">
        <h3 className="text-[13px] font-semibold uppercase leading-snug tracking-wide">
          <Link href={`/product/${product.slug}`}>{product.name}</Link>
        </h3>
        <p className="shrink-0 text-[13px] tabular-nums">{formatPYG(product.price)}</p>
      </div>
      <div className="mt-1.5 flex items-center justify-between gap-3">
        <ul className="flex gap-2 text-[12px] text-mute" aria-label="Talles disponibles">
          {product.sizes.map((s) => (
            <li key={s.id} className={sizeStock(s.id) ? "" : "text-mute/45 line-through"}>
              {s.label}
            </li>
          ))}
        </ul>
        <ul className="flex gap-1.5" aria-label="Colores disponibles">
          {product.colors.map((c) => (
            <li key={c.id} title={c.name} className="h-3 w-3 border border-line" style={{ background: c.hex }}>
              <span className="sr-only">{c.name}</span>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}
