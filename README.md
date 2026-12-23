# TSR Oil Rotary — Full-Stack E-Commerce Platform

> **PURE GOODNESS. NATURALLY PRESSED.**  
> Cleanly segregated into **`frontend/`**, **`backend/`**, and **`database/`** folders so every layer is easy to read, run, and deploy.

---

## Project Structure (Segregated Clearly)

```text
tsr-oil-rotary/
├── frontend/                   # REACT + VITE + TAILWIND UI  → Deploy to Vercel
│   ├── public/images/          # 14 bespoke SVG product & brand illustrations
│   ├── src/
│   │   ├── components/         # Navbar, Footer, CartDrawer, SearchModal, QuickView, FloatingConcierge, LivePressBoard, ProductCard
│   │   ├── context/            # Auth, Cart, Wishlist, Toast global state
│   │   ├── lib/                # Axios API client & INR formatting helpers
│   │   └── pages/              # Home, Shop, LiveRates, ProductDetail, OurStory, OurProducts, Contact, Account, Checkout, OrderSuccess, AdminDashboard
│   ├── vercel.json             # Vercel SPA routing & security headers
│   └── README.md               # Frontend-specific guide
│
├── backend/                    # NODE.JS + EXPRESS REST API  → Deploy to Render
│   ├── src/
│   │   ├── config/env.js       # Environment config & production checks
│   │   ├── db/                 # PostgreSQL (Supabase) + local PGlite dev adapter, migrate.js, seed.js
│   │   ├── middleware/         # JWT auth, admin guard, Zod validation, Multer uploads, error handler
│   │   ├── routes/             # All REST API endpoints
│   │   └── utils/              # bcrypt/JWT helpers & server-side pricing/GST/coupon logic
│   ├── .env.example            # Copy to .env and configure
│   └── README.md               # Backend-specific guide
│
├── database/                   # SUPABASE POSTGRESQL SQL     → Run on Supabase
│   ├── migrations/
│   │   ├── 001_initial_schema.sql
│   │   └── 002_seed_data.sql
│   └── README.md               # Database-specific guide
│
├── render.yaml                 # Render free-tier Blueprint (rootDir: backend)
├── .gitignore                  # Keeps node_modules, .env & local DB out of GitHub
└── README.md                   # This overview
```

---

## Quickstart (Run Locally)

### Terminal 1 — Start Backend (`http://localhost:5000`)
```bash
cd backend
npm install
npm run db:setup
npm run dev
```

### Terminal 2 — Start Frontend (`http://localhost:5173`)
```bash
cd frontend
npm install
npm run dev
```

### Demo Accounts (Local Development)

| Role | Email | Password |
|------|-------|----------|
| **Admin** | `admin@tsroilrotary.com` | `ChangeMe@TSR2026` |
| **Customer** | `ananya@example.com` | `Welcome@TSR2026` |

Sample coupons: `PURE10`, `PANTRY150`, `ROTARY15`.

---

## Free-Tier Deployment Guide

1. **GitHub**: Push this `tsr-oil-rotary` repository to GitHub.
2. **Database (Supabase)**: Run `database/migrations/001_initial_schema.sql` in Supabase SQL Editor and copy the PostgreSQL `DATABASE_URL`.
3. **Backend (Render)**: Create a Web Service / Blueprint using `render.yaml` (`Root Directory: backend`). Set `DATABASE_URL`, `CLIENT_URL` (your Vercel URL), `ADMIN_PASSWORD`, and `JWT_SECRET`. Run `npm run db:seed` once in Render Shell.
4. **Frontend (Vercel)**: Import the same GitHub repo in Vercel with **`Root Directory` = `frontend`** and Framework Preset **Vite**. Add env var `VITE_API_URL=https://<your-render-service>.onrender.com`, then deploy!
