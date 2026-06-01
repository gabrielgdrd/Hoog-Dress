# Hoog Dress — Setup Guide

This guide walks you from a fresh clone to a fully running app with real Supabase data.

---

## Prerequisites

- Node.js 18+ (project uses `~/node/bin/` on macOS)
- pnpm (`npm i -g pnpm` or via corepack)
- A free [Supabase](https://supabase.com) account

---

## 1 — Create a Supabase project

1. Go to [supabase.com](https://supabase.com) → **New project**
2. Choose a name (e.g. `hoog-dress`), pick a region close to Toulouse, set a strong DB password
3. Wait ~1 minute for provisioning

---

## 2 — Add your credentials to `.env`

In the project root, copy the example env file:

```bash
cp .env.example .env
```

Then open `.env` and fill in the values from your Supabase project's **Settings → API** page:

```env
VITE_SUPABASE_URL=https://xxxxxxxxxxxxxxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

> The anon key is safe to expose in the frontend — Row Level Security protects your data.

---

## 3 — Run the database schema

1. In your Supabase dashboard go to **SQL Editor → New query**
2. Copy the entire contents of `supabase/migrations/001_schema.sql`
3. Paste and click **Run**

This creates all tables, indexes, RLS policies, triggers, and functions.

---

## 4 — Seed the database with real data

Still in the SQL Editor:

1. Open **New query** (a second tab)
2. Copy the entire contents of `supabase/seed/seed.sql`
3. Paste and click **Run**

This inserts:
- **10 shops** (Zara, Nike, Adidas, H&M, Uniqlo, Mango, Pull&Bear, Bershka, Levi's, Celio) with real Toulouse coordinates
- **250 products** (25 per shop) with images, sizes, pricing, and engagement metrics
- **5 demo delivery drivers**

---

## 5 — Enable Realtime

The schema already runs `ALTER PUBLICATION supabase_realtime ADD TABLE orders` and `cart_items`, but verify in the dashboard:

1. Go to **Database → Replication**
2. Confirm `orders` and `cart_items` are listed under `supabase_realtime`
3. If missing, run in SQL Editor:
   ```sql
   ALTER PUBLICATION supabase_realtime ADD TABLE orders;
   ALTER PUBLICATION supabase_realtime ADD TABLE cart_items;
   ```

---

## 6 — Configure Auth (optional)

By default Supabase requires email confirmation. For local development you may want to disable it:

1. Go to **Authentication → Settings**
2. Under **Email Auth**, toggle off **Enable email confirmations**

This lets you sign up and log in immediately without confirming your email.

---

## 7 — Start the dev server

```bash
export PATH="$HOME/node/bin:$PATH"   # macOS only if node isn't in PATH
pnpm install
pnpm dev
```

The app will be available at **http://localhost:5173**

---

## 8 — Create a vendor account (optional)

To access the vendor dashboard:

1. Sign up with any email
2. In Supabase SQL Editor, run:
   ```sql
   UPDATE users SET role = 'vendor' WHERE id = '<your-user-uuid>';
   ```
3. Optionally link a shop to your account:
   ```sql
   UPDATE shops SET owner_id = '<your-user-uuid>' WHERE slug = 'zara';
   ```
4. Visit `/vendor` in the app — the vendor dashboard will be available

---

## File structure reference

```
src/
├── app/
│   ├── context/         AuthContext, CartContext
│   ├── hooks/           useShops, useProducts, useOrders, useAddresses, …
│   ├── services/        auth, shops, products, cart, orders, addresses
│   ├── screens/         Home, Shop, Product, Cart, Payment, Tracking, …
│   ├── components/      BrandLogo, UpsellModal, AddressManager, …
│   ├── types/           database.ts (Supabase types), models.ts, delivery.ts
│   └── utils/           delivery.ts, fomo.ts
├── lib/
│   └── supabase.ts      Supabase client singleton
supabase/
├── migrations/
│   └── 001_schema.sql   Full database schema
└── seed/
    └── seed.sql         10 shops + 250 products + 5 drivers
```

---

## Environment variables

| Variable | Description |
|---|---|
| `VITE_SUPABASE_URL` | Your Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Your Supabase anon/public key |

---

## Common issues

**"relation does not exist" errors** — You forgot step 3. Run `001_schema.sql` first.

**No shops or products show up** — You forgot step 4. Run `seed.sql`.

**Auth not working / 401 errors** — Check that `.env` values match your project's API settings exactly (no trailing spaces).

**Images not loading** — The app uses Unsplash CDN URLs. You need an internet connection; images won't load offline.

**TypeScript errors after pulling changes** — Run `pnpm install` to ensure all packages are up to date.
