import { writeFileSync } from "node:fs";
import { products, type Category } from "../src/data/seed";

const specTable: Record<Category, string> = {
  cpu: "cpu_specs",
  motherboard: "motherboard_specs",
  ram: "ram_specs",
  gpu: "gpu_specs",
  storage: "storage_specs",
  psu: "psu_specs",
  case: "case_specs",
  cooler: "cooler_specs",
};
// Medidas que viven en products porque las usa el 3D.
const sizeKeys = ["largo_mm"];

const quote = (s: string) => `'${s.replace(/'/g, "''")}'`;
function sql(value: unknown): string {
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  if (Array.isArray(value)) return `array[${value.map(sql).join(", ")}]`;
  if (typeof value === "object" && value !== null) return `${quote(JSON.stringify(value))}::jsonb`;
  return quote(String(value));
}

const lines = [
  "-- Generado con `npm run seed`. No editar a mano.",
  "-- Se puede correr más de una vez.",
  "begin;",
];
for (const p of products) {
  const largo = p.spec.largo_mm;
  lines.push(
    `insert into products (sku, slug, categoria, marca, modelo, precio_lista, precio_transferencia, stock, estado, garantia_meses, largo_mm) values (${[
      p.sku, p.slug, p.category, p.brand, p.model, p.priceList, p.priceTransfer, p.stock, p.condition, p.warrantyMonths,
    ].map(sql).join(", ")}, ${largo === undefined ? "null" : sql(largo)}) on conflict (sku) do nothing;`,
  );
  const entries = Object.entries(p.spec).filter(([k]) => !sizeKeys.includes(k));
  lines.push(
    `insert into ${specTable[p.category]} (product_id, ${entries.map(([k]) => k).join(", ")}) select id, ${entries
      .map(([, v]) => sql(v))
      .join(", ")} from products where sku = ${quote(p.sku)} on conflict (product_id) do nothing;`,
  );
}
lines.push(
  "insert into shipping_zones (nombre, costo) values ('Envío a domicilio', 12000), ('Moto en zona cercana', 7000), ('Retiro en punto acordado', 0) on conflict (nombre) do nothing;",
  "commit;",
);
writeFileSync("supabase/seed.sql", lines.join("\n") + "\n");
console.log(`supabase/seed.sql: ${products.length} productos`);
