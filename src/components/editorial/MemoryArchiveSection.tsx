import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  RotateCcw,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  Disc3,
  Play,
  Pause,
  Heart,
  Plus,
  Trash2,
  X,
  Sparkles,
  Maximize2,
  Eye,
  Layers,
  Film,
  Calendar,
  Grid,
  Search,
  Touchpad,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  PolaroidMemory,
  PolaroidComment,
  PolaroidFilterId,
  cycleMemoryFilter,
  deleteMemoryById,
} from '../../utils/polaroidMemories';
import { EDITORIAL_PHOTOS, resolveEditorialMemoryPhoto } from '../../utils/editorialMedia';
import { audioEngine, PLAYLIST } from '../../utils/audioEngine';

export type ArchiveViewMode = 'wheel' | 'masonry' | 'filmstrip' | 'timeline' | 'contact';

export interface MemoryArchiveSectionProps {
  memories: PolaroidMemory[];
  onChangeMemories: (updater: (prev: PolaroidMemory[]) => PolaroidMemory[]) => void;
  onPlayTrack: (trackId: string) => void;
}

const CATEGORY_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  late_night: { bg: 'bg-[#D9F944]', text: 'text-[#181513]', border: 'border-[#c5e838]' },
  bed_peace: { bg: 'bg-[#8E3542]', text: 'text-white', border: 'border-[#752a35]' },
  adventure: { bg: 'bg-[#2B50AA]', text: 'text-white', border: 'border-[#22418e]' },
  inside_joke: { bg: 'bg-[#C85A32]', text: 'text-white', border: 'border-[#ab4823]' },
  milestone: { bg: 'bg-[#E8982C]', text: 'text-white', border: 'border-[#ca811f]' },
};

