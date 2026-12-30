import type { Category } from "@/data/seed";
import type { Product } from "./product";

export type SearchParams = Record<string, string | string[] | undefined>;
export type Selected = Record<string, string[]>;

export interface Filter {
  id: string;
  label: string;
  /** Valores que tiene un producto para este filtro. */
  values: (p: Product) => string[];
  format?: (value: string) => string;
}

const spec = (id: string, label: string, key = id, format?: (v: string) => string): Filter => ({
  id,
  label,
  format,
  values: (p) => {
    const value = p.spec[key];
    if (value === undefined) return [];
    return (Array.isArray(value) ? value : [value]).map(String);
  },
});

const watts = (key: string, label: string) => spec("watts", label, key, (v) => `${v} W`);

const specific: Record<Category, Filter[]> = {
  cpu: [spec("socket", "Socket"), spec("generacion", "Generación")],
  motherboard: [spec("socket", "Socket"), spec("ddr", "Memoria"), spec("formato", "Formato")],
  ram: [spec("ddr", "Tipo"), spec("capacidad", "Capacidad", "capacidad_gb", (v) => `${v} GB`)],
  gpu: [watts("consumo_w", "Consumo")],
  storage: [spec("interfaz", "Interfaz"), spec("formato", "Formato")],
  psu: [watts("watts", "Potencia"), spec("certificacion", "Certificación")],
  case: [spec("formato", "Mother que admite", "formatos_mother")],
  cooler: [spec("socket", "Socket", "sockets"), spec("tipo", "Tipo")],
};

const common: Filter[] = [
  {
    id: "estado",
    label: "Estado",
    values: (p) => [p.condition],
    format: (v) => v.charAt(0).toUpperCase() + v.slice(1),
  },
  { id: "stock", label: "Disponibilidad", values: (p) => (p.stock > 0 ? ["si"] : []), format: () => "En stock" },
];

export const filtersFor = (category: Category) => [...specific[category], ...common];

/** Opciones que existen de verdad entre los productos de la categoría. */
export function optionsFor(filter: Filter, products: Product[]) {
  return [...new Set(products.flatMap(filter.values))].sort((a, b) => a.localeCompare(b, "es", { numeric: true }));
}

/** Lee la URL y descarta lo que no sea un filtro u opción válida. */
export function parseFilters(category: Category, params: SearchParams, products: Product[]): Selected {
  const selected: Selected = {};
  for (const filter of filtersFor(category)) {
    const valid = optionsFor(filter, products);
    const asked = [params[filter.id]].flat();
    const values = valid.filter((option) => asked.includes(option));
    if (values.length) selected[filter.id] = values;
  }
  return selected;
}

/** Dentro de un filtro las opciones suman; entre filtros distintos, restringen. */
export function applyFilters(category: Category, selected: Selected, products: Product[]) {
  return filtersFor(category).reduce((list, filter) => {
    const wanted = selected[filter.id];
    return wanted ? list.filter((p) => filter.values(p).some((v) => wanted.includes(v))) : list;
  }, products);
}

/** Primero lo que hay en stock, del más barato al más caro. */
export const sortProducts = (products: Product[]) =>
  [...products].sort((a, b) => Number(a.stock === 0) - Number(b.stock === 0) || a.priceTransfer - b.priceTransfer);
