export type PolaroidFilterId = 'original' | 'vintage' | 'bw' | 'sepia' | 'neon';

export interface PolaroidFilterPreset {
  id: PolaroidFilterId;
  label: string;
  cssFilter: string;
  overlayClass: string;
}

export const POLAROID_FILTERS: PolaroidFilterPreset[] = [
  {
    id: 'original',
    label: 'Original',
    cssFilter: 'contrast(1.04) saturate(1.05)',
    overlayClass: 'bg-gradient-to-tr from-amber-500/10 via-transparent to-rose-500/10',
  },
  {
    id: 'vintage',
    label: 'Vintage',
    cssFilter: 'sepia(0.35) contrast(1.12) brightness(0.96) saturate(0.85)',
    overlayClass: 'bg-gradient-to-br from-amber-400/20 via-transparent to-rose-900/20',
  },
  {
    id: 'bw',
    label: 'Black & White',
    cssFilter: 'grayscale(1) contrast(1.22) brightness(1.02)',
    overlayClass: 'bg-gradient-to-tr from-slate-900/15 via-transparent to-white/10',
  },
  {
    id: 'sepia',
    label: 'Sepia',
    cssFilter: 'sepia(0.88) contrast(1.08) brightness(0.95)',
    overlayClass: 'bg-amber-700/15',
  },
  {
    id: 'neon',
    label: 'Neon Pop',
    cssFilter: 'saturate(1.65) contrast(1.16) hue-rotate(-10deg) brightness(1.04)',
    overlayClass: 'bg-gradient-to-tr from-fuchsia-500/15 via-transparent to-cyan-400/15',
  },
];

export interface PolaroidComment {
  id: string;
  text: string;
  createdAt: string;
}

export interface PolaroidMemory {
  id: string;
  title: string;
  date: string;
  imageUrl: string;
  story: string;
  author: 'Mr. Slappy' | 'Mrs. Slappy' | 'Both';
  category: 'late_night' | 'bed_peace' | 'adventure' | 'inside_joke' | 'milestone';
  associatedTrack?: string;
  likes: number;
  rotationDeg: number;
  tapeColor?: string;
  filter?: PolaroidFilterId;
  comments?: PolaroidComment[];
}

export const POLAROID_STORAGE_KEY = 'slappy_polaroid_memories_v1';
export const MAX_COMMENT_LENGTH = 140;

