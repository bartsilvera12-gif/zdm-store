"use client";

import type { ProductView, Variant } from "@/lib/types";

export type Choice = { colorId: string; sizeId: string | null };

export const initialChoice = (p: ProductView): Choice => ({
  // El color se preselecciona (solo define qué stock se muestra); el talle nunca.
  colorId: (p.colors.find((c) => p.variants.some((v) => v.colorId === c.id && v.stock > 0)) ?? p.colors[0])?.id ?? "",
  sizeId: null,
});

export const findVariant = (p: ProductView, c: Choice): Variant | undefined =>
  c.sizeId ? p.variants.find((v) => v.colorId === c.colorId && v.sizeId === c.sizeId) : undefined;

export function VariantPicker({
  product,
  value,
  onChange,
  onSizeGuide,
  compact,
}: {
  product: ProductView;
  value: Choice;
  onChange: (c: Choice) => void;
  onSizeGuide?: () => void;
  compact?: boolean;
}) {
  const color = product.colors.find((c) => c.id === value.colorId);
  const stockOf = (sizeId: string) =>
    product.variants.find((v) => v.colorId === value.colorId && v.sizeId === sizeId)?.stock ?? 0;

  return (
    <div className="space-y-5">
      {product.colors.length > 0 && (
        <fieldset>
          <legend className="label mb-2.5">
            Color <span className="ml-2 font-normal text-mute">{color?.name}</span>
          </legend>
          <div className="flex flex-wrap gap-2.5">
            {product.colors.map((c) => {
              const active = c.id === value.colorId;
              return (
                <button
                  key={c.id}
                  type="button"
                  aria-label={c.name}
                  aria-pressed={active}
                  onClick={() => onChange({ colorId: c.id, sizeId: null })}
                  className={`grid h-11 w-11 place-items-center rounded-[var(--radius)] border transition-colors ${active ? "border-ink" : "border-transparent hover:border-line"}`}
                >
                  <span className="block h-7 w-7 rounded-md border border-line" style={{ background: c.hex }} />
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      <fieldset>
        <div className="mb-2.5 flex items-center justify-between">
          <legend className="label float-left">Talle</legend>
          {onSizeGuide && (
            <button type="button" onClick={onSizeGuide} className="text-[12px] underline underline-offset-4 hover:no-underline">
              Guía de talles
            </button>
          )}
        </div>
        <div className={`grid gap-2 ${compact ? "grid-cols-4" : "grid-cols-4 sm:grid-cols-5"}`}>
          {product.sizes.map((s) => {
            const stock = stockOf(s.id);
            const active = value.sizeId === s.id;
            return (
              <button
                key={s.id}
                type="button"
                disabled={stock === 0}
                aria-pressed={active}
                aria-label={stock === 0 ? `${s.label}, agotado` : `Talle ${s.label}`}
                onClick={() => onChange({ ...value, sizeId: s.id })}
                className={`relative h-[52px] rounded-[var(--radius)] border text-[13px] font-semibold tracking-wide transition-colors ${
                  active
                    ? "border-ink bg-ink text-white"
                    : stock === 0
                      ? "border-line text-mute/60 line-through"
                      : "border-line hover:border-ink"
                }`}
              >
                {s.label}
              </button>
            );
          })}
        </div>
      </fieldset>
    </div>
  );
}
