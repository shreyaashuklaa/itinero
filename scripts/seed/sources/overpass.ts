/**
 * Free OpenStreetMap Overpass API fetcher to expand India sightseeing places.
 * Uses only the public Overpass interpreter endpoint (no API key required).
 */

export interface OverpassPlaceCandidate {
  osmId: string;
  name: string;
  lat: number;
  lng: number;
  category: string;
  city?: string;
  wikidata?: string;
  wikipedia?: string;
  openingHours?: string;
}

const OVERPASS_URL = 'https://overpass-api.de/api/interpreter';

function inferCategory(tags: Record<string, string>): string {
  if (tags.natural === 'beach') return 'beaches';
  if (tags.natural === 'peak' || tags.natural === 'waterfall' || tags.natural === 'valley')
    return 'mountains';
  if (tags.leisure === 'nature_reserve' || tags.boundary === 'national_park') return 'wildlife';
  if (tags.amenity === 'place_of_worship') return 'spiritual';
  if (tags.tourism === 'attraction' && tags.sport) return 'adventure';
  if (tags.historic) return 'heritage';
  return 'offbeat';
}

export async function fetchOverpassPlacesForBox(params: {
  south: number;
  west: number;
  north: number;
  east: number;
  limit?: number;
}): Promise<OverpassPlaceCandidate[]> {
  const { south, west, north, east, limit = 25 } = params;
  const query = `
    [out:json][timeout:25];
    (
      node["tourism"~"attraction|museum|viewpoint"]["name"](${south},${west},${north},${east});
      node["historic"~"fort|monument|palace|ruins|temple"]["name"](${south},${west},${north},${east});
      node["natural"~"waterfall|beach|peak"]["name"](${south},${west},${north},${east});
    );
    out center ${limit};
  `;

  const response = await fetch(OVERPASS_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
    body: `data=${encodeURIComponent(query)}`,
  });

  if (!response.ok) {
    throw new Error(`Overpass API failed with status ${response.status}`);
  }

  const json = (await response.json()) as {
    elements?: Array<{
      id: number;
      type: string;
      lat?: number;
      lon?: number;
      center?: { lat: number; lon: number };
      tags?: Record<string, string>;
    }>;
  };

  return (json.elements ?? [])
    .map((el): OverpassPlaceCandidate | null => {
      const tags = el.tags ?? {};
      const lat = el.lat ?? el.center?.lat;
      const lng = el.lon ?? el.center?.lon;
      if (!tags.name || lat == null || lng == null) return null;
      return {
        osmId: `${el.type}-${el.id}`,
        name: tags.name,
        lat,
        lng,
        category: inferCategory(tags),
        city: tags['addr:city'] || tags.is_in,
        wikidata: tags.wikidata,
        wikipedia: tags.wikipedia,
        openingHours: tags.opening_hours,
      };
    })
    .filter((item): item is OverpassPlaceCandidate => Boolean(item));
}