export const DEFAULT_POLAROID_MEMORIES: PolaroidMemory[] = [
  {
    id: 'pol_1',
    title: 'Midnight Kitchen Cookie Raid',
    date: 'Nov 3, 2026 · 2:15 AM',
    imageUrl: '/images/slappy_vibes_poster_1793954947574.jpg',
    story:
      'Mrs. Slappy promised she was only getting "one glass of ice water." Ten minutes later, half the cookie container was gone, Pixel was sitting on the counter begging for crumbs, and we were laughing in the dark glow of the fridge.',
    author: 'Mr. Slappy',
    category: 'late_night',
    associatedTrack: 'Midnight Lo-fi Pulse',
    likes: 14,
    rotationDeg: -2.5,
    tapeColor: 'rgba(244, 63, 94, 0.65)',
    filter: 'original',
    comments: [],
  },
  {
    id: 'pol_2',
    title: 'Bed Peace Sunday Acoustic Jam',
    date: 'Oct 28, 2026 · 11:30 AM',
    imageUrl: '/images/bed_peace_poster_1793954947404.jpg',
    story:
      'Acoustic chords bouncing softly off the bedroom ceiling while warm autumn sunlight streamed across the white duvet. Jhené Aiko playing on loop, coffee brewing, nowhere else in the universe we needed to be.',
    author: 'Mrs. Slappy',
    category: 'bed_peace',
    associatedTrack: 'Bed Peace & Sweet Herbs',
    likes: 28,
    rotationDeg: 3.0,
    tapeColor: 'rgba(251, 191, 36, 0.7)',
    filter: 'original',
    comments: [],
  },
  {
    id: 'pol_3',
    title: 'The Nano Banana Heist',
    date: 'Oct 14, 2026 · 4:20 PM',
    imageUrl: '/images/nano_banana_art_1793954946983.jpg',
    story:
      'Found this ridiculous golden pop art print in the underground gallery district. We giggled for 20 minutes straight until gallery security asked if we needed assistance. Bought it immediately for our loft back wall.',
    author: 'Both',
    category: 'inside_joke',
    associatedTrack: 'Quantum Chaos Funk',
    likes: 19,
    rotationDeg: -1.8,
    tapeColor: 'rgba(56, 189, 248, 0.7)',
    filter: 'original',
    comments: [],
  },
  {
    id: 'pol_4',
    title: 'Sunset Balcony City Skyline',
    date: 'Sep 22, 2026 · 7:45 PM',
    imageUrl:
      'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600"><defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="%231e1b4b"/><stop offset="45%" stop-color="%23701a75"/><stop offset="75%" stop-color="%23f43f5e"/><stop offset="100%" stop-color="%23f59e0b"/></linearGradient></defs><rect width="600" height="600" fill="url(%23g1)"/><circle cx="300" cy="420" r="140" fill="%23fbbf24" opacity="0.85"/><path d="M40 600 L40 380 L100 380 L100 600 Z M120 600 L120 310 L180 310 L180 600 Z M200 600 L200 240 L260 240 L260 600 Z M280 600 L280 290 L340 290 L340 600 Z M360 600 L360 350 L430 350 L430 600 Z M450 600 L450 220 L520 220 L520 600 Z M540 600 L540 400 L580 400 L580 600 Z" fill="%23090514"/><circle cx="120" cy="110" r="2" fill="%23fff"/><circle cx="240" cy="70" r="2.5" fill="%23fff"/><circle cx="480" cy="95" r="1.5" fill="%23fff"/><circle cx="410" cy="140" r="2" fill="%23fff"/><path d="M0 550 L600 550 L600 600 L0 600 Z" fill="%23110726"/><path d="M220 540 L240 490 L270 490 L260 540 Z M330 540 L340 480 L370 480 L360 540 Z" fill="%2338bdf8" opacity="0.8"/></svg>',
    story:
      'Standing on the edge of the sunset balcony as the city skyline lights flickered to life in neon pink and cyan. Cool autumn breeze, a freshly rolled Bed Peace joint, and that feeling that everything is going to be amazing.',
    author: 'Both',
    category: 'adventure',
    associatedTrack: 'Sunset Balcony Stargaze',
    likes: 31,
    rotationDeg: 2.2,
    tapeColor: 'rgba(168, 85, 247, 0.7)',
    filter: 'original',
    comments: [],
  },
  {
    id: 'pol_5',
    title: 'Waffle House Parking Lot Dance',
    date: 'Aug 14, 2026 · 3:32 AM',
    imageUrl:
      'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600"><defs><radialGradient id="r1" cx="50%" cy="30%" r="70%"><stop offset="0%" stop-color="%2338bdf8" stop-opacity="0.4"/><stop offset="50%" stop-color="%231e1b4b"/><stop offset="100%" stop-color="%2305020a"/></radialGradient></defs><rect width="600" height="600" fill="url(%23r1)"/><rect x="150" y="80" width="300" height="90" rx="10" fill="%23eab308"/><text x="300" y="140" font-family="sans-serif" font-weight="900" font-size="34" fill="%23000" text-anchor="middle" letter-spacing="4">WAFFLE HOUSE</text><ellipse cx="300" cy="460" rx="220" ry="40" fill="%231e293b" opacity="0.6"/><circle cx="270" cy="380" r="28" fill="%23f43f5e"/><rect x="256" y="408" width="28" height="55" rx="6" fill="%23f43f5e"/><circle cx="330" cy="370" r="28" fill="%2338bdf8"/><rect x="316" y="398" width="28" height="65" rx="6" fill="%2338bdf8"/><path d="M284 415 L316 415" stroke="%23fbbf24" stroke-width="6" stroke-linecap="round"/><circle cx="100" cy="220" r="1.5" fill="%23fff" opacity="0.6"/><circle cx="500" cy="240" r="1.5" fill="%23fff" opacity="0.6"/></svg>',
    story:
      'Drenched from an impromptu summer thunderstorm, eating hashbrowns scattered, smothered and peppered in the car. Mrs. Slappy pulled Mr. Slappy into the empty parking lot to slow-dance under the buzzing yellow sign.',
    author: 'Mrs. Slappy',
    category: 'milestone',
    associatedTrack: 'Cyberpunk Nightclub Rave',
    likes: 42,
    rotationDeg: -3.2,
    tapeColor: 'rgba(234, 179, 8, 0.75)',
    filter: 'original',
    comments: [],
  },
  {
    id: 'pol_6',
    title: 'Pixel Hacking the DJ Decks',
    date: 'Jul 29, 2026 · 1:12 AM',
    imageUrl:
      'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600"><rect width="600" height="600" fill="%230f0a1c"/><circle cx="300" cy="300" r="220" fill="%231e1338"/><rect x="120" y="340" width="360" height="150" rx="16" fill="%23090514" stroke="%2338bdf8" stroke-width="4"/><circle cx="210" cy="415" r="50" fill="%2318181b" stroke="%23f43f5e" stroke-width="4"/><circle cx="390" cy="415" r="50" fill="%2318181b" stroke="%2338bdf8" stroke-width="4"/><ellipse cx="300" cy="240" rx="55" ry="65" fill="%230f172a" stroke="%2338bdf8" stroke-width="4"/><circle cx="282" cy="235" r="10" fill="%2338bdf8"/><circle cx="318" cy="235" r="10" fill="%2338bdf8"/><ellipse cx="300" cy="155" rx="45" ry="12" fill="none" stroke="%2338bdf8" stroke-width="5"/><path d="M255 185 L245 155 L270 170 Z M345 185 L355 155 L330 170 Z" fill="%23f59e0b"/><text x="300" y="530" font-family="monospace" font-size="20" font-weight="bold" fill="%23f43f5e" text-anchor="middle">PIXEL: BASS BOOSTED 9000%</text></svg>',
    story:
      'We woke up to deep bass vibrations rattling the loft floorboards. We tiptoed downstairs to find Pixel balancing on the mixer crossfader with his cybernetic halo spinning at maximum overdrive. He gave us star eyes and refused to stop.',
    author: 'Mr. Slappy',
    category: 'inside_joke',
    associatedTrack: 'Quantum Chaos Funk',
    likes: 37,
    rotationDeg: 1.5,
    tapeColor: 'rgba(56, 189, 248, 0.8)',
    filter: 'original',
    comments: [],
  },
];

