-- Migración 59: suspensión de cuentas (solo Administrador Web) en lugar de "miembro inactivo",
-- y carga rápida de la BU (Act. check, Inactividad, Advertencias, Expulsión) para Oficiales en adelante.

-- 1) Suspensión: la decide el Administrador Web; la cuenta suspendida no ve ni toca nada del panel
alter table perfiles add column if not exists suspendida boolean not null default false;
alter table perfiles add column if not exists suspendida_en timestamptz;
alter table perfiles add column if not exists suspendida_por uuid;

-- cuenta_de_baja() la usan cuenta_aprobada() y mi_rango(): ahora significa "cuenta suspendida"
-- (ya no mira si el miembro está activo). El Administrador Web nunca queda suspendido.
create or replace function public.cuenta_de_baja() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select rango < 8 and suspendida from perfiles where id = auth.uid()), false);
$$;

create or replace function public.suspender_cuenta(p_perfil uuid, p_suspender boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.es_admin() then raise exception 'Solo el Administrador Web puede suspender cuentas.'; end if;
  if p_perfil = auth.uid() then raise exception 'No podés suspender tu propia cuenta.'; end if;
  if exists (select 1 from perfiles where id = p_perfil and rango >= 8) and p_suspender then
    raise exception 'No se puede suspender a un Administrador Web.';
  end if;
  update perfiles set suspendida = p_suspender,
    suspendida_en = case when p_suspender then now() end,
    suspendida_por = case when p_suspender then auth.uid() end
  where id = p_perfil;
  if not found then raise exception 'La cuenta no existe.'; end if;
end $$;
revoke all on function public.suspender_cuenta(uuid, boolean) from public, anon;
grant execute on function public.suspender_cuenta(uuid, boolean) to authenticated;

-- Nadie (salvo el admin, vía la función) puede cambiarse la suspensión a sí mismo
create or replace function public.proteger_suspension() returns trigger
language plpgsql as $$
begin
  if (new.suspendida is distinct from old.suspendida or new.suspendida_en is distinct from old.suspendida_en
      or new.suspendida_por is distinct from old.suspendida_por)
     and current_user not in ('postgres', 'supabase_admin', 'service_role')
     and not public.es_admin() then
    raise exception 'Solo el Administrador Web puede suspender o reactivar cuentas.';
  end if;
  return new;
end $$;
drop trigger if exists proteger_suspension on perfiles;
create trigger proteger_suspension before update on perfiles for each row execute function public.proteger_suspension();

-- 2) Ya no hay miembros inactivos: todos vuelven a figurar
update miembros set activo = true where activo = false;

-- 3) Planilla de la BU: los Oficiales en adelante cargan las celdas rápidas (no las bloqueadas)
create or replace function public.puede_editar_registro(p_categoria text, p_columna text, p_bloqueado boolean) returns boolean
language sql stable security definer set search_path = public as $$
  select public.es_admin()
    or (p_categoria = 'bu' and p_columna in ('act_check', 'inactividad', 'advertencias', 'expulsion')
        and not coalesce(p_bloqueado, false) and public.mi_rango() >= 4);
$$;

drop policy if exists insertar on registros;
drop policy if exists modificar on registros;
drop policy if exists borrar on registros;
create policy insertar on registros for insert with check (puede_editar_registro(categoria, columna, bloqueado));
create policy modificar on registros for update using (puede_editar_registro(categoria, columna, bloqueado))
  with check (puede_editar_registro(categoria, columna, bloqueado));
create policy borrar on registros for delete using (puede_editar_registro(categoria));
