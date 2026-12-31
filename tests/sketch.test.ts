import { describe, expect, it } from "vitest";
import { products } from "../src/data/seed";
import { fromSkus } from "../src/lib/build";
import { caseShape, layout, measure } from "../src/lib/sketch";

const build = (skus: string[]) => fromSkus(skus, products);
const full = build(["CPU-003", "MB-003", "RAM-004", "GPU-002", "SSD-004", "SSD-002", "PSU-004", "CAS-002", "COO-001"]);
const inside = (boxes: ReturnType<typeof layout>, size: readonly number[]) =>
  boxes.every((b) => b.pos.every((p, axis) => Math.abs(p) + b.size[axis] / 2 <= size[axis] / 2));

describe("boceto", () => {
  it("dibuja cada pieza elegida, con un módulo por cada memoria", () => {
    const boxes = layout(full);
    expect(new Set(boxes.map((b) => b.slot))).toEqual(new Set(["motherboard", "cpu", "cooler", "ram", "gpu", "storage", "storage2", "psu"]));
    expect(boxes.filter((b) => b.slot === "ram")).toHaveLength(2);
    expect(new Set(boxes.map((b) => b.id)).size).toBe(boxes.length);
  });

  it("usa las medidas de cada ficha", () => {
    const boxes = layout(full);
    expect(boxes.find((b) => b.slot === "gpu")!.size[0]).toBe(267);
    expect(boxes.find((b) => b.slot === "ram")!.size[2]).toBe(35);
  });

  it("en un armado que encaja, todo queda dentro del gabinete", () => {
    expect(inside(layout(full), caseShape(full.case).size)).toBe(true);
  });

  it("una placa demasiado larga sobresale", () => {
    const long = build(["GPU-003", "CAS-001"]);
    expect(inside(layout(long), caseShape(long.case).size)).toBe(false);
  });

  it("sin gabinete usa una torre de referencia", () => {
    expect(caseShape(undefined).chosen).toBe(false);
    expect(layout({})).toEqual([]);
    expect(measure("gpu", {})).toBe("Todavía sin elegir");
    expect(measure("gpu", full)).toBe("267 mm de largo, 2 ranuras");
  });

  it("la líquida suma el radiador arriba", () => {
    const boxes = layout(build(["CPU-004", "COO-005", "CAS-005"]));
    expect(boxes.find((b) => b.kind === "radiator")!.size[0]).toBe(360);
    expect(inside(boxes, caseShape(build(["CAS-005"]).case).size)).toBe(true);
  });
});
