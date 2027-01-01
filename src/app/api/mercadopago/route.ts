import { confirmPayment } from "@/lib/mercadopago";

/** Aviso de Mercado Pago. Solo se usa el número de pago; el resto se consulta. */
export async function POST(request: Request) {
  const params = new URL(request.url).searchParams;
  const body = (await request.json().catch(() => null)) as { type?: string; data?: { id?: string } } | null;
  const type = body?.type ?? params.get("type") ?? params.get("topic");
  const id = String(body?.data?.id ?? params.get("data.id") ?? params.get("id") ?? "");
  if (type === "payment") await confirmPayment(id);
  return new Response(null, { status: 200 });
}
