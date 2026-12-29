-- Permisos. Lo que no tiene política queda cerrado; el servidor usa la clave secreta.

alter table products enable row level security;
alter table product_images enable row level security;
alter table cpu_specs enable row level security;
alter table motherboard_specs enable row level security;
alter table ram_specs enable row level security;
alter table gpu_specs enable row level security;
alter table storage_specs enable row level security;
alter table psu_specs enable row level security;
alter table case_specs enable row level security;
alter table cooler_specs enable row level security;
alter table shipping_zones enable row level security;
alter table pickup_slots enable row level security;
alter table builds enable row level security;
alter table build_items enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table reviews enable row level security;
alter table requests enable row level security;

create policy "lectura publica" on products for select using (true);
create policy "escribe el vendedor" on products for all to authenticated using (coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'seller') with check (coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'seller');
create policy "lectura publica" on product_images for select using (true);
create policy "escribe el vendedor" on product_images for all to authenticated using (coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'seller') with check (coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'seller');
create policy "lectura publica" on cpu_specs for select using (true);
create policy "escribe el vendedor" on cpu_specs for all to authenticated using (coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'seller') with check (coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'seller');
create policy "lectura publica" on motherboard_specs for select using (true);
create policy "escribe el vendedor" on motherboard_specs for all to authenticated using (coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'seller') with check (coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'seller');
create policy "lectura publica" on ram_specs for select using (true);
create policy "escribe el vendedor" on ram_specs for all to authenticated using (coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'seller') with check (coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'seller');
create policy "lectura publica" on gpu_specs for select using (true);
create policy "escribe el vendedor" on gpu_specs for all to authenticated using (coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'seller') with check (coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'seller');
create policy "lectura publica" on storage_specs for select using (true);
create policy "escribe el vendedor" on storage_specs for all to authenticated using (coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'seller') with check (coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'seller');
create policy "lectura publica" on psu_specs for select using (true);
create policy "escribe el vendedor" on psu_specs for all to authenticated using (coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'seller') with check (coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'seller');
create policy "lectura publica" on case_specs for select using (true);
create policy "escribe el vendedor" on case_specs for all to authenticated using (coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'seller') with check (coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'seller');
create policy "lectura publica" on cooler_specs for select using (true);
create policy "escribe el vendedor" on cooler_specs for all to authenticated using (coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'seller') with check (coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'seller');
create policy "lectura publica" on shipping_zones for select using (true);
create policy "escribe el vendedor" on shipping_zones for all to authenticated using (coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'seller') with check (coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'seller');
create policy "lectura publica" on pickup_slots for select using (true);
create policy "escribe el vendedor" on pickup_slots for all to authenticated using (coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'seller') with check (coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'seller');

create policy "kits publicos y armados propios" on builds for select using (es_kit or user_id = auth.uid());
create policy "crear armado propio" on builds for insert to authenticated with check (user_id = auth.uid() and not es_kit);
create policy "editar armado propio" on builds for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid() and not es_kit);
create policy "borrar armado propio" on builds for delete to authenticated using (user_id = auth.uid());
create policy "ver items visibles" on build_items for select using (exists (select 1 from builds b where b.id = build_id and (b.es_kit or b.user_id = auth.uid())));
create policy "editar items propios" on build_items for all to authenticated
  using (exists (select 1 from builds b where b.id = build_id and b.user_id = auth.uid() and not b.es_kit))
  with check (exists (select 1 from builds b where b.id = build_id and b.user_id = auth.uid() and not b.es_kit));

create policy "ver pedidos propios" on orders for select to authenticated using (user_id = auth.uid() or coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'seller');
create policy "el vendedor cambia estados" on orders for update to authenticated using (coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'seller') with check (coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'seller');
create policy "ver items de pedidos propios" on order_items for select to authenticated
  using (exists (select 1 from orders o where o.id = order_id and (o.user_id = auth.uid() or coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'seller')));

create policy "lectura publica" on reviews for select using (true);

-- Acceso a las tablas. RLS decide después qué filas ve o cambia cada rol.
grant usage on schema public to anon, authenticated, service_role;
grant select on products, product_images, cpu_specs, motherboard_specs, ram_specs, gpu_specs, storage_specs, psu_specs, case_specs, cooler_specs, shipping_zones, pickup_slots, builds, build_items, reviews to anon, authenticated;
grant insert, update, delete on products, product_images, cpu_specs, motherboard_specs, ram_specs, gpu_specs, storage_specs, psu_specs, case_specs, cooler_specs, shipping_zones, pickup_slots, builds, build_items to authenticated;
grant select, update on orders to authenticated;
grant select on order_items to authenticated;
grant all on all tables in schema public to service_role;
