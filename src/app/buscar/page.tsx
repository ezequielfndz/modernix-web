import type { Metadata } from "next";
import { CategoryNav } from "@/components/category-nav";
import { LocalDataNotice } from "@/components/local-data-notice";
import { ProductRows } from "@/components/product-rows";
import { getCatalog } from "@/lib/catalog";
import type { SearchParams } from "@/lib/filters";
import { searchProducts } from "@/lib/search";

export const metadata: Metadata = { title: "Buscar", robots: { index: false } };

export default async function SearchPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const query = [(await searchParams).q].flat()[0]?.trim().slice(0, 80) ?? "";
  const { products, source } = await getCatalog();
  const results = searchProducts(query, products);

  return (
    <>
      <h1 className="font-display text-4xl font-black leading-none md:text-5xl">{query ? `Búsqueda: ${query}` : "Buscar"}</h1>
      <LocalDataNotice source={source} />
      <p role="status" className="my-4 text-muted">
        {!query && "Escribí un SKU o un modelo en el buscador."}
        {query && results.length === 0 && "No encontramos nada con ese SKU o modelo. Probá con menos palabras o entrá por categoría."}
        {results.length > 0 && (results.length === 1 ? "1 resultado" : `${results.length} resultados`)}
      </p>
      {results.length > 0 ? <ProductRows products={results} /> : <CategoryNav />}
    </>
  );
}
