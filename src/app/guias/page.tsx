import type { Metadata } from "next";
import Link from "next/link";
import { Doc } from "@/components/doc";
import { guides } from "@/data/guides";

export const metadata: Metadata = { title: "Guías de compra" };

export default function Page() {
  return (
    <Doc title="Guías de compra" intro="Tres lecturas cortas para no equivocarte de pieza.">
      <ul className="!mt-0 !list-none space-y-3 !pl-0">
        {guides.map((g) => (
          <li key={g.slug}>
            <Link href={`/guias/${g.slug}`} className="tarjeta block border border-line bg-surface p-4 hover:border-accent">
              <span className="block font-display text-xl font-black">{g.title}</span>
              <span className="block text-muted">{g.intro}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Doc>
  );
}
