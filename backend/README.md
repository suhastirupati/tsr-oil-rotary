# Backend — TSR Oil Rotary (Deploy to Render)

Everything inside this folder is the **REST API server** built with Node.js, Express, JWT authentication, `bcryptjs`, Zod validation, and PostgreSQL (`pg` for Supabase + embedded `PGlite` for local testing).

## Folder Map

- `src/index.js` — Server entrypoint (runs SQL migrations + auto-seeds empty local DB + starts Express)
- `src/app.js` — Middleware setup (Helmet, CORS, rate limiting, JSON parsing, routes, error handler)
- `src/config/env.js` — Reads & validates `.env` variables
- `src/db/` — Database adapter (`index.js`), migration runner (`migrate.js`), sample data seeder (`seed.js`)
- `src/middleware/` — JWT auth & admin guards (`auth.js`), Zod validation (`validate.js`), file uploads (`upload.js`), error handler (`errorHandler.js`)
- `src/routes/` — REST API endpoints (`health`, `auth`, `categories`, `products`, `cart`, `wishlist`, `addresses`, `coupons`, `orders`, `reviews`, `contact`, `newsletter`, `admin`)
- `src/utils/` — Password/JWT helpers (`crypto.js`) & server-side GST/shipping/coupon pricing (`pricing.js`)
- `uploads/` — Uploaded product images in local development

## Run Locally

```bash
cd backend
npm install
Copy-Item .env.example .env   # Optional for local dev; fill DATABASE_URL for Supabase
npm run db:setup              # Runs migrations + seeds sample data
npm run dev                   # http://localhost:5000
```

## Deploy on Render

1. Push the repository to GitHub.
2. Create a new **Blueprint** (uses root `render.yaml`) or **Web Service** with **Root Directory** set to `backend`.
3. Add Environment Variables: `DATABASE_URL` (Supabase PostgreSQL URI), `CLIENT_URL` (your Vercel URL), `ADMIN_PASSWORD`, and `JWT_SECRET`.
4. After first deploy, run `npm run db:seed` once from Render Shell to seed the catalog & admin account.
