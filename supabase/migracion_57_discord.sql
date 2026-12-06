-- Migración 57: la cuenta se confirma con Discord.
-- * Cuentas nuevas: se crean entrando con Discord (sin mail).
-- * Cuentas viejas (con mail): tienen que vincular su Discord para seguir usando el panel.
--   Recién cuando el Discord quedó vinculado se borra el mail y la contraseña (nunca antes, para no perder la cuenta).
-- * El Administrador Web ve el Discord verificado (ID, usuario, nombre y foto) al aprobar.

alter table public.perfiles
  add column if not exists discord_id text,
  add column if not exists discord_usuario text,
  add column if not exists discord_nombre text,
  add column if not exists discord_avatar text,
  add column if not exists discord_vinculado_en timestamptz;
create unique index if not exists perfiles_discord_id_unico on public.perfiles (discord_id) where discord_id is not null;

-- Toma el Discord vinculado a la cuenta (lo que guardó Supabase al autorizar en Discord, no lo que escribe el usuario)
-- y recién ahí borra el mail y la contraseña.
create or replace function public.vincular_discord() returns public.perfiles
language plpgsql security definer set search_path = public, auth as $$
declare i auth.identities; v perfiles; v_usuario text;
begin
  if auth.uid() is null then raise exception 'No hay sesión iniciada.'; end if;
  select * into i from auth.identities where user_id = auth.uid() and provider = 'discord' order by created_at desc limit 1;
  if not found then raise exception 'Todavía no vinculaste tu Discord.'; end if;
  v_usuario := coalesce(nullif(i.identity_data->>'full_name', ''), split_part(i.identity_data->>'name', '#', 1));
  if exists (select 1 from perfiles where discord_id = i.provider_id and id <> auth.uid()) then
    raise exception 'Ese Discord ya está vinculado a otra cuenta del panel.';
  end if;
  update perfiles set
    discord_id = i.provider_id,
    discord_usuario = v_usuario,
    discord_nombre = nullif(coalesce(i.identity_data->'custom_claims'->>'global_name', ''), ''),
    discord_avatar = nullif(coalesce(i.identity_data->>'avatar_url', i.identity_data->>'picture', ''), ''),
    discord_vinculado_en = coalesce(discord_vinculado_en, now()),
    decl_discord = coalesce(v_usuario, decl_discord),
    email = null
  where id = auth.uid() returning * into v;
  -- Con el Discord ya vinculado, el mail y la contraseña dejan de hacer falta
  delete from auth.identities where user_id = auth.uid() and provider = 'email';
  update auth.users set email = null, encrypted_password = null, email_confirmed_at = null where id = auth.uid();
  return v;
end $$;
revoke all on function public.vincular_discord() from public, anon;
grant execute on function public.vincular_discord() to authenticated;

-- Perfil nuevo: las cuentas creadas con Discord no guardan mail
create or replace function public.crear_perfil() returns trigger
language plpgsql security definer set search_path = public as $$
declare v_primera boolean := not exists (select 1 from perfiles);
        v_discord boolean := coalesce(new.raw_app_meta_data->>'provider', '') = 'discord';
begin
  insert into perfiles (id, nombre, email, rango, estado)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data->>'nombre', ''), nullif(new.raw_user_meta_data->'custom_claims'->>'global_name', ''),
             nullif(new.raw_user_meta_data->>'full_name', ''), split_part(new.email, '@', 1)),
    case when v_discord then null else new.email end,
    case when v_primera then 8 else 0 end,
    case when v_primera then 'aprobada' else 'datos' end
  );
  return new;
end $$;

-- Los datos para pedir acceso se mandan recién con el Discord vinculado; el Discord sale del vinculado, no de lo escrito
create or replace function public.completar_datos_cuenta(p_grado text, p_clon text, p_jedi text, p_discord text default null)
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
  update perfiles set decl_grado = trim(p_grado), decl_clon = trim(p_clon), decl_jedi = nullif(trim(p_jedi), ''),
                      decl_discord = coalesce(v.discord_usuario, v.decl_discord), estado = 'pendiente'
   where id = auth.uid() returning * into v;
  return v;
end $$;
