-- Migración 37: resultados de las trys (Try 21st y Organización Try BU).
--  * actividades.resultados = { pasaron: [{ grado, nombre, … }], no_pasaron: [{ grado, nombre }] }
--  * En la Try BU, quienes pasaron entran en la planilla de Actividad BU del mes de la try (y en las planillas
--    posteriores que ya existan). Si no existen como persona y son SDO–CBOM, se crean como tropa.
--  * Al anular o rechazar la actividad se deshace (salvo que la persona ya tenga datos cargados en la BU); al restaurar, se repite.

alter table public.actividades add column if not exists resultados jsonb;

-- La lista que se copia para un mes nuevo es la misma que muestra la web: solo activos y con su rango de hoy
create or replace function public.bu_agregar_plantel(p_miembro bigint, p_anio int, p_mes int) returns void
language plpgsql security definer set search_path = public as $$
declare v_valor text; v_ult int; v_hoy boolean := p_anio * 100 + p_mes >= to_char(current_date, 'YYYYMM')::int;
begin
  if en_plantel_bu(p_miembro, p_anio, p_mes) then return; end if;
  if not exists (select 1 from registros where categoria = 'bu' and columna = '_plantel' and valor is not null and anio = p_anio and mes = p_mes) then
    select max(anio * 100 + mes) into v_ult from registros
     where categoria = 'bu' and columna = '_plantel' and valor is not null and anio * 100 + mes < p_anio * 100 + p_mes;
    insert into registros (categoria, anio, mes, periodo, miembro_id, columna, valor)
    select 'bu', p_anio, p_mes, '', r.miembro_id, '_plantel', case when v_hoy then coalesce(x.grado, '') || '/' || coalesce(x.elite, '') else r.valor end
      from registros r join (select id, grado, elite, activo from miembros union all select id, grado, elite, activo from tropas) x on x.id = r.miembro_id
     where r.categoria = 'bu' and r.columna = '_plantel' and r.valor is not null and r.anio * 100 + r.mes = v_ult and (x.activo or not v_hoy)
    on conflict (categoria, anio, mes, periodo, miembro_id, columna) do update set valor = excluded.valor;
  end if;
  select coalesce(grado, '') || '/' || coalesce(elite, '') into v_valor
    from (select id, grado, elite from miembros union all select id, grado, elite from tropas) x where id = p_miembro;
  insert into registros (categoria, anio, mes, periodo, miembro_id, columna, valor)
  values ('bu', p_anio, p_mes, '', p_miembro, '_plantel', v_valor)
  on conflict (categoria, anio, mes, periodo, miembro_id, columna) do update set valor = excluded.valor;
end $$;

create or replace function public.nombre_plano(t text) returns text language sql immutable set search_path = public as $$
  select regexp_replace(translate(lower(coalesce(t, '')), 'áéíóúàèìòùäëïöüâêîôûñç', 'aeiouaeiouaeiouaeiounc'), '[^a-z0-9]', '', 'g') $$;

-- Deja limpias las listas de resultados (rango y nombre de cada uno)
create or replace function public.limpiar_resultados_try(p jsonb) returns jsonb
language plpgsql set search_path = public as $$
declare k text; x jsonb; v_lista jsonb; v_res jsonb := '{}'; v_vistos text[] := '{}'; v_nombre text; v_grado text;
begin
  foreach k in array array['pasaron', 'no_pasaron'] loop
    v_lista := '[]';
    if jsonb_typeof(p->k) = 'array' then
      for x in select * from jsonb_array_elements(p->k) loop
        v_nombre := trim(regexp_replace(coalesce(x->>'nombre', ''), '\s+', ' ', 'g'));
        v_grado := trim(coalesce(x->>'grado', ''));
        if length(v_nombre) > 60 or nombre_plano(v_nombre) = '' then raise exception 'Hay un nombre que no es válido en el resultado de la try.'; end if;
        if categoria_de_grado(v_grado) is null then raise exception 'Falta el rango de % en el resultado de la try.', v_nombre; end if;
        if nombre_plano(v_nombre) = any(v_vistos) then raise exception '% está repetido en el resultado de la try.', v_nombre; end if;
        v_vistos := v_vistos || nombre_plano(v_nombre);
        v_lista := v_lista || jsonb_build_object('grado', v_grado, 'nombre', v_nombre);
      end loop;
    end if;
    v_res := v_res || jsonb_build_object(k, v_lista);
  end loop;
  if cardinality(v_vistos) = 0 then raise exception 'Poné quiénes pasaron la try (rango y nombre).'; end if;
  if cardinality(v_vistos) > 60 then raise exception 'Demasiados nombres en el resultado de la try.'; end if;
  return v_res;
end $$;

