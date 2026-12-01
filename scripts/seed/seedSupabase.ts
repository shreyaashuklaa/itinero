/**
 * Idempotent Supabase Seeder & Overpass/Wikidata Expander for Itinero.
 *
 * Usage:
 *   SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... node --experimental-strip-types scripts/seed/seedSupabase.ts
 *   Add more places from OpenStreetMap Overpass:
 *   node --experimental-strip-types scripts/seed/seedSupabase.ts --expand-state=rajasthan --bbox=26.7,75.6,27.1,76.0
 */

import { createClient } from '@supabase/supabase-js';
import { INDIA_REGIONS } from '../../src/lib/regions.ts';
import { ALL_PLACES_CATALOG } from '../../src/data/placesCatalog.ts';
import { STATE_EDITORIAL_GUIDES } from '../../src/data/catalog/stateGuides.ts';
import { CITY_COORDINATES } from '../../src/data/staysAndHubs.ts';
import { estimateOfflineLeg } from '../../src/engines/routing/haversine.ts';
import { fetchOverpassPlacesForBox } from './sources/overpass.ts';
import { fetchWikipediaSummary } from './sources/wikidata.ts';

const CATEGORIES = [
  { id: 'heritage', label: 'Heritage', description: 'Forts, palaces, stepwells, and UNESCO monuments' },
  { id: 'beaches', label: 'Beaches', description: 'Coastlines, lagoons, and island coves' },
  { id: 'mountains', label: 'Mountains', description: 'Hill stations, passes, meadows, and valleys' },
  { id: 'wildlife', label: 'Wildlife', description: 'National parks, wetlands, and biosphere reserves' },
  { id: 'spiritual', label: 'Spiritual', description: 'Temples, ghats, monasteries, and shrines' },
  { id: 'food', label: 'Food', description: 'Bazaars, culinary trails, and regional kitchens' },
  { id: 'adventure', label: 'Adventure', description: 'Treks, rapids, waterfalls, and paragliding' },
  { id: 'offbeat', label: 'Offbeat', description: 'Craters, root bridges, canyons, and craft villages' },
];

async function run() {
  const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceKey) {
    console.error('Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to run Supabase seeding.');
    process.exit(1);
  }

  const supabase = createClient(supabaseUrl, serviceKey);

  // Optional Overpass expansion mode
  const expandArg = process.argv.find((a) => a.startsWith('--expand-state='));
  const bboxArg = process.argv.find((a) => a.startsWith('--bbox='));
  if (expandArg && bboxArg) {
    const stateSlug = expandArg.split('=')[1];
    const [south, west, north, east] = bboxArg.split('=')[1].split(',').map(Number);
    const region = INDIA_REGIONS.find((r) => r.slug === stateSlug);
    if (!region) throw new Error(`Unknown state slug: ${stateSlug}`);

    console.log(`Fetching Overpass POIs for ${region.name} (${south},${west},${north},${east})...`);
    const candidates = await fetchOverpassPlacesForBox({ south, west, north, east, limit: 15 });
    const rows = [];
    for (const c of candidates) {
      const wiki = c.wikipedia ? await fetchWikipediaSummary(c.wikipedia) : {};
      const slug = `${c.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${stateSlug}`;
      rows.push({
        id: `osm-${c.osmId}`,
        slug,
        name: c.name,
        state_id: region.id,
        state_slug: region.slug,
        state_name: region.name,
        city: c.city || region.capital,
        category: c.category,
        lat: c.lat,
        lng: c.lng,
        summary: wiki.summary || `${c.name} in ${c.city || region.name}.`,
        description: wiki.summary || `OpenStreetMap point of interest in ${region.name}.`,
        image_url:
          wiki.imageUrl ||
          'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=900&q=80',
        image_credit: wiki.imageCredit || 'OpenStreetMap / Wikimedia Commons',
        best_months: region.bestMonths,
        best_months_label: region.bestSeasonLabel,
        visit_duration_min: 90,
        opening_hours: c.openingHours || '08:00-18:00',
        source: 'overpass-wikidata',
      });
    }
    const { error } = await supabase.from('places').upsert(rows, { onConflict: 'id' });
    if (error) throw error;
    console.log(`Upserted ${rows.length} Overpass/Wikidata places into ${region.name}.`);
    return;
  }

  // Full catalog seed
  console.log('Seeding categories...');
  await supabase.from('categories').upsert(CATEGORIES, { onConflict: 'id' }).throwOnError();

  console.log('Seeding 36 States & Union Territories...');
  const stateRows = INDIA_REGIONS.map((r) => {
    const guide = STATE_EDITORIAL_GUIDES[r.slug];
    return {
      id: r.id,
      slug: r.slug,
      name: r.name,
      kind: r.kind,
      capital: r.capital,
      region_accent: r.regionAccent,
      best_months: r.bestMonths,
      best_season_label: r.bestSeasonLabel,
      tagline: r.tagline,
      lat: r.lat,
      lng: r.lng,
      how_to_reach: guide
        ? { airport: guide.airport, railhead: guide.railhead, highways: guide.highways }
        : {},
      local_food: guide?.foods ?? [],
    };
  });
  await supabase.from('states').upsert(stateRows, { onConflict: 'id' }).throwOnError();

  console.log(`Seeding ${ALL_PLACES_CATALOG.length} places...`);
  const stateBySlug = new Map(INDIA_REGIONS.map((r) => [r.slug, r]));
  const placeRows = ALL_PLACES_CATALOG.map((p) => ({
    id: p.id,
    slug: p.slug,
    name: p.name,
    state_id: stateBySlug.get(p.stateSlug)?.id ?? 'in',
    state_slug: p.stateSlug,
    state_name: p.stateName,
    city: p.city,
    category: p.category,
    lat: p.lat,
    lng: p.lng,
    summary: p.summary,
    description: p.description,
    image_url: p.image,
    image_credit: p.imageCredit,
    blur_color: p.blurColor,
    best_months: p.bestMonths,
    best_months_label: p.bestMonthsLabel,
    visit_duration_min: p.visitDurationMin,
    entry_fee_indian: p.entryFeeIndian,
    entry_fee_foreign: p.entryFeeForeign,
    entry_fee_child: p.entryFeeChild,
    opening_hours: p.openingHours,
    closed_day: p.closedDay ?? null,
    tips: p.tips,
  }));

  for (let i = 0; i < placeRows.length; i += 100) {
    const chunk = placeRows.slice(i, i + 100);
    await supabase.from('places').upsert(chunk, { onConflict: 'id' }).throwOnError();
  }

  console.log('Precomputing city_distances matrix...');
  const cityNames = Object.keys(CITY_COORDINATES);
  const distRows = [];
  for (const from of cityNames) {
    for (const to of cityNames) {
      if (from === to) continue;
      const legCar = estimateOfflineLeg(CITY_COORDINATES[from], CITY_COORDINATES[to], 'car');
      const legTrain = estimateOfflineLeg(CITY_COORDINATES[from], CITY_COORDINATES[to], 'train');
      const legFlight = estimateOfflineLeg(CITY_COORDINATES[from], CITY_COORDINATES[to], 'flight');
      distRows.push({
        from_city: from,
        to_city: to,
        distance_km: legCar.distanceKm,
        drive_min: legCar.durationMin,
        train_min: legTrain.durationMin,
        flight_min: legFlight.durationMin,
      });
    }
  }
  await supabase
    .from('city_distances')
    .upsert(distRows, { onConflict: 'from_city,to_city' })
    .throwOnError();

  console.log('Done! Seeded states, places, and city_distances.');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
