-- Migración 40: resultados de las tres trys con la misma forma: { staff, pasaron, no_pasaron }, cada uno { grado, nombre, discord }.
--  * Try 21st y Try de especialización: una actividad (con su informe) por persona; registrar_trys carga varias juntas o ninguna.
--  * Try BU: una sola actividad; las listas pueden ir vacías.

create or replace function public.limpiar_resultados_try(p jsonb, p_tipo text) returns jsonb
language plpgsql set search_path = public as $$
declare k text; x jsonb; v_lista jsonb; v_vistos text[] := '{}'; v_nombre text; v_grado text; v_ds text;
  v_staff text := trim(regexp_replace(coalesce(p->>'staff', ''), '\s+', ' ', 'g')); v_res jsonb;
begin
  if length(v_staff) > 80 then raise exception 'El staff es demasiado largo.'; end if;
  v_res := jsonb_build_object('staff', v_staff);
  foreach k in array array['pasaron', 'no_pasaron'] loop
    v_lista := '[]';
    if jsonb_typeof(p->k) = 'array' then
      for x in select * from jsonb_array_elements(p->k) loop
        v_nombre := trim(regexp_replace(coalesce(x->>'nombre', ''), '\s+', ' ', 'g'));
        v_grado := trim(coalesce(x->>'grado', ''));
        v_ds := trim(regexp_replace(coalesce(x->>'discord', ''), '\s+', ' ', 'g'));
        if length(v_nombre) > 60 or length(v_ds) > 60 or nombre_plano(v_nombre) = '' then raise exception 'Hay un nombre que no es válido en el resultado de la try.'; end if;
        if categoria_de_grado(v_grado) is null then raise exception 'Falta el rango de % en el resultado de la try.', v_nombre; end if;
        if nombre_plano(v_nombre) = any(v_vistos) then raise exception '% está repetido en el resultado de la try.', v_nombre; end if;
        v_vistos := v_vistos || nombre_plano(v_nombre);
        v_lista := v_lista || (jsonb_build_object('grado', v_grado, 'nombre', v_nombre)
          || case when v_ds <> '' then jsonb_build_object('discord', v_ds) else '{}' end);
      end loop;
    end if;
    v_res := v_res || jsonb_build_object(k, v_lista);
  end loop;
  if cardinality(v_vistos) > 60 then raise exception 'Demasiados nombres en el resultado de la try.'; end if;
  if p_tipo <> 'try_bu' and cardinality(v_vistos) = 0 then raise exception 'Poné quién ingresó o quién no (rango y nombre).'; end if;
  if p_tipo <> 'try_bu' and cardinality(v_vistos) > 1 then
    raise exception 'Cada persona es una try aparte, con su informe. Recargá la página (Ctrl+F5) y volvé a cargarla.';
  end if;
  return v_res;
end $$;

do $mig$
declare v text := pg_get_functiondef('public.registrar_actividad(text,date,text,text,text,bigint[],text,bigint[],jsonb)'::regprocedure);
  v_nuevo text;
begin
  v_nuevo := regexp_replace(v, 'if p_tipo in \(''try_21'', ''try_bu''\) then v_res := limpiar_resultados_try\(p_resultados\);.*?end if;',
    'if p_tipo in (''try_21'', ''try_bu'', ''try_esp'') then v_res := limpiar_resultados_try(p_resultados, p_tipo); end if;');
  if v_nuevo = v then raise exception 'No se encontró el paso de los resultados.'; end if;
  execute v_nuevo;
end $mig$;
drop function public.limpiar_resultados_try(jsonb);
drop function public.limpiar_resultados_esp(jsonb);

-- Carga varias trys individuales en un solo envío: se registran todas o ninguna
create or replace function public.registrar_trys(p_tipo text, p_fecha date, p_hora text, p_notas text, p_especializacion text, p_items jsonb)
returns setof actividades language plpgsql set search_path = public as $$
declare x jsonb;
begin
  if p_tipo not in ('try_21', 'try_esp') then raise exception 'Tipo de try inválido.'; end if;
  if jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items) not between 1 and 20 then
    raise exception 'Se pueden cargar entre 1 y 20 trys por envío.';
  end if;
  for x in select * from jsonb_array_elements(p_items) loop
    return next registrar_actividad(p_tipo, p_fecha, p_hora, x->>'link', p_notas, '{}', p_especializacion, '{}', x->'resultados');
  end loop;
end $$;
revoke all on function public.registrar_trys(text, date, text, text, text, jsonb) from public, anon;
grant execute on function public.registrar_trys(text, date, text, text, text, jsonb) to authenticated;
