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
  category text,
  category_id uuid references categories(id) on delete set null,
  image_url text,
  price numeric(10,2) not null,
  compare_at_price numeric(10,2),
  old_price numeric(10,2),
  discount_percent numeric(5,2),
  stock integer default 0,
  active boolean default true,
  is_active boolean default true,
  is_featured boolean default false,
  delivery_type text not null default 'key' check (delivery_type in ('key', 'link', 'manual')),
  delivery_url text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

create table if not exists coupons (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  type text check (type in ('percentage', 'fixed')),
  discount_type text not null check (discount_type in ('percentage', 'fixed')),
  value numeric(10,2),
  discount_value numeric(10,2) not null,
  active boolean default true,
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
  user_id uuid,
  public_order_token text unique default encode(gen_random_bytes(18), 'hex'),
  customer_name text,
  customer_email text,
  customer_phone text,
  subtotal numeric(10,2) default 0,
  discount numeric(10,2) default 0,
  discount_total numeric(10,2) default 0,
  coupon_code text,
  external_reference text,
  total numeric(10,2) not null,
  status text default 'pending',
  delivery_status text default 'pending',
  payment_method text,
  mercado_pago_payment_id text unique,
  cakto_payment_id text unique,
  cakto_order_id text,
  pix_qr_code text,
  pix_copy_paste text,
  pix_qr_code_base64 text,
  pix_ticket_url text,
  expires_at timestamp with time zone,
  paid_at timestamp with time zone,
  updated_at timestamp with time zone default now(),
  created_at timestamp with time zone default now()
);

create table if not exists order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references orders(id) on delete cascade,
  product_id uuid references products(id) on delete set null,
  product_name text,
  quantity integer not null,
  unit_price numeric(10,2),
  total numeric(10,2),
  price numeric(10,2) not null,
  variation text,
  created_at timestamp with time zone default now(),
  delivered_at timestamp with time zone
);

create table if not exists game_keys (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references products(id) on delete cascade,
  key_code text not null,
  status text not null default 'available' check (status in ('available', 'reserved', 'delivered')),
  order_id uuid references orders(id) on delete set null,
  delivered_at timestamp with time zone,
  created_at timestamp with time zone default now()
);

create table if not exists product_deliverables (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references products(id) on delete cascade,
  type text not null check (type in ('key', 'link', 'file')),
  value text not null,
  status text not null default 'available' check (status in ('available', 'reserved', 'delivered')),
  order_id uuid references orders(id) on delete set null,
  order_item_id uuid references order_items(id) on delete set null,
  reserved_at timestamp with time zone,
  delivered_at timestamp with time zone,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

create table if not exists order_deliveries (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references orders(id) on delete cascade,
  order_item_id uuid references order_items(id) on delete cascade,
  product_id uuid references products(id) on delete set null,
  type text not null check (type in ('key', 'link', 'file', 'manual')),
  value text,
  status text not null default 'delivered' check (status in ('pending', 'delivered')),
  delivered_at timestamp with time zone,
  created_at timestamp with time zone default now()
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

create table if not exists integration_logs (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  level text not null default 'error',
  message text not null,
  context jsonb,
  created_at timestamp with time zone default now()
);

create table if not exists webhook_logs (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  event_type text,
  payment_id text,
  order_id uuid references orders(id) on delete set null,
  payload jsonb,
  status text,
  error_message text,
  created_at timestamp with time zone default now()
);

alter table products add column if not exists category text;
alter table products add column if not exists compare_at_price numeric(10,2);
alter table products add column if not exists active boolean default true;
alter table products add column if not exists delivery_type text not null default 'key';
alter table products add column if not exists delivery_url text;
alter table coupons add column if not exists starts_at timestamp with time zone;
alter table coupons add column if not exists type text check (type in ('percentage', 'fixed'));
alter table coupons add column if not exists value numeric(10,2);
alter table coupons add column if not exists active boolean default true;
alter table coupons add column if not exists max_uses integer;
alter table coupons add column if not exists used_count integer default 0;
alter table coupons add column if not exists min_order_value numeric(10,2) default 0;
alter table coupons add column if not exists product_id uuid references products(id) on delete set null;

alter table orders add column if not exists user_id uuid;
alter table orders add column if not exists public_order_token text unique default encode(gen_random_bytes(18), 'hex');
alter table orders add column if not exists subtotal numeric(10,2) default 0;
alter table orders add column if not exists discount numeric(10,2) default 0;
alter table orders add column if not exists discount_total numeric(10,2) default 0;
alter table orders add column if not exists coupon_code text;
alter table orders add column if not exists external_reference text;
alter table orders add column if not exists mercado_pago_payment_id text unique;
alter table orders add column if not exists cakto_payment_id text unique;
alter table orders add column if not exists cakto_order_id text;
alter table orders add column if not exists pix_qr_code_base64 text;
alter table orders add column if not exists pix_ticket_url text;
alter table orders add column if not exists pix_copy_paste text;
alter table orders add column if not exists expires_at timestamp with time zone;
alter table orders add column if not exists paid_at timestamp with time zone;
alter table orders add column if not exists delivery_status text default 'pending';
alter table orders add column if not exists updated_at timestamp with time zone default now();

alter table order_items add column if not exists product_name text;
alter table order_items add column if not exists unit_price numeric(10,2);
alter table order_items add column if not exists total numeric(10,2);
alter table order_items add column if not exists variation text;
alter table order_items add column if not exists created_at timestamp with time zone default now();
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
alter table game_keys enable row level security;
alter table product_deliverables enable row level security;
alter table order_deliveries enable row level security;
alter table integration_logs enable row level security;
alter table webhook_logs enable row level security;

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

drop policy if exists "Admins manage game keys" on game_keys;
create policy "Admins manage game keys"
  on game_keys for all
  to authenticated
  using (app_private.is_admin())
  with check (app_private.is_admin());

drop policy if exists "Admins manage product deliverables" on product_deliverables;
create policy "Admins manage product deliverables"
  on product_deliverables for all
  to authenticated
  using (app_private.is_admin())
  with check (app_private.is_admin());

drop policy if exists "Admins manage order deliveries" on order_deliveries;
create policy "Admins manage order deliveries"
  on order_deliveries for all
  to authenticated
  using (app_private.is_admin())
  with check (app_private.is_admin());

drop policy if exists "Admins manage integration logs" on integration_logs;
create policy "Admins manage integration logs"
  on integration_logs for all
  to authenticated
  using (app_private.is_admin())
  with check (app_private.is_admin());

drop policy if exists "Admins manage webhook logs" on webhook_logs;
create policy "Admins manage webhook logs"
  on webhook_logs for all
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
grant select, insert, update, delete on categories, products, coupons, orders, order_items, customers, product_keys, game_keys, product_deliverables, order_deliveries, integration_logs, webhook_logs to authenticated;
