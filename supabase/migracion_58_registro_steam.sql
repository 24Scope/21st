-- Migración 58: al registrarse (después de vincular Discord) también se declara el Steam ID.
-- Se acepta STEAM_X:Y:Z o el SteamID64 (7656119…); al aprobar se completan los dos en el miembro si estaban vacíos.

alter table public.perfiles add column if not exists decl_steam text;

-- STEAM_X:Y:Z o SteamID64 -> SteamID64 (null si no es válido)
create or replace function public.steam_a64(p text) returns text language plpgsql immutable as $$
declare m text[]; t text := trim(coalesce(p, ''));
begin
  m := regexp_match(t, '^STEAM_[0-5]:([01]):([0-9]{1,10})$', 'i');
  if m is not null then return (76561197960265728::numeric + m[2]::numeric * 2 + m[1]::numeric)::text; end if;
  if t ~ '^7656119[0-9]{10}$' then return t; end if;
  return null;
end $$;
-- SteamID64 -> STEAM_0:X:Y
create or replace function public.steam_desde64(p text) returns text language plpgsql immutable as $$
declare v numeric;
begin
  if p is null or p !~ '^7656119[0-9]{10}$' then return null; end if;
  v := p::numeric - 76561197960265728;
  return 'STEAM_0:' || (v % 2)::text || ':' || floor(v / 2)::text;
end $$;

drop function if exists public.completar_datos_cuenta(text, text, text, text);
create or replace function public.completar_datos_cuenta(p_grado text, p_clon text, p_jedi text, p_steam text)
returns public.perfiles
language plpgsql security definer set search_path = public as $$
declare v perfiles;
begin
  select * into v from perfiles where id = auth.uid() for update;
  if not found then raise exception 'No hay sesión iniciada.'; end if;
  if v.discord_id is null then raise exception 'Primero vinculá tu Discord.'; end if;
  if v.estado not in ('datos', 'pendiente') then raise exception 'Tu cuenta ya fue revisada por un administrador.'; end if;
  if coalesce(trim(p_grado), '') = '' then raise exception 'Elegí tu rango in-game.'; end if;
  if length(trim(coalesce(p_clon, ''))) not between 2 and 60 then raise exception 'Escribí tu nombre de clon (2 a 60 caracteres).'; end if;
  if length(trim(coalesce(p_jedi, ''))) > 60 then raise exception 'El nombre Jedi es demasiado largo.'; end if;
  if steam_a64(p_steam) is null then raise exception 'El Steam ID no es válido. Poné el STEAM_0:X:XXXXX o el SteamID64 (7656119…).'; end if;
  update perfiles set decl_grado = trim(p_grado), decl_clon = trim(p_clon), decl_jedi = nullif(trim(p_jedi), ''),
                      decl_steam = upper(trim(p_steam)),
                      decl_discord = coalesce(v.discord_usuario, v.decl_discord), estado = 'pendiente'
   where id = auth.uid() returning * into v;
  return v;
end $$;
revoke all on function public.completar_datos_cuenta(text, text, text, text) from public, anon;
grant execute on function public.completar_datos_cuenta(text, text, text, text) to authenticated;

-- Al aprobar, el Steam declarado se guarda en el miembro (si no tenía)
create or replace function public.aprobar_cuenta(p_perfil uuid, p_miembro bigint, p_grado text, p_elite text)
returns perfiles language plpgsql security definer set search_path = public as $$
declare v perfiles; v_id bigint; v_grado text := upper(trim(coalesce(p_grado, ''))); v_elite text := coalesce(nullif(trim(p_elite), ''), '');
        v_s64 text; v_sid text;
begin
  if not es_admin() then raise exception 'No tenés permiso para hacer esto.'; end if;
  select * into v from perfiles where id = p_perfil for update;
  if not found then raise exception 'No existe esa cuenta.'; end if;
  if v.estado <> 'pendiente' then raise exception 'Esa cuenta no está pendiente de aprobación.'; end if;
  if categoria_de_grado(v_grado) is null then raise exception 'Elegí el rango en la legión.'; end if;
  if v_elite <> '' and not es_elite(v_elite) then raise exception 'Élite no válida.'; end if;
  v_s64 := steam_a64(v.decl_steam); v_sid := steam_desde64(v_s64);

  if p_miembro is null then
    if coalesce(trim(v.decl_clon), '') = '' then raise exception 'La cuenta no declaró su nombre de clon.'; end if;
    insert into miembros (nombre, grado, categoria, nombre_jedi, discord_id, elite, activo)
    values (trim(v.decl_clon), v_grado, categoria_de_grado(v_grado), coalesce(v.decl_jedi, ''), coalesce(v.decl_discord, ''), v_elite, true)
    returning id into v_id;
  elsif exists (select 1 from tropas where id = p_miembro) then
    insert into miembros overriding system value select * from tropas where id = p_miembro;
    delete from tropas where id = p_miembro;
    v_id := p_miembro;
  elsif exists (select 1 from miembros where id = p_miembro) then
    v_id := p_miembro;
  else
    raise exception 'No existe ese miembro.';
  end if;

  if exists (select 1 from perfiles where miembro_id = v_id and id <> p_perfil) then
    raise exception 'Ese miembro ya está vinculado a otra cuenta.';
  end if;

  update miembros set grado = v_grado, categoria = categoria_de_grado(v_grado), activo = true,
         elite = case when v_elite <> '' then v_elite else elite end,
         discord_id  = case when coalesce(discord_id, '') = ''  then coalesce(v.decl_discord, '') else discord_id end,
         nombre_jedi = case when coalesce(nombre_jedi, '') = '' then coalesce(v.decl_jedi, '')    else nombre_jedi end,
         steam_id    = case when coalesce(steam_id, '') = ''    then coalesce(v_sid, '')          else steam_id end,
         steam_id64  = case when coalesce(steam_id64, '') = ''  then coalesce(v_s64, '')          else steam_id64 end
   where id = v_id;
  if not exists (select 1 from miembros where id = v_id and es_de_legion(grado, elite)) then
    raise exception 'Solo se aprueban cuentas de élites o de Sargento para arriba.';
  end if;

  update perfiles set estado = 'aprobada', miembro_id = v_id, rango = 1, aprobado_por = auth.uid(), aprobado_en = now()
   where id = p_perfil returning * into v;
  return v;
end $$;
revoke all on function public.aprobar_cuenta(uuid, bigint, text, text) from public, anon;
grant execute on function public.aprobar_cuenta(uuid, bigint, text, text) to authenticated;
