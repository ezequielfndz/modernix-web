import "server-only";
import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { products } from "@/data/seed";
import type { CartBuild } from "./cart";
import { zones, type CheckoutData } from "./checkout";

export interface Order {
  token: string;
  createdAt: string;
  status: "pendiente" | "pagado" | "preparando" | "enviado" | "entregado" | "cancelado";
  method: CheckoutData["medio"];
  invoice: "A" | "B";
  contact: CheckoutData["contacto"];
  delivery: CheckoutData["entrega"];
  shipping: number;
  builds: CartBuild[];
  lines: { sku: string; name: string; qty: number; price: number }[];
}

export class StockError extends Error {
  constructor(readonly sku: string) {
    super(`Sin stock: ${sku}`);
  }
}

export const total = (order: Order) => order.lines.reduce((n, l) => n + l.price * l.qty, order.shipping);

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secret = process.env.SUPABASE_SECRET_KEY;

/** Con base conectada se necesita la clave secreta; sin base, los pedidos viven en memoria (solo para probar local). */
export const ordersReady = !url || !!secret;

const admin = () => createClient(url!, secret!, { auth: { persistSession: false } });
const memory = ((globalThis as { modernixOrders?: Map<string, Order> }).modernixOrders ??= new Map<string, Order>());

export async function createOrder(items: { sku: string; cantidad: number }[], data: CheckoutData, builds: CartBuild[]): Promise<string> {
  if (url) {
    const { data: token, error } = await admin().rpc("crear_pedido", {
      p_items: items,
      p_contacto: data.contacto,
      p_entrega: data.entrega,
      p_zona: data.entrega.zona,
      p_medio: data.medio,
      p_comprobante: data.comprobante,
      p_armados: builds,
    });
    const short = error?.message.match(/STOCK:(\S+)/);
    if (short) throw new StockError(short[1]);
    if (error) throw new Error(`No se pudo crear el pedido: ${error.message}`);
    return token as string;
  }

  const lines = items.map(({ sku, cantidad }) => {
    const p = products.find((x) => x.sku === sku);
    if (!p || p.stock < cantidad) throw new StockError(sku);
    return { sku, name: `${p.brand} ${p.model}`, qty: cantidad, price: data.medio === "transferencia" ? p.priceTransfer : p.priceList };
  });
  const token = randomUUID();
  memory.set(token, {
    token,
    createdAt: new Date().toISOString(),
    status: "pendiente",
    method: data.medio,
    invoice: data.comprobante,
    contact: data.contacto,
    delivery: data.entrega,
    shipping: zones.find((z) => z.name === data.entrega.zona)!.cost,
    builds,
    lines,
  });
  return token;
}

interface OrderRow {
  token: string;
  created_at: string;
  estado: Order["status"];
  medio_pago: Order["method"];
  comprobante: "A" | "B";
  contacto: Order["contact"];
  entrega: Order["delivery"];
  costo_envio: number;
  armados: CartBuild[];
  order_items: { cantidad: number; precio: number; products: { sku: string; marca: string; modelo: string } }[];
}

const isToken = (token: string) => /^[0-9a-f-]{36}$/.test(token);

export async function getOrder(token: string): Promise<Order | null> {
  if (!isToken(token) || !ordersReady) return null;
  if (!url) return memory.get(token) ?? null;
  const { data, error } = await admin()
    .from("orders")
    .select("token, created_at, estado, medio_pago, comprobante, contacto, entrega, costo_envio, armados, order_items(cantidad, precio, products(sku, marca, modelo))")
    .eq("token", token)
    .maybeSingle()
    .overrideTypes<OrderRow, { merge: false }>();
  if (error) throw new Error(`No se pudo leer el pedido: ${error.message}`);
  if (!data) return null;
  return {
    token: data.token,
    createdAt: data.created_at,
    status: data.estado,
    method: data.medio_pago,
    invoice: data.comprobante,
    contact: data.contacto,
    delivery: data.entrega,
    shipping: data.costo_envio,
    builds: data.armados,
    lines: data.order_items.map((i) => ({ sku: i.products.sku, name: `${i.products.marca} ${i.products.modelo}`, qty: i.cantidad, price: i.precio })),
  };
}

/** Solo pasa a pagado lo que estaba pendiente. */
export async function markPaid(token: string, paymentId: string) {
  if (!isToken(token) || !ordersReady) return;
  if (!url) {
    const order = memory.get(token);
    if (order?.status === "pendiente") order.status = "pagado";
    return;
  }
  const { error } = await admin().from("orders").update({ estado: "pagado", pago_id: paymentId }).eq("token", token).eq("estado", "pendiente");
  if (error) throw new Error(`No se pudo registrar el pago: ${error.message}`);
}

export async function cancelOrder(token: string) {
  if (!isToken(token) || !ordersReady) return;
  if (!url) {
    const order = memory.get(token);
    if (order?.status === "pendiente") order.status = "cancelado";
    return;
  }
  const { error } = await admin().rpc("cancelar_pedido", { p_token: token });
  if (error) throw new Error(`No se pudo cancelar: ${error.message}`);
}
