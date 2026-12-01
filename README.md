# Itinero — India Travel Guide & Smart Itinerary Planner

Itinero is a free-to-host, editorial India travel guide and itinerary planner built with React, Vite, TypeScript, Tailwind CSS, Leaflet, OpenStreetMap, and Supabase.

## Tech Stack (100% Free Tiers)
- **Frontend:** React 19, Vite, TypeScript, Tailwind CSS, shadcn/ui (Radix primitives), Framer Motion, React Router, TanStack Query, Zustand
- **Maps & Routing:** Leaflet + OpenStreetMap tiles, Haversine road-factor routing (with OSRM support)
- **Backend & Auth:** Supabase Free Tier (PostgreSQL + Auth + Row Level Security)
- **Hosting:** Cloudflare Pages or Vercel (frontend) + Supabase (backend)

## Local Development

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Configure environment variables:**
   ```bash
   cp .env.example .env
   ```
   Fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from your Supabase project (`Project Settings -> API`).
3. **Apply Supabase SQL migrations:**
   Run [supabase/migrations/001_auth_profiles.sql](supabase/migrations/001_auth_profiles.sql) in the Supabase **SQL Editor**.
4. **Enable Google OAuth (for live Google sign-in):**
   - In Google Cloud Console → Credentials → Create OAuth 2.0 Client ID (Web app) with redirect URI `https://<your-project-ref>.supabase.co/auth/v1/callback`.
   - In Supabase Dashboard → Authentication → Providers → **Google**, paste the Client ID and Client Secret.
   - Under Authentication → URL Configuration → **Redirect URLs**, add `http://localhost:5173/auth/callback` and your live production URL `https://<your-site>.pages.dev/auth/callback`.
5. **Start the dev server:**
   ```bash
   npm run dev
   ```

## Push to GitHub

```bash
git init -b main
git add .
git commit -m "Initial Itinero app"
git remote add origin https://github.com/<your-username>/itinero.git
git push -u origin main
```

## Deploy Live for Free (Cloudflare Pages)

1. Go to [dash.cloudflare.com](https://dash.cloudflare.com) → **Workers & Pages → Create → Pages → Connect to Git**.
2. Select your `itinero` GitHub repository.
3. Build settings:
   - **Framework preset:** `Vite`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. Add Environment Variables (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_APP_URL=https://<your-site>.pages.dev`).
5. Click **Save and Deploy**. SPA routing is handled automatically by `public/_redirects` (and `vercel.json` if deploying to Vercel).
