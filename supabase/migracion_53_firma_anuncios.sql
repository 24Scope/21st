-- Migración 53: un anuncio se firma como "Comandancia 21st" o como quien lo publica (con su retrato, nombre y rango).
-- autor_miembro = miembro que firma (null = Comandancia). Lo pone la base según la cuenta que guarda.

alter table public.anuncios
  add column if not exists autor_miembro bigint references public.miembros(id) on delete set null;

create or replace function public.anuncio_autor() returns trigger
language plpgsql security definer set search_path = public as $$
declare v_mid bigint; v_nombre text;
begin
  if tg_op = 'INSERT' then
    new.autor_perfil := auth.uid(); new.creado_en := now(); new.editado_en := null;
  else
    new.autor_perfil := old.autor_perfil; new.creado_en := old.creado_en; new.editado_en := now();
  end if;
  new.titulo := trim(new.titulo); new.etiqueta := upper(trim(new.etiqueta)); new.bajada := trim(new.bajada);
  if new.autor_miembro is null then
    new.autor_nombre := 'Comandancia 21st';
  elsif tg_op = 'UPDATE' and new.autor_miembro is not distinct from old.autor_miembro then
    new.autor_nombre := old.autor_nombre;   -- sigue firmado por la misma persona
  else
    -- Firma propia: siempre el miembro de la cuenta que guarda
    select p.miembro_id, trim(coalesce(m.grado, '') || ' ' || m.nombre) into v_mid, v_nombre
      from perfiles p join miembros m on m.id = p.miembro_id where p.id = auth.uid();
    if v_mid is null then raise exception 'Tu cuenta no está vinculada a un miembro: firmá como Comandancia 21st.'; end if;
    new.autor_miembro := v_mid; new.autor_nombre := v_nombre;
  end if;
  return new;
end $$;
