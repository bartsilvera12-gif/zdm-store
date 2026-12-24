import "server-only";
import { readDb } from "./db";
import type { Db, Product, ProductView } from "./types";

/** El contenido demo solo se muestra con el modo demostración activo. */
const show = (db: Db, x: { published: boolean; demo?: boolean }) =>
  x.published && (db.settings.demoMode || !x.demo);

export function toView(db: Db, p: Product): ProductView {
  const colorIds = [...new Set(p.variants.map((v) => v.colorId))];
  const sizeIds = [...new Set(p.variants.map((v) => v.sizeId))];
  const cat = db.categories.find((c) => c.id === p.categoryId);
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    description: p.description,
    price: p.price,
    images: p.images,
    categoryId: p.categoryId,
    categoryName: cat?.name ?? "",
    collectionId: p.collectionId,
    colors: db.colors.filter((c) => colorIds.includes(c.id)),
    sizes: db.sizes.filter((s) => sizeIds.includes(s.id)).sort((a, b) => a.order - b.order),
    variants: p.variants,
    material: p.material,
    care: p.care,
    createdAt: p.createdAt,
    inStock: p.variants.some((v) => v.stock > 0),
    sizeGuide: cat?.sizeGuide ?? null,
  };
}

export function getStore() {
  const db = readDb();
  const products = db.products
    .filter((p) => show(db, p))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((p) => toView(db, p));
  const byId = (ids: string[]) =>
    ids.map((id) => products.find((p) => p.id === id)).filter((p): p is ProductView => !!p);
  return {
    db,
    settings: db.settings,
    products,
    featured: db.products
      .filter((p) => show(db, p) && p.featured)
      .map((p) => toView(db, p)),
    categories: db.categories.filter((c) => show(db, c)).sort((a, b) => a.order - b.order),
    collections: db.collections.filter((c) => show(db, c)),
    campaigns: db.campaigns.filter((c) => show(db, c)),
    banner: (id: string) => db.banners.find((b) => b.id === id && show(db, b)),
    look: show(db, db.look) ? { ...db.look, products: byId(db.look.productIds) } : null,
    byId,
  };
}
