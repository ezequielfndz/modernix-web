# Modernix

Tienda demo de componentes de PC con armador y control de compatibilidad. No vende nada: precios y stock son de ejemplo.

Next.js, React, TypeScript, Tailwind y Supabase. Demo: <https://modernix-web.vercel.app/>

![Portada](docs/capturas/portada.webp)

| Armador con boceto 3D | Catálogo con filtros |
| --- | --- |
| ![Armador](docs/capturas/armador.webp) | ![Catálogo](docs/capturas/catalogo.webp) |

![Ficha en tema oscuro](docs/capturas/ficha-oscura.webp)

## Decisiones

- **La compatibilidad es código propio con pruebas.** Socket, memoria, medidas, BIOS y watts salen de la ficha de cada pieza, y el armador muestra aparte lo que no encaja.
- **El pedido se resuelve en el servidor.** El navegador manda códigos y cantidades; la base reserva el stock en una sola transacción y libera lo que no se paga a las 24 horas.
- **Permisos en la base.** RLS en Supabase, y la clave secreta solo del lado del servidor.
- **El 3D no es obligatorio.** Three.js se descarga solo en el armador, y hay un plano para quien no tiene WebGL o pide menos movimiento.
- **Movimiento con CSS.** Sin librerías de animación; se apaga con "reducir movimiento".
- **Demo honesta.** Las marcas propias y los precios son de ejemplo, los pagos van en modo de prueba y el panel de muestra oculta los datos.

## Correr en local

```bash
npm install
npm run dev
```

Sin claves de Supabase la tienda usa los datos de ejemplo de `src/data/seed.ts`.

## Conectar Supabase

1. Creá un proyecto en Supabase.
2. En el SQL Editor corré, en este orden, los archivos de `supabase/migrations/` y después `supabase/seed.sql`.
3. Copiá `.env.example` como `.env.local` y completá las claves. La secreta (`SUPABASE_SECRET_KEY`) es la que permite tomar pedidos: va solo en el servidor y nunca se sube al repo.

## Cuentas y panel de vendedor

1. Después del seed, corré `supabase/resenas_ejemplo.sql`. `0007_vencimiento_automatico.sql` activa pg_cron para liberar reservas sin que nadie entre.
2. En Supabase, Authentication > Sign In / Providers > Email, desactivá "Confirm email": el correo gratuito de Supabase no llega a terceros.
3. Creá tu cuenta desde la tienda y convertila en vendedor en el SQL Editor (cambiá el email):

```sql
update auth.users set raw_app_meta_data = raw_app_meta_data || '{"role":"seller"}' where email = 'tu-email@ejemplo.com';
```

El panel está en `/panel`. En `/panel?demo=1` cualquiera puede mirarlo, sin cambiar nada y con los datos de los compradores ocultos.

## Mercado Pago en modo de prueba

1. En [Mercado Pago Developers](https://www.mercadopago.com.ar/developers) creá una aplicación de Checkout Pro.
2. Copiá el Access Token de las credenciales de prueba en `MP_ACCESS_TOKEN`.
3. Para pagar usá una cuenta compradora de prueba y sus tarjetas de prueba, en una ventana de incógnito.

Sin ese token la tienda funciona igual, solo con transferencia simulada. En local no llega el aviso automático: el pago se confirma al volver a la página del pedido.

## Trámites y textos

El botón de arrepentimiento y la garantía funcionan sin cuenta y entregan un código. Se guardan en la tabla `requests` (necesita `SUPABASE_SECRET_KEY`) y se ven en el panel, pestaña Trámites. Los términos, la privacidad y las condiciones de devolución son textos de demo, no asesoramiento legal.

## Comandos

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producción |
| `npm test` | Pruebas de datos y permisos |
| `npm run typecheck` | Revisión de tipos |
| `npm run lint` | Linter |
| `npm run seed` | Regenera `supabase/seed.sql` |

## Documentos

[Roadmap](ROADMAP.md), [producto](PRODUCT.md), [diseño](DESIGN.md) y [Sprint 0](SPRINT-0.md).
