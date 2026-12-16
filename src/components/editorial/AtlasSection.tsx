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
  Sparkles,
  Search,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  DateSpotEntry,
  DEFAULT_DATE_SPOTS,
  DATE_SPOTS_STORAGE_KEY,
  SPOT_CATEGORY_META,
  DateSpotCategory,
} from '../../utils/dateSpots';
import { EDITORIAL_PHOTOS, OUR_PHOTOS, NANO_BANANA_ART } from '../../utils/editorialMedia';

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
    photoUrl: NANO_BANANA_ART.atlasCoastalVan,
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
    photoUrl: OUR_PHOTOS.coupleNeonRed,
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
    photoUrl: OUR_PHOTOS.flowersSmile,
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

  // AI Escape Scout
  const [scoutQuery, setScoutQuery] = useState('');
  const [scoutResult, setScoutResult] = useState<{ answer: string; sources: { title: string; uri: string }[] } | null>(null);
  const [isScouting, setIsScouting] = useState(false);

  const handleRunScout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scoutQuery.trim()) return;
    setIsScouting(true);
    try {
      const res = await fetch('/api/search/discover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ queryText: scoutQuery }),
      });
      const data = await res.json();
      if (data?.answer) setScoutResult(data);
    } catch {}
    setIsScouting(false);
  };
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
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-[#F3EFE6] text-[#141413] py-6 sm:py-10">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-10 space-y-10">
        {/* =========================================================================
            HEADER & TAB SWITCHER
            ========================================================================= */}
        <div className="border-b-2 border-[#141413] pb-6 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-[10px] font-mono tracking-widest uppercase px-2.5 py-0.5 rounded-full bg-[#141413] text-[#D9F044] font-bold">
                VOLUME 05 // THE ATLAS
              </span>
              <span className="text-[10px] font-mono text-[#A84735] tracking-widest uppercase font-bold">
                FIELD JOURNAL &amp; PACTS
              </span>
            </div>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-[#141413] leading-[0.92]">
              The Slappy Atlas
            </h1>
            <p className="text-sm text-[#33312B] max-w-xl leading-relaxed font-serif italic">
              Every coordinate anchored together, and the sacred travel pacts owed for future escapes.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center bg-[#FAF7F2] p-1 border border-[#141413]">
              <button
                type="button"
                onClick={() => setActiveTab('went')}
                className={`px-3.5 py-2 text-xs font-mono font-bold flex items-center gap-1.5 pressable cursor-pointer ${
                  activeTab === 'went'
                    ? 'bg-[#141413] text-[#D9F044]'
                    : 'text-[#4A423D] hover:text-[#141413] hover:bg-[#EFE9DA]'
                }`}
              >
                <Compass size={13} />
                <span>Visited ({visitedSpots.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('owe')}
                className={`px-3.5 py-2 text-xs font-mono font-bold flex items-center gap-1.5 pressable cursor-pointer ${
                  activeTab === 'owe'
                    ? 'bg-[#141413] text-[#D9F044]'
                    : 'text-[#4A423D] hover:text-[#141413] hover:bg-[#EFE9DA]'
                }`}
              >
                <Navigation size={13} />
                <span>Pacts ({DESTINATION_PACTS.length})</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setIsAddSpotOpen(true)}
              className="px-4 py-2.5 bg-[#8E3542] hover:bg-[#6c2832] text-white text-xs font-mono font-bold border border-[#141413] flex items-center gap-1.5 pressable cursor-pointer"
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
            <div className="lg:col-span-7 space-y-5">
              {/* Interactive Vintage Topographic Contour Map + Red String Route */}
              <div className="border-2 border-[#171714] bg-[#EBE4D3] p-4 shadow-lg relative overflow-hidden">
                <div className="flex items-center justify-between text-[9px] font-mono uppercase tracking-[0.2em] text-[#171714]/70 pb-2 border-b border-[#171714]/25 mb-3">
                  <span>TOPOGRAPHIC SURVEY // SHEET 05</span>
                  <span>RED STRING TRAJECTORY</span>
                </div>
                <svg viewBox="0 0 600 220" className="w-full h-44 sm:h-52 bg-[#F4EFE2] border border-[#171714]/40">
                  {/* Topographic Contour Elevations */}
                  <g fill="none" stroke="rgba(23,23,20,0.14)" strokeWidth="1">
                    <path d="M-20,60 Q140,20 260,80 T520,50 T640,90" />
                    <path d="M-20,105 Q120,65 250,115 T500,90 T640,130" />
                    <path d="M-20,150 Q170,110 310,165 T540,135 T640,175" />
                    <ellipse cx="180" cy="110" rx="75" ry="42" />
                    <ellipse cx="180" cy="110" rx="45" ry="24" />
                    <ellipse cx="430" cy="85" rx="95" ry="48" />
                    <ellipse cx="430" cy="85" rx="55" ry="26" />
                    {/* Lat/Lon Grid */}
                    <line x1="150" y1="0" x2="150" y2="220" strokeDasharray="3 4" />
                    <line x1="300" y1="0" x2="300" y2="220" strokeDasharray="3 4" />
                    <line x1="450" y1="0" x2="450" y2="220" strokeDasharray="3 4" />
                    <line x1="0" y1="110" x2="600" y2="110" strokeDasharray="3 4" />
                  </g>

                  {/* Red String Connecting Waypoints */}
                  <polyline
                    fill="none"
                    stroke="#D94C36"
                    strokeWidth="2.2"
                    strokeDasharray="6 4"
                    points={spots
                      .map((_, i) => {
                        const px = 70 + ((i * 115) % 470);
                        const py = 55 + ((i * 47) % 120);
                        return `${px},${py}`;
                      })
                      .join(' ')}
                  />

                  {/* Clickable Coordinate Pins */}
                  {spots.map((s, i) => {
                    const px = 70 + ((i * 115) % 470);
                    const py = 55 + ((i * 47) % 120);
                    const isSel = selectedSpot?.id === s.id;
                    return (
                      <g
                        key={s.id}
                        onClick={() => setSelectedSpot(s)}
                        className="cursor-pointer"
                      >
                        <circle
                          cx={px}
                          cy={py}
                          r={isSel ? 9 : 6}
                          fill={isSel ? '#D9F044' : s.visited ? '#D94C36' : '#171714'}
                          stroke="#171714"
                          strokeWidth="2"
                        />
                        <text
                          x={px + 10}
                          y={py + 3}
                          fontSize="9"
                          fontFamily="JetBrains Mono, monospace"
                          fontWeight="bold"
                          fill="#171714"
                        >
                          {s.title.slice(0, 18)}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              <div className="text-[10px] font-mono text-[#8A8078] uppercase tracking-wider">
                CHARTED BOARDING PASSES // {visitedSpots.length} VISITED
              </div>

              {spots.map((spot, idx) => {
                const meta = SPOT_CATEGORY_META[spot.category];
                const isSelected = selectedSpot?.id === spot.id;

                return (
                  <div
                    key={spot.id}
                    onClick={() => setSelectedSpot(spot)}
                    className={`relative p-5 border-2 transition-[border-color,box-shadow] duration-200 cursor-pointer group flex flex-col justify-between space-y-3 border-l-8 pressable ${
                      isSelected
                        ? 'bg-[#FAF7F2] border-[#171714] border-l-[#D94C36] shadow-lg'
                        : 'bg-[#FAF7F2] border-[#171714]/40 border-l-[#171714] hover:border-[#171714]'
                    }`}
                  >
                    {/* Boarding Pass Stub Number */}
                    <div className="flex items-center justify-between text-[10px] font-mono border-b border-dashed border-[#171714]/30 pb-2">
                      <div className="flex items-center gap-2">
                        <span className="px-1.5 py-0.5 bg-[#171714] text-[#D9F044] font-bold">
                          PASS #{String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="font-semibold uppercase text-[#5C534D]">
                          {meta.label}
                        </span>
                      </div>
                      <span className="text-[#8A8078]">
                        {spot.lat.toFixed(4)}°N, {spot.lng.toFixed(4)}°W
                      </span>
                    </div>

                    <div className="space-y-1">
                      <h3 className="font-display text-xl font-bold text-[#1F1B18] group-hover:text-[#D94C36] transition-colors">
                        {spot.title}
                      </h3>
                      <p className="text-xs text-[#5C534D] leading-relaxed font-serif italic">
                        {spot.note}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-dashed border-[#171714]/25 flex items-center justify-between text-xs font-mono">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleVisited(spot.id);
                        }}
                        className={`flex items-center gap-1.5 px-2.5 py-1 border border-[#171714] text-[10px] font-bold cursor-pointer ${
                          spot.visited
                            ? 'bg-[#2E6648] text-white'
                            : 'bg-white text-[#171714] hover:bg-[#D9F044]'
                        }`}
                      >
                        <CheckCircle2 size={11} />
                        <span>{spot.visited ? 'STAMPED VISITED' : 'MARK VISITED'}</span>
                      </button>

                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${spot.lat},${spot.lng}`}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="text-[#171714] hover:text-[#D94C36] flex items-center gap-1 text-[11px] font-bold"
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
                <div className="p-6 bg-[#141413] text-[#FAF7F2] border-2 border-[#171714] shadow-xl space-y-6">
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

                  {/* Representative photo / editorial specimen for spot */}
                  <div className="relative h-48 overflow-hidden bg-neutral-900 border border-white/20">
                    <img
                      src={
                        selectedSpot.category === 'stargaze'
                          ? NANO_BANANA_ART.soundStargaze
                          : selectedSpot.category === 'munchies'
                          ? NANO_BANANA_ART.soundCyberRave
                          : NANO_BANANA_ART.atlasCoastalVan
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
                <div className="p-8 bg-[#FAF7F2] border border-[#141413]/30 text-center text-xs font-mono text-[#827C70]">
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
            <div className="text-[10px] font-mono text-[#827C70] uppercase tracking-wider">
              OFFICIAL BUCKET LIST PACTS // NON-NEGOTIABLE ESCAPES
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {DESTINATION_PACTS.map((pact) => (
                <div
                  key={pact.id}
                  className="p-5 bg-[#FAF7F2] border-2 border-[#141413] shadow-[0_12px_28px_-14px_rgba(20,20,19,0.3)] flex flex-col justify-between space-y-5 group transition-colors duration-200"
                >
                  <div className="space-y-4">
                    <div className="relative h-48 overflow-hidden bg-neutral-900 border border-[#141413]">
                      <img
                        src={pact.photoUrl}
                        alt={pact.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ease-out"
                      />
                      <div className="absolute top-2 right-2 px-2 py-0.5 bg-[#141413] text-[9px] font-mono font-bold text-[#D9F044] border border-white/20">
                        {pact.status}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="text-[10px] font-mono uppercase text-[#A84735] font-bold">
                        {pact.location} · {pact.country}
                      </div>
                      <h3 className="font-display text-xl font-bold text-[#141413]">
                        {pact.title}
                      </h3>
                      <p className="text-xs text-[#33312B] leading-relaxed font-serif italic pt-1">
                        {pact.pactStory}
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-dashed border-[#141413]/30 flex items-center justify-between text-xs font-mono">
                    <span className="text-[#827C70]">TARGET: {pact.targetTimeline}</span>
                    <span className="font-bold text-[#141413] group-hover:text-[#A84735]">
                      PACT RATIFIED ↗
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* AI Escape Scout (Search Grounding) */}
            <div className="p-6 bg-[#141413] text-[#F3EFE6] border-2 border-[#141413] shadow-xl space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/15 pb-3">
                <div className="flex items-center gap-2 text-xs font-mono text-[#D9F044] uppercase font-bold tracking-widest">
                  <Sparkles size={14} />
                  <span>AI ESCAPE SCOUT</span>
                </div>
                <span className="text-[10px] font-mono text-white/55">GROUNDED WITH GOOGLE SEARCH</span>
              </div>

              <form onSubmit={handleRunScout} className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
                  <input
                    type="text"
                    value={scoutQuery}
                    onChange={(e) => setScoutQuery(e.target.value)}
                    placeholder="e.g. stargazing overlooks or late night dessert near Big Sur"
                    className="w-full pl-9 pr-4 py-2.5 bg-white/10 border border-white/25 text-sm text-white placeholder-white/45 focus:outline-none focus:border-[#D9F044]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isScouting}
                  className="px-5 py-2.5 bg-[#D9F044] hover:bg-white text-[#141413] text-xs font-mono font-bold pressable cursor-pointer shrink-0 border border-[#D9F044]"
                >
                  {isScouting ? 'SCOUTING...' : 'SCOUT SPOTS'}
                </button>
              </form>

              {scoutResult && (
                <div className="p-4 bg-white/5 border border-white/15 space-y-3 text-sm text-white/90">
                  <div className="whitespace-pre-line leading-relaxed">{scoutResult.answer}</div>
                  {scoutResult.sources && scoutResult.sources.length > 0 && (
                    <div className="pt-2 border-t border-white/10 flex flex-wrap gap-2 text-[11px] font-mono">
                      {scoutResult.sources.map((src) => (
                        <a
                          key={src.uri}
                          href={src.uri}
                          target="_blank"
                          rel="noreferrer"
                          className="px-2.5 py-1 bg-white/10 hover:bg-[#D9F044] hover:text-[#141413] text-[#D9F044] flex items-center gap-1 transition-colors"
                        >
                          <span className="truncate max-w-[180px]">{src.title}</span>
                          <ExternalLink size={10} />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              )}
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
              className="max-w-md w-full bg-[#FAF7F2] border-2 border-[#141413] shadow-2xl p-6 sm:p-8 space-y-6 text-[#141413] dialog-enter"
            >
              <div className="flex items-center justify-between border-b border-[#141413]/25 pb-4">
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-widest text-[#A84735] font-bold">
                    CARTOGRAPHY RECORD
                  </div>
                  <h3 className="font-display text-2xl font-bold">Chart a New Waypoint</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAddSpotOpen(false)}
                  className="p-2 border border-[#141413]/20 text-[#827C70] hover:text-[#141413] cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleCreateSpot} className="space-y-4 text-xs font-mono">
                <div className="space-y-1">
                  <label className="text-[#827C70] uppercase text-[10px] font-bold">Location / Waypoint Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Coastal Clifftop Stargazing Pullout"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="w-full px-3 py-2 border border-[#141413]/35 bg-white text-xs focus:outline-none focus:border-[#A84735]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[#827C70] uppercase text-[10px] font-bold">Field Notes &amp; Memory</label>
                  <textarea
                    rows={3}
                    placeholder="Why this place is iconic for us..."
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    className="w-full px-3 py-2 border border-[#141413]/35 bg-white text-xs focus:outline-none focus:border-[#A84735]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[#827C70] uppercase text-[10px] font-bold">Latitude</label>
                    <input
                      type="text"
                      value={newLat}
                      onChange={(e) => setNewLat(e.target.value)}
                      className="w-full px-3 py-2 border border-[#141413]/35 bg-white text-xs focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[#827C70] uppercase text-[10px] font-bold">Longitude</label>
                    <input
                      type="text"
                      value={newLng}
                      onChange={(e) => setNewLng(e.target.value)}
                      className="w-full px-3 py-2 border border-[#141413]/35 bg-white text-xs focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[#827C70] uppercase text-[10px] font-bold">Category</label>
                    <select
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value as any)}
                      className="w-full px-3 py-2 border border-[#141413]/35 bg-white text-xs focus:outline-none"
                    >
                      <option value="stargaze">Stargaze</option>
                      <option value="escape">Road Escape</option>
                      <option value="munchies">Late Bites</option>
                      <option value="sanctuary">Bed Peace</option>
                      <option value="music">Vinyl &amp; Live</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[#827C70] uppercase text-[10px] font-bold">Status</label>
                    <select
                      value={newVisited ? 'visited' : 'unvisited'}
                      onChange={(e) => setNewVisited(e.target.value === 'visited')}
                      className="w-full px-3 py-2 border border-[#141413]/35 bg-white text-xs focus:outline-none"
                    >
                      <option value="visited">Already Visited</option>
                      <option value="unvisited">Owed to Each Other</option>
                    </select>
                  </div>
                </div>

                <div className="pt-4 flex items-center justify-end gap-3 border-t border-[#141413]/25">
                  <button
                    type="button"
                    onClick={() => setIsAddSpotOpen(false)}
                    className="px-4 py-2 border border-[#141413]/30 hover:bg-white text-xs font-mono font-bold cursor-pointer pressable"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-[#141413] hover:bg-[#8E3542] text-white text-xs font-mono font-bold pressable cursor-pointer"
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
