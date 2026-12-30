import "server-only";
import { createClient } from "@supabase/supabase-js";
import { products as seed } from "@/data/seed";
import { categories } from "./categories";
import { toProduct, type Product, type ProductRow } from "./product";

export type { Product };

export interface Catalog {
  source: "supabase" | "local";
  products: Product[];
}

const columns = [
  "sku, categoria, marca, modelo, precio_transferencia, stock, estado, largo_mm",
  ...categories.map((c) => `${c.id}_specs(*)`),
].join(", ");

/** Lee de Supabase si hay claves; si no, usa los datos de ejemplo y lo avisa. */
export async function getCatalog(): Promise<Catalog> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    return {
      source: "local",
      products: seed.map(({ sku, category, brand, model, priceTransfer, stock, condition, spec }) => ({
        sku, category, brand, model, priceTransfer, stock, condition, spec,
      })),
    };
  }

  const { data, error } = await createClient(url, key, { auth: { persistSession: false } })
    .from("products")
    .select(columns)
    .order("sku")
    .overrideTypes<ProductRow[], { merge: false }>();

  if (error) throw new Error(`No se pudo leer el catálogo: ${error.message}`);

  return { source: "supabase", products: data.map(toProduct) };
}
