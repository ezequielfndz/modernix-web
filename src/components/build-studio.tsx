"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { conflicts, estimatedWatts, fromQuery, isRequired, issues, missing, slots, toQuery, type Build, type SlotId } from "@/lib/build";
import { categoryImage } from "@/lib/categories";
import { money } from "@/lib/money";
import type { Product } from "@/lib/product";
import { specRows } from "@/lib/specs";
import { AddToCart } from "./add-to-cart";
import { CaseSketch } from "./case-sketch";

const STORAGE_KEY = "modernix-armado";

function readSaved() {
  try {
    return localStorage.getItem(STORAGE_KEY) ?? "";
  } catch {
    return "";
  }
}

/** Orden de prioridad: un enlace compartido, o lo guardado más la pieza que se quiere sumar. */
function initial(products: Product[], query: string) {
  const params = new URLSearchParams(query);
  const added = products.find((p) => p.slug === params.get("sumar"));
  if (!added && slots.some((s) => params.has(s.id))) {
    return { build: fromQuery(params.toString(), products), active: "cpu" as SlotId, persist: false };
  }
  const build = fromQuery(readSaved(), products);
  const slot = added && slots.find((s) => s.category === added.category)!;
  if (slot) build[slot.id] = added;
  return { build, active: slot?.id ?? missing(build)[0]?.id ?? "cpu", persist: true };
}

const short = (p: Product) => specRows(p).slice(0, 3).map((r) => `${r.label}: ${r.value}`).join(", ");

const tones = {
  error: { border: "border-error", text: "text-error", label: "No va" },
  warn: { border: "border-warn", text: "text-warn", label: "Atención" },
  ok: { border: "border-ok", text: "text-ok", label: "Bien" },
};

