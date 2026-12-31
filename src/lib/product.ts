import type { Category, Condition, Spec } from "@/data/seed";
import { slugify } from "./slug";

export interface Product {
  sku: string;
  slug: string;
  category: Category;
  brand: string;
  model: string;
  priceList: number;
  priceTransfer: number;
  warrantyMonths: number;
  stock: number;
  condition: Condition;
  spec: Spec;
}

export interface ProductRow {
  sku: string;
  categoria: Category;
  marca: string;
  modelo: string;
  precio_lista: number;
  precio_transferencia: number;
  garantia_meses: number;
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
    // Se arma acá para que la URL sea legible sin depender de lo cargado en la base.
    slug: slugify(`${row.marca} ${row.modelo}`),
    category: row.categoria,
    brand: row.marca,
    model: row.modelo,
    priceList: row.precio_lista,
    priceTransfer: row.precio_transferencia,
    warrantyMonths: row.garantia_meses,
    stock: row.stock,
    condition: row.estado,
    spec,
  };
}
