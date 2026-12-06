-- Migración 63: "Borrar miembro" pasa a ser una BAJA que conserva todo su historial.
-- La persona deja de figurar en Miembros y en las planillas desde el mes siguiente (baja_desde = 1° del mes que viene,
-- hora de Argentina). En el mes actual y en los anteriores sigue apareciendo con sus registros, que no se tocan.
-- Borrar de verdad (con todos sus registros) queda solo para el Administrador Web.

alter table public.miembros
  add column if not exists baja_desde date,
  add column if not exists baja_en timestamptz;

create or replace function public.dar_baja_miembro(p_miembro bigint, p_baja boolean)
returns date language plpgsql security definer set search_path = public as $$
declare v_desde date;
begin
  if not public.puede_editar() then raise exception 'No tenés permisos para dar de baja miembros.'; end if;
  if p_baja then
    v_desde := (date_trunc('month', now() at time zone 'America/Argentina/Buenos_Aires') + interval '1 month')::date;
    update miembros set activo = false, baja_en = now(), baja_desde = v_desde where id = p_miembro;
  else
    update miembros set activo = true, baja_en = null, baja_desde = null where id = p_miembro;
  end if;
  if not found then raise exception 'No existe ese miembro.'; end if;
  return v_desde;
end $$;
revoke all on function public.dar_baja_miembro(bigint, boolean) from public, anon;
grant execute on function public.dar_baja_miembro(bigint, boolean) to authenticated;

-- Borrar definitivamente: solo Administrador Web
drop policy if exists borrar on public.miembros;
create policy borrar on public.miembros for delete using ((select public.es_admin()));
