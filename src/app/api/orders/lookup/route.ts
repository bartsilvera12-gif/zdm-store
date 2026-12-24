import { NextResponse } from "next/server";
import { readDb } from "@/lib/db";

/** Seguimiento: exige número de pedido + teléfono usado en la compra. */
export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const number = String(b.number ?? "").trim().toUpperCase();
  const phone = String(b.phone ?? "").replace(/\D/g, "");
  const o = readDb().orders.find((x) => x.number === number && phone.length >= 6 && x.customer.phone.replace(/\D/g, "") === phone);
  if (!o) return NextResponse.json({ error: "No encontramos un pedido con esos datos." }, { status: 404 });
  return NextResponse.json({
    number: o.number,
    createdAt: o.createdAt,
    status: o.status,
    paymentStatus: o.paymentStatus,
    total: o.total,
    deliveryName: o.deliveryName,
    items: o.items.map((i) => ({ name: i.name, sizeLabel: i.sizeLabel, colorName: i.colorName, qty: i.qty })),
  });
}
