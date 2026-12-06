-- Migración 60: planilla de la BU por rango
-- Comandancia no lleva Act. check, Inactividad, Advertencias ni Expulsión.
-- Advertencias y Expulsión de Subteniente a Capitán Mayor: solo las ven y las cargan los Comandantes (y el Administrador Web).
create or replace function public.bu_celda_acceso(p_miembro bigint, p_columna text) returns text
language sql stable security definer set search_path = public as $$
  select case
    when p_columna not in ('act_check', 'inactividad', 'advertencias', 'expulsion') then 'libre'
    when c = 'comandantes' then 'oculto'
    when p_columna in ('advertencias', 'expulsion') and c = 'oficiales' and public.mi_rango() < 6 then 'oculto'
    else 'libre' end
  from (select (select categoria from miembros where id = p_miembro) as c) x;
$$;

create or replace function public.puede_editar_registro(p_categoria text, p_columna text, p_bloqueado boolean, p_miembro bigint) returns boolean
language sql stable security definer set search_path = public as $$
  select public.es_admin()
    or (p_categoria = 'bu' and p_columna in ('act_check', 'inactividad', 'advertencias', 'expulsion')
        and not coalesce(p_bloqueado, false) and public.mi_rango() >= 4
        and public.bu_celda_acceso(p_miembro, p_columna) = 'libre');
$$;

drop policy if exists insertar on registros;
drop policy if exists modificar on registros;
create policy insertar on registros for insert with check (puede_editar_registro(categoria, columna, bloqueado, miembro_id));
create policy modificar on registros for update using (puede_editar_registro(categoria, columna, bloqueado, miembro_id))
  with check (puede_editar_registro(categoria, columna, bloqueado, miembro_id));
drop function if exists public.puede_editar_registro(text, text, boolean);

drop policy if exists leer on registros;
create policy leer on registros for select using (
  (columna = '_plantel' or mi_rango() >= 4 or miembro_id = mi_miembro_id())
  and (categoria <> 'bu' or columna not in ('advertencias', 'expulsion') or es_admin()
       or bu_celda_acceso(miembro_id, columna) = 'libre'));
