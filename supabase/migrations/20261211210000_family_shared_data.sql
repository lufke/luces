-- App familiar: datos compartidos entre todos los usuarios autenticados.
-- user_id pasa a ser "creado por" (nullable, SET NULL al borrar el usuario).

alter table public.despensas alter column user_id drop not null;
alter table public.despensa_items alter column user_id drop not null;
alter table public.mascotas alter column user_id drop not null;
alter table public.mascota_vacunas alter column user_id drop not null;
alter table public.mascota_salud alter column user_id drop not null;

alter table public.despensas drop constraint if exists despensas_user_id_fkey;
alter table public.despensas add constraint despensas_user_id_fkey
    foreign key (user_id) references auth.users(id) on delete set null;

alter table public.despensa_items drop constraint if exists despensa_items_user_id_fkey;
alter table public.despensa_items add constraint despensa_items_user_id_fkey
    foreign key (user_id) references auth.users(id) on delete set null;

alter table public.mascotas drop constraint if exists mascotas_user_id_fkey;
alter table public.mascotas add constraint mascotas_user_id_fkey
    foreign key (user_id) references auth.users(id) on delete set null;

alter table public.mascota_vacunas drop constraint if exists mascota_vacunas_user_id_fkey;
alter table public.mascota_vacunas add constraint mascota_vacunas_user_id_fkey
    foreign key (user_id) references auth.users(id) on delete set null;

alter table public.mascota_salud drop constraint if exists mascota_salud_user_id_fkey;
alter table public.mascota_salud add constraint mascota_salud_user_id_fkey
    foreign key (user_id) references auth.users(id) on delete set null;

-- Despensas
drop policy if exists "despensas_select_owner" on public.despensas;
drop policy if exists "despensas_insert_owner" on public.despensas;
drop policy if exists "despensas_update_owner" on public.despensas;
drop policy if exists "despensas_delete_owner" on public.despensas;
create policy "despensas_select_family" on public.despensas
    for select to authenticated using (true);
create policy "despensas_insert_family" on public.despensas
    for insert to authenticated with check (true);
create policy "despensas_update_family" on public.despensas
    for update to authenticated using (true) with check (true);
create policy "despensas_delete_family" on public.despensas
    for delete to authenticated using (true);

drop policy if exists "despensa_items_select_owner" on public.despensa_items;
drop policy if exists "despensa_items_insert_owner" on public.despensa_items;
drop policy if exists "despensa_items_update_owner" on public.despensa_items;
drop policy if exists "despensa_items_delete_owner" on public.despensa_items;
create policy "despensa_items_select_family" on public.despensa_items
    for select to authenticated using (true);
create policy "despensa_items_insert_family" on public.despensa_items
    for insert to authenticated with check (true);
create policy "despensa_items_update_family" on public.despensa_items
    for update to authenticated using (true) with check (true);
create policy "despensa_items_delete_family" on public.despensa_items
    for delete to authenticated using (true);

-- Mascotas
drop policy if exists "mascotas_select_owner" on public.mascotas;
drop policy if exists "mascotas_insert_owner" on public.mascotas;
drop policy if exists "mascotas_update_owner" on public.mascotas;
drop policy if exists "mascotas_delete_owner" on public.mascotas;
create policy "mascotas_select_family" on public.mascotas
    for select to authenticated using (true);
create policy "mascotas_insert_family" on public.mascotas
    for insert to authenticated with check (true);
create policy "mascotas_update_family" on public.mascotas
    for update to authenticated using (true) with check (true);
create policy "mascotas_delete_family" on public.mascotas
    for delete to authenticated using (true);

drop policy if exists "mascota_vacunas_select_owner" on public.mascota_vacunas;
drop policy if exists "mascota_vacunas_insert_owner" on public.mascota_vacunas;
drop policy if exists "mascota_vacunas_update_owner" on public.mascota_vacunas;
drop policy if exists "mascota_vacunas_delete_owner" on public.mascota_vacunas;
create policy "mascota_vacunas_select_family" on public.mascota_vacunas
    for select to authenticated using (true);
create policy "mascota_vacunas_insert_family" on public.mascota_vacunas
    for insert to authenticated with check (true);
create policy "mascota_vacunas_update_family" on public.mascota_vacunas
    for update to authenticated using (true) with check (true);
create policy "mascota_vacunas_delete_family" on public.mascota_vacunas
    for delete to authenticated using (true);

drop policy if exists "mascota_salud_select_owner" on public.mascota_salud;
drop policy if exists "mascota_salud_insert_owner" on public.mascota_salud;
drop policy if exists "mascota_salud_update_owner" on public.mascota_salud;
drop policy if exists "mascota_salud_delete_owner" on public.mascota_salud;
create policy "mascota_salud_select_family" on public.mascota_salud
    for select to authenticated using (true);
create policy "mascota_salud_insert_family" on public.mascota_salud
    for insert to authenticated with check (true);
create policy "mascota_salud_update_family" on public.mascota_salud
    for update to authenticated using (true) with check (true);
create policy "mascota_salud_delete_family" on public.mascota_salud
    for delete to authenticated using (true);
