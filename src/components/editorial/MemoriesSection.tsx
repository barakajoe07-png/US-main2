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
  Heart,
  Plus,
  Trash2,
  SlidersHorizontal,
  MessageSquarePlus,
  Music,
  X,
  RotateCcw,
  Compass,
  MapPin,
  Search,
  CheckCircle2,
  ExternalLink,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  PolaroidMemory,
  POLAROID_FILTERS,
  MAX_COMMENT_LENGTH,
  getPolaroidFilterPreset,
  cycleMemoryFilter,
  deleteMemoryById,
  addCommentToMemory,
  deleteCommentFromMemory,
} from '../../utils/polaroidMemories';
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
import { PoemEntry } from '../../utils/poems';
import { EDITORIAL_PHOTOS, MEMORY_ARTWORK_PRESETS, resolveEditorialMemoryPhoto } from '../../utils/editorialMedia';
import { audioEngine } from '../../utils/audioEngine';
import { useFirebase } from '../FirebaseProvider';
import {
  saveMemoryToFirestore,
  updateMemoryFilterInFirestore,
  updateMemoryLikesInFirestore,
  updateMemoryCaptionInFirestore,
  deleteMemoryInFirestore,
  subscribeUserDateSpots,
  saveDateSpotToFirestore,
  toggleDateSpotVisitedInFirestore,
  deleteDateSpotInFirestore,
} from '../../firebase';

const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

