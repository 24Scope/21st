-- Migración 67:
--  1) Historial de rangos: un cambio de rango o categoría rige desde el mes siguiente. En el mes en curso (y en los anteriores)
--     la persona sigue figurando con su rango anterior, en la planilla que le correspondía; las actividades de este mes también.
--  2) Capacitación élite: los comandantes la pueden registrar (y participar) aunque no tengan élite asignada.
--  3) Calendario: Capitán en adelante edita o borra cualquier evento; quien lo cargó, solo durante los primeros 5 minutos.
--  4) Logs del panel (Comandante en adelante).
--  5) miembros_con_cuenta(): qué miembros ya tienen cuenta aprobada en el panel.

-- ============================================================ 1) Historial de rangos
create table if not exists public.historial_rangos (
  miembro_id bigint not null references public.miembros(id) on delete cascade,
  desde date not null,                 -- rige desde este día (siempre el 1° de un mes) hasta el siguiente registro
  grado text not null default '',
  categoria text not null,
  primary key (miembro_id, desde)
);
alter table public.historial_rangos enable row level security;
drop policy if exists leer on public.historial_rangos;
create policy leer on public.historial_rangos for select to authenticated using (public.cuenta_aprobada());
grant select on public.historial_rangos to authenticated;

create or replace function public.primero_mes_siguiente() returns date
language sql stable set search_path = public as $$
  select (date_trunc('month', now() at time zone 'America/Argentina/Buenos_Aires') + interval '1 month')::date;
$$;

-- Categoría que tenía el miembro en una fecha (sin historial: la actual)
create or replace function public.categoria_en(p_miembro bigint, p_fecha date) returns text
language sql stable security definer set search_path = public as $$
  select coalesce(
    (select h.categoria from historial_rangos h where h.miembro_id = p_miembro and h.desde <= p_fecha order by h.desde desc limit 1),
    (select m.categoria from miembros m where m.id = p_miembro));
$$;

create or replace function public.anotar_cambio_rango() returns trigger
language plpgsql security definer set search_path = public as $$
declare v_desde date := public.primero_mes_siguiente(); v_g text; v_c text;
begin
  if new.grado is not distinct from old.grado and new.categoria is not distinct from old.categoria then return new; end if;
  if not exists (select 1 from historial_rangos where miembro_id = new.id) then
    insert into historial_rangos values (new.id, '1900-01-01', coalesce(old.grado, ''), old.categoria);
  end if;
  -- Lo que rige este mes
  select grado, categoria into v_g, v_c from historial_rangos
   where miembro_id = new.id and desde < v_desde order by desde desc limit 1;
  if v_c = new.categoria and v_g = coalesce(new.grado, '') then
    delete from historial_rangos where miembro_id = new.id and desde = v_desde;   -- volvió a lo que tenía: no cambia nada
  else
    insert into historial_rangos values (new.id, v_desde, coalesce(new.grado, ''), new.categoria)
    on conflict (miembro_id, desde) do update set grado = excluded.grado, categoria = excluded.categoria;
  end if;
  return new;
end $$;
drop trigger if exists anotar_cambio_rango on public.miembros;
create trigger anotar_cambio_rango after update of grado, categoria on public.miembros
  for each row execute function public.anotar_cambio_rango();

-- ============================================================ 1 y 2) registrar_actividad
do $$
declare d text := pg_get_functiondef('public.registrar_actividad(text,date,text,text,text,bigint[],text,bigint[],jsonb)'::regprocedure);
  n text;
begin
  n := replace(d, $a$when 'oficiales' then m.categoria in ('comandantes', 'oficiales')$a$,
                  $a$when 'oficiales' then categoria_en(m.id, p_fecha) in ('comandantes', 'oficiales')$a$);
  n := replace(n, $a$when 'suboficiales' then m.categoria = 'suboficiales'$a$,
                  $a$when 'suboficiales' then categoria_en(m.id, p_fecha) = 'suboficiales'$a$);
  n := replace(n, $a$from miembros m where m.id = any(v_part) and coalesce(m.elite, '') = '';$a$,
                  $a$from miembros m where m.id = any(v_part) and coalesce(m.elite, '') = '' and m.categoria <> 'comandantes';$a$);
  n := replace(n, 'En una Capacitación élite todos tienen que ser élites. No lo son: %.',
                  'En una Capacitación élite todos tienen que ser élites (o comandantes). No lo son: %.');
  if n = d or position('categoria_en(m.id, p_fecha) = ''suboficiales''' in n) = 0 or position('m.categoria <> ''comandantes''' in n) = 0 then
    raise exception 'registrar_actividad no tiene el texto esperado';
  end if;
  execute n;
end $$;

-- ============================================================ 3) Calendario
drop policy if exists modificar on public.eventos;
drop policy if exists borrar on public.eventos;
drop function if exists public.puede_editar_evento(uuid, bigint[]);
create or replace function public.puede_editar_evento(p_creado_por uuid, p_creado_en timestamptz) returns boolean
language sql stable security definer set search_path = public as $$
  select public.mi_rango() >= 5
      or (public.mi_rango() >= 2 and p_creado_por = auth.uid() and p_creado_en > now() - interval '5 minutes');
