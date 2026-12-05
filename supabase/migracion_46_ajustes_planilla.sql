-- Migración 46: lo que un comandante cambia o borra a mano en una planilla también cuenta en los totales
-- (Revisión de actividad y top 3 del Inicio). Por cada miembro y tipo de actividad del mes, el ajuste es la diferencia
-- entre el valor de la celda de la planilla y lo que sumaron las actividades registradas en esa celda.
-- Si el tipo suma en dos planillas (por ejemplo Suboficiales y Élites), vale la que se cambió (la de mayor diferencia).

create or replace function public.ajustes_planilla(p_anio int, p_mes int)
returns table (miembro_id bigint, tipo text, ajuste int)
language plpgsql stable security definer set search_path = public as $$
begin
  if public.mi_rango() < 2 then return; end if;
  return query
  with efe as (   -- celdas que corresponden a los tipos que cuentan en el total
    select e.tipo, e.registro, e.columna from tipos_actividad_efectos e
     where e.rol <> 'ayudante' and e.tipo in ('try_bu', 'ent_bu', 'ent_21', 'ent_esp', 'rol_pj', 'minirol')
  ),
  celdas as (
    select r.miembro_id mid, r.categoria cat, r.columna col,
           sum(case when r.valor ~ '^\s*-?\d+([.,]\d+)?\s*$' then round(replace(trim(r.valor), ',', '.')::numeric) else 0 end)::int v
      from registros r join efe on efe.registro = r.categoria and efe.columna = r.columna
     where r.anio = p_anio and r.mes = p_mes and coalesce(r.periodo, '') = ''
     group by 1, 2, 3
  ),
  pred as (
    select (x->>'miembro_id')::bigint mid, x->>'categoria' cat, x->>'columna' col, count(*)::int n
      from actividades a cross join lateral jsonb_array_elements(coalesce(a.efectos, '[]')) x
     where not coalesce(a.anulada, false) and not coalesce(a.rechazada, false)
       and (x->>'anio')::int = p_anio and (x->>'mes')::int = p_mes
     group by 1, 2, 3
  ),
  dif as (
    select coalesce(c.mid, p.mid) mid, efe.tipo, coalesce(c.v, 0) - coalesce(p.n, 0) d
      from celdas c full join pred p on p.mid = c.mid and p.cat = c.cat and p.col = c.col
      join efe on efe.registro = coalesce(c.cat, p.cat) and efe.columna = coalesce(c.col, p.col)
  )
  select distinct on (dif.mid, dif.tipo) dif.mid, dif.tipo, dif.d
    from dif where dif.d <> 0
   order by dif.mid, dif.tipo, abs(dif.d) desc;
end $$;

revoke all on function public.ajustes_planilla(int, int) from public, anon;
grant execute on function public.ajustes_planilla(int, int) to authenticated;
