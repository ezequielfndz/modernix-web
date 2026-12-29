# Sprint 0: historias, mapa y modelo de datos

> Borrador para aprobar. Asume la opción A del 3D (formas simples con medidas reales).

## Historias de usuario

**Comprador**
1. Filtro por socket, DDR, watts y formato para ver solo lo que me sirve.
2. Busco por SKU o modelo y llego directo a la ficha.
3. Comparo hasta 3 productos lado a lado.
4. Armo una PC y me avisa qué no es compatible y por qué.
5. Veo en 3D cómo se va completando el gabinete.
6. Guardo un armado y comparto el link.
7. Parto de un kit armado y le cambio piezas.
8. Veo precio por transferencia, en cuotas y con envío antes de pagar.
9. Compro sin crear una cuenta.
10. Pido arrepentimiento o garantía sin registrarme y recibo un código.

**Vendedor (panel)**

11. Actualizo stock y precios.
12. Cambio el estado de un pedido.

## Mapa del sitio

| Ruta | Qué es |
| --- | --- |
| `/` | Inicio: categorías, kits y acceso al armador |
| `/productos/[categoria]` | Catálogo con filtros |
| `/p/[slug]` | Ficha |
| `/comparar` | Comparador |
| `/armar` y `/armar/[codigo]` | Armador y armado compartido |
| `/kits` | Kits listos |
| `/carrito`, `/checkout`, `/pedido/[token]` | Compra y seguimiento |
| `/cuenta` | Pedidos y armados guardados |
| `/garantia`, `/arrepentimiento`, `/ayuda`, `/guias`, `/legales` | Confianza y soporte |
| `/panel` | Stock, precios y pedidos |

## Modelo de datos

`products` guarda lo común. Cada categoría tiene su tabla de especificaciones con columnas tipadas, para que los filtros y las reglas no dependan de texto libre.

| Tabla | Campos principales |
| --- | --- |
| `products` | id, sku, slug, categoria, marca, modelo, precio_lista, precio_transferencia, iva_pct, stock, estado (nuevo, outlet, reacondicionado), garantia_meses, peso_g, ancho_mm, alto_mm, largo_mm |
| `product_images` | product_id, url, tipo, licencia, orden |
| `cpu_specs` | socket, generacion, tdp_w, video_integrado, incluye_cooler |
| `motherboard_specs` | socket, chipset, bios_min_por_generacion, ddr, formato, ranuras_ram, ranuras_m2, puertos_sata, conectores_cpu |
| `ram_specs` | ddr, capacidad_gb, modulos, mhz, alto_mm |
| `gpu_specs` | consumo_w, ranuras_ocupadas, conectores_energia |
| `storage_specs` | interfaz (NVMe, SATA), formato, capacidad_gb |
| `psu_specs` | watts, certificacion, formato, conectores |
| `case_specs` | formatos_mother, max_gpu_mm, max_cooler_mm, formatos_psu |
| `cooler_specs` | sockets, tdp_soportado_w, tipo, radiador_mm |
| `builds`, `build_items` | codigo, user_id opcional, nombre, es_kit / producto, cantidad |
| `orders` | token, user_id opcional, contacto, entrega, costo_envio, medio_pago, estado, comprobante (A o B) |
| `order_items` | order_id, product_id, cantidad, precio al momento de comprar |
| `reviews` | product_id, order_id, puntaje, texto, es_ejemplo |
| `shipping_zones`, `pickup_slots` | zona y costo / fecha y cupo |
| `requests` | codigo, order_id opcional, tipo (arrepentimiento, garantia), contacto, estado |

Las medidas del gabinete y de cada pieza alimentan tanto las reglas como el boceto 3D.

## Permisos y reglas

- Catálogo: lectura pública, escritura solo para el vendedor.
- Pedidos y armados propios: cada usuario ve los suyos.
- Compra sin cuenta: el pedido se consulta por token desde el servidor, sin lectura pública de la tabla.
- El total se calcula en el servidor, nunca se toma el que manda el navegador.
- El stock se descuenta en una sola función de la base, para que dos compras no se lleven la misma unidad.
