-- Supabase repair script for admin CRUD and image uploads.
-- Run this in the SQL Editor of the Supabase project.

create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

create or replace function public.handle_updated_at()
returns trigger
language plpgsql
security definer
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.is_admin()
returns boolean
language sql
security definer
as $$
  select exists (
    select 1
    from public.user_profiles up
    where up.id = auth.uid()
      and up.role = 'admin'
  ) or exists (
    select 1
    from auth.users au
    where au.id = auth.uid()
      and coalesce(au.raw_user_meta_data->>'role', '') = 'admin'
  );
$$;

create table if not exists public.user_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  email text,
  full_name text,
  role text default 'user' check (role in ('admin', 'user'))
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
as $$
begin
  insert into public.user_profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(nullif(new.raw_user_meta_data->>'role', ''), 'user')
  )
  on conflict (id) do update set
    email = excluded.email,
    full_name = excluded.full_name,
    role = coalesce(nullif(excluded.role, ''), public.user_profiles.role);

  return new;
end;
$$;

drop trigger if exists trg_on_auth_user_created on auth.users;
create trigger trg_on_auth_user_created
after insert or update of email, raw_user_meta_data on auth.users
for each row
execute function public.handle_new_user();

alter table public.user_profiles enable row level security;

drop policy if exists "user_profiles_self_read" on public.user_profiles;
create policy "user_profiles_self_read"
  on public.user_profiles for select
  to authenticated
  using (auth.uid() = id);

drop policy if exists "user_profiles_admin_read_all" on public.user_profiles;
create policy "user_profiles_admin_read_all"
  on public.user_profiles for select
  to authenticated
  using (public.is_admin());

drop policy if exists "user_profiles_admin_manage" on public.user_profiles;
create policy "user_profiles_admin_manage"
  on public.user_profiles for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

insert into public.user_profiles (id, email, full_name, role)
select au.id, au.email, coalesce(au.raw_user_meta_data->>'full_name', ''), 'user'
from auth.users au
on conflict (id) do nothing;

update public.user_profiles up
set role = 'admin'
from auth.users au
where up.id = au.id
  and coalesce(au.raw_user_meta_data->>'role', '') = 'admin';

create table if not exists public.site_settings (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  created_by uuid references auth.users(id) on delete set null,
  profile_photo text,
  artist_name text not null,
  bio text,
  instagram_url text,
  whatsapp_number text
);

create trigger trg_site_settings_updated_at
before update on public.site_settings
for each row
execute function public.handle_updated_at();

alter table public.site_settings enable row level security;
drop policy if exists "site_settings_public_read" on public.site_settings;
create policy "site_settings_public_read" on public.site_settings for select using (true);
drop policy if exists "site_settings_admin_crud" on public.site_settings;
create policy "site_settings_admin_crud" on public.site_settings for all to authenticated using (public.is_admin()) with check (public.is_admin());

create table if not exists public.portfolio_items (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  created_by uuid references auth.users(id) on delete set null,
  title text not null,
  description text,
  category text,
  image_url text,
  image_urls text[],
  featured boolean default false,
  "order" numeric default 0
);

create trigger trg_portfolio_items_updated_at
before update on public.portfolio_items
for each row
execute function public.handle_updated_at();

alter table public.portfolio_items enable row level security;
drop policy if exists "portfolio_items_public_read" on public.portfolio_items;
create policy "portfolio_items_public_read" on public.portfolio_items for select using (true);
drop policy if exists "portfolio_items_admin_crud" on public.portfolio_items;
create policy "portfolio_items_admin_crud" on public.portfolio_items for all to authenticated using (public.is_admin()) with check (public.is_admin());

create table if not exists public.available_arts (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  created_by uuid references auth.users(id) on delete set null,
  title text not null,
  description text,
  price numeric default 0,
  category text,
  image_url text,
  available boolean default true,
  featured boolean default false,
  "order" numeric default 0
);

create trigger trg_available_arts_updated_at
before update on public.available_arts
for each row
execute function public.handle_updated_at();

alter table public.available_arts enable row level security;
drop policy if exists "available_arts_public_read" on public.available_arts;
create policy "available_arts_public_read" on public.available_arts for select using (true);
drop policy if exists "available_arts_admin_crud" on public.available_arts;
create policy "available_arts_admin_crud" on public.available_arts for all to authenticated using (public.is_admin()) with check (public.is_admin());

create table if not exists public.shop_products (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  created_by uuid references auth.users(id) on delete set null,
  title text not null,
  description text,
  price numeric default 0,
  category text,
  image_url text,
  image_urls text[],
  available boolean default true,
  status text default 'disponivel',
  "order" numeric default 0
);

