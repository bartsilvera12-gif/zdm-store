import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ClearCart } from "@/components/CheckoutForm";
import { readDb } from "@/lib/db";
import { formatPYG, waLink } from "@/lib/format";

export const metadata: Metadata = { title: "Pedido recibido", robots: { index: false } };

export default async function Confirmation({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = readDb();
  const o = db.orders.find((x) => x.id === id);
  if (!o) notFound();
  const pay = db.settings.paymentMethods.find((p) => p.id === o.paymentId);
  const row = "flex justify-between gap-4 py-2 text-[14px]";
  return (
    <div className="mx-auto max-w-2xl px-4 pb-24 pt-[calc(var(--header-h)+2.5rem)] md:pt-[calc(var(--header-h)+4rem)]">
      <ClearCart />
      <p className="label text-mute">Pedido {o.number}</p>
      <h1 className="display mt-3 text-[clamp(3rem,8vw,6rem)]">Pedido recibido.</h1>
      <p className="mt-5 text-[15px] leading-relaxed text-coal">
        Registramos tu pedido y reservamos las prendas. <strong>El pago está pendiente</strong>: todavía no se realizó ningún cobro.
        {pay?.instructions ? "" : " La tienda se va a comunicar con vos para coordinar el pago y la entrega."}
      </p>
      {pay?.instructions && <p className="mt-4 whitespace-pre-line rounded-[var(--radius)] bg-bone p-4 text-[14px] leading-relaxed">{pay.instructions}</p>}

      <ul className="mt-8 divide-y divide-line border-y border-line">
        {o.items.map((i) => (
          <li key={i.sku} className="flex justify-between gap-4 py-4 text-[14px]">
            <span>
              <span className="font-semibold uppercase tracking-wide">{i.name}</span>
              <span className="block text-[12px] text-mute">
                {i.colorName} / {i.sizeLabel} · x{i.qty}
              </span>
            </span>
            <span className="tabular-nums">{formatPYG(i.price * i.qty)}</span>
          </li>
        ))}
      </ul>
      <dl className="mt-4">
        <div className={row}>
          <dt>Subtotal</dt>
          <dd className="tabular-nums">{formatPYG(o.subtotal)}</dd>
        </div>
        {o.discount > 0 && (
          <div className={row}>
            <dt>Cupón {o.couponCode}</dt>
            <dd className="tabular-nums">− {formatPYG(o.discount)}</dd>
          </div>
        )}
        <div className={row}>
          <dt>{o.deliveryName}</dt>
          <dd className="tabular-nums">{o.deliveryPrice === null ? "A confirmar" : o.deliveryPrice === 0 ? "Sin costo" : formatPYG(o.deliveryPrice)}</dd>
        </div>
        <div className={`${row} border-t border-ink pt-3 text-base font-semibold`}>
          <dt>Total{o.deliveryPrice === null ? " (sin envío)" : ""}</dt>
          <dd className="tabular-nums">{formatPYG(o.total)}</dd>
        </div>
        <div className={`${row} text-mute`}>
          <dt>Pago</dt>
          <dd>{o.paymentName} — pendiente</dd>
        </div>
      </dl>

      <div className="mt-8 flex flex-col gap-2 sm:flex-row">
        {db.settings.whatsapp && (
          <a className="btn" href={waLink(db.settings.whatsapp, `Hola ZDM, hice el pedido ${o.number}.`)} target="_blank" rel="noopener noreferrer">
            Coordinar por WhatsApp
          </a>
        )}
        <Link href="/shop" className="btn btn-outline">
          Seguir comprando
        </Link>
      </div>
      <p className="mt-6 text-[12px] text-mute">Guardá tu número de pedido: con él y tu teléfono podés consultar el estado desde Cuenta.</p>
    </div>
  );
}
