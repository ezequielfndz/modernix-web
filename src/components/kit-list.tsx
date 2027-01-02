import Link from "next/link";
import { kits } from "@/data/kits";
import { AddToCart } from "./add-to-cart";
import { fromSkus, toQuery } from "@/lib/build";
import type { Category } from "@/data/seed";
import { money } from "@/lib/money";
import type { Product } from "@/lib/product";

const part: Record<Category, string> = {
  cpu: "Procesador", motherboard: "Mother", ram: "Memoria", gpu: "Video",
  storage: "Disco", psu: "Fuente", case: "Gabinete", cooler: "Cooler",
};

export function KitList({ products, level: Title = "h3" }: { products: Product[]; level?: "h2" | "h3" }) {
  return (
    <ul className="grid gap-4 lg:grid-cols-3">
      {kits.map((kit) => {
        const parts = kit.skus.flatMap((sku) => products.find((p) => p.sku === sku) ?? []);
        const complete = parts.length === kit.skus.length && parts.every((p) => p.stock > 0);
        return (
          <li key={kit.id} className="flex flex-col border border-t-4 border-line border-t-spark bg-surface p-5">
            <Title className="font-display text-2xl font-black">{kit.name}</Title>
            <p className="text-muted">{kit.use}</p>
            <dl className="mt-4 divide-y divide-line border-y border-line text-sm">
              {parts.map((p) => (
                <div key={p.sku} className="grid grid-cols-[6rem_1fr] gap-3 py-2">
                  <dt className="text-muted">{part[p.category]}</dt>
                  <dd>
                    <Link href={`/producto/${p.slug}`} className="hover:text-accent hover:underline">{p.brand} {p.model}</Link>
                  </dd>
                </div>
              ))}
            </dl>
            <div className="mt-auto pt-4">
              <p className={`text-sm ${complete ? "text-ok" : "text-warn"}`}>
                {complete ? "Todas las piezas en stock" : "Falta stock de alguna pieza"}
              </p>
              <p className="font-display text-3xl font-black">
                {money.format(parts.reduce((total, p) => total + p.priceTransfer, 0))}
              </p>
              <p className="text-sm text-muted">Total por transferencia</p>
              {complete && <AddToCart build={{ name: kit.name, skus: kit.skus }} className="mt-3 min-h-11 w-full rounded-full bg-accent px-5 font-medium text-on-accent" />}
              <Link href={`/armar?${toQuery(fromSkus(kit.skus, products))}`} className="pill mt-3 flex min-h-11 items-center justify-center rounded-full border border-control px-5 hover:border-accent">
                Editar en el armador
              </Link>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
