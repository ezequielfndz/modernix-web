-- Revisa las reservas vencidas cada media hora (extensión pg_cron de Supabase). Correr una vez.
create extension if not exists pg_cron;
select cron.schedule('modernix-vencer-pedidos', '*/30 * * * *', 'select public.vencer_pedidos()');
