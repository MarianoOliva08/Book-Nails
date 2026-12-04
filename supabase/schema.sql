-- =============================================================================
-- Book Nails · Rossi Nails — Esquema de base de datos (Supabase)
-- -----------------------------------------------------------------------------
-- Pegar completo en Supabase → SQL Editor → Run.
-- Es idempotente: se puede ejecutar varias veces sin romper nada ni duplicar datos.
-- =============================================================================


-- -----------------------------------------------------------------------------
-- 1) TABLAS
-- -----------------------------------------------------------------------------

-- Colores del filtro (las 7 predeterminadas + las que agregue la administradora)
create table if not exists public.colors (
  slug        text primary key,
  label       text not null,
  hex         text not null default '#cccccc',
  sort_order  integer not null default 100,
  created_at  timestamptz not null default now(),
  constraint colors_slug_check check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  constraint colors_hex_check  check (hex ~ '^#[0-9a-fA-F]{6}$')
);

insert into public.colors (slug, label, hex, sort_order) values
  ('blancas', 'Blancas', '#f7f4f2', 1),
  ('moradas', 'Moradas', '#8e4fc4', 2),
  ('rosas',   'Rosas',   '#e85d88', 3),
  ('rojas',   'Rojas',   '#a3173a', 4),
  ('nude',    'Nude',    '#d9b49a', 5),
  ('oscuras', 'Oscuras', '#1f1f1f', 6),
  ('doradas', 'Doradas', '#d4af37', 7)
on conflict (slug) do nothing;

-- Fotos de la galería
create table if not exists public.photos (
  id          uuid primary key default gen_random_uuid(),
  title       text,
  notes       text,
  category    text not null,
  color       text not null,
  image_url   text not null,
  image_path  text not null,
  created_at  timestamptz not null default now(),
  constraint photos_category_check check (category in ('work', 'reference'))
);

comment on column public.photos.category   is 'work = Mis Trabajos · reference = Referencias';
comment on column public.photos.image_path is 'Ruta del archivo dentro del bucket gallery (para poder borrarlo)';

create index if not exists photos_created_at_idx on public.photos (created_at desc);

-- El color ahora apunta a la tabla colors (permite agregar colores nuevos).
-- Migración desde la versión anterior: se quita la lista fija y se agrega la FK.
alter table public.photos drop constraint if exists photos_color_check;

insert into public.colors (slug, label, hex)
select distinct p.color, initcap(p.color), '#cccccc'
from public.photos p
where not exists (select 1 from public.colors c where c.slug = p.color)
on conflict (slug) do nothing;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'photos_color_fkey') then
    alter table public.photos
      add constraint photos_color_fkey foreign key (color)
      references public.colors (slug) on update cascade on delete restrict;
  end if;
end;
$$;

create index if not exists photos_color_idx on public.photos (color);

-- Servicios / combos
create table if not exists public.services (
  id               uuid primary key default gen_random_uuid(),
  name             text not null,
  price            text,
  description      text,
  left_image_url   text,
  right_image_url  text,
  is_active        boolean not null default true,
  sort_order       integer not null default 0,
  created_at       timestamptz not null default now()
);

create index if not exists services_sort_idx on public.services (sort_order, created_at);

-- Configuración general (una sola fila, id = 1)
create table if not exists public.settings (
  id               integer primary key default 1,
  whatsapp_number  text not null default '',
  instagram_url    text default '',
  tiktok_url       text default '',
  show_prices      boolean not null default true,
  updated_at       timestamptz not null default now(),
  constraint single_row check (id = 1)
);

insert into public.settings (id, whatsapp_number, instagram_url, show_prices)
values (1, '', '', true)
on conflict (id) do nothing;

-- Mantener settings.updated_at al día automáticamente
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists settings_set_updated_at on public.settings;
create trigger settings_set_updated_at
  before update on public.settings
  for each row execute function public.set_updated_at();


-- -----------------------------------------------------------------------------
-- 2) PERMISOS BÁSICOS DE LA API (RLS decide después qué filas se ven/modifican)
-- -----------------------------------------------------------------------------

grant usage on schema public to anon, authenticated;
grant select on public.photos, public.services, public.settings, public.colors to anon, authenticated;
grant insert, update, delete on public.photos, public.services, public.settings, public.colors to authenticated;


