import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCart } from "@/components/add-to-cart";
import { LocalDataNotice } from "@/components/local-data-notice";
import { ReviewForm } from "@/components/review-form";
import { productReviews } from "@/lib/reviews";
import { stockLabel } from "@/lib/stock";
import { getCatalog } from "@/lib/catalog";
import { categoryImage, findCategory } from "@/lib/categories";
import { compareHref } from "@/lib/compare";
import { compatibility } from "@/lib/compat";
import { money } from "@/lib/money";
import type { Product } from "@/lib/product";
import { specRows } from "@/lib/specs";

export const revalidate = 60;

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return (await getCatalog()).products.map(({ slug }) => ({ slug }));
}

const find = async (params: Props["params"]) => {
  const { slug } = await params;
  const catalog = await getCatalog();
  return { ...catalog, product: catalog.products.find((p) => p.slug === slug) };
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { product } = await find(params);
  if (!product) return {};
  const title = `${product.brand} ${product.model}`;
  return {
    title,
    description: `${title}: medidas, conexiones, compatibilidad y precio. Tienda demo.`,
    alternates: { canonical: `/producto/${product.slug}` },
  };
}

/** Datos estructurados para buscadores. Se escapa "<" para que no pueda cerrar el script. */
function jsonLd(p: Product) {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${p.brand} ${p.model}`,
    sku: p.sku,
    brand: { "@type": "Brand", name: p.brand },
    category: findCategory(p.category)?.name,
    offers: {
      "@type": "Offer",
      price: p.priceTransfer,
      priceCurrency: "ARS",
      availability: `https://schema.org/${p.stock > 0 ? "InStock" : "OutOfStock"}`,
      itemCondition: `https://schema.org/${p.condition === "reacondicionado" ? "RefurbishedCondition" : "NewCondition"}`,
    },
  }).replace(/</g, "\\u003c");
}

