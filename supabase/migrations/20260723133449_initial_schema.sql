-- Atelier Home initial schema
create extension if not exists "pgcrypto";

-- Profiles (extends auth.users)
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  phone text,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Categories
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  image_url text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- Products (prices in kobo: ₦1 = 100)
create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  price_kobo int not null check (price_kobo >= 0),
  compare_at_price_kobo int check (compare_at_price_kobo is null or compare_at_price_kobo >= 0),
  category_id uuid references public.categories (id) on delete set null,
  stock int not null default 0 check (stock >= 0),
  is_featured boolean not null default false,
  is_active boolean not null default true,
  is_new boolean not null default false,
  is_sale boolean not null default false,
  image_url text,
  gallery jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index products_category_id_idx on public.products (category_id);
create index products_is_active_idx on public.products (is_active);
create index products_is_featured_idx on public.products (is_featured);

-- Cart items
create table public.cart_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  quantity int not null default 1 check (quantity > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, product_id)
);

create index cart_items_user_id_idx on public.cart_items (user_id);

-- Orders
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete restrict,
  status text not null default 'pending'
    check (status in ('pending', 'paid', 'shipped', 'delivered', 'cancelled')),
  total_kobo int not null check (total_kobo >= 0),
  paystack_reference text unique,
  shipping_address jsonb not null default '{}'::jsonb,
  customer_email text,
  customer_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index orders_user_id_idx on public.orders (user_id);
create index orders_status_idx on public.orders (status);

-- Order items
create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  product_name text not null,
  quantity int not null check (quantity > 0),
  unit_price_kobo int not null check (unit_price_kobo >= 0),
  created_at timestamptz not null default now()
);

create index order_items_order_id_idx on public.order_items (order_id);

-- Contact messages
create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text,
  message text not null,
  created_at timestamptz not null default now()
);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    'customer'
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- updated_at helper
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();
create trigger products_updated_at before update on public.products
  for each row execute function public.set_updated_at();
create trigger cart_items_updated_at before update on public.cart_items
  for each row execute function public.set_updated_at();
create trigger orders_updated_at before update on public.orders
  for each row execute function public.set_updated_at();

-- Helper: is admin
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- RLS
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.cart_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.contact_messages enable row level security;

-- Profiles policies
create policy "Public profiles are viewable by owner and admin"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id and role = (select role from public.profiles where id = auth.uid()));

create policy "Admins can update any profile"
  on public.profiles for update
  using (public.is_admin());

-- Categories: public read, admin write
create policy "Categories are public"
  on public.categories for select
  using (true);

create policy "Admins manage categories"
  on public.categories for all
  using (public.is_admin())
  with check (public.is_admin());

-- Products: public read active, admin all
create policy "Active products are public"
  on public.products for select
  using (is_active = true or public.is_admin());

create policy "Admins manage products"
  on public.products for all
  using (public.is_admin())
  with check (public.is_admin());

-- Cart: owner only
create policy "Users manage own cart"
  on public.cart_items for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Orders: owner read, insert own; admin all
create policy "Users view own orders"
  on public.orders for select
  using (auth.uid() = user_id or public.is_admin());

create policy "Users create own orders"
  on public.orders for insert
  with check (auth.uid() = user_id);

create policy "Admins update orders"
  on public.orders for update
  using (public.is_admin());

-- Order items
create policy "Users view own order items"
  on public.order_items for select
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_id and (o.user_id = auth.uid() or public.is_admin())
    )
  );

create policy "Users insert own order items"
  on public.order_items for insert
  with check (
    exists (
      select 1 from public.orders o
      where o.id = order_id and o.user_id = auth.uid()
    )
  );

create policy "Admins manage order items"
  on public.order_items for all
  using (public.is_admin())
  with check (public.is_admin());

-- Contact: anyone insert, admin read
create policy "Anyone can send contact message"
  on public.contact_messages for insert
  with check (true);

create policy "Admins read contact messages"
  on public.contact_messages for select
  using (public.is_admin());

-- Storage bucket for product images
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

create policy "Public read product images"
  on storage.objects for select
  using (bucket_id = 'product-images');

create policy "Admins upload product images"
  on storage.objects for insert
  with check (bucket_id = 'product-images' and public.is_admin());

create policy "Admins update product images"
  on storage.objects for update
  using (bucket_id = 'product-images' and public.is_admin());

create policy "Admins delete product images"
  on storage.objects for delete
  using (bucket_id = 'product-images' and public.is_admin());

