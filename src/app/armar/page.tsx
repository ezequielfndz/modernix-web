import type { Metadata } from "next";
import { BuildLoader } from "@/components/build-loader";
import { LocalDataNotice } from "@/components/local-data-notice";
import { getCatalog } from "@/lib/catalog";

export const metadata: Metadata = { title: "Armá tu PC" };
export const revalidate = 60;

export default async function ArmarPage() {
  const { products, source } = await getCatalog();

  return (
    <>
      <h1 className="font-display text-4xl font-black leading-none md:text-5xl">Armá tu PC</h1>
      <p className="mt-3 mb-6 max-w-prose text-muted">Elegí pieza por pieza. Se guarda solo en este navegador.</p>
      <LocalDataNotice source={source} />
      <BuildLoader products={products} />
    </>
  );
}
