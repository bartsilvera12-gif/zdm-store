"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useStore } from "./StoreProvider";
import { DEPARTAMENTOS, formatPYG } from "@/lib/format";
import type { DeliveryMethod } from "@/lib/types";

/** Vacía la bolsa al llegar a la confirmación. */
export function ClearCart() {
  const { clear, ready } = useStore();
  useEffect(() => {
    if (ready) clear();
  }, [ready, clear]);
  return null;
}

type Pay = { id: string; name: string; instructions: string };

function Field({ label, name, error, ...rest }: { label: string; name: string; error?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="label mb-1.5 block">{label}</span>
      <input name={name} className={`field ${error ? "!border-ink" : ""}`} aria-invalid={!!error} aria-describedby={error ? `${name}-err` : undefined} {...rest} />
      {error && (
        <span id={`${name}-err`} className="mt-1.5 block text-[13px] font-semibold">
          {error}
        </span>
      )}
    </label>
  );
}

function Choice({ name, value, checked, onChange, title, detail }: { name: string; value: string; checked: boolean; onChange: () => void; title: string; detail?: string }) {
  return (
    <label className={`flex min-h-[56px] cursor-pointer items-center gap-3 rounded-[var(--radius)] border px-4 py-3 transition-colors ${checked ? "border-ink" : "border-line hover:border-ink"}`}>
      <input type="radio" name={name} value={value} checked={checked} onChange={onChange} className="h-4 w-4 accent-[#080808]" />
      <span className="flex-1 text-[14px] font-medium">{title}</span>
      {detail && <span className="text-[13px] tabular-nums text-mute">{detail}</span>}
    </label>
  );
}

