-- Migración 32: historial de cambios de nombre (Oficialidad → Cambios de nombre).
-- Cada vez que cambia el nombre de alguien de la Legión o de una tropa queda anotado quién lo cambió y cuál era el anterior.
-- Las planillas (BU, etc.) apuntan a la persona, así que muestran el nombre nuevo solas.
create table if not exists public.cambios_nombre (
  id           bigserial primary key,
  persona_id   bigint not null,
  tropa        boolean not null default false,
  grado        text not null default '',
  anterior     text not null,
  nuevo        text not null,
  cambiado_por uuid references public.perfiles(id) on delete set null,
  cambiado_en  timestamptz not null default now()
);
create index if not exists cambios_nombre_persona on public.cambios_nombre(persona_id);
create index if not exists cambios_nombre_por on public.cambios_nombre(cambiado_por);
alter table public.cambios_nombre enable row level security;
create policy leer on public.cambios_nombre for select to authenticated using (true);
create policy solo_aprobadas on public.cambios_nombre as restrictive for all to authenticated
  using ((select public.cuenta_aprobada())) with check ((select public.cuenta_aprobada()));
revoke all on public.cambios_nombre from anon, authenticated;
grant select on public.cambios_nombre to authenticated;

create or replace function public.anotar_cambio_nombre() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into cambios_nombre (persona_id, tropa, grado, anterior, nuevo, cambiado_por)
  values (new.id, tg_table_name = 'tropas', coalesce(new.grado, ''), coalesce(old.nombre, ''), coalesce(new.nombre, ''), auth.uid());
  return new;
end $$;
revoke all on function public.anotar_cambio_nombre() from public, anon, authenticated;
drop trigger if exists anotar_cambio_nombre on public.miembros;
create trigger anotar_cambio_nombre after update of nombre on public.miembros
  for each row when (old.nombre is distinct from new.nombre) execute function public.anotar_cambio_nombre();
drop trigger if exists anotar_cambio_nombre on public.tropas;
create trigger anotar_cambio_nombre after update of nombre on public.tropas
  for each row when (old.nombre is distinct from new.nombre) execute function public.anotar_cambio_nombre();
