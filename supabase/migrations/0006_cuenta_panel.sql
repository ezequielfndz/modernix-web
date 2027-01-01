-- Pedidos con cuenta, reseñas de compradores y vencimiento de reservas. Correr una vez en el SQL Editor.
alter table reviews add column if not exists user_id uuid references auth.users on delete set null;
alter table reviews add column if not exists autor text not null default 'Comprador';
create unique index if not exists reviews_una_por_compra on reviews (product_id, user_id) where user_id is not null;

-- El público lee la reseña, no quién es ni de qué pedido salió.
revoke select on reviews from anon, authenticated;
grant select (id, product_id, puntaje, texto, es_ejemplo, autor, created_at) on reviews to anon, authenticated;

-- Un pedido sin pagar suelta el stock a las 24 horas.
create or replace function vencer_pedidos()
returns integer language plpgsql security definer set search_path = public as $$
declare
  v_token uuid;
  v_total integer := 0;
begin
  for v_token in select token from orders where estado = 'pendiente' and created_at < now() - interval '24 hours' loop
    if cancelar_pedido(v_token) then v_total := v_total + 1; end if;
  end loop;
  return v_total;
end $$;

drop function if exists crear_pedido(jsonb, jsonb, jsonb, text, text, text, jsonb);

create or replace function crear_pedido(p_items jsonb, p_contacto jsonb, p_entrega jsonb, p_zona text, p_medio text, p_comprobante text, p_armados jsonb, p_user uuid default null)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  v_order orders;
  v_item record;
  v_product products;
  v_envio integer;
begin
  perform vencer_pedidos();
  select costo into v_envio from shipping_zones where nombre = p_zona;
  if v_envio is null then raise exception 'ZONA'; end if;
  if jsonb_array_length(p_items) = 0 then raise exception 'VACIO'; end if;

  insert into orders (user_id, contacto, entrega, costo_envio, medio_pago, comprobante, armados)
  values (p_user, p_contacto, p_entrega, v_envio, p_medio, p_comprobante, p_armados)
  returning * into v_order;

  -- Ordenado por SKU para que dos compras simultáneas no se traben entre sí.
  for v_item in select sku, sum(cantidad)::integer as cantidad from jsonb_to_recordset(p_items) as x(sku text, cantidad integer) group by sku order by sku loop
    if v_item.cantidad is null or v_item.cantidad < 1 then raise exception 'CANTIDAD'; end if;
    update products set stock = stock - v_item.cantidad
      where sku = v_item.sku and stock >= v_item.cantidad
      returning * into v_product;
    if not found then raise exception 'STOCK:%', v_item.sku; end if;
    insert into order_items (order_id, product_id, cantidad, precio)
    values (v_order.id, v_product.id, v_item.cantidad, case when p_medio = 'transferencia' then v_product.precio_transferencia else v_product.precio_lista end);
  end loop;

  return v_order.token;
end $$;

-- Solo reseña quien pagó ese producto con su cuenta. Escribir otra vez la reemplaza.
create or replace function crear_resena(p_user uuid, p_sku text, p_autor text, p_puntaje integer, p_texto text)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_order uuid;
  v_product uuid;
begin
  select o.id, p.id into v_order, v_product
  from orders o join order_items i on i.order_id = o.id join products p on p.id = i.product_id
  where o.user_id = p_user and p.sku = p_sku and o.estado in ('pagado', 'preparando', 'enviado', 'entregado')
  limit 1;
  if v_order is null then raise exception 'SIN_COMPRA'; end if;

  insert into reviews (product_id, order_id, user_id, autor, puntaje, texto)
  values (v_product, v_order, p_user, p_autor, p_puntaje, p_texto)
  on conflict (product_id, user_id) where user_id is not null
  do update set autor = excluded.autor, puntaje = excluded.puntaje, texto = excluded.texto, created_at = now();
end $$;

revoke execute on function
  vencer_pedidos(), crear_pedido(jsonb, jsonb, jsonb, text, text, text, jsonb, uuid), crear_resena(uuid, text, text, integer, text)
  from public, anon, authenticated;
grant execute on function
  vencer_pedidos(), crear_pedido(jsonb, jsonb, jsonb, text, text, text, jsonb, uuid), crear_resena(uuid, text, text, integer, text)
  to service_role;

-- El vendedor puede borrar una reseña fuera de lugar.
drop policy if exists "borra el vendedor" on reviews;
create policy "borra el vendedor" on reviews for delete to authenticated using (coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'seller');
grant delete on reviews to authenticated;
