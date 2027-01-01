import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PrintButton } from "@/components/print-button";
import { includedTax } from "@/lib/checkout";
import { confirmPayment } from "@/lib/mercadopago";
import { money } from "@/lib/money";
import { getOrder, total } from "@/lib/orders";
import { statusNames } from "@/lib/status";
import { cancel, payWithMercadoPago, simulateTransfer } from "./actions";

export const metadata: Metadata = { title: "Tu pedido", robots: { index: false }, referrer: "no-referrer" };

export default async function OrderPage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ payment_id?: string }> }) {
  const { token } = await params;
  const { payment_id } = await searchParams;
  // La vuelta de Mercado Pago trae el número de pago: se verifica antes de leer el pedido.
  const payment = payment_id ? await confirmPayment(payment_id) : null;
  const order = await getOrder(token);
  if (!order) notFound();

  const number = order.token.slice(0, 8).toUpperCase();
  const amount = total(order);
  const pending = order.status === "pendiente";
  const rejected = pending && payment?.token === order.token && payment.status === "rejected";
  const message = `Hola, consulto por mi pedido ${number} de Modernix por ${money.format(amount)}.`;
  const button = "min-h-11 rounded-full border border-control px-5";
  const main = "min-h-12 rounded-full bg-accent px-6 font-medium text-on-accent";

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <p className="text-muted">Pedido {number}</p>
        <h1 className="font-display text-4xl font-black leading-none md:text-5xl">{statusNames[order.status]}</h1>
        <p role="status" className={`mt-3 ${rejected ? "text-error" : "text-muted"}`}>
          {rejected
            ? "Mercado Pago rechazó el pago. Podés intentar de nuevo con otra tarjeta de prueba."
            : pending
              ? order.method === "transferencia"
                ? `Transferí ${money.format(amount)}. Alias de ejemplo: MODERNIX.DEMO (no transfieras nada). La reserva dura 24 horas.`
                : "Falta pagar. Si ya pagaste, puede tardar unos minutos en confirmarse: recargá la página."
              : order.status === "cancelado"
                ? "Las piezas volvieron al stock."
                : "Gracias por tu compra de prueba."}
        </p>
        {pending && (
          <div className="mt-4 flex flex-wrap gap-3 print:hidden">
            {order.method === "transferencia" ? (
              <form action={simulateTransfer.bind(null, order.token)}><button className={main}>Simular que llegó la transferencia</button></form>
            ) : (
              <form action={payWithMercadoPago.bind(null, order.token)}><button className={main}>Pagar con Mercado Pago</button></form>
            )}
            <form action={cancel.bind(null, order.token)}><button className={button}>Cancelar pedido</button></form>
          </div>
        )}
      </div>

      <section aria-labelledby="titulo-resumen" className="border border-line bg-surface p-5">
        <h2 id="titulo-resumen" className="font-display text-2xl font-black">Resumen</h2>
        <p className="text-sm text-muted">Comprobante de ejemplo, factura {order.invoice}. Sin validez fiscal.</p>
        <p className="mt-2 text-sm">
          {order.contact.razonSocial ? `${order.contact.razonSocial}, CUIT ${order.contact.cuit}` : order.contact.nombre}
          <br />
          {order.delivery.zona}{order.delivery.direccion ? `: ${order.delivery.direccion}` : ""}
          <br />
          {new Date(order.createdAt).toLocaleDateString("es-AR", { timeZone: "America/Argentina/Buenos_Aires" })}
        </p>
        {order.builds.length > 0 && <p className="mt-2 text-sm text-muted">Incluye: {order.builds.map((b) => b.name).join(", ")}.</p>}
        <ul className="mt-3 divide-y divide-line border-y border-line">
          {order.lines.map((l) => (
            <li key={l.sku} className="flex justify-between gap-3 py-2">
              <span>{l.qty > 1 && `${l.qty} × `}{l.name}</span>
              <span className="whitespace-nowrap">{money.format(l.price * l.qty)}</span>
            </li>
          ))}
          <li className="flex justify-between gap-3 py-2"><span>Envío</span><span>{order.shipping ? money.format(order.shipping) : "Sin costo"}</span></li>
        </ul>
        <p className="mt-3 flex justify-between gap-3 font-display text-3xl font-black"><span>Total</span><span>{money.format(amount)}</span></p>
        <p className="text-sm text-muted">Incluye IVA: {money.format(includedTax(amount))}</p>
      </section>

      <section aria-labelledby="titulo-email" className="print:hidden">
        <h2 id="titulo-email" className="subrayado-ola mb-3 font-display text-2xl font-black">Email de confirmación</h2>
        <p className="mb-3 text-sm text-muted">Vista previa: la demo no envía correos.</p>
        <div className="border border-line bg-surface p-5 text-sm">
          <p className="text-muted">Para: {order.contact.email}</p>
          <p className="text-muted">Asunto: Recibimos tu pedido {number}</p>
          <p className="mt-3">Hola {order.contact.nombre.split(" ")[0]}:</p>
          <p className="mt-2">Gracias por tu compra. Registramos tu pedido {number} por {money.format(amount)}, con {order.delivery.zona.toLowerCase()}.</p>
          <p className="mt-2">Podés seguirlo y cancelar mientras no esté pago desde esta misma página.</p>
        </div>
      </section>

      <div className="flex flex-wrap gap-3 print:hidden">
        <PrintButton />
        {order.status !== "cancelado" && <Link href={`/arrepentimiento?pedido=${number}`} className={`pill flex items-center ${button}`}>Arrepentirme de esta compra</Link>}
        <a href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer" className={`pill flex items-center ${button}`}>Consultar por WhatsApp</a>
        <Link href="/" className={`pill flex items-center ${button}`}>Seguir mirando</Link>
      </div>
    </div>
  );
}
