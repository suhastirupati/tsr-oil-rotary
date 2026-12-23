# Database — TSR Oil Rotary (Supabase PostgreSQL)

Everything inside this folder is your **relational PostgreSQL schema & SQL reference** for Supabase free tier.

## Files

- `migrations/001_initial_schema.sql` — Complete schema (`users`, `addresses`, `categories`, `products`, `product_variants`, `cart_items`, `wishlist_items`, `coupons`, `orders`, `order_items`, `reviews`, `contact_messages`, `newsletter_subscribers`), foreign keys, constraints, indexes, triggers, and optional Supabase RLS notes.
- `migrations/002_seed_data.sql` — Standalone SQL seed snippet for categories and sample coupons.

## Setup on Supabase Free Tier

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** → paste and execute `migrations/001_initial_schema.sql`.
3. Copy your **Session/Transaction Pooler** PostgreSQL URI into `backend/.env` (and Render's `DATABASE_URL` env var).
4. Run `npm run db:seed` inside `backend/` to securely hash passwords and seed the full 12-product catalog, reviews, coupons, and demo accounts.
