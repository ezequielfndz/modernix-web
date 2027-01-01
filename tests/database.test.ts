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
  await db.exec(read("supabase/migrations/0004_radiador.sql"));
  await db.exec(read("supabase/migrations/0005_pedidos.sql"));
  await db.exec(read("supabase/migrations/0006_cuenta_panel.sql"));
  await db.exec(read("supabase/seed.sql"));
  await db.exec(read("supabase/seed.sql"));
  await db.exec(read("supabase/resenas_ejemplo.sql"));
  await db.exec(read("supabase/resenas_ejemplo.sql"));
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

describe("pedidos", () => {
  const stock = async (sku: string) =>
    (await db.query<{ stock: number }>(`select stock from products where sku = '${sku}'`)).rows[0].stock;
  const create = (items: object[], medio = "transferencia") =>
    db.query<{ token: string }>(
      `select crear_pedido('${JSON.stringify(items)}', '{}', '{}', 'Envío a domicilio', '${medio}', 'B', '[]') as token`,
    );

  it("descuenta stock, toma el precio de la base y lo devuelve al cancelar", async () => {
    const before = await stock("CPU-001");
    const { rows } = await create([{ sku: "CPU-001", cantidad: 1 }, { sku: "CPU-001", cantidad: 1 }]);
    expect(await stock("CPU-001")).toBe(before - 2);
    const items = await db.query<{ precio: number; cantidad: number }>(
      `select precio, cantidad from order_items i join orders o on o.id = i.order_id where o.token = '${rows[0].token}'`,
    );
    expect(items.rows).toEqual([{ precio: products[0].priceTransfer, cantidad: 2 }]);

    const cancel = () => db.query<{ ok: boolean }>(`select cancelar_pedido('${rows[0].token}') as ok`);
    expect((await cancel()).rows[0].ok).toBe(true);
    expect((await cancel()).rows[0].ok).toBe(false);
    expect(await stock("CPU-001")).toBe(before);
  });

  it("si una pieza no alcanza, no queda nada a medias", async () => {
    const before = await stock("CPU-001");
    await expect(create([{ sku: "CPU-001", cantidad: 1 }, { sku: "RAM-006", cantidad: 1 }])).rejects.toThrow(/STOCK:RAM-006/);
    expect(await stock("CPU-001")).toBe(before);
  });

  it("rechaza cantidades negativas", async () => {
    await expect(create([{ sku: "CPU-001", cantidad: -3 }])).rejects.toThrow(/CANTIDAD/);
  });

  it("un visitante no puede llamar a las funciones", async () => {
    await expect(as("anon", null, "select cancelar_pedido(gen_random_uuid())")).rejects.toThrow(/permission denied/);
  });
});

describe("cuentas, reseñas y vencimiento", () => {
  const user = "00000000-0000-0000-0000-00000000000c";
  const order = async (owner: string | null) => {
    const { rows } = await db.query<{ token: string }>(
      `select crear_pedido('[{"sku":"CPU-002","cantidad":1}]', '{}', '{}', 'Envío a domicilio', 'transferencia', 'B', '[]', ${owner ? `'${owner}'` : "null"}) as token`,
    );
    return rows[0].token;
  };
  const review = (text: string) => db.query(`select crear_resena('${user}', 'CPU-002', 'Ana', 5, '${text}')`);
  const stock = async () => (await db.query<{ stock: number }>("select stock from products where sku = 'CPU-002'")).rows[0].stock;

  it("las reseñas de ejemplo no se duplican y se leen sin datos del comprador", async () => {
    expect((await as("anon", null, "select texto, autor from reviews")).rows).toHaveLength(4);
    await expect(as("anon", null, "select user_id from reviews")).rejects.toThrow(/permission denied/);
    await expect(as("anon", null, "select order_id from reviews")).rejects.toThrow(/permission denied/);
  });

  it("solo reseña quien pagó, y una sola vez por producto", async () => {
    await db.exec(`insert into auth.users values ('${user}')`);
    const token = await order(user);
    await expect(review("sin pagar")).rejects.toThrow(/SIN_COMPRA/);
    await db.exec(`update orders set estado = 'pagado' where token = '${token}'`);
    await review("buena");
    await review("muy buena");
    const { rows } = await db.query<{ texto: string }>(`select texto from reviews where user_id = '${user}'`);
    expect(rows).toEqual([{ texto: "muy buena" }]);
  });

  it("un pedido sin pagar vence a las 24 horas y devuelve el stock", async () => {
    const before = await stock();
    const old = await order(null);
    const recent = await order(null);
    await db.exec(`update orders set created_at = now() - interval '25 hours' where token = '${old}'`);
    const { rows } = await db.query<{ n: number }>("select vencer_pedidos() as n");
    expect(rows[0].n).toBe(1);
    expect(await stock()).toBe(before - 1);
    const states = await db.query<{ estado: string }>(`select estado from orders where token in ('${old}', '${recent}') order by created_at`);
    expect(states.rows.map((r) => r.estado)).toEqual(["cancelado", "pendiente"]);
  });

  it("un visitante no puede crear reseñas ni pedidos por su cuenta", async () => {
    await expect(as("authenticated", user, `select crear_resena('${user}', 'CPU-002', 'x', 5, 'x')`)).rejects.toThrow(/permission denied/);
    await expect(as("anon", null, "select vencer_pedidos()")).rejects.toThrow(/permission denied/);
  });
});