export default async function ProductPage({ params }: Props) {
  const { product, products, source } = await find(params);
  if (!product) notFound();

  const category = findCategory(product.category)!;
  const stock = stockLabel(product);
  const groups = compatibility(product, products);
  const installment = Math.round(product.priceList / 6);
  const reviews = await productReviews(product.sku);

  return (
    <article className="space-y-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(product) }} />
      <div>
        <nav aria-label="Ubicación" className="text-sm text-muted">
          <Link href="/#categorias" className="inline-flex min-h-11 items-center hover:text-accent">Componentes</Link>
          <span aria-hidden="true"> / </span>
          <Link href={`/productos/${category.id}`} className="inline-flex min-h-11 items-center hover:text-accent">{category.name}</Link>
        </nav>
        <h1 className="font-display text-4xl font-black leading-none text-balance md:text-6xl">
          {product.brand} {product.model}
        </h1>
        <p className="mt-2 text-muted">SKU {product.sku}</p>
        <LocalDataNotice source={source} />
      </div>

      <div className="grid items-start gap-6 md:grid-cols-2 lg:grid-cols-[1.25fr_1fr_20rem]">
        <figure className="bg-plate p-6">
          <Image src={categoryImage(category.id)} alt="" width={640} height={640} preload sizes="(min-width: 1024px) 30rem, (min-width: 768px) 45vw, 90vw" className="mx-auto w-full max-w-md" />
          <figcaption className="mt-2 text-center text-sm text-muted">Imagen ilustrativa de la categoría</figcaption>
        </figure>

        <section aria-labelledby="titulo-ficha">
          <h2 id="titulo-ficha" className="subrayado-ola mb-4 font-display text-2xl font-black">Ficha técnica</h2>
          <dl className="divide-y divide-line border-y border-line">
            {[
              ...specRows(product),
              { label: "Estado", value: product.condition.charAt(0).toUpperCase() + product.condition.slice(1) },
              { label: "Garantía", value: `${product.warrantyMonths} meses (ejemplo)` },
            ].map(({ label, value }) => (
              <div key={label} className="flex justify-between gap-4 py-2">
                <dt className="text-muted">{label}</dt>
                <dd className="text-right font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <div className="border border-t-4 border-line border-t-spark bg-surface p-5 md:col-span-2 lg:col-span-1">
          <p className={stock.tone}>{stock.text}</p>
          <p className="mt-3 text-muted">Por transferencia</p>
          <p className="font-display text-4xl font-black">{money.format(product.priceTransfer)}</p>
          <p className="mt-3">6 cuotas de {money.format(installment)}</p>
          <p className="text-sm text-muted">Total en cuotas {money.format(product.priceList)}. IVA incluido.</p>
          {product.stock > 0 && (
            <>
              <AddToCart sku={product.sku} stock={product.stock} className="mt-4 min-h-12 w-full rounded-full bg-accent px-6 font-medium text-on-accent disabled:opacity-60" />
              <Link href={`/armar?sumar=${product.slug}`} className="pill mt-2 flex min-h-11 items-center justify-center rounded-full border border-control px-6">
                Sumar a mi armado
              </Link>
            </>
          )}
          <Link href={compareHref([product.slug])} className="pill mt-2 flex min-h-11 items-center justify-center rounded-full border border-control px-6">
            Comparar con otros
          </Link>
        </div>
      </div>

      {groups.length > 0 && (
        <section aria-labelledby="titulo-compat">
          <h2 id="titulo-compat" className="subrayado-ola mb-4 font-display text-3xl font-black">¿Te sirve?</h2>
          <ul className="grid gap-4 md:grid-cols-2">
            {groups.map((group) => {
              const info = findCategory(group.category)!;
              const total = group.fits.length + group.misses.length;
              const tone = group.fits.length === total ? "border-ok" : group.fits.length ? "border-warn" : "border-error";
              return (
                <li key={group.category} className={`border border-l-4 border-line bg-surface p-4 ${tone}`}>
                  <h3 className="font-semibold">
                    {info.name}: compatible con {group.fits.length} de {total}
                  </h3>
                  <ul className="mt-2">
                    {group.fits.map((p) => (
                      <li key={p.sku}>
                        <Link href={`/producto/${p.slug}`} className="inline-flex min-h-11 items-center hover:text-accent hover:underline md:min-h-8">
                          {p.brand} {p.model}
                        </Link>
                      </li>
                    ))}
                  </ul>
                  {group.misses.length > 0 && (
                    <details className="mt-2 border-t border-line">
                      <summary className="flex min-h-11 cursor-pointer items-center text-muted">No encajan ({group.misses.length})</summary>
                      <ul className="space-y-2 text-sm">
                        {group.misses.map(({ product: p, reason }) => (
                          <li key={p.sku}>
                            <b>{p.brand} {p.model}</b>
                            <span className="block text-muted">{reason}</span>
                          </li>
                        ))}
                      </ul>
                    </details>
                  )}
                </li>
              );
            })}
          </ul>
          <p className="mt-3 max-w-prose text-sm text-muted">
            Comparamos cada pieza de a pares. El armador revisa además BIOS, cables y discos con todas las piezas juntas
            {product.category === "gpu" || product.category === "psu" ? ", y la potencia supone un procesador de hasta 125 W" : ""}.
          </p>
        </section>
      )}

      <section aria-labelledby="titulo-resenas" className="max-w-prose">
        <h2 id="titulo-resenas" className="subrayado-ola mb-4 font-display text-3xl font-black">Reseñas</h2>
        {reviews.length === 0 ? (
          <p className="text-muted">Todavía nadie opinó sobre este producto.</p>
        ) : (
          <ul className="space-y-3">
            {reviews.map((r) => (
              <li key={r.id} className="border border-line bg-surface p-4">
                <p className="font-semibold">{r.rating} de 5, {r.author}</p>
                <p className="mt-1">{r.text}</p>
                {r.example && <p className="mt-1 text-sm text-muted">Texto de muestra para la demo, no es de un comprador.</p>}
              </li>
            ))}
          </ul>
        )}
        <ReviewForm sku={product.sku} />
      </section>
    </article>
  );
}
