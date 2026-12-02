-- Migración 41: Try 21st: el rango es siempre SDO y el Discord es obligatorio. Try de especialización: sin rango (nombre y Discord opcional).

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
        v_grado := case p_tipo when 'try_21' then 'SDO' when 'try_esp' then '' else trim(coalesce(x->>'grado', '')) end;
        v_ds := trim(regexp_replace(coalesce(x->>'discord', ''), '\s+', ' ', 'g'));
        if length(v_nombre) > 60 or length(v_ds) > 60 or nombre_plano(v_nombre) = '' then raise exception 'Hay un nombre que no es válido en el resultado de la try.'; end if;
        if p_tipo = 'try_bu' and categoria_de_grado(v_grado) is null then raise exception 'Falta el rango de % en el resultado de la try.', v_nombre; end if;
        if p_tipo = 'try_21' and v_ds = '' then raise exception 'Falta el Discord de % en el resultado de la try.', v_nombre; end if;
        if nombre_plano(v_nombre) = any(v_vistos) then raise exception '% está repetido en el resultado de la try.', v_nombre; end if;
        v_vistos := v_vistos || nombre_plano(v_nombre);
        v_lista := v_lista || (jsonb_build_object('nombre', v_nombre)
          || case when v_grado <> '' then jsonb_build_object('grado', v_grado) else '{}' end
          || case when v_ds <> '' then jsonb_build_object('discord', v_ds) else '{}' end);
      end loop;
    end if;
    v_res := v_res || jsonb_build_object(k, v_lista);
  end loop;
  if cardinality(v_vistos) > 60 then raise exception 'Demasiados nombres en el resultado de la try.'; end if;
  if p_tipo <> 'try_bu' and cardinality(v_vistos) = 0 then raise exception 'Poné quién ingresó o quién no.'; end if;
  if p_tipo <> 'try_bu' and cardinality(v_vistos) > 1 then
    raise exception 'Cada persona es una try aparte, con su informe. Recargá la página (Ctrl+F5) y volvé a cargarla.';
  end if;
  return v_res;
end $$;
