import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  APIProvider,
  Map as GoogleMap,
  AdvancedMarker,
  Pin,
  InfoWindow,
  useAdvancedMarkerRef,
  MapMouseEvent,
} from '@vis.gl/react-google-maps';
import {
  Compass,
  MapPin,
  Plus,
  Search,
  CheckCircle2,
  Trash2,
  X,
  ExternalLink,
  Sparkles,
  Cloud,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { audioEngine } from '../../utils/audioEngine';
import {
  DateSpotEntry,
  DateSpotCategory,
  DATE_SPOTS_STORAGE_KEY,
  SPOT_CATEGORY_META,
  DEFAULT_DATE_SPOTS,
  createDateSpot,
  toggleDateSpotVisited,
  deleteDateSpotById,
  filterDateSpots,
} from '../../utils/dateSpots';
import { useFirebase } from '../FirebaseProvider';
import {
  subscribeUserDateSpots,
  saveDateSpotToFirestore,
  toggleDateSpotVisitedInFirestore,
  deleteDateSpotInFirestore,
} from '../../firebase';

const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

interface SpotMarkerProps {
  spot: DateSpotEntry;
  isSelected: boolean;
  onSelect: (spotId: string) => void;
  onCloseInfo: () => void;
  onToggleVisited: (spot: DateSpotEntry) => void;
  onDelete: (spotId: string) => void;
}

const SpotMarker: React.FC<SpotMarkerProps> = ({
  spot,
  isSelected,
  onSelect,
  onCloseInfo,
  onToggleVisited,
  onDelete,
}) => {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const meta = SPOT_CATEGORY_META[spot.category] || SPOT_CATEGORY_META.stargaze;

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat: spot.lat, lng: spot.lng }}
        title={spot.title}
        onClick={() => onSelect(spot.id)}
      >
        <Pin
          background={spot.visited ? '#10b981' : meta.color}
          borderColor={spot.visited ? '#6ee7b7' : meta.borderColor}
          glyphColor="#0f172a"
          scale={isSelected ? 1.25 : 1.05}
        />
      </AdvancedMarker>

      {isSelected && marker && (
        <InfoWindow anchor={marker} maxWidth={260} onCloseClick={onCloseInfo}>
          <div className="p-1 text-slate-900 space-y-1.5 font-sans">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-slate-900 text-white">
                {meta.label}
              </span>
              <span className="text-[10px] font-semibold text-slate-500">
                {spot.visited ? 'Visited ✓' : 'Wishlist'}
              </span>
            </div>
            <h4 className="font-bold text-sm text-slate-950 leading-snug">{spot.title}</h4>
            <p className="text-xs text-slate-700 leading-relaxed">{spot.note}</p>
            <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-200">
              <button
                type="button"
                onClick={() => onToggleVisited(spot)}
                className="px-2 py-1 rounded text-[11px] font-bold bg-emerald-600 text-white hover:bg-emerald-500 cursor-pointer"
              >
                {spot.visited ? 'Mark Wishlist' : 'Mark Visited'}
              </button>
              <button
                type="button"
                onClick={() => onDelete(spot.id)}
                className="px-2 py-1 rounded text-[11px] font-bold bg-rose-100 text-rose-700 hover:bg-rose-200 cursor-pointer"
              >
                Remove
              </button>
            </div>
          </div>
        </InfoWindow>
      )}
    </>
  );
};

export interface UniverseMapModalProps {
  onClose: () => void;
}

