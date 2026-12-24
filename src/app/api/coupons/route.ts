import { NextResponse } from "next/server";
import { readDb } from "@/lib/db";
import { couponDiscount, findCoupon } from "@/lib/orders";

export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const db = readDb();
  const coupon = findCoupon(db, String(b.code ?? ""));
  if (!coupon) return NextResponse.json({ error: "El cupón no es válido." }, { status: 404 });
  // El subtotal se recalcula con precios del servidor.
  const subtotal = (Array.isArray(b.items) ? b.items : []).reduce((n: number, it: { sku: string; qty: number }) => {
    const p = db.products.find((x) => x.variants.some((v) => v.sku === it.sku));
    return n + (p ? p.price * Math.max(0, Math.floor(Number(it.qty) || 0)) : 0);
  }, 0);
  return NextResponse.json({ code: coupon.code, discount: couponDiscount(coupon, subtotal) });
}
