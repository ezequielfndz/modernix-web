# Roadmap: Modernix (demo de portafolio)

> Estado: **aprobado**. Nombre: Modernix.

## Qué es

Tienda online de componentes de PC pensada para que el comprador no se equivoque de pieza. Tiene catálogo con filtros de hardware, fichas completas, kits y un armador con boceto 3D que se completa a medida que sumás componentes.

Es una demo: marca ficticia, precios y stock de ejemplo, pagos en modo de prueba y un aviso visible de que no se vende nada.

## Stack

- Next.js (App Router), React y TypeScript
- Tailwind
- Supabase: PostgreSQL, Auth y RLS
- React Three Fiber para el 3D
- Mercado Pago en modo de prueba
- Vercel (el plan Hobby es para uso no comercial, una demo entra)

## Alcance

| Tema | En la demo |
| --- | --- |
| Filtros, fichas, buscador por SKU, stock | Completo |
| Compatibilidad y Armá tu PC | Completo, es lo principal |
| Comparador | Hasta 3 productos |
| Precios | Transferencia vs. cuotas, impuestos visibles, envío antes de pagar |
| Pagos | Mercado Pago de prueba y transferencia simulada |
| Factura A o B | Se elige y se descarga un comprobante de ejemplo, sin conexión con ARCA |
| Envíos y retiro | Costos fijos por zona, seguimiento simulado, turnos simples |
| WhatsApp | Link con el mensaje ya armado, sin API |
| Reseñas | Solo quien compró puede opinar; las precargadas dicen "de ejemplo" |
| Tickets de soporte, instalación | Afuera: alcanza con FAQ y WhatsApp |
| Protección anti-bots y backups propios | Afuera: solo límite de envíos en formularios |
| Fotos | Propias, con licencia o renders. Nada bajado de tiendas |

## Boceto 3D: opciones

| Opción | A favor | En contra |
| --- | --- | --- |
| **A. Formas simples con medidas reales (recomendada)** | Liviano, funciona con cualquier producto, muestra si algo no entra | Se ve como maqueta, no como foto |
| B. Un modelo 3D por componente | Más realista | Mucho peso, hay que conseguir o modelar cada pieza |
| C. Capas 2D isométricas | Lo más rápido | No se puede girar |

## Etapas

Cada tarea cierra con su commit y se tilda acá.

### Sprint 0: definición y diseño
*Skills: impeccable, ui-ux-pro-max*
- [x] Nombre de la tienda
- [x] Historias de usuario y mapa del sitio
- [x] Modelo de datos
- [x] Wireframes de catálogo, ficha, armador y checkout
- [ ] Revisar tus páginas de referencia y elegir la dirección visual entre varias propuestas
- [x] Sistema de diseño: color, tipografía, espaciado, componentes
- [x] Repo

**Listo cuando:** aprobaste la dirección visual y el modelo de datos.

### Sprint 1: base técnica y datos
- [x] Proyecto Next.js + TypeScript + Tailwind, primer deploy en Vercel
- [x] Tablas y RLS en Supabase
- [x] Carga de 40 a 60 productos con especificaciones consistentes
- [x] Layout general y navegación mobile

**Listo cuando:** la URL pública lista productos reales de la base.

### Sprint 2: catálogo y búsqueda
*Skills: taste-skill, ui-ux-pro-max*
- [x] Filtros: socket, generación, DDR, watts, formato, interfaz, estado, stock
- [x] Filtros guardados en la URL
- [x] Buscador por SKU y modelo
- [x] Estados de carga, vacío y error

**Listo cuando:** encontrás un producto por código y podés compartir una búsqueda filtrada.

### Sprint 3: ficha y comparador
- [x] Ficha con medidas, conexiones y compatibilidad
- [ ] Fotos de cada producto (por ahora, imagen de la categoría)
- [x] Comparador de hasta 3 productos
- [x] URLs limpias y datos estructurados de producto

**Listo cuando:** la ficha responde si la pieza te sirve sin salir a buscar afuera.

### Sprint 4: compatibilidad y Armá tu PC
- [x] Reglas con tests: socket y BIOS, DDR, formato de mother y gabinete, largo de GPU, alto del cooler, watts y conectores de la fuente, ranuras M.2
- [x] Armador paso a paso que solo ofrece lo que hay en stock
- [x] Alertas que explican qué choca y cómo resolverlo
- [x] Guardar y compartir un armado
- [x] Kits listos, editables en el armador

**Listo cuando:** se puede armar una PC entera sin 3D y ninguna combinación inválida pasa sin aviso.

### Sprint 5: boceto 3D
*Skills: emil-design-eng*
- [x] Gabinete y piezas con sus medidas
- [x] Cada componente entra en su lugar al elegirlo
- [x] Girar y acercar, también con el dedo
- [x] Carga diferida y alternativa si no hay WebGL o se pide menos movimiento

**Listo cuando:** funciona fluido en un celular de gama media.

### Sprint 6: carrito y checkout
- [x] Carrito con armados como grupo
- [x] Precio contado y cuotas, impuestos y envío
- [x] Compra rápida sin cuenta
- [x] Mercado Pago de prueba y estados del pago
- [x] Email de confirmación, link de WhatsApp y resumen descargable (el email es una vista previa)

**Listo cuando:** una compra de prueba va de punta a punta y descuenta stock.

### Sprint 7: cuenta y panel
- [x] Login y pedidos del cliente
- [x] Panel mínimo: stock, precios y estado de pedidos
- [x] Reseñas de compradores

**Listo cuando:** un cambio de stock en el panel se ve en la tienda.

### Sprint 8: confianza, legales y soporte
- [x] Garantía y cambios (RMA): marca vs. local, plazos, cómo tramitar
- [x] Botón de arrepentimiento visible desde el inicio, sin registro, con código de trámite (Disposición 954/2025)
- [x] Términos, devoluciones y privacidad, marcados como textos de demo
- [x] Empaque, qué revisar al recibir y FAQ de BIOS y drivers
- [x] Dos o tres guías cortas de compra

**Listo cuando:** cualquiera encuentra cómo devolver algo en dos clics.

### Sprint 9: pulido y publicación
*Skills: impeccable, emil-design-eng, taste-skill*
- [x] Animaciones, transiciones y efectos al hacer scroll
- [x] Revisión visual contra diseño genérico
- [x] Accesibilidad: teclado, contraste, lectores
- [x] Rendimiento en mobile e imágenes livianas
- [x] README con decisiones y capturas
- [ ] Sumarlo al portafolio

**Listo cuando:** está publicado y enlazado desde tu portafolio.
