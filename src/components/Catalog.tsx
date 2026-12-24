"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CloseButton, Scrim, useOverlay } from "./Overlays";
import { ProductCard } from "./ProductCard";
import { formatPYG } from "@/lib/format";
import type { Color, ProductView, Size } from "@/lib/types";

type Opt = { id: string; slug: string; name: string };
type Props = { products: ProductView[]; categories: Opt[]; collections: Opt[]; sizes: Size[]; colors: Color[] };

const SORTS = [
  { id: "new", label: "Novedades" },
  { id: "price-asc", label: "Precio: menor a mayor" },
  { id: "price-desc", label: "Precio: mayor a menor" },
];

/** Menú de orden propio (sin el desplegable nativo del navegador). */
function SortMenu({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = SORTS.find((s) => s.id === value) ?? SORTS[0];

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-haspopup="listbox" aria-expanded={open} className="label flex h-12 items-center gap-2">
        <span className="hidden text-mute sm:inline">Ordenar</span>
        {current.label}
        <svg width="10" height="6" viewBox="0 0 10 6" fill="none" aria-hidden className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`}>
          <path d="M1 1l4 4 4-4" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            aria-label="Ordenar productos"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="absolute right-0 top-full z-40 mt-1 w-64 overflow-hidden rounded-[var(--radius)] border border-line bg-white p-1.5"
          >
            {SORTS.map((s) => {
              const on = s.id === current.id;
              return (
                <li key={s.id} role="option" aria-selected={on}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange(s.id);
                      setOpen(false);
                    }}
                    className={`label flex min-h-[44px] w-full items-center justify-between rounded-md px-3 text-left transition-colors ${on ? "bg-ink text-white" : "hover:bg-bone"}`}
                  >
                    {s.label}
                  </button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Catalog({ products, categories, collections, sizes, colors }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [open, setOpen] = useState(false);
  useOverlay(open, () => setOpen(false));

  // El estado de los filtros vive en la URL: se puede compartir y volver atrás.
  const get = (k: string) => params.get(k) ?? "";
  const list = (k: string) => get(k).split(",").filter(Boolean);
  const set = (patch: Record<string, string>) => {
    const next = new URLSearchParams(params.toString());
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };
  const toggle = (k: string, id: string) => {
    const cur = list(k);
    set({ [k]: (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]).join(",") });
  };

  const q = get("q").toLowerCase().trim();
  const category = get("category");
  const collection = get("collection");
  const fSizes = list("size");
  const fColors = list("color");
  const min = Number(get("min")) || 0;
  const max = Number(get("max")) || 0;
  const stockOnly = get("stock") === "1";
  const sort = get("sort") || "new";

  const result = useMemo(() => {
    const catId = categories.find((c) => c.slug === category)?.id;
    const colId = collections.find((c) => c.slug === collection)?.id;
    const out = products.filter((p) => {
      if (q && !`${p.name} ${p.categoryName}`.toLowerCase().includes(q)) return false;
      if (category && p.categoryId !== catId) return false;
      if (collection && p.collectionId !== colId) return false;
      if (min && p.price < min) return false;
      if (max && p.price > max) return false;
      if (stockOnly && !p.inStock) return false;
      if (fColors.length && !p.colors.some((c) => fColors.includes(c.id))) return false;
      // Talle: debe existir una variante con stock en alguno de los talles (y colores) elegidos.
      if (fSizes.length && !p.variants.some((v) => fSizes.includes(v.sizeId) && v.stock > 0 && (!fColors.length || fColors.includes(v.colorId)))) return false;
      return true;
    });
    if (sort === "price-asc") out.sort((a, b) => a.price - b.price);
    else if (sort === "price-desc") out.sort((a, b) => b.price - a.price);
    else out.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [products, params]);

  const chips: { label: string; clear: () => void }[] = [
    ...(q ? [{ label: `“${get("q")}”`, clear: () => set({ q: "" }) }] : []),
    ...(collection ? [{ label: collections.find((c) => c.slug === collection)?.name ?? collection, clear: () => set({ collection: "" }) }] : []),
    ...fSizes.map((id) => ({ label: `Talle ${sizes.find((s) => s.id === id)?.label ?? id}`, clear: () => toggle("size", id) })),
    ...fColors.map((id) => ({ label: colors.find((c) => c.id === id)?.name ?? id, clear: () => toggle("color", id) })),
    ...(min ? [{ label: `Desde ${formatPYG(min)}`, clear: () => set({ min: "" }) }] : []),
    ...(max ? [{ label: `Hasta ${formatPYG(max)}`, clear: () => set({ max: "" }) }] : []),
    ...(stockOnly ? [{ label: "Solo disponibles", clear: () => set({ stock: "" }) }] : []),
  ];
  const clearAll = () => router.replace(sort !== "new" ? `${pathname}?sort=${sort}` : pathname, { scroll: false });
  const title = category ? (categories.find((c) => c.slug === category)?.name ?? "Tienda") : get("sort") === "new" ? "Novedades" : "Toda la tienda";
  const pill = (on: boolean) =>
    `label shrink-0 rounded-full border px-4 py-2.5 transition-colors ${on ? "border-ink bg-ink text-white" : "border-line hover:border-ink"}`;

  return (
    <div className="px-4 pb-24 pt-[calc(var(--header-h)+2rem)] md:px-8 md:pt-[calc(var(--header-h)+3rem)]">
      <div className="flex items-end justify-between gap-4">
        <h1 className="display text-[clamp(3rem,7.4vw,7.5rem)]">{title}.</h1>
        <p className="label pb-1 text-mute md:pb-3" aria-live="polite">
          {result.length} {result.length === 1 ? "producto" : "productos"}
        </p>
      </div>

      <div className="no-scrollbar -mx-4 mt-6 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0">
        <button type="button" className={pill(!category)} onClick={() => set({ category: "" })}>
          Todo
        </button>
        {categories.map((c) => (
          <button key={c.id} type="button" className={pill(category === c.slug)} onClick={() => set({ category: c.slug })}>
            {c.name}
          </button>
        ))}
      </div>

      <div className="sticky top-[var(--header-h)] z-30 -mx-4 mt-5 flex items-center justify-between gap-3 border-y border-line bg-white px-4 md:-mx-8 md:px-8">
        <button type="button" onClick={() => setOpen(true)} className="label flex h-12 items-center gap-2">
          <svg width="16" height="10" viewBox="0 0 16 10" aria-hidden>
            <path d="M0 2h16M0 8h16" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="5" cy="2" r="2" fill="#fff" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="11" cy="8" r="2" fill="#fff" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          Filtros{chips.length ? ` (${chips.length})` : ""}
        </button>
        <SortMenu value={sort} onChange={(v) => set({ sort: v === "new" ? "" : v })} />
      </div>

      {chips.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {chips.map((c) => (
            <button key={c.label} type="button" onClick={c.clear} className="flex items-center gap-2 rounded-full bg-bone px-3.5 py-2 text-[12px]" aria-label={`Quitar filtro ${c.label}`}>
              {c.label}
              <span aria-hidden>×</span>
            </button>
          ))}
          <button type="button" onClick={clearAll} className="px-2 py-2 text-[12px] underline underline-offset-4">
            Limpiar todo
          </button>
        </div>
      )}

      {result.length === 0 ? (
        <div className="py-24 text-center">
          <p className="display text-4xl md:text-6xl">Sin resultados.</p>
          <p className="mt-4 text-sm text-mute">Ningún producto coincide con los filtros elegidos.</p>
          <button type="button" onClick={clearAll} className="btn mt-8">
            Limpiar filtros
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-x-2 gap-y-9 md:grid-cols-4 md:gap-x-4 md:gap-y-12">
          {result.map((p, i) => (
            <ProductCard key={p.id} product={p} sizes="(min-width: 768px) 25vw, 50vw" priority={i < 4} />
          ))}
        </div>
      )}

      <AnimatePresence>
        {open && (
          <>
            <Scrim onClick={() => setOpen(false)} />
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="Filtros"
              className="fixed inset-y-0 left-0 z-[70] flex w-full max-w-[420px] flex-col bg-white"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            >
              <header className="flex h-[var(--header-h)] shrink-0 items-center justify-between border-b border-line px-5">
                <h2 className="label">Filtros</h2>
                <CloseButton onClick={() => setOpen(false)} />
              </header>
              <div className="flex-1 space-y-8 overflow-y-auto p-5">
                <fieldset>
                  <legend className="label mb-3">Talle</legend>
                  <div className="grid grid-cols-4 gap-2">
                    {sizes.map((s) => {
                      const on = fSizes.includes(s.id);
                      return (
                        <button key={s.id} type="button" aria-pressed={on} onClick={() => toggle("size", s.id)} className={`h-12 rounded-[var(--radius)] border text-[13px] font-semibold ${on ? "border-ink bg-ink text-white" : "border-line hover:border-ink"}`}>
                          {s.label}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
                <fieldset>
                  <legend className="label mb-3">Color</legend>
                  <div className="flex flex-wrap gap-2">
                    {colors.map((c) => {
                      const on = fColors.includes(c.id);
                      return (
                        <button key={c.id} type="button" aria-pressed={on} onClick={() => toggle("color", c.id)} className={`flex h-12 items-center gap-2.5 rounded-[var(--radius)] border px-3.5 text-[13px] ${on ? "border-ink" : "border-line hover:border-ink"}`}>
                          <span className="h-4 w-4 rounded-full border border-line" style={{ background: c.hex }} />
                          {c.name}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
                <fieldset>
                  <legend className="label mb-3">Precio (Gs.)</legend>
                  <form
                    key={`${min}-${max}`}
                    className="flex items-center gap-2"
                    onSubmit={(e) => {
                      e.preventDefault();
                      const f = new FormData(e.currentTarget);
                      set({ min: String(f.get("min") || ""), max: String(f.get("max") || "") });
                    }}
                  >
                    <input name="min" type="number" inputMode="numeric" min={0} step={1000} defaultValue={min || ""} placeholder="Mínimo" aria-label="Precio mínimo" className="field" />
                    <span aria-hidden>—</span>
                    <input name="max" type="number" inputMode="numeric" min={0} step={1000} defaultValue={max || ""} placeholder="Máximo" aria-label="Precio máximo" className="field" />
                    <button type="submit" className="btn btn-outline min-h-[50px] px-4">
                      OK
                    </button>
                  </form>
                </fieldset>
                <label className="flex min-h-[48px] cursor-pointer items-center gap-3 text-[14px]">
                  <input type="checkbox" checked={stockOnly} onChange={(e) => set({ stock: e.target.checked ? "1" : "" })} className="h-5 w-5 accent-[#080808]" />
                  Mostrar solo disponibles
                </label>
              </div>
              <footer className="flex shrink-0 gap-2 border-t border-line p-5">
                <button type="button" onClick={clearAll} className="btn btn-outline flex-1 px-3">
                  Limpiar
                </button>
                <button type="button" onClick={() => setOpen(false)} className="btn flex-1 px-3">
                  Ver {result.length}
                </button>
              </footer>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
