import type { Product } from "./product";

export const MAX_COMPARE = 3;

export const compareHref = (slugs: string[]) =>
  slugs.length ? `/comparar?${new URLSearchParams(slugs.map((s) => ["p", s]))}` : "/comparar";

/** Toma de la URL hasta 3 productos, sin repetidos y de la misma categoría que el primero. */
export function pickCompared(asked: string | string[] | undefined, catalog: Product[]) {
  const found = [...new Set([asked ?? []].flat())].flatMap((slug) => catalog.find((p) => p.slug === slug) ?? []);
  return found.filter((p) => p.category === found[0].category).slice(0, MAX_COMPARE);
}
