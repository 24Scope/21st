-- Migración 62: notificaciones (por ahora, anuncios nuevos)
alter table perfiles add column if not exists notif_vistas_en timestamptz not null default now();

create or replace function public.marcar_notificaciones_vistas() returns timestamptz
language sql security definer set search_path = public as $$
  update perfiles set notif_vistas_en = now() where id = auth.uid() returning notif_vistas_en;
$$;
revoke all on function public.marcar_notificaciones_vistas() from public, anon;
grant execute on function public.marcar_notificaciones_vistas() to authenticated;

do $$ begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'anuncios') then
    alter publication supabase_realtime add table anuncios;
  end if;
end $$;
