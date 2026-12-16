export type DateSpotCategory = 'stargaze' | 'munchies' | 'music' | 'sanctuary' | 'escape';

export interface DateSpotEntry {
  id: string;
  title: string;
  note: string;
  category: DateSpotCategory;
  lat: number;
  lng: number;
  visited: boolean;
  placeId?: string;
}

export const DATE_SPOTS_STORAGE_KEY = 'slappy_universe_date_spots_v1';

export const SPOT_CATEGORY_META: Record<
  DateSpotCategory,
  { label: string; color: string; borderColor: string }
> = {
  stargaze: { label: 'Stargaze', color: '#a855f7', borderColor: '#d8b4fe' },
  munchies: { label: 'Late Bites', color: '#f59e0b', borderColor: '#fde68a' },
  music: { label: 'Vinyl & Live', color: '#06b6d4', borderColor: '#67e8f9' },
  sanctuary: { label: 'Bed Peace', color: '#f43f5e', borderColor: '#fda4af' },
  escape: { label: 'Road Escape', color: '#10b981', borderColor: '#6ee7b7' },
};

// User-authored couple memories & milestone coordinates
export const DEFAULT_DATE_SPOTS: DateSpotEntry[] = [
  {
    id: 'spot_joshua',
    title: 'Joshua Tree Tailgate Stargaze',
    note: 'Wrapped in wool blankets under turquoise Milky Way streaks playing ambient synths.',
    category: 'stargaze',
    lat: 34.1347,
    lng: -116.3131,
    visited: true,
  },
  {
    id: 'spot_pacific',
    title: 'Big Sur Sunset Pull-Out',
    note: 'Bucket-list coastal overlook for our portable DJ decks and neon sunset drive.',
    category: 'escape',
    lat: 36.2704,
    lng: -121.8081,
    visited: false,
  },
  {
    id: 'spot_silverlake',
    title: 'Midnight Vinyl & Burger Terrace',
    note: 'Caught in the summer downpour, laughing over truffle fries under a warm neon awning.',
    category: 'munchies',
    lat: 34.0869,
    lng: -118.2702,
    visited: true,
  },
  {
    id: 'spot_malibu',
    title: 'Acoustic Cove & Bed Peace Cliff',
    note: 'Slow mornings listening to waves with coffee mugs and Jhené Aiko on the speaker.',
    category: 'sanctuary',
    lat: 34.0259,
    lng: -118.7798,
    visited: false,
  },
];

export function createDateSpot(
  input: {
    title: string;
    note: string;
    category: DateSpotCategory;
    lat: number;
    lng: number;
  },
  id = `spot_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`
): DateSpotEntry | null {
  const title = input.title.trim().slice(0, 120);
  const note = input.note.trim().slice(0, 500);
  if (!title || !note) return null;
  if (!Number.isFinite(input.lat) || input.lat < -90 || input.lat > 90) return null;
  if (!Number.isFinite(input.lng) || input.lng < -180 || input.lng > 180) return null;

  return {
    id,
    title,
    note,
    category: input.category,
    lat: Number(input.lat.toFixed(6)),
    lng: Number(input.lng.toFixed(6)),
    visited: false,
  };
}

export function toggleDateSpotVisited(spots: DateSpotEntry[], spotId: string): DateSpotEntry[] {
  return spots.map((s) => (s.id === spotId ? { ...s, visited: !s.visited } : s));
}

export function deleteDateSpotById(spots: DateSpotEntry[], spotId: string): DateSpotEntry[] {
  return spots.filter((s) => s.id !== spotId);
}

export function filterDateSpots(spots: DateSpotEntry[], category: DateSpotCategory | 'all'): DateSpotEntry[] {
  if (category === 'all') return spots;
  return spots.filter((s) => s.category === category);
}
