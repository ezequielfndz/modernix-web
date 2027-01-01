import { describe, expect, it } from "vitest";
import { products } from "../src/data/seed";
import { validateRequest } from "../src/lib/requests";

describe("trámites", () => {
  it("para arrepentirse alcanza con nombre y email", () => {
    expect(validateRequest({ nombre: "Ana", email: "a@b.co" }).data?.type).toBe("arrepentimiento");
  });
  it("la garantía pide contar la falla", () => {
    expect(validateRequest({ tipo: "garantia", nombre: "Ana", email: "a@b.co" }).errors).toHaveProperty("detalle");
  });
  it("ninguna garantía publicada es menor que la legal", () => {
    for (const p of products) expect(p.warrantyMonths).toBeGreaterThanOrEqual(p.condition === "nuevo" ? 6 : 3);
  });
});
