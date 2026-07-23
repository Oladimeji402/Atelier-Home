# Atelier Home

Full-stack furniture ecommerce app — storefront + admin — built by **Bello Sulaimon** ([@Oladimeji402](https://github.com/Oladimeji402)).

Prices are in **NGN**. Auth, products, cart, and orders run on **Supabase**. Checkout supports **Paystack** (demo mode is on by default so no live charges).

**Live storefront:** `/` · **Admin:** `/admin/login`

---

## Stack

| Layer | Choice |
|--------|--------|
| App | Next.js (App Router), TypeScript, Tailwind CSS |
| Backend | Supabase (Auth, Postgres, Storage, RLS) |
| Payments | Paystack (NGN / kobo) |
| Charts | Recharts (admin dashboard) |

---

## Features

**Store**
- Home, shop filters, product detail
- Guest + logged-in cart
- Checkout (demo or Paystack)
- Account, order history, contact form

**Admin** (`/admin/login`)
- Separate login and sidebar layout
- Dashboard with KPIs and charts
- Products, categories, orders, customers, inbox, settings
- Image upload to Supabase Storage

---

## Setup

```bash
git clone https://github.com/Oladimeji402/atelier-home.git
cd atelier-home
npm install
cp .env.local.example .env.local
# fill in Supabase keys
npm run dev
```

App: [http://localhost:3000](http://localhost:3000)

### Environment

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_DEMO_PAYMENTS=true

# Optional — live Paystack (set DEMO_PAYMENTS=false)
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY=
PAYSTACK_SECRET_KEY=
```

### Database

Migrations are in `supabase/migrations/`.

```bash
supabase link --project-ref YOUR_PROJECT_REF
supabase db push
```

### Create an admin

1. Sign up at `/signup`
2. Run in the SQL editor:

```sql
update public.profiles
set role = 'admin'
where id = (
  select id from auth.users where email = 'your@email.com'
);
```

3. Sign in at `/admin/login`

---

## Demo vs live payments

| `NEXT_PUBLIC_DEMO_PAYMENTS` | Behaviour |
|-----------------------------|-----------|
| `true` (default) | No Paystack popup. Order is saved; no card charge. |
| `false` | Real Paystack init + webhook flow. |

---

## Project layout

```
src/app/           # routes (shop, checkout, admin, api)
src/components/    # UI + admin shell/charts
src/lib/           # supabase clients, types, site config
supabase/          # SQL migrations
```

---

## Author

**Bello Sulaimon Oladimeji**  
Lagos, Nigeria  
Email: [olamoney665@gmail.com](mailto:olamoney665@gmail.com)  
GitHub: [github.com/Oladimeji402](https://github.com/Oladimeji402)  
Phone: 09013799068 · 07047897839

---

## License

Personal / portfolio project. Feel free to fork for learning; please credit if you reuse substantial parts.
