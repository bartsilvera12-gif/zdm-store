import Link from "next/link";
import { Card, PageHead, Pill, Table } from "@/components/admin/ui";
import { SAMPLE_ORDERS } from "@/lib/admin-sample";
import { readDb } from "@/lib/db";
import { formatPYG } from "@/lib/format";

export default function Dashboard() {
  const db = readDb();
  const variants = db.products.flatMap((p) => p.variants.map((v) => ({ ...v, product: p.name })));
  const low = variants.filter((v) => v.stock > 0 && v.stock <= 2);
  const stats = [
    { label: "Productos publicados", value: db.products.filter((p) => p.published).length, href: "/admin/productos" },
    { label: "Unidades en stock", value: variants.reduce((n, v) => n + v.stock, 0), href: "/admin/inventario" },
    { label: "Variantes agotadas", value: variants.filter((v) => v.stock === 0).length, href: "/admin/inventario" },
    { label: "Pedidos pendientes (ejemplo)", value: SAMPLE_ORDERS.filter((o) => o.status === "Pendiente").length, href: "/admin/pedidos" },
  ];
  return (
    <>
      <PageHead title="Dashboard" hint="Resumen de la tienda. El catálogo y el stock salen de los datos de ejemplo cargados; los pedidos son ficticios." />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="rounded-[14px] bg-white p-5 transition-colors hover:bg-ink hover:text-white">
            <p className="display text-6xl">{s.value}</p>
            <p className="label mt-3 opacity-70">{s.label}</p>
          </Link>
        ))}
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <h2 className="label mb-3 text-mute">Últimos pedidos (ejemplo)</h2>
          <Table head={["Pedido", "Cliente", "Total", "Estado"]} rows={SAMPLE_ORDERS.map((o) => [<span key="n" className="font-semibold">{o.number}</span>, o.customer, formatPYG(o.total), <Pill key="s">{o.status}</Pill>])} />
        </div>
        <div>
          <h2 className="label mb-3 text-mute">Stock bajo</h2>
          <Card>
            {low.length === 0 ? (
              <p className="text-[14px] text-mute">Ninguna variante con stock bajo.</p>
            ) : (
              <ul className="divide-y divide-line text-[14px]">
                {low.slice(0, 8).map((v) => (
                  <li key={v.sku} className="flex justify-between gap-3 py-2.5">
                    <span>
                      {v.product} <span className="text-mute">· {v.sizeId.toUpperCase()}</span>
                    </span>
                    <span className="font-semibold tabular-nums">{v.stock}</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}
