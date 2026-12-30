import type { Product } from "@/lib/product";

const money = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 });

function stock({ stock }: Product) {
  if (stock === 0) return { text: "Sin stock", tone: "text-error" };
  if (stock === 1) return { text: "Última unidad", tone: "text-warn" };
  return { text: `${stock} en stock`, tone: "text-ok" };
}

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

export function ProductRows({ products }: { products: Product[] }) {
  return (
    <ul className="divide-y divide-line border border-line bg-surface">
      {products.map((p) => {
        const s = stock(p);
        return (
          <li
            key={p.sku}
            className="grid grid-cols-[1fr_auto] items-center gap-x-4 px-4 py-3 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_8rem_8rem]"
          >
            <div>
              <p className="font-semibold">{p.brand} {p.model}</p>
              <p className="text-sm text-muted">
                SKU {p.sku}
                {p.condition !== "nuevo" && `, ${p.condition}`}
              </p>
            </div>
            <p className="col-span-2 text-sm md:col-span-1">{summary(p)}</p>
            <p className={`text-sm ${s.tone}`}>{s.text}</p>
            <p className="col-start-2 row-start-1 text-right font-display text-2xl font-bold md:col-start-4">
              {money.format(p.priceTransfer)}
            </p>
          </li>
        );
      })}
    </ul>
  );
}