export function isValidPolaroidFilterId(value: unknown): value is PolaroidFilterId {
  return typeof value === 'string' && POLAROID_FILTERS.some((f) => f.id === value);
}

export function getPolaroidFilterPreset(filterId?: PolaroidFilterId | string): PolaroidFilterPreset {
  return POLAROID_FILTERS.find((f) => f.id === filterId) || POLAROID_FILTERS[0];
}

export function cycleMemoryFilter(
  memories: PolaroidMemory[],
  memoryId: string
): { memories: PolaroidMemory[]; nextFilter: PolaroidFilterPreset } {
  let nextFilter = POLAROID_FILTERS[0];
  const updated = memories.map((m) => {
    if (m.id !== memoryId) return m;
    const currentIdx = POLAROID_FILTERS.findIndex((f) => f.id === (m.filter || 'original'));
    const nextIdx = currentIdx === -1 ? 1 % POLAROID_FILTERS.length : (currentIdx + 1) % POLAROID_FILTERS.length;
    nextFilter = POLAROID_FILTERS[nextIdx];
    return {
      ...m,
      filter: nextFilter.id,
    };
  });

  return { memories: updated, nextFilter };
}

export function normalizeStoredMemories(raw: unknown): PolaroidMemory[] {
  if (!Array.isArray(raw)) {
    return DEFAULT_POLAROID_MEMORIES.map((m) => ({
      ...m,
      filter: m.filter || 'original',
      comments: [...(m.comments || [])],
    }));
  }

  return raw.map((item) => {
    const m = item as PolaroidMemory;
    const comments = Array.isArray(m.comments)
      ? m.comments.filter(
          (c): c is PolaroidComment =>
            Boolean(c && typeof c.id === 'string' && typeof c.text === 'string' && c.text.trim().length > 0)
        )
      : [];
    return {
      ...m,
      filter: isValidPolaroidFilterId(m.filter) ? m.filter : 'original',
      comments,
    };
  });
}

export function deleteMemoryById(
  memories: PolaroidMemory[],
  memoryId: string,
  currentIndex: number
): { memories: PolaroidMemory[]; nextIndex: number; removed: PolaroidMemory | null } {
  const removeIdx = memories.findIndex((m) => m.id === memoryId);
  if (removeIdx === -1) {
    return { memories, nextIndex: currentIndex, removed: null };
  }

  const removed = memories[removeIdx];
  const nextMemories = memories.filter((m) => m.id !== memoryId);

  if (nextMemories.length === 0) {
    return { memories: nextMemories, nextIndex: 0, removed };
  }

  let nextIndex = currentIndex;
  if (removeIdx < currentIndex) {
    nextIndex = currentIndex - 1;
  } else if (currentIndex >= nextMemories.length) {
    nextIndex = nextMemories.length - 1;
  }

  return {
    memories: nextMemories,
    nextIndex: Math.max(0, nextIndex),
    removed,
  };
}

export function addCommentToMemory(
  memories: PolaroidMemory[],
  memoryId: string,
  rawText: string,
  nowLabel = 'Just now',
  commentId = `cmt_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
): { memories: PolaroidMemory[]; added: PolaroidComment | null } {
  const trimmed = rawText.trim().slice(0, MAX_COMMENT_LENGTH);
  if (!trimmed) {
    return { memories, added: null };
  }

  let added: PolaroidComment | null = null;
  const next = memories.map((m) => {
    if (m.id !== memoryId) return m;
    added = {
      id: commentId,
      text: trimmed,
      createdAt: nowLabel,
    };
    const existing = Array.isArray(m.comments) ? m.comments : [];
    return {
      ...m,
      comments: [...existing, added],
    };
  });

  return { memories: next, added };
}

export function deleteCommentFromMemory(
  memories: PolaroidMemory[],
  memoryId: string,
  commentId: string
): PolaroidMemory[] {
  return memories.map((m) => {
    if (m.id !== memoryId) return m;
    const existing = Array.isArray(m.comments) ? m.comments : [];
    return {
      ...m,
      comments: existing.filter((c) => c.id !== commentId),
    };
  });
}
