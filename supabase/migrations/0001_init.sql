-- ============================================================================
-- Vitrine — initial schema
-- Run this in the Supabase SQL Editor (or `supabase db push`) once per project.
-- Creates tables, the storage bucket, RLS policies, and signup/updated_at
-- triggers. Safe to re-run: guarded with IF NOT EXISTS / ON CONFLICT.
-- ============================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  email       text,
  shop_name   text,
  created_at  timestamptz not null default now()
);

create table if not exists public.products (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references auth.users (id) on delete cascade,
  slug             text not null unique,
  title            text not null,
  price            text not null,
  currency         text not null default 'EUR',
  raw_description  text,
  ai_description   text,
  category         text,
  materials        text,
  size             text,
  availability     text default 'in_stock',
  production_time  text,
  delivery_details text,
  contact_method   text not null default 'instagram',
  contact_url      text not null default '',
  shop_name        text,
  tone             text default 'warm',
  reasons          jsonb not null default '[]'::jsonb,
  perfect_for      text,
  faq              jsonb not null default '[]'::jsonb,
  cta_text         text,
  status           text not null default 'published',
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create index if not exists products_user_id_idx on public.products (user_id);
create index if not exists products_slug_idx on public.products (slug);

create table if not exists public.product_images (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid not null references public.products (id) on delete cascade,
  url         text not null,
  sort_order  int not null default 0,
  created_at  timestamptz not null default now()
);

create index if not exists product_images_product_id_idx
  on public.product_images (product_id);

-- ---------------------------------------------------------------------------
-- Triggers: create a profile on signup, keep products.updated_at fresh
-- ---------------------------------------------------------------------------

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

alter table public.profiles       enable row level security;
alter table public.products        enable row level security;
alter table public.product_images  enable row level security;

-- profiles: each user manages only their own row
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- products: anyone can read published products; owners can do everything
drop policy if exists "products_select_published_or_own" on public.products;
create policy "products_select_published_or_own"
  on public.products for select
  using (status = 'published' or auth.uid() = user_id);

drop policy if exists "products_insert_own" on public.products;
create policy "products_insert_own"
  on public.products for insert
  with check (auth.uid() = user_id);

drop policy if exists "products_update_own" on public.products;
create policy "products_update_own"
  on public.products for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "products_delete_own" on public.products;
create policy "products_delete_own"
  on public.products for delete
  using (auth.uid() = user_id);

-- product_images: readable when the parent product is public or owned;
-- writable only by the product owner
drop policy if exists "product_images_select_public_or_own" on public.product_images;
create policy "product_images_select_public_or_own"
  on public.product_images for select
  using (
    exists (
      select 1 from public.products p
      where p.id = product_images.product_id
        and (p.status = 'published' or p.user_id = auth.uid())
    )
  );

drop policy if exists "product_images_insert_own" on public.product_images;
create policy "product_images_insert_own"
  on public.product_images for insert
  with check (
    exists (
      select 1 from public.products p
      where p.id = product_images.product_id and p.user_id = auth.uid()
    )
  );

drop policy if exists "product_images_update_own" on public.product_images;
create policy "product_images_update_own"
  on public.product_images for update
  using (
    exists (
      select 1 from public.products p
      where p.id = product_images.product_id and p.user_id = auth.uid()
    )
  );

drop policy if exists "product_images_delete_own" on public.product_images;
create policy "product_images_delete_own"
  on public.product_images for delete
  using (
    exists (
      select 1 from public.products p
      where p.id = product_images.product_id and p.user_id = auth.uid()
    )
  );

-- ---------------------------------------------------------------------------
-- Storage: public-read bucket, authenticated upload into own /<user_id>/ folder
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

drop policy if exists "product_images_public_read" on storage.objects;
create policy "product_images_public_read"
  on storage.objects for select
  using (bucket_id = 'product-images');

drop policy if exists "product_images_authenticated_insert" on storage.objects;
create policy "product_images_authenticated_insert"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'product-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "product_images_owner_update" on storage.objects;
create policy "product_images_owner_update"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'product-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "product_images_owner_delete" on storage.objects;
create policy "product_images_owner_delete"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'product-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
