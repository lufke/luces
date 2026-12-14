-- Sexo y estado de fallecimiento de las mascotas.

alter table public.mascotas
    add column if not exists sexo text,
    add column if not exists fallecido boolean not null default false;

alter table public.mascotas drop constraint if exists mascotas_sexo_valido;
alter table public.mascotas
    add constraint mascotas_sexo_valido
    check (sexo is null or sexo in ('macho', 'hembra'));

create index if not exists mascotas_fallecido_idx on public.mascotas (fallecido);
