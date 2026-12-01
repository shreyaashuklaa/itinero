import type { Place, PlaceCategory } from '@/types/place';

export interface CompactPlaceSeed {
  name: string;
  city: string;
  category: PlaceCategory;
  lat: number;
  lng: number;
  summary: string;
  bestMonths?: number[];
  bestMonthsLabel?: string;
  durationMin?: number;
  feeIn?: number;
  feeForeign?: number;
  feeChild?: number;
  hours?: string;
  tip?: string;
  image?: string;
  credit?: string;
}

interface PhotoPreset {
  image: string;
  credit: string;
  blur: string;
}

const CATEGORY_PHOTO_POOLS: Record<PlaceCategory, PhotoPreset[]> = {
  heritage: [
    {
      image: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=900&q=80',
      credit: 'Unsplash License',
      blur: '#7A4933',
    },
    {
      image: 'https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=900&q=80',
      credit: 'Unsplash License',
      blur: '#8C4E2C',
    },
    {
      image: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=900&q=80',
      credit: 'Unsplash License',
      blur: '#9C5536',
    },
    {
      image: 'https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=900&q=80',
      credit: 'Unsplash License',
      blur: '#6F4A36',
    },
    {
      image: 'https://images.unsplash.com/photo-1603262110263-fb0112e7cc33?auto=format&fit=crop&w=900&q=80',
      credit: 'Unsplash License',
      blur: '#834D38',
    },
    {
      image: 'https://images.unsplash.com/photo-1620766165457-a8025baa82e0?auto=format&fit=crop&w=900&q=80',
      credit: 'Unsplash License',
      blur: '#7F5235',
    },
  ],
  beaches: [
    {
      image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=900&q=80',
      credit: 'Unsplash License',
      blur: '#0F6466',
    },
    {
      image: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=900&q=80',
      credit: 'Unsplash License',
      blur: '#135D54',
    },
  ],
  mountains: [
    {
      image: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=900&q=80',
      credit: 'Unsplash License',
      blur: '#1A5276',
    },
    {
      image: 'https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=900&q=80',
      credit: 'Unsplash License',
      blur: '#264B63',
    },
    {
      image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=900&q=80',
      credit: 'Unsplash License',
      blur: '#23493E',
    },
  ],
  wildlife: [
    {
      image: 'https://images.unsplash.com/photo-1549366021-9f761d450615?auto=format&fit=crop&w=900&q=80',
      credit: 'Unsplash License',
      blur: '#3B5E2B',
    },
    {
      image: 'https://images.unsplash.com/photo-1589308078059-be1415eab4c3?auto=format&fit=crop&w=900&q=80',
      credit: 'Unsplash License',
      blur: '#2E5634',
    },
  ],
  spiritual: [
    {
      image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Dashashwamedh_Ghat_Varanasi.jpg?width=900',
      credit: 'Wikimedia Commons',
      blur: '#7C3E26',
    },
    {
      image: 'https://images.unsplash.com/photo-1590766940554-634a7ed41450?auto=format&fit=crop&w=900&q=80',
      credit: 'Unsplash License',
      blur: '#7B462C',
    },
  ],
  food: [
    {
      image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=900&q=80',
      credit: 'Unsplash License',
      blur: '#7A3E1D',
    },
  ],
  adventure: [
    {
      image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=900&q=80',
      credit: 'Unsplash License',
      blur: '#23493E',
    },
    {
      image: 'https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?auto=format&fit=crop&w=900&q=80',
      credit: 'Unsplash License',
      blur: '#1C544B',
    },
  ],
  offbeat: [
    {
      image: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=900&q=80',
      credit: 'Unsplash License',
      blur: '#135D54',
    },
    {
      image: 'https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?auto=format&fit=crop&w=900&q=80',
      credit: 'Unsplash License',
      blur: '#1F4F46',
    },
    {
      image: 'https://images.unsplash.com/photo-1589308078059-be1415eab4c3?auto=format&fit=crop&w=900&q=80',
      credit: 'Unsplash License',
      blur: '#2E5634',
    },
  ],
};

const TROPICAL_HILL_STATES = new Set([
  'kerala',
  'karnataka',
  'tamil-nadu',
  'maharashtra',
  'goa',
  'madhya-pradesh',
  'gujarat',
  'odisha',
  'andhra-pradesh',
  'telangana',
  'meghalaya',
  'mizoram',
  'tripura',
  'nagaland',
  'manipur',
  'chhattisgarh',
  'jharkhand',
]);

const TROPICAL_HILL_POOL: PhotoPreset[] = [
  {
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Tea_plantations_in_Munnar.jpg?width=900',
    credit: 'Wikimedia Commons',
    blur: '#1F5B3D',
  },
  {
    image: 'https://images.unsplash.com/photo-1589308078059-be1415eab4c3?auto=format&fit=crop&w=900&q=80',
    credit: 'Unsplash License',
    blur: '#2E5634',
  },
  {
    image: 'https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?auto=format&fit=crop&w=900&q=80',
    credit: 'Unsplash License',
    blur: '#1C544B',
  },
];

function pickPhoto(stateSlug: string, category: PlaceCategory, idx: number): PhotoPreset {
  if (category === 'mountains' && TROPICAL_HILL_STATES.has(stateSlug)) {
    return TROPICAL_HILL_POOL[idx % TROPICAL_HILL_POOL.length];
  }
  const pool = CATEGORY_PHOTO_POOLS[category];
  const offset = stateSlug === 'rajasthan' && idx === 0 ? 1 : idx;
  return pool[offset % pool.length];
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function buildStatePlaces(
  stateSlug: string,
  stateName: string,
  defaultMonths: number[],
  defaultSeasonLabel: string,
  items: CompactPlaceSeed[]
): Place[] {
  return items.map((item, idx) => {
    const slug = `${slugify(item.name)}-${stateSlug}`;
    const media = pickPhoto(stateSlug, item.category, idx);
    const feeIn = item.feeIn ?? 0;
    return {
      id: `${stateSlug}-${idx + 1}-${slugify(item.name).slice(0, 18)}`,
      slug,
      name: item.name,
      stateSlug,
      stateName,
      city: item.city,
      category: item.category,
      lat: item.lat,
      lng: item.lng,
      summary: item.summary,
      description: `${item.summary} Located in ${item.city}, ${stateName}, it is best experienced during ${
        item.bestMonthsLabel ?? defaultSeasonLabel
      } with roughly ${Math.round(((item.durationMin ?? 90) / 60) * 10) / 10} hours set aside for unhurried exploration.`,
      image: item.image ?? media.image,
      imageCredit: item.credit ?? media.credit,
      blurColor: media.blur,
      bestMonths: item.bestMonths ?? defaultMonths,
      bestMonthsLabel: item.bestMonthsLabel ?? defaultSeasonLabel,
      visitDurationMin: item.durationMin ?? 90,
      entryFeeIndian: feeIn,
      entryFeeForeign: item.feeForeign ?? (feeIn > 0 ? Math.max(feeIn * 5, 250) : 0),
      entryFeeChild: item.feeChild ?? (feeIn > 20 ? Math.round(feeIn * 0.4) : 0),
      openingHours: item.hours ?? '08:00-18:00',
      tips: [
        item.tip ??
          `Start early in the morning for softer light and shorter queues in ${item.city}.`,
      ],
    };
  });
}
