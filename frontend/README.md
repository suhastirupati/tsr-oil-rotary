# Frontend — TSR Oil Rotary (Deploy to Vercel)

Everything inside this folder is the **customer-facing website & Admin Dashboard UI** built with React, Vite, Tailwind CSS, and Framer Motion.

## Folder Map

- `public/images/` — All custom SVG product bottles, pickle jars, hero bottle, combo box & wood-press illustrations
- `src/pages/` — Full pages (`HomePage`, `ShopPage`, `ProductDetailPage`, `OurStoryPage`, `OurProductsPage`, `ContactPage`, `AccountPage`, `CheckoutPage`, `OrderSuccessPage`, `AdminDashboardPage`)
- `src/components/` — Reusable UI (`Navbar`, `Footer`, `CartDrawer`, `SearchModal`, `QuickViewModal`, `FloatingConcierge`, `ProductCard`, `Layout`, `ProtectedRoute`)
- `src/context/` — Global state (`AuthContext`, `CartContext`, `WishlistContext`, `ToastContext`)
- `src/lib/` — Axios API helper (`api.js`) & INR/date/status formatters (`format.js`)
- `vercel.json` — SPA rewrite & security headers for Vercel deployment

## Run Locally

```bash
cd frontend
npm install
npm run dev       # http://localhost:5173
```

## Deploy on Vercel

1. Import your GitHub repository in Vercel.
2. Set **Root Directory** to `frontend`.
3. Framework Preset: **Vite** (`npm run build`, Output Directory: `dist`).
4. Add Environment Variable:
   - `VITE_API_URL` = your live Render backend URL (e.g., `https://tsr-oil-rotary-api.onrender.com`)
5. Click **Deploy**.
