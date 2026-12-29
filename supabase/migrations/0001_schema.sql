create table products (
  id uuid primary key default gen_random_uuid(),
  sku text not null unique,
  slug text not null unique,
  categoria text not null check (categoria in ('cpu','motherboard','ram','gpu','storage','psu','case','cooler')),
  marca text not null,
  modelo text not null,
  precio_lista integer not null check (precio_lista >= 0),
  precio_transferencia integer not null check (precio_transferencia >= 0),
  iva_pct numeric(4,1) not null default 21,
  stock integer not null default 0 check (stock >= 0),
  estado text not null default 'nuevo' check (estado in ('nuevo','outlet','reacondicionado')),
  garantia_meses integer not null default 12,
  peso_g integer,
  ancho_mm integer,
  alto_mm integer,
  largo_mm integer,
  created_at timestamptz not null default now()
);
create index products_categoria_idx on products (categoria);

create table product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products on delete cascade,
  url text not null,
  tipo text not null,
  licencia text not null,
  orden integer not null default 0
);

create table cpu_specs (
  product_id uuid primary key references products on delete cascade,
  socket text not null, generacion text not null, tdp_w integer not null,
  video_integrado boolean not null, incluye_cooler boolean not null
);
create table motherboard_specs (
  product_id uuid primary key references products on delete cascade,
  socket text not null, chipset text not null, bios_min_por_generacion jsonb not null default '{}',
  ddr text not null, formato text not null, ranuras_ram integer not null, ranuras_m2 integer not null,
  puertos_sata integer not null, conectores_cpu text not null
);
create table ram_specs (
  product_id uuid primary key references products on delete cascade,
  ddr text not null, capacidad_gb integer not null, modulos integer not null, mhz integer not null, alto_mm integer not null
);
create table gpu_specs (
  product_id uuid primary key references products on delete cascade,
  consumo_w integer not null, ranuras_ocupadas integer not null, conectores_energia text not null
);
create table storage_specs (
  product_id uuid primary key references products on delete cascade,
  interfaz text not null, formato text not null, capacidad_gb integer not null
);
create table psu_specs (
  product_id uuid primary key references products on delete cascade,
  watts integer not null, certificacion text not null, formato text not null, conectores text not null
);
create table case_specs (
  product_id uuid primary key references products on delete cascade,
  formatos_mother text[] not null, max_gpu_mm integer not null, max_cooler_mm integer not null, formatos_psu text[] not null
);
create table cooler_specs (
  product_id uuid primary key references products on delete cascade,
  sockets text[] not null, tdp_soportado_w integer not null, tipo text not null,
  radiador_mm integer not null, alto_mm integer not null
);

create table builds (
  id uuid primary key default gen_random_uuid(),
  codigo text not null unique default substr(replace(gen_random_uuid()::text, '-', ''), 1, 16),
  user_id uuid references auth.users on delete set null,
  nombre text not null,
  es_kit boolean not null default false,
  created_at timestamptz not null default now()
);
create table build_items (
  build_id uuid not null references builds on delete cascade,
  product_id uuid not null references products,
  cantidad integer not null default 1 check (cantidad > 0),
  primary key (build_id, product_id)
);

create table shipping_zones (
  id uuid primary key default gen_random_uuid(),
  nombre text not null unique,
  costo integer not null check (costo >= 0)
);
create table pickup_slots (
  id uuid primary key default gen_random_uuid(),
  fecha timestamptz not null,
  cupo integer not null check (cupo >= 0)
);

create table orders (
  id uuid primary key default gen_random_uuid(),
  token uuid not null unique default gen_random_uuid(),
  user_id uuid references auth.users on delete set null,
  contacto jsonb not null,
  entrega jsonb not null,
  costo_envio integer not null default 0 check (costo_envio >= 0),
  medio_pago text not null check (medio_pago in ('transferencia','mercadopago')),
  estado text not null default 'pendiente' check (estado in ('pendiente','pagado','preparando','enviado','entregado','cancelado')),
  comprobante text not null default 'B' check (comprobante in ('A','B')),
  created_at timestamptz not null default now()
);
create table order_items (
  order_id uuid not null references orders on delete cascade,
  product_id uuid not null references products,
  cantidad integer not null check (cantidad > 0),
  precio integer not null check (precio >= 0),
  primary key (order_id, product_id)
);
create table reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products on delete cascade,
  order_id uuid references orders on delete set null,
  puntaje integer not null check (puntaje between 1 and 5),
  texto text not null,
  es_ejemplo boolean not null default false,
  created_at timestamptz not null default now(),
  check (es_ejemplo or order_id is not null)
);
create table requests (
  id uuid primary key default gen_random_uuid(),
  codigo text not null unique default upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)),
  order_id uuid references orders on delete set null,
  tipo text not null check (tipo in ('arrepentimiento','garantia')),
  contacto jsonb not null,
  estado text not null default 'recibido',
  created_at timestamptz not null default now()
);
