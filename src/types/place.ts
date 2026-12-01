export type PlaceCategory =
  | 'heritage'
  | 'beaches'
  | 'mountains'
  | 'wildlife'
  | 'spiritual'
  | 'food'
  | 'adventure'
  | 'offbeat';

export interface Place {
  id: string;
  slug: string;
  name: string;
  stateSlug: string;
  stateName: string;
  city: string;
  category: PlaceCategory;
  lat: number;
  lng: number;
  summary: string;
  description: string;
  image: string;
  imageCredit: string;
  blurColor: string;
  bestMonths: number[];
  bestMonthsLabel: string;
  visitDurationMin: number;
  entryFeeIndian: number;
  entryFeeForeign: number;
  entryFeeChild: number;
  openingHours: string; // e.g. "08:00-17:30" or "00:00-23:59"
  closedDay?: string;
  tips: string[];
}
