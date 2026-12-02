-- Migración 33: si en una misma revisión alguien participó en dos misiones (o dos entrenamientos BU) del mismo mes,
-- se suman las dos. Antes se juntaban y sumaba una sola. (Dentro de un informe cada persona ya cuenta una vez.)
do $$
declare d text := pg_get_functiondef('public.aplicar_bu_revision(bigint,jsonb,jsonb)'::regprocedure);
begin
  if position('jsonb_agg(distinct jsonb_build_object(' in d) = 0 then raise exception 'No se encontró el distinct en aplicar_bu_revision'; end if;
  execute replace(d, 'jsonb_agg(distinct jsonb_build_object(', 'jsonb_agg(jsonb_build_object(');
end $$;
