-- Migración 56: la web se mudó a https://unity21st.github.io/panel/ (antes https://24scope.github.io/21st/).
-- Las fotos de anuncios guardadas en la web ahora se aceptan solo desde el link nuevo.

alter table public.anuncios drop constraint if exists anuncios_foto_check;
update public.anuncios set foto = replace(foto, 'https://24scope.github.io/21st/', 'https://unity21st.github.io/panel/') where foto like 'https://24scope.github.io/21st/%';
alter table public.anuncios add constraint anuncios_foto_check check (foto is null
  or foto ~ '^https://qshmdysaoulypgbeckcz\.supabase\.co/storage/v1/object/public/anuncios/[A-Za-z0-9_./-]{1,200}$'
  or foto ~ '^https://unity21st\.github\.io/panel/img/anuncios/[a-z0-9_-]{1,60}\.(webp|jpg|png)$');
