-- Migración 64: hora del servidor, para que el reloj de arriba muestre la hora real de Argentina
-- aunque la compu del usuario tenga la hora mal.
create or replace function public.hora_servidor() returns timestamptz language sql stable set search_path = public as $$ select clock_timestamp() $$;
revoke all on function public.hora_servidor() from public, anon;
grant execute on function public.hora_servidor() to authenticated;
