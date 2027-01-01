# Modernix

Tienda demo de componentes de PC con armador y control de compatibilidad. No vende nada: precios y stock son de ejemplo.

Next.js, React, TypeScript, Tailwind y Supabase.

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
