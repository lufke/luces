-- Cantidad de porciones diarias por alimento asignado a una mascota.
-- La porción (g) pasa a interpretarse como gramos por porción.

alter table public.mascota_comidas
    add column if not exists porciones_por_dia numeric(6,2) not null default 1;

alter table public.mascota_comidas drop constraint if exists mascota_comidas_porciones_positivas;
alter table public.mascota_comidas
    add constraint mascota_comidas_porciones_positivas
    check (porciones_por_dia > 0);
