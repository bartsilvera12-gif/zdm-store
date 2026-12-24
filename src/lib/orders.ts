import "server-only";
import { randomUUID } from "crypto";
import { mutate } from "./db";
import type { Coupon, Db, Order, OrderItem } from "./types";

export type CheckoutInput = {
  items: { sku: string; qty: number }[];
  customer: { name: string; email: string; phone: string };
  address: { line: string; city: string; department: string; notes: string };
  deliveryId: string;
  paymentId: string;
  couponCode: string;
};

export class CheckoutError extends Error {
  constructor(
    message: string,
    public field?: string,
  ) {
    super(message);
  }
}

const str = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export function findCoupon(db: Db, code: string): Coupon | undefined {
  const c = db.coupons.find((x) => x.code.toLowerCase() === code.trim().toLowerCase());
  if (!c || !c.active) return undefined;
  if (c.expiresAt && new Date(c.expiresAt).getTime() < Date.now()) return undefined;
  return c;
}

export const couponDiscount = (c: Coupon, subtotal: number) =>
  Math.min(subtotal, Math.round(c.type === "percent" ? (subtotal * Math.min(c.value, 100)) / 100 : c.value));

/**
 * Crea el pedido. Nunca confía en precios ni stock enviados por el navegador:
 * todo se recalcula con los datos del servidor y el stock se descuenta en la misma operación.
 * El pedido queda con pago "pendiente": no hay cobro en línea hasta configurar una pasarela.
 */
export function createOrder(raw: unknown): Order {
  const b = (raw ?? {}) as Partial<CheckoutInput>;
  const customer = { name: str(b.customer?.name, 120), email: str(b.customer?.email, 160).toLowerCase(), phone: str(b.customer?.phone, 40) };
  const address = { line: str(b.address?.line), city: str(b.address?.city, 80), department: str(b.address?.department, 80), notes: str(b.address?.notes, 500) };

  if (customer.name.length < 3) throw new CheckoutError("Ingresá tu nombre y apellido.", "name");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(customer.email)) throw new CheckoutError("Ingresá un email válido.", "email");
  if (customer.phone.replace(/\D/g, "").length < 6) throw new CheckoutError("Ingresá un teléfono válido.", "phone");
  if (!Array.isArray(b.items) || b.items.length === 0) throw new CheckoutError("Tu bolsa está vacía.");

  return mutate((db) => {
    const delivery = db.settings.deliveryMethods.find((d) => d.id === b.deliveryId && d.enabled);
    if (!delivery) throw new CheckoutError("Elegí un método de entrega.", "delivery");
    const payment = db.settings.paymentMethods.find((p) => p.id === b.paymentId && p.enabled && p.kind === "manual");
    if (!payment) throw new CheckoutError("Elegí un método de pago.", "payment");
    if (delivery.requiresAddress) {
      if (address.line.length < 4) throw new CheckoutError("Ingresá la dirección de entrega.", "line");
      if (!address.city) throw new CheckoutError("Ingresá la ciudad.", "city");
      if (!address.department) throw new CheckoutError("Elegí el departamento.", "department");
    }

    const items: OrderItem[] = [];
    for (const it of b.items!) {
      const qty = Math.floor(Number(it?.qty));
      if (!(qty >= 1)) throw new CheckoutError("Cantidad inválida.");
      const product = db.products.find((p) => p.published && p.variants.some((v) => v.sku === it.sku));
      const variant = product?.variants.find((v) => v.sku === it.sku);
      if (!product || !variant) throw new CheckoutError("Un producto de tu bolsa ya no está disponible. Quitalo para continuar.");
      const size = db.sizes.find((s) => s.id === variant.sizeId)?.label ?? "";
      if (variant.stock < qty) {
        throw new CheckoutError(
          variant.stock === 0 ? `${product.name} (talle ${size}) se agotó.` : `Solo quedan ${variant.stock} de ${product.name} (talle ${size}).`,
        );
      }
      variant.stock -= qty;
      items.push({
        productId: product.id,
        name: product.name,
        sku: variant.sku,
        colorName: db.colors.find((c) => c.id === variant.colorId)?.name ?? "",
        sizeLabel: size,
        price: product.price,
        qty,
        image: product.images[0] ?? "",
      });
    }

    const subtotal = items.reduce((n, i) => n + i.price * i.qty, 0);
    const code = str(b.couponCode, 40);
    const coupon = code ? findCoupon(db, code) : undefined;
    if (code && !coupon) throw new CheckoutError("El cupón no es válido.", "coupon");
    const discount = coupon ? couponDiscount(coupon, subtotal) : 0;

    const order: Order = {
      id: randomUUID(),
      number: `ZDM-${String(db.orders.length + 1001)}`,
      createdAt: new Date().toISOString(),
      status: "pendiente",
      paymentStatus: "pendiente",
      customer,
      address,
      deliveryId: delivery.id,
      deliveryName: delivery.name,
      deliveryPrice: delivery.price,
      paymentId: payment.id,
      paymentName: payment.name,
      couponCode: coupon?.code ?? "",
      discount,
      subtotal,
      total: subtotal - discount + (delivery.price ?? 0),
      items,
    };
    db.orders.push(order);
    return order;
  });
}
