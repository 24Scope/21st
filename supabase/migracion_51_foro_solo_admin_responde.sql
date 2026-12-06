-- Migración 51: en Reporte de bugs solo el Administrador Web responde (comenta) los reportes.
drop policy if exists foro_com_crear on public.foro_comentarios;
create policy foro_com_crear on public.foro_comentarios for insert to authenticated
  with check (autor = (select auth.uid()) and (select public.es_admin()));
