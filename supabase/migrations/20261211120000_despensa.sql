-- Despensa: despensas (varias) + despensa_items
create table if not exists public.despensas (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
    nombre text not null,
    ubicacion text,
    notas text,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    constraint despensas_nombre_no_vacio check (btrim(nombre) <> '')
);

create table if not exists public.despensa_items (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
    despensa_id uuid references public.despensas(id) on delete set null,
    nombre text not null,
    categoria text,
    cantidad numeric(12,3) not null default 1,
    unidad text not null default 'unidad',
    vence_en date,
    comprado_en date,
    costo_unitario numeric(12,2),
    comprado_en_lugar text,
    notas text,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    constraint despensa_items_nombre_no_vacio check (btrim(nombre) <> ''),
    constraint despensa_items_cantidad_positiva check (cantidad >= 0),
    constraint despensa_items_costo_positivo check (costo_unitario is null or costo_unitario >= 0),
    constraint despensa_items_unidad_no_vacia check (btrim(unidad) <> '')
);

create index if not exists despensas_user_id_idx on public.despensas (user_id);
create index if not exists despensas_nombre_idx on public.despensas (lower(nombre));
create index if not exists despensa_items_user_id_idx on public.despensa_items (user_id);
create index if not exists despensa_items_despensa_id_idx on public.despensa_items (despensa_id);
create index if not exists despensa_items_nombre_idx on public.despensa_items (lower(nombre));
create index if not exists despensa_items_vence_idx on public.despensa_items (vence_en);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
    new.updated_at = now();
    return new;
end;
$$;

drop trigger if exists despensas_set_updated_at on public.despensas;
create trigger despensas_set_updated_at
before update on public.despensas
for each row execute function public.set_updated_at();

drop trigger if exists despensa_items_set_updated_at on public.despensa_items;
create trigger despensa_items_set_updated_at
before update on public.despensa_items
for each row execute function public.set_updated_at();

alter table public.despensas enable row level security;
alter table public.despensa_items enable row level security;

drop policy if exists "despensas_select_owner" on public.despensas;
create policy "despensas_select_owner" on public.despensas
    for select to authenticated using (auth.uid() = user_id);

drop policy if exists "despensas_insert_owner" on public.despensas;
create policy "despensas_insert_owner" on public.despensas
    for insert to authenticated with check (auth.uid() = user_id);

drop policy if exists "despensas_update_owner" on public.despensas;
create policy "despensas_update_owner" on public.despensas
    for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "despensas_delete_owner" on public.despensas;
create policy "despensas_delete_owner" on public.despensas
    for delete to authenticated using (auth.uid() = user_id);

drop policy if exists "despensa_items_select_owner" on public.despensa_items;
create policy "despensa_items_select_owner" on public.despensa_items
    for select to authenticated using (auth.uid() = user_id);

drop policy if exists "despensa_items_insert_owner" on public.despensa_items;
create policy "despensa_items_insert_owner" on public.despensa_items
    for insert to authenticated with check (auth.uid() = user_id);

drop policy if exists "despensa_items_update_owner" on public.despensa_items;
create policy "despensa_items_update_owner" on public.despensa_items
    for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "despensa_items_delete_owner" on public.despensa_items;
create policy "despensa_items_delete_owner" on public.despensa_items
    for delete to authenticated using (auth.uid() = user_id);
