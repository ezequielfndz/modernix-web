-- Pedidos: armados agrupados, referencia del pago y alta atómica. Correr una vez en el SQL Editor.
alter table orders add column if not exists armados jsonb not null default '[]';
alter table orders add column if not exists pago_id text;

insert into shipping_zones (nombre, costo) values ('Envío a domicilio', 12000), ('Moto en zona cercana', 7000), ('Retiro en punto acordado', 0) on conflict (nombre) do nothing;

-- Los precios y el envío salen de la base: lo que mande el navegador no se usa.
create or replace function crear_pedido(p_items jsonb, p_contacto jsonb, p_entrega jsonb, p_zona text, p_medio text, p_comprobante text, p_armados jsonb)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  v_order orders;
  v_item record;
  v_product products;
  v_envio integer;
begin
  select costo into v_envio from shipping_zones where nombre = p_zona;
  if v_envio is null then raise exception 'ZONA'; end if;
  if jsonb_array_length(p_items) = 0 then raise exception 'VACIO'; end if;

  insert into orders (contacto, entrega, costo_envio, medio_pago, comprobante, armados)
  values (p_contacto, p_entrega, v_envio, p_medio, p_comprobante, p_armados)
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

-- Solo se cancela lo que no se pagó, y el stock vuelve.
create or replace function cancelar_pedido(p_token uuid)
returns boolean language plpgsql security definer set search_path = public as $$
declare
  v_id uuid;
begin
  update orders set estado = 'cancelado' where token = p_token and estado = 'pendiente' returning id into v_id;
  if v_id is null then return false; end if;
  update products p set stock = p.stock + i.cantidad from order_items i where i.order_id = v_id and i.product_id = p.id;
  return true;
end $$;

-- Solo el servidor, con la clave secreta.
revoke execute on function crear_pedido(jsonb, jsonb, jsonb, text, text, text, jsonb), cancelar_pedido(uuid) from public, anon, authenticated;
grant execute on function crear_pedido(jsonb, jsonb, jsonb, text, text, text, jsonb), cancelar_pedido(uuid) to service_role;
