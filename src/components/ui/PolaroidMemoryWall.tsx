import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  RotateCw,
  Heart,
  Plus,
  X,
  Calendar,
  Music,
  Tag,
  Camera,
  Sparkles,
  Maximize2,
  Trash2,
  MessageSquare,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { audioEngine } from '../../utils/audioEngine';
import {
  PolaroidMemory,
  POLAROID_STORAGE_KEY,
  MAX_COMMENT_LENGTH,
  POLAROID_FILTERS,
  normalizeStoredMemories,
  addCommentToMemory,
  deleteCommentFromMemory,
  deleteMemoryById,
  getPolaroidFilterPreset,
  cycleMemoryFilter,
} from '../../utils/polaroidMemories';
import { PoemEntry } from '../../utils/poems';
import { useFirebase } from '../FirebaseProvider';
import {
  subscribeUserMemories,
  saveMemoryToFirestore,
  updateMemoryFilterInFirestore,
  updateMemoryLikesInFirestore,
  updateMemoryCaptionInFirestore,
  deleteMemoryInFirestore,
} from '../../firebase';

export type { PolaroidMemory };

export interface PolaroidMemoryWallProps {
  onClose: () => void;
  onPlayTrack?: (trackId: string) => void;
  prefillPoem?: PoemEntry | null;
}

