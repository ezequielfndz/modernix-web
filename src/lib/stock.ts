import type { Product } from "./product";

export function stockLabel({ stock }: Product) {
  if (stock === 0) return { text: "Sin stock", tone: "text-error" };
  if (stock === 1) return { text: "Última unidad", tone: "text-warn" };
  return { text: `${stock} en stock`, tone: "text-ok" };
}