-- Pone en la BU a quienes pasaron; devuelve los resultados con el id de cada uno y qué se hizo (nuevo en la BU, creada)
create or replace function public.try_bu_aplicar(p_res jsonb, p_anio int, p_mes int) returns jsonb
language plpgsql security definer set search_path = public as $$
declare x jsonb; v_lista jsonb := '[]'; v_ids bigint[]; v_id bigint; v_creada boolean; v_nuevo boolean; m record;
begin
  for x in select * from jsonb_array_elements(p_res->'pasaron') loop
    v_creada := false;
    select array_agg(id) into v_ids from (select id, nombre, activo from miembros union all select id, nombre, activo from tropas) p
     where activo and nombre_plano(nombre) = nombre_plano(x->>'nombre');
    if cardinality(v_ids) > 1 then
      select array_agg(id) into v_ids from (select id, grado from miembros union all select id, grado from tropas) p
       where id = any(v_ids) and upper(regexp_replace(grado, '[°º\s]', '', 'g')) = upper(regexp_replace(x->>'grado', '[°º\s]', '', 'g'));
      if coalesce(cardinality(v_ids), 0) <> 1 then
        raise exception 'Hay más de una persona activa llamada %: revisá que el rango sea el que tiene en la web.', x->>'nombre';
      end if;
    end if;
    v_id := v_ids[1];
    if v_id is null then
      if categoria_de_grado(x->>'grado') not in ('soldados', 'cabos') then
        raise exception '% % no está en la legión. De Sargento en adelante primero se carga en Miembros de la legión.', x->>'grado', x->>'nombre';
      end if;
      insert into tropas (nombre, grado, categoria, activo) values (x->>'nombre', x->>'grado', categoria_de_grado(x->>'grado'), true) returning id into v_id;
      v_creada := true;
    end if;
    v_nuevo := not en_plantel_bu(v_id, p_anio, p_mes);
    if v_nuevo then
      perform bu_agregar_plantel(v_id, p_anio, p_mes);
      -- Las tropas quedan en la planilla con el rango que tenían en la try
      if exists (select 1 from tropas where id = v_id) and categoria_de_grado(x->>'grado') in ('soldados', 'cabos') then
        update registros set valor = (x->>'grado') || '/' || split_part(valor, '/', 2)
         where categoria = 'bu' and columna = '_plantel' and anio = p_anio and mes = p_mes and miembro_id = v_id;
      end if;
      for m in select distinct anio, mes from registros
                where categoria = 'bu' and columna = '_plantel' and valor is not null and anio * 100 + mes > p_anio * 100 + p_mes loop
        perform bu_agregar_plantel(v_id, m.anio, m.mes);
      end loop;
    end if;
    v_lista := v_lista || (x || jsonb_build_object('id', v_id, 'nuevo', v_nuevo, 'creada', v_creada));
  end loop;
  return p_res || jsonb_build_object('pasaron', v_lista);
end $$;

create or replace function public.try_bu_deshacer(p_res jsonb, p_anio int, p_mes int) returns void
language plpgsql security definer set search_path = public as $$
declare x jsonb; v_id bigint;
begin
  for x in select * from jsonb_array_elements(coalesce(p_res->'pasaron', '[]')) loop
    v_id := (x->>'id')::bigint;
    if v_id is null or not coalesce((x->>'nuevo')::boolean, false) then continue; end if;
    -- Si la persona ya tiene algo cargado en la BU desde entonces, se queda
    if exists (select 1 from registros where categoria = 'bu' and miembro_id = v_id and columna <> '_plantel'
                and coalesce(valor, '') <> '' and anio * 100 + mes >= p_anio * 100 + p_mes) then continue; end if;
    update registros set valor = null where categoria = 'bu' and columna = '_plantel' and miembro_id = v_id and anio * 100 + mes >= p_anio * 100 + p_mes;
    if (x->>'creada')::boolean and not exists (select 1 from registros where miembro_id = v_id and coalesce(valor, '') <> '') then
      delete from tropas where id = v_id;
    end if;
  end loop;
end $$;
revoke all on function public.try_bu_aplicar(jsonb, int, int), public.try_bu_deshacer(jsonb, int, int), public.bu_agregar_plantel(bigint, int, int) from public, anon, authenticated;

drop function if exists public.registrar_actividad(text, date, text, text, text, bigint[], text, bigint[]);
create or replace function public.registrar_actividad(p_tipo text, p_fecha date, p_hora text, p_link text, p_notas text, p_acompanantes bigint[],
  p_especializacion text default null, p_ayudantes bigint[] default '{}', p_resultados jsonb default null) returns actividades
