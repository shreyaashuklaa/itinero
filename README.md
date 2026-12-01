<div align="center">

# Itinero — India, Planned to the Hour

**Editorial-grade travel magazine across all 28 States & 8 Union Territories of India paired with a smart day-by-day route planner, INR budget engine, and AI travel concierge.**

[![Live on Vercel](https://img.shields.io/badge/Live%20Demo-itinero--two.vercel.app-0F172A?style=for-the-badge&logo=vercel&logoColor=white)](https://itinero-two.vercel.app)
[![React 19](https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-0F172A?style=for-the-badge&logo=tailwind-css&logoColor=38BDF8)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-Auth%20%26%20RLS-181818?style=for-the-badge&logo=supabase&logoColor=3ECF8E)](https://supabase.com/)
[![Gemini AI](https://img.shields.io/badge/Gemini-3.8%20Flash-1A73E8?style=for-the-badge&logo=google-gemini&logoColor=white)](https://ai.google.dev/)

<br />

<img src="docs/screenshots/hero-landing.png" alt="Itinero Editorial Landing Page" width="100%" />

</div>

---

## Visual Showcase

<table>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/destinations-catalog.png" alt="Explore 551+ Destinations" width="100%" />
      <p align="center"><strong>551+ Curated Destinations</strong> — Filter across all 36 States &amp; UTs by vibe, season, entry fee, and autocomplete search.</p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/state-guide-kerala.png" alt="State Guide with Regional Accent & Map" width="100%" />
      <p align="center"><strong>36 Editorial State &amp; UT Guides</strong> — Regional color theming, airport/rail logistics, local cuisine, and interactive Leaflet maps.</p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/trip-planner-ai.png" alt="Interactive Day-by-Day Planner & Map" width="100%" />
      <p align="center"><strong>Smart Day-by-Day Route Planner</strong> — Opening-hours-aware TSP scheduling, Haversine/OSRM transit legs, stays, and INR budget breakdown.</p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/ai-concierge.png" alt="Itinero AI Travel Concierge" width="100%" />
      <p align="center"><strong>Itinero AI Travel Concierge</strong> — Grounded recommendations across 551 spots &amp; stays with one-click itinerary loading into <code>/planner</code>.</p>
    </td>
  </tr>
</table>

---

## Key Features

- **All-India 551+ Place Catalog:** Curated heritage forts, beaches, Himalayan passes, waterfalls, wildlife sanctuaries, temples, food bazaars, and offbeat stops across all **28 States & 8 Union Territories**.
- **State & Place Deep Guides:** Automatic regional accent theming per state, opening hours, Indian/Foreign/Child entry fees, insider tips, nearby sights, and interactive Leaflet maps.
- **Interactive Trip Planner (`/planner`):** Builds timed multi-day schedules (`08:30 AM – 08:00 PM`) with lunch breaks, stay matches, transit legs, and an itemized **INR budget estimator** (accommodation, food, transit, monument tickets).
- **Itinero AI Concierge:** Floating travel assistant powered by grounded catalog retrieval + Vercel `/api/ai-chat` Gemini proxy (with automatic offline/no-key local fallback) that can search spots, match stays, bookmark places, and load custom itineraries directly into `/planner`.
- **Auth, Bookmarks & Preferences:** Real Google OAuth + email/password via Supabase Auth (with automatic local guest session migration when Supabase env keys are absent), light/dark themes, and English/Hindi (`EN` / `हि`) UI toggle.

---

## Tech Stack (100% Free Hosting)

- **Frontend:** React 19, Vite, TypeScript, Tailwind CSS, Radix UI primitives, Framer Motion, React Router, TanStack Query, Zustand
- **Maps & Routing:** Leaflet + OpenStreetMap tiles, TSP stop ordering + Haversine road-factor routing
- **Backend & Auth:** Supabase Free Tier (PostgreSQL + Google OAuth + Row Level Security)
- **AI & Serverless:** Google `@google/genai` (`gemini-3.8-flash`) on Vercel Serverless (`/api/ai-chat`) + client-side grounded retrieval fallback
- **Deployment:** Vercel + GitHub auto-deploy (`vercel.json` SPA rewrites excluding `/api/*`)

---

## Local Development

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   ```bash
   cp .env.example .env
   ```
   Optional variables in `.env`:
   - `VITE_SUPABASE_URL` & `VITE_SUPABASE_ANON_KEY` — enables cloud Postgres persistence & Google OAuth (guest mode & local catalog fallback work automatically without them).
   - `GEMINI_API_KEY` — set server-side on Vercel Environment Variables to enable Gemini `gemini-3.8-flash` tool calling on `/api/ai-chat` (do **not** prefix with `VITE_`).

3. **Run development server:**
   ```bash
   npm run dev
   ```

4. **Production build & checks:**
   ```bash
   npm run build
   npm run lint
   ```

---

## Database & Google OAuth Setup (Optional)

1. Run SQL migrations in [supabase/migrations/001_auth_profiles.sql](supabase/migrations/001_auth_profiles.sql) and [supabase/migrations/002_places_catalog.sql](supabase/migrations/002_places_catalog.sql) inside the Supabase **SQL Editor**.
2. In **Google Cloud Console**, create an OAuth 2.0 Web Client with authorized redirect URI `https://<your-project-ref>.supabase.co/auth/v1/callback`.
3. Enable **Google** in **Supabase Dashboard → Authentication → Providers** and add your deployment URL + `/auth/callback` to **Authentication → URL Configuration → Redirect URLs**.

---

<div align="center">
  Built with free, open travel data from OpenStreetMap, Wikidata, Wikimedia Commons &amp; Vercel.
</div>