export const UniverseMapModal: React.FC<UniverseMapModalProps> = ({ onClose }) => {
  const { user, isSyncActive } = useFirebase();

  const [spots, setSpots] = useState<DateSpotEntry[]>(() => {
    try {
      const stored = localStorage.getItem(DATE_SPOTS_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fallback to defaults
    }
    return DEFAULT_DATE_SPOTS.map((s) => ({ ...s }));
  });

  const [categoryFilter, setCategoryFilter] = useState<DateSpotCategory | 'all'>('all');
  const [selectedSpotId, setSelectedSpotId] = useState<string | null>(spots[0]?.id || null);

  // Pin creation drawer
  const [isAddingPin, setIsAddingPin] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newNote, setNewNote] = useState('');
  const [newCategory, setNewCategory] = useState<DateSpotCategory>('stargaze');
  const [newLat, setNewLat] = useState('34.1184');
  const [newLng, setNewLng] = useState('-118.3004');

  // Google Search Grounded Discovery
  const [discoverQuery, setDiscoverQuery] = useState('romantic late-night skyline spots & jazz lounges in Los Angeles');
  const [discoverResult, setDiscoverResult] = useState<{
    answer: string;
    sources: { title: string; uri: string }[];
  } | null>(null);
  const [isDiscovering, setIsDiscovering] = useState(false);

  // LocalStorage persist
  useEffect(() => {
    try {
      localStorage.setItem(DATE_SPOTS_STORAGE_KEY, JSON.stringify(spots));
    } catch {
      // Ignore quota errors
    }
  }, [spots]);

  // Firestore real-time sync
  useEffect(() => {
    if (!isSyncActive || !user) return;
    const unsub = subscribeUserDateSpots(
      user.uid,
      (cloudSpots) => {
        if (cloudSpots.length > 0) {
          setSpots(cloudSpots);
        }
      },
      (err) => {
        console.warn('Date spots cloud sync notice:', err.message);
      }
    );
    return () => unsub();
  }, [isSyncActive, user]);

  // Escape handler
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName)) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [onClose]);

  const filteredSpots = useMemo(
    () => filterDateSpots(spots, categoryFilter),
    [spots, categoryFilter]
  );

  const handleMapClick = useCallback((e: MapMouseEvent) => {
    const latLng = e.detail?.latLng;
    if (!latLng) return;
    setNewLat(latLng.lat.toFixed(6));
    setNewLng(latLng.lng.toFixed(6));
    setIsAddingPin(true);
    audioEngine.playSfx('pop');
  }, []);

  const handleSaveSpot = async (e: React.FormEvent) => {
    e.preventDefault();
    const created = createDateSpot({
      title: newTitle,
      note: newNote,
      category: newCategory,
      lat: Number(newLat),
      lng: Number(newLng),
    });
    if (!created) return;

    setSpots((prev) => [created, ...prev]);
    setSelectedSpotId(created.id);
    setNewTitle('');
    setNewNote('');
    setIsAddingPin(false);
    audioEngine.playSfx('portal');
    confetti({ particleCount: 40, spread: 50, origin: { y: 0.65 } });

    if (isSyncActive && user) {
      await saveDateSpotToFirestore(user.uid, created);
    }
  };

  const handleToggleVisited = async (spot: DateSpotEntry) => {
    audioEngine.playSfx('pop');
    const nextVal = !spot.visited;
    setSpots((prev) => toggleDateSpotVisited(prev, spot.id));
    if (isSyncActive && user) {
      try {
        await toggleDateSpotVisitedInFirestore(spot.id, nextVal);
      } catch {
        // Ignore if seed spot has not yet been written to Firestore
      }
    }
  };

  const handleDeleteSpot = async (spotId: string) => {
    audioEngine.playSfx('pop');
    setSpots((prev) => deleteDateSpotById(prev, spotId));
    if (selectedSpotId === spotId) setSelectedSpotId(null);
    if (isSyncActive && user) {
      try {
        await deleteDateSpotInFirestore(spotId);
      } catch {
        // Ignore local-only seed removal
      }
    }
  };

  const handleRunSearchDiscover = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!discoverQuery.trim() || isDiscovering) return;
    setIsDiscovering(true);
    try {
      const res = await fetch('/api/search/discover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ queryText: discoverQuery }),
      });
      if (res.status === 429) {
        window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
      }
      const data = await res.json();
      setDiscoverResult({
        answer: String(data.answer || ''),
        sources: Array.isArray(data.sources) ? data.sources : [],
      });
      audioEngine.playSfx('bell');
    } catch {
      setDiscoverResult({
        answer: 'Search Radar could not connect right now. Pin coordinates directly on the map instead!',
        sources: [],
      });
    } finally {
      setIsDiscovering(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[70] isolate flex items-center justify-center p-3 sm:p-6 bg-black/75">
      <div className="absolute inset-0" onClick={onClose} />

      <div className="relative z-10 isolate w-full max-w-6xl max-h-[93vh] flex flex-col cyber-hud-elevated bg-[#0c0818] border-cyan-400/40 rounded-2xl shadow-2xl overflow-hidden">
        <div className="cyber-corner-tl" />
        <div className="cyber-corner-br" />

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-cyan-500/20 bg-black/50">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-cyan-500/20 border border-cyan-400/60 flex items-center justify-center text-cyan-300">
              <Compass size={18} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-white text-sm sm:text-base font-black tracking-wide uppercase font-mono">
                  COUPLE WORLD ATLAS & RADAR
                </h2>
                <span className="text-[10px] font-mono text-cyan-300 px-2 py-0.5 rounded bg-cyan-950/60 border border-cyan-500/30">
                  {spots.length} SPOTS
                </span>
                {isSyncActive && (
                  <span className="text-[10px] font-mono text-emerald-300 px-2 py-0.5 rounded bg-emerald-950/60 border border-emerald-500/30 flex items-center gap-1">
                    <Cloud size={10} />
                    <span>SYNCED</span>
                  </span>
                )}
              </div>
              <p className="text-slate-400 text-[11px] font-mono">
                Click any point on the map to pin a memory or explore live local suggestions
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setIsAddingPin((prev) => !prev);
                audioEngine.playSfx('pop');
              }}
              className="px-3.5 py-1.5 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs font-mono font-black flex items-center gap-1.5 cursor-pointer"
            >
              <Plus size={14} />
              <span>{isAddingPin ? 'Close Pin Form' : 'Pin New Spot'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Couple Atlas"
              className="w-8 h-8 rounded-lg bg-slate-900 border border-slate-700 hover:border-cyan-400 flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
            >
              <X size={15} />
            </button>
          </div>
        </div>

        {/* Content Split: Map Left + Controls/Search Discovery Right */}
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden bg-[#090612]">
          {/* Map Viewport */}
          <div className="relative flex-1 min-h-[280px] sm:min-h-[380px] bg-slate-950">
            {MAPS_API_KEY ? (
              <APIProvider apiKey={MAPS_API_KEY} libraries={['marker']}>
                <GoogleMap
                  mapId="DEMO_MAP_ID"
                  internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                  defaultCenter={{ lat: 34.0869, lng: -118.2702 }}
                  defaultZoom={7}
                  gestureHandling="greedy"
                  className="w-full h-full"
                  onClick={handleMapClick}
                >
                  {filteredSpots.map((spot) => (
                    <SpotMarker
                      key={spot.id}
                      spot={spot}
                      isSelected={selectedSpotId === spot.id}
                      onSelect={(id) => {
                        setSelectedSpotId(id);
                        audioEngine.playSfx('pop');
                      }}
                      onCloseInfo={() => setSelectedSpotId(null)}
                      onToggleVisited={handleToggleVisited}
                      onDelete={handleDeleteSpot}
                    />
                  ))}
                </GoogleMap>
              </APIProvider>
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center space-y-2">
                <MapPin size={28} className="text-amber-400" />
                <p className="text-sm font-bold text-white">Google Maps Key Unavailable in Current Shell</p>
                <p className="text-xs text-slate-400 max-w-md">
                  You can still browse pinned couple milestones, add coordinates manually, and run Live Search Discovery on the right panel.
                </p>
              </div>
            )}
          </div>

          {/* Right Panel: Spots List, Add Pin Form & Search Grounding Radar */}
          <aside className="w-full lg:w-[400px] border-t lg:border-t-0 lg:border-l border-slate-800/80 flex flex-col bg-[#0d0919] overflow-y-auto">
            {isAddingPin && (
              <form
                onSubmit={handleSaveSpot}
                className="p-4 border-b border-cyan-500/25 bg-cyan-950/20 space-y-2.5"
              >
                <div className="text-xs font-mono font-black text-cyan-300 uppercase">
                  Pin New Date Spot
                </div>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Spot name (e.g. Echo Park Swan Boats)"
                  className="w-full clay-well px-3 py-1.5 text-xs text-white rounded-lg focus:outline-none"
                />
                <div className="grid grid-cols-3 gap-2">
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as DateSpotCategory)}
                    className="clay-well px-2 py-1.5 text-xs text-white bg-slate-950 rounded-lg"
                  >
                    {(Object.keys(SPOT_CATEGORY_META) as DateSpotCategory[]).map((k) => (
                      <option key={k} value={k}>
                        {SPOT_CATEGORY_META[k].label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    step="0.000001"
                    required
                    value={newLat}
                    onChange={(e) => setNewLat(e.target.value)}
                    aria-label="Latitude"
                    className="clay-well px-2 py-1.5 text-xs font-mono text-white rounded-lg"
                  />
                  <input
                    type="number"
                    step="0.000001"
                    required
                    value={newLng}
                    onChange={(e) => setNewLng(e.target.value)}
                    aria-label="Longitude"
                    className="clay-well px-2 py-1.5 text-xs font-mono text-white rounded-lg"
                  />
                </div>
                <textarea
                  required
                  rows={2}
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="Why this spot matters to Mr. & Mrs. Slappy..."
                  className="w-full clay-well px-3 py-1.5 text-xs text-white rounded-lg focus:outline-none"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsAddingPin(false)}
                    className="px-3 py-1 text-xs text-slate-400 hover:text-white cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-3.5 py-1.5 rounded-lg bg-cyan-400 text-slate-950 font-mono font-black text-xs cursor-pointer"
                  >
                    Save Spot
                  </button>
                </div>
              </form>
            )}

            {/* Google Search Grounding Date Night Radar */}
            <div className="p-3.5 border-b border-slate-800/80 space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-amber-300">
                <Sparkles size={13} />
                <span>LIVE DATE-NIGHT RADAR (WEB GROUNDED)</span>
              </div>
              <form onSubmit={handleRunSearchDiscover} className="flex items-center gap-1.5">
                <div className="relative flex-1">
                  <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={discoverQuery}
                    onChange={(e) => setDiscoverQuery(e.target.value)}
                    placeholder="Find stargazing spots, rooftop eats, live vinyl..."
                    className="w-full clay-well pl-7 pr-2.5 py-1.5 text-xs text-white rounded-lg focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isDiscovering}
                  className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-slate-950 font-mono font-black text-xs cursor-pointer shrink-0"
                >
                  {isDiscovering ? 'Scan...' : 'Find'}
                </button>
              </form>

              {discoverResult && (
                <div className="rounded-xl bg-black/50 border border-amber-500/25 p-2.5 space-y-2 text-xs">
                  <p className="text-slate-200 leading-relaxed whitespace-pre-line">
                    {discoverResult.answer}
                  </p>
                  {discoverResult.sources.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1 border-t border-slate-800">
                      {discoverResult.sources.map((src) => (
                        <a
                          key={src.uri}
                          href={src.uri}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-900 border border-slate-700 hover:border-cyan-400 text-[10px] font-mono text-cyan-300"
                        >
                          <span className="truncate max-w-[160px]">{src.title}</span>
                          <ExternalLink size={9} />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Category Filters & Pinned List */}
            <div className="p-3.5 space-y-2.5 flex-1">
              <div className="flex items-center gap-1.5 flex-wrap pb-0.5">
                <button
                  type="button"
                  onClick={() => setCategoryFilter('all')}
                  className={`px-2 py-1 rounded text-[10px] font-mono font-bold cursor-pointer border ${
                    categoryFilter === 'all'
                      ? 'bg-cyan-400 text-slate-950 border-cyan-300'
                      : 'bg-slate-900 text-slate-300 border-slate-700'
                  }`}
                >
                  All ({spots.length})
                </button>
                {(Object.keys(SPOT_CATEGORY_META) as DateSpotCategory[]).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`px-2 py-1 rounded text-[10px] font-mono font-bold whitespace-nowrap cursor-pointer border ${
                      categoryFilter === cat
                        ? 'bg-cyan-400 text-slate-950 border-cyan-300'
                        : 'bg-slate-900 text-slate-300 border-slate-700'
                    }`}
                  >
                    {SPOT_CATEGORY_META[cat].label}
                  </button>
                ))}
              </div>

              <div className="space-y-2">
                {filteredSpots.map((spot) => {
                  const meta = SPOT_CATEGORY_META[spot.category] || SPOT_CATEGORY_META.stargaze;
                  const isActive = selectedSpotId === spot.id;
                  return (
                    <div
                      key={spot.id}
                      onClick={() => setSelectedSpotId(spot.id)}
                      className={`p-3 rounded-xl border cursor-pointer transition-all ${
                        isActive
                          ? 'bg-cyan-950/35 border-cyan-400/70'
                          : 'bg-slate-900/60 border-slate-800 hover:border-slate-600'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-xs font-bold text-white">{spot.title}</div>
                          <div className="text-[10px] font-mono text-slate-400 mt-0.5">
                            {meta.label} · {spot.lat.toFixed(3)}, {spot.lng.toFixed(3)}
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              void handleToggleVisited(spot);
                            }}
                            title={spot.visited ? 'Visited' : 'Mark as visited'}
                            className={`p-1 rounded cursor-pointer ${
                              spot.visited ? 'text-emerald-400' : 'text-slate-500 hover:text-emerald-300'
                            }`}
                          >
                            <CheckCircle2 size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              void handleDeleteSpot(spot.id);
                            }}
                            aria-label={`Delete spot "${spot.title}"`}
                            className="p-1 rounded text-slate-500 hover:text-rose-400 cursor-pointer"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                      <p className="text-[11px] text-slate-300 mt-1.5 leading-relaxed">{spot.note}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};
