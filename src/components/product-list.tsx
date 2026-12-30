import type { Catalog } from "@/lib/catalog";
import { categories } from "@/lib/categories";
import { sortProducts } from "@/lib/filters";
import { CategoryNav } from "./category-nav";
import { LocalDataNotice } from "./local-data-notice";
import { ProductRows } from "./product-rows";

export function ProductList({ products, source }: Catalog) {
  return (
    <>
      <h1 className="font-display text-4xl font-black leading-none md:text-5xl">Componentes</h1>
      <LocalDataNotice source={source} />
      <CategoryNav />
      {categories.map(({ id, name }) => (
        <section key={id} className="mt-10">
          <h2 className="mb-3 font-display text-3xl font-black">{name}</h2>
          <ProductRows products={sortProducts(products.filter((p) => p.category === id))} />
        </section>
      ))}
    </>
  );
}
