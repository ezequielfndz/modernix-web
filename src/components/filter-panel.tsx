"use client";

import { usePathname, useRouter } from "next/navigation";
import { useOptimistic, useState, useTransition } from "react";
import type { Selected } from "@/lib/filters";

export interface FilterGroup {
  id: string;
  label: string;
  options: { value: string; label: string }[];
}

export function FilterPanel({ groups, selected }: { groups: FilterGroup[]; selected: Selected }) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  // La casilla se marca al instante, sin esperar al servidor.
  const [current, setCurrent] = useOptimistic(selected);
  const [open, setOpen] = useState(false);
  const count = Object.values(current).flat().length;

  function apply(next: Selected) {
    const params = new URLSearchParams(
      Object.entries(next).flatMap(([key, values]) => values.map((v) => [key, v])),
    );
    startTransition(() => {
      setCurrent(next);
      router.replace(params.size ? `${pathname}?${params}` : pathname, { scroll: false });
    });
  }

  function toggle(id: string, value: string) {
    const values = current[id] ?? [];
    const nextValues = values.includes(value) ? values.filter((v) => v !== value) : [...values, value];
    const next = { ...current, [id]: nextValues };
    if (!nextValues.length) delete next[id];
    apply(next);
  }

  return (
    <div aria-busy={pending}>
      <button
        type="button"
        className="min-h-11 w-full rounded-full border border-control px-5 md:hidden"
        aria-expanded={open}
        aria-controls="filtros"
        onClick={() => setOpen(!open)}
      >
        {open ? "Ocultar filtros" : "Filtrar"}
        {count > 0 && ` (${count})`}
      </button>
      <div id="filtros" className={`${open ? "block" : "hidden"} md:block`}>
        {groups.map((group) => (
          <fieldset key={group.id} className="border-b border-line py-3">
            <legend className="pt-2 font-semibold">{group.label}</legend>
            {group.options.map((option) => (
              <label key={option.value} className="flex min-h-11 cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  className="size-4 accent-accent"
                  checked={current[group.id]?.includes(option.value) ?? false}
                  onChange={() => toggle(group.id, option.value)}
                />
                {option.label}
              </label>
            ))}
          </fieldset>
        ))}
        {count > 0 && (
          <button type="button" className="mt-3 min-h-11 underline" onClick={() => apply({})}>
            Limpiar filtros
          </button>
        )}
      </div>
    </div>
  );
}
