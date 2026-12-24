import type { Metadata } from "next";
import { CheckoutForm } from "@/components/CheckoutForm";
import { getStore } from "@/lib/store";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default function CheckoutPage() {
  const { settings, db } = getStore();
  return (
    <CheckoutForm
      delivery={settings.deliveryMethods.filter((d) => d.enabled)}
      // Solo métodos manuales: las pasarelas no se ofrecen hasta tener una integración real configurada.
      payment={settings.paymentMethods.filter((p) => p.enabled && p.kind === "manual").map(({ id, name, instructions }) => ({ id, name, instructions }))}
      hasCoupons={db.coupons.some((c) => c.active)}
    />
  );
}
