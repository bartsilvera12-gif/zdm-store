import type { Metadata } from "next";
import { OrderLookup } from "@/components/OrderLookup";

export const metadata: Metadata = { title: "Cuenta" };

export default function AccountPage() {
  return (
    <div className="mx-auto min-h-[70svh] max-w-2xl px-4 pb-24 pt-[calc(var(--header-h)+2.5rem)] md:pt-[calc(var(--header-h)+4rem)]">
      <h1 className="display text-[clamp(3rem,8vw,6rem)]">Tu pedido.</h1>
      <p className="mt-4 text-[15px] text-coal">Consultá el estado de un pedido con su número y el teléfono que usaste al comprar.</p>
      <OrderLookup />
    </div>
  );
}
