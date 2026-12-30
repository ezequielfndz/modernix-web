import { describe, expect, it } from "vitest";
import { kits } from "../src/data/kits";
import { products, type Category } from "../src/data/seed";

describe.each(kits)("$name", ({ skus }) => {
  const parts = skus.map((sku) => products.find((p) => p.sku === sku)!);
  const spec = (category: Category) => parts.find((p) => p.category === category)?.spec;
  const cpu = spec("cpu")!;
  const mother = spec("motherboard")!;
  const gpu = spec("gpu")!;
  const box = spec("case")!;
  const cooler = spec("cooler");

  it("usa piezas que existen y tienen stock", () => {
    expect(parts.every((p) => p && p.stock > 0)).toBe(true);
  });
  it("el procesador y la memoria entran en la mother", () => {
    expect(mother.socket).toBe(cpu.socket);
    expect(spec("ram")!.ddr).toBe(mother.ddr);
  });
  it("la mother y la placa de video entran en el gabinete", () => {
    expect(box.formatos_mother).toContain(mother.formato);
    expect(Number(gpu.largo_mm)).toBeLessThanOrEqual(Number(box.max_gpu_mm));
  });
  it("tiene un cooler que alcanza y entra", () => {
    if (!cooler) return expect(cpu.incluye_cooler).toBe(true);
    expect(Number(cooler.tdp_soportado_w)).toBeGreaterThanOrEqual(Number(cpu.tdp_w));
    expect(Number(cooler.alto_mm)).toBeLessThanOrEqual(Number(box.max_cooler_mm));
  });
  it("la fuente alcanza con margen", () => {
    const estimated = Number(cpu.tdp_w) + Number(gpu.consumo_w) + 100;
    expect(Number(spec("psu")!.watts)).toBeGreaterThanOrEqual(estimated * 1.2);
  });
});