export const MemoryArchiveSection: React.FC<MemoryArchiveSectionProps> = ({
  memories,
  onChangeMemories,
  onPlayTrack,
}) => {
  const [viewMode, setViewMode] = useState<ArchiveViewMode>('wheel');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedAuthor, setSelectedAuthor] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Active Lightbox Modal state
  const [activeMemory, setActiveMemory] = useState<PolaroidMemory | null>(null);
  const [isGrainActive, setIsGrainActive] = useState(true);
  // Bouncy zoom animation state for wheel tap
  const [zoomingCardId, setZoomingCardId] = useState<string | null>(null);
  const [newCommentText, setNewCommentText] = useState('');

  // Add Memory Modal state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newStory, setNewStory] = useState('');
  const [newAuthor, setNewAuthor] = useState<'Mr. Slappy' | 'Mrs. Slappy' | 'Both'>('Both');
  const [newCategory, setNewCategory] = useState<PolaroidMemory['category']>('milestone');
  const [newTrack, setNewTrack] = useState('bed_peace_vibe');
  const [newImageUrl, setNewImageUrl] = useState('');

  // Window resize detection for responsive 3D geometry
  const [isMobile, setIsMobile] = useState<boolean>(() => {
    if (typeof window !== 'undefined') return window.innerWidth < 640;
    return false;
  });

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Filtering
  const filteredMemories = useMemo(() => {
    return memories.filter((m) => {
      if (selectedCategory !== 'all' && m.category !== selectedCategory) return false;
      if (selectedAuthor !== 'all' && m.author !== selectedAuthor) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const inTitle = m.title.toLowerCase().includes(q);
        const inStory = m.story.toLowerCase().includes(q);
        const inTrack = (m.associatedTrack || '').toLowerCase().includes(q);
        if (!inTitle && !inStory && !inTrack) return false;
      }
      return true;
    });
  }, [memories, selectedCategory, selectedAuthor, searchQuery]);

  // =========================================================================
  // RESPONSIVE TOUCH & ROTATIONAL PHOTO WHEEL ENGINE
  // =========================================================================
  const [wheelRotation, setWheelRotation] = useState(0);
  const [activeWheelIndex, setActiveWheelIndex] = useState(0);

  const totalCount = filteredMemories.length;
  const anglePerItem = totalCount > 0 ? 360 / totalCount : 36;
  
  // Dynamic 3D Radius: smaller on mobile so items fit on narrow screens without clipping!
  const wheelRadius = isMobile ? 180 : 340;

  // Sync active index with wheel rotation
  useEffect(() => {
    if (totalCount === 0) return;
    const normalized = ((-wheelRotation % 360) + 360) % 360;
    const nearestIndex = Math.round(normalized / anglePerItem) % totalCount;
    setActiveWheelIndex(nearestIndex);
  }, [wheelRotation, totalCount, anglePerItem]);

  // Mouse drag handling (desktop)
  const isPointerDownRef = useRef(false);
  const dragStartXRef = useRef(0);
  const currentRotationRef = useRef(0);

  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === 'touch') return; // let touch events handle mobile cleanly
    isPointerDownRef.current = true;
    dragStartXRef.current = e.clientX;
    currentRotationRef.current = wheelRotation;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isPointerDownRef.current || e.pointerType === 'touch') return;
    const deltaX = e.clientX - dragStartXRef.current;
    setWheelRotation(currentRotationRef.current + deltaX * 0.28);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!isPointerDownRef.current || e.pointerType === 'touch') return;
    isPointerDownRef.current = false;
    try {
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {}
    if (totalCount > 0) {
      const nearestAngle = Math.round(wheelRotation / anglePerItem) * anglePerItem;
      setWheelRotation(nearestAngle);
    }
  };

  // Dedicated Mobile Touch Swipe Handling (prevents freezing vertical scroll!)
  const touchStartXRef = useRef(0);
  const touchStartYRef = useRef(0);
  const touchStartRotationRef = useRef(0);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
    touchStartYRef.current = e.touches[0].clientY;
    touchStartRotationRef.current = wheelRotation;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    const dx = e.touches[0].clientX - touchStartXRef.current;
    const dy = e.touches[0].clientY - touchStartYRef.current;
    
    // Only intercept if user is clearly swiping horizontally
    if (Math.abs(dx) > Math.abs(dy) + 5) {
      // 0.42 sensitivity on mobile for snappy thumb swipe
      setWheelRotation(touchStartRotationRef.current + dx * 0.42);
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const dx = e.changedTouches[0].clientX - touchStartXRef.current;
    if (Math.abs(dx) > 35) {
      // Snap to previous or next
      if (dx > 0) {
        rotateStep('prev');
      } else {
        rotateStep('next');
      }
    } else if (totalCount > 0) {
      const nearestAngle = Math.round(wheelRotation / anglePerItem) * anglePerItem;
      setWheelRotation(nearestAngle);
    }
  };

  const rotateToItem = (idx: number) => {
    const targetAngle = -idx * anglePerItem;
    setWheelRotation(targetAngle);
    setActiveWheelIndex(idx);
  };

  const rotateStep = (dir: 'prev' | 'next') => {
    const step = dir === 'prev' ? anglePerItem : -anglePerItem;
    setWheelRotation((prev) => prev + step);
  };

  // Keyboard navigation for lightbox
  useEffect(() => {
    if (!activeMemory) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveMemory(null);
      if (e.key === 'ArrowRight') {
        const curIdx = filteredMemories.findIndex((m) => m.id === activeMemory.id);
        if (curIdx < filteredMemories.length - 1) {
          setActiveMemory(filteredMemories[curIdx + 1]);
        }
      }
      if (e.key === 'ArrowLeft') {
        const curIdx = filteredMemories.findIndex((m) => m.id === activeMemory.id);
        if (curIdx > 0) {
          setActiveMemory(filteredMemories[curIdx - 1]);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeMemory, filteredMemories]);

  // Like handler
  const handleLike = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    onChangeMemories((prev) =>
      prev.map((m) => (m.id === id ? { ...m, likes: m.likes + 1 } : m))
    );
    confetti({
      particleCount: 25,
      spread: 45,
      origin: { y: 0.7 },
      colors: ['#D9F944', '#8E3542', '#C85A32'],
    });
  };

  // Add Comment handler
  const handleAddComment = () => {
    if (!activeMemory || !newCommentText.trim()) return;
    const newComment: PolaroidComment = {
      id: `cmt_${Date.now()}`,
      text: newCommentText.trim(),
      createdAt: 'Just now',
    };
    onChangeMemories((prev) =>
      prev.map((m) =>
        m.id === activeMemory.id
          ? { ...m, comments: [...(m.comments || []), newComment] }
          : m
      )
    );
    setActiveMemory((prev) =>
      prev
        ? { ...prev, comments: [...(prev.comments || []), newComment] }
        : null
    );
    setNewCommentText('');
  };

  // Create Memory handler
  const handleCreateMemory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const trackObj = PLAYLIST.find((t) => t.id === newTrack);
    const newMem: PolaroidMemory = {
      id: `pol_${Date.now()}`,
      title: newTitle.trim(),
      story: newStory.trim() || 'A quiet moment worth keeping forever.',
      date: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      imageUrl: newImageUrl.trim() || EDITORIAL_PHOTOS.sundayEmbrace,
      author: newAuthor,
      category: newCategory,
      associatedTrack: trackObj?.title || 'Bed Peace & Sweet Herbs',
      likes: 1,
      rotationDeg: (Math.random() - 0.5) * 4,
      comments: [],
    };

    onChangeMemories((prev) => [newMem, ...prev]);
    setIsAddModalOpen(false);
    setNewTitle('');
    setNewStory('');
    setNewImageUrl('');
  };

  const activeFocusMemory = filteredMemories[activeWheelIndex] || filteredMemories[0];

  return (
    <div className="relative min-h-screen bg-[#F8F6F0] text-[#181513] py-8 sm:py-12 overflow-hidden">
      {/* Background Decorative Color Blobs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-10 -right-24 w-[500px] h-[500px] rounded-full opacity-20 blur-3xl"
        style={{ background: 'radial-gradient(circle, #8E3542 0%, #C85A32 50%, transparent 80%)' }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[50%] -left-32 w-[420px] h-[420px] rounded-full opacity-20 blur-3xl"
        style={{ background: 'radial-gradient(circle, #2E6648 0%, #D9F944 60%, transparent 80%)' }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
        {/* =========================================================================
            SECTION HEADER & VIEW SWITCHER
            ========================================================================= */}
        <div className="border-b border-[#DDD4C8] pb-6 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-mono tracking-widest uppercase px-2.5 py-0.5 rounded-full bg-[#181513] text-[#F8F6F0] font-bold">
                  ARCHIVE // 001—{String(memories.length).padStart(3, '0')}
                </span>
                <span className="text-xs font-mono text-[#8E3542] tracking-widest uppercase font-bold px-2 py-0.5 rounded-full bg-[#8E3542]/10 border border-[#8E3542]/20">
                  5 CURATED PERSPECTIVES
                </span>
              </div>
              <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#181513]">
                The Memory Archive
              </h1>
              <p className="text-sm text-[#4A423D] max-w-xl leading-relaxed">
                One unified collection of photographs, quiet mornings, and wild nights — experienced through
                the rotational memory wheel, masonry wall, 35mm filmstrip, contact sheet, or chronological timeline.
              </p>
            </div>

            {/* View Mode Switcher */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center bg-white/70 backdrop-blur-md p-1 rounded-xl border border-[#DDD4C8] shadow-sm">
                {[
                  { id: 'wheel', label: 'Photo Wheel', icon: RotateCcw },
                  { id: 'masonry', label: 'Masonry', icon: Grid },
                  { id: 'filmstrip', label: 'Filmstrip', icon: Film },
                  { id: 'timeline', label: 'Timeline', icon: Calendar },
                  { id: 'contact', label: 'Contact Sheet', icon: Layers },
                ].map((vm) => {
                  const Icon = vm.icon;
                  const isActive = viewMode === vm.id;
                  return (
                    <button
                      key={vm.id}
                      type="button"
                      onClick={() => setViewMode(vm.id as ArchiveViewMode)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                        isActive
                          ? 'bg-[#181513] text-[#FAF7F2] shadow-md'
                          : 'text-[#6B615A] hover:text-[#181513] hover:bg-[#F2ECE4]'
                      }`}
                    >
                      <Icon size={13} />
                      <span className="hidden sm:inline">{vm.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Add Memory Button */}
              <button
                type="button"
                onClick={() => setIsAddModalOpen(true)}
                className="px-4 py-2 rounded-xl bg-[#8E3542] hover:bg-[#6c2832] text-white text-xs font-mono font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-md"
              >
                <Plus size={14} />
                <span>Add Memory</span>
              </button>
            </div>
          </div>

          {/* Filtering and Search Controls */}
          <div className="pt-4 border-t border-[#DDD4C8]/60 flex flex-wrap items-center justify-between gap-4 text-xs font-mono">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <span className="text-[#827870] uppercase text-[10px] tracking-wider font-bold">
                CATEGORY:
              </span>
              {['all', 'late_night', 'bed_peace', 'adventure', 'inside_joke', 'milestone'].map(
                (cat) => {
                  const isSel = selectedCategory === cat;
                  const colorMeta = CATEGORY_COLORS[cat] || { bg: 'bg-[#181513]', text: 'text-white' };
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer capitalize shadow-xs ${
                        isSel
                          ? `${colorMeta.bg} ${colorMeta.text} scale-105 shadow-sm`
                          : 'bg-white text-[#4A423D] border border-[#DDD4C8] hover:border-[#181513]'
                      }`}
                    >
                      {cat.replace('_', ' ')}
                    </button>
                  );
                }
              )}
            </div>

            <div className="flex items-center gap-3">
              <div className="relative">
                <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#827870]" />
                <input
                  type="text"
                  placeholder="Search memories..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-8 pr-3 py-1.5 rounded-xl border border-[#D5C9BE] bg-white text-xs text-[#181513] placeholder-[#827870] focus:outline-none focus:border-[#8E3542] w-36 sm:w-48 shadow-xs"
                />
              </div>

              <select
                value={selectedAuthor}
                onChange={(e) => setSelectedAuthor(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-[#D5C9BE] bg-white text-xs font-bold text-[#181513] focus:outline-none cursor-pointer shadow-xs"
              >
                <option value="all">All Authors</option>
                <option value="Mr. Slappy">Mr. Slappy</option>
                <option value="Mrs. Slappy">Mrs. Slappy</option>
                <option value="Both">Both</option>
              </select>
            </div>
          </div>
        </div>

        {/* =========================================================================
            VIEW 1: SIGNATURE PHOTOWHEEL (MOBILE-OPTIMIZED WITH GESTURE SWIPING)
            ========================================================================= */}
        {viewMode === 'wheel' && (
          <div className="space-y-6">
            {/* ---- MOBILE FLAT CAROUSEL (avoids 3D distortion on small screens) ---- */}
            {isMobile ? (
              <div className="space-y-4">
                <div
                  className="relative w-full rounded-3xl overflow-hidden bg-gradient-to-b from-[#181513] via-[#1F1C1A] to-[#12100F] border border-[#2D2A27] shadow-2xl p-4"
                >
                  <div className="pointer-events-none absolute top-3 left-4 text-[10px] font-mono text-white/60 tracking-widest flex items-center gap-2 z-10">
                    <span className="w-2 h-2 rounded-full bg-[#D9F944] animate-pulse" />
                    <span className="font-bold">THE MEMORY WHEEL // {activeWheelIndex + 1} OF {totalCount}</span>
                  </div>

                  {/* Prev / Next arrows */}
                  <button
                    type="button"
                    onClick={() => rotateStep('prev')}
                    className="absolute left-2 top-1/2 -translate-y-1/2 z-30 p-2.5 rounded-full bg-black/60 hover:bg-black/90 text-white backdrop-blur-md border border-white/20 transition-all cursor-pointer shadow-lg active:scale-95"
                    aria-label="Previous Memory"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    type="button"
                    onClick={() => rotateStep('next')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 z-30 p-2.5 rounded-full bg-black/60 hover:bg-black/90 text-white backdrop-blur-md border border-white/20 transition-all cursor-pointer shadow-lg active:scale-95"
                    aria-label="Next Memory"
                  >
                    <ChevronRight size={18} />
                  </button>

                  {/* Snap Scroll Carousel */}
                  <div
                    className="flex overflow-x-auto gap-4 py-10 no-scrollbar"
                    style={{ scrollSnapType: 'x mandatory', WebkitOverflowScrolling: 'touch' }}
                  >
                    {filteredMemories.map((mem, idx) => {
                      const isCurrent = idx === activeWheelIndex;
                      const isZooming = zoomingCardId === mem.id;
                      const imgSrc = resolveEditorialMemoryPhoto(mem.id, mem.imageUrl);
                      const colorMeta = CATEGORY_COLORS[mem.category] || { bg: 'bg-[#D9F944]', text: 'text-[#181513]' };
                      return (
                        <div
                          key={mem.id}
                          onClick={() => {
                            if (isCurrent) {
                              setZoomingCardId(mem.id);
                              setTimeout(() => {
                                setActiveMemory(mem);
                                setZoomingCardId(null);
                              }, 480);
                            } else {
                              rotateToItem(idx);
                            }
                          }}
                          className={`relative shrink-0 rounded-2xl overflow-hidden cursor-pointer flex flex-col justify-end text-white${isZooming ? ' animate-bounce-zoom' : ''}`}
                          style={{
                            width: '85vw',
                            maxWidth: '320px',
                            height: '400px',
                            scrollSnapAlign: 'center',
                            transition: 'filter 0.4s ease, box-shadow 0.4s ease, transform 0.4s ease',
                            transform: `scale(${isCurrent ? (isZooming ? 1.08 : 1) : 0.92})`,
                            borderColor: isCurrent ? '#D9F944' : 'rgba(255,255,255,0.12)',
                            boxShadow: isCurrent
                              ? '0 0 40px rgba(217,249,68,0.3), 0 25px 50px rgba(0,0,0,0.6)'
                              : '0 10px 25px -10px rgba(0,0,0,0.8)',
                            filter: isCurrent ? undefined : 'brightness(0.65) saturate(0.7)',
                            border: `2px solid ${isCurrent ? '#D9F944' : 'rgba(255,255,255,0.12)'}`,
                          }}
                        >
                          <img
                            src={imgSrc}
                            alt={mem.title}
                            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent pointer-events-none" />
                          <div className="relative z-10 space-y-1 p-3.5">
                            <span className={`text-[8px] font-mono tracking-widest uppercase font-extrabold px-1.5 py-0.5 rounded ${colorMeta.bg} ${colorMeta.text}`}>
                              {mem.category.replace('_', ' ')}
                            </span>
                            <div className="text-[9px] font-mono tracking-wider text-white/80 pt-0.5">{mem.date}</div>
                            <div className="font-display text-sm font-bold truncate">{mem.title}</div>
                            {isCurrent && (
                              <div className="text-[9px] font-mono text-[#D9F944] flex items-center justify-between pt-1 border-t border-white/20 font-bold">
                                <span>TAP TO EXPAND</span>
                                <Eye size={10} />
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Dot indicators */}
                  <div className="flex items-center justify-center gap-1.5 pb-1">
                    {filteredMemories.map((_, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => rotateToItem(i)}
                        className={`h-2 rounded-full transition-all cursor-pointer ${activeWheelIndex === i ? 'w-6 bg-[#D9F944]' : 'w-2 bg-white/30 hover:bg-white/60'}`}
                        aria-label={`Jump to photo ${i + 1}`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            ) : (
            /* ---- DESKTOP 3D WHEEL ---- */
            <div>
            {/* Photowheel Stage Container */}
            <div
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
              className="relative w-full h-[450px] sm:h-[550px] rounded-3xl overflow-hidden bg-gradient-to-b from-[#181513] via-[#1F1C1A] to-[#12100F] border border-[#2D2A27] select-none touch-pan-y cursor-grab active:cursor-grabbing flex flex-col items-center justify-between p-4 sm:p-6 shadow-2xl"
              style={{ perspective: isMobile ? '700px' : '1000px' }}
            >
              {/* Background ambient lighting and coordinate grid */}
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(217,249,68,0.08)_0%,transparent_70%)]" />
              
              <div className="pointer-events-none absolute top-4 left-4 sm:left-6 text-[10px] font-mono text-white/60 tracking-widest flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#D9F944] animate-pulse" />
                <span className="font-bold">THE MEMORY WHEEL // {activeWheelIndex + 1} OF {totalCount}</span>
                <span className="hidden sm:inline">• SWIPE OR DRAG</span>
              </div>

              {/* Mobile Quick Tap Arrows (Floating Left and Right) */}
              <button
                type="button"
                onClick={() => rotateStep('prev')}
                className="absolute left-2 top-1/2 -translate-y-1/2 z-30 p-2.5 rounded-full bg-black/60 hover:bg-black/90 text-white backdrop-blur-md border border-white/20 transition-all cursor-pointer shadow-lg active:scale-95"
                aria-label="Previous Memory"
              >
                <ChevronLeft size={18} />
              </button>

              <button
                type="button"
                onClick={() => rotateStep('next')}
                className="absolute right-2 top-1/2 -translate-y-1/2 z-30 p-2.5 rounded-full bg-black/60 hover:bg-black/90 text-white backdrop-blur-md border border-white/20 transition-all cursor-pointer shadow-lg active:scale-95"
                aria-label="Next Memory"
              >
                <ChevronRight size={18} />
              </button>

              {/* Rotational Carousel 3D Track */}
              <div
                className="relative my-auto w-[180px] sm:w-[250px] h-[260px] sm:h-[340px] transition-transform duration-300 ease-out"
                style={{
                  transformStyle: 'preserve-3d',
                  transform: `translateZ(-${wheelRadius}px) rotateY(${wheelRotation}deg)`,
                }}
              >
                {filteredMemories.map((mem, idx) => {
                  const itemAngle = idx * anglePerItem;
                  const isCurrent = idx === activeWheelIndex;
                  const imgSrc = resolveEditorialMemoryPhoto(mem.id, mem.imageUrl);
                  const colorMeta = CATEGORY_COLORS[mem.category] || { bg: 'bg-[#D9F944]', text: 'text-[#181513]' };

                  const isZooming = zoomingCardId === mem.id;
                  return (
                    <div
                      key={mem.id}
                      onClick={() => {
                        if (isCurrent) {
                          // Trigger bouncy zoom before opening lightbox
                          setZoomingCardId(mem.id);
                          setTimeout(() => {
                            setActiveMemory(mem);
                            setZoomingCardId(null);
                          }, 480);
                        } else {
                          rotateToItem(idx);
                        }
                      }}
                      className={`absolute inset-0 rounded-2xl overflow-hidden border cursor-pointer shadow-2xl flex flex-col justify-end p-3.5 text-white${isZooming ? ' animate-bounce-zoom' : ''}`}
                      style={{
                        transform: `rotateY(${itemAngle}deg) translateZ(${wheelRadius}px) scale(${isZooming ? 1.08 : 1})`,
                        transition: 'filter 0.4s ease, box-shadow 0.4s ease, transform 0.4s ease',
                        borderColor: isCurrent ? '#D9F944' : 'rgba(255,255,255,0.12)',
                        boxShadow: isCurrent
                          ? '0 0 40px rgba(217,249,68,0.3), 0 25px 50px rgba(0,0,0,0.6)'
                          : '0 10px 25px -10px rgba(0,0,0,0.8)',
                        filter: isCurrent ? undefined : 'brightness(0.65) saturate(0.7)',
                      }}
                    >
                      <img
                        src={imgSrc}
                        alt={mem.title}
                        className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent pointer-events-none" />

                      <div className="relative z-10 space-y-1">
                        <span className={`text-[8px] font-mono tracking-widest uppercase font-extrabold px-1.5 py-0.5 rounded ${colorMeta.bg} ${colorMeta.text}`}>
                          {mem.category.replace('_', ' ')}
                        </span>
                        <div className="text-[9px] font-mono tracking-wider text-white/80 pt-0.5">
                          {mem.date}
                        </div>
                        <div className="font-display text-sm font-bold truncate">
                          {mem.title}
                        </div>
                        {isCurrent && (
                          <div className="text-[9px] font-mono text-[#D9F944] flex items-center justify-between pt-1 border-t border-white/20 font-bold">
                            <span>TAP TO EXPAND</span>
                            <Eye size={10} />
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Bottom Wheel Dots for Mobile Instant Touch Jumping */}
              <div className="relative z-20 w-full flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-mono text-white/70">
                {/* Dots indicator */}
                <div className="flex items-center gap-1.5 overflow-x-auto max-w-full py-1">
                  {filteredMemories.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => rotateToItem(i)}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        activeWheelIndex === i
                          ? 'w-6 bg-[#D9F944]'
                          : 'w-2 bg-white/30 hover:bg-white/60'
                      }`}
                      aria-label={`Jump to photo ${i + 1}`}
                    />
                  ))}
                </div>

                {activeFocusMemory && (
                  <div className="flex items-center gap-3">
                    <span className="font-display italic text-[#FAF7F2] truncate max-w-[180px] sm:max-w-xs text-xs">
                      “{activeFocusMemory.title}”
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveMemory(activeFocusMemory)}
                      className="px-3 py-1 rounded-full bg-[#D9F944] text-[#181513] font-bold text-xs hover:bg-white transition-colors cursor-pointer shadow-md"
                    >
                      OPEN LIGHTBOX
                    </button>
                  </div>
                )}
              </div>
            </div>
            {/* END DESKTOP 3D WHEEL */}
            </div>
            )} {/* end isMobile ternary */}

            {/* Selected Wheel Focus Detail Card (Glassmorphic) */}
            {activeFocusMemory && (
              <div className="p-5 sm:p-6 rounded-2xl glass-card border border-[#DDD4C8] shadow-lg flex flex-col md:flex-row items-center justify-between gap-6 border-l-4 border-l-[#8E3542]">
                <div className="space-y-2 max-w-xl">
                  <div className="flex items-center gap-2 text-xs font-mono text-[#827870]">
                    <span className="uppercase text-[#8E3542] font-extrabold px-2 py-0.5 rounded bg-[#8E3542]/10">
                      {activeFocusMemory.category.replace('_', ' ')}
                    </span>
                    <span>•</span>
                    <span>{activeFocusMemory.date}</span>
                    <span>•</span>
                    <span>BY {activeFocusMemory.author.toUpperCase()}</span>
                  </div>
                  <h3 className="font-display text-2xl font-bold tracking-tight text-[#181513]">
                    {activeFocusMemory.title}
                  </h3>
                  <p className="text-sm text-[#4A423D] leading-relaxed">
                    {activeFocusMemory.story}
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  {activeFocusMemory.associatedTrack && (
                    <button
                      type="button"
                      onClick={() => onPlayTrack('bed_peace_vibe')}
                      className="px-3.5 py-2 rounded-xl bg-[#181513] text-white text-xs font-mono flex items-center gap-1.5 hover:bg-[#8E3542] transition-colors cursor-pointer shadow-sm"
                      title="Play memory associated track"
                    >
                      <Disc3 size={13} className="animate-spin text-[#D9F944]" />
                      <span>{activeFocusMemory.associatedTrack}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleLike(activeFocusMemory.id)}
                    className="px-3.5 py-2 rounded-xl bg-white border border-[#DDD4C8] text-[#8E3542] hover:bg-[#FAF7F2] text-xs font-mono font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                  >
                    <Heart size={13} fill="#8E3542" />
                    <span>{activeFocusMemory.likes}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* =========================================================================
            VIEW 2: MASONRY WALL (COLOR ACCENTED)
            ========================================================================= */}
        {viewMode === 'masonry' && (
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
            {filteredMemories.map((mem) => {
              const imgSrc = resolveEditorialMemoryPhoto(mem.id, mem.imageUrl);
              const colorMeta = CATEGORY_COLORS[mem.category] || { bg: 'bg-[#8E3542]', text: 'text-white' };

              return (
                <div
                  key={mem.id}
                  onClick={() => setActiveMemory(mem)}
                  className="break-inside-avoid p-4 rounded-2xl bg-white border border-[#DDD4C8] shadow-md hover:border-[#181513] transition-all cursor-pointer group space-y-3"
                >
                  <div className="relative rounded-xl overflow-hidden bg-[#E8DFD6]">
                    <img
                      src={imgSrc}
                      alt={mem.title}
                      className="w-full h-auto object-cover group-hover:scale-102 transition-transform duration-300"
                    />
                    <div className="absolute top-2 left-2">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase shadow-sm ${colorMeta.bg} ${colorMeta.text}`}>
                        {mem.category.replace('_', ' ')}
                      </span>
                    </div>
                    <div className="absolute top-2 right-2 px-2 py-0.5 rounded bg-black/60 backdrop-blur-md text-white text-[10px] font-mono">
                      {mem.date}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="text-[10px] font-mono uppercase text-[#827870] font-bold tracking-wider">
                      BY {mem.author.toUpperCase()}
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#181513] group-hover:text-[#8E3542] transition-colors">
                      {mem.title}
                    </h3>
                    <p className="text-xs text-[#4A423D] line-clamp-3 leading-relaxed font-sans">
                      {mem.story}
                    </p>
                  </div>

                  <div className="pt-2 flex items-center justify-between border-t border-[#DDD4C8]/60 text-xs font-mono text-[#827870]">
                    <span className="flex items-center gap-1 text-[#8E3542] font-bold">
                      <Heart size={12} fill="#8E3542" />
                      <span>{mem.likes}</span>
                    </span>
                    <span className="group-hover:text-[#181513] font-bold flex items-center gap-1">
                      EXPAND <Maximize2 size={11} />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* =========================================================================
            VIEW 3: 35MM FILMSTRIP
            ========================================================================= */}
        {viewMode === 'filmstrip' && (
          <div className="p-6 rounded-3xl bg-[#181513] text-[#FAF7F2] border border-[#2D2A27] space-y-6 shadow-2xl">
            <div className="flex items-center justify-between text-xs font-mono text-white/60 border-b border-white/10 pb-3">
              <span className="flex items-center gap-2">
                <Film size={15} className="text-[#D9F944]" />
                <span className="font-bold">35MM CONTINUOUS NEGATIVE STRIP // KODAK 400</span>
              </span>
              <span>SCROLL HORIZONTALLY</span>
            </div>

            <div className="overflow-x-auto py-4 flex items-stretch gap-6 no-scrollbar touch-pan-x">
              {filteredMemories.map((mem, i) => {
                const imgSrc = resolveEditorialMemoryPhoto(mem.id, mem.imageUrl);
                return (
                  <div
                    key={mem.id}
                    onClick={() => setActiveMemory(mem)}
                    className="w-72 shrink-0 bg-black p-3.5 rounded-xl border border-white/20 shadow-2xl space-y-3 cursor-pointer group hover:border-[#D9F944] transition-colors"
                  >
                    <div className="flex justify-between px-1">
                      {[...Array(6)].map((_, idx) => (
                        <div key={idx} className="w-2.5 h-3 bg-white/20 rounded-sm" />
                      ))}
                    </div>

                    <div className="relative h-48 rounded-lg overflow-hidden bg-neutral-900">
                      <img
                        src={imgSrc}
                        alt={mem.title}
                        className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-300"
                      />
                      <div className="absolute bottom-1 right-1 text-[9px] font-mono text-white/70 bg-black/70 px-1 rounded">
                        #{String(i + 1).padStart(2, '0')}A
                      </div>
                    </div>

                    <div className="flex justify-between px-1">
                      {[...Array(6)].map((_, idx) => (
                        <div key={idx} className="w-2.5 h-3 bg-white/20 rounded-sm" />
                      ))}
                    </div>

                    <div className="space-y-1 pt-1">
                      <div className="font-display text-sm font-bold text-white truncate">
                        {mem.title}
                      </div>
                      <div className="text-[10px] font-mono text-white/60 flex items-center justify-between">
                        <span>{mem.date}</span>
                        <span className="text-[#D9F944] font-bold">{mem.author}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* =========================================================================
            VIEW 4: CHRONOLOGICAL ARCHIVE (TIMELINE)
            ========================================================================= */}
        {viewMode === 'timeline' && (
          <div className="relative border-l-4 border-[#C85A32] pl-6 sm:pl-8 ml-4 sm:ml-6 space-y-10 py-4">
            {filteredMemories.map((mem, index) => {
              const imgSrc = resolveEditorialMemoryPhoto(mem.id, mem.imageUrl);
              return (
                <div key={mem.id} className="relative group">
                  <div className="absolute -left-[32px] sm:-left-[40px] top-1.5 w-5 h-5 rounded-full bg-[#C85A32] border-4 border-[#F8F6F0] shadow-sm group-hover:bg-[#D9F944] transition-colors" />

                  <div className="p-6 rounded-2xl bg-white border border-[#DDD4C8] shadow-md hover:border-[#181513] transition-all grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                    <div className="md:col-span-4 rounded-xl overflow-hidden h-48 bg-[#E8DFD6]">
                      <img
                        src={imgSrc}
                        alt={mem.title}
                        className="w-full h-full object-cover group-hover:scale-103 transition-transform"
                      />
                    </div>

                    <div className="md:col-span-8 space-y-3">
                      <div className="flex items-center gap-3 text-xs font-mono text-[#827870]">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#181513] text-white font-bold text-[10px]">
                          CHAPTER {String(index + 1).padStart(2, '0')}
                        </span>
                        <span>{mem.date}</span>
                        <span>•</span>
                        <span className="text-[#C85A32] uppercase font-bold">
                          {mem.category.replace('_', ' ')}
                        </span>
                      </div>

                      <h3 className="font-display text-xl sm:text-2xl font-bold text-[#181513]">
                        {mem.title}
                      </h3>

                      <p className="text-xs sm:text-sm text-[#4A423D] leading-relaxed">
                        {mem.story}
                      </p>

                      <div className="pt-2 flex items-center justify-between border-t border-[#DDD4C8]/60 text-xs font-mono">
                        <span className="text-[#827870]">RECORDED BY {mem.author}</span>
                        <button
                          type="button"
                          onClick={() => setActiveMemory(mem)}
                          className="text-[#8E3542] font-bold hover:underline cursor-pointer"
                        >
                          VIEW FULL MEDIA ↗
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* =========================================================================
            VIEW 5: CONTACT SHEET
            ========================================================================= */}
        {viewMode === 'contact' && (
          <div className="p-6 rounded-3xl bg-[#1A1817] text-[#FAF7F2] border border-white/20 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between text-xs font-mono text-white/60 border-b border-white/10 pb-3">
              <span className="font-bold">CONTACT SHEET // MASTER PROOFS · 24 EXPOSURES</span>
              <span className="text-[#D9F944] font-bold">RED WAX SELECTIONS</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {filteredMemories.map((mem, idx) => {
                const imgSrc = resolveEditorialMemoryPhoto(mem.id, mem.imageUrl);
                return (
                  <div
                    key={mem.id}
                    onClick={() => setActiveMemory(mem)}
                    className="relative p-2 rounded-xl bg-black border border-white/20 group hover:border-[#D9F944] cursor-pointer transition-all space-y-1.5"
                  >
                    <div className="relative aspect-square rounded-lg overflow-hidden bg-neutral-900">
                      <img
                        src={imgSrc}
                        alt={mem.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                      {idx % 2 === 0 && (
                        <div className="pointer-events-none absolute inset-2 border-2 border-red-500/80 rounded" />
                      )}
                    </div>
                    <div className="text-[9px] font-mono text-white/70 truncate px-0.5">
                      {idx + 1}A · {mem.title}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* =========================================================================
            IMMERSIVE MEDIA VIEWER (LIGHTBOX)
            ========================================================================= */}
        {activeMemory && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-6"
            onClick={() => setActiveMemory(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="animate-scale-in relative max-w-5xl w-full max-h-[94vh] overflow-y-auto rounded-3xl bg-[#FAF7F2] border border-white/40 shadow-2xl flex flex-col md:flex-row text-[#181513]"
            >
              <button
                type="button"
                onClick={() => setActiveMemory(null)}
                className="absolute top-4 right-4 z-20 p-2 rounded-full bg-black/70 hover:bg-black text-white transition-colors cursor-pointer"
                aria-label="Close Lightbox"
              >
                <X size={16} />
              </button>

              <div className="md:w-7/12 relative bg-[#181513] flex items-center justify-center min-h-[340px] md:min-h-[560px] overflow-hidden">
                <img
                  src={resolveEditorialMemoryPhoto(activeMemory.id, activeMemory.imageUrl)}
                  alt={activeMemory.title}
                  className={`w-full h-full object-cover ${isGrainActive ? 'contrast-105' : ''}`}
                />
                {isGrainActive && (
                  <>
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 opacity-20 bg-[radial-gradient(circle,rgba(255,255,255,0.4)_1px,transparent_1px)] [background-size:6px_6px]"
                    />
                    {/* Film grain overlay using mix-blend-mode */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0"
                      style={{
                        backgroundImage:
                          'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 200 200\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noise\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noise)\' opacity=\'0.4\'/%3E%3C/svg%3E")',
                        backgroundSize: '180px 180px',
                        mixBlendMode: 'overlay',
                        opacity: 0.35,
                      }}
                    />
                  </>
                )}
                <div className="absolute bottom-4 left-4 z-10">
                  <button
                    type="button"
                    onClick={() => setIsGrainActive(!isGrainActive)}
                    className="px-3 py-1 rounded-full bg-black/70 backdrop-blur-md text-white text-[10px] font-mono border border-white/20 hover:bg-black transition-colors cursor-pointer"
                  >
                    {isGrainActive ? 'GRAIN: ON' : 'GRAIN: OFF'}
                  </button>
                </div>
              </div>

              <div className="md:w-5/12 p-6 sm:p-8 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs font-mono text-[#827870] border-b border-[#DDD4C8] pb-3">
                    <span className="uppercase text-[#8E3542] font-bold px-2 py-0.5 rounded bg-[#8E3542]/10">
                      {activeMemory.category.replace('_', ' ')}
                    </span>
                    <span>{activeMemory.date}</span>
                  </div>

                  <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#181513]">
                    {activeMemory.title}
                  </h2>

                  <p className="text-sm text-[#4A423D] leading-relaxed">
                    {activeMemory.story}
                  </p>

                  <div className="text-xs font-mono text-[#827870] space-y-1">
                    <div>RECORDED BY: {activeMemory.author.toUpperCase()}</div>
                    <div>ARCHIVE STATUS: PERMANENTLY PRESERVED</div>
                  </div>

                  {activeMemory.associatedTrack && (
                    <div className="p-3.5 rounded-2xl bg-white border border-[#DDD4C8] flex items-center justify-between gap-3 shadow-xs">
                      <div className="flex items-center gap-2.5">
                        <Disc3 size={18} className="text-[#8E3542] animate-spin" />
                        <div>
                          <div className="text-[10px] font-mono text-[#827870] font-bold">ASSOCIATED TRACK</div>
                          <div className="text-xs font-bold text-[#181513]">
                            {activeMemory.associatedTrack}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onPlayTrack('bed_peace_vibe')}
                        className="px-3 py-1.5 rounded-full bg-[#181513] text-[#D9F944] text-xs font-mono font-bold hover:bg-[#8E3542] transition-colors cursor-pointer"
                      >
                        PLAY
                      </button>
                    </div>
                  )}

                  {/* Notes / Comments */}
                  <div className="space-y-2 pt-2 border-t border-[#DDD4C8]">
                    <div className="text-[10px] font-mono uppercase tracking-widest text-[#827870] font-bold">
                      NOTES ({activeMemory.comments?.length || 0})
                    </div>
                    <div className="max-h-32 overflow-y-auto space-y-2 pr-1 text-xs">
                      {activeMemory.comments && activeMemory.comments.length > 0 ? (
                        activeMemory.comments.map((c) => (
                          <div
                            key={c.id}
                            className="p-2.5 rounded-xl bg-white border border-[#DDD4C8] text-[#4A423D]"
                          >
                            <p>{c.text}</p>
                            <span className="text-[9px] font-mono text-[#827870]">
                              {c.createdAt}
                            </span>
                          </div>
                        ))
                      ) : (
                        <div className="text-xs text-[#827870] italic">
                          No notes attached yet. Add one below!
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <input
                        type="text"
                        placeholder="Add a sweet note..."
                        value={newCommentText}
                        onChange={(e) => setNewCommentText(e.target.value)}
                        className="flex-1 px-3 py-2 rounded-xl border border-[#D5C9BE] text-xs bg-white focus:outline-none focus:border-[#8E3542]"
                        onKeyDown={(e) => e.key === 'Enter' && handleAddComment()}
                      />
                      <button
                        type="button"
                        onClick={handleAddComment}
                        className="px-4 py-2 rounded-xl bg-[#181513] text-white text-xs font-mono font-bold hover:bg-[#8E3542] transition-colors cursor-pointer"
                      >
                        Post
                      </button>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#DDD4C8] flex items-center justify-between text-xs font-mono">
                  <button
                    type="button"
                    onClick={() => handleLike(activeMemory.id)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#D5C9BE] bg-white hover:bg-[#FAF7F2] text-[#8E3542] font-bold transition-colors cursor-pointer"
                  >
                    <Heart size={14} fill="#8E3542" />
                    <span>{activeMemory.likes} LIKES</span>
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const curIdx = filteredMemories.findIndex((m) => m.id === activeMemory.id);
                        if (curIdx > 0) setActiveMemory(filteredMemories[curIdx - 1]);
                      }}
                      className="p-2 rounded-full border border-[#D5C9BE] bg-white hover:bg-[#FAF7F2] cursor-pointer"
                      aria-label="Previous memory"
                    >
                      <ChevronLeft size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const curIdx = filteredMemories.findIndex((m) => m.id === activeMemory.id);
                        if (curIdx < filteredMemories.length - 1) {
                          setActiveMemory(filteredMemories[curIdx + 1]);
                        }
                      }}
                      className="p-2 rounded-full border border-[#D5C9BE] bg-white hover:bg-[#FAF7F2] cursor-pointer"
                      aria-label="Next memory"
                    >
                      <ChevronRight size={15} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =========================================================================
            ADD NEW MEMORY MODAL
            ========================================================================= */}
        {isAddModalOpen && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setIsAddModalOpen(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="max-w-lg w-full bg-[#FAF7F2] rounded-3xl border border-[#D5C9BE] shadow-2xl p-6 sm:p-8 space-y-6 text-[#181513]"
            >
              <div className="flex items-center justify-between border-b border-[#DDD4C8] pb-4">
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-widest text-[#8E3542] font-bold">
                    CONTRIBUTE TO THE ARCHIVE
                  </div>
                  <h3 className="font-display text-2xl font-bold">Record a New Memory</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="p-1.5 rounded-full text-[#827870] hover:text-[#181513] hover:bg-black/5 cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleCreateMemory} className="space-y-4 text-xs font-mono">
                <div className="space-y-1">
                  <label className="text-[#827870] uppercase text-[10px] font-bold">Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Rainy Night Burger Sprint"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#D5C9BE] bg-white text-xs focus:outline-none focus:border-[#8E3542]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[#827870] uppercase text-[10px] font-bold">The Story</label>
                  <textarea
                    rows={3}
                    placeholder="Describe what happened, what was playing, why it was iconic..."
                    value={newStory}
                    onChange={(e) => setNewStory(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#D5C9BE] bg-white text-xs focus:outline-none focus:border-[#8E3542]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[#827870] uppercase text-[10px] font-bold">Author</label>
                    <select
                      value={newAuthor}
                      onChange={(e) => setNewAuthor(e.target.value as any)}
                      className="w-full px-3 py-2.5 rounded-xl border border-[#D5C9BE] bg-white text-xs focus:outline-none"
                    >
                      <option value="Both">Both</option>
                      <option value="Mr. Slappy">Mr. Slappy</option>
                      <option value="Mrs. Slappy">Mrs. Slappy</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[#827870] uppercase text-[10px] font-bold">Category</label>
                    <select
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value as any)}
                      className="w-full px-3 py-2.5 rounded-xl border border-[#D5C9BE] bg-white text-xs focus:outline-none"
                    >
                      <option value="milestone">Milestone</option>
                      <option value="late_night">Late Night</option>
                      <option value="bed_peace">Bed Peace</option>
                      <option value="adventure">Adventure</option>
                      <option value="inside_joke">Inside Joke</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[#827870] uppercase text-[10px] font-bold">Photo Image URL</label>
                  <input
                    type="text"
                    placeholder="Paste image URL (or leave blank for couple preset)"
                    value={newImageUrl}
                    onChange={(e) => setNewImageUrl(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#D5C9BE] bg-white text-xs focus:outline-none focus:border-[#8E3542]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[#827870] uppercase text-[10px] font-bold">Associated Soundtrack</label>
                  <select
                    value={newTrack}
                    onChange={(e) => setNewTrack(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#D5C9BE] bg-white text-xs focus:outline-none"
                  >
                    {PLAYLIST.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.title} ({t.genre})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="pt-4 flex items-center justify-end gap-3 border-t border-[#DDD4C8]">
                  <button
                    type="button"
                    onClick={() => setIsAddModalOpen(false)}
                    className="px-4 py-2 rounded-xl border border-[#D5C9BE] hover:bg-white text-xs font-mono font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-[#181513] hover:bg-[#8E3542] text-white text-xs font-mono font-bold transition-colors cursor-pointer shadow-md"
                  >
                    Save Memory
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
