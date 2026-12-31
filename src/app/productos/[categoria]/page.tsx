import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CategoryNav } from "@/components/category-nav";
import { FilterPanel } from "@/components/filter-panel";
import { LocalDataNotice } from "@/components/local-data-notice";
import { ProductRows } from "@/components/product-rows";
import { Skeleton } from "@/components/skeleton";
import type { Category } from "@/data/seed";
import { getCatalog } from "@/lib/catalog";
import { findCategory } from "@/lib/categories";
import { applyFilters, filtersFor, optionsFor, parseFilters, sortProducts, type SearchParams } from "@/lib/filters";

interface Props {
  params: Promise<{ categoria: string }>;
  searchParams: Promise<SearchParams>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: findCategory((await params).categoria)?.name };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  // Se valida antes de empezar a transmitir, para que una categoría inexistente responda 404.
  const category = findCategory((await params).categoria);
  if (!category) notFound();

  return (
    <>
      <h1 className="font-display text-4xl font-black leading-none md:text-5xl">{category.name}</h1>
      <CategoryNav current={category.id} />
      <Suspense key={category.id} fallback={<Skeleton />}>
        <Results category={category.id} searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Results({ category, searchParams }: { category: Category; searchParams: Props["searchParams"] }) {
  const { products, source } = await getCatalog();
  const all = products.filter((p) => p.category === category);
  const selected = parseFilters(category, await searchParams, all);
  const results = sortProducts(applyFilters(category, selected, all));
  const groups = filtersFor(category).map((filter) => ({
    id: filter.id,
    label: filter.label,
    options: optionsFor(filter, all).map((value) => ({ value, label: filter.format?.(value) ?? value })),
  }));

  return (
    <>
      <LocalDataNotice source={source} />
      <div className="mt-8 grid items-start gap-6 md:grid-cols-[14rem_minmax(0,1fr)]">
        <FilterPanel groups={groups} selected={selected} />
        <section aria-label="Resultados">
          <p role="status" className="mb-3 text-muted">
            {results.length === 1 ? "1 resultado" : `${results.length} resultados`}
            {results.length > 1 && ", primero lo que hay en stock y más barato"}
          </p>
          {results.length ? (
            <ProductRows products={results} compare />
          ) : (
            <div className="border border-line bg-surface p-6">
              <p>Ningún producto cumple con todos los filtros.</p>
              <Link href={`/productos/${category}`} className="mt-3 pill inline-flex min-h-11 items-center rounded-full bg-accent px-6 font-semibold text-on-accent">
                Limpiar filtros
              </Link>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
