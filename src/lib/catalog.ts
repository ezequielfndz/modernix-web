import "server-only";
import { createClient } from "@supabase/supabase-js";
import { products as seed, type Category, type Condition } from "@/data/seed";

export interface Product {
  sku: string;
  category: Category;
  brand: string;
  model: string;
  priceTransfer: number;
  stock: number;
  condition: Condition;
}

export interface Catalog {
  source: "supabase" | "local";
  products: Product[];
}

/** Lee de Supabase si hay claves; si no, usa los datos de ejemplo y lo avisa. */
export async function getCatalog(): Promise<Catalog> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    return {
      source: "local",
      products: seed.map(({ sku, category, brand, model, priceTransfer, stock, condition }) => ({
        sku, category, brand, model, priceTransfer, stock, condition,
      })),
    };
  }

  const { data, error } = await createClient(url, key, { auth: { persistSession: false } })
    .from("products")
    .select("sku, categoria, marca, modelo, precio_transferencia, stock, estado")
    .order("sku");

  if (error) throw new Error(`No se pudo leer el catálogo: ${error.message}`);

  return {
    source: "supabase",
    products: data.map((p) => ({
      sku: p.sku,
      category: p.categoria,
      brand: p.marca,
      model: p.modelo,
      priceTransfer: p.precio_transferencia,
      stock: p.stock,
      condition: p.estado,
    })),
  };
}