export function CheckoutForm({ delivery, payment, hasCoupons }: { delivery: DeliveryMethod[]; payment: Pay[]; hasCoupons: boolean }) {
  const router = useRouter();
  const { items, subtotal, ready } = useStore();
  const [deliveryId, setDeliveryId] = useState(delivery[0]?.id ?? "");
  const [paymentId, setPaymentId] = useState(payment[0]?.id ?? "");
  const [coupon, setCoupon] = useState<{ code: string; discount: number } | null>(null);
  const [couponMsg, setCouponMsg] = useState("");
  const [error, setError] = useState<{ message: string; field?: string } | null>(null);
  const [sending, setSending] = useState(false);

  const method = delivery.find((d) => d.id === deliveryId);
  const shipping = method?.price ?? null;
  const total = subtotal - (coupon?.discount ?? 0) + (shipping ?? 0);
  const fieldErr = (f: string) => (error?.field === f ? error.message : undefined);
  const lines = items.map((i) => ({ sku: i.sku, qty: i.qty }));

  async function applyCoupon(code: string) {
    setCouponMsg("");
    if (!code.trim()) return setCoupon(null);
    const res = await fetch("/api/coupons", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code, items: lines }) });
    const data = await res.json();
    if (!res.ok) {
      setCoupon(null);
      return setCouponMsg(data.error);
    }
    setCoupon(data);
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const v = (k: string) => String(f.get(k) ?? "");
    setSending(true);
    setError(null);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: lines,
          customer: { name: v("name"), email: v("email"), phone: v("phone") },
          address: { line: v("line"), city: v("city"), department: v("department"), notes: v("notes") },
          deliveryId,
          paymentId,
          couponCode: coupon?.code ?? "",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError({ message: data.error, field: data.field });
        if (data.field) document.getElementsByName(data.field)[0]?.focus();
        return;
      }
      router.push(`/checkout/confirmacion/${data.id}`);
    } catch {
      setError({ message: "Sin conexión. Probá de nuevo." });
    } finally {
      setSending(false);
    }
  }

  const wrap = "px-4 pb-24 pt-[calc(var(--header-h)+2rem)] md:px-8 md:pt-[calc(var(--header-h)+3rem)]";

  if (ready && items.length === 0) {
    return (
      <div className={`${wrap} min-h-[70svh] text-center`}>
        <h1 className="display mt-10 text-5xl md:text-7xl">Tu bolsa está vacía.</h1>
        <Link href="/shop" className="btn mt-8">
          Ver productos
        </Link>
      </div>
    );
  }

  return (
    <div className={wrap}>
      <h1 className="display text-[clamp(3rem,7.4vw,7.5rem)]">Checkout.</h1>
      <form onSubmit={onSubmit} noValidate className="mt-8 grid gap-10 md:grid-cols-[minmax(0,1fr)_minmax(340px,38%)] md:gap-16">
        <div className="space-y-10">
          <fieldset className="space-y-4">
            <legend className="display mb-4 text-3xl">1. Tus datos</legend>
            <Field label="Nombre y apellido" name="name" autoComplete="name" required error={fieldErr("name")} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Email" name="email" type="email" autoComplete="email" inputMode="email" required error={fieldErr("email")} />
              <Field label="Teléfono" name="phone" type="tel" autoComplete="tel" inputMode="tel" required error={fieldErr("phone")} />
            </div>
          </fieldset>

          <fieldset>
            <legend className="display mb-4 text-3xl">2. Entrega</legend>
            {delivery.length === 0 && <p className="text-sm text-mute">No hay métodos de entrega configurados.</p>}
            <div className="space-y-2">
              {delivery.map((d) => (
                <Choice key={d.id} name="delivery" value={d.id} checked={deliveryId === d.id} onChange={() => setDeliveryId(d.id)} title={d.name} detail={d.price === null ? "Costo a confirmar" : d.price === 0 ? "Sin costo" : formatPYG(d.price)} />
              ))}
            </div>
            {method?.requiresAddress && (
              <div className="mt-4 space-y-4">
                <Field label="Dirección" name="line" autoComplete="street-address" required error={fieldErr("line")} />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Ciudad" name="city" autoComplete="address-level2" required error={fieldErr("city")} />
                  <label className="block">
                    <span className="label mb-1.5 block">Departamento</span>
                    <select name="department" className="field" defaultValue="" required aria-invalid={!!fieldErr("department")}>
                      <option value="" disabled>
                        Elegir
                      </option>
                      {DEPARTAMENTOS.map((d) => (
                        <option key={d}>{d}</option>
                      ))}
                    </select>
                    {fieldErr("department") && <span className="mt-1.5 block text-[13px] font-semibold">{fieldErr("department")}</span>}
                  </label>
                </div>
              </div>
            )}
            <label className="mt-4 block">
              <span className="label mb-1.5 block">Notas (opcional)</span>
              <textarea name="notes" rows={2} className="field" />
            </label>
          </fieldset>

          <fieldset>
            <legend className="display mb-4 text-3xl">3. Pago</legend>
            {payment.length === 0 && <p className="text-sm text-mute">No hay métodos de pago configurados.</p>}
            <div className="space-y-2">
              {payment.map((p) => (
                <Choice key={p.id} name="payment" value={p.id} checked={paymentId === p.id} onChange={() => setPaymentId(p.id)} title={p.name} />
              ))}
            </div>
            <p className="mt-3 text-[13px] text-mute">No se realiza ningún cobro en este paso. El pedido queda registrado con pago pendiente.</p>
          </fieldset>
        </div>

        <aside className="md:sticky md:top-[calc(var(--header-h)+2rem)] md:self-start">
          <div className="rounded-[var(--radius)] bg-bone p-5 md:p-7">
            <h2 className="display text-3xl">Resumen</h2>
            <ul className="mt-5 divide-y divide-line">
              {items.map((i) => (
                <li key={i.sku} className="flex gap-3 py-3">
                  <div className="relative h-20 w-16 shrink-0 bg-white">{i.image && <Image src={i.image} alt="" fill sizes="64px" className="photo object-cover" />}</div>
                  <div className="min-w-0 flex-1 text-[13px]">
                    <p className="font-semibold uppercase tracking-wide">{i.name}</p>
                    <p className="mt-0.5 text-[12px] text-mute">
                      {i.colorName} / {i.sizeLabel} · x{i.qty}
                    </p>
                  </div>
                  <p className="text-[13px] tabular-nums">{formatPYG(i.price * i.qty)}</p>
                </li>
              ))}
            </ul>

            {hasCoupons && (
              <div className="mt-4">
                <div className="flex gap-2">
                  <input id="coupon" name="coupon" placeholder="Cupón" aria-label="Cupón de descuento" className="field uppercase" onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), applyCoupon(e.currentTarget.value))} />
                  <button type="button" className="btn btn-outline min-h-[50px] px-4" onClick={() => applyCoupon((document.getElementById("coupon") as HTMLInputElement).value)}>
                    Aplicar
                  </button>
                </div>
                {(couponMsg || fieldErr("coupon")) && <p className="mt-1.5 text-[13px] font-semibold">{couponMsg || fieldErr("coupon")}</p>}
              </div>
            )}

            <dl className="mt-5 space-y-2 border-t border-line pt-4 text-[14px]">
              <div className="flex justify-between">
                <dt>Subtotal</dt>
                <dd className="tabular-nums">{formatPYG(subtotal)}</dd>
              </div>
              {coupon && (
                <div className="flex justify-between">
                  <dt>Cupón {coupon.code}</dt>
                  <dd className="tabular-nums">− {formatPYG(coupon.discount)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt>Entrega</dt>
                <dd className="tabular-nums">{!method ? "—" : shipping === null ? "A confirmar" : shipping === 0 ? "Sin costo" : formatPYG(shipping)}</dd>
              </div>
              <div className="flex justify-between border-t border-ink pt-3 text-base font-semibold">
                <dt>Total{method && shipping === null ? " (sin envío)" : ""}</dt>
                <dd className="tabular-nums">{formatPYG(total)}</dd>
              </div>
            </dl>

            {error && !error.field && (
              <p role="alert" className="mt-4 rounded-[var(--radius)] border border-ink p-3 text-[13px] font-semibold">
                {error.message}
              </p>
            )}
            <button type="submit" disabled={sending || !ready || !deliveryId || !paymentId} className="btn mt-5 w-full">
              {sending ? "Enviando…" : "Confirmar pedido"}
            </button>
          </div>
        </aside>
      </form>
    </div>
  );
}
