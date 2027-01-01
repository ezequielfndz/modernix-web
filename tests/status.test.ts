import { describe, expect, it } from "vitest";
import { mask, nextStates, parseProductEdit } from "../src/lib/status";

describe("panel", () => {
  it("los estados avanzan en orden y lo pagado no se cancela", () => {
    expect(nextStates.pagado).toEqual(["preparando"]);
    expect(nextStates.entregado).toEqual([]);
  });
  it("oculta los datos del comprador en la demo", () => {
    expect(mask("ana@correo.com")).toBe("a•••");
    expect(mask("")).toBe("");
  });
  it("valida precios y stock", () => {
    expect(parseProductEdit({ transferencia: "100", lista: "120", stock: "0" }).data?.stock).toBe(0);
    expect(parseProductEdit({ transferencia: "100", lista: "90", stock: "1" }).error).toBeTruthy();
    expect(parseProductEdit({ transferencia: "1.000", lista: "1200", stock: "-1" }).error).toBeTruthy();
  });
});
