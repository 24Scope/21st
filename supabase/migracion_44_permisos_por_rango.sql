-- Migración 44: permisos por rango web (perfiles.rango: 2 élite, 3 suboficial, 4-5 oficial, 6-7 comandante, 8 administrador).
--  * Principal: élite o sargento en adelante (rango >= 2). Oficialidad: subteniente en adelante (>= 4). Comandancia: comandante en adelante (>= 6).
--  * Calendario y Registrar actividad: cada rango solo puede ciertos tipos (ver puede_tipo_evento / puede_tipo_actividad).
--  * Planillas: Suboficiales, Élites, Oficiales (y Soldados/Cabos) las edita comandante en adelante; Actividad BU, oficial en adelante.
--  * Ya no hay "modo abierto": puede_editar() = comandante en adelante.

create or replace function public.mi_rango() returns int
language sql stable security definer set search_path = public as $$
  select case when public.cuenta_aprobada() then coalesce((select rango from perfiles where id = auth.uid()), 0) else 0 end;
$$;

create or replace function public.mi_miembro_id() returns bigint
language sql stable security definer set search_path = public as $$
  select miembro_id from perfiles where id = auth.uid() and estado = 'aprobada';
$$;

create or replace function public.soy_elite() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select public.es_elite(m.elite) from miembros m where m.id = public.mi_miembro_id()), false);
$$;

create or replace function public.soy_bu(p_fecha date) returns boolean
language sql stable security definer set search_path = public as $$
  select public.mi_miembro_id() is not null
     and public.en_plantel_bu(public.mi_miembro_id(), extract(year from p_fecha)::int, extract(month from p_fecha)::int);
$$;

-- Qué actividades puede registrar cada uno
create or replace function public.puede_tipo_actividad(p_tipo text, p_fecha date) returns boolean
language plpgsql stable security definer set search_path = public as $$
declare r int := public.mi_rango();
begin
  if r < 2 then return false; end if;
  if r >= 6 then return true; end if;
  return case p_tipo
    when 'ent_esp' then public.soy_elite()
    when 'try_esp' then public.soy_elite()
    when 'ent_21' then r >= 3
    when 'rol_pj' then r >= 3
    when 'minirol' then r >= 3
    when 'try_21' then r >= 3
    when 'ent_bu' then r >= 3 and public.soy_bu(p_fecha)
    when 'try_bu' then r >= 4
    else false end;
end $$;

-- Qué actividades puede reclamar cada uno en el calendario
create or replace function public.puede_tipo_evento(p_tipo text, p_fecha date) returns boolean
language plpgsql stable security definer set search_path = public as $$
declare r int := public.mi_rango();
begin
  if r < 2 then return false; end if;
  if r >= 6 then return true; end if;
  return case p_tipo
    when 'Capacitación élite' then public.soy_elite()
    when 'Entrenamiento 21' then r >= 3
    when 'Rol de PJ' then r >= 3
    when 'Mini rol' then r >= 3
    when 'Entrenamiento BU' then r >= 4 or (r >= 3 and public.soy_bu(p_fecha))
    when 'Try Blackout Unit' then r >= 4
    when 'Misión' then r >= 4
    else false end;   -- Reunión: solo comandante en adelante
end $$;

-- Planillas: quién las edita
create or replace function public.puede_editar_registro(p_categoria text) returns boolean
language sql stable security definer set search_path = public as $$
  select public.es_admin() or public.mi_rango() >= 6 or (p_categoria = 'bu' and public.mi_rango() >= 4);
$$;

-- Sin modo abierto: editar (miembros, reglamento) es de comandante en adelante
create or replace function public.puede_editar() returns boolean
language sql stable security definer set search_path = public as $$
  select public.cuenta_aprobada() and (public.es_admin() or public.mi_rango() >= 6);
$$;

create or replace function public.puede_editar_evento(p_creado_por uuid, p_organizadores bigint[]) returns boolean
language sql stable security definer set search_path = public as $$
  select public.mi_rango() >= 2 and coalesce((
    select p.rango >= 6 or p_creado_por = p.id or (p.miembro_id is not null and p.miembro_id = any(coalesce(p_organizadores, '{}')))
      from perfiles p where p.id = auth.uid()), false);
