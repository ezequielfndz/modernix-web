import { describe, expect, it } from "vitest";
import { kits } from "../src/data/kits";
import { products } from "../src/data/seed";
import { conflicts, fromQuery, fromSkus, isRequired, issues, missing, slots, toQuery, type Build } from "../src/lib/build";
import { check } from "../src/lib/compat";

const by = (sku: string) => products.find((p) => p.sku === sku)!;
const errors = (build: Build) => issues(build).filter((i) => i.level === "error").map((i) => i.title);
const titles = (build: Build) => issues(build).map((i) => i.title);

describe("reglas del armador", () => {
  it.each(kits)("$name queda completo y sin errores", ({ skus }) => {
    const build = fromSkus(skus, products);
    expect(missing(build)).toEqual([]);
    expect(errors(build)).toEqual([]);
  });

  it("socket y DDR", () => {
    expect(errors({ cpu: by("CPU-001"), motherboard: by("MB-002") })).toEqual(["El procesador no entra en la mother"]);
    expect(errors({ motherboard: by("MB-002"), ram: by("RAM-001") })).toEqual(["La memoria no entra en la mother"]);
  });
  it("BIOS avisa sin bloquear", () => {
    const build = { cpu: by("CPU-001"), motherboard: by("MB-001") };
    expect(errors(build)).toEqual([]);
    expect(titles(build)).toContain("Puede necesitar actualizar el BIOS");
  });
  it("formato, largo de placa y alto del cooler", () => {
    expect(errors({ motherboard: by("MB-004"), case: by("CAS-001") })).toHaveLength(1);
    expect(errors({ gpu: by("GPU-003"), case: by("CAS-001") })).toHaveLength(1);
    expect(errors({ cooler: by("COO-002"), case: by("CAS-004") })).toHaveLength(1);
  });
  it("watts según el procesador elegido", () => {
    expect(errors({ cpu: by("CPU-006"), gpu: by("GPU-003"), psu: by("PSU-001") })).toContain("La fuente no alcanza");
    expect(titles({ cpu: by("CPU-006"), gpu: by("GPU-002"), psu: by("PSU-001") })).toContain("La fuente queda justa");
  });
  it("cables de la fuente", () => {
    expect(errors({ gpu: by("GPU-005"), psu: by("PSU-002") })).toContain("Faltan cables para la placa");
    expect(titles({ gpu: by("GPU-003"), psu: by("PSU-004") })).toContain("La placa usa un adaptador");
  });
  it("no opina de cables si la base no trae el detalle", () => {
    const old = { ...by("PSU-002"), spec: { ...by("PSU-002").spec, conectores: "24 pines, 8 pines CPU, PCIe" } };
    expect(errors({ gpu: by("GPU-005"), psu: old })).not.toContain("Faltan cables para la placa");
  });
  it("ranuras M.2", () => {
    const build = { motherboard: by("MB-002"), storage: by("SSD-003"), storage2: by("SSD-004") };
    expect(errors(build)).toEqual(["Sobran discos para la mother"]);
    expect(errors({ ...build, storage2: by("SSD-001") })).toEqual([]);
  });
  it("stock, también al repetir una pieza", () => {
    expect(errors({ ram: by("RAM-006") })).toEqual(["Sin stock suficiente"]);
  });
  it("video y cooler solo hacen falta si el procesador no los trae", () => {
    expect(isRequired({ cpu: by("CPU-003") }, "gpu")).toBe(false);
    expect(isRequired({ cpu: by("CPU-001") }, "gpu")).toBe(true);
    expect(isRequired({ cpu: by("CPU-004") }, "cooler")).toBe(true);
  });
  it("ninguna combinación de a pares pasa sin aviso", () => {
    for (const a of products) {
      for (const b of products) {
        const reason = check(a, b);
        if (!reason || (a.category === "gpu" && b.category === "psu") || (a.category === "psu" && b.category === "gpu")) continue;
        const slot = (c: string) => slots.find((s) => s.category === c)!.id;
        expect(conflicts({ [slot(a.category)]: a }, slot(b.category), b).length, `${a.sku} ${b.sku}`).toBeGreaterThan(0);
      }
    }
  });
  it("guarda y recupera desde la URL, descartando lo que no existe", () => {
    const build = fromSkus(kits[0].skus, products);
    expect(fromQuery(toQuery(build), products)).toEqual(build);
    expect(fromQuery("cpu=no-existe&gpu=amd-ryzen-5-5600", products)).toEqual({});
  });
});

describe("radiador", () => {
  it("un radiador que no entra en el gabinete es un error", () => {
    const found = issues(fromSkus(["CPU-004", "COO-005", "CAS-001"], products));
    expect(found.find((i) => i.level === "error")?.detail).toContain("360 mm");
  });
  it("uno que entra no avisa nada raro", () => {
    const found = issues(fromSkus(["CPU-004", "COO-005", "CAS-005"], products));
    expect(found.some((i) => i.level !== "ok" && i.slots.includes("case"))).toBe(false);
  });
});
