create extension if not exists "pgcrypto";

create schema if not exists app_private;

create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'user',
  created_at timestamp with time zone default now()
);

create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  description text,
  is_active boolean default true,
  created_at timestamp with time zone default now()
);

create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  description text,
  category_id uuid references categories(id) on delete set null,
  image_url text,
  price numeric(10,2) not null,
  old_price numeric(10,2),
  discount_percent numeric(5,2),
  stock integer default 0,
  is_active boolean default true,
  is_featured boolean default false,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

create table if not exists coupons (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  discount_type text not null check (discount_type in ('percentage', 'fixed')),
  discount_value numeric(10,2) not null,
  is_active boolean default true,
  starts_at timestamp with time zone,
  expires_at timestamp with time zone,
  max_uses integer,
  used_count integer default 0,
  min_order_value numeric(10,2) default 0,
  product_id uuid references products(id) on delete set null,
  created_at timestamp with time zone default now()
);

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text,
  customer_email text,
  customer_phone text,
  subtotal numeric(10,2) default 0,
  discount_total numeric(10,2) default 0,
  coupon_code text,
  total numeric(10,2) not null,
  status text default 'pending',
  payment_method text,
  mercado_pago_payment_id text unique,
  pix_qr_code text,
  pix_qr_code_base64 text,
  pix_ticket_url text,
  paid_at timestamp with time zone,
  created_at timestamp with time zone default now()
);

create table if not exists order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references orders(id) on delete cascade,
  product_id uuid references products(id) on delete set null,
  quantity integer not null,
  price numeric(10,2) not null,
  variation text,
  delivered_at timestamp with time zone
);

create table if not exists product_keys (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references products(id) on delete cascade,
  key_code text not null,
  status text not null default 'available' check (status in ('available', 'reserved', 'delivered')),
  order_item_id uuid references order_items(id) on delete set null,
  delivered_at timestamp with time zone,
  created_at timestamp with time zone default now()
);

alter table coupons add column if not exists starts_at timestamp with time zone;
alter table coupons add column if not exists max_uses integer;
alter table coupons add column if not exists used_count integer default 0;
alter table coupons add column if not exists min_order_value numeric(10,2) default 0;
alter table coupons add column if not exists product_id uuid references products(id) on delete set null;

alter table orders add column if not exists subtotal numeric(10,2) default 0;
alter table orders add column if not exists discount_total numeric(10,2) default 0;
alter table orders add column if not exists coupon_code text;
alter table orders add column if not exists mercado_pago_payment_id text unique;
alter table orders add column if not exists pix_qr_code_base64 text;
alter table orders add column if not exists pix_ticket_url text;
alter table orders add column if not exists paid_at timestamp with time zone;

alter table order_items add column if not exists variation text;
alter table order_items add column if not exists delivered_at timestamp with time zone;

create table if not exists customers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text unique not null,
  phone text,
  password_hash text not null,
  created_at timestamp with time zone default now()
);

create or replace function app_private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from profiles
    where profiles.id = auth.uid()
      and profiles.role = 'admin'
  );
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_products_updated_at on products;
create trigger set_products_updated_at
before update on products
for each row
execute function public.set_updated_at();

alter table profiles enable row level security;
alter table categories enable row level security;
alter table products enable row level security;
alter table coupons enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table customers enable row level security;
alter table product_keys enable row level security;

drop policy if exists "Users can read own profile" on profiles;
create policy "Users can read own profile"
  on profiles for select
  to authenticated
  using (id = auth.uid() or app_private.is_admin());

drop policy if exists "Users can insert own profile" on profiles;
create policy "Users can insert own profile"
  on profiles for insert
  to authenticated
  with check (id = auth.uid());

drop policy if exists "Public can read active categories" on categories;
create policy "Public can read active categories"
  on categories for select
  to anon, authenticated
  using (is_active = true or app_private.is_admin());

drop policy if exists "Public can read active products" on products;
create policy "Public can read active products"
  on products for select
  to anon, authenticated
  using (is_active = true or app_private.is_admin());

drop policy if exists "Public can read active coupons" on coupons;
create policy "Public can read active coupons"
  on coupons for select
  to anon, authenticated
  using (
    is_active = true
    and (expires_at is null or expires_at > now())
    or app_private.is_admin()
  );

drop policy if exists "Admins manage categories" on categories;
create policy "Admins manage categories"
  on categories for all
  to authenticated
  using (app_private.is_admin())
  with check (app_private.is_admin());

drop policy if exists "Admins manage products" on products;
create policy "Admins manage products"
  on products for all
  to authenticated
  using (app_private.is_admin())
  with check (app_private.is_admin());

drop policy if exists "Admins manage coupons" on coupons;
create policy "Admins manage coupons"
  on coupons for all
  to authenticated
  using (app_private.is_admin())
  with check (app_private.is_admin());

drop policy if exists "Admins manage orders" on orders;
create policy "Admins manage orders"
  on orders for all
  to authenticated
  using (app_private.is_admin())
  with check (app_private.is_admin());

drop policy if exists "Admins manage order items" on order_items;
create policy "Admins manage order items"
  on order_items for all
  to authenticated
  using (app_private.is_admin())
  with check (app_private.is_admin());

drop policy if exists "Admins manage product keys" on product_keys;
create policy "Admins manage product keys"
  on product_keys for all
  to authenticated
  using (app_private.is_admin())
  with check (app_private.is_admin());

drop policy if exists "Admins manage customers" on customers;
create policy "Admins manage customers"
  on customers for all
  to authenticated
  using (app_private.is_admin())
  with check (app_private.is_admin());

grant usage on schema public to anon, authenticated;
grant usage on schema app_private to anon, authenticated;
grant execute on function app_private.is_admin() to anon, authenticated;
grant select on categories, products, coupons to anon, authenticated;
grant select, insert, update on profiles to authenticated;
grant select, insert, update, delete on categories, products, coupons, orders, order_items, customers, product_keys to authenticated;
