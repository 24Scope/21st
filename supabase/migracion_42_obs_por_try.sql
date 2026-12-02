-- Migración 42: en las trys individuales cada una lleva su propia observación (items[].notas).

create or replace function public.registrar_trys(p_tipo text, p_fecha date, p_hora text, p_notas text, p_especializacion text, p_items jsonb)
returns setof actividades language plpgsql set search_path = public as $$
declare x jsonb;
begin
  if p_tipo not in ('try_21', 'try_esp') then raise exception 'Tipo de try inválido.'; end if;
  if jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items) not between 1 and 20 then
    raise exception 'Se pueden cargar entre 1 y 20 trys por envío.';
  end if;
  for x in select * from jsonb_array_elements(p_items) loop
    return next registrar_actividad(p_tipo, p_fecha, p_hora, x->>'link', coalesce(x->>'notas', p_notas), '{}', p_especializacion, '{}', x->'resultados');
  end loop;
end $$;
