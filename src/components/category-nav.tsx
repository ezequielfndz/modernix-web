import Link from "next/link";
import { categories } from "@/lib/categories";

export function CategoryNav({ current }: { current?: string }) {
  return (
    <nav aria-label="Categorías" className="mt-6 flex flex-wrap gap-2">
      {categories.map(({ id, name }) => (
        <Link
          key={id}
          href={`/productos/${id}`}
          aria-current={current === id ? "page" : undefined}
          className="flex min-h-11 items-center border border-line px-4 hover:border-accent aria-[current=page]:border-accent aria-[current=page]:font-semibold"
        >
          {name}
        </Link>
      ))}
    </nav>
  );
}
