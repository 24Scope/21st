-- =====================================================================
-- Migración 63: hardening de seguridad
-- 1) Un Comandante ya no puede cambiarse el rango a sí mismo ni tocar rangos de Comandante
--    editando "miembros" directo por la API (antes podía ponerse MRL y subir solo a Mariscal).
--    La categoría siempre sale del rango (no se puede marcar a alguien como "comandantes" a mano).
-- 2) aplicar_bu_revision: solo Oficialidad (rango web 4+), igual que verificar una revisión.
-- 3) Sin sesión (anon) no se puede ejecutar ninguna función; las funciones de trigger no se
--    pueden llamar por /rpc; las tablas no tienen TRUNCATE/TRIGGER/REFERENCES para la API.
-- 4) search_path fijo en las funciones que no lo tenían.
-- =====================================================================

-- 1) Reglas de rango también para la edición directa de miembros
create or replace function public.proteger_grado()
returns trigger language plpgsql security invoker set search_path = public as $$
begin
  -- sistema (sin sesión), Administrador Web o funciones internas: sin restricciones
  if auth.uid() is null or public.es_admin() then return new; end if;
  new.categoria := coalesce(public.categoria_de_grado(new.grado), new.categoria);
  if tg_op = 'UPDATE'
     and upper(regexp_replace(coalesce(new.grado, ''), '\s', '', 'g')) = upper(regexp_replace(coalesce(old.grado, ''), '\s', '', 'g')) then
    return new;
  end if;
  if tg_op = 'UPDATE' and old.id = public.mi_miembro_id() then
    raise exception 'No podés cambiarte el rango a vos mismo.';
  end if;
  if public.mi_rango() < 7 and (public.categoria_de_grado(new.grado) = 'comandantes'
      or (tg_op = 'UPDATE' and public.categoria_de_grado(old.grado) = 'comandantes')) then
    raise exception 'El rango de Comandante en adelante solo lo puede cambiar un Mariscal.';
  end if;
  return new;
end $$;

drop trigger if exists proteger_grado on public.miembros;
create trigger proteger_grado before insert or update on public.miembros
  for each row execute function public.proteger_grado();

-- 2) aplicar_bu_revision: además de cuenta aprobada, rango web 4+
do $$
declare d text := pg_get_functiondef('public.aplicar_bu_revision(bigint, jsonb, jsonb)'::regprocedure);
begin
  if position('mi_rango() < 4' in d) = 0 then
    d := replace(d, 'if not cuenta_aprobada() then raise exception',
                    'if not cuenta_aprobada() or mi_rango() < 4 then raise exception');
    execute d;
  end if;
end $$;

-- 3a) Funciones: nada para anon / PUBLIC; las de la app quedan para authenticated
do $$
declare f record;
begin
  for f in select p.oid::regprocedure sig, p.prorettype = 'trigger'::regtype trg,
                  has_function_privilege('authenticated', p.oid, 'EXECUTE') auth
             from pg_proc p where p.pronamespace = 'public'::regnamespace loop
    execute format('revoke execute on function %s from public, anon', f.sig);
    if f.trg then
      execute format('revoke execute on function %s from authenticated', f.sig);
    elsif f.auth then
      execute format('grant execute on function %s to authenticated', f.sig);
    end if;
    execute format('grant execute on function %s to service_role', f.sig);
  end loop;
end $$;
alter default privileges in schema public revoke execute on functions from public, anon;

-- 3b) Tablas: la API no necesita TRUNCATE / TRIGGER / REFERENCES
do $$
declare t record;
begin
  for t in select c.oid::regclass tab from pg_class c
            where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p') loop
    execute format('revoke truncate, trigger, references on %s from anon, authenticated', t.tab);
  end loop;
end $$;
alter default privileges in schema public revoke truncate, trigger, references on tables from anon, authenticated;

-- 4) search_path fijo
do $$
declare f record;
begin
  for f in select p.oid::regprocedure sig from pg_proc p
            where p.pronamespace = 'public'::regnamespace
              and not exists (select 1 from unnest(coalesce(p.proconfig, '{}')) c where c like 'search_path=%') loop
    execute format('alter function %s set search_path = public', f.sig);
  end loop;
end $$;
