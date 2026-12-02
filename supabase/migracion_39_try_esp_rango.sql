-- Migración 39: en la Try de especialización se anota el rango en lugar del número, y el Discord es opcional.

create or replace function public.limpiar_resultados_esp(p jsonb) returns jsonb
language plpgsql set search_path = public as $$
declare x jsonb; v_lista jsonb := '[]'; v_vistos text[] := '{}'; v_grado text; v_nombre text; v_ds text;
  v_staff text := trim(regexp_replace(coalesce(p->>'staff', ''), '\s+', ' ', 'g'));
begin
  if v_staff = '' or length(v_staff) > 80 then raise exception 'Falta el staff de la try.'; end if;
  if jsonb_typeof(p->'pasaron') = 'array' then
    for x in select * from jsonb_array_elements(p->'pasaron') loop
      v_grado := trim(coalesce(x->>'grado', ''));
      v_nombre := trim(regexp_replace(coalesce(x->>'nombre', ''), '\s+', ' ', 'g'));
      v_ds := trim(regexp_replace(coalesce(x->>'discord', ''), '\s+', ' ', 'g'));
      if categoria_de_grado(v_grado) is null or nombre_plano(v_nombre) = '' or length(v_nombre) > 60 or length(v_ds) > 60 then
        raise exception 'De cada uno que ingresó poné el rango y el nombre.';
      end if;
      if nombre_plano(v_nombre) = any(v_vistos) then raise exception '% está repetido.', v_nombre; end if;
      v_vistos := v_vistos || nombre_plano(v_nombre);
      v_lista := v_lista || jsonb_build_object('grado', v_grado, 'nombre', v_nombre, 'discord', v_ds);
    end loop;
  end if;
  if cardinality(v_vistos) > 60 then raise exception 'Demasiados nombres en la try.'; end if;
  return jsonb_build_object('staff', v_staff, 'pasaron', v_lista);
end $$;
