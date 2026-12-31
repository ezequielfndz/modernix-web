import Image from "next/image";
import Link from "next/link";
import { KitList } from "@/components/kit-list";
import { LocalDataNotice } from "@/components/local-data-notice";
import { Waves } from "@/components/waves";
import { getCatalog } from "@/lib/catalog";
import { categories, categoryImage } from "@/lib/categories";

export const revalidate = 60;

const checks = [
  { title: "Entra", text: "Socket, memoria y medidas de cada pieza." },
  { title: "Alcanza", text: "Consumo estimado contra los watts de la fuente." },
  { title: "Hay stock", text: "Solo elegís entre piezas disponibles." },
];

const primary = "pill inline-flex min-h-11 items-center rounded-full bg-accent px-6 font-medium text-on-accent";

export default async function Home() {
  const { products, source } = await getCatalog();

  return (
    <div className="space-y-16">
      <section className="banda relative isolate grid items-center gap-4 overflow-hidden px-6 py-10 md:grid-cols-[1.1fr_1fr] md:px-12">
        <Waves className="absolute inset-x-0 bottom-0 -z-10 h-32 opacity-20" />
        <div>
          <h1 className="font-display text-5xl font-black leading-none text-balance lg:text-7xl">
            Tu PC, <span className="text-spark">pieza por pieza</span>
          </h1>
          <p className="mt-4 max-w-md text-lg text-muted">
            Componentes con sus medidas y consumo a la vista, para saber si encajan antes de comprar.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/armar" className="pill inline-flex min-h-11 items-center rounded-full bg-spark px-6 font-medium text-on-spark">
              Armá tu PC
            </Link>
            <Link href="/#categorias" className="pill inline-flex min-h-11 items-center rounded-full border border-control px-6">
              Ver componentes
            </Link>
          </div>
        </div>
        <Image
          src="/img/portada.webp"
          alt=""
          width={900}
          height={900}
          preload
          sizes="(min-width: 768px) 30rem, 70vw"
          className="mx-auto w-full max-w-[30rem]"
        />
      </section>

      <section id="categorias" aria-labelledby="titulo-categorias">
        <h2 id="titulo-categorias" className="subrayado-ola mb-4 font-display text-3xl font-black">Componentes</h2>
        <LocalDataNotice source={source} />
        <ul className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
          {categories.map(({ id, name }) => {
            const count = products.filter((p) => p.category === id).length;
            return (
              <li key={id}>
                <Link href={`/productos/${id}`} className="pill group flex h-full flex-col border border-b-4 border-line border-b-spark bg-surface hover:border-accent hover:border-b-spark">
                  <span className="block bg-plate p-4">
                    <Image
                      src={categoryImage(id)}
                      alt=""
                      width={640}
                      height={640}
                      sizes="(min-width: 768px) 18rem, 45vw"
                      className="motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out motion-safe:group-hover:-translate-y-1"
                    />
                  </span>
                  <span className="px-4 py-3">
                    <span className="block font-semibold">{name}</span>
                    <span className="block text-sm text-muted">{count === 1 ? "1 producto" : `${count} productos`}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="titulo-armador" className="grid items-center gap-8 md:grid-cols-2">
        <div className="bg-plate p-8">
          <Image src={categoryImage("case")} alt="" width={640} height={640} sizes="(min-width: 768px) 28rem, 80vw" className="mx-auto w-full max-w-md" />
        </div>
        <div>
          <h2 id="titulo-armador" className="subrayado-ola font-display text-4xl font-black text-balance">Armá tu PC sin adivinar</h2>
          <dl className="mt-6 space-y-4">
            {checks.map(({ title, text }) => (
              <div key={title} className="border-l-4 border-ok pl-4">
                <dt className="font-semibold">{title}</dt>
                <dd className="text-muted">{text}</dd>
              </div>
            ))}
          </dl>
          <Link href="/armar" className={`${primary} mt-6`}>Ir al armador</Link>
        </div>
      </section>

      <section aria-labelledby="titulo-kits">
        <h2 id="titulo-kits" className="subrayado-ola mb-4 font-display text-3xl font-black">Equipos ya armados</h2>
        <KitList products={products} />
      </section>
    </div>
  );
}
