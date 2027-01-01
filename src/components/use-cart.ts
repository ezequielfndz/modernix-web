"use client";

import { useMemo, useSyncExternalStore } from "react";
import { emptyCart, parseCart, type Cart } from "@/lib/cart";

const KEY = "modernix-carrito";
const listeners = new Set<() => void>();
// Si el navegador no deja guardar, el carrito dura lo que dure la pestaña.
let fallback = "";

export function readCart() {
  try {
    return localStorage.getItem(KEY) ?? "";
  } catch {
    return fallback;
  }
}

export function writeCart(cart: Cart) {
  fallback = JSON.stringify(cart);
  try {
    localStorage.setItem(KEY, fallback);
  } catch {}
  listeners.forEach((notify) => notify());
}

export const updateCart = (change: (cart: Cart) => Cart) => writeCart(change(parseCart(readCart())));
export const clearCart = () => writeCart(emptyCart);

function subscribe(notify: () => void) {
  listeners.add(notify);
  window.addEventListener("storage", notify);
  return () => {
    listeners.delete(notify);
    window.removeEventListener("storage", notify);
  };
}

/** null mientras no se leyó (en el servidor). */
export function useCart(): Cart | null {
  const raw = useSyncExternalStore(subscribe, readCart, () => null);
  return useMemo(() => (raw === null ? null : parseCart(raw)), [raw]);
}
