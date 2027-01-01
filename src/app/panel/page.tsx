import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { StockRow } from "@/components/stock-row";
import { getCatalog } from "@/lib/catalog";
import { money } from "@/lib/money";
import { listOrders, total } from "@/lib/orders";
import { listRequests } from "@/lib/request-store";
import { requestStates } from "@/lib/requests";
import { allReviews } from "@/lib/reviews";
import { accountsReady, getUser } from "@/lib/session";
import { mask, nextStates, statusNames } from "@/lib/status";
import { advanceOrder, deleteReview, moveRequest } from "./actions";

export const metadata: Metadata = { title: "Panel de vendedor", robots: { index: false } };
export const dynamic = "force-dynamic";

const tabs = { pedidos: "Pedidos", stock: "Stock y precios", resenas: "Reseñas", tramites: "Trámites" };
const button = "min-h-11 rounded-full border border-control px-5";

export default async function PanelPage({ searchParams }: { searchParams: Promise<{ demo?: string; ver?: string }> }) {
  const { demo, ver } = await searchParams;
  const user = await getUser();
  // La demo nunca escribe, aunque quien la abra sea el vendedor.
  const readOnly = demo !== undefined;

  if (!readOnly && !user?.seller) {
    if (!user) redirect("/ingresar");
    return (
      <p>Esta cuenta no es de vendedor. <Link href="/panel?demo=1" className="underline">Ver el panel en modo demo</Link></p>
    );
  }

  const tab = ver && ver in tabs ? (ver as keyof typeof tabs) : "pedidos";
  const href = (name: string) => `/panel?${readOnly ? "demo=1&" : ""}ver=${name}`;

  return (
    <>
      <h1 className="font-display text-4xl font-black leading-none md:text-5xl">Panel de vendedor</h1>
      {readOnly && <p className="mt-2 text-muted">Modo demo: se puede mirar todo y no se cambia nada. Los datos de los compradores van ocultos.</p>}
      {!accountsReady && <p className="mt-2 text-muted">Falta conectar la base: no hay pedidos ni reseñas para mostrar.</p>}
      <nav aria-label="Secciones del panel" className="my-6 flex flex-wrap gap-2">
        {Object.entries(tabs).map(([name, label]) => (
          <Link key={name} href={href(name)} aria-current={tab === name ? "page" : undefined} className={`pill flex items-center ${button} aria-[current=page]:border-accent aria-[current=page]:bg-accent aria-[current=page]:text-on-accent`}>
            {label}
          </Link>
        ))}
      </nav>
      {tab === "pedidos" && <Orders readOnly={readOnly} />}
      {tab === "stock" && <Stock readOnly={readOnly} />}
      {tab === "resenas" && <Reviews readOnly={readOnly} />}
      {tab === "tramites" && <Requests readOnly={readOnly} />}
    </>
  );
}

async function Orders({ readOnly }: { readOnly: boolean }) {
  const orders = await listOrders();
  if (!orders.length) return <p>Todavía no hay pedidos.</p>;
  return (
    <ul className="space-y-3">
      {orders.map((o, i) => (
        // La clave viaja al navegador: no puede ser el código del pedido.
        <li key={i} className="border border-line bg-surface p-4">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3">
            <h2 className="font-semibold">
              {/* El código completo abre el pedido con sus datos: en la demo no sale del servidor. */}
              {readOnly ? `Pedido ${o.token.slice(0, 4).toUpperCase()}••` : <Link className="underline" href={`/pedido/${o.token}`}>Pedido {o.token.slice(0, 8).toUpperCase()}</Link>}
            </h2>
            <p className="font-display text-xl font-black">{money.format(total(o))}</p>
          </div>
          <p className="text-sm">
            <strong>{statusNames[o.status]}</strong>. {new Date(o.createdAt).toLocaleString("es-AR", { timeZone: "America/Argentina/Buenos_Aires", dateStyle: "short", timeStyle: "short" })}
          </p>
          <p className="text-sm text-muted">
            {readOnly ? `${mask(o.contact.nombre)}, ${mask(o.contact.email)}` : `${o.contact.nombre}, ${o.contact.email}, ${o.contact.telefono}`}. {o.delivery.zona}
            {!readOnly && o.delivery.direccion ? `: ${o.delivery.direccion}` : ""}
          </p>
          <p className="mt-1 text-sm">{o.lines.map((l) => `${l.qty} × ${l.name}`).join(", ")}</p>
          {!readOnly && nextStates[o.status].length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2">
              {nextStates[o.status].map((to) => (
                <form key={to} action={advanceOrder.bind(null, o.token, o.status, to)}>
                  <button className={button}>{to === "cancelado" ? "Cancelar" : `Pasar a: ${statusNames[to].toLowerCase()}`}</button>
                </form>
              ))}
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

async function Stock({ readOnly }: { readOnly: boolean }) {
  const { products } = await getCatalog();
  return (
    <ul className="space-y-3">
      {products.map((p) => <StockRow key={p.sku} product={p} readOnly={readOnly} />)}
    </ul>
  );
}

async function Reviews({ readOnly }: { readOnly: boolean }) {
  const reviews = await allReviews();
  if (!reviews.length) return <p>Todavía no hay reseñas.</p>;
  return (
    <ul className="space-y-3">
      {reviews.map((r) => (
        <li key={r.id} className="border border-line bg-surface p-4">
          <p className="font-semibold">{r.product}, {r.rating} de 5</p>
          <p className="text-sm">{r.text}</p>
          <p className="text-sm text-muted">{r.author}{r.example ? " (reseña de ejemplo)" : ""}</p>
          {!readOnly && (
            <form action={deleteReview.bind(null, r.id)}><button className={`mt-2 ${button}`}>Borrar</button></form>
          )}
        </li>
      ))}
    </ul>
  );
}

async function Requests({ readOnly }: { readOnly: boolean }) {
  const requests = await listRequests();
  if (!requests.length) return <p>Todavía no hay trámites.</p>;
  return (
    <ul className="space-y-3">
      {requests.map((r, i) => (
        <li key={i} className="border border-line bg-surface p-4">
          <h2 className="font-semibold">
            {r.type === "garantia" ? "Garantía" : "Arrepentimiento"} {readOnly ? `${r.code.slice(0, 3)}•••` : r.code}
          </h2>
          <p className="text-sm">
            <strong>{r.status}</strong>. {new Date(r.createdAt).toLocaleString("es-AR", { timeZone: "America/Argentina/Buenos_Aires", dateStyle: "short", timeStyle: "short" })}
          </p>
          <p className="text-sm text-muted">
            {readOnly ? `${mask(r.contact.nombre)}, ${mask(r.contact.email)}` : `${r.contact.nombre}, ${r.contact.email}`}
            {r.contact.pedido && !readOnly ? `. Pedido ${r.contact.pedido}` : ""}
          </p>
          {/* El comentario es texto libre y puede traer datos personales. */}
          {!readOnly && r.contact.detalle && <p className="mt-1 text-sm">{r.contact.detalle}</p>}
          {!readOnly && (
            <div className="mt-2 flex flex-wrap gap-2">
              {requestStates.filter((s) => s !== r.status).map((s) => (
                <form key={s} action={moveRequest.bind(null, r.id, s)}><button className={button}>Marcar: {s}</button></form>
              ))}
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
