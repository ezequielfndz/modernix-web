import type { Metadata } from "next";
import { CheckoutForm } from "@/components/checkout-form";
import { getCatalog } from "@/lib/catalog";
import { mercadoPagoReady } from "@/lib/mercadopago";
import { accountsReady, getUser } from "@/lib/session";
import Link from "next/link";

export const metadata: Metadata = { title: "Finalizar compra" };
// Los precios y el stock tienen que ser los de ahora.
export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const [{ products }, user] = await Promise.all([getCatalog(), getUser()]);
  return (
    <>
      <h1 className="mb-6 font-display text-4xl font-black leading-none md:text-5xl">Finalizar compra</h1>
      {accountsReady && (
        <p className="mb-6 text-muted">
          {user ? `El pedido queda guardado en tu cuenta (${user.email}).` : <>¿Querés verlo después y dejar reseñas? <Link href="/ingresar" className="underline">Ingresá antes de comprar</Link>.</>}
        </p>
      )}
      <CheckoutForm products={products} mercadoPago={mercadoPagoReady} email={user?.email} />
    </>
  );
}
