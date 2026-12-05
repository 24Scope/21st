-- Migración 47: las planillas de actividad (BU, Élites, Suboficiales, Oficiales y Comandantes) solo las edita a mano
-- el Administrador Web (rango 8). Se siguen llenando solas con lo que se registra (registrar_actividad es security definer).
create or replace function public.puede_editar_registro(p_categoria text) returns boolean
language sql stable security definer set search_path = public as $$
  select public.es_admin();
$$;
