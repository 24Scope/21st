-- Migración 66: con HCEU, Entrenamiento 21st, Capacitación élite, Entrenamiento BU y Rol de PJ solo piden el link de Discord
-- (no hace falta lugar, duración ni en qué consistió).


create or replace function public.limpiar_datos_actividad(p jsonb, p_tipo text)
returns jsonb language plpgsql set search_path = public as $$
declare v_res jsonb := public.limpiar_staff(coalesce(p, '{}'));
  v_lugar text := trim(regexp_replace(coalesce(p->>'lugar', ''), '\s+', ' ', 'g'));
  v_cons text := trim(coalesce(p->>'consistio', ''));
  v_obs text := trim(coalesce(p->>'observaciones', ''));
  v_vip text := trim(regexp_replace(coalesce(p->>'vip', ''), '\s+', ' ', 'g'));
  v_dur int;
begin
  if p_tipo = 'minirol' then return v_res; end if;
  -- Con HCEU, en entrenamientos y rol de PJ solo va el link de Discord: sin informe de la web
  if (v_res->>'hceu')::boolean and p_tipo in ('ent_21', 'ent_esp', 'ent_bu', 'rol_pj') then return v_res; end if;
  begin v_dur := (p->>'duracion')::int; exception when others then v_dur := null; end;
  if v_dur is null or v_dur not between 1 and 720 then raise exception 'Poné cuánto duró (en minutos).'; end if;
  if v_lugar = '' or length(v_lugar) > 80 then raise exception 'Poné el lugar.'; end if;
  if v_cons = '' or length(v_cons) > 2000 then raise exception 'Poné en qué consistió.'; end if;
  if length(v_obs) > 1000 then raise exception 'Las observaciones son demasiado largas.'; end if;
  if length(v_vip) > 120 then raise exception 'El ayudante VIP es demasiado largo.'; end if;
  v_res := v_res || jsonb_build_object('duracion', v_dur, 'lugar', v_lugar, 'consistio', v_cons);
  if p_tipo in ('ent_21', 'ent_bu', 'ent_esp') then
    v_res := v_res || case when v_vip <> '' then jsonb_build_object('vip', v_vip) else '{}' end
                   || case when v_obs <> '' then jsonb_build_object('observaciones', v_obs) else '{}' end;
  end if;
  return v_res;
end $$;
