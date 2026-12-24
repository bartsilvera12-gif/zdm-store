"use client";

import { useEffect, useRef, useState } from "react";
import { SizeGuideModal } from "./Overlays";
import { useStore } from "./StoreProvider";
import { VariantPicker, findVariant, initialChoice, type Choice } from "./VariantPicker";
import { formatPYG, waLink } from "@/lib/format";
import type { ProductView } from "@/lib/types";

function Accordion({ title, children, open }: { title: string; children: React.ReactNode; open?: boolean }) {
  return (
    <details className="group border-b border-line" open={open}>
      <summary className="label flex min-h-[56px] cursor-pointer list-none items-center justify-between [&::-webkit-details-marker]:hidden">
        {title}
        <svg width="12" height="12" viewBox="0 0 12 12" className="transition-transform duration-300 group-open:rotate-45" aria-hidden>
          <path d="M6 0v12M0 6h12" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </summary>
      <div className="whitespace-pre-line pb-5 text-[14px] leading-relaxed text-coal">{children}</div>
    </details>
  );
}

const Pending = ({ what }: { what: string }) => <span className="text-mute">{what}: información todavía no cargada para este producto.</span>;

export function BuyPanel({
  product,
  deliveryNames,
  enviosText,
  whatsapp,
}: {
  product: ProductView;
  deliveryNames: string[];
  enviosText: string;
  whatsapp: string;
}) {
  const { add } = useStore();
  const [choice, setChoice] = useState<Choice>(() => initialChoice(product));
  const [qty, setQty] = useState(1);
  const [guide, setGuide] = useState(false);
  const [needSize, setNeedSize] = useState(false);
  const variant = findVariant(product, choice);
  const stock = variant?.stock ?? 0;

  // Barra de compra fija en mobile cuando el botón principal sale de pantalla.
  const btnRef = useRef<HTMLDivElement>(null);
  const [stuck, setStuck] = useState(false);
  useEffect(() => {
    const el = btnRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setStuck(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const change = (c: Choice) => {
    setChoice(c);
    setQty(1);
    setNeedSize(false);
  };
  const submit = () => {
    if (!variant) {
      setNeedSize(true);
      document.getElementById("buy-options")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    add(product, variant, qty);
  };

  const cta = !product.inStock ? "Agotado" : "Agregar a la bolsa";

  return (
    <div>
      <h1 className="display text-[clamp(2.8rem,4.6vw,4.75rem)]">{product.name}</h1>
      <p className="mt-3 text-lg tabular-nums">{formatPYG(product.price)}</p>

      <div id="buy-options" className="mt-8">
        <VariantPicker product={product} value={choice} onChange={change} onSizeGuide={() => setGuide(true)} />
      </div>

      <p className="mt-3 min-h-[20px] text-[13px]" role="status">
        {needSize && !variant ? (
          <span className="font-semibold">Elegí un talle para continuar.</span>
        ) : variant ? (
          stock === 0 ? (
            <span className="text-mute">Sin stock en este talle.</span>
          ) : stock <= 3 ? (
            <span>
              {stock === 1 ? "Última unidad" : `Últimas ${stock} unidades`} en este talle.
            </span>
          ) : (
            <span className="text-mute">En stock.</span>
          )
        ) : null}
      </p>

      <div ref={btnRef} className="mt-4 flex gap-2">
        <div className="flex shrink-0 items-center rounded-[var(--radius)] border border-line" aria-label="Cantidad">
          <button type="button" aria-label="Quitar una unidad" disabled={qty <= 1} onClick={() => setQty(qty - 1)} className="h-[52px] w-11 disabled:text-line">
            −
          </button>
          <span className="w-7 text-center text-[14px] tabular-nums" aria-live="polite">
            {qty}
          </span>
          <button type="button" aria-label="Agregar una unidad" disabled={!variant || qty >= stock} onClick={() => setQty(qty + 1)} className="h-[52px] w-11 disabled:text-line">
            +
          </button>
        </div>
        <button type="button" onClick={submit} disabled={!product.inStock || (!!variant && stock === 0)} className="btn flex-1">
          {cta}
        </button>
      </div>

      {whatsapp && (
        <a href={waLink(whatsapp, `Hola ZDM, consulto por: ${product.name}`)} target="_blank" rel="noopener noreferrer" className="btn btn-outline mt-2 w-full">
          Consultar por WhatsApp
        </a>
      )}

      <div className="mt-10 border-t border-line">
        <Accordion title="Descripción" open>
          {product.description || <Pending what="Descripción" />}
        </Accordion>
        <Accordion title="Material y composición">{product.material || <Pending what="Material" />}</Accordion>
        <Accordion title="Cuidados">{product.care || <Pending what="Cuidados" />}</Accordion>
        <Accordion title="Envíos">
          {enviosText || (
            <>
              {deliveryNames.length > 0 && `Opciones de entrega: ${deliveryNames.join(", ")}.\n`}
              <span className="text-mute">Los costos y plazos de envío se confirman en el checkout.</span>
            </>
          )}
        </Accordion>
      </div>

      {/* Mobile: compra siempre a mano */}
      <div
        className={`fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t border-line bg-white p-3 transition-transform duration-300 md:hidden ${
          stuck ? "translate-y-0" : "translate-y-full"
        }`}
        aria-hidden={!stuck}
      >
        <div className="min-w-0 flex-1">
          <p className="truncate text-[12px] font-semibold uppercase tracking-wide">{product.name}</p>
          <p className="text-[12px] tabular-nums text-mute">
            {formatPYG(product.price)}
            {variant ? ` · Talle ${product.sizes.find((s) => s.id === variant.sizeId)?.label}` : ""}
          </p>
        </div>
        <button type="button" tabIndex={stuck ? 0 : -1} onClick={submit} disabled={!product.inStock} className="btn min-h-[48px] px-5">
          {variant || !product.inStock ? cta : "Elegir talle"}
        </button>
      </div>

      <SizeGuideModal open={guide} onClose={() => setGuide(false)} guide={product.sizeGuide} category={product.categoryName} />
    </div>
  );
}