export const PolaroidMemoryWall: React.FC<PolaroidMemoryWallProps> = ({
  onClose,
  onPlayTrack,
  prefillPoem,
}) => {
  const { user, isSyncActive } = useFirebase();
  // Persistence state
  const [memories, setMemories] = useState<PolaroidMemory[]>(() => {
    try {
      const stored = localStorage.getItem(POLAROID_STORAGE_KEY);
      if (stored) {
        return normalizeStoredMemories(JSON.parse(stored));
      }
    } catch {
      // Fallback to defaults
    }
    return normalizeStoredMemories(null);
  });

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isSlideshowRunning, setIsSlideshowRunning] = useState(false);
  const [viewMode, setViewMode] = useState<'focus' | 'grid'>('focus');
  const [isAddingNew, setIsAddingNew] = useState(Boolean(prefillPoem));
  const [commentDraft, setCommentDraft] = useState('');

  // New Memory Form State
  const [newTitle, setNewTitle] = useState(prefillPoem?.title || '');
  const [newDate, setNewDate] = useState('Today · Slappy Loft');
  const [newStory, setNewStory] = useState(prefillPoem?.body || '');
  const [newAuthor, setNewAuthor] = useState<'Mr. Slappy' | 'Mrs. Slappy' | 'Both'>(prefillPoem?.author || 'Both');
  const [newCategory, setNewCategory] = useState<PolaroidMemory['category']>('milestone');
  const [newImageUrl, setNewImageUrl] = useState('/images/bed_peace_poster_1793954947404.jpg');

  const currentMemory = memories[currentIndex] || memories[0] || null;
  const currentComments = currentMemory?.comments || [];
  const activeFilter = getPolaroidFilterPreset(currentMemory?.filter);

  // Save to localStorage whenever memories change
  useEffect(() => {
    try {
      localStorage.setItem(POLAROID_STORAGE_KEY, JSON.stringify(memories));
    } catch {
      // Ignore quota errors
    }
  }, [memories]);

  // Firestore real-time sync when authenticated
  useEffect(() => {
    if (!isSyncActive || !user) return;
    const unsub = subscribeUserMemories(
      user.uid,
      (cloudMemories) => {
        if (cloudMemories.length > 0) {
          setMemories(cloudMemories);
        }
      },
      (err) => {
        console.warn('Polaroids cloud sync notice:', err.message);
      }
    );
    return () => unsub();
  }, [isSyncActive, user]);

  // Clear draft when switching to a different polaroid
  useEffect(() => {
    setCommentDraft('');
  }, [currentMemory?.id]);

  // Handle Cycling
  const handleNext = useCallback(() => {
    if (memories.length <= 1) return;
    setIsFlipped(false);
    audioEngine.playSfx('pop');
    setCurrentIndex((prev) => (prev + 1) % memories.length);
  }, [memories.length]);

  const handlePrev = useCallback(() => {
    if (memories.length <= 1) return;
    setIsFlipped(false);
    audioEngine.playSfx('pop');
    setCurrentIndex((prev) => (prev - 1 + memories.length) % memories.length);
  }, [memories.length]);

  const handleFlip = useCallback(() => {
    if (!currentMemory) return;
    audioEngine.playSfx('pop');
    setIsFlipped((prev) => !prev);
  }, [currentMemory]);

  const handleLike = useCallback(
    (e: React.MouseEvent, id: string) => {
      e.stopPropagation();
      audioEngine.playSfx('purr');
      confetti({
        particleCount: 25,
        spread: 40,
        origin: { y: 0.6 },
      });
      let nextLikes = 1;
      setMemories((prev) =>
        prev.map((m) => {
          if (m.id !== id) return m;
          nextLikes = m.likes + 1;
          return { ...m, likes: nextLikes };
        })
      );
      if (isSyncActive && user) {
        void updateMemoryLikesInFirestore(id, nextLikes).catch(() => {});
      }
    },
    [isSyncActive, user]
  );

  const handleDeleteMemory = useCallback(
    (e: React.MouseEvent, memoryId: string) => {
      e.stopPropagation();
      audioEngine.playSfx('pop');
      setIsFlipped(false);
      const { memories: updated, nextIndex } = deleteMemoryById(memories, memoryId, currentIndex);
      setMemories(updated);
      setCurrentIndex(nextIndex);
      if (updated.length <= 1) {
        setIsSlideshowRunning(false);
      }
      if (isSyncActive && user) {
        void deleteMemoryInFirestore(memoryId).catch(() => {});
      }
    },
    [memories, currentIndex, isSyncActive, user]
  );

  const handleRestoreDefaults = useCallback(() => {
    audioEngine.playSfx('portal');
    setMemories(normalizeStoredMemories(null));
    setCurrentIndex(0);
    setIsFlipped(false);
  }, []);

  const handleAddComment = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (!currentMemory || !commentDraft.trim()) return;
      const nowLabel = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
      const { memories: updated, added } = addCommentToMemory(
        memories,
        currentMemory.id,
        commentDraft,
        nowLabel
      );
      if (!added) return;
      setMemories(updated);
      setCommentDraft('');
      audioEngine.playSfx('pop');
      if (isSyncActive && user) {
        const nextCount = (currentMemory.comments?.length || 0) + 1;
        void updateMemoryCaptionInFirestore(currentMemory.id, added.text, nextCount).catch(() => {});
      }
    },
    [commentDraft, currentMemory, memories, isSyncActive, user]
  );

  const handleDeleteComment = useCallback((memoryId: string, commentId: string) => {
    audioEngine.playSfx('pop');
    setMemories((prev) => deleteCommentFromMemory(prev, memoryId, commentId));
  }, []);

  const handleCycleFilter = useCallback(
    (e?: React.MouseEvent) => {
      if (e) e.stopPropagation();
      if (!currentMemory) return;
      audioEngine.playSfx('pop');
      const { memories: updated, nextFilter } = cycleMemoryFilter(memories, currentMemory.id);
      setMemories(updated);
      if (isSyncActive && user) {
        void updateMemoryFilterInFirestore(currentMemory.id, nextFilter.id).catch(() => {});
      }
    },
    [currentMemory, memories, isSyncActive, user]
  );

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName)) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      } else if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        handleFlip();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleNext, handlePrev, handleFlip, onClose]);

  // Slideshow timer
  useEffect(() => {
    if (!isSlideshowRunning || memories.length <= 1) return;

    const timer = setInterval(() => {
      handleNext();
    }, 4500);

    return () => clearInterval(timer);
  }, [isSlideshowRunning, memories.length, handleNext]);

  // Handle Creating a new Polaroid
  const handleSaveNewPolaroid = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newStory.trim()) return;

    const newPol: PolaroidMemory = {
      id: `pol_${Date.now()}`,
      title: newTitle.trim(),
      date: newDate.trim() || 'Recently · Slappy Loft',
      imageUrl: newImageUrl,
      story: newStory.trim(),
      author: newAuthor,
      category: newCategory,
      associatedTrack: 'Bed Peace & Sweet Herbs',
      likes: 1,
      rotationDeg: (Math.random() * 6 - 3),
      tapeColor: 'rgba(244, 63, 94, 0.75)',
      filter: 'original',
      comments: [],
    };

    setMemories((prev) => [newPol, ...prev]);
    setCurrentIndex(0);
    setIsAddingNew(false);
    setIsFlipped(false);
    setViewMode('focus');
    audioEngine.playSfx('portal');
    confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });

    if (isSyncActive && user) {
      void saveMemoryToFirestore(user.uid, newPol).catch(() => {});
    }

    // Reset fields
    setNewTitle('');
    setNewStory('');
  };

  return (
    <div className="fixed inset-0 z-[70] isolate flex items-center justify-center p-3 sm:p-6 bg-black/65">
      {/* Background click to dismiss - Translucent so 3D loft perimeter is visible behind */}
      <div className="absolute inset-0 bg-black/55" onClick={onClose} />

      {/* Main Container - Elevated Cyber HUD Frame */}
      <div className="relative z-10 isolate w-full max-w-4xl max-h-[92vh] flex flex-col cyber-hud-elevated bg-[#0c0818] border-cyan-500/40 rounded-2xl shadow-[0_25px_60px_rgba(0,0,0,0.85)] overflow-hidden">
        <div className="cyber-corner-tl" />
        <div className="cyber-corner-br" />

        {/* =========================================================================
            HEADER BAR: Title, Controls, Modes, and Close
            ========================================================================= */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-cyan-500/25 bg-black/40">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-rose-600/80 border border-rose-400 flex items-center justify-center text-white shadow-[0_0_10px_rgba(244,63,94,0.5)]">
              <Camera size={16} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-white text-sm sm:text-base tracking-wide font-black font-mono uppercase">
                  SLAPPY ARCHIVES · POLAROID WALL
                </h2>
                <span className="text-[10px] font-mono text-cyan-400 px-1.5 py-0.5 rounded bg-black/50 border border-slate-700 hidden sm:inline">
                  {memories.length} MEMORIES
                </span>
              </div>
              <p className="text-slate-400 font-mono text-[10px] hidden sm:block mt-0.5">
                CLICK PHOTO TO FLIP 3D CARD · READ PERSONAL NOTES ON BACK
              </p>
            </div>
          </div>

          {/* Quick Game Controls & Mode Toggles */}
          <div className="flex items-center gap-1.5">
            {/* View Mode Toggle Switch */}
            <button
              onClick={() => {
                setViewMode((prev) => (prev === 'focus' ? 'grid' : 'focus'));
                audioEngine.playSfx('pop');
              }}
              className={`px-2.5 py-1 text-[11px] font-mono font-bold rounded flex items-center gap-1.5 cursor-pointer transition-all game-rocker-btn ${
                viewMode === 'grid' ? 'active-cyan text-white' : 'text-slate-300'
              }`}
              title={viewMode === 'focus' ? 'View All Polaroids on Wall' : 'Inspect Single Polaroid'}
            >
              <Maximize2 size={12} className="text-cyan-400" />
              <span className="hidden sm:inline">{viewMode === 'focus' ? 'GRID VIEW' : 'FOCUS VIEW'}</span>
            </button>

            {/* Slideshow Game Loop Toggle Switch */}
            <button
              onClick={() => {
                setIsSlideshowRunning(!isSlideshowRunning);
                audioEngine.playSfx(isSlideshowRunning ? 'pop' : 'bell');
              }}
              className={`px-2.5 py-1 text-[11px] font-mono font-bold rounded flex items-center gap-1.5 cursor-pointer transition-all game-rocker-btn ${
                isSlideshowRunning ? 'active-amber text-white' : 'text-slate-300'
              }`}
              title="Automatically cycle through visual memories"
            >
              <span className={`w-1.5 h-1.5 rounded-full ${isSlideshowRunning ? 'cyber-led-amber' : 'cyber-led-off'}`} />
              {isSlideshowRunning ? <Pause size={12} /> : <Play size={12} />}
              <span className="hidden sm:inline">{isSlideshowRunning ? 'PAUSE' : 'SLIDESHOW'}</span>
            </button>

            {/* Add Polaroid Button */}
            <button
              onClick={() => {
                setIsAddingNew(!isAddingNew);
                audioEngine.playSfx('pop');
              }}
              className="px-2.5 py-1 text-[11px] font-mono font-bold bg-rose-600/90 hover:bg-rose-500 text-white border border-rose-400 rounded flex items-center gap-1 cursor-pointer transition-all active:scale-95"
            >
              <Plus size={13} />
              <span className="hidden sm:inline">{isAddingNew ? 'CANCEL' : '+ PIN PHOTO'}</span>
            </button>

            {/* Close Button */}
            <button
              onClick={onClose}
              aria-label="Close Polaroid Memory Wall"
              className="w-7 h-7 rounded bg-slate-900 border border-slate-700 hover:border-cyan-400 flex items-center justify-center text-slate-300 hover:text-white cursor-pointer ml-1 transition-colors"
              title="Close Memory Wall (Esc)"
            >
              <X size={14} />
            </button>
          </div>
        </div>

        {/* =========================================================================
            BODY VIEW: ADD FORM OR POLAROID DISPLAY
            ========================================================================= */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-[#0b0614] relative isolate">
          {isAddingNew ? (
            /* ================= FORM: PIN NEW POLAROID ================= */
            <form onSubmit={handleSaveNewPolaroid} className="max-w-xl mx-auto clay-surface p-5 space-y-3.5 border border-rose-500/30">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <span className="type-title text-white text-xs flex items-center gap-1.5">
                  <Sparkles size={14} className="text-amber-400" />
                  Pin a New Visual Polaroid to the Loft Wall
                </span>
                <span className="type-meta text-slate-400 text-[10px]">Saved to our universe</span>
              </div>

              <div>
                <label className="type-kicker text-slate-300 block mb-1">Memory Title</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. 3 AM Balcony Stargaze"
                  className="w-full clay-well px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-rose-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="type-kicker text-slate-300 block mb-1">Date & Time</label>
                  <input
                    type="text"
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    placeholder="e.g. Nov 11, 2026 · Midnight"
                    className="w-full clay-well px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="type-kicker text-slate-300 block mb-1">Captured By</label>
                  <select
                    value={newAuthor}
                    onChange={(e) => setNewAuthor(e.target.value as any)}
                    className="w-full clay-well px-3.5 py-2 text-xs text-white focus:outline-none bg-slate-900"
                  >
                    <option value="Mr. Slappy">Mr. Slappy (Him)</option>
                    <option value="Mrs. Slappy">Mrs. Slappy (Her)</option>
                    <option value="Both">Both of Us</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="type-kicker text-slate-300 block mb-1">Handwritten Note / Story</label>
                <textarea
                  required
                  rows={3}
                  value={newStory}
                  onChange={(e) => setNewStory(e.target.value)}
                  placeholder="What made this moment unforgettable, hilarious, or sweet?..."
                  className="w-full clay-well px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none leading-relaxed"
                />
              </div>

              <div>
                <label className="type-kicker text-slate-300 block mb-1">Choose Artwork Preset</label>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {[
                    { label: 'Cyber Lounge', url: '/images/slappy_vibes_poster_1793954947574.jpg' },
                    { label: 'Bed Peace', url: '/images/bed_peace_poster_1793954947404.jpg' },
                    { label: 'Nano Banana', url: '/images/nano_banana_art_1793954946983.jpg' },
                    { label: 'Rooftop Diner', url: '/images/rooftop_burgers.jpg' },
                    { label: 'Joshua Stars', url: '/images/joshua_tree_stars.jpg' },
                  ].map((preset) => (
                    <button
                      type="button"
                      key={preset.url}
                      onClick={() => setNewImageUrl(preset.url)}
                      className={`p-1.5 rounded-xl text-center text-[11px] font-bold cursor-pointer transition-all ${
                        newImageUrl === preset.url
                          ? 'clay-btn-yellow text-slate-950 ring-2 ring-amber-300'
                          : 'clay-well text-slate-300'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddingNew(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold clay-btn-red text-white rounded-xl cursor-pointer"
                >
                  Pin Polaroid to Wall
                </button>
              </div>
            </form>
          ) : !currentMemory ? (
            /* ================= EMPTY STATE WHEN ALL MEMORIES ARE REMOVED ================= */
            <div className="flex flex-col items-center justify-center min-h-[360px] text-center space-y-4 p-6">
              <div className="w-14 h-14 rounded-2xl bg-slate-900/80 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                <Camera size={26} />
              </div>
              <div className="space-y-1 max-w-sm">
                <h3 className="text-sm font-mono font-bold text-white uppercase tracking-wide">
                  No Polaroid Memories Pinned
                </h3>
                <p className="text-xs text-slate-400">
                  Your memory wall is clear. Pin a fresh Polaroid photo or restore the starter archive anytime.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddingNew(true);
                    audioEngine.playSfx('pop');
                  }}
                  className="px-4 py-2 text-xs font-mono font-bold bg-rose-600 hover:bg-rose-500 text-white border border-rose-400 rounded-lg flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Plus size={14} />
                  <span>Pin New Photo</span>
                </button>
                <button
                  type="button"
                  onClick={handleRestoreDefaults}
                  className="px-4 py-2 text-xs font-mono font-bold bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 rounded-lg flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <RotateCcw size={13} />
                  <span>Restore Sample Memories</span>
                </button>
              </div>
            </div>
          ) : viewMode === 'focus' ? (
            /* ================= MODE 1: FOCUS POLAROID WITH TACTILE 3D FLIP ================= */
            <div className="flex flex-col items-center justify-center">
              {/* Polaroid Card with Perspective Flip Container */}
              <div className="relative group select-none perspective-[1200px] mb-4">
                {/* Washi Tape Accent on Top */}
                <div
                  className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-20 w-24 h-5 shadow-sm transform -rotate-1 pointer-events-none"
                  style={{
                    backgroundColor: currentMemory.tapeColor || 'rgba(244, 63, 94, 0.75)',
                    clipPath: 'polygon(5% 0%, 95% 0%, 100% 100%, 0% 100%)',
                  }}
                />

                {/* Golden Pushpin Center Accent */}
                <div className="absolute -top-2 left-1/2 -translate-x-1/2 z-30 w-3.5 h-3.5 rounded-full bg-gradient-to-br from-amber-300 to-amber-600 shadow-md border border-amber-200" />

                {/* Flip Card Wrapper */}
                <div
                  onClick={handleFlip}
                  className={`relative w-[290px] sm:w-[340px] min-h-[385px] sm:min-h-[430px] transition-transform duration-500 transform-gpu cursor-pointer ${
                    isFlipped ? 'rotate-y-180' : ''
                  }`}
                  style={{
                    transformStyle: 'preserve-3d',
                    transform: `${isFlipped ? 'rotateY(180deg)' : `rotate(${currentMemory.rotationDeg}deg)`}`,
                  }}
                  title="Click to flip polaroid"
                >
                  {/* ================= FRONT OF POLAROID ================= */}
                  <div
                    className="backface-hidden bg-[#faf7f2] text-slate-900 p-3.5 pb-4 rounded-md shadow-2xl border border-stone-300 flex flex-col justify-between"
                    style={{ backfaceVisibility: 'hidden' }}
                  >
                    {/* The Square Photo Area */}
                    <div className="relative w-full aspect-square bg-slate-900 rounded-sm overflow-hidden shadow-inner group">
                      <img
                        src={currentMemory.imageUrl}
                        alt={currentMemory.title}
                        className="w-full h-full object-cover select-none transition-[filter] duration-300"
                        style={{ filter: activeFilter.cssFilter }}
                        loading="eager"
                      />

                      {/* Dynamic Filter Tint Overlay */}
                      <div className={`absolute inset-0 pointer-events-none transition-colors duration-300 ${activeFilter.overlayClass}`} />

                      {/* Author badge tag in corner */}
                      <div className="absolute top-2 right-2 bg-black/85 px-2 py-0.5 rounded text-[10px] font-mono font-bold text-amber-300 border border-white/20">
                        {currentMemory.author}
                      </div>

                      {/* Hover Flip Cue */}
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-bold gap-1.5">
                        <RotateCw size={14} className="animate-spin" />
                        <span>Click to Flip Card</span>
                      </div>
                    </div>

                    {/* Classic Polaroid Chin (Thick bottom margin with handwritten style title, caption & date) */}
                    <div className="pt-3 px-1">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <h3 className="font-serif font-bold text-slate-900 text-sm tracking-tight truncate">
                          {currentMemory.title}
                        </h3>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => handleLike(e, currentMemory.id)}
                            aria-label={`Heart ${currentMemory.title}`}
                            className="flex items-center gap-1 text-xs text-rose-600 hover:scale-110 active:scale-95 transition-transform cursor-pointer p-0.5"
                            title="Heart this memory"
                          >
                            <Heart size={14} className="fill-current text-rose-500" />
                            <span className="font-mono text-[11px] font-bold">{currentMemory.likes}</span>
                          </button>
                          <button
                            type="button"
                            onClick={(e) => handleDeleteMemory(e, currentMemory.id)}
                            aria-label={`Delete memory "${currentMemory.title}"`}
                            title="Remove this memory"
                            className="p-1 rounded text-stone-400 hover:text-rose-600 hover:bg-rose-100/80 active:scale-95 transition-colors cursor-pointer"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>

                      {currentComments.length > 0 && (
                        <p
                          data-testid="polaroid-front-caption"
                          className="text-[11px] text-slate-700 font-serif italic bg-amber-100/70 border-l-2 border-rose-400 px-2 py-1 rounded-r mb-1.5 line-clamp-2"
                        >
                          “{currentComments[currentComments.length - 1].text}”
                        </p>
                      )}

                      <div className="flex items-center justify-between text-[11px] text-stone-500 font-serif italic">
                        <span>{currentMemory.date}</span>
                        <span className="text-[10px] text-stone-400 font-mono uppercase tracking-wider">
                          {currentComments.length > 0
                            ? `${currentComments.length} ${currentComments.length === 1 ? 'note' : 'notes'}`
                            : 'Slappy Archives'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* ================= BACK OF POLAROID (HANDWRITTEN NOTE & COMMENTS) ================= */}
                  <div
                    className="absolute inset-0 backface-hidden bg-[#f4ece1] text-slate-900 p-5 rounded-md shadow-2xl border border-stone-300 flex flex-col justify-between rotate-y-180"
                    style={{
                      backfaceVisibility: 'hidden',
                      transform: 'rotateY(180deg)',
                    }}
                  >
                    <div className="flex-1 overflow-y-auto pr-1">
                      {/* Back Header */}
                      <div className="flex items-center justify-between pb-2 border-b border-stone-300 mb-3">
                        <span className="text-[10px] uppercase font-mono font-bold tracking-widest text-stone-500">
                          Handwritten Note
                        </span>
                        <span className="text-[10px] font-mono bg-stone-300/60 px-2 py-0.5 rounded text-stone-700 font-bold">
                          From: {currentMemory.author}
                        </span>
                      </div>

                      {/* Handwritten Story Note */}
                      <p className="font-serif italic text-slate-800 text-xs sm:text-sm leading-relaxed tracking-wide">
                        "{currentMemory.story}"
                      </p>

                      {/* Added Captions / Comments on Back */}
                      {currentComments.length > 0 && (
                        <div className="mt-3 pt-2.5 border-t border-stone-300/80 space-y-1.5">
                          <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-rose-600 block">
                            Captions & Comments ({currentComments.length})
                          </span>
                          <ul className="space-y-1">
                            {currentComments.map((c) => (
                              <li
                                key={c.id}
                                className="text-[11px] font-serif italic text-slate-800 bg-white/60 px-2 py-1 rounded border border-stone-200"
                              >
                                “{c.text}”{' '}
                                <span className="text-[9px] not-italic font-mono text-stone-400">
                                  · {c.createdAt}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    {/* Back Footer */}
                    <div className="space-y-2 pt-3 border-t border-stone-300 text-stone-600 text-xs shrink-0">
                      {currentMemory.associatedTrack && (
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] flex items-center gap-1 text-amber-700 font-bold">
                            <Music size={12} />
                            <span>Track: {currentMemory.associatedTrack}</span>
                          </span>
                          {onPlayTrack && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onPlayTrack('bed_peace_vibe');
                                audioEngine.playSfx('pop');
                              }}
                              className="text-[10px] underline font-bold cursor-pointer text-slate-800 hover:text-black"
                            >
                              Play Track ♫
                            </button>
                          )}
                        </div>
                      )}

                      <div className="flex items-center justify-between text-[10px] text-stone-500">
                        <span className="font-serif">{currentMemory.date}</span>
                        <span className="font-bold text-rose-600">Click to flip front</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Cycle Controls (Prev / Next, Counter & Filter Preset) */}
              <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 mt-1">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous Memory"
                  className="w-10 h-10 rounded-2xl clay-well flex items-center justify-center text-slate-200 hover:text-white cursor-pointer active:scale-95 transition-all"
                  title="Previous Memory (Left Arrow)"
                >
                  <ChevronLeft size={20} />
                </button>

                <div className="text-center min-w-[130px]">
                  <span className="type-title text-amber-300 text-xs font-mono font-bold block">
                    {currentIndex + 1} of {memories.length}
                  </span>
                  <span className="type-meta text-slate-400 text-[10px]">Use Arrow Keys [← / →]</span>
                </div>

                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next Memory"
                  className="w-10 h-10 rounded-2xl clay-well flex items-center justify-center text-slate-200 hover:text-white cursor-pointer active:scale-95 transition-all"
                  title="Next Memory (Right Arrow)"
                >
                  <ChevronRight size={20} />
                </button>

                <button
                  type="button"
                  onClick={handleCycleFilter}
                  data-testid="polaroid-cycle-filter-btn"
                  aria-label={`Cycle film filter (current: ${activeFilter.label})`}
                  title="Click to cycle CSS film filter presets"
                  className={`h-10 px-3 rounded-2xl border flex items-center gap-2 text-xs font-mono font-bold cursor-pointer active:scale-95 transition-all ${
                    activeFilter.id !== 'original'
                      ? 'bg-cyan-950/75 border-cyan-400/70 text-cyan-200 shadow-[0_0_12px_rgba(34,211,238,0.22)]'
                      : 'clay-well border-slate-700/80 text-slate-200 hover:border-cyan-400/50 hover:text-white'
                  }`}
                >
                  <SlidersHorizontal size={13} className="text-cyan-400 shrink-0" />
                  <span>{activeFilter.label}</span>
                  <span className="flex items-center gap-1 ml-0.5" aria-hidden="true">
                    {POLAROID_FILTERS.map((preset) => (
                      <span
                        key={preset.id}
                        className={`w-1.5 h-1.5 rounded-full transition-colors ${
                          preset.id === activeFilter.id ? 'bg-cyan-300' : 'bg-slate-600'
                        }`}
                      />
                    ))}
                  </span>
                </button>
              </div>

              {/* Simple Caption & Comment Input + List for this Polaroid */}
              <div className="w-full max-w-md mt-4 rounded-xl border border-cyan-500/25 bg-black/45 p-3 space-y-2.5">
                <form onSubmit={handleAddComment} className="flex items-center gap-2">
                  <label htmlFor="polaroid-caption-input" className="sr-only">
                    Add a short caption or comment
                  </label>
                  <input
                    id="polaroid-caption-input"
                    type="text"
                    maxLength={MAX_COMMENT_LENGTH}
                    value={commentDraft}
                    onChange={(e) => setCommentDraft(e.target.value)}
                    placeholder="Add a short caption or comment..."
                    className="flex-1 min-w-0 clay-well px-3 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-cyan-400 rounded-lg"
                  />
                  <button
                    type="submit"
                    disabled={!commentDraft.trim()}
                    className="px-3.5 py-2 text-xs font-mono font-bold rounded-lg bg-cyan-500/90 hover:bg-cyan-400 disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed text-slate-950 transition-colors cursor-pointer shrink-0"
                  >
                    Add
                  </button>
                </form>

                {currentComments.length > 0 ? (
                  <ul
                    data-testid="polaroid-comments-list"
                    className="space-y-1.5 max-h-24 overflow-y-auto pr-1"
                  >
                    {currentComments.map((comment) => (
                      <li
                        key={comment.id}
                        className="flex items-start justify-between gap-2 text-xs bg-slate-900/75 border border-slate-800 rounded-lg px-2.5 py-1.5"
                      >
                        <div className="min-w-0">
                          <span className="text-slate-100 break-words">{comment.text}</span>
                          <span className="ml-2 text-[10px] font-mono text-slate-500">
                            {comment.createdAt}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteComment(currentMemory.id, comment.id)}
                          aria-label={`Delete comment "${comment.text}"`}
                          className="text-slate-500 hover:text-rose-400 p-0.5 cursor-pointer shrink-0 transition-colors"
                          title="Delete comment"
                        >
                          <Trash2 size={12} />
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-[11px] font-mono text-slate-400 flex items-center gap-1.5">
                    <MessageSquare size={12} className="text-cyan-400/70 shrink-0" />
                    <span>No captions or comments on this memory yet.</span>
                  </p>
                )}
              </div>
            </div>
          ) : (
            /* ================= MODE 2: CORKBOARD WALL / GALLERY GRID ================= */
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-5 p-4 max-w-4xl mx-auto">
              {memories.map((mem, idx) => {
                const isSelected = idx === currentIndex;
                const commentCount = mem.comments?.length || 0;
                const memFilter = getPolaroidFilterPreset(mem.filter);
                return (
                  <div
                    key={mem.id}
                    onClick={() => {
                      setCurrentIndex(idx);
                      setViewMode('focus');
                      setIsFlipped(false);
                      audioEngine.playSfx('pop');
                    }}
                    className={`w-full max-w-[200px] mx-auto group relative bg-[#faf7f2] text-slate-900 p-2.5 pb-3.5 rounded-sm shadow-xl border border-stone-300 cursor-pointer transition-all duration-200 hover:scale-105 hover:z-20 ${
                      isSelected ? 'ring-2 ring-amber-400 scale-105 z-10' : ''
                    }`}
                    style={{
                      transform: `rotate(${mem.rotationDeg}deg)`,
                    }}
                  >
                    {/* Tiny Washi Tape */}
                    <div
                      className="absolute -top-2 left-1/2 -translate-x-1/2 w-12 h-3.5 shadow-sm transform -rotate-1 pointer-events-none"
                      style={{
                        backgroundColor: mem.tapeColor || 'rgba(244, 63, 94, 0.7)',
                      }}
                    />

                    {/* Photo Square */}
                    <div className="w-full aspect-square bg-slate-900 rounded-xs overflow-hidden mb-2 relative">
                      <img
                        src={mem.imageUrl}
                        alt={mem.title}
                        className="w-full h-full object-cover"
                        style={{ filter: memFilter.cssFilter }}
                        loading="eager"
                      />
                      <div className={`absolute inset-0 pointer-events-none ${memFilter.overlayClass}`} />
                      <button
                        type="button"
                        onClick={(e) => handleDeleteMemory(e, mem.id)}
                        aria-label={`Delete memory "${mem.title}"`}
                        title="Remove this memory"
                        className="absolute top-1.5 left-1.5 z-10 w-6 h-6 rounded bg-black/75 hover:bg-rose-600 text-slate-200 hover:text-white flex items-center justify-center border border-white/20 shadow-sm transition-colors cursor-pointer"
                      >
                        <Trash2 size={11} />
                      </button>
                      <div className="absolute top-1 right-1 bg-black/60 px-1.5 py-0.2 rounded text-[9px] text-amber-300 font-mono">
                        {mem.author}
                      </div>
                      {memFilter.id !== 'original' && (
                        <div className="absolute bottom-1 left-1 bg-black/75 px-1.5 py-0.5 rounded text-[8px] text-cyan-300 font-mono uppercase tracking-wider border border-cyan-400/30">
                          {memFilter.label}
                        </div>
                      )}
                    </div>

                    {/* Chin Label */}
                    <div className="truncate font-serif font-bold text-slate-900 text-[11px] leading-tight">
                      {mem.title}
                    </div>
                    <div className="flex items-center justify-between text-[9px] text-stone-500 font-serif italic mt-0.5">
                      <span>{mem.date.split('·')[0]}</span>
                      <span className="flex items-center gap-1.5">
                        {commentCount > 0 && (
                          <span className="flex items-center gap-0.5 text-cyan-700 font-bold not-italic font-mono">
                            <MessageSquare size={9} /> {commentCount}
                          </span>
                        )}
                        <span className="flex items-center gap-0.5 text-rose-500 font-bold">
                          <Heart size={9} className="fill-current" /> {mem.likes}
                        </span>
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* =========================================================================
            BOTTOM FILMSTRIP CAROUSEL
            ========================================================================= */}
        <div className="px-4 py-2.5 border-t border-slate-800/80 bg-slate-950/60 flex items-center gap-2 overflow-x-auto scrollbar-none">
          <span className="type-kicker text-slate-400 text-[10px] uppercase font-mono shrink-0 mr-1">
            Filmstrip:
          </span>
          {memories.map((m, i) => (
            <button
              key={m.id}
              onClick={() => {
                setCurrentIndex(i);
                setIsFlipped(false);
                setViewMode('focus');
                audioEngine.playSfx('pop');
              }}
              className={`shrink-0 w-12 h-12 rounded-lg overflow-hidden border transition-all cursor-pointer relative ${
                i === currentIndex
                  ? 'border-amber-400 ring-2 ring-amber-400/50 scale-105'
                  : 'border-slate-700 opacity-60 hover:opacity-100'
              }`}
              title={m.title}
            >
              <img
                src={m.imageUrl}
                alt={m.title}
                className="w-full h-full object-cover"
                style={{ filter: getPolaroidFilterPreset(m.filter).cssFilter }}
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
