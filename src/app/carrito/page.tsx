import type { Metadata } from "next";
import { CartView } from "@/components/cart-view";
import { LocalDataNotice } from "@/components/local-data-notice";
import { getCatalog } from "@/lib/catalog";

export const metadata: Metadata = { title: "Carrito" };
export const revalidate = 60;

export default async function CartPage() {
  const { products, source } = await getCatalog();
  return (
    <>
      <h1 className="mb-6 font-display text-4xl font-black leading-none md:text-5xl">Carrito</h1>
      <LocalDataNotice source={source} />
      <CartView products={products} />
    </>
  );
}
