-- Migración 48: Comandancia puede anular avisos de inactividad. Un aviso anulado no cuenta en ningún lado
-- (ni en las planillas ni en Revisión de actividad): es como si no se hubiera declarado.

alter table public.inactividades
  add column if not exists anulada boolean not null default false,
  add column if not exists anulada_por uuid,
  add column if not exists anulada_en timestamptz;

create or replace function public.inact_proteger() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.miembro_id := old.miembro_id; new.autor_perfil := old.autor_perfil; new.tipo := old.tipo;
  new.motivo := old.motivo; new.link := old.link; new.desde := old.desde; new.creado_en := old.creado_en;
  -- Anular: solo comandante en adelante; queda cancelada sin acortar las fechas
  if new.anulada and not old.anulada then
    if public.mi_rango() < 6 then raise exception 'Solo Comandancia puede anular un aviso de inactividad.'; end if;
    new.anulada_en := now(); new.anulada_por := auth.uid();
    new.cancelada := true; new.cancelada_en := coalesce(old.cancelada_en, now()); new.hasta := old.hasta;
    return new;
  end if;
  new.anulada := old.anulada; new.anulada_en := old.anulada_en; new.anulada_por := old.anulada_por;
  if new.cancelada and not old.cancelada then
    new.cancelada_en := now();
    if old.desde <= current_date and old.hasta >= current_date then new.hasta := current_date; else new.hasta := old.hasta; end if;
  else
    new.hasta := old.hasta; new.cancelada_en := old.cancelada_en; new.cancelada := old.cancelada;
  end if;
  return new;
end $$;

create or replace function public.anular_inactividad(p_id bigint) returns inactividades
language plpgsql security definer set search_path = public as $$
declare v inactividades;
begin
  if public.mi_rango() < 6 then raise exception 'Solo Comandancia puede anular un aviso de inactividad.'; end if;
  update inactividades set anulada = true where id = p_id and not anulada returning * into v;
  if v.id is null then raise exception 'Ese aviso no existe o ya estaba anulado.'; end if;
  return v;
end $$;

revoke all on function public.anular_inactividad(bigint) from public, anon;
grant execute on function public.anular_inactividad(bigint) to authenticated;
