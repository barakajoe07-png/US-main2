import React, { useState } from 'react';
import {
  Compass,
  MapPin,
  CheckCircle2,
  Calendar,
  Plus,
  ArrowRight,
  ExternalLink,
  X,
  Heart,
  Navigation,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  DateSpotEntry,
  DEFAULT_DATE_SPOTS,
  DATE_SPOTS_STORAGE_KEY,
  SPOT_CATEGORY_META,
  DateSpotCategory,
} from '../../utils/dateSpots';
import { EDITORIAL_PHOTOS } from '../../utils/editorialMedia';

export interface AtlasSectionProps {}

interface DestinationPact {
  id: string;
  title: string;
  location: string;
  country: string;
  pactStory: string;
  targetTimeline: string;
  photoUrl: string;
  status: 'OWED' | 'PLANNED' | 'LOCKED_IN';
}

const DESTINATION_PACTS: DestinationPact[] = [
  {
    id: 'pact_1',
    title: 'Electric Camper Van Pacific Road Trip',
    location: 'Big Sur & Highway 1',
    country: 'California, USA',
    pactStory:
      'Rent a vintage pastel camper van, pack the portable DJ decks, make zero hotel reservations, and watch the sunset from the cliffs with hot ramen on the tailgate.',
    targetTimeline: 'Summer 2027',
    photoUrl: EDITORIAL_PHOTOS.oceanSunset,
    status: 'LOCKED_IN',
  },
  {
    id: 'pact_2',
    title: 'Late Night Alleyway Ramen & Synth Bars',
    location: 'Shinjuku & Shimokitazawa',
    country: 'Tokyo, Japan',
    pactStory:
      'Wandering through neon rainy alleys at midnight, hunting for 6-seat record listening bars, and finding the spiciest noodles in the city.',
    targetTimeline: 'Autumn 2028',
    photoUrl: '/images/rooftop_burgers.jpg',
    status: 'PLANNED',
  },
  {
    id: 'pact_3',
    title: 'Amalfi Coast Cliffside Vespa Run',
    location: 'Positano to Ravello',
    country: 'Italy',
    pactStory:
      'Winding through lemon groves overlooking turquoise water, stopping for espresso and fresh focaccia whenever the vibe calls for it.',
    targetTimeline: 'Spring 2029',
    photoUrl: EDITORIAL_PHOTOS.coffeeHands,
    status: 'OWED',
  },
];

