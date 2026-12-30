import type { Category, Condition, Spec } from "@/data/seed";

export interface Product {
  sku: string;
  category: Category;
  brand: string;
  model: string;
  priceTransfer: number;
  stock: number;
  condition: Condition;
  spec: Spec;
}

export interface ProductRow {
  sku: string;
  categoria: Category;
  marca: string;
  modelo: string;
  precio_transferencia: number;
  stock: number;
  estado: Condition;
  largo_mm: number | null;
  [relation: string]: unknown;
}

/** Une la fila de products con la de su tabla de especificaciones. */
export function toProduct(row: ProductRow): Product {
  const embedded = row[`${row.categoria}_specs`];
  const specRow = (Array.isArray(embedded) ? embedded[0] : embedded) as Record<string, unknown> | null | undefined;
  const spec = { ...specRow } as Spec;
  delete spec.product_id;
  if (row.largo_mm !== null) spec.largo_mm = row.largo_mm;

  return {
    sku: row.sku,
    category: row.categoria,
    brand: row.marca,
    model: row.modelo,
    priceTransfer: row.precio_transferencia,
    stock: row.stock,
    condition: row.estado,
    spec,
  };
}
