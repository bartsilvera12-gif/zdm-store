import { NextResponse } from "next/server";
import { CheckoutError, createOrder } from "@/lib/orders";

export async function POST(req: Request) {
  try {
    const order = createOrder(await req.json());
    return NextResponse.json({ id: order.id, number: order.number });
  } catch (e) {
    if (e instanceof CheckoutError) return NextResponse.json({ error: e.message, field: e.field }, { status: 400 });
    console.error(e);
    return NextResponse.json({ error: "No pudimos registrar el pedido. Probá de nuevo." }, { status: 500 });
  }
}
