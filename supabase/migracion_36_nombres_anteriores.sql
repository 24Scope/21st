-- Migración 36: cada persona guarda su nombre actual y los últimos 2 nombres anteriores (el más nuevo primero).
-- Lo mantiene la base: al cambiar el nombre, el actual pasa a ser el primer anterior y el más viejo de tres se descarta.
-- Sirve para reconocer informes cargados con un nombre viejo.

alter table public.miembros add column if not exists nombres_anteriores text[] not null default '{}';
alter table public.tropas   add column if not exists nombres_anteriores text[] not null default '{}';

create or replace function public.guardar_nombre_anterior() returns trigger
language plpgsql set search_path = public as $$
begin
  if new.nombre is distinct from old.nombre then
    new.nombres_anteriores := (array[old.nombre] || array_remove(array_remove(old.nombres_anteriores, old.nombre), new.nombre))[1:2];
  else
    new.nombres_anteriores := old.nombres_anteriores;   -- no se editan a mano
  end if;
  return new;
end $$;
drop trigger if exists guardar_nombre_anterior on public.miembros;
create trigger guardar_nombre_anterior before update on public.miembros for each row execute function public.guardar_nombre_anterior();
drop trigger if exists guardar_nombre_anterior on public.tropas;
create trigger guardar_nombre_anterior before update on public.tropas for each row execute function public.guardar_nombre_anterior();
