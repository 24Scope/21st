-- Migración 34: peticiones de la BU (Herramienta de ascensos → Actividad BU).
--  * Cuando un nombre de un informe no coincide con un miembro de la BU queda como petición (bu_pendientes).
--  * Las ven y resuelven solo los Comandantes en adelante: asignar a un miembro, agregar a alguien a la BU, o rechazar.

drop policy if exists bu_pend_ver on public.bu_pendientes;
create policy bu_pend_ver on public.bu_pendientes for select to authenticated using ((select public.puede_revisar()));

-- Pone a alguien en la planilla de BU de un mes (si el mes todavía muestra la lista del anterior, primero la copia)
create or replace function public.bu_agregar_plantel(p_miembro bigint, p_anio int, p_mes int) returns void
language plpgsql security definer set search_path = public as $$
declare v_valor text; v_ult int;
begin
  if en_plantel_bu(p_miembro, p_anio, p_mes) then return; end if;
  if not exists (select 1 from registros where categoria = 'bu' and columna = '_plantel' and valor is not null and anio = p_anio and mes = p_mes) then
    select max(anio * 100 + mes) into v_ult from registros
     where categoria = 'bu' and columna = '_plantel' and valor is not null and anio * 100 + mes < p_anio * 100 + p_mes;
    insert into registros (categoria, anio, mes, periodo, miembro_id, columna, valor)
    select 'bu', p_anio, p_mes, '', miembro_id, '_plantel', valor from registros
     where categoria = 'bu' and columna = '_plantel' and valor is not null and anio * 100 + mes = v_ult
    on conflict (categoria, anio, mes, periodo, miembro_id, columna) do update set valor = excluded.valor;
  end if;
  select coalesce(grado, '') || '/' || coalesce(elite, '') into v_valor
    from (select id, grado, elite from miembros union all select id, grado, elite from tropas) x where id = p_miembro;
  insert into registros (categoria, anio, mes, periodo, miembro_id, columna, valor)
  values ('bu', p_anio, p_mes, '', p_miembro, '_plantel', v_valor)
  on conflict (categoria, anio, mes, periodo, miembro_id, columna) do update set valor = excluded.valor;
end $$;
revoke all on function public.bu_agregar_plantel(bigint, int, int) from public, anon, authenticated;

-- p_accion: 'asignar' (p_miembro ya es de la BU) · 'agregar' (p_miembro entra a la BU) · 'crear' (tropa nueva que entra a la BU) · 'rechazar'
create or replace function public.resolver_peticion_bu(p_ids bigint[], p_accion text, p_miembro bigint default null,
                                                       p_nombre text default null, p_grado text default null)
returns bigint language plpgsql security definer set search_path = public as $$
declare p record; v_id bigint := p_miembro; v_ef jsonb; v_n int := 0; v_nombre text := trim(regexp_replace(coalesce(p_nombre, ''), '\s+', ' ', 'g'));
begin
  if not puede_revisar() then raise exception 'Solo los Comandantes en adelante pueden resolver peticiones de la BU.'; end if;
  if coalesce(cardinality(p_ids), 0) = 0 then raise exception 'No hay nada para resolver.'; end if;
  if p_accion not in ('asignar', 'agregar', 'crear', 'rechazar') then raise exception 'Acción desconocida.'; end if;
  perform 1 from bu_pendientes where id = any(p_ids) order by id for update;
  if (select count(*) from bu_pendientes where id = any(p_ids) and estado = 'pendiente') <> cardinality(p_ids) then
    raise exception 'Otra persona ya resolvió esta petición.';
  end if;

  if p_accion = 'crear' then
    if v_nombre = '' or length(v_nombre) > 60 then raise exception 'El nombre no es válido.'; end if;
    if coalesce(categoria_de_grado(p_grado) in ('soldados', 'cabos'), false) = false then
      raise exception 'Solo se crean tropas (SDO a CBOM). De Sargento en adelante se carga en Miembros de la legión.';
    end if;
    insert into tropas (nombre, grado, categoria, activo) values (v_nombre, p_grado, categoria_de_grado(p_grado), true) returning id into v_id;
  elsif p_accion in ('asignar', 'agregar') then
    if v_id is null or not (exists (select 1 from miembros where id = v_id) or exists (select 1 from tropas where id = v_id)) then
      raise exception 'No existe esa persona.';
    end if;
  end if;

  if p_accion <> 'rechazar' then
    for p in select distinct anio, mes from bu_pendientes where id = any(p_ids) order by anio, mes loop
      perform bu_agregar_plantel(v_id, p.anio, p.mes);
    end loop;
    if p_accion in ('agregar', 'crear') then   -- también en los meses siguientes que ya tienen su propia lista
      for p in select distinct r.anio, r.mes from registros r
                where r.categoria = 'bu' and r.columna = '_plantel' and r.valor is not null
                  and r.anio * 100 + r.mes > (select min(anio * 100 + mes) from bu_pendientes where id = any(p_ids)) loop
        perform bu_agregar_plantel(v_id, p.anio, p.mes);
      end loop;
    end if;
    for p in select * from bu_pendientes where id = any(p_ids) order by id loop
      v_ef := jsonb_build_array(jsonb_build_object('categoria', 'bu', 'anio', p.anio, 'mes', p.mes, 'periodo', '',
                                                   'miembro_id', v_id, 'columna', p.columna));
      perform aplicar_efectos(v_ef, 1);
      perform set_config('bd21.sistema', '1', true);
      update ascensos_revisiones set efectos_bu = coalesce(efectos_bu, '[]') || v_ef where id = p.revision_id;
      perform set_config('bd21.sistema', '', true);
    end loop;
  end if;

  update bu_pendientes set estado = case when p_accion = 'rechazar' then 'descartado' else 'asignado' end,
         miembro_id = case when p_accion = 'rechazar' then null else v_id end, resuelto_por = auth.uid(), resuelto_en = now()
   where id = any(p_ids);
  return v_id;
end $$;
revoke all on function public.resolver_peticion_bu(bigint[], text, bigint, text, text) from public, anon;
grant execute on function public.resolver_peticion_bu(bigint[], text, bigint, text, text) to authenticated;

drop function if exists public.resolver_pendiente_bu(bigint, bigint);   -- la reemplaza resolver_peticion_bu