const CATEGORY_LABELS: Record<PolaroidMemory['category'], string> = {
  late_night: 'Late Night',
  bed_peace: 'Bed Peace',
  adventure: 'Adventure',
  inside_joke: 'Inside Joke',
  milestone: 'Milestone',
};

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
          background={spot.visited ? '#7D3C46' : meta.color}
          borderColor={spot.visited ? '#F3ECE7' : meta.borderColor}
          glyphColor="#FAF7F2"
          scale={isSelected ? 1.2 : 1.02}
        />
      </AdvancedMarker>

      {isSelected && marker && (
        <InfoWindow anchor={marker} maxWidth={260} onCloseClick={onCloseInfo}>
          <div className="p-1 text-[#1F1B18] space-y-1.5 font-sans">
            <div className="flex items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-wider text-[#7D3C46]">
              <span>{meta.label}</span>
              <span className="text-[#8A8078]">{spot.visited ? 'Visited' : 'Wishlist'}</span>
            </div>
            <h4 className="font-display text-base text-[#1F1B18] leading-snug">{spot.title}</h4>
            <p className="text-xs text-[#5C534D] leading-relaxed">{spot.note}</p>
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E4DBD3]">
              <button
                type="button"
                onClick={() => onToggleVisited(spot)}
                className="px-2.5 py-1 rounded text-[11px] font-medium bg-[#26201C] text-[#FAF7F2] hover:bg-[#3A312B] cursor-pointer"
              >
                {spot.visited ? 'Mark Wishlist' : 'Mark Visited'}
              </button>
              <button
                type="button"
                onClick={() => onDelete(spot.id)}
                className="px-2.5 py-1 rounded text-[11px] font-medium bg-[#F3ECE7] text-[#7D3C46] hover:bg-[#E7DDD5] cursor-pointer"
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

export interface MemoriesSectionProps {
  memories: PolaroidMemory[];
  onChangeMemories: React.Dispatch<React.SetStateAction<PolaroidMemory[]>>;
  onRestoreSampleMemories: () => void;
  onPlayTrack: (trackId: string) => void;
  prefillPoem?: PoemEntry | null;
  onClearPrefillPoem?: () => void;
  subView: 'gallery' | 'atlas';
  onChangeSubView: (view: 'gallery' | 'atlas') => void;
}

export const MemoriesSection: React.FC<MemoriesSectionProps> = ({
  memories,
  onChangeMemories,
  onRestoreSampleMemories,
  onPlayTrack,
  prefillPoem,
  onClearPrefillPoem,
  subView,
  onChangeSubView,
}) => {
  const { user, isSyncActive } = useFirebase();

  // Gallery filter & active archival reader state
  const [selectedCategory, setSelectedCategory] = useState<PolaroidMemory['category'] | 'all'>('all');
  const [readerIndex, setReaderIndex] = useState<number | null>(null);
  const [isFlipped, setIsFlipped] = useState(false);
  const [commentInput, setCommentInput] = useState('');

  // Add Memory form state
  const [isAdding, setIsAdding] = useState(Boolean(prefillPoem));
  const [newTitle, setNewTitle] = useState('');
  const [newStory, setNewStory] = useState('');
  const [newAuthor, setNewAuthor] = useState<PolaroidMemory['author']>('Both');
  const [newCategory, setNewCategory] = useState<PolaroidMemory['category']>('milestone');
  const [newTrack, setNewTrack] = useState('Bed Peace & Sweet Herbs');
  const [selectedArtworkUrl, setSelectedArtworkUrl] = useState(MEMORY_ARTWORK_PRESETS[0].url);

  // Sync prefillPoem when navigating from Poems -> Save as Memory
  useEffect(() => {
    if (!prefillPoem) return;
    setIsAdding(true);
    onChangeSubView('gallery');
    setNewTitle(prefillPoem.title);
    setNewStory(prefillPoem.body);
    setNewAuthor(prefillPoem.author);
    setNewCategory(
      prefillPoem.mood === 'bed_peace'
        ? 'bed_peace'
        : prefillPoem.mood === 'late_night'
        ? 'late_night'
        : prefillPoem.mood === 'playful'
        ? 'inside_joke'
        : 'milestone'
    );
    setSelectedArtworkUrl(EDITORIAL_PHOTOS.loveLetter);
  }, [prefillPoem, onChangeSubView]);

  const filteredMemories = useMemo(() => {
    if (selectedCategory === 'all') return memories;
    return memories.filter((m) => m.category === selectedCategory);
  }, [memories, selectedCategory]);

  const activeMemory =
    readerIndex !== null && readerIndex >= 0 && readerIndex < filteredMemories.length
      ? filteredMemories[readerIndex]
      : null;

  // Close archival modal on Escape
  useEffect(() => {
    if (!activeMemory) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName)) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        setReaderIndex(null);
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [activeMemory]);

  // Reset modal transient inputs when switching cards
  useEffect(() => {
    setIsFlipped(false);
    setCommentInput('');
  }, [readerIndex]);

  const handleOpenReader = (idx: number) => {
    setReaderIndex(idx);
    audioEngine.playSfx('pop');
  };

  const handleLikeMemory = async (mem: PolaroidMemory) => {
    audioEngine.playSfx('purr');
    const nextLikes = mem.likes + 1;
    onChangeMemories((prev) =>
      prev.map((m) => (m.id === mem.id ? { ...m, likes: nextLikes } : m))
    );
    if (isSyncActive && user) {
      await updateMemoryLikesInFirestore(mem.id, nextLikes).catch(() => {});
    }
  };

  const handleCycleFilter = async (mem: PolaroidMemory) => {
    audioEngine.playSfx('pop');
    const result = cycleMemoryFilter(memories, mem.id);
    onChangeMemories(result.memories);
    if (isSyncActive && user) {
      await updateMemoryFilterInFirestore(mem.id, result.nextFilter.id).catch(() => {});
    }
  };

  const handleDeleteMemory = async (memId: string) => {
    audioEngine.playSfx('pop');
    const result = deleteMemoryById(memories, memId, 0);
    onChangeMemories(result.memories);
    setReaderIndex(null);
    if (isSyncActive && user) {
      await deleteMemoryInFirestore(memId).catch(() => {});
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeMemory || !commentInput.trim()) return;
    const result = addCommentToMemory(memories, activeMemory.id, commentInput);
    if (!result.added) return;
    onChangeMemories(result.memories);
    setCommentInput('');
    audioEngine.playSfx('pop');

    const updated = result.memories.find((m) => m.id === activeMemory.id);
    if (isSyncActive && user && updated) {
      await updateMemoryCaptionInFirestore(
        activeMemory.id,
        result.added.text,
        updated.comments?.length || 1
      ).catch(() => {});
    }
  };

  const handleDeleteComment = async (memoryId: string, commentId: string) => {
    audioEngine.playSfx('pop');
    const nextList = deleteCommentFromMemory(memories, memoryId, commentId);
    onChangeMemories(nextList);
    const updated = nextList.find((m) => m.id === memoryId);
    if (isSyncActive && user && updated) {
      const latest = updated.comments?.length
        ? updated.comments[updated.comments.length - 1].text
        : '';
      await updateMemoryCaptionInFirestore(
        memoryId,
        latest,
        updated.comments?.length || 0
      ).catch(() => {});
    }
  };

  const handlePlayAssociatedTrack = (trackName?: string) => {
    if (!trackName) return;
    const lower = trackName.toLowerCase();
    if (lower.includes('bed peace')) onPlayTrack('bed_peace_vibe');
    else if (lower.includes('lo-fi') || lower.includes('midnight')) onPlayTrack('lofi_pulse');
    else if (lower.includes('chaos')) onPlayTrack('chaos_groove');
    else if (lower.includes('rave') || lower.includes('cyber')) onPlayTrack('cyber_rave');
    else if (lower.includes('sunset') || lower.includes('balcony')) onPlayTrack('sunset_balcony');
    else onPlayTrack('bed_peace_vibe');
  };

  const handleCreateMemory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newStory.trim()) return;

    const nowStr = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

    const newMem: PolaroidMemory = {
      id: `pol_${Date.now()}`,
      title: newTitle.trim().slice(0, 120),
      date: nowStr,
      imageUrl: selectedArtworkUrl,
      story: newStory.trim().slice(0, 1200),
      author: newAuthor,
      category: newCategory,
      associatedTrack: newTrack.trim() || 'Bed Peace & Sweet Herbs',
      likes: 1,
      rotationDeg: 0,
      filter: 'original',
      comments: [],
    };

    onChangeMemories((prev) => [newMem, ...prev]);
    setNewTitle('');
    setNewStory('');
    setIsAdding(false);
    onClearPrefillPoem?.();
    audioEngine.playSfx('portal');
    confetti({ particleCount: 40, spread: 50, origin: { y: 0.6 } });

    if (isSyncActive && user) {
      await saveMemoryToFirestore(user.uid, newMem).catch(() => {});
    }
  };

  // ==================== WORLD ATLAS STATE ====================
  const [spots, setSpots] = useState<DateSpotEntry[]>(() => {
    try {
      const stored = localStorage.getItem(DATE_SPOTS_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fallback defaults
    }
    return DEFAULT_DATE_SPOTS.map((s) => ({ ...s }));
  });
  const [spotCategoryFilter, setSpotCategoryFilter] = useState<DateSpotCategory | 'all'>('all');
  const [selectedSpotId, setSelectedSpotId] = useState<string | null>(spots[0]?.id || null);
  const [isAddingSpot, setIsAddingSpot] = useState(false);
  const [spotTitle, setSpotTitle] = useState('');
  const [spotNote, setSpotNote] = useState('');
  const [spotCat, setSpotCat] = useState<DateSpotCategory>('stargaze');
  const [spotLat, setSpotLat] = useState('34.1184');
  const [spotLng, setSpotLng] = useState('-118.3004');
  const [discoverQuery, setDiscoverQuery] = useState(
    'romantic scenic overlooks & vinyl cafes in Los Angeles'
  );
  const [discoverResult, setDiscoverResult] = useState<{
    answer: string;
    sources: { title: string; uri: string }[];
  } | null>(null);
  const [isDiscovering, setIsDiscovering] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(DATE_SPOTS_STORAGE_KEY, JSON.stringify(spots));
    } catch {
      // Ignore quota errors
    }
  }, [spots]);

  useEffect(() => {
    if (!isSyncActive || !user) return;
    const unsub = subscribeUserDateSpots(
      user.uid,
      (cloudSpots) => {
        if (cloudSpots.length > 0) setSpots(cloudSpots);
      },
      (err) => console.warn('Date spots sync:', err.message)
    );
    return () => unsub();
  }, [isSyncActive, user]);

  const filteredSpots = useMemo(
    () => filterDateSpots(spots, spotCategoryFilter),
    [spots, spotCategoryFilter]
  );

  const handleMapClick = useCallback((e: MapMouseEvent) => {
    const latLng = e.detail?.latLng;
    if (!latLng) return;
    setSpotLat(latLng.lat.toFixed(6));
    setSpotLng(latLng.lng.toFixed(6));
    setIsAddingSpot(true);
    audioEngine.playSfx('pop');
  }, []);

  const handleSaveSpot = async (e: React.FormEvent) => {
    e.preventDefault();
    const created = createDateSpot({
      title: spotTitle,
      note: spotNote,
      category: spotCat,
      lat: Number(spotLat),
      lng: Number(spotLng),
    });
    if (!created) return;

    setSpots((prev) => [created, ...prev]);
    setSelectedSpotId(created.id);
    setSpotTitle('');
    setSpotNote('');
    setIsAddingSpot(false);
    audioEngine.playSfx('portal');

    if (isSyncActive && user) {
      await saveDateSpotToFirestore(user.uid, created).catch(() => {});
    }
  };

  const handleToggleVisitedSpot = async (spot: DateSpotEntry) => {
    audioEngine.playSfx('pop');
    const nextVal = !spot.visited;
    setSpots((prev) => toggleDateSpotVisited(prev, spot.id));
    if (isSyncActive && user) {
      await toggleDateSpotVisitedInFirestore(spot.id, nextVal).catch(() => {});
    }
  };

  const handleDeleteSpot = async (spotId: string) => {
    audioEngine.playSfx('pop');
    setSpots((prev) => deleteDateSpotById(prev, spotId));
    if (selectedSpotId === spotId) setSelectedSpotId(null);
    if (isSyncActive && user) {
      await deleteDateSpotInFirestore(spotId).catch(() => {});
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
        answer: 'Search Radar could not connect right now. Try pinning coordinates directly on the map.',
        sources: [],
      });
    } finally {
      setIsDiscovering(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-8 py-10 sm:py-14 space-y-10">
      {/* Editorial Section Heading */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
        <div className="space-y-2.5">
          <div className="editorial-kicker">02 / Memories</div>
          <h1 className="font-display text-3xl sm:text-5xl font-normal tracking-tight text-[#1F1B18]">
            The little things, kept forever.
          </h1>
          <p className="text-sm sm:text-[15px] text-[#5C534D]">
            A collection of slow days, happy accidents, and our favourite kind of ordinary.
          </p>
        </div>

        {/* Subview Segmented Toggle: Gallery vs Atlas */}
        <div className="inline-flex p-1 bg-[#EAE1D8] border border-[#DDD2C7] rounded self-start sm:self-auto shrink-0">
          <button
            type="button"
            onClick={() => onChangeSubView('gallery')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
              subView === 'gallery'
                ? 'bg-[#FAF7F2] text-[#1F1B18] shadow-xs'
                : 'text-[#6B615A] hover:text-[#1F1B18]'
            }`}
          >
            Journal Gallery ({memories.length})
          </button>
          <button
            type="button"
            onClick={() => onChangeSubView('atlas')}
            data-testid="atlas-tab-btn"
            className={`px-3.5 py-1.5 text-xs font-medium rounded transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              subView === 'atlas'
                ? 'bg-[#FAF7F2] text-[#1F1B18] shadow-xs'
                : 'text-[#6B615A] hover:text-[#1F1B18]'
            }`}
          >
            <Compass size={13} className="text-[#7D3C46]" />
            <span>World Atlas ({spots.length})</span>
          </button>
        </div>
      </div>

      {/* ===================== SUBVIEW 1: JOURNAL GALLERY ===================== */}
      {subView === 'gallery' && (
        <div className="space-y-8">
          {/* Category Filter + Add Memory Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-[#E2D8CF]">
            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className={`px-3 py-1.5 rounded text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  selectedCategory === 'all'
                    ? 'bg-[#26201C] text-[#FAF7F2]'
                    : 'bg-[#FAF7F2] text-[#5C534D] border border-[#E2D8CF] hover:text-[#1F1B18]'
                }`}
              >
                All
              </button>
              {(Object.keys(CATEGORY_LABELS) as PolaroidMemory['category'][]).map((catKey) => (
                <button
                  key={catKey}
                  type="button"
                  onClick={() => setSelectedCategory(catKey)}
                  className={`px-3 py-1.5 rounded text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    selectedCategory === catKey
                      ? 'bg-[#26201C] text-[#FAF7F2]'
                      : 'bg-[#FAF7F2] text-[#5C534D] border border-[#E2D8CF] hover:text-[#1F1B18]'
                  }`}
                >
                  {CATEGORY_LABELS[catKey]}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                setIsAdding((prev) => !prev);
                audioEngine.playSfx('pop');
              }}
              data-testid="add-memory-btn"
              className="px-4 py-2 bg-[#26201C] hover:bg-[#3A312B] text-[#FAF7F2] text-xs font-medium rounded flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto transition-colors"
            >
              <Plus size={14} />
              <span>{isAdding ? 'Close Form' : 'Add Memory'}</span>
            </button>
          </div>

          {/* Inline Add Memory Form */}
          {isAdding && (
            <form onSubmit={handleCreateMemory} className="editorial-card p-6 sm:p-8 space-y-5">
              <div className="flex items-center justify-between border-b border-[#E5DDD5] pb-3">
                <h2 className="font-display text-xl text-[#1F1B18]">Keep a New Memory</h2>
                <button
                  type="button"
                  onClick={() => {
                    setIsAdding(false);
                    onClearPrefillPoem?.();
                  }}
                  className="text-xs text-[#6B615A] hover:text-[#1F1B18] cursor-pointer"
                >
                  Cancel
                </button>
              </div>

              <div className="space-y-2">
                <span className="block text-xs font-medium text-[#5C534D]">Choose Photograph</span>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                  {MEMORY_ARTWORK_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setSelectedArtworkUrl(preset.url)}
                      className={`p-1.5 rounded border text-left transition-all cursor-pointer ${
                        selectedArtworkUrl === preset.url
                          ? 'border-[#7D3C46] bg-white ring-1 ring-[#7D3C46]'
                          : 'border-[#E2D8CF] bg-[#FAF7F2]'
                      }`}
                    >
                      <div className="aspect-square bg-[#E8DFD6] overflow-hidden mb-1">
                        <img
                          src={preset.url}
                          alt={preset.label}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="text-[10px] font-medium text-[#4A423D] truncate">
                        {preset.label}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-1">
                  <label htmlFor="mem-title" className="block text-xs font-medium text-[#5C534D] mb-1">
                    Title
                  </label>
                  <input
                    id="mem-title"
                    type="text"
                    required
                    maxLength={120}
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="e.g. Our slow Sunday"
                    className="w-full editorial-input px-3 py-2 text-sm rounded font-display"
                  />
                </div>
                <div>
                  <label htmlFor="mem-author" className="block text-xs font-medium text-[#5C534D] mb-1">
                    Kept By
                  </label>
                  <select
                    id="mem-author"
                    value={newAuthor}
                    onChange={(e) => setNewAuthor(e.target.value as PolaroidMemory['author'])}
                    className="w-full editorial-input px-3 py-2 text-xs rounded"
                  >
                    <option value="Both">Both of Us</option>
                    <option value="Mr. Slappy">Mr. Slappy</option>
                    <option value="Mrs. Slappy">Mrs. Slappy</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="mem-cat" className="block text-xs font-medium text-[#5C534D] mb-1">
                    Chapter
                  </label>
                  <select
                    id="mem-cat"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as PolaroidMemory['category'])}
                    className="w-full editorial-input px-3 py-2 text-xs rounded"
                  >
                    {(Object.keys(CATEGORY_LABELS) as PolaroidMemory['category'][]).map((k) => (
                      <option key={k} value={k}>
                        {CATEGORY_LABELS[k]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="mem-track" className="block text-xs font-medium text-[#5C534D] mb-1">
                  Background Track Note
                </label>
                <input
                  id="mem-track"
                  type="text"
                  maxLength={100}
                  value={newTrack}
                  onChange={(e) => setNewTrack(e.target.value)}
                  className="w-full editorial-input px-3 py-2 text-xs rounded"
                />
              </div>

              <div>
                <label htmlFor="mem-story" className="block text-xs font-medium text-[#5C534D] mb-1">
                  Story &amp; Memory Note
                </label>
                <textarea
                  id="mem-story"
                  required
                  rows={4}
                  maxLength={1200}
                  value={newStory}
                  onChange={(e) => setNewStory(e.target.value)}
                  placeholder="Write what happened, what song played, or how it felt..."
                  className="w-full editorial-input px-3.5 py-2.5 text-sm rounded leading-relaxed"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#26201C] hover:bg-[#3A312B] text-[#FAF7F2] text-xs font-medium rounded cursor-pointer"
                >
                  Save to Gallery
                </button>
              </div>
            </form>
          )}

          {/* 3-Column Editorial Gallery matching user's /memories reference */}
          {filteredMemories.length === 0 ? (
            <div className="editorial-card p-12 text-center space-y-4">
              <h2 className="font-display text-2xl text-[#1F1B18]">No memories in this view</h2>
              <p className="text-sm text-[#6B615A] max-w-sm mx-auto">
                Add a new photograph and story, or restore our starter memories.
              </p>
              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsAdding(true)}
                  className="px-4 py-2 bg-[#26201C] text-[#FAF7F2] text-xs font-medium rounded cursor-pointer"
                >
                  Add Memory
                </button>
                <button
                  type="button"
                  onClick={onRestoreSampleMemories}
                  className="px-4 py-2 border border-[#D8CEC4] bg-white text-[#1F1B18] text-xs font-medium rounded flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw size={13} />
                  <span>Restore Samples</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredMemories.map((mem, idx) => {
                const preset = getPolaroidFilterPreset(mem.filter);
                const imgSrc = resolveEditorialMemoryPhoto(mem.id, mem.imageUrl);
                const excerpt =
                  mem.story.length > 86 ? `${mem.story.slice(0, 86).trim()}...` : mem.story;

                return (
                  <article
                    key={mem.id}
                    className="editorial-card editorial-card-hover p-4 flex flex-col justify-between space-y-4"
                  >
                    {/* Photographic Print */}
                    <div
                      onClick={() => handleOpenReader(idx)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleOpenReader(idx);
                        }
                      }}
                      className="space-y-3.5 cursor-pointer text-left"
                    >
                      <div className="relative w-full aspect-[4/4.2] bg-[#E8DFD6] overflow-hidden">
                        <img
                          src={imgSrc}
                          alt={mem.title}
                          referrerPolicy="no-referrer"
                          style={{ filter: preset.cssFilter }}
                          className="w-full h-full object-cover transition-all duration-300"
                        />
                      </div>

                      <div className="space-y-1">
                        <h2 className="font-display text-xl text-[#1F1B18] leading-snug">
                          {mem.title}
                        </h2>
                        <p className="text-xs text-[#5C534D] leading-relaxed">{excerpt}</p>
                      </div>
                    </div>

                    {/* Unboxed Metadata + Subtle Actions */}
                    <div className="pt-3 border-t border-[#EAE1D8] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#8A8078]">
                      <div className="uppercase tracking-wider font-medium text-[10px] whitespace-nowrap">
                        <span>{mem.author}</span>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span>{CATEGORY_LABELS[mem.category]}</span>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => void handleCycleFilter(mem)}
                          title={`Tone: ${preset.label} — click to cycle film tone`}
                          aria-label={`Cycle film tone for "${mem.title}" (current: ${preset.label})`}
                          className="px-2 py-1 rounded border border-[#E2D8CF] hover:border-[#7D3C46] text-[10px] font-medium text-[#5C534D] flex items-center gap-1 cursor-pointer"
                        >
                          <SlidersHorizontal size={10} />
                          <span>{preset.label}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleLikeMemory(mem)}
                          aria-label={`Love memory "${mem.title}"`}
                          className="px-2 py-1 rounded border border-[#E2D8CF] hover:border-[#7D3C46] text-[10px] font-medium text-[#7D3C46] flex items-center gap-1 cursor-pointer"
                        >
                          <Heart size={10} className="fill-current" />
                          <span>{mem.likes}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteMemory(mem.id)}
                          aria-label={`Delete memory "${mem.title}"`}
                          title="Delete memory"
                          className="p-1.5 rounded border border-[#E2D8CF] text-[#8A8078] hover:text-[#7D3C46] hover:border-[#7D3C46] transition-colors cursor-pointer"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          <p className="text-xs text-[#8A8078] pt-2">
            Click any photograph to open the full archival note, cycle film tones ({POLAROID_FILTERS.map((f) => f.label).join(' · ')}), or leave a margin caption.
          </p>
        </div>
      )}

      {/* ===================== SUBVIEW 2: WORLD ATLAS & RADAR ===================== */}
      {subView === 'atlas' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Interactive Google Map Canvas */}
          <div className="lg:col-span-7 editorial-card p-3 space-y-3">
            <div className="relative w-full h-[380px] sm:h-[480px] bg-[#E8DFD6] overflow-hidden border border-[#E2D8CF]">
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
                        onToggleVisited={handleToggleVisitedSpot}
                        onDelete={handleDeleteSpot}
                      />
                    ))}
                  </GoogleMap>
                </APIProvider>
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center space-y-2 bg-[#F5EFEA]">
                  <MapPin size={24} className="text-[#7D3C46]" />
                  <p className="font-display text-lg text-[#1F1B18]">Map Preview Key Unavailable</p>
                  <p className="text-xs text-[#5C534D] max-w-sm">
                    You can still pin coordinates manually and run Live Date-Night Radar discovery on the right.
                  </p>
                </div>
              )}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-[#6B615A]">
              <span>Click anywhere on the map to prefill coordinates for a new memory pin.</span>
              <button
                type="button"
                onClick={() => setIsAddingSpot((prev) => !prev)}
                className="px-3 py-1.5 bg-[#26201C] text-[#FAF7F2] text-xs font-medium rounded flex items-center gap-1 cursor-pointer"
              >
                <Plus size={12} />
                <span>{isAddingSpot ? 'Close Pin Form' : 'Pin New Spot'}</span>
              </button>
            </div>
          </div>

          {/* Right Column: Pin Form, Search Radar, Spot Ledger */}
          <div className="lg:col-span-5 space-y-5">
            {isAddingSpot && (
              <form onSubmit={handleSaveSpot} className="editorial-card p-5 space-y-3">
                <div className="editorial-kicker text-[#7D3C46]">Pin New Coordinates</div>
                <input
                  type="text"
                  required
                  value={spotTitle}
                  onChange={(e) => setSpotTitle(e.target.value)}
                  placeholder="Place name (e.g. Echo Park Boathouse)"
                  className="w-full editorial-input px-3 py-2 text-xs rounded"
                />
                <div className="grid grid-cols-3 gap-2">
                  <select
                    value={spotCat}
                    onChange={(e) => setSpotCat(e.target.value as DateSpotCategory)}
                    className="editorial-input px-2 py-1.5 text-xs rounded"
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
                    value={spotLat}
                    onChange={(e) => setSpotLat(e.target.value)}
                    aria-label="Latitude"
                    className="editorial-input px-2 py-1.5 text-xs font-mono rounded"
                  />
                  <input
                    type="number"
                    step="0.000001"
                    required
                    value={spotLng}
                    onChange={(e) => setSpotLng(e.target.value)}
                    aria-label="Longitude"
                    className="editorial-input px-2 py-1.5 text-xs font-mono rounded"
                  />
                </div>
                <textarea
                  required
                  rows={2}
                  value={spotNote}
                  onChange={(e) => setSpotNote(e.target.value)}
                  placeholder="Why this place belongs on our atlas..."
                  className="w-full editorial-input px-3 py-2 text-xs rounded"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsAddingSpot(false)}
                    className="px-3 py-1.5 text-xs text-[#6B615A] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 bg-[#26201C] text-[#FAF7F2] text-xs font-medium rounded cursor-pointer"
                  >
                    Save Spot
                  </button>
                </div>
              </form>
            )}

            {/* Web-Grounded Date Discovery Radar */}
            <div className="editorial-card p-5 space-y-3">
              <div className="flex items-center gap-1.5 editorial-kicker text-[#7D3C46]">
                <Sparkles size={12} />
                <span>Date-Night Radar (Live Web Search)</span>
              </div>
              <form onSubmit={handleRunSearchDiscover} className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#8A8078]" />
                  <input
                    type="text"
                    value={discoverQuery}
                    onChange={(e) => setDiscoverQuery(e.target.value)}
                    placeholder="Find overlooks, jazz cafés, quiet beaches..."
                    className="w-full editorial-input pl-7 pr-2.5 py-2 text-xs rounded"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isDiscovering}
                  className="px-3.5 py-2 bg-[#7D3C46] hover:bg-[#662F38] disabled:opacity-50 text-white text-xs font-medium rounded cursor-pointer shrink-0"
                >
                  {isDiscovering ? 'Scanning...' : 'Discover'}
                </button>
              </form>

              {discoverResult && (
                <div className="bg-[#F5EFEA] border border-[#E4DAD1] rounded p-3 space-y-2 text-xs">
                  <p className="text-[#3B332E] leading-relaxed whitespace-pre-line">
                    {discoverResult.answer}
                  </p>
                  {discoverResult.sources.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[#E4DAD1]">
                      {discoverResult.sources.map((src) => (
                        <a
                          key={src.uri}
                          href={src.uri}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white border border-[#DED4CA] hover:border-[#7D3C46] text-[10px] text-[#7D3C46]"
                        >
                          <span className="truncate max-w-[150px]">{src.title}</span>
                          <ExternalLink size={9} />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Spot Filter & Saved List */}
            <div className="editorial-card p-5 space-y-3">
              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => setSpotCategoryFilter('all')}
                  className={`px-2.5 py-1 rounded text-[11px] font-medium cursor-pointer ${
                    spotCategoryFilter === 'all'
                      ? 'bg-[#26201C] text-[#FAF7F2]'
                      : 'bg-white border border-[#E2D8CF] text-[#5C534D]'
                  }`}
                >
                  All ({spots.length})
                </button>
                {(Object.keys(SPOT_CATEGORY_META) as DateSpotCategory[]).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSpotCategoryFilter(cat)}
                    className={`px-2.5 py-1 rounded text-[11px] font-medium cursor-pointer ${
                      spotCategoryFilter === cat
                        ? 'bg-[#26201C] text-[#FAF7F2]'
                        : 'bg-white border border-[#E2D8CF] text-[#5C534D]'
                    }`}
                  >
                    {SPOT_CATEGORY_META[cat].label}
                  </button>
                ))}
              </div>

              <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
                {filteredSpots.map((spot) => {
                  const meta = SPOT_CATEGORY_META[spot.category] || SPOT_CATEGORY_META.stargaze;
                  const isActive = selectedSpotId === spot.id;
                  return (
                    <div
                      key={spot.id}
                      onClick={() => setSelectedSpotId(spot.id)}
                      className={`p-3 rounded border cursor-pointer transition-colors ${
                        isActive
                          ? 'bg-white border-[#7D3C46]'
                          : 'bg-[#F8F4EF] border-[#E5DDD5] hover:border-[#C9BCB0]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-display text-sm text-[#1F1B18]">{spot.title}</div>
                          <div className="text-[10px] font-mono text-[#8A8078] mt-0.5">
                            {meta.label} · {spot.lat.toFixed(3)}, {spot.lng.toFixed(3)}
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              void handleToggleVisitedSpot(spot);
                            }}
                            title={spot.visited ? 'Visited' : 'Mark visited'}
                            className={`p-1 cursor-pointer ${
                              spot.visited ? 'text-[#7D3C46]' : 'text-[#A29890] hover:text-[#7D3C46]'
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
                            className="p-1 text-[#A29890] hover:text-[#7D3C46] cursor-pointer"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                      <p className="text-xs text-[#5C534D] mt-1.5 leading-relaxed">{spot.note}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================== ARCHIVAL READER MODAL ===================== */}
      {activeMemory && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#1F1B18]/65"
          onClick={() => setReaderIndex(null)}
        >
          <div
            className="editorial-card w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#E5DDD5] pb-4">
              <div>
                <div className="editorial-kicker text-[#7D3C46]">
                  {activeMemory.author} · {CATEGORY_LABELS[activeMemory.category]} · {activeMemory.date}
                </div>
                <h2 className="font-display text-2xl sm:text-3xl text-[#1F1B18] mt-1">
                  {activeMemory.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setReaderIndex(null)}
                aria-label="Close Memory Reader"
                className="p-2 rounded border border-[#E2D8CF] text-[#6B615A] hover:text-[#1F1B18] cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {/* Front (Photo) vs Back (Handwritten Story Card) Toggle */}
            {!isFlipped ? (
              <div className="space-y-3">
                <div className="w-full aspect-[16/10] bg-[#E8DFD6] overflow-hidden">
                  <img
                    src={resolveEditorialMemoryPhoto(activeMemory.id, activeMemory.imageUrl)}
                    alt={activeMemory.title}
                    referrerPolicy="no-referrer"
                    style={{ filter: getPolaroidFilterPreset(activeMemory.filter).cssFilter }}
                    className="w-full h-full object-cover"
                  />
                </div>
                <p className="font-display text-base text-[#3B332E] leading-relaxed">
                  {activeMemory.story}
                </p>
              </div>
            ) : (
              <div className="bg-[#F5EFEA] border border-[#E4DAD1] p-6 sm:p-8 rounded space-y-4">
                <div className="editorial-kicker">Back-of-Print Note</div>
                <p className="font-display italic text-lg text-[#1F1B18] leading-relaxed whitespace-pre-line">
                  &ldquo;{activeMemory.story}&rdquo;
                </p>
                <div className="text-xs text-[#6B615A]">
                  Signed by {activeMemory.author} on {activeMemory.date}
                </div>
              </div>
            )}

            {/* Filter, Audio, Flip, Delete Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#EAE1D8]">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsFlipped((prev) => !prev)}
                  className="px-3 py-1.5 rounded border border-[#D8CEC4] bg-white text-xs font-medium text-[#1F1B18] flex items-center gap-1.5 cursor-pointer"
                >
                  <BookOpen size={13} className="text-[#7D3C46]" />
                  <span>{isFlipped ? 'View Photograph' : 'Read Note Card'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleCycleFilter(activeMemory)}
                  className="px-3 py-1.5 rounded border border-[#D8CEC4] bg-white text-xs font-medium text-[#1F1B18] flex items-center gap-1.5 cursor-pointer"
                >
                  <SlidersHorizontal size={13} className="text-[#7D3C46]" />
                  <span>Tone: {getPolaroidFilterPreset(activeMemory.filter).label}</span>
                </button>
                {activeMemory.associatedTrack && (
                  <button
                    type="button"
                    onClick={() => handlePlayAssociatedTrack(activeMemory.associatedTrack)}
                    className="px-3 py-1.5 rounded border border-[#D8CEC4] bg-white text-xs font-medium text-[#1F1B18] flex items-center gap-1.5 cursor-pointer"
                  >
                    <Music size={13} className="text-[#7D3C46]" />
                    <span>{activeMemory.associatedTrack}</span>
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => void handleDeleteMemory(activeMemory.id)}
                className="px-3 py-1.5 rounded border border-[#E2D8CF] text-xs font-medium text-[#7D3C46] hover:bg-[#F5EFEA] flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 size={13} />
                <span>Delete</span>
              </button>
            </div>

            {/* Margin Captions / Comments */}
            <div className="space-y-3 pt-2 border-t border-[#EAE1D8]">
              <div className="editorial-kicker">Margin Captions ({activeMemory.comments?.length || 0})</div>
              {activeMemory.comments && activeMemory.comments.length > 0 && (
                <ul className="space-y-2">
                  {activeMemory.comments.map((cmt) => (
                    <li
                      key={cmt.id}
                      className="flex items-start justify-between gap-3 bg-[#F5EFEA] border border-[#E4DAD1] px-3.5 py-2.5 rounded text-xs"
                    >
                      <div>
                        <p className="text-[#1F1B18]">{cmt.text}</p>
                        <span className="text-[10px] text-[#8A8078]">{cmt.createdAt}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleDeleteComment(activeMemory.id, cmt.id)}
                        aria-label="Delete caption"
                        className="text-[#8A8078] hover:text-[#7D3C46] cursor-pointer"
                      >
                        <X size={13} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              <form onSubmit={handleAddComment} className="flex items-center gap-2">
                <input
                  type="text"
                  maxLength={MAX_COMMENT_LENGTH}
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                  placeholder="Write a margin note or caption..."
                  className="flex-1 editorial-input px-3 py-2 text-xs rounded"
                />
                <button
                  type="submit"
                  disabled={!commentInput.trim()}
                  className="px-4 py-2 bg-[#26201C] disabled:opacity-40 text-[#FAF7F2] text-xs font-medium rounded flex items-center gap-1.5 cursor-pointer"
                >
                  <MessageSquarePlus size={13} />
                  <span>Add Note</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
