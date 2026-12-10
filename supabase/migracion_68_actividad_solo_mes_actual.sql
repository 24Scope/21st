-- Migración 68: solo se pueden registrar actividades del mes en curso (hora de Argentina), no de meses anteriores.
do $$
declare v_def text; v_viejo text := 'if p_fecha < current_date - 120 then raise exception ''La fecha es demasiado antigua (más de 120 días).''; end if;';
begin
  select pg_get_functiondef('public.registrar_actividad(text,date,text,text,text,bigint[],text,bigint[],jsonb)'::regprocedure) into v_def;
  if position(v_viejo in v_def) = 0 then raise exception 'No se encontró el control de fecha a reemplazar.'; end if;
  v_def := replace(v_def, v_viejo,
    'if p_fecha < date_trunc(''month'', now() at time zone ''America/Argentina/Buenos_Aires'')::date then raise exception ''Solo se pueden cargar actividades del mes actual.''; end if;');
  execute v_def;
end $$;
