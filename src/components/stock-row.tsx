"use client";

import { useActionState } from "react";
import { saveProduct } from "@/app/panel/actions";
import type { Product } from "@/lib/product";

export function StockRow({ product, readOnly }: { product: Product; readOnly: boolean }) {
  const [message, action, pending] = useActionState(saveProduct.bind(null, product.sku), "");
  const fields = [
    ["transferencia", "Transferencia", product.priceTransfer],
    ["lista", "Lista", product.priceList],
    ["stock", "Stock", product.stock],
  ] as const;

  return (
    <li className="border border-line bg-surface p-4">
      <form action={action} key={fields.map((f) => f[2]).join()} className="grid grid-cols-3 items-end gap-2 md:grid-cols-[minmax(0,1fr)_9rem_9rem_6rem_7rem]">
        <p className="col-span-3 self-center font-semibold md:col-span-1">
          {product.brand} {product.model}
          <span className="block text-sm font-normal text-muted">{product.sku}</span>
        </p>
        {fields.map(([name, label, value]) => (
          <label key={name} className="text-sm">
            {label}
            <input name={name} inputMode="numeric" defaultValue={value} readOnly={readOnly} className="min-h-11 w-full rounded-full border border-control bg-bg px-4 read-only:opacity-70" />
          </label>
        ))}
        {!readOnly && (
          <button disabled={pending} className="col-span-3 min-h-11 rounded-full border border-control px-4 md:col-span-1">Guardar</button>
        )}
      </form>
      <p role="status" className={`text-sm ${message === "Guardado" ? "text-ok" : "text-error"}`}>{message}</p>
    </li>
  );
}
