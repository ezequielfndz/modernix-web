import type { Metadata } from "next";
import { KitList } from "@/components/kit-list";
import { LocalDataNotice } from "@/components/local-data-notice";
import { getCatalog } from "@/lib/catalog";

export const metadata: Metadata = { title: "Kits" };
export const revalidate = 60;

export default async function KitsPage() {
  const { products, source } = await getCatalog();

  return (
    <>
      <h1 className="font-display text-4xl font-black leading-none md:text-5xl">Equipos ya armados</h1>
      <p className="mt-3 mb-6 max-w-prose text-muted">Piezas compatibles entre sí, con el precio sumado.</p>
      <LocalDataNotice source={source} />
      <KitList level="h2" products={products} />
    </>
  );
}
