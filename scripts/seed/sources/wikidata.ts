/**
 * Free Wikipedia REST API & Wikidata enrichment helper for place summaries and Wikimedia Commons images.
 */

export interface WikiEnrichment {
  summary?: string;
  imageUrl?: string;
  imageCredit?: string;
}

export async function fetchWikipediaSummary(titleOrTag: string): Promise<WikiEnrichment> {
  const cleanTitle = titleOrTag.includes(':')
    ? titleOrTag.split(':').slice(1).join(':')
    : titleOrTag;

  const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
    cleanTitle.replace(/\s+/g, '_')
  )}`;

  const res = await fetch(url, {
    headers: { 'User-Agent': 'ItineroIndiaTravelGuide/1.0 (open-data-seeder)' },
  });

  if (!res.ok) return {};

  const data = (await res.json()) as {
    extract?: string;
    thumbnail?: { source?: string };
    originalimage?: { source?: string };
  };

  return {
    summary: data.extract?.slice(0, 260),
    imageUrl: data.thumbnail?.source || data.originalimage?.source,
    imageCredit: data.thumbnail?.source ? 'Wikimedia Commons' : undefined,
  };
}
