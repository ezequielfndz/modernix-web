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
          className="pill flex min-h-11 items-center rounded-full border border-control px-5 hover:border-accent aria-[current=page]:border-accent aria-[current=page]:bg-accent aria-[current=page]:font-medium aria-[current=page]:text-on-accent"
        >
          {name}
        </Link>
      ))}
    </nav>
  );
}
