"use client";

import Link from "next/link";
import { MAX_QTY, removeBuild, removeItem, setQty, summary } from "@/lib/cart";
import { includedTax } from "@/lib/checkout";
import { money } from "@/lib/money";
import type { Product } from "@/lib/product";
import { Skeleton } from "./skeleton";
import { updateCart, useCart } from "./use-cart";

export function CartView({ products }: { products: Product[] }) {
  const cart = useCart();
  if (!cart) return <Skeleton />;
  if (!cart.items.length && !cart.builds.length) {
    return (
      <div>
        <p className="mb-4">Todavía no agregaste nada.</p>
        <div className="flex flex-wrap gap-3">
          <Link href="/armar" className="pill flex min-h-11 items-center rounded-full bg-accent px-6 font-medium text-on-accent">Armar una PC</Link>
          <Link href="/kits" className="pill flex min-h-11 items-center rounded-full border border-control px-6">Ver kits</Link>
        </div>
      </div>
    );
  }

  const bySku = (sku: string) => products.find((p) => p.sku === sku);
  const name = (sku: string) => {
    const p = bySku(sku);
    return p ? <Link href={`/producto/${p.slug}`} className="hover:text-accent hover:underline">{p.brand} {p.model}</Link> : sku;
  };
  const { transfer, list, problems } = summary(cart, products);
  const remove = "min-h-11 px-2 text-sm underline";

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <ul className="space-y-4">
        {cart.builds.map((build) => (
          <li key={build.id} className="border border-l-4 border-line border-l-spark bg-surface p-4">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="font-display text-xl font-black">{build.name}</h2>
              <p className="whitespace-nowrap font-display text-xl font-black">{money.format(build.skus.reduce((n, sku) => n + (bySku(sku)?.priceTransfer ?? 0), 0))}</p>
            </div>
            <ul className="mt-2 text-sm">
              {build.skus.map((sku, i) => <li key={sku + i} className="py-1">{name(sku)}</li>)}
            </ul>
            <button type="button" className={remove} onClick={() => updateCart((c) => removeBuild(c, build.id))}>Quitar armado</button>
          </li>
        ))}
        {cart.items.map(({ sku, qty }) => (
          <li key={sku} className="border border-line bg-surface p-4">
            <div className="flex items-baseline justify-between gap-3">
              <p className="font-semibold">{name(sku)}</p>
              <p className="whitespace-nowrap font-display text-xl font-black">{money.format((bySku(sku)?.priceTransfer ?? 0) * qty)}</p>
            </div>
            <div className="mt-2 flex items-center gap-3">
              <label className="flex items-center gap-2 text-sm">
                Cantidad
                <select value={qty} onChange={(e) => updateCart((c) => setQty(c, sku, Number(e.target.value)))} className="min-h-11 rounded-full border border-control bg-bg px-4">
                  {Array.from({ length: MAX_QTY }, (_, i) => <option key={i}>{i + 1}</option>)}
                </select>
              </label>
              <button type="button" className={remove} onClick={() => updateCart((c) => removeItem(c, sku))}>Quitar</button>
            </div>
          </li>
        ))}
      </ul>

      <aside className="border border-t-4 border-line border-t-spark bg-surface p-5">
        <p className="text-muted">Por transferencia</p>
        <p className="font-display text-4xl font-black">{money.format(transfer)}</p>
        <p className="text-sm text-muted">Incluye IVA: {money.format(includedTax(transfer))}</p>
        <p className="mt-3">Con Mercado Pago: {money.format(list)}</p>
        <p className="text-sm text-muted">6 cuotas de {money.format(Math.round(list / 6))}. El envío se suma en el paso siguiente.</p>
        {problems.length > 0 ? (
          <ul role="alert" className="mt-4 space-y-1 text-sm text-error">
            {problems.map((p) => <li key={p}>{p}</li>)}
          </ul>
        ) : (
          <Link href="/checkout" className="pill mt-4 flex min-h-12 items-center justify-center rounded-full bg-accent px-6 font-medium text-on-accent">Comprar sin cuenta</Link>
        )}
      </aside>
    </div>
  );
}
