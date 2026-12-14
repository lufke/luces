-- Mascotas: extender tabla existente + vacunas + salud, todo con RLS por dueño
alter table public.mascotas
    add column if not exists user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
    add column if not exists raza text,
    add column if not exists fecha_nacimiento date,
    add column if not exists comida_tipo text,
    add column if not exists comida_gramos_dia numeric(8,2),
    add column if not exists notas text,
    add column if not exists updated_at timestamptz not null default now();

alter table public.mascotas
    add constraint mascotas_peso_positivo check (peso is null or peso >= 0),
    add constraint mascotas_comida_gramos_positivo check (comida_gramos_dia is null or comida_gramos_dia >= 0);

create index if not exists mascotas_user_id_idx on public.mascotas (user_id);
create index if not exists mascotas_nombre_idx on public.mascotas (lower(nombre));

drop trigger if exists mascotas_set_updated_at on public.mascotas;
create trigger mascotas_set_updated_at
before update on public.mascotas
for each row execute function public.set_updated_at();

create table if not exists public.mascota_vacunas (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
    mascota_id bigint not null references public.mascotas(id) on delete cascade,
    nombre text not null,
    fecha date,
    proxima_dosis date,
    notas text,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    constraint mascota_vacunas_nombre_no_vacio check (btrim(nombre) <> '')
);

create table if not exists public.mascota_salud (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
    mascota_id bigint not null references public.mascotas(id) on delete cascade,
    tipo text,
    descripcion text not null,
    fecha date,
    tratamiento text,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    constraint mascota_salud_descripcion_no_vacia check (btrim(descripcion) <> '')
);

create index if not exists mascota_vacunas_user_id_idx on public.mascota_vacunas (user_id);
create index if not exists mascota_vacunas_mascota_id_idx on public.mascota_vacunas (mascota_id);
create index if not exists mascota_vacunas_proxima_dosis_idx on public.mascota_vacunas (proxima_dosis);
create index if not exists mascota_salud_user_id_idx on public.mascota_salud (user_id);
create index if not exists mascota_salud_mascota_id_idx on public.mascota_salud (mascota_id);
create index if not exists mascota_salud_fecha_idx on public.mascota_salud (fecha);

drop trigger if exists mascota_vacunas_set_updated_at on public.mascota_vacunas;
create trigger mascota_vacunas_set_updated_at
before update on public.mascota_vacunas
for each row execute function public.set_updated_at();

drop trigger if exists mascota_salud_set_updated_at on public.mascota_salud;
create trigger mascota_salud_set_updated_at
before update on public.mascota_salud
for each row execute function public.set_updated_at();

alter table public.mascotas enable row level security;
alter table public.mascota_vacunas enable row level security;
alter table public.mascota_salud enable row level security;

drop policy if exists "mascotas_select_owner" on public.mascotas;
create policy "mascotas_select_owner" on public.mascotas
    for select to authenticated using (auth.uid() = user_id);

drop policy if exists "mascotas_insert_owner" on public.mascotas;
create policy "mascotas_insert_owner" on public.mascotas
    for insert to authenticated with check (auth.uid() = user_id);

drop policy if exists "mascotas_update_owner" on public.mascotas;
create policy "mascotas_update_owner" on public.mascotas
    for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "mascotas_delete_owner" on public.mascotas;
create policy "mascotas_delete_owner" on public.mascotas
    for delete to authenticated using (auth.uid() = user_id);

drop policy if exists "mascota_vacunas_select_owner" on public.mascota_vacunas;
create policy "mascota_vacunas_select_owner" on public.mascota_vacunas
    for select to authenticated using (auth.uid() = user_id);

drop policy if exists "mascota_vacunas_insert_owner" on public.mascota_vacunas;
create policy "mascota_vacunas_insert_owner" on public.mascota_vacunas
    for insert to authenticated with check (auth.uid() = user_id);

drop policy if exists "mascota_vacunas_update_owner" on public.mascota_vacunas;
create policy "mascota_vacunas_update_owner" on public.mascota_vacunas
    for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "mascota_vacunas_delete_owner" on public.mascota_vacunas;
create policy "mascota_vacunas_delete_owner" on public.mascota_vacunas
    for delete to authenticated using (auth.uid() = user_id);

drop policy if exists "mascota_salud_select_owner" on public.mascota_salud;
create policy "mascota_salud_select_owner" on public.mascota_salud
    for select to authenticated using (auth.uid() = user_id);

drop policy if exists "mascota_salud_insert_owner" on public.mascota_salud;
create policy "mascota_salud_insert_owner" on public.mascota_salud
    for insert to authenticated with check (auth.uid() = user_id);

drop policy if exists "mascota_salud_update_owner" on public.mascota_salud;
create policy "mascota_salud_update_owner" on public.mascota_salud
    for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "mascota_salud_delete_owner" on public.mascota_salud;
create policy "mascota_salud_delete_owner" on public.mascota_salud
    for delete to authenticated using (auth.uid() = user_id);
