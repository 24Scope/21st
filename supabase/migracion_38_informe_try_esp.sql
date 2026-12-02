-- Migración 38: la Try de especialización también guarda quiénes ingresaron y el staff (los datos del informe).
--  * actividades.resultados = { staff, pasaron: [{ numero, nombre, discord }] } (pasaron vacío = no ingresó nadie)

create or replace function public.limpiar_resultados_esp(p jsonb) returns jsonb
language plpgsql set search_path = public as $$
declare x jsonb; v_lista jsonb := '[]'; v_vistos text[] := '{}'; v_num text; v_nombre text; v_ds text;
  v_staff text := trim(regexp_replace(coalesce(p->>'staff', ''), '\s+', ' ', 'g'));
begin
  if v_staff = '' or length(v_staff) > 80 then raise exception 'Falta el staff de la try.'; end if;
  if jsonb_typeof(p->'pasaron') = 'array' then
    for x in select * from jsonb_array_elements(p->'pasaron') loop
      v_num := trim(coalesce(x->>'numero', ''));
      v_nombre := trim(regexp_replace(coalesce(x->>'nombre', ''), '\s+', ' ', 'g'));
      v_ds := trim(regexp_replace(coalesce(x->>'discord', ''), '\s+', ' ', 'g'));
      if v_num !~ '^\d{1,8}$' or nombre_plano(v_nombre) = '' or length(v_nombre) > 60 or v_ds = '' or length(v_ds) > 60 then
        raise exception 'De cada uno que ingresó poné el número, el nombre y el Discord.';
      end if;
      if nombre_plano(v_nombre) = any(v_vistos) then raise exception '% está repetido.', v_nombre; end if;
      v_vistos := v_vistos || nombre_plano(v_nombre);
      v_lista := v_lista || jsonb_build_object('numero', v_num, 'nombre', v_nombre, 'discord', v_ds);
    end loop;
  end if;
  if cardinality(v_vistos) > 60 then raise exception 'Demasiados nombres en la try.'; end if;
  return jsonb_build_object('staff', v_staff, 'pasaron', v_lista);
end $$;

do $mig$
declare v text := pg_get_functiondef('public.registrar_actividad(text,date,text,text,text,bigint[],text,bigint[],jsonb)'::regprocedure);
  v_nuevo text;
begin
  v_nuevo := replace(v, 'then v_res := limpiar_resultados_try(p_resultados); end if;',
    'then v_res := limpiar_resultados_try(p_resultados);
  elsif p_tipo = ''try_esp'' and p_resultados is not null then v_res := limpiar_resultados_esp(p_resultados); end if;');
  if v_nuevo = v then raise exception 'No se encontró dónde agregar la try de especialización.'; end if;
  execute v_nuevo;
end $mig$;
