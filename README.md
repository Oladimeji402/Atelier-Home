# Atelier Home

Portfolio ecommerce storefront for modern furniture & home décor — priced in **₦ (NGN)** with **Paystack**, **Supabase**, and a clean design inspired by the Simen furniture theme.

## Stack

- Next.js (App Router) + TypeScript + Tailwind CSS
- Supabase (Auth, Postgres, Storage, RLS)
- Paystack (NGN / kobo)

## Getting started

```bash
cd atelier-home
npm install
cp .env.local.example .env.local   # if needed — .env.local may already exist
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment variables

| Variable | Purpose |
|----------|---------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role (Paystack webhook stock updates) |
| `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY` | Paystack public key |
| `PAYSTACK_SECRET_KEY` | Paystack secret key |
| `NEXT_PUBLIC_SITE_URL` | e.g. `http://localhost:3000` |

## Database

Schema lives in `supabase/migrations/`. Already applied to the linked project:

```bash
supabase link --project-ref hhwaktlvyzsyfclbloap
supabase db push
```

### Admin console

Separate operations login (not the shop login):

1. Sign up once via `/signup` (or create a user in Supabase Auth)
2. Promote to admin:

```sql
update public.profiles
set role = 'admin'
where id = (select id from auth.users where email = 'YOUR_EMAIL');
```

3. Open **[http://localhost:3000/admin/login](http://localhost:3000/admin/login)**

Features: sidebar with nested menus, KPI dashboard, revenue area chart, order-status pie chart, category bar chart, products/orders/customers/inbox/settings.

## Paystack

**Demo mode (default):** `NEXT_PUBLIC_DEMO_PAYMENTS=true`  
Checkout shows a clear notice, never opens Paystack, and places a **demo order** with no card charge.

**Live payments:** set `NEXT_PUBLIC_DEMO_PAYMENTS=false` and add:

1. Paystack test/live public + secret keys to `.env.local`
2. Optional webhook URL: `https://YOUR_DOMAIN/api/paystack/webhook`

Amounts are stored and charged in **kobo** (₦1 = 100 kobo).

## Features

**Storefront:** home (slideshow + product tabs + collections), shop filters, product detail, cart (guest + auth), checkout, orders, account, about, contact  

**Admin:** dashboard stats, product CRUD + image upload to Storage, categories, order status updates  

## Design note

The customer UI intentionally preserves the clean Simen furniture aesthetic (Poppins, accent `#e34444`, dark menu bar, white product grids). Branding only: **Atelier Home**, NGN, Nigerian copy.

## Image pipeline (next)

Seed products currently use Unsplash placeholders. To swap in clean cutouts:

1. Download furniture photos (Unsplash / Pexels)
2. Remove backgrounds (`rembg` or remove.bg)
3. Upload via Admin → Products → “upload to Supabase Storage”

## Out of scope (v1)

Wishlist, blog, multi-language, multi-currency, live Paystack keys, shipping carrier APIs, inventory sync, newsletter provider, visual redesign of the storefront.
