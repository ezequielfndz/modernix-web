import { describe, expect, it } from "vitest";
import { products as seed } from "../src/data/seed";
import { applyFilters, filtersFor, optionsFor, parseFilters, sortProducts } from "../src/lib/filters";
import { toProduct, type Product } from "../src/lib/product";
import { searchProducts } from "../src/lib/search";

const products: Product[] = seed;
const of = (category: Product["category"]) => products.filter((p) => p.category === category);
const run = (category: Product["category"], params: Record<string, string | string[]>) =>
  applyFilters(category, parseFilters(category, params, of(category)), of(category));

describe("filtros", () => {
  it("cruza filtros distintos", () => {
    const result = run("motherboard", { socket: "AM5", formato: "ATX" });
    expect(result.map((p) => p.model)).toEqual(["X670 Pro"]);
  });
  it("suma opciones del mismo filtro", () => {
    expect(run("motherboard", { socket: ["AM4", "AM5"] })).toHaveLength(4);
  });
  it("ignora valores y parámetros que no existen", () => {
    expect(run("cpu", { socket: "XYZ", otro: "1" })).toHaveLength(of("cpu").length);
  });
  it("deja afuera lo que no tiene stock", () => {
    expect(run("cooler", { stock: "si" }).every((p) => p.stock > 0)).toBe(true);
  });
  it("cada filtro de cada categoría tiene opciones", () => {
    for (const p of products) {
      for (const filter of filtersFor(p.category)) expect(optionsFor(filter, of(p.category)).length).toBeGreaterThan(0);
    }
  });
  it("ordena lo agotado al final", () => {
    expect(sortProducts(of("cooler")).at(-1)?.stock).toBe(0);
  });
});

describe("buscador", () => {
  it("encuentra por SKU sin guion ni mayúsculas", () => {
    expect(searchProducts("gpu002", products)[0].sku).toBe("GPU-002");
  });
  it("encuentra por palabras del modelo", () => {
    expect(searchProducts("ryzen 7600", products).map((p) => p.model)).toEqual(["Ryzen 5 7600"]);
  });
  it("no devuelve nada con la búsqueda vacía", () => {
    expect(searchProducts("  -  ", products)).toEqual([]);
  });
});

describe("lectura de la base", () => {
  it("une las especificaciones de la categoría", () => {
    const product = toProduct({
      sku: "GPU-001", categoria: "gpu", marca: "V", modelo: "M", precio_lista: 2, precio_transferencia: 1, garantia_meses: 36, stock: 1,
      estado: "nuevo", largo_mm: 240, cpu_specs: null, gpu_specs: { product_id: "x", consumo_w: 115 },
    });
    expect(product.spec).toEqual({ consumo_w: 115, largo_mm: 240 });
  });
});
