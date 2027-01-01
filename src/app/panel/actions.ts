"use server";

import { revalidatePath } from "next/cache";
import { setStatus } from "@/lib/orders";
import { setRequestState } from "@/lib/request-store";
import { requestStates, type RequestState } from "@/lib/requests";
import { getUser, userClient } from "@/lib/session";
import { nextStates, parseProductEdit, type Status } from "@/lib/status";

// Cada acción vuelve a comprobar el rol: ocultar un botón no protege nada.
const seller = async () => (await getUser())?.seller === true;

export async function saveProduct(sku: string, _: string, form: FormData): Promise<string> {
  if (!(await seller())) return "Solo el vendedor puede cambiar productos.";
  const { data, error } = parseProductEdit(Object.fromEntries(form) as Record<string, string>);
  if (error) return error;
  // Con la sesión del vendedor: la base vuelve a controlar el permiso.
  const result = await (await userClient()).from("products").update(data!).eq("sku", sku).select("sku");
  if (result.error || !result.data.length) return "No se pudo guardar.";
  revalidatePath("/", "layout");
  return "Guardado";
}

export async function advanceOrder(token: string, from: Status, to: Status) {
  if (!(await seller()) || !nextStates[from]?.includes(to)) return;
  await setStatus(token, from, to);
  revalidatePath("/", "layout");
}

export async function deleteReview(id: string) {
  if (!(await seller())) return;
  const client = await userClient();
  await client.from("reviews").delete().eq("id", id);
  revalidatePath("/", "layout");
}

export async function moveRequest(id: string, to: RequestState) {
  if (!(await seller()) || !requestStates.includes(to)) return;
  await setRequestState(id, to);
  revalidatePath("/panel");
}
