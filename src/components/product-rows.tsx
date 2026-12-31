"use client";

import Link from "next/link";
import { useState } from "react";
import { compareHref, MAX_COMPARE } from "@/lib/compare";
import { money } from "@/lib/money";
import type { Product } from "@/lib/product";
import { stockLabel } from "@/lib/stock";

/** El dato que más define a cada pieza, para comparar sin abrir la ficha. */
function summary({ category, spec }: Product) {
  switch (category) {
    case "cpu": return `${spec.socket}, ${spec.tdp_w} W`;
    case "motherboard": return `${spec.socket}, ${spec.ddr}, ${spec.formato}`;
    case "ram": return `${spec.ddr}, ${spec.mhz} MHz`;
    case "gpu": return `${spec.consumo_w} W, ${spec.largo_mm} mm de largo`;
    case "storage": return `${spec.interfaz}, ${spec.formato}`;
    case "psu": return `${spec.watts} W, ${spec.certificacion}`;
    case "case": return `Placa de video hasta ${spec.max_gpu_mm} mm`;
    case "cooler": return `${spec.tipo === "aire" ? "Aire" : "Líquida"}, hasta ${spec.tdp_soportado_w} W`;
  }
}

/** `compare` solo tiene sentido cuando toda la lista es de una misma categoría. */
export function ProductRows({ products, compare = false }: { products: Product[]; compare?: boolean }) {
  const [picked, setPicked] = useState<string[]>([]);
  const toggle = (slug: string) =>
    setPicked((list) => (list.includes(slug) ? list.filter((s) => s !== slug) : [...list, slug]));
  const columns = compare
    ? "md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_7rem_10rem_7rem]"
    : "md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_7rem_10rem]";

  return (
    <>
      <ul className="divide-y divide-line border border-line bg-surface">
        {products.map((p) => {
          const s = stockLabel(p);
          const checked = picked.includes(p.slug);
          return (
            <li key={p.sku} className={`grid grid-cols-[1fr_auto] items-center gap-x-4 px-4 py-3 ${columns}`}>
              <div>
                <Link href={`/producto/${p.slug}`} className="font-semibold hover:text-accent hover:underline">
                  {p.brand} {p.model}
                </Link>
                <p className="text-sm text-muted">
                  SKU {p.sku}
                  {p.condition !== "nuevo" && `, ${p.condition}`}
                </p>
              </div>
              <p className="col-span-2 text-sm md:col-span-1">{summary(p)}</p>
              <p className={`text-sm ${s.tone}`}>{s.text}</p>
              <p className="col-start-2 row-start-1 whitespace-nowrap text-right font-display text-2xl font-black md:col-start-4">
                {money.format(p.priceTransfer)}
              </p>
              {compare && (
                <label className="col-start-2 flex min-h-11 cursor-pointer items-center justify-end gap-2 text-sm has-disabled:cursor-default has-disabled:text-muted md:col-start-5 md:row-start-1">
                  <input
                    type="checkbox"
                    className="size-4 accent-accent"
                    checked={checked}
                    disabled={!checked && picked.length >= MAX_COMPARE}
                    onChange={() => toggle(p.slug)}
                  />
                  Comparar<span className="sr-only"> {p.brand} {p.model}</span>
                </label>
              )}
            </li>
          );
        })}
      </ul>
      {picked.length > 0 && (
        <div className="barra sticky bottom-3 z-10 mt-3 flex flex-wrap items-center gap-3 rounded-[30px] border border-control bg-surface px-5 py-2">
          <p role="status" className="mr-auto">{picked.length} de {MAX_COMPARE} para comparar</p>
          <button type="button" className="min-h-11 px-2 underline" onClick={() => setPicked([])}>Vaciar</button>
          <Link href={compareHref(picked)} className="pill inline-flex min-h-11 items-center rounded-full bg-accent px-6 font-medium text-on-accent">
            Comparar
          </Link>
        </div>
      )}
    </>
  );
}
