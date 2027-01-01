import type { Product } from "./product";

export interface CartBuild {
  id: string;
  name: string;
  skus: string[];
}
export interface Cart {
  items: { sku: string; qty: number }[];
  builds: CartBuild[];
}

export const MAX_QTY = 5;
export const emptyCart: Cart = { items: [], builds: [] };

const clamp = (n: number) => Math.min(Math.max(Math.trunc(n) || 1, 1), MAX_QTY);

/** Lo guardado puede estar viejo o roto: se toma solo lo que tiene la forma esperada. */
export function parseCart(raw: string | null): Cart {
  try {
    const data = JSON.parse(raw ?? "");
    return {
      items: (data.items ?? []).filter((i: Cart["items"][number]) => typeof i?.sku === "string").map((i: Cart["items"][number]) => ({ sku: i.sku, qty: clamp(i.qty) })),
      builds: (data.builds ?? []).filter((b: CartBuild) => typeof b?.id === "string" && Array.isArray(b.skus)),
    };
  } catch {
    return emptyCart;
  }
}

export function addItem(cart: Cart, sku: string): Cart {
  const found = cart.items.some((i) => i.sku === sku);
  const items = found ? cart.items.map((i) => (i.sku === sku ? { sku, qty: clamp(i.qty + 1) } : i)) : [...cart.items, { sku, qty: 1 }];
  return { ...cart, items };
}

export const setQty = (cart: Cart, sku: string, qty: number): Cart => ({ ...cart, items: cart.items.map((i) => (i.sku === sku ? { sku, qty: clamp(qty) } : i)) });
export const removeItem = (cart: Cart, sku: string): Cart => ({ ...cart, items: cart.items.filter((i) => i.sku !== sku) });
export const addBuild = (cart: Cart, build: CartBuild): Cart => ({ ...cart, builds: [...cart.builds, build] });
export const removeBuild = (cart: Cart, id: string): Cart => ({ ...cart, builds: cart.builds.filter((b) => b.id !== id) });

/** Unidades por SKU, sumando sueltas y armados. */
export function units(cart: Cart) {
  const total = new Map<string, number>();
  for (const { sku, qty } of cart.items) total.set(sku, (total.get(sku) ?? 0) + qty);
  for (const sku of cart.builds.flatMap((b) => b.skus)) total.set(sku, (total.get(sku) ?? 0) + 1);
  return [...total].map(([sku, cantidad]) => ({ sku, cantidad }));
}

export const count = (cart: Cart) => cart.items.reduce((n, i) => n + i.qty, 0) + cart.builds.length;

export function summary(cart: Cart, catalog: Product[]) {
  let transfer = 0;
  let list = 0;
  const problems: string[] = [];
  for (const { sku, cantidad } of units(cart)) {
    const p = catalog.find((c) => c.sku === sku);
    if (!p) {
      problems.push(`El producto ${sku} ya no está en la tienda. Quitalo para seguir.`);
      continue;
    }
    transfer += p.priceTransfer * cantidad;
    list += p.priceList * cantidad;
    if (p.stock < cantidad) problems.push(`${p.brand} ${p.model}: pedís ${cantidad} y hay ${p.stock} en stock.`);
  }
  return { transfer, list, problems };
}
