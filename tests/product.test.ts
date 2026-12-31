import { describe, expect, it } from "vitest";
import { products } from "../src/data/seed";
import { compareHref, pickCompared } from "../src/lib/compare";
import { check, compatibility } from "../src/lib/compat";
import { verdicts } from "../src/lib/rank";
import { specRows } from "../src/lib/specs";

const by = (sku: string) => products.find((p) => p.sku === sku)!;

describe("URLs de producto", () => {
  it("son legibles, sin acentos y únicas", () => {
    expect(by("GPU-002").slug).toBe("vertice-rtx-4070-12-gb");
    expect(new Set(products.map((p) => p.slug)).size).toBe(products.length);
  });
});

describe("compatibilidad", () => {
  it("explica por qué no encaja, en los dos sentidos", () => {
    expect(check(by("CPU-001"), by("MB-002"))).toBe("Socket distinto: AM4 y AM5");
    expect(check(by("MB-002"), by("CPU-001"))).toBe("Socket distinto: AM4 y AM5");
  });
  it("mide la placa contra el gabinete y la fuente", () => {
    expect(check(by("GPU-003"), by("CAS-001"))).toMatch("305 mm");
    expect(check(by("GPU-003"), by("CAS-003"))).toBeNull();
    expect(check(by("GPU-003"), by("PSU-001"))).toMatch("500 W");
  });
  it("no opina si no hay regla", () => {
    expect(check(by("RAM-001"), by("GPU-001"))).toBeUndefined();
    expect(compatibility(by("SSD-001"), products)).toEqual([]);
  });
});

describe("ficha", () => {
  it("no deja datos sin cargar", () => {
    for (const p of products) expect(specRows(p).map((r) => r.value)).not.toContain("Sin dato");
  });
});

describe("comparador", () => {
  it("admite hasta 3, sin repetidos y de una sola categoría", () => {
    const asked = ["GPU-001", "GPU-001", "CPU-001", "GPU-002", "GPU-003", "GPU-004"].map((s) => by(s).slug);
    expect(pickCompared(asked, products).map((p) => p.sku)).toEqual(["GPU-001", "GPU-002", "GPU-003"]);
    expect(pickCompared(["no-existe"], products)).toEqual([]);
  });
  it("arma la URL", () => {
    expect(compareHref(["a", "b"])).toBe("/comparar?p=a&p=b");
  });
});

describe("marcas del comparador", () => {
  const pick = (...skus: string[]) => skus.map(by);
  it("marca el mejor y el peor, y deja sin marca al del medio", () => {
    expect(verdicts("price", pick("GPU-001", "GPU-002", "GPU-006")).map((v) => v?.good ?? null)).toEqual([null, false, true]);
  });
  it("no marca empates ni datos sin dirección clara", () => {
    expect(verdicts("ddr", pick("RAM-003", "RAM-004"))).toEqual([null, null]);
    expect(verdicts("largo_mm", pick("GPU-001", "GPU-003"))).toEqual([null, null]);
  });
  it("señala la generación anterior", () => {
    expect(verdicts("ddr", pick("RAM-001", "RAM-003"))[0]).toEqual({ good: false, text: "Generación anterior" });
  });
});