-- -----------------------------------------------------------------------------
-- 3) ROW LEVEL SECURITY — tablas
--    Lectura: pública (anon + authenticated)
--    Escritura: solo usuarios autenticados (la administradora)
-- -----------------------------------------------------------------------------

alter table public.photos   enable row level security;
alter table public.services enable row level security;
alter table public.settings enable row level security;
alter table public.colors   enable row level security;

-- colors
drop policy if exists "colors_select_public" on public.colors;
drop policy if exists "colors_insert_auth"   on public.colors;
drop policy if exists "colors_update_auth"   on public.colors;
drop policy if exists "colors_delete_auth"   on public.colors;

create policy "colors_select_public" on public.colors
  for select to anon, authenticated using (true);
create policy "colors_insert_auth" on public.colors
  for insert to authenticated with check (true);
create policy "colors_update_auth" on public.colors
  for update to authenticated using (true) with check (true);
create policy "colors_delete_auth" on public.colors
  for delete to authenticated using (true);

-- photos
drop policy if exists "photos_select_public" on public.photos;
drop policy if exists "photos_insert_auth"   on public.photos;
drop policy if exists "photos_update_auth"   on public.photos;
drop policy if exists "photos_delete_auth"   on public.photos;

create policy "photos_select_public" on public.photos
  for select to anon, authenticated using (true);
create policy "photos_insert_auth" on public.photos
  for insert to authenticated with check (true);
create policy "photos_update_auth" on public.photos
  for update to authenticated using (true) with check (true);
create policy "photos_delete_auth" on public.photos
  for delete to authenticated using (true);

-- services
drop policy if exists "services_select_public" on public.services;
drop policy if exists "services_insert_auth"   on public.services;
drop policy if exists "services_update_auth"   on public.services;
drop policy if exists "services_delete_auth"   on public.services;

create policy "services_select_public" on public.services
  for select to anon, authenticated using (true);
create policy "services_insert_auth" on public.services
  for insert to authenticated with check (true);
create policy "services_update_auth" on public.services
  for update to authenticated using (true) with check (true);
create policy "services_delete_auth" on public.services
  for delete to authenticated using (true);

-- settings
drop policy if exists "settings_select_public" on public.settings;
drop policy if exists "settings_insert_auth"   on public.settings;
drop policy if exists "settings_update_auth"   on public.settings;
drop policy if exists "settings_delete_auth"   on public.settings;

create policy "settings_select_public" on public.settings
  for select to anon, authenticated using (true);
create policy "settings_insert_auth" on public.settings
  for insert to authenticated with check (true);
create policy "settings_update_auth" on public.settings
  for update to authenticated using (true) with check (true);
create policy "settings_delete_auth" on public.settings
  for delete to authenticated using (true);


-- -----------------------------------------------------------------------------
-- 4) STORAGE — bucket público "gallery"
--    Máx. 10 MB por archivo, solo imágenes.
-- -----------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'gallery',
  'gallery',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'image/gif']
)
on conflict (id) do update
  set public             = excluded.public,
      file_size_limit    = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "gallery_select_public" on storage.objects;
drop policy if exists "gallery_insert_auth"   on storage.objects;
drop policy if exists "gallery_update_auth"   on storage.objects;
drop policy if exists "gallery_delete_auth"   on storage.objects;

create policy "gallery_select_public" on storage.objects
  for select to anon, authenticated using (bucket_id = 'gallery');
create policy "gallery_insert_auth" on storage.objects
  for insert to authenticated with check (bucket_id = 'gallery');
create policy "gallery_update_auth" on storage.objects
  for update to authenticated using (bucket_id = 'gallery') with check (bucket_id = 'gallery');
create policy "gallery_delete_auth" on storage.objects
  for delete to authenticated using (bucket_id = 'gallery');


-- -----------------------------------------------------------------------------
-- 5) (OPCIONAL) COMBOS INICIALES
--    Solo se insertan si la tabla services está vacía. Se editan desde /admin.
-- -----------------------------------------------------------------------------

insert into public.services (name, price, sort_order)
select v.name, v.price, v.sort_order
from (values
  ('Soft Gel + Semi en pies', '$20.000', 1),
  ('Kapping + Semi en pies',  '$18.000', 2)
) as v(name, price, sort_order)
where not exists (select 1 from public.services);