export function BuildStudio({ products, query }: { products: Product[]; query: string }) {
  const [start] = useState(() => initial(products, query));
  const [build, setBuild] = useState<Build>(start.build);
  const [active, setActive] = useState<SlotId>(start.active);
  const [persist, setPersist] = useState(start.persist);
  const [shared, setShared] = useState("");

  // La URL y el guardado siguen al armado. Un enlace ajeno no pisa tu armado hasta que toques algo.
  useEffect(() => {
    if (!persist) return;
    const query = toQuery(build);
    window.history.replaceState(null, "", query ? `/armar?${query}` : "/armar");
    try {
      localStorage.setItem(STORAGE_KEY, query);
    } catch {
      // Sin almacenamiento, queda el enlace.
    }
  }, [build, persist]);

  function change(next: Build) {
    setBuild(next);
    setPersist(true);
    setShared("");
  }

  async function share() {
    const url = `${window.location.origin}/armar?${toQuery(build)}`;
    try {
      await navigator.clipboard.writeText(url);
      setShared("Enlace copiado");
    } catch {
      setShared(url);
    }
  }

  const found = issues(build);
  const errors = found.filter((i) => i.level === "error");
  const pending = missing(build);
  const next = pending.find((s) => s.id !== active);
  const parts = slots.flatMap((s) => build[s.id] ?? []);
  const total = parts.reduce((sum, p) => sum + p.priceTransfer, 0);
  const list = parts.reduce((sum, p) => sum + p.priceList, 0);
  const watts = estimatedWatts(build);
  const capacity = Number(build.psu?.spec.watts ?? 0);

  const slot = slots.find((s) => s.id === active)!;
  const offered = products
    .filter((p) => p.category === slot.category && p.stock > 0)
    .sort((a, b) => a.priceTransfer - b.priceTransfer)
    .map((p) => ({ product: p, problems: conflicts(build, active, p) }));
  const fits = offered.filter((o) => !o.problems.length || build[active]?.sku === o.product.sku);
  const blocked = offered.filter((o) => !fits.includes(o));

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_24rem] lg:grid-rows-[auto_auto_1fr]">
      <CaseSketch build={build} active={active} bad={errors.flatMap((i) => i.slots)} />

      <ul aria-label="Piezas del armado" className="grid grid-cols-3 gap-2 sm:grid-cols-5">
        {slots.map((s) => {
          const part = build[s.id];
          const bad = errors.some((i) => i.slots.includes(s.id));
          const state = bad ? "No va" : part ? "Listo" : isRequired(build, s.id) ? "Falta" : s.id === "storage2" ? "Opcional" : "Incluido";
          return (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => setActive(s.id)}
                aria-pressed={active === s.id}
                className={`flex h-full w-full flex-col border-2 bg-surface text-left ${active === s.id ? "border-accent" : bad ? "border-error" : "border-line"}`}
              >
                <span className="block w-full bg-plate p-2">
                  <Image src={categoryImage(s.category)} alt="" width={640} height={640} sizes="(min-width: 640px) 9rem, 30vw" className={part ? "" : "opacity-35 grayscale"} />
                </span>
                <span className="px-2 py-2 text-sm">
                  <span className="block font-semibold">{s.name}</span>
                  <span className={bad ? "text-error" : part ? "text-ok" : "text-muted"}>{state}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <section aria-labelledby="titulo-opciones" className="border border-t-4 border-line border-t-spark bg-surface p-4 lg:col-start-2 lg:row-span-3 lg:row-start-1">
        <h2 id="titulo-opciones" className="font-display text-2xl font-black">{slot.name}</h2>
        <p className="text-sm text-muted">
          {active === "gpu" && !isRequired(build, "gpu") && "Tu procesador tiene video integrado: la placa es opcional. "}
          {active === "cooler" && !isRequired(build, "cooler") && "Tu procesador trae cooler: este es opcional. "}
          Solo lo que hay en stock y encaja.
        </p>
        <ul className="mt-3 space-y-2">
          {fits.map(({ product: p }) => {
            const chosen = build[active]?.sku === p.sku;
            return (
              <li key={p.sku}>
                <button
                  type="button"
                  aria-pressed={chosen}
                  onClick={() => change({ ...build, [active]: chosen ? undefined : p })}
                  className={`w-full rounded-[30px] border-2 bg-bg px-5 py-3 text-left ${chosen ? "border-accent" : "border-line"}`}
                >
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="font-semibold">{p.brand} {p.model}</span>
                    <span className="whitespace-nowrap font-display text-lg font-black">{money.format(p.priceTransfer)}</span>
                  </span>
                  <span className="block text-sm text-muted">{short(p)}</span>
                  {chosen && <span className="block text-sm font-medium text-accent">Elegida. Tocá de nuevo para quitarla.</span>}
                </button>
              </li>
            );
          })}
        </ul>
        {!fits.length && <p className="mt-3">Ninguna encaja con lo que elegiste. Mirá abajo cuál es el choque.</p>}
        {blocked.length > 0 && (
          <details key={active} className="mt-3 border-t border-line">
            <summary className="flex min-h-11 cursor-pointer items-center text-muted">No encajan ({blocked.length})</summary>
            <ul className="space-y-3 text-sm">
              {blocked.map(({ product: p, problems }) => (
                <li key={p.sku}>
                  <Link href={`/producto/${p.slug}`} className="font-semibold hover:underline">{p.brand} {p.model}</Link>
                  <span className="block text-muted">{problems[0].detail}</span>
                </li>
              ))}
            </ul>
          </details>
        )}
      </section>

      <div className="space-y-6 lg:col-start-1">
        <div>
          <div className="flex justify-between gap-3">
            <span>Consumo estimado</span>
            <b>{watts ? `${watts} W` : "Sin datos"}{capacity > 0 && ` de ${capacity} W`}</b>
          </div>
          <div aria-hidden="true" className="mt-1 h-2.5 overflow-hidden bg-line">
            <div
              className={`h-full origin-left motion-safe:transition-transform motion-safe:duration-200 ${capacity && watts > capacity ? "bg-error" : "bg-accent"}`}
              style={{ transform: `scaleX(${capacity ? Math.min(watts / capacity, 1) : 0})` }}
            />
          </div>
        </div>

        <section aria-labelledby="titulo-revision">
          <h2 id="titulo-revision" className="subrayado-ola mb-3 font-display text-2xl font-black">Revisión</h2>
          <p role="status" className="mb-3">
            {errors.length > 0
              ? `${errors.length === 1 ? "Hay 1 problema" : `Hay ${errors.length} problemas`} para resolver.`
              : pending.length > 0
                ? `Sin choques. Falta: ${pending.map((s) => s.name.toLowerCase()).join(", ")}.`
                : "Armado completo y sin choques."}
          </p>
          <ul className="space-y-3">
            {found.map((issue) => (
              <li key={issue.title + issue.slots.join()} className={`border-l-4 pl-3 ${tones[issue.level].border}`}>
                <p className="font-semibold">
                  <span className={tones[issue.level].text}>{tones[issue.level].label}: </span>
                  {issue.title}
                </p>
                <p className="text-sm text-muted">{issue.detail}</p>
                {issue.level === "error" && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {issue.slots.map((id) => (
                      <button key={id} type="button" onClick={() => setActive(id)} className="min-h-11 rounded-full border border-control px-4 text-sm">
                        Cambiar {slots.find((s) => s.id === id)!.name.toLowerCase()}
                      </button>
                    ))}
                  </div>
                )}
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="sticky bottom-0 z-10 -mx-4 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-control bg-surface px-4 py-3 md:-mx-8 md:px-8 lg:col-span-2 lg:mx-0 lg:border lg:px-5">
        <div className="mr-auto">
          <p className="font-display text-3xl font-black">{money.format(total)}</p>
          <p className="text-sm text-muted">Por transferencia<span className="hidden sm:inline">. En cuotas: {money.format(list)}</span></p>
        </div>
        {parts.length > 0 && (
          <>
            <button type="button" className="min-h-11 px-2 underline" onClick={() => change({})}>Vaciar</button>
            <button type="button" className="min-h-11 rounded-full border border-control px-5" onClick={share}>Copiar enlace</button>
          </>
        )}
        {!pending.length && !errors.length && (
          <AddToCart key={parts.map((p) => p.sku).join()} build={{ name: "Tu armado", skus: parts.map((p) => p.sku) }} className="min-h-11 rounded-full bg-accent px-6 font-medium text-on-accent" />
        )}
        {pending.length > 0 && next && (
          <button type="button" className="min-h-11 rounded-full bg-accent px-6 font-medium text-on-accent" onClick={() => setActive(next.id)}>
            Seguir con {next.name.toLowerCase()}
          </button>
        )}
        <p role="status" className="w-full break-all text-sm empty:hidden">{shared}</p>
      </div>
    </div>
  );
}
