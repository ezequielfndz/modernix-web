"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { getUser } from "@/lib/session";

export async function saveReview(sku: string, _: string, form: FormData): Promise<string> {
  const user = await getUser();
  if (!user) return "Ingresá con tu cuenta para opinar.";

  const author = String(form.get("autor") ?? "").trim().slice(0, 40);
  const text = String(form.get("texto") ?? "").trim().slice(0, 500);
  const rating = Number(form.get("puntaje"));
  if (author.length < 2) return "Escribí el nombre que se va a mostrar.";
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return "Elegí un puntaje.";
  if (text.length < 10) return "Contá un poco más, al menos 10 caracteres.";

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!url || !secret) return "Las reseñas todavía no están disponibles.";
  const { error } = await createClient(url, secret, { auth: { persistSession: false } }).rpc("crear_resena", {
    p_user: user.id,
    p_sku: sku,
    p_autor: author,
    p_puntaje: rating,
    p_texto: text,
  });
  if (error?.message.includes("SIN_COMPRA")) return "Solo puede opinar quien compró y pagó este producto con su cuenta.";
  if (error) return "No se pudo guardar. Probá de nuevo.";
  revalidatePath("/", "layout");
  return "Gracias, tu reseña ya está publicada.";
}
