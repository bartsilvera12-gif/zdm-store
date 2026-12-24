import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Card, Field, PageHead, Pill, SaveBar, Table, Thumb, Toggle, yesNo } from "@/components/admin/ui";
import { NAV, SAMPLE_COUPONS, SAMPLE_CUSTOMERS, SAMPLE_ORDERS } from "@/lib/admin-sample";
import { readDb } from "@/lib/db";
import { formatPYG } from "@/lib/format";

type Props = { params: Promise<{ module: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { module } = await params;
  return { title: NAV.find((n) => n.slug === module)?.label };
}

export default async function ModulePage({ params }: Props) {
  const { module } = await params;
  const db = readDb();
  const cat = (id: string) => db.categories.find((c) => c.id === id)?.name ?? "—";
  const stockOf = (p: (typeof db.products)[number]) => p.variants.reduce((n, v) => n + v.stock, 0);

  switch (module) {
    case "productos":
      return (
        <>
          <PageHead title="Productos" hint="Crear y editar prendas, fotos, variantes, precios, y decidir cuáles se publican o se destacan en la Home." action="Nuevo producto" />
          <Table
            head={["", "Producto", "Categoría", "Precio", "Stock", "Publicado", "En Home", ""]}
            rows={db.products.map((p) => [
              <Thumb key="t" src={p.images[0]} />,
              <span key="n" className="font-semibold">
                {p.name}
              </span>,
              cat(p.categoryId),
              formatPYG(p.price),
              stockOf(p),
              yesNo(p.published),
              yesNo(p.featured),
              <Link key="e" href={`/admin/productos/${p.id}`} className="group inline-flex items-center gap-2 rounded-full border border-line px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.1em] transition-colors hover:border-ink hover:bg-ink hover:text-white">
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
                  <path d="M8.2 1.6l2.2 2.2M1.5 10.5l.6-2.8 6.5-6.5 2.2 2.2-6.5 6.5-2.8.6z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
                </svg>
                Editar
              </Link>,
            ])}
          />
        </>
      );

    case "categorias":
      return (
        <>
          <PageHead title="Categorías" hint="Cada categoría tiene su fotografía para la Home y su guía de talles en centímetros." action="Nueva categoría" />
          <Table
            head={["", "Categoría", "Orden", "Productos", "Guía de talles", "Publicada"]}
            rows={db.categories.map((c) => [
              <Thumb key="t" src={c.image} />,
              <span key="n" className="font-semibold">
                {c.name}
              </span>,
              c.order,
              db.products.filter((p) => p.categoryId === c.id).length,
              c.sizeGuide ? <Pill>Cargada</Pill> : <Pill tone="outline">Sin cargar</Pill>,
              yesNo(c.published),
            ])}
          />
        </>
      );

    case "colecciones":
      return (
        <>
          <PageHead title="Colecciones" hint="Agrupan prendas por drop o temporada." action="Nueva colección" />
          <Table
            head={["Colección", "Temporada", "Productos", "Publicada"]}
            rows={db.collections.map((c) => [
              <span key="n" className="font-semibold">
                {c.name}
              </span>,
              c.season,
              db.products.filter((p) => p.collectionId === c.id).length,
              yesNo(c.published),
            ])}
          />
        </>
      );

    case "talles":
      return (
        <>
          <PageHead title="Talles" hint="Lista de talles disponibles para armar las variantes." action="Nuevo talle" />
          <Table head={["Talle", "Orden", "Variantes que lo usan"]} rows={[...db.sizes].sort((a, b) => a.order - b.order).map((s) => [<span key="n" className="font-semibold">{s.label}</span>, s.order, db.products.flatMap((p) => p.variants).filter((v) => v.sizeId === s.id).length])} />
        </>
      );

    case "colores":
      return (
        <>
          <PageHead title="Colores" hint="Colores disponibles para las variantes y los filtros de la tienda." action="Nuevo color" />
          <Table
            head={["", "Color", "Hex", "Variantes que lo usan"]}
            rows={db.colors.map((c) => [
              <span key="s" className="block h-7 w-7 rounded-md border border-line" style={{ background: c.hex }} />,
              <span key="n" className="font-semibold">
                {c.name}
              </span>,
              c.hex,
              db.products.flatMap((p) => p.variants).filter((v) => v.colorId === c.id).length,
            ])}
          />
        </>
      );

    case "inventario":
      return (
        <>
          <PageHead title="Inventario" hint="Stock por SKU, color y talle. Lo que se vende en la tienda se descuenta de acá." />
          <Table
            head={["SKU", "Producto", "Color", "Talle", "Stock", "Estado"]}
            rows={db.products.flatMap((p) =>
              p.variants.map((v) => [
                <code key="s" className="text-[12px]">
                  {v.sku}
                </code>,
                p.name,
                db.colors.find((c) => c.id === v.colorId)?.name ?? "—",
                db.sizes.find((s) => s.id === v.sizeId)?.label ?? "—",
                <input key="i" type="number" min={0} defaultValue={v.stock} aria-label={`Stock de ${v.sku}`} className="field !min-h-[40px] w-24" />,
                v.stock === 0 ? <Pill tone="solid">Agotado</Pill> : v.stock <= 3 ? <Pill>Últimas unidades</Pill> : <Pill tone="outline">En stock</Pill>,
              ]),
            )}
          />
          <SaveBar />
        </>
      );

    case "pedidos":
      return (
        <>
          <PageHead title="Pedidos" hint="Acá se ven los pedidos del checkout para confirmar el pago, preparar el envío y cambiar su estado. Las filas de abajo son ejemplos." />
          <Table
            head={["Pedido", "Fecha", "Cliente", "Prendas", "Total", "Estado", "Pago"]}
            rows={SAMPLE_ORDERS.map((o) => [<span key="n" className="font-semibold">{o.number}</span>, o.date, o.customer, o.items, formatPYG(o.total), <Pill key="s">{o.status}</Pill>, <Pill key="p" tone={o.payment === "Pagado" ? "solid" : "outline"}>{o.payment}</Pill>])}
          />
        </>
      );

    case "clientes":
      return (
        <>
          <PageHead title="Clientes" hint="Se arma solo a partir de los pedidos: datos de contacto, cantidad de compras y total. Las filas de abajo son ejemplos." />
          <Table head={["Cliente", "Contacto", "Ciudad", "Pedidos", "Total comprado"]} rows={SAMPLE_CUSTOMERS.map((c) => [<span key="n" className="font-semibold">{c.name}</span>, c.contact, c.city, c.orders, formatPYG(c.total)])} />
        </>
      );

    case "cupones":
      return (
        <>
          <PageHead title="Cupones y promociones" hint="Códigos de descuento por porcentaje o monto fijo, con fecha de vencimiento. Las filas de abajo son ejemplos; hoy no hay cupones activos." action="Nuevo cupón" />
          <Table head={["Código", "Tipo", "Valor", "Activo"]} rows={SAMPLE_COUPONS.map((c) => [<code key="c">{c.code}</code>, c.type, c.value, yesNo(c.active)])} />
        </>
      );

    case "banners":
      return (
        <>
          <PageHead title="Banners" hint="Fotos y textos de la portada y de la campaña editorial de la Home, sin tocar código." />
          <div className="grid gap-5 lg:grid-cols-2">
            {db.banners.map((b) => (
              <Card key={b.id}>
                <h2 className="display text-3xl">{b.name}</h2>
                <div className="mt-4 flex flex-wrap gap-2">
                  {[b.image, b.imageMobile, ...(b.slides ?? []).flatMap((s) => [s.image, s.imageMobile])].filter(Boolean).map((src, i) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={i} src={src.replace(/w=\d+/, "w=300")} alt="" loading="lazy" className="h-24 w-auto rounded-md object-cover" />
                  ))}
                  <button type="button" disabled className="grid h-24 w-24 place-items-center rounded-md border border-dashed border-line text-[12px] text-mute">
                    + Subir foto
                  </button>
                </div>
                <div className="mt-5 grid gap-4 md:grid-cols-2">
                  <Field label="Título" value={b.title} area wide />
                  <Field label="Etiqueta" value={b.subtitle} />
                  <Field label="Texto del botón" value={b.cta} />
                  <Field label="Enlace del botón" value={b.link} wide />
                </div>
                <div className="mt-3">
                  <Toggle label="Publicado" on={b.published} />
                </div>
              </Card>
            ))}
          </div>
          <SaveBar />
        </>
      );

    case "lookbook":
      return (
        <>
          <PageHead title="Lookbook" hint="Campañas por temporada: fotos verticales y horizontales, videos cortos y las prendas que aparecen en cada una." action="Nueva campaña" />
          <div className="space-y-5">
            {db.campaigns.map((c) => (
              <Card key={c.id}>
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <h2 className="display text-3xl">{c.title}</h2>
                  <p className="text-[13px] text-mute">
                    {c.season} · {c.items.length} piezas · {c.published ? "Publicada" : "Oculta"}
                  </p>
                </div>
                <ul className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-7">
                  {c.items.map((it, i) => (
                    <li key={i}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={it.src.replace(/w=\d+/, "w=300")} alt="" loading="lazy" className="aspect-[4/5] w-full rounded-md object-cover" />
                      <p className="mt-1.5 text-[11px] uppercase tracking-wide text-mute">
                        {it.layout} · {it.productIds.length} prendas
                      </p>
                    </li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>
        </>
      );

    case "shop-the-look": {
      const picked = db.products.filter((p) => db.look.productIds.includes(p.id));
      return (
        <>
          <PageHead title="Shop the Look" hint="La foto del outfit completo y las prendas del catálogo que lo componen." />
          <Card className="grid gap-6 md:grid-cols-[220px_1fr]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={db.look.image.replace(/w=\d+/, "w=500")} alt="" className="aspect-[4/5] w-full rounded-md object-cover" />
            <div>
              <Field label="Nombre del look" value={db.look.title} />
              <p className="label mb-2 mt-5 text-mute">Prendas del look</p>
              <ul className="space-y-2">
                {db.products.map((p) => (
                  <li key={p.id}>
                    <Toggle label={p.name} on={picked.includes(p)} />
                  </li>
                ))}
              </ul>
            </div>
          </Card>
          <SaveBar />
        </>
      );
    }

    case "configuracion": {
      const s = db.settings;
      return (
        <>
          <PageHead title="Configuración" hint="Datos de contacto, métodos de entrega y pago, y los textos de las páginas informativas." />
          <div className="grid gap-5 lg:grid-cols-2">
            <Card>
              <h2 className="display text-3xl">Contacto</h2>
              <div className="mt-4 grid gap-4">
                <Field label="WhatsApp (con código de país)" value={s.whatsapp} />
                <Field label="Instagram (URL)" value={s.instagram} />
                <Field label="Email" value={s.email} />
              </div>
            </Card>
            <Card>
              <h2 className="display text-3xl">Entrega</h2>
              <ul className="mt-3 divide-y divide-line">
                {s.deliveryMethods.map((d) => (
                  <li key={d.id} className="flex items-center justify-between gap-3 py-3 text-[14px]">
                    <span>{d.name}</span>
                    <span className="flex items-center gap-3 text-mute">
                      {d.price === null ? "Costo a confirmar" : d.price === 0 ? "Sin costo" : formatPYG(d.price)} {yesNo(d.enabled, "Activo", "Inactivo")}
                    </span>
                  </li>
                ))}
              </ul>
              <h2 className="display mt-6 text-3xl">Pago</h2>
              <ul className="mt-3 divide-y divide-line">
                {s.paymentMethods.map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-3 py-3 text-[14px]">
                    <span>{p.name}</span>
                    {p.kind === "gateway" ? <Pill tone="outline">Pasarela sin integrar</Pill> : yesNo(p.enabled, "Activo", "Inactivo")}
                  </li>
                ))}
              </ul>
            </Card>
            <Card className="lg:col-span-2">
              <h2 className="display text-3xl">Textos del sitio</h2>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <Field label="Nosotros" value={s.aboutText} area />
                <Field label="Contacto" value={s.contactText} area />
                <Field label="Envíos" value={s.enviosText} area />
                <Field label="Cambios y devoluciones" value={s.cambiosText} area />
                <Field label="Términos" value={s.terminosText} area />
                <Field label="Privacidad" value={s.privacidadText} area />
              </div>
            </Card>
          </div>
          <SaveBar />
        </>
      );
    }

    default:
      notFound();
  }
}
