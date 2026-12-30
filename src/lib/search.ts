import type { Product } from "./product";

const normalize = (text: string) =>
  text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().replace(/[^a-z0-9]/g, "");

/** Busca por SKU o modelo, ignorando guiones, espacios y mayúsculas. */
export function searchProducts(query: string, products: Product[]) {
  const words = query.split(/\s+/).map(normalize).filter(Boolean);
  if (!words.length) return [];
  const whole = normalize(query);
  return products
    .filter((p) => {
      const text = normalize(`${p.sku} ${p.brand} ${p.model}`);
      return words.every((w) => text.includes(w));
    })
    .sort((a, b) => Number(normalize(b.sku) === whole) - Number(normalize(a.sku) === whole));
}