$$;
create policy modificar on public.eventos for update to authenticated
  using (public.puede_editar_evento(creado_por, creado_en))
  with check (public.puede_tipo_evento(tipo, fecha));
create policy borrar on public.eventos for delete to authenticated
  using (public.puede_editar_evento(creado_por, creado_en));
revoke all on function public.puede_editar_evento(uuid, timestamptz) from public, anon;
grant execute on function public.puede_editar_evento(uuid, timestamptz) to authenticated;
-- Quién lo cargó y cuándo no se puede cambiar (así no se estiran los 5 minutos)
create or replace function public.eventos_fijar_autor() returns trigger
language plpgsql set search_path = public as $$
begin new.creado_por := old.creado_por; new.creado_en := old.creado_en; return new; end $$;
drop trigger if exists eventos_fijar_autor on public.eventos;
create trigger eventos_fijar_autor before update on public.eventos for each row execute function public.eventos_fijar_autor();

-- ============================================================ 4) Logs
create table if not exists public.logs (
  id bigserial primary key,
  creado_en timestamptz not null default now(),
  perfil uuid,
  quien text not null default '',
  seccion text not null,
  accion text not null,
  detalle text not null default ''
);
create index if not exists logs_creado_en on public.logs (creado_en desc);
alter table public.logs enable row level security;
drop policy if exists leer on public.logs;
create policy leer on public.logs for select to authenticated using (public.es_admin() or public.mi_rango() >= 6);
grant select on public.logs to authenticated;

create or replace function public.nombre_miembro(p_id bigint) returns text
language sql stable security definer set search_path = public as $$
  select coalesce((select trim(coalesce(grado, '') || ' ' || nombre) from miembros where id = p_id), '#' || p_id::text);
$$;

create or replace function public.anotar_log() returns trigger
language plpgsql security definer set search_path = public as $$
declare v_quien text; v_sec text; v_acc text; v_det text := ''; v_cambios text[] := '{}'; k text;
  o jsonb := case when tg_op <> 'INSERT' then to_jsonb(old) end;
  n jsonb := case when tg_op <> 'DELETE' then to_jsonb(new) end;
