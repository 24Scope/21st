-- Migración 61: inactividad de mínimo una semana (los avisos viejos más cortos se respetan)
alter table inactividades add constraint inactividades_minimo_semana check (hasta - desde >= 6) not valid;