language plpgsql security definer set search_path = public as $$
declare v_autor bigint; v_yo miembros; v_part bigint[]; v_ayud bigint[]; v_efectos jsonb; v_fila actividades; v_max int; v_malos text; v_esp text; v_res jsonb;
begin
  select miembro_id into v_autor from perfiles where id = auth.uid() and estado = 'aprobada';
  if v_autor is null then raise exception 'Tu cuenta no está vinculada a un miembro de la legión. Pedile a un administrador que la vincule.'; end if;
  select * into v_yo from miembros where id = v_autor;
  if not exists (select 1 from tipos_actividad where id = p_tipo and activo) then raise exception 'Tipo de actividad inválido.'; end if;
  if p_fecha is null or p_fecha > current_date + 1 then raise exception 'La fecha no puede ser futura.'; end if;
  if p_fecha < current_date - 120 then raise exception 'La fecha es demasiado antigua (más de 120 días).'; end if;
  if coalesce(p_link, '') !~* '^https://([a-z]+\.)?(discord\.com|discordapp\.com)/' then
    raise exception 'El link tiene que ser un enlace de Discord (https://discord.com/...).';
  end if;

  if p_tipo in ('try_21', 'try_esp') and cardinality(coalesce(p_acompanantes, '{}')) > 0 then
    raise exception 'En una try no se puede marcar a nadie más.';
  end if;

  if p_tipo = 'try_esp' then
    v_esp := upper(trim(coalesce(p_especializacion, '')));
    if v_esp not in ('ASE', 'APE', 'RNE') then raise exception 'Elegí de qué especialización fue la try (asalto, apoyo o reconocimiento).'; end if;
    if v_yo.categoria <> 'comandantes' and coalesce(v_yo.elite, '') <> ''
       and v_esp <> (case when v_yo.elite = 'ARC' then 'RNE' else v_yo.elite end) then
      raise exception 'Solo podés registrar trys de tu especialización.';
    end if;
  end if;

  -- Quiénes pasaron y quiénes no
  if p_tipo in ('try_21', 'try_bu') then v_res := limpiar_resultados_try(p_resultados); end if;

  select string_agg(coalesce(m.grado || ' ' || m.nombre, '#' || a.id::text), ', ') into v_malos
  from unnest(coalesce(p_acompanantes, '{}')) a(id) left join miembros m on m.id = a.id
  where m.id is null or not m.activo
     or not (m.categoria in ('comandantes', 'oficiales', 'suboficiales') or coalesce(m.elite, '') <> '');
  if v_malos is not null then raise exception 'No se puede marcar a: %. Solo miembros activos de Sargento en adelante o élites.', v_malos; end if;

  select array_agg(id order by id) into v_part from (
    select v_autor as id union select unnest(coalesce(p_acompanantes, '{}'))
  ) t;

  v_max := case when p_tipo = 'ent_esp' then 3 else 2 end;
  if array_length(v_part, 1) > v_max then
    raise exception 'Esta actividad admite como máximo % participantes (contándote a vos).', v_max;
  end if;

  if p_tipo = 'ent_esp' then
    select string_agg(m.grado || ' ' || m.nombre, ', ') into v_malos
    from miembros m where m.id = any(v_part) and coalesce(m.elite, '') = '';
    if v_malos is not null then raise exception 'En una Capacitación élite todos tienen que ser élites. No lo son: %.', v_malos; end if;
  end if;

  select coalesce(array_agg(distinct a.id order by a.id), '{}') into v_ayud
    from unnest(coalesce(p_ayudantes, '{}')) a(id) where not (a.id = any(v_part));
  if cardinality(v_ayud) > 0 then
    if p_tipo <> 'try_bu' then raise exception 'Solo en una Try BU se marcan ayudantes.'; end if;
    if cardinality(v_ayud) > 15 then raise exception 'Demasiados ayudantes (máximo 15).'; end if;
    select string_agg(coalesce(m.grado || ' ' || m.nombre, '#' || a.id::text), ', ') into v_malos
      from unnest(v_ayud) a(id) left join miembros m on m.id = a.id
     where m.id is null or not m.activo or m.categoria not in ('comandantes', 'oficiales', 'suboficiales');
    if v_malos is not null then raise exception 'Como ayudantes solo se marca a oficiales y suboficiales activos. No se puede: %.', v_malos; end if;
  end if;

  select coalesce(jsonb_agg(jsonb_build_object(
      'categoria', e.registro, 'anio', extract(year from p_fecha)::int, 'mes', extract(month from p_fecha)::int,
      'periodo', '', 'miembro_id', m.id, 'columna', e.columna)), '[]')
  into v_efectos
  from miembros m join tipos_actividad_efectos e on e.tipo = p_tipo
  where ((m.id = any(v_part)
          and (e.rol = 'todos' or (e.rol = 'autor' and m.id = v_autor) or (e.rol = 'acompanante' and m.id <> v_autor)))
      or (m.id = any(v_ayud) and e.rol = 'ayudante'))
    and case e.registro
          when 'oficiales' then m.categoria in ('comandantes', 'oficiales')
          when 'suboficiales' then m.categoria = 'suboficiales'
          when 'elites' then coalesce(m.elite, '') <> ''
          when 'bu' then en_plantel_bu(m.id, extract(year from p_fecha)::int, extract(month from p_fecha)::int)
          else false end;
  perform aplicar_efectos(v_efectos, 1);
  if p_tipo = 'try_bu' then v_res := try_bu_aplicar(v_res, extract(year from p_fecha)::int, extract(month from p_fecha)::int); end if;
  insert into actividades (tipo, fecha, hora, link, notas, autor_perfil, autor_miembro, participantes, ayudantes, efectos, especializacion, resultados)
  values (p_tipo, p_fecha, coalesce(p_hora, ''), trim(p_link), coalesce(p_notas, ''), auth.uid(), v_autor, v_part, v_ayud, v_efectos, v_esp, v_res)
  returning * into v_fila;
  return v_fila;
