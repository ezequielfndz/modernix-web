import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";
import { products } from "../src/data/seed";

const read = (path: string) => readFileSync(path, "utf8");
let db: PGlite;

async function as(role: "anon" | "authenticated", sub: string | null, query: string) {
  await db.exec(`set role ${role}; set test.sub = '${sub ?? ""}';`);
  try {
    return await db.query(query);
  } finally {
    await db.exec("reset role;");
  }
}

beforeAll(async () => {
  db = new PGlite();
  // Imitación mínima de lo que Supabase ya trae.
  await db.exec(`
    create schema auth;
    create table auth.users (id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.sub', true), '')::uuid $$;
    create function auth.jwt() returns jsonb language sql stable as $$ select '{}'::jsonb $$;
    create role anon; create role authenticated; create role service_role;
    grant usage on schema auth to anon, authenticated;
  `);
  await db.exec(read("supabase/migrations/0001_schema.sql"));
  await db.exec(read("supabase/migrations/0002_rls.sql"));
  await db.exec(read("supabase/seed.sql"));
  await db.exec(read("supabase/seed.sql"));
});

describe("datos de ejemplo", () => {
  it("carga entre 40 y 60 productos sin duplicar al repetir", async () => {
    const { rows } = await db.query<{ n: number }>("select count(*)::int as n from products");
    expect(rows[0].n).toBe(products.length);
    expect(products.length).toBeGreaterThanOrEqual(40);
    expect(products.length).toBeLessThanOrEqual(60);
  });
  it("cada producto tiene sus especificaciones", async () => {
    const tables = ["cpu", "motherboard", "ram", "gpu", "storage", "psu", "case", "cooler"];
    const union = tables.map((t) => `select product_id from ${t}_specs`).join(" union all ");
    const { rows } = await db.query<{ n: number }>(`select count(*)::int as n from (${union}) s`);
    expect(rows[0].n).toBe(products.length);
  });
});

describe("permisos", () => {
  it("un visitante lee el catálogo", async () => {
    const { rows } = await as("anon", null, "select id from products");
    expect(rows.length).toBe(products.length);
  });
  it("un visitante no puede cambiar precios ni crear productos", async () => {
    await expect(as("anon", null, "update products set precio_transferencia = 1")).rejects.toThrow(/permission denied/);
    const user = await as("authenticated", null, "update products set precio_transferencia = 1 returning id");
    expect(user.rows).toHaveLength(0);
    await expect(
      as("anon", null, "insert into products (sku, slug, categoria, marca, modelo, precio_lista, precio_transferencia) values ('X','x','cpu','x','x',1,1)"),
    ).rejects.toThrow(/permission denied/);
  });
  it("cada usuario ve solo sus pedidos", async () => {
    const a = "00000000-0000-0000-0000-00000000000a";
    const b = "00000000-0000-0000-0000-00000000000b";
    await db.exec(`insert into auth.users values ('${a}'), ('${b}');
      insert into orders (user_id, contacto, entrega, medio_pago) values ('${a}', '{}', '{}', 'transferencia');`);
    expect((await as("authenticated", a, "select id from orders")).rows).toHaveLength(1);
    expect((await as("authenticated", b, "select id from orders")).rows).toHaveLength(0);
    await expect(as("anon", null, "select id from orders")).rejects.toThrow(/permission denied/);
  });
});
