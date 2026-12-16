export type PoemMood = 'bed_peace' | 'late_night' | 'velvet' | 'cosmic' | 'playful';
export type PoemAuthor = 'Mr. Slappy' | 'Mrs. Slappy' | 'Both';

export interface PoemEntry {
  id: string;
  title: string;
  body: string;
  mood: PoemMood;
  author: PoemAuthor;
  isFavorite: boolean;
  coverColor: string;
  updatedAt: string;
}

export const POEMS_STORAGE_KEY = 'slappy_poems_collection_v1';

export const POEM_MOOD_META: Record<
  PoemMood,
  { label: string; accent: string; badgeClass: string; coverGradient: string }
> = {
  bed_peace: {
    label: 'Bed Peace',
    accent: '#fbbf24',
    badgeClass: 'text-amber-300 border-amber-400/40 bg-amber-950/50',
    coverGradient: 'from-amber-900/50 via-stone-900 to-slate-950',
  },
  late_night: {
    label: 'Late Night',
    accent: '#38bdf8',
    badgeClass: 'text-cyan-300 border-cyan-400/40 bg-cyan-950/50',
    coverGradient: 'from-cyan-900/50 via-indigo-950 to-slate-950',
  },
  velvet: {
    label: 'Velvet Love',
    accent: '#f43f5e',
    badgeClass: 'text-rose-300 border-rose-400/40 bg-rose-950/50',
    coverGradient: 'from-rose-900/50 via-purple-950 to-slate-950',
  },
  cosmic: {
    label: 'Cosmic Drift',
    accent: '#a855f7',
    badgeClass: 'text-purple-300 border-purple-400/40 bg-purple-950/50',
    coverGradient: 'from-purple-900/50 via-indigo-950 to-slate-950',
  },
  playful: {
    label: 'Inside Joke',
    accent: '#10b981',
    badgeClass: 'text-emerald-300 border-emerald-400/40 bg-emerald-950/50',
    coverGradient: 'from-emerald-900/45 via-slate-900 to-slate-950',
  },
};

export const DEFAULT_POEMS: PoemEntry[] = [
  {
    id: 'poem_bed_peace',
    title: 'Sunday on the White Duvet',
    body: `Sunlight spills across the balcony rail,
coffee steam curls where acoustic chords sail.
No alarms ringing, no rush in our chest,
just your hand in mine and the city at rest.

Let the noise down on fifth stay frantic and fast,
up here in Bed Peace every second will last.`,
    mood: 'bed_peace',
    author: 'Mrs. Slappy',
    isFavorite: true,
    coverColor: '#fbbf24',
    updatedAt: 'Nov 2026',
  },
  {
    id: 'poem_fridge_light',
    title: '2:15 AM Fridge Constellation',
    body: `You swore you only walked in for ice,
then opened the crisper drawer twice.
Barefoot silhouette bathed in pale cool blue,
splitting the last glazed roll right in two.

Pixel sat witness beside the stove,
keeping score of the midnight snacks we stole.`,
    mood: 'playful',
    author: 'Mr. Slappy',
    isFavorite: true,
    coverColor: '#10b981',
    updatedAt: 'Nov 2026',
  },
  {
    id: 'poem_joshua_sky',
    title: 'Tailgate Beneath Joshua Tree',
    body: `Wool blankets draped over dusty steel,
desert wind teaching the heart how to kneel.
Turquoise ribbons torn through velvet black,
every shooting star tracing our way back.

Two mugs cooling by a copper lantern flame,
whispering futures without needing a name.`,
    mood: 'cosmic',
    author: 'Both',
    isFavorite: false,
    coverColor: '#a855f7',
    updatedAt: 'Oct 2026',
  },
  {
    id: 'poem_velvet_vinyl',
    title: 'Turntable at Zero-Three-Hundred',
    body: `Needle drops softly into indigo haze,
basslines humming through our favorite days.
You dance by the window in oversized fleece,
turning chaos and thunder into instant peace.`,
    mood: 'velvet',
    author: 'Mr. Slappy',
    isFavorite: false,
    coverColor: '#f43f5e',
    updatedAt: 'Oct 2026',
  },
];

export function filterPoems(
  poems: PoemEntry[],
  moodFilter: PoemMood | 'all',
  searchQuery: string,
  favoritesOnly: boolean
): PoemEntry[] {
  const q = searchQuery.trim().toLowerCase();
  return poems.filter((p) => {
    if (favoritesOnly && !p.isFavorite) return false;
    if (moodFilter !== 'all' && p.mood !== moodFilter) return false;
    if (!q) return true;
    return (
      p.title.toLowerCase().includes(q) ||
      p.body.toLowerCase().includes(q) ||
      p.author.toLowerCase().includes(q)
    );
  });
}

export function createPoemEntry(
  input: {
    title: string;
    body: string;
    mood: PoemMood;
    author: PoemAuthor;
  },
  id = `poem_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
  dateLabel = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
): PoemEntry | null {
  const title = input.title.trim().slice(0, 120);
  const body = input.body.trim().slice(0, 4000);
  if (!title || !body) return null;

  return {
    id,
    title,
    body,
    mood: input.mood,
    author: input.author,
    isFavorite: false,
    coverColor: POEM_MOOD_META[input.mood]?.accent || '#fbbf24',
    updatedAt: dateLabel,
  };
}

export function togglePoemFavoriteById(poems: PoemEntry[], poemId: string): PoemEntry[] {
  return poems.map((p) => (p.id === poemId ? { ...p, isFavorite: !p.isFavorite } : p));
}

export function deletePoemById(poems: PoemEntry[], poemId: string): PoemEntry[] {
  return poems.filter((p) => p.id !== poemId);
}

export function getPoemReadingStats(body: string): { lines: number; words: number; stanzas: number } {
  const trimmed = body.trim();
  if (!trimmed) return { lines: 0, words: 0, stanzas: 0 };
  const lines = trimmed.split(/\r?\n/).filter((l) => l.trim().length > 0).length;
  const words = trimmed.split(/\s+/).filter(Boolean).length;
  const stanzas = trimmed.split(/\r?\n\s*\r?\n/).filter((s) => s.trim().length > 0).length;
  return { lines, words, stanzas };
}

export function normalizeStoredPoems(raw: unknown): PoemEntry[] {
  if (!Array.isArray(raw)) {
    return DEFAULT_POEMS.map((p) => ({ ...p }));
  }
  const validMoods = new Set<PoemMood>(['bed_peace', 'late_night', 'velvet', 'cosmic', 'playful']);
  const validAuthors = new Set<PoemAuthor>(['Mr. Slappy', 'Mrs. Slappy', 'Both']);

  return raw
    .filter((item): item is PoemEntry => Boolean(item && typeof (item as PoemEntry).id === 'string' && typeof (item as PoemEntry).title === 'string' && typeof (item as PoemEntry).body === 'string'))
    .map((p) => ({
      id: p.id,
      title: p.title.slice(0, 120),
      body: p.body.slice(0, 4000),
      mood: validMoods.has(p.mood) ? p.mood : 'bed_peace',
      author: validAuthors.has(p.author) ? p.author : 'Both',
      isFavorite: Boolean(p.isFavorite),
      coverColor: typeof p.coverColor === 'string' ? p.coverColor : '#fbbf24',
      updatedAt: typeof p.updatedAt === 'string' ? p.updatedAt : 'Recent',
    }));
}
