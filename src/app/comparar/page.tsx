import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { LocalDataNotice } from "@/components/local-data-notice";
import { stockLabel } from "@/lib/stock";
import { getCatalog } from "@/lib/catalog";
import { compareHref, MAX_COMPARE, pickCompared } from "@/lib/compare";
import type { SearchParams } from "@/lib/filters";
import { money } from "@/lib/money";
import { verdicts, type Verdict } from "@/lib/rank";
import { specRows } from "@/lib/specs";

export const metadata: Metadata = { title: "Comparar", robots: { index: false } };

function Mark({ good, text }: Verdict) {
  return (
    <span className={`mt-1 flex items-start gap-1.5 text-sm font-medium ${good ? "text-ok" : "text-error"}`}>
      <svg aria-hidden="true" viewBox="0 0 16 16" className="mt-0.5 size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.5">
        <path d={good ? "M2.5 8.5l3.5 3.5 7.5-8" : "M3.5 3.5l9 9m0-9l-9 9"} />
      </svg>
      {text}
    </span>
  );
}

export default async function ComparePage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const { products, source } = await getCatalog();
  const chosen = pickCompared((await searchParams).p, products);
  const slugs = chosen.map((p) => p.slug);
  const options = chosen.length ? products.filter((p) => p.category === chosen[0].category && !slugs.includes(p.slug)) : [];

  const columns = chosen.map((p) => [
    { key: "price", label: "Precio por transferencia", value: money.format(p.priceTransfer) },
    { key: "stock", label: "Disponibilidad", value: stockLabel(p).text },
    { key: "condition", label: "Estado", value: p.condition.charAt(0).toUpperCase() + p.condition.slice(1) },
    { key: "warranty", label: "Garantía", value: `${p.warrantyMonths} meses` },
    ...specRows(p),
  ]);

  return (
    <>
      <h1 className="font-display text-4xl font-black leading-none md:text-5xl">Comparar</h1>
      <LocalDataNotice source={source} />

      {!chosen.length ? (
        <div className="mt-6">
          <p className="max-w-prose text-muted">
            Entrá a una categoría y marcá “Comparar” en hasta {MAX_COMPARE} productos.
          </p>
          <Link href="/#categorias" className="pill mt-4 inline-flex min-h-11 items-center rounded-full bg-accent px-6 font-medium text-on-accent">
            Elegir categoría
          </Link>
        </div>
      ) : (
        <>
          {chosen.length > 1 && (
            <p className="mt-3 max-w-prose text-muted">
              En negrita, lo que cambia. Las marcas comparan dato por dato: no medimos rendimiento, así que
              consumir más también puede significar más potencia.
            </p>
          )}
          <div role="region" aria-label="Tabla comparativa" tabIndex={0} className="relative mt-6 overflow-x-auto border border-line bg-surface">
            <table className="w-full table-fixed text-left text-sm md:text-base" style={{ minWidth: `${6 + chosen.length * 7}rem` }}>
              <thead>
                <tr className="border-b border-line align-top">
                  <th scope="col" className="w-24 p-3 md:w-56"><span className="sr-only">Dato</span></th>
                  {chosen.map((p) => (
                    <th key={p.sku} scope="col" className="p-3">
                      <Link href={`/producto/${p.slug}`} className="font-display text-lg font-black hover:text-accent hover:underline">
                        {p.brand} {p.model}
                      </Link>
                      <Link href={compareHref(slugs.filter((s) => s !== p.slug))} scroll={false} className="flex min-h-11 items-center text-sm font-normal underline">
                        Quitar<span className="sr-only"> {p.brand} {p.model}</span>
                      </Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {columns[0].map(({ key, label }, row) => {
                  const values = columns.map((c) => c[row].value);
                  const marks = verdicts(key, chosen);
                  const differs = new Set(values).size > 1;
                  return (
                    <tr key={label} className="align-top">
                      <th scope="row" className="p-3 font-normal text-muted">{label}</th>
                      {values.map((value, i) => (
                        <td key={chosen[i].sku} className={`p-3 ${differs ? "font-bold" : ""}`}>
                          {value}
                          {marks[i] && <Mark {...marks[i]} />}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {chosen.length < MAX_COMPARE && options.length > 0 && (
            <Form action="/comparar" scroll={false} className="mt-4 flex flex-wrap items-center gap-3">
              {slugs.map((s) => <input key={s} type="hidden" name="p" value={s} />)}
              <label htmlFor="sumar" className="basis-full sm:basis-auto">Sumar otro</label>
              <select key={slugs.join()} id="sumar" name="p" className="min-h-11 min-w-0 flex-1 rounded-full border border-control bg-surface px-4 md:max-w-sm">
                {options.map((p) => <option key={p.sku} value={p.slug}>{p.brand} {p.model}</option>)}
              </select>
              <button type="submit" className="min-h-11 rounded-full bg-accent px-6 font-medium text-on-accent">Agregar</button>
            </Form>
          )}
        </>
      )}
    </>
  );
}