create trigger trg_shop_products_updated_at
before update on public.shop_products
for each row
execute function public.handle_updated_at();

alter table public.shop_products enable row level security;
drop policy if exists "shop_products_public_read" on public.shop_products;
create policy "shop_products_public_read" on public.shop_products for select using (true);
drop policy if exists "shop_products_admin_crud" on public.shop_products;
create policy "shop_products_admin_crud" on public.shop_products for all to authenticated using (public.is_admin()) with check (public.is_admin());

create table if not exists public.care_contents (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  created_by uuid references auth.users(id) on delete set null,
  title text not null,
  subtitle text,
  content text,
  section text,
  image_url text,
  "order" numeric default 0
);

create trigger trg_care_contents_updated_at
before update on public.care_contents
for each row
execute function public.handle_updated_at();

alter table public.care_contents enable row level security;
drop policy if exists "care_contents_public_read" on public.care_contents;
create policy "care_contents_public_read" on public.care_contents for select using (true);
drop policy if exists "care_contents_admin_crud" on public.care_contents;
create policy "care_contents_admin_crud" on public.care_contents for all to authenticated using (public.is_admin()) with check (public.is_admin());

create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  created_by uuid references auth.users(id) on delete set null,
  client_name text,
  text text,
  rating numeric default 5,
  service text,
  image_urls text[],
  audio_url text,
  published boolean default false,
  verified boolean default false
);

create trigger trg_testimonials_updated_at
before update on public.testimonials
for each row
execute function public.handle_updated_at();

alter table public.testimonials enable row level security;
drop policy if exists "testimonials_public_read" on public.testimonials;
create policy "testimonials_public_read" on public.testimonials for select using (true);
drop policy if exists "testimonials_admin_crud" on public.testimonials;
create policy "testimonials_admin_crud" on public.testimonials for all to authenticated using (public.is_admin()) with check (public.is_admin());

create table if not exists public.institution_pages (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  created_by uuid references auth.users(id) on delete set null,
  slug text not null unique,
  title text not null,
  content jsonb default '{}'::jsonb,
  cover_image text,
  published boolean default false
);

create trigger trg_institution_pages_updated_at
before update on public.institution_pages
for each row
execute function public.handle_updated_at();

alter table public.institution_pages enable row level security;
drop policy if exists "institution_pages_public_read" on public.institution_pages;
create policy "institution_pages_public_read" on public.institution_pages for select using (true);
drop policy if exists "institution_pages_admin_crud" on public.institution_pages;
create policy "institution_pages_admin_crud" on public.institution_pages for all to authenticated using (public.is_admin()) with check (public.is_admin());

create table if not exists public.link_items (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  created_by uuid references auth.users(id) on delete set null,
  title text not null,
  url text not null,
  image_url text,
  "order" numeric default 0
);

create trigger trg_link_items_updated_at
before update on public.link_items
for each row
execute function public.handle_updated_at();

alter table public.link_items enable row level security;
drop policy if exists "link_items_public_read" on public.link_items;
create policy "link_items_public_read" on public.link_items for select using (true);
drop policy if exists "link_items_admin_crud" on public.link_items;
create policy "link_items_admin_crud" on public.link_items for all to authenticated using (public.is_admin()) with check (public.is_admin());

create table if not exists public.anamneses (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  created_by uuid references auth.users(id) on delete set null,
  nome text,
  email text,
  telefone text,
  observacoes text,
  status text default 'pendente' check (status in ('pendente', 'revisada'))
);

create trigger trg_anamneses_updated_at
before update on public.anamneses
for each row
execute function public.handle_updated_at();

alter table public.anamneses enable row level security;
drop policy if exists "anamneses_public_insert" on public.anamneses;
create policy "anamneses_public_insert" on public.anamneses for insert with check (true);
drop policy if exists "anamneses_admin_manage" on public.anamneses;
create policy "anamneses_admin_manage" on public.anamneses for all to authenticated using (public.is_admin()) with check (public.is_admin());

insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

create policy "media_public_read"
  on storage.objects for select
  using (bucket_id = 'media');

drop policy if exists "media_admin_insert" on storage.objects;
create policy "media_admin_insert"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'media' and public.is_admin()
  );

drop policy if exists "media_admin_update" on storage.objects;
create policy "media_admin_update"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'media' and public.is_admin())
  with check (bucket_id = 'media' and public.is_admin());

drop policy if exists "media_admin_delete" on storage.objects;
create policy "media_admin_delete"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'media' and public.is_admin());
