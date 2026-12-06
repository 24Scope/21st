-- Migración 54: los anuncios pueden llevar una foto propia (subida desde la compu) y el texto pasa a ser HTML con formato.
-- Ya no hay anuncios fijados: el Inicio muestra primero el último publicado.
-- Las fotos van al bucket público "anuncios" (cualquiera las ve; solo Comandancia, rango 6 o más, las sube o borra).

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('anuncios', 'anuncios', true, 3145728, array['image/jpeg', 'image/webp', 'image/png'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists anuncios_fotos_subir on storage.objects;
drop policy if exists anuncios_fotos_cambiar on storage.objects;
drop policy if exists anuncios_fotos_borrar on storage.objects;
create policy anuncios_fotos_subir on storage.objects for insert to authenticated
  with check (bucket_id = 'anuncios' and (select public.mi_rango()) >= 6);
create policy anuncios_fotos_cambiar on storage.objects for update to authenticated
  using (bucket_id = 'anuncios' and (select public.mi_rango()) >= 6) with check (bucket_id = 'anuncios' and (select public.mi_rango()) >= 6);
create policy anuncios_fotos_borrar on storage.objects for delete to authenticated
  using (bucket_id = 'anuncios' and (select public.mi_rango()) >= 6);

-- foto: dirección pública de una imagen del bucket (null = se usa el fondo de color)
alter table public.anuncios add column if not exists foto text
  check (foto is null or foto ~ '^https://qshmdysaoulypgbeckcz\.supabase\.co/storage/v1/object/public/anuncios/[A-Za-z0-9_./-]{1,200}$');

-- El texto con formato (HTML) ocupa más que el texto plano
alter table public.anuncios drop constraint if exists anuncios_cuerpo_check;
alter table public.anuncios add constraint anuncios_cuerpo_check check (length(cuerpo) <= 40000);

update public.anuncios set fijado = false where fijado;
