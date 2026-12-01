import { INDIA_REGIONS } from '../../src/lib/regions.ts';
import { ALL_PLACES_CATALOG } from '../../src/data/placesCatalog.ts';

function validate() {
  const errors: string[] = [];
  const slugs = new Set<string>();
  const byState = new Map<string, number>();

  for (const r of INDIA_REGIONS) {
    byState.set(r.slug, 0);
  }

  for (const place of ALL_PLACES_CATALOG) {
    if (slugs.has(place.slug)) {
      errors.push(`Duplicate slug: ${place.slug}`);
    }
    slugs.add(place.slug);

    if (place.lat < 6 || place.lat > 38 || place.lng < 67 || place.lng > 98) {
      errors.push(`Out-of-bounds India coordinates for ${place.name}: ${place.lat}, ${place.lng}`);
    }
    if (!place.summary || place.summary.length < 15) {
      errors.push(`Missing/short summary for ${place.name}`);
    }
    if (!byState.has(place.stateSlug)) {
      errors.push(`Unknown stateSlug ${place.stateSlug} on ${place.name}`);
    } else {
      byState.set(place.stateSlug, (byState.get(place.stateSlug) ?? 0) + 1);
    }
  }

  for (const r of INDIA_REGIONS) {
    const count = byState.get(r.slug) ?? 0;
    if (count < 15) {
      errors.push(`State ${r.name} (${r.slug}) has only ${count} places (minimum 15 required).`);
    }
  }

  console.log(`Total States & UTs: ${INDIA_REGIONS.length}`);
  console.log(`Total Places: ${ALL_PLACES_CATALOG.length}`);
  for (const r of INDIA_REGIONS) {
    console.log(`  - ${r.name}: ${byState.get(r.slug)} places`);
  }

  if (errors.length > 0) {
    console.error('\nValidation errors:\n' + errors.join('\n'));
    process.exit(1);
  }
  console.log('\nSeed validation PASSED with 0 errors.');
}

validate();