-- Seed categories
insert into public.categories (name, slug, sort_order) values
  ('Tables', 'tables', 1),
  ('Sofas', 'sofas', 2),
  ('Chairs', 'chairs', 3),
  ('Lighting', 'lighting', 4),
  ('Decor', 'decor', 5),
  ('Storage', 'storage', 6);

-- Seed products (placeholder images; replace via image pipeline)
insert into public.products (
  name, slug, description, price_kobo, compare_at_price_kobo,
  category_id, stock, is_featured, is_new, is_sale, image_url
) values
(
  'Oak Coffee Table',
  'oak-coffee-table',
  'Solid oak coffee table with clean lines — a calm centrepiece for living rooms.',
  18500000, 22000000,
  (select id from public.categories where slug = 'tables'),
  12, true, true, true,
  'https://images.unsplash.com/photo-1533090481720-856c6e3c1fdc?w=800&q=80'
),
(
  'Linen Sofa Three-Seater',
  'linen-sofa-three-seater',
  'Soft linen upholstery on a hardwood frame. Neutral tone for modern interiors.',
  48500000, null,
  (select id from public.categories where slug = 'sofas'),
  6, true, true, false,
  'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&q=80'
),
(
  'Scandi Dining Chair',
  'scandi-dining-chair',
  'Bentwood dining chair with woven seat. Sold individually.',
  6500000, 8000000,
  (select id from public.categories where slug = 'chairs'),
  24, true, false, true,
  'https://images.unsplash.com/photo-1503602642458-232111445657?w=800&q=80'
),
(
  'Arc Floor Lamp',
  'arc-floor-lamp',
  'Brushed metal arc lamp with linen shade. Warm ambient light for evenings.',
  12500000, null,
  (select id from public.categories where slug = 'lighting'),
  15, true, true, false,
  'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&q=80'
),
(
  'Ceramic Table Vase',
  'ceramic-table-vase',
  'Hand-finished ceramic vase in matte cream. Perfect for dried botanicals.',
  1850000, null,
  (select id from public.categories where slug = 'decor'),
  40, false, true, false,
  'https://images.unsplash.com/photo-1578500494198-242d816ff4d1?w=800&q=80'
),
(
  'Walnut Sideboard',
  'walnut-sideboard',
  'Mid-century sideboard in walnut veneer with soft-close drawers.',
  32500000, 36000000,
  (select id from public.categories where slug = 'storage'),
  4, true, false, true,
  'https://images.unsplash.com/photo-1595428774223-ef5262435f8a?w=800&q=80'
),
(
  'Round Marble Side Table',
  'round-marble-side-table',
  'Compact marble-top side table with black metal base.',
  14500000, null,
  (select id from public.categories where slug = 'tables'),
  10, false, false, false,
  'https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?w=800&q=80'
),
(
  'Velvet Accent Chair',
  'velvet-accent-chair',
  'Deep seat accent chair in soft velvet. Ideal reading corner piece.',
  22500000, null,
  (select id from public.categories where slug = 'chairs'),
  8, true, true, false,
  'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=800&q=80'
),
(
  'Modular Sectional Sofa',
  'modular-sectional-sofa',
  'Configurable sectional in performance fabric. Built for everyday living.',
  67500000, 75000000,
  (select id from public.categories where slug = 'sofas'),
  3, true, false, true,
  'https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?w=800&q=80'
),
(
  'Pendant Dome Light',
  'pendant-dome-light',
  'Matte white dome pendant. Clean over kitchen islands and dining tables.',
  9500000, null,
  (select id from public.categories where slug = 'lighting'),
  20, false, true, false,
  'https://images.unsplash.com/photo-1524484487850-7a8b4f67c30b?w=800&q=80'
),
(
  'Woven Storage Basket Set',
  'woven-storage-basket-set',
  'Set of three natural fibre baskets for tidy open shelving.',
  2200000, 2800000,
  (select id from public.categories where slug = 'storage'),
  30, false, false, true,
  'https://images.unsplash.com/photo-1616046229478-9901c5536a45?w=800&q=80'
),
(
  'Abstract Wall Art Print',
  'abstract-wall-art-print',
  'Large framed abstract print. Soft neutrals that suit Atelier Home interiors.',
  4500000, null,
  (select id from public.categories where slug = 'decor'),
  18, false, true, false,
  'https://images.unsplash.com/photo-1513519245088-0e12902e35ca?w=800&q=80'
);
