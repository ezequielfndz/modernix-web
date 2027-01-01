import { describe, expect, it } from "vitest";
import { products } from "../src/data/seed";
import { addBuild, addItem, count, emptyCart, parseCart, summary, units } from "../src/lib/cart";
import { includedTax, validate, zones } from "../src/lib/checkout";
import { allow } from "../src/lib/rate-limit";

const base = { nombre: "Ana Prueba", email: "ana@ejemplo.com", telefono: "11 5555 5555", zona: zones[0].name, medio: "transferencia", comprobante: "B" };

describe("carrito", () => {
  const cart = addBuild(addItem(addItem(emptyCart, "CPU-001"), "CPU-001"), { id: "a", name: "Kit", skus: ["CPU-001", "MB-001"] });

  it("suma sueltas y armados por SKU", () => {
    expect(units(cart)).toEqual([{ sku: "CPU-001", cantidad: 3 }, { sku: "MB-001", cantidad: 1 }]);
    expect(count(cart)).toBe(3);
    expect(summary(cart, products).transfer).toBe(150000 * 3 + 130000);
  });
  it("avisa cuando no alcanza el stock", () => {
    expect(summary(addItem(emptyCart, "RAM-006"), products).problems[0]).toContain("hay 0");
  });
  it("lo guardado roto o exagerado no rompe nada", () => {
    expect(parseCart("no es json")).toEqual(emptyCart);
    expect(parseCart('{"items":[{"sku":"CPU-001","qty":999},{"qty":1}]}').items).toEqual([{ sku: "CPU-001", qty: 5 }]);
  });
});

describe("checkout", () => {
  it("acepta una compra con retiro, sin dirección", () => {
    expect(validate(base).data?.entrega).toEqual({ zona: zones[0].name });
  });
  it("pide dirección para envíos y CUIT para factura A", () => {
    expect(Object.keys(validate({ ...base, zona: zones[2].name, comprobante: "A" }).errors!)).toEqual(["direccion", "cuit", "razonSocial"]);
  });
  it("calcula el IVA incluido", () => {
    expect(includedTax(121000)).toBe(21000);
  });
  it("frena pedidos repetidos", () => {
    const tries = Array.from({ length: 6 }, () => allow("x", 5, 1000, 0));
    expect(tries).toEqual([true, true, true, true, true, false]);
    expect(allow("x", 5, 1000, 2000)).toBe(true);
  });
});
