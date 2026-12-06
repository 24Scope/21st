-- Migración 52: Comandancia (comandante en adelante) crea, edita y borra los anuncios del Inicio.
-- Cada anuncio tiene un banner: por ahora un fondo de color elegido de una lista (más adelante, fotos),
-- y opcionalmente una etiqueta (ej. "EVENTOS") y una bajada (subtítulo).

alter table public.anuncios
  add column if not exists fondo    text not null default 'carmesi' check (fondo ~ '^[a-z_]{1,20}$'),
  add column if not exists etiqueta text not null default '' check (length(etiqueta) <= 30),
  add column if not exists bajada   text not null default '' check (length(bajada) <= 200),
  add column if not exists editado_en timestamptz;

drop policy if exists escribir on public.anuncios;
create policy escribir on public.anuncios for all to authenticated
  using ((select public.mi_rango()) >= 6) with check ((select public.mi_rango()) >= 6);

-- Quién lo creó lo pone la base; al editar no cambia
create or replace function public.anuncio_autor() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    new.autor_perfil := auth.uid(); new.creado_en := now(); new.editado_en := null;
  else
    new.autor_perfil := old.autor_perfil; new.creado_en := old.creado_en; new.editado_en := now();
  end if;
  new.titulo := trim(new.titulo); new.etiqueta := upper(trim(new.etiqueta)); new.bajada := trim(new.bajada);
  new.autor_nombre := coalesce(nullif(trim(new.autor_nombre), ''), 'Comandancia 21st');
  return new;
end $$;
drop trigger if exists anuncio_autor on public.anuncios;
create trigger anuncio_autor before insert or update on public.anuncios for each row execute function public.anuncio_autor();