export const AtlasSection: React.FC<AtlasSectionProps> = () => {
  const [spots, setSpots] = useState<DateSpotEntry[]>(() => {
    try {
      const stored = localStorage.getItem(DATE_SPOTS_STORAGE_KEY);
      if (stored) return JSON.parse(stored);
    } catch {}
    return DEFAULT_DATE_SPOTS;
  });

  const [activeTab, setActiveTab] = useState<'went' | 'owe'>('went');
  const [selectedSpot, setSelectedSpot] = useState<DateSpotEntry | null>(spots[0] || null);

  // Add Spot Modal
  const [isAddSpotOpen, setIsAddSpotOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newNote, setNewNote] = useState('');
  const [newCategory, setNewCategory] = useState<DateSpotCategory>('stargaze');
  const [newLat, setNewLat] = useState('34.1347');
  const [newLng, setNewLng] = useState('-116.3131');
  const [newVisited, setNewVisited] = useState(true);

  const persistSpots = (updated: DateSpotEntry[]) => {
    setSpots(updated);
    try {
      localStorage.setItem(DATE_SPOTS_STORAGE_KEY, JSON.stringify(updated));
    } catch {}
  };

  const handleToggleVisited = (spotId: string) => {
    const updated = spots.map((s) =>
      s.id === spotId ? { ...s, visited: !s.visited } : s
    );
    persistSpots(updated);
    confetti({
      particleCount: 25,
      spread: 40,
      colors: ['#D9F944', '#1F1B18', '#7D3C46'],
    });
  };

  const handleCreateSpot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const newS: DateSpotEntry = {
      id: `spot_${Date.now()}`,
      title: newTitle.trim(),
      note: newNote.trim() || 'A beautiful waypoint charted on our map.',
      category: newCategory,
      lat: parseFloat(newLat) || 34.05,
      lng: parseFloat(newLng) || -118.25,
      visited: newVisited,
    };

    persistSpots([newS, ...spots]);
    setIsAddSpotOpen(false);
    setNewTitle('');
    setNewNote('');
  };

  const visitedSpots = spots.filter((s) => s.visited);
  const unvisitedSpots = spots.filter((s) => !s.visited);

  return (
    <div className="min-h-screen bg-[#F7F4EE] text-[#1F1B18] py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* =========================================================================
            HEADER & TAB SWITCHER
            ========================================================================= */}
        <div className="border-b border-[#E3D9D0] pb-6 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <span className="text-[10px] font-mono tracking-widest uppercase px-2 py-0.5 rounded bg-[#1F1B18] text-[#F7F4EE]">
                VOLUME 06 // CARTOGRAPHY
              </span>
              <span className="text-xs font-mono text-[#7D3C46] tracking-widest uppercase font-semibold">
                TRAVEL JOURNAL &amp; BUCKET LIST PACTS
              </span>
            </div>
            <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#1F1B18]">
              The Slappy Atlas
            </h1>
            <p className="text-sm text-[#5C534D] max-w-xl leading-relaxed">
              Every coordinate we conquered together, and the sacred travel pacts we owe each other
              for future escapes.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center bg-[#EAE1D8]/70 p-1 rounded-lg border border-[#D5C9BE]">
              <button
                type="button"
                onClick={() => setActiveTab('went')}
                className={`px-4 py-1.5 rounded text-xs font-mono font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                  activeTab === 'went'
                    ? 'bg-[#1F1B18] text-[#FAF7F2] shadow-sm'
                    : 'text-[#6B615A] hover:text-[#1F1B18]'
                }`}
              >
                <Compass size={13} />
                <span>Places We Went ({visitedSpots.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('owe')}
                className={`px-4 py-1.5 rounded text-xs font-mono font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                  activeTab === 'owe'
                    ? 'bg-[#1F1B18] text-[#FAF7F2] shadow-sm'
                    : 'text-[#6B615A] hover:text-[#1F1B18]'
                }`}
              >
                <Navigation size={13} />
                <span>Places We Owe Each Other ({DESTINATION_PACTS.length})</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setIsAddSpotOpen(true)}
              className="px-3.5 py-2 rounded-lg bg-[#7D3C46] hover:bg-[#622D35] text-white text-xs font-mono font-medium flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm"
            >
              <Plus size={13} />
              <span>Chart Waypoint</span>
            </button>
          </div>
        </div>

        {/* =========================================================================
            TAB 1: PLACES WE WENT (VISITED COORDINATES)
            ========================================================================= */}
        {activeTab === 'went' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Coordinate Cards List (Left 7 Cols) */}
            <div className="lg:col-span-7 space-y-4">
              <div className="text-[10px] font-mono text-[#8A8078] uppercase tracking-wider">
                CHARTED LOCATIONS // {visitedSpots.length} VISITED
              </div>

              {spots.map((spot) => {
                const meta = SPOT_CATEGORY_META[spot.category];
                const isSelected = selectedSpot?.id === spot.id;

                return (
                  <div
                    key={spot.id}
                    onClick={() => setSelectedSpot(spot)}
                    className={`p-5 rounded-xl border transition-all cursor-pointer group shadow-sm flex flex-col justify-between space-y-3 ${
                      isSelected
                        ? 'bg-[#FAF7F2] border-[#1F1B18] ring-1 ring-[#1F1B18]'
                        : 'bg-[#FAF7F2] border-[#E3D9D0] hover:border-[#1F1B18]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-mono">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: meta.color }}
                        />
                        <span className="font-semibold uppercase text-[#5C534D]">
                          {meta.label}
                        </span>
                      </div>
                      <span className="text-[#8A8078]">
                        {spot.lat.toFixed(4)}°N, {spot.lng.toFixed(4)}°W
                      </span>
                    </div>

                    <div className="space-y-1">
                      <h3 className="font-display text-xl font-bold text-[#1F1B18] group-hover:text-[#7D3C46] transition-colors">
                        {spot.title}
                      </h3>
                      <p className="text-xs text-[#5C534D] leading-relaxed font-sans">
                        {spot.note}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-[#EAE1D8] flex items-center justify-between text-xs font-mono">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleVisited(spot.id);
                        }}
                        className={`flex items-center gap-1.5 px-2.5 py-1 rounded transition-colors cursor-pointer ${
                          spot.visited
                            ? 'bg-[#10B981]/15 text-[#047857]'
                            : 'bg-[#EAE1D8] text-[#5C534D] hover:bg-[#D5C9BE]'
                        }`}
                      >
                        <CheckCircle2 size={12} />
                        <span>{spot.visited ? 'VISITED' : 'MARK VISITED'}</span>
                      </button>

                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${spot.lat},${spot.lng}`}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="text-[#8A8078] hover:text-[#1F1B18] flex items-center gap-1 text-[11px]"
                      >
                        <span>MAPS</span>
                        <ExternalLink size={11} />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Featured Coordinate Detail Inspection (Right 5 Cols) */}
            <div className="lg:col-span-5 sticky top-24 space-y-6">
              {selectedSpot ? (
                <div className="p-6 rounded-2xl bg-[#1A1817] text-[#FAF7F2] border border-[#332E2A] shadow-xl space-y-6">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-[#D9F944] uppercase tracking-wider">
                      WAYPOINT DETAILS
                    </span>
                    <span className="text-white/50">{selectedSpot.id}</span>
                  </div>

                  <div className="space-y-2">
                    <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
                      {selectedSpot.title}
                    </h3>
                    <p className="text-xs font-mono text-white/60">
                      LAT {selectedSpot.lat}° / LON {selectedSpot.lng}°
                    </p>
                  </div>

                  {/* Representative photo for spot */}
                  <div className="relative h-48 rounded-lg overflow-hidden bg-neutral-900 border border-white/20">
                    <img
                      src={
                        selectedSpot.category === 'stargaze'
                          ? EDITORIAL_PHOTOS.oceanSunset
                          : EDITORIAL_PHOTOS.sundayEmbrace
                      }
                      alt={selectedSpot.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-black/60 backdrop-blur-md text-[10px] font-mono text-white">
                      ARCHIVAL FIELD NOTE
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-white/80 leading-relaxed font-sans">
                    {selectedSpot.note}
                  </p>

                  <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs font-mono">
                    <span className="text-white/60">
                      STATUS: {selectedSpot.visited ? 'CONQUERED' : 'UNEXPLORED'}
                    </span>
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${selectedSpot.lat},${selectedSpot.lng}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-1.5 rounded bg-[#D9F944] text-[#1F1B18] font-bold hover:bg-white transition-colors flex items-center gap-1.5"
                    >
                      <span>OPEN MAPS</span>
                      <ExternalLink size={12} />
                    </a>
                  </div>
                </div>
              ) : (
                <div className="p-8 rounded-2xl bg-[#FAF7F2] border border-[#E3D9D0] text-center text-xs font-mono text-[#8A8078]">
                  Select a waypoint from the left to inspect coordinates and field notes.
                </div>
              )}
            </div>
          </div>
        )}

        {/* =========================================================================
            TAB 2: PLACES WE OWE EACH OTHER (DESTINATION PACTS)
            ========================================================================= */}
        {activeTab === 'owe' && (
          <div className="space-y-6">
            <div className="text-[10px] font-mono text-[#8A8078] uppercase tracking-wider">
              OFFICIAL BUCKET LIST PACTS // NON-NEGOTIABLE ESCAPES
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {DESTINATION_PACTS.map((pact) => (
                <div
                  key={pact.id}
                  className="p-6 rounded-2xl bg-[#FAF7F2] border border-[#E3D9D0] shadow-sm flex flex-col justify-between space-y-6 group hover:border-[#1F1B18] transition-all"
                >
                  <div className="space-y-4">
                    <div className="relative h-48 rounded-lg overflow-hidden bg-neutral-900 border border-black/10">
                      <img
                        src={pact.photoUrl}
                        alt={pact.title}
                        className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
                      />
                      <div className="absolute top-2 right-2 px-2 py-0.5 rounded bg-black/70 backdrop-blur-md text-[9px] font-mono text-[#D9F944]">
                        {pact.status}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="text-[10px] font-mono uppercase text-[#7D3C46] font-semibold">
                        {pact.location} · {pact.country}
                      </div>
                      <h3 className="font-display text-xl font-bold text-[#1F1B18]">
                        {pact.title}
                      </h3>
                      <p className="text-xs text-[#5C534D] leading-relaxed font-sans pt-1">
                        {pact.pactStory}
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#EAE1D8] flex items-center justify-between text-xs font-mono">
                    <span className="text-[#8A8078]">TARGET: {pact.targetTimeline}</span>
                    <span className="font-semibold text-[#1F1B18] group-hover:underline">
                      PACT RATIFIED ↗
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* =========================================================================
            ADD NEW WAYPOINT MODAL
            ========================================================================= */}
        {isAddSpotOpen && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setIsAddSpotOpen(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="max-w-md w-full bg-[#FAF7F2] rounded-xl border border-[#D5C9BE] shadow-2xl p-6 sm:p-8 space-y-6 text-[#1F1B18]"
            >
              <div className="flex items-center justify-between border-b border-[#EAE1D8] pb-4">
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-widest text-[#7D3C46] font-semibold">
                    CARTOGRAPHY RECORD
                  </div>
                  <h3 className="font-display text-2xl font-bold">Chart a New Waypoint</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAddSpotOpen(false)}
                  className="p-1 rounded text-[#8A8078] hover:text-[#1F1B18] cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleCreateSpot} className="space-y-4 text-xs font-mono">
                <div className="space-y-1">
                  <label className="text-[#8A8078] uppercase text-[10px]">Location / Waypoint Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Coastal Clifftop Stargazing Pullout"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="w-full px-3 py-2 rounded border border-[#D5C9BE] bg-white text-xs focus:outline-none focus:border-[#7D3C46]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[#8A8078] uppercase text-[10px]">Field Notes &amp; Memory</label>
                  <textarea
                    rows={3}
                    placeholder="Why this place is iconic for us..."
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    className="w-full px-3 py-2 rounded border border-[#D5C9BE] bg-white text-xs focus:outline-none focus:border-[#7D3C46]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[#8A8078] uppercase text-[10px]">Latitude</label>
                    <input
                      type="text"
                      value={newLat}
                      onChange={(e) => setNewLat(e.target.value)}
                      className="w-full px-3 py-2 rounded border border-[#D5C9BE] bg-white text-xs focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[#8A8078] uppercase text-[10px]">Longitude</label>
                    <input
                      type="text"
                      value={newLng}
                      onChange={(e) => setNewLng(e.target.value)}
                      className="w-full px-3 py-2 rounded border border-[#D5C9BE] bg-white text-xs focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[#8A8078] uppercase text-[10px]">Category</label>
                    <select
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value as any)}
                      className="w-full px-3 py-2 rounded border border-[#D5C9BE] bg-white text-xs focus:outline-none"
                    >
                      <option value="stargaze">Stargaze</option>
                      <option value="escape">Road Escape</option>
                      <option value="munchies">Late Bites</option>
                      <option value="sanctuary">Bed Peace</option>
                      <option value="music">Vinyl & Live</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[#8A8078] uppercase text-[10px]">Status</label>
                    <select
                      value={newVisited ? 'visited' : 'unvisited'}
                      onChange={(e) => setNewVisited(e.target.value === 'visited')}
                      className="w-full px-3 py-2 rounded border border-[#D5C9BE] bg-white text-xs focus:outline-none"
                    >
                      <option value="visited">Already Visited</option>
                      <option value="unvisited">Owed to Each Other</option>
                    </select>
                  </div>
                </div>

                <div className="pt-4 flex items-center justify-end gap-3 border-t border-[#EAE1D8]">
                  <button
                    type="button"
                    onClick={() => setIsAddSpotOpen(false)}
                    className="px-4 py-2 rounded border border-[#D5C9BE] hover:bg-white text-xs font-mono cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded bg-[#1F1B18] hover:bg-[#7D3C46] text-white text-xs font-mono font-bold transition-colors cursor-pointer"
                  >
                    Chart on Atlas
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