begin
  select coalesce(nullif(trim(coalesce(m.grado, '') || ' ' || coalesce(m.nombre, '')), ''), p.nombre, '') into v_quien
    from perfiles p left join miembros m on m.id = p.miembro_id where p.id = auth.uid();
  v_quien := coalesce(nullif(v_quien, ''), case when auth.uid() is null then 'Sistema' else 'Cuenta' end);

  if tg_table_name = 'actividades' then
    v_sec := 'Actividades';
    if tg_op = 'INSERT' then v_acc := 'Registró actividad';
    elsif tg_op = 'UPDATE' and coalesce((o->>'anulada')::boolean, false) = false and coalesce((n->>'anulada')::boolean, false) then v_acc := 'Anuló actividad';
    elsif tg_op = 'DELETE' then v_acc := 'Borró actividad';
    else return null; end if;
    select coalesce((select nombre from tipos_actividad where id = coalesce(n, o)->>'tipo'), coalesce(n, o)->>'tipo')
           || ' del ' || to_char((coalesce(n, o)->>'fecha')::date, 'DD/MM/YYYY')
           || coalesce(' · ' || (select string_agg(nombre_miembro(x::bigint), ', ') from jsonb_array_elements_text(coalesce(n, o)->'participantes') x), '')
      into v_det;

  elsif tg_table_name = 'miembros' then
    v_sec := 'Miembros';
    if tg_op = 'INSERT' then v_acc := 'Agregó miembro'; v_det := trim(coalesce(n->>'grado', '') || ' ' || (n->>'nombre'));
    elsif tg_op = 'DELETE' then v_acc := 'Eliminó miembro'; v_det := trim(coalesce(o->>'grado', '') || ' ' || (o->>'nombre'));
    else
      foreach k in array array['grado', 'nombre', 'categoria', 'elite', 'nombre_iconico', 'nombre_jedi', 'numero_clon', 'discord_id', 'rango_staff', 'notas'] loop
        if (o->>k) is distinct from (n->>k) then
          v_cambios := v_cambios || (k || ': ' || coalesce(nullif(o->>k, ''), '—') || ' → ' || coalesce(nullif(n->>k, ''), '—'));
        end if;
      end loop;
      if (o->>'activo') is distinct from (n->>'activo') then
        v_cambios := v_cambios || case when (n->>'activo')::boolean then 'reincorporado' else 'dado de baja' end;
      end if;
      if cardinality(v_cambios) = 0 then return null; end if;
      v_acc := case when (o->>'grado') is distinct from (n->>'grado') then 'Cambió rango'
                    when (o->>'activo') is distinct from (n->>'activo') then case when (n->>'activo')::boolean then 'Reincorporó miembro' else 'Dio de baja' end
                    else 'Editó miembro' end;
      v_det := trim(coalesce(o->>'grado', '') || ' ' || (o->>'nombre')) || ' · ' || array_to_string(v_cambios, ' · ');
    end if;

  elsif tg_table_name = 'eventos' then
    v_sec := 'Calendario';
    v_acc := case tg_op when 'INSERT' then 'Programó evento' when 'UPDATE' then 'Editó evento' else 'Borró evento' end;
    v_det := coalesce(coalesce(n, o)->>'tipo', '') || ' · "' || coalesce(coalesce(n, o)->>'titulo', '') || '" · '
             || to_char((coalesce(n, o)->>'fecha')::date, 'DD/MM/YYYY') || coalesce(' ' || nullif(coalesce(n, o)->>'hora', ''), '');

  elsif tg_table_name = 'inactividades' then
    v_sec := 'Inactividades';
    if tg_op = 'INSERT' then v_acc := 'Informó inactividad';
    elsif tg_op = 'DELETE' then v_acc := 'Borró inactividad';
    elsif coalesce((o->>'anulada')::boolean, false) = false and coalesce((n->>'anulada')::boolean, false) then v_acc := 'Anuló inactividad';
    elsif coalesce((o->>'cancelada')::boolean, false) = false and coalesce((n->>'cancelada')::boolean, false) then v_acc := 'Canceló inactividad';
    else v_acc := 'Editó inactividad'; end if;
    v_det := nombre_miembro((coalesce(n, o)->>'miembro_id')::bigint) || ' · ' || to_char((coalesce(n, o)->>'desde')::date, 'DD/MM')
             || ' al ' || to_char((coalesce(n, o)->>'hasta')::date, 'DD/MM/YYYY');

  elsif tg_table_name = 'perfiles' then
    v_sec := 'Cuentas';
    if tg_op = 'INSERT' then v_acc := 'Cuenta creada'; v_det := coalesce(n->>'nombre', '');
    elsif tg_op = 'DELETE' then v_acc := 'Cuenta borrada'; v_det := coalesce(o->>'nombre', '');
    else
      if (o->>'estado') is distinct from (n->>'estado') then v_cambios := v_cambios || ('estado: ' || coalesce(o->>'estado', '—') || ' → ' || coalesce(n->>'estado', '—')); end if;
      if (o->>'rango') is distinct from (n->>'rango') then v_cambios := v_cambios || ('rango web: ' || coalesce(o->>'rango', '—') || ' → ' || coalesce(n->>'rango', '—')); end if;
      if (o->>'miembro_id') is distinct from (n->>'miembro_id') then
        v_cambios := v_cambios || ('vinculada a ' || case when n->>'miembro_id' is null then '—' else nombre_miembro((n->>'miembro_id')::bigint) end);
      end if;
      if (o->>'suspendida') is distinct from (n->>'suspendida') then
        v_cambios := v_cambios || case when (n->>'suspendida')::boolean then 'suspendida' else 'reactivada' end;
      end if;
      if cardinality(v_cambios) = 0 then return null; end if;
      v_acc := 'Cambió una cuenta'; v_det := coalesce(n->>'nombre', '') || ' · ' || array_to_string(v_cambios, ' · ');
    end if;

  elsif tg_table_name = 'anuncios' then
    v_sec := 'Anuncios';
    v_acc := case tg_op when 'INSERT' then 'Publicó anuncio' when 'UPDATE' then 'Editó anuncio' else 'Borró anuncio' end;
    v_det := '"' || coalesce(coalesce(n, o)->>'titulo', '') || '"';

  elsif tg_table_name = 'reglamento' then
    v_sec := 'Reglamento';
    v_acc := case tg_op when 'INSERT' then 'Agregó al reglamento' when 'UPDATE' then 'Editó el reglamento' else 'Borró del reglamento' end;
    v_det := coalesce(nullif(coalesce(n, o)->'datos'->>'titulo', ''), 'Sección ' || (coalesce(n, o)->>'id'));

  else return null; end if;

  insert into logs (perfil, quien, seccion, accion, detalle) values (auth.uid(), v_quien, v_sec, v_acc, left(v_det, 1000));
  return null;
end $$;

do $$
declare t text;
begin
  foreach t in array array['actividades', 'miembros', 'eventos', 'inactividades', 'perfiles', 'anuncios', 'reglamento'] loop
    execute format('drop trigger if exists anotar_log on public.%I', t);
    execute format('create trigger anotar_log after insert or update or delete on public.%I for each row execute function public.anotar_log()', t);
  end loop;
end $$;

-- ============================================================ 5) Miembros con cuenta en el panel
create or replace function public.miembros_con_cuenta() returns setof bigint
language sql stable security definer set search_path = public as $$
  select distinct miembro_id from perfiles where miembro_id is not null and estado = 'aprobada' and public.puede_editar();
$$;
revoke all on function public.miembros_con_cuenta() from public, anon;
grant execute on function public.miembros_con_cuenta() to authenticated;
