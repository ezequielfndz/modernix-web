import type { Category } from "@/data/seed";
import type { Catalog, Product } from "@/lib/catalog";

const categories: [Category, string][] = [
  ["cpu", "Procesadores"],
  ["motherboard", "Motherboards"],
  ["ram", "Memorias"],
  ["gpu", "Placas de video"],
  ["storage", "Almacenamiento"],
  ["psu", "Fuentes"],
  ["case", "Gabinetes"],
  ["cooler", "Coolers"],
];

const money = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 });

function stock({ stock }: Product) {
  if (stock === 0) return { text: "Sin stock", tone: "text-error" };
  if (stock === 1) return { text: "Última unidad", tone: "text-warn" };
  return { text: `${stock} en stock`, tone: "text-ok" };
}

export function ProductList({ products, source }: Catalog) {
  return (
    <>
      <h1 className="font-display text-5xl font-bold leading-none">Componentes</h1>
      {source === "local" && (
        <p className="mt-3 text-muted">Mostrando datos de ejemplo locales: falta conectar la base.</p>
      )}
      <nav aria-label="Categorías" className="mt-6 flex flex-wrap gap-2">
        {categories.map(([id, name]) => (
          <a key={id} href={`#${id}`} className="flex min-h-11 items-center border border-line px-4 hover:border-accent">
            {name}
          </a>
        ))}
      </nav>
      {categories.map(([id, name]) => (
        <section key={id} id={id} className="mt-10 scroll-mt-4">
          <h2 className="font-display text-3xl font-bold">{name}</h2>
          <ul className="mt-3 divide-y divide-line border border-line bg-surface">
            {products.filter((p) => p.category === id).map((p) => {
              const s = stock(p);
              return (
                <li key={p.sku} className="grid grid-cols-[1fr_auto] items-center gap-x-4 px-4 py-3 md:grid-cols-[1fr_10rem_10rem]">
                  <div>
                    <p className="font-semibold">{p.brand} {p.model}</p>
                    <p className="text-sm text-muted">
                      SKU {p.sku}
                      {p.condition !== "nuevo" && `, ${p.condition}`}
                    </p>
                  </div>
                  <p className={`order-3 text-sm md:order-none md:text-base ${s.tone}`}>{s.text}</p>
                  <p className="row-start-1 col-start-2 text-right font-display text-2xl font-bold md:col-start-3">
                    {money.format(p.priceTransfer)}
                  </p>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </>
  );
}
