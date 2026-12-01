-- Migration 002: India Travel Catalog (States, Cities, Categories, Places, Precomputed Distances)
-- Run after 001_auth_profiles.sql in your Supabase SQL Editor.

create table if not exists public.categories (
  id text primary key,
  label text not null,
  description text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.states (
  id text primary key,
  slug text unique not null,
  name text not null,
  kind text not null check (kind in ('state', 'ut')),
  capital text not null,
  region_accent text not null default 'india',
  best_months integer[] not null default '{10,11,12,1,2,3}',
  best_season_label text not null,
  tagline text not null,
  lat double precision not null,
  lng double precision not null,
  how_to_reach jsonb not null default '{}'::jsonb,
  local_food text[] not null default '{}',
  created_at timestamptz not null default now()
);

create table if not exists public.cities (
  id text primary key,
  slug text unique not null,
  name text not null,
  state_id text not null references public.states (id) on delete cascade,
  lat double precision not null,
  lng double precision not null,
  is_major_hub boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.places (
  id text primary key,
  slug text unique not null,
  name text not null,
  state_id text not null references public.states (id) on delete cascade,
  state_slug text not null,
  state_name text not null,
  city text not null,
  category text not null references public.categories (id),
  lat double precision not null,
  lng double precision not null,
  summary text not null,
  description text not null,
  image_url text not null,
  image_credit text not null default 'Wikimedia Commons / Unsplash',
  blur_color text not null default '#1E293B',
  best_months integer[] not null default '{10,11,12,1,2,3}',
  best_months_label text not null,
  visit_duration_min integer not null default 90,
  entry_fee_indian integer not null default 0,
  entry_fee_foreign integer not null default 0,
  entry_fee_child integer not null default 0,
  opening_hours text not null default '08:00-18:00',
  closed_day text,
  tips text[] not null default '{}',
  source text not null default 'curated-osm-wikidata',
  created_at timestamptz not null default now()
);

create table if not exists public.city_distances (
  from_city text not null,
  to_city text not null,
  distance_km double precision not null,
  drive_min integer not null,
  train_min integer,
  flight_min integer,
  primary key (from_city, to_city)
);

-- Indexes for fast Explore filtering & autocomplete
create index if not exists idx_places_state_slug on public.places (state_slug);
create index if not exists idx_places_category on public.places (category);
create index if not exists idx_places_city on public.places (city);
create index if not exists idx_places_fee on public.places (entry_fee_indian);

-- Public read RLS on catalog tables (writes restricted to service_role)
alter table public.categories enable row level security;
alter table public.states enable row level security;
alter table public.cities enable row level security;
alter table public.places enable row level security;
alter table public.city_distances enable row level security;

create policy "Public read categories" on public.categories for select using (true);
create policy "Public read states" on public.states for select using (true);
create policy "Public read cities" on public.cities for select using (true);
create policy "Public read places" on public.places for select using (true);
create policy "Public read city_distances" on public.city_distances for select using (true);
