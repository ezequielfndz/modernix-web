import "server-only";
import { randomBytes } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import type { RequestData, RequestState, RequestType } from "./requests";

export interface StoredRequest {
  id: string;
  code: string;
  type: RequestType;
  contact: Omit<RequestData, "type">;
  status: RequestState;
  createdAt: string;
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secret = process.env.SUPABASE_SECRET_KEY;
export const requestsReady = !url || !!secret;

const admin = () => createClient(url!, secret!, { auth: { persistSession: false } });
const memory = ((globalThis as { modernixRequests?: StoredRequest[] }).modernixRequests ??= []);

/** Guarda el trámite y devuelve su código. */
export async function createRequest({ type, ...contact }: RequestData): Promise<string> {
  if (!url) {
    const code = randomBytes(5).toString("hex").toUpperCase();
    memory.unshift({ id: code, code, type, contact, status: "recibido", createdAt: new Date().toISOString() });
    return code;
  }
  const db = admin();
  // Se vincula al pedido solo si coinciden número y email; no se dice si existe, para no dar pistas.
  let orderId: string | null = null;
  if (contact.pedido) {
    const { data } = await db.from("orders").select("id, token").eq("contacto->>email", contact.email).limit(50);
    orderId = data?.find((o) => String(o.token).toUpperCase().startsWith(contact.pedido))?.id ?? null;
  }
  const { data, error } = await db.from("requests").insert({ tipo: type, contacto: contact, order_id: orderId }).select("codigo").single();
  if (error) throw new Error(`No se pudo registrar el trámite: ${error.message}`);
  return data.codigo as string;
}

/** Quien llama comprueba el permiso. */
export async function listRequests(): Promise<StoredRequest[]> {
  if (!url) return memory;
  if (!secret) return [];
  const { data, error } = await admin().from("requests").select("id, codigo, tipo, contacto, estado, created_at").order("created_at", { ascending: false }).limit(50);
  if (error) throw new Error(`No se pudieron leer los trámites: ${error.message}`);
  return data.map((r) => ({ id: r.id, code: r.codigo, type: r.tipo, contact: r.contacto, status: r.estado, createdAt: r.created_at }));
}

export async function setRequestState(id: string, status: RequestState) {
  if (!url) {
    const found = memory.find((r) => r.id === id);
    if (found) found.status = status;
    return;
  }
  const { error } = await admin().from("requests").update({ estado: status }).eq("id", id);
  if (error) throw new Error(`No se pudo cambiar el trámite: ${error.message}`);
}
