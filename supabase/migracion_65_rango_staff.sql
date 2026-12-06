-- Migración 65: rango en el staff de Unity (se muestra en el Escalafón). Solo lo puede cargar o cambiar el Administrador Web.
alter table public.miembros add column if not exists rango_staff text;
alter table public.miembros drop constraint if exists miembros_rango_staff_check;
alter table public.miembros add constraint miembros_rango_staff_check check (rango_staff is null or rango_staff in (
  'Ejecutivo Unity', 'Director/a de Event Masters', 'Director/a de Moderadores', 'Game Leader', 'Senior Mod',
  'Game Master', 'Moderador de Élite', 'Event Master', 'Moderador/a'));

create or replace function public.proteger_rango_staff() returns trigger language plpgsql set search_path = public as $$
begin
  if auth.uid() is null or public.es_admin() then return new; end if;
  if (tg_op = 'INSERT' and new.rango_staff is not null)
     or (tg_op = 'UPDATE' and new.rango_staff is distinct from old.rango_staff) then
    raise exception 'El rango en el staff solo lo puede cambiar el Administrador Web.';
  end if;
  return new;
end $$;
drop trigger if exists proteger_rango_staff on public.miembros;
create trigger proteger_rango_staff before insert or update on public.miembros for each row execute function public.proteger_rango_staff();
