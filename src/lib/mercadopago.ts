import "server-only";
import { getOrder, markPaid, total, type Order } from "./orders";

const API = "https://api.mercadopago.com";
const accessToken = process.env.MP_ACCESS_TOKEN;
export const mercadoPagoReady = !!accessToken;

const call = (path: string, init?: RequestInit) =>
  fetch(`${API}${path}`, {
    ...init,
    cache: "no-store",
    headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
  });

/** Devuelve la dirección del checkout de Mercado Pago para este pedido. */
export async function paymentUrl(order: Order, origin: string) {
  const back = `${origin}/pedido/${order.token}`;
  // Mercado Pago solo vuelve solo y avisa a direcciones públicas con https.
  const online = origin.startsWith("https://");
  const response = await call("/checkout/preferences", {
    method: "POST",
    body: JSON.stringify({
      items: [
        ...order.lines.map((l) => ({ id: l.sku, title: l.name, quantity: l.qty, unit_price: l.price, currency_id: "ARS" })),
        ...(order.shipping ? [{ id: "envio", title: order.delivery.zona, quantity: 1, unit_price: order.shipping, currency_id: "ARS" }] : []),
      ],
      external_reference: order.token,
      // El link de pago vence junto con la reserva del stock.
      expires: true,
      expiration_date_to: new Date(new Date(order.createdAt).getTime() + 24 * 3_600_000).toISOString(),
      back_urls: { success: back, failure: back, pending: back },
      ...(online && { auto_return: "approved", notification_url: `${origin}/api/mercadopago` }),
    }),
  });
  if (!response.ok) throw new Error(`Mercado Pago respondió ${response.status}`);
  return ((await response.json()) as { init_point: string }).init_point;
}

/**
 * El estado se le pregunta a Mercado Pago: nada de lo que llega por la URL o el aviso se da por cierto.
 * Devuelve el estado del pago, o null si no se pudo verificar.
 */
export async function confirmPayment(paymentId: string) {
  if (!accessToken || !/^\d+$/.test(paymentId)) return null;
  const response = await call(`/v1/payments/${paymentId}`);
  if (!response.ok) return null;
  const payment = (await response.json()) as { status: string; external_reference: string; transaction_amount: number; currency_id: string };
  const order = await getOrder(payment.external_reference ?? "");
  if (!order) return null;
  if (payment.status === "approved" && payment.currency_id === "ARS" && payment.transaction_amount >= total(order)) {
    await markPaid(order.token, paymentId);
  }
  return { status: payment.status, token: order.token };
}
