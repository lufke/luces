-- Catálogo familiar de alimentos + relación desde las comidas de cada mascota.

create table if not exists public.alimentos (
    id uuid primary key default gen_random_uuid(),
    user_id uuid default auth.uid() references auth.users(id) on delete set null,
    nombre text not null,
    notas text,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    constraint alimentos_nombre_no_vacio check (btrim(nombre) <> '')
);

create unique index if not exists alimentos_nombre_unico_idx
    on public.alimentos (lower(btrim(nombre)));
create index if not exists alimentos_user_id_idx on public.alimentos (user_id);

drop trigger if exists alimentos_set_updated_at on public.alimentos;
create trigger alimentos_set_updated_at
before update on public.alimentos
for each row execute function public.set_updated_at();

alter table public.alimentos enable row level security;

drop policy if exists "alimentos_select_family" on public.alimentos;
create policy "alimentos_select_family" on public.alimentos
    for select to authenticated using (true);
drop policy if exists "alimentos_insert_family" on public.alimentos;
create policy "alimentos_insert_family" on public.alimentos
    for insert to authenticated with check (true);
drop policy if exists "alimentos_update_family" on public.alimentos;
create policy "alimentos_update_family" on public.alimentos
    for update to authenticated using (true) with check (true);
drop policy if exists "alimentos_delete_family" on public.alimentos;
create policy "alimentos_delete_family" on public.alimentos
    for delete to authenticated using (true);

-- Pasar los nombres existentes al catálogo.
insert into public.alimentos (nombre)
select distinct on (lower(btrim(nombre))) btrim(nombre)
from public.mascota_comidas
where btrim(coalesce(nombre, '')) <> ''
order by lower(btrim(nombre)), btrim(nombre);

alter table public.mascota_comidas add column if not exists alimento_id uuid;

update public.mascota_comidas c
set alimento_id = a.id
from public.alimentos a
where c.alimento_id is null
  and lower(btrim(c.nombre)) = lower(btrim(a.nombre));

alter table public.mascota_comidas alter column alimento_id set not null;

alter table public.mascota_comidas drop constraint if exists mascota_comidas_alimento_id_fkey;
alter table public.mascota_comidas
    add constraint mascota_comidas_alimento_id_fkey
    foreign key (alimento_id) references public.alimentos(id) on delete cascade;

alter table public.mascota_comidas drop column if exists nombre;

create index if not exists mascota_comidas_alimento_id_idx on public.mascota_comidas (alimento_id);
create unique index if not exists mascota_comidas_mascota_alimento_idx
    on public.mascota_comidas (mascota_id, alimento_id);
