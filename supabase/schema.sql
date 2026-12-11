-- Gulit-Marketplace Supabase Schema
-- Run this script in the Supabase SQL Editor (https://app.supabase.com)

create extension if not exists "pgcrypto";

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  price numeric not null check (price >= 0),
  category text not null,
  image_url text not null,
  description text default '',
  created_at timestamptz not null default now()
);

create index if not exists products_category_idx on public.products (category);
create index if not exists products_created_at_idx on public.products (created_at);

-- Enable Row Level Security
alter table public.products enable row level security;

-- Grant table privileges to Supabase API roles
grant usage on schema public to anon, authenticated, service_role;
grant select, insert on table public.products to anon, authenticated;
grant all on table public.products to service_role;

-- Allow anyone (anon & authenticated) to read products in the storefront
drop policy if exists "Public read access for products" on public.products;
create policy "Public read access for products"
  on public.products
  for select
  to public
  using (true);

-- Temporary policy for initial seeding / client uploads (tighten before production)
drop policy if exists "Allow insert for seeding and uploads" on public.products;
create policy "Allow insert for seeding and uploads"
  on public.products
  for insert
  to public
  with check (true);
