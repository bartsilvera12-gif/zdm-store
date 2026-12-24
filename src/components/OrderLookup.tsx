"use client";

import { useState } from "react";
import { formatPYG } from "@/lib/format";

type Result = {
  number: string;
  createdAt: string;
  status: string;
  paymentStatus: string;
  total: number;
  deliveryName: string;
  items: { name: string; sizeLabel: string; colorName: string; qty: number }[];
};

export function OrderLookup() {
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/orders/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ number: f.get("number"), phone: f.get("phone") }),
      });
      const data = await res.json();
      if (res.ok) setResult(data);
      else setError(data.error);
    } catch {
      setError("Sin conexión. Probá de nuevo.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <form onSubmit={onSubmit} className="mt-8 grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <label className="block">
          <span className="label mb-1.5 block">Número de pedido</span>
          <input name="number" required placeholder="ZDM-1001" className="field uppercase" />
        </label>
        <label className="block">
          <span className="label mb-1.5 block">Teléfono</span>
          <input name="phone" type="tel" inputMode="tel" required className="field" />
        </label>
        <button type="submit" disabled={loading} className="btn min-h-[50px]">
          {loading ? "Buscando…" : "Consultar"}
        </button>
      </form>
      {error && (
        <p role="alert" className="mt-5 text-[14px] font-semibold">
          {error}
        </p>
      )}
      {result && (
        <div className="mt-8 rounded-[var(--radius)] bg-bone p-5 md:p-7" aria-live="polite">
          <p className="label text-mute">
            {result.number} · {new Date(result.createdAt).toLocaleDateString("es-PY")}
          </p>
          <p className="display mt-2 text-4xl">{result.status}</p>
          <p className="mt-2 text-[14px]">
            Pago: {result.paymentStatus} · {result.deliveryName} · {formatPYG(result.total)}
          </p>
          <ul className="mt-4 border-t border-line pt-3 text-[14px]">
            {result.items.map((i, n) => (
              <li key={n} className="py-1">
                {i.name} — {i.colorName} / {i.sizeLabel} · x{i.qty}
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
