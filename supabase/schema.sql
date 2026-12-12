create extension if not exists "pgcrypto";

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid references auth.users(id) on delete set null default auth.uid(),
  name text not null,
  price numeric not null check (price >= 0),
  stock int not null default 10 check (stock >= 0),
  category text not null,
  image_url text not null,
  description text default '',
  created_at timestamptz not null default now()
);

alter table public.products
  add column if not exists seller_id uuid references auth.users(id) on delete set null default auth.uid();

alter table public.products
  add column if not exists stock int not null default 10;

create or replace function public.decrement_product_stock(
  target_product_id uuid,
  qty int
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if qty is null or qty <= 0 then
    return;
  end if;

  update public.products
  set stock = greatest(0, coalesce(stock, 10) - qty)
  where id = target_product_id;
end;
$$;

grant execute on function public.decrement_product_stock(uuid, int) to authenticated;

create index if not exists products_category_idx on public.products (category);
create index if not exists products_created_at_idx on public.products (created_at);
create index if not exists products_seller_id_idx on public.products (seller_id);

-- Enable Row Level Security
alter table public.products enable row level security;

grant usage on schema public to anon, authenticated, service_role;
grant select, insert on table public.products to anon;
grant select, insert, update, delete on table public.products to authenticated;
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

drop policy if exists "Sellers can update their own products" on public.products;
create policy "Sellers can update their own products"
  on public.products
  for update
  to authenticated
  using (auth.uid() = seller_id)
  with check (auth.uid() = seller_id);

drop policy if exists "Sellers can delete their own products" on public.products;
create policy "Sellers can delete their own products"
  on public.products
  for delete
  to authenticated
  using (auth.uid() = seller_id);

-- PROFILES TABLE (Linked to Supabase Auth)

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  phone text,
  avatar_url text,
  is_seller boolean not null default false,
  role text not null default 'buyer',
  created_at timestamptz not null default now()
);

alter table public.profiles
  add column if not exists phone text;

alter table public.profiles
  add column if not exists avatar_url text;

alter table public.profiles enable row level security;

grant select, insert, update on table public.profiles to authenticated;
grant all on table public.profiles to service_role;

drop policy if exists "Users can view their own profile" on public.profiles;
create policy "Users can view their own profile"
  on public.profiles
  for select
  to authenticated
  using (auth.uid() = id);

drop policy if exists "Users can insert their own profile" on public.profiles;
create policy "Users can insert their own profile"
  on public.profiles
  for insert
  to authenticated
  with check (auth.uid() = id);

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
  on public.profiles
  for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Automatically create a profile row when a new user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  seller_flag boolean;
begin
  seller_flag := coalesce((new.raw_user_meta_data ->> 'is_seller')::boolean, false);

  insert into public.profiles (id, email, full_name, is_seller, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    seller_flag,
    case when seller_flag then 'seller' else 'buyer' end
  )
  on conflict (id) do update
  set
    email = excluded.email,
    full_name = excluded.full_name,
    is_seller = excluded.is_seller,
    role = excluded.role;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- SUPABASE STORAGE BUCKET (product-images)

insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do update set public = true;

-- Allow public read access to uploaded product images
drop policy if exists "Public read access for product-images" on storage.objects;
create policy "Public read access for product-images"
  on storage.objects
  for select
  to public
  using (bucket_id = 'product-images');

-- Allow authenticated users to upload product images
drop policy if exists "Authenticated users can upload product images" on storage.objects;
create policy "Authenticated users can upload product images"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'product-images');

-- Allow authenticated owners to delete their uploaded product images
drop policy if exists "Owners can delete their own product images" on storage.objects;
create policy "Owners can delete their own product images"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'product-images' and owner = auth.uid());

-- ORDERS & ORDER ITEMS TABLES (With RLS)

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  buyer_email text,
  total_amount numeric not null check (total_amount >= 0),
  status text not null default 'pending',
  tx_ref text not null unique,
  created_at timestamptz not null default now()
);

alter table public.orders
  add column if not exists buyer_email text;

alter table public.orders
  drop constraint if exists orders_status_check;

alter table public.orders
  add constraint orders_status_check
  check (lower(status) in ('pending', 'paid', 'failed'));

create index if not exists orders_user_id_idx on public.orders (user_id);
create index if not exists orders_tx_ref_idx on public.orders (tx_ref);

alter table public.orders enable row level security;

grant select, insert, update on table public.orders to authenticated;
grant all on table public.orders to service_role;

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete restrict,
  quantity int not null default 1 check (quantity > 0),
  price_at_purchase numeric not null check (price_at_purchase >= 0),
  status text not null default 'Pending',
  is_shipped boolean not null default false
);

alter table public.order_items
  add column if not exists status text not null default 'Pending';

alter table public.order_items
  add column if not exists is_shipped boolean not null default false;

create index if not exists order_items_order_id_idx on public.order_items (order_id);
create index if not exists order_items_product_id_idx on public.order_items (product_id);

-- Security-definer helper prevents infinite RLS recursion between orders and order_items
create or replace function public.is_seller_for_order(target_order_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.order_items oi
    join public.products p on p.id = oi.product_id
    where oi.order_id = target_order_id
      and p.seller_id = auth.uid()
  );
$$;

drop policy if exists "Users can view their own orders" on public.orders;
create policy "Users can view their own orders"
  on public.orders
  for select
  to authenticated
  using (auth.uid() = user_id or public.is_seller_for_order(id));

drop policy if exists "Users can create their own orders" on public.orders;
create policy "Users can create their own orders"
  on public.orders
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own orders" on public.orders;
create policy "Users can update their own orders"
  on public.orders
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

alter table public.order_items enable row level security;

grant select, insert, update on table public.order_items to authenticated;
grant all on table public.order_items to service_role;

drop policy if exists "Users can view their own order items" on public.order_items;
create policy "Users can view their own order items"
  on public.order_items
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.orders o
      where o.id = order_id
        and o.user_id = auth.uid()
    )
    or exists (
      select 1
      from public.products p
      where p.id = product_id
        and p.seller_id = auth.uid()
    )
  );

drop policy if exists "Users can insert their own order items" on public.order_items;
create policy "Users can insert their own order items"
  on public.order_items
  for insert
  to authenticated
  with check (
    exists (
      select 1
      from public.orders o
      where o.id = order_id
        and o.user_id = auth.uid()
    )
  );

drop policy if exists "Sellers can update shipment status on their items" on public.order_items;
create policy "Sellers can update shipment status on their items"
  on public.order_items
  for update
  to authenticated
  using (
    exists (
      select 1
      from public.products p
      where p.id = product_id
        and p.seller_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1
      from public.products p
      where p.id = product_id
        and p.seller_id = auth.uid()
    )
  );

-- ==========================================
-- SAVED ITEMS / WISHLIST TABLE (With RLS)
-- ==========================================
create table if not exists public.saved_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, product_id)
);

alter table public.saved_items enable row level security;

grant select, insert, delete on table public.saved_items to authenticated;
grant all on table public.saved_items to service_role;

drop policy if exists "Users can view their own saved items" on public.saved_items;
create policy "Users can view their own saved items"
  on public.saved_items
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can save items" on public.saved_items;
create policy "Users can save items"
  on public.saved_items
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can remove saved items" on public.saved_items;
create policy "Users can remove saved items"
  on public.saved_items
  for delete
  to authenticated
  using (auth.uid() = user_id);