$$;

-- Calendario
drop policy if exists insertar on public.eventos;
create policy insertar on public.eventos for insert to authenticated
  with check (public.mi_rango() >= 2 and public.puede_tipo_evento(tipo, fecha));
drop policy if exists modificar on public.eventos;
create policy modificar on public.eventos for update to authenticated
  using (public.puede_editar_evento(creado_por, organizadores))
  with check (public.puede_tipo_evento(tipo, fecha));

-- Planillas: leer = las filas propias, la lista de la BU (para los retratos) y, de subteniente en adelante, todo
drop policy if exists leer on public.registros;
create policy leer on public.registros for select to authenticated
  using (columna = '_plantel' or public.mi_rango() >= 4 or miembro_id = public.mi_miembro_id());
drop policy if exists insertar on public.registros;
create policy insertar on public.registros for insert to authenticated with check (public.puede_editar_registro(categoria));
drop policy if exists modificar on public.registros;
create policy modificar on public.registros for update to authenticated
  using (public.puede_editar_registro(categoria)) with check (public.puede_editar_registro(categoria));
drop policy if exists borrar on public.registros;
create policy borrar on public.registros for delete to authenticated using (public.puede_editar_registro(categoria));

-- Tropas (se agregan desde la planilla de Actividad BU): oficial en adelante
drop policy if exists insertar on public.tropas;
create policy insertar on public.tropas for insert to authenticated with check (public.mi_rango() >= 4);
drop policy if exists modificar on public.tropas;
create policy modificar on public.tropas for update to authenticated using (public.mi_rango() >= 4) with check (public.mi_rango() >= 4);
drop policy if exists borrar on public.tropas;
create policy borrar on public.tropas for delete to authenticated using (public.mi_rango() >= 4);

-- Registrar actividad: controla el tipo según el rango
do $mig$
declare v text := pg_get_functiondef('public.registrar_actividad(text,date,text,text,text,bigint[],text,bigint[],jsonb)'::regprocedure);
  v_nuevo text;
begin
  v_nuevo := replace(v, $a$  if not exists (select 1 from tipos_actividad where id = p_tipo and activo) then raise exception 'Tipo de actividad inválido.'; end if;$a$,
    $b$  if not exists (select 1 from tipos_actividad where id = p_tipo and activo) then raise exception 'Tipo de actividad inválido.'; end if;
  if not public.puede_tipo_actividad(p_tipo, p_fecha) then
    raise exception 'Tu rango no puede registrar este tipo de actividad.';
  end if;$b$);
  if v_nuevo = v then raise exception 'No se encontró dónde controlar el tipo.'; end if;
  execute v_nuevo;
end $mig$;

revoke all on function public.puede_tipo_actividad(text, date), public.puede_tipo_evento(text, date), public.puede_editar_registro(text),
  public.mi_rango(), public.mi_miembro_id(), public.soy_elite(), public.soy_bu(date) from public, anon;
grant execute on function public.puede_tipo_actividad(text, date), public.puede_tipo_evento(text, date), public.puede_editar_registro(text),
  public.mi_rango(), public.mi_miembro_id(), public.soy_elite(), public.soy_bu(date) to authenticated;

-- Herramienta de ascensos (Oficialidad): oficial en adelante
drop policy if exists asc_crear on public.ascensos_revisiones;
create policy asc_crear on public.ascensos_revisiones for insert to authenticated
  with check (creado_por = (select auth.uid()) and estado = 'borrador' and public.mi_rango() >= 4);
drop policy if exists asc_editar on public.ascensos_revisiones;
create policy asc_editar on public.ascensos_revisiones for update to authenticated
  using ((estado = 'borrador' and public.mi_rango() >= 4) or (select public.es_admin())) with check (true);

-- Informar inactividad (Principal): élite o sargento en adelante
drop policy if exists inact_crear on public.inactividades;
create policy inact_crear on public.inactividades for insert to authenticated
  with check (autor_perfil = (select auth.uid()) and miembro_id = public.mi_miembro_id() and desde >= current_date - 7 and public.mi_rango() >= 2);
