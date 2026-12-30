"use client";

import Form from "next/form";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ThemeToggle } from "./theme-toggle";

const links = [
  { href: "/", label: "Componentes" },
  { href: "/kits", label: "Kits" },
  { href: "/armar", label: "Armá tu PC" },
];

export function Header() {
  const pathname = usePathname();
  // Guarda en qué ruta se abrió: al navegar, el menú se cierra solo.
  const [openedAt, setOpenedAt] = useState<string | null>(null);
  const open = openedAt === pathname;

  const items = links.map(({ href, label }) => (
    <li key={href}>
      <Link
        href={href}
        onClick={() => setOpenedAt(null)}
        aria-current={pathname === href || (href === "/" && pathname.startsWith("/productos")) ? "page" : undefined}
        className="flex min-h-11 items-center hover:text-accent aria-[current=page]:font-semibold aria-[current=page]:text-accent"
      >
        {label}
      </Link>
    </li>
  ));

  return (
    <header className="border-b border-line" onKeyDown={(e) => e.key === "Escape" && setOpenedAt(null)}>
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-8 px-4 md:px-8">
        <Link href="/" className="font-display text-3xl font-bold">MODERNIX</Link>
        <nav aria-label="Principal" className="hidden md:block">
          <ul className="flex gap-8">{items}</ul>
        </nav>
        <div className="ml-auto flex gap-2">
          <ThemeToggle />
          <button
            type="button"
            className="min-h-11 border border-line px-4 md:hidden"
            aria-expanded={open}
            aria-controls="menu-movil"
            onClick={() => setOpenedAt(open ? null : pathname)}
          >
            {open ? "Cerrar" : "Menú"}
          </button>
        </div>
      </div>
      <nav id="menu-movil" aria-label="Principal en celular" hidden={!open} className="border-t border-line px-4 md:hidden">
        <ul className="divide-y divide-line">{items}</ul>
      </nav>
      <Form action="/buscar" role="search" className="mx-auto flex max-w-7xl gap-2 px-4 pb-3 md:px-8">
        <label htmlFor="q" className="sr-only">Buscar por SKU o modelo</label>
        <input id="q" name="q" type="search" required maxLength={80} placeholder="Buscar por SKU o modelo" className="min-h-11 min-w-0 flex-1 border border-muted bg-surface px-4" />
        <button type="submit" className="min-h-11 border border-line px-4">Buscar</button>
      </Form>
    </header>
  );
}
