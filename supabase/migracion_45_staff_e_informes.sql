-- Migración 45: staff obligatorio (o HCEU) en todas las actividades; datos del informe de entrenamientos y rol de PJ;
--  Try BU vuelve a anotar quiénes no ingresaron (solo el nombre); en la Try de especialización, quien ingresó lleva Discord.

-- Staff de la actividad: nombres y/o HCEU. Sin HCEU, el nombre del staff es obligatorio.
create or replace function public.limpiar_staff(p jsonb) returns jsonb
language plpgsql immutable set search_path = public as $$
declare v_staff text := trim(regexp_replace(coalesce(p->>'staff', ''), '\s+', ' ', 'g'));
  v_hceu boolean := coalesce((p->>'hceu')::boolean, false);
begin
  if length(v_staff) > 120 then raise exception 'El staff es demasiado largo.'; end if;
  if v_staff = '' and not v_hceu then raise exception 'Poné el staff (o marcá HCEU).'; end if;
  return jsonb_build_object('staff', v_staff, 'hceu', v_hceu);
end $$;

-- Resultado de las trys
create or replace function public.limpiar_resultados_try(p jsonb, p_tipo text)
returns jsonb language plpgsql set search_path = public as $$
declare k text; x jsonb; v_lista jsonb; v_vistos text[] := '{}'; v_nombre text; v_grado text; v_ds text; v_res jsonb;
begin
  v_res := public.limpiar_staff(p);
  foreach k in array array['pasaron', 'no_pasaron'] loop
    v_lista := '[]';
    if jsonb_typeof(p->k) = 'array' then
      for x in select * from jsonb_array_elements(p->k) loop
        v_nombre := trim(regexp_replace(coalesce(x->>'nombre', ''), '\s+', ' ', 'g'));
        v_grado := case when p_tipo = 'try_21' then 'SDO' when p_tipo = 'try_esp' then ''
                        when p_tipo = 'try_bu' and k = 'no_pasaron' then '' else trim(coalesce(x->>'grado', '')) end;
        v_ds := trim(regexp_replace(coalesce(x->>'discord', ''), '\s+', ' ', 'g'));
        if length(v_nombre) > 60 or length(v_ds) > 60 or nombre_plano(v_nombre) = '' then raise exception 'Hay un nombre que no es válido en el resultado de la try.'; end if;
        if p_tipo = 'try_bu' and k = 'pasaron' and categoria_de_grado(v_grado) is null then raise exception 'Falta el rango de % en el resultado de la try.', v_nombre; end if;
        if v_ds = '' and (p_tipo = 'try_21' or (p_tipo = 'try_esp' and k = 'pasaron')) then raise exception 'Falta el Discord de % en el resultado de la try.', v_nombre; end if;
        if nombre_plano(v_nombre) = any(v_vistos) then raise exception '% está repetido en el resultado de la try.', v_nombre; end if;
        v_vistos := v_vistos || nombre_plano(v_nombre);
        v_lista := v_lista || (jsonb_build_object('nombre', v_nombre)
          || case when v_grado <> '' then jsonb_build_object('grado', v_grado) else '{}' end
          || case when v_ds <> '' then jsonb_build_object('discord', v_ds) else '{}' end);
      end loop;
    end if;
    v_res := v_res || jsonb_build_object(k, v_lista);
  end loop;
  if cardinality(v_vistos) > 80 then raise exception 'Demasiados nombres en el resultado de la try.'; end if;
  if p_tipo <> 'try_bu' and cardinality(v_vistos) = 0 then raise exception 'Poné quién ingresó o quién no.'; end if;
  if p_tipo <> 'try_bu' and cardinality(v_vistos) > 1 then
    raise exception 'Cada persona es una try aparte, con su informe. Recargá la página (Ctrl+F5) y volvé a cargarla.';
  end if;
  return v_res;
end $$;

-- Datos del resto de las actividades: staff y, salvo en el minirol, los del informe
create or replace function public.limpiar_datos_actividad(p jsonb, p_tipo text)
returns jsonb language plpgsql set search_path = public as $$
declare v_res jsonb := public.limpiar_staff(coalesce(p, '{}'));
  v_lugar text := trim(regexp_replace(coalesce(p->>'lugar', ''), '\s+', ' ', 'g'));
  v_cons text := trim(coalesce(p->>'consistio', ''));
  v_obs text := trim(coalesce(p->>'observaciones', ''));
  v_dur int; v_des numeric;
begin
  if p_tipo = 'minirol' then return v_res; end if;
  begin v_dur := (p->>'duracion')::int; exception when others then v_dur := null; end;
  if v_dur is null or v_dur not between 1 and 720 then raise exception 'Poné cuánto duró (en minutos).'; end if;
  if v_lugar = '' or length(v_lugar) > 80 then raise exception 'Poné el lugar.'; end if;
  if v_cons = '' or length(v_cons) > 2000 then raise exception 'Poné en qué consistió.'; end if;
  if length(v_obs) > 1000 then raise exception 'Las observaciones son demasiado largas.'; end if;
  v_res := v_res || jsonb_build_object('duracion', v_dur, 'lugar', v_lugar, 'consistio', v_cons);
  if p_tipo in ('ent_21', 'ent_bu', 'ent_esp') then
    begin v_des := (p->>'desempeno')::numeric; exception when others then v_des := null; end;
    if v_des is null or v_des < 0 or v_des > 10 then raise exception 'Poné el desempeño (de 0 a 10).'; end if;
    v_res := v_res || jsonb_build_object('desempeno', v_des, 'observaciones', v_obs);
  end if;
  return v_res;
end $$;

do $mig$
declare v text := pg_get_functiondef('public.registrar_actividad(text,date,text,text,text,bigint[],text,bigint[],jsonb)'::regprocedure);
  v_nuevo text;
begin
  v_nuevo := replace(v, $a$  if p_tipo in ('try_21', 'try_bu', 'try_esp') then v_res := limpiar_resultados_try(p_resultados, p_tipo); end if;$a$,
    $b$  if p_tipo in ('try_21', 'try_bu', 'try_esp') then v_res := limpiar_resultados_try(p_resultados, p_tipo);
  else v_res := limpiar_datos_actividad(p_resultados, p_tipo); end if;$b$);
  if v_nuevo = v then raise exception 'No se encontró dónde limpiar los datos.'; end if;
  execute v_nuevo;
end $mig$;
