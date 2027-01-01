"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { getCatalog } from "@/lib/catalog";
import { parseCart, units } from "@/lib/cart";
import { validate } from "@/lib/checkout";
import { mercadoPagoReady, paymentUrl } from "@/lib/mercadopago";
import { createOrder, getOrder, ordersReady, StockError } from "@/lib/orders";
import { allow } from "@/lib/rate-limit";
import { getUser } from "@/lib/session";

export type CheckoutResult = { token: string; pay?: string } | { errors: Record<string, string> };

export async function placeOrder(fields: Record<string, string>, rawCart: string): Promise<CheckoutResult> {
  const fail = (form: string) => ({ errors: { form } });
  if (!ordersReady) return fail("La tienda todavía no puede tomar pedidos: falta configurar la clave secreta del servidor.");

  const { data, errors } = validate(fields);
  if (errors) return { errors };
  if (data.medio === "mercadopago" && !mercadoPagoReady) return fail("Mercado Pago no está configurado. Elegí transferencia.");

  const cart = parseCart(rawCart);
  const items = units(cart);
  if (!items.length) return fail("El carrito está vacío.");
  if (items.reduce((n, i) => n + i.cantidad, 0) > 30) return fail("La demo acepta hasta 30 unidades por pedido.");

  const request = await headers();
  if (!allow(request.get("x-forwarded-for")?.split(",")[0] ?? "local")) return fail("Hiciste muchos pedidos seguidos. Probá de nuevo en unos minutos.");

  let token: string;
  try {
    token = await createOrder(items, data, cart.builds, (await getUser())?.id);
  } catch (error) {
    if (error instanceof StockError) {
      const product = (await getCatalog()).products.find((p) => p.sku === error.sku);
      revalidatePath("/", "layout");
      return fail(`Se agotó mientras comprabas: ${product ? `${product.brand} ${product.model}` : error.sku}. Volvé al carrito.`);
    }
    console.error(error);
    return fail("No pudimos crear el pedido. Probá de nuevo.");
  }
  revalidatePath("/", "layout");

  if (data.medio !== "mercadopago") return { token };
  try {
    const host = request.get("host");
    const origin = `${request.get("x-forwarded-proto") ?? "http"}://${host}`;
    return { token, pay: await paymentUrl((await getOrder(token))!, origin) };
  } catch (error) {
    // El pedido ya existe: desde su página se puede reintentar el pago.
    console.error(error);
    return { token };
  }
}
