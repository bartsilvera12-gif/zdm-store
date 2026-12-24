import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Card, Field, PageHead, SaveBar, Toggle } from "@/components/admin/ui";
import { readDb } from "@/lib/db";

export const metadata: Metadata = { title: "Editar producto" };

export default async function ProductEdit({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = readDb();
  const p = db.products.find((x) => x.id === id);
  if (!p) notFound();
  const select = "field";
  return (
    <>
      <PageHead title={p.name} hint="Ficha del producto: datos, fotografías y variantes con SKU y stock por color y talle." />
      <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        <Card>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Nombre" value={p.name} wide />
            <Field label="Precio en guaraníes" value={p.price} />
            <label className="block">
              <span className="label mb-1.5 block text-mute">Categoría</span>
              <select className={select} defaultValue={p.categoryId}>
                {db.categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="block md:col-span-2">
              <span className="label mb-1.5 block text-mute">Colección</span>
              <select className={select} defaultValue={p.collectionId}>
                {db.collections.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <Field label="Descripción" value={p.description} area wide />
            <Field label="Material y composición" value={p.material} area />
            <Field label="Cuidados" value={p.care} area />
          </div>
          <div className="mt-4 flex flex-wrap gap-x-8">
            <Toggle label="Publicado" on={p.published} />
            <Toggle label="Destacar en Home" on={p.featured} />
          </div>
        </Card>

        <div className="space-y-5">
          <Card>
            <h2 className="label mb-3 text-mute">Fotografías</h2>
            <div className="grid grid-cols-3 gap-2">
              {p.images.map((src, i) => (
                <figure key={i}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src.replace(/w=\d+/, "w=300")} alt="" className="aspect-[4/5] w-full rounded-md object-cover" />
                  <figcaption className="mt-1 text-[11px] uppercase tracking-wide text-mute">{i === 0 ? "Frontal" : i === 1 ? "Hover" : "Galería"}</figcaption>
                </figure>
              ))}
              <button type="button" disabled className="grid aspect-[4/5] place-items-center rounded-md border border-dashed border-line text-[12px] text-mute">
                + Subir foto
              </button>
            </div>
          </Card>
          <Card>
            <h2 className="label mb-3 text-mute">Variantes</h2>
            <ul className="divide-y divide-line">
              {p.variants.map((v) => (
                <li key={v.sku} className="grid grid-cols-[1fr_auto_auto_72px] items-center gap-3 py-2 text-[13px]">
                  <code className="truncate text-[12px]">{v.sku}</code>
                  <span>{db.colors.find((c) => c.id === v.colorId)?.name}</span>
                  <span className="font-semibold">{db.sizes.find((s) => s.id === v.sizeId)?.label}</span>
                  <input type="number" min={0} defaultValue={v.stock} aria-label={`Stock de ${v.sku}`} className="field !min-h-[38px] !px-2" />
                </li>
              ))}
            </ul>
            <button type="button" disabled className="mt-3 text-[13px] text-mute underline underline-offset-4">
              + Agregar variante
            </button>
          </Card>
        </div>
      </div>
      <SaveBar back="/admin/productos" />
    </>
  );
}
