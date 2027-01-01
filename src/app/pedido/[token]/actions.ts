"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { mercadoPagoReady, paymentUrl } from "@/lib/mercadopago";
import { cancelOrder, getOrder, markPaid } from "@/lib/orders";

// El código del pedido es la llave: es largo, al azar y solo lo tiene quien compró.

export async function payWithMercadoPago(token: string) {
  const order = await getOrder(token);
  if (!order || order.status !== "pendiente" || order.method !== "mercadopago" || !mercadoPagoReady) return;
  const request = await headers();
  redirect(await paymentUrl(order, `${request.get("x-forwarded-proto") ?? "http"}://${request.get("host")}`));
}

/** Demo: hace de cuenta que entró la transferencia. */
export async function simulateTransfer(token: string) {
  const order = await getOrder(token);
  if (order?.method !== "transferencia") return;
  await markPaid(token, "transferencia-simulada");
  revalidatePath(`/pedido/${token}`);
}

export async function cancel(token: string) {
  await cancelOrder(token);
  revalidatePath("/", "layout");
}
