import type { RegionAccent } from '@/contexts/RegionAccentContext';

export interface IndiaRegion {
  id: string;
  svgId: string;
  slug: string;
  name: string;
  kind: 'state' | 'ut';
  capital: string;
  regionAccent: RegionAccent;
  bestMonths: number[];
  bestSeasonLabel: string;
  tagline: string;
  lat: number;
  lng: number;
}

/**
 * Complete directory of all 28 States and 8 Union Territories of India.
 * svgId maps directly to @svg-maps/india path IDs.
 */
export const INDIA_REGIONS: IndiaRegion[] = [
  { id: 'an', svgId: 'an', slug: 'andaman-nicobar', name: 'Andaman & Nicobar Islands', kind: 'ut', capital: 'Port Blair', regionAccent: 'coast', bestMonths: [11, 12, 1, 2, 3, 4], bestSeasonLabel: 'Nov – Apr', tagline: 'Turquoise reefs, bioluminescent coves & cellular history', lat: 11.6234, lng: 92.7265 },
  { id: 'ap', svgId: 'ap', slug: 'andhra-pradesh', name: 'Andhra Pradesh', kind: 'state', capital: 'Amaravati', regionAccent: 'coast', bestMonths: [10, 11, 12, 1, 2], bestSeasonLabel: 'Oct – Feb', tagline: 'Araku coffee valleys, limestone caves & temple hills', lat: 16.5062, lng: 80.648 },
  { id: 'ar', svgId: 'ar', slug: 'arunachal-pradesh', name: 'Arunachal Pradesh', kind: 'state', capital: 'Itanagar', regionAccent: 'northeast', bestMonths: [10, 11, 12, 3, 4, 5], bestSeasonLabel: 'Oct – May', tagline: 'Tawang monastery passes & misty Ziro pine valleys', lat: 27.0844, lng: 93.6053 },
  { id: 'as', svgId: 'as', slug: 'assam', name: 'Assam', kind: 'state', capital: 'Dispur', regionAccent: 'northeast', bestMonths: [11, 12, 1, 2, 3, 4], bestSeasonLabel: 'Nov – Apr', tagline: 'Brahmaputra river islands, tea estates & one-horned rhinos', lat: 26.1445, lng: 91.7362 },
  { id: 'br', svgId: 'br', slug: 'bihar', name: 'Bihar', kind: 'state', capital: 'Patna', regionAccent: 'india', bestMonths: [10, 11, 12, 1, 2, 3], bestSeasonLabel: 'Oct – Mar', tagline: 'Bodh Gaya awakening, Nalanda ruins & Rajgir hills', lat: 25.5941, lng: 85.1376 },
  { id: 'ch', svgId: 'ch', slug: 'chandigarh', name: 'Chandigarh', kind: 'ut', capital: 'Chandigarh', regionAccent: 'india', bestMonths: [10, 11, 2, 3], bestSeasonLabel: 'Oct – Mar', tagline: 'Le Corbusier modernism, Rock Garden & Sukhna Lake', lat: 30.7333, lng: 76.7794 },
  { id: 'ct', svgId: 'ct', slug: 'chhattisgarh', name: 'Chhattisgarh', kind: 'state', capital: 'Raipur', regionAccent: 'northeast', bestMonths: [10, 11, 12, 1, 2], bestSeasonLabel: 'Oct – Feb', tagline: 'Chitrakote Niagara waterfalls & Bastar tribal forests', lat: 21.2514, lng: 81.6296 },
  { id: 'dnhdd', svgId: 'dd', slug: 'dadra-nagar-haveli-daman-diu', name: 'Dadra & Nagar Haveli and Daman & Diu', kind: 'ut', capital: 'Daman', regionAccent: 'coast', bestMonths: [10, 11, 12, 1, 2, 3], bestSeasonLabel: 'Oct – Mar', tagline: 'Portuguese sea forts, calm Arabian beaches & forest trails', lat: 20.3974, lng: 72.8328 },
  { id: 'dl', svgId: 'dl', slug: 'delhi', name: 'Delhi', kind: 'ut', capital: 'New Delhi', regionAccent: 'india', bestMonths: [10, 11, 12, 1, 2, 3], bestSeasonLabel: 'Oct – Mar', tagline: 'Mughal tombs, Old Delhi spice lanes & Lutyens boulevards', lat: 28.6139, lng: 77.209 },
  { id: 'ga', svgId: 'ga', slug: 'goa', name: 'Goa', kind: 'state', capital: 'Panaji', regionAccent: 'coast', bestMonths: [11, 12, 1, 2, 3], bestSeasonLabel: 'Nov – Mar', tagline: 'Latin quarters, palm coves & Western Ghats waterfalls', lat: 15.4909, lng: 73.8278 },
  { id: 'gj', svgId: 'gj', slug: 'gujarat', name: 'Gujarat', kind: 'state', capital: 'Gandhinagar', regionAccent: 'rajasthan', bestMonths: [11, 12, 1, 2], bestSeasonLabel: 'Nov – Feb', tagline: 'White Rann salt desert, Gir lions & carved stepwells', lat: 23.2156, lng: 72.6369 },
  { id: 'hr', svgId: 'hr', slug: 'haryana', name: 'Haryana', kind: 'state', capital: 'Chandigarh', regionAccent: 'india', bestMonths: [10, 11, 12, 1, 2, 3], bestSeasonLabel: 'Oct – Mar', tagline: 'Sultanpur wetlands, Morni hills & Kurukshetra heritage', lat: 30.7333, lng: 76.7794 },
  { id: 'hp', svgId: 'hp', slug: 'himachal-pradesh', name: 'Himachal Pradesh', kind: 'state', capital: 'Shimla', regionAccent: 'himalayas', bestMonths: [3, 4, 5, 6, 9, 10, 11], bestSeasonLabel: 'Mar – Jun, Sep – Nov', tagline: 'Spiti moonscapes, cedar valleys & alpine ridge trails', lat: 31.1048, lng: 77.1734 },
  { id: 'jk', svgId: 'jk', slug: 'jammu-kashmir', name: 'Jammu & Kashmir', kind: 'ut', capital: 'Srinagar', regionAccent: 'himalayas', bestMonths: [4, 5, 6, 7, 8, 9, 10], bestSeasonLabel: 'Apr – Oct', tagline: 'Dal Lake houseboats, Pahalgam meadows & saffron fields', lat: 34.0837, lng: 74.7973 },
  { id: 'jh', svgId: 'jh', slug: 'jharkhand', name: 'Jharkhand', kind: 'state', capital: 'Ranchi', regionAccent: 'northeast', bestMonths: [10, 11, 12, 1, 2], bestSeasonLabel: 'Oct – Feb', tagline: 'Hundru & Dassam waterfalls, Betla sal forests', lat: 23.3441, lng: 85.3096 },
  { id: 'ka', svgId: 'ka', slug: 'karnataka', name: 'Karnataka', kind: 'state', capital: 'Bengaluru', regionAccent: 'kerala', bestMonths: [10, 11, 12, 1, 2, 3], bestSeasonLabel: 'Oct – Mar', tagline: 'Hampi boulder temples, Coorg coffee mist & Jog Falls', lat: 12.9716, lng: 77.5946 },
  { id: 'kl', svgId: 'kl', slug: 'kerala', name: 'Kerala', kind: 'state', capital: 'Thiruvananthapuram', regionAccent: 'kerala', bestMonths: [9, 10, 11, 12, 1, 2, 3], bestSeasonLabel: 'Sep – Mar', tagline: 'Emerald backwaters, Munnar tea hills & spice coast', lat: 8.5241, lng: 76.9366 },
  { id: 'la', svgId: 'jk', slug: 'ladakh', name: 'Ladakh', kind: 'ut', capital: 'Leh', regionAccent: 'himalayas', bestMonths: [5, 6, 7, 8, 9], bestSeasonLabel: 'May – Sep', tagline: 'Pangong cobalt lakes, Nubra dunes & sky monasteries', lat: 34.1526, lng: 77.5771 },
  { id: 'ld', svgId: 'ld', slug: 'lakshadweep', name: 'Lakshadweep', kind: 'ut', capital: 'Kavaratti', regionAccent: 'coast', bestMonths: [10, 11, 12, 1, 2, 3, 4], bestSeasonLabel: 'Oct – Apr', tagline: 'Coral atolls, glass-clear lagoons & quiet island reefs', lat: 10.5667, lng: 72.6417 },
  { id: 'mp', svgId: 'mp', slug: 'madhya-pradesh', name: 'Madhya Pradesh', kind: 'state', capital: 'Bhopal', regionAccent: 'rajasthan', bestMonths: [10, 11, 12, 1, 2, 3], bestSeasonLabel: 'Oct – Mar', tagline: 'Khajuraho carvings, Bandhavgarh tigers & Mandu citadels', lat: 23.2599, lng: 77.4126 },
  { id: 'mh', svgId: 'mh', slug: 'maharashtra', name: 'Maharashtra', kind: 'state', capital: 'Mumbai', regionAccent: 'india', bestMonths: [10, 11, 12, 1, 2], bestSeasonLabel: 'Oct – Feb', tagline: 'Ajanta-Ellora rock caves, Sahyadri forts & Konkan cliffs', lat: 19.076, lng: 72.8777 },
  { id: 'mn', svgId: 'mn', slug: 'manipur', name: 'Manipur', kind: 'state', capital: 'Imphal', regionAccent: 'northeast', bestMonths: [10, 11, 12, 1, 2, 3], bestSeasonLabel: 'Oct – Mar', tagline: 'Loktak floating phumdis, Shirui lilies & Kangla fort', lat: 24.817, lng: 93.9368 },
  { id: 'ml', svgId: 'ml', slug: 'meghalaya', name: 'Meghalaya', kind: 'state', capital: 'Shillong', regionAccent: 'northeast', bestMonths: [10, 11, 12, 1, 2, 3, 4], bestSeasonLabel: 'Oct – Apr', tagline: 'Living root bridges, Nohkalikai falls & Dawki emerald river', lat: 25.5788, lng: 91.8933 },
  { id: 'mz', svgId: 'mz', slug: 'mizoram', name: 'Mizoram', kind: 'state', capital: 'Aizawl', regionAccent: 'northeast', bestMonths: [11, 12, 1, 2, 3], bestSeasonLabel: 'Nov – Mar', tagline: 'Phawngpui Blue Mountain, bamboo ridges & Vantawng falls', lat: 23.7271, lng: 92.7176 },
  { id: 'nl', svgId: 'nl', slug: 'nagaland', name: 'Nagaland', kind: 'state', capital: 'Kohima', regionAccent: 'northeast', bestMonths: [10, 11, 12, 1, 2, 3], bestSeasonLabel: 'Oct – Mar', tagline: 'Dzükou bamboo valley, Hornbill heritage & Naga hills', lat: 25.6751, lng: 94.1086 },
  { id: 'or', svgId: 'or', slug: 'odisha', name: 'Odisha', kind: 'state', capital: 'Bhubaneswar', regionAccent: 'coast', bestMonths: [10, 11, 12, 1, 2], bestSeasonLabel: 'Oct – Feb', tagline: 'Konark Sun Temple, Chilika dolphins & sacred Puri sands', lat: 20.2961, lng: 85.8245 },
  { id: 'py', svgId: 'py', slug: 'puducherry', name: 'Puducherry', kind: 'ut', capital: 'Puducherry', regionAccent: 'coast', bestMonths: [10, 11, 12, 1, 2, 3], bestSeasonLabel: 'Oct – Mar', tagline: 'Mustard French villas, Promenade sunrise & Auroville', lat: 11.9416, lng: 79.8083 },
  { id: 'pb', svgId: 'pb', slug: 'punjab', name: 'Punjab', kind: 'state', capital: 'Chandigarh', regionAccent: 'india', bestMonths: [10, 11, 12, 1, 2, 3], bestSeasonLabel: 'Oct – Mar', tagline: 'Golden Temple reflections, Amritsar kulchas & heritage farms', lat: 31.634, lng: 74.8723 },
  { id: 'rj', svgId: 'rj', slug: 'rajasthan', name: 'Rajasthan', kind: 'state', capital: 'Jaipur', regionAccent: 'rajasthan', bestMonths: [10, 11, 12, 1, 2, 3], bestSeasonLabel: 'Oct – Mar', tagline: 'Amber & Mehrangarh forts, Thar dunes & Udaipur lakes', lat: 26.9124, lng: 75.7873 },
  { id: 'sk', svgId: 'sk', slug: 'sikkim', name: 'Sikkim', kind: 'state', capital: 'Gangtok', regionAccent: 'himalayas', bestMonths: [3, 4, 5, 10, 11, 12], bestSeasonLabel: 'Mar – May, Oct – Dec', tagline: 'Kanchenjunga sunrises, Gurudongmar & rhododendron trails', lat: 27.3314, lng: 88.6138 },
  { id: 'tn', svgId: 'tn', slug: 'tamil-nadu', name: 'Tamil Nadu', kind: 'state', capital: 'Chennai', regionAccent: 'coast', bestMonths: [11, 12, 1, 2, 3], bestSeasonLabel: 'Nov – Mar', tagline: 'Dravidian gopurams, Nilgiri toy train & Chettinad kitchens', lat: 13.0827, lng: 80.2707 },
  { id: 'tg', svgId: 'tg', slug: 'telangana', name: 'Telangana', kind: 'state', capital: 'Hyderabad', regionAccent: 'india', bestMonths: [10, 11, 12, 1, 2], bestSeasonLabel: 'Oct – Feb', tagline: 'Golconda acoustics, Charminar bazaars & Ramappa craft', lat: 17.385, lng: 78.4867 },
  { id: 'tr', svgId: 'tr', slug: 'tripura', name: 'Tripura', kind: 'state', capital: 'Agartala', regionAccent: 'northeast', bestMonths: [10, 11, 12, 1, 2, 3], bestSeasonLabel: 'Oct – Mar', tagline: 'Neermahal water palace, Unakoti rock reliefs & bamboo craft', lat: 23.8315, lng: 91.2868 },
  { id: 'up', svgId: 'up', slug: 'uttar-pradesh', name: 'Uttar Pradesh', kind: 'state', capital: 'Lucknow', regionAccent: 'india', bestMonths: [10, 11, 12, 1, 2, 3], bestSeasonLabel: 'Oct – Mar', tagline: 'Taj Mahal dawn, Varanasi ghats & Awadhi culinary courts', lat: 26.8467, lng: 80.9462 },
  { id: 'ut', svgId: 'ut', slug: 'uttarakhand', name: 'Uttarakhand', kind: 'state', capital: 'Dehradun', regionAccent: 'himalayas', bestMonths: [3, 4, 5, 6, 9, 10, 11], bestSeasonLabel: 'Mar – Jun, Sep – Nov', tagline: 'Valley of Flowers, Rishikesh rapids & Nanda Devi peaks', lat: 30.3165, lng: 78.0322 },
  { id: 'wb', svgId: 'wb', slug: 'west-bengal', name: 'West Bengal', kind: 'state', capital: 'Kolkata', regionAccent: 'northeast', bestMonths: [10, 11, 12, 1, 2, 3], bestSeasonLabel: 'Oct – Mar', tagline: 'Darjeeling tea slopes, Sundarbans creeks & Kolkata heritage', lat: 22.5726, lng: 88.3639 },
];

export const MAJOR_START_CITIES = [
  'New Delhi',
  'Mumbai',
  'Bengaluru',
  'Chennai',
  'Kolkata',
  'Hyderabad',
  'Pune',
  'Ahmedabad',
  'Jaipur',
  'Kochi',
  'Chandigarh',
  'Lucknow',
  'Guwahati',
  'Bhopal',
  'Bhubaneswar',
  'Patna',
  'Srinagar',
  'Dehradun',
  'Panaji',
  'Thiruvananthapuram',
];

export function getRegionBySvgId(svgId: string): IndiaRegion | undefined {
  if (svgId === 'dn') {
    return INDIA_REGIONS.find((r) => r.id === 'dnhdd');
  }
  return INDIA_REGIONS.find((r) => r.svgId === svgId);
}

export function getRegionBySlug(slug: string): IndiaRegion | undefined {
  return INDIA_REGIONS.find((r) => r.slug === slug);
}
