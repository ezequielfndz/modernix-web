import "server-only";
import { createClient } from "@supabase/supabase-js";

export interface Review {
  id: string;
  author: string;
  rating: number;
  text: string;
  example: boolean;
  createdAt: string;
  product: string;
}

interface Row {
  id: string;
  autor: string;
  puntaje: number;
  texto: string;
  es_ejemplo: boolean;
  created_at: string;
  products: { sku: string; marca: string; modelo: string };
}

async function read(sku?: string): Promise<Review[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return [];
  let query = createClient(url, key, { auth: { persistSession: false } })
    .from("reviews")
    .select("id, autor, puntaje, texto, es_ejemplo, created_at, products!inner(sku, marca, modelo)")
    .order("created_at", { ascending: false })
    .limit(50);
  if (sku) query = query.eq("products.sku", sku);
  const { data, error } = await query.overrideTypes<Row[], { merge: false }>();
  // Las reseñas son un extra: si fallan, la ficha se muestra igual.
  if (error) {
    console.error(`No se pudieron leer las reseñas: ${error.message}`);
    return [];
  }
  return data.map((r) => ({
    id: r.id,
    author: r.autor,
    rating: r.puntaje,
    text: r.texto,
    example: r.es_ejemplo,
    createdAt: r.created_at,
    product: `${r.products.marca} ${r.products.modelo}`,
  }));
}

export const productReviews = (sku: string) => read(sku);
export const allReviews = () => read();
