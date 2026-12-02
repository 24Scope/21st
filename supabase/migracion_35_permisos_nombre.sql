-- Migración 35: quién puede cambiar nombres.
--  * De Soldado a Sargento Mayor (también élites de esos rangos): de Subteniente en adelante.
--  * De Subteniente en adelante: solo de Capitán en adelante.
-- El trigger lo exige en cualquier pantalla que cambie un nombre (Cambios de nombre, Miembros, Nombres de la BU).

create or replace function public.puede_cambiar_nombre(p_grado text) returns boolean
language sql stable security definer set search_path = public as $$
  select cuenta_aprobada() and coalesce((select rango from perfiles where id = auth.uid()), 0)
    >= case when categoria_de_grado(p_grado) in ('oficiales', 'comandantes') then 5 else 4 end;
$$;
revoke all on function public.puede_cambiar_nombre(text) from public, anon;
grant execute on function public.puede_cambiar_nombre(text) to authenticated;

create or replace function public.proteger_nombre() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not puede_cambiar_nombre(old.grado) then
    raise exception '%', case when categoria_de_grado(old.grado) in ('oficiales', 'comandantes')
      then 'El nombre de un oficial (Subteniente en adelante) solo lo puede cambiar un Capitán en adelante.'
      else 'Los nombres los puede cambiar un oficial (Subteniente en adelante).' end;
  end if;
  return new;
end $$;
revoke all on function public.proteger_nombre() from public, anon, authenticated;
drop trigger if exists proteger_nombre on public.miembros;
create trigger proteger_nombre before update of nombre on public.miembros
  for each row when (old.nombre is distinct from new.nombre) execute function public.proteger_nombre();
drop trigger if exists proteger_nombre on public.tropas;
create trigger proteger_nombre before update of nombre on public.tropas
  for each row when (old.nombre is distinct from new.nombre) execute function public.proteger_nombre();

-- Cambia el nombre de un miembro de la Legión o de una tropa (no depende del modo abierto)
create or replace function public.cambiar_nombre(p_persona bigint, p_nombre text) returns void
language plpgsql security definer set search_path = public as $$
declare v text := trim(regexp_replace(coalesce(p_nombre, ''), '\s+', ' ', 'g'));
begin
  if auth.uid() is null then raise exception 'Tu cuenta no está habilitada.'; end if;
  if v = '' or length(v) > 60 then raise exception 'El nombre no es válido.'; end if;
  update miembros set nombre = v where id = p_persona;
  if not found then
    update tropas set nombre = v where id = p_persona;
    if not found then raise exception 'No existe esa persona.'; end if;
  end if;
end $$;
revoke all on function public.cambiar_nombre(bigint, text) from public, anon;
grant execute on function public.cambiar_nombre(bigint, text) to authenticated;
