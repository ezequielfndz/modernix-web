"use client";

import Link from "next/link";
import { useState } from "react";
import { addBuild, addItem, MAX_QTY } from "@/lib/cart";
import { updateCart, useCart } from "./use-cart";

interface Props {
  className: string;
  /** Una pieza suelta. */
  sku?: string;
  stock?: number;
  /** O un armado completo, que queda agrupado. */
  build?: { name: string; skus: string[] };
}

export function AddToCart({ className, sku, stock = 0, build }: Props) {
  const cart = useCart();
  const [added, setAdded] = useState("");
  const inCart = cart?.items.find((i) => i.sku === sku)?.qty ?? 0;
  const full = !!sku && inCart >= Math.min(stock, MAX_QTY);
  const key = build ? build.skus.join() : sku!;

  if (added === key) {
    return (
      <Link href="/carrito" className={`pill flex items-center justify-center ${className}`}>
        Agregado. Ver carrito
      </Link>
    );
  }

  return (
    <button
      type="button"
      className={className}
      disabled={full}
      onClick={() => {
        updateCart((c) => (build ? addBuild(c, { id: crypto.randomUUID(), ...build }) : addItem(c, sku!)));
        setAdded(key);
      }}
    >
      {full ? "Ya está en tu carrito" : build ? "Agregar al carrito" : inCart ? "Agregar otra" : "Agregar al carrito"}
    </button>
  );
}
