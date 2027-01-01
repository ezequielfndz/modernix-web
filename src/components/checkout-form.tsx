"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { placeOrder } from "@/app/checkout/actions";
import { count, summary } from "@/lib/cart";
import { includedTax, zones, type Method } from "@/lib/checkout";
import { money } from "@/lib/money";
import type { Product } from "@/lib/product";
import { Skeleton } from "./skeleton";
import { clearCart, readCart, useCart } from "./use-cart";

function Field({ name, label, error, ...input }: { name: string; label: string; error?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label htmlFor={name} className="mb-1 block text-sm font-medium">{label}</label>
      <input id={name} name={name} maxLength={120} aria-invalid={!!error} aria-describedby={error ? `${name}-error` : undefined} className={`min-h-11 w-full rounded-full border bg-surface px-5 ${error ? "border-error" : "border-control"}`} {...input} />
      {error && <p id={`${name}-error`} className="mt-1 text-sm text-error">{error}</p>}
    </div>
  );
}

function Choice({ name, value, checked, onChange, title, note, disabled }: { name: string; value: string; checked: boolean; onChange: (value: string) => void; title: string; note: string; disabled?: boolean }) {
  return (
    <label className={`flex min-h-11 cursor-pointer items-start gap-3 rounded-[30px] border-2 bg-surface px-5 py-3 ${checked ? "border-accent" : "border-line"} ${disabled ? "opacity-60" : ""}`}>
      <input type="radio" name={name} value={value} checked={checked} disabled={disabled} onChange={() => onChange(value)} className="mt-1 accent-(--accent)" />
      <span>
        <span className="block font-semibold">{title}</span>
        <span className="block text-sm text-muted">{note}</span>
      </span>
    </label>
  );
}

export function CheckoutForm({ products, mercadoPago, email }: { products: Product[]; mercadoPago: boolean; email?: string }) {
  const cart = useCart();
  const router = useRouter();
  const [zona, setZona] = useState(zones[0].name);
  const [medio, setMedio] = useState<Method>("transferencia");
  const [comprobante, setComprobante] = useState("B");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, start] = useTransition();
  const [done, setDone] = useState(false);

  if (!cart || done) return <Skeleton />;
  if (!count(cart)) {
    return <p>Tu carrito está vacío. <Link href="/carrito" className="underline">Volver al carrito</Link></p>;
  }

  const { transfer, list, problems } = summary(cart, products);
  const zone = zones.find((z) => z.name === zona)!;
  const subtotal = medio === "transferencia" ? transfer : list;

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form)) as Record<string, string>;
    start(async () => {
      const result = await placeOrder(fields, readCart());
      if ("errors" in result) {
        setErrors(result.errors);
        const first = Object.keys(result.errors)[0];
        (form.elements.namedItem(first) as HTMLElement | null)?.focus?.();
        return;
      }
      setDone(true);
      clearCart();
      if (result.pay) window.location.assign(result.pay);
      else router.push(`/pedido/${result.token}`);
    });
  }

  const legend = "subrayado-ola mb-3 font-display text-2xl font-black";

  return (
    <form
      onSubmit={submit}
      noValidate
      // El aviso de un campo se va apenas se corrige.
      onInput={(e) => {
        const { name } = e.target as HTMLInputElement;
        if (errors[name] || errors.form) setErrors((all) => Object.fromEntries(Object.entries(all).filter(([key]) => key !== name && key !== "form")));
      }}
      className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="space-y-8">
        <fieldset>
          <legend className={legend}>Tus datos</legend>
          <p className="mb-3 text-sm text-muted">Es una demo: podés usar datos inventados.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field name="nombre" label="Nombre y apellido" autoComplete="name" error={errors.nombre} />
            <Field name="email" label="Email" type="email" defaultValue={email} autoComplete="email" error={errors.email} />
            <Field name="telefono" label="Teléfono" type="tel" autoComplete="tel" error={errors.telefono} />
          </div>
        </fieldset>

        <fieldset>
          <legend className={legend}>Entrega</legend>
          <div className="space-y-2">
            {zones.map((z) => (
              <Choice key={z.name} name="zona" value={z.name} checked={zona === z.name} onChange={setZona} title={z.name} note={z.cost ? money.format(z.cost) : "Sin costo"} />
            ))}
          </div>
          {zone.address && <div className="mt-4"><Field name="direccion" label="Dirección" autoComplete="street-address" error={errors.direccion} /></div>}
        </fieldset>

        <fieldset>
          <legend className={legend}>Pago</legend>
          <div className="space-y-2">
            <Choice name="medio" value="transferencia" checked={medio === "transferencia"} onChange={(v) => setMedio(v as Method)} title="Transferencia" note={`${money.format(transfer)}. Simulada: no hay que transferir nada.`} />
            <Choice name="medio" value="mercadopago" checked={medio === "mercadopago"} onChange={(v) => setMedio(v as Method)} disabled={!mercadoPago} title="Mercado Pago" note={mercadoPago ? `${money.format(list)}. Modo de prueba: usá tarjetas de prueba.` : "Todavía no está configurado en esta demo."} />
          </div>
        </fieldset>

        <fieldset>
          <legend className={legend}>Comprobante</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            <Choice name="comprobante" value="B" checked={comprobante === "B"} onChange={setComprobante} title="Factura B" note="Consumidor final" />
            <Choice name="comprobante" value="A" checked={comprobante === "A"} onChange={setComprobante} title="Factura A" note="Responsable inscripto" />
          </div>
          {comprobante === "A" && (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field name="cuit" label="CUIT (inventado)" inputMode="numeric" error={errors.cuit} />
              <Field name="razonSocial" label="Razón social" error={errors.razonSocial} />
            </div>
          )}
        </fieldset>
      </div>

      <aside className="border border-t-4 border-line border-t-spark bg-surface p-5 lg:sticky lg:top-4">
        <dl className="space-y-1">
          <div className="flex justify-between gap-3"><dt>Productos</dt><dd>{money.format(subtotal)}</dd></div>
          <div className="flex justify-between gap-3"><dt>Envío</dt><dd>{zone.cost ? money.format(zone.cost) : "Sin costo"}</dd></div>
          <div className="flex justify-between gap-3 border-t border-line pt-2 font-display text-3xl font-black"><dt>Total</dt><dd>{money.format(subtotal + zone.cost)}</dd></div>
        </dl>
        <p className="text-sm text-muted">Incluye IVA: {money.format(includedTax(subtotal + zone.cost))}</p>
        {problems.map((p) => <p key={p} className="mt-2 text-sm text-error">{p}</p>)}
        <button type="submit" disabled={pending || problems.length > 0} className="mt-4 min-h-12 w-full rounded-full bg-accent px-6 font-medium text-on-accent disabled:opacity-60">
          {pending ? "Procesando" : medio === "mercadopago" ? "Ir a pagar" : "Confirmar compra"}
        </button>
        <p role="alert" className="mt-2 text-sm text-error">{errors.form ?? (Object.keys(errors).length ? "Revisá los campos marcados." : "")}</p>
        <Link href="/carrito" className="mt-2 flex min-h-11 items-center justify-center underline">Volver al carrito</Link>
      </aside>
    </form>
  );
}
