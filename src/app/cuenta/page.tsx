import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { signOut } from "@/app/ingresar/actions";
import { money } from "@/lib/money";
import { listOrders, total } from "@/lib/orders";
import { getUser } from "@/lib/session";
import { statusNames } from "@/lib/status";

export const metadata: Metadata = { title: "Mi cuenta" };
export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const user = await getUser();
  if (!user) redirect("/ingresar");
  const orders = await listOrders(user.id);
  const button = "min-h-11 rounded-full border border-control px-5";

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="font-display text-4xl font-black leading-none md:text-5xl">Mi cuenta</h1>
      <p className="mt-2 text-muted">{user.email}</p>
      <div className="mt-4 flex flex-wrap gap-3">
        {user.seller && <Link href="/panel" className="pill flex min-h-11 items-center rounded-full bg-accent px-6 font-medium text-on-accent">Ir al panel</Link>}
        <form action={signOut}><button className={button}>Cerrar sesión</button></form>
      </div>

      <h2 className="subrayado-ola mt-8 mb-4 font-display text-2xl font-black">Mis pedidos</h2>
      {orders.length === 0 ? (
        <p>Todavía no tenés pedidos. <Link href="/kits" className="underline">Ver kits</Link></p>
      ) : (
        <ul className="space-y-3">
          {orders.map((o) => (
            <li key={o.token}>
              <Link href={`/pedido/${o.token}`} className="tarjeta block border border-line bg-surface p-4 hover:border-accent">
                <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <span className="font-semibold">Pedido {o.token.slice(0, 8).toUpperCase()}</span>
                  <span className="font-display text-xl font-black">{money.format(total(o))}</span>
                </span>
                <span className="block text-sm text-muted">{statusNames[o.status]}. {o.lines.map((l) => l.name).join(", ")}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