exception
  when unique_violation then raise exception 'Ese link de informe ya fue cargado en otra actividad.';
end $$;
revoke all on function public.registrar_actividad(text, date, text, text, text, bigint[], text, bigint[], jsonb) from public, anon;
grant execute on function public.registrar_actividad(text, date, text, text, text, bigint[], text, bigint[], jsonb) to authenticated;

create or replace function public.anular_actividad(p_id bigint) returns actividades
language plpgsql security definer set search_path = public as $$
declare v_fila actividades;
begin
  select * into v_fila from actividades where id = p_id for update;
  if not found then raise exception 'La actividad no existe.'; end if;
  if v_fila.anulada then raise exception 'La actividad ya estaba anulada.'; end if;
  if not (es_admin() or es_comandante()) then
    if v_fila.autor_perfil is distinct from auth.uid() then
      raise exception 'Solo quien la cargó (en los primeros 10 minutos) o un comandante puede anularla.';
    end if;
    if now() - v_fila.creado_en > interval '10 minutes' then
      raise exception 'Pasaron más de 10 minutos desde que la cargaste. Pedile a un comandante que la anule.';
    end if;
  end if;
  perform aplicar_efectos(v_fila.efectos, -1);
  if v_fila.tipo = 'try_bu' then perform try_bu_deshacer(v_fila.resultados, extract(year from v_fila.fecha)::int, extract(month from v_fila.fecha)::int); end if;
  update actividades set anulada = true, anulada_por = auth.uid(), anulada_en = now() where id = p_id returning * into v_fila;
  return v_fila;
end $$;

create or replace function public.rechazar_actividad(p_id bigint, p_motivo text) returns actividades
language plpgsql security definer set search_path = public as $$
declare v actividades;
begin
  if not puede_revisar() then raise exception 'Solo los Comandantes en adelante pueden rechazar actividades.'; end if;
  select * into v from actividades where id = p_id for update;
  if not found then raise exception 'La actividad no existe.'; end if;
  if v.anulada then raise exception 'La actividad ya estaba anulada o rechazada.'; end if;
  perform aplicar_efectos(v.efectos, -1);
  if v.tipo = 'try_bu' then perform try_bu_deshacer(v.resultados, extract(year from v.fecha)::int, extract(month from v.fecha)::int); end if;
  update actividades set anulada = true, anulada_por = auth.uid(), anulada_en = now(),
         rechazada = true, rechazo_motivo = nullif(trim(coalesce(p_motivo, '')), '')
   where id = p_id returning * into v;
  return v;
end $$;

create or replace function public.restaurar_actividad(p_id bigint) returns actividades
language plpgsql security definer set search_path = public as $$
declare v actividades;
begin
  if not puede_revisar() then raise exception 'Solo los Comandantes en adelante pueden restaurar actividades.'; end if;
  select * into v from actividades where id = p_id for update;
  if not found then raise exception 'La actividad no existe.'; end if;
  if not v.rechazada then raise exception 'Solo se pueden restaurar actividades rechazadas.'; end if;
  perform aplicar_efectos(v.efectos, 1);
  if v.tipo = 'try_bu' and v.resultados is not null then
    v.resultados := try_bu_aplicar(v.resultados, extract(year from v.fecha)::int, extract(month from v.fecha)::int);
  end if;
  update actividades set anulada = false, anulada_por = null, anulada_en = null, rechazada = false, rechazo_motivo = null, resultados = v.resultados
   where id = p_id returning * into v;
  return v;
end $$;
