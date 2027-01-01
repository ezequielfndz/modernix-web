import type { Metadata } from "next";
import { CheckoutForm } from "@/components/checkout-form";
import { getCatalog } from "@/lib/catalog";
import { mercadoPagoReady } from "@/lib/mercadopago";

export const metadata: Metadata = { title: "Finalizar compra" };
// Los precios y el stock tienen que ser los de ahora.
export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const { products } = await getCatalog();
  return (
    <>
      <h1 className="mb-6 font-display text-4xl font-black leading-none md:text-5xl">Finalizar compra</h1>
      <CheckoutForm products={products} mercadoPago={mercadoPagoReady} />
    </>
  );
}
