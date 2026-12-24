"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useStore } from "./StoreProvider";
import { VariantPicker, findVariant, initialChoice, type Choice } from "./VariantPicker";
import { formatPYG } from "@/lib/format";
import type { ProductView, SizeGuide } from "@/lib/types";

const EXPO = [0.16, 1, 0.3, 1] as const;

/** Bloquea el scroll del fondo y cierra con Escape mientras un panel está abierto. */
export function useOverlay(open: boolean, close: () => void) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, close]);
}

export function Scrim({ onClick }: { onClick: () => void }) {
  return (
    <motion.div
      className="fixed inset-0 z-[60] bg-ink/45"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      onClick={onClick}
      aria-hidden
    />
  );
}

export function CloseButton({ onClick, label = "Cerrar" }: { onClick: () => void; label?: string }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} className="-mr-2 grid h-11 w-11 place-items-center">
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
        <path d="M2 2l12 12M14 2L2 14" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    </button>
  );
}

const thumb = (src: string) => (
  <Image src={src} alt="" fill sizes="96px" className="photo object-cover" unoptimized={!src.startsWith("/") && !src.includes("images.unsplash.com")} />
);

/* ───────────── Carrito ───────────── */
export function CartDrawer() {
  const { items, subtotal, count, setQty, remove, cartOpen, setCartOpen } = useStore();
  const close = () => setCartOpen(false);
  useOverlay(cartOpen, close);

  return (
    <AnimatePresence>
      {cartOpen && (
        <>
          <Scrim onClick={close} />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Bolsa de compras"
            className="fixed inset-y-0 right-0 z-[70] flex w-full max-w-[440px] flex-col bg-white"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.55, ease: EXPO }}
          >
            <header className="flex h-[var(--header-h)] shrink-0 items-center justify-between border-b border-line px-5">
              <h2 className="label">Bolsa ({count})</h2>
              <CloseButton onClick={close} />
            </header>

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-6 px-5 text-center">
                <p className="display text-4xl">Tu bolsa está vacía.</p>
                <Link href="/shop" onClick={close} className="btn">
                  Ver productos
                </Link>
              </div>
            ) : (
              <>
                <ul className="flex-1 divide-y divide-line overflow-y-auto px-5">
                  {items.map((i) => (
                    <li key={i.sku} className="flex gap-4 py-5">
                      <Link href={`/product/${i.slug}`} onClick={close} className="relative h-[120px] w-24 shrink-0 bg-bone">
                        {i.image && thumb(i.image)}
                      </Link>
                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex justify-between gap-3">
                          <p className="text-[13px] font-semibold uppercase leading-snug tracking-wide">{i.name}</p>
                          <p className="shrink-0 text-[13px] tabular-nums">{formatPYG(i.price * i.qty)}</p>
                        </div>
                        <p className="mt-1 text-[12px] text-mute">
                          {i.colorName} / {i.sizeLabel}
                        </p>
                        <div className="mt-auto flex items-center justify-between">
                          <div className="flex items-center rounded-[var(--radius)] border border-line">
                            <button type="button" aria-label="Quitar una unidad" disabled={i.qty <= 1} onClick={() => setQty(i.sku, i.qty - 1)} className="h-10 w-10 disabled:text-line">
                              −
                            </button>
                            <span className="w-8 text-center text-[13px] tabular-nums" aria-live="polite">
                              {i.qty}
                            </span>
                            <button type="button" aria-label="Agregar una unidad" disabled={i.qty >= i.max} onClick={() => setQty(i.sku, i.qty + 1)} className="h-10 w-10 disabled:text-line">
                              +
                            </button>
                          </div>
                          <button type="button" onClick={() => remove(i.sku)} className="py-2 text-[12px] text-mute underline underline-offset-4 hover:text-ink">
                            Eliminar
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
                <footer className="shrink-0 space-y-3 border-t border-line p-5">
                  <div className="flex items-baseline justify-between">
                    <span className="label">Subtotal</span>
                    <span className="text-base font-semibold tabular-nums">{formatPYG(subtotal)}</span>
                  </div>
                  <p className="text-[12px] text-mute">El envío se define en el checkout.</p>
                  <Link href="/checkout" onClick={close} className="btn w-full">
                    Finalizar compra
                  </Link>
                  <button type="button" onClick={close} className="btn btn-outline w-full">
                    Continuar comprando
                  </button>
                </footer>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

/* ───────────── Quick add ───────────── */
function QuickAddBody({ product }: { product: ProductView }) {
  const { add, openQuick } = useStore();
  const [choice, setChoice] = useState<Choice>(() => initialChoice(product));
  const variant = findVariant(product, choice);
  return (
    <>
      <header className="flex items-start justify-between gap-4">
        <div className="flex gap-4">
          <div className="relative h-24 w-[76px] shrink-0 bg-bone">{product.images[0] && thumb(product.images[0])}</div>
          <div>
            <p className="text-[13px] font-semibold uppercase tracking-wide">{product.name}</p>
            <p className="mt-1 text-[13px] tabular-nums">{formatPYG(product.price)}</p>
            <Link href={`/product/${product.slug}`} onClick={() => openQuick(null)} className="mt-2 inline-block text-[12px] text-mute underline underline-offset-4">
              Ver ficha completa
            </Link>
          </div>
        </div>
        <CloseButton onClick={() => openQuick(null)} />
      </header>
      <div className="mt-6">
        <VariantPicker product={product} value={choice} onChange={setChoice} compact />
      </div>
      <button type="button" disabled={!variant || variant.stock === 0} onClick={() => variant && add(product, variant)} className="btn mt-6 w-full">
        {variant ? "Agregar a la bolsa" : "Elegí un talle"}
      </button>
    </>
  );
}

export function QuickAdd() {
  const { quick, openQuick } = useStore();
  const close = () => openQuick(null);
  useOverlay(!!quick, close);
  return (
    <AnimatePresence>
      {quick && (
        <>
          <Scrim onClick={close} />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`Agregar ${quick.name}`}
            className="fixed inset-x-0 bottom-0 z-[70] bg-white p-5 pb-7 md:inset-x-auto md:bottom-6 md:right-6 md:w-[400px] md:p-6"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "110%" }}
            transition={{ duration: 0.45, ease: EXPO }}
          >
            <QuickAddBody key={quick.id} product={quick} />
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

/* ───────────── Guía de talles ───────────── */
export function SizeGuideModal({ open, onClose, guide, category }: { open: boolean; onClose: () => void; guide: SizeGuide; category: string }) {
  useOverlay(open, onClose);
  return (
    <AnimatePresence>
      {open && (
        <>
          <Scrim onClick={onClose} />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Guía de talles"
            className="fixed inset-x-0 bottom-0 z-[70] max-h-[85svh] overflow-y-auto bg-white p-5 md:inset-auto md:left-1/2 md:top-1/2 md:w-[min(640px,92vw)] md:-translate-x-1/2 md:-translate-y-1/2 md:p-8"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.35, ease: EXPO }}
          >
            <header className="flex items-start justify-between">
              <div>
                <p className="label text-mute">{category}</p>
                <h2 className="display mt-2 text-4xl">Guía de talles</h2>
              </div>
              <CloseButton onClick={onClose} />
            </header>
            {guide && guide.rows.length > 0 ? (
              <>
                <div className="mt-6 overflow-x-auto">
                  <table className="w-full min-w-[420px] border-collapse text-left text-[13px]">
                    <thead>
                      <tr>
                        {guide.columns.map((c) => (
                          <th key={c} className="label border-b border-ink py-3 pr-4">
                            {c}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {guide.rows.map((r, i) => (
                        <tr key={i}>
                          {r.map((cell, j) => (
                            <td key={j} className={`border-b border-line py-3 pr-4 tabular-nums ${j === 0 ? "font-semibold" : ""}`}>
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="mt-4 text-[12px] text-mute">Medidas en centímetros.</p>
              </>
            ) : (
              <p className="mt-6 text-sm text-mute">
                La tabla de medidas de esta categoría todavía no fue cargada. Se configura desde el panel, en Categorías.
              </p>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
