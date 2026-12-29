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
2. En el SQL Editor corré, en este orden: `supabase/migrations/0001_schema.sql`, `supabase/migrations/0002_rls.sql` y `supabase/seed.sql`.
3. Copiá `.env.example` como `.env.local` y completá las dos claves.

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
