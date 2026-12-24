"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { CartItem, ProductView, Variant } from "@/lib/types";

type Ctx = {
  items: CartItem[];
  count: number;
  subtotal: number;
  ready: boolean;
  add: (p: ProductView, v: Variant, qty?: number) => void;
  setQty: (sku: string, qty: number) => void;
  remove: (sku: string) => void;
  clear: () => void;
  cartOpen: boolean;
  setCartOpen: (o: boolean) => void;
  quick: ProductView | null;
  openQuick: (p: ProductView | null) => void;
};

const StoreCtx = createContext<Ctx | null>(null);
const KEY = "zdm-cart-v1";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [quick, openQuick] = useState<ProductView | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (raw) setItems(JSON.parse(raw));
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify(items));
  }, [items, ready]);

  const add = useCallback((p: ProductView, v: Variant, qty = 1) => {
    setItems((prev) => {
      const found = prev.find((i) => i.sku === v.sku);
      if (found) {
        return prev.map((i) => (i.sku === v.sku ? { ...i, qty: Math.min(i.qty + qty, v.stock), max: v.stock } : i));
      }
      return [
        ...prev,
        {
          sku: v.sku,
          productId: p.id,
          slug: p.slug,
          name: p.name,
          image: p.images[0] ?? "",
          price: p.price,
          colorName: p.colors.find((c) => c.id === v.colorId)?.name ?? "",
          sizeLabel: p.sizes.find((s) => s.id === v.sizeId)?.label ?? "",
          qty: Math.min(qty, v.stock),
          max: v.stock,
        },
      ];
    });
    openQuick(null);
    setCartOpen(true);
  }, []);

  const setQty = useCallback((sku: string, qty: number) => {
    setItems((prev) => prev.map((i) => (i.sku === sku ? { ...i, qty: Math.max(1, Math.min(qty, i.max)) } : i)));
  }, []);
  const remove = useCallback((sku: string) => setItems((prev) => prev.filter((i) => i.sku !== sku)), []);
  const clear = useCallback(() => setItems([]), []);

  const value = useMemo<Ctx>(
    () => ({
      items,
      ready,
      count: items.reduce((n, i) => n + i.qty, 0),
      subtotal: items.reduce((n, i) => n + i.qty * i.price, 0),
      add,
      setQty,
      remove,
      clear,
      cartOpen,
      setCartOpen,
      quick,
      openQuick,
    }),
    [items, ready, add, setQty, remove, clear, cartOpen, quick],
  );

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreCtx);
  if (!ctx) throw new Error("useStore fuera de StoreProvider");
  return ctx;
}
