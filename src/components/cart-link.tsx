"use client";

import Link from "next/link";
import { count } from "@/lib/cart";
import { useCart } from "./use-cart";

export function CartLink() {
  const cart = useCart();
  const n = cart ? count(cart) : 0;
  return (
    <Link href="/carrito" aria-label={`Carrito, ${n} ${n === 1 ? "artículo" : "artículos"}`} className="pill flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full border border-control px-3">
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 4h2l2.4 11h10.2L20 7H6" />
        <circle cx="9" cy="20" r="1" />
        <circle cx="17" cy="20" r="1" />
      </svg>
      {n > 0 && <span className="rounded-full bg-spark px-2 text-sm font-semibold text-on-spark">{n}</span>}
    </Link>
  );
}
