-- Comidas por mascota: cada mascota (perro, gato, etc.) puede tener varios
-- alimentos, cada uno con su porción diaria en gramos.

create table if not exists public.mascota_comidas (
    id uuid primary key default gen_random_uuid(),
    user_id uuid default auth.uid() references auth.users(id) on delete set null,
    mascota_id bigint not null references public.mascotas(id) on delete cascade,
    nombre text not null,
    porcion_gramos numeric(8,2),
    notas text,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    constraint mascota_comidas_nombre_no_vacio check (btrim(nombre) <> ''),
    constraint mascota_comidas_porcion_positiva check (porcion_gramos is null or porcion_gramos >= 0)
);

create index if not exists mascota_comidas_user_id_idx on public.mascota_comidas (user_id);
create index if not exists mascota_comidas_mascota_id_idx on public.mascota_comidas (mascota_id);
create index if not exists mascota_comidas_nombre_idx on public.mascota_comidas (lower(nombre));

drop trigger if exists mascota_comidas_set_updated_at on public.mascota_comidas;
create trigger mascota_comidas_set_updated_at
before update on public.mascota_comidas
for each row execute function public.set_updated_at();

alter table public.mascota_comidas enable row level security;

drop policy if exists "mascota_comidas_select_family" on public.mascota_comidas;
create policy "mascota_comidas_select_family" on public.mascota_comidas
    for select to authenticated using (true);
drop policy if exists "mascota_comidas_insert_family" on public.mascota_comidas;
create policy "mascota_comidas_insert_family" on public.mascota_comidas
    for insert to authenticated with check (true);
drop policy if exists "mascota_comidas_update_family" on public.mascota_comidas;
create policy "mascota_comidas_update_family" on public.mascota_comidas
    for update to authenticated using (true) with check (true);
drop policy if exists "mascota_comidas_delete_family" on public.mascota_comidas;
create policy "mascota_comidas_delete_family" on public.mascota_comidas
    for delete to authenticated using (true);

-- Las comidas ya no viven en mascotas (no había datos que migrar).
alter table public.mascotas drop column if exists comida_tipo;
alter table public.mascotas drop column if exists comida_gramos_dia;
