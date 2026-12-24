import type { Metadata } from "next";
import { Suspense } from "react";
import { Catalog } from "@/components/Catalog";
import { getStore } from "@/lib/store";

export const metadata: Metadata = { title: "Tienda", description: "Todas las prendas ZDM." };

export default function ShopPage() {
  const { products, categories, collections, db } = getStore();
  const used = (key: "sizeId" | "colorId") => new Set(products.flatMap((p) => p.variants.map((v) => v[key])));
  return (
    <Suspense>
      <Catalog
        products={products}
        categories={categories.map(({ id, slug, name }) => ({ id, slug, name }))}
        collections={collections.map(({ id, slug, name }) => ({ id, slug, name }))}
        sizes={db.sizes.filter((s) => used("sizeId").has(s.id)).sort((a, b) => a.order - b.order)}
        colors={db.colors.filter((c) => used("colorId").has(c.id))}
      />
    </Suspense>
  );
}
